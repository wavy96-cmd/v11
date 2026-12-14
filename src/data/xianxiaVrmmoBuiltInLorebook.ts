import { WorldLorebookEntry, XianxiaVrmmoStarterWeaponId } from '../types/ark';

export const XIANXIA_VRMMO_BUILTIN_ID_PREFIX = 'xianxia_vrmmo_builtin_';

export const XIANXIA_VRMMO_BUILTIN_LOREBOOK_META = {
  title: 'Thái Sơ Linh Giới · Tu Tiên VRMMO Lorebook v2.3',
  entryCount: 24,
  alwaysOnCount: 8,
  keywordCount: 16,
  description:
    'Bộ Lorebook Tu Tiên VRMMO trọn bộ (8 mục lõi luôn bật gồm Showbiz & Giết Người Đoạt Bảo ngẫu nhiên + 16 mục từ khóa tự kích hoạt): Phàm Giới rộng lớn gồm Ngũ Đại Vực & Vô Tận Hải Vực với hàng trăm ngàn vùng địa lý lớn nhỏ, hàng trăm thành trì, hàng trăm phường thị, hàng chục tiên thành, hàng trăm tông môn và hàng chục đạo thống; tỷ lệ thời gian 1 ngày thực = 1 năm (365 ngày) Linh Giới (khóa tử vong 24h đời thực & hao tổn thọ nguyên); tuyển đệ tử & trắc thí Linh Căn năm đầu; giết người đoạt bảo ngẫu nhiên; nén chỉ số theo cảnh giới; Tứ Đại Căn Cơ; kinh tế Linh Thạch 1.000:1 (sàn tối thiểu 10 Trung Phẩm); không bãi farm quái; NPC & tu sĩ đại diện người chơi khác từ khắp đại lục (lão luyện, không gà mờ, nhập vai 100%).',
};

export type XianxiaVrmmoGrandRegionId =
  | 'dong_hoang'
  | 'trung_chau'
  | 'tay_mac'
  | 'nam_cuong'
  | 'bac_nguyen'
  | 'vo_tan_hai_vuc';

export type XianxiaVrmmoSpawnCategory = 'village' | 'city_market' | 'wild';

export const XIANXIA_VRMMO_SPAWN_CATEGORY_LABELS: Record<
  XianxiaVrmmoSpawnCategory,
  string
> = {
  village: 'Thôn Trấn',
  city_market: 'Thành Trì / Phường Thị / Hải Cảng',
  wild: 'Vùng Tự Nhiên',
};

export interface XianxiaVrmmoRegionOption {
  id: string;
  name: string;
  shortName: string;
  grandRegionId?: XianxiaVrmmoGrandRegionId;
  realmRange: string;
  subLocation: string;
  marketHub: string;
  naturalResources: string;
  ecologyCycle: string;
  nearbySectGate: string;
  summary: string;
}

export interface XianxiaVrmmoSpawnSpotOption {
  id: string;
  category: XianxiaVrmmoSpawnCategory;
  name: string;
  realmRange: string;
  subLocation: string;
  marketHub: string;
  naturalResources: string;
  ecologyCycle: string;
  nearbySectGate: string;
  summary: string;
}

export interface XianxiaVrmmoGrandRegionOption {
  id: XianxiaVrmmoGrandRegionId;
  name: string;
  climateTag: string;
  scaleNote: string;
  representativeSects: string;
  summary: string;
  spots: XianxiaVrmmoSpawnSpotOption[];
}

export interface XianxiaVrmmoResolvedStartLocation {
  starterRegionId: string;
  starterRegionName: string;
  grandRegion: XianxiaVrmmoGrandRegionOption;
  spawnCategory: XianxiaVrmmoSpawnCategory;
  spawnCategoryLabel: string;
  spotName: string;
  isCustomSpot: boolean;
  isQuickPickWild: boolean;
  regionDisplayName: string;
  subLocation: string;
  realmRange: string;
  marketHub: string;
  naturalResources: string;
  ecologyCycle: string;
  nearbySectGate: string;
  summary: string;
}

export interface XianxiaVrmmoRealmTier {
  id: string;
  realm: string;
  subStage: string;
  order: number;
  statMin: number;
  statCap: number;
  hpMax: number;
  mpMax: number;
  gearBonusCap: number;
}

export interface XianxiaVrmmoStarterWeaponOption {
  id: XianxiaVrmmoStarterWeaponId;
  name: string;
  statsOrEffect: string;
  combatStyle: string;
}

export const XIANXIA_VRMMO_STARTER_WEAPONS: XianxiaVrmmoStarterWeaponOption[] = [
  {
    id: 'sword',
    name: 'Thiết Kiếm Phàm Thiết',
    statsOrEffect: '+4 Công lực · Cân bằng, dễ dẫn linh khí sơ cấp',
    combatStyle: 'Kiếm tu căn bản',
  },
  {
    id: 'blade',
    name: 'Trường Đao Phàm Thiết',
    statsOrEffect: '+5 Công lực · -1 Thân pháp khi vung nặng',
    combatStyle: 'Đao pháp cương mãnh',
  },
  {
    id: 'spear',
    name: 'Trường Thương Mộc Cốt Bọc Sắt',
    statsOrEffect: '+4 Công lực · Lợi thế giữ cự ly trước linh thú',
    combatStyle: 'Thương thuật dã ngoại',
  },
  {
    id: 'staff',
    name: 'Thanh Mộc Dẫn Linh Trượng',
    statsOrEffect: '+3 Công lực · +4% Hiệu suất dẫn linh lực',
    combatStyle: 'Pháp tu / Phù trận sơ khởi',
  },
  {
    id: 'fan',
    name: 'Thiết Cốt Thanh Phiến',
    statsOrEffect: '+3 Công lực · +2 Thân pháp · Che giấu ý đồ tốt',
    combatStyle: 'Linh hoạt du hiệp / Tán tu',
  },
  {
    id: 'bow',
    name: 'Cung Gỗ Tùng & 20 Mũi Tên Sắt',
    statsOrEffect: '+4 Xạ kích tầm xa · Phù hợp săn linh thú hoang dã',
    combatStyle: 'Thợ săn linh thú tầm xa',
  },
];

export const XIANXIA_VRMMO_REALMS: XianxiaVrmmoRealmTier[] = [
  {
    id: 'luyen_khi_1',
    realm: 'Luyện Khí',
    subStage: 'Tầng 1',
    order: 1,
    statMin: 8,
    statCap: 14,
    hpMax: 120,
    mpMax: 90,
    gearBonusCap: 6,
  },
  {
    id: 'luyen_khi_4',
    realm: 'Luyện Khí',
    subStage: 'Tầng 4 (Trung kỳ)',
    order: 2,
    statMin: 11,
    statCap: 18,
    hpMax: 165,
    mpMax: 140,
    gearBonusCap: 9,
  },
  {
    id: 'luyen_khi_7',
    realm: 'Luyện Khí',
    subStage: 'Tầng 7 (Hậu kỳ)',
    order: 3,
    statMin: 14,
    statCap: 22,
    hpMax: 220,
    mpMax: 200,
    gearBonusCap: 12,
  },
  {
    id: 'truc_co',
    realm: 'Trúc Cơ',
    subStage: 'Sơ kỳ',
    order: 4,
    statMin: 22,
    statCap: 38,
    hpMax: 360,
    mpMax: 380,
    gearBonusCap: 18,
  },
  {
    id: 'kim_dan',
    realm: 'Kim Đan',
    subStage: 'Sơ kỳ',
    order: 5,
    statMin: 38,
    statCap: 58,
    hpMax: 650,
    mpMax: 720,
    gearBonusCap: 26,
  },
  {
    id: 'nguyen_anh',
    realm: 'Nguyên Anh',
    subStage: 'Sơ kỳ',
    order: 6,
    statMin: 58,
    statCap: 82,
    hpMax: 1100,
    mpMax: 1300,
    gearBonusCap: 36,
  },
  {
    id: 'hoa_than',
    realm: 'Hóa Thần',
    subStage: 'Sơ kỳ',
    order: 7,
    statMin: 82,
    statCap: 110,
    hpMax: 1800,
    mpMax: 2100,
    gearBonusCap: 48,
  },
  {
    id: 'dai_thua',
    realm: 'Đại Thừa',
    subStage: 'Sơ kỳ',
    order: 8,
    statMin: 110,
    statCap: 150,
    hpMax: 2800,
    mpMax: 3400,
    gearBonusCap: 65,
  },
];

export const XIANXIA_VRMMO_REGIONS: XianxiaVrmmoRegionOption[] = [
  {
    id: 'thanh_lam_son_mach',
    name: 'Đông Hoang · Thanh Lam Sơn Mạch & Bạch Lộ Phường Thị',
    shortName: 'Thanh Lam Sơn Mạch',
    grandRegionId: 'dong_hoang',
    realmRange: 'Luyện Khí Tầng 1–6',
    subLocation: 'Vùng Tự Nhiên · Sườn Ngoại Sơn Thanh Lam · Lối mòn về Bạch Lộ Phường Thị',
    marketHub: 'Bạch Lộ Phường Thị (Tổ chức Đấu Giá Hội định kỳ cuối mỗi tháng)',
    naturalResources:
      'Bạch Lộ Thảo, Thanh Tinh Khoáng lộ thiên, Dã Linh Lang, Hắc Độc Phong',
    ecologyCycle:
      'Linh thảo phổ thông mọc lại sau 7–15 ngày linh vũ; mạch khoáng cạn cần 1–2 tháng linh khí tích tụ',
    nearbySectGate: 'Thanh Vân Sơn Môn (Mở khảo hạch thu đệ tử mỗi năm 1 lần, yêu cầu Luyện Khí Tầng 4+ & khảo nghiệm căn cơ/ngộ tính)',
    summary:
      'Dãy núi rừng tiêu biểu rìa Đông Hoang, thích hợp Tán Tu khởi đầu thám hiểm hái dược, đào khoáng, săn linh thú nhỏ và bán tài nguyên tại Bạch Lộ Phường Thị.',
  },
  {
    id: 'bich_van_coc',
    name: 'Đông Hoang · Bích Vân U Cốc & Vách Đá Cổ Động',
    shortName: 'Bích Vân U Cốc',
    grandRegionId: 'dong_hoang',
    realmRange: 'Luyện Khí Tầng 2–8',
    subLocation: 'Vùng Tự Nhiên · Rìa Thung Lũng Sương Bích · Vách Đá Rêu Cổ',
    marketHub: 'Bích Khê Tập Thị (Chợ tán tu ven suối)',
    naturalResources:
      'U Lam Hoa, Bích Ngọc Tinh, Sương Mù Linh Trà, Bích Lân Xà',
    ecologyCycle:
      'Sương linh chỉ tụ vào sáng sớm và đêm trăng tròn; hái quá rễ làm linh thảo suy kiệt cả mùa',
    nearbySectGate: 'Bách Thảo Cốc (Chỉ nhận đệ tử có Ngộ Tính/Đan Dược hoặc tiến cử bằng dược phẩm quý)',
    summary:
      'Thung lũng sâu mù sương với nhiều vách đá hiểm trở và hang động cổ bị phong bế — nơi thường phát sinh kỳ ngộ tàn giản bí kíp lẫn rủi ro sẩy chân rơi vực.',
  },
  {
    id: 'xich_viem_khoang_mach',
    name: 'Tây Mạc · Xích Viêm Khoáng Mạch & Hỏa Diễm Hạp',
    shortName: 'Xích Viêm Khoáng Mạch',
    grandRegionId: 'tay_mac',
    realmRange: 'Luyện Khí Tầng 3–9',
    subLocation: 'Vùng Tự Nhiên · Thung Lũng Địa Hỏa · Tiền Trạm Thợ Khoáng Tán Tu',
    marketHub: 'Xích Sa Phường Thị (Chợ khoáng thạch & lò luyện khí)',
    naturalResources:
      'Xích Đồng Linh Khoáng, Hỏa Tâm Thảo, Lưu Ly Hỏa Sa, Xích Giáp Địa Long',
    ecologyCycle:
      'Địa hỏa phun trào theo chu kỳ 10 ngày đẩy khoáng mạch mới lên mặt đất, nhưng đồng thời khiến yêu thú hệ Hỏa hoạt động dữ dội',
    nearbySectGate: 'Luyện Khí Các · Phân Đà Xích Viêm (Tuyển người qua đóng góp khoáng hiếm hoặc khảo hạch luyện khí)',
    summary:
      'Vùng hẻm núi khô nóng rìa Tây Mạc giàu linh khoáng bậc trung-thấp, nguồn tài nguyên chính của tán tu săn quặng đổi Linh Thạch hoặc tự rèn pháp khí.',
  },
  {
    id: 'van_thao_dam_lay',
    name: 'Nam Cương · Vạn Thảo Trạch Địa & Mê Vụ Hồ',
    shortName: 'Vạn Thảo Trạch Địa',
    grandRegionId: 'nam_cuong',
    realmRange: 'Luyện Khí Tầng 4 – Trúc Cơ Sơ',
    subLocation: 'Vùng Tự Nhiên · Bến Thuyền Gỗ Rìa Đầm · Trạm Giải Chướng Khí',
    marketHub: 'Liên Hoa Thủy Thị (Chợ thuyền giao thương dược liệu)',
    naturalResources:
      'Tử Huyết Chi, Thanh Liên Tử, Âm Trầm Mộc, Thủy Giáp Ngạc, Độc Chướng Linh Điệp',
    ecologyCycle:
      'Thủy triều linh khí dâng theo tuần trăng; chướng khí loãng vào giờ Ngọ, đậm đặc về đêm',
    nearbySectGate: 'Thiên Thủy Tông (Thu nạp tu sĩ lập công trừ thủy yêu hoặc mang cống phẩm linh liên)',
    summary:
      'Đầm lầy rộng lớn thuộc Nam Cương ẩn chứa dược liệu quý và thủy thú hung dữ; đòi hỏi chuẩn bị đan giải độc, bản đồ địa hình và kỹ năng lần dấu sinh thái.',
  },
  {
    id: 'huyen_bang_hap_coc',
    name: 'Bắc Nguyên · Huyền Băng Hạp Cốc & Tuyết Lĩnh Cổ Đạo',
    shortName: 'Huyền Băng Hạp Cốc',
    grandRegionId: 'bac_nguyen',
    realmRange: 'Luyện Khí Tầng 6 – Trúc Cơ Trung',
    subLocation: 'Vùng Tự Nhiên · Trạm Dừng Chân Tuyết Quan · Cửa Hẻm Băng',
    marketHub: 'Sương Phong Phường Thị (Nơi tổ chức Đấu Giá Băng Bảo định kỳ)',
    naturalResources:
      'Hàn Tuyền Liên, Huyền Băng Tinh, Tuyết Ảnh Linh Hồ, Hàn Thiết Cổ Quặng',
    ecologyCycle:
      'Bão tuyết cứ nửa tháng quét qua xóa sạch dấu vết cũ và lộ ra các khe băng chứa linh tinh',
    nearbySectGate: 'Hàn Sương Kiếm Phái (Khảo hạch tâm tính và kiếm ý trong gió tuyết)',
    summary:
      'Hẻm núi băng giá khắc nghiệt ở Bắc Nguyên bào mòn thể lực và khí huyết liên tục nếu thiếu pháp y giữ ấm, bù lại tài nguyên băng hệ cực đắt giá.',
  },
  {
    id: 'co_hoang_di_tich',
    name: 'Đông Hoang · Cổ Hoang Loạn Thạch Lĩnh & Tàn Tích Thượng Cổ',
    shortName: 'Cổ Hoang Di Tích',
    grandRegionId: 'dong_hoang',
    realmRange: 'Luyện Khí Đỉnh – Kim Đan',
    subLocation: 'Vùng Tự Nhiên · Bia Đá Giới Tuyến · Rìa Phế Tích Loạn Thạch',
    marketHub: 'Hoang Thành Hắc Thị (Chợ tự do ít quy tắc, Đấu Giá Bảo Vật nguy hiểm)',
    naturalResources:
      'Tàn Giản Công Pháp Cổ, Linh Thú Tinh Hạch, Tinh Thiết Vỡ, Cổ Trận Kỳ',
    ecologyCycle:
      'Cấm chế cổ đại mở kẽ hở thất thường theo thiên tượng; tài nguyên một khi bị lấy mất sẽ biến mất vĩnh viễn tại chỗ đó',
    nearbySectGate: 'Không có Tông Môn đóng quân cố định — nơi các tán tu tinh nhuệ và đội thám hiểm tranh đoạt cơ duyên',
    summary:
      'Vùng phế tích thượng cổ đầy cấm chế tàn dư và dị thú bản địa — cơ hội chạm tới công pháp/pháp bảo thượng phẩm cao nhất nhưng tỷ lệ tử vong cũng khốc liệt nhất.',
  },
];

