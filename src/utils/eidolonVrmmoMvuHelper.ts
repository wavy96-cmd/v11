import {
  EidolonClassCategory,
  EidolonClassTier,
  EidolonEquipmentSlotItem,
  EidolonEquipmentSlotKey,
  EidolonEquipmentState,
  EidolonInventoryItem,
  EidolonPartyRelationItem,
  EidolonQuestItem,
  EidolonSkillMasteryItem,
  EidolonSkillRank,
  EidolonStartTimeline,
  EidolonVrmmoProfile,
  MvuEidolonVrmmoMeta,
  MvuEquipmentLoadout,
  MvuSnapshot,
  WorldInfo,
} from '../types/ark';
import {
  EidolonHiddenClassOption,
  getEidolonHiddenClassById,
  resolveEidolonClassTierForLevel,
  resolveTierIndexForLevel,
  resolveTierNameFromEvolutionPath,
} from '../data/eidolonVrmmoBuiltInLorebook';

export interface EidolonRegionOption {
  id: string;
  name: string;
  shortName: string;
  levelRange: string;
  subLocation: string;
  theme: string;
  summary: string;
}

export interface EidolonClassOption {
  id: string;
  number: number;
  name: string;
  category: EidolonClassCategory;
  subGroup: string;
  tier1Name: string;
  evolutionPath: string;
  starterWeapon: string;
  starterArmor: string;
  starterSkills: string[];
  baseStats: {
    STR: number;
    AGI: number;
    VIT: number;
    INT: number;
    WIS: number;
  };
  hpMax: number;
  mpMax: number;
  isProductionOrArt: boolean;
}

export const EIDOLON_8_REGIONS: EidolonRegionOption[] = [
  {
    id: 'lumina_serabourg',
    name: 'Đại Đô Thị Khởi Nguyên Lumina / Serabourg',
    shortName: 'Lumina / Serabourg',
    levelRange: 'Lv.1–30',
    subLocation: 'Quảng Trường Khởi Nguyên · Thánh Điện Chuyển Chức',
    theme: 'Vùng Trung Tâm Vương Quốc Rosenheim',
    summary:
      'Thành phố cảng phồn hoa đặt Thánh Điện Chuyển Chức, Sàn Đấu Giá Liên Server, Hội Quán Lính Đánh Thuê và Quảng Trường Nghệ Thuật.',
  },
  {
    id: 'endless_sea',
    name: 'Hải Vực Vô Tận & Quần Đảo San Hô',
    shortName: 'Hải Vực Vô Tận',
    levelRange: 'Lv.20–65',
    subLocation: 'Cảng Tự Do San Hô · Bến Tàu Ma Đạo',
    theme: 'Biển Khơi · Hải Tặc & Thương Nhân Biển',
    summary:
      'Đại dương mênh mông giữa Hải Tặc đỏ tên, Hạm Đội Thương Nhân Biển, Hải Quân Vương Quốc và kho báu đắm tàu.',
  },
  {
    id: 'skyreach_islands',
    name: 'Quần Đảo Lơ Lửng Skyreach',
    shortName: 'Đảo Bay Skyreach',
    levelRange: 'Lv.30–95',
    subLocation: 'Cảng Khinh Khí Cầu · Tầng Mây Trắng',
    theme: 'Vùng Trời 3 Tầng Mây Không Trọng Lực',
    summary:
      'Hàng ngàn hòn đảo lơ lửng chia làm Mây Trắng → Bão Điện → Tinh Vân, kết nối bằng khinh khí cầu, Phi Long và Cự Ưng.',
  },
  {
    id: 'sylvana_forest',
    name: 'Đại Ngàn Rừng Thiêng Sylvana',
    shortName: 'Rừng Thiêng Sylvana',
    levelRange: 'Lv.15–55',
    subLocation: 'Tiền Đồn Rìa Rừng · Trạm Gỗ Quý & Thảo Dược',
    theme: 'Rừng Nguyên Sinh Tinh Linh & Thú Nhân',
    summary:
      'Rừng cổ thụ để thuần hóa tọa kỵ hiếm, hái thảo dược giả kim và khai thác gỗ quý cho Nhà Điêu Khắc & Thợ Mộc.',
  },
  {
    id: 'khazad_forge',
    name: 'Hỏa Sơn & Đế Chế Lò Rèn Khazad',
    shortName: 'Hỏa Sơn Khazad',
    levelRange: 'Lv.35–75',
    subLocation: 'Cổng Hầm Mỏ Người Lùn · Phố Lò Rèn Dung Nham',
    theme: 'Núi Lửa, Hầm Mỏ Mithril & Tinh Kim',
    summary:
      'Lãnh địa tộc Người Lùn giữa dòng dung nham — khai thác quặng quý và đặt rèn vũ khí Sử Thi/Truyền Thuyết.',
  },
  {
    id: 'golden_desert',
    name: 'Đại Sa Mạc Cát Vàng & Thành Bang Ốc Đảo',
    shortName: 'Sa Mạc Cát Vàng',
    levelRange: 'Lv.40–80',
    subLocation: 'Thành Bang Ốc Đảo · Chợ Lạc Đà & Sòng Bạc Ngầm',
    theme: 'Biển Cát, Kim Tự Tháp Cổ & Đạo Tặc',
    summary:
      'Vùng khô cằn của các đoàn thương buôn sa mạc, kim tự tháp cổ chứa bí mật và sòng bạc ngầm của giới Đạo Tặc.',
  },
  {
    id: 'eternal_tundra',
    name: 'Băng Nguyên Vĩnh Cửu & Thành Trì Phương Bắc',
    shortName: 'Băng Nguyên Phương Bắc',
    levelRange: 'Lv.50–85',
    subLocation: 'Thành Trì Biên Ải Phương Bắc · Pháo Đài Tuyết',
    theme: 'Vùng Băng Giá & Công Thành Chiến Công Hội',
    summary:
      'Vùng tuyết trắng khắc nghiệt nơi các Siêu Công Hội đẫm máu Công Thành Chiến giành quyền thu thuế toàn vùng.',
  },
  {
    id: 'forbidden_abyss',
    name: 'Vực Thẳm Cấm Kỵ & Vùng Đất Chết',
    shortName: 'Vực Thẳm Cấm Kỵ',
    levelRange: 'Lv.75–100+',
    subLocation: 'Tiền Đồn Doanh Trại Rìa Vực Thẳm',
    theme: 'Endgame Raid Boss 24–100 Người',
    summary:
      'Chiến trường Raid Boss Thế Giới săn bản thiết kế Thần Thoại với rủi ro tử vong rơi đồ và khóa tài khoản 24h thực.',
  },
];

export const EIDOLON_REAL_PROFESSIONS: string[] = [
  'Sinh viên đại học (Vừa học vừa cày RMT)',
  'Nhân viên văn phòng (Chơi tối & cuối tuần)',
  'Tuyển thủ Esports chuyên nghiệp',
  'Streamer / Creator nội dung Game',
  'Nghệ sĩ / Idol giải trí ngoài giờ diễn',
  'Dân cày thuê & Thương nhân RMT chuyên nghiệp',
  'Nghệ nhân / Thiết kế tự do (Freelancer)',
  'Lập trình viên / Kỹ sư phần mềm',
];

export const EIDOLON_REAL_COUNTRIES: Array<{
  country: string;
  defaultCity: string;
  defaultCash: string;
}> = [
  { country: 'Việt Nam', defaultCity: 'TP. Hồ Chí Minh', defaultCash: '12.500.000 VNĐ' },
  { country: 'Hàn Quốc', defaultCity: 'Seoul', defaultCash: '1.800.000 KRW' },
  { country: 'Nhật Bản', defaultCity: 'Tokyo', defaultCash: '220.000 JPY' },
  { country: 'Hoa Kỳ', defaultCity: 'Los Angeles', defaultCash: '2.400 USD' },
  { country: 'Trung Quốc', defaultCity: 'Thượng Hải', defaultCash: '14.000 CNY' },
  { country: 'Anh Quốc', defaultCity: 'London', defaultCash: '1.900 GBP' },
];

export const EIDOLON_52_CLASSES: EidolonClassOption[] = [
  // === NHÓM 1: CHIẾN ĐẤU CẬN CHIẾN & PHÒNG NGỰ (18) ===
  {
    id: 'swordsman',
    number: 1,
    name: 'Kiếm Sĩ (Swordsman)',
    category: 'Chiến Đấu',
    subGroup: 'Cận chiến & Phòng ngự',
    tier1Name: 'Kiếm Sĩ',
    evolutionPath: 'Kiếm Sĩ → Kiếm Khách → Kiếm Thánh → Vô Thượng Kiếm Đế',
    starterWeapon: 'Kiếm Sắt Tân Thủ (Thường)',
    starterArmor: 'Giáp Da Cứng Tân Thủ (Thường)',
    starterSkills: ['Kiếm Pháp Cơ Bản', 'Đỡ Đòn Phản Kích'],
    baseStats: { STR: 14, AGI: 12, VIT: 12, INT: 8, WIS: 8 },
    hpMax: 240,
    mpMax: 80,
    isProductionOrArt: false,
  },
  {
    id: 'berserker',
    number: 2,
    name: 'Cuồng Chiến Binh (Berserker)',
    category: 'Chiến Đấu',
    subGroup: 'Cận chiến & Phòng ngự',
    tier1Name: 'Chiến Binh Hoang Dã',
    evolutionPath: 'Chiến Binh Hoang Dã → Cuồng Chiến Sĩ → Huyết Cuồng Chiến Thần → Chiến Thần Diệt Thế',
    starterWeapon: 'Rìu Chiến Hai Tay Thô (Thường)',
    starterArmor: 'Áo Da Thú Hoang (Thường)',
    starterSkills: ['Phủ Pháp Cơ Bản', 'Cuồng Nộ Sơ Khởi'],
    baseStats: { STR: 16, AGI: 10, VIT: 14, INT: 6, WIS: 8 },
    hpMax: 270,
    mpMax: 60,
    isProductionOrArt: false,
  },
  {
    id: 'dual_blader',
    number: 3,
    name: 'Đấu Sĩ Song Đao (Dual Blader)',
    category: 'Chiến Đấu',
    subGroup: 'Cận chiến & Phòng ngự',
    tier1Name: 'Đao Khách',
    evolutionPath: 'Đao Khách → Song Đao Vũ Giả → Ảnh Vũ Đao Tôn → Tu La Đao Hoàng',
    starterWeapon: 'Cặp Đoản Đao Thép (Thường)',
    starterArmor: 'Giáp Vải Da Nhẹ (Thường)',
    starterSkills: ['Song Đao Liên Trảm', 'Bộ Pháp Né Tránh'],
    baseStats: { STR: 12, AGI: 16, VIT: 10, INT: 8, WIS: 8 },
    hpMax: 215,
    mpMax: 85,
    isProductionOrArt: false,
  },
  {
    id: 'greatsword_master',
    number: 4,
    name: 'Đại Kiếm Sĩ (Greatsword Master)',
    category: 'Chiến Đấu',
    subGroup: 'Cận chiến & Phòng ngự',
    tier1Name: 'Trọng Kiếm Sĩ',
    evolutionPath: 'Trọng Kiếm Sĩ → Phá Giáp Đại Kiếm → Cự Kiếm Bá Vương → Phá Thiên Trọng Đế',
    starterWeapon: 'Trọng Kiếm Sắt Rèn Thô (Thường)',
    starterArmor: 'Giáp Vảy Sắt Mỏng (Thường)',
    starterSkills: ['Trọng Kiếm Bổ Dọc', 'Giữ Thăng Bằng Trọng Lực'],
    baseStats: { STR: 16, AGI: 8, VIT: 15, INT: 7, WIS: 8 },
    hpMax: 265,
    mpMax: 70,
    isProductionOrArt: false,
  },
  {
    id: 'lancer',
    number: 5,
    name: 'Thương Thủ (Lancer)',
    category: 'Chiến Đấu',
    subGroup: 'Cận chiến & Phòng ngự',
    tier1Name: 'Tân Binh Thương',
    evolutionPath: 'Tân Binh Thương → Du Kỵ Thương Sĩ → Long Thương Phá Trận → Thần Thương Xuyên Không',
    starterWeapon: 'Trường Thương Gỗ Bọc Sắt (Thường)',
    starterArmor: 'Giáp Da Kỵ Binh (Thường)',
    starterSkills: ['Thương Pháp Đâm Xuyên', 'Giữ Cự Ly Chiến Đấu'],
    baseStats: { STR: 13, AGI: 14, VIT: 12, INT: 7, WIS: 8 },
    hpMax: 235,
    mpMax: 80,
    isProductionOrArt: false,
  },
  {
    id: 'monk_brawler',
    number: 6,
    name: 'Võ Sư Quyền Đạo (Monk / Brawler)',
    category: 'Chiến Đấu',
    subGroup: 'Cận chiến & Phòng ngự',
    tier1Name: 'Võ Sinh',
    evolutionPath: 'Võ Sinh → Quyền Sư → Khí Công Tông Sư → Đấu Chiến Thánh Phật',
    starterWeapon: 'Băng Quấn Tay Da Cứng (Thường)',
    starterArmor: 'Võ Phục Vải Dày (Thường)',
    starterSkills: ['Quyền Cước Cơ Bản', 'Điều Hòa Hô Hấp'],
    baseStats: { STR: 14, AGI: 14, VIT: 12, INT: 6, WIS: 10 },
    hpMax: 235,
    mpMax: 95,
    isProductionOrArt: false,
  },
  {
    id: 'executioner',
    number: 7,
    name: 'Đao Phủ (Executioner)',
    category: 'Chiến Đấu',
    subGroup: 'Cận chiến & Phòng ngự',
    tier1Name: 'Đao Thủ',
    evolutionPath: 'Đao Thủ → Đồ Tể Chiến Trường → Phán Quyết Đao Phủ → Tử Thần Đoạt Mệnh',
    starterWeapon: 'Đại Đao Phủ Rèn Sắt (Thường)',
    starterArmor: 'Áo Choàng Da Đen (Thường)',
    starterSkills: ['Trảm Kết Liễu', 'Áp Bức Tinh Thần'],
    baseStats: { STR: 15, AGI: 11, VIT: 13, INT: 7, WIS: 8 },
    hpMax: 250,
    mpMax: 75,
    isProductionOrArt: false,
  },
  {
    id: 'spellblade',
    number: 8,
    name: 'Kiếm Ma (Spellblade)',
    category: 'Chiến Đấu',
    subGroup: 'Cận chiến & Phòng ngự',
    tier1Name: 'Ma Kiếm Sĩ',
    evolutionPath: 'Ma Kiếm Sĩ → Nguyên Tố Kiếm Sư → Tinh Linh Kiếm Đế → Hỗn Nguyên Ma Kiếm Thần',
    starterWeapon: 'Trường Kiếm Khắc Rãnh Mana (Thường)',
    starterArmor: 'Áo Giáp Vải Pháp Lực (Thường)',
    starterSkills: ['Kiếm Pháp Cơ Bản', 'Phụ Ma Lưỡi Kiếm'],
    baseStats: { STR: 12, AGI: 11, VIT: 10, INT: 13, WIS: 10 },
    hpMax: 210,
    mpMax: 140,
    isProductionOrArt: false,
  },
  {
    id: 'war_dancer',
    number: 9,
    name: 'Vũ Công Chiến Trận (War Dancer)',
    category: 'Chiến Đấu',
    subGroup: 'Cận chiến & Phòng ngự',
    tier1Name: 'Chiến Vũ Giả',
    evolutionPath: 'Chiến Vũ Giả → Kiếm Vũ Tinh Linh → Nguyệt Ảnh Vũ Thánh → Thiên Vũ Nữ Thần / Chiến Tôn',
    starterWeapon: 'Kiếm Mảnh Cong Đôi (Thường)',
    starterArmor: 'Y Phục Chiến Vũ Nhẹ (Thường)',
    starterSkills: ['Kiếm Vũ Xoay Vòng', 'Linh Hoạt Khinh Thân'],
    baseStats: { STR: 11, AGI: 16, VIT: 10, INT: 9, WIS: 10 },
    hpMax: 205,
    mpMax: 110,
    isProductionOrArt: false,
  },
  {
    id: 'shield_knight',
    number: 10,
    name: 'Kỵ Sĩ Khiên (Shield Knight)',
    category: 'Chiến Đấu',
    subGroup: 'Cận chiến & Phòng ngự',
    tier1Name: 'Vệ Binh Khiên',
    evolutionPath: 'Vệ Binh Khiên → Thiết Giáp Kỵ Sĩ → Bất Hoại Pháo Đài → Thần Khiên Hộ Thế',
    starterWeapon: 'Kiếm Ngắn & Khiên Sắt Vuông (Thường)',
    starterArmor: 'Giáp Xích Tân Thủ (Thường)',
    starterSkills: ['Chắn Khiên Vững Chắc', 'Khiêu Khích Kẻ Địch'],
    baseStats: { STR: 12, AGI: 8, VIT: 17, INT: 7, WIS: 10 },
    hpMax: 300,
    mpMax: 80,
    isProductionOrArt: false,
  },
  {
    id: 'paladin',
    number: 11,
    name: 'Thánh Kỵ Sĩ (Paladin)',
    category: 'Chiến Đấu',
    subGroup: 'Cận chiến & Phòng ngự',
    tier1Name: 'Tập Sự Thánh Kỵ',
    evolutionPath: 'Tập Sự Thánh Kỵ → Quang Minh Kỵ Sĩ → Thập Tự Chinh Thống Soái → Thánh Quang Đại Đế',
    starterWeapon: 'Chùy Thánh Sắt & Khiên Tròn (Thường)',
    starterArmor: 'Giáp Sắt Phủ Áo Choàng Trắng (Thường)',
    starterSkills: ['Chấn Kích Thánh Quang', 'Hồi Phục Nhẹ'],
    baseStats: { STR: 12, AGI: 8, VIT: 15, INT: 9, WIS: 12 },
    hpMax: 275,
    mpMax: 125,
    isProductionOrArt: false,
  },
  {
    id: 'dark_knight',
    number: 12,
    name: 'Hắc Kỵ Sĩ (Dark Knight)',
    category: 'Chiến Đấu',
    subGroup: 'Cận chiến & Phòng ngự',
    tier1Name: 'Ám Kỵ Sĩ',
    evolutionPath: 'Ám Kỵ Sĩ → Vực Sâu Kỵ Sĩ → Tà Ảnh Ma Kỵ → Hắc Ám Ma Đế',
    starterWeapon: 'Trường Kiếm Đen Thô (Thường)',
    starterArmor: 'Giáp Sắt Xám Đen (Thường)',
    starterSkills: ['Hắc Ám Trảm', 'Hấp Thụ Sinh Lực Nhẹ'],
    baseStats: { STR: 14, AGI: 9, VIT: 14, INT: 10, WIS: 9 },
    hpMax: 265,
    mpMax: 110,
    isProductionOrArt: false,
  },
  {
    id: 'dragon_knight',
    number: 13,
    name: 'Long Kỵ Sĩ (Dragon Knight)',
    category: 'Chiến Đấu',
    subGroup: 'Cận chiến & Phòng ngự',
    tier1Name: 'Ngự Phong Kỵ',
    evolutionPath: 'Ngự Phong Kỵ → Á Long Kỵ Sĩ → Cự Long Kỵ Thống → Thương Khung Long Đế',
    starterWeapon: 'Kỵ Thương Thép Tập Sự (Thường)',
    starterArmor: 'Giáp Vảy Kháng Lửa Nhẹ (Thường)',
    starterSkills: ['Xung Phong Thương Kỵ', 'Cảm Ứng Thú Cưỡi'],
    baseStats: { STR: 14, AGI: 11, VIT: 14, INT: 8, WIS: 9 },
    hpMax: 260,
    mpMax: 90,
    isProductionOrArt: false,
  },
  {
    id: 'royal_guardian',
    number: 14,
    name: 'Hộ Vệ Hoàng Gia (Royal Guardian)',
    category: 'Chiến Đấu',
    subGroup: 'Cận chiến & Phòng ngự',
    tier1Name: 'Cấm Vệ Quân',
    evolutionPath: 'Cấm Vệ Quân → Thiết Huyết Hộ Vệ → Bất Tử Thủ Hộ Giả → Vĩnh Hằng Thần Vệ',
    starterWeapon: 'Kích Hoàng Gia & Khiên Nhỏ (Thường)',
    starterArmor: 'Giáp Vệ Binh Rosenheim (Thường)',
    starterSkills: ['Hộ Vệ Đồng Minh', 'Phản Đòn Cấm Vệ'],
    baseStats: { STR: 12, AGI: 9, VIT: 16, INT: 8, WIS: 11 },
    hpMax: 290,
    mpMax: 90,
    isProductionOrArt: false,
  },
  {
    id: 'juggernaut',
    number: 15,
    name: 'Kỵ Sĩ Trọng Giáp (Juggernaut)',
    category: 'Chiến Đấu',
    subGroup: 'Cận chiến & Phòng ngự',
    tier1Name: 'Trọng Giáp Binh',
    evolutionPath: 'Trọng Giáp Binh → Thiết Sơn Chiến Xa → Bất Động Minh Vương → Thái Sơn Cự Thần',
    starterWeapon: 'Búa Tạ Chiến Đấu (Thường)',
    starterArmor: 'Giáp Tấm Sắt Dày (Thường)',
    starterSkills: ['Bất Động Kháng Đẩy Lùi', 'Chấn Động Mặt Đất'],
    baseStats: { STR: 14, AGI: 6, VIT: 18, INT: 6, WIS: 10 },
    hpMax: 320,
    mpMax: 65,
    isProductionOrArt: false,
  },
  {
    id: 'mercenary',
    number: 16,
    name: 'Lính Đánh Thuê (Mercenary)',
    category: 'Chiến Đấu',
    subGroup: 'Cận chiến & Phòng ngự',
    tier1Name: 'Lính Đánh Thuê',
    evolutionPath: 'Lính Đánh Thuê → Đội Trưởng Chiến Đoàn → Bách Chiến Lãnh Chúa → Chiến Tranh Chi Vương',
    starterWeapon: 'Kiếm Rộng Đánh Thuê (Thường)',
    starterArmor: 'Giáp Da Gia Cố Đinh Tán (Thường)',
    starterSkills: ['Chiến Thuật Thực Chiến', 'Sinh Tồn Hoang Dã'],
    baseStats: { STR: 14, AGI: 12, VIT: 13, INT: 8, WIS: 9 },
    hpMax: 250,
    mpMax: 80,
    isProductionOrArt: false,
  },
  {
    id: 'sky_cavalier',
    number: 17,
    name: 'Kỵ Sĩ Bầu Trời (Sky Cavalier)',
    category: 'Chiến Đấu',
    subGroup: 'Cận chiến & Phòng ngự',
    tier1Name: 'Không Kỵ Tập Sự',
    evolutionPath: 'Không Kỵ Tập Sự → Vân Kỵ Sĩ → Bão Tố Không Kỵ → Thiên Không Bá Chủ',
    starterWeapon: 'Thương Gió Mảnh (Thường)',
    starterArmor: 'Giáp Da Chống Gió (Thường)',
    starterSkills: ['Giữ Thăng Bằng Trên Không', 'Đâm Lao Không Chiến'],
    baseStats: { STR: 12, AGI: 15, VIT: 11, INT: 8, WIS: 10 },
    hpMax: 225,
    mpMax: 95,
    isProductionOrArt: false,
  },
  {
    id: 'gladiator',
    number: 18,
    name: 'Đấu Sĩ Giác Đấu (Gladiator)',
    category: 'Chiến Đấu',
    subGroup: 'Cận chiến & Phòng ngự',
    tier1Name: 'Đấu Sĩ',
    evolutionPath: 'Đấu Sĩ → Quán Quân Đấu Trường → Bất Bại Chiến Vương → Đấu Thần Vĩnh Cửu',
    starterWeapon: 'Kiếm Ngắn & Lưới Đấu Trường (Thường)',
    starterArmor: 'Giáp Vai Giác Đấu (Thường)',
    starterSkills: ['Đọc Chiêu Đấu Tay Đôi', 'Bùng Nổ Sĩ Khí'],
    baseStats: { STR: 15, AGI: 13, VIT: 13, INT: 7, WIS: 8 },
    hpMax: 255,
    mpMax: 75,
    isProductionOrArt: false,
  },

  // === NHÓM 2A: XẠ THỦ & SÁT THỦ (8) ===
  {
    id: 'archer',
    number: 19,
    name: 'Cung Thủ (Archer)',
    category: 'Chiến Đấu',
    subGroup: 'Xạ thủ & Sát thủ',
    tier1Name: 'Cung Thủ',
    evolutionPath: 'Cung Thủ → Du Hiệp Rừng Xanh → Thần Tiễn Thủ → Truy Tinh Xạ Thần',
    starterWeapon: 'Cung Gỗ Tần Bì & 30 Mũi Tên (Thường)',
    starterArmor: 'Áo Da Xanh Thợ Săn (Thường)',
    starterSkills: ['Bắn Cung Cơ Bản', 'Quan Sát Dấu Vết'],
    baseStats: { STR: 10, AGI: 16, VIT: 10, INT: 9, WIS: 11 },
    hpMax: 200,
    mpMax: 95,
    isProductionOrArt: false,
  },
  {
    id: 'gunner',
    number: 20,
    name: 'Xạ Thủ Súng Ma Pháp (Gunner)',
    category: 'Chiến Đấu',
    subGroup: 'Xạ thủ & Sát thủ',
    tier1Name: 'Pháo Thủ Tập Sự',
    evolutionPath: 'Pháo Thủ Tập Sự → Ma Đạo Xạ Thủ → Trọng Pháo Công Thành Sư → Hủy Diệt Ma Pháo Đế',
    starterWeapon: 'Súng Hỏa Mai Ma Đạo Cũ (Thường)',
    starterArmor: 'Áo Khoác Da Kháng Cháy (Thường)',
    starterSkills: ['Ngắm Bắn Ma Đạo', 'Bảo Dưỡng Nòng Súng'],
    baseStats: { STR: 9, AGI: 15, VIT: 10, INT: 13, WIS: 9 },
    hpMax: 195,
    mpMax: 120,
    isProductionOrArt: false,
  },
  {
    id: 'crossbowman',
    number: 21,
    name: 'Nỏ Thủ Cơ Giới (Crossbowman)',
    category: 'Chiến Đấu',
    subGroup: 'Xạ thủ & Sát thủ',
    tier1Name: 'Thợ Săn Nỏ',
    evolutionPath: 'Thợ Săn Nỏ → Liên Nỏ Tinh Nhuệ → Ám Ảnh Nỏ Thần → Thiên Cơ Xạ Vương',
    starterWeapon: 'Nỏ Gỗ Lò Xo & 25 Tên Nỏ (Thường)',
    starterArmor: 'Giáp Da Nhẹ Đeo Bao Tên (Thường)',
    starterSkills: ['Nạp Tên Nỏ Nhanh', 'Xạ Kích Điểm Yếu'],
    baseStats: { STR: 11, AGI: 15, VIT: 10, INT: 11, WIS: 9 },
    hpMax: 205,
    mpMax: 100,
    isProductionOrArt: false,
  },
  {
    id: 'assassin',
    number: 22,
    name: 'Sát Thủ (Assassin)',
    category: 'Chiến Đấu',
    subGroup: 'Xạ thủ & Sát thủ',
    tier1Name: 'Đạo Tặc',
    evolutionPath: 'Đạo Tặc → Ảnh Sát Thủ → Vô Ảnh Thích Khách → Hư Không Ám Đế',
    starterWeapon: 'Chủy Thủ Thép Đen (Thường)',
    starterArmor: 'Y Phục Dạ Hành (Thường)',
    starterSkills: ['Ẩn Thân Sơ Cấp', 'Đâm Lén Yếu Huyệt'],
    baseStats: { STR: 11, AGI: 17, VIT: 9, INT: 9, WIS: 10 },
    hpMax: 185,
    mpMax: 100,
    isProductionOrArt: false,
  },
  {
    id: 'ninja',
    number: 23,
    name: 'Ninja / Nhẫn Giả',
    category: 'Chiến Đấu',
    subGroup: 'Xạ thủ & Sát thủ',
    tier1Name: 'Hạ Nhẫn',
    evolutionPath: 'Hạ Nhẫn → Thượng Nhẫn → Ảnh Nhẫn Tông Sư → Quỷ Thần Nhẫn Đế',
    starterWeapon: 'Nhẫn Đao Ngắn & 10 Phi Tiêu (Thường)',
    starterArmor: 'Trang Phục Nhẫn Giả Đen (Thường)',
    starterSkills: ['Ném Phi Tiêu', 'Khinh Công Leo Tường'],
    baseStats: { STR: 10, AGI: 17, VIT: 9, INT: 11, WIS: 9 },
    hpMax: 185,
    mpMax: 115,
    isProductionOrArt: false,
  },
  {
    id: 'treasure_hunter',
    number: 24,
    name: 'Đạo Tặc Kho Báu (Treasure Hunter)',
    category: 'Chiến Đấu',
    subGroup: 'Xạ thủ & Sát thủ',
    tier1Name: 'Kẻ Trộm Mộ',
    evolutionPath: 'Kẻ Trộm Mộ → Thợ Săn Di Tích → Đại Đạo Tặc Bóng Đêm → Quái Đạo Thần Trộm',
    starterWeapon: 'Dao Găm & Bộ Chìa Phá Khóa (Thường)',
    starterArmor: 'Áo Khoác Nhiều Túi Da (Thường)',
    starterSkills: ['Phát Hiện Cạm Bẫy', 'Mở Khóa Rương Cổ'],
    baseStats: { STR: 9, AGI: 16, VIT: 10, INT: 10, WIS: 11 },
    hpMax: 195,
    mpMax: 100,
    isProductionOrArt: false,
  },
  {
    id: 'poison_master',
    number: 25,
    name: 'Độc Sư (Poison Master)',
    category: 'Chiến Đấu',
    subGroup: 'Xạ thủ & Sát thủ',
    tier1Name: 'Dược Độc Đồ',
    evolutionPath: 'Dược Độc Đồ → Độc Ảnh Thích Khách → Vạn Độc Tôn Giả → Ôn Dịch Ma Thần',
    starterWeapon: 'Dao Tẩm Độc & Ống Thổi Kim (Thường)',
    starterArmor: 'Áo Choàng Kháng Độc Nhẹ (Thường)',
    starterSkills: ['Điều Chế Độc Dược Sơ Cấp', 'Nhận Diện Thảo Độc'],
    baseStats: { STR: 9, AGI: 14, VIT: 10, INT: 14, WIS: 9 },
    hpMax: 190,
    mpMax: 130,
    isProductionOrArt: false,
  },
  {
    id: 'monster_hunter',
    number: 26,
    name: 'Thợ Săn Quái Vật (Monster Hunter)',
    category: 'Chiến Đấu',
    subGroup: 'Xạ thủ & Sát thủ',
    tier1Name: 'Thợ Săn',
    evolutionPath: 'Thợ Săn → Chuyên Gia Săn Boss → Đồ Long Liệp Nhân → Hoang Dã Thần Liệp',
    starterWeapon: 'Dao Săn Thú & Bẫy Sắt Nhỏ (Thường)',
    starterArmor: 'Giáp Da Sói Hoang (Thường)',
    starterSkills: ['Đặt Bẫy Săn Quái', 'Lột Da & Giải Phẫu Quái'],
    baseStats: { STR: 13, AGI: 14, VIT: 12, INT: 8, WIS: 9 },
    hpMax: 230,
    mpMax: 85,
    isProductionOrArt: false,
  },

  // === NHÓM 2B: PHÁP SƯ & TRIỆU HỒI (8) ===
  {
    id: 'elementalist',
    number: 27,
    name: 'Pháp Sư Nguyên Tố (Elementalist)',
    category: 'Chiến Đấu',
    subGroup: 'Pháp sư & Triệu hồi',
    tier1Name: 'Học Đồ Pháp Sư',
    evolutionPath: 'Học Đồ Pháp Sư → Đại Pháp Sư Nguyên Tố → Nguyên Tố Hiền Giả → Pháp Thần Sáng Thế',
    starterWeapon: 'Trượng Gỗ Dẫn Mana (Thường)',
    starterArmor: 'Áo Choàng Học Đồ Vải Xanh (Thường)',
    starterSkills: ['Mũi Tên Ma Pháp', 'Thiền Định Hồi Mana'],
    baseStats: { STR: 6, AGI: 9, VIT: 8, INT: 17, WIS: 14 },
    hpMax: 155,
    mpMax: 210,
    isProductionOrArt: false,
  },
  {
    id: 'pyromancer',
    number: 28,
    name: 'Hỏa Pháp Sư (Pyromancer)',
    category: 'Chiến Đấu',
    subGroup: 'Pháp sư & Triệu hồi',
    tier1Name: 'Hỏa Đồ',
    evolutionPath: 'Hỏa Đồ → Viêm Ma Đạo Sư → Phượng Hoàng Hỏa Sư → Thái Dương Viêm Đế',
    starterWeapon: 'Trượng Khảm Đá Lửa Thô (Thường)',
    starterArmor: 'Áo Choàng Đỏ Kháng Nhiệt (Thường)',
    starterSkills: ['Cầu Lửa Sơ Cấp', 'Nhóm Lửa Sinh Tồn'],
    baseStats: { STR: 6, AGI: 9, VIT: 9, INT: 18, WIS: 12 },
    hpMax: 160,
    mpMax: 205,
    isProductionOrArt: false,
  },
  {
    id: 'cryomancer',
    number: 29,
    name: 'Băng Pháp Sư (Cryomancer)',
    category: 'Chiến Đấu',
    subGroup: 'Pháp sư & Triệu hồi',
    tier1Name: 'Băng Đồ',
    evolutionPath: 'Băng Đồ → Hàn Sương Pháp Sư → Băng Hà Đại Hiền → Tuyệt Đối Linh Độ Thần',
    starterWeapon: 'Trượng Tinh Thể Băng Nhỏ (Thường)',
    starterArmor: 'Áo Choàng Lông Giữ Ấm (Thường)',
    starterSkills: ['Mũi Nhọn Băng Giá', 'Làm Chậm Hàn Khí'],
    baseStats: { STR: 6, AGI: 9, VIT: 9, INT: 17, WIS: 13 },
    hpMax: 160,
    mpMax: 205,
    isProductionOrArt: false,
  },
  {
    id: 'electromancer',
    number: 30,
    name: 'Lôi Pháp Sư (Electromancer)',
    category: 'Chiến Đấu',
    subGroup: 'Pháp sư & Triệu hồi',
    tier1Name: 'Lôi Đồ',
    evolutionPath: 'Lôi Đồ → Lôi Đình Pháp Sư → Thiên Lôi Chưởng Khống Giả → Lôi Phạt Thần Đế',
    starterWeapon: 'Trượng Đồng Dẫn Sét (Thường)',
    starterArmor: 'Áo Choàng Tím Kháng Tĩnh Điện (Thường)',
    starterSkills: ['Tia Sét Sơ Cấp', 'Phản Xạ Điện Lưu'],
    baseStats: { STR: 6, AGI: 11, VIT: 8, INT: 17, WIS: 12 },
    hpMax: 155,
    mpMax: 200,
    isProductionOrArt: false,
  },
  {
    id: 'summoner',
    number: 31,
    name: 'Triệu Hồi Sư (Summoner)',
    category: 'Chiến Đấu',
    subGroup: 'Pháp sư & Triệu hồi',
    tier1Name: 'Triệu Hồi Tập Sự',
    evolutionPath: 'Triệu Hồi Tập Sự → Khế Ước Triệu Hồi Sư → Vạn Thú Triệu Hồi Vương → Chư Thần Triệu Hoán Đế',
    starterWeapon: 'Sách Khế Ước & Trượng Ngắn (Thường)',
    starterArmor: 'Áo Choàng Du Hành (Thường)',
    starterSkills: ['Triệu Hồi Linh Thú Nhỏ', 'Cảm Thông Linh Hồn'],
    baseStats: { STR: 6, AGI: 9, VIT: 9, INT: 16, WIS: 14 },
    hpMax: 165,
    mpMax: 200,
    isProductionOrArt: false,
  },
  {
    id: 'necromancer',
    number: 32,
    name: 'Tử Linh Pháp Sư (Necromancer)',
    category: 'Chiến Đấu',
    subGroup: 'Pháp sư & Triệu hồi',
    tier1Name: 'Hắc Ám Học Đồ',
    evolutionPath: 'Hắc Ám Học Đồ → Triệu Hồi Xác Sống → Vong Linh Quân Vương → Tử Thần Đại Đế',
    starterWeapon: 'Trượng Xương Thú Khô (Thường)',
    starterArmor: 'Áo Choàng Trùm Đầu Xám Đen (Thường)',
    starterSkills: ['Gọi Bộ Xương Yếu', 'Lời Nguyền Suy Nhược'],
    baseStats: { STR: 6, AGI: 8, VIT: 9, INT: 17, WIS: 14 },
    hpMax: 160,
    mpMax: 210,
    isProductionOrArt: false,
  },
  {
    id: 'chrono_mage',
    number: 33,
    name: 'Thuật Sĩ Thời Không (Chrono Mage)',
    category: 'Chiến Đấu',
    subGroup: 'Pháp sư & Triệu hồi',
    tier1Name: 'Tinh Chiêm Sư',
    evolutionPath: 'Tinh Chiêm Sư → Không Gian Thuật Sĩ → Thời Không Hành Giả → Chúa Tể Thời Không',
    starterWeapon: 'Đồng Hồ Cát Ma Pháp (Thường)',
    starterArmor: 'Áo Choàng Tinh Tú (Thường)',
    starterSkills: ['Dịch Chuyển Bước Ngắn', 'Cảm Nhận Dòng Thời Gian'],
    baseStats: { STR: 6, AGI: 10, VIT: 8, INT: 16, WIS: 14 },
    hpMax: 155,
    mpMax: 210,
    isProductionOrArt: false,
  },
  {
    id: 'illusionist',
    number: 34,
    name: 'Huyễn Thuật Sư (Illusionist)',
    category: 'Chiến Đấu',
    subGroup: 'Pháp sư & Triệu hồi',
    tier1Name: 'Mê Hoặc Sư',
    evolutionPath: 'Mê Hoặc Sư → Ảo Ảnh Đại Sư → Mộng Cảnh Chi Chủ → Chân Lý Ảo Thần',
    starterWeapon: 'Gương Bạc Nhỏ Khắc Phù (Thường)',
    starterArmor: 'Áo Choàng Lụa Mờ (Thường)',
    starterSkills: ['Tạo Bóng Ảo Ngắn', 'Nhiễu Loạn Thị Giác'],
    baseStats: { STR: 6, AGI: 11, VIT: 8, INT: 16, WIS: 13 },
    hpMax: 155,
    mpMax: 200,
    isProductionOrArt: false,
  },

  // === NHÓM HỖ TRỢ & TRỊ LIỆU (6) ===
  {
    id: 'priest',
    number: 35,
    name: 'Mục Sư (Priest)',
    category: 'Hỗ Trợ',
    subGroup: 'Hỗ trợ & Trị liệu',
    tier1Name: 'Tu Sĩ',
    evolutionPath: 'Tu Sĩ → Đại Mục Sư → Thánh Quang Giáo Hoàng → Thần Sứ Cứu Rỗi',
    starterWeapon: 'Quyền Trượng Thánh Giá Gỗ (Thường)',
    starterArmor: 'Tu Phục Trắng Giáo Hội (Thường)',
    starterSkills: ['Trị Liệu Sơ Cấp', 'Chúc Phúc Bền Bỉ'],
    baseStats: { STR: 7, AGI: 8, VIT: 11, INT: 12, WIS: 17 },
    hpMax: 190,
    mpMax: 205,
    isProductionOrArt: false,
  },
  {
    id: 'battle_cleric',
    number: 36,
    name: 'Tu Sĩ Chiến Đấu (Battle Cleric)',
    category: 'Hỗ Trợ',
    subGroup: 'Hỗ trợ & Trị liệu',
    tier1Name: 'Võ Tăng Thánh Điện',
    evolutionPath: 'Võ Tăng Thánh Điện → Thẩm Phán Quan → Chiến Thần Tế Tư → Thần Phạt Đại Tế Tư',
    starterWeapon: 'Chùy Sắt Thánh Điện (Thường)',
    starterArmor: 'Giáp Vải Bọc Sắt Nhẹ (Thường)',
    starterSkills: ['Đập Chùy Thanh Tẩy', 'Hồi Máu Cận Chiến'],
    baseStats: { STR: 12, AGI: 9, VIT: 13, INT: 9, WIS: 13 },
    hpMax: 235,
    mpMax: 145,
    isProductionOrArt: false,
  },
  {
    id: 'bard',
    number: 37,
    name: 'Nhạc Công Chiến Trường (Bard)',
    category: 'Hỗ Trợ',
    subGroup: 'Hỗ trợ & Trị liệu',
    tier1Name: 'Nghệ Sĩ Lang Thang',
    evolutionPath: 'Nghệ Sĩ Lang Thang → Chiến Ca Nhạc Sư → Thiên Âm Đại Sư → Thần Khúc Chi Chủ',
    starterWeapon: 'Đàn Lute Gỗ Phong (Thường)',
    starterArmor: 'Áo Khoác Nghệ Sĩ Du Ca (Thường)',
    starterSkills: ['Khúc Ca Khích Lệ', 'Giai Điệu Hồi Thể Lực'],
    baseStats: { STR: 7, AGI: 12, VIT: 9, INT: 12, WIS: 14 },
    hpMax: 175,
    mpMax: 165,
    isProductionOrArt: false,
  },
  {
    id: 'oracle',
    number: 38,
    name: 'Tiên Tri / Chiêm Tinh Sư (Oracle)',
    category: 'Hỗ Trợ',
    subGroup: 'Hỗ trợ & Trị liệu',
    tier1Name: 'Bói Toán Sư',
    evolutionPath: 'Bói Toán Sư → Tinh Tượng Hiền Giả → Vận Mệnh Khuy Thị Giả → Thiên Cơ Thần Toán',
    starterWeapon: 'Quả Cầu Pha Lê Đục (Thường)',
    starterArmor: 'Áo Choàng Chiêm Tinh (Thường)',
    starterSkills: ['Cảnh Báo Nguy Hiểm', 'Soi Dấu Vận Mệnh'],
    baseStats: { STR: 6, AGI: 9, VIT: 9, INT: 14, WIS: 16 },
    hpMax: 165,
    mpMax: 195,
    isProductionOrArt: false,
  },
  {
    id: 'shaman',
    number: 39,
    name: 'Vu Sư Bộ Lạc (Shaman)',
    category: 'Hỗ Trợ',
    subGroup: 'Hỗ trợ & Trị liệu',
    tier1Name: 'Vu Đồ',
    evolutionPath: 'Vu Đồ → Linh Hồn Vu Sư → Đại Vu Tế → Nguyên Thủy Thần Vu',
    starterWeapon: 'Gậy Vật Tổ Gắn Lông Vũ (Thường)',
    starterArmor: 'Trang Phục Da Bộ Lạc (Thường)',
    starterSkills: ['Vật Tổ Hồi Phục', 'Cầu Nguyện Tự Nhiên'],
    baseStats: { STR: 8, AGI: 9, VIT: 11, INT: 13, WIS: 14 },
    hpMax: 190,
    mpMax: 175,
    isProductionOrArt: false,
  },
  {
    id: 'beast_tamer',
    number: 40,
    name: 'Hiền Giả Thuần Hóa (Beast Tamer)',
    category: 'Hỗ Trợ',
    subGroup: 'Hỗ trợ & Trị liệu',
    tier1Name: 'Người Thuần Thú',
    evolutionPath: 'Người Thuần Thú → Ngự Thú Đại Sư → Cự Long Ngự Sư → Vạn Thú Chi Hoàng',
    starterWeapon: 'Roi Da Thuần Thú & Còi Xương (Thường)',
    starterArmor: 'Giáp Da Thú Rừng (Thường)',
    starterSkills: ['Trấn An Dã Thú', 'Thuần Hóa Sơ Cấp'],
    baseStats: { STR: 9, AGI: 12, VIT: 11, INT: 10, WIS: 13 },
    hpMax: 205,
    mpMax: 145,
    isProductionOrArt: false,
  },

  // === NHÓM SẢN XUẤT & NGHỆ THUẬT (12 — Cân bằng tuyệt đối, HP/Thủ thấp, cần Party ra vùng nguy hiểm) ===
  {
    id: 'sculptor',
    number: 41,
    name: 'Nhà Điêu Khắc (Sculptor)',
    category: 'Sản Xuất & Nghệ Thuật',
    subGroup: 'Nghệ thuật & Thủ công',
    tier1Name: 'Thợ Chạm Khắc',
    evolutionPath: 'Thợ Chạm Khắc → Nhà Điêu Khắc Tinh Xảo → Đại Sư Tạc Tượng → Tông Sư Nghệ Thuật Hoàng Gia',
    starterWeapon: 'Dao Khắc Gỗ Thép Rèn (Dụng cụ · Thường)',
    starterArmor: 'Tạp Dề Da Nghệ Nhân (Thủ thấp)',
    starterSkills: ['Chạm Khắc Gỗ Sơ Cấp', 'Thủ Công Tinh Tế'],
    baseStats: { STR: 8, AGI: 12, VIT: 8, INT: 11, WIS: 12 },
    hpMax: 140,
    mpMax: 115,
    isProductionOrArt: true,
  },
  {
    id: 'painter',
    number: 42,
    name: 'Họa Sĩ Ma Pháp (Painter)',
    category: 'Sản Xuất & Nghệ Thuật',
    subGroup: 'Nghệ thuật & Thủ công',
    tier1Name: 'Họa Đồ',
    evolutionPath: 'Họa Đồ → Họa Sĩ Phong Cảnh → Đại Họa Sư Hoàng Gia → Tông Sư Hội Họa',
    starterWeapon: 'Bộ Cọ Vẽ Lông Sóc & Bảng Màu (Dụng cụ · Thường)',
    starterArmor: 'Áo Vải Họa Sĩ (Thủ thấp)',
    starterSkills: ['Phác Thảo Chân Dung', 'Vẽ Bản Đồ Địa Hình'],
    baseStats: { STR: 6, AGI: 12, VIT: 7, INT: 13, WIS: 13 },
    hpMax: 130,
    mpMax: 130,
    isProductionOrArt: true,
  },
  {
    id: 'architect',
    number: 43,
    name: 'Kiến Trúc Sư (Architect)',
    category: 'Sản Xuất & Nghệ Thuật',
    subGroup: 'Xây dựng & Kỹ thuật',
    tier1Name: 'Thợ Xây',
    evolutionPath: 'Thợ Xây → Kiến Trúc Sư Thành Thị → Đại Sư Công Trình → Bậc Thầy Kỳ Quan',
    starterWeapon: 'Búa Thợ Xây & Thước Đo Chuẩn (Dụng cụ · Thường)',
    starterArmor: 'Áo Vải Dày Công Trường (Thủ thấp)',
    starterSkills: ['Đọc Bản Vẽ Công Trình', 'Sửa Chữa Tường & Nhà'],
    baseStats: { STR: 10, AGI: 9, VIT: 10, INT: 12, WIS: 11 },
    hpMax: 155,
    mpMax: 105,
    isProductionOrArt: true,
  },
  {
    id: 'blacksmith',
    number: 44,
    name: 'Thợ Rèn Thần Khí (Blacksmith)',
    category: 'Sản Xuất & Nghệ Thuật',
    subGroup: 'Rèn đúc & Chế tác',
    tier1Name: 'Học Việc Lò Rèn',
    evolutionPath: 'Học Việc Lò Rèn → Đại Sư Rèn Đúc → Thần Tượng Đúc Binh → Bậc Thầy Rèn Đúc',
    starterWeapon: 'Búa Rèn Sắt Học Việc (Dụng cụ · Thường)',
    starterArmor: 'Tạp Dề Da Chống Bỏng (Thủ thấp)',
    starterSkills: ['Rèn Sắt Cơ Bản', 'Sửa Chữa Trang Bị'],
    baseStats: { STR: 12, AGI: 9, VIT: 11, INT: 9, WIS: 10 },
    hpMax: 165,
    mpMax: 90,
    isProductionOrArt: true,
  },
  {
    id: 'alchemist',
    number: 45,
    name: 'Nhà Giả Kim (Alchemist)',
    category: 'Sản Xuất & Nghệ Thuật',
    subGroup: 'Dược phẩm & Giả kim',
    tier1Name: 'Dược Sĩ Tập Sự',
    evolutionPath: 'Dược Sĩ Tập Sự → Đại Sư Giả Kim → Hiền Giả Chi Thạch Sư → Bậc Thầy Giả Kim',
    starterWeapon: 'Bộ Bình Thủy Tinh & Cối Nghiền (Dụng cụ · Thường)',
    starterArmor: 'Áo Choàng Vải Phòng Thí Nghiệm (Thủ thấp)',
    starterSkills: ['Pha Chế Thuốc Hồi Máu Nhẹ', 'Giám Định Thảo Dược'],
    baseStats: { STR: 6, AGI: 10, VIT: 8, INT: 15, WIS: 12 },
    hpMax: 135,
    mpMax: 145,
    isProductionOrArt: true,
  },
  {
    id: 'magitech_engineer',
    number: 46,
    name: 'Kỹ Sư Ma Đạo Cơ Giới (Magitech Engineer)',
    category: 'Sản Xuất & Nghệ Thuật',
    subGroup: 'Cơ khí & Ma đạo',
    tier1Name: 'Thợ Máy',
    evolutionPath: 'Thợ Máy → Ma Đạo Công Trình Sư → Chiến Hạm Thiết Kế Sư → Thiên Cơ Công Tượng',
    starterWeapon: 'Cờ Lê Thép & Tua Vít Ma Đạo (Dụng cụ · Thường)',
    starterArmor: 'Áo Da Kèm Kính Bảo Hộ (Thủ thấp)',
    starterSkills: ['Lắp Ráp Cơ Giới Nhỏ', 'Bảo Trì Động Cơ Ma Đạo'],
    baseStats: { STR: 8, AGI: 11, VIT: 9, INT: 14, WIS: 10 },
    hpMax: 145,
    mpMax: 130,
    isProductionOrArt: true,
  },
  {
    id: 'runesmith',
    number: 47,
    name: 'Nghệ Nhân Phù Văn (Runesmith)',
    category: 'Sản Xuất & Nghệ Thuật',
    subGroup: 'Khắc ấn & Phù văn',
    tier1Name: 'Khắc Ấn Sư',
    evolutionPath: 'Khắc Ấn Sư → Đại Sư Phù Văn → Trận Pháp Tông Sư → Bậc Thầy Khắc Ấn',
    starterWeapon: 'Bút Khắc Đá Mana (Dụng cụ · Thường)',
    starterArmor: 'Áo Choàng Vải Khắc Phù (Thủ thấp)',
    starterSkills: ['Khắc Phù Văn Sơ Cấp', 'Phân Tích Ma Trận'],
    baseStats: { STR: 7, AGI: 10, VIT: 8, INT: 15, WIS: 12 },
    hpMax: 135,
    mpMax: 150,
    isProductionOrArt: true,
  },
  {
    id: 'gourmet_chef',
    number: 48,
    name: 'Đầu Bếp Hoàng Gia (Gourmet Chef)',
    category: 'Sản Xuất & Nghệ Thuật',
    subGroup: 'Ẩm thực & Sinh tồn',
    tier1Name: 'Phụ Bếp',
    evolutionPath: 'Phụ Bếp → Bếp Trưởng Danh Vọng → Mỹ Thực Tông Sư → Bậc Thầy Ẩm Thực',
    starterWeapon: 'Dao Làm Bếp Thép Trắng & Chảo Gang (Dụng cụ · Thường)',
    starterArmor: 'Đồng Phục Bếp Vải Mỏng (Thủ thấp)',
    starterSkills: ['Nấu Ăn Dã Ngoại', 'Sơ Chế Nguyên Liệu Quái'],
    baseStats: { STR: 8, AGI: 12, VIT: 10, INT: 10, WIS: 11 },
    hpMax: 150,
    mpMax: 105,
    isProductionOrArt: true,
  },
  {
    id: 'tailor',
    number: 49,
    name: 'Thợ May Ma Pháp (Tailor)',
    category: 'Sản Xuất & Nghệ Thuật',
    subGroup: 'Phục trang & Thủ công',
    tier1Name: 'Thợ May',
    evolutionPath: 'Thợ May → Nhà Thiết Kế Chiến Bào → Thiên Y Đại Sư → Bậc Thầy Phục Trang',
    starterWeapon: 'Kéo Cắt Vải & Bộ Kim Chỉ Ma Lực (Dụng cụ · Thường)',
    starterArmor: 'Áo Vải Lanh Tự May (Thủ thấp)',
    starterSkills: ['May Vá Cơ Bản', 'Vá Giáp Vải & Da'],
    baseStats: { STR: 6, AGI: 13, VIT: 8, INT: 12, WIS: 12 },
    hpMax: 135,
    mpMax: 125,
    isProductionOrArt: true,
  },
  {
    id: 'jeweler',
    number: 50,
    name: 'Thợ Kim Hoàn (Jeweler)',
    category: 'Sản Xuất & Nghệ Thuật',
    subGroup: 'Đá quý & Thủ công',
    tier1Name: 'Thợ Mài Đá',
    evolutionPath: 'Thợ Mài Đá → Nghệ Nhân Khảm Ngọc → Bảo Thạch Tông Sư → Bậc Thầy Chế Tác',
    starterWeapon: 'Kính Lúp & Dũa Mài Đá Quý (Dụng cụ · Thường)',
    starterArmor: 'Áo Ghi-lê Nghệ Nhân (Thủ thấp)',
    starterSkills: ['Mài Đá Quý Sơ Cấp', 'Giám Định Ngọc & Khoáng'],
    baseStats: { STR: 6, AGI: 13, VIT: 8, INT: 12, WIS: 12 },
    hpMax: 135,
    mpMax: 120,
    isProductionOrArt: true,
  },
  {
    id: 'merchant',
    number: 51,
    name: 'Thương Nhân Liên Lục Địa (Merchant)',
    category: 'Sản Xuất & Nghệ Thuật',
    subGroup: 'Kinh tế & Thương mại',
    tier1Name: 'Tiểu Thương',
    evolutionPath: 'Tiểu Thương → Hội Trưởng Thương Hội → Tài Phiệt Bầu Trời → Đại Thương Nhân Lục Địa',
    starterWeapon: 'Sổ Sách Thương Hội & Cân Tiểu Ly (Dụng cụ · Thường)',
    starterArmor: 'Áo Choàng Du Thương (Thủ thấp)',
    starterSkills: ['Mặc Cả & Đàm Phán', 'Định Giá Hàng Hóa'],
    baseStats: { STR: 7, AGI: 11, VIT: 9, INT: 12, WIS: 13 },
    hpMax: 145,
    mpMax: 110,
    isProductionOrArt: true,
  },
  {
    id: 'miner_archaeologist',
    number: 52,
    name: 'Thợ Mỏ & Khảo Cổ (Miner & Archaeologist)',
    category: 'Sản Xuất & Nghệ Thuật',
    subGroup: 'Khai khoáng & Khảo cổ',
    tier1Name: 'Thợ Đào Mỏ',
    evolutionPath: 'Thợ Đào Mỏ → Thám Hiểm Gia Địa Chất → Chuyên Gia Khai Quật Cổ Đại → Bậc Thầy Khảo Cổ',
    starterWeapon: 'Cuốc Chim Sắt & Đèn Lồng Hầm Mỏ (Dụng cụ · Thường)',
    starterArmor: 'Áo Da Dày Kháng Bụi Đá (Thủ thấp)',
    starterSkills: ['Khai Thác Quặng Sơ Cấp', 'Nhận Diện Cổ Vật'],
    baseStats: { STR: 11, AGI: 9, VIT: 12, INT: 10, WIS: 10 },
    hpMax: 165,
    mpMax: 95,
    isProductionOrArt: true,
  },
];

export function getEidolonClassById(id?: string): EidolonClassOption {
  return (
    EIDOLON_52_CLASSES.find((c) => c.id === id) ||
    EIDOLON_52_CLASSES.find((c) => c.id === 'sculptor') ||
    EIDOLON_52_CLASSES[0]
  );
}

export function getEidolonClassByName(name?: string): EidolonClassOption | undefined {
  if (!name) return undefined;
  const lower = name.toLowerCase();
  return EIDOLON_52_CLASSES.find(
    (c) =>
      c.name.toLowerCase() === lower ||
      c.tier1Name.toLowerCase() === lower ||
      lower.includes(c.tier1Name.toLowerCase()) ||
      c.name.toLowerCase().includes(lower),
  );
}

export function getEidolonRegionById(id?: string): EidolonRegionOption {
  return EIDOLON_8_REGIONS.find((r) => r.id === id) || EIDOLON_8_REGIONS[0];
}

export function clampEidolonStarterVillageNumber(
  raw: unknown,
  fallback = 428,
): number {
  const parsed =
    typeof raw === 'number'
      ? raw
      : Number(String(raw ?? '').replace(/[^\d]/g, ''));
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return Math.max(1, Math.min(1000, Math.round(parsed)));
}

export function formatEidolonStarterVillageName(num: number): string {
  const safe = clampEidolonStarterVillageNumber(num);
  return `Làng Tân Thủ #${String(safe).padStart(4, '0')}`;
}

export function randomEidolonStarterVillageNumber(): number {
  return Math.floor(Math.random() * 1000) + 1;
}

export function formatEidolonHudRegionLine(meta: MvuEidolonVrmmoMeta): string {
  const village = (meta.starterVillage || '').trim();
  const region = (meta.region || '').trim();
  const subLoc = (meta.subLocation || '').trim();
  if (!meta.hasGraduatedStarterVillage && meta.level < 10) {
    if (village && region) {
      return `${village} (Lv.1–9 · Đích đến: ${region})`;
    }
    return village || subLoc || region || '';
  }
  return [region, subLoc].filter(Boolean).join(' · ');
}

export function formatEidolonRealWorldContextTag(meta: MvuEidolonVrmmoMeta): string {
  const loc =
    (meta.realWorldLocation || '').trim() ||
    [meta.realCity, meta.realCountry].filter(Boolean).join(', ');
  const comp = (meta.realWorldCompanions || '').trim();
  const hasCompanions =
    Boolean(comp) &&
    !/^(?:không|không có|chưa có|chưa xác định|ở một mình|một mình|none|n\/a|-)/i.test(comp);
  return hasCompanions ? `${loc} · Cùng ${comp}` : loc;
}

export const EIDOLON_EQUIPMENT_SLOT_META: Array<{
  key: EidolonEquipmentSlotKey;
  label: string;
  shortLabel: string;
  subLabel: string;
}> = [
  {
    key: 'mainHand',
    label: 'Vũ khí chính',
    shortLabel: 'Vũ khí chính',
    subLabel: 'Main Hand',
  },
  {
    key: 'offHand',
    label: 'Vũ khí phụ / Ám khí',
    shortLabel: 'Vũ khí phụ / Ám khí',
    subLabel: 'Off-Hand / Ranged',
  },
  {
    key: 'armor',
    label: 'Giáp / Trang phục',
    shortLabel: 'Giáp / Trang phục',
    subLabel: 'Armor / Outfit',
  },
  {
    key: 'cloak',
    label: 'Áo choàng / Phi phong',
    shortLabel: 'Áo choàng / Phi phong',
    subLabel: 'Cloak / Cape',
  },
  {
    key: 'accessory',
    label: 'Phụ kiện / Trang sức',
    shortLabel: 'Phụ kiện / Trang sức',
    subLabel: 'Accessory / Rings / Amulets',
  },
  {
    key: 'mount',
    label: 'Tọa kỵ / Tàu thuyền',
    shortLabel: 'Tọa kỵ / Tàu thuyền',
    subLabel: 'Mount / Vessel',
  },
];

const EMPTY_SLOT_RE =
  /^(?:trống|trống\s*\(.*\)|đang\s*trống|ô\s*trống|không|không\s*có|chưa\s*có|chưa\s*trang\s*bị|chưa\s*mặc|chưa\s*đeo|chưa\s*sở\s*hữu(?:\s*tọa\s*kỵ.*)?|none|empty|n\/a|—|-)$/i;

const SLOT_PREFIX_LABEL_RE =
  /^(?:vũ\s*khí(?:\s*chính|\s*phụ)?|ám\s*khí|giáp(?:\s*\/\s*trang\s*phục)?|trang\s*phục|áo\s*choàng(?:\s*\/\s*phi\s*phong)?|phi\s*phong|phụ\s*kiện(?:\s*\/\s*trang\s*sức)?|trang\s*sức|tọa\s*kỵ(?:\s*\/\s*tàu(?:\s*thuyền)?)?|thú\s*cưỡi|tàu(?:\s*thuyền)?)\s*:\s*/i;

const GARBAGE_ONLY_FRAGMENT_RE =
  /^(?:độ\s*bền\s*:?\s*)?\d{1,3}\s*(?:%|\/\s*\d{1,3})\s*(?:bền|độ\s*bền)?\s*[)\]]*$/i;

const QUALITY_WORD_RE =
  /(Thần\s*Thoại|Truyền\s*Thuyết|Sử\s*Thi|Cực\s*Hiếm|Hiếm|Tinh\s*xảo|Tốt|Khá|Phổ\s*thông|Thường|Mythic|Legendary|Epic|Ultra\s*Rare|Very\s*Rare|Super\s*Rare|Rare|Uncommon|Common)/i;

const QUALITY_BRACKET_RE =
  /\[\s*(?:Thần\s*Thoại|Truyền\s*Thuyết|Sử\s*Thi|Cực\s*Hiếm|Hiếm|Tinh\s*xảo|Tốt|Khá|Phổ\s*thông|Thường|Mythic|Legendary|Epic|Ultra\s*Rare|Very\s*Rare|Super\s*Rare|Rare|Uncommon|Common)\s*\]/gi;

const SLOT_DEFAULT_META: Record<
  EidolonEquipmentSlotKey,
  { stats: string; durability: string }
> = {
  mainHand: { stats: '+4 Sát thương vật lý', durability: 'Độ bền: 100/100' },
  offHand: { stats: '+3 Sát thương tầm xa / Hỗ trợ', durability: 'Độ bền: 100/100' },
  armor: { stats: '+3 Phòng thủ vật lý', durability: 'Độ bền: 100/100' },
  cloak: { stats: 'Kháng thời tiết · Che chắn & linh hoạt', durability: 'Độ bền: 100/100' },
  accessory: { stats: '+1 Chỉ số phụ trợ', durability: 'Độ bền: 100/100' },
  mount: { stats: 'Tăng tốc độ di chuyển', durability: 'Trạng thái: Tốt' },
};

export function isEmptyEquipmentText(raw?: string): boolean {
  const original = String(raw || '').trim();
  if (!original) return true;
  if (EMPTY_SLOT_RE.test(original) || GARBAGE_ONLY_FRAGMENT_RE.test(original)) return true;

  const stripped = original
    .replace(SLOT_PREFIX_LABEL_RE, '')
    .replace(QUALITY_BRACKET_RE, ' ')
    .replace(
      /\((?:trống|đang\s*trống|chưa\s*[^)]*|không\s*có[^)]*|none|empty|phụ\s*kiện|trang\s*sức|tọa\s*kỵ[^)]*|áo\s*choàng[^)]*)\)/gi,
      ' ',
    )
    .replace(/\s+/g, ' ')
    .replace(/^[\s—–\-:|·.,/]+|[\s—–\-:|·.,/]+$/g, '')
    .trim();

  if (!stripped) return true;
  if (EMPTY_SLOT_RE.test(stripped) || GARBAGE_ONLY_FRAGMENT_RE.test(stripped)) return true;
  if (
    /^(?:trống|đang\s*trống|ô\s*trống|trống\s*trơn)(?:\s|$|[—–\-:|·(])/i.test(stripped) ||
    /^(?:chưa\s*(?:có|trang\s*bị|mặc|đeo|mang|sở\s*hữu|mua|mở\s*khóa|nhận|được\s*trang\s*bị)|không\s*có)\b/i.test(
      stripped,
    )
  ) {
    return true;
  }
  return false;
}

export function createEmptyEidolonEquipmentSlot(): EidolonEquipmentSlotItem {
  return {
    name: 'Trống',
    quality: '',
    statsOrEffect: '—',
    durabilityOrStatus: '—',
    isEmpty: true,
  };
}

export function isEmptyEidolonEquipmentSlot(
  slot?: EidolonEquipmentSlotItem | null,
): boolean {
  if (!slot) return true;
  if (slot.isEmpty === true) return true;
  if (isEmptyEquipmentText(slot.name)) return true;
  return false;
}

export function countEquippedEidolonSlots(
  equipment?: EidolonEquipmentState | null,
): number {
  if (!equipment) return 0;
  return EIDOLON_EQUIPMENT_SLOT_META.reduce(
    (sum, meta) => sum + (isEmptyEidolonEquipmentSlot(equipment[meta.key]) ? 0 : 1),
    0,
  );
}

export function normalizeQualityLabel(raw?: string): string {
  const s = String(raw || '').trim();
  if (!s) return 'Thường';
  const low = s.toLowerCase();
  if (low.includes('thần thoại') || low.includes('mythic')) return 'Thần Thoại';
  if (low.includes('truyền thuyết') || low.includes('legendary')) return 'Truyền Thuyết';
  if (low.includes('sử thi') || low.includes('epic')) return 'Sử Thi';
  if (
    low.includes('cực hiếm') ||
    low.includes('ultra rare') ||
    low.includes('very rare') ||
    low.includes('super rare')
  ) {
    return 'Cực Hiếm';
  }
  if (low.includes('hiếm') || low.includes('rare')) return 'Hiếm';
  if (low.includes('tinh xảo') || low.includes('tốt') || low.includes('uncommon')) return 'Tốt';
  if (low === 'khá' || /\bkhá\b/.test(low)) return 'Khá';
  if (low.includes('thường') || low.includes('common') || low.includes('thủ thấp') || low.includes('phổ thông')) return 'Thường';
  return s;
}

export function getEidolonQualityRank(quality?: string): number {
  const norm = normalizeQualityLabel(quality);
  switch (norm) {
    case 'Thần Thoại':
      return 8;
    case 'Truyền Thuyết':
      return 7;
    case 'Sử Thi':
      return 6;
    case 'Cực Hiếm':
      return 5;
    case 'Hiếm':
      return 4;
    case 'Tốt':
      return 3;
    case 'Khá':
      return 2;
    case 'Thường':
      return 1;
    default:
      return 1;
  }
}

/**
 * Splits a raw equipment string into independent item fragments ONLY by delimiters
 * (`,`, `&`, `;`, and optionally `|`) located OUTSIDE parentheses `(...)` and brackets `[...]`.
 * NEVER splits inside `(...)` (e.g. `(Tốt · 100% bền)`) and NEVER splits on `(` or `)`.
 */
export function splitEquipmentItemsOutsideParens(
  raw: string,
  options?: { splitPipe?: boolean },
): string[] {
  const text = String(raw || '').trim();
  if (!text) return [];
  const splitPipe = options?.splitPipe === true;
  const out: string[] = [];
  let buf = '';
  let parenDepth = 0;
  let bracketDepth = 0;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '(') {
      parenDepth += 1;
      buf += ch;
      continue;
    }
    if (ch === ')') {
      parenDepth = Math.max(0, parenDepth - 1);
      buf += ch;
      continue;
    }
    if (ch === '[') {
      bracketDepth += 1;
      buf += ch;
      continue;
    }
    if (ch === ']') {
      bracketDepth = Math.max(0, bracketDepth - 1);
      buf += ch;
      continue;
    }
    const isTopLevel = parenDepth === 0 && bracketDepth === 0;
    const isDelim =
      isTopLevel &&
      (ch === ',' || ch === '&' || ch === ';' || (splitPipe && ch === '|'));
    if (isDelim) {
      const piece = buf.trim();
      if (piece) out.push(piece);
      buf = '';
      continue;
    }
    buf += ch;
  }
  const tail = buf.trim();
  if (tail) out.push(tail);
  return out;
}

/**
 * Classifies an equipment item name/text into one of the 6 official slots using strict priority keywords:
 * 1. cloak (`áo choàng`, `phi phong`, `khăn choàng`)
 * 2. armor (`trang phục`, `áo giáp`, `giáp`, excluding cloak)
 * 3. offHand (`phi tiêu`, `dao găm phụ`, `khiên`, `tên`, `ám khí`)
 * 4. mainHand (`nhẫn đao`, `đao`, `kiếm`, `cung`, `trượng`, `thương`, `búa`, ...)
 * 5. accessory (`nhẫn` excluding `nhẫn đao`/`nhẫn giả`, `dây chuyền`, `bùa`, `ngọc`, ...)
 * 6. mount (`ngựa`, `sói`, `thú cưỡi`, `tàu`, `thuyền`, ...)
 */
export function classifyEidolonEquipmentSlotKey(
  itemText: string,
  fallback?: EidolonEquipmentSlotKey,
): EidolonEquipmentSlotKey | null {
  const s = String(itemText || '')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
  if (!s || isEmptyEquipmentText(itemText) || GARBAGE_ONLY_FRAGMENT_RE.test(s)) {
    return fallback ?? null;
  }

  // 1. Cloak / Cape (MUST check before armor so "Áo choàng" never lands in armor)
  if (/(?:áo\s*choàng|phi\s*phong|khăn\s*choàng|choàng\s*vai|\bcape\b|\bcloak\b)/i.test(s)) {
    return 'cloak';
  }

  // 2. Mount / Vessel
  if (/(?:ngựa|chiến\s*mã|sói|thú\s*cưỡi|tọa\s*kỵ|tàu|thuyền|khinh\s*khí\s*cầu|phi\s*long|cự\s*ưng)/i.test(s)) {
    return 'mount';
  }

  // 3. Off-Hand / Ranged / Ammo
  if (
    /(?:phi\s*tiêu|dao\s*găm\s*phụ|khiên|ám\s*khí|mũi\s*tên|tên\s*nỏ|túi\s*tên|ống\s*tên|\b\d+\s*tên\b|shuriken|kunai|dao\s*ném|kim\s*độc|nỏ\s*tay)/i.test(
      s,
    )
  ) {
    return 'offHand';
  }

  // 4. Armor / Outfit (never cloak)
  if (
    /(?:trang\s*phục|áo\s*giáp|giáp|y\s*phục|khải\s*giáp|bộ\s*đồ|áo\s*vải|áo\s*da|áo\s*bào|giày|ủng|găng\s*tay)/i.test(
      s,
    )
  ) {
    return 'armor';
  }

  // 5. Main Hand Weapon / Tool (MUST check before accessory so "Nhẫn Đao" never matches "nhẫn")
  if (
    /(?:nhẫn\s*đao|đao|kiếm|cung|trượng|thương|búa|rìu|giáo|dao\s*găm|chùy|côn|lưỡi\s*hái|liềm|súng|nỏ|bút|đàn|dụng\s*cụ|cần\s*câu|cuốc|xẻng)/i.test(
      s,
    )
  ) {
    return 'mainHand';
  }

  // 6. Accessory / Jewelry ("nhẫn" strictly excluding "nhẫn đao" and "nhẫn giả")
  const withoutNinjaWord = s.replace(/nhẫn\s*(?:đao|giả)/gi, '');
  if (
    /(?:nhẫn|dây\s*chuyền|bùa|ngọc|vòng\s*cổ|vòng\s*tay|khuyên\s*tai|hộ\s*phù|mặt\s*dây|huân\s*chương|trâm|phụ\s*kiện|túi\s*đeo)/i.test(
      withoutNinjaWord,
    )
  ) {
    return 'accessory';
  }

  return fallback ?? null;
}

/**
 * Cleans item name completely (removing parenthesized quality/durability blocks,
 * duplicate `[Tốt]`/`[Thường]` tags, or dangling unclosed parens like `(Tốt`),
 * returning a clean name + separated quality/stats/durability metadata.
 */
function parseItemNameAndEmbeddedMeta(
  rawText: string,
  explicitQuality?: string,
): {
  cleanName: string;
  quality: string;
  extractedStats: string;
  extractedDurability: string;
} {
  let working = String(rawText || '')
    .replace(/\s+/g, ' ')
    .replace(/^[·|,-]+\s*/, '')
    .replace(SLOT_PREFIX_LABEL_RE, '')
    .trim();

  if (!working || isEmptyEquipmentText(working) || GARBAGE_ONLY_FRAGMENT_RE.test(working)) {
    return {
      cleanName: 'Trống',
      quality: '',
      extractedStats: '',
      extractedDurability: '',
    };
  }

  let detectedQuality = explicitQuality ? normalizeQualityLabel(explicitQuality) : '';
  const statsParts: string[] = [];
  let durabilityPart = '';

  const inspectMetaChunk = (chunkRaw: string) => {
    const pieces = chunkRaw
      .split(/[·•;|,]/)
      .map((p) => p.trim())
      .filter(Boolean);
    for (const p of pieces) {
      if (/^(?:độ\s*bền|bền)\b/i.test(p) || /^\d{1,3}\s*(?:%|\/\s*\d{1,3})\s*(?:bền|độ\s*bền)?$/i.test(p)) {
        const pctM = p.match(/(\d{1,3}\s*%)/);
        const fracM = p.match(/(\d{1,3}\s*\/\s*\d{1,3})/);
        if (pctM) {
          durabilityPart = `Độ bền: ${pctM[1].replace(/\s+/g, '')}`;
        } else if (fracM) {
          durabilityPart = `Độ bền: ${fracM[1].replace(/\s+/g, '')}`;
        } else {
          durabilityPart = /^độ\s*bền/i.test(p) ? p : `Độ bền: ${p}`;
        }
        continue;
      }
      if (/^(?:số\s*lượng|sl)\s*:?/i.test(p)) {
        const val = p.replace(/^(?:số\s*lượng|sl)\s*:?\s*/i, '').trim();
        if (val) durabilityPart = `Số lượng: ${val}`;
        continue;
      }
      if (/^[+-]\d+/.test(p) || /(?:sát\s*thương|phòng\s*thủ|nhanh\s*nhẹn|chống\s*mưa|kháng|giảm\s*tiếng\s*động|tốc\s*độ|hiệu\s*suất|ma\s*công|chí\s*mạng)/i.test(p)) {
        statsParts.push(p);
        continue;
      }
      const qm = p.match(QUALITY_WORD_RE);
      if (qm) {
        if (!detectedQuality) detectedQuality = normalizeQualityLabel(qm[1]);
        continue;
      }
      if (/^dụng\s*cụ$|^thủ\s*thấp$/i.test(p)) {
        if (!detectedQuality) detectedQuality = 'Thường';
        continue;
      }
      // Keep any other descriptive effect inside parens
      if (p.length >= 3 && !/^[()[\]]+$/.test(p)) {
        statsParts.push(p);
      }
    }
  };

  // 1. Extract all bracketed quality tokens `[Tốt]`, `[Thường]`, `[Hiếm]`...
  let bMatch: RegExpExecArray | null;
  const bracketScan = new RegExp(QUALITY_BRACKET_RE.source, 'gi');
  while ((bMatch = bracketScan.exec(working)) !== null) {
    const innerQ = bMatch[0].replace(/^\[|\]$/g, '').trim();
    if (!detectedQuality && innerQ) {
      detectedQuality = normalizeQualityLabel(innerQ);
    }
  }
  working = working.replace(QUALITY_BRACKET_RE, ' ');

  // 2. Extract all balanced parenthesized metadata blocks `(...)`
  working = working.replace(/\(([^()]*)\)/g, (_full, inner: string) => {
    if (inner && inner.trim()) {
      inspectMetaChunk(inner.trim());
    }
    return ' ';
  });

  // 3. Heal any legacy malformed unclosed trailing paren like "Nhẫn Đao Sắt Tinh Luyện (Tốt"
  const unclosedParen = working.match(/\(([^()]*)$/);
  if (unclosedParen) {
    if (unclosedParen[1]?.trim()) {
      inspectMetaChunk(unclosedParen[1].trim());
    }
    working = working.slice(0, unclosedParen.index).trim();
  }

  // 4. Remove stray unmatched `)` or `[` / `]`
  working = working.replace(/[()[\]]+/g, ' ');

  // 5. Extract inline "Độ bền: ..." or "Số lượng: ..." if written outside parens
  const inlineDur = working.match(/(Độ\s*bền\s*:\s*[^|;,]+|Số\s*lượng\s*:\s*[^|;,]+)/i);
  if (inlineDur) {
    if (!durabilityPart) durabilityPart = inlineDur[1].trim();
    working = working.replace(inlineDur[0], ' ');
  }

  // 6. Extract inline "+4 Sát thương..." written outside parens
  const inlineStats = working.match(/([+-]\d+[^|;,]+)/g);
  if (inlineStats) {
    for (const seg of inlineStats) {
      statsParts.push(seg.trim());
      working = working.replace(seg, ' ');
    }
  }

  // 7. Detect leading quantity on consumables like "32 Phi Tiêu" -> preserve clean name "32 Phi Tiêu" AND set durabilityOrStatus = "Số lượng: 32"
  const cleanName = working
    .replace(/\s+/g, ' ')
    .replace(/^[\s·,;:-]+|[\s·,;:-]+$/g, '')
    .trim();

  if (!cleanName || isEmptyEquipmentText(cleanName) || GARBAGE_ONLY_FRAGMENT_RE.test(cleanName)) {
    return {
      cleanName: 'Trống',
      quality: '',
      extractedStats: '',
      extractedDurability: '',
    };
  }

  if (!durabilityPart) {
    const qtyLead = cleanName.match(
      /^(\d{1,3})\s+(?:Phi\s*Tiêu|Mũi\s*Tên|Tên\s*Nỏ|Đạn|Kim\s*Độc|Dao\s*Ném|Ám\s*Khí)\b/i,
    );
    if (qtyLead) {
      durabilityPart = `Số lượng: ${qtyLead[1]}`;
    } else {
      const qtySuffix = cleanName.match(/\bx\s*(\d{1,3})$/i);
      if (qtySuffix) {
        durabilityPart = `Số lượng: ${qtySuffix[1]}`;
      }
    }
  }

  return {
    cleanName,
    quality: detectedQuality || 'Thường',
    extractedStats: Array.from(new Set(statsParts)).join(' · '),
    extractedDurability: durabilityPart,
  };
}

function parseSlotFromTextFragment(
  rawText: string,
  defaultStats: string,
  defaultDurability: string,
  explicitQuality?: string,
): EidolonEquipmentSlotItem {
  const { cleanName, quality, extractedStats, extractedDurability } =
    parseItemNameAndEmbeddedMeta(rawText, explicitQuality);
  if (cleanName === 'Trống') return createEmptyEidolonEquipmentSlot();

  return {
    name: cleanName,
    quality,
    statsOrEffect: extractedStats || defaultStats,
    durabilityOrStatus: extractedDurability || defaultDurability,
    isEmpty: false,
  };
}

export function buildStarterEidolonEquipment(cls: EidolonClassOption): EidolonEquipmentState {
  const rawW = cls.starterWeapon || 'Vũ Khí Tân Thủ (Thường)';
  const rawA = cls.starterArmor || 'Trang Phục Tân Thủ (Thường)';

  const defaultMainStat = cls.isProductionOrArt
    ? '+10% Hiệu suất chế tác · +2 Sát thương cơ bản'
    : cls.baseStats.INT >= 14
      ? '+5 Ma công · +5% Dẫn truyền Mana'
      : cls.baseStats.WIS >= 14
        ? '+4 Hiệu quả trị liệu / hỗ trợ · +3 Sát thương phép'
        : '+4 Sát thương vật lý';

  const defaultArmorStat = cls.isProductionOrArt
    ? '+2 Phòng thủ vật lý (Thủ thấp · Linh hoạt chế tác)'
    : cls.baseStats.AGI >= 15
      ? '+2 Nhanh nhẹn · Giảm tiếng động · +2 Phòng thủ'
      : cls.baseStats.VIT >= 15
        ? '+6 Phòng thủ vật lý · Giảm chấn động'
        : cls.baseStats.INT >= 14 || cls.baseStats.WIS >= 14
          ? '+2 Phòng thủ · +4 Kháng phép'
          : '+4 Phòng thủ vật lý';

  const equip: EidolonEquipmentState = {
    mainHand: createEmptyEidolonEquipmentSlot(),
    offHand: createEmptyEidolonEquipmentSlot(),
    armor: createEmptyEidolonEquipmentSlot(),
    cloak: createEmptyEidolonEquipmentSlot(),
    accessory: createEmptyEidolonEquipmentSlot(),
    mount: createEmptyEidolonEquipmentSlot(),
  };

  const weaponPieces = splitEquipmentItemsOutsideParens(rawW);
  for (let i = 0; i < weaponPieces.length; i += 1) {
    const piece = weaponPieces[i];
    const targetKey = classifyEidolonEquipmentSlotKey(piece, i === 0 ? 'mainHand' : 'offHand') || (i === 0 ? 'mainHand' : 'offHand');
    const isAmmoOrConsumable = /\b\d+\s*(?:phi\s*tiêu|mũi\s*tên|tên\s*nỏ|đạn)/i.test(piece);
    const isShield = /khiên/i.test(piece);
    const slotDefaultStats =
      targetKey === 'mainHand'
        ? defaultMainStat
        : isShield
          ? '+4 Phòng thủ · Tăng tỷ lệ đỡ đòn'
          : isAmmoOrConsumable
            ? '+3 Sát thương tầm xa'
            : SLOT_DEFAULT_META[targetKey].stats;
    const slotDefaultDur = isAmmoOrConsumable ? 'Số lượng: 10' : SLOT_DEFAULT_META[targetKey].durability;
    equip[targetKey] = parseSlotFromTextFragment(piece, slotDefaultStats, slotDefaultDur, 'Thường');
  }

  const armorPieces = splitEquipmentItemsOutsideParens(rawA);
  for (const piece of armorPieces) {
    const targetKey = classifyEidolonEquipmentSlotKey(piece, 'armor') || 'armor';
    equip[targetKey] = parseSlotFromTextFragment(
      piece,
      targetKey === 'armor' ? defaultArmorStat : SLOT_DEFAULT_META[targetKey].stats,
      SLOT_DEFAULT_META[targetKey].durability,
      'Thường',
    );
  }

  return equip;
}

export function buildEidolonEquipmentForLevel(params: {
  cls: EidolonClassOption;
  hiddenCls?: EidolonHiddenClassOption;
  level: number;
  isSixMonths: boolean;
  region?: EidolonRegionOption;
}): EidolonEquipmentState {
  const { cls, hiddenCls, level, isSixMonths, region } = params;
  if (!isSixMonths || level < 10) {
    return buildStarterEidolonEquipment(cls);
  }

  const effectiveCategory = hiddenCls ? hiddenCls.category : cls.category;
  const isProd = hiddenCls ? hiddenCls.isProductionOrArt : cls.isProductionOrArt;
  const isSupport = effectiveCategory === 'Hỗ Trợ';
  const classText = `${hiddenCls?.name || ''} ${hiddenCls?.baseOrigin || ''} ${cls.name} ${cls.subGroup}`.toLowerCase();

  const isMagic =
    !isProd &&
    !isSupport &&
    (cls.baseStats.INT >= 14 ||
      /pháp\s*sư|ma\s*đạo|nguyên\s*tố|chiêu\s*hồn|tử\s*linh|nguyền|thời\s*không|tinh\s*tú|huyết\s*pháp|huyễn|băng|hỏa|lôi|thuật\s*sĩ|triệu\s*hồi/.test(
        classText,
      ));
  const isRanged =
    !isProd &&
    !isSupport &&
    !isMagic &&
    /cung|xạ\s*thủ|pháo|súng|nỏ|bắn\s*tỉa|thợ\s*săn/.test(classText);
  const isAgile =
    !isProd &&
    !isSupport &&
    !isMagic &&
    !isRanged &&
    (cls.baseStats.AGI >= 15 ||
      /sát\s*thủ|nhẫn|đạo\s*tặc|bóng\s*tối|kiếm\s*vũ|du\s*hiệp|huyết\s*tộc|lưỡi\s*hái|tế\s*kiếm/.test(
        classText,
      ));

  // Balanced quality tiers (strictly anti-inflation: NEVER auto-grant Truyền Thuyết)
  type GearQuality = 'Thường' | 'Tốt' | 'Hiếm' | 'Sử Thi';
  const mainQuality: GearQuality =
    level >= 60 ? 'Sử Thi' : level >= 30 ? 'Hiếm' : 'Tốt';
  const armorQuality: GearQuality = isProd
    ? level >= 55
      ? 'Hiếm'
      : 'Tốt'
    : level >= 72
      ? 'Sử Thi'
      : level >= 30
        ? 'Hiếm'
        : 'Tốt';
  const offQuality: GearQuality =
    level >= 75 ? 'Sử Thi' : level >= 40 ? 'Hiếm' : 'Tốt';
  const cloakQuality: GearQuality =
    level >= 55 ? 'Hiếm' : level >= 20 ? 'Tốt' : 'Thường';
  const accQuality: GearQuality =
    level >= 80 ? 'Sử Thi' : level >= 45 ? 'Hiếm' : 'Tốt';
  const mountQuality: GearQuality = level >= 60 ? 'Hiếm' : 'Tốt';

  const tierPrefix =
    level >= 75
      ? 'Tinh Luyện Bậc Cao'
      : level >= 55
        ? 'Rèn Mithril'
        : level >= 30
          ? 'Thép Tinh Luyện'
          : 'Gia Cố';

  // Modest, realistic stat curves matching Lv without breaking class drawbacks
  const atk = Math.max(8, Math.round(6 + level * 0.48));
  const matk = Math.max(8, Math.round(6 + level * 0.5));
  const defHeavy = Math.max(6, Math.round(5 + level * 0.36));
  const defLight = Math.max(4, Math.round(4 + level * 0.24));
  const defProd = Math.max(3, Math.round(2 + level * 0.14));
  const mres = Math.max(4, Math.round(4 + level * 0.26));
  const speedBonus = Math.max(2, Math.round(1 + level * 0.08));
  const craftBonus = Math.min(35, Math.round(12 + level * 0.28));

  let mainHand: EidolonEquipmentSlotItem;
  let offHand: EidolonEquipmentSlotItem;
  let armor: EidolonEquipmentSlotItem;

  if (isProd) {
    const toolName = /rèn|lò\s*rèn/.test(classText)
      ? `Búa Rèn ${tierPrefix}`
      : /điêu\s*khắc/.test(classText)
        ? `Dao Điêu Khắc ${tierPrefix}`
        : /đầu\s*bếp|thực\s*thần/.test(classText)
          ? `Bộ Dao Trù Sư ${tierPrefix}`
          : /họa/.test(classText)
            ? `Bút Lông Ma Pháp ${tierPrefix}`
            : /giả\s*kim|dược/.test(classText)
              ? `Bộ Dụng Cụ Giả Kim ${tierPrefix}`
              : /mỏ|khảo\s*cổ|di\s*tích/.test(classText)
                ? `Cuốc Khai Quật ${tierPrefix}`
                : /may|dệt|kim\s*hoàn/.test(classText)
                  ? `Kim Dệt & Kìm Khảm ${tierPrefix}`
                  : `Dụng Cụ Chuyên Nghề ${tierPrefix}`;
    mainHand = {
      name: toolName,
      quality: mainQuality,
      statsOrEffect: `+${craftBonus}% Hiệu suất chế tác · +${Math.max(4, Math.round(atk * 0.3))} Sát thương cơ bản (thấp)`,
      durabilityOrStatus: 'Độ bền 90/100',
      isEmpty: false,
    };
    offHand = {
      name: `Túi Dụng Cụ & Sổ Công Thức (${tierPrefix})`,
      quality: offQuality,
      statsOrEffect: `+${Math.round(craftBonus * 0.4)}% Độ chính xác chế tác · Giảm nhẹ hao hụt nguyên liệu`,
      durabilityOrStatus: 'Độ bền 92/100',
      isEmpty: false,
    };
    armor = {
      name: `Trang Phục Nghệ Nhân ${tierPrefix}`,
      quality: armorQuality,
      statsOrEffect: `+${defProd} Phòng thủ vật lý · +${Math.round(defProd * 0.8)} Kháng môi trường (Thủ mỏng, cần Party khi ra vùng nguy hiểm)`,
      durabilityOrStatus: 'Độ bền 91/100',
      isEmpty: false,
    };
  } else if (isSupport) {
    const staffName = /nhạc|cầm|ca/.test(classText)
      ? `Nhạc Cụ Ma Đạo ${tierPrefix}`
      : /tiên\s*tri|chiêm\s*tinh|vận\s*mệnh/.test(classText)
        ? `Tinh Bàn & Trượng Chiêm Tinh ${tierPrefix}`
        : `Quyền Trượng Thánh Quang ${tierPrefix}`;
    mainHand = {
      name: staffName,
      quality: mainQuality,
      statsOrEffect: `+${Math.round(matk * 0.9)} Hiệu quả trị liệu/hỗ trợ · +${Math.round(matk * 0.6)} Ma công`,
      durabilityOrStatus: 'Độ bền 91/100',
      isEmpty: false,
    };
    offHand = {
      name: `Thánh Điển Phù Ấn (${tierPrefix})`,
      quality: offQuality,
      statsOrEffect: `+${Math.round(level * 2.5)} MP Tối đa · +${Math.min(18, Math.round(6 + level * 0.14))}% Tốc độ hồi Mana`,
      durabilityOrStatus: 'Độ bền 94/100',
      isEmpty: false,
    };
    armor = {
      name: `Pháp Bào Hộ Mệnh ${tierPrefix}`,
      quality: armorQuality,
      statsOrEffect: `+${defLight} Phòng thủ vật lý · +${mres} Kháng phép`,
      durabilityOrStatus: 'Độ bền 89/100',
      isEmpty: false,
    };
  } else if (isMagic) {
    const focusName = /huyết/.test(classText)
      ? `Huyết Trượng ${tierPrefix}`
      : /tử\s*linh|chiêu\s*hồn/.test(classText)
        ? `Cốt Trượng Dẫn Hồn ${tierPrefix}`
        : `Pháp Trượng Nguyên Tố ${tierPrefix}`;
    mainHand = {
      name: focusName,
      quality: mainQuality,
      statsOrEffect: `+${matk} Ma công · +${Math.min(20, Math.round(6 + level * 0.15))}% Dẫn truyền Mana`,
      durabilityOrStatus: 'Độ bền 89/100',
      isEmpty: false,
    };
    offHand = {
      name: `Tinh Thể Tụ Ma (${tierPrefix})`,
      quality: offQuality,
      statsOrEffect: `+${Math.round(matk * 0.35)} Ma công · +${Math.round(level * 2)} MP Tối đa`,
      durabilityOrStatus: 'Độ bền 92/100',
      isEmpty: false,
    };
    armor = {
      name: `Chiến Bào Ma Đạo ${tierPrefix}`,
      quality: armorQuality,
      statsOrEffect: `+${defLight} Phòng thủ vật lý · +${mres} Kháng phép (Giáp nhẹ, dễ tổn thương cận chiến)`,
      durabilityOrStatus: 'Độ bền 88/100',
      isEmpty: false,
    };
  } else if (isRanged) {
    const bowName = /súng|pháo|nỏ/.test(classText)
      ? `Nỏ / Khẩu Hỏa Ma Đạo ${tierPrefix}`
      : `Trường Cung Chiến Trường ${tierPrefix}`;
    mainHand = {
      name: bowName,
      quality: mainQuality,
      statsOrEffect: `+${atk} Sát thương tầm xa · +${speedBonus} Chính xác`,
      durabilityOrStatus: 'Độ bền 88/100',
      isEmpty: false,
    };
    offHand = {
      name: `Ống Tên / Đạn Dược Dự Trữ (${tierPrefix})`,
      quality: offQuality,
      statsOrEffect: `+${Math.round(atk * 0.25)} Sát thương xuyên giáp nhẹ (Tiêu hao thực tế khi bắn)`,
      durabilityOrStatus: 'Số lượng: 40/40',
      isEmpty: false,
    };
    armor = {
      name: `Giáp Da Trinh Sát ${tierPrefix}`,
      quality: armorQuality,
      statsOrEffect: `+${defLight} Phòng thủ vật lý · +${speedBonus} Nhanh nhẹn`,
      durabilityOrStatus: 'Độ bền 89/100',
      isEmpty: false,
    };
  } else if (isAgile) {
    const bladeName = /huyết\s*tộc|kiếm\s*ma/.test(classText)
      ? `Huyết Ảnh Tế Kiếm ${tierPrefix}`
      : /song\s*đao|song\s*kiếm|chủy/.test(classText)
        ? `Song Chủy Thủ ${tierPrefix}`
        : `Trường Đao Linh Hoạt ${tierPrefix}`;
    mainHand = {
      name: bladeName,
      quality: mainQuality,
      statsOrEffect: `+${atk} Sát thương vật lý · +${speedBonus} Tốc độ đánh`,
      durabilityOrStatus: 'Độ bền 88/100',
      isEmpty: false,
    };
    offHand = {
      name: `Dao Đỡ Đòn & Phi Tiêu (${tierPrefix})`,
      quality: offQuality,
      statsOrEffect: `+${Math.round(atk * 0.35)} Sát thương phụ · Tăng khả năng gạt đòn cận chiến`,
      durabilityOrStatus: 'Độ bền 90/100',
      isEmpty: false,
    };
    armor = {
      name: `Giáp Da Ảnh Bộ ${tierPrefix}`,
      quality: armorQuality,
      statsOrEffect: `+${defLight} Phòng thủ vật lý · +${speedBonus} Nhanh nhẹn · Giảm tiếng động`,
      durabilityOrStatus: 'Độ bền 88/100',
      isEmpty: false,
    };
  } else {
    const heavyWeaponName = /thương|kỵ\s*sĩ|kích/.test(classText)
      ? `Chiến Thương ${tierPrefix}`
      : /rìu|cuồng\s*chiến/.test(classText)
        ? `Chiến Phủ ${tierPrefix}`
        : /đại\s*kiếm|trọng\s*kiếm/.test(classText)
          ? `Trọng Kiếm ${tierPrefix}`
          : `Trường Kiếm Chiến Trường ${tierPrefix}`;
    mainHand = {
      name: heavyWeaponName,
      quality: mainQuality,
      statsOrEffect: `+${atk} Sát thương vật lý · +${Math.max(2, Math.round(level * 0.1))} Độ xuyên phá`,
      durabilityOrStatus: 'Độ bền 87/100',
      isEmpty: false,
    };
    offHand = {
      name: `Khiên Chiến / Hộ Uyển ${tierPrefix}`,
      quality: offQuality,
      statsOrEffect: `+${Math.round(defHeavy * 0.45)} Phòng thủ vật lý · Tăng tỷ lệ chống đỡ`,
      durabilityOrStatus: 'Độ bền 88/100',
      isEmpty: false,
    };
    armor = {
      name: `Giáp Thép Liên Hoàn ${tierPrefix}`,
      quality: armorQuality,
      statsOrEffect: `+${defHeavy} Phòng thủ vật lý · Giảm chấn động (Trọng lượng nặng, tốn thể lực hơn khi hành quân dài)`,
      durabilityOrStatus: 'Độ bền 86/100',
      isEmpty: false,
    };
  }

  const cloak: EidolonEquipmentSlotItem = {
    name:
      region?.id === 'frost_north'
        ? `Áo Choàng Lông Thú Phương Bắc (${tierPrefix})`
        : region?.id === 'golden_desert'
          ? `Áo Choàng Chống Bão Cát (${tierPrefix})`
          : `Áo Choàng Hành Quân ${tierPrefix}`,
    quality: cloakQuality,
    statsOrEffect: `+${Math.max(3, Math.round(defLight * 0.35))} Phòng thủ · +${Math.max(3, Math.round(mres * 0.4))} Kháng thời tiết/nguyên tố`,
    durabilityOrStatus: 'Độ bền 92/100',
    isEmpty: false,
  };

  const accessory: EidolonEquipmentSlotItem =
    level >= 20
      ? {
          name: isMagic || isSupport
            ? `Nhẫn Ma Tinh ${tierPrefix}`
            : isProd
              ? `Hộ Phù Tập Trung ${tierPrefix}`
              : `Nhẫn Chiến Binh ${tierPrefix}`,
          quality: accQuality,
          statsOrEffect: isMagic || isSupport
            ? `+${Math.max(3, Math.round(level * 0.12))} INT/WIS · +${Math.round(level * 1.5)} MP Tối đa`
            : isProd
              ? `+${Math.max(3, Math.round(level * 0.12))} Khéo léo/Bền bỉ · Giảm nhẹ mỏi tay khi chế tác`
              : `+${Math.max(3, Math.round(level * 0.12))} STR/AGI · +${Math.round(level * 2)} HP Tối đa`,
          durabilityOrStatus: 'Độ bền 95/100',
          isEmpty: false,
        }
      : createEmptyEidolonEquipmentSlot();

  const mount: EidolonEquipmentSlotItem =
    level >= 35
      ? {
          name:
            region?.id === 'endless_sea'
              ? `Thuyền Buồm Trinh Sát Nhẹ (${tierPrefix})`
              : region?.id === 'skyreach_islands'
                ? `Thú Cưỡi Cánh Lướt Tầng Mây Thấp (${tierPrefix})`
                : region?.id === 'golden_desert'
                  ? `Lạc Đà Chiến Sa Mạc (${tierPrefix})`
                  : region?.id === 'frost_north'
                    ? `Sói Tuyết Thuần Hóa (${tierPrefix})`
                    : `Ngựa Chiến Đường Dài (${tierPrefix})`,
          quality: mountQuality,
          statsOrEffect:
            level >= 60
              ? '+45% Tốc độ di chuyển đường trường · Tăng sức thồ hành lý (Cần thức ăn/bảo dưỡng định kỳ)'
              : '+30% Tốc độ di chuyển đường trường (Cần thức ăn/bảo dưỡng định kỳ)',
          durabilityOrStatus: 'Thể lực thú cưỡi 95/100',
          isEmpty: false,
        }
      : createEmptyEidolonEquipmentSlot();

  return {
    mainHand,
    offHand,
    armor,
    cloak,
    accessory,
    mount,
  };
}

export function sanitizeEidolonEquipmentSlot(
  raw: unknown,
  fallback: EidolonEquipmentSlotItem,
  defaultStats: string,
  defaultDurability: string,
): EidolonEquipmentSlotItem {
  if (raw === undefined || raw === null) return fallback;
  if (typeof raw === 'string') {
    return parseSlotFromTextFragment(raw, defaultStats, defaultDurability);
  }
  if (typeof raw !== 'object') return fallback;
  const r = raw as Record<string, unknown>;
  const rawName = String(r.name || '').trim();
  if (r.isEmpty === true || !rawName || isEmptyEquipmentText(rawName) || GARBAGE_ONLY_FRAGMENT_RE.test(rawName)) {
    return createEmptyEidolonEquipmentSlot();
  }
  const { cleanName, quality, extractedStats, extractedDurability } =
    parseItemNameAndEmbeddedMeta(
      rawName,
      r.quality ? String(r.quality) : undefined,
    );
  if (cleanName === 'Trống') return createEmptyEidolonEquipmentSlot();
  const rawStats = String(r.statsOrEffect || r.stats || r.effect || '').trim();
  const rawDur = String(r.durabilityOrStatus || r.durability || r.status || '').trim();
  const statsOrEffect =
    (rawStats && rawStats !== '—' ? rawStats : '') ||
    extractedStats ||
    defaultStats;
  const durabilityOrStatus =
    (rawDur && rawDur !== '—' ? rawDur : '') ||
    extractedDurability ||
    defaultDurability;
  return {
    name: cleanName,
    quality,
    statsOrEffect,
    durabilityOrStatus,
    isEmpty: false,
  };
}

/**
 * Re-routes any misplaced item (e.g. "Áo Choàng" inside armor or "32 Phi Tiêu" inside mainHand)
 * into its true slot if that slot is currently empty.
 */
function healMisplacedEidolonEquipmentSlots(
  state: EidolonEquipmentState,
): EidolonEquipmentState {
  const next: EidolonEquipmentState = {
    mainHand: state.mainHand,
    offHand: state.offHand,
    armor: state.armor,
    cloak: state.cloak,
    accessory: state.accessory,
    mount: state.mount,
  };
  const keys: EidolonEquipmentSlotKey[] = [
    'mainHand',
    'offHand',
    'armor',
    'cloak',
    'accessory',
    'mount',
  ];
  for (const k of keys) {
    const slot = next[k];
    if (isEmptyEidolonEquipmentSlot(slot)) continue;
    const classified = classifyEidolonEquipmentSlotKey(slot.name);
    if (classified && classified !== k && isEmptyEidolonEquipmentSlot(next[classified])) {
      next[classified] = slot;
      next[k] = createEmptyEidolonEquipmentSlot();
    }
  }
  return next;
}

export function sanitizeEidolonEquipmentState(
  raw: unknown,
  fallback?: EidolonEquipmentState,
): EidolonEquipmentState {
  const base: EidolonEquipmentState = fallback
    ? {
        mainHand: sanitizeEidolonEquipmentSlot(
          fallback.mainHand,
          createEmptyEidolonEquipmentSlot(),
          SLOT_DEFAULT_META.mainHand.stats,
          SLOT_DEFAULT_META.mainHand.durability,
        ),
        offHand: sanitizeEidolonEquipmentSlot(
          fallback.offHand,
          createEmptyEidolonEquipmentSlot(),
          SLOT_DEFAULT_META.offHand.stats,
          SLOT_DEFAULT_META.offHand.durability,
        ),
        armor: sanitizeEidolonEquipmentSlot(
          fallback.armor,
          createEmptyEidolonEquipmentSlot(),
          SLOT_DEFAULT_META.armor.stats,
          SLOT_DEFAULT_META.armor.durability,
        ),
        cloak: sanitizeEidolonEquipmentSlot(
          fallback.cloak ?? fallback.cape ?? fallback.footwearGloves,
          createEmptyEidolonEquipmentSlot(),
          SLOT_DEFAULT_META.cloak.stats,
          SLOT_DEFAULT_META.cloak.durability,
        ),
        accessory: sanitizeEidolonEquipmentSlot(
          fallback.accessory ?? (typeof fallback.accessories === 'object' ? fallback.accessories : undefined),
          createEmptyEidolonEquipmentSlot(),
          SLOT_DEFAULT_META.accessory.stats,
          SLOT_DEFAULT_META.accessory.durability,
        ),
        mount: sanitizeEidolonEquipmentSlot(
          fallback.mount ?? fallback.mountOrVessel,
          createEmptyEidolonEquipmentSlot(),
          SLOT_DEFAULT_META.mount.stats,
          SLOT_DEFAULT_META.mount.durability,
        ),
      }
    : {
        mainHand: createEmptyEidolonEquipmentSlot(),
        offHand: createEmptyEidolonEquipmentSlot(),
        armor: createEmptyEidolonEquipmentSlot(),
        cloak: createEmptyEidolonEquipmentSlot(),
        accessory: createEmptyEidolonEquipmentSlot(),
        mount: createEmptyEidolonEquipmentSlot(),
      };

  if (!raw || typeof raw !== 'object') return healMisplacedEidolonEquipmentSlots(base);
  const obj = raw as Record<string, unknown>;
  const legacyQuality = typeof obj.quality === 'string' ? obj.quality : undefined;

  const hasStructuredKeys =
    obj.mainHand !== undefined ||
    obj.offHand !== undefined ||
    obj.cloak !== undefined ||
    obj.cape !== undefined ||
    obj.accessory !== undefined ||
    obj.mount !== undefined ||
    obj.footwearGloves !== undefined ||
    obj.mountOrVessel !== undefined ||
    (obj.armor !== undefined && typeof obj.armor === 'object');

  if (hasStructuredKeys) {
    const rawCloak = obj.cloak ?? obj.cape ?? obj.footwearGloves;
    const rawAccessory = obj.accessory ?? obj.accessories;
    const rawMount = obj.mount ?? obj.mountOrVessel ?? obj.mountOrShip;

    const structured: EidolonEquipmentState = {
      mainHand: sanitizeEidolonEquipmentSlot(
        obj.mainHand,
        base.mainHand,
        SLOT_DEFAULT_META.mainHand.stats,
        SLOT_DEFAULT_META.mainHand.durability,
      ),
      offHand: sanitizeEidolonEquipmentSlot(
        obj.offHand,
        base.offHand,
        SLOT_DEFAULT_META.offHand.stats,
        SLOT_DEFAULT_META.offHand.durability,
      ),
      armor: sanitizeEidolonEquipmentSlot(
        obj.armor,
        base.armor,
        SLOT_DEFAULT_META.armor.stats,
        SLOT_DEFAULT_META.armor.durability,
      ),
      cloak: sanitizeEidolonEquipmentSlot(
        rawCloak,
        base.cloak,
        SLOT_DEFAULT_META.cloak.stats,
        SLOT_DEFAULT_META.cloak.durability,
      ),
      accessory: sanitizeEidolonEquipmentSlot(
        rawAccessory,
        base.accessory,
        SLOT_DEFAULT_META.accessory.stats,
        SLOT_DEFAULT_META.accessory.durability,
      ),
      mount: sanitizeEidolonEquipmentSlot(
        rawMount,
        base.mount,
        SLOT_DEFAULT_META.mount.stats,
        SLOT_DEFAULT_META.mount.durability,
      ),
    };
    return healMisplacedEidolonEquipmentSlots(structured);
  }

  // Legacy migration from old flat strings (weaponOrTool, armor, mountOrShip, accessories)
  const migrated: EidolonEquipmentState = { ...base };
  const routeFlatItems = (
    rawField: unknown,
    defaultOrder: EidolonEquipmentSlotKey[],
  ) => {
    if (typeof rawField !== 'string' || !rawField.trim()) return;
    const pieces = splitEquipmentItemsOutsideParens(rawField, { splitPipe: true });
    for (let i = 0; i < pieces.length; i += 1) {
      const piece = pieces[i];
      if (!piece || /túi\s*vải\s*tân\s*thủ/i.test(piece)) continue;
      const fallbackKey = defaultOrder[Math.min(i, defaultOrder.length - 1)];
      const key = classifyEidolonEquipmentSlotKey(piece, fallbackKey) || fallbackKey;
      const parsed = parseSlotFromTextFragment(
        piece,
        SLOT_DEFAULT_META[key].stats,
        SLOT_DEFAULT_META[key].durability,
        legacyQuality,
      );
      if (!isEmptyEidolonEquipmentSlot(parsed)) {
        migrated[key] = parsed;
      }
    }
  };

  routeFlatItems(obj.weaponOrTool, ['mainHand', 'offHand']);
  routeFlatItems(obj.armor, ['armor', 'cloak']);
  routeFlatItems(obj.accessories, ['accessory', 'cloak']);
  routeFlatItems(obj.mountOrShip, ['mount']);

  return healMisplacedEidolonEquipmentSlots(migrated);
}

export function formatEidolonSlotCompactHud(slot?: EidolonEquipmentSlotItem | null): string {
  if (!slot || isEmptyEidolonEquipmentSlot(slot)) return 'Trống';
  const qualityTag = slot.quality ? ` [${slot.quality}]` : '';
  const parts = [`${slot.name}${qualityTag}`];
  if (slot.durabilityOrStatus && slot.durabilityOrStatus !== '—') {
    const shortDur = slot.durabilityOrStatus
      .replace(/^Độ\s*bền\s*:\s*/i, 'Bền ')
      .replace(/^Số\s*lượng\s*:\s*/i, 'SL ');
    parts.push(`(${shortDur})`);
  }
  return parts.join(' ');
}

export function formatEidolonHudEquipmentLines(equipment: EidolonEquipmentState): {
  weaponLine: string;
  attireLine: string;
} {
  return {
    weaponLine: `🗡️ Vũ khí: ${formatEidolonSlotCompactHud(equipment.mainHand)} | ${formatEidolonSlotCompactHud(equipment.offHand)}`,
    attireLine: `🛡️ Trang phục & Phụ kiện: ${formatEidolonSlotCompactHud(equipment.armor)} | ${formatEidolonSlotCompactHud(equipment.cloak)} | ${formatEidolonSlotCompactHud(equipment.accessory)} | ${formatEidolonSlotCompactHud(equipment.mount)}`,
  };
}

/**
 * Splits an inventory / quest HUD list by `,` and `;` (and optionally `|`)
 * strictly OUTSIDE parentheses `(...)` and brackets `[...]`.
 * NEVER splits on `&` so compound items like `7 Đá mài & Bộ đánh lửa` stay intact.
 */
export function splitInventoryListOutsideParens(
  raw: string,
  options?: { splitPipe?: boolean },
): string[] {
  const text = String(raw || '').trim();
  if (!text) return [];
  const splitPipe = options?.splitPipe === true;
  const out: string[] = [];
  let buf = '';
  let parenDepth = 0;
  let bracketDepth = 0;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '(') {
      parenDepth += 1;
      buf += ch;
      continue;
    }
    if (ch === ')') {
      parenDepth = Math.max(0, parenDepth - 1);
      buf += ch;
      continue;
    }
    if (ch === '[') {
      bracketDepth += 1;
      buf += ch;
      continue;
    }
    if (ch === ']') {
      bracketDepth = Math.max(0, bracketDepth - 1);
      buf += ch;
      continue;
    }
    const isTopLevel = parenDepth === 0 && bracketDepth === 0;
    const isDelim =
      isTopLevel && (ch === ',' || ch === ';' || (splitPipe && ch === '|'));
    if (isDelim) {
      const piece = buf.trim();
      if (piece) out.push(piece);
      buf = '';
      continue;
    }
    buf += ch;
  }
  const tail = buf.trim();
  if (tail) out.push(tail);
  return out;
}

const QUEST_RANK_TAG_PREFIX_RE = /^\[([FEDCABS])\]\s*/i;
const QUEST_SECTION_PREFIX_RE =
  /^(?:📜\s*)?(?:nhiệm\s*vụ|nv|ủy\s*thác)(?:\s*\([^)]*\))?\s*:\s*/i;

function classifyEidolonInventoryCategory(
  name: string,
): EidolonInventoryItem['category'] {
  const low = name.toLowerCase();
  if (
    /(?:chìa\s*khóa|bản\s*đồ|sơ\s*đồ|mảnh\s*giấy|thư\b|lệnh\s*bài|chứng\s*nhận|nhiệm\s*vụ|huy\s*hiệu|tín\s*vật|nhật\s*ký|manh\s*mối)/i.test(
      low,
    )
  ) {
    return 'Vật phẩm nhiệm vụ';
  }
  if (/(?:bản\s*thiết\s*kế|công\s*thức|bản\s*vẽ|đồ\s*phổ|bí\s*kíp)/i.test(low)) {
    return 'Bản thiết kế';
  }
  if (/(?:tác\s*phẩm|tượng|tranh|đồ\s*thủ\s*công|điêu\s*khắc)/i.test(low)) {
    return 'Tác phẩm chế tác';
  }
  if (
    /(?:bình\s*nước|bánh\s*mì|thịt|thuốc|đá\s*mài|đánh\s*lửa|lương\s*khô|lương\s*thực|nước\s*uống|băng\s*gạc|dược\s*thảo|hồi\s*phục|khẩu\s*phần|mồi\s*lửa|đuốc|dầu\s*đèn|rượu|trà|món\s*ăn|cơm|canh)/i.test(
      low,
    )
  ) {
    return 'Tiêu hao';
  }
  return 'Nguyên liệu';
}

export function parseEidolonInventoryItemFromText(
  rawPiece: string,
): EidolonInventoryItem | null {
  let working = String(rawPiece || '')
    .replace(/^(?:🎒\s*)?(?:túi\s*đồ|vật\s*phẩm|hành\s*trang|kho\s*đồ)\s*:\s*/i, '')
    .replace(/^[•·\-–—]+\s*/, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (
    !working ||
    isEmptyEquipmentText(working) ||
    QUEST_RANK_TAG_PREFIX_RE.test(working) ||
    QUEST_SECTION_PREFIX_RE.test(working)
  ) {
    return null;
  }

  let quality: string | undefined;
  const effectParts: string[] = [];

  // Extract bracketed quality tokens like [Khá], [Tốt], [Hiếm]
  working = working.replace(QUALITY_BRACKET_RE, (full) => {
    const inner = full.replace(/^\[|\]$/g, '').trim();
    if (!quality && inner) quality = normalizeQualityLabel(inner);
    return ' ';
  });

  // Extract parenthesized notes: pure quality -> quality; status/effect like (Còn 70%) -> effect
  working = working.replace(/\(([^()]*)\)/g, (_full, innerRaw: string) => {
    const inner = String(innerRaw || '').trim();
    if (!inner) return ' ';
    const pureQualityMatch = inner.match(
      new RegExp(`^${QUALITY_WORD_RE.source}$`, 'i'),
    );
    if (pureQualityMatch) {
      if (!quality) quality = normalizeQualityLabel(pureQualityMatch[1]);
      return ' ';
    }
    effectParts.push(inner);
    return ' ';
  });

  working = working.replace(/\s+/g, ' ').replace(/^[\s·,;:-]+|[\s·,;:-]+$/g, '').trim();
  if (!working || isEmptyEquipmentText(working)) return null;

  let quantity = 1;
  // Trailing `x3` / `×3`
  const suffixQty = working.match(/\s*[x×]\s*(\d{1,5})$/i);
  if (suffixQty) {
    quantity = clampNum(suffixQty[1], 1, 99999, 1);
    working = working.slice(0, suffixQty.index).trim();
  } else if (!working.includes('&')) {
    // Leading `3 Quặng Đồng Thô`, `1 Bản Đồ Vẽ Tay Ngoại Vi Làng Tân Thủ #0102`
    // (skip stripping leading number for compound `&` items like `7 Đá mài & Bộ đánh lửa`)
    const leadQty = working.match(/^(\d{1,5})\s+(.+)$/);
    if (leadQty && leadQty[2].trim().length >= 2) {
      quantity = clampNum(leadQty[1], 1, 99999, 1);
      working = leadQty[2].trim();
    }
  }

  if (!working || isEmptyEquipmentText(working)) return null;

  return {
    name: working,
    category: classifyEidolonInventoryCategory(working),
    quantity,
    quality,
    effect: effectParts.length > 0 ? effectParts.join(' · ') : undefined,
  };
}

export function parseEidolonQuestsFromText(rawText: string): EidolonQuestItem[] {
  const cleaned = String(rawText || '')
    .replace(QUEST_SECTION_PREFIX_RE, '')
    .trim();
  if (!cleaned || isEmptyEquipmentText(cleaned)) return [];

  // Split by `,` / `;` / `|` outside parens first, then split multiple inline `[X]` tags if present
  const rawChunks = splitInventoryListOutsideParens(cleaned, { splitPipe: true });
  const expanded: string[] = [];
  for (const chunk of rawChunks) {
    const pieces = chunk
      .split(/(?=\[[FEDCABS]\])/i)
      .map((p) => p.trim())
      .filter(Boolean);
    expanded.push(...pieces);
  }

  const out: EidolonQuestItem[] = [];
  for (const piece of expanded) {
    let working = piece
      .replace(QUEST_SECTION_PREFIX_RE, '')
      .replace(/^[•·\-–—]+\s*/, '')
      .trim();
    if (!working || isEmptyEquipmentText(working)) continue;

    let rank: EidolonQuestItem['rank'] = 'F';
    const tagMatch = working.match(QUEST_RANK_TAG_PREFIX_RE);
    if (tagMatch) {
      rank = tagMatch[1].toUpperCase() as EidolonQuestItem['rank'];
      working = working.slice(tagMatch[0].length).trim();
    } else {
      const wordRank = working.match(/(?:hạng|rank)\s*([FEDCABS])\b/i);
      if (wordRank) {
        rank = wordRank[1].toUpperCase() as EidolonQuestItem['rank'];
      }
    }

    let status: EidolonQuestItem['status'] = 'Đang làm';
    if (/hoàn\s*thành|đã\s*xong/i.test(working)) {
      status = 'Hoàn thành';
    } else if (/thất\s*bại/i.test(working)) {
      status = 'Thất bại';
    } else if (/nhiệm\s*vụ\s*ẩn|ủy\s*thác\s*ẩn|\bẩn\b/i.test(working)) {
      status = 'Ẩn';
    }

    let title = working;
    let summary: string | undefined;
    const dashSplit = working.split(/\s+[—–-]\s+/);
    if (dashSplit.length >= 2 && dashSplit[0].trim().length >= 3) {
      title = dashSplit[0].trim();
      summary = dashSplit.slice(1).join(' — ').trim();
    }

    if (!title || isEmptyEquipmentText(title)) continue;
    out.push({
      title,
      rank,
      status,
      summary,
    });
  }
  return out.slice(0, 20);
}

/**
 * Splits a `🎒 Túi đồ & Nhiệm vụ` HUD value into:
 * - `inventoryPart`: everything BEFORE the first quest boundary (`· [F]`, `| [F]`, `, [E]`, `| Nhiệm vụ:`, `· Nhiệm vụ:`, `Nhiệm vụ:`, etc.)
 * - `questPart`: everything FROM that boundary onward.
 * Strictly respects parentheses `(...)` and brackets `[...]` when scanning for delimiters.
 */
function splitHudInventoryAndQuestLine(rawLine: string): {
  inventoryPart: string;
  questPart: string;
} {
  const text = String(rawLine || '').trim();
  if (!text) return { inventoryPart: '', questPart: '' };

  let parenDepth = 0;
  let bracketDepth = 0;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '(') {
      parenDepth += 1;
      continue;
    }
    if (ch === ')') {
      parenDepth = Math.max(0, parenDepth - 1);
      continue;
    }
    if (ch === '[') {
      // Check if this top-level `[` starts a quest rank tag like `[F]` / `[E]` / `[S]`
      if (parenDepth === 0 && bracketDepth === 0) {
        const tail = text.slice(i);
        if (QUEST_RANK_TAG_PREFIX_RE.test(tail)) {
          // Walk back past any preceding delimiter (`·`, `•`, `|`, `;`, `,`, whitespace)
          let cutIdx = i;
          while (cutIdx > 0 && /[\s|·•;,]/.test(text[cutIdx - 1])) {
            cutIdx -= 1;
          }
          return {
            inventoryPart: text.slice(0, cutIdx).trim(),
            questPart: text.slice(i).trim(),
          };
        }
      }
      bracketDepth += 1;
      continue;
    }
    if (ch === ']') {
      bracketDepth = Math.max(0, bracketDepth - 1);
      continue;
    }

    if (parenDepth === 0 && bracketDepth === 0) {
      const rest = text.slice(i);
      const qLabel = rest.match(
        /^(?:[|·•;,]\s*)?(?:📜\s*)?(?:nhiệm\s*vụ|nv|ủy\s*thác)(?:\s*\([^)]*\))?\s*:/i,
      );
      if (qLabel) {
        // Ensure we are at start or right after whitespace/delimiter
        if (i === 0 || /[\s|·•;,]/.test(text[i - 1])) {
          let cutIdx = i;
          while (cutIdx > 0 && /[\s|·•;,]/.test(text[cutIdx - 1])) {
            cutIdx -= 1;
          }
          return {
            inventoryPart: text.slice(0, cutIdx).trim(),
            questPart: rest.replace(/^[|·•;,\s]+/, '').trim(),
          };
        }
      }
    }
  }

  return { inventoryPart: text, questPart: '' };
}

const REAL_WORLD_LOCATION_HINT_RE =
  /(?:biệt\s*thự|căn\s*hộ|nhà\s*riêng|phòng\s*ngủ|phòng\s*khách|khách\s*sạn|resort|studio|quán|beverly\s*hills|los\s*angeles|hollywood|malibu|california|santa\s*monica|calabasas|new\s*york|manhattan|brooklyn|san\s*francisco|seoul|gangnam|tokyo|shibuya|london|paris|việt\s*nam|hà\s*nội|hồ\s*chí\s*minh|đà\s*nẵng|quận\s*\d|đường\s+)/i;

function inferRealCityCountryFromLocation(
  locRaw?: string,
): { city: string; country: string } | null {
  const loc = String(locRaw || '').trim();
  if (!loc) return null;
  const low = loc.toLowerCase();
  if (/(?:los\s*angeles|beverly\s*hills|hollywood|malibu|santa\s*monica|calabasas)/.test(low)) {
    return { city: 'Los Angeles', country: 'Hoa Kỳ' };
  }
  if (/(?:new\s*york|manhattan|brooklyn)/.test(low)) {
    return { city: 'New York', country: 'Hoa Kỳ' };
  }
  if (/(?:san\s*francisco|silicon\s*valley)/.test(low)) {
    return { city: 'San Francisco', country: 'Hoa Kỳ' };
  }
  if (/(?:seoul|gangnam|itaewon|hannam)/.test(low)) {
    return { city: 'Seoul', country: 'Hàn Quốc' };
  }
  if (/(?:tokyo|shibuya|shinjuku|roppongi)/.test(low)) {
    return { city: 'Tokyo', country: 'Nhật Bản' };
  }
  if (/(?:london)/.test(low)) {
    return { city: 'London', country: 'Anh Quốc' };
  }
  if (/(?:paris)/.test(low)) {
    return { city: 'Paris', country: 'Pháp' };
  }
  if (/(?:hà\s*nội)/.test(low)) {
    return { city: 'Hà Nội', country: 'Việt Nam' };
  }
  if (/(?:hồ\s*chí\s*minh|sài\s*gòn)/.test(low)) {
    return { city: 'TP. Hồ Chí Minh', country: 'Việt Nam' };
  }
  if (/(?:đà\s*nẵng)/.test(low)) {
    return { city: 'Đà Nẵng', country: 'Việt Nam' };
  }
  const parts = loc
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return {
      city: parts[parts.length - 1],
      country: parts.length >= 3 ? parts[parts.length - 1] : 'Đời thực 2026',
    };
  }
  return null;
}

function isDefaultPlaceholderRealCityCountry(city?: string, country?: string): boolean {
  const c = String(city || '').trim().toLowerCase();
  const co = String(country || '').trim().toLowerCase();
  return (
    (!c || c === 'tp. hồ chí minh' || c === 'hồ chí minh') &&
    (!co || co === 'việt nam')
  );
}

function isDefaultPlaceholderProfession(prof?: string): boolean {
  const p = String(prof || '').trim().toLowerCase();
  return !p || /^sinh\s*viên\s*đại\s*học/.test(p);
}

function isDefaultPlaceholderStarterInventory(list: EidolonInventoryItem[]): boolean {
  if (!Array.isArray(list) || list.length === 0) return true;
  if (list.length > 2) return false;
  return list.every((it) =>
    /^(?:bánh\s*mì\s*lúa\s*mạch|đá\s*mài(?:\s*&\s*bộ\s*đánh\s*lửa)?(?:\s*dã\s*ngoại)?)/i.test(
      String(it.name || '').trim(),
    ),
  );
}

function extractAffinityFromNote(noteText: string, defaultScore = 45): number {
  const text = String(noteText || '');
  // Ignore `Lv.5` or `70%` or `3/5` when hunting for affinity score
  const scrubbed = text
    .replace(/(?:Lv\.?|Cấp)\s*\d+/gi, ' ')
    .replace(/\d+\s*(?:%|\/\s*\d+)/g, ' ');
  const numM = scrubbed.match(/(?:hảo\s*cảm|affinity|thân\s*mật)?\s*[:=]?\s*([+-]?\d{1,3})\b/i);
  if (numM) {
    return clampNum(numM[1], -100, 100, defaultScore);
  }
  const low = text.toLowerCase();
  if (/bạn\s*thân|tri\s*kỷ|sinh\s*tử|cực\s*kỳ\s*tin/.test(low)) return 85;
  if (/thân\s*thiết|tin\s*cậy|rất\s*quý|đồng\s*đội\s*thân/.test(low)) return 70;
  if (/đồng\s*đội|thân\s*thiện|hảo\s*cảm|tốt\s*bụng|quý\s*mến|hợp\s*tác/.test(low)) return 55;
  if (/cảnh\s*giác|dè\s*chừng|nghi\s*ngờ/.test(low)) return -10;
  if (/thù\s*địch|căm\s*ghét/.test(low)) return -60;
  return defaultScore;
}

const EIDOLON_NPC_GROUP_PREFIX_RE =
  /^(?:(?:🌍|🏠|📱|🌐|👥|⚔️|🛡️)?\s*)?(?:đời\s*thực(?:\s*(?:\([^)]*\)|[^:\n]{1,36}))?|tổ\s*đội(?:\s*hiện\s*tại)?|party(?:\s*hiện\s*tại)?|đồng\s*đội|bạn\s*(?:bè\s*)?game|bạn\s*cùng\s*chơi|lính\s*đánh\s*thuê|npc(?:\s*versailles)?|dân\s*làng|thương\s*nhân|quan\s*hệ(?:\s*đời\s*thực)?|nhân\s*mạch(?:\s*đời\s*thực)?)\s*:\s*/i;

const EIDOLON_JUNK_NPC_NAME_RE =
  /(?:tổ\s*đội\s*hiện\s*tại|bạn\s*bè\s*game|tổ\s*đội\s*\/\s*npc|đời\s*thực\s*la\b|đời\s*thực\s*:|quan\s*hệ\s*đời\s*thực|nhân\s*mạch\s*đời\s*thực|\bexp\b|\bhp\b|\bmp\b|sàn\s*rmt|thể\s*lực\s*\d|độ\s*no\s*\d|\b\d{1,5}\s*\/\s*\d{1,5}\b)/i;

const EIDOLON_GENERIC_ROLE_RE =
  /^(?:quen\s*biết|đồng\s*đội(?:\s*\/\s*người\s*chơi)?|người\s*chơi|npc(?:\s*versailles)?|bạn\s*thân(?:\s*đời\s*thực)?|quan\s*hệ\s*đời\s*thực|bình\s*thường|chưa\s*rõ|unknown|none|-|—)$/i;

/**
 * Strips duplicated adjacent text (`strA + strA`) and duplicated `·` / `;` / `|` clauses.
 */
/**
 * Strips dangling / unbalanced `(` / `)` / `[` / `]` brackets without harming valid balanced pairs.
 * Example: `"Justin Bieber (Đang lặn game chung"` -> `"Justin Bieber (Đang lặn game chung)"` or stripped when requested.
 */
export function stripUnbalancedParens(raw?: string | null): string {
  let text = String(raw || '')
    .replace(/`/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return '';

  // Remove empty parentheses/brackets first
  text = text.replace(/\(\s*\)/g, '').replace(/\[\s*\]/g, '').trim();

  // Fix unbalanced '(' or ')'
  const openParenCount = (text.match(/\(/g) || []).length;
  const closeParenCount = (text.match(/\)/g) || []).length;
  if (openParenCount !== closeParenCount) {
    if (openParenCount > closeParenCount) {
      // Remove stray trailing '(' or unclosed opener punctuation
      text = text.replace(/\(\s*$/, '').trim();
      let diff = (text.match(/\(/g) || []).length - (text.match(/\)/g) || []).length;
      while (diff > 0) {
        const lastIdx = text.lastIndexOf('(');
        if (lastIdx < 0) break;
        text = `${text.slice(0, lastIdx)} ${text.slice(lastIdx + 1)}`.replace(/\s+/g, ' ').trim();
        diff -= 1;
      }
    } else {
      let diff = closeParenCount - openParenCount;
      while (diff > 0) {
        const firstIdx = text.indexOf(')');
        if (firstIdx < 0) break;
        text = `${text.slice(0, firstIdx)} ${text.slice(firstIdx + 1)}`.replace(/\s+/g, ' ').trim();
        diff -= 1;
      }
    }
  }

  // Fix unbalanced '[' or ']'
  const openBracketCount = (text.match(/\[/g) || []).length;
  const closeBracketCount = (text.match(/\]/g) || []).length;
  if (openBracketCount !== closeBracketCount) {
    if (openBracketCount > closeBracketCount) {
      text = text.replace(/\[\s*$/, '').trim();
      let diff = (text.match(/\[/g) || []).length - (text.match(/\]/g) || []).length;
      while (diff > 0) {
        const lastIdx = text.lastIndexOf('[');
        if (lastIdx < 0) break;
        text = `${text.slice(0, lastIdx)} ${text.slice(lastIdx + 1)}`.replace(/\s+/g, ' ').trim();
        diff -= 1;
      }
    } else {
      let diff = closeBracketCount - openBracketCount;
      while (diff > 0) {
        const firstIdx = text.indexOf(']');
        if (firstIdx < 0) break;
        text = `${text.slice(0, firstIdx)} ${text.slice(firstIdx + 1)}`.replace(/\s+/g, ' ').trim();
        diff -= 1;
      }
    }
  }

  return text
    .replace(/^[\s·•\-–—:;,]+|[\s·•\-–—:;,]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function dedupeRepeatedText(raw?: string | null): string {
  let text = stripUnbalancedParens(raw);
  if (!text) return '';

  // Collapse exact contiguous half-duplication: `strA + strA` or `strA <sep> strA`
  const exactDouble = /^(.{3,}?)\s*(?:[·•|;,\-–—]\s*)?\1$/i.exec(text);
  if (exactDouble && exactDouble[1]?.trim()) {
    text = exactDouble[1].trim();
  }

  // Deduplicate repeated segments split by `·` or `|`
  const parts = text
    .split(/\s*[·•|]\s*/)
    .map((p) => stripUnbalancedParens(p))
    .filter(Boolean);
  if (parts.length > 1) {
    const seen = new Set<string>();
    const kept: string[] = [];
    for (const part of parts) {
      const k = normalizeEidolonEntityKey(part);
      if (!k || seen.has(k)) continue;
      // Skip if this segment is already fully contained inside an existing kept segment
      const alreadyCovered = kept.some((existing) => {
        const ek = normalizeEidolonEntityKey(existing);
        return ek === k || (k.length >= 6 && ek.includes(k));
      });
      if (alreadyCovered) continue;
      seen.add(k);
      kept.push(part);
    }
    text = kept.join(' · ');
  }

  return stripUnbalancedParens(text);
}

/**
 * Normalizes an NPC / relation name by stripping parenthetical `(...)`, bracketed `[...]`,
 * AND unclosed trailing `(...` / `[...` status notes into `extractedStatus`, leaving a clean
 * canonical base name so duplicates like `Justin Bieber`, `Justin Bieber (Đang ăn tối chung)`,
 * and `Justin Bieber (Đang lặn game chung` merge into 1 single card.
 */
export function normalizeNpcName(rawName: string): {
  baseName: string;
  extractedStatus: string;
} {
  let working = String(rawName || '')
    .replace(/`/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!working) return { baseName: '', extractedStatus: '' };

  // Strip leading group prefixes (possibly chained)
  let guard = 0;
  while (EIDOLON_NPC_GROUP_PREFIX_RE.test(working) && guard < 3) {
    working = working.replace(EIDOLON_NPC_GROUP_PREFIX_RE, '').trim();
    guard += 1;
  }

  const notes: string[] = [];
  // 1) Strip balanced `(...)` and `[...]`
  working = working
    .replace(/\(([^()]*)\)/g, (_m, inner: string) => {
      const clean = stripUnbalancedParens(inner);
      if (clean) notes.push(clean);
      return ' ';
    })
    .replace(/\[([^\]]*)\]/g, (_m, inner: string) => {
      const clean = stripUnbalancedParens(inner);
      if (clean) notes.push(clean);
      return ' ';
    });

  // 2) Strip unclosed trailing `(...` or `[...` (e.g. `Justin Bieber (Đang lặn game chung`)
  working = working
    .replace(/\(([^()]*)$/g, (_m, inner: string) => {
      const clean = stripUnbalancedParens(inner);
      if (clean) notes.push(clean);
      return ' ';
    })
    .replace(/\[([^\]]*)$/g, (_m, inner: string) => {
      const clean = stripUnbalancedParens(inner);
      if (clean) notes.push(clean);
      return ' ';
    });

  // 3) Remove any remaining stray unbalanced `(` `)` `[` `]`
  working = working
    .replace(/[()[\]]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s·•\-–—:;,]+|[\s·•\-–—:;,]+$/g, '')
    .trim();

  // Remove any accidental duplicated name (`Justin Bieber Justin Bieber` -> `Justin Bieber`)
  working = dedupeRepeatedText(working);

  return {
    baseName: working,
    extractedStatus: dedupeRepeatedText(notes.join(' · ')),
  };
}

export function isJunkEidolonNpcEntry(
  rawName: string,
  baseName?: string,
): boolean {
  const raw = String(rawName || '').trim();
  const clean = String(baseName ?? normalizeNpcName(raw).baseName).trim();
  if (!clean || clean.length < 2 || clean.length > 72) return true;
  if (isEmptyEquipmentText(clean)) return true;
  if (EIDOLON_JUNK_NPC_NAME_RE.test(raw) || EIDOLON_JUNK_NPC_NAME_RE.test(clean)) {
    return true;
  }
  if (/^(?:offline|online|đang\s*online|đang\s*offline|chưa\s*có|không\s*có|chưa\s*xác\s*định|một\s*mình)$/i.test(clean)) {
    return true;
  }
  // Reject pure numbers or ratios
  if (/^\d+(?:\s*\/\s*\d+)?%?$/.test(clean)) return true;
  return false;
}

/**
 * Splits a HUD line strictly OUTSIDE `(...)` and `[...]` by top-level delimiters.
 */
function splitTopLevelOutsideParens(
  raw: string,
  delimiters: Set<string>,
): string[] {
  const text = String(raw || '').trim();
  if (!text) return [];
  const out: string[] = [];
  let buf = '';
  let parenDepth = 0;
  let bracketDepth = 0;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '(') {
      parenDepth += 1;
      buf += ch;
      continue;
    }
    if (ch === ')') {
      parenDepth = Math.max(0, parenDepth - 1);
      buf += ch;
      continue;
    }
    if (ch === '[') {
      bracketDepth += 1;
      buf += ch;
      continue;
    }
    if (ch === ']') {
      bracketDepth = Math.max(0, bracketDepth - 1);
      buf += ch;
      continue;
    }
    if (parenDepth === 0 && bracketDepth === 0 && delimiters.has(ch)) {
      const piece = buf.trim();
      if (piece) out.push(piece);
      buf = '';
      continue;
    }
    buf += ch;
  }
  const tail = buf.trim();
  if (tail) out.push(tail);
  return out;
}

/**
 * Locks EIDOLON EXP formula strictly to `expMax = level * 100`.
 * - Normal rollover: if `exp >= expMax` (and `exp <= expMax * 2`), increments `level += 1` and subtracts `expMax`.
 * - Chapter-drift corruption guard: if `exp > expMax * 2` (e.g. `1240/3500` at Lv.5), keeps current `level`
 *   and brings `exp` into a valid `< expMax` value instead of causing fake level jumps.
 */
export function enforceEidolonExpFormula(
  rawLevel: unknown,
  rawExp: unknown,
  rawExpMax?: unknown,
): { level: number; exp: number; expMax: number } {
  let level = clampNum(rawLevel, 1, 200, 1);
  let exp = clampNum(rawExp, 0, 9999999, 0);
  const prevReportedMax = clampNum(rawExpMax, 0, 9999999, 0);
  const initialExpectedMax = level * 100;

  if (exp > initialExpectedMax * 2) {
    // Corrupted/drifted EXP from older chapters: keep current level, normalize exp < expMax
    const normalizedExp =
      prevReportedMax > exp && prevReportedMax > 0
        ? Math.min(
            initialExpectedMax - 1,
            Math.max(0, Math.round((exp / prevReportedMax) * initialExpectedMax)),
          )
        : Math.min(initialExpectedMax - 1, exp % initialExpectedMax);
    return {
      level,
      exp: normalizedExp,
      expMax: initialExpectedMax,
    };
  }

  while (exp >= level * 100 && level < 200) {
    exp -= level * 100;
    level += 1;
  }

  return {
    level,
    exp: Math.max(0, Math.min(level * 100 - 1, exp)),
    expMax: level * 100,
  };
}

function splitRoleAndStatusFromNote(
  noteJoined: string,
  kind: EidolonPartyRelationItem['kind'],
): { role: string; status?: string } {
  const cleanedNote = dedupeRepeatedText(
    String(noteJoined || '')
      .replace(/(?:hảo\s*cảm|affinity|thân\s*mật)\s*[:=]?\s*[+-]?\d{1,3}(?:\s*\/\s*100)?/gi, '')
      .replace(/\b\d{1,3}\s*\/\s*100\b/g, '')
      .replace(/^[·•;,\s\-–—]+|[·•;,\s\-–—]+$/g, '')
      .trim(),
  );

  if (!cleanedNote) {
    return {
      role:
        kind === 'NPC Versailles'
          ? 'NPC Versailles'
          : kind === 'Quan hệ Đời thực'
            ? 'Bạn thân Đời thực'
            : 'Đồng đội / Người chơi',
      status: undefined,
    };
  }

  const parts = splitTopLevelOutsideParens(cleanedNote, new Set(['·', '•', ';', '|', ',']))
    .map((p) => p.trim())
    .filter(Boolean);

  const roleParts: string[] = [];
  const statusParts: string[] = [];
  const STATUS_CUE_RE =
    /^(?:đang\s+|offline|online|ở\s+cùng|tại\s+|vắng\s*mặt|nghỉ\s*ngơi|tách\s*đoàn|đợi\s+|hẹn\s+|đã\s+rời|bận\s+)/i;

  for (const part of parts) {
    if (STATUS_CUE_RE.test(part)) {
      statusParts.push(part);
    } else if (
      /(?:lv\.?\s*\d+|cấp\s*\d+|kiếm\s*sĩ|pháp\s*sư|cung\s*thủ|sát\s*thủ|nhẫn\s*giả|ninja|kỵ\s*sĩ|mục\s*sư|thợ\s*rèn|giả\s*kim|điêu\s*khắc|họa\s*sĩ|thương\s*nhân|đầu\s*bếp|thợ\s*may|thợ\s*mỏ|trưởng\s*làng|chủ\s*quán|chủ\s*trọ|giáo\s*quan|vệ\s*binh|lính\s*đánh\s*thuê|bạn\s*thân|ca\s*sĩ|nhạc\s*sĩ|idol|diễn\s*viên|đạo\s*diễn|nhà\s*sản\s*xuất|người\s*mẫu|sinh\s*viên|quản\s*lý|đồng\s*đội|npc)/i.test(
        part,
      )
    ) {
      roleParts.push(part);
    } else if (roleParts.length === 0 && statusParts.length === 0 && part.length <= 36) {
      roleParts.push(part);
    } else {
      statusParts.push(part);
    }
  }

  const role =
    dedupeRepeatedText(roleParts.join(' · ')) ||
    (kind === 'NPC Versailles'
      ? 'NPC Versailles'
      : kind === 'Quan hệ Đời thực'
        ? 'Bạn thân Đời thực'
        : 'Đồng đội / Người chơi');

  const status = dedupeRepeatedText(statusParts.join(' · '));
  return {
    role,
    status:
      status && normalizeEidolonEntityKey(status) !== normalizeEidolonEntityKey(role)
        ? status
        : undefined,
  };
}

function parseEidolonPartyAndRealWorldHudLine(rawLine: string): {
  partyItems: EidolonPartyRelationItem[];
  realWorldLocation?: string;
  realWorldCompanions?: string;
} {
  const line = String(rawLine || '').replace(/`/g, '').trim();
  if (!line) return { partyItems: [] };

  let realWorldLocation: string | undefined;
  let realWorldCompanions: string | undefined;
  const partyItems: EidolonPartyRelationItem[] = [];

  const stripRoleParens = (s: string) =>
    s
      .replace(/\([^)]*\)/g, ' ')
      .replace(/\[[^\]]*\]/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/^[\s·,;:-]+|[\s·,;:-]+$/g, '')
      .trim();

  // First split by top-level `|` and `;` so `Tổ đội ... | NPC ... | Đời thực LA: ...` separate cleanly
  const topBlocks = splitTopLevelOutsideParens(line, new Set(['|', ';']));
  let activeKind: EidolonPartyRelationItem['kind'] | null = null;

  const parseRealWorldSegment = (rawHeaderHint: string, rawBody: string) => {
    const cleanParenLoc = rawHeaderHint
      .replace(/^(?:tại|ở|ngoài\s*đời\s*:?|[-–—·•]+)\s*/i, '')
      .replace(/[\s\-–—·•]+$/, '')
      .trim();
    const realBody = rawBody.trim();

    const cungParen = realBody.match(/^(.*?)\s*\(\s*(?:Cùng|Với)\s+([^)]+)\)\s*$/i);
    const cungSep = realBody.match(/^(.*?)\s*[·•—–|-]\s*(?:Cùng|Với)\s+(.+)$/i);
    const atLoc = realBody.match(/^(.+?)\s+(?:tại|ở)\s+(.+)$/i);
    const trailingLocParen = realBody.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
    const midSplit = splitTopLevelOutsideParens(realBody, new Set(['·', '•']));

    let rawCompanionsText = '';

    if (cungParen) {
      if (cungParen[1]?.trim()) realWorldLocation = cungParen[1].trim();
      if (cungParen[2]?.trim()) rawCompanionsText = cungParen[2].trim();
    } else if (cungSep) {
      if (cungSep[1]?.trim()) realWorldLocation = cungSep[1].trim();
      if (cungSep[2]?.trim()) rawCompanionsText = cungSep[2].trim();
    } else if (atLoc && REAL_WORLD_LOCATION_HINT_RE.test(atLoc[2])) {
      rawCompanionsText = atLoc[1].trim();
      realWorldLocation = atLoc[2].trim();
    } else if (trailingLocParen && REAL_WORLD_LOCATION_HINT_RE.test(trailingLocParen[2])) {
      rawCompanionsText = trailingLocParen[1].trim();
      realWorldLocation = trailingLocParen[2].trim();
    } else if (midSplit.length >= 2 && REAL_WORLD_LOCATION_HINT_RE.test(midSplit[0])) {
      realWorldLocation = midSplit[0].trim();
      rawCompanionsText = midSplit
        .slice(1)
        .join(' · ')
        .replace(/^(?:cùng|với)\s+/i, '')
        .trim();
    } else if (cleanParenLoc && REAL_WORLD_LOCATION_HINT_RE.test(cleanParenLoc)) {
      realWorldLocation = cleanParenLoc;
      if (realBody && !isEmptyEquipmentText(realBody)) {
        rawCompanionsText = realBody
          .replace(/^(?:cùng|với|bạn\s*thân|bạn\s*đồng\s*hành)\s*:?\s*/i, '')
          .trim();
      }
    } else if (realBody) {
      if (REAL_WORLD_LOCATION_HINT_RE.test(realBody) && midSplit.length === 1) {
        realWorldLocation = realBody;
      } else {
        rawCompanionsText = realBody;
      }
    }

    if (!realWorldLocation && cleanParenLoc && !isEmptyEquipmentText(cleanParenLoc)) {
      realWorldLocation = cleanParenLoc;
    } else if (
      realWorldLocation &&
      cleanParenLoc &&
      REAL_WORLD_LOCATION_HINT_RE.test(cleanParenLoc) &&
      !realWorldLocation.toLowerCase().includes(cleanParenLoc.toLowerCase()) &&
      !cleanParenLoc.toLowerCase().includes(realWorldLocation.toLowerCase())
    ) {
      realWorldLocation = `${realWorldLocation}, ${cleanParenLoc}`;
    }

    if (rawCompanionsText && !isEmptyEquipmentText(rawCompanionsText)) {
      const compEntries = splitTopLevelOutsideParens(
        rawCompanionsText.replace(/\s+(?:&|\bvà\b)\s+/gi, ', '),
        new Set(['·', '•', ';', ',']),
      );
      const cleanCompNames: string[] = [];
      for (const compRaw of compEntries) {
        const { baseName, extractedStatus } = normalizeNpcName(compRaw);
        if (
          !baseName ||
          REAL_WORLD_LOCATION_HINT_RE.test(baseName) ||
          isJunkEidolonNpcEntry(compRaw, baseName)
        ) {
          continue;
        }
        cleanCompNames.push(baseName);
        const affinity = extractAffinityFromNote(extractedStatus, 85);
        const { role, status } = splitRoleAndStatusFromNote(
          extractedStatus,
          'Quan hệ Đời thực',
        );
        partyItems.push({
          name: baseName,
          kind: 'Quan hệ Đời thực',
          role,
          affinity,
          status:
            status ||
            (realWorldLocation ? `Đang ở cùng tại ${realWorldLocation}` : undefined),
        });
      }
      if (cleanCompNames.length > 0) {
        realWorldCompanions = Array.from(new Set(cleanCompNames)).join(', ');
      } else {
        const fallbackComp = stripRoleParens(rawCompanionsText);
        if (fallbackComp && !REAL_WORLD_LOCATION_HINT_RE.test(fallbackComp)) {
          realWorldCompanions = fallbackComp;
        }
      }
    }
  };

  for (const rawTop of topBlocks) {
    let block = rawTop.trim();
    if (!block) continue;

    // Check if this top block contains an inline `Đời thực ...:` section
    const inlineReal = block.match(
      /^(.*?)(?:^|\s*[·•]\s*)(?:🌍|🏠|📱|🌐)?\s*Đời\s*thực(?:\s*\(([^)]+)\)|\s+([^:\n]{1,40}))?\s*:\s*(.+)$/i,
    );
    if (inlineReal) {
      const beforeReal = (inlineReal[1] || '').replace(/[\s·•,;]+$/, '').trim();
      const realHint = String(inlineReal[2] || inlineReal[3] || '').trim();
      const realRest = String(inlineReal[4] || '').trim();
      parseRealWorldSegment(realHint, realRest);
      if (!beforeReal) continue;
      block = beforeReal;
    }

    // Split by `·` and `•` strictly OUTSIDE parentheses, then split multi-item comma segments outside parens
    const dotChunks = splitTopLevelOutsideParens(block, new Set(['·', '•']));
    for (const rawDotChunk of dotChunks) {
      let chunk = rawDotChunk.trim();
      if (!chunk || isEmptyEquipmentText(chunk)) continue;

      // Detect and strip group label prefixes (e.g. `Tổ đội hiện tại:`, `Bạn bè game:`, `NPC:`, `Đời thực LA:`)
      const realPrefix = chunk.match(
        /^(?:🌍|🏠|📱|🌐)?\s*Đời\s*thực(?:\s*\(([^)]+)\)|\s+([^:\n]{1,40}))?\s*:\s*(.*)$/i,
      );
      if (realPrefix) {
        parseRealWorldSegment(
          String(realPrefix[1] || realPrefix[2] || '').trim(),
          String(realPrefix[3] || '').trim(),
        );
        activeKind = 'Quan hệ Đời thực';
        continue;
      }

      if (/^(?:tổ\s*đội(?:\s*hiện\s*tại)?|party(?:\s*hiện\s*tại)?|đồng\s*đội|bạn\s*(?:bè\s*)?game|bạn\s*cùng\s*chơi|lính\s*đánh\s*thuê)\s*:/i.test(chunk)) {
        activeKind = 'Tổ đội / Lính đánh thuê';
        chunk = chunk
          .replace(
            /^(?:tổ\s*đội(?:\s*hiện\s*tại)?|party(?:\s*hiện\s*tại)?|đồng\s*đội|bạn\s*(?:bè\s*)?game|bạn\s*cùng\s*chơi|lính\s*đánh\s*thuê)\s*:\s*/i,
            '',
          )
          .trim();
      } else if (/^(?:npc(?:\s*versailles)?|dân\s*làng|thương\s*nhân)\s*:/i.test(chunk)) {
        activeKind = 'NPC Versailles';
        chunk = chunk
          .replace(/^(?:npc(?:\s*versailles)?|dân\s*làng|thương\s*nhân)\s*:\s*/i, '')
          .trim();
      }

      if (!chunk || isEmptyEquipmentText(chunk)) continue;

      const commaEntries = splitTopLevelOutsideParens(chunk, new Set([',']));
      for (const entryRaw of commaEntries) {
        let entry = entryRaw.trim();
        if (!entry || isEmptyEquipmentText(entry)) continue;

        let localKind = activeKind;
        if (/^(?:tổ\s*đội(?:\s*hiện\s*tại)?|party|đồng\s*đội|bạn\s*(?:bè\s*)?game)\s*:/i.test(entry)) {
          localKind = 'Tổ đội / Lính đánh thuê';
          entry = entry
            .replace(/^(?:tổ\s*đội(?:\s*hiện\s*tại)?|party|đồng\s*đội|bạn\s*(?:bè\s*)?game)\s*:\s*/i, '')
            .trim();
        } else if (/^(?:npc(?:\s*versailles)?)\s*:/i.test(entry)) {
          localKind = 'NPC Versailles';
          entry = entry.replace(/^(?:npc(?:\s*versailles)?)\s*:\s*/i, '').trim();
        } else if (/^đời\s*thực(?:\s+[^:\n]{1,36})?\s*:/i.test(entry)) {
          localKind = 'Quan hệ Đời thực';
          entry = entry.replace(/^đời\s*thực(?:\s+[^:\n]{1,36})?\s*:\s*/i, '').trim();
        }

        const { baseName, extractedStatus } = normalizeNpcName(entry);
        if (isJunkEidolonNpcEntry(entry, baseName)) continue;

        const combinedHint = `${baseName} ${extractedStatus}`.toLowerCase();

        let kind: EidolonPartyRelationItem['kind'];
        if (localKind) {
          kind = localKind;
        } else if (
          /(?:npc|thợ\s*rèn|trưởng\s*làng|chủ\s*quán|chủ\s*trọ|thương\s*nhân|giáo\s*quan|vệ\s*binh|dân\s*làng|thầy\s*thuốc|dược\s*sư|mục\s*sư|^lão\s+|^bà\s+|^ông\s+|^bác\s+)/.test(
            combinedHint,
          )
        ) {
          kind = 'NPC Versailles';
        } else {
          kind = 'Tổ đội / Lính đánh thuê';
        }

        const affinity = extractAffinityFromNote(
          extractedStatus,
          kind === 'Tổ đội / Lính đánh thuê' ? 60 : kind === 'Quan hệ Đời thực' ? 80 : 40,
        );
        const { role, status } = splitRoleAndStatusFromNote(extractedStatus, kind);

        partyItems.push({
          name: baseName,
          kind,
          role,
          affinity,
          status,
        });
      }
    }
  }

  return {
    partyItems: deduplicateEidolonPartyRelations(partyItems),
    realWorldLocation,
    realWorldCompanions,
  };
}

export function normalizeEidolonEntityKey(name: string): string {
  return String(name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\([^)]*$/g, ' ')
    .replace(/\[[^\]]*$/g, ' ')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function sanitizeSinglePartyRelationItem(
  item: EidolonPartyRelationItem,
): EidolonPartyRelationItem | null {
  if (!item || typeof item !== 'object') return null;
  const rawName = String(item.name || '').trim();
  const { baseName, extractedStatus } = normalizeNpcName(rawName);
  if (isJunkEidolonNpcEntry(rawName, baseName)) return null;

  const cleanRoleRaw = dedupeRepeatedText(item.role || '');
  const cleanStatusRaw = dedupeRepeatedText(
    [item.status || '', extractedStatus].filter(Boolean).join(' · '),
  );
  const cleanNoteRaw = dedupeRepeatedText(item.note || '');

  // Avoid repeating identical text across role / status / note
  const roleKey = normalizeEidolonEntityKey(cleanRoleRaw);
  const statusKey = normalizeEidolonEntityKey(cleanStatusRaw);
  const noteKey = normalizeEidolonEntityKey(cleanNoteRaw);

  let finalRole = cleanRoleRaw;
  let finalStatus = cleanStatusRaw;
  let finalNote = cleanNoteRaw;

  if (!finalRole && extractedStatus) {
    const split = splitRoleAndStatusFromNote(extractedStatus, item.kind);
    finalRole = split.role;
    finalStatus = split.status || '';
  }

  if (finalStatus && roleKey && (statusKey === roleKey || roleKey.includes(statusKey))) {
    finalStatus = '';
  }
  if (
    finalNote &&
    ((statusKey && (noteKey === statusKey || statusKey.includes(noteKey))) ||
      (roleKey && (noteKey === roleKey || roleKey.includes(noteKey))))
  ) {
    finalNote = '';
  }

  return {
    name: baseName,
    kind: item.kind,
    role:
      finalRole ||
      (item.kind === 'NPC Versailles'
        ? 'NPC Versailles'
        : item.kind === 'Quan hệ Đời thực'
          ? 'Bạn thân Đời thực'
          : 'Đồng đội / Người chơi'),
    affinity: clampNum(item.affinity, -100, 100, 10),
    status: finalStatus || undefined,
    note: finalNote || undefined,
  };
}

function chooseBetterNpcRole(oldRole?: string, newRole?: string): string {
  const o = dedupeRepeatedText(oldRole || '');
  const n = dedupeRepeatedText(newRole || '');
  if (!o) return n;
  if (!n) return o;
  const oldIsGeneric = EIDOLON_GENERIC_ROLE_RE.test(o);
  const newIsGeneric = EIDOLON_GENERIC_ROLE_RE.test(n);
  if (!oldIsGeneric && newIsGeneric) return o;
  if (oldIsGeneric && !newIsGeneric) return n;
  // Prefer the one containing explicit class/level info or the existing locked profession
  const oldHasClassOrLv = /(?:lv\.?\s*\d+|cấp\s*\d+|kiếm|pháp|cung|sát\s*thủ|nhẫn|kỵ\s*sĩ|mục\s*sư|thợ|giả\s*kim|điêu\s*khắc|họa\s*sĩ|thương\s*nhân|đầu\s*bếp)/i.test(o);
  const newHasClassOrLv = /(?:lv\.?\s*\d+|cấp\s*\d+|kiếm|pháp|cung|sát\s*thủ|nhẫn|kỵ\s*sĩ|mục\s*sư|thợ|giả\s*kim|điêu\s*khắc|họa\s*sĩ|thương\s*nhân|đầu\s*bếp)/i.test(n);
  if (oldHasClassOrLv && !newHasClassOrLv) return o;
  if (newHasClassOrLv && !oldHasClassOrLv) return n;
  return n.length >= o.length ? n : o;
}

export function deduplicateEidolonPartyRelations(
  list: EidolonPartyRelationItem[],
): EidolonPartyRelationItem[] {
  const byKey = new Map<string, EidolonPartyRelationItem>();
  const order: string[] = [];

  for (const rawItem of list || []) {
    const clean = sanitizeSinglePartyRelationItem(rawItem);
    if (!clean) continue;
    const k = normalizeEidolonEntityKey(clean.name);
    if (!k) continue;
    const old = byKey.get(k);
    if (!old) {
      byKey.set(k, clean);
      order.push(k);
    } else {
      const mergedRole = chooseBetterNpcRole(old.role, clean.role);
      const mergedStatus = clean.status || old.status;
      const mergedNote = clean.note || old.note;
      const merged = sanitizeSinglePartyRelationItem({
        ...old,
        ...clean,
        name: clean.name.length >= old.name.length ? clean.name : old.name,
        kind:
          old.kind === 'Tổ đội / Lính đánh thuê' || clean.kind === 'Tổ đội / Lính đánh thuê'
            ? 'Tổ đội / Lính đánh thuê'
            : clean.kind || old.kind,
        role: mergedRole,
        // Always keep the highest affinity when collapsing duplicate NPC cards
        affinity: Math.max(old.affinity, clean.affinity),
        status: mergedStatus,
        note: mergedNote,
      });
      if (merged) byKey.set(k, merged);
    }
  }

  return order.map((k) => byKey.get(k)!).slice(0, 60);
}

function mergeEidolonPartyAndRelationships(
  prevList: EidolonPartyRelationItem[],
  incomingList: EidolonPartyRelationItem[],
): EidolonPartyRelationItem[] {
  return deduplicateEidolonPartyRelations([
    ...(prevList || []),
    ...(incomingList || []),
  ]);
}

export const DEFAULT_EIDOLON_VRMMO_PROFILE: EidolonVrmmoProfile = {
  realCountry: '',
  realCity: '',
  realProfession: '',
  startingCash: '',
  ign: '',
  inGameGender: 'Nam',
  inGameAppearance: '',
  starterClassId: 'swordsman',
  starterClassName: 'Kiếm Sĩ (Swordsman)',
  starterClassCategory: 'Chiến Đấu',
  starterRegionId: 'lumina_serabourg',
  starterRegionName: 'Đại Đô Thị Khởi Nguyên Lumina / Serabourg',
  starterVillageNumber: 428,
  starterVillageName: 'Làng Tân Thủ #0428',
  startLoggedIn: true,
  startTimeline: 'day_1',
  startingLevel: 1,
  selectedHiddenClassId: '',
  selectedHiddenClassName: '',
  guildName: '',
  guildScale: '',
  customStarterSkills: '',
  inheritedSaveSummary: '',
  inheritedSaveSourceName: '',
  inheritedSaveRelations: [],
};

export function parseEidolonCustomSkillsInput(
  rawText: string | undefined,
  fallbackRank: EidolonSkillRank = 'Sơ cấp',
  fallbackProgress = 10,
  defaultCategory: EidolonClassCategory = 'Chiến Đấu',
): EidolonSkillMasteryItem[] {
  const text = String(rawText || '').trim();
  if (!text) return [];
  const rawLines = text
    .split(/\r?\n|;/)
    .map((line) => line.replace(/^\s*(?:[-•*]|\d+[.)])\s*/, '').trim())
    .filter(Boolean);

  const out: EidolonSkillMasteryItem[] = [];
  const seen = new Set<string>();

  for (const line of rawLines) {
    if (out.length >= 12) break;
    let head = line;
    let note = '';

    // Split optional short description after " - ", " — ", " | ", or ":"
    const sepMatch = line.match(/\s+(?:[-–—|])\s+|:\s+/);
    if (sepMatch && typeof sepMatch.index === 'number' && sepMatch.index > 0) {
      head = line.slice(0, sepMatch.index).trim();
      note = line.slice(sepMatch.index + sepMatch[0].length).trim().slice(0, 160);
    }

    // Detect rank in full line (head or brackets)
    const rankProbe = `${head} ${note}`;
    let rank: EidolonSkillRank = fallbackRank;
    if (/bậc\s*thầy|master/i.test(rankProbe)) {
      rank = 'Bậc thầy';
    } else if (/cao\s*cấp|advanced/i.test(rankProbe)) {
      rank = 'Cao cấp';
    } else if (/trung\s*cấp|intermediate/i.test(rankProbe)) {
      rank = 'Trung cấp';
    } else if (/sơ\s*cấp|beginner|basic/i.test(rankProbe)) {
      rank = 'Sơ cấp';
    }

    // Detect optional mastery percentage like 45%
    const pctMatch = rankProbe.match(/(\d{1,3})\s*%/);
    const progress = pctMatch
      ? Math.max(0, Math.min(99, Number(pctMatch[1]) || fallbackProgress))
      : fallbackProgress;

    // Clean rank/percentage tokens out of skill name
    const cleanName = head
      .replace(/[\[(][^\]()]*?(?:sơ\s*cấp|trung\s*cấp|cao\s*cấp|bậc\s*thầy|master|advanced|intermediate|beginner|basic|\d+\s*%)[^\]()]*?[\])]/gi, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 80);

    if (!cleanName) continue;
    const key = cleanName.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    out.push({
      name: cleanName,
      rank,
      progress,
      category: defaultCategory,
      ...(note ? { note } : {}),
    });
  }

  return out;
}

export function clampEidolonStartingLevel(
  raw: unknown,
  timeline: EidolonStartTimeline,
): number {
  if (timeline !== 'six_months') return 1;
  const n = typeof raw === 'number' ? raw : Number(String(raw ?? '').replace(/[^\d]/g, ''));
  if (!Number.isFinite(n) || n <= 0) return 35;
  return Math.max(1, Math.min(100, Math.round(n)));
}

export function normalizeEidolonVrmmoProfile(
  raw?: Partial<EidolonVrmmoProfile>,
): EidolonVrmmoProfile {
  const cls = getEidolonClassById(raw?.starterClassId || DEFAULT_EIDOLON_VRMMO_PROFILE.starterClassId);
  const reg = getEidolonRegionById(raw?.starterRegionId || DEFAULT_EIDOLON_VRMMO_PROFILE.starterRegionId);
  const startTimeline: EidolonStartTimeline =
    raw?.startTimeline === 'six_months' ? 'six_months' : 'day_1';
  const startingLevel = clampEidolonStartingLevel(raw?.startingLevel, startTimeline);
  const hiddenCls =
    startTimeline === 'six_months'
      ? getEidolonHiddenClassById(raw?.selectedHiddenClassId)
      : undefined;
  const guildName =
    startTimeline === 'six_months'
      ? String(raw?.guildName ?? '').trim().slice(0, 100)
      : '';
  const guildScale =
    startTimeline === 'six_months'
      ? String(raw?.guildScale ?? '').trim().slice(0, 240)
      : '';
  const customStarterSkills = String(raw?.customStarterSkills ?? '')
    .trim()
    .slice(0, 1600);
  const hasExplicitVillage =
    raw?.starterVillageNumber !== undefined ||
    Boolean(raw?.starterVillageName && String(raw.starterVillageName).trim());
  const villageNum = clampEidolonStarterVillageNumber(
    raw?.starterVillageNumber ?? raw?.starterVillageName,
    DEFAULT_EIDOLON_VRMMO_PROFILE.starterVillageNumber,
  );
  const inheritedSaveSummary = String(raw?.inheritedSaveSummary ?? '')
    .trim()
    .slice(0, 3200);
  const inheritedSaveSourceName = String(raw?.inheritedSaveSourceName ?? '')
    .trim()
    .slice(0, 120);
  const inheritedSaveRelations = Array.isArray(raw?.inheritedSaveRelations)
    ? raw.inheritedSaveRelations
        .map((r) => String(r || '').trim())
        .filter(Boolean)
        .slice(0, 12)
    : [];
  return {
    realCountry: String(raw?.realCountry ?? '').trim(),
    realCity: String(raw?.realCity ?? '').trim(),
    realProfession: String(raw?.realProfession ?? '').trim(),
    startingCash: String(raw?.startingCash ?? '').trim(),
    ign: String(raw?.ign ?? '').trim(),
    inGameGender: String(raw?.inGameGender || DEFAULT_EIDOLON_VRMMO_PROFILE.inGameGender).trim(),
    inGameAppearance: String(raw?.inGameAppearance ?? '').trim(),
    starterClassId: cls.id,
    starterClassName: cls.name,
    starterClassCategory: hiddenCls ? hiddenCls.category : cls.category,
    starterRegionId: reg.id,
    starterRegionName: reg.name,
    starterVillageNumber: villageNum,
    starterVillageName: hasExplicitVillage ? formatEidolonStarterVillageName(villageNum) : '',
    startLoggedIn: raw?.startLoggedIn !== false,
    startTimeline,
    startingLevel,
    selectedHiddenClassId: hiddenCls ? hiddenCls.id : '',
    selectedHiddenClassName: hiddenCls ? hiddenCls.name : '',
    ...(guildName ? { guildName } : {}),
    ...(guildScale ? { guildScale } : {}),
    ...(customStarterSkills ? { customStarterSkills } : {}),
    ...(inheritedSaveSummary ? { inheritedSaveSummary } : {}),
    ...(inheritedSaveSourceName ? { inheritedSaveSourceName } : {}),
    ...(inheritedSaveRelations.length > 0 ? { inheritedSaveRelations } : {}),
  };
}

const EIDOLON_PROFILE_CACHE_PREFIX = 'ark_eidolon_vrmmo_profile_v1::';

export function saveEidolonVrmmoProfileCache(
  worldName: string,
  profile: EidolonVrmmoProfile,
): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const key = `${EIDOLON_PROFILE_CACHE_PREFIX}${(worldName || 'default').trim().toLowerCase()}`;
    window.localStorage.setItem(key, JSON.stringify(normalizeEidolonVrmmoProfile(profile)));
    window.localStorage.setItem(
      `${EIDOLON_PROFILE_CACHE_PREFIX}__latest__`,
      JSON.stringify(normalizeEidolonVrmmoProfile(profile)),
    );
  } catch {
    // ignore storage quota errors
  }
}

export function loadEidolonVrmmoProfileCache(worldName?: string): EidolonVrmmoProfile | undefined {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return undefined;
    const key = worldName
      ? `${EIDOLON_PROFILE_CACHE_PREFIX}${worldName.trim().toLowerCase()}`
      : `${EIDOLON_PROFILE_CACHE_PREFIX}__latest__`;
    const raw =
      window.localStorage.getItem(key) ||
      window.localStorage.getItem(`${EIDOLON_PROFILE_CACHE_PREFIX}__latest__`);
    if (!raw) return undefined;
    return normalizeEidolonVrmmoProfile(JSON.parse(raw));
  } catch {
    return undefined;
  }
}

export function resolveEidolonVrmmoProfile(world?: WorldInfo): EidolonVrmmoProfile {
  if (world?.eidolonVrmmoProfile) {
    return normalizeEidolonVrmmoProfile(world.eidolonVrmmoProfile);
  }
  const cached = loadEidolonVrmmoProfileCache(world?.name);
  if (cached) return cached;
  return DEFAULT_EIDOLON_VRMMO_PROFILE;
}

function getDefaultEidolonLaunchRealDatetime(
  country?: string,
  city?: string,
  timeline: EidolonStartTimeline = 'day_1',
): string {
  const isSixMonths = timeline === 'six_months';
  const dateStr = isSixMonths ? '2026-12-15' : '2026-06-15';
  const suffix = isSixMonths ? '+6 tháng sau mở server' : 'Khai mở server';
  const loc = `${country || ''} ${city || ''}`.toLowerCase();
  if (/hoa\s*kỳ|mỹ|usa|los\s*angeles|california|san\s*francisco|seattle/i.test(loc)) {
    return `${dateStr} · 04:00 sáng (PDT/PST · ${suffix})`;
  }
  if (/new\s*york|miami|boston|washington/i.test(loc)) {
    return `${dateStr} · 07:00 sáng (EDT/EST · ${suffix})`;
  }
  if (/việt\s*nam|hồ\s*chí\s*minh|hà\s*nội|đà\s*nẵng/i.test(loc)) {
    return `${dateStr} · 18:00 tối (ICT · ${suffix})`;
  }
  if (/trung\s*quốc|thượng\s*hải|bắc\s*kinh|quảng\s*châu/i.test(loc)) {
    return `${dateStr} · 19:00 tối (CST · ${suffix})`;
  }
  if (/anh\s*quốc|london|uk/i.test(loc)) {
    return `${dateStr} · 12:00 trưa (BST/GMT · ${suffix})`;
  }
  return `${dateStr} · 20:00 tối (KST/JST · ${suffix})`;
}

export function computeEidolonStartingGoldForLevel(params: {
  level: number;
  isSixMonths: boolean;
  overrideText?: string;
}): { gold: string; isExplicitOverride: boolean } {
  const rawOverride = String(params.overrideText || '').trim();
  if (rawOverride) {
    // Respect explicit player-defined starting capital (e.g. "khởi đầu chỉ còn 1 Vàng", "vốn ban đầu 50 bạc", "trắng tay / 0 vàng")
    const zeroCapitalPattern =
      /(?:khởi\s*đầu|bắt\s*đầu|mở\s*màn|vốn\s*(?:ban\s*đầu|khởi\s*đầu)|tài\s*sản\s*(?:game\s*)?(?:ban\s*đầu|khởi\s*đầu)|trong\s*túi\s*(?:chỉ\s*)?(?:còn|có))[^.\n;]{0,36}(?:trắng\s*tay|không\s*còn\s*(?:một\s*)?(?:đồng|xu)\s*nào|0\s*vàng(?:\s*0\s*bạc)?)/i;
    const explicitCompoundPattern =
      /(?:khởi\s*đầu|bắt\s*đầu|mở\s*màn|chỉ\s*(?:còn|có)|tài\s*sản\s*(?:game\s*)?(?:ban\s*đầu|khởi\s*đầu)|vốn\s*(?:ban\s*đầu|khởi\s*đầu)|trong\s*túi\s*(?:chỉ\s*)?(?:còn|có)|còn\s*đúng|có\s*đúng)[^.\n;]{0,42}?(\d+(?:[.,]\d+)?)\s*(vàng|bạc|đồng)(?:\s*[·, ]*\s*(\d+)\s*(bạc|đồng))?(?:\s*[·, ]*\s*(\d+)\s*(đồng))?/i;

    const compMatch = rawOverride.match(explicitCompoundPattern);
    if (compMatch) {
      let g = 0;
      let s = 0;
      let c = 0;
      const addPart = (rawNum?: string, rawUnit?: string) => {
        if (!rawNum || !rawUnit) return;
        const num = Number(rawNum.replace(',', '.'));
        if (!Number.isFinite(num) || num < 0) return;
        const unit = rawUnit.toLowerCase();
        if (unit === 'vàng') {
          const whole = Math.floor(num);
          const fracSilver = Math.round((num - whole) * 100);
          g += whole;
          s += fracSilver;
        } else if (unit === 'bạc') {
          const whole = Math.floor(num);
          const fracCopper = Math.round((num - whole) * 100);
          s += whole;
          c += fracCopper;
        } else if (unit === 'đồng') {
          c += Math.floor(num);
        }
      };
      addPart(compMatch[1], compMatch[2]);
      addPart(compMatch[3], compMatch[4]);
      addPart(compMatch[5], compMatch[6]);
      if (c >= 100) {
        s += Math.floor(c / 100);
        c = c % 100;
      }
      if (s >= 100) {
        g += Math.floor(s / 100);
        s = s % 100;
      }
      return {
        gold: `${g} Vàng · ${s} Bạc · ${c} Đồng`,
        isExplicitOverride: true,
      };
    }

    if (zeroCapitalPattern.test(rawOverride)) {
      return {
        gold: '0 Vàng · 0 Bạc · 0 Đồng',
        isExplicitOverride: true,
      };
    }
  }

  if (!params.isSixMonths) {
    return {
      gold: '0 Vàng · 50 Bạc · 0 Đồng',
      isExplicitOverride: false,
    };
  }

  const lv = clampEidolonStartingLevel(params.level, 'six_months');
  // Balanced anti-inflation personal starting gold curve at +6 Months:
  // Enough for Lv-appropriate repairs, potions, teleports & initial trades without hyperinflation
  // (RMT floor is 10 Gold; Guild HQs cost 500–1,000 Gold).
  if (lv >= 80) {
    return { gold: '135 Vàng · 0 Bạc · 0 Đồng', isExplicitOverride: false };
  }
  if (lv >= 65) {
    return { gold: '78 Vàng · 50 Bạc · 0 Đồng', isExplicitOverride: false };
  }
  if (lv >= 50) {
    return { gold: '42 Vàng · 0 Bạc · 0 Đồng', isExplicitOverride: false };
  }
  if (lv >= 35) {
    return { gold: '18 Vàng · 50 Bạc · 0 Đồng', isExplicitOverride: false };
  }
  if (lv >= 20) {
    return { gold: '6 Vàng · 50 Bạc · 0 Đồng', isExplicitOverride: false };
  }
  return { gold: '0 Vàng · 85 Bạc · 0 Đồng', isExplicitOverride: false };
}

export function computeEidolonStartingHiddenStats(params: {
  level: number;
  isSixMonths: boolean;
  isProductionOrArt: boolean;
  classCategory: EidolonClassCategory;
  isHiddenClass: boolean;
  guildName?: string;
  guildScale?: string;
  realProfession?: string;
  overrideText?: string;
}): {
  hiddenStats: {
    Fame: number;
    Art: number;
    Leadership: number;
    Luck: number;
    Endurance: number;
  };
  overriddenKeys: string[];
} {
  const lv = params.isSixMonths
    ? clampEidolonStartingLevel(params.level, 'six_months')
    : 1;
  const guildName = String(params.guildName || '').trim();
  const guildScale = String(params.guildScale || '').trim();
  const realProf = String(params.realProfession || '').trim();
  const rawOverride = String(params.overrideText || '').trim();

  const hasGuild = Boolean(guildName);
  const isMajorGuild =
    hasGuild &&
    (!guildScale ||
      /\b[1-9]\d{3,}\b|\b\d+[.,]\d+\s*(?:k|nghìn|ngàn)|vài\s*nghìn|hàng\s*nghìn|đại\s*công\s*hội|siêu\s*công\s*hội|liên\s*minh|lãnh\s*địa|chiếm\s*lĩnh|địa\s*khu|hỏa\s*sơn|thánh\s*chiến|quân\s*đoàn/i.test(
        guildScale,
      ));
  const isArtisticStyle =
    params.isProductionOrArt ||
    /(?:nghệ\s*sĩ|idol|ca\s*sĩ|rapper|nhạc\s*sĩ|họa\s*sĩ|điêu\s*khắc|rèn|chế\s*tác|ẩm\s*thực|đầu\s*bếp|thiết\s*kế|nghệ\s*nhân|biểu\s*diễn)/i.test(
      `${realProf} ${rawOverride}`,
    );
  const isLowProfileStyle =
    /(?:ẩn\s*danh|kín\s*tiếng|giấu\s*danh|danh\s*tiếng\s*thấp|vô\s*danh|ít\s*ai\s*biết|lánh\s*đời)/i.test(
      rawOverride,
    );
  const isHighFameStyle =
    /(?:nổi\s*danh|lừng\s*danh|đình\s*đám|thủ\s*lĩnh\s*đại\s*công\s*hội|bá\s*chủ|huyền\s*thoại\s*server|top\s*server|người\s*nổi\s*tiếng)/i.test(
      rawOverride,
    );

  let fame = 0;
  let art = params.isProductionOrArt ? 12 : 2;
  let leadership = 3;
  let luck = 5;
  let endurance = 6;

  if (params.isSixMonths) {
    // 1. Fame: scales realistically with Lv, +6 Months tenure, Hidden Class & Guild prominence
    let baseFame = 0;
    if (lv < 10) {
      baseFame = lv * 10;
    } else if (lv < 30) {
      baseFame = 120 + (lv - 10) * 20;
    } else if (lv < 50) {
      baseFame = 520 + (lv - 30) * 38;
    } else if (lv < 70) {
      baseFame = 1280 + (lv - 50) * 58;
    } else {
      baseFame = 2440 + (lv - 70) * 72;
    }
    const hiddenFameBonus = params.isHiddenClass ? lv * 8 : 0;
    const guildFameBonus = isMajorGuild ? lv * 10 : hasGuild ? lv * 5 : 0;
    const styleFameBonus = isHighFameStyle ? lv * 6 : 0;
    const rawFame = baseFame + hiddenFameBonus + guildFameBonus + styleFameBonus;
    const adjustedFame = isLowProfileStyle ? rawFame * 0.45 : rawFame;
    fame = Math.min(6500, Math.max(0, Math.round(adjustedFame / 10) * 10));

    // 2. Art: production/art classes lead; artistic/idol personas & veterans scale cleanly
    if (params.isProductionOrArt) {
      art = Math.min(180, Math.round(18 + lv * 1.45));
    } else if (isArtisticStyle) {
      art = Math.min(110, Math.round(12 + lv * 0.75 + (params.isHiddenClass ? 8 : 0)));
    } else {
      art = Math.min(75, Math.round(6 + lv * 0.35 + (params.isHiddenClass ? 6 : 0)));
    }

    // 3. Leadership: reflects veteran command experience & guild scale without godlike inflation
    const baseLead = 8 + lv * 0.45;
    const guildLeadBonus = isMajorGuild
      ? 28 + lv * 0.65
      : hasGuild
        ? 14 + lv * 0.3
        : 0;
    const supportLeadBonus = params.classCategory === 'Hỗ Trợ' ? 8 : 0;
    leadership = Math.min(180, Math.round(baseLead + guildLeadBonus + supportLeadBonus));

    // 4. Luck: bounded realistically to preserve Royal Road drop/economy fairness
    luck = Math.min(55, Math.round(8 + lv * 0.32 + (params.isHiddenClass ? 7 : 0)));

    // 5. Endurance: reflects 18 in-game months of grinding, boss fights & field campaigns
    endurance = Math.min(
      160,
      Math.round(12 + lv * 0.85 + (params.classCategory === 'Chiến Đấu' ? 10 : 0)),
    );
  }

  // Respect explicit player-declared numeric hidden stats in opening scenario / notes
  const overriddenKeys: string[] = [];
  if (rawOverride) {
    const parseStatOverride = (pattern: RegExp, min: number, max: number): number | null => {
      const m = rawOverride.match(pattern);
      if (!m || !m[1]) return null;
      const cleaned = m[1].replace(/[.,](?=\d{3}(?:\D|$))/g, '');
      const val = Math.round(Number(cleaned));
      if (!Number.isFinite(val)) return null;
      return Math.min(max, Math.max(min, val));
    };

    const fameOv = parseStatOverride(
      /(?:^|[\s(,;|·•-])(?:Fame|Danh\s*vọng|Danh\s*tiếng)\s*[:=：]?\s*(-?\d+(?:[.,]\d{3})*)/i,
      -5000,
      25000,
    );
    if (fameOv !== null) {
      fame = fameOv;
      overriddenKeys.push('Fame');
    }

    const artOv = parseStatOverride(
      /(?:^|[\s(,;|·•-])(?:Art|Nghệ\s*thuật|Thẩm\s*mỹ)\s*[:=：]?\s*(\d+(?:[.,]\d{3})*)/i,
      0,
      500,
    );
    if (artOv !== null) {
      art = artOv;
      overriddenKeys.push('Art');
    }

    const leadOv = parseStatOverride(
      /(?:^|[\s(,;|·•-])(?:Leadership|Lead|Lãnh\s*đạo)\s*[:=：]?\s*(\d+(?:[.,]\d{3})*)/i,
      0,
      500,
    );
    if (leadOv !== null) {
      leadership = leadOv;
      overriddenKeys.push('Lead');
    }

    const luckOv = parseStatOverride(
      /(?:^|[\s(,;|·•-])(?:Luck|May\s*mắn)\s*[:=：]?\s*(\d+(?:[.,]\d{3})*)/i,
      0,
      200,
    );
    if (luckOv !== null) {
      luck = luckOv;
      overriddenKeys.push('Luck');
    }

    const endOv = parseStatOverride(
      /(?:^|[\s(,;|·•-])(?:Endurance|Bền\s*bỉ)\s*[:=：]?\s*(\d+(?:[.,]\d{3})*)/i,
      0,
      500,
    );
    if (endOv !== null) {
      endurance = endOv;
      overriddenKeys.push('Endurance');
    }
  }

  return {
    hiddenStats: {
      Fame: fame,
      Art: art,
      Leadership: leadership,
      Luck: luck,
      Endurance: endurance,
    },
    overriddenKeys,
  };
}

export function createDefaultEidolonVrmmoMeta(
  profileInput?: Partial<EidolonVrmmoProfile>,
  mcName?: string,
  openingScenarioOrOverride?: string,
): MvuEidolonVrmmoMeta {
  const hasExplicitProfile = Boolean(
    profileInput &&
      Object.values(profileInput).some(
        (v) => v !== undefined && v !== null && String(v).trim() !== '',
      ),
  );
  const profile = normalizeEidolonVrmmoProfile(profileInput);
  const cls = getEidolonClassById(profile.starterClassId);
  const reg = getEidolonRegionById(profile.starterRegionId);
  const isSixMonths = profile.startTimeline === 'six_months';
  const level = isSixMonths ? clampEidolonStartingLevel(profile.startingLevel, 'six_months') : 1;
  const hiddenCls = isSixMonths
    ? getEidolonHiddenClassById(profile.selectedHiddenClassId)
    : undefined;
  const classTier: EidolonClassTier = resolveEidolonClassTierForLevel(level);
  const tierIndex = resolveTierIndexForLevel(level);
  const effectiveCategory = hiddenCls ? hiddenCls.category : cls.category;
  const effectiveIsProd = hiddenCls ? hiddenCls.isProductionOrArt : cls.isProductionOrArt;
  const effectiveEvolutionPath = hiddenCls ? hiddenCls.evolutionPath : cls.evolutionPath;
  const tierName = hiddenCls
    ? hiddenCls.tiers[tierIndex] || hiddenCls.tiers[0]
    : resolveTierNameFromEvolutionPath(cls.evolutionPath, level) || cls.tier1Name;
  const cleanClassRootName = (hiddenCls ? hiddenCls.name : cls.name).replace(/\s*\(.*\)$/, '');
  const currentClassLabel = hiddenCls
    ? `${tierName} (${cleanClassRootName} · Nghề Ẩn)`
    : `${tierName} (${cleanClassRootName})`;

  const defaultSkillRank: EidolonSkillRank =
    level >= 70 ? 'Cao cấp' : level >= 30 ? 'Trung cấp' : 'Sơ cấp';
  const defaultSkillProgress = level >= 70 ? 45 : level >= 30 ? 35 : 5;
  const activeSkillNames = hiddenCls ? hiddenCls.starterSkills : cls.starterSkills;
  const skills: EidolonSkillMasteryItem[] = activeSkillNames.map((sk) => ({
    name: sk,
    rank: defaultSkillRank,
    progress: defaultSkillProgress,
    category: effectiveCategory,
    ...(hiddenCls ? { note: `Nhược điểm nghề ẩn: ${hiddenCls.drawback}` } : {}),
  }));
  const customSkills = parseEidolonCustomSkillsInput(
    profile.customStarterSkills,
    defaultSkillRank,
    defaultSkillProgress,
    effectiveCategory,
  );
  for (const cSkill of customSkills) {
    const existingIdx = skills.findIndex(
      (s) => s.name.trim().toLowerCase() === cSkill.name.trim().toLowerCase(),
    );
    if (existingIdx >= 0) {
      const existing = skills[existingIdx];
      skills[existingIdx] = {
        ...existing,
        rank: cSkill.rank,
        progress: cSkill.progress,
        note: cSkill.note
          ? existing.note && !existing.note.includes(cSkill.note)
            ? `${cSkill.note} · ${existing.note}`
            : cSkill.note
          : existing.note,
      };
    } else {
      skills.push(cSkill);
    }
  }

  const levelGain = Math.max(0, level - 1);
  const scaledStats = {
    STR: cls.baseStats.STR + Math.round(levelGain * (effectiveCategory === 'Chiến Đấu' ? 1.5 : 0.6)),
    AGI: cls.baseStats.AGI + Math.round(levelGain * (effectiveCategory === 'Chiến Đấu' ? 1.3 : 0.9)),
    VIT: cls.baseStats.VIT + Math.round(levelGain * (effectiveIsProd ? 0.6 : 1.1)),
    INT: cls.baseStats.INT + Math.round(levelGain * (effectiveCategory === 'Hỗ Trợ' ? 1.4 : 0.9)),
    WIS: cls.baseStats.WIS + Math.round(levelGain * (effectiveCategory === 'Hỗ Trợ' || effectiveIsProd ? 1.3 : 0.7)),
  };
  const scaledHpMax = cls.hpMax + levelGain * (effectiveIsProd ? 14 : 26);
  const scaledMpMax = cls.mpMax + levelGain * (effectiveCategory === 'Hỗ Trợ' ? 22 : 14);
  const hasGraduatedStarterVillage = isSixMonths && level >= 10;

  const realWorldLocation = [profile.realCity, profile.realCountry]
    .map((s) => s.trim())
    .filter(Boolean)
    .join(', ');
  const resolvedIgn = (profile.ign || mcName || '').trim();
  const hasExplicitRegion = Boolean(
    profileInput?.starterRegionId || profileInput?.starterRegionName || isSixMonths,
  );
  const resolvedRegion = hasExplicitRegion ? reg.name : '';
  const resolvedVillage = hasGraduatedStarterVillage ? '' : profile.starterVillageName;
  const resolvedSubLocation = hasGraduatedStarterVillage
    ? `${reg.subLocation} (${reg.shortName})`
    : resolvedVillage && resolvedRegion
      ? `Quảng Trường ${resolvedVillage} (Vùng biên giới · Đích đến Lv.10: ${reg.shortName})`
      : resolvedVillage
        ? `Quảng Trường ${resolvedVillage}`
        : '';

  // Balanced anti-inflation currency at +6 months scaled by Lv (or exact player override if explicitly stated)
  const initialGold = computeEidolonStartingGoldForLevel({
    level,
    isSixMonths,
    overrideText: openingScenarioOrOverride,
  }).gold;

  const initialHiddenStats = computeEidolonStartingHiddenStats({
    level,
    isSixMonths,
    isProductionOrArt: effectiveIsProd,
    classCategory: effectiveCategory,
    isHiddenClass: Boolean(hiddenCls),
    guildName: profile.guildName,
    guildScale: profile.guildScale,
    realProfession: profile.realProfession,
    overrideText: openingScenarioOrOverride,
  }).hiddenStats;

  const meta: MvuEidolonVrmmoDynamicMeta = {
    // Disconnected from external sessionTime/+5min clock: time ONLY starts from story launch anchor and advances via AI story/HUD/MVU output.
    realDatetime: getDefaultEidolonLaunchRealDatetime(
      profile.realCountry,
      profile.realCity,
      profile.startTimeline || 'day_1',
    ),
    realCountry: profile.realCountry,
    realCity: profile.realCity,
    realWorldLocation,
    realWorldCompanions: '',
    realProfession: profile.realProfession,
    cashBalance: profile.startingCash,
    realAssets: ['Thiết bị Neural Dive Gear (Thế hệ 2026)', 'Điện thoại & Tài khoản Sàn RMT'],
    accountLockoutUntil: 'Sẵn sàng đăng nhập',
    isLoggedIn: profile.startLoggedIn,
    ign: resolvedIgn,
    inGameGender: profile.inGameGender,
    inGameAppearance: profile.inGameAppearance,
    inGameTime: isSixMonths
      ? 'Tháng 19 (+6 tháng sau mở server · x3 thời gian) · 09:00 sáng (Lục địa Versailles)'
      : 'Ngày 1 · 09:00 sáng (Lục địa Versailles · x3 thời gian)',
    region: resolvedRegion,
    subLocation: resolvedSubLocation,
    starterVillage: resolvedVillage,
    hasGraduatedStarterVillage,
    level,
    exp: 0,
    expMax: level * 100,
    freeStatPoints: 0,
    gold: initialGold,
    rmtRateNote:
      'Sàn RMT chính thức chỉ mở niêm yết lệnh từ 10 Đồng Vàng trở lên (1 người 1 tài khoản · chống lạm phát)',
    guildName:
      isSixMonths && profile.guildName
        ? profile.guildScale
          ? `${profile.guildName} (${profile.guildScale})`
          : profile.guildName
        : 'Chưa gia nhập công hội',
    notorietyStatus: isSixMonths
      ? hiddenCls
        ? `Bạch Danh · ${tierName} (Nghề Ẩn · ${classTier})`
        : `Bạch Danh · Mạo Hiểm Giả ${classTier}`
      : effectiveIsProd
        ? 'Bạch Danh · Nghệ Nhân Khởi Nguyên'
        : 'Bạch Danh · Tân Thủ',
    baseStats: scaledStats,
    hiddenStats: initialHiddenStats,
    survival: {
      hp: scaledHpMax,
      hpMax: scaledHpMax,
      mp: scaledMpMax,
      mpMax: scaledMpMax,
      stamina: 100,
      hunger: 95,
      fatigue: 5,
    },
    currentClass: currentClassLabel,
    classCategory: effectiveCategory,
    classTier,
    isHiddenClass: Boolean(hiddenCls),
    evolutionPath: effectiveEvolutionPath,
    skills,
    equipment: buildEidolonEquipmentForLevel({
      cls,
      hiddenCls,
      level,
      isSixMonths,
      region: reg,
    }),
    inventory: [
      {
        name: 'Bánh mì lúa mạch & Bình nước da',
        category: 'Tiêu hao',
        quantity: 3,
        quality: 'Thường',
        effect: 'Hồi 25% Độ no & 15% Thể lực',
      },
      {
        name: 'Đá mài & Bộ đánh lửa dã ngoại',
        category: 'Nguyên liệu',
        quantity: 1,
        quality: 'Thường',
        effect: 'Nhóm lửa sinh tồn & bảo dưỡng dụng cụ',
      },
      ...(isSixMonths && level >= 20
        ? [
            {
              name: level >= 55 ? 'Bình Hồi Phục Cao Cấp' : 'Bình Hồi Phục Trung Cấp',
              category: 'Tiêu hao' as const,
              quantity: 2,
              quality: level >= 55 ? 'Hiếm' : 'Tốt',
              effect: level >= 55 ? 'Hồi 35% HP/MP trong 10 giây (không tức thì)' : 'Hồi 25% HP/MP trong 10 giây',
            },
            {
              name: 'Bộ Sửa Chữa Trang Bị Dã Ngoại',
              category: 'Nguyên liệu' as const,
              quantity: 1,
              quality: 'Tốt',
              effect: 'Phục hồi tạm +15 điểm độ bền vũ khí/giáp ngoài thành',
            },
          ]
        : []),
    ],
    quests: hasGraduatedStarterVillage
      ? [
          profile.guildName
            ? {
                title: `Điều Phối Thế Lực ${profile.guildName} & Kiểm Soát Tài Nguyên Tại ${reg.shortName}`,
                rank: level >= 60 ? 'A' : 'B',
                status: 'Đang làm',
                summary: `Chỉ huy/phối hợp các phân đoàn chủ lực của ${profile.guildName} tại ${reg.name}: giữ vững bãi farm/mỏ tài nguyên chiến lược, tổ chức đội đánh hầm ngục/Boss và đối phó các thế lực cạnh tranh hoặc giao tranh PK tranh chấp lãnh địa.`,
                reward: `Quyền kiểm soát bãi tài nguyên & hầm ngục · Uy danh thế lực (Fame) · Chiến lợi phẩm Boss/PK tại ${reg.shortName}`,
              }
            : {
                title: `Khảo Sát Cục Diện Thánh Chiến & Thế Lực Tại ${reg.shortName}`,
                rank: level >= 50 ? 'B' : 'C',
                status: 'Đang làm',
                summary: `Nắm bắt tình hình các Đại Công Hội quy mô vài nghìn người, bãi farm/hầm ngục chiến lược và căng thẳng phe phái tại ${reg.name} ở mốc +6 tháng sau mở server.`,
                reward: `Danh tiếng (Fame) · Thông tin lãnh địa · Cơ hội hợp tác/ủy thác tại ${reg.shortName}`,
              },
        ]
      : resolvedVillage && resolvedRegion
        ? [
            {
              title: `Khảo Hạch Xuất Làng (${resolvedVillage} → ${reg.shortName})`,
              rank: 'F',
              status: 'Đang làm',
              summary: effectiveIsProd
                ? `Làm quen ${resolvedVillage}, luyện tay nghề ${tierName}, lập tổ đội cùng tân thủ khác để đạt Lv.10 và vượt khảo hạch Trưởng Làng mở cổng dịch chuyển tới ${reg.shortName}.`
                : `Tự đọc bản đồ quanh ${resolvedVillage}, rèn Skill Mastery cơ bản, đạt Lv.10 và vượt qua khảo hạch của Trưởng Làng để mở cổng dịch chuyển tới ${reg.shortName}.`,
              reward: `Mở cổng dịch chuyển tới ${reg.shortName} · 30 Bạc · +10 Fame`,
            },
          ]
        : [],
    partyAndRelationships: [],
    worldState: {
      lockedEntities: [],
    },
    recentLog: !hasExplicitProfile
      ? ''
      : profile.startLoggedIn
        ? hasGraduatedStarterVillage
          ? `Mốc +6 Tháng Sau Mở Server: Đang hoạt động tại ${reg.shortName} (Lv.${level} · ${currentClassLabel}${profile.guildName ? ` · Công hội: ${profile.guildName}` : ''})${profile.inheritedSaveSummary ? ' · Có kế thừa lịch sử từ file save trước' : ''}.`
          : resolvedVillage
            ? `Đã kết nối Neural Dive Gear vào ${resolvedVillage}${resolvedRegion ? ` (Đích đến Lv.10: ${reg.shortName})` : ''}${resolvedIgn ? ` dưới danh tính ${resolvedIgn}` : ''}.`
            : resolvedIgn
              ? `Đã kết nối Neural Dive Gear vào Royal Road dưới danh tính ${resolvedIgn}.`
              : ''
        : realWorldLocation
          ? `Đang ở đời thực tại ${realWorldLocation}; tài khoản Royal Road sẵn sàng đăng nhập.`
          : '',
  };
  return meta;
}

function clampNum(v: unknown, min: number, max: number, fallback: number): number {
  const n = typeof v === 'number' ? v : Number(String(v ?? '').replace(/[^\d.-]/g, ''));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function normalizeSkillRank(raw: unknown): EidolonSkillRank {
  const s = String(raw || '').toLowerCase();
  if (s.includes('bậc thầy') || s.includes('master')) return 'Bậc thầy';
  if (s.includes('cao cấp') || s.includes('advanced')) return 'Cao cấp';
  if (s.includes('trung cấp') || s.includes('intermediate')) return 'Trung cấp';
  return 'Sơ cấp';
}

function normalizeClassCategory(raw: unknown, fallback: EidolonClassCategory): EidolonClassCategory {
  const s = String(raw || '').toLowerCase();
  if (s.includes('sản xuất') || s.includes('nghệ thuật') || s.includes('chế tác')) {
    return 'Sản Xuất & Nghệ Thuật';
  }
  if (s.includes('hỗ trợ') || s.includes('trị liệu')) {
    return 'Hỗ Trợ';
  }
  if (s.includes('chiến đấu') || s.includes('cận chiến') || s.includes('pháp sư') || s.includes('xạ thủ')) {
    return 'Chiến Đấu';
  }
  return fallback;
}

function normalizeClassTier(raw: unknown, level: number): EidolonClassTier {
  const s = String(raw || '').toLowerCase();
  if (s.includes('4') || s.includes('chung cực')) return 'Bậc 4';
  if (s.includes('3') || s.includes('thức tỉnh')) return 'Bậc 3';
  if (s.includes('2') || s.includes('chuyển chức')) return 'Bậc 2';
  if (s.includes('1') || s.includes('khởi nguyên')) return 'Bậc 1';
  if (level >= 90) return 'Bậc 4';
  if (level >= 60) return 'Bậc 3';
  if (level >= 30) return 'Bậc 2';
  return 'Bậc 1';
}

export function sanitizeMvuEidolonVrmmoMeta(
  raw: unknown,
  fallback?: MvuEidolonVrmmoMeta,
): MvuEidolonVrmmoMeta | undefined {
  if (!raw || typeof raw !== 'object') return fallback;
  const obj = raw as Record<string, unknown>;
  const base = fallback || createDefaultEidolonVrmmoMeta();

  const rawLevel = clampNum(obj.level, 1, 200, base.level);
  const rawExp = clampNum(obj.exp, 0, 9999999, base.exp);
  const rawExpMax = clampNum(obj.expMax, 1, 9999999, base.expMax);
  const expSynced = enforceEidolonExpFormula(rawLevel, rawExp, rawExpMax);
  const level = expSynced.level;
  const baseStatsRaw = (obj.baseStats || {}) as Record<string, unknown>;
  const hiddenStatsRaw = (obj.hiddenStats || {}) as Record<string, unknown>;
  const survivalRaw = (obj.survival || {}) as Record<string, unknown>;
  const equipRaw = (obj.equipment || {}) as Record<string, unknown>;

  const hpMax = clampNum(survivalRaw.hpMax, 50, 999999, base.survival.hpMax);
  const mpMax = clampNum(survivalRaw.mpMax, 10, 999999, base.survival.mpMax);

  const skills: EidolonSkillMasteryItem[] = Array.isArray(obj.skills)
    ? obj.skills
        .filter((item) => item && typeof item === 'object')
        .map((item) => {
          const r = item as Record<string, unknown>;
          return {
            name: dedupeRepeatedText(String(r.name || 'Kỹ năng').trim()),
            rank: normalizeSkillRank(r.rank),
            progress: clampNum(r.progress, 0, 100, 0),
            category: r.category ? String(r.category).trim() : undefined,
            note: r.note ? dedupeRepeatedText(String(r.note).trim()) : undefined,
          };
        })
        .filter((s) => s.name.length > 0)
        .slice(0, 24)
    : base.skills;

  const inventory: EidolonInventoryItem[] = Array.isArray(obj.inventory)
    ? obj.inventory
        .map((item): EidolonInventoryItem | null => {
          if (typeof item === 'string') {
            return parseEidolonInventoryItemFromText(item);
          }
          if (!item || typeof item !== 'object') return null;
          const r = item as Record<string, unknown>;
          const rawItemName = String(r.name || '').trim();
          if (
            !rawItemName ||
            isEmptyEquipmentText(rawItemName) ||
            QUEST_RANK_TAG_PREFIX_RE.test(rawItemName)
          ) {
            return null;
          }
          const catRaw = String(r.category || '');
          const category: EidolonInventoryItem['category'] = catRaw
            ? catRaw.includes('Tác phẩm')
              ? 'Tác phẩm chế tác'
              : catRaw.includes('Bản thiết kế')
                ? 'Bản thiết kế'
                : catRaw.includes('Tiêu hao')
                  ? 'Tiêu hao'
                  : catRaw.includes('Nhiệm vụ') || catRaw.includes('nhiệm vụ')
                    ? 'Vật phẩm nhiệm vụ'
                    : 'Nguyên liệu'
            : classifyEidolonInventoryCategory(rawItemName);
          return {
            name: rawItemName,
            category,
            quantity: clampNum(r.quantity, 1, 99999, 1),
            quality: r.quality ? normalizeQualityLabel(String(r.quality)) : undefined,
            effect: r.effect ? String(r.effect).trim() : undefined,
            estimatedGold: r.estimatedGold ? String(r.estimatedGold).trim() : undefined,
          };
        })
        .filter((i): i is EidolonInventoryItem => Boolean(i && i.name.length > 0))
        .slice(0, 40)
    : base.inventory;

  const quests: EidolonQuestItem[] = Array.isArray(obj.quests)
    ? obj.quests
        .filter((item) => item && typeof item === 'object')
        .map((item) => {
          const r = item as Record<string, unknown>;
          const rankRaw = String(r.rank || 'F').toUpperCase().trim();
          const rank = (['F', 'E', 'D', 'C', 'B', 'A', 'S'].includes(rankRaw)
            ? rankRaw
            : 'F') as EidolonQuestItem['rank'];
          const stRaw = String(r.status || 'Đang làm');
          const status: EidolonQuestItem['status'] = stRaw.includes('Hoàn thành')
            ? 'Hoàn thành'
            : stRaw.includes('Thất bại')
              ? 'Thất bại'
              : stRaw.includes('Ẩn')
                ? 'Ẩn'
                : 'Đang làm';
          return {
            title: dedupeRepeatedText(String(r.title || 'Nhiệm vụ').trim()),
            rank,
            status,
            summary: r.summary ? dedupeRepeatedText(String(r.summary).trim()) : undefined,
            reward: r.reward ? String(r.reward).trim() : undefined,
          };
        })
        .filter((q) => q.title.length > 0)
        .slice(0, 20)
    : base.quests;

  const rawPartyList: EidolonPartyRelationItem[] = Array.isArray(obj.partyAndRelationships)
    ? obj.partyAndRelationships
        .filter((item) => item && typeof item === 'object')
        .map((item) => {
          const r = item as Record<string, unknown>;
          const kindRaw = String(r.kind || '');
          const kind: EidolonPartyRelationItem['kind'] =
            kindRaw.includes('Đời thực') || kindRaw.includes('đời thực')
              ? 'Quan hệ Đời thực'
              : kindRaw.includes('Tổ đội') || kindRaw.includes('Lính đánh thuê') || kindRaw.includes('Party')
                ? 'Tổ đội / Lính đánh thuê'
                : 'NPC Versailles';
          return {
            name: String(r.name || '').trim(),
            kind,
            role: String(r.role || 'Quen biết').trim(),
            affinity: clampNum(r.affinity, -100, 100, 10),
            status: r.status ? String(r.status).trim() : undefined,
            note: r.note ? String(r.note).trim() : undefined,
          };
        })
        .filter((p) => p.name.length > 0)
    : base.partyAndRelationships;
  const partyAndRelationships = deduplicateEidolonPartyRelations(rawPartyList);

  const realAssets = Array.isArray(obj.realAssets)
    ? obj.realAssets.map((a) => String(a || '').trim()).filter(Boolean).slice(0, 20)
    : base.realAssets;

  const isLoggedIn =
    typeof obj.isLoggedIn === 'boolean'
      ? obj.isLoggedIn
      : typeof obj.isLoggedIn === 'string'
        ? !obj.isLoggedIn.toLowerCase().includes('ngoài đời') &&
          !obj.isLoggedIn.toLowerCase().includes('offline')
        : base.isLoggedIn;

  const resolvedRealCountry = String(obj.realCountry ?? base.realCountry ?? '').trim();
  const resolvedRealCity = String(obj.realCity ?? base.realCity ?? '').trim();
  const fallbackCityCountry = [resolvedRealCity, resolvedRealCountry]
    .filter(Boolean)
    .join(', ');
  const resolvedStarterVillage =
    obj.starterVillage && String(obj.starterVillage).trim()
      ? formatEidolonStarterVillageName(
          clampEidolonStarterVillageNumber(obj.starterVillage),
        )
      : base.starterVillage || '';

  const rawWorldState =
    obj.worldState && typeof obj.worldState === 'object'
      ? (obj.worldState as Record<string, unknown>)
      : null;
  const rawLockedEntities = Array.isArray(rawWorldState?.lockedEntities)
    ? sanitizeLockedEntitiesArray(rawWorldState!.lockedEntities)
    : getEidolonLockedEntities(base);
  const rawFreeStatPoints =
    obj.freeStatPoints !== undefined
      ? clampNum(obj.freeStatPoints, 0, 9999, getEidolonFreeStatPoints(base))
      : obj.unallocatedStatPoints !== undefined
        ? clampNum(obj.unallocatedStatPoints, 0, 9999, getEidolonFreeStatPoints(base))
        : obj.statPoints !== undefined
          ? clampNum(obj.statPoints, 0, 9999, getEidolonFreeStatPoints(base))
          : getEidolonFreeStatPoints(base);

  const sanitizedResult: MvuEidolonVrmmoDynamicMeta = {
    realDatetime: String(obj.realDatetime || base.realDatetime).trim(),
    realCountry: resolvedRealCountry,
    realCity: resolvedRealCity,
    realWorldLocation: dedupeRepeatedText(
      String(
        obj.realWorldLocation || base.realWorldLocation || fallbackCityCountry,
      ).trim(),
    ),
    realWorldCompanions: dedupeRepeatedText(
      String(obj.realWorldCompanions || base.realWorldCompanions || '').trim(),
    ),
    realProfession: dedupeRepeatedText(
      String(obj.realProfession || base.realProfession || '').trim(),
    ),
    cashBalance: String(obj.cashBalance || base.cashBalance || '').trim(),
    realAssets,
    accountLockoutUntil: String(obj.accountLockoutUntil || base.accountLockoutUntil).trim(),
    isLoggedIn,
    ign: String(obj.ign || base.ign || '').trim(),
    inGameGender: String(obj.inGameGender || base.inGameGender).trim(),
    inGameAppearance: String(obj.inGameAppearance || base.inGameAppearance).trim(),
    inGameTime: String(obj.inGameTime || base.inGameTime).trim(),
    region: String(obj.region || base.region || '').trim(),
    subLocation: dedupeRepeatedText(String(obj.subLocation || base.subLocation || '').trim()),
    starterVillage: resolvedStarterVillage,
    hasGraduatedStarterVillage:
      typeof obj.hasGraduatedStarterVillage === 'boolean'
        ? obj.hasGraduatedStarterVillage
        : base.hasGraduatedStarterVillage || level >= 10,
    level,
    exp: expSynced.exp,
    expMax: expSynced.expMax,
    freeStatPoints: rawFreeStatPoints,
    gold: String(obj.gold || base.gold).trim(),
    rmtRateNote: String(obj.rmtRateNote || base.rmtRateNote).trim(),
    guildName: String(obj.guildName || base.guildName).trim(),
    notorietyStatus: String(obj.notorietyStatus || base.notorietyStatus).trim(),
    baseStats: {
      STR: clampNum(baseStatsRaw.STR, 1, 9999, base.baseStats.STR),
      AGI: clampNum(baseStatsRaw.AGI, 1, 9999, base.baseStats.AGI),
      VIT: clampNum(baseStatsRaw.VIT, 1, 9999, base.baseStats.VIT),
      INT: clampNum(baseStatsRaw.INT, 1, 9999, base.baseStats.INT),
      WIS: clampNum(baseStatsRaw.WIS, 1, 9999, base.baseStats.WIS),
    },
    hiddenStats: {
      Fame: clampNum(hiddenStatsRaw.Fame, -99999, 999999, base.hiddenStats.Fame),
      Art: clampNum(hiddenStatsRaw.Art, 0, 9999, base.hiddenStats.Art),
      Leadership: clampNum(hiddenStatsRaw.Leadership, 0, 9999, base.hiddenStats.Leadership),
      Luck: clampNum(hiddenStatsRaw.Luck, 0, 9999, base.hiddenStats.Luck),
      Endurance: clampNum(hiddenStatsRaw.Endurance, 0, 9999, base.hiddenStats.Endurance),
    },
    survival: {
      hp: clampNum(survivalRaw.hp, 0, hpMax, base.survival.hp),
      hpMax,
      mp: clampNum(survivalRaw.mp, 0, mpMax, base.survival.mp),
      mpMax,
      stamina: clampNum(survivalRaw.stamina, 0, 100, base.survival.stamina),
      hunger: clampNum(survivalRaw.hunger, 0, 100, base.survival.hunger),
      fatigue: clampNum(survivalRaw.fatigue, 0, 100, base.survival.fatigue),
    },
    currentClass: String(obj.currentClass || base.currentClass).trim(),
    classCategory: normalizeClassCategory(obj.classCategory, base.classCategory),
    classTier: normalizeClassTier(obj.classTier, level),
    isHiddenClass: Boolean(obj.isHiddenClass ?? base.isHiddenClass),
    evolutionPath: String(obj.evolutionPath || base.evolutionPath).trim(),
    skills: skills.length > 0 ? skills : base.skills,
    equipment: healMisplacedEidolonEquipmentSlots(
      sanitizeEidolonEquipmentState(equipRaw, base.equipment),
    ),
    inventory,
    quests,
    partyAndRelationships,
    worldState: {
      lockedEntities: rawLockedEntities,
    },
    recentLog: dedupeRepeatedText(
      obj.recentLog ? String(obj.recentLog).trim() : base.recentLog || '',
    ),
  };
  return sanitizedResult;
}

export type EidolonHistoryTurnLike =
  | string
  | {
      user?: string;
      assistant?: string;
      rawAssistant?: string;
      mvuState?: MvuSnapshot | null;
    };

interface EidolonHistoryPartyConstraint {
  originalClassLabel?: string;
  originalArchetype?:
    | 'spear'
    | 'shield'
    | 'sword'
    | 'bow'
    | 'dagger'
    | 'mage'
    | 'priest'
    | 'craft';
  originalGender?: 'Nam' | 'Nữ';
  lockedPreOfflineLevel?: number;
}

const EIDOLON_PRIEST_DRIFT_RE =
  /(?:tu\s*sĩ(?:\s*tập\s*sự)?|mục\s*sư(?:\s*tập\s*sự)?|tư\s*tế|giáo\s*sĩ|trị\s*liệu\s*sư|healer|priest)/i;

const EIDOLON_ARCHETYPE_PATTERNS: Array<{
  archetype: NonNullable<EidolonHistoryPartyConstraint['originalArchetype']>;
  defaultLabel: string;
  re: RegExp;
}> = [
  {
    archetype: 'spear',
    defaultLabel: 'Thương Binh (Chiến Binh Hệ Thương)',
    re: /(?:thương\s*binh|chiến\s*binh\s*hệ\s*thương|thương\s*sĩ|giáo\s*binh|kỵ\s*thương|trường\s*thương|cây\s*thương|cây\s*giáo|ngọn\s*giáo|giáo\s*gỗ|giáo\s*sắt|giáo\s*tre|cầm\s*(?:giáo|thương)|vác\s*(?:giáo|thương)|đâm\s*(?:giáo|thương)|mũi\s*(?:giáo|thương)|hệ\s*thương|dùng\s*(?:giáo|thương)|spearman|lancer)/i,
  },
  {
    archetype: 'shield',
    defaultLabel: 'Khiên Vệ / Chiến Binh',
    re: /(?:khiên\s*vệ|hiệp\s*sĩ\s*khiên|chiến\s*binh\s*khiên|đỡ\s*đòn|tanker|khiên\s*(?:gỗ|sắt|đồng|lớn)|cầm\s*khiên|tấm\s*khiên|shield\s*(?:bearer|knight|warrior))/i,
  },
  {
    archetype: 'sword',
    defaultLabel: 'Kiếm Sĩ',
    re: /(?:kiếm\s*sĩ|kiếm\s*khách|đao\s*khách|trường\s*kiếm|đại\s*kiếm|cầm\s*kiếm|vung\s*kiếm|swordsman)/i,
  },
  {
    archetype: 'bow',
    defaultLabel: 'Cung Thủ',
    re: /(?:cung\s*thủ|xạ\s*thủ|cung\s*(?:gỗ|dài|ngắn)|trường\s*cung|bắn\s*cung|giương\s*cung|archer|ranger)/i,
  },
  {
    archetype: 'dagger',
    defaultLabel: 'Sát Thủ / Đạo Tặc',
    re: /(?:sát\s*thủ|đạo\s*tặc|nhẫn\s*giả|ninja|dao\s*găm|chủy\s*thủ|phi\s*tiêu|assassin|rogue)/i,
  },
  {
    archetype: 'mage',
    defaultLabel: 'Pháp Sư',
    re: /(?:pháp\s*sư|ma\s*pháp\s*sư|pháp\s*trượng|trượng\s*phép|niệm\s*chú|hỏa\s*cầu|băng\s*tiễn|mage|wizard)/i,
  },
  {
    archetype: 'craft',
    defaultLabel: 'Nghề Sản Xuất / Thợ Thủ Công',
    re: /(?:thợ\s*rèn|giả\s*kim|luyện\s*kim|điêu\s*khắc|họa\s*sĩ|đầu\s*bếp|thợ\s*may|thợ\s*mỏ|dược\s*sư|blacksmith|alchemist)/i,
  },
  {
    archetype: 'priest',
    defaultLabel: 'Mục Sư / Tu Sĩ',
    re: EIDOLON_PRIEST_DRIFT_RE,
  },
];

const EIDOLON_OFFLINE_CUE_RE =
  /(?:offline|ngoài\s*tuyến|đăng\s*xuất|thoát\s*game|đã\s*out|rời\s*game|rời\s*mũ\s*lặn|tháo\s*mũ\s*lặn|tạm\s*nghỉ\s*(?:game|ngoài\s*đời)|tách\s*(?:nhóm|đoàn)|về\s*đời\s*thực)/i;

const EIDOLON_DIRECT_COMBAT_CUE_RE =
  /(?:đâm\s*(?:thẳng|trúng|xuyên|giáo|thương|mạnh)|chém\s*(?:trúng|ngã|đứt|mạnh)|vung\s*(?:kiếm|giáo|thương|khiên|chùy|rìu)|tung\s*(?:chiêu|đòn|kỹ\s*năng|combo)|bắn\s*(?:tên|trúng)|hạ\s*gục|tiêu\s*diệt|kết\s*liễu|phối\s*hợp\s*(?:đánh|tấn\s*công|săn|diệt|giết)|tham\s*gia\s*(?:trận|chiến|đánh|săn)|giao\s*tranh|lao\s*vào\s*(?:đánh|chém|đâm|chặn)|đỡ\s*đòn\s*(?:của|từ)|chia\s*exp|nhận\s*(?:được\s*)?\d*\s*exp|lên\s*cấp\s*(?:sau\s*trận|nhờ|khi\s*hạ))/i;

const EIDOLON_NON_COMBAT_NEGATION_RE =
  /(?:không\s*(?:tham\s*gia|có\s*mặt|chiến\s*đấu)|vắng\s*mặt|đang\s*offline|chưa\s*online|chưa\s*đăng\s*nhập|đã\s*đăng\s*xuất|rời\s*đội)/i;

function escapeRegExpLiteral(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function detectEidolonArchetypeFromText(
  text: string,
): {
  archetype: NonNullable<EidolonHistoryPartyConstraint['originalArchetype']>;
  defaultLabel: string;
} | null {
  const s = String(text || '').trim();
  if (!s) return null;
  for (const item of EIDOLON_ARCHETYPE_PATTERNS) {
    if (item.re.test(s)) {
      return { archetype: item.archetype, defaultLabel: item.defaultLabel };
    }
  }
  return null;
}

function extractLevelNumberFromText(text?: string): number | null {
  const s = String(text || '');
  if (!s) return null;
  const m = s.match(/(?:lv\.?\s*|level\s*|cấp\s*)(\d{1,3})/i);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) && n >= 1 && n <= 200 ? Math.floor(n) : null;
}

function stripLevelFromRoleText(role: string): string {
  return dedupeRepeatedText(
    String(role || '')
      .replace(/(?:[·•,;\-\s]*(?:lv\.?\s*|level\s*|cấp\s*)\d{1,3})/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim(),
  );
}

function replaceLevelInText(text: string, lockedLevel: number): string {
  return String(text || '').replace(
    /((?:lv\.?\s*|level\s*|cấp\s*))(\d{1,3})/gi,
    (_m, prefix: string, numStr: string) => {
      const parsed = Number(numStr);
      if (Number.isFinite(parsed) && parsed > lockedLevel) {
        return `${prefix}${lockedLevel}`;
      }
      return `${prefix}${numStr}`;
    },
  );
}

function getHistoryTurnPlainText(item: EidolonHistoryTurnLike): string {
  if (typeof item === 'string') return item;
  if (!item || typeof item !== 'object') return '';
  return [item.rawAssistant, item.assistant, item.user].filter(Boolean).join('\n');
}

/**
 * Scans story history (Page 1..N) to recover:
 * 1. Each party member's original weapon/profession from early pages (Pages 1–15),
 *    preventing later chapters from drifting e.g. a Spear Fighter into `Tu Sĩ / Mục Sư`.
 * 2. Each party member's pre-offline `Lv.` lock: if they went Offline and did NOT participate
 *    in direct combat in subsequent pages, prevents fake level jumps (e.g. `Lv.3` -> `Lv.4`).
 */
export function recoverEidolonPartyHistoryConstraints(
  messageHistory?: EidolonHistoryTurnLike[],
  currentParty?: EidolonPartyRelationItem[],
): Map<string, EidolonHistoryPartyConstraint> {
  const constraints = new Map<string, EidolonHistoryPartyConstraint>();
  if (!Array.isArray(messageHistory) || messageHistory.length === 0) {
    return constraints;
  }

  // Collect candidate entity names (normalized key -> display name variants)
  const candidateNames = new Map<string, Set<string>>();
  const registerName = (rawName: string) => {
    const { baseName } = normalizeNpcName(rawName);
    if (!baseName || baseName.length < 2 || isJunkEidolonNpcEntry(rawName, baseName)) {
      return;
    }
    const key = normalizeEidolonEntityKey(baseName);
    if (!key) return;
    if (!candidateNames.has(key)) candidateNames.set(key, new Set<string>());
    candidateNames.get(key)!.add(baseName);
  };

  for (const rel of currentParty || []) {
    if (rel?.name) registerName(rel.name);
  }
  for (let i = 0; i < Math.min(15, messageHistory.length); i += 1) {
    const entry = messageHistory[i];
    if (entry && typeof entry === 'object' && entry.mvuState?.eidolonVrmmo?.partyAndRelationships) {
      for (const rel of entry.mvuState.eidolonVrmmo.partyAndRelationships) {
        if (rel?.name) registerName(rel.name);
      }
    }
  }

  if (candidateNames.size === 0) return constraints;

  // Per-character tracker across chronological turns
  interface Tracker {
    earlyClassLabel?: string;
    earlyArchetype?: EidolonHistoryPartyConstraint['originalArchetype'];
    earlyNonPriestEvidence: boolean;
    earlyMaleVotes: number;
    earlyFemaleVotes: number;
    lastOnlineLevel: number | null;
    offlineStartedAtTurn: number | null;
    foughtSinceOffline: boolean;
    currentlyOffline: boolean;
  }

  const trackers = new Map<string, Tracker>();
  for (const key of candidateNames.keys()) {
    trackers.set(key, {
      earlyNonPriestEvidence: false,
      earlyMaleVotes: 0,
      earlyFemaleVotes: 0,
      lastOnlineLevel: null,
      offlineStartedAtTurn: null,
      foughtSinceOffline: false,
      currentlyOffline: false,
    });
  }

  for (let turnIdx = 0; turnIdx < messageHistory.length; turnIdx += 1) {
    const entry = messageHistory[turnIdx];
    const fullText = getHistoryTurnPlainText(entry);
    const proseWithoutMeta = stripEidolonParallelWorldBlocks(fullText)
      .replace(/<mvu_state\b[^>]*>[\s\S]*?(?:<\/mvu_state\s*>|$)/gi, '')
      .replace(/<lk_choices\b[^>]*>[\s\S]*?(?:<\/lk_choices\s*>|$)/gi, '');
    const hudHeaderIdx = fullText.lastIndexOf('[EIDOLON: ROYAL ROAD');
    const hudOnly =
      hudHeaderIdx >= 0
        ? fullText
            .slice(hudHeaderIdx)
            .split(/<(?:mvu_state|lk_choices|choices)\b/i)[0] || ''
        : '';
    const hudPartyMatch = hudOnly.match(
      /👥\s*(?:Tổ\s*đội|Party|Đồng\s*đội)[^\n:]*:\s*([^\n]+)/i,
    );
    const parsedHudParty = hudPartyMatch?.[1]
      ? parseEidolonPartyAndRealWorldHudLine(hudPartyMatch[1]).partyItems
      : [];

    const snapParty =
      entry && typeof entry === 'object' && entry.mvuState?.eidolonVrmmo?.partyAndRelationships
        ? entry.mvuState.eidolonVrmmo.partyAndRelationships
        : [];

    // Build per-turn structured lookup by entity key (prefer HUD if present, fallback to snap)
    const turnStructured = new Map<string, EidolonPartyRelationItem>();
    for (const item of [...snapParty, ...parsedHudParty]) {
      const cleaned = sanitizeSinglePartyRelationItem(item);
      if (!cleaned) continue;
      const k = normalizeEidolonEntityKey(cleaned.name);
      if (!k || !trackers.has(k)) continue;
      turnStructured.set(k, cleaned);
    }

    const isEarlyPage = turnIdx < 15; // Pages 1..15

    for (const [key, namesSet] of candidateNames.entries()) {
      const tracker = trackers.get(key)!;
      const structured = turnStructured.get(key);

      // Build regex matching any name variant for this character
      const variants = Array.from(namesSet).sort((a, b) => b.length - a.length);
      const namePattern = variants.map(escapeRegExpLiteral).join('|');
      const mentionRe = new RegExp(`(?:^|[^\\p{L}\\p{N}_])(${namePattern})(?=$|[^\\p{L}\\p{N}_])`, 'giu');

      const mentionWindows: string[] = [];
      let matchExec: RegExpExecArray | null;
      let windowCap = 0;
      while ((matchExec = mentionRe.exec(proseWithoutMeta)) !== null && windowCap < 12) {
        const start = Math.max(0, matchExec.index - 110);
        const end = Math.min(proseWithoutMeta.length, matchExec.index + matchExec[0].length + 180);
        mentionWindows.push(proseWithoutMeta.slice(start, end));
        windowCap += 1;
      }

      // 1) Early Pages (1..15): establish original profession & weapon archetype
      if (isEarlyPage) {
        if (structured) {
          const cleanRoleNoLv = stripLevelFromRoleText(structured.role || '');
          const detectedFromRole = detectEidolonArchetypeFromText(cleanRoleNoLv);
          if (detectedFromRole) {
            if (detectedFromRole.archetype !== 'priest') {
              if (!tracker.earlyArchetype || tracker.earlyArchetype === 'priest') {
                tracker.earlyArchetype = detectedFromRole.archetype;
                tracker.earlyClassLabel =
                  cleanRoleNoLv && !EIDOLON_GENERIC_ROLE_RE.test(cleanRoleNoLv)
                    ? cleanRoleNoLv
                    : detectedFromRole.defaultLabel;
              }
              tracker.earlyNonPriestEvidence = true;
            } else if (!tracker.earlyNonPriestEvidence && !tracker.earlyArchetype) {
              tracker.earlyArchetype = 'priest';
              tracker.earlyClassLabel = cleanRoleNoLv || detectedFromRole.defaultLabel;
            }
          }
        }

        // Scan prose windows in early pages for signature weapons / classes & original gender
        for (const win of mentionWindows) {
          const detected = detectEidolonArchetypeFromText(win);
          if (detected) {
            if (detected.archetype !== 'priest') {
              if (!tracker.earlyArchetype || tracker.earlyArchetype === 'priest') {
                tracker.earlyArchetype = detected.archetype;
                tracker.earlyClassLabel = detected.defaultLabel;
              }
              tracker.earlyNonPriestEvidence = true;
            } else if (!tracker.earlyNonPriestEvidence && !tracker.earlyArchetype) {
              tracker.earlyArchetype = 'priest';
              tracker.earlyClassLabel = detected.defaultLabel;
            }
          }
          // Vote on original gender from early-page pronouns/descriptors near name
          const maleCueRe = new RegExp(
            `(?:(?:anh|cậu|chàng|gã|nam\\s*thanh\\s*niên|thanh\\s*niên)\\s+(?:${namePattern})|(?:${namePattern})[^\\n.]{0,35}(?:\\(Nam\\b|giới\\s*tính\\s*nam|chàng\\s*trai|cậu\\s*ấy|cậu\\s*ta|anh\\s*ấy|anh\\s*chàng))`,
            'i',
          );
          const femaleCueRe = new RegExp(
            `(?:(?:cô|chị|nàng|em\\s*gái|cô\\s*gái|nữ)\\s+(?:${namePattern})|(?:${namePattern})[^\\n.]{0,35}(?:\\(Nữ\\b|giới\\s*tính\\s*nữ|cô\\s*gái|cô\\s*ấy|cô\\s*nàng|nàng\\s*ấy))`,
            'i',
          );
          if (maleCueRe.test(win)) tracker.earlyMaleVotes += 1;
          if (femaleCueRe.test(win)) tracker.earlyFemaleVotes += 1;
        }
      }

      // 2) Chronological Offline / Pre-Offline Level Tracking (Pages 1..N)
      const structuredCombined = structured
        ? `${structured.role || ''} ${structured.status || ''} ${structured.note || ''}`
        : '';
      const structuredLevel = extractLevelNumberFromText(structuredCombined);

      // Also check near-name `Lv.X` in prose if structured didn't provide one
      let proseLevel: number | null = null;
      for (const win of mentionWindows) {
        const directLv = win.match(
          new RegExp(`(?:${namePattern})[^\\n.]{0,40}?(?:lv\\.?\\s*|cấp\\s*)(\\d{1,3})`, 'i'),
        );
        if (directLv) {
          const n = Number(directLv[1]);
          if (Number.isFinite(n) && n >= 1 && n <= 200) {
            proseLevel = Math.floor(n);
            break;
          }
        }
      }

      const observedLevel = structuredLevel ?? proseLevel;
      const markedOfflineInStructured = Boolean(
        structuredCombined && EIDOLON_OFFLINE_CUE_RE.test(structuredCombined),
      );
      const markedOnlineInStructured = Boolean(
        structuredCombined &&
          /(?:\bonline\b|đang\s*online|đang\s*cùng\s*nhóm|đang\s*trong\s*đội|đang\s*đi\s*cùng|đang\s*chiến\s*đấu|đã\s*đăng\s*nhập\s*lại)/i.test(
            structuredCombined,
          ) &&
          !markedOfflineInStructured,
      );
      const markedOfflineInProse = mentionWindows.some(
        (win) =>
          EIDOLON_OFFLINE_CUE_RE.test(win) &&
          !/đăng\s*nhập\s*lại|online\s*trở\s*lại/i.test(win),
      );

      const isOfflineThisTurn =
        markedOfflineInStructured || (!markedOnlineInStructured && markedOfflineInProse);

      const foughtThisTurn =
        !isOfflineThisTurn &&
        mentionWindows.some(
          (win) =>
            EIDOLON_DIRECT_COMBAT_CUE_RE.test(win) &&
            !EIDOLON_NON_COMBAT_NEGATION_RE.test(win),
        );

      if (isOfflineThisTurn) {
        if (!tracker.currentlyOffline) {
          // Transitioning into Offline: record last known level prior to / at logout
          if (tracker.lastOnlineLevel === null && observedLevel !== null) {
            tracker.lastOnlineLevel = observedLevel;
          }
          tracker.offlineStartedAtTurn = turnIdx;
          tracker.foughtSinceOffline = false;
          tracker.currentlyOffline = true;
        } else if (tracker.lastOnlineLevel === null && observedLevel !== null) {
          tracker.lastOnlineLevel = observedLevel;
        }
      } else {
        if (tracker.offlineStartedAtTurn !== null) {
          if (foughtThisTurn) {
            tracker.foughtSinceOffline = true;
            tracker.currentlyOffline = false;
            if (observedLevel !== null) {
              tracker.lastOnlineLevel = observedLevel;
            }
          } else {
            // Reconnected / still present without direct combat yet -> keep lock active!
            tracker.currentlyOffline = false;
          }
        } else if (observedLevel !== null) {
          tracker.lastOnlineLevel = observedLevel;
        }
      }
    }
  }

  for (const [key, tracker] of trackers.entries()) {
    const constraint: EidolonHistoryPartyConstraint = {};
    if (tracker.earlyArchetype && tracker.earlyClassLabel) {
      constraint.originalArchetype = tracker.earlyArchetype;
      constraint.originalClassLabel = tracker.earlyClassLabel;
    }
    if (tracker.earlyMaleVotes > tracker.earlyFemaleVotes) {
      constraint.originalGender = 'Nam';
    } else if (tracker.earlyFemaleVotes > tracker.earlyMaleVotes) {
      constraint.originalGender = 'Nữ';
    }
    if (
      tracker.offlineStartedAtTurn !== null &&
      !tracker.foughtSinceOffline &&
      tracker.lastOnlineLevel !== null
    ) {
      constraint.lockedPreOfflineLevel = tracker.lastOnlineLevel;
    }
    if (
      constraint.originalClassLabel ||
      constraint.originalGender ||
      constraint.lockedPreOfflineLevel !== undefined
    ) {
      constraints.set(key, constraint);
    }
  }

  return constraints;
}

export interface EidolonLockedEntityRecord {
  id: string;
  realName: string;
  ign: string;
  mergedLabel: string;
  gender: string;
  profession: string;
  starterVillage: string;
  currentLocation: string;
  partyStatus: string;
  level?: number;
  isMainCharacter?: boolean;
}

export interface EidolonDynamicWorldState {
  lockedEntities: EidolonLockedEntityRecord[];
}

export type MvuEidolonVrmmoDynamicMeta = MvuEidolonVrmmoMeta & {
  freeStatPoints?: number;
  worldState?: EidolonDynamicWorldState;
};

export function getEidolonFreeStatPoints(
  meta?: MvuEidolonVrmmoMeta | null,
): number {
  if (!meta) return 0;
  const raw = (meta as MvuEidolonVrmmoDynamicMeta).freeStatPoints;
  return typeof raw === 'number' && Number.isFinite(raw) && raw >= 0
    ? Math.floor(raw)
    : 0;
}

export function getEidolonLockedEntities(
  meta?: MvuEidolonVrmmoMeta | null,
): EidolonLockedEntityRecord[] {
  if (!meta) return [];
  const raw = (meta as MvuEidolonVrmmoDynamicMeta).worldState?.lockedEntities;
  return Array.isArray(raw) ? raw : [];
}

function buildMergedEntityLabel(realName: string, ign: string): string {
  const cleanReal = realName.trim();
  const cleanIgn = ign.trim();
  if (cleanReal && cleanIgn) {
    if (normalizeEidolonEntityKey(cleanReal) === normalizeEidolonEntityKey(cleanIgn)) {
      return cleanReal;
    }
    return `${cleanReal} [IGN: ${cleanIgn}]`;
  }
  return cleanReal || cleanIgn || '';
}

function parseMergedRealAndIgn(rawName: string): {
  realName: string;
  ign: string;
} {
  const trimmed = String(rawName || '').trim();
  if (!trimmed) return { realName: '', ign: '' };

  // Pattern 1: `Tên Thật [IGN: Nickname]` or `Tên Thật (IGN: Nickname)`
  const mBracket = trimmed.match(
    /^([^\[\]()]{1,48}?)\s*[\[(]\s*(?:IGN|Nickname|In-?Game\s*Name|Biệt\s*danh)\s*[:：\-–—]\s*([^\]()]{1,48})\s*[\])]/i,
  );
  if (mBracket) {
    return {
      realName: mBracket[1].trim(),
      ign: mBracket[2].trim(),
    };
  }

  // Pattern 2: `Tên Thật — IGN: Nickname`
  const mDash = trimmed.match(
    /^([^|\-–—]{1,48}?)\s*[-–—·|]\s*(?:IGN|Nickname)\s*[:：]\s*([^|\-–—()[\]]{1,48})$/i,
  );
  if (mDash) {
    return {
      realName: mDash[1].trim(),
      ign: mDash[2].trim(),
    };
  }

  const { baseName } = normalizeNpcName(trimmed);
  return { realName: baseName, ign: '' };
}

function sanitizeLockedEntitiesArray(rawList: unknown[]): EidolonLockedEntityRecord[] {
  const byKey = new Map<string, EidolonLockedEntityRecord>();
  const order: string[] = [];

  for (const item of rawList) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const rawMerged = String(rec.mergedLabel || rec.name || '').trim();
    const parsedFromLabel = parseMergedRealAndIgn(rawMerged);
    const realName = String(rec.realName || parsedFromLabel.realName || '').trim();
    const ign = String(rec.ign || parsedFromLabel.ign || '').trim();
    const mergedLabel = buildMergedEntityLabel(realName, ign);
    if (!mergedLabel) continue;

    const primaryKey = normalizeEidolonEntityKey(realName || ign);
    const ignKey = ign ? normalizeEidolonEntityKey(ign) : '';
    const existingKey =
      (primaryKey && byKey.has(primaryKey) && primaryKey) ||
      (ignKey && byKey.has(ignKey) && ignKey) ||
      '';

    const genderRaw = String(rec.gender || '').trim();
    const gender = /\bNam\b/i.test(genderRaw)
      ? 'Nam'
      : /\bNữ\b/i.test(genderRaw)
        ? 'Nữ'
        : genderRaw || 'Chưa rõ';
    const profession = dedupeRepeatedText(String(rec.profession || '').trim());
    const starterVillage = dedupeRepeatedText(String(rec.starterVillage || '').trim());
    const currentLocation = dedupeRepeatedText(String(rec.currentLocation || '').trim());
    const partyStatus = dedupeRepeatedText(String(rec.partyStatus || '').trim());
    const lv =
      typeof rec.level === 'number' && Number.isFinite(rec.level) && rec.level >= 1
        ? Math.floor(rec.level)
        : undefined;
    const isMainCharacter = Boolean(rec.isMainCharacter);

    if (!existingKey) {
      const id = primaryKey || ignKey || normalizeEidolonEntityKey(mergedLabel);
      if (!id) continue;
      const entry: EidolonLockedEntityRecord = {
        id,
        realName,
        ign,
        mergedLabel,
        gender,
        profession,
        starterVillage,
        currentLocation,
        partyStatus,
        ...(lv ? { level: lv } : {}),
        ...(isMainCharacter ? { isMainCharacter: true } : {}),
      };
      byKey.set(id, entry);
      if (ignKey && ignKey !== id) byKey.set(ignKey, entry);
      order.push(id);
    } else {
      const prev = byKey.get(existingKey)!;
      const nextReal = prev.realName || realName;
      const nextIgn = prev.ign || ign;
      const updated: EidolonLockedEntityRecord = {
        ...prev,
        realName: nextReal,
        ign: nextIgn,
        mergedLabel: buildMergedEntityLabel(nextReal, nextIgn),
        gender: prev.gender && prev.gender !== 'Chưa rõ' ? prev.gender : gender,
        profession:
          prev.profession && !EIDOLON_GENERIC_ROLE_RE.test(prev.profession)
            ? prev.profession
            : profession || prev.profession,
        starterVillage: prev.starterVillage || starterVillage,
        currentLocation: currentLocation || prev.currentLocation || prev.starterVillage,
        partyStatus: partyStatus || prev.partyStatus,
        level: lv ?? prev.level,
        isMainCharacter: prev.isMainCharacter || isMainCharacter,
      };
      byKey.set(prev.id, updated);
      if (nextReal) {
        const rk = normalizeEidolonEntityKey(nextReal);
        if (rk) byKey.set(rk, updated);
      }
      if (nextIgn) {
        const ik = normalizeEidolonEntityKey(nextIgn);
        if (ik) byKey.set(ik, updated);
      }
    }
  }

  const seenIds = new Set<string>();
  const out: EidolonLockedEntityRecord[] = [];
  for (const id of order) {
    const entry = byKey.get(id);
    if (!entry || seenIds.has(entry.id)) continue;
    seenIds.add(entry.id);
    out.push(entry);
  }
  return out.slice(0, 40);
}

export function formatEidolonLockedEntityLine(
  entity: EidolonLockedEntityRecord,
): string {
  const namePart =
    entity.mergedLabel || buildMergedEntityLabel(entity.realName, entity.ign);
  const genderPart = entity.gender || 'Chưa rõ';
  const profPart = [
    entity.profession || 'Chưa rõ nghề',
    entity.level ? `Lv.${entity.level}` : '',
  ]
    .filter(Boolean)
    .join(' · ');
  const locPart =
    entity.starterVillage &&
    entity.currentLocation &&
    entity.currentLocation !== entity.starterVillage
      ? `${entity.starterVillage} / ${entity.currentLocation}`
      : entity.currentLocation || entity.starterVillage || 'Chưa rõ vị trí';
  const statusPart = entity.partyStatus || (entity.isMainCharacter ? 'Nhân vật chính' : 'Thành viên');
  return `${namePart} | ${genderPart} | ${profPart} | ${locPart} | ${statusPart}`;
}

function isLikelyProperEntityName(candidate: string): boolean {
  const s = candidate.trim();
  if (!s || s.length < 2 || s.length > 42) return false;
  if (/^(?:tên\s*thật|nhân\s*vật|người\s*chơi|biệt\s*danh|nickname|ign|làng|địa\s*khu|hệ\s*thống|thông\s*báo|tổ\s*đội|đồng\s*đội|online|offline|nam|nữ|lv|cấp)$/i.test(s)) {
    return false;
  }
  if (/^\d+$/.test(s)) return false;
  return true;
}

/**
 * Dynamically extracts and locks entities from Pages 1, 2, 3 (and up to Page 15 + existing locks)
 * for ANY new Eidolon campaign — strictly 1 Person = 1 Record (`Tên Thật [IGN: Nickname]`).
 * Contains ZERO hardcoded save data or legacy character rosters.
 */
export function extractDynamicEidolonLockedEntities(
  meta?: MvuEidolonVrmmoMeta | null,
  messageHistory?: EidolonHistoryTurnLike[],
  mcDisplayName?: string,
): EidolonLockedEntityRecord[] {
  const records: EidolonLockedEntityRecord[] = [];
  const existingLocks = getEidolonLockedEntities(meta);
  records.push(...existingLocks);

  // Also absorb locked entities already saved in early turns (Pages 1..15) so locks persist cleanly
  if (Array.isArray(messageHistory)) {
    for (let i = 0; i < Math.min(15, messageHistory.length); i += 1) {
      const turn = messageHistory[i];
      if (turn && typeof turn === 'object' && turn.mvuState?.eidolonVrmmo) {
        const turnLocks = getEidolonLockedEntities(turn.mvuState.eidolonVrmmo);
        if (turnLocks.length > 0) records.push(...turnLocks);
      }
    }
  }

  // Extract locked starter village from earliest turns (Pages 1..3 first, then up to 15)
  let earliestStarterVillage = meta?.starterVillage || '';
  if (Array.isArray(messageHistory) && messageHistory.length > 0) {
    for (let i = 0; i < Math.min(15, messageHistory.length); i += 1) {
      const turn = messageHistory[i];
      if (turn && typeof turn === 'object' && turn.mvuState?.eidolonVrmmo?.starterVillage) {
        earliestStarterVillage = turn.mvuState.eidolonVrmmo.starterVillage;
        break;
      }
      const txt = stripEidolonParallelWorldBlocks(getHistoryTurnPlainText(turn));
      const vm = txt.match(/Làng\s*Tân\s*Thủ\s*#?(\d{1,4})/i);
      if (vm) {
        earliestStarterVillage = formatEidolonStarterVillageName(Number(vm[1]));
        break;
      }
    }
  }

  // 1) Main Character merged identity (`RealName [IGN: Nickname]`)
  if (meta) {
    const cleanMcReal = (mcDisplayName || '').trim();
    const cleanMcIgn = (meta.ign || '').trim();
    if (cleanMcReal || cleanMcIgn) {
      const mcRealForRecord = cleanMcReal || cleanMcIgn;
      const mcIgnForRecord =
        cleanMcIgn &&
        normalizeEidolonEntityKey(cleanMcIgn) !== normalizeEidolonEntityKey(mcRealForRecord)
          ? cleanMcIgn
          : cleanMcIgn;
      const mcLoc = meta.hasGraduatedStarterVillage
        ? [meta.region, meta.subLocation].filter(Boolean).join(' · ')
        : meta.subLocation || meta.starterVillage || earliestStarterVillage;
      records.push({
        id: normalizeEidolonEntityKey(mcRealForRecord || mcIgnForRecord),
        realName: mcRealForRecord,
        ign: mcIgnForRecord,
        mergedLabel: buildMergedEntityLabel(mcRealForRecord, mcIgnForRecord),
        gender: meta.inGameGender || 'Nam',
        profession: meta.currentClass || 'Tân Thủ',
        starterVillage: earliestStarterVillage || meta.starterVillage || '',
        currentLocation: mcLoc || meta.starterVillage || earliestStarterVillage || '',
        partyStatus: meta.isLoggedIn
          ? 'Nhân vật chính · Online'
          : 'Nhân vật chính · Đời thực',
        level: meta.level,
        isMainCharacter: true,
      });
    }
  }

  // 2) Dynamically scan Pages 1..15 (prioritizing Pages 1, 2, 3) for `RealName [IGN: Nickname]` / `RealName (IGN: Nickname)` / IGN assignment prose
  const earlyHistory = Array.isArray(messageHistory)
    ? messageHistory.slice(0, 15)
    : [];
  const discoveredPairs = new Map<string, { realName: string; ign: string; village?: string; gender?: string }>();

  const registerPair = (rawReal: string, rawIgn: string, contextWin = '') => {
    const r = rawReal.replace(/^[\s*"'“”«»\-–—•]+|[\s*"'“”«»\-–—•.,;:]+$/g, '').trim();
    const ig = rawIgn.replace(/^[\s*"'“”«»\-–—•]+|[\s*"'“”«»\-–—•.,;:]+$/g, '').trim();
    if (!isLikelyProperEntityName(r) || !isLikelyProperEntityName(ig)) return;
    const rk = normalizeEidolonEntityKey(r);
    const ik = normalizeEidolonEntityKey(ig);
    if (!rk || !ik || rk === ik) return;
    const vm = contextWin.match(/Làng\s*Tân\s*Thủ\s*#?(\d{1,4})/i);
    const village = vm ? formatEidolonStarterVillageName(Number(vm[1])) : undefined;
    const gender = /\b(?:Nữ|cô\s*gái|cô\s*ấy|nàng)\b/i.test(contextWin)
      ? 'Nữ'
      : /\b(?:Nam|chàng\s*trai|cậu\s*ấy|anh\s*ấy)\b/i.test(contextWin)
        ? 'Nam'
        : undefined;
    const prev = discoveredPairs.get(rk) || discoveredPairs.get(ik);
    const merged = {
      realName: prev?.realName || r,
      ign: prev?.ign || ig,
      village: prev?.village || village,
      gender: prev?.gender || gender,
    };
    discoveredPairs.set(rk, merged);
    discoveredPairs.set(ik, merged);
  };

  for (const turn of earlyHistory) {
    const rawTxt = stripEidolonParallelWorldBlocks(getHistoryTurnPlainText(turn))
      .replace(/<lk_choices\b[^>]*>[\s\S]*?(?:<\/lk_choices\s*>|$)/gi, '');
    if (!rawTxt) continue;

    // Match explicit `Name [IGN: Nick]` or `Name (IGN: Nick)`
    const explicitPairRe =
      /([\p{Lu}][\p{L}\p{N}.'\-]*(?:\s+[\p{Lu}][\p{L}\p{N}.'\-]*){0,2})\s*[\[(]\s*(?:IGN|Nickname|Biệt\s*danh)\s*[:：\-–—]\s*([\p{L}\p{N}_\-.'\s]{2,32}?)\s*[\])]/gu;
    let m: RegExpExecArray | null;
    while ((m = explicitPairRe.exec(rawTxt)) !== null) {
      const win = rawTxt.slice(Math.max(0, m.index - 80), Math.min(rawTxt.length, m.index + 160));
      registerPair(m[1], m[2], win);
    }

    // Match prose declarations like `Name đặt IGN là "Nick"` / `Name chọn biệt danh "Nick"`
    const prosePairRe =
      /([\p{Lu}][\p{L}\p{N}.'\-]*(?:\s+[\p{Lu}][\p{L}\p{N}.'\-]*){0,2})\s+(?:đặt|chọn|lấy|dùng|tạo)\s+(?:tên\s*nhân\s*vật|biệt\s*danh|nickname|IGN)(?:\s+trong\s+game)?\s*(?:là|:)\s*["'“«\[]?([\p{L}\p{N}_\-.'\s]{2,28}?)["'”»\].,;!?\n]/gu;
    while ((m = prosePairRe.exec(rawTxt)) !== null) {
      const win = rawTxt.slice(Math.max(0, m.index - 80), Math.min(rawTxt.length, m.index + 160));
      registerPair(m[1], m[2], win);
    }
  }

  // 3) Incorporate partyAndRelationships from meta + history constraints
  const constraints = recoverEidolonPartyHistoryConstraints(
    messageHistory,
    meta?.partyAndRelationships,
  );

  for (const rel of meta?.partyAndRelationships || []) {
    if (!rel || !rel.name) continue;
    const parsedName = parseMergedRealAndIgn(rel.name);
    const baseKey = normalizeEidolonEntityKey(parsedName.realName || parsedName.ign || rel.name);
    if (!baseKey) continue;

    // Also check if `role` or `note` mentions an IGN or real name in parens, e.g. `IGN: X`
    const combinedText = `${rel.role || ''} ${rel.status || ''} ${rel.note || ''}`;
    const ignInMetaMatch = combinedText.match(
      /(?:IGN|Nickname|Biệt\s*danh)\s*[:：]\s*([\p{L}\p{N}_\-.'\s]{2,32}?)(?=[·•|,;)\]]|$)/iu,
    );
    let realName = parsedName.realName;
    let ign = parsedName.ign || (ignInMetaMatch?.[1]?.trim() || '');

    const pairMatch =
      discoveredPairs.get(baseKey) ||
      (ign ? discoveredPairs.get(normalizeEidolonEntityKey(ign)) : undefined);
    if (pairMatch) {
      realName = pairMatch.realName;
      ign = pairMatch.ign;
    }

    const c =
      constraints.get(baseKey) ||
      (realName ? constraints.get(normalizeEidolonEntityKey(realName)) : undefined) ||
      (ign ? constraints.get(normalizeEidolonEntityKey(ign)) : undefined);

    const genderFromText = /\bNam\b/i.test(combinedText)
      ? 'Nam'
      : /\bNữ\b/i.test(combinedText)
        ? 'Nữ'
        : '';
    const gender = genderFromText || c?.originalGender || pairMatch?.gender || 'Chưa rõ';

    const cleanRoleNoLv = stripLevelFromRoleText(rel.role || '')
      .replace(/^(?:Nam|Nữ)\s*[·•\-–—]\s*/i, '')
      .trim();
    const profession =
      c?.originalClassLabel &&
      (EIDOLON_GENERIC_ROLE_RE.test(cleanRoleNoLv) ||
        (c.originalArchetype && c.originalArchetype !== 'priest' && EIDOLON_PRIEST_DRIFT_RE.test(cleanRoleNoLv)))
        ? c.originalClassLabel
        : cleanRoleNoLv || c?.originalClassLabel || rel.kind;

    const lv = extractLevelNumberFromText(`${rel.role || ''} ${rel.status || ''}`);
    const lockedLv =
      c?.lockedPreOfflineLevel !== undefined && lv !== null && lv > c.lockedPreOfflineLevel
        ? c.lockedPreOfflineLevel
        : lv ?? undefined;

    const villageMatch = combinedText.match(/Làng\s*Tân\s*Thủ\s*#?(\d{1,4})/i);
    const starterVillage =
      (villageMatch ? formatEidolonStarterVillageName(Number(villageMatch[1])) : '') ||
      pairMatch?.village ||
      (rel.kind === 'Tổ đội / Lính đánh thuê' ? earliestStarterVillage || meta?.starterVillage || '' : '');

    const isOff = EIDOLON_OFFLINE_CUE_RE.test(combinedText);
    const partyStatus =
      rel.kind === 'Tổ đội / Lính đánh thuê'
        ? isOff
          ? 'Tổ đội · Offline'
          : 'Tổ đội · Online'
        : rel.kind;

    records.push({
      id: normalizeEidolonEntityKey(realName || ign || rel.name),
      realName,
      ign,
      mergedLabel: buildMergedEntityLabel(realName, ign),
      gender,
      profession,
      starterVillage,
      currentLocation: starterVillage || rel.status || '',
      partyStatus,
      ...(lockedLv ? { level: lockedLv } : {}),
    });
  }

  // Also include any discovered RealName+IGN pair from Pages 1..3 even before they entered partyAndRelationships
  for (const pair of discoveredPairs.values()) {
    const rk = normalizeEidolonEntityKey(pair.realName);
    records.push({
      id: rk,
      realName: pair.realName,
      ign: pair.ign,
      mergedLabel: buildMergedEntityLabel(pair.realName, pair.ign),
      gender: pair.gender || 'Chưa rõ',
      profession: '',
      starterVillage: pair.village || earliestStarterVillage || '',
      currentLocation: pair.village || earliestStarterVillage || '',
      partyStatus: 'Thành viên / Quen biết',
    });
  }

  return sanitizeLockedEntitiesArray(records);
}

/**
 * Dynamic text cleaner driven strictly by `worldState.lockedEntities` of the active save
 * (zero hardcoded campaign names). Normalizes split mentions only when strictly unambiguous.
 */
export function scrubEidolonDriftedText(
  text: string,
  _meta?: MvuEidolonVrmmoMeta | null,
  _messageHistory?: EidolonHistoryTurnLike[],
): string {
  return String(text || '');
}

function applyEidolonHistoryConstraintsToParty(
  partyList: EidolonPartyRelationItem[],
  constraints: Map<string, EidolonHistoryPartyConstraint>,
  lockedEntities: EidolonLockedEntityRecord[],
): EidolonPartyRelationItem[] {
  if (!Array.isArray(partyList) || partyList.length === 0) {
    return partyList;
  }

  // Map EVERY alias (realName key, ign key, mergedLabel key) -> SINGLE locked entity record (1 Person = 1 Record)
  const lockLookup = new Map<string, EidolonLockedEntityRecord>();
  for (const ent of lockedEntities) {
    if (ent.isMainCharacter) continue;
    const keys = [
      normalizeEidolonEntityKey(ent.realName),
      normalizeEidolonEntityKey(ent.ign),
      normalizeEidolonEntityKey(ent.mergedLabel),
    ].filter(Boolean);
    for (const k of keys) {
      lockLookup.set(k, ent);
    }
  }

  const mapped: EidolonPartyRelationItem[] = [];

  for (const rel of partyList) {
    const parsedName = parseMergedRealAndIgn(rel.name);
    const lookupKeys = [
      normalizeEidolonEntityKey(rel.name),
      normalizeEidolonEntityKey(parsedName.realName),
      normalizeEidolonEntityKey(parsedName.ign),
    ].filter(Boolean);

    let matchedLock: EidolonLockedEntityRecord | undefined;
    for (const lk of lookupKeys) {
      if (lockLookup.has(lk)) {
        matchedLock = lockLookup.get(lk);
        break;
      }
    }

    let workingName = matchedLock?.mergedLabel || rel.name;
    let workingKind = rel.kind;
    let nextRole = rel.role || '';
    let nextStatus = rel.status;
    let nextNote = rel.note;
    const nextAffinity = rel.affinity;

    const constraintKey =
      (matchedLock && normalizeEidolonEntityKey(matchedLock.realName)) ||
      (matchedLock && normalizeEidolonEntityKey(matchedLock.ign)) ||
      normalizeEidolonEntityKey(workingName);
    const c =
      constraints.get(constraintKey) ||
      (matchedLock?.ign ? constraints.get(normalizeEidolonEntityKey(matchedLock.ign)) : undefined);

    // 1) Restore original profession from Pages 1..15 or lockedEntity if drifted
    const lockedProf =
      (matchedLock?.profession && !EIDOLON_GENERIC_ROLE_RE.test(matchedLock.profession)
        ? matchedLock.profession
        : '') || c?.originalClassLabel || '';

    if (lockedProf && workingKind !== 'Quan hệ Đời thực') {
      const currentLv = extractLevelNumberFromText(`${nextRole} ${nextStatus || ''}`);
      const roleNoLv = stripLevelFromRoleText(nextRole)
        .replace(/^(?:Nam|Nữ)\s*[·•\-–—]\s*/i, '')
        .trim();
      const currentArch = detectEidolonArchetypeFromText(roleNoLv);
      const lockedArch = c?.originalArchetype || detectEidolonArchetypeFromText(lockedProf)?.archetype;

      const isDriftedIntoPriest =
        Boolean(lockedArch && lockedArch !== 'priest') && EIDOLON_PRIEST_DRIFT_RE.test(roleNoLv);
      const isDriftedArchetype =
        Boolean(lockedArch && currentArch) &&
        currentArch!.archetype !== lockedArch &&
        !(lockedArch === 'shield' && currentArch!.archetype === 'sword');
      const isGenericRole = !roleNoLv || EIDOLON_GENERIC_ROLE_RE.test(roleNoLv);

      if (isDriftedIntoPriest || isDriftedArchetype || isGenericRole) {
        const effectiveLv =
          c?.lockedPreOfflineLevel !== undefined &&
          currentLv !== null &&
          currentLv > c.lockedPreOfflineLevel
            ? c.lockedPreOfflineLevel
            : currentLv ?? matchedLock?.level ?? null;
        const genderPrefix =
          matchedLock?.gender && matchedLock.gender !== 'Chưa rõ'
            ? `${matchedLock.gender} · `
            : '';
        nextRole = effectiveLv
          ? `${genderPrefix}${lockedProf} · Lv.${effectiveLv}`
          : `${genderPrefix}${lockedProf}`;
      }

      if (lockedArch && lockedArch !== 'priest') {
        if (nextStatus && EIDOLON_PRIEST_DRIFT_RE.test(nextStatus)) {
          nextStatus = dedupeRepeatedText(
            nextStatus.replace(EIDOLON_PRIEST_DRIFT_RE, lockedProf),
          );
        }
        if (nextNote && EIDOLON_PRIEST_DRIFT_RE.test(nextNote)) {
          nextNote = dedupeRepeatedText(
            nextNote.replace(EIDOLON_PRIEST_DRIFT_RE, lockedProf),
          );
        }
      }
    }

    // Enforce locked gender if AI flipped Nam <-> Nữ inside role/status
    if (matchedLock?.gender === 'Nam') {
      nextRole = nextRole.replace(/\bNữ\b/g, 'Nam');
      if (nextStatus) nextStatus = nextStatus.replace(/\bNữ\b/g, 'Nam');
    } else if (matchedLock?.gender === 'Nữ') {
      nextRole = nextRole.replace(/\bNam\b/g, 'Nữ');
      if (nextStatus) nextStatus = nextStatus.replace(/\bNam\b/g, 'Nữ');
    }

    // 2) Enforce pre-offline level lock if teammate went Offline and did NOT fight directly
    if (c?.lockedPreOfflineLevel !== undefined && workingKind !== 'Quan hệ Đời thực') {
      const lockedLv = c.lockedPreOfflineLevel;
      const roleLv = extractLevelNumberFromText(nextRole);
      if (roleLv !== null && roleLv > lockedLv) {
        nextRole = replaceLevelInText(nextRole, lockedLv);
      }
      if (nextStatus) {
        const stLv = extractLevelNumberFromText(nextStatus);
        if (stLv !== null && stLv > lockedLv) {
          nextStatus = replaceLevelInText(nextStatus, lockedLv);
        }
      }
      if (nextNote) {
        const ntLv = extractLevelNumberFromText(nextNote);
        if (ntLv !== null && ntLv > lockedLv) {
          nextNote = replaceLevelInText(nextNote, lockedLv);
        }
      }
    }

    // Keep merged `Tên Thật [IGN: Nickname]` intact without stripping `[IGN: ...]`
    const cleaned = sanitizeSinglePartyRelationItem({
      ...rel,
      name: workingName,
      kind: workingKind,
      role: nextRole,
      affinity: nextAffinity,
      status: nextStatus,
      note: nextNote,
    });
    if (cleaned) {
      mapped.push({
        ...cleaned,
        name: matchedLock?.mergedLabel || cleaned.name,
      });
    }
  }

  return mapped;
}

/**
 * Sanitizes an existing `MvuEidolonVrmmoMeta` object in-place-style (pure copy):
 * - Enforces `expMax = level * 100` & rescues drifted EXP
 * - Dynamically locks entities (`worldState.lockedEntities`) using 1 Person = 1 Record (`Tên Thật [IGN: Nickname]`)
 * - Normalizes & deduplicates `partyAndRelationships` (merges split RealName + IGN records, keeps max affinity)
 * - Recovers original professions & genders from Pages 1–15 and pre-offline level locks
 * - Preserves `freeStatPoints` and 6-slot equipment
 */
export function sanitizeEidolonVrmmoMeta(
  meta: MvuEidolonVrmmoMeta,
  messageHistory?: EidolonHistoryTurnLike[],
  mcDisplayName?: string,
): MvuEidolonVrmmoMeta {
  const baseClean = sanitizeMvuEidolonVrmmoMeta(meta, meta) || meta;
  const constraints =
    Array.isArray(messageHistory) && messageHistory.length > 0
      ? recoverEidolonPartyHistoryConstraints(
          messageHistory,
          baseClean.partyAndRelationships,
        )
      : new Map<string, EidolonHistoryPartyConstraint>();

  const lockedEntities = extractDynamicEidolonLockedEntities(
    baseClean,
    messageHistory,
    mcDisplayName,
  );

  const recoveredParty = deduplicateEidolonPartyRelations(
    applyEidolonHistoryConstraintsToParty(
      baseClean.partyAndRelationships,
      constraints,
      lockedEntities,
    ),
  );

  // Merge any remaining entries that map to the same lockedEntity (e.g., separate RealName and IGN cards)
  const mergedPartyByEntity = new Map<string, EidolonPartyRelationItem>();
  const partyOrder: string[] = [];
  const aliasToLock = new Map<string, EidolonLockedEntityRecord>();
  for (const ent of lockedEntities) {
    if (ent.isMainCharacter) continue;
    for (const k of [
      normalizeEidolonEntityKey(ent.realName),
      normalizeEidolonEntityKey(ent.ign),
      normalizeEidolonEntityKey(ent.mergedLabel),
    ].filter(Boolean)) {
      aliasToLock.set(k, ent);
    }
  }

  for (const rel of recoveredParty) {
    const p = parseMergedRealAndIgn(rel.name);
    const lock =
      aliasToLock.get(normalizeEidolonEntityKey(rel.name)) ||
      aliasToLock.get(normalizeEidolonEntityKey(p.realName)) ||
      aliasToLock.get(normalizeEidolonEntityKey(p.ign));
    const canonicalName = lock?.mergedLabel || rel.name;
    const dedupKey = lock?.id || normalizeEidolonEntityKey(canonicalName);
    if (!dedupKey) continue;
    const existing = mergedPartyByEntity.get(dedupKey);
    if (!existing) {
      partyOrder.push(dedupKey);
      mergedPartyByEntity.set(dedupKey, {
        ...rel,
        name: canonicalName,
      });
    } else {
      mergedPartyByEntity.set(dedupKey, {
        ...existing,
        name: canonicalName,
        kind:
          existing.kind === 'Tổ đội / Lính đánh thuê' || rel.kind === 'Tổ đội / Lính đánh thuê'
            ? 'Tổ đội / Lính đánh thuê'
            : existing.kind,
        role: chooseBetterNpcRole(existing.role, rel.role),
        affinity: Math.max(existing.affinity, rel.affinity),
        status:
          rel.status && (!existing.status || rel.status.length >= existing.status.length)
            ? rel.status
            : existing.status,
        note: dedupeRepeatedText([existing.note, rel.note].filter(Boolean).join(' · ')) || undefined,
      });
    }
  }

  const finalParty = partyOrder.map((k) => mergedPartyByEntity.get(k)!);

  // Lock MC starter village from earliest locked MC record if not graduated yet
  const mcLock = lockedEntities.find((e) => e.isMainCharacter);
  const nextStarterVillage =
    !baseClean.hasGraduatedStarterVillage && mcLock?.starterVillage
      ? mcLock.starterVillage
      : baseClean.starterVillage;

  const result: MvuEidolonVrmmoDynamicMeta = {
    ...baseClean,
    starterVillage: nextStarterVillage,
    freeStatPoints: getEidolonFreeStatPoints(baseClean),
    partyAndRelationships: finalParty,
    worldState: {
      lockedEntities,
    },
  };
  return result;
}

/**
 * Post-Turn Validator for `eidolon_vrmmo`:
 * Cross-checks newly generated story prose against `<mvu_state>` before saving:
 * 1. Level-Up `+5 Điểm Tiềm Năng Tự Do`: detects level increases (in state or prose) and auto-adds
 *    `5 * levelGain` to `freeStatPoints` if AI forgot or accidentally reset unspent points to 0.
 * 2. Item Rarity Sync: detects item/equipment rarities mentioned in prose (`Thường / Tốt / Hiếm /
 *    Cực Hiếm / Sử Thi / Truyền Thuyết / Thần Thoại`) and forces exact rarity into `equipment` &
 *    `inventory` (never downgrading to `Thường`).
 * 3. Dynamic Locked Entities Override: merges `RealName [IGN: Nickname]`, gender, profession,
 *    and village from `worldState.lockedEntities` if AI drifted.
 */
export function validateAndFixEidolonPostTurnState(options: {
  incomingMeta: MvuEidolonVrmmoMeta;
  previousMeta?: MvuEidolonVrmmoMeta | null;
  currentTurnProse?: string;
  currentTurnRawAssistant?: string;
  historicalTurns?: EidolonHistoryTurnLike[];
  mcName?: string;
}): MvuEidolonVrmmoMeta {
  const {
    incomingMeta,
    previousMeta,
    currentTurnProse = '',
    currentTurnRawAssistant = '',
    historicalTurns = [],
    mcName,
  } = options;

  const prev = previousMeta || null;
  const working: MvuEidolonVrmmoDynamicMeta = {
    ...(sanitizeEidolonVrmmoMeta(incomingMeta, historicalTurns, mcName) as MvuEidolonVrmmoDynamicMeta),
  };

  // Strip hidden tags & [Thế giới song song] parallel-world celebrity ticker to inspect pure narrative prose + HUD
  const rawTurnSource = String(currentTurnRawAssistant || currentTurnProse || '');
  const currentParallelText = extractEidolonParallelWorldText(rawTurnSource);
  const cleanProse = stripEidolonParallelWorldBlocks(
    String(currentTurnProse || currentTurnRawAssistant || ''),
  )
    .replace(/<mvu_state\b[^>]*>[\s\S]*?(?:<\/mvu_state\s*>|$)/gi, '')
    .replace(/<lk_choices\b[^>]*>[\s\S]*?(?:<\/lk_choices\s*>|$)/gi, '');

  // Isolate [Thế giới song song] random celebrities: if a newly added partyAndRelationships / lockedEntities
  // record ONLY appeared inside the current turn's parallel-world ticker and NOT in main narrative prose, drop it.
  if (currentParallelText) {
    const parallelNames = extractParallelWorldCelebrityNames(currentParallelText);
    if (parallelNames.length > 0) {
      const parallelKeySet = new Set<string>();
      for (const nm of parallelNames) {
        const k = normalizeEidolonEntityKey(nm);
        if (k) parallelKeySet.add(k);
      }
      const prevKnownKeys = new Set<string>();
      for (const r of prev?.partyAndRelationships || []) {
        const p = parseMergedRealAndIgn(r?.name || '');
        const k1 = normalizeEidolonEntityKey(p.realName || r?.name || '');
        const k2 = p.ign ? normalizeEidolonEntityKey(p.ign) : '';
        if (k1) prevKnownKeys.add(k1);
        if (k2) prevKnownKeys.add(k2);
      }
      for (const ent of getEidolonLockedEntities(prev)) {
        const k1 = normalizeEidolonEntityKey(ent.realName || '');
        const k2 = ent.ign ? normalizeEidolonEntityKey(ent.ign) : '';
        if (k1) prevKnownKeys.add(k1);
        if (k2) prevKnownKeys.add(k2);
      }
      const mainProseBeforeHud = (() => {
        const hIdx = cleanProse.lastIndexOf('[EIDOLON: ROYAL ROAD');
        return (hIdx >= 0 ? cleanProse.slice(0, hIdx) : cleanProse).toLowerCase();
      })();
      const isParallelOnlyLeak = (rawName: string, rawIgn = ''): boolean => {
        const parsed = parseMergedRealAndIgn(rawName);
        const candidates = [parsed.realName, parsed.ign, rawIgn, rawName]
          .map((s) => (s || '').trim())
          .filter(Boolean);
        const keys = candidates.map((s) => normalizeEidolonEntityKey(s)).filter(Boolean);
        if (keys.some((k) => prevKnownKeys.has(k))) return false;
        const matchedParallel = keys.some((k) => parallelKeySet.has(k));
        if (!matchedParallel) return false;
        // If mentioned in main story prose outside the parallel block, keep them
        const inMainProse = candidates.some(
          (c) => c.length >= 2 && mainProseBeforeHud.includes(c.toLowerCase()),
        );
        return !inMainProse;
      };
      if (Array.isArray(working.partyAndRelationships)) {
        working.partyAndRelationships = working.partyAndRelationships.filter(
          (r) => !isParallelOnlyLeak(r?.name || ''),
        );
      }
      if (working.worldState && Array.isArray(working.worldState.lockedEntities)) {
        working.worldState.lockedEntities = working.worldState.lockedEntities.filter(
          (ent) => ent.isMainCharacter || !isParallelOnlyLeak(ent.realName || '', ent.ign || ''),
        );
      }
    }
  }

  // 1) LEVEL-UP +5 FREE STAT POINTS VALIDATION
  const prevLevel = prev ? prev.level : working.level;
  let effectiveLevel = working.level;

  // Check if prose explicitly states MC leveled up (e.g. "thăng cấp lên Lv.4", "lên cấp 4", "đạt Lv.4")
  const levelUpMentionRe =
    /(?:chúc\s*mừng[^.\n]{0,40}?(?:lên|thăng)\s*cấp|(?:đã\s*)?(?:lên|thăng)\s*cấp(?:\s*(?:độ|lên))?|LEVEL\s*UP)[^.\n]{0,45}?(?:Lv\.?\s*|cấp\s*)(\d{1,3})/gi;
  let lvExec: RegExpExecArray | null;
  let proseAnnouncedLevel = 0;
  while ((lvExec = levelUpMentionRe.exec(cleanProse)) !== null) {
    const parsedLv = Number(lvExec[1]);
    if (
      Number.isFinite(parsedLv) &&
      parsedLv > prevLevel &&
      parsedLv <= prevLevel + 5
    ) {
      proseAnnouncedLevel = Math.max(proseAnnouncedLevel, Math.floor(parsedLv));
    }
  }
  if (proseAnnouncedLevel > effectiveLevel) {
    effectiveLevel = proseAnnouncedLevel;
    working.level = effectiveLevel;
    working.expMax = effectiveLevel * 100;
    if (working.exp >= working.expMax) {
      working.exp = working.exp % working.expMax;
    }
  }

  const levelGain = Math.max(0, effectiveLevel - prevLevel);
  const prevFree = prev ? getEidolonFreeStatPoints(prev) : 0;
  const incomingFree = getEidolonFreeStatPoints(working);

  const statSum = (s?: MvuEidolonVrmmoMeta['baseStats']) =>
    s ? (s.STR || 0) + (s.AGI || 0) + (s.VIT || 0) + (s.INT || 0) + (s.WIS || 0) : 0;
  const allocatedDelta = prev
    ? Math.max(0, statSum(working.baseStats) - statSum(prev.baseStats))
    : 0;

  // If MC gained levels (or had unspent points from previous turn without allocating stats),
  // guarantee `freeStatPoints` reflects `+5 * levelGain` and is NEVER wiped to 0 prematurely.
  const expectedMinFree = Math.max(0, prevFree + levelGain * 5 - allocatedDelta);
  const proseMentionsFreePoints = cleanProse.match(
    /(?:Điểm\s*(?:tiềm\s*năng\s*)?tự\s*do|Điểm\s*tiềm\s*năng)\s*[:：]\s*(\d{1,4})/i,
  );
  const proseFreeVal = proseMentionsFreePoints ? Number(proseMentionsFreePoints[1]) : -1;

  if (levelGain > 0 || (prevFree > 0 && allocatedDelta === 0)) {
    working.freeStatPoints = Math.max(
      incomingFree,
      expectedMinFree,
      Number.isFinite(proseFreeVal) && proseFreeVal >= 0 ? proseFreeVal : 0,
    );
  } else if (Number.isFinite(proseFreeVal) && proseFreeVal >= 0 && incomingFree === 0) {
    working.freeStatPoints = proseFreeVal;
  } else {
    working.freeStatPoints = Math.max(0, incomingFree);
  }

  // 2) ITEM / EQUIPMENT RARITY SYNC VALIDATION
  // Collect explicit rarity mentions from prose + previous turn's confirmed higher rarities
  const rarityByItemKey = new Map<string, string>();
  const registerItemRarity = (itemName: string, rawQuality: string) => {
    const cleanName = itemName
      .replace(QUALITY_BRACKET_RE, '')
      .replace(/\([^)]*\)/g, '')
      .replace(/^[\s"'“”«»\-–—•*:]+|[\s"'“”«»\-–—•*:]+$/g, '')
      .trim();
    const normQ = normalizeQualityLabel(rawQuality);
    if (!cleanName || cleanName.length < 2 || getEidolonQualityRank(normQ) <= 1) return;
    const key = normalizeEidolonEntityKey(cleanName);
    if (!key) return;
    const prevQ = rarityByItemKey.get(key);
    if (!prevQ || getEidolonQualityRank(normQ) > getEidolonQualityRank(prevQ)) {
      rarityByItemKey.set(key, normQ);
    }
  };

  // Preserve previous turn's confirmed rarities (prevents downgrading existing Rare/Epic items to Thường)
  if (prev) {
    for (const slotMeta of EIDOLON_EQUIPMENT_SLOT_META) {
      const sl = prev.equipment?.[slotMeta.key];
      if (sl && !sl.isEmpty && sl.name && sl.quality) {
        registerItemRarity(sl.name, sl.quality);
      }
    }
    for (const it of prev.inventory || []) {
      if (it?.name && it.quality) {
        registerItemRarity(it.name, it.quality);
      }
    }
  }

  // Scan prose for `ItemName [Phẩm chất]` or `ItemName (Phẩm chất)`
  const rarityTagRe =
    /([^\n,;.!?()[\]]{2,55}?)\s*[\[(]\s*(?:phẩm\s*chất\s*[:：]?\s*)?(Thần\s*Thoại|Truyền\s*Thuyết|Sử\s*Thi|Cực\s*Hiếm|Hiếm|Tốt|Khá|Mythic|Legendary|Epic|Ultra\s*Rare|Very\s*Rare|Super\s*Rare|Rare|Uncommon)\b[^\]()]{0,30}[\])]/gi;
  let rm: RegExpExecArray | null;
  while ((rm = rarityTagRe.exec(cleanProse)) !== null) {
    const candidateName = rm[1]
      .replace(/^(?:.*?(?:nhặt\s*được|nhận\s*được|rơi\s*ra|thu\s*được|rèn\s*(?:được|thành\s*công)|mua\s*được|trang\s*bị|cầm|đeo|mặc|vũ\s*khí|giáp|vật\s*phẩm)\s*(?:một|1|\d+)?\s*(?:chiếc|cây|thanh|bộ|đôi|món|viên|cuốn|mảnh)?\s*)/i, '')
      .trim();
    if (candidateName) {
      registerItemRarity(candidateName, rm[2]);
    }
  }

  // Also scan prose for `ItemName ... phẩm chất Cực Hiếm / cấp Hiếm / hạng Sử Thi`
  const proseItemRarityRe =
    /(?:nhặt\s*được|nhận\s*được|rơi\s*ra|thu\s*được|rèn\s*(?:được|thành\s*công)|trao\s*tặng|phần\s*thưởng)\s+[^.\n]{0,120}?(Thần\s*Thoại|Truyền\s*Thuyết|Sử\s*Thi|Cực\s*Hiếm|Hiếm|Tốt)/gi;
  const proseHighRarityWindows: Array<{ text: string; quality: string }> = [];
  while ((rm = proseItemRarityRe.exec(cleanProse)) !== null) {
    proseHighRarityWindows.push({
      text: rm[0].toLowerCase(),
      quality: normalizeQualityLabel(rm[1]),
    });
  }

  const resolveBestQualityForItem = (itemName: string, currentQuality?: string): string => {
    const curNorm = normalizeQualityLabel(currentQuality);
    let best = curNorm;
    const itemKey = normalizeEidolonEntityKey(itemName);
    if (!itemKey) return best;

    // 1. Direct or substring match from registered rarity map
    for (const [key, q] of rarityByItemKey.entries()) {
      if (
        itemKey === key ||
        (key.length >= 4 && itemKey.includes(key)) ||
        (itemKey.length >= 4 && key.includes(itemKey))
      ) {
        if (getEidolonQualityRank(q) > getEidolonQualityRank(best)) {
          best = q;
        }
      }
    }

    // 2. Match inside loot/acquire sentences in current turn prose
    const lowerName = itemName.toLowerCase().trim();
    if (lowerName.length >= 4) {
      for (const win of proseHighRarityWindows) {
        if (
          win.text.includes(lowerName) &&
          getEidolonQualityRank(win.quality) > getEidolonQualityRank(best)
        ) {
          best = win.quality;
        }
      }
    }
    return best;
  };

  // Apply rarity enforcement to all 6 equipment slots
  const nextEquipment: EidolonEquipmentState = { ...working.equipment };
  for (const slotMeta of EIDOLON_EQUIPMENT_SLOT_META) {
    const slot = nextEquipment[slotMeta.key];
    if (slot && !slot.isEmpty && slot.name && slot.name !== 'Trống') {
      const upgradedQ = resolveBestQualityForItem(slot.name, slot.quality);
      if (upgradedQ !== slot.quality) {
        nextEquipment[slotMeta.key] = { ...slot, quality: upgradedQ };
      }
    }
  }
  working.equipment = nextEquipment;

  // Apply rarity enforcement to all inventory items
  working.inventory = (working.inventory || []).map((it) => {
    if (!it?.name) return it;
    const upgradedQ = resolveBestQualityForItem(it.name, it.quality);
    if (upgradedQ !== it.quality && getEidolonQualityRank(upgradedQ) > 1) {
      return { ...it, quality: upgradedQ };
    }
    return it;
  });

  // 3) DYNAMIC LOCKED ENTITIES OVERRIDE (carry forward prev locks + current turn history)
  const mergedPriorLocks = sanitizeLockedEntitiesArray([
    ...getEidolonLockedEntities(prev),
    ...getEidolonLockedEntities(working),
  ]);
  working.worldState = { lockedEntities: mergedPriorLocks };

  return sanitizeEidolonVrmmoMeta(working, historicalTurns, mcName);
}

/**
 * Runs automatically on save load and after every HUD sync for `eidolon_vrmmo` snapshots.
 * Cleans both `state.eidolonVrmmo` AND `state.relations`:
 * - Strips parenthetical/bracket/unclosed-paren status notes from NPC names & merges duplicates keeping max affinity
 * - Drops corrupted group-header / ratio / EXP cards
 * - Collapses doubled descriptions (`strA + strA`)
 * - Locks `expMax = level * 100`
 * - When `messageHistory` (Pages 1..N) is passed, recovers original party professions from Pages 1–15
 *   and restores pre-offline `Lv.` for teammates who did not participate in direct combat.
 */
export function sanitizeEidolonVrmmoState(
  state: MvuSnapshot,
  messageHistory?: EidolonHistoryTurnLike[],
): MvuSnapshot {
  if (!state) return state;

  const cleanedMeta = state.eidolonVrmmo
    ? sanitizeEidolonVrmmoMeta(state.eidolonVrmmo, messageHistory)
    : undefined;

  const cleanGenericRelations = (
    list: MvuSnapshot['relations'],
  ): MvuSnapshot['relations'] => {
    if (!Array.isArray(list) || list.length === 0) return [];
    const byKey = new Map<string, MvuSnapshot['relations'][number]>();
    const order: string[] = [];

    for (const rel of list) {
      if (!rel || !rel.name) continue;
      const parsed = normalizeNpcName(rel.name);
      if (!parsed.baseName || isJunkEidolonNpcEntry(rel.name, parsed.baseName)) {
        continue;
      }
      const key = normalizeEidolonEntityKey(parsed.baseName);
      if (!key) continue;

      const cleanKind = dedupeRepeatedText(rel.kind || 'NPC Versailles');
      const cleanRealm = rel.realm ? dedupeRepeatedText(rel.realm) : undefined;
      const cleanFaction = rel.faction ? dedupeRepeatedText(rel.faction) : undefined;
      const cleanAttitude = dedupeRepeatedText(rel.attitude || '');
      const rawNote = [parsed.extractedStatus, rel.statusNote]
        .filter(Boolean)
        .join(' · ');
      const cleanStatusNote = dedupeRepeatedText(rawNote);
      const affinityVal =
        typeof rel.affinity === 'number' && Number.isFinite(rel.affinity)
          ? Math.max(-100, Math.min(100, Math.round(rel.affinity)))
          : 10;

      const existing = byKey.get(key);
      if (!existing) {
        order.push(key);
        byKey.set(key, {
          ...rel,
          name: parsed.baseName,
          kind: cleanKind,
          realm: cleanRealm || rel.realm || cleanKind,
          ...(cleanFaction ? { faction: cleanFaction } : {}),
          attitude: cleanAttitude || cleanKind,
          affinity: affinityVal,
          statusNote:
            cleanStatusNote &&
            cleanStatusNote.toLowerCase() !== (cleanAttitude || '').toLowerCase()
              ? cleanStatusNote
              : '',
        });
      } else {
        const mergedAffinity = Math.max(existing.affinity ?? 0, affinityVal);
        const mergedStatusNote = dedupeRepeatedText(
          cleanStatusNote || existing.statusNote || '',
        );
        const mergedAttitude =
          cleanAttitude && cleanAttitude.length >= (existing.attitude || '').length
            ? cleanAttitude
            : existing.attitude;
        byKey.set(key, {
          ...existing,
          kind:
            existing.kind && existing.kind !== 'Quen biết'
              ? existing.kind
              : cleanKind,
          realm: existing.realm || cleanRealm || cleanKind,
          faction: existing.faction || cleanFaction,
          attitude: mergedAttitude,
          affinity: mergedAffinity,
          statusNote:
            mergedStatusNote &&
            mergedStatusNote.toLowerCase() !== (mergedAttitude || '').toLowerCase()
              ? mergedStatusNote
              : '',
        });
      }
    }

    return order.map((k) => byKey.get(k)!).slice(0, 30);
  };

  let nextRelations = cleanGenericRelations(state.relations);
  if (cleanedMeta && cleanedMeta.partyAndRelationships.length > 0) {
    nextRelations = cleanedMeta.partyAndRelationships.map((rel) => {
      const cleanRole = dedupeRepeatedText(rel.role || rel.kind);
      const cleanStatus = dedupeRepeatedText(rel.status || '');
      const cleanNote = dedupeRepeatedText(rel.note || '');
      const finalStatusNote =
        cleanNote &&
        cleanNote.toLowerCase() !== cleanStatus.toLowerCase() &&
        cleanNote.toLowerCase() !== cleanRole.toLowerCase()
          ? cleanNote
          : cleanStatus && cleanStatus.toLowerCase() !== cleanRole.toLowerCase()
            ? cleanStatus
            : '';
      return {
        name: rel.name,
        kind: rel.kind,
        realm: cleanRole,
        faction: cleanRole,
        attitude: cleanStatus || cleanRole,
        affinity: Math.max(0, Math.min(100, rel.affinity)),
        statusNote: finalStatusNote,
      };
    });
  }

  return {
    ...state,
    ...(cleanedMeta
      ? {
          destiny: {
            ...state.destiny,
            realm: `${cleanedMeta.currentClass} · Lv.${cleanedMeta.level} (${cleanedMeta.classTier})`,
          },
          eidolonVrmmo: cleanedMeta,
        }
      : {}),
    relations: nextRelations,
  };
}

/**
 * Formats a clean, balanced `👥 Tổ đội / NPC (Affinity) & Đời thực:` HUD line from sanitized meta.
 */
function formatEidolonHudPartyAndRealWorldLine(meta: MvuEidolonVrmmoMeta): string {
  const clean = sanitizeEidolonVrmmoMeta(meta);
  const partyMembers = clean.partyAndRelationships.filter(
    (r) => r.kind === 'Tổ đội / Lính đánh thuê',
  );
  const npcs = clean.partyAndRelationships.filter((r) => r.kind === 'NPC Versailles');
  const realWorldRels = clean.partyAndRelationships.filter(
    (r) => r.kind === 'Quan hệ Đời thực',
  );

  const fmtEntry = (r: EidolonPartyRelationItem): string => {
    const bits: string[] = [];
    if (r.role && !EIDOLON_GENERIC_ROLE_RE.test(r.role)) {
      bits.push(stripUnbalancedParens(r.role));
    }
    if (
      r.status &&
      normalizeEidolonEntityKey(r.status) !== normalizeEidolonEntityKey(r.role || '')
    ) {
      bits.push(stripUnbalancedParens(r.status));
    }
    bits.push(`Affinity ${r.affinity}/100`);
    return `${r.name} (${bits.join(' · ')})`;
  };

  const sections: string[] = [];
  if (partyMembers.length > 0) {
    sections.push(`Tổ đội: ${partyMembers.map(fmtEntry).join(' · ')}`);
  }
  if (npcs.length > 0) {
    sections.push(`NPC: ${npcs.map(fmtEntry).join(' · ')}`);
  }
  if (realWorldRels.length > 0 || clean.realWorldLocation || clean.realWorldCompanions) {
    const locClean = stripUnbalancedParens(clean.realWorldLocation);
    const header = locClean ? `Đời thực (${locClean}):` : 'Đời thực:';
    if (realWorldRels.length > 0) {
      sections.push(`${header} ${realWorldRels.map(fmtEntry).join(' · ')}`);
    } else if (clean.realWorldCompanions) {
      sections.push(`${header} Cùng ${stripUnbalancedParens(clean.realWorldCompanions)}`);
    }
  }

  return sections.join(' | ');
}

/**
 * Automatically patches the visible `🎮 [EIDOLON: ROYAL ROAD ... HUD]` block inside a turn's
 * `assistant` / `rawAssistant` text so recovered party professions, locked pre-offline levels,
 * cleaned Real-World relations (zero unclosed parens / duplicates), and EXP formula appear
 * directly in the latest turn HUD without manual editing.
 */
export function patchEidolonHudTextWithSanitizedMeta(
  text: string,
  meta?: MvuEidolonVrmmoMeta | null,
): string {
  if (!text || !meta || !/\[EIDOLON:\s*ROYAL\s*ROAD/i.test(text)) {
    return text;
  }

  const clean = sanitizeEidolonVrmmoMeta(meta);
  const hudMatch = text.match(/([^\n]*\[EIDOLON:\s*ROYAL\s*ROAD[^\n]*)/i);
  if (!hudMatch || typeof hudMatch.index !== 'number') return text;

  const hudStart = hudMatch.index;
  const afterStart = text.slice(hudStart);
  const endTagMatch = afterStart.match(
    /\n\s*(?:<mvu_state\b|<lk_choices\b|<story_image_prompts\b|<image_prompts\b|<UpdateVariable\b)/i,
  );
  const hudEndOffset = endTagMatch && typeof endTagMatch.index === 'number'
    ? endTagMatch.index
    : afterStart.length;

  const originalHudBlock = afterStart.slice(0, hudEndOffset);
  const lines = originalHudBlock.split('\n');
  const nextPartyContent = formatEidolonHudPartyAndRealWorldLine(clean);

  const patchedLines = lines.map((line) => {
    const noTick = line.replace(/`/g, '');
    if (/^\s*👥\s*(?:Tổ\s*đội|Party|Đồng\s*đội)[^\n:]*:/i.test(noTick) && nextPartyContent) {
      const prefixMatch = noTick.match(/^(\s*👥\s*[^\n:]*:)/);
      const prefix = prefixMatch ? prefixMatch[1] : '👥 Tổ đội / NPC (Affinity) & Đời thực:';
      return `${prefix} ${nextPartyContent}`;
    }
    if (/^\s*⚔️\s*Nhân\s*vật[^\n:]*:/i.test(noTick)) {
      let updated = noTick.replace(
        /(Lv\.?\s*)\d{1,3}(\s*\(\s*EXP\s*)\d+\s*\/\s*\d+(\s*\))/i,
        `$1${clean.level}$2${clean.exp}/${clean.expMax}$3`,
      );
      const expectedRegion = formatEidolonHudRegionLine(clean);
      if (expectedRegion && /🗺️\s*Địa\s*khu\s*:/i.test(updated)) {
        updated = updated.replace(
          /(🗺️\s*Địa\s*khu\s*:\s*)(.+)$/i,
          `$1${expectedRegion}`,
        );
      }
      return updated;
    }
    if (/^\s*🌐\s*Trạng\s*thái[^\n:]*:/i.test(noTick)) {
      return stripUnbalancedParens(noTick);
    }
    return noTick;
  });

  const patchedHudBlock = patchedLines.join('\n');
  if (patchedHudBlock === originalHudBlock) return text;

  return `${text.slice(0, hudStart)}${patchedHudBlock}${afterStart.slice(hudEndOffset)}`;
}

export function mergeMvuEidolonVrmmoMeta(
  prev?: MvuEidolonVrmmoMeta,
  incoming?: MvuEidolonVrmmoMeta,
): MvuEidolonVrmmoMeta | undefined {
  if (!prev) return incoming;
  if (!incoming) return prev;
  const isPlaceholderRealVal = (v?: string) =>
    !v ||
    !v.trim() ||
    /^(?:chưa xác định|không rõ|unknown|n\/a|-)$/i.test(v.trim());
  const prevRealLocIsDefault =
    isPlaceholderRealVal(prev.realWorldLocation) ||
    /^tp\.?\s*hồ\s*chí\s*minh,?\s*việt\s*nam$/i.test(String(prev.realWorldLocation || '').trim());
  const incRealLocIsDefault =
    isPlaceholderRealVal(incoming.realWorldLocation) ||
    /^tp\.?\s*hồ\s*chí\s*minh,?\s*việt\s*nam$/i.test(String(incoming.realWorldLocation || '').trim());

  const fallbackMergedCityCountry = [
    incoming.realCity || prev.realCity,
    incoming.realCountry || prev.realCountry,
  ]
    .map((s) => String(s || '').trim())
    .filter(Boolean)
    .join(', ');

  const mergedRealWorldLocation = !incRealLocIsDefault
    ? incoming.realWorldLocation
    : !prevRealLocIsDefault
      ? prev.realWorldLocation
      : !isPlaceholderRealVal(incoming.realWorldLocation)
        ? incoming.realWorldLocation
        : prev.realWorldLocation || fallbackMergedCityCountry;

  const mergedRealWorldCompanions =
    !isPlaceholderRealVal(incoming.realWorldCompanions)
      ? incoming.realWorldCompanions
      : prev.realWorldCompanions || '';

  const inferredLocCityCountry = inferRealCityCountryFromLocation(mergedRealWorldLocation);
  const mergedRealCity = !isDefaultPlaceholderRealCityCountry(
    incoming.realCity,
    incoming.realCountry,
  )
    ? incoming.realCity
    : inferredLocCityCountry?.city || prev.realCity || incoming.realCity;
  const mergedRealCountry = !isDefaultPlaceholderRealCityCountry(
    incoming.realCity,
    incoming.realCountry,
  )
    ? incoming.realCountry
    : inferredLocCityCountry?.country || prev.realCountry || incoming.realCountry;

  const mergedRealProfession = !isDefaultPlaceholderProfession(incoming.realProfession)
    ? incoming.realProfession
    : !isDefaultPlaceholderProfession(prev.realProfession)
      ? prev.realProfession
      : incoming.realProfession || prev.realProfession || '';

  const prevEquip = sanitizeEidolonEquipmentState(prev.equipment);
  const incEquip = sanitizeEidolonEquipmentState(incoming.equipment, prevEquip);

  // Time fields (`realDatetime` & `inGameTime`) are updated EXCLUSIVELY from AI story/HUD/MVU output,
  // preserving the previous turn's anchor whenever incoming is missing/placeholder.
  const mergedRealDatetime =
    !isPlaceholderRealVal(incoming.realDatetime)
      ? incoming.realDatetime.trim()
      : prev.realDatetime;
  const mergedInGameTime =
    !isPlaceholderRealVal(incoming.inGameTime)
      ? incoming.inGameTime.trim()
      : prev.inGameTime;

  // Never let starter default 2-item inventory overwrite real gameplay inventory
  const mergedInventory =
    incoming.inventory.length > 0 &&
    (!isDefaultPlaceholderStarterInventory(incoming.inventory) ||
      isDefaultPlaceholderStarterInventory(prev.inventory))
      ? incoming.inventory
      : prev.inventory;

  const expLocked = enforceEidolonExpFormula(
    incoming.level ?? prev.level,
    incoming.exp ?? prev.exp,
    incoming.expMax ?? prev.expMax,
  );

  const prevFreePoints = getEidolonFreeStatPoints(prev);
  const incFreePoints = getEidolonFreeStatPoints(incoming);
  const statSum = (s?: MvuEidolonVrmmoMeta['baseStats']) =>
    s ? (s.STR || 0) + (s.AGI || 0) + (s.VIT || 0) + (s.INT || 0) + (s.WIS || 0) : 0;
  const allocatedStatDelta = Math.max(0, statSum(incoming.baseStats) - statSum(prev.baseStats));
  const levelGain = Math.max(0, expLocked.level - prev.level);
  const minExpectedFreePoints = Math.max(0, prevFreePoints + levelGain * 5 - allocatedStatDelta);
  const mergedFreeStatPoints =
    levelGain > 0 || (prevFreePoints > 0 && allocatedStatDelta === 0)
      ? Math.max(incFreePoints, minExpectedFreePoints)
      : incFreePoints;

  const mergedLockedEntities = sanitizeLockedEntitiesArray([
    ...getEidolonLockedEntities(prev),
    ...getEidolonLockedEntities(incoming),
  ]);

  const mergedGold = !isPlaceholderRealVal(incoming.gold)
    ? incoming.gold.trim()
    : prev.gold;
  const mergedCashBalance = !isPlaceholderRealVal(incoming.cashBalance)
    ? incoming.cashBalance.trim()
    : prev.cashBalance;
  const mergedGuildName = !isPlaceholderRealVal(incoming.guildName)
    ? incoming.guildName.trim()
    : prev.guildName;

  // Merge skills by normalized name so partial turn HUD/MVU updates NEVER erase existing learned/starter/custom skills
  const mergeEidolonSkills = (
    prevList: EidolonSkillMasteryItem[],
    incList: EidolonSkillMasteryItem[],
  ): EidolonSkillMasteryItem[] => {
    if (!incList || incList.length === 0) return prevList;
    if (!prevList || prevList.length === 0) return incList;
    const out = prevList.map((item) => ({ ...item }));
    const idxByName = new Map<string, number>();
    out.forEach((item, idx) => {
      const k = item.name.trim().toLowerCase();
      if (k) idxByName.set(k, idx);
    });
    for (const inc of incList) {
      const key = inc.name.trim().toLowerCase();
      if (!key) continue;
      const existingIdx = idxByName.get(key);
      if (existingIdx !== undefined) {
        const cur = out[existingIdx];
        out[existingIdx] = {
          ...cur,
          ...inc,
          category: inc.category || cur.category,
          note: inc.note && inc.note.trim() ? inc.note : cur.note,
        };
      } else {
        idxByName.set(key, out.length);
        out.push({ ...inc });
      }
    }
    return out.slice(0, 40);
  };

  // Merge quests by normalized title so newly added/updated quests never drop still-active quests
  const mergeEidolonQuests = (
    prevList: MvuEidolonVrmmoMeta['quests'],
    incList: MvuEidolonVrmmoMeta['quests'],
  ): MvuEidolonVrmmoMeta['quests'] => {
    if (!incList || incList.length === 0) return prevList;
    if (!prevList || prevList.length === 0) return incList;
    const out = prevList.map((q) => ({ ...q }));
    const idxByTitle = new Map<string, number>();
    out.forEach((q, idx) => {
      const k = q.title.trim().toLowerCase();
      if (k) idxByTitle.set(k, idx);
    });
    for (const inc of incList) {
      const key = inc.title.trim().toLowerCase();
      if (!key) continue;
      const existingIdx = idxByTitle.get(key);
      if (existingIdx !== undefined) {
        out[existingIdx] = { ...out[existingIdx], ...inc };
      } else {
        idxByTitle.set(key, out.length);
        out.push({ ...inc });
      }
    }
    return out.slice(0, 20);
  };

  const mergedPayload: MvuEidolonVrmmoDynamicMeta = {
    ...prev,
    ...incoming,
    level: expLocked.level,
    exp: expLocked.exp,
    expMax: expLocked.expMax,
    freeStatPoints: mergedFreeStatPoints,
    gold: mergedGold,
    cashBalance: mergedCashBalance,
    guildName: mergedGuildName,
    realCity: mergedRealCity,
    realCountry: mergedRealCountry,
    realProfession: mergedRealProfession,
    realDatetime: mergedRealDatetime,
    inGameTime: mergedInGameTime,
    realWorldLocation: mergedRealWorldLocation,
    realWorldCompanions: mergedRealWorldCompanions,
    starterVillage: incoming.starterVillage || prev.starterVillage || '',
    hasGraduatedStarterVillage: Boolean(
      prev.hasGraduatedStarterVillage ||
        incoming.hasGraduatedStarterVillage ||
        expLocked.level >= 10,
    ),
    baseStats: { ...prev.baseStats, ...incoming.baseStats },
    hiddenStats: { ...prev.hiddenStats, ...incoming.hiddenStats },
    survival: { ...prev.survival, ...incoming.survival },
    equipment: incEquip,
    skills: mergeEidolonSkills(prev.skills, incoming.skills),
    inventory: mergedInventory,
    quests: mergeEidolonQuests(prev.quests, incoming.quests),
    // Rule: NEVER auto-delete existing contacts/teammates/NPCs just because AI omitted them when offline or in another zone
    partyAndRelationships: mergeEidolonPartyAndRelationships(
      prev.partyAndRelationships,
      incoming.partyAndRelationships,
    ),
    worldState: {
      lockedEntities: mergedLockedEntities,
    },
    realAssets: incoming.realAssets.length > 0 ? incoming.realAssets : prev.realAssets,
  };
  return sanitizeEidolonVrmmoMeta(mergedPayload);
}

/**
 * Fallback parser for the mandatory plain-text HUD at end of turn:
 * 🎮 [EIDOLON: ROYAL ROAD · THẾ GIỚI THỰC & VRMMO HUD]
 */
export function extractEidolonVrmmoHudFromText(
  text: string,
  prev?: MvuEidolonVrmmoMeta,
): MvuEidolonVrmmoMeta | null {
  if (!text) return null;
  const headerIdx = text.lastIndexOf('[EIDOLON: ROYAL ROAD');
  if (headerIdx === -1) return null;

  const rawTail = text.slice(headerIdx);
  const stopIdx = rawTail.search(/<(?:mvu_state|lk_choices|choices)\b/i);
  // Strip any accidental markdown backticks around numbers/values before parsing
  const block = (
    stopIdx > 0
      ? rawTail.slice(0, Math.min(stopIdx, 4800))
      : rawTail.slice(0, 4800)
  ).replace(/`/g, '');
  const base = prev ? { ...prev } : createDefaultEidolonVrmmoMeta();

  const statusLine = block.match(/Trạng thái:\s*([^|\n]+)(?:\|\s*🔒?\s*Tài khoản:\s*([^\n]+))?/i);
  if (statusLine) {
    const rawStatus = statusLine[1].trim();
    const st = rawStatus.toLowerCase();
    base.isLoggedIn = !(st.includes('ngoài đời') && !st.includes('online')) && !st.includes('offline') && !st.includes('thoát');
    const parenMatch = rawStatus.match(/\(([^)]+)\)/);
    if (parenMatch && parenMatch[1]) {
      const inner = parenMatch[1]
        .replace(/^(?:cơ thể\s*)?ngoài\s*đời\s*:\s*/i, '')
        .trim();
      const compSplit = inner.split(/\s*[·|,;-]\s*(?:Cùng|Với)\s+/i);
      if (compSplit[0]?.trim()) {
        base.realWorldLocation = compSplit[0].trim();
      }
      if (compSplit[1]?.trim()) {
        base.realWorldCompanions = compSplit.slice(1).join(', ').trim();
      }
    }
    if (statusLine[2]) {
      base.accountLockoutUntil = statusLine[2].trim();
    }
  }

  const timeLine = block.match(/Đời thực:\s*([^|\n]+)(?:\|\s*⏳?\s*Giờ Versailles[^:]*:\s*([^\n]+))?/i);
  if (timeLine) {
    base.realDatetime = timeLine[1].trim();
    if (timeLine[2]) base.inGameTime = timeLine[2].trim();
  }

  const moneyLine = block.match(/Tiền mặt đời thực:\s*([^|\n]+)(?:\|\s*(?:🪙|💰)?\s*Tài sản game:\s*([^\n]+))?/i);
  if (moneyLine) {
    base.cashBalance = moneyLine[1].trim();
    if (moneyLine[2]) {
      base.gold = moneyLine[2].replace(/\(Sàn RMT[^)]*\)/i, '').trim();
    }
  } else {
    const standaloneGold = block.match(/(?:🪙|💰)?\s*Tài\s*sản\s*game\s*:\s*([^\n|]+)/i);
    if (standaloneGold && standaloneGold[1]?.trim()) {
      base.gold = standaloneGold[1].replace(/\(Sàn RMT[^)]*\)/i, '').trim();
    }
  }

  const charFullLine = block.match(
    /(?:⚔️|👤)?\s*Nhân\s*vật(?:\s*\(IGN\))?\s*:\s*([^\n]+)/i,
  );
  if (charFullLine && charFullLine[1]) {
    // Split on top-level `|` so `(EXP 74/500)` never breaks matching `🗺️ Địa khu:`
    const rawCharLine = charFullLine[1];
    const pipeIdx = (() => {
      let pd = 0;
      let bd = 0;
      for (let i = 0; i < rawCharLine.length; i += 1) {
        const c = rawCharLine[i];
        if (c === '(') pd += 1;
        else if (c === ')') pd = Math.max(0, pd - 1);
        else if (c === '[') bd += 1;
        else if (c === ']') bd = Math.max(0, bd - 1);
        else if (c === '|' && pd === 0 && bd === 0) return i;
      }
      return -1;
    })();

    const leftPart = (pipeIdx >= 0 ? rawCharLine.slice(0, pipeIdx) : rawCharLine).trim();
    const rightPart = pipeIdx >= 0 ? rawCharLine.slice(pipeIdx + 1).trim() : '';

    // 1. IGN (everything before `·`, `(`, `Lv`, `Cấp`, or `EXP`)
    const ignClean = leftPart
      .split(/\s*(?:·|•|\(|\bLv\.?|\bCấp\b|\bEXP\b)/i)[0]
      ?.replace(/^[\s:|-]+|[\s:|-]+$/g, '')
      .trim();
    if (ignClean && ignClean.length >= 1) {
      base.ign = ignClean;
    }

    // 2. Level (`Lv.5`, `Cấp 5`)
    const lvMatch = leftPart.match(/(?:Lv\.?|Cấp)\s*(\d{1,3})/i);
    if (lvMatch) {
      base.level = clampNum(lvMatch[1], 1, 200, base.level);
    }

    // 3. EXP (`EXP 74/500`, `(74/500 EXP)`, `(EXP: 74/500)`, or ratio after Lv)
    const expMatch =
      leftPart.match(/(?:EXP|Kinh\s*nghiệm)\s*[:\s]*(\d+)\s*\/\s*(\d+)/i) ||
      leftPart.match(/(\d+)\s*\/\s*(\d+)\s*EXP/i) ||
      (lvMatch ? leftPart.slice((lvMatch.index ?? 0) + lvMatch[0].length).match(/(\d+)\s*\/\s*(\d+)/) : null);
    if (expMatch) {
      const expVal = clampNum(expMatch[1], 0, 9999999, base.exp);
      const expMaxVal = clampNum(expMatch[2], 1, 9999999, Math.max(expVal, base.expMax));
      base.exp = expVal;
      base.expMax = expMaxVal;
    }

    // 4. Location & Starter Village (`🗺️ Địa khu: Làng Tân Thủ #XXXX (...)`)
    const locFromRight = rightPart.match(
      /🗺️?\s*(?:Địa\s*khu|Vị\s*trí|Khu\s*vực)\s*:\s*([^\n]+)/i,
    );
    const locRaw = (locFromRight?.[1] || '').trim();
    if (locRaw) {
      const villageMatch = locRaw.match(/Làng\s*Tân\s*Thủ\s*#?(\d{1,4})/i);
      if (villageMatch) {
        base.starterVillage = formatEidolonStarterVillageName(Number(villageMatch[1]));
        base.hasGraduatedStarterVillage = base.level >= 10 ? base.hasGraduatedStarterVillage : false;
        const destMatch = locRaw.match(/Đích đến:\s*([^)·|]+)/i);
        if (destMatch && destMatch[1]?.trim()) {
          base.region = destMatch[1].trim();
        }
        base.subLocation = locRaw;
      } else {
        const parts = locRaw.split('·').map((p) => p.trim()).filter(Boolean);
        if (parts[0]) base.region = parts[0];
        if (parts[1]) base.subLocation = parts.slice(1).join(' · ');
        if (base.level >= 10) {
          base.hasGraduatedStarterVillage = true;
        }
      }
    }
  }

  // Fallback scan for `🗺️ Địa khu:` or `EXP x/y` anywhere in HUD block if placed on a separate line
  if (!charFullLine || !/Địa\s*khu/i.test(charFullLine[1] || '')) {
    const standaloneLoc = block.match(
      /🗺️?\s*(?:Địa\s*khu|Vị\s*trí|Khu\s*vực)\s*:\s*([^\n]+)/i,
    );
    if (standaloneLoc && standaloneLoc[1]?.trim()) {
      const locRaw = standaloneLoc[1].trim();
      const villageMatch = locRaw.match(/Làng\s*Tân\s*Thủ\s*#?(\d{1,4})/i);
      if (villageMatch) {
        base.starterVillage = formatEidolonStarterVillageName(Number(villageMatch[1]));
        base.hasGraduatedStarterVillage = base.level >= 10 ? base.hasGraduatedStarterVillage : false;
        const destMatch = locRaw.match(/Đích đến:\s*([^)·|]+)/i);
        if (destMatch && destMatch[1]?.trim()) base.region = destMatch[1].trim();
        base.subLocation = locRaw;
      } else {
        const parts = locRaw.split('·').map((p) => p.trim()).filter(Boolean);
        if (parts[0]) base.region = parts[0];
        if (parts[1]) base.subLocation = parts.slice(1).join(' · ');
      }
    }
  }
  const blockExpMatch = block.match(/(?:EXP|Kinh\s*nghiệm)\s*[:\s]*(\d+)\s*\/\s*(\d+)/i);
  if (blockExpMatch) {
    base.exp = clampNum(blockExpMatch[1], 0, 9999999, base.exp);
    base.expMax = clampNum(blockExpMatch[2], 1, 9999999, Math.max(base.exp, base.expMax));
  }

  const classLine = block.match(/Nghề nghiệp:\s*([^|\n]+)(?:\|\s*🧬?\s*Tiến hóa:\s*([^\n]+))?/i);
  if (classLine) {
    const rawClass = classLine[1].trim();
    base.currentClass =
      rawClass
        .replace(/\([^)]*\)\s*$/, '')
        .replace(/\s*·\s*Bậc\s*\d+.*$/i, '')
        .trim() || base.currentClass;
    base.classCategory = normalizeClassCategory(rawClass, base.classCategory);
    base.classTier = normalizeClassTier(rawClass, base.level);
    if (classLine[2]) base.evolutionPath = classLine[2].trim();
  }

  const statsLine = block.match(/Chỉ số\s*&\s*Ẩn:\s*([^\n]+)/i);
  if (statsLine) {
    const s = statsLine[1];
    const grab = (label: string, cur: number) => {
      const m = s.match(new RegExp(`${label}[:\\s]+(-?\\d+(?:[.,]\\d{3})*)`, 'i'));
      if (!m) return cur;
      const cleaned = m[1].replace(/[.,](?=\d{3}(?:\D|$))/g, '');
      const num = Number(cleaned);
      return Number.isFinite(num) ? num : cur;
    };
    base.baseStats = {
      STR: grab('STR', base.baseStats.STR),
      AGI: grab('AGI', base.baseStats.AGI),
      VIT: grab('VIT', base.baseStats.VIT),
      INT: grab('INT', base.baseStats.INT),
      WIS: grab('WIS', base.baseStats.WIS),
    };
    base.hiddenStats = {
      ...base.hiddenStats,
      Fame: grab('Fame', base.hiddenStats.Fame),
      Art: grab('Art', base.hiddenStats.Art),
      Luck: grab('Luck', base.hiddenStats.Luck),
      Leadership: grab('Lead(?:ership)?', base.hiddenStats.Leadership),
      Endurance: grab('End(?:urance)?', base.hiddenStats.Endurance),
    };
    const freePtsMatch = s.match(
      /(?:Điểm\s*(?:tiềm\s*năng\s*)?tự\s*do|Điểm\s*tiềm\s*năng)\s*[:：]?\s*(\d+)/i,
    );
    if (freePtsMatch) {
      (base as MvuEidolonVrmmoDynamicMeta).freeStatPoints = clampNum(
        freePtsMatch[1],
        0,
        9999,
        getEidolonFreeStatPoints(base),
      );
    }
  }
  const standaloneFreePts = block.match(
    /(?:Điểm\s*(?:tiềm\s*năng\s*)?tự\s*do|Điểm\s*tiềm\s*năng)\s*[:：]\s*(\d+)/i,
  );
  if (standaloneFreePts) {
    (base as MvuEidolonVrmmoDynamicMeta).freeStatPoints = clampNum(
      standaloneFreePts[1],
      0,
      9999,
      getEidolonFreeStatPoints(base),
    );
  }

  const survLine = block.match(/Sinh tồn:\s*([^\n]+)/i);
  if (survLine) {
    const sv = survLine[1];
    const hpM = sv.match(/HP\s*(\d+)\s*\/\s*(\d+)/i);
    if (hpM) {
      base.survival.hp = Number(hpM[1]);
      base.survival.hpMax = Number(hpM[2]);
    }
    const mpM = sv.match(/MP\s*(\d+)\s*\/\s*(\d+)/i);
    if (mpM) {
      base.survival.mp = Number(mpM[1]);
      base.survival.mpMax = Number(mpM[2]);
    }
    const stamM = sv.match(/Thể lực\s*(\d+)%/i);
    if (stamM) base.survival.stamina = clampNum(stamM[1], 0, 100, base.survival.stamina);
    const hungM = sv.match(/Độ no\s*(\d+)%/i);
    if (hungM) base.survival.hunger = clampNum(hungM[1], 0, 100, base.survival.hunger);
  }

  const skillLine = block.match(/Kỹ năng\s*\(Mastery\):\s*([^\n]+)/i);
  if (skillLine) {
    const parsedSkills: EidolonSkillMasteryItem[] = [];
    const regex = /([^,(·|]+?)\s*\((Sơ cấp|Trung cấp|Cao cấp|Bậc thầy)[^)]*?(\d+)%?\)/gi;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(skillLine[1])) !== null) {
      parsedSkills.push({
        name: m[1].replace(/^[,·|;\s-]+/, '').trim(),
        rank: normalizeSkillRank(m[2]),
        progress: clampNum(m[3], 0, 100, 10),
      });
    }
    if (parsedSkills.length > 0) {
      // Merge parsed HUD skills into existing roster so unmentioned skills stay intact
      const nextSkills = (base.skills || []).map((s) => ({ ...s }));
      for (const ps of parsedSkills) {
        const key = ps.name.trim().toLowerCase();
        if (!key) continue;
        const idx = nextSkills.findIndex((s) => s.name.trim().toLowerCase() === key);
        if (idx >= 0) {
          nextSkills[idx] = { ...nextSkills[idx], rank: ps.rank, progress: ps.progress };
        } else {
          nextSkills.push(ps);
        }
      }
      base.skills = nextSkills;
    }
  }

  base.equipment = sanitizeEidolonEquipmentState(base.equipment);

  const detectExplicitEmptySlotKey = (
    rawText: string,
    positionalKey: EidolonEquipmentSlotKey,
  ): EidolonEquipmentSlotKey => {
    const low = rawText.toLowerCase();
    if (/(?:tọa\s*kỵ|thú\s*cưỡi|tàu|thuyền)/.test(low)) return 'mount';
    if (/(?:phụ\s*kiện|trang\s*sức)/.test(low)) return 'accessory';
    if (/(?:áo\s*choàng|phi\s*phong)/.test(low)) return 'cloak';
    if (/(?:vũ\s*khí\s*phụ|ám\s*khí)/.test(low)) return 'offHand';
    if (/(?:vũ\s*khí\s*chính)/.test(low)) return 'mainHand';
    if (/(?:giáp|trang\s*phục)/.test(low)) return 'armor';
    return positionalKey;
  };

  const assignHudItem = (
    rawPiece: string,
    positionalKey: EidolonEquipmentSlotKey,
  ) => {
    const trimmed = rawPiece.trim();
    if (!trimmed) return;
    if (isEmptyEquipmentText(trimmed)) {
      const emptyKey = detectExplicitEmptySlotKey(trimmed, positionalKey);
      base.equipment[emptyKey] = createEmptyEidolonEquipmentSlot();
      return;
    }
    const targetKey =
      classifyEidolonEquipmentSlotKey(trimmed, positionalKey) || positionalKey;
    const prevSlot = base.equipment[targetKey];
    base.equipment[targetKey] = parseSlotFromTextFragment(
      trimmed,
      prevSlot && !prevSlot.isEmpty
        ? prevSlot.statsOrEffect
        : SLOT_DEFAULT_META[targetKey].stats,
      prevSlot && !prevSlot.isEmpty
        ? prevSlot.durabilityOrStatus
        : SLOT_DEFAULT_META[targetKey].durability,
    );
  };

  // New structured 2-line HUD equipment parser:
  // 🗡️ Vũ khí: [Vũ khí chính] | [Vũ khí phụ/Ám khí]
  // 🛡️ Trang phục & Phụ kiện: [Giáp/Trang phục] | [Áo choàng] | [Phụ kiện] | [Tọa kỵ]
  const weaponHudLine = block.match(/🗡️?\s*Vũ\s*khí\s*:\s*([^\n]+)/i);
  if (weaponHudLine && weaponHudLine[1].trim()) {
    const parts = splitEquipmentItemsOutsideParens(weaponHudLine[1], {
      splitPipe: true,
    });
    const weaponOrder: EidolonEquipmentSlotKey[] = ['mainHand', 'offHand'];
    for (let i = 0; i < parts.length; i += 1) {
      assignHudItem(parts[i], weaponOrder[Math.min(i, weaponOrder.length - 1)]);
    }
  }

  const attireHudLine = block.match(/🛡️?\s*Trang\s*phục\s*&\s*Phụ\s*kiện\s*:\s*([^\n]+)/i);
  if (attireHudLine && attireHudLine[1].trim()) {
    const parts = splitEquipmentItemsOutsideParens(attireHudLine[1], {
      splitPipe: true,
    });
    const attireOrder: EidolonEquipmentSlotKey[] = [
      'armor',
      'cloak',
      'accessory',
      'mount',
    ];
    for (let i = 0; i < parts.length; i += 1) {
      assignHudItem(parts[i], attireOrder[Math.min(i, attireOrder.length - 1)]);
    }
  } else if (!weaponHudLine) {
    // Legacy single-line fallback — split ONLY by `,`, `&`, `;`, `|` OUTSIDE parentheses (NEVER on `·` or `(` or `)`)
    const equipLine = block.match(/Trang bị\s*&\s*Tọa kỵ\/Tàu:\s*([^\n]+)/i);
    if (equipLine && equipLine[1].trim()) {
      const parts = splitEquipmentItemsOutsideParens(equipLine[1], {
        splitPipe: true,
      });
      const fallbackOrder: EidolonEquipmentSlotKey[] = [
        'mainHand',
        'offHand',
        'armor',
        'cloak',
        'accessory',
        'mount',
      ];
      for (let i = 0; i < parts.length; i += 1) {
        const piece = parts[i];
        const fallbackKey =
          fallbackOrder[Math.min(i, fallbackOrder.length - 1)];
        const detectedKey = classifyEidolonEquipmentSlotKey(piece, fallbackKey);
        if (detectedKey) {
          assignHudItem(piece, detectedKey);
        }
      }
    }
  }

  base.equipment = healMisplacedEidolonEquipmentSlots(base.equipment);

  // Sync 100% of backpack items & quests from HUD `🎒 Túi đồ & Nhiệm vụ` (and optional standalone `📜 Nhiệm vụ`)
  // Specifically reads ALL items BEFORE `· [F]` / `| [F]` / `Nhiệm vụ:` and splits by comma outside parentheses.
  const invHudLine = block.match(
    /🎒?\s*Túi\s*đồ(?:\s*(?:&|và)\s*Nhiệm\s*vụ(?:\s*\([^)]*\))?)?\s*:\s*([^\n]+)/i,
  );
  const standaloneQuestLine = block.match(
    /(?:^|\n)\s*📜?\s*Nhiệm\s*vụ(?:\s*\([^)]*\))?\s*:\s*([^\n]+)/i,
  );

  const inventoryRawSegments: string[] = [];
  const questRawSegments: string[] = [];

  if (invHudLine && invHudLine[1].trim()) {
    const { inventoryPart, questPart } = splitHudInventoryAndQuestLine(invHudLine[1]);
    if (inventoryPart) inventoryRawSegments.push(inventoryPart);
    if (questPart) questRawSegments.push(questPart);
  }

  if (standaloneQuestLine && standaloneQuestLine[1].trim()) {
    questRawSegments.push(standaloneQuestLine[1].trim());
  }

  if (inventoryRawSegments.length > 0) {
    const parsedInventory: EidolonInventoryItem[] = [];
    for (const seg of inventoryRawSegments) {
      const tokens = splitInventoryListOutsideParens(seg);
      for (const token of tokens) {
        if (QUEST_RANK_TAG_PREFIX_RE.test(token) || QUEST_SECTION_PREFIX_RE.test(token)) {
          questRawSegments.push(token);
          continue;
        }
        const parsedItem = parseEidolonInventoryItemFromText(token);
        if (parsedItem) {
          parsedInventory.push(parsedItem);
        }
      }
    }

    if (parsedInventory.length > 0) {
      // Completely overwrite starter default items with 100% actual HUD backpack contents
      base.inventory = parsedInventory.slice(0, 40);
    } else if (inventoryRawSegments.every((seg) => isEmptyEquipmentText(seg))) {
      base.inventory = [];
    }
  }

  if (questRawSegments.length > 0) {
    const parsedQuests: EidolonQuestItem[] = [];
    for (const qSeg of questRawSegments) {
      parsedQuests.push(...parseEidolonQuestsFromText(qSeg));
    }
    if (parsedQuests.length > 0) {
      base.quests = parsedQuests.slice(0, 20);
    }
  }

  // Sync Party, NPCs & Real-World Location/Companions from `👥 Tổ đội / NPC ...`
  const partyHudLine = block.match(
    /👥?\s*Tổ\s*đội(?:\s*\/\s*NPC)?[^\n:]*:\s*([^\n]+)/i,
  );
  if (partyHudLine && partyHudLine[1]?.trim()) {
    const parsedPartyBlock = parseEidolonPartyAndRealWorldHudLine(partyHudLine[1]);
    if (parsedPartyBlock.realWorldLocation) {
      base.realWorldLocation = parsedPartyBlock.realWorldLocation;
    }
    if (parsedPartyBlock.realWorldCompanions) {
      base.realWorldCompanions = parsedPartyBlock.realWorldCompanions;
    }
    if (parsedPartyBlock.partyItems.length > 0) {
      base.partyAndRelationships = mergeEidolonPartyAndRelationships(
        base.partyAndRelationships,
        parsedPartyBlock.partyItems,
      );
    }
  }

  // Reconcile `realCity`, `realCountry`, and `realProfession` from live HUD realWorldLocation
  // so default starter placeholders (`TP. Hồ Chí Minh, Việt Nam`, `Sinh viên đại học`) NEVER leak over real turn data!
  if (base.realWorldLocation) {
    const inferred = inferRealCityCountryFromLocation(base.realWorldLocation);
    if (inferred) {
      if (
        isDefaultPlaceholderRealCityCountry(base.realCity, base.realCountry) ||
        base.realCity.toLowerCase() !== inferred.city.toLowerCase()
      ) {
        base.realCity = inferred.city;
        base.realCountry = inferred.country;
      }
    }
  }
  const hasNonDefaultRealContext =
    !isDefaultPlaceholderRealCityCountry(base.realCity, base.realCountry) ||
    /\$|USD/i.test(base.cashBalance || '') ||
    (Boolean(base.realWorldLocation) &&
      !/^tp\.?\s*hồ\s*chí\s*minh,?\s*việt\s*nam$/i.test(base.realWorldLocation.trim()));
  if (hasNonDefaultRealContext && isDefaultPlaceholderProfession(base.realProfession)) {
    base.realProfession = 'Theo cốt truyện Đời thực 2026';
  }

  const expNormalized = enforceEidolonExpFormula(base.level, base.exp, base.expMax);
  base.level = expNormalized.level;
  base.exp = expNormalized.exp;
  base.expMax = expNormalized.expMax;

  return sanitizeEidolonVrmmoMeta(base);
}

/**
 * Directly parses and synchronizes EIDOLON: Royal Road MVU metadata from the live
 * `🎮 [EIDOLON: ROYAL ROAD ... HUD]` block in a turn's text, forcing live HUD values
 * to override any default/starter placeholders (`A`, `Lv.1`, `TP. Hồ Chí Minh`,
 * `Sinh viên đại học`, `Làng Tân Thủ #0428`, or the 2 default starter backpack items).
 */
export function syncEidolonVrmmoMvuFromText(
  text: string,
  prev?: MvuEidolonVrmmoMeta | null,
  mcName?: string,
): MvuEidolonVrmmoMeta | null {
  if (!text || !/\[EIDOLON:\s*ROYAL\s*ROAD/i.test(text)) return null;
  const seed = prev
    ? sanitizeEidolonVrmmoMeta(prev)
    : createDefaultEidolonVrmmoMeta(undefined, mcName);
  const extracted = extractEidolonVrmmoHudFromText(text, seed);
  if (!extracted) return null;
  return sanitizeEidolonVrmmoMeta(extracted);
}

/**
 * Resolves the authoritative EIDOLON: Royal Road MVU metadata for a viewed story turn
 * (including older saved pages), always prioritizing the turn's live HUD block over
 * stale saved or default state.
 */
export function resolveEidolonVrmmoMetaForTurn(options: {
  turnText?: string;
  existingMeta?: MvuEidolonVrmmoMeta | null;
  mcName?: string;
}): MvuEidolonVrmmoMeta | null {
  const { turnText, existingMeta, mcName } = options;
  if (turnText && /\[EIDOLON:\s*ROYAL\s*ROAD/i.test(turnText)) {
    const synced = syncEidolonVrmmoMvuFromText(turnText, existingMeta, mcName);
    if (synced) return sanitizeEidolonVrmmoMeta(synced);
  }
  if (existingMeta) {
    return sanitizeEidolonVrmmoMeta(existingMeta);
  }
  return null;
}

export function syncEidolonVrmmoSnapshotFromMeta(
  meta: MvuEidolonVrmmoMeta,
  baseSnapshot?: MvuSnapshot | null,
  mcName?: string,
): MvuSnapshot {
  const sanitizedMeta = sanitizeEidolonVrmmoMeta(meta);
  const displayName = mcName || baseSnapshot?.destiny?.name || sanitizedMeta.ign;
  const lockoutActive =
    sanitizedMeta.accountLockoutUntil &&
    !sanitizedMeta.accountLockoutUntil.toLowerCase().includes('sẵn sàng');
  const cleanEquip = sanitizeEidolonEquipmentState(sanitizedMeta.equipment);
  const normalizedMeta: MvuEidolonVrmmoMeta = {
    ...sanitizedMeta,
    equipment: cleanEquip,
  };

  // Build structured MvuEquipmentLoadout from the 6 slots
  const loadout: MvuEquipmentLoadout = {};
  if (!isEmptyEidolonEquipmentSlot(cleanEquip.mainHand)) {
    loadout.weapon = {
      name: cleanEquip.mainHand.name,
      quality: cleanEquip.mainHand.quality || 'Thường',
      effect: cleanEquip.mainHand.statsOrEffect !== '—' ? cleanEquip.mainHand.statsOrEffect : undefined,
      durability: cleanEquip.mainHand.durabilityOrStatus !== '—' ? cleanEquip.mainHand.durabilityOrStatus : undefined,
    };
  }
  if (!isEmptyEidolonEquipmentSlot(cleanEquip.armor)) {
    loadout.outfit = {
      name: cleanEquip.armor.name,
      quality: cleanEquip.armor.quality || 'Thường',
      effect: cleanEquip.armor.statsOrEffect !== '—' ? cleanEquip.armor.statsOrEffect : undefined,
      durability: cleanEquip.armor.durabilityOrStatus !== '—' ? cleanEquip.armor.durabilityOrStatus : undefined,
    };
  }
  if (!isEmptyEidolonEquipmentSlot(cleanEquip.accessory)) {
    loadout.accessory = {
      name: cleanEquip.accessory.name,
      quality: cleanEquip.accessory.quality || 'Thường',
      effect: cleanEquip.accessory.statsOrEffect !== '—' ? cleanEquip.accessory.statsOrEffect : undefined,
      durability: cleanEquip.accessory.durabilityOrStatus !== '—' ? cleanEquip.accessory.durabilityOrStatus : undefined,
    };
  }
  if (!isEmptyEidolonEquipmentSlot(cleanEquip.mount)) {
    loadout.mount = {
      name: cleanEquip.mount.name,
      quality: cleanEquip.mount.quality || 'Thường',
      effect: cleanEquip.mount.statsOrEffect !== '—' ? cleanEquip.mount.statsOrEffect : undefined,
      durability: cleanEquip.mount.durabilityOrStatus !== '—' ? cleanEquip.mount.durabilityOrStatus : undefined,
    };
  }

  // Top status bar counter (`snapshot.inventory`) counts ONLY actually worn/equipped items
  // (never backpack consumables/materials like Đá mài or Bánh mì). Full backpack remains in `eidolonVrmmo.inventory`.
  const equippedOnlyItems = EIDOLON_EQUIPMENT_SLOT_META.map((slotMeta) => {
    const slot = cleanEquip[slotMeta.key];
    if (isEmptyEidolonEquipmentSlot(slot)) return null;
    return {
      name: slot.name,
      category: slotMeta.label,
      quality: slot.quality || 'Thường',
      quantity: '1',
      effect: [slot.statsOrEffect, slot.durabilityOrStatus]
        .filter((s) => s && s !== '—')
        .join(' · '),
    };
  }).filter((item): item is NonNullable<typeof item> => Boolean(item));

  return {
    ...(baseSnapshot || {
      destiny: {},
      techniques: [],
      inventory: [],
      relations: [],
    }),
    destiny: {
      ...(baseSnapshot?.destiny || {}),
      name: displayName,
      title: `IGN: ${normalizedMeta.ign} · ${normalizedMeta.notorietyStatus}`,
      realm: `${normalizedMeta.currentClass} · Lv.${normalizedMeta.level} (${normalizedMeta.classTier})`,
      aptitude: `${normalizedMeta.classCategory}${normalizedMeta.isHiddenClass ? ' · Nghề Ẩn' : ''}`,
      fortune:
        baseSnapshot?.destiny?.fortune ||
        (normalizedMeta.isHiddenClass
          ? `Nghề Ẩn · Luck ${normalizedMeta.hiddenStats.Luck}`
          : `Fame ${normalizedMeta.hiddenStats.Fame} · Luck ${normalizedMeta.hiddenStats.Luck}`),
      bodyStatus: `Thể lực ${normalizedMeta.survival.stamina}% · Độ no ${normalizedMeta.survival.hunger}% · Mệt mỏi ${normalizedMeta.survival.fatigue}%`,
      faction: normalizedMeta.guildName,
      location: normalizedMeta.isLoggedIn
        ? formatEidolonHudRegionLine(normalizedMeta)
        : `${formatEidolonRealWorldContextTag(normalizedMeta)} (Đời thực)`,
    },
    vitals: {
      ...(baseSnapshot?.vitals || {}),
      hp: { current: normalizedMeta.survival.hp, max: normalizedMeta.survival.hpMax },
      qi: { current: normalizedMeta.survival.mp, max: normalizedMeta.survival.mpMax },
      condition: lockoutActive
        ? `Khóa acc 24h (${normalizedMeta.accountLockoutUntil})`
        : normalizedMeta.isLoggedIn
          ? `Online Royal Road · ${normalizedMeta.inGameTime}`
          : `Đời Thực 2026 · ${normalizedMeta.realDatetime}`,
      currency: `${normalizedMeta.cashBalance} | ${normalizedMeta.gold}`,
      reputation: `Fame ${normalizedMeta.hiddenStats.Fame} · Art ${normalizedMeta.hiddenStats.Art} · Lead ${normalizedMeta.hiddenStats.Leadership}`,
    },
    equipment: Object.keys(loadout).length > 0 ? loadout : undefined,
    techniques: normalizedMeta.skills.map((sk) => ({
      name: sk.name,
      category: sk.category || normalizedMeta.classCategory,
      mastery: `${sk.rank} (${sk.progress}%)`,
      description: sk.note || `Độ thành thạo ${sk.rank} · ${sk.progress}%`,
    })),
    inventory: equippedOnlyItems,
    relations: normalizedMeta.partyAndRelationships.map((rel) => {
      const cleanRole = dedupeRepeatedText(rel.role || rel.kind);
      const cleanStatus = dedupeRepeatedText(rel.status || '');
      const cleanNote = dedupeRepeatedText(rel.note || '');
      const statusNote =
        cleanNote &&
        cleanNote.toLowerCase() !== cleanStatus.toLowerCase() &&
        cleanNote.toLowerCase() !== cleanRole.toLowerCase()
          ? cleanNote
          : cleanStatus && cleanStatus.toLowerCase() !== cleanRole.toLowerCase()
            ? cleanStatus
            : '';
      return {
        name: rel.name,
        kind: rel.kind,
        realm: cleanRole,
        faction: cleanRole,
        attitude: cleanStatus || cleanRole,
        affinity: Math.max(0, Math.min(100, rel.affinity)),
        statusNote,
      };
    }),
    eidolonVrmmo: normalizedMeta,
  };
}

/**
 * Generates the top-of-System-Prompt immutable save-lock block for `eidolon_vrmmo`
 * so context, stats, EXP formula, party professions/levels, and 100% of saved proper nouns
 * NEVER drift across chapters (in main prose, HUD, `<mvu_state>`, AND `[AI Gợi Ý]` / `<lk_choices>`).
 */
export function buildEidolonImmutableSaveLockPromptBlock(
  meta?: MvuEidolonVrmmoMeta | null,
): string {
  if (!meta) return '';
  const clean = sanitizeEidolonVrmmoMeta(meta);
  const freePts = getEidolonFreeStatPoints(clean);
  const lockedEntities = getEidolonLockedEntities(clean);

  const realLocLine = [
    clean.realCity || clean.realCountry
      ? [clean.realCity, clean.realCountry].filter(Boolean).join(', ')
      : '',
    clean.realWorldLocation &&
    clean.realWorldLocation !== [clean.realCity, clean.realCountry].filter(Boolean).join(', ')
      ? `Vị trí hiện tại: ${clean.realWorldLocation}`
      : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const lockedEntityLines = lockedEntities.map(
    (ent) => `  + ${formatEidolonLockedEntityLine(ent)}`,
  );

  const partyRosterLines = clean.partyAndRelationships
    .filter((npc) => npc.kind === 'Tổ đội / Lính đánh thuê')
    .map((npc) => {
      const lv = extractLevelNumberFromText(`${npc.role || ''} ${npc.status || ''}`);
      const roleOnly = stripLevelFromRoleText(npc.role || '') || 'Đồng đội';
      const isOff = EIDOLON_OFFLINE_CUE_RE.test(`${npc.role || ''} ${npc.status || ''} ${npc.note || ''}`);
      const st =
        npc.status &&
        npc.status.toLowerCase() !== (npc.role || '').toLowerCase()
          ? ` · Trạng thái: ${npc.status}`
          : '';
      return `  + ${npc.name} [Tổ đội] · Nghề nghiệp BẤT BIẾN: ${roleOnly}${lv ? ` · Cấp độ KHÓA: Lv.${lv}` : ''}${isOff ? ' [ĐANG OFFLINE — CẤM TĂNG CẤP]' : ''} · Affinity: ${npc.affinity}${st}`;
    });

  const npcAndRealRosterLines = clean.partyAndRelationships
    .filter((npc) => npc.kind !== 'Tổ đội / Lính đánh thuê')
    .map((npc) => {
      const st =
        npc.status &&
        npc.status.toLowerCase() !== (npc.role || '').toLowerCase()
          ? ` · Trạng thái: ${npc.status}`
          : '';
      return `  + ${npc.name} [${npc.kind}] · Vai trò BẤT BIẾN: ${npc.role || 'Quen biết'} · Affinity: ${npc.affinity}${st}`;
    });

  const allProperNounNpcNames = Array.from(
    new Set(clean.partyAndRelationships.map((n) => n.name).filter(Boolean)),
  );
  const activeQuestNames = (clean.quests || [])
    .map((q) => (q.rank ? `[Hạng ${q.rank}] ${q.title}` : q.title))
    .filter(Boolean)
    .slice(0, 12);
  const equippedItemLabels = EIDOLON_EQUIPMENT_SLOT_META.map((slotMeta) => {
    const sl = clean.equipment?.[slotMeta.key];
    if (!sl || sl.isEmpty || !sl.name || sl.name === 'Trống') return '';
    return `${sl.name} [${normalizeQualityLabel(sl.quality)}]`;
  }).filter(Boolean);
  const inventoryItemLabels = (clean.inventory || [])
    .map((it) => {
      const qTag = it.quality ? ` [${normalizeQualityLabel(it.quality)}]` : '';
      return it.quantity > 1 ? `${it.quantity} ${it.name}${qTag}` : `${it.name}${qTag}`;
    })
    .filter(Boolean)
    .slice(0, 20);

  const lockedLocationName = formatEidolonHudRegionLine(clean) || clean.region || '(theo save)';

  return [
    '[TRẠNG THÁI BẤT BIẾN TỪ SAVE — KHÓA CỨNG TOÀN DIỆN CHẾ ĐỘ EIDOLON: ROYAL ROAD]',
    'ÁP DỤNG BẮT BUỘC CHO TOÀN BỘ CHÍNH VĂN, BẢNG HUD, <mvu_state> VÀ 4 DÒNG [AI GỢI Ý] (<lk_choices>) — TUYỆT ĐỐI CẤM TRÔI BỐI CẢNH, TÁCH 1 NGƯỜI THÀNH 2 NHÂN VẬT, ĐỔI NGHỀ ĐỒNG ĐỘI, QUÊN +5 ĐIỂM TỰ DO HAY HẠ PHẨM CHẤT VẬT PHẨM:',
    `- ĐỜI THỰC BẤT BIẾN: ${realLocLine || clean.realWorldLocation || '(giữ theo save)'}${clean.realProfession ? ` | Nghề nghiệp: ${clean.realProfession}` : ''}${clean.cashBalance ? ` | Tiền mặt: ${clean.cashBalance}` : ''}${clean.realWorldCompanions ? ` | Bạn đồng hành ngoài đời: ${clean.realWorldCompanions}` : ''} (CẤM tự đổi thành phố/nghề nghiệp/tiền mặt hoặc tự dịch chuyển về nhà riêng khi log out).`,
    `- NHÂN VẬT & ĐỊA ĐIỂM BẤT BIẾN: IGN: ${clean.ign || '(theo save)'} | Nghề hiện tại: ${clean.currentClass} (${clean.classTier} · ${clean.classCategory} — CHỈ đổi khi làm nhiệm vụ chuyển chức thật) | Địa khu / Làng KHÓA CỨNG: ${lockedLocationName}${clean.subLocation ? ` · Điểm dừng: ${clean.subLocation}` : ''}. TUYỆT ĐỐI CẤM tự đổi sang số làng khác nếu nhân vật chưa thực sự di chuyển.`,
    `- KHÓA CẤP ĐỘ, EXP & LUẬT THĂNG CẤP (+5 ĐIỂM TỰ DO): Hiện tại Lv.${clean.level} · EXP ${clean.exp}/${clean.expMax} · Điểm tự do: ${freePts}. CÔNG THỨC CỨNG: expMax = level * 100. MỖI KHI nhân vật chính hoặc đồng đội tăng 1 cấp độ (Lv.+1), BẮT BUỘC cộng thêm [+5 Điểm Tiềm Năng Tự Do] vào \`freeStatPoints\` trong \`<mvu_state>\` và hiển thị rõ \`Điểm tự do: X\` trên HUD — CẤM quên cộng, CẤM tự ý reset về 0 khi người chơi chưa phân bổ.`,
    `- KHÓA 5 CHỈ SỐ CƠ BẢN & 4 CHỈ SỐ ẨN (CẤM BỊA DEX/CON/CHA): STR ${clean.baseStats.STR} · AGI ${clean.baseStats.AGI} · VIT ${clean.baseStats.VIT} · INT ${clean.baseStats.INT} · WIS ${clean.baseStats.WIS} · Điểm tự do: ${freePts} | Fame ${clean.hiddenStats.Fame} · Art ${clean.hiddenStats.Art} · Luck ${clean.hiddenStats.Luck} · Lead ${clean.hiddenStats.Leadership}.`,
    '- LUẬT ĐỒNG BỘ PHẨM CHẤT VẬT PHẨM: Bất kỳ vũ khí, trang bị, vật phẩm nào xuất hiện trong lời văn truyện với phẩm chất nào (`Thường` / `Tốt` / `Hiếm` / `Cực Hiếm` / `Sử Thi` / `Truyền Thuyết` / `Thần Thoại`) thì trong `<mvu_state>` và thanh HUD BẮT BUỘC ghi đúng chính xác phẩm chất đó — TUYỆT ĐỐI KHÔNG tự hạ xuống `[Thường]`.',
    '- LUẬT GỘP THỰC THỂ (1 NGƯỜI = 1 BẢN GHI DUY NHẤT): Coi `Tên Thật` và `Nickname (IGN)` là CÙNG MỘT NGƯỜI DUY NHẤT (`Tên Thật [IGN: Nickname]`). TUYỆT ĐỐI KHÔNG tách 1 người thành 2 nhân vật khác nhau, KHÔNG tự đẩy IGN sang làng khác với tên thật, KHÔNG tự đổi giới tính hoặc nghề nghiệp đã xác lập.',
    ...(lockedEntityLines.length > 0
      ? [
          '- HỒ SƠ THỰC THỂ ĐỘNG ĐÃ KHÓA (`worldState.lockedEntities` — Tên Thật [IGN: Nickname] | Giới tính | Nghề nghiệp | Làng khởi đầu / Vị trí hiện tại | Trạng thái tổ đội):',
          ...lockedEntityLines,
        ]
      : []),
    ...(partyRosterLines.length > 0
      ? [
          '- KHÓA CỨNG TỔ ĐỘI (TÊN · NGHỀ NGHIỆP · CẤP ĐỘ — CẤM ĐỔI NGHỀ/VŨ KHÍ ĐẶC TRƯNG VÀ CẤM TĂNG CẤP NGƯỜI ĐANG OFFLINE HOẶC KHÔNG TRỰC TIẾP THAM CHIẾN):',
          ...partyRosterLines,
        ]
      : []),
    ...(npcAndRealRosterLines.length > 0
      ? [
          '- DANH BẠ NPC & QUAN HỆ ĐỜI THỰC ĐÃ LƯU (GIỮ NGUYÊN TÊN GỐC SẠCH, KHÔNG ĐỔI TÊN, KHÔNG NHÂN BẢN THẺ):',
          ...npcAndRealRosterLines,
        ]
      : []),
    `- KHÓA CỨNG 100% DANH TỪ RIÊNG TRONG SAVE:`,
    `  + Địa điểm/Làng chuẩn: ${clean.starterVillage || lockedLocationName}${clean.subLocation ? ` · ${clean.subLocation}` : ''}${clean.region ? ` · Đích đến: ${clean.region}` : ''}.`,
    ...(allProperNounNpcNames.length > 0
      ? [`  + Tên NPC & Nhân vật chuẩn (CẤM tự đổi tên sang tên lạ): ${allProperNounNpcNames.join(', ')}.`]
      : []),
    '  + CẤM LẶP TÊN KHUÔN MẪU SÁO RỖNG: Tuyệt đối KHÔNG dùng lại dàn tên khuôn mẫu lặp đi lặp lại kiểu Kaelen, Dante, Sera, Elara, Lyra, Kael, Vance, Thorne, Valen, Aria (nếu người chơi không tự chỉ định). Ưu tiên tên đã có trong lorebook, hồ sơ, save hoặc lượt dẫn; nếu thực sự cần tạo nhân vật phụ mới chưa có tên, đặt tên đa dạng tự nhiên đúng bối cảnh/phe phái của riêng ván này.',
    ...(activeQuestNames.length > 0
      ? [`  + Nhiệm vụ đang giữ nguyên tên: ${activeQuestNames.join(' | ')}.`]
      : []),
    ...(equippedItemLabels.length > 0
      ? [`  + Trang bị đang mặc (GIỮ ĐÚNG PHẨM CHẤT): ${equippedItemLabels.join(', ')}.`]
      : []),
    ...(inventoryItemLabels.length > 0
      ? [`  + Túi đồ hiện có (GIỮ ĐÚNG PHẨM CHẤT): ${inventoryItemLabels.join(', ')}.`]
      : []),
    '- QUY TẮC XUẤT HUD VĂN BẢN THUẦN: TUYỆT ĐỐI KHÔNG dùng dấu backtick (`) bọc quanh con số hay chỉ số. Trên dòng `👥 Tổ đội / NPC`, phân tách từng người bằng `·` hoặc `;`, giữ tên gốc sạch KHÔNG gắn trạng thái vào tên chính, KHÔNG để ngoặc đơn mở thiếu đóng `(`, KHÔNG dùng nhãn nhóm làm tên NPC.',
  ].join('\n');
}

/**
 * Compact proper-noun, party-profession, and level lock specifically injected into
 * `<lk_choices>` and the standalone `[AI Gợi Ý]` 4-option generator for `eidolon_vrmmo`.
 */
export function buildEidolonChoicesProperNounLockBlock(
  meta?: MvuEidolonVrmmoMeta | null,
  messageHistory?: EidolonHistoryTurnLike[],
  mcDisplayName?: string,
): string {
  return buildEidolonPostHistoryAnchorBlock(meta, messageHistory, mcDisplayName);
}

/**
 * Dynamic Post-History Immutable Anchor shared across BOTH main story generation AND `[AI Gợi Ý]`
 * 4-choice generation for `eidolon_vrmmo` campaigns.
 * Driven 100% by `worldState.lockedEntities`, current stats (`Điểm tự do: X`), exact item rarities,
 * and active inventory/quests — ZERO hardcoded legacy save data.
 */
export function buildEidolonPostHistoryAnchorBlock(
  meta?: MvuEidolonVrmmoMeta | null,
  messageHistory?: EidolonHistoryTurnLike[],
  mcDisplayName?: string,
): string {
  if (!meta) return '';
  const clean = sanitizeEidolonVrmmoMeta(meta, messageHistory, mcDisplayName);
  const lockedEntities = getEidolonLockedEntities(clean);
  const freePts = getEidolonFreeStatPoints(clean);

  const lockedVillage =
    clean.starterVillage ||
    formatEidolonHudRegionLine(clean) ||
    clean.region ||
    '(theo save)';
  const mcLabel = buildMergedEntityLabel(mcDisplayName || '', clean.ign || '') || 'Nhân vật chính';
  const mainWeapon =
    clean.equipment?.mainHand && !clean.equipment.mainHand.isEmpty
      ? `${clean.equipment.mainHand.name} [${normalizeQualityLabel(clean.equipment.mainHand.quality)}]`
      : '';
  const mcWeaponAndClass = [clean.currentClass, clean.classTier, mainWeapon]
    .filter(Boolean)
    .join(' · ');

  const lockedEntityRows = lockedEntities.map(
    (ent) => `  * ${formatEidolonLockedEntityLine(ent)}`,
  );

  const realCompanionsLine = [
    clean.realWorldLocation ? `Vị trí đời thực: ${clean.realWorldLocation}` : '',
    clean.realWorldCompanions ? `Cùng: ${clean.realWorldCompanions}` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const activeQuests = (clean.quests || [])
    .map((q) => (q.rank ? `[Hạng ${q.rank}] ${q.title}` : q.title))
    .filter(Boolean)
    .slice(0, 8);
  const equippedItems = EIDOLON_EQUIPMENT_SLOT_META.map((slotMeta) => {
    const sl = clean.equipment?.[slotMeta.key];
    if (!sl || sl.isEmpty || !sl.name || sl.name === 'Trống') return '';
    return `${slotMeta.shortLabel}: ${sl.name} [${normalizeQualityLabel(sl.quality)}]`;
  }).filter(Boolean);
  const keyItems = (clean.inventory || [])
    .map((it) => {
      const qTag = it.quality ? ` [${normalizeQualityLabel(it.quality)}]` : '';
      return it.quantity > 1 ? `${it.quantity} ${it.name}${qTag}` : `${it.name}${qTag}`;
    })
    .filter(Boolean)
    .slice(0, 14);

  return [
    '[HỒ SƠ BẤT BIẾN — ĐỌC BẮT BUỘC]',
    `- Địa danh & Làng gốc hiện tại: ${lockedVillage}${clean.subLocation ? ` · ${clean.subLocation}` : ''}${clean.region && !lockedVillage.includes(clean.region) ? ` (Đích đến sau Lv.10: ${clean.region})` : ''} — CẤM tự đổi sang số làng khác nếu nhân vật chưa thực sự di chuyển.${realCompanionsLine ? ` | ${realCompanionsLine}.` : ''}`,
    `- Nhân vật chính: [${mcLabel} | ${clean.inGameGender || 'Nam'} | ${mcWeaponAndClass} | Lv.${clean.level} (EXP ${clean.exp}/${clean.expMax}, expMax = Lv*100) | STR ${clean.baseStats.STR} · AGI ${clean.baseStats.AGI} · VIT ${clean.baseStats.VIT} · INT ${clean.baseStats.INT} · WIS ${clean.baseStats.WIS} | Điểm tự do: ${freePts} | ${clean.isLoggedIn ? 'Đang Online Trong Game' : 'Đang Ở Ngoài Đời Thực'}]`,
    ...(lockedEntityRows.length > 0
      ? [
          '- Bảng Thực Thể Đã Khóa (`worldState.lockedEntities` — 1 Người = 1 Bản Ghi: Tên Thật [IGN: Nickname] | Giới tính | Nghề nghiệp | Làng khởi đầu / Vị trí hiện tại | Trạng thái tổ đội):',
          ...lockedEntityRows,
        ]
      : []),
    ...(equippedItems.length > 0
      ? [`- Trang bị đang mặc (GIỮ ĐÚNG PHẨM CHẤT, CẤM HẠ XUỐNG [Thường]): ${equippedItems.join(' · ')}.`]
      : []),
    ...(activeQuests.length > 0
      ? [`- Nhiệm vụ đang kích hoạt: ${activeQuests.join(' | ')}.`]
      : []),
    ...(keyItems.length > 0
      ? [`- Túi đồ hiện có (GIỮ ĐÚNG PHẨM CHẤT): ${keyItems.join(', ')}.`]
      : []),
    '- LUẬT SẮT BẤT BIẾN:',
    '  1) 1 NGƯỜI = 1 BẢN GHI DUY NHẤT: Coi Tên Thật và Nickname (IGN) là CÙNG MỘT NGƯỜI — TUYỆT ĐỐI KHÔNG tách thành 2 nhân vật, KHÔNG tự đẩy IGN sang làng khác với tên thật, KHÔNG tự đổi giới tính/nghề nghiệp, KHÔNG tăng Lv. cho đồng đội đang Offline.',
    '  2) ĐẶT NICKNAME (IGN) TỰ DO THEO LOREBOOK & KHÔNG ẨN DANH: Từng nhân vật/NPC tự do đặt IGN khớp tính cách, xuất thân và lorebook riêng (TUYỆT ĐỐI không tự bịa nickname thuần Việt cho người nước ngoài trừ khi là người Việt hoặc người chơi tự nhập). Bạn bè quen ngoài đời hoặc đi chung tổ đội biết rõ Tên Thật và IGN của nhau — KHÔNG tự bày trò ẩn danh giấu tên hay chia tách.',
    '  3) LUẬT THĂNG CẤP (+5 ĐIỂM TỰ DO): Mỗi khi lên 1 cấp (Lv.+1), BẮT BUỘC cộng thêm [+5 Điểm Tiềm Năng Tự Do] vào `freeStatPoints` (hiển thị rõ `Điểm tự do: X`) — CẤM quên cộng hoặc tự ý reset về 0 khi chưa phân bổ.',
    '  4) LUẬT ĐỒNG BỘ PHẨM CHẤT VẬT PHẨM: Mọi trang bị/vũ khí/vật phẩm xuất hiện trong truyện với phẩm chất nào (`Thường` / `Tốt` / `Hiếm` / `Cực Hiếm` / `Sử Thi` / `Truyền Thuyết`) thì HUD và `<mvu_state>` BẮT BUỘC ghi đúng chính xác phẩm chất đó, tuyệt đối không hạ xuống `[Thường]`.',
    '  5) BẮT BUỘC XUẤT KHỐI [Thế giới song song] NGAY SAU BẢNG HUD + ĐẶT ĐÚNG TIẾNG LÒNG: Đặt từng khối Tiếng lòng đúng ngay nhịp cảnh/câu thoại trong thân bài (CẤM gom dồn xuống cuối trang). Ở cuối mỗi lượt ngay SAU khi cập nhật bảng HUD trạng thái, xuất riêng khối `[Thế giới song song]` gồm **2–4 gạch đầu dòng súc tích** về diễn biến bên ngoài / đồng đạo / sự kiện song song với MC (chỉ dùng nhân vật có căn cứ từ lorebook/hồ sơ/save/lượt truyện, kèm tóm tắt ngắn gọn tiến độ Main nếu chính văn đang cắt cảnh sang góc nhìn khác) — tách biệt ngoài HUD, TUYỆT ĐỐI KHÔNG tự thêm 3 hay 5 người nổi tiếng ngẫu nhiên ngoài lore/hồ sơ/lượt dẫn, và TUYỆT ĐỐI KHÔNG đưa nhân vật chỉ xuất hiện ngoài sân khấu trong `[Thế giới song song]` / `<wave_parallel>` vào `partyAndRelationships` hay `worldState.lockedEntities`.',
    '  6) CẤM TÊN KHUÔN MẪU LẶP LẠI & CẤM GHÉP TÊN NGHỆ SĨ/DIỄN VIÊN GIẢ: TUYỆT ĐỐI CẤM dùng lại dàn tên khuôn mẫu sáo rỗng (`Kaelen`, `Dante`, `Sera`, `Elara`, `Lyra`, `Kael`, `Vance`, `Thorne`, `Valen`, `Aria`...) và TUYỆT ĐỐI CẤM tự ghép tên nghe giống người thật Hàn/Trung/Âu Mỹ (như kiểu "Bae Jin-woo" hay tên ghép ngẫu nhiên tương tự) rồi bịa mác "diễn viên thực lực / ngôi sao nổi tiếng / idol hàng đầu". Chỉ gọi đúng tên nghệ sĩ/nhân vật/NPC có trong lorebook, hồ sơ, bảng thực thể, save kế thừa, prompt hoặc lượt dẫn của người chơi; nếu chưa có nhân vật cụ thể cho vị trí đó, dùng vai trò/chức danh chung đúng ngữ cảnh (như "đạo diễn", "nhà sản xuất", "đại diện ekip") thay vì bịa tên giả.',
    '  7) CHỐNG HẠ THẤP VỊ THẾ & TÀI LỰC IDOL/NGHỆ SĨ (CHÍNH VĂN · TIẾNG LÒNG · THẾ GIỚI SONG SONG): Luôn tôn trọng đúng mốc thời gian, danh tiếng, tài lực và tầm vóc thực tế của các nghệ sĩ/idol/nhân vật showbiz trong bối cảnh — TUYỆT ĐỐI KHÔNG tự hạ xuống mô-típ idol nghèo túng, thiếu thốn lặt vặt hay chật vật vô lý. Giữ nhất quán 100% giữa đời thực, chính văn, `Tiếng lòng` và `Thế giới song song`, giữ đúng xưng hô thân cận.',
  ].join('\n');
}

// ============================================================================
// [Thế giới song song] — RESTORED PARALLEL WORLD EXTRACTION & ISOLATION
// ============================================================================

const EIDOLON_PARALLEL_XML_RE =
  /<(?:wave_parallel|parallel_world|parallel-world|lk_parallel)\b[^>]*>[\s\S]*?(?:<\/(?:wave_parallel|parallel_world|parallel-world|lk_parallel)\s*>|$)/gi;

const EIDOLON_PARALLEL_MARKDOWN_SECTION_RE =
  /(?:^|\n)[ \t]*(?:🌐\s*)?(?:\*\*|#{1,4}\s*)?\[(?:Thế\s*giới\s*song\s*song|Sổ\s*tuyến\s*ẩn)\](?:\*\*)?[^\n]*\n[\s\S]*?(?=\n(?:🎮\s*\[EIDOLON|⛰️\s*\[THÁI\s*SƠ|<mvu_state\b|<UpdateVariable\b|<lk_choices\b|━━━)|$)/gi;

/**
 * Strips `<wave_parallel>` / `<parallel_world>` / `<lk_parallel>` and standalone
 * `[Thế giới song song]` sections so entity locking, party recovery, and post-turn
 * loot/level validation NEVER pull off-stage characters into MC or party records.
 */
export function stripEidolonParallelWorldBlocks(text: string): string {
  if (!text) return '';
  return String(text)
    .replace(EIDOLON_PARALLEL_XML_RE, '\n')
    .replace(EIDOLON_PARALLEL_MARKDOWN_SECTION_RE, '\n');
}

/**
 * Extracts raw text inside `<wave_parallel>` / `<parallel_world>` / `<lk_parallel>`
 * or standalone `[Thế giới song song]` section from a single turn.
 */
export function extractEidolonParallelWorldText(rawText: string): string {
  if (!rawText) return '';
  const parts: string[] = [];
  const xmlRe = new RegExp(EIDOLON_PARALLEL_XML_RE.source, 'gi');
  let m: RegExpExecArray | null;
  while ((m = xmlRe.exec(rawText)) !== null) {
    parts.push(m[0]);
  }
  const mdRe = new RegExp(EIDOLON_PARALLEL_MARKDOWN_SECTION_RE.source, 'gi');
  while ((m = mdRe.exec(rawText)) !== null) {
    parts.push(m[0]);
  }
  return parts.join('\n').trim();
}

/**
 * Parses celebrity real names (and parenthesized IGNs) from bullet lines like:
 * `- **Taylor Swift (CatLady13)**: ...` or `- Lionel Messi (LaPulga10): ...`
 */
function extractParallelWorldCelebrityNames(parallelText: string): string[] {
  if (!parallelText) return [];
  const found: string[] = [];
  const seen = new Set<string>();
  const pushName = (raw: string) => {
    const clean = raw
      .replace(/^[\s*"'“”«»\-–—•●▪︎]+|[\s*"'“”«»\-–—•●▪︎:：]+$/g, '')
      .trim();
    if (!clean || clean.length < 2 || clean.length > 48) return;
    const key = normalizeEidolonEntityKey(clean);
    if (!key || seen.has(key)) return;
    seen.add(key);
    found.push(clean);
  };

  const lines = parallelText.split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    // Match bullet `- **Real Name (IGN)**: ...` or `- Real Name (IGN): ...`
    const bulletMatch = line.match(
      /^(?:[-*•●▪︎]|\d+[.)])\s*(?:\*\*)?([^(*:\n]{2,44}?)(?:\s*\(([^)\n]{2,36})\))?(?:\*\*)?\s*[:：]/,
    );
    if (bulletMatch) {
      pushName(bulletMatch[1]);
      if (bulletMatch[2]) {
        const ignClean = bulletMatch[2].replace(/^(?:IGN|Nickname)\s*[:：]\s*/i, '').trim();
        pushName(ignClean);
      }
    }
  }
  return found;
}

/**
 * Builds the restored `[Thế giới song song]` (`<wave_parallel>`) prompt directive:
 * - Grounded in lorebook, character profile, inherited save, or active story context (NO random 3/5 celebrities).
 * - Summarizes Main's autonomous progress from the previous turn whenever the main prose cuts to another character/POV.
 * - Strictly isolates off-stage `<wave_parallel>` characters from `partyAndRelationships` and `worldState.lockedEntities`.
 */
export function buildEidolonParallelWorldTickerPromptBlock(options: {
  meta?: MvuEidolonVrmmoMeta | null;
  messageHistory?: EidolonHistoryTurnLike[];
  mcDisplayName?: string;
  extraExcludedNames?: string[];
  turnIndex?: number;
}): string {
  const { meta, mcDisplayName = '' } = options;
  const mcLabel = (mcDisplayName || 'Nhân vật chính').trim();
  const timelineAnchorText = [meta?.realDatetime, meta?.inGameTime]
    .map((s) => (s || '').trim())
    .filter(Boolean)
    .join(' · ');

  return [
    '[BẮT BUỘC KHỐI THẾ GIỚI SONG SONG NGAY SAU BẢNG HUD CUỐI MỖI LƯỢT]',
    '- VỊ TRÍ & CẤU TRÚC SÚC TÍCH (2–4 GẠCH ĐẦU DÒNG): Ở cuối mỗi lượt phản hồi, **NGAY SAU khi cập nhật xong bảng HUD trạng thái** (tách riêng bên ngoài khung HUD, trước `<mvu_state>` và `<lk_choices>`), AI BẮT BUỘC phải xuất khối `[Thế giới song song]` (có thể đặt tiêu đề `[Thế giới song song]` hoặc bọc trong `<wave_parallel>...</wave_parallel>`) gồm **2–4 gạch đầu dòng súc tích** về diễn biến bên ngoài / đồng đạo / sự kiện song song với MC.',
    '- CHỈ DÙNG NHÂN VẬT CÓ CĂN CỨ: Chỉ cập nhật đồng thời gian các nhân vật/tuyến có căn cứ từ lorebook, hồ sơ, save kế thừa hoặc mạch truyện hiện tại (tách rõ địa điểm & thời điểm) — TUYỆT ĐỐI KHÔNG tự thêm 3 hay 5 người nổi tiếng ngẫu nhiên ngoài lore/hồ sơ/lượt dẫn.',
    `- TÓM TẮT TIẾN ĐỘ MAIN KHI CẮT CẢNH: Nếu chính văn lượt này đang cắt cảnh/chuyển góc nhìn sang nhân vật khác, BẮT BUỘC có 1 gạch đầu dòng \`**${mcLabel}｜[Địa điểm của ${mcLabel}]｜Đồng thời gian**: ...\` tóm tắt ngắn gọn kết quả ${mcLabel} vừa tự tiếp nối từ đúng tiến độ trang trước.`,
    '- CÔ LẬP KHỎI MVU & ĐÚNG VỊ THẾ: KHÔNG đưa nhân vật chỉ xuất hiện ở `[Thế giới song song]` / `<wave_parallel>` vào `partyAndRelationships` hay `worldState.lockedEntities`; không kéo Main vào khung cảnh của NPC lạ; giữ đúng danh tiếng/tài lực thực tế của nghệ sĩ/idol/nhân vật showbiz' +
      (timelineAnchorText ? ` (${timelineAnchorText})` : '') +
      ', không ghép tên nghệ sĩ giả hay dùng tên khuôn mẫu (`Kaelen, Dante, Sera...`).',
  ].join('\n');
}

/**
 * Computes whether the Royal Road account is currently locked (24h death lockout)
 * by comparing accountLockoutUntil against realDatetime (in-story clock) + optional live elapsed seconds.
 */
export function computeEidolonLockoutState(
  realDatetime: string,
  accountLockoutUntil: string,
  liveTickSeconds = 0,
): {
  isLocked: boolean;
  remainingMs: number;
  countdownLabel: string;
  untilText: string;
} {
  const raw = (accountLockoutUntil || '').trim();
  const lower = raw.toLowerCase();
  if (!raw || lower.includes('sẵn sàng') || lower === 'none' || lower === 'không') {
    return {
      isLocked: false,
      remainingMs: 0,
      countdownLabel: 'Sẵn sàng đăng nhập',
      untilText: 'Sẵn sàng đăng nhập',
    };
  }

  const parseDateLike = (str: string): number | null => {
    // Match YYYY-MM-DD ... HH:mm(:ss)
    const m1 = str.match(/(\d{4})-(\d{1,2})-(\d{1,2})[^\d]*(\d{1,2}):(\d{2})(?::(\d{2}))?/);
    if (m1) {
      return Date.UTC(
        Number(m1[1]),
        Number(m1[2]) - 1,
        Number(m1[3]),
        Number(m1[4]),
        Number(m1[5]),
        Number(m1[6] || 0),
      );
    }
    // Match DD/MM/YYYY ... HH:mm
    const m2 = str.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})[^\d]*(\d{1,2}):(\d{2})/);
    if (m2) {
      return Date.UTC(
        Number(m2[3]),
        Number(m2[2]) - 1,
        Number(m2[1]),
        Number(m2[4]),
        Number(m2[5]),
        0,
      );
    }
    return null;
  };

  const untilTs = parseDateLike(raw);
  const nowStoryTs = parseDateLike(realDatetime || '');

  if (untilTs !== null && nowStoryTs !== null) {
    const remainingMs = Math.max(0, untilTs - nowStoryTs - liveTickSeconds * 1000);
    if (remainingMs <= 0) {
      return {
        isLocked: false,
        remainingMs: 0,
        countdownLabel: 'Đã hết thời gian khóa 24h',
        untilText: raw,
      };
    }
    const totalSec = Math.floor(remainingMs / 1000);
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return {
      isLocked: true,
      remainingMs,
      countdownLabel: `${pad(hrs)}:${pad(mins)}:${pad(secs)}`,
      untilText: raw,
    };
  }

  // Fallback: explicit "khóa" text without parseable timestamps -> show 24h lock state
  const mentionsLock =
    lower.includes('khóa') || lower.includes('lock') || lower.includes('24h') || lower.includes('tử vong');
  if (mentionsLock) {
    const fallbackMs = Math.max(0, 24 * 3600 * 1000 - liveTickSeconds * 1000);
    const totalSec = Math.floor(fallbackMs / 1000);
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return {
      isLocked: fallbackMs > 0,
      remainingMs: fallbackMs,
      countdownLabel: `${pad(hrs)}:${pad(mins)}:${pad(secs)}`,
      untilText: raw,
    };
  }

  return {
    isLocked: false,
    remainingMs: 0,
    countdownLabel: 'Sẵn sàng đăng nhập',
    untilText: raw,
  };
}

export function buildEidolonVrmmoProfilePromptBlock(
  profileInput?: Partial<EidolonVrmmoProfile>,
  openingScenarioOrOverride?: string,
): string {
  const p = normalizeEidolonVrmmoProfile(profileInput);
  const cls = getEidolonClassById(p.starterClassId);
  const reg = getEidolonRegionById(p.starterRegionId);
  const isSixMonths = p.startTimeline === 'six_months';
  const startLevel = isSixMonths
    ? clampEidolonStartingLevel(p.startingLevel, 'six_months')
    : 1;
  const startingGoldInfo = computeEidolonStartingGoldForLevel({
    level: startLevel,
    isSixMonths,
    overrideText: openingScenarioOrOverride,
  });
  const hiddenCls = isSixMonths
    ? getEidolonHiddenClassById(p.selectedHiddenClassId)
    : undefined;
  const classTier = resolveEidolonClassTierForLevel(startLevel);
  const tierIdx = resolveTierIndexForLevel(startLevel);
  const effectiveIsProd = hiddenCls ? hiddenCls.isProductionOrArt : cls.isProductionOrArt;
  const effectiveCategory = hiddenCls ? hiddenCls.category : cls.category;
  const effectiveEvolutionPath = hiddenCls ? hiddenCls.evolutionPath : cls.evolutionPath;
  const currentTierTitle = hiddenCls
    ? hiddenCls.tiers[tierIdx] || hiddenCls.tiers[0]
    : resolveTierNameFromEvolutionPath(cls.evolutionPath, startLevel) || cls.tier1Name;
  const hasGraduatedStarter = isSixMonths && startLevel >= 10;
  const startingHiddenStatsInfo = computeEidolonStartingHiddenStats({
    level: startLevel,
    isSixMonths,
    isProductionOrArt: effectiveIsProd,
    classCategory: effectiveCategory,
    isHiddenClass: Boolean(hiddenCls),
    guildName: p.guildName,
    guildScale: p.guildScale,
    realProfession: p.realProfession,
    overrideText: openingScenarioOrOverride,
  });
  const initHs = startingHiddenStatsInfo.hiddenStats;

  const prodWarning = effectiveIsProd
    ? `\n- LƯU Ý CÂN BẰNG NGHỀ SẢN XUẤT & NGHỆ THUẬT (BẮT BUỘC): Nghề ${hiddenCls ? hiddenCls.name : cls.name} có HP/Phòng thủ thấp hơn hẳn lớp chiến đấu; tác phẩm/món ăn/vật phẩm chế tác CHỈ mang hiệu ứng hỗ trợ tạm thời (hồi thể lực, tăng tinh thần, buff nhẹ vài giờ — CẤM buff vĩnh viễn hay thay thế vũ khí chiến đấu). Khi ra khỏi vùng an toàn bắt buộc phải lập Party hoặc thuê lính đánh thuê.`
    : '';

  const hiddenDrawbackLine = hiddenCls
    ? `- NGHỀ ẨN ĐANG SỞ HỮU (${classTier} · Lv.${startLevel}): ${hiddenCls.name} → Danh hiệu bậc hiện tại: ${currentTierTitle} (Nhóm: ${effectiveCategory} · Nguồn gốc: ${hiddenCls.baseOrigin} · Lộ trình 4 bậc: ${effectiveEvolutionPath}). Năng lực đặc thù: ${hiddenCls.ability} | NHƯỢC ĐIỂM CÂN BẰNG BẮT BUỘC (KHÔNG ĐƯỢC BỎ QUA): ${hiddenCls.drawback} — tuyệt đối KHÔNG tạo hào quang bất tử hay bỏ qua hao mòn/hậu quả thực tế.`
    : `- Nghề nghiệp (${classTier} · Lv.${startLevel}): ${cls.name} → Danh hiệu bậc hiện tại: ${currentTierTitle} (Nhóm: ${effectiveCategory} · Lộ trình 4 bậc: ${effectiveEvolutionPath}).`;

  const timelineBlock = isSixMonths
    ? `- MỐC THỜI GIAN KHỞI ĐẦU: **+6 Tháng Sau Mở Server** (Tháng 12/2026 đời thực · ~18 tháng thời gian Versailles x3). Cục diện đã bước vào thời kỳ **Thánh Chiến & Công Hội Chiến Tranh quy mô vài nghìn thành viên**: các Đại Công Hội đã định hình lãnh địa, sở hữu bất động sản trụ sở 500–1.000 Vàng, vận hành quân đoàn tác chiến, hậu cần và tuyến giao thương giữa 8 Địa khu — nhưng vẫn bị siết **chống lạm phát nghiêm ngặt** (1 người 1 tài khoản, cấm acc clone/bot, sàn RMT từ 10 Vàng trở lên). Các **Tập Đoàn Giải Trí & Truyền Thông** cũng đã đầu tư sân khấu/không gian sự kiện an toàn có kiểm soát để nghệ sĩ, idol, rapper, tuyển thủ giao lưu fan trong thế giới ảo mà không bào mòn lịch trình ngoài đời.`
    : `- MỐC THỜI GIAN KHỞI ĐẦU: **Mở Server (Ngày 1)** (15/06/2026 đời thực · Ngày 1 Lục địa Versailles).`;

  const locationLine = hasGraduatedStarter
    ? `- Lãnh Địa / Địa Khu Xuất Phát Ngay (Đã vượt Làng Tân Thủ · Lv.${startLevel}): ${reg.name} (${reg.levelRange} · Vị trí: ${reg.subLocation}).`
    : `- Làng Tân Thủ Xuất Phát (Lv.1–Lv.9): ${p.starterVillageName} (1 trong 1.000 Làng Tân Thủ vùng biên giới do AI Versailles phân bổ chống quá tải ngày mở server). Chỉ khi đạt Lv.10 và vượt qua khảo hạch của Trưởng Làng mới được mở cổng dịch chuyển bước vào Địa khu Đại Lục đã chọn: ${reg.name} (${reg.levelRange}).`;

  const guildLine = isSixMonths
    ? p.guildName
      ? (() => {
          const scaleText = p.guildScale || '';
          const isMajorPower =
            /\b[1-9]\d{3,}\b|\b\d+[.,]\d+\s*(?:k|nghìn|ngàn)|vài\s*nghìn|hàng\s*nghìn|đại\s*công\s*hội|siêu\s*công\s*hội|liên\s*minh|lãnh\s*địa|chiếm\s*lĩnh|địa\s*khu|hỏa\s*sơn|thánh\s*chiến|quân\s*đoàn/i.test(
              scaleText,
            ) || !scaleText;
          return [
            `- CÔNG HỘI TRỰC THUỘC (+6 THÁNG): **${p.guildName}**${scaleText ? ` — Quy mô & định hướng: ${scaleText}` : ''} (Địa bàn trọng điểm: ${reg.name}).`,
            isMajorPower
              ? `  • KHÓA VỊ THẾ THẾ LỰC HÀNG ĐẦU & PHÂN TẦNG HOẠT ĐỘNG (BẮT BUỘC): **${p.guildName}** là một thế lực mạnh có tầm ảnh hưởng thực chất tại ${reg.shortName} và Lục địa Versailles — TUYỆT ĐỐI KHÔNG viết theo lối "công hội mới nhú", "đội ngũ lặt vặt thiếu người" hay ép thủ lĩnh/nhân vật nòng cốt tự đi chạy việc giao thương, gom vật tư hay sai vặt cấp thấp khi đã có hệ thống chỉ huy, đội trưởng phân đoàn và cấp dưới chuyên trách.`
              : `  • TỔ CHỨC CÔNG HỘI PHÂN TẦNG: Tôn trọng đúng quy mô đã khai báo của **${p.guildName}**; các việc hậu cần/giao thương thường nhật do bộ phận phụ trách đảm nhiệm, không hạ thấp tầm vóc tổ chức vô lý.`,
            `  • CƠ CẤU LỰC LƯỢNG CHUYÊN TRÁCH: Vận hành rõ các mảng: (1) Đoàn Chiến chủ lực; (2) Đội Canh Giữ Bãi Farm & Mỏ Tài Nguyên chiến lược; (3) Đội Đánh Hầm Ngục / Raid Boss săn trang bị và nguyên liệu hiếm; (4) Lực Lượng PK & Tranh Chấp Lãnh Địa; (5) Ban Hậu Cần, Rèn Đúc & Quản Lý nội bộ. Ưu tiên gọi đúng tên các nhân vật đồng hành/cùng điều hành (như Lisa, các thành viên BLACKPINK, dàn điều hành hoặc nhân vật trong save kế thừa) và các công hội/phe phái cùng công ty, cùng hệ thống hoặc có liên kết thực tế theo ngữ cảnh — TUYỆT ĐỐI KHÔNG tự bịa bừa tên công hội đối địch vô nghĩa khi người chơi chưa yêu cầu.`,
            `  • CÂN BẰNG THỰC TẾ: Mọi trận PK, giữ bãi, công thành hay Raid Boss đều phải có chiến thuật, tổn thất nhân lực, hao mòn độ bền trang bị, chi phí duy trì trụ sở/lãnh địa, kỷ luật 1 người 1 tài khoản chống lạm phát và án phạt khóa đăng nhập 24 giờ thực khi tử vong.`,
          ].join('\n');
        })()
      : `- Công Hội (+6 Tháng): Độc lập / Tự do (chưa gia nhập công hội nào — có thể tự do tác chiến lẻ, lập Party hoặc tương tác với các công hội/phe phái có liên kết thực tế theo bối cảnh).`
    : '';

  const starterGearBlock = (() => {
    if (!isSixMonths || startLevel < 10) return '';
    const gear = buildEidolonEquipmentForLevel({
      cls,
      hiddenCls,
      level: startLevel,
      isSixMonths,
      region: reg,
    });
    const formatSlot = (label: string, slot: EidolonEquipmentSlotItem) => {
      if (!slot || slot.isEmpty || slot.name === 'Trống') return `${label}: Trống`;
      return `${label}: ${slot.name} [${slot.quality}] (${slot.statsOrEffect} · ${slot.durabilityOrStatus})`;
    };
    return [
      `- Bộ Trang Bị Khởi Đầu Đồng Bộ Theo Lv.${startLevel} (Giữ đúng phẩm chất, chỉ số & độ bền trong chính văn và <mvu_state>, KHÔNG tự ý nâng lên Truyền Thuyết hay hạ xuống Thường):`,
      `  • ${formatSlot('Vũ khí chính', gear.mainHand)}`,
      `  • ${formatSlot('Vũ khí phụ', gear.offHand)}`,
      `  • ${formatSlot('Giáp/Trang phục', gear.armor)}`,
      `  • ${formatSlot('Áo choàng', gear.cloak)}`,
      `  • ${formatSlot('Phụ kiện', gear.accessory)}`,
      `  • ${formatSlot('Tọa kỵ/Thuyền', gear.mount)}`,
    ].join('\n');
  })();

  const customSkillsBlock = (() => {
    const fallbackRank: EidolonSkillRank =
      startLevel >= 70 ? 'Cao cấp' : startLevel >= 30 ? 'Trung cấp' : 'Sơ cấp';
    const fallbackProgress = startLevel >= 70 ? 45 : startLevel >= 30 ? 35 : 5;
    const parsedCustom = parseEidolonCustomSkillsInput(
      p.customStarterSkills,
      fallbackRank,
      fallbackProgress,
      effectiveCategory,
    );
    if (parsedCustom.length === 0) return '';
    const formatted = parsedCustom
      .map(
        (sk) =>
          `${sk.name} [${sk.rank} · ${sk.progress}%]${sk.note ? ` (${sk.note})` : ''}`,
      )
      .join(' ; ');
    return `- Kỹ Năng Khởi Đầu / Kế Thừa Do Người Chơi Thiết Lập (Đã đồng bộ sẵn vào HUD & <mvu_state> cùng kỹ năng mặc định của nghề): ${formatted}. (Quy tắc cân bằng bắt buộc: mọi kỹ năng đều chịu đầy đủ tiêu hao MP/Thể lực, hồi chiêu, độ thành thạo Mastery thực tế và KHÔNG được xóa bỏ nhược điểm nghề hay phá vỡ giới hạn thế giới).`;
  })();

  const companionAndPronounRule = [
    `- QUY TẮC NHÂN VẬT/NPC ĐÚNG LORE, ĐỒNG HÀNH & CẤM CHẾ BỪA LÀM LOÃNG TRUYỆN (BẮT BUỘC):`,
    `  • Ưu tiên tuyệt đối các nhân vật, nghệ sĩ, dàn điều hành công hội, tập đoàn giải trí/truyền thông, phe phái liên kết và NPC ĐÃ CÓ TRONG LOREBOOK, HỒ SƠ NHÂN VẬT HOẶC SAVE KẾ THỪA (như Lisa, các thành viên BLACKPINK — Jisoo, Jennie, Rosé — dàn điều hành/đồng đội cũ, các hãng HYBE/YG/SM/JYP/UMG/Live Nation, các vương quốc/tộc NPC bản địa như Rosenheim, Khazad, Sylvana, Thành Bang Ốc Đảo). Gọi đúng tên thật/IGN và vai trò thực tế của họ.`,
    `  • HẠN CHẾ TỐI ĐA việc tự chế bừa dàn NPC lạ, phóng viên/đối thủ vô danh, đặt tên/vai trò vô căn cứ hay tự bịa tên công hội đối địch vô nghĩa khi người chơi chưa nêu tên hoặc chưa yêu cầu.`,
    `  • CẤM TỰ GHÉP TÊN NGHỆ SĨ / DIỄN VIÊN / IDOL HÀN-TRUNG-ÂU MỸ GIẢ & BỊA DANH TIẾNG (BẮT BUỘC): Khi nhắc tới nghệ sĩ, diễn viên, idol, rapper hoặc người nổi tiếng giới giải trí, TUYỆT ĐỐI KHÔNG tự ghép tên nghe giống người thật (như kiểu "Bae Jin-woo" hay các tên ghép ngẫu nhiên tương tự) rồi gắn mác "diễn viên thực lực / ngôi sao nổi tiếng". Chỉ gọi đúng tên nghệ sĩ/nhân vật/NPC có trong lorebook, hồ sơ, save kế thừa, prompt hoặc lượt dẫn của người chơi; nếu vị trí đó chưa có nhân vật cụ thể thì dùng vai trò/chức danh chung đúng ngữ cảnh (như "vị đạo diễn", "nhà sản xuất", "đại diện hãng đĩa", "quản lý sân khấu") thay vì bịa tên giả.`,
    `  • CẤM TÁI CHẾ TÊN KHUÔN MẪU (KAELEN, DANTE, SERA...): TUYỆT ĐỐI KHÔNG lặp lại dàn tên khuôn mẫu sáo rỗng như Kaelen, Dante, Sera, Elara, Lyra, Kael, Vance, Thorne, Valen, Aria khi người chơi không chỉ định. Mọi nhân vật phụ/thành viên công hội/NPC chưa có tên nếu thực sự cần xuất hiện phải được đặt tên mới đa dạng, tự nhiên theo đúng bối cảnh/phe phái/quốc tịch của riêng ván chơi hiện tại — KHÔNG tái chế một bộ tên cũ qua nhiều ván.`,
    `  • NHỊP SONG HÀNH THỰC — ẢO (GIẢI TRÍ ĐỜI THỰC, LƯU DIỄN, FAN & CHIẾN TRANH CÔNG HỘI): Song song với chiến tranh công hội, tranh chấp lãnh địa, hầm ngục và PK trong Royal Road, vẫn duy trì tự nhiên các hoạt động đời thực và điểm giao thoa (lịch lưu diễn/biểu diễn/sản xuất, cộng đồng fan đời thật, truyền thông, không gian sự kiện/fanmeeting ảo có kiểm soát) mà không làm gãy tính liên tục của thế giới hay đồng hồ đời thực ↔ giờ Versailles x3. Mọi diễn biến truyền thông, fan, lưu diễn hay xung đột đều có nguyên nhân, phản ứng đa chiều thực tế và hậu quả hợp lý — KHÔNG thần thánh hóa quá đà.`,
    `  • CHỐNG HẠ THẤP VỊ THẾ & TÀI LỰC IDOL/NGHỆ SĨ (CHÍNH VĂN · TIẾNG LÒNG · THẾ GIỚI SONG SONG): Khi viết về nghệ sĩ/idol/nhân vật showbiz ở bất kỳ khối nào (đặc biệt trong \`Thế giới song song\` và \`Tiếng lòng\`), BẮT BUỘC tôn trọng đúng mốc thời gian, danh tiếng, nguồn lực và tài lực thực tế của họ — TUYỆT ĐỐI KHÔNG hạ xuống mô-típ idol nghèo túng, thiếu thốn lặt vặt hay chật vật vô lý.`,
    `  • KHÓA XƯNG HÔ & SẮC THÁI QUAN HỆ THÂN CẬN (ĐẶC BIỆT VỚI LISA & NGƯỜI THÂN QUEN): Giữ nguyên 100% cách xưng hô tự nhiên, thân mật (như anh/em hoặc cách gọi gần gũi đúng quan hệ thực tế) và bối cảnh gắn bó từ save trước (như mốc ở chung nhà bố mẹ Lisa, sinh hoạt đời thực gắn kết) — TUYỆT ĐỐI KHÔNG tự ý reset, bẻ ngọt nhạt sai tông hay chuyển thành xưng "tôi" xa cách, khách sáo.`,
  ].join('\n');

  const inheritedBlock = p.inheritedSaveSummary
    ? [
        '',
        `[LỊCH SỬ KẾ THỪA TỪ FILE SAVE TRƯỚC${p.inheritedSaveSourceName ? ` (${p.inheritedSaveSourceName})` : ''} — GIỮ LIÊN MẠCH NHÂN VẬT, XƯNG HÔ & MỐC CỐT LÕI]`,
        p.inheritedSaveSummary,
        ...(p.inheritedSaveRelations && p.inheritedSaveRelations.length > 0
          ? [`- Danh sách nhân vật cốt lõi từ save trước (gọi đúng tên & giữ nguyên mức độ thân cận): ${p.inheritedSaveRelations.join(' ; ')}.`]
          : []),
        '- Quy tắc kế thừa bắt buộc: Tôn trọng tuyệt đối các mốc lịch sử, nhân vật đồng hành, mối quan hệ, nơi sinh sống/ở chung ngoài đời thực và sắc thái xưng hô thân cận từ save trước (KHÔNG bẻ thành xưng "tôi" xa cách, KHÔNG tự bịa công hội đối địch vô nghĩa).',
      ].join('\n')
    : '';

  return [
    `[HỒ SƠ 2 TẦNG — EIDOLON: ROYAL ROAD · THẾ GIỚI THỰC & VRMMO]`,
    timelineBlock,
    `- Tầng Đời Thực (2026): Quốc gia ${p.realCountry} · Thành phố ${p.realCity} · Nghề nghiệp/Tình trạng: ${p.realProfession} · Tiền mặt khởi đầu: ${p.startingCash}.`,
    `- Tầng Game Royal Road (Lục địa Versailles & Đảo Bay Skyreach): Biệt danh (IGN): ${p.ign} · Giới tính trong game: ${p.inGameGender} · Ngoại hình trong game: ${p.inGameAppearance} · Cấp độ khởi đầu: Lv.${startLevel} (expMax = ${startLevel * 100}).`,
    `- Tài Sản Game Khởi Đầu (${isSixMonths ? `Đồng bộ theo Lv.${startLevel} mốc +6 Tháng · Chống lạm phát` : 'Mở Server Ngày 1'}): **${startingGoldInfo.gold}**${startingGoldInfo.isExplicitOverride ? ' (Theo đúng mức vốn người chơi chỉ định rõ ở mở màn)' : isSixMonths ? ' (Vốn cá nhân hợp lý để sửa trang bị, mua thuốc/vật tư và giao dịch cấp cao; nếu có Công Hội thì ngân khố công hội tách bạch riêng. CHỈ hạ xuống 1 Vàng/vốn thấp nếu người chơi chủ động ghi rõ ở bối cảnh/ghi chú mở màn; KHÔNG bơm lạm phát phi lý)' : ''}.`,
    `- Chỉ Số Ẩn Khởi Đầu (${isSixMonths ? `Đồng bộ tự động theo Lv.${startLevel}, mốc +6 Tháng, vai trò & quy mô hoạt động` : 'Mở Server Ngày 1'}): **Fame ${initHs.Fame.toLocaleString('en-US')} · Art ${initHs.Art} · Lead ${initHs.Leadership} · Luck ${initHs.Luck} · Endurance ${initHs.Endurance}**${startingHiddenStatsInfo.overriddenKeys.length > 0 ? ` (Đã ưu tiên theo chỉ định người chơi: ${startingHiddenStatsInfo.overriddenKeys.join(', ')})` : isSixMonths ? ' (Tương xứng thực tế với cấp độ & vị thế sau 6 tháng mở server; giữ khớp 100% trên HUD và <mvu_state> — KHÔNG hạ Fame về mức thấp lệch cấp và KHÔNG buff cực đoan phá vỡ luật thế giới)' : ''}.`,
    hiddenDrawbackLine,
    customSkillsBlock,
    guildLine,
    companionAndPronounRule,
    locationLine,
    starterGearBlock,
    `- Trạng thái mở màn: ${p.startLoggedIn ? `Đang Online Trong Game tại ${hasGraduatedStarter ? reg.shortName : p.starterVillageName}` : 'Đang Ở Ngoài Đời Thực 2026'}.`,
    `- ĐỒNG BỘ TÀI SẢN, TRANG BỊ, KỸ NĂNG, CẤP ĐỘ & LƯU TRẠNG THÁI (BẮT BUỘC): Mọi biến động tiền tệ (Vàng/Bạc/Đồng, thu chi giao dịch/RMT), đổi/hỏng/sửa trang bị, học/lên bậc kỹ năng, tăng EXP/Lv và mốc thời gian diễn tiến trong lượt BẮT BUỘC phải cập nhật khớp 100% giữa chính văn, khung HUD cuối lượt và thẻ \`<mvu_state>\` — tuyệt đối không bỏ sót, không tự reset về 1 Vàng hay làm mất kỹ năng/trang bị đã có.`,
    `- Khóa cứng Vị trí Đời thực & Bạn đồng hành khi Log Out: Luôn duy trì chính xác \`realWorldLocation\` và \`realWorldCompanions\` từ lượt trước/tiểu sử mở màn. Khi nhân vật chính log out tháo mũ lặn thần kinh, BẮT BUỘC giữ nguyên đúng địa điểm đời thực và những người đang ở cùng cho đến khi người chơi chủ động di chuyển sang nơi khác — TUYỆT ĐỐI KHÔNG tự ý dịch chuyển nhân vật về "phòng ngủ nhà riêng".`,
    `- Đồng bộ Múi giờ Đời thực (Theo vị trí hiện tại của nhân vật chính) vs. Giờ Versailles (x3) — CHỈ CỘNG DỒN THEO CỐT TRUYỆN: Thời gian trong MVU và HUD (\`⏰ Đời thực:\` và \`⏳ Giờ Versailles (x3):\`) CHỈ được tính duy nhất từ mốc giờ của lượt trước cộng dồn liên tục theo đúng thời lượng hành động thực tế diễn ra trong lượt truyện (TUYỆT ĐỐI KHÔNG phụ thuộc đồng hồ hệ thống hay bước nhảy cứng +5 phút). Giờ trong game (Giờ Versailles) trôi nhanh gấp 3 lần giờ thực (1 giờ thực = 3 giờ game); TUYỆT ĐỐI KHÔNG dùng giờ trong game để suy ra buổi sáng/tối ngoài đời.`,
    `- Quy Tắc Đặt Nickname (IGN) Tự Do Theo Lorebook & BỎ Luật Ẩn Danh Giấu Tên Trong Nhóm Quen Biết: Khi vào game VRMMO, người chơi và từng nhân vật/NPC tự đặt **Nickname (IGN)** riêng phù hợp tính cách/quốc tịch (KHÔNG tự bịa nickname thuần Việt cho nhân vật nước ngoài). Các thành viên quen biết ngoài đời hoặc đi chung tổ đội biết rõ Tên Thật và Nickname (IGN) của nhau tự nhiên, không bày trò giấu tên gây hiểu lầm.`,
    `- Luật Thăng Cấp (+5 Điểm Tự Do) & Đồng Bộ Phẩm Chất Vật Phẩm (BẤT BIẾN): (1) Mỗi khi lên 1 cấp (Lv.+1), hệ thống BẮT BUỘC cộng **[+5 Điểm Tiềm Năng Tự Do]** vào \`freeStatPoints\` trong \`<mvu_state>\` (hiển thị \`Điểm tự do: X\` trên HUD). (2) Mọi trang bị/vật phẩm giữ nguyên 100% phẩm chất và từng dòng chỉ số/hiệu ứng khớp chính văn, không hạ xuống \`[Thường]\`.`,
    `- Chuẩn Hóa 6 Ô Trang Bị (Equipment Slots): Luôn tách bạch ĐÚNG 6 ô độc lập trong \`equipment\` (\`mainHand\`, \`offHand\`, \`armor\`, \`cloak\`, \`accessory\`, \`mount\`) và tách riêng khỏi \`inventory\`.`,
    `- Danh Bạ Bạn Bè, Đồng Đội & NPC (1 Người = 1 Bản Ghi Duy Nhất): Chỉ thêm nhân vật mới vào \`partyAndRelationships\` khi đã tương tác trực tiếp; ghi gộp \`Tên Thật [IGN: Nickname]\`, không xóa dù họ Offline/khác khu vực.`,
    `- Thế Giới Sống (NPC & Người Chơi Khác Tự Tiến Bộ): Đồng đội, người chơi khác và NPC đều tự cày cấp, phát triển kỹ năng và có hành trình riêng tương xứng cục diện thế giới.`,
    `- Luật cứng Royal Road: AI Versailles mô phỏng 100% giác quan (đau đớn, đói khát, lạnh giá, mệt mỏi); KHÔNG auto-pathing; chết trong game rớt EXP/cấp/đồ và KHÓA ĐĂNG NHẬP ĐÚNG 24 GIỜ THỰC; NPC có trí tuệ sống & có thể chết vĩnh viễn; Skill Mastery phải luyện lặp lại mới lên bậc Sơ cấp → Trung cấp → Cao cấp → Bậc thầy; kinh tế chống lạm phát (1 người 1 tài khoản, sàn RMT từ 10 Vàng trở lên).${prodWarning}`,
    inheritedBlock,
  ]
    .filter(Boolean)
    .join('\n');
}