export const XIANXIA_VRMMO_GRAND_REGIONS: XianxiaVrmmoGrandRegionOption[] = [
  {
    id: 'dong_hoang',
    name: 'Đông Hoang',
    climateTag: 'Sơn lâm cổ mạch · Nhiều di tích Thái Cổ',
    scaleNote: 'Hàng chục ngàn dãy núi u cốc · Hơn trăm thành trì & phường thị · Nhiều tông môn và vài cổ đạo thống ẩn thế',
    representativeSects: 'Thanh Vân Sơn Môn, Bách Thảo Cốc, Khôi Lỗi Thất Tinh Môn, Thái Huyền Cổ Thế Gia',
    summary:
      'Đại vực rộng lớn đất rộng người thưa, trải từ các thôn trấn ven rừng và phường thị tán tu đến hàng loạt sơn môn, cổ thành và phế tích Thái Cổ.',
    spots: [
      {
        id: 'thanh_ha_thon',
        category: 'village',
        name: 'Thanh Hà Cổ Thôn',
        realmRange: 'Luyện Khí Tầng 1–4',
        subLocation: 'Thôn Trấn · Xóm Đá Ven Suối Thanh Hà · Rìa Rừng Ngoại Sơn',
        marketHub: 'Chợ Sáng Thanh Hà & Bạch Lộ Phường Thị (cách nửa ngày đường bộ)',
        naturalResources: 'Thanh Tâm Thảo, Thiết Cốt Trúc, Thú da nhỏ và quặng lộ thiên ven suối',
        ecologyCycle: 'Dược thảo ven suối mọc lại sau 7–15 ngày mưa linh vũ; rừng sâu nhiều dã thú kiếm ăn lúc chạng vạng',
        nearbySectGate: 'Thanh Vân Sơn Môn & hàng chục tiểu tông môn phân nhánh rải khắp Đông Hoang',
        summary: 'Thôn trấn bán phàm bán tu yên ả ven suối — thích hợp ẩn mình dưỡng thương, rèn căn cơ sơ khởi trước khi dấn thân vào phường thị hoặc sơn môn.',
      },
      {
        id: 'bach_lo_phuong_thi',
        category: 'city_market',
        name: 'Bạch Lộ Phường Thị & Thanh Dương Thành',
        realmRange: 'Luyện Khí Tầng 1 – Trúc Cơ',
        subLocation: 'Thành Trì / Phường Thị · Phố Đá Tây Thành · Khu Quán Trà Tán Tu',
        marketHub: 'Bạch Lộ Phường Thị & Vạn Bảo Các Phân Hội (Đấu Giá Hội định kỳ cuối tháng)',
        naturalResources: 'Đan dược nhập môn, phù lục, pháp khí Phàm–Hoàng giai, tin tình báo địa mạch',
        ecologyCycle: 'Trong thành có đội tuần tra bảo hộ, nhưng bước ra cổng thành ba dặm là rừng hoang nhiều kẻ bám đuôi',
        nearbySectGate: 'Thanh Vân Sơn Môn, Bách Thảo Cốc và các phân đà thương hội Đông Hoang',
        summary: 'Đầu mối giao thương tấp nập quy tụ tán tu, thương khách và đệ tử tông môn khắp Đông Hoang trao đổi tài nguyên, nghe ngóng tin tuyển đệ tử.',
      },
      {
        id: 'thanh_lam_wild',
        category: 'wild',
        name: 'Thanh Lam Sơn Mạch (Kèm Bích Vân / Cổ Hoang)',
        realmRange: 'Luyện Khí Tầng 1–8+',
        subLocation: 'Vùng Tự Nhiên · Sườn Ngoại Sơn Thanh Lam · Lối mòn cổ lâm',
        marketHub: 'Bạch Lộ Phường Thị / Hoang Thành Hắc Thị',
        naturalResources: 'Bạch Lộ Thảo, Thanh Tinh Khoáng, U Lam Hoa, Dã Linh Lang',
        ecologyCycle: 'Chu kỳ hồi phục 10–45 ngày tùy loài; khai thác cạn khiến khu vực kiệt quệ cả mùa',
        nearbySectGate: 'Thanh Vân Sơn Môn, Bách Thảo Cốc',
        summary: 'Dãy núi rừng hoang dã đặc trưng của Đông Hoang — khởi đầu trực tiếp giữa thiên nhiên, săn hái tài nguyên và đối mặt hiểm họa rừng sâu.',
      },
    ],
  },
  {
    id: 'trung_chau',
    name: 'Trung Châu',
    climateTag: 'Linh khí nồng đậm · Thánh Địa & Tiên Triều',
    scaleNote: 'Hàng trăm thành trì phồn hoa · Hàng chục Tiên Thành sừng sững · Đậm đặc tông môn đại phái & Đạo Thống thượng cổ',
    representativeSects: 'Đại Chu Tiên Triều, Dao Trì Thánh Địa, Thái Nhất Đạo Tông, Thiên Cơ Các Tổng Bộ',
    summary:
      'Trung tâm phồn hoa bậc nhất Phàm Giới, linh khí dày đặc, quy tụ các Tiên Thành nguy nga, thương hội khổng lồ và nhiều Đạo Thống truyền thừa lâu đời.',
    spots: [
      {
        id: 'ly_hoa_tran',
        category: 'village',
        name: 'Lý Hoa Trấn (Ngoại Ô Tiên Thành)',
        realmRange: 'Luyện Khí Tầng 1–5',
        subLocation: 'Thôn Trấn · Đường Lát Đá Vườn Dược · Trạm Nghỉ Lữ Khách Trung Châu',
        marketHub: 'Phường Thị Lý Hoa & Thiên Đô Tiên Thành (cách một ngày xe ngựa/linh chu)',
        naturalResources: 'Linh cốc, dược điền tư nhân, lá trà tụ linh và khoáng vỉa nông vùng đồi',
        ecologyCycle: 'Mạch linh điền điều tiết theo quý; cạnh tranh khốc liệt nhưng quy củ hơn vùng biên thùy',
        nearbySectGate: 'Hàng loạt học viện tu chân, thế gia tu luyện và ngoại môn của các đại tông Trung Châu',
        summary: 'Thị trấn phồn thịnh nằm trên tuyến thông thương nối vào đại thành Trung Châu, thuận tiện nghe ngóng kỳ khảo hạch tông môn và giữ an toàn ban đầu.',
      },
      {
        id: 'thien_do_tien_thanh',
        category: 'city_market',
        name: 'Thiên Đô Tiên Thành & Vạn Bảo Phường Thị',
        realmRange: 'Luyện Khí – Nguyên Anh+',
        subLocation: 'Tiên Thành / Phường Thị · Khu Ngoại Thành Tây Môn · Tửu Lâu Túy Tiên Cư',
        marketHub: 'Tổng Hội Vạn Bảo Lâu & Thiên Đô Đấu Giá Trường (Đấu Giá Hội quy mô lớn hàng tháng)',
        naturalResources: 'Bách nghệ đan-khí-trận-phù đa tầng, ngọc giản tin tức Thiên Cơ Các, vé Phi Thuyền Linh Chu',
        ecologyCycle: 'Nội thành cấm tuyệt đối động thủ dưới Hộ Thành Đại Trận; vùng hoang ngoại vi quy tụ nhiều thế lực ẩn thân nhòm ngó',
        nearbySectGate: 'Đại Chu Tiên Triều, Thái Nhất Đạo Tông, Thiên Cơ Các và hàng chục đại phái Trung Châu',
        summary: 'Một trong hàng chục tòa Tiên Thành sừng sững của Trung Châu — tụ điểm thiên kiêu, thương nhân và tán tu từ khắp Ngũ Đại Vực đổ về giao dịch.',
      },
      {
        id: 'thien_tru_linh_son',
        category: 'wild',
        name: 'Thiên Trụ Linh Sơn & Kính Tâm Hà',
        realmRange: 'Luyện Khí Tầng 3 – Trúc Cơ',
        subLocation: 'Vùng Tự Nhiên · Triền Đá Chân Núi Thiên Trụ · Bờ Sông Sương Trắng',
        marketHub: 'Thiên Đô Tiên Thành & Bến Đò Kính Tâm',
        naturalResources: 'Ngọc Tủy Thảo, Tinh Quang Sa, Bạch Hạc Linh Vũ, đá khắc cổ trận',
        ecologyCycle: 'Thủy triều linh khí Kính Tâm Hà dâng mỗi rằm; linh thảo vùng cao sinh trưởng chậm 1–3 tháng',
        nearbySectGate: 'Dao Trì Thánh Địa (tuyển chọn nghiêm ngặt), các phân đàn kiếm tông Trung Châu',
        summary: 'Danh sơn linh thủy nơi nhiều tán tu thử vận tìm thảo dược tinh khiết hoặc cảm ngộ đạo vận cổ bia, luôn phải dè chừng đồng đạo tranh địa bàn.',
      },
    ],
  },
  {
    id: 'tay_mac',
    name: 'Tây Mạc',
    climateTag: 'Hoang mạc liệt hỏa · Cổ Tự & Khoáng Mạch',
    scaleNote: 'Vô số ốc đảo thành trì · Hàng trăm phường thị buôn khoáng & xá lợi · Cổ Tự Phật Môn & Luyện Khí Tông',
    representativeSects: 'Kim Cương Cổ Tự, Đại Lôi Âm Đạo Thống, Luyện Khí Các, Xích Diễm Bảo',
    summary:
      'Sa mạc bát ngát cháy bỏng ban ngày và buốt giá ban đêm, nổi tiếng với các ốc đảo thành trì, Phật Môn cổ tự, đạo thống luyện thể và khoáng mạch địa hỏa.',
    spots: [
      {
        id: 'nguyet_nha_oc_dao',
        category: 'village',
        name: 'Nguyệt Nha Ốc Đảo Thôn',
        realmRange: 'Luyện Khí Tầng 1–5',
        subLocation: 'Thôn Trấn · Lều Vải Cạnh Giếng Ngọc · Vành Đai Chà Là Linh Thụ',
        marketHub: 'Trạm Trao Đổi Lạc Đà Sa Hải & Xích Sa Phường Thị',
        naturalResources: 'Cam Lộ Thảo ven giếng, muối linh sa mạc, da bò cát giáp mỏng',
        ecologyCycle: 'Nguồn nước linh tuyền ổn định nhưng ít; bão cát lớn quét qua mỗi nửa tháng xóa mọi dấu chân',
        nearbySectGate: 'Các tiểu tự viện Phật Môn và phân đà luyện khí Tây Mạc',
        summary: 'Thôn ốc đảo hiếm hoi có nguồn nước ngọt giữa biển cát — điểm dừng chân thiết yếu của thương đội và tán tu trước khi tiến vào khoáng mạch.',
      },
      {
        id: 'xich_sa_phuong_thi',
        category: 'city_market',
        name: 'Xích Sa Thành & Hỏa Tinh Phường Thị',
        realmRange: 'Luyện Khí Tầng 2 – Kim Đan',
        subLocation: 'Thành Trì / Phường Thị · Phố Lò Rèn Sa Thạch · Chợ Khoáng Tây Môn',
        marketHub: 'Xích Sa Phường Thị (Chợ khoáng thạch, lò luyện khí & Đấu Giá Địa Hỏa định kỳ)',
        naturalResources: 'Xích Đồng Linh Khoáng, Hỏa Tâm Thảo, pháp khí luyện chế, phù tránh nóng',
        ecologyCycle: 'Giá nước ngọt và đan thanh tâm tăng vọt vào mùa bão cát; giao thương tấp nập mỗi khi mạch địa hỏa phun trào',
        nearbySectGate: 'Luyện Khí Các, Kim Cương Cổ Tự, Xích Diễm Bảo',
        summary: 'Thành trì tường đất đỏ sừng sững giữa Tây Mạc, tụ hội thợ rèn, tán tu đào khoáng, tăng nhân du hành và thương đội từ khắp đại lục.',
      },
      {
        id: 'hoang_mo_co_sa',
        category: 'wild',
        name: 'Xích Viêm Khoáng Mạch & Biển Cát Cổ Mộ',
        realmRange: 'Luyện Khí Tầng 3–9+',
        subLocation: 'Vùng Tự Nhiên · Khe Đá Địa Hỏa · Cồn Cát Lộ Di Tích Cổ',
        marketHub: 'Xích Sa Thành & Chợ Đen Hắc Sa',
        naturalResources: 'Xích Đồng Linh Khoáng, Lưu Ly Hỏa Sa, Xá Lợi vỡ cổ tự, Xích Giáp Địa Long',
        ecologyCycle: 'Địa hỏa phun trào chu kỳ 10 ngày; bão cát vừa che giấu cổ mộ vừa dễ chôn vùi kẻ thiếu định vị',
        nearbySectGate: 'Luyện Khí Các · Phân Đà Xích Viêm, Kim Cương Cổ Tự',
        summary: 'Vùng địa hỏa và hoang mạc ẩn chứa khoáng mạch quý lẫn di tích cổ tăng, cực kỳ khắc nghiệt với kẻ thiếu nước và đan giải nhiệt.',
      },
    ],
  },
  {
    id: 'nam_cuong',
    name: 'Nam Cương',
    climateTag: 'Rừng rậm chướng khí · Vu Cổ & Bán Yêu',
    scaleNote: 'Hàng chục ngàn khu rừng độc trạch · Hàng trăm trại trấn & thủy thị · Cổ Tu, Vu Tộc, Độc Tông & Bán Yêu Bộ Lạc',
    representativeSects: 'Thiên Thủy Tông, Vạn Độc Đạo Thống, Bàn Nha Tự, Vạn Túc Địa Cung, Bách Cổ Môn',
    summary:
      'Miền rừng nguyên thủy âm u chướng khí dày đặc, giàu kỳ hoa dị thảo bậc nhất Phàm Giới, đồng thời là địa bàn của Vu Tộc, Độc Tu, Bán Yêu và nhiều thủy thị bí ẩn.',
    spots: [
      {
        id: 'thanh_truc_trai',
        category: 'village',
        name: 'Thanh Trúc Thủy Trại (Thôn Trấn Ven Sông)',
        realmRange: 'Luyện Khí Tầng 1–5',
        subLocation: 'Thôn Trấn · Nhà Sàn Tre Trên Cọc · Bến Thuyền Rìa Rừng Độc',
        marketHub: 'Chợ Sáng Thanh Trúc & Liên Hoa Thủy Thị',
        naturalResources: 'Cỏ giải chướng, trúc linh dẻo, cá linh sông cạn và mật ong rừng thường',
        ecologyCycle: 'Sương độc dâng cao vào ban đêm, tan bớt vào giờ Ngọ; cần hương xua trùng mỗi tối',
        nearbySectGate: 'Các trại Vu Y trung lập và ngoại viện Thiên Thủy Tông',
        summary: 'Thôn trại nhà sàn dựng bên khúc sông hiền hòa ngoài rìa rừng rậm — nơi tán tu mua hương giải độc, bản đồ đầm lầy và bắt đầu mưu sinh.',
      },
      {
        id: 'lien_hoa_thuy_thi',
        category: 'city_market',
        name: 'Liên Hoa Thủy Thị & Nam Cương Cổ Thành',
        realmRange: 'Luyện Khí Tầng 3 – Kim Đan',
        subLocation: 'Thành Trì / Phường Thị · Cầu Gỗ Chợ Nổi · Dãy Tiệm Đan Dược & Cổ Trùng',
        marketHub: 'Liên Hoa Thủy Thị & Vạn Dược Các (Đấu Giá Kỳ Thảo định kỳ mỗi quý)',
        naturalResources: 'Dược liệu trăm năm, đan giải độc, cổ trùng sơ cấp, ngọc bội tránh chướng',
        ecologyCycle: 'Thuyền buôn tụ tập theo tuần trăng; giao dịch thường dùng mật ngữ và cực kỳ kỵ kẻ soi mói hàng hóa',
        nearbySectGate: 'Thiên Thủy Tông, Bách Cổ Môn, Bàn Nha Tự (ẩn trong bóng tối)',
        summary: 'Thủy thị nổi tiếng khắp Nam Cương kết hợp thành cổ phòng ngự — nơi thương khách Ngũ Đại Vực tìm mua linh dược hiếm với rủi ro phục kích cao ngoài bến.',
      },
      {
        id: 'van_thao_rung_sau',
        category: 'wild',
        name: 'Vạn Thảo Trạch Địa & Mê Vụ Cổ Lâm',
        realmRange: 'Luyện Khí Tầng 4 – Trúc Cơ+',
        subLocation: 'Vùng Tự Nhiên · Bến Thuyền Gỗ Rìa Đầm · Rừng Cổ Thụ Chướng Khí',
        marketHub: 'Liên Hoa Thủy Thị',
        naturalResources: 'Tử Huyết Chi, Thanh Liên Tử, Âm Trầm Mộc, Thủy Giáp Ngạc, Độc Điệp',
        ecologyCycle: 'Thủy triều linh khí dâng theo tuần trăng; chướng khí loãng giờ Ngọ, cực độc về đêm',
        nearbySectGate: 'Thiên Thủy Tông, Vạn Độc Đạo Thống',
        summary: 'Vùng đầm lầy và rừng cổ nguyên sinh giàu dược liệu quý giá nhưng đầy bẫy tự nhiên, thủy yêu và độc tu mai phục.',
      },
    ],
  },
  {
    id: 'bac_nguyen',
    name: 'Bắc Nguyên',
    climateTag: 'Băng nguyên vĩnh cửu · Thể Tu & Kiếm Phái',
    scaleNote: 'Bạt ngàn tuyết lĩnh băng hạp · Hàng trăm thành trì băng thạch & bộ lạc Thể Tu · Kiếm Phái & Cổ Thế Gia',
    representativeSects: 'Hàn Sương Kiếm Phái, Băng Thần Cung Đạo Thống, Thiết Cốt Man Tông',
    summary:
      'Miền cực bắc quanh năm tuyết phủ khắc nghiệt, gió rét cắt da, là cái nôi của Thể Tu, Kiếm Tu và những tài nguyên băng hệ cực kỳ đắt giá.',
    spots: [
      {
        id: 'tuyet_son_thon',
        category: 'village',
        name: 'Tuyết Tùng Thôn (Thôn Trấn Dưới Chân Núi)',
        realmRange: 'Luyện Khí Tầng 1–6',
        subLocation: 'Thôn Trấn · Lò Sưởi Đá Ấm · Cửa Rừng Tùng Tuyết',
        marketHub: 'Chợ Lông Thú Tuyết Tùng & Sương Phong Phường Thị',
        naturalResources: 'Gỗ thông chịu rét, lông sói tuyết giữ ấm, rễ củ ôn dương sơ cấp',
        ecologyCycle: 'Đêm xuống nhiệt độ tụt sâu bào mòn thể lực; thợ săn địa phương luôn đi thành nhóm hoặc thủ sẵn đá phát nhiệt',
        nearbySectGate: 'Hàn Sương Kiếm Phái (ngoại môn tiếp dẫn), các bộ lạc Thể Tu Bắc Nguyên',
        summary: 'Ngôi thôn tường đá dày sưởi bằng than linh mộc dưới chân dãy tuyết sơn — điểm xuất phát vững vàng cho tán tu rèn thể phách chịu lạnh.',
      },
      {
        id: 'suong_phong_thanh',
        category: 'city_market',
        name: 'Sương Phong Thành & Hàn Ngọc Phường Thị',
        realmRange: 'Luyện Khí Tầng 4 – Nguyên Anh',
        subLocation: 'Thành Trì / Phường Thị · Quảng Trường Băng Thạch · Lò Rèn Hàn Thiết',
        marketHub: 'Sương Phong Phường Thị (Đấu Giá Băng Bảo định kỳ & trạm Phi Thuyền Bắc Nguyên)',
        naturalResources: 'Áo choàng giữ ấm, đan ôn dương, hàn thiết chế kiếm, tinh hạch yêu thú băng',
        ecologyCycle: 'Mỗi đợt bão tuyết tan lại mở phiên chợ lớn thu mua chiến lợi phẩm của các đội săn từ băng nguyên trở về',
        nearbySectGate: 'Hàn Sương Kiếm Phái, Băng Thần Cung Đạo Thống',
        summary: 'Tòa thành băng thạch kiên cố bậc nhất Bắc Nguyên — nơi tụ họp kiếm tu, thể tu và thương đoàn thu mua hàn ngọc cùng linh dược hệ băng.',
      },
      {
        id: 'huyen_bang_wild',
        category: 'wild',
        name: 'Huyền Băng Hạp Cốc & Tuyết Lĩnh Cổ Đạo',
        realmRange: 'Luyện Khí Tầng 6 – Trúc Cơ+',
        subLocation: 'Vùng Tự Nhiên · Trạm Dừng Tuyết Quan · Khe Nứt Băng Vĩnh Cửu',
        marketHub: 'Sương Phong Thành & Chợ Lều Tuyết Quan',
        naturalResources: 'Hàn Tuyền Liên, Huyền Băng Tinh, Tuyết Ảnh Linh Hồ, Hàn Thiết Cổ Quặng',
        ecologyCycle: 'Bão tuyết nửa tháng một lần xóa dấu vết cũ và đẩy mạch băng tinh mới lên mặt hẻm',
        nearbySectGate: 'Hàn Sương Kiếm Phái',
        summary: 'Hẻm băng gió rít thấu xương — thử thách thể chất và định lực, phần thưởng là khoáng thạch và linh thảo băng hệ giá trị cao.',
      },
    ],
  },
  {
    id: 'vo_tan_hai_vuc',
    name: 'Vô Tận Hải Vực',
    climateTag: 'Biển cả vô biên · Vạn Đảo & Hải Cảng',
    scaleNote: 'Hàng vạn hòn đảo lớn nhỏ · Hàng trăm hải cảng & thủy thành · Hải Thương Hội, Tán Tu Đảo & Long Cung Đáy Biển',
    representativeSects: 'Bồng Lai Hải Các, Thương Lan Đảo Tông, Tứ Hải Thương Minh, Hải Long Cung Đạo Thống',
    summary:
      'Biển cả mênh mông bao quanh đại lục với hàng vạn linh đảo, hải cảng sầm uất, yêu thú biển khổng lồ và vô số động phủ chìm dưới đáy đại dương.',
    spots: [
      {
        id: 'hai_au_ngu_thon',
        category: 'village',
        name: 'Hải Âu Ngư Thôn (Làng Đảo Ven Bờ)',
        realmRange: 'Luyện Khí Tầng 1–5',
        subLocation: 'Thôn Trấn · Cầu Gỗ Bến Thuyền Nhỏ · Đảo Đá Ngoại Hải',
        marketHub: 'Chợ Cá Linh Hải Âu & San Hô Hải Cảng (cách nửa ngày giong thuyền)',
        naturalResources: 'Ngọc trai linh cấp thấp, rong biển tụ khí, cá giáp xác và gỗ đóng thuyền',
        ecologyCycle: 'Thủy triều lên xuống 2 lần/ngày lộ bãi san hô; mùa bão biển kéo dài buộc thuyền bè phải neo đậu dài ngày',
        nearbySectGate: 'Các tiểu phái trên quần đảo gần bờ và chi nhánh Thương Lan Đảo Tông',
        summary: 'Làng chài bán tu yên bình trên đảo đá gần lục địa — xuất phát điểm nhẹ nhàng học ngự thủy, lặn tìm ngọc linh và tích vốn mua thuyền.',
      },
      {
        id: 'san_ho_hai_cang',
        category: 'city_market',
        name: 'San Hô Hải Cảng & Bồng Lai Thủy Thành',
        realmRange: 'Luyện Khí Tầng 2 – Nguyên Anh',
        subLocation: 'Hải Cảng / Phường Thị · Bến Cảng Đá San Hô · Phố Thương Hội Tứ Hải',
        marketHub: 'Tứ Hải Thương Minh & Đấu Giá Hội Hải Bảo (Định kỳ theo kỳ triều lớn)',
        naturalResources: 'Thủy linh thạch, hải đồ vùng sâu, linh chu hộ vệ, đan tị thủy và giáp vảy giao long',
        ecologyCycle: 'Thuyền buôn và Phi Thuyền Linh Chu từ Ngũ Đại Vực cập cảng liên tục; ngoài hải lý bảo hộ đầy hải tặc tu tiên',
        nearbySectGate: 'Bồng Lai Hải Các, Thương Lan Đảo Tông, Tứ Hải Thương Minh',
        summary: 'Hải cảng sầm uất bậc nhất vùng ngoại hải — nơi giao thoa hàng hóa giữa Ngũ Đại Vực và các quần đảo xa xôi, đồng thời đầy rẫy hải tặc ẩn mặt.',
      },
      {
        id: 'loan_tieu_hai_dao',
        category: 'wild',
        name: 'Loạn Tiêu Hải Đảo & Vùng Nước Sâu Bích Hải',
        realmRange: 'Luyện Khí Tầng 4 – Kim Đan+',
        subLocation: 'Vùng Tự Nhiên · Bãi Đá Ngầm Thủy Triều · Hang Ngầm Đáy Đảo',
        marketHub: 'San Hô Hải Cảng & Chợ Nổi Hải Tặc',
        naturalResources: 'Thủy Tinh San Hô, Giao Long Cốt, Bích Hải Chân Châu, Hải Yêu Tinh Hạch',
        ecologyCycle: 'Thủy triều lớn mỗi tháng một lần để lộ động phủ cổ; hải yêu đi săn theo đàn dưới dòng hải lưu lạnh',
        nearbySectGate: 'Hải Long Cung Đạo Thống (xa ngoài thềm sâu), Bồng Lai Hải Các',
        summary: 'Quần đảo đá ngầm hoang vu giàu trân bảo biển sâu và tàn tích cổ tiên trên đảo, nơi hải yêu lẫn tu sĩ cướp tàu rình rập tứ phía.',
      },
    ],
  },
];

export function getXianxiaVrmmoGrandRegionById(
  id?: string,
): XianxiaVrmmoGrandRegionOption {
  return (
    XIANXIA_VRMMO_GRAND_REGIONS.find((g) => g.id === id) ||
    XIANXIA_VRMMO_GRAND_REGIONS[0]
  );
}

export function resolveXianxiaVrmmoStartLocation(
  starterRegionId?: string,
  starterRegionName?: string,
): XianxiaVrmmoResolvedStartLocation {
  const rawId = (starterRegionId || '').trim();
  const rawName = (starterRegionName || '').trim();

  // 1. Check quick-pick 6 legacy natural regions first
  const legacy = XIANXIA_VRMMO_REGIONS.find((r) => r.id === rawId);
  if (legacy) {
    const grand = getXianxiaVrmmoGrandRegionById(legacy.grandRegionId || 'dong_hoang');
    return {
      starterRegionId: legacy.id,
      starterRegionName: legacy.name,
      grandRegion: grand,
      spawnCategory: 'wild',
      spawnCategoryLabel: XIANXIA_VRMMO_SPAWN_CATEGORY_LABELS.wild,
      spotName: legacy.shortName,
      isCustomSpot: false,
      isQuickPickWild: true,
      regionDisplayName: `${grand.name} · ${legacy.shortName}`,
      subLocation: legacy.subLocation,
      realmRange: legacy.realmRange,
      marketHub: legacy.marketHub,
      naturalResources: legacy.naturalResources,
      ecologyCycle: legacy.ecologyCycle,
      nearbySectGate: legacy.nearbySectGate,
      summary: legacy.summary,
    };
  }

  // 2. Check composite format: `${grandRegionId}::custom::${category}` or `${grandRegionId}::${spotId}`
  if (rawId.includes('::')) {
    const parts = rawId.split('::');
    const grand = getXianxiaVrmmoGrandRegionById(parts[0]);
    if (parts[1] === 'custom') {
      const catRaw = parts[2] as XianxiaVrmmoSpawnCategory;
      const spawnCategory: XianxiaVrmmoSpawnCategory =
        catRaw === 'village' || catRaw === 'city_market' || catRaw === 'wild'
          ? catRaw
          : 'village';
      const referenceSpot =
        grand.spots.find((s) => s.category === spawnCategory) || grand.spots[0];
      const cleanedSpotName =
        rawName
          .replace(new RegExp(`^${grand.name}\\s*[·\\-]\\s*`, 'i'), '')
          .trim() || referenceSpot.name;
      const catLabel = XIANXIA_VRMMO_SPAWN_CATEGORY_LABELS[spawnCategory];
      const fullName = `${grand.name} · ${cleanedSpotName}`;
      return {
        starterRegionId: `${grand.id}::custom::${spawnCategory}`,
        starterRegionName: fullName,
        grandRegion: grand,
        spawnCategory,
        spawnCategoryLabel: catLabel,
        spotName: cleanedSpotName,
        isCustomSpot: true,
        isQuickPickWild: false,
        regionDisplayName: fullName,
        subLocation: `${catLabel} · ${cleanedSpotName} (${grand.name})`,
        realmRange: referenceSpot.realmRange,
        marketHub: referenceSpot.marketHub,
        naturalResources: referenceSpot.naturalResources,
        ecologyCycle: referenceSpot.ecologyCycle,
        nearbySectGate: `${grand.representativeSects} (cùng hàng trăm tông môn & hàng chục đạo thống toàn Phàm Giới)`,
        summary: `Điểm xuất phát tự chọn dạng ${catLabel.toLowerCase()} tại ${cleanedSpotName} thuộc ${grand.name} (${grand.scaleNote}).`,
      };
    }

    const spot =
      grand.spots.find((s) => s.id === parts[1]) || grand.spots[0];
    const catLabel = XIANXIA_VRMMO_SPAWN_CATEGORY_LABELS[spot.category];
    const fullName = `${grand.name} · ${spot.name}`;
    return {
      starterRegionId: `${grand.id}::${spot.id}`,
      starterRegionName: fullName,
      grandRegion: grand,
      spawnCategory: spot.category,
      spawnCategoryLabel: catLabel,
      spotName: spot.name,
      isCustomSpot: false,
      isQuickPickWild: false,
      regionDisplayName: fullName,
      subLocation: spot.subLocation,
      realmRange: spot.realmRange,
      marketHub: spot.marketHub,
      naturalResources: spot.naturalResources,
      ecologyCycle: spot.ecologyCycle,
      nearbySectGate: spot.nearbySectGate,
      summary: spot.summary,
    };
  }

  // 3. Bare grandRegionId fallback
  const matchedGrand = XIANXIA_VRMMO_GRAND_REGIONS.find((g) => g.id === rawId);
  if (matchedGrand) {
    const spot = matchedGrand.spots[0];
    const catLabel = XIANXIA_VRMMO_SPAWN_CATEGORY_LABELS[spot.category];
    const fullName = `${matchedGrand.name} · ${spot.name}`;
    return {
      starterRegionId: `${matchedGrand.id}::${spot.id}`,
      starterRegionName: fullName,
      grandRegion: matchedGrand,
      spawnCategory: spot.category,
      spawnCategoryLabel: catLabel,
      spotName: spot.name,
      isCustomSpot: false,
      isQuickPickWild: false,
      regionDisplayName: fullName,
      subLocation: spot.subLocation,
      realmRange: spot.realmRange,
      marketHub: spot.marketHub,
      naturalResources: spot.naturalResources,
      ecologyCycle: spot.ecologyCycle,
      nearbySectGate: spot.nearbySectGate,
      summary: spot.summary,
    };
  }

  // 4. Default to first quick-pick region (Thanh Lam Sơn Mạch in Đông Hoang)
  const fallbackLegacy = XIANXIA_VRMMO_REGIONS[0];
  const fallbackGrand = getXianxiaVrmmoGrandRegionById('dong_hoang');
  return {
    starterRegionId: fallbackLegacy.id,
    starterRegionName: fallbackLegacy.name,
    grandRegion: fallbackGrand,
    spawnCategory: 'wild',
    spawnCategoryLabel: XIANXIA_VRMMO_SPAWN_CATEGORY_LABELS.wild,
    spotName: fallbackLegacy.shortName,
    isCustomSpot: false,
    isQuickPickWild: true,
    regionDisplayName: `${fallbackGrand.name} · ${fallbackLegacy.shortName}`,
    subLocation: fallbackLegacy.subLocation,
    realmRange: fallbackLegacy.realmRange,
    marketHub: fallbackLegacy.marketHub,
    naturalResources: fallbackLegacy.naturalResources,
    ecologyCycle: fallbackLegacy.ecologyCycle,
    nearbySectGate: fallbackLegacy.nearbySectGate,
    summary: fallbackLegacy.summary,
  };
}

export function getXianxiaVrmmoRegionById(
  id?: string,
  name?: string,
): XianxiaVrmmoRegionOption {
  const resolved = resolveXianxiaVrmmoStartLocation(id, name);
  return {
    id: resolved.starterRegionId,
    name: resolved.regionDisplayName,
    shortName: resolved.spotName,
    grandRegionId: resolved.grandRegion.id,
    realmRange: resolved.realmRange,
    subLocation: resolved.subLocation,
    marketHub: resolved.marketHub,
    naturalResources: resolved.naturalResources,
    ecologyCycle: resolved.ecologyCycle,
    nearbySectGate: resolved.nearbySectGate,
    summary: resolved.summary,
  };
}

export function getXianxiaVrmmoWeaponById(
  id?: XianxiaVrmmoStarterWeaponId | string,
): XianxiaVrmmoStarterWeaponOption {
  return (
    XIANXIA_VRMMO_STARTER_WEAPONS.find((w) => w.id === id) ||
    XIANXIA_VRMMO_STARTER_WEAPONS[0]
  );
}

export function resolveXianxiaRealmTier(
  realmText?: string,
  subStageText?: string,
): XianxiaVrmmoRealmTier {
  const combined = `${realmText || ''} ${subStageText || ''}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');

  if (/dai\s*thua|hop\s*the|do\s*kiep|chan\s*tien/.test(combined)) {
    return XIANXIA_VRMMO_REALMS[7];
  }
  if (/hoa\s*than|luyen\s*hu/.test(combined)) {
    return XIANXIA_VRMMO_REALMS[6];
  }
  if (/nguyen\s*anh/.test(combined)) {
    return XIANXIA_VRMMO_REALMS[5];
  }
  if (/kim\s*dan|ket\s*dan/.test(combined)) {
    return XIANXIA_VRMMO_REALMS[4];
  }
  if (/truc\s*co/.test(combined)) {
    return XIANXIA_VRMMO_REALMS[3];
  }
  const layerMatch = /(?:tang|cap|trong)\s*(\d+)/.exec(combined);
  if (layerMatch) {
    const layer = Number(layerMatch[1]);
    if (layer >= 7) return XIANXIA_VRMMO_REALMS[2];
    if (layer >= 4) return XIANXIA_VRMMO_REALMS[1];
  }
  if (/hau\s*ky|dinh\s*phong|vien\s*man/.test(combined)) {
    return XIANXIA_VRMMO_REALMS[2];
  }
  if (/trung\s*ky/.test(combined)) {
    return XIANXIA_VRMMO_REALMS[1];
  }
  return XIANXIA_VRMMO_REALMS[0];
}

const RAW_XIANXIA_VRMMO_BUILTIN_ENTRIES: WorldLorebookEntry[] = [
  {
    id: `${XIANXIA_VRMMO_BUILTIN_ID_PREFIX}uid_0`,
    name: '[L1] Cốt Lõi Thái Sơ Linh Giới (Tu Tiên VRMMO) — Nhập Vai 100%, Không Bãi Farm Quái & Tử Vong Tổn Thất Nặng',
    keywords: [
      'thái sơ',
      'linh giới',
      'tu tiên',
      'tán tu',
      'vrmmo',
      'chết',
      'tử vong',
      'căn cơ',
      'đại lục',
      'săn tài nguyên',
    ],
    content: `[CỐT LÕI THẾ GIỚI — THÁI SƠ LINH GIỚI (TU TIÊN VRMMO KHẮC NGHIỆT)]
1. Quy Mô Đại Lục Mênh Mông (Ngũ Đại Vực & Vô Tận Hải Vực), Tỷ Lệ Thời Gian 1 Ngày Thực = 1 Năm Linh Giới & Nhập Vai 100%:
   - Nhân vật bước vào Thái Sơ Linh Giới — một Phàm Giới bao la gồm **Ngũ Đại Vực (Đông Hoang, Trung Châu, Tây Mạc, Nam Cương, Bắc Nguyên) và Vô Tận Hải Vực**, chứa đựng **hàng trăm ngàn vùng địa lý lớn nhỏ** (thôn trấn, sơn mạch, u cốc, khoáng mạch, đầm lầy, sa mạc, băng nguyên, đảo hoang), **hàng trăm thành trì**, **hàng trăm phường thị lớn nhỏ**, **hàng chục Tiên Thành**, **hàng trăm Tông Môn** và **hàng chục Đạo Thống**. Mọi địa danh gợi ý sẵn chỉ là vài điểm tiêu biểu, không bao giờ là toàn bộ thế giới. Giác quan đau đớn, rét buốt, đói khát, hao tổn linh lực và thương tích đều chân thực 100%.
   - **TỶ LỆ THỜI GIAN TU TIÊN DÀI NGÀY (1 NGÀY THỰC = 1 NĂM / 365 NGÀY LINH GIỚI)**: Nhịp thời gian trong Thái Sơ Linh Giới trôi theo tỷ lệ **1 ngày ngoài đời thực = 1 năm (365 ngày) trong Thái Sơ Linh Giới** (xấp xỉ **1 giờ ngoài đời ≈ 15 ngày Linh Giới**). Nhịp thời gian này đồng bộ trực tiếp cho **tự động Bế Quan khi offline**, bế quan tu luyện dài ngày, các đợt Tông Môn tuyển đệ tử trong năm đầu mở giới, chu kỳ hồi phục linh thảo/khoáng mạch nhiều tháng–nhiều năm, lịch Đấu Giá Hội định kỳ và vòng đời thọ nguyên tu sĩ.
   - **QUY TẮC NHẬP VAI TUYỆT ĐỐI, ĐỒNG BỘ MỐC MỞ GIỚI & RANH GIỚI CHÚ THÍCH NGOẶC ĐƠN \`(...)\`**: Khi câu chuyện diễn ra trong Thái Sơ Linh Giới, **TUYỆT ĐỐI KHÔNG BAO GIỜ** để NPC bản địa, đồng đạo hay lời dẫn tự sự nhắc tới "người chơi", "game", "thế giới khác", "server", "cày cấp", "EXP", "level", "NPC", "hệ thống game" hay "tải lại". Mọi nhân vật đều xưng hô thuần tu tiên (đạo hữu, tán tu, đồng đạo, tiền bối, tiểu hữu, tu sĩ). Mọi chú thích trong dấu ngoặc đơn \`(...)\` sau tên idol/diễn viên hoặc mã quốc gia của đồng đạo Trái Đất **CHỈ LÀ CHÚ THÍCH HIỂN THỊ CHO NGƯỜI ĐỌC (USER)** — tuyệt đối không phải bảng tên nổi trong thế giới, các nhân vật In-Character không mặc nhiên biết thân phận thật của nhau nếu chưa từng quen hoặc chưa tự nghe tên mà suy đoán ra. **ĐỒNG BỘ MỐC MỞ GIỚI (CẤM XUYÊN KHÔNG TRƯỚC)**: Toàn bộ đồng đạo từ Trái Đất (gồm Main, idol có ngoặc \`(Nghệ danh / Tên thật)\` và đồng đạo thường có ngoặc \`(Mã quốc gia)\`) đều mới bắt đầu bước chân vào tu tiên kể từ ngày mở giới (xuất phát Tán Tu, cảnh giới Luyện Khí sơ/trung kỳ, mới nhập môn hoặc đang lang bạt — **TUYỆT ĐỐI CẤM** người có ngoặc đơn làm sư huynh nội môn lâu năm, chân truyền thâm niên hay trưởng lão); chỉ **NPC bản địa thuần túy (KHÔNG gắn ngoặc đơn)** mới có thâm niên lâu năm trong tông môn từ trước ngày mở giới.
2. BỎ HOÀN TOÀN BÃI FARM QUÁI — TRỌNG TÂM THÁM HIỂM & SĂN TÀI NGUYÊN TỰ NHIÊN:
   - Thế giới này **KHÔNG có bãi quái hồi sinh liên tục để cày cấp truyền thống** và không có thanh EXP đánh quái lên cấp kiểu game rác.
   - Con đường tiến bộ duy nhất là **thám hiểm địa hình, tìm kiếm & khai thác tài nguyên tự nhiên** (linh thảo, linh khoáng, linh tuyền, cổ di tích, săn linh thú/sinh linh hoang dã sống theo tập tính môi trường), luyện hóa linh khí, luyện đan/phù/khí, **tự động Bế Quan khi offline** và tích lũy cảm ngộ.
   - Mọi nguồn tài nguyên đều có **chu kỳ hồi phục sinh thái thực tế**: hái trụi một vạt linh thảo hay đào cạn mạch khoáng sẽ khiến nơi đó kiệt quệ hàng tháng/hàng năm; linh thú có lãnh địa, bầy đàn và biết bỏ chạy hoặc phản công đến chết.
3. CƠ CHẾ CHẾT TỔN THẤT NẶNG & HAO TỔN THỌ NGUYÊN (KHẮC NGHIỆT):
   - Tử vong trong Thái Sơ Linh Giới gây hậu quả cực nặng:
     + **Mất tài nguyên**: Rơi lại phần lớn hành trang/linh thảo/linh thạch chưa ký gửi an toàn tại chỗ chết (có thể bị kẻ khác hoặc linh thú lấy mất).
     + **Tổn hại căn cơ, tiến độ tu vi & hao tổn thọ nguyên**: Bị sụt tiến độ cảnh giới hiện tại, có thể chấn thương kinh mạch/căn cơ (giảm hiệu suất hấp thụ linh khí cho đến khi dùng đan dược phục nguyên và tĩnh dưỡng) và **giữ nguyên cơ chế hao tổn thọ nguyên** khi gặp biến cố tử vong, đột phá thất bại/liều lĩnh hoặc thi triển cấm thuật đốt tinh huyết (như Huyết Độn) để thoát thân.
     + **Khóa thần thức đăng nhập CỨNG 24 giờ đời thực**: Thần thức bị chấn động mạnh, không thể nhập lại Linh Giới trong đúng **24 giờ ngoài đời thực** (tương đương trọn **1 năm / 365 ngày** trôi qua trong Thái Sơ Linh Giới — khi bị khóa 24h do tử vong thì thân xác trọng thương/tạo mới chưa ổn định nên KHÔNG nhận lợi tức Bế Quan; có thể bỏ lỡ đợt tuyển đệ tử tông môn, lịch Đấu Giá Hội hoặc chứng kiến biến động lớn của cục diện đại lục).`,
    enabled: true,
    constant: true,
    order: 100,
  },
  {
    id: `${XIANXIA_VRMMO_BUILTIN_ID_PREFIX}uid_1`,
    name: '[L1] Chống Lạm Phát Chỉ Số Theo Cảnh Giới & Thực Lực Thực Chiến',
    keywords: [
      'chỉ số',
      'cảnh giới',
      'luyện khí',
      'trúc cơ',
      'kim đan',
      'nguyên anh',
      'hóa thần',
      'công pháp',
      'pháp bảo',
      'căn cốt',
      'ngộ tính',
    ],
    content: `[LUẬT CHỐNG LẠM PHÁT CHỈ SỐ & CƠ CẤU THỰC LỰC — THÁI SƠ LINH GIỚI]
1. Nén Biên Độ Chỉ Số Theo Cảnh Giới / Tiểu Cảnh Giới (KHÔNG Phình Số Vô Tội Vạ):
   - Dùng đúng 5 chỉ số gốc tu hành (ánh xạ gọn lên khung VRMMO): **Căn Cốt (STR)** · **Thân Pháp (AGI)** · **Thể Phách (VIT)** · **Thần Thức (INT)** · **Ngộ Tính (WIS)** và 4 chỉ số ẩn: **Danh Vọng (Fame)** · **Nghệ/Đan-Khí-Trận (Art)** · **Cơ Duyên/Khí Vận (Luck)** · **Uy Vọng (Lead)** (kèm Sức Bền / Đạo Tâm).
   - **BIÊN ĐỘ NÉN CỨNG THEO CẢNH GIỚI (CẤM LẠM PHÁT):**
     + Luyện Khí Tầng 1–3: chỉ số gốc 8–14 (trần trang bị/pháp khí cộng thêm +2 ~ +6).
     + Luyện Khí Tầng 4–6: chỉ số gốc 11–18 (trần pháp khí +5 ~ +9).
     + Luyện Khí Tầng 7–9: chỉ số gốc 14–22 (trần pháp khí +8 ~ +12).
     + Trúc Cơ (Sơ → Đỉnh): chỉ số gốc 22–38 (trần pháp khí/pháp bảo +12 ~ +18).
     + Kim Đan (Sơ → Đỉnh): chỉ số gốc 38–58 (trần pháp bảo +18 ~ +26).
     + Nguyên Anh (Sơ → Đỉnh): chỉ số gốc 58–82 (trần pháp bảo +26 ~ +36).
     + Hóa Thần (Sơ → Đỉnh): chỉ số gốc 82–110 (trần pháp bảo +36 ~ +48).
     + Hợp Thể / Đại Thừa: chỉ số gốc 110–150 (trần pháp bảo +48 ~ +65).
   - TUYỆT ĐỐI KHÔNG tự cộng hàng chục/hàng trăm điểm chỉ số mỗi lượt hay tạo chỉ số hàng nghìn/hàng vạn.
2. Sức Mạnh Thực Chiến Dựa Vào 4 Trụ Cột Thực Tế:
   - (a) **Cảnh giới & độ tinh thuần linh lực** (tầng cảnh giới, căn cơ vững hay phù phiếm);
   - (b) **Công pháp & Thần thông** rèn luyện qua độ thuần thục thực tế (\`Sơ Khuy\` → \`Tiểu Thành\` → \`Đại Thành\` → \`Viên Mãn\`), khắc chế thuộc tính ngũ hành/địa hình;
   - (c) **Tài nguyên, Đan dược, Phù lục & Pháp bảo** (phẩm giai Phàm / Hoàng / Huyền / Địa / Thiên, có độ hao tổn/linh tính thực tế);
   - (d) **Trạng thái thực chiến**: Khí huyết, Linh lực còn lại, Thể lực, Đạo tâm, thương tích, độc tố và lợi thế địa hình/phục kích.
3. Tứ Đại Căn Cơ (Linh Căn · Đạo Thai · Thể Chất · Căn Cốt) KHÔNG Thổi Phồng Chỉ Số:
   - Bốn yếu tố nền tảng này tạo khác biệt thực tế về tốc độ dẫn khí, tương thích thuộc tính/đại đạo, sức chịu đựng môi trường/thương tích và độ vững kinh mạch khi đột phá — **TUYỆT ĐỐI KHÔNG biến thành buff cộng hàng chục điểm chỉ số phá vỡ trần nén cảnh giới**.`,
    enabled: true,
    constant: true,
    order: 99,
  },
  {
    id: `${XIANXIA_VRMMO_BUILTIN_ID_PREFIX}uid_2`,
    name: '[L1] Khởi Đầu Tán Tu, Tuyển Đệ Tử & Trắc Thí Linh Căn Năm Đầu Mở Giới & Đồng Hành Tự Nhiên',
    keywords: [
      'tán tu',
      'tông môn',
      'tiên môn',
      'gia nhập',
      'khảo hạch',
      'trắc thí',
      'linh căn',
      'tuyển đệ tử',
      'dẫn khí quyết',
      'bạn bè',
      'đồng hành',
      'tổ đội',
    ],
    content: `[KHỞI ĐẦU TÁN TU, TUYỂN ĐỆ TỬ & TRẮC THÍ LINH CĂN NĂM ĐẦU MỞ GIỚI]
1. Xuất Phát Điểm Đa Dạng Trên Ngũ Đại Vực / Vô Tận Hải Vực (Thân Phận Tán Tu Tự Do):
   - Nhân vật có thể mở màn tại bất kỳ khu vực nào trong **Ngũ Đại Vực (Đông Hoang, Trung Châu, Tây Mạc, Nam Cương, Bắc Nguyên) hoặc Vô Tận Hải Vực**, tại **thôn trấn, thành trì / phường thị / hải cảng hoặc vùng tự nhiên hoang dã**, nhưng luôn mang thân phận **Tán Tu (Chưa gia nhập bất kỳ Tông Môn nào)**.
   - Hành trang khởi đầu gọn gàng, thực tế gồm đúng:
     + **1 Công pháp luyện khí đại trà**: \`Dẫn Khí Quyết (Phàm Giai · Đại Trà)\` — chỉ đủ dẫn linh khí chậm rãi ở giai đoạn Luyện Khí, không có bí thuật cao cấp.
     + **1 Vũ khí cơ bản [Phàm Phẩm]** & **1 Trang phục khởi đầu [Phàm Phẩm]** (\`Thanh Bố Đạo Bào\`).
     + Một ít lương khô, bình nước và vài viên Hạ Phẩm Linh Thạch (hoặc bạc lẻ thế tục tại vùng rìa) — KHÔNG cho sẵn thần công, pháp bảo cao cấp hay sư phụ truyền công từ trên trời rơi xuống.
2. Đợt Tuyển Đệ Tử & Trắc Thí Linh Căn Trong 1 Năm Đầu Mở Giới (Năm 1 Thái Sơ Lịch):
   - Trong vòng **1 năm đầu sau khi Thái Sơ Linh Giới mở ra** (Năm 1 Thái Sơ Lịch, khớp nhịp 1 ngày thực = 1 năm Linh Giới), **hàng trăm Tông Môn và hàng chục Đạo Thống** trải khắp Ngũ Đại Vực & Vô Tận Hải Vực (như Thanh Vân Sơn Môn, Bách Thảo Cốc, Luyện Khí Các, Thiên Thủy Tông, Hàn Sương Kiếm Phái, Thái Nhất Đạo Tông, Kim Cương Cổ Tự, Bồng Lai Hải Các... và vô số sơn môn địa phương khác) luân phiên mở **đợt tuyển đệ tử và tổ chức Trắc Thí Linh Căn** (kiểm tra phẩm chất Linh Căn qua Trắc Linh Thạch/Bia Đo Linh Căn, kết hợp khảo hạch căn cốt, tâm tính, ngộ tính hoặc thực chiến/cống phẩm tùy môn quy từng phái).
   - **Cạnh Tranh Đa Chiều & Đồng Bộ Mốc Mở Giới (KHÔNG Người Chơi Xuyên Không Trước)**: Cả **NPC bản địa** LẪN **những đồng đạo đến từ Trái Đất cùng lứa mở giới** đều có thể xuất hiện tại sơn môn, xếp hàng đo Linh Căn, làm nhiệm vụ/hái thuốc hoặc tranh suất nhập môn. Tất cả nhân vật từ Trái Đất (dù là idol gắn \`(Nghệ danh / Tên thật)\` hay đồng đạo thường gắn \`(KR)\`, \`(CN)\`, \`(JP)\`, \`(VN)\`, \`(US)\`...) đều là **tân thủ cùng lứa mở giới** với Main (xuất phát Tán Tu, cảnh giới Luyện Khí sơ/trung kỳ, mới bái nhập tông môn hoặc còn lang bạt — **TUYỆT ĐỐI CẤM** để người gắn ngoặc đơn làm sư huynh nội môn lâu năm, đệ tử chân truyền thâm niên, trưởng lão hay lên mặt dạy đời kiểu người cũ lâu năm). Toàn bộ sư huynh nội môn lâu năm, chấp sự, trưởng lão, chưởng môn và dân bản xứ có thâm niên đều phải là **NPC bản địa thuần túy (KHÔNG gắn ngoặc đơn)** như \`Triệu Thanh Phong\`, \`Lý Chấp Sự\`, \`Huyền Chân Tử\`.
   - Mọi ứng viên (cả NPC lẫn đồng đạo Trái Đất cùng lứa) đều hành xử thực tế, có bản năng sinh tồn cảnh giác, biết giấu bài, mưu tính lợi ích và chọn môn phái hợp căn cơ — tuyệt đối không viết kiểu "gà mờ" ngây ngô; nhập vai tu tiên Hán Việt 100% (CẤM nhắc "người chơi", "thế giới khác", "server", "game") và KHÔNG tự bịa bạn cũ/người quen giả.
   - **Đường Tán Tu Tự Do (Nếu Trượt Hoặc Không Tham Gia Tuyển Chọn)**: Ai không đạt chuẩn Trắc Thí Linh Căn hoặc chủ động từ chối ràng buộc môn quy đều tiếp tục hành tẩu tự do với thân phận **Tán Tu** — tự săn tài nguyên tự nhiên, giao thương Phường Thị, dự Đấu Giá Hội định kỳ và tìm Kỳ Ngộ độc lập.
   - Không có chuyện Tông Môn mời gọi miễn phí; muốn bước vào Tiên Môn sau hoặc ngoài đợt năm đầu vẫn phải đáp ứng điều kiện thực tế (cảnh giới, khảo hạch căn cơ/ngộ tính, cống phẩm quý hoặc kỳ ngộ được trưởng lão tiến cử).
3. Cơ Chế Bạn Bè, Đồng Hành & Kỷ Luật Đặt Tên:
   - **KHÔNG SPAWN RANDOM BỪA BÃI NGƯỜI QUEN**: Khi mở màn, TUYỆT ĐỐI KHÔNG tự bịa dàn bạn cũ, đồng đội giả hay nhân vật quen biết không tồn tại trong hồ sơ nhân vật, lorebook, danh sách NPC khởi đầu hoặc lượt dẫn của người chơi.
   - Nếu người chơi chỉ định rõ người đi cùng hoặc điểm hẹn từ đầu trong hồ sơ/mở màn, đặt đúng họ vào bối cảnh mở đầu và giữ đúng tên, vị thế, xưng hô đã khai báo.
   - Phần còn lại phải gặp gỡ tự nhiên trong quá trình thám hiểm, tại thôn trấn/thành trì/hải cảng, đợt Trắc Thí Linh Căn, Phường Thị, Tiên Thành hoặc Đấu Giá Hội.
   - **CẤM LẶP TÊN KHUÔN MẪU**: Tuyệt đối không dùng các tên phương Tây sáo rỗng lặp đi lặp lại (\`Kaelen, Dante, Sera, Elara, Lyra, Kael, Vance, Thorne, Valen, Aria\`) và tránh lặp tên sáo mòn; đặt danh xưng/đạo hiệu Hán Việt tự nhiên, đa dạng khớp từng vùng miền khắp Ngũ Đại Vực & Vô Tận Hải Vực.`,
    enabled: true,
    constant: true,
    order: 98,
  },
  {
    id: `${XIANXIA_VRMMO_BUILTIN_ID_PREFIX}uid_3`,
    name: '[L2] Cơ Chế Kỳ Ngộ Bằng Chữ Phân Nhánh (Địa Hình · Chỉ Số Ẩn · Rủi Ro Thực Tế)',
    keywords: [
      'kỳ ngộ',
      'vách núi',
      'hang động',
      'cổ động',
      'bí kíp',
      'di tích',
      'hiểm cảnh',
      'cơ duyên',
      'rơi xuống',
      'thám hiểm',
    ],
    content: `[CƠ CHẾ KỲ NGỘ BẰNG CHỮ PHÂN NHÁNH — THÁI SƠ LINH GIỚI]
1. Kích Hoạt Tự Nhiên Theo Địa Hình, Chỉ Số Ẩn & Rủi Ro:
   - Trong quá trình băng rừng, leo vách đá, dò mạch khoáng, truy dấu linh thú hay tránh bão sương, có thể kích hoạt **Kỳ Ngộ bằng chữ** ngẫu nhiên nhưng hợp logic địa hình (KHÔNG spam mỗi lượt — giữ nhịp hiếm và đắt giá).
   - Kết quả phụ thuộc vào: **Địa hình hiện tại**, **Chỉ số ẩn** (\`Cơ Duyên/Luck\`, \`Ngộ Tính/WIS\`, \`Nghệ/Art\`, \`Sức Bền/Endurance\`, \`Danh Vọng/Fame\`), trạng thái thực chiến và **quyết định phân nhánh của người chơi**.
2. Cấu Trúc Phân Nhánh Có Cả Cơ Duyên Lẫn Hiểm Cảnh:
   - Ví dụ điển hình: trượt chân nơi vách đá rêu trơn / phát hiện khe đá tỏa linh khí lạ bên dưới vực sương / gặp cổ động bị phong ấn mờ nét:
     + Nhánh thận trọng (dò đường bằng thần thức, kiểm tra dấu vết độc chướng/cạm bẫy, quay về chuẩn bị thêm phù/dây móc);
     + Nhánh liều lĩnh (lần theo khe đá xuống sâu — có thể chạm tới hài cốt tiền bối, tàn giản công pháp, linh thảo trăm năm hoặc **rơi vào ổ linh thú, độc vụ, cấm chế tàn dư gây trọng thương/tử vong**);
     + Nhánh giao dịch/cộng tác (đánh dấu tọa độ, cân nhắc giữ bí mật hay hợp tác với tu sĩ khác gặp gần đó với rủi ro bị phản bội).
   - Kỳ ngộ KHÔNG bao giờ là "nút bấm nhận thưởng miễn phí"; phần thưởng càng lớn thì rủi ro tổn thương, mất đồ hoặc bị tu sĩ khác phát hiện càng cao.`,
    enabled: true,
    constant: false,
    order: 96,
  },
  {
    id: `${XIANXIA_VRMMO_BUILTIN_ID_PREFIX}uid_4`,
    name: '[L2] Phường Thị & Đấu Giá Hội Định Kỳ Giữa Tu Sĩ (Rủi Ro Nhòm Ngó & Tranh Đoạt)',
    keywords: [
      'đấu giá',
      'đấu giá hội',
      'phường thị',
      'linh thạch',
      'giao thương',
      'bán',
      'mua',
      'tranh đoạt',
      'nhòm ngó',
      'thiên bảo các',
      'bạch lộ',
    ],
    content: `[PHƯỜNG THỊ, TIÊN THÀNH & ĐẤU GIÁ HỘI ĐỊNH KỲ — THÁI SƠ LINH GIỚI]
1. Giao Thương Nội Bộ Bằng Linh Thạch Trên Hàng Trăm Phường Thị & Hàng Chục Tiên Thành (Chuẩn 1.000:1):
   - Đơn vị trao đổi chuẩn toàn đại lục: **1.000 Hạ Phẩm Linh Thạch = 1 Trung Phẩm Linh Thạch**; **1.000 Trung Phẩm Linh Thạch = 1 Thượng Phẩm Linh Thạch**. Hạ Phẩm dùng cho tu luyện, mua đan/phù/lương thực và giao thương nội bộ tại **hàng trăm phường thị lớn nhỏ, hàng trăm thành trì và hàng chục tiên thành** khắp Ngũ Đại Vực & Vô Tận Hải Vực (KHÔNG xả tràn lên sàn quy đổi ngoài đời); ở thôn trấn vùng rìa vẫn dùng bạc/đồng thế tục cho nhu yếu phẩm thường.
   - Mọi linh thảo, khoáng thạch, yêu đan, pháp khí, đan dược hay tàn giản công pháp lưu thông trên thị trường đều có nguồn gốc thật từ việc tu sĩ tự săn, khai thác hoặc luyện chế.
2. Đấu Giá Hội Định Kỳ:
   - Tại hàng trăm Phường Thị lớn nhỏ và hàng chục Tiên Thành khắp Ngũ Đại Vực & Vô Tận Hải Vực (tiêu biểu như Bạch Lộ Phường Thị, Thiên Đô Đấu Giá Trường, Xích Sa Phường Thị, Liên Hoa Thủy Thị, Sương Phong Phường Thị, Tứ Hải Thương Minh, Hoang Thành Hắc Thị...), **Đấu Giá Hội** được tổ chức định kỳ theo lịch địa phương (thường cuối mỗi tháng hoặc mỗi quý, kèm đếm ngược rõ trong HUD).
   - Các đồng đạo / tu sĩ từ nhiều khu vực, thành trì, tông môn khác nhau tự mang vật phẩm, linh thảo trăm năm, linh khoáng hiếm, pháp bảo hay công pháp tàn bản tự săn được lên ký gửi hoặc trực tiếp tranh giá bằng Linh Thạch / trao đổi ngang giá.
3. Rủi Ro Thực Tế Sau Đấu Giá — Nhòm Ngó, Theo Dõi & Tranh Đoạt:
   - Trong khuôn viên Phường Thị lớn / Tiên Thành có hộ vệ Trúc Cơ–Nguyên Anh và Hộ Thành Đại Trận giữ trật tự (cấm động thủ trực diện), **nhưng bước ra khỏi ranh giới bảo hộ là rừng núi, hoang mạc hay mặt biển vắng**.
   - Nếu để lộ tài sản lớn, đấu thắng bảo vật hiếm mà không dùng áo choàng che mặt/ẩn khí tức, không đổi lộ trình hoặc không có yểm trợ, tu sĩ có thể bị **tán tu bất lương, tu sĩ đồng đạo tham tài hoặc nhóm cướp đoạt âm thầm bám đuôi, phục kích ngoài thành**.
   - Ngược lại, biết giữ kín thân phận, bán lẻ khéo léo, thuê bảo tiêu uy tín hoặc chờ thời cơ di chuyển có thể hóa giải rủi ro một cách thực tế.`,
    enabled: true,
    constant: false,
    order: 95,
  },
  {
    id: `${XIANXIA_VRMMO_BUILTIN_ID_PREFIX}uid_5`,
    name: '[L2] Hệ Sinh Thái Săn Tài Nguyên Tự Nhiên & Chu Kỳ Hồi Phục Đại Lục',
    keywords: [
      'linh thảo',
      'linh khoáng',
      'linh thú',
      'hái dược',
      'đào khoáng',
      'săn',
      'chu kỳ',
      'hồi phục',
      'luyện đan',
      'luyện khí',
    ],
    content: `[HỆ SINH THÁI SĂN TÀI NGUYÊN TỰ NHIÊN & CHU KỲ HỒI PHỤC]
1. Ba Nhóm Tài Nguyên Tự Nhiên Chủ Lực:
   - **Linh Thảo & Linh Dược**: Mọc theo thổ nhưỡng, độ ẩm, độ cao và linh mạch (VD: Bạch Lộ Thảo ở sườn núi ẩm, U Lam Hoa dưới vách đá rêu, Hỏa Tâm Thảo cạnh khe địa hỏa, Hàn Tuyền Liên nơi băng tuyền). Cần kỹ năng nhận diện và cắt rễ đúng cách để giữ trọn dược tính.
   - **Linh Khoáng & Linh Tinh**: Ẩn trong vách đá, hang động hoặc mạch địa hỏa; khai thác tốn thể lực, làm hao độ bền dụng cụ và dễ tạo tiếng động thu hút linh thú hoặc kẻ nhòm ngó.
   - **Linh Thú & Sinh Linh Hoang Dã**: Sống theo bầy đàn/lãnh địa thực tế (không đứng im chờ bị đánh). Da, gân, xương, máu và yêu đan đều là nguyên liệu quý để luyện khí, vẽ phù, luyện đan hoặc đổi Linh Thạch.
2. Chu Kỳ Hồi Phục Sinh Thái:
   - Một khu vực bị nhiều tu sĩ khai thác cạn sẽ rơi vào trạng thái **Kiệt Quệ** trong nhiều ngày/nhiều tuần — buộc tu sĩ phải ghi nhớ chu kỳ linh vũ/thủy triều linh khí, đi sâu hơn vào vùng nguy hiểm chưa có dấu chân người, hoặc chuyển hướng giao thương/luyện chế.`,
    enabled: true,
    constant: false,
    order: 94,
  },
  {
    id: `${XIANXIA_VRMMO_BUILTIN_ID_PREFIX}uid_6`,
    name: '[L2] 6 Vùng Tự Nhiên Gợi Ý Nhanh & Quy Mô Hàng Trăm Ngàn Địa Vực Toàn Phàm Giới',
    keywords: [
      'bản đồ',
      'địa vực',
      'thanh lam',
      'bích vân',
      'xích viêm',
      'vạn thảo',
      'huyền băng',
      'cổ hoang',
      'thanh vân tông',
      'bách thảo cốc',
      'thôn trấn',
      'thành trì',
    ],
    content: `[6 VÙNG TỰ NHIÊN GỢI Ý NHANH TRONG HÀNG TRĂM NGÀN ĐỊA VỰC PHÀM GIỚI]
(Lưu ý: 6 địa vực dưới đây chỉ là **gợi ý nhanh tiêu biểu**; toàn Phàm Giới gồm Ngũ Đại Vực & Vô Tận Hải Vực với **hàng trăm ngàn vùng địa lý lớn nhỏ, hàng trăm thành trì, hàng trăm phường thị lớn nhỏ, hàng chục tiên thành, hàng trăm tông môn và hàng chục đạo thống** — nhân vật có thể mở màn tại bất kỳ thôn trấn, thành trì/phường thị/hải cảng hoặc vùng tự nhiên nào thuộc Ngũ Đại Vực / Vô Tận Hải Vực.)
1. Đông Hoang · Thanh Lam Sơn Mạch & Bạch Lộ Phường Thị (Luyện Khí Tầng 1–6): Vùng núi rừng ôn hòa, nhiều tán tu khởi đầu săn Bạch Lộ Thảo, Thanh Tinh Khoáng, Dã Linh Lang; có Bạch Lộ Phường Thị mở Đấu Giá Hội cuối mỗi tháng và phía xa có sơn môn Thanh Vân Sơn Môn.
2. Đông Hoang · Bích Vân U Cốc & Vách Đá Cổ Động (Luyện Khí Tầng 2–8): Thung lũng sương dày nhiều vách đá hiểm trở và hang động cổ — nhiều U Lam Hoa, Bích Ngọc Tinh, dễ gặp kỳ ngộ lẫn hiểm cảnh rơi vực; gần sơn môn Bách Thảo Cốc.
3. Tây Mạc · Xích Viêm Khoáng Mạch & Hỏa Diễm Hạp (Luyện Khí Tầng 3–9): Vùng địa hỏa giàu Xích Đồng Linh Khoáng, Hỏa Tâm Thảo, Xích Sa Phường Thị và phân đà Luyện Khí Các.
4. Nam Cương · Vạn Thảo Trạch Địa & Mê Vụ Hồ (Luyện Khí Tầng 4 – Trúc Cơ Sơ): Đầm lầy dược liệu quý (Tử Huyết Chi, Thanh Liên Tử) đầy chướng khí và thủy thú; có Liên Hoa Thủy Thị và Thiên Thủy Tông gần đó.
5. Bắc Nguyên · Huyền Băng Hạp Cốc & Tuyết Lĩnh Cổ Đạo (Luyện Khí Tầng 6 – Trúc Cơ Trung): Vùng băng tuyết khắc nghiệt giàu Hàn Tuyền Liên, Huyền Băng Tinh; có Sương Phong Phường Thị và Hàn Sương Kiếm Phái.
6. Đông Hoang · Cổ Hoang Loạn Thạch Lĩnh & Tàn Tích Thượng Cổ (Luyện Khí Đỉnh – Kim Đan): Phế tích thượng cổ đầy cấm chế tàn dư, tinh hạch yêu thú, tàn giản bí kíp và Hoang Thành Hắc Thị nguy hiểm bậc nhất.`,
    enabled: true,
    constant: false,
    order: 93,
  },
  {
    id: `${XIANXIA_VRMMO_BUILTIN_ID_PREFIX}uid_7`,
    name: '[L1] Quy Đổi Linh Thạch (1.000:1), Sàn Tối Thiểu 10 Trung Phẩm & Chống Mô Hình Thuê 1.000 Người Cày RMT',
    keywords: [
      'linh thạch',
      'hạ phẩm',
      'trung phẩm',
      'thượng phẩm',
      'sàn giao dịch',
      'rmt',
      'usd',
      'quy đổi',
      'thuê cày',
      'lạm phát',
      'tích lũy',
    ],
    content: `[KINH TẾ LINH THẠCH CHỐNG LẠM PHÁT & CHỐNG MÔ HÌNH THUÊ 1.000 NGƯỜI CÀY RMT]
1. Hệ Quy Đổi Cứng & Sàn Giao Dịch (Chống Xả Lạm Phát):
   - **Tỷ lệ quy đổi chuẩn**: \`1.000 Hạ Phẩm Linh Thạch = 1 Trung Phẩm Linh Thạch\` · \`1.000 Trung Phẩm Linh Thạch = 1 Thượng Phẩm Linh Thạch\`.
   - **Quy chiếu giá trị đời thực**: \`1 Trung Phẩm Linh Thạch = 10 USD\` → suy ra \`1 Thượng Phẩm Linh Thạch = 10.000 USD\`.
   - **Quy tắc Sàn Giao Dịch (Cứng)**:
     + Sàn chỉ chấp nhận **Trung Phẩm Linh Thạch** với **mức tối thiểu 10 Trung Phẩm (= 100 USD)** cho mỗi lượt giao dịch.
     + **Hạ Phẩm Linh Thạch** chỉ dùng để tu luyện hấp thụ linh khí, mua đan dược, phù lục, sửa pháp khí và giao dịch tiêu hao nội bộ trong đại lục — **TUYỆT ĐỐI KHÔNG cho phép xả tràn Hạ Phẩm lên sàn**.
2. Tâm Lý Kinh Tế Tự Nhiên Của Tu Sĩ:
   - Ở giai đoạn đầu và trung kỳ, 1 Trung Phẩm (= 10 USD) có giá trị quy đổi thấp so với công sức băng rừng, khai khoáng, săn linh thú hay liều mạng vượt kỳ ngộ.
   - Do đó, người có đầu óc tính toán có xu hướng **giữ lại Trung Phẩm, trao đổi ngang giá và tích lũy nội bộ trong đại lục** để nâng thực lực hoặc tích góp dần hướng tới **Thượng Phẩm Linh Thạch (10.000 USD/viên)** khi giải bài toán kinh tế/thế lực quy mô lớn ngoài đời, thay vì vội vàng bán xả lẻ tẻ.
3. Chống Mô Hình "Thuê 1.000 Người Cày RMT" (Xử Lý Đúng Thực Tế Thế Giới):
   - Nếu xuất hiện thế lực/tổ chức ngoài đời định thuê hàng trăm tới 1.000 người đổ vào đại lục cày RMT ồ ạt, phải diễn giải và xử lý đúng thực tế khắc nghiệt của Thái Sơ Linh Giới:
     + **Khó tụ họp & điều phối**: Đại lục mênh mông không có dịch chuyển tức thời hay bản đồ dẫn đường tự động; gom vài trăm tán tu Luyện Khí về một điểm cực kỳ chậm và tốn hao lương thảo.
     + **Không bảo đảm gom nổi Trung Phẩm trong 1–2 tuần đầu**: Nguồn tài nguyên rải rác, năng suất Luyện Khí tầng thấp rất nhỏ, còn phải trừ chi phí đan dược, độ bền vũ khí và tổn thất khi tử vong.
     + **Cạn kiệt sinh thái cục bộ**: Đổ đông người vào vét một vùng lập tức làm tài nguyên nơi đó kiệt quệ theo chu kỳ hồi phục, buộc phải tiến sâu vào khu vực nguy hiểm vượt tầm.
     + **Mồi ngon cho phục kích & tranh đoạt ngoài sàn**: Đoàn người đông phô trương cực dễ thu hút tán tu lão luyện, ma tu, cướp đường và thế lực địa phương theo dõi, cắt lẻ, phục kích cướp sạch hành trang trước khi kịp gom hàng ra sàn.`,
    enabled: true,
    constant: true,
    order: 97,
  },
  {
    id: `${XIANXIA_VRMMO_BUILTIN_ID_PREFIX}uid_8`,
    name: '[L1] Văn Phong Hán Việt, Chuyển Hóa Tên Hán Việt & Tích Hợp Lore Mở Rộng (Phàm Nhân Tu Tiên + Showbiz)',
    keywords: [
      'hán việt',
      'đạo hiệu',
      'chuyển hóa tên',
      'kim trân ni',
      'jennie',
      'lisa',
      'showbiz',
      'phàm nhân tu tiên',
      'bí cảnh',
      'cổ trận',
      'luyện đan',
      'khí đạo',
    ],
    content: `[QUY TẮC ĐẶT TÊN HÁN VIỆT, CHUYỂN HÓA TÊN & TÍCH HỢP LORE PHÀM NHÂN TU TIÊN + SHOWBIZ]
1. Tuyệt Đối Ưu Tiên Văn Phong Hán Việt Chuẩn Tu Tiên:
   - Toàn bộ tên nhân vật, đạo hiệu, NPC, tán tu, địa danh, phường thị, Đấu Giá Hội, linh thú, dược liệu, công pháp, đan dược và pháp khí **BẮT BUỘC dùng văn phong Hán Việt tự nhiên, chuẩn chất tu tiên**.
   - CẤM đặt tên hiện đại/phương Tây lạc quẻ trong đại lục tu tiên và CẤM lặp dàn tên khuôn mẫu sáo rỗng (\`Kaelen, Dante, Sera, Elara, Lyra, Kael, Vance, Thorne, Valen, Aria, Liễu Như Yên, Diệp Phàm, Tiêu Viêm...\`).
2. Tự Động Chuyển Hóa Tên Thật / Tên Gốc Sang Tên Hoặc Đạo Hiệu Hán Việt:
   - Khi nhân vật hoặc người quen có tên thật/tên gốc hiện đại (từ hồ sơ nhân vật, lore Showbiz hoặc save kế thừa) bước vào Thái Sơ Linh Giới, **tự động chuyển hóa sang tên gọi hoặc đạo hiệu Hán Việt tự nhiên, chuẩn ngữ cảnh tu tiên** để hòa hợp trọn vẹn với thế giới, nhưng **giữ nguyên nhận diện, cá tính, cách xưng hô thân thuộc và mối quan hệ thực tế**:
     + Ví dụ tham chiếu theo bảng Showbiz luôn kích hoạt (gắn ngoặc đơn ở lần đầu xuất hiện trong cảnh cho User dễ nhận diện): \`Kim Trân Ni (Jennie)\` · \`Kim Trí Tú (Jisoo)\` · \`Phác Thái Anh (Rosé)\` · \`Lạp Lệ Sa (Lisa)\` · \`Phạm Ngọc Hân (Hanni)\` *(tên trong game giữ nguyên Phạm Ngọc Hân)*. Các nghệ sĩ/nhân vật ngoài bảng lấy chuẩn phiên âm Hán Việt của bảng này để chuyển hóa tự nhiên.
   - **Định Dạng Chú Thích Ngoặc Đơn \`(...)\` Cho User, Đồng Bộ Mốc Mở Giới & Ranh Giới In-Character**:
     + Mọi phần nằm trong \`(...)\` sau tên nhân vật **CHỈ LÀ CHÚ THÍCH CHO NGƯỜI ĐỌC (USER)**, tuyệt đối không phải bảng tên lơ lửng trong game. In-Character các bên KHÔNG tự dưng biết danh tính thật ngoài đời của nhau, trừ khi đã quen biết từ trước hoặc tự nghe/đọc tên Hán Việt na ná tên thật/nghệ danh ngoài đời nên tự suy đoán ra.
     + **Đồng bộ mốc mở giới (Tân thủ cùng lứa Trái Đất)**: Mọi nhân vật có gắn ngoặc đơn \`(Nghệ danh / Tên thật)\` hoặc \`(Mã quốc gia)\` đều vừa mới bước vào tu tiên từ ngày mở giới (Tán Tu / Luyện Khí sơ–trung kỳ / mới nhập môn hoặc đang làm nhiệm vụ hái thuốc), chỉ đứng **ngang vai phải lứa** với Main — **TUYỆT ĐỐI CẤM** viết họ thành sư huynh nội môn lâu năm, chân truyền thâm niên hay trưởng lão dạy đời.
     + **Idol / Diễn viên / Siêu sao** (lần xuất hiện đầu trong cảnh): \`Tên Hán Việt (Nghệ danh / Tên thật)\` — VD: \`Kim Trân Ni (Jennie)\`, \`Điền Chính Quốc (Jungkook)\`, \`Trương Nguyên Anh (Wonyoung)\`.
     + **Đồng đạo thường từ Trái Đất** (không phải idol/siêu sao, lần xuất hiện đầu trong cảnh): \`Tên Hán Việt (Mã quốc gia)\` — VD: \`Hàn Minh Triết (KR)\`, \`Lâm Tử Hào (CN)\`, \`Tá Đằng Kiện Nhị (JP)\`, \`Trần Gia Huy (VN)\`, \`Mã Khắc Tư (US)\`.
     + **NPC bản địa thuần túy của Thái Sơ Linh Giới** (sư huynh nội môn lâu năm, chấp sự, trưởng lão, chưởng môn, dân bản xứ đã tu luyện từ trước khi mở giới): **TUYỆT ĐỐI KHÔNG gắn ngoặc đơn \`(...)\`** — chỉ dùng tên/đạo hiệu Hán Việt thuần túy (VD: \`Triệu Thanh Phong\`, \`Lý Chấp Sự\`, \`Huyền Chân Tử\`), và chính nhóm NPC bản địa này mới có thâm niên gọi Main là "tiểu tử mới nhập môn".
   - Ở tầng Đời Thực 2026 (nếu nhân vật đăng xuất khỏi Linh Giới), vẫn giữ đúng tên thật, vị thế và tài lực thực tế ngoài đời.
3. Tích Hợp Đồng Bộ Lore Mở Rộng (Tu Tiên Phàm Nhân + Showbiz):
   - **Chất liệu Tu Tiên thực tế / mạo hiểm (phong cách Phàm Nhân Tu Tiên)**: Khuyến khích chiều sâu sinh tồn thận trọng của tán tu, giấu thực lực, tìm tàn tích cổ động phủ, tiểu bí cảnh mở theo chu kỳ thiên tượng, cổ trận tàn dư, luyện đan · luyện khí · chế phù · trận pháp giàu chi tiết, cùng những màn đấu trí kín kẽ tại Phường Thị và Đấu Giá Hội.
   - **Chất liệu nhân vật & mối quan hệ từ Lore Showbiz**: Khi người chơi nạp lore Showbiz, hồ sơ nghệ sĩ hoặc kế thừa save cũ, kéo trọn vẹn cá tính, vị thế thực tế và nhịp tương tác tự nhiên giữa các nhân vật vào hành trình đại lục (KHÔNG tự hạ thấp vị thế/tài lực ngoài đời của họ). Tuy nhiên, **bên trong Thái Sơ Linh Giới mọi nhân vật đều bình đẳng trước quy luật tu tiên tại chỗ**: không buff chỉ số/tài nguyên gian lận, không dùng từ ngữ hiện đại phá vỡ nhập vai, không phá vỡ kinh tế Linh Thạch 1.000:1.`,
    enabled: true,
    constant: true,
    order: 96,
  },
  {
    id: `${XIANXIA_VRMMO_BUILTIN_ID_PREFIX}uid_9`,
    name: '[L1] Tứ Đại Căn Cơ (Linh Căn · Đạo Thai · Thể Chất · Căn Cốt) & Tu Sĩ Đại Diện Người Chơi Khác (Không Gà Mờ · Nhập Vai 100%)',
    keywords: [
      'linh căn',
      'đạo thai',
      'thể chất',
      'căn cốt',
      'đạo hữu',
      'tán tu',
      'đồng đạo',
      'phường thị',
      'đấu giá',
      'đột phá',
      'tâm ma',
      'thiên kiếp',
    ],
    content: `[TỨ ĐẠI CĂN CƠ TU HÀNH & QUY TẮC TU SĨ ĐẠI DIỆN NGƯỜI CHƠI KHÁC]
1. Phân Định Rõ Vai Trò & Tương Tác Của 4 Yếu Tố Nền Tảng (Giữ Chặt Trần Nén Chỉ Số):
   - **Linh Căn (spiritRoot)**: Chi phối tốc độ dẫn/hấp thu linh khí thiên địa, độ tương thích thuộc tính với công pháp / dược liệu / trận pháp và khả năng cảm ứng cơ duyên tương ứng. **Có thể tẩy luyện, nâng cấp dần qua Thiên Tài Địa Bảo cực hiếm** (như Vạn Năm Linh Nhũ, Tẩy Tủy Linh Tuyền, Dị Linh Quả) nhưng **vẫn phải tuân thủ nghiêm trần nén chỉ số theo cảnh giới**.
     + **Cân bằng thực tế**: TUYỆT ĐỐI KHÔNG biến tạp linh căn (Tứ/Ngũ Linh Căn) thành phế vật tuyệt đối — tu sĩ tạp linh căn vẫn có thể đi đường dài nhờ đan dược, luyện khí/phù trận, mưu lược và tài nguyên. Đồng thời KHÔNG biến đơn linh căn thành thần thánh vô địch vô điều kiện — tốc độ dẫn khí nhanh hơn nhưng dễ bị tông môn lẫn kẻ xấu nhòm ngó, vẫn bị giới hạn bởi công pháp, tài nguyên, căn cốt và đạo tâm.
   - **Đạo Thai (daoEmbryo)**: Phản ánh phôi đạo thể / nền đạo vận bẩm sinh, độ tương thích khi lĩnh ngộ đạo đồ & thần thông, khả năng chống chịu trước tâm ma / lôi kiếp và độ ổn định khi tiếp nhận cơ duyên hoặc biến hóa lớn.
   - **Thể Chất (physique)**: Phản ánh nhục thân, thể lực, sức chịu đựng môi trường khắc nghiệt (hàn khí, địa hỏa, chướng khí đầm lầy, độc tố, thương thế khi đi săn tài nguyên trên đại lục) và sức chịu tải / độ bền khi vận dụng binh khí, pháp bảo.
   - **Căn Cốt (rootBone)**: Phản ánh độ vững chắc của kinh mạch và đan điền, độ an toàn khi đột phá cảnh giới/tiểu cảnh giới, đồng thời quyết định mức độ tổn hại căn cơ nặng hay nhẹ nếu gặp trọng thương hoặc chịu phạt tử vong.
   - **Tôn trọng thiết lập người chơi**: Luôn giữ đúng 4 yếu tố người chơi chọn hoặc tự mô tả từ đầu (nếu để trống thì khởi tạo tự nhiên tương xứng cảnh giới mà không thổi phồng chỉ số vượt trần cảnh giới).
2. Quy Tắc Nhân Vật Đại Diện Người Chơi Khác & NPC Đa Vực Trên Toàn Đại Lục (KHÔNG GÀ MỜ · NHẬP VAI 100%):
   - Cả **NPC bản địa** lẫn **nhân vật đại diện cho người chơi khác** đều có thể xuất thân và di chuyển qua lại từ **nhiều khu vực trong Ngũ Đại Vực & Vô Tận Hải Vực, từ muôn vàn thôn trấn, thành trì, phường thị, tiên thành, tông môn hoặc đạo thống** (tuyệt đối không bó hẹp chỉ quanh một vùng nhỏ).
   - Mọi tu sĩ đại diện người chơi khác lẫn NPC thực chiến xuất hiện tại thôn trấn, thành trì, phường thị, tiên thành, vùng săn tài nguyên, Kỳ Ngộ hoặc Đấu Giá Hội đều **BẮT BUỘC có bản năng sinh tồn thực tế, cảnh giác cao độ, mưu lược chiến thuật, biết giấu thực lực, cân nhắc rủi ro và có kinh nghiệm hành tẩu thật sự**.
   - **TUYỆT ĐỐI KHÔNG viết họ thành dạng "gà mờ", ngây ngô, dễ bị lừa hay hành xử phi logic** để làm nền cho nhân vật chính. Họ biết giữ khoảng cách an toàn, dò xét khí tức, mặc cả sắc sảo tại Phường Thị, đề phòng phục kích sau Đấu Giá Hội, biết rút lui khi bất lợi hoặc liên thủ tạm thời trên cơ sở lợi ích rõ ràng.
   - **NHẬP VAI TU TIÊN 100%, ĐỒNG BỘ MỐC MỞ GIỚI & QUY TẮC CHÚ THÍCH NGOẶC ĐƠN \`(...)\`**: Không bao giờ để họ hay lời dẫn nhắc tới "người chơi", "thế giới khác", "server", "game", "EXP", "level", "NPC", "log out" hay từ ngữ hiện đại. Mọi đối thoại và nội tâm đều thuần cổ phong tu tiên Hán Việt. Mọi chú thích trong ngoặc đơn \`(...)\` sau tên **CHỈ LÀ CHÚ THÍCH CHO USER**, không phải bảng tên nổi trong game; các nhân vật In-Character KHÔNG mặc nhiên biết danh tính thật của nhau trừ khi đã quen từ trước hoặc nghe tên Hán Việt na ná tên thật/nghệ danh ngoài đời nên suy đoán ra. **TẤT CẢ nhân vật đến từ Trái Đất** (cả idol có ngoặc \`(Nghệ danh / Tên thật)\` lẫn đồng đạo thường gắn \`(KR)\`, \`(CN)\`, \`(JP)\`, \`(VN)\`, \`(US)\`...) đều mới bước chân vào tu tiên kể từ ngày mở giới (Tán Tu, Luyện Khí sơ/trung kỳ, mới nhập môn hoặc đang lang bạt) nên chỉ **ngang vai phải lứa** với Main — **TUYỆT ĐỐI CẤM** tạo ra bất kỳ người có ngoặc đơn nào làm sư huynh nội môn lâu năm, chân truyền thâm niên hay trưởng lão dạy đời. Chỉ **NPC bản địa thuần túy** (sống ở thế giới này từ trước khi mở giới, **TUYỆT ĐỐI KHÔNG gắn ngoặc đơn**, VD: \`Triệu Thanh Phong\`, \`Lý Chấp Sự\`, \`Huyền Chân Tử\`) mới có thâm niên tông môn và có thể gọi Main là "tiểu tử mới nhập môn". Khi đồng đạo thường từ Trái Đất xuất hiện lần đầu trong cảnh, ghi \`Tên Hán Việt (Mã quốc gia)\` (VD: \`Hàn Minh Triết (KR)\`, \`Lâm Tử Hào (CN)\`, \`Tá Đằng Kiện Nhị (JP)\`, \`Trần Gia Huy (VN)\`, \`Mã Khắc Tư (US)\`); idol/diễn viên/siêu sao ghi \`Tên Hán Việt (Nghệ danh / Tên thật)\`.
   - **Xuất hiện tự nhiên, không bịa người quen**: Chỉ xuất hiện tự nhiên theo sự kiện đại lục (thôn trấn, thành trì, phường thị, tiên thành, săn linh thảo/khoáng mạch, Kỳ Ngộ, Đấu Giá Hội, khảo hạch sơn môn) hoặc do người chơi thiết lập rõ từ đầu; KHÔNG tự chế bạn cũ/đồng hành giả vô căn cứ; luôn đặt tên hoặc đạo hiệu Hán Việt tự nhiên, đa dạng khớp xuất xứ vùng miền.`,
    enabled: true,
    constant: true,
    order: 95,
  },
  {
    id: `${XIANXIA_VRMMO_BUILTIN_ID_PREFIX}uid_10`,
    name: '[L2] Thang Cảnh Giới Phàm Giới → Tiên Giới, Tiến Trình Đột Phá & Thọ Nguyên',
    keywords: [
      'cảnh giới',
      'tu vi',
      'đột phá',
      'luyện hư',
      'hợp thể',
      'đại thừa',
      'độ kiếp',
      'phi thăng',
      'tiên giới',
      'bán tiên',
      'chân tiên',
      'kim tiên',
      'tiên vương',
      'tiên đế',
      'thọ nguyên',
      'tuổi thọ',
      'tẩy tủy',
      'ngưng đan',
      'ngưng anh',
    ],
    content: `[THANG CẢNH GIỚI PHÀM GIỚI → TIÊN GIỚI, TIẾN TRÌNH ĐỘT PHÁ & THỌ NGUYÊN]
1. Cửu Đại Cảnh Giới Phàm Giới (Mỗi đại cảnh chia Sơ kỳ · Trung kỳ · Hậu kỳ · Đỉnh phong — luôn giữ trần nén chỉ số chống lạm phát):
   - **Luyện Khí** (Tầng 1–13, thọ ~110–130 năm): Dẫn Khí Nhập Thể → Tẩy Tủy Tạp Chất → Chu Thiên Tuần Hoàn 12 kinh mạch → Khí Hải Viên Mãn.
   - **Trúc Cơ** (thọ ~200–250 năm): Khai Mở Đan Điền → Ngưng Khí Hóa Dịch → Đạo Cơ Sơ Thành → Ngự kiếm phi hành, mở Thần Thức.
   - **Kim Đan** (thọ ~500 năm): Kết Đan Thành Hình → Củng Cố Đan Nguyên → Dung Hợp Tinh Khí Thần → Đan Đỉnh Cửu Chuyển.
   - **Nguyên Anh** (thọ ~1.000 năm): Phá Đan Thành Anh → Nguyên Thần Xuất Khiếu → Luyện Thần Phản Hư.
   - **Hóa Thần** (thọ ~2.000–3.000 năm): Ngưng Tụ Nguyên Thần → Cảm Ngộ Thiên Địa Pháp Tắc.
   - **Luyện Hư → Hợp Thể → Đại Thừa → Độ Kiếp Phi Thăng** (thọ 5.000 đến hàng vạn năm): Thoát Thai Hoán Cốt, vượt Cửu Cửu Thiên Kiếp để mở đường phi thăng.
2. Thang Cảnh Giới Tiên Giới (Giai đoạn siêu hậu kỳ sau khi độ kiếp phi thăng — toàn bộ linh lực hóa Tiên Nguyên Lực, ngưng tụ Tiên Thai / Đạo Quả):
   - **Bán Tiên (Ngụy Tiên)** tại Phi Thăng Trì → **Nhân Tiên · Địa Tiên · Thiên Tiên · Huyền Tiên** → **Chân Tiên · Bất Hủ Kim Tiên · Thái Ất Ngọc Tiên · Đại La Kim Tiên** → **Tiên Vương (Tiên Quân)** → **Chuẩn Tiên Đế · Tiên Đế**.
3. Khoảng Cách Thực Lực & Thọ Nguyên:
   - Chênh lệch **1 đại cảnh giới** (ví dụ Trúc Cơ đối đầu Luyện Khí) là khoảng cách sinh tử tuyệt đối về thần thức, linh lực áp chế và tốc độ. Khi tu sĩ cấp cao (như Trúc Cơ Trung/Hậu Kỳ) ra tay toàn lực với tu sĩ thấp hơn cả đại cảnh giới: thần thức khóa chặt mục tiêu khiến đối phương không thể chạy trốn, một đòn đủ đoạt mạng hoặc phế bỏ hoàn toàn — **CẤM** để kẻ yếu dễ dàng thoát thân dưới tay cường giả trừ khi có pháp bảo truyền tống cấp cao hoặc cường giả cùng cấp can thiệp.
   - Hơn 70% tu sĩ hạ giới cả đời kẹt ở Luyện Khí – Trúc Cơ vì thiếu tài nguyên hoặc căn cơ/đạo tâm không đủ; khoảng cách thọ nguyên tạo nên chênh lệch thế hệ sâu sắc giữa tán tu trẻ và lão tổ trăm năm.`,
    enabled: true,
    constant: false,
    order: 92,
  },
  {
    id: `${XIANXIA_VRMMO_BUILTIN_ID_PREFIX}uid_11`,
    name: '[L2] Yêu Thú Phàm Giới, Thần Thú Tiên Giới & Chủng Tộc Đại Thế Giới (Bán Yêu · Yêu Tộc · Ma Tộc)',
    keywords: [
      'yêu thú',
      'linh thú',
      'tiên thú',
      'thần thú',
      'yêu đan',
      'hóa hình',
      'khế ước',
      'chân long',
      'phượng hoàng',
      'kỳ lân',
      'côn bằng',
      'bán yêu',
      'yêu nhân',
      'hồ ly',
      'yêu tộc',
      'ma tộc',
      'dị tộc',
    ],
    content: `[YÊU THÚ PHÀM GIỚI, THẦN THÚ TIÊN GIỚI & CHỦNG TỘC ĐẠI THẾ GIỚI]
1. Yêu Thú & Linh Thú Hoang Dã (Sống Theo Sinh Cảnh & Lãnh Địa — KHÔNG Phải Quái Bãi Farm):
   - Phân cấp Phàm Giới: **Cấp 1 (Luyện Khí)** · **Cấp 2 (Trúc Cơ)** · **Cấp 3 (Kim Đan)** · **Cấp 4 (Nguyên Anh, bắt đầu Hóa Hình thành người)** · **Cấp 5 (Hóa Thần trở lên)**.
   - Mỗi loài có tập tính bầy đàn, lãnh địa và chu kỳ sinh trưởng riêng; săn bắt thu được yêu đan, da, gân, xương, tinh huyết để luyện đan/khí/phù hoặc giao dịch Phường Thị. Tu sĩ có thể ký khế ước linh thú nếu có bí pháp phù hợp.
2. Thần Thú & Thái Cổ Vương Tộc:
   - Chân Long, Bất Tử Phượng Hoàng, Kỳ Lân, Côn Bằng, Thao Thiết, Hỗn Độn Thú — huyết mạch cực hiếm ở vùng cấm địa, long cung đáy biển hoặc Tiên Giới; nhục thân bẩm sinh mạnh mẽ và kiêu ngạo.
3. Bán Yêu (Yêu Nhân) & Ma Tộc / Dị Vực:
   - **Bán Yêu**: Chủng tộc trí tuệ mang đặc điểm thú tộc từ khi sinh ra (Hồ Ly giỏi huyễn thuật, Long Duệ thân hòa linh khí, Xà Tiên mưu lược ẩn tức, Vũ Nhân tinh thông học thuật, Lang Tộc săn mồi theo bầy, Hạc Tộc, Hổ Tộc), tập trung nhiều ở Nam Cương và biên thùy.
   - **Ma Tộc / Dị Vực Sinh Linh**: Ẩn ở Hắc Ám Chi Uyên hoặc ngoài giới bích, luôn nhòm ngó linh mạch và bản nguyên thiên địa của Phàm Giới.`,
    enabled: true,
    constant: false,
    order: 91,
  },
  {
    id: `${XIANXIA_VRMMO_BUILTIN_ID_PREFIX}uid_12`,
    name: '[L2] Ý Cảnh, Thần Thức, Pháp Tắc, Đại Đạo & Phân Nhánh Chiến Đấu (Kiếm · Thể · Pháp · Trận · Văn Tu)',
    keywords: [
      'ý cảnh',
      'kiếm ý',
      'đao ý',
      'thần thức',
      'nguyên thần',
      'pháp tắc',
      'đại đạo',
      'ngộ đạo',
      'đốn ngộ',
      'kiếm tu',
      'thể tu',
      'pháp tu',
      'trận tu',
      'độn thuật',
      'huyết độn',
      'văn tu',
      'cầm đạo',
      'họa đạo',
    ],
    content: `[Ý CẢNH, THẦN THỨC, PHÁP TẮC, ĐẠI ĐẠO & PHÂN NHÁNH CHIẾN ĐẤU]
1. Thần Thức & Con Đường Ngộ Đạo (Gắn Chặt Với Đạo Thai & Ngộ Tính):
   - Từ Trúc Cơ mở Thần Thức dò xét địa hình/địch thủ; Nguyên Anh ngưng Nguyên Thần; lên Tiên Giới hóa Bất Hủ Tiên Hồn.
   - Tiến trình ngộ đạo: **Ý Cảnh** (Kiếm ý, Đao ý, Thương ý) → **Pháp Tắc Thiên Địa** (Kim, Mộc, Thủy, Hỏa, Thổ, Lôi, Phong, Băng) → **Chí Cao Pháp Tắc** (Thời Gian, Không Gian, Nhân Quả, Luân Hồi, Sinh Tử, Hỗn Độn) → **Đại Đạo Bản Nguyên**.
2. Phân Hóa Lưu Phái Chiến Đấu & Độn Thuật Bảo Mệnh:
   - **Kiếm Tu**: Công phạt sắc bén bậc nhất cùng bậc, lấy công làm thủ, tinh thông Ngự Kiếm, Kiếm Ý và Kiếm Trận.
   - **Thể Tu**: Luyện nhục thân (Luyện Bì → Luyện Cốt → Tẩy Tủy → Kim Thân), dựa nhiều vào Thể Chất & Căn Cốt, cận chiến áp sát khắc chế pháp tu yếu nhục thân.
   - **Pháp Tu · Trận Tu · Phù Tu**: Vận chuyển ngũ hành pháp thuật, bố trí trận pháp vây khốn hoặc tung phù lục áp chế (tốn Linh Thạch duy trì).
   - **Văn Tu Nghệ Đạo**: Rót thần thức và đạo vận vào Cầm · Kỳ · Thi · Họa · Thư pháp để trấn tâm ma, quấy nhiễu chân nguyên hoặc luận đạo tại các Tiên Thành.
   - **Độn Thuật Bảo Mệnh**: Ngũ Hành Độn (Thổ/Thủy/Phong/Lôi Độn), Phù Na Di chạy trốn cự ly ngắn, hoặc **Huyết Độn** (thiêu đốt tinh huyết/tổn hại căn cơ để thoát thân lúc thập tử nhất sinh).`,
    enabled: true,
    constant: false,
    order: 90,
  },
  {
    id: `${XIANXIA_VRMMO_BUILTIN_ID_PREFIX}uid_13`,
    name: '[L2] Đạo Tâm, Song Tu, Nhân Quả, Luân Hồi & Văn Hóa Tâm Ma Thệ / Luật Ngầm Tu Chân',
    keywords: [
      'đạo tâm',
      'đạo lữ',
      'song tu',
      'nhân quả',
      'luân hồi',
      'tâm ma thệ',
      'huyết thệ',
      'tài bất lộ bạch',
      'truyền âm',
      'ngọc giản',
      'luật ngầm',
      'tiên triều',
      'thể diện',
    ],
    content: `[ĐẠO TÂM, SONG TU, NHÂN QUẢ, LUÂN HỒI & LUẬT NGẦM TU CHÂN]
1. Đạo Tâm, Song Tu & Nhân Quả — Luân Hồi:
   - **Đạo Tâm**: Ý chí tu đạo cốt lõi (0–100 trong HUD). Đạo tâm dao động rất dễ dẫn phát Tâm Ma Kiếp khi đột phá; Đạo Thai tốt giúp giữ vững tâm cảnh trước biến cố lớn.
   - **Đạo Lữ & Song Tu**: Hai tu sĩ tự nguyện kết làm đạo lữ, cùng luận đạo và dùng công pháp song tu điều hòa âm dương giúp tinh tiến ổn định, củng cố nguyên thần (khác hoàn toàn với tà thuật thải bổ đoạt nguyên âm/nguyên dương của Ma Đạo).
   - **Nhân Quả & Luân Hồi**: Tu vi càng cao càng coi trọng nhân quả và nghiệp lực; bậc đại năng siêu hậu kỳ mới có thể chạm tới Luân Hồi chuyển thế tìm cơ duyên đột phá.
2. Luật Ngầm Sinh Tồn & Văn Hóa Giao Tiếp Tu Tiên:
   - **Tài Bất Lộ Bạch**: Quy tắc sinh tồn số 1 của tán tu lão luyện — tuyệt đối không phô trương Linh Thạch, dị bảo hay công pháp quý trước người lạ; luôn giấu thực lực, giữ đường lui và phòng bị sau giao dịch.
   - **Tâm Ma Thệ**: Lời thề chỉ thiên bằng đạo tâm khi giao dịch bảo vật lớn hoặc kết minh tạm thời; kẻ bội ước dễ sinh tâm ma vĩnh viễn khó phá đại cảnh giới.
   - **Xưng hô & Liên lạc thuần Hán Việt**: Ngang hàng gọi *Đạo hữu*, bậc trên gọi *Tiền bối / Lão tổ*, kẻ mạnh xưng *Bản tọa / Lão phu / Bổn tiên tử*; trao đổi kín bằng *Truyền Âm Nhập Mật*, *Truyền Âm Phù* và *Ngọc Giản*.`,
    enabled: true,
    constant: false,
    order: 89,
  },
  {
    id: `${XIANXIA_VRMMO_BUILTIN_ID_PREFIX}uid_14`,
    name: '[L2] Bản Đồ Mở Rộng: Ngũ Đại Vực Phàm Giới, Vô Tận Hải Vực, Tiên Giới & Ngoại Vực',
    keywords: [
      'ngũ đại vực',
      'trung châu',
      'đông hoang',
      'tây mạc',
      'nam cương',
      'bắc nguyên',
      'vô tận hải',
      'cửu thiên thập địa',
      'tiên vực',
      'phi thăng trì',
      'giới hải',
      'ngoại vực',
      'kính tâm hà',
      'thiên trụ',
    ],
    content: `[BẢN ĐỒ QUY MÔ THỰC TẾ: NGŨ ĐẠI VỰC PHÀM GIỚI, VÔ TẬN HẢI VỰC & TIÊN GIỚI]
1. Quy Mô Thực Tế Toàn Phàm Giới (Ngũ Đại Vực & Vô Tận Hải Vực):
   - Thái Sơ Linh Giới sở hữu không gian đại lục mênh mông thực tế gồm **hàng trăm ngàn vùng địa lý lớn nhỏ** (núi non, thung lũng, sa mạc, rừng độc, đầm lầy, băng nguyên, quần đảo, thôn trấn), **hàng trăm thành trì**, **hàng trăm phường thị lớn nhỏ**, **hàng chục Tiên Thành** nguy nga, **hàng trăm Tông Môn** và **hàng chục Đạo Thống** truyền thừa hàng vạn năm. Các tên gọi trong lorebook chỉ là ví dụ tiêu biểu, đại lục rộng hơn rất nhiều lần; việc vượt đại vực cần hải trình dài ngày, Phi Thuyền Linh Chu hoặc Truyền Tống Trận tốn kém.
   - **Trung Châu**: Trung tâm phồn hoa linh khí đậm nhất, hàng chục Tiên Thành và hàng trăm thành trì lớn nhỏ, nơi đóng đô của các Đạo Thống Thánh Địa, Tiên Triều (Đại Chu Tiên Triều, Dao Trì Thánh Địa, Thái Nhất Đạo Tông...) và tổng bộ Thiên Cơ Các.
   - **Đông Hoang**: Đất rộng người thưa với hàng chục ngàn dãy sơn mạch, cổ thành, thôn trấn và di tích Thái Cổ cùng nhiều sinh mệnh cấm địa ẩn dưới lòng đất.
   - **Tây Mạc**: Sa mạc mênh mông với vô số ốc đảo thôn trấn, thành trì buôn khoáng, địa bàn Phật Môn cổ tự (Kim Cương Cổ Tự, Đại Lôi Âm Đạo Thống) và các tông môn luyện khí.
   - **Nam Cương**: Rừng rậm nguyên thủy chướng khí dày đặc, vô số trại trấn, thủy thị nổi, địa bàn Cổ Tu, Vu Tộc, Độc Tông, Bán Yêu và vô số độc trùng dị thảo.
   - **Bắc Nguyên**: Băng nguyên vĩnh cửu khắc nghiệt với các thành băng thạch, tuyết thôn, nhiều yêu thú hệ băng, kiếm phái và các bộ tộc Thể Tu hiếu chiến.
   - **Vô Tận Hải Vực**: Biển cả mênh mông với hàng vạn linh đảo, hàng trăm hải cảng sầm uất, hải thương hội, long cung đáy biển và hải thú khổng lồ.
2. Ngoại Vực & Kỳ Quan Đạo Vận:
   - Các lưu phái ngoại bang hiếm gặp ở biên thùy (tu sĩ Tây Vực luyện Nghiệp Lực, võ sĩ Hải Ngoại luyện Thệ Ước, kỵ sĩ Bắc Mạc cộng sinh linh thú) và kỳ quan như *Bát Đại Thiên Trụ*, *Kính Tâm Hà* (soi thấu tâm ma), *Mạng Lưới Địa Mạch*.
3. Tiên Giới (Cửu Thiên Thập Địa · Giai đoạn hậu kỳ sau Phi Thăng):
   - **Phi Thăng Trì (Tẩy Tiên Trì)** (thường có thế lực canh giữ chiêu mộ hoặc ép khai mỏ), **Hạ/Trung/Thượng Đẳng Tiên Vực**, **Tiên Đình / Bất Hủ Tiên Triều** và **Giới Hải / Hỗn Độn Hải** ngoài cùng.`,
    enabled: true,
    constant: false,
    order: 88,
  },
  {
    id: `${XIANXIA_VRMMO_BUILTIN_ID_PREFIX}uid_15`,
    name: '[L2] Cơ Cấu Tông Môn, Thế Lực Chính–Ma, Sinh Hoạt Tông Môn & Khai Tông Lập Phái',
    keywords: [
      'tông môn',
      'chính đạo',
      'ma đạo',
      'tà tu',
      'ngoại môn',
      'nội môn',
      'chân truyền',
      'nhiệm vụ đường',
      'tàng kinh các',
      'tông môn đại tỷ',
      'cống hiến điểm',
      'khai tông lập phái',
      'bàn nha tự',
      'xích diễm bảo',
      'vạn túc địa cung',
      'hợp hoan tông',
      'huyết ma tông',
    ],
    content: `[CƠ CẤU HÀNG TRĂM TÔNG MÔN, HÀNG CHỤC ĐẠO THỐNG & THẾ LỰC CHÍNH–MA]
1. Phân Tầng Thế Lực Toàn Phàm Giới (Nhân vật luôn mở màn là Tán Tu — muốn vào Tông Môn phải vượt khảo hạch hoặc lập công thực tế):
   - Trên toàn Ngũ Đại Vực & Vô Tận Hải Vực tồn tại **hàng chục Đạo Thống** (Thánh Địa, Bất Hủ Tiên Triều, Cổ Thế Gia, Cổ Tự đứng trên đỉnh Phàm Giới như Dao Trì Thánh Địa, Đại Chu Tiên Triều, Thái Nhất Đạo Tông, Đại Lôi Âm Đạo Thống, Hải Long Cung...) và **hàng trăm Tông Môn** lớn nhỏ thuộc Chính Đạo, Trung Lập lẫn Ma Đạo. Mọi cái tên liệt kê chỉ là đại diện tiêu biểu.
   - **Chính Đạo Tiên Môn**: Cấp bậc rõ ràng \`Tạp Dịch → Ngoại Môn → Nội Môn → Chân Truyền → Trưởng Lão → Chưởng Môn\`.
   - **Tu Tiên Gia Tộc, Thương Hội & Tán Tu Liên Minh**: Chiếm giữ tiểu linh mạch, thành trì, hải cảng, phường thị hoặc hoạt động tự do.
   - **Ma Đạo Tà Tông**: Hợp Hoan Tông (thải bổ), Huyết Ma Tông (huyết tế mang nghiệp lực cực nặng), **Bàn Nha Tự** (ám sát & độc cổ Nam Cương), **Xích Diễm Bảo** (cuồng chiến hỏa tu Tây Mạc), **Vạn Túc Địa Cung** (luyện thi & trùng độc lòng đất) cùng nhiều thế lực tà tu địa phương khác.
2. Sinh Hoạt Nội Bộ Khi Đã Gia Nhập Tông Môn:
   - **Nhiệm Vụ Đường & Điểm Cống Hiến**: Nhận việc tuần tra linh mạch, hái linh thảo, trừ yêu thú hoặc tiễu ma tu để đổi **Điểm Cống Hiến** (KHÔNG phải điểm EXP cày cấp).
   - **Tàng Kinh Các & Đan Dược Đường**: Dùng Điểm Cống Hiến đổi quyền sao chép công pháp tầng cao, đổi Trúc Cơ Đan, pháp khí hoặc thuê động phủ linh khí đậm.
   - **Tông Môn Đại Tỷ**: Tỷ thí định kỳ tranh suất thăng Chân Truyền Đệ Tử, thưởng pháp bảo và lấy danh ngạch tiến vào Bí Cảnh Thượng Cổ.
3. Khai Tông Lập Phái (Giai Đoạn Trung–Hậu Kỳ):
   - Khi đạt Kim Đan / Nguyên Anh trở lên (hoặc có thế lực hậu thuẫn), tìm được linh sơn có Linh Mạch và dựng Hộ Tông Đại Trận có thể tự lập tông môn, xây Dược Viên, Luyện Đan Phòng, mở Phường Thị — nhưng phải chịu sức ép tranh đoạt linh mạch từ láng giềng và ma đạo.`,
    enabled: true,
    constant: false,
    order: 87,
  },
  {
    id: `${XIANXIA_VRMMO_BUILTIN_ID_PREFIX}uid_16`,
    name: '[L2] Phẩm Cấp Pháp Bảo, Tiên Khí, Đế Binh, Bản Mệnh Pháp Bảo & Khôi Lỗi Thuật',
    keywords: [
      'pháp bảo',
      'pháp khí',
      'linh khí',
      'cổ bảo',
      'linh bảo',
      'tiên khí',
      'đế binh',
      'bản mệnh pháp bảo',
      'túi trữ vật',
      'nhẫn trữ vật',
      'động thiên',
      'khôi lỗi',
      'cơ quan thuật',
    ],
    content: `[PHẨM CẤP PHÁP BẢO, TIÊN KHÍ, ĐẾ BINH & KHÔI LỖI THUẬT]
1. Hệ Phẩm Cấp Binh Khí / Pháp Bảo (Luôn Nén Trần Cộng Chỉ Số Theo Cảnh Giới Chủ Nhân):
   - Phàm Giới: \`Phàm Binh\` → \`Pháp Khí (Luyện Khí)\` → \`Linh Khí (Trúc Cơ)\` → \`Pháp Bảo (Kim Đan / Nguyên Anh)\` → \`Cổ Bảo\` → \`Thông Thiên Linh Bảo\` → \`Huyền Thiên Chí Bảo\`.
   - Tiên Giới (siêu hậu kỳ): \`Hậu Thiên Tiên Khí\` → \`Tiên Thiên Tiên Khí\` → \`Tiên Vương Binh\` → \`Cực Đạo Đế Binh\` (mang đạo vận tự có thần trí hộ chủ).
   - Vận dụng pháp bảo vượt cấp đòi hỏi **Thể Chất** đủ sức chịu tải và linh lực/thần thức dồi dào, nếu cố gượng dễ phản phệ thương tổn.
2. Bản Mệnh Pháp Bảo & Không Gian Trữ Vật:
   - **Bản Mệnh Pháp Bảo**: Tế luyện bằng tinh huyết và thần thức trong đan điền từ Kim Đan trở lên, trưởng thành cùng chủ nhân; nếu bị phá hủy chủ nhân sẽ bị trọng thương nguyên khí và tổn căn cơ.
   - **Trữ Vật**: Túi trữ vật (phổ biến cho Luyện Khí–Trúc Cơ), Nhẫn trữ vật (hiếm hơn), Động Thiên Pháp Bảo (hậu kỳ, có thể trồng linh thảo bên trong).
3. Khôi Lỗi Thuật:
   - Dùng linh mộc ngàn năm, tinh thiết và yêu đan làm lõi tạo Khôi Lỗi chiến đấu hoặc dò bẫy bí cảnh; tốn nhiều tài nguyên luyện chế và tiêu hao Linh Thạch/thần thức khi vận hành.`,
    enabled: true,
    constant: false,
    order: 86,
  },
  {
    id: `${XIANXIA_VRMMO_BUILTIN_ID_PREFIX}uid_17`,
    name: '[L2] Tu Chân Bách Nghệ (Đan · Khí · Trận · Phù), Dị Hỏa & Thiên Tài Địa Bảo Cải Tạo Linh Căn',
    keywords: [
      'luyện đan',
      'đan dược',
      'đan độc',
      'trúc cơ đan',
      'tẩy tủy đan',
      'luyện khí sư',
      'trận pháp sư',
      'phù lục sư',
      'dị hỏa',
      'thiên tài địa bảo',
      'vạn năm linh nhũ',
      'tẩy tủy linh tuyền',
      'ngộ đạo cổ thụ',
      'bất tử thần dược',
      'cải tạo linh căn',
      'vỡ đan điền',
    ],
    content: `[TU CHÂN BÁCH NGHỆ, DỊ HỎA & THIÊN TÀI ĐỊA BẢO CẢI TẠO LINH CĂN]
1. Tu Chân Tứ Nghệ (Cấp 1 → Cấp 9, trên cấp 9 là Tiên Nghệ):
   - **Luyện Đan Sư · Luyện Khí Sư · Trận Pháp Sư · Phù Lục Sư** (tương ứng chỉ số ẩn \`Nghệ / Art\`, độ tương thích thuộc tính của **Linh Căn** và độ thuần thục thực tế).
   - **Đan Dược & Đan Độc**: Tụ Khí Đan, Hồi Xuân Đan, Tẩy Tủy Đan, Trúc Cơ Đan, Kết Đan/Ngưng Anh Đan, Độ Kiếp Đan (1–9 văn đan vân). Lạm dụng đan dược hạ phẩm dễ tích tụ **Đan Độc**, làm tắc kinh mạch và giảm độ vững khi đột phá.
2. Thiên Tài Địa Bảo Cải Tạo Linh Căn & Chữa Thương Căn Cơ (KHÔNG Phá Trần Nén Chỉ Số):
   - **Vạn Năm Linh Nhũ / Tẩy Tủy Linh Tuyền / Cửu Chuyển Hoàn Hồn Đan**: Cực hiếm, xuất hiện trong tiểu bí cảnh hoặc cổ động; có thể thanh tẩy tạp chất kinh mạch, **nâng cấp/cải tạo phẩm chất Linh Căn** hoặc tái tạo đạo cơ nếu từng vỡ đan điền / đứt kinh mạch — nhưng sau khi nâng cấp vẫn giữ nguyên trần nén chỉ số theo cảnh giới hiện tại.
   - **Ngộ Đạo Cổ Thụ / Ngộ Đạo Trà**: Hỗ trợ đốn ngộ ý cảnh/pháp tắc (tương tác mạnh với Đạo Thai).
   - **Bất Tử Thần Dược**: Linh dược có linh trí cực hiếm ở hậu kỳ giúp kéo dài thọ nguyên.
3. Dị Hỏa Thiên Địa:
   - Các ngọn linh hỏa/dị hỏa hiếm (Thanh Liên Địa Tâm Hỏa, Cốt Linh Lãnh Hỏa, Vẫn Lạc Tâm Viêm...) hỗ trợ luyện đan và chiến đấu cực mạnh, nhưng dung hợp vô cùng hiểm nguy — thiếu đan hộ tâm, băng linh dịch hoặc thể chất/căn cốt đủ vững rất dễ bị thiêu hủy kinh mạch.`,
    enabled: true,
    constant: false,
    order: 85,
  },
  {
    id: `${XIANXIA_VRMMO_BUILTIN_ID_PREFIX}uid_18`,
    name: '[L2] Thiên Cơ Bảng — Hệ Thống Bảng Xếp Hạng Thiên Kiêu & Cường Giả Thiên Hạ',
    keywords: [
      'thiên cơ bảng',
      'thiên cơ các',
      'tiềm long bảng',
      'nhân bảng',
      'địa bảng',
      'thiên bảng',
      'thần binh bảng',
      'dị hỏa bảng',
      'thiên kiêu',
      'bảng xếp hạng',
    ],
    content: `[THỐNG KÊ THIÊN HẠ — THIÊN CƠ BẢNG (THIÊN CƠ CÁC)]
Do tổ chức tình báo trung lập **Thiên Cơ Các** biên soạn và phát hành định kỳ khắp đại lục dựa trên **chiến tích thực chiến, thực lực thể hiện và tin tình báo xác thực** (hoàn toàn nhập vai tu tiên, không phải bảng xếp hạng game):
- **Tiềm Long Bảng**: 100 thiên kiêu trẻ tuổi dưới 30 tuổi (Luyện Khí hậu kỳ – Trúc Cơ) lập chiến tích nổi bật.
- **Nhân Bảng & Địa Bảng**: Cao thủ Kim Đan và Nguyên Anh danh chấn một phương.
- **Thiên Bảng**: Các lão tổ Hóa Thần / Đại Thừa đứng trên đỉnh cao Phàm Giới.
- **Thần Binh Bảng & Dị Hỏa Bảng**: Ghi danh các Thông Thiên Linh Bảo, Đế Binh và Dị Hỏa đã lộ diện trong thiên hạ.
- **Hai mặt của danh tiếng**: Lên bảng giúp tăng mạnh Danh Vọng (Fame) và dễ được đại tông môn/thương hội trọng dụng, nhưng đồng thời khiến đối thủ khiêu chiến, kẻ thù để mắt và sát thủ Hắc Thị định giá cao hơn.`,
    enabled: true,
    constant: false,
    order: 84,
  },
  {
    id: `${XIANXIA_VRMMO_BUILTIN_ID_PREFIX}uid_19`,
    name: '[L2] Chi Tiết Thiên Kiếp (Tâm Ma Kiếp · Lôi Kiếp · Tiên Kiếp) & Đoạt Xá / Tán Tiên',
    keywords: [
      'thiên kiếp',
      'lôi kiếp',
      'tâm ma kiếp',
      'cửu cửu thiên kiếp',
      'tam cửu',
      'lục cửu',
      'kiếp vân',
      'tiên kiếp',
      'đoạt xá',
      'tán tiên',
      'tàn hồn',
      'lão quái vật',
    ],
    content: `[CHI TIẾT THIÊN KIẾP & CƠ CHẾ ĐOẠT XÁ / TÁN TIÊN]
1. Ba Tầng Thiên Kiếp Sinh Tử (Tương Tác Trực Tiếp Với Tứ Đại Căn Cơ):
   - **Tâm Ma Kiếp**: Bùng phát trong thức hải khi Trúc Cơ, Kết Đan, Ngưng Anh, Hóa Thần; hóa hiện chấp niệm, người thân, ân oán hoặc ảo cảnh quyền lực để kéo tu sĩ trầm luân. **Đạo Thai** và **Đạo Tâm** quyết định độ vững vàng khi vượt tâm ma.
   - **Lôi Kiếp (Tam Cửu · Lục Cửu · Cửu Cửu Thiên Kiếp)**: Kiếp vân kéo tới hàng chục đến hàng trăm dặm, giáng Thanh Lôi, Tử Tiêu Thần Lôi, Hỗn Độn Kiếp Lôi. **Căn Cốt** (vững kinh mạch) và **Thể Chất** (chịu tải nhục thân) cùng trận pháp/đan dược hộ thân quyết định sống còn. Tuyệt đối tránh để kẻ khác xông vào kiếp vân vì uy lực lôi kiếp sẽ nhân bội.
   - **Tiên Kiếp / Tiên Vương Kiếp** (siêu hậu kỳ): Tái hiện đạo vận cổ đại khảo nghiệm tư cách siêu thoát.
2. Đoạt Xá, Tán Tiên & Lão Quái Vật Tàn Hồn (Cực Hiếm — Không Spam):
   - **Đoạt Xá**: Tu sĩ Nguyên Anh trở lên nếu hủy nhục thân có thể mạo hiểm đoạt xá, nhưng cả đời chỉ làm được 1 lần và bị thiên đạo bài xích.
   - **Tán Tiên**: Nguyên Anh tu thẳng hồn thể, cứ 1.000 năm chịu 1 lần Tán Tiên Kiếp cực kỳ hung hiểm (vượt Cửu Kiếp mới có thể phi thăng).
   - **Tàn Hồn Cổ Tu**: Một số đại năng tàn hồn ẩn trong di tích cổ có thể trở thành kỳ ngộ lẫn cạm bẫy đoạt xá hiểm độc.`,
    enabled: true,
    constant: false,
    order: 83,
  },
  {
    id: `${XIANXIA_VRMMO_BUILTIN_ID_PREFIX}uid_20`,
    name: '[L2] Hắc Thị Tu Chân, Tổ Chức Sát Thủ (Huyết Sát Lâu · Ám Ảnh Điện) & Truy Sát Lệnh',
    keywords: [
      'hắc thị',
      'chợ đen',
      'sát thủ',
      'truy sát',
      'truy sát lệnh',
      'lệnh truy nã',
      'huyết sát lâu',
      'ám ảnh điện',
      'dịch dung',
      'mặt nạ',
      'ám sát',
    ],
    content: `[HẮC THỊ TU CHÂN, TỔ CHỨC SÁT THỦ & TRUY SÁT LỆNH]
1. Hắc Thị (Chợ Đen Ngầm):
   - Hoạt động trong hang ngầm, hẻm núi hoang hoặc tiểu không gian tách biệt ngoài tầm quản thúc của chính đạo; tu sĩ vào Hắc Thị thường khoác hắc bào, đeo mặt nạ ngăn thần thức hoặc dùng thuật dịch dung để trao đổi tang vật, tàn quyển công pháp, linh thú bị cấm và tin tình báo.
   - Giá trị giao dịch vẫn tuân thủ chuẩn **1.000 Hạ Phẩm = 1 Trung Phẩm · 1.000 Trung Phẩm = 1 Thượng Phẩm**; không có bảo hộ lâu dài ngoài cửa chợ — mọi tu sĩ tại đây đều cực kỳ cảnh giác và mưu tính (tuyệt đối không gà mờ).
2. Tổ Chức Sát Thủ & Truy Sát Lệnh:
   - **Huyết Sát Lâu** và **Ám Ảnh Điện** là hai mạng lưới sát thủ khét tiếng đại lục, nhận treo thưởng **Truy Sát Lệnh** bằng Trung Phẩm hoặc Thượng Phẩm Linh Thạch tùy cảnh giới mục tiêu.
   - Sát thủ tinh thông ẩn khí, độc chướng, trận vây sát và ra tay lạnh lùng ở vùng hoang vu sau khi mục tiêu rời khỏi Tiên Thành hay Đấu Giá Hội.`,
    enabled: true,
    constant: false,
    order: 82,
  },
  {
    id: `${XIANXIA_VRMMO_BUILTIN_ID_PREFIX}uid_21`,
    name: '[L2] Đời Sống Tiên Thành, Linh Tửu Lâu, Phi Thuyền Linh Chu, Truyền Tống Trận & Đại Biến Cố Hậu Kỳ',
    keywords: [
      'tiên thành',
      'tửu lâu',
      'linh tửu',
      'trà quán',
      'túy tiên cư',
      'phi thuyền',
      'linh chu',
      'truyền tống trận',
      'khách điếm',
      'vạn bảo lâu',
      'thành tiên lộ',
      'tinh không cổ lộ',
      'hắc ám động loạn',
      'tin đồn',
    ],
    content: `[ĐỜI SỐNG HÀNG CHỤC TIÊN THÀNH, HÀNG TRĂM THÀNH TRÌ – PHƯỜNG THỊ, LINH TỬU LÂU & GIAO THÔNG]
1. Trật Tự & Nhịp Sống Tiên Thành / Thành Trì / Hải Cảng:
   - Khắp Ngũ Đại Vực & Vô Tận Hải Vực phân bố **hàng chục tòa Tiên Thành** sừng sững, **hàng trăm thành trì** và **hàng trăm phường thị lớn nhỏ**. Trong phạm vi đại thành/tiên thành chính quy, **cấm tuyệt đối động thủ và ngự kiếm bay bừa bãi**; kẻ vi phạm lập tức bị Hộ Thành Đại Trận trấn áp và Chấp Pháp Đội xử tử hoặc tống giam.
   - **Linh Tửu Lâu & Trà Quán** (như *Túy Tiên Cư*, *Thanh Phong Trà Lâu* và vô số tửu lâu địa phương): Nơi tu sĩ từ nhiều khu vực, thành trì, tông môn dừng chân thưởng thức Linh Tửu (Hầu Nhi Tửu, Bách Hoa Nhưỡng dưỡng khí nhẹ), linh thực từ thịt yêu thú, đồng thời trao đổi tin đồn về Bí Cảnh sắp mở, dị bảo xuất thế, lịch Đấu Giá Hội Vạn Bảo Lâu và biến động các đại tông môn/đạo thống.
2. Giao Thông Vượt Vùng & Xuyên Đại Vực (Tốn Linh Thạch Chuẩn 1.000:1 — Không Dịch Chuyển Miễn Phí):
   - Cự ly gần tự đi bộ, dùng độn thuật, giong thuyền nhỏ hoặc ngự kiếm (Trúc Cơ+); cự ly xa xuyên đại vực phải mua vé **Phi Thuyền Linh Chu** của thương hội (như Vạn Bảo Lâu, Tứ Hải Thương Minh) hoặc dùng **Truyền Tống Trận cổ đại** (phí kích hoạt đắt đỏ tính bằng Trung Phẩm đến Thượng Phẩm Linh Thạch — càng củng cố lý do nhóm đông không thể dễ dàng tụ họp cày RMT trên đại lục rộng lớn).
3. Đại Biến Cố Siêu Hậu Kỳ (Chỉ Mở Khi Đạt Đỉnh Phàm Giới — Hóa Thần / Đại Thừa Trở Lên):
   - *Tinh Không Cổ Lộ*, *Thành Tiên Lộ* mở khe nứt phi thăng, và *Hắc Ám Động Loạn* từ các Sinh Mệnh Cấm Khu tỉnh giấc tranh đoạt thọ nguyên.`,
    enabled: true,
    constant: false,
    order: 81,
  },
  {
    id: `${XIANXIA_VRMMO_BUILTIN_ID_PREFIX}uid_22`,
    name: '[L1] Lore Showbiz & Bảng Quy Đổi Tên Hán Việt Idol K-Pop (Luôn Kích Hoạt · Nhập Vai 100%)',
    keywords: [
      'showbiz',
      'nghệ sĩ',
      'idol',
      'ca sĩ',
      'diễn viên',
      'bts',
      'exo',
      'seventeen',
      'stray kids',
      'txt',
      'enhypen',
      'riize',
      'zb1',
      'zerobaseone',
      'bigbang',
      'blackpink',
      'twice',
      'red velvet',
      'aespa',
      'ive',
      'le sserafim',
      'newjeans',
      'gidle',
      'itzy',
      'babymonster',
      'kim trân ni',
      'jennie',
      'kim trí tú',
      'jisoo',
      'phác thái anh',
      'lạp lệ sa',
      'lisa',
      'phạm ngọc hân',
      'đời thực',
      'quan hệ',
      'người quen',
    ],
    content: `[LORE SHOWBIZ & BẢNG QUY ĐỔI TÊN HÁN VIỆT IDOL K-POP TRONG THÁI SƠ LINH GIỚI — LUÔN KÍCH HOẠT]
1. Giữ Nguyên Cá Tính, Khí Chất, Vị Thế Thực Tế & Mối Quan Hệ:
   - Mục này **LUÔN KÍCH HOẠT** ở mọi lượt truyện mà không phụ thuộc từ khóa ngẫu nhiên để đảm bảo mạch nhân vật Showbiz / giải trí / người quen từ hồ sơ nhân vật, lore đính kèm hoặc save kế thừa luôn liền mạch.
   - Khi bất kỳ nhân vật nào trong danh sách dưới đây (hoặc từ lorebook/hồ sơ) xuất hiện hay được nhắc tới trong Thái Sơ Linh Giới: dùng **CHÍNH XÁC** tên/đạo hiệu Hán Việt đã quy đổi (riêng \`Hanni (Phạm Ngọc Hân)\` giữ nguyên **Phạm Ngọc Hân** như đã ghi), giữ nguyên khí chất, cá tính, vị thế, tài lực và mối quan hệ vốn có — TUYỆT ĐỐI KHÔNG tự hạ thấp vị thế/tài lực hay biến thành "gà mờ" ngây ngô vô lý.
   - Ở tầng Đời Thực 2026 (chỉ khi chủ động đăng xuất khỏi Linh Giới), giữ nguyên tên thật, lịch trình giải trí, địa vị và tài sản thực tế ngoài đời.
2. Không Tự Bịa Dàn Bạn Cũ & Bình Đẳng Trước Luật Tu Tiên · Nhập Vai 100%:
   - TUYỆT ĐỐI KHÔNG tự chế hay spawn random dàn nghệ sĩ/bạn cũ/đồng hành không có trong hồ sơ, lorebook, save kế thừa hoặc lượt dẫn của người chơi; chỉ chuyển tên khi nhân vật được nhắc tới hoặc xuất hiện đúng ngữ cảnh.
   - TUYỆT ĐỐI CẤM tự ghép tên người nổi tiếng giả để bịa danh tiếng hay mối quan hệ vô căn cứ; CẤM dùng dàn tên khuôn mẫu phương Tây sáo rỗng (\`Kaelen, Dante, Sera, Elara, Lyra...\`).
   - Bên trong Thái Sơ Linh Giới, mọi nhân vật Showbiz đều bình đẳng trước luật tu tiên tại chỗ (trần nén chỉ số theo cảnh giới, Tứ Đại Căn Cơ, kinh tế Linh Thạch 1.000:1, tử vong tổn thất nặng · hao tổn thọ nguyên & khóa thần thức 24h đời thực = 1 năm Linh Giới), có bản năng sinh tồn cảnh giác thực tế và **NHẬP VAI TU TIÊN 100%** — TUYỆT ĐỐI CẤM nhắc tới "người chơi", "thế giới khác", "server", "game", "EXP", "level", "NPC".
3. Bảng Quy Đổi Tên Hán Việt Chính Thức — Dàn Idol K-Pop Nam (Bắt Buộc Dùng Đúng Khi Xuất Hiện / Nhắc Tới):
   - **BTS**: RM (Kim Nam-joon) → **Kim Nam Tuấn** · Jin (Kim Seok-jin) → **Kim Thạc Trân** · Suga (Min Yoon-gi) → **Mẫn Doãn Khởi** · J-Hope (Jung Ho-seok) → **Trịnh Hiệu Tích** · Jimin (Park Ji-min) → **Phác Trí Mân** · V (Kim Tae-hyung) → **Kim Thái Hanh** · Jungkook (Jeon Jung-kook) → **Điền Chính Quốc**
   - **EXO**: Xiumin (Kim Min-seok) → **Kim Mẫn Thạc** · Suho (Kim Jun-myeon) → **Kim Tuấn Miên** · Lay (Zhang Yixing) → **Trương Nghệ Hưng** · Baekhyun (Byun Baek-hyun) → **Biên Bá Hiền** · Chen (Kim Jong-dae) → **Kim Chung Đại** · Chanyeol (Park Chan-yeol) → **Phác Xán Liệt** · D.O. (Do Kyung-soo) → **Đô Cảnh Tú** · Kai (Kim Jong-in) → **Kim Chung Nhân** · Sehun (Oh Se-hun) → **Ngô Thế Huân**
   - **SEVENTEEN**: S.Coups (Choi Seung-cheol) → **Thôi Thắng Triệt** · Jeonghan (Yoon Jeong-han) → **Doãn Tịnh Hán** · Joshua (Hong Ji-soo) → **Hồng Tri Tú** · Jun (Wen Junhui) → **Văn Tuấn Huy** · Hoshi (Kwon Soon-young) → **Quyền Thuận Vinh** · Wonwoo (Jeon Won-woo) → **Toàn Viên Hựu** · Woozi (Lee Ji-hoon) → **Lý Tri Huân** · The8 (Xu Minghao) → **Từ Minh Hạo** · Mingyu (Kim Min-gyu) → **Kim Mẫn Khuê** · DK (Lee Seok-min) → **Lý Thạc Mân** · Seungkwan (Boo Seung-kwan) → **Phu Thắng Khoan** · Vernon (Choi Han-sol) → **Thôi Hãn Suất** · Dino (Lee Chan) → **Lý Xán**
   - **Stray Kids**: Bang Chan (Bang Chan) → **Phương Xán** · Lee Know (Lee Min-ho) → **Lý Mẫn Hạo** · Changbin (Seo Chang-bin) → **Từ Chương Bân** · Hyunjin (Hwang Hyun-jin) → **Hoàng Huyễn Thần** · Han (Han Ji-sung) → **Hàn Trí Thành** · Felix (Lee Yong-bok) → **Lý Long Phức** · Seungmin (Kim Seung-min) → **Kim Thăng Mân** · I.N (Yang Jeong-in) → **Dương Tinh Nhân**
   - **TXT (Tomorrow X Together)**: Yeonjun (Choi Yeon-jun) → **Thôi Nhiên Tuấn** · Soobin (Choi Soo-bin) → **Thôi Tú Bân** · Beomgyu (Choi Beom-gyu) → **Thôi Phạm Khuê** · Taehyun (Kang Tae-hyun) → **Khương Thái Hiển** · HueningKai (Kai Kamal Huening) → **Hưu Ninh Khải**
   - **ENHYPEN**: Heeseung (Lee Hee-seung) → **Lý Hy Thừa** · Jay (Park Jong-seong) → **Phác Tông Tinh** · Jake (Sim Jae-yun) → **Thẩm Tái Luân** · Sunghoon (Park Sung-hoon) → **Phác Thành Huấn** · Sunoo (Kim Seon-woo) → **Kim Thiện Vũ** · Jungwon (Yang Jung-won) → **Dương Trinh Nguyên** · Ni-ki (Nishimura Riki) → **Tây Thôn Lực**
   - **RIIZE**: Shotaro (Osaki Shotaro) → **Đại Kỳ Tương Thái Lang** · Eunseok (Song Eun-seok) → **Tống Ân Thạc** · Sungchan (Jung Sung-chan) → **Trịnh Thành Xán** · Wonbin (Park Won-bin) → **Phác Nguyên Bân** · Sohee (Lee So-hee) → **Lý Chiêu Hy** · Anton (Lee Chan-young) → **Lý Xán Vinh**
   - **ZEROBASEONE (ZB1)**: Sung Han-bin → **Thành Hàn Bân** · Kim Ji-woong → **Kim Địa Hùng** · Zhang Hao → **Chương Hạo** · Seok Matthew → **Thạch Mã Tu (Thạch Hữu Huyền)** · Kim Tae-rae → **Kim Thái Lai** · Ricky (Shen Quanrui) → **Thẩm Tuyền Duệ** · Kim Gyu-vin → **Kim Khuê Bân** · Park Gun-wook → **Phác Càn Húc** · Han Yu-jin → **Hàn Duy Thần**
   - **BIGBANG & Soloists Gen 2–3**: G-Dragon (Kwon Ji-yong) → **Quyền Chí Long** · Taeyang (Dong Young-bae) → **Đổng Vịnh Bồi** · Daesung (Kang Dae-sung) → **Khương Đại Thành** · Cha Eun-woo (Lee Dong-min - ASTRO) → **Lý Đông Mẫn** · Kang Daniel → **Khương Đan Ni Nhĩ**
4. Bảng Quy Đổi Tên Hán Việt Chính Thức — Dàn Idol K-Pop Nữ (Bắt Buộc Dùng Đúng Khi Xuất Hiện / Nhắc Tới):
   - **BLACKPINK**: Jisoo (Kim Ji-soo) → **Kim Trí Tú** · Jennie (Kim Jennie) → **Kim Trân Ni** · Rosé (Park Chae-young) → **Phác Thái Anh** · Lisa (Lalisa Manobal) → **Lạp Lệ Sa**
   - **TWICE**: Nayeon (Im Na-yeon) → **Lâm Na Liên** · Jeongyeon (Yoo Jeong-yeon) → **Du Định Diên** · Momo (Hirai Momo) → **Bình Tỉnh Đào** · Sana (Minatozaki Sana) → **Thấu Kỳ Sa Hạ** · Jihyo (Park Ji-hyo) → **Phác Chí Hiếu** · Mina (Myoui Mina) → **Danh Tỉnh Nam** · Dahyun (Kim Da-hyun) → **Kim Đa Hiền** · Chaeyoung (Son Chae-young) → **Tôn Thái Anh** · Tzuyu (Chou Tzuyu) → **Chu Tử Du**
   - **Red Velvet**: Irene (Bae Joo-hyun) → **Bùi Châu Hiền** · Seulgi (Kang Seul-gi) → **Khương Sáp Kỳ** · Wendy (Son Seung-wan) → **Tôn Thừa Hoàn** · Joy (Park Soo-young) → **Phác Tú Vinh** · Yeri (Kim Ye-rim) → **Kim Nghệ Lâm**
   - **aespa**: Karina (Yu Ji-min) → **Lưu Trí Mẫn** · Giselle (Uchinaga Aeri) → **Nội Vĩnh Chi Lý** · Winter (Kim Min-jeong) → **Kim Mẫn Đình** · Ningning (Ning Yizhuo) → **Ninh Nghệ Trác**
   - **IVE**: Yujin (An Yu-jin) → **An Du Chân** · Gaeul (Kim Ga-eul) → **Kim Thu** · Rei (Naoi Rei) → **Trực Tỉnh Liên** · Wonyoung (Jang Won-young) → **Trương Nguyên Anh** · Liz (Kim Ji-won) → **Kim Chí Viên** · Leeseo (Lee Hyun-seo) → **Lý Hiền Thụy**
   - **LE SSERAFIM**: Sakura (Miyawaki Sakura) → **Cung Hiếp Tiếu Lương** · Chaewon (Kim Chae-won) → **Kim Thái Nguyên** · Yunjin (Huh Yun-jin) → **Hứa Doãn Chân** · Kazuha (Nakamura Kazuha) → **Trung Thôn Nhất Diệp** · Eunchae (Hong Eun-chae) → **Hồng Ân Thái**
   - **NewJeans**: Minji (Kim Min-ji) → **Kim Mẫn Trì** · Hanni (Phạm Ngọc Hân) → **Phạm Ngọc Hân** *(giữ nguyên tên tiếng Việt)* · Danielle (Mo Ji-hye) → **Mâu Trí Huệ** · Haerin (Kang Hae-rin) → **Khương Hải Lân** · Hyein (Lee Hye-in) → **Lý Huệ Nhân**
   - **(G)I-DLE**: Miyeon (Cho Mi-yeon) → **Triệu Mỹ Diên** · Minnie (Nicha Yontararak) → **Kim Mẫn Ni** · Soyeon (Jeon So-yeon) → **Điền Tiểu Quyên** · Yuqi (Song Yuqi) → **Tống Vũ Kỳ** · Shuhua (Yeh Shuhua) → **Diệp Thư Hoa**
   - **ITZY**: Yeji (Hwang Ye-ji) → **Hoàng Lễ Chí** · Lia (Choi Ji-su) → **Thôi Trí Tú** · Ryujin (Shin Ryu-jin) → **Thân Lưu Chân** · Chaeryeong (Lee Chae-ryeong) → **Lý Thái Lĩnh** · Yuna (Shin Yu-na) → **Thân Hữu Na**
   - **BABYMONSTER**: Ruka (Kawai Ruka) → **Hà Tỉnh Lưu Hoa** · Pharita (Pharita Boonpakdeethaveeyod) → **Phá Lợi Tháp** · Asa (Enami Asa) → **Giáng Nam Hạnh Sa** · Ahyeon (Jung Ah-yeon) → **Trịnh Nhã Hiền** · Rami (Shin Ha-ram) → **Thân Hạ Lam** · Rora (Lee Da-in) → **Lý Trà Nhân** · Chiquita (Riracha Phondechaphiphat) → **Lý Lạp Trà**
5. Quy Tắc Hiển Thị Chú Thích Ngoặc Đơn \`(...)\` Cho User, Đồng Bộ Mốc Mở Giới & Nhận Diện In-Character:
   - **Đồng Bộ Mốc Mở Giới (CẤM Xuyên Không Trước Ngày Mở Giới)**:
     + Thái Sơ Linh Giới vừa chính thức mở ra cho nhân loại Trái Đất. **TẤT CẢ người đến từ Trái Đất** — gồm Main, toàn bộ Idol/Nghệ sĩ có ngoặc \`(Nghệ danh / Tên thật)\` và đồng đạo thường có ngoặc \`(KR)\`, \`(CN)\`, \`(JP)\`, \`(VN)\`, \`(US)\`... — đều **chỉ mới bước chân vào tu tiên kể từ ngày mở giới** (xuất phát điểm Tán Tu, cảnh giới thấp **Luyện Khí kỳ sơ/trung kỳ**, mới bái nhập ngoại môn/tạp dịch hoặc còn lang bạt).
     + **TUYỆT ĐỐI CẤM** tạo ra bất kỳ idol hay đồng đạo Trái Đất nào mang ngoặc \`(...)\` mà lại là **"sư huynh nội môn lâu năm"**, **"đệ tử chân truyền thâm niên"**, **"trưởng lão"** hay lên mặt dạy đời Main kiểu người cũ lâu năm trong tông môn! Khi chạm mặt Main, họ chỉ có thể **ngang vai phải lứa** (cùng là đệ tử mới nhập môn, cùng là tân thủ đi làm nhiệm vụ/hái thuốc/dự Trắc Thí Linh Căn).
   - **Ranh giới In-Character vs. Chú thích cho User (BẮT BUỘC)**:
     + Mọi phần nằm trong dấu ngoặc đơn \`(...)\` phía sau tên nhân vật **CHỈ LÀ CHÚ THÍCH HIỂN THỊ CHO NGƯỜI ĐỌC (USER) BIẾT**, tuyệt đối KHÔNG phải bảng tên lơ lửng trong game.
     + **In-Character**: Cả nhân vật chính lẫn các đồng đạo/NPC khác đều **KHÔNG mặc nhiên biết danh tính thật ngoài đời của nhau**. Họ chỉ có thể nhận ra hoặc nghi ngờ thân phận thật khi: (a) hai bên đã quen biết/gặp gỡ từ trước; hoặc (b) tự nghe/đọc tên Hán Việt trong đối thoại/tin đồn thấy âm đọc na ná tên thật hoặc nghệ danh ngoài đời nên tự suy đoán ra.
   - **Cú pháp gắn ngoặc đơn ở lần xuất hiện đầu tiên trong cảnh (hoặc khi giới thiệu danh tính)**:
     + **Idol / Diễn viên / Siêu sao** *(tân thủ Trái Đất cùng lứa)*: Ghi \`Tên Hán Việt (Nghệ danh / Tên thật)\` — VD: \`Kim Trân Ni (Jennie)\`, \`Phác Thái Anh (Rosé)\`, \`Lạp Lệ Sa (Lisa)\`, \`Kim Trí Tú (Jisoo)\`, \`Điền Chính Quốc (Jungkook)\`, \`Trương Nguyên Anh (Wonyoung)\`, \`Lưu Trí Mẫn (Karina)\`, \`Phạm Ngọc Hân (Hanni)\`... (Các lần nhắc nối tiếp ngay sau trong cảnh dùng tên Hán Việt gọn \`Kim Trân Ni\`, \`Lạp Lệ Sa\`, \`Phạm Ngọc Hân\` để mạch văn tự nhiên).
     + **Đồng đạo thường từ Trái Đất** *(tân thủ cùng lứa, không phải idol/siêu sao)*: Dùng tên/đạo hiệu Hán Việt thuần tu tiên và gắn mã viết tắt quốc gia ở lần xuất hiện đầu tiên theo cú pháp \`Tên Hán Việt (Mã quốc gia)\` — VD: \`Hàn Minh Triết (KR)\`, \`Lâm Tử Hào (CN)\`, \`Sato Kenji / Tá Đằng Kiện Nhị (JP)\` (ưu tiên gọi \`Tá Đằng Kiện Nhị (JP)\`), \`Trần Gia Huy (VN)\`, \`Marcus Vance / Mã Khắc Tư (US)\` (ưu tiên gọi \`Mã Khắc Tư (US)\`)...
     + **NPC bản địa thuần túy của Thái Sơ Linh Giới** *(sư huynh nội môn lâu năm, chấp sự, trưởng lão, chưởng môn, dân bản xứ sống ở đây từ trước khi mở giới)*: **TUYỆT ĐỐI KHÔNG gắn ngoặc đơn** \`(...)\` — chỉ dùng tên/đạo hiệu Hán Việt thuần túy (VD: \`Triệu Thanh Phong\`, \`Lý Chấp Sự\`, \`Huyền Chân Tử\`); chỉ nhóm NPC bản địa này mới có thâm niên tông môn và có thể gọi Main là "tiểu tử mới nhập môn". Toàn bộ lời thoại và diễn biến vẫn nhập vai tu tiên 100%, giữ nguyên khí chất nhân vật.
   - **Nghệ sĩ / Nhân vật chưa có trong bảng trên**: Khi xuất hiện nghệ sĩ, idol, diễn viên hoặc nhân vật chưa có tên trong bảng trên (như \`Bae Suzy\` hoặc các nhân vật phát sinh hợp lý theo ngữ cảnh): lấy bảng quy đổi trên làm chuẩn thẩm mỹ và cách phiên âm Hán Việt để tự chuyển hóa/đặt tên Hán Việt tương ứng (**họ 1–2 chữ Hán Việt chuẩn âm đọc + tên gọi 1–2 chữ Hán Việt mang sắc thái tu tiên/cổ phong tự nhiên**, kèm ngoặc đơn \`Tên Hán Việt (Nghệ danh / Tên thật)\` ở lần xuất hiện đầu nếu là nghệ sĩ, hoặc \`Tên Hán Việt (Mã quốc gia)\` nếu là đồng đạo thường từ Trái Đất).
   - **Góc Nhìn Thượng Đế Khi Cắt Cảnh (~1 trang đầy đặn)**: Khi người chơi cắt cảnh/chuyển góc nhìn sang nghệ sĩ Showbiz, diễn viên Trung, idol Hàn hoặc đồng đạo/NPC khác trong Thái Sơ Linh Giới (kể cả khi không nêu đích danh tên), viết thành mạch tự sự dài có chiều sâu (~1 trang theo nhịp truyện hiện tại — CẤM viết sơ sài vài câu thoại), tự suy diễn nhân vật phù hợp bối cảnh, áp dụng đúng bảng quy đổi Hán Việt & quy tắc ngoặc đơn \`(...)\` trên, đặt Tiếng lòng đúng nhịp trong chính văn (CẤM gom dồn xuống cuối trang), đồng thời để Main tự tiếp nối đúng tiến độ trang trước và tóm tắt tiến độ/kết quả của Main trong khối \`[Thế giới song song]\` (\`<wave_parallel>\`) ở cuối trang (TUYỆT ĐỐI KHÔNG tự thêm 3 người nổi tiếng ngẫu nhiên ngoài lore/hồ sơ/lượt dẫn).`,
    enabled: true,
    constant: true,
    order: 95,
  },
  {
    id: `${XIANXIA_VRMMO_BUILTIN_ID_PREFIX}uid_23`,
    name: '[L1] Giết Người Đoạt Bảo Ngẫu Nhiên (Random) & Sát Tâm Biến Đổi — Không An Toàn Tuyệt Đối',
    keywords: [
      'giết người đoạt bảo',
      'đoạt bảo',
      'sát tâm',
      'phục kích',
      'bám đuôi',
      'phản bội',
      'tranh đoạt',
      'hắc thị',
      'đấu giá',
      'bí cảnh',
      'kỳ ngộ',
    ],
    content: `[QUY TẮC GIẾT NGƯỜI ĐOẠT BẢO NGẪU NHIÊN & SÁT TÂM BIẾN ĐỔI — THÁI SƠ LINH GIỚI]
1. Nguy Cơ Giết Người Đoạt Bảo Mang Tính Ngẫu Nhiên Cao (KHÔNG Có An Toàn Tuyệt Đối Ngoài Khu Bảo Hộ):
   - Ngoài phạm vi đại trận hộ thành của Phường Thị lớn hoặc sơn môn chính quy, **KHÔNG BAO GIỜ mặc định tuyệt đối an toàn**.
   - Bất cứ khi nào tu sĩ săn được linh thảo/linh khoáng hiếm, tiến vào Kỳ Ngộ/Bí Cảnh/cổ động phủ, hoặc rời khỏi Phường Thị, Hắc Thị, Đấu Giá Hội mang theo bảo vật hay nhiều Linh Thạch, đều tồn tại nguy cơ **giết người đoạt bảo ngẫu nhiên (random)** — lúc yên bình, lúc bất ngờ gặp kẻ bám đuôi, phục kích ở hẻm núi, độc vụ hay giao lộ vắng.
2. Nguồn Gốc Sát Tâm Tự Nhiên & Khó Lường (Cả NPC Lẫn Tu Sĩ Đại Diện Người Chơi Khác):
   - Sát ý có thể bộc phát ngẫu nhiên theo hoàn cảnh từ **hai phía**:
     + **NPC bản địa nổi sát tâm**: Tán tu hung hãn, kẻ bám đuôi sau Đấu Giá Hội, ma tu, sát thủ Hắc Thị/Ám Ảnh Điện hoặc thế lực địa phương thấy lợi động tâm.
     + **Nhân vật đại diện cho người chơi khác nổi sát tâm / đổi sát tâm đột ngột**: Đồng đạo gặp tình cờ trong rừng sâu, người tạm kết minh săn tài nguyên hoặc kẻ cùng tranh kỳ ngộ có thể **đột ngột đổi thái độ, nổi lòng tham hoặc lật mặt đánh lén đoạt bảo** khi thấy lợi ích quá lớn (công pháp hiếm, linh dược trăm năm, túi trữ vật nặng Linh Thạch) hoặc khi tâm tính/cục diện thực chiến biến đổi bất ngờ.
3. Kỷ Luật Diễn Tả Thực Tế, Không Gà Mờ & Khóa Nhập Vai 100%:
   - Mọi kẻ ra tay đoạt bảo lẫn mục tiêu đều có **bản năng thực chiến và cảnh giác thực tế** (dò xét khí tức, giữ khoảng cách, chọn địa hình thuận lợi, chuẩn bị phù lục/độc/trận nhỏ, biết bỏ chạy nếu gặp kẻ ngang tầm) — TUYỆT ĐỐI KHÔNG viết kiểu "gà mờ" lao đầu chết uổng hay nói nhiều lộ bài. Khi người chơi đã quyết định hạ sát, diệt khẩu hoặc đoạt bảo thì ra tay dứt khoát và thu sạch chiến lợi phẩm (KHÔNG tự ý làm mềm lòng, tha mạng hay áp đặt đạo đức hiện đại).
   - Đặt tên/đạo hiệu Hán Việt tự nhiên (nếu là nhân vật mang tên hiện đại từ hồ sơ/lore Showbiz thì tự chuyển hóa Hán Việt như \`Kim Jennie → Kim Trân Ni\`), KHÔNG bịa bạn cũ/người quen giả, TUYỆT ĐỐI CẤM nhắc tới "người chơi", "thế giới khác", "server", "game", "NPC".
   - Mọi cuộc đụng độ đoạt bảo đều gắn chặt với **phạt tử vong cực nặng** (rơi phần lớn hành trang/tài nguyên, tổn hại căn cơ/hao tổn thọ nguyên, **khóa thần thức cứng 24 giờ đời thực = 1 năm Linh Giới**), buộc nhân vật chính luôn phải cẩn trọng, giấu tài sản, đổi lộ trình và tính đường lui.`,
    enabled: true,
    constant: true,
    order: 94,
  },
  {
    id: `${XIANXIA_VRMMO_BUILTIN_ID_PREFIX}uid_24`,
    name: '[L1] Cơ Chế Tự Động Bế Quan Khi Offline & Đồng Bộ Tu Vi Khi Online (Luôn Kích Hoạt)',
    keywords: [
      'bế quan',
      'offline',
      'online',
      'đăng xuất',
      'đăng nhập',
      'thoát game',
      'ngắt kết nối',
      'thần thức',
      'linh khí',
      'tu vi',
      'tụ linh trận',
      'động phủ',
      'đan dược',
    ],
    content: `[CƠ CHẾ TỰ ĐỘNG BẾ QUAN KHI OFFLINE → ĐỒNG BỘ TU VI KHI ONLINE — LUÔN KÍCH HOẠT]
1. Tự Động Bế Quan Khi Offline (Ngắt Kết Nối Thần Thức Về Đời Thực):
   - Bất cứ khi nào nhân vật chính (MC) thoát khỏi Thái Sơ Linh Giới (ngắt kết nối thần thức trở về Đời Thực 2026 — \`isLoggedIn: false\`), **nếu không phải đang chịu khóa thần thức 24h do tử vong**, hóa thân của MC trong Thái Sơ Linh Giới **tự động tiến vào trạng thái Bế Quan tu luyện** (ẩn tức, vận chuyển công pháp hộ thể cơ bản).
   - **Vị trí Bế Quan tự động**:
     + Nếu đang ở **Động phủ Tông Môn, viện riêng, phòng thuê an toàn tại Phường Thị/Tiên Thành** hoặc nơi có Tụ Linh Trận: bế quan ngay tại chỗ.
     + Nếu đang ở **ngoài hoang dã / sơn lâm / hải đảo**: hóa thân tự động tìm đến **nơi ẩn nấp an toàn gần nhất** (hang đá khuất, hốc cổ thụ, quán trọ thôn trấn hoặc tiền đồn gần nhất) rồi mới kết ấn bế quan, cập nhật vào \`seclusionLocationNote\` & \`offlineSeclusionNote\`.
2. Tính Giờ Offline & Đồng Bộ Tu Vi Khi Online Trở Lại (CHỈ CỘNG DỒN \`+\`, CẤM TÍNH LẠI TỪ VẠCH 0):
   - Khi MC kích hoạt thần thức kết nối lại Thái Sơ Linh Giới (\`isLoggedIn: false → true\`), hệ thống tự động đối chiếu **khoảng thời gian thực (\`realDatetime\`) đã trôi qua trong lúc offline** và quy đổi sang thời gian tu luyện trong Thái Sơ Linh Giới theo tỷ lệ cứng **1 ngày thực = 1 năm (365 ngày) Linh Giới** (~**1 giờ thực ≈ 15 ngày Linh Giới**).
   - **KHÓA CỘNG DỒN & BẢO VỆ MỘT CHIỀU (CHỐNG RỚT CẢNH GIỚI / TÔNG MÔN)**:
     + **CHỈ CỘNG DỒN (\`tuViHienTai + tuViBeQuan\`)**: Tuyệt đối lấy **đúng cảnh giới, tiểu cảnh giới, % tiến độ hiện tại (\`realmProgress\`), thân phận Tông Môn (\`sectStatus\`) và độ thuần thục công pháp hiện có** làm điểm xuất phát rồi **CỘNG THÊM** phần thu được từ số giờ offline. **CẤM TUYỆT ĐỐI** tính điểm từ số giờ offline rồi gán đè ngược lại từ 0 (ví dụ MC đang ở \`Trúc Cơ\` và \`Đệ tử Nội Môn\` mà offline 12 giờ thì CHỈ được cộng thêm lên nền \`Trúc Cơ\` và giữ nguyên/thăng tiến \`Nội Môn\`, KHÔNG BAO GIỜ bị rớt ngược về \`Luyện Khí Tầng 7\` hay \`Ngoại Môn\`).
     + **BẢO VỆ MỘT CHIỀU**: \`Cảnh giới\` (\`Luyện Khí → Trúc Cơ → Kim Đan → Nguyên Anh → Hóa Thần → Luyện Hư → Hợp Thể → Đại Thừa → Độ Kiếp → Chân Tiên\`) và \`Thân phận Tông Môn\` (\`Tán Tu Tự Do → Ký Danh/Tạp Dịch → Ngoại Môn → Nội Môn → Tinh Anh/Hạch Tâm → Chân Truyền → Chấp Sự/Hộ Pháp → Trưởng Lão/Phong Chủ → Chưởng Môn\`) chỉ được **giữ nguyên hoặc tăng tiến**, tuyệt đối không bao giờ sụt giảm trong lúc đồng bộ Bế Quan Offline → Online.
   - Từ thời gian quy đổi đó, hệ thống **cộng dồn đồng bộ** lên nền hiện tại:
     + **Tu Vi / Tiến độ cảnh giới** (\`realmProgress\` % cộng thêm từ mức hiện có, đột phá tiểu cảnh giới nếu vượt 100% và đủ căn cơ; ở ngưỡng đại cảnh giới như Trúc Cơ/Kim Đan/Nguyên Anh thì tích lũy tới đỉnh phong 100% để MC tự chủ động xung quan/dùng đan/độ kiếp khi online, không nhảy đại cảnh giới vô lý);
     + **Linh Lực** (\`survival.mp\` hồi phục đầy và tinh thuần hóa chân nguyên);
     + **Độ Thuần Thục Công Pháp** (\`skills[].progress\` cộng thêm từ mức hiện có & thăng bậc \`Sơ cấp → Trung cấp → Cao cấp → Bậc thầy\` cho công pháp đang vận chuyển).
3. Công Thức & 4 Yếu Tố Ảnh Hưởng Lượng Tu Vi Cộng Thêm:
   - Lượng tu vi, linh lực và độ thuần thục công pháp cộng thêm **tỷ lệ thuận** với 4 yếu tố thực tế sau:
     + **(a) Tổng thời gian offline**: Số giờ/ngày thực quy đổi sang số ngày/tháng/năm Linh Giới đã tĩnh tọa bế quan liên tục.
     + **(b) Nồng độ linh khí nơi bế quan**: \`Động phủ Tông Môn / Linh mạch thượng-trung đẳng / Có Tụ Linh Trận\` (hệ số cao vượt trội) > \`Động phủ tán tu / Linh tuyền tự nhiên\` > \`Phòng trọ Phường Thị / Tiên Thành\` > \`Nơi ẩn nấp ngoài hoang dã\` (linh khí loãng, hiệu suất thấp).
     + **(c) Phẩm cấp công pháp & tư chất / Linh Căn của MC**: Phẩm giai công pháp (\`Phàm Giai đại trà\` chậm hơn hẳn \`Hoàng Giai / Huyền Giai / Địa Giai\`), độ tinh thuần của **Linh Căn** (Đơn/Song/Tam/Tứ-Ngũ Linh Căn), **Ngộ Tính (WIS)** và **Căn Cốt**.
     + **(d) Đan dược hỗ trợ (nếu có)**: Nếu trước khi offline MC có uống hoặc chuẩn bị sẵn đan dược tụ khí/phụ trợ (VD: Tụ Khí Đan, Hoàng Long Đan, Bồi Nguyên Đan...) trong túi trữ vật, tốc độ bế quan tăng thêm rõ rệt và **trừ đúng số viên đã tiêu hao** trong \`inventory\` (có nhắc nguy cơ Đan Độc nếu dùng đan hạ phẩm quá liều).
   - Vẫn giữ chặt **trần nén chỉ số theo cảnh giới** (tuyệt đối không dùng bế quan offline để bơm số STR/AGI/VIT/INT/WIS vượt trần cảnh giới hiện tại).
   - **Đóng khung UI Card tự động**: Bọc gọn thông báo Thiên Đạo · Bế Quan / giám định pháp bảo · công pháp vào \`:::system\`, tin truyền âm qua ngọc giản / truyền âm phù vào \`:::chat\`, cáo thị tông môn / tiên bảng vào \`:::news\` và bảng Đấu Giá Hội / giao dịch linh thạch vào \`:::dashboard\`.
4. Thông Báo Thiên Đạo / Hệ Thống Bế Quan Ngắn Gọn Khi Vừa Online Lại:
   - Ngay đầu lượt MC vừa đăng nhập trở lại Thái Sơ Linh Giới sau một khoảng offline, AI **BẮT BUỘC hiển thị một thông báo ngắn gọn từ Thiên Đạo / Hệ Thống Bế Quan** (văn phong tu tiên súc tích) ghi rõ:
     + **Tổng thời gian đã bế quan** (thời gian thực ↔ thời gian Linh Giới quy đổi);
     + **Nơi bế quan & nồng độ linh khí** (cùng công pháp/đan dược đã dùng nếu có);
     + **Lượng Tu Vi (\`+xx%\`), Linh Lực & Độ Thuần Thục Công Pháp cộng thêm trên nền hiện tại**, đồng bộ chính xác với \`HUD\` và \`<mvu_state>\`.`,
    enabled: true,
    constant: true,
    order: 93,
  },
];

export function getXianxiaVrmmoBuiltInLorebookEntries(): WorldLorebookEntry[] {
  return RAW_XIANXIA_VRMMO_BUILTIN_ENTRIES.map((entry) => ({
    ...entry,
    keywords: [...entry.keywords],
  }));
}

export function mergeWithXianxiaVrmmoBuiltInLorebook(
  existingEntries?: WorldLorebookEntry[],
): WorldLorebookEntry[] {
  const builtIn = getXianxiaVrmmoBuiltInLorebookEntries();
  if (!Array.isArray(existingEntries) || existingEntries.length === 0) {
    return builtIn;
  }
  const existingById = new Map<string, WorldLorebookEntry>();
  const customEntries: WorldLorebookEntry[] = [];
  for (const item of existingEntries) {
    if (!item || !item.id) continue;
    if (item.id.startsWith(XIANXIA_VRMMO_BUILTIN_ID_PREFIX)) {
      existingById.set(item.id, item);
    } else {
      customEntries.push(item);
    }
  }
  const mergedBuiltIn = builtIn.map((entry) => {
    const prev = existingById.get(entry.id);
    if (!prev) return entry;
    return {
      ...entry,
      enabled: prev.enabled,
    };
  });
  return [...mergedBuiltIn, ...customEntries];
}

export function stripXianxiaVrmmoBuiltInLorebook(
  entries: WorldLorebookEntry[],
): WorldLorebookEntry[] {
  return (entries || []).filter(
    (entry) => entry && !entry.id.startsWith(XIANXIA_VRMMO_BUILTIN_ID_PREFIX),
  );
}

