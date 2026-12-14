import type {
  CyberpunkDistrictTier,
  CyberpunkImplantSlot,
  CyberpunkOriginId,
  CyberpunkProfile,
  CyberpunkStarterCyberwareId,
  WorldLorebookEntry,
} from '../types/ark';

// ═══════════════════════════════════════════════════════════════════════════
// KHOA HỌC VIỄN TƯỞNG · CYBERPUNK 2099 — TÂN CỬU LONG (10 MỤC LOREBOOK + CYBER-ID)
// ═══════════════════════════════════════════════════════════════════════════

export interface CyberpunkOriginMeta {
  id: CyberpunkOriginId;
  label: string;
  tagline: string;
  summary: string;
  startingCredits: number;
  startingStreetCred: number;
  startingHumanity: number;
  recommendedTier: CyberpunkDistrictTier;
  recommendedCyberware: CyberpunkStarterCyberwareId;
  startingGear: Record<string, string>;
  corpBias: Record<string, number>;
}

export const CYBERPUNK_ORIGINS: CyberpunkOriginMeta[] = [
  {
    id: 'mercenary',
    label: 'Lính Đánh Thuê Phố Đèn Đỏ',
    tagline: 'Hợp đồng máu · Súng đạn & Đường phố',
    summary:
      'Trưởng thành giữa các con hẻm neon Khu 4, quen nhận việc bẩn từ Fixer, am hiểu quy luật băng đảng và sống sót bằng phản xạ.',
    startingCredits: 2500,
    startingStreetCred: 25,
    startingHumanity: 84,
    recommendedTier: 'Tầng Phố Neon',
    recommendedCyberware: 'sandevistan',
    startingGear: {
      'Súng lục thông minh Kurosawa M-9': '12 viên đạn dẫn đường · Đã tháo khóa sinh trắc',
      'Áo khoác chống axit cổ cao': 'Giáp sợi Kevlar nhẹ (Cấp II)',
      'Ống tiêm ức chế Immunoblocker': '2 liều (+12% Nhân Tính tạm thời)',
    },
    corpBias: {
      'Aether Corp': -5,
      BioSyn: 0,
      'Kurosawa Heavy': -5,
      'Nexus Net': 0,
      OmniBank: -10,
    },
  },
  {
    id: 'netrunner',
    label: 'Hacker Mũ Đen',
    tagline: 'Netrunning · Xâm nhập Tường Lửa & Trộm Dữ Liệu',
    summary:
      'Bóng ma trên Mạng Lưới Tân Cửu Long, chuyên bẻ khóa ICE tập đoàn, chôm dữ liệu mã hóa và đốt mạch cấy ghép của kẻ địch từ xa.',
    startingCredits: 2200,
    startingStreetCred: 20,
    startingHumanity: 86,
    recommendedTier: 'Tầng Cống Ngầm',
    recommendedCyberware: 'cyberdeck',
    startingGear: {
      'Chip Quickhack (Ngắn Mạch + Mù Quang Học)': '2 mã độc tấn công cấy ghép',
      'Cáp cắm giao diện thần kinh chống nhiễu': 'Băng thông cao · Chống truy vết cơ bản',
      'Súng lục giảm thanh cỡ nhỏ': '8 viên đạn thường (phòng thân)',
    },
    corpBias: {
      'Aether Corp': -5,
      BioSyn: 0,
      'Kurosawa Heavy': 0,
      'Nexus Net': -15,
      OmniBank: -5,
    },
  },
  {
    id: 'ex_corpo',
    label: 'Cựu Đặc Vụ Tập Đoàn',
    tagline: 'Nội gián · Hồ sơ mật & Thanh trừng Tầng Mây',
    summary:
      'Từng phục vụ bộ phận an ninh phản gián trên Tầng Mây trước khi bị cắt quyền truy cập; nắm rõ lỗ hổng nội bộ 5 Đại Tập Đoàn và sở hữu vốn khởi đầu cao hơn.',
    startingCredits: 4500,
    startingStreetCred: 15,
    startingHumanity: 80,
    recommendedTier: 'Tầng Mây',
    recommendedCyberware: 'military_optics',
    startingGear: {
      'Súng lục năng lượng Aether P-4': 'Đạn xung điện từ (8 phát)',
      'Thẻ thông hành Tầng Mây đã hết hạn (giả lập)': 'Qua được chốt quét sơ cấp',
      'Thuốc ổn định thần kinh Neuro-Calm': '2 viên (cấp quân dụng)',
    },
    corpBias: {
      'Aether Corp': -20,
      BioSyn: 5,
      'Kurosawa Heavy': 5,
      'Nexus Net': 0,
      OmniBank: 10,
    },
  },
  {
    id: 'ripperdoc',
    label: 'Bác Sĩ Chợ Đen',
    tagline: 'Phẫu thuật Chrome · Sửa cấy ghép & Ức chế Loạn Thần',
    summary:
      'Bác sĩ cấy ghép không giấy phép dưới Tầng Cống Ngầm, thạo giải phẫu thần kinh, tự cân chỉnh Cyberware để giữ Nhân Tính ổn định và nắm mạng lưới nguồn hàng linh kiện lậu.',
    startingCredits: 3000,
    startingStreetCred: 22,
    startingHumanity: 88,
    recommendedTier: 'Tầng Cống Ngầm',
    recommendedCyberware: 'cyberarm',
    startingGear: {
      'Vali phẫu thuật Cyberware mini': 'Hàn mạch vi phẫu & hiệu chuẩn thần kinh',
      'Thuốc ức chế Loạn Thần (Immunoblocker cấp cao)': '3 ống (+15% Nhân Tính)',
      'Dao mổ rung siêu âm': 'Vũ khí cận chiến sắc bén cắt giáp nhẹ',
    },
    corpBias: {
      'Aether Corp': 0,
      BioSyn: -10,
      'Kurosawa Heavy': 0,
      'Nexus Net': 5,
      OmniBank: 0,
    },
  },
];

export interface CyberpunkDistrictMeta {
  id: CyberpunkDistrictTier;
  altitude: string;
  weatherDefault: string;
  locationDefault: string;
  summary: string;
}

export const CYBERPUNK_DISTRICTS: CyberpunkDistrictMeta[] = [
  {
    id: 'Tầng Mây',
    altitude: 'Độ cao 500m – 2.100m',
    weatherDefault: 'Sương mù quang hóa mỏng · Không khí lọc nhân tạo',
    locationDefault: 'Hành lang Kính Tháp OmniBank · Khu Căn Hộ Thượng Tầng',
    summary:
      'Thế giới kính thép sạch bóng trên tầng mây mù, nơi đặt trụ sở 5 Đại Tập Đoàn, sân đỗ phi thuyền cá nhân và hệ thống an ninh sinh trắc học nghiêm ngặt.',
  },
  {
    id: 'Tầng Phố Neon',
    altitude: 'Độ cao 100m – 480m',
    weatherDefault: 'Mưa axit dày đặc · Đèn neon phản chiếu sương khói',
    locationDefault: 'Cầu Vượt Khu 4 · Quán Mì Tổng Hợp Phố Đèn Đỏ',
    summary:
      'Trái tim sôi động và hỗn loạn của Tân Cửu Long: hàng nghìn biển quảng cáo 3D, quán bar Fixer, văn phòng lính đánh thuê và tuyến tàu điện treo xuyên mây.',
  },
  {
    id: 'Tầng Cống Ngầm',
    altitude: 'Độ cao 0m – 95m (Hạ tầng)',
    weatherDefault: 'Sương mù độc ẩm nặng · Nước mưa axit nhỏ giọt từ ống xả',
    locationDefault: 'Chợ Đen Hẻm 9 · Trạm Biến Áp Cũ Tầng Hạ',
    summary:
      'Vùng tối không ánh mặt trời dưới chân đại đô thị — lãnh địa của chợ đen Ripperdoc, hầm máy chủ lậu, băng đảng đường phố và những kẻ bị tập đoàn xóa sổ danh tính.',
  },
];

export interface CyberpunkStarterCyberwareMeta {
  id: CyberpunkStarterCyberwareId;
  name: string;
  slot: 'optics' | 'nervous' | 'weapon' | 'deck';
  slotLabel: string;
  tier: string;
  load: number;
  humanityDelta: number;
  effect: string;
  summary: string;
}

export const CYBERPUNK_STARTER_CYBERWARE: CyberpunkStarterCyberwareMeta[] = [
  {
    id: 'military_optics',
    name: 'Mắt Quang Học Quân Dụng',
    slot: 'optics',
    slotLabel: 'Thị giác',
    tier: 'Quân dụng Mk.II',
    load: 12,
    humanityDelta: -6,
    effect: 'Quét nhiệt xuyên khói, nhận diện cấy ghép đối phương, phóng đại 12x & khóa mục tiêu.',
    summary: 'Nhìn xuyên sương mù độc, đọc chỉ số Cyberware và điểm yếu giáp của mục tiêu.',
  },
  {
    id: 'sandevistan',
    name: 'Hệ Phản Xạ Sandevistan',
    slot: 'nervous',
    slotLabel: 'Thần kinh',
    tier: 'Nguyên mẫu S-04',
    load: 22,
    humanityDelta: -12,
    effect: 'Ép xung tủy sống trong 6 giây: làm chậm nhận thức thời gian 70%, né đạn & áp sát chớp nhoáng.',
    summary: 'Cực mạnh trong đấu súng và cận chiến, nhưng tiêu hao Nhân Tính và tăng Nhiệt Thần Kinh nhanh.',
  },
  {
    id: 'cyberdeck',
    name: 'Bộ Giải Mã Cyberdeck',
    slot: 'deck',
    slotLabel: 'Hệ điều hành Deck',
    tier: 'Net-Runner Mk.III (6 RAM)',
    load: 15,
    humanityDelta: -8,
    effect: 'Kết nối không dây bẻ khóa camera, cửa từ và truyền Quickhack (Ngắn Mạch, Mù Quang Học, Quá Nhiệt).',
    summary: 'Công cụ cốt lõi của Hacker Mũ Đen để xâm nhập mạng tập đoàn và vô hiệu hóa cấy ghép địch.',
  },
  {
    id: 'cyberarm',
    name: 'Cánh Tay Cơ Khí',
    slot: 'weapon',
    slotLabel: 'Vũ khí',
    tier: 'Kurosawa Titan-Arm',
    load: 18,
    humanityDelta: -10,
    effect: 'Lực nâng thủy lực 400kg, chống giật tuyệt đối với súng hạng nặng & tích hợp lưỡi cắt đơn phân tử ẩn.',
    summary: 'Cánh tay hợp kim đen mờ phá khóa cửa thép, cận chiến áp đảo và ổn định đường đạn.',
  },
];

export const DEFAULT_CYBERPUNK_PROFILE: CyberpunkProfile = {
  alias: 'V',
  realName: 'Kaito',
  gender: 'Nam',
  originId: 'mercenary',
  originLabel: 'Lính Đánh Thuê Phố Đèn Đỏ',
  districtTier: 'Tầng Phố Neon',
  starterCyberwareId: 'military_optics',
  starterCyberwareName: 'Mắt Quang Học Quân Dụng',
  appearance:
    'Khoác áo trenchcoat chống axit sờn vai, cổng cắm Neural-Link ánh sáng lam lạnh sau gáy, ánh mắt cảnh giác',
  startingCredits: 2500,
  startingStreetCred: 25,
  startingHumanity: 78, // 84 base - 6 optics
  customNote: '',
};

export function getCyberpunkOriginMeta(id?: CyberpunkOriginId): CyberpunkOriginMeta {
  return (
    CYBERPUNK_ORIGINS.find((o) => o.id === id) || CYBERPUNK_ORIGINS[0]
  );
}

export function getCyberpunkDistrictMeta(
  tier?: CyberpunkDistrictTier,
): CyberpunkDistrictMeta {
  return (
    CYBERPUNK_DISTRICTS.find((d) => d.id === tier) || CYBERPUNK_DISTRICTS[1]
  );
}

export function getCyberpunkStarterCyberwareMeta(
  id?: CyberpunkStarterCyberwareId,
): CyberpunkStarterCyberwareMeta {
  return (
    CYBERPUNK_STARTER_CYBERWARE.find((c) => c.id === id) ||
    CYBERPUNK_STARTER_CYBERWARE[0]
  );
}

export function computeCyberpunkStartingHumanity(
  originId: CyberpunkOriginId,
  cyberwareId: CyberpunkStarterCyberwareId,
): number {
  const origin = getCyberpunkOriginMeta(originId);
  const cw = getCyberpunkStarterCyberwareMeta(cyberwareId);
  return Math.max(35, Math.min(100, origin.startingHumanity + cw.humanityDelta));
}

export function buildStarterCyberwareSlots(
  cyberwareId?: CyberpunkStarterCyberwareId,
): {
  optics: CyberpunkImplantSlot | null;
  nervous: CyberpunkImplantSlot | null;
  weapon: CyberpunkImplantSlot | null;
  deck: CyberpunkImplantSlot | null;
  totalLoad: number;
} {
  const cw = getCyberpunkStarterCyberwareMeta(cyberwareId);
  const slotObj: CyberpunkImplantSlot = {
    name: cw.name,
    tier: cw.tier,
    effect: cw.effect,
    load: cw.load,
  };
  return {
    optics: cw.slot === 'optics' ? slotObj : null,
    nervous: cw.slot === 'nervous' ? slotObj : null,
    weapon: cw.slot === 'weapon' ? slotObj : null,
    deck: cw.slot === 'deck' ? slotObj : null,
    totalLoad: cw.load,
  };
}

/**
 * Generates an atmospheric Cyber-Noir opening scene tailored to the player's
 * Cyber-ID (origin, district tier, starter cyberware) with acid rain, neon glare,
 * and an encrypted first contract call from a Fixer.
 */
export function buildCyberpunkNoirOpeningScenario(
  profile: CyberpunkProfile,
): string {
  const alias = profile.alias.trim() || 'V';
  const cw = getCyberpunkStarterCyberwareMeta(profile.starterCyberwareId);

  const tierAtmosphere: Record<CyberpunkDistrictTier, string> = {
    'Tầng Mây':
      '23:15 trên ban công kính của Tầng Mây Tân Cửu Long. Lớp sương mù quang hóa mỏng trôi ngang những tháp trụ sở Aether Corp và OmniBank, còn phía dưới năm trăm mét là biển mưa axit mờ mịt.',
    'Tầng Phố Neon':
      '23:15 giữa cơn mưa axit rả rích tại Tầng Phố Neon Tân Cửu Long. Ánh biển hiệu 3D màu lam-đỏ hắt xuống mặt cầu vượt ướt dầu bên ngoài quán mì tổng hợp Khu 4, quyện cùng mùi ozone và khói thuốc tổng hợp.',
    'Tầng Cống Ngầm':
      '23:15 dưới lòng Tầng Cống Ngầm Tân Cửu Long. Nước mưa axit nhỏ giọt tí tách qua những đường ống xả rỉ sét, sương mù độc bảng lảng quanh lối vào chợ đen Hẻm 9 dưới ánh đèn huỳnh quang chập chờn.',
  };

  const originHook: Record<CyberpunkOriginId, string> = {
    mercenary:
      'Một kiện hàng sinh học của BioSyn vừa rơi khỏi xe áp tải trên tuyến cầu nối Khu 4 — Fixer Lão Quạ trả 6.000 Credits tươi nếu lấy được hộp đen trước khi đội dọn dẹp Kurosawa Heavy khóa kín hiện trường trong 20 phút tới.',
    netrunner:
      'Một nút máy chủ phụ của Nexus Net vừa hở khe tường lửa sau sự cố mất điện trạm biến áp — Fixer Lão Quạ trả 6.500 Credits cho bản sao khóa giải mã trước khi ICE sát thủ kịp quét ngược vị trí.',
    ex_corpo:
      'Một đồng nghiệp cũ từng làm chung phòng phản gián Aether Corp vừa gửi tín hiệu cầu cứu từ nhà nghỉ hạng rẻ ở Khu 4 — Fixer Lão Quạ ra giá 7.000 Credits để đưa người (hoặc con chip trong đầu hắn) ra khỏi vòng vây đội thanh trừng.',
    ripperdoc:
      'Một tay lính đánh thuê mang mẫu cấy ghép thử nghiệm của BioSyn đang lên cơn cận Loạn Thần Cyber trong kho hàng bỏ hoang — Fixer Lão Quạ trả 5.800 Credits nếu bạn kịp trích xuất con chip và giữ hắn sống sót qua đêm nay.',
  };

  return `${tierAtmosphere[profile.districtTier]} ${alias} (${profile.originLabel}) vừa kiểm tra thông số "${cw.name}" trên giao diện võng mạc thì đường truyền Neural-Link mã hóa bỗng đổ chuông. Giọng khàn lạnh của Fixer Lão Quạ vang trực tiếp trong ốc tai giữa tiếng nhiễu sóng: "${alias}, có việc gấp ngay trong đêm. ${originHook[profile.originId]} Nhận hay bỏ?"`;
}

export function formatCyberpunkLaunchPrompt(
  profile: CyberpunkProfile,
  extraScenario?: string,
): string {
  const origin = getCyberpunkOriginMeta(profile.originId);
  const cw = getCyberpunkStarterCyberwareMeta(profile.starterCyberwareId);
  const scenario =
    extraScenario?.trim() || buildCyberpunkNoirOpeningScenario(profile);

  return [
    '【HỒ SƠ CYBER-ID KHỞI ĐẦU · TÂN CỬU LONG 2099】',
    `- Biệt danh (Alias): ${profile.alias}${profile.realName?.trim() ? ` (Tên thật: ${profile.realName.trim()})` : ''} | Giới tính: ${profile.gender}`,
    `- Xuất thân: ${origin.label} (${origin.tagline})`,
    `- Tầng cư trú khởi đầu: ${profile.districtTier}`,
    `- Thiết bị cấy ghép khởi đầu: ${cw.name} (Khe ${cw.slotLabel} · ${cw.tier} · Tải ${cw.load}% · ${cw.effect})`,
    `- Tài chính & Chỉ số đầu game: ${profile.startingCredits.toLocaleString('vi-VN')} Credits · Uy tín Đường phố ${profile.startingStreetCred} · Nhân Tính ${profile.startingHumanity}%`,
    `- Ngoại hình & Phong cách: ${profile.appearance}`,
    ...(profile.customNote?.trim()
      ? [`- Ghi chú thêm của người chơi: ${profile.customNote.trim()}`]
      : []),
    '',
    `[CẢNH MỞ MÀN CYBER-NOIR]: ${scenario}`,
    '',
    'Hãy viết cảnh mở màn giàu chất Sci-Fi Noir lạnh lùng, chi tiết mưa axit, ánh đèn neon, phần cứng Cyberware và cuộc gọi hợp đồng đầu tiên từ Fixer Lão Quạ; cuối lượt BẮT BUỘC xuất khối <UpdateVariable><Analysis>...</Analysis><JSONPatch>[...]</JSONPatch></UpdateVariable> đồng bộ Thiết Bị Đầu Cuối Neural-Link.',
  ].join('\n');
}

export function buildCyberpunkProfilePromptBlock(
  profile?: CyberpunkProfile | null,
): string {
  if (!profile) return '';
  const cw = getCyberpunkStarterCyberwareMeta(profile.starterCyberwareId);
  return [
    '[HỒ SƠ CYBER-ID GỐC — TÂN CỬU LONG 2099]',
    `- Biệt danh: ${profile.alias}${profile.realName?.trim() ? ` (${profile.realName.trim()})` : ''} · Giới tính: ${profile.gender} · Xuất thân: ${profile.originLabel}`,
    `- Tầng xuất phát: ${profile.districtTier} · Cấy ghép khởi đầu: ${cw.name} (Khe ${cw.slotLabel}, tải ${cw.load}%)`,
    `- Quy tắc Loạn Thần Cyber: Theo dõi chặt Nhân Tính (0–100%). Nếu Nhân Tính tụt dưới 30%, BẮT BUỘC lồng ghép triệu chứng Loạn Thần Cyber (ảo giác âm thanh/nhiễu ảnh võng mạc, mất đồng bộ cảm xúc, cơn bốc đồng cơ khí) cho đến khi dùng thuốc ức chế Immunoblocker hoặc tháo bớt Chrome.`,
    '- Đơn vị tiền tệ duy nhất: Credits (CR). Mọi thay đổi Credits, Uy tín, Nhân Tính, 4 khe Cyberware, Hợp đồng Fixer và Danh vọng 5 Đại Tập Đoàn phải cập nhật cuối lượt qua <UpdateVariable><JSONPatch>...',
  ].join('\n');
}

// ═══════════════════════════════════════════════════════════════════════════
// 10 MỤC LOREBOOK MẶC ĐỊNH — THẾ GIỚI CYBERPUNK 2099 (TÂN CỬU LONG)
// ═══════════════════════════════════════════════════════════════════════════

export const CYBERPUNK_BUILTIN_LOREBOOK_META = {
  id: 'cyberpunk_2099_tan_cuu_long',
  name: 'Lorebook Cyberpunk 2099 · Tân Cửu Long',
  entryCount: 10,
  summary:
    '10 mục từ điển chuẩn Cyberpunk 2099: Cấu trúc 3 tầng Tân Cửu Long, 5 Đại Tập Đoàn, Luật Cấy ghép & Loạn Thần Cyber (<30%), Hack mạng Netrunning, Vũ khí, Chợ đen Ripperdoc, Tiền tệ Credits, Quy tắc Fixer, Băng đảng và Văn phong Sci-Fi Noir.',
} as const;

export const CYBERPUNK_BUILTIN_LOREBOOK_ENTRIES: WorldLorebookEntry[] = [
  {
    id: 'builtin_cyberpunk_01_city_tiers',
    name: '01 · Cấu trúc 3 Tầng Đô Thị Tân Cửu Long (2099)',
    keywords: [
      'Tân Cửu Long',
      'Tầng Mây',
      'Tầng Phố Neon',
      'Tầng Cống Ngầm',
      'mưa axit',
      'sương mù độc',
      'đô thị',
    ],
    content: [
      '[CẤU TRÚC 3 TẦNG SIÊU ĐÔ THỊ THẲNG ĐỨNG TÂN CỬU LONG — NĂM 2099]',
      'Tân Cửu Long là đại đô thị ven biển Đông Á phát triển theo chiều dọc cao hơn 2.100 mét, phân tầng xã hội tuyệt đối theo độ cao:',
      '1. Tầng Mây (500m – 2.100m): Vượt trên lớp mây ô nhiễm. Không khí lọc nhân tạo, tòa tháp kính và sân đỗ phi thuyền riêng của 5 Đại Tập Đoàn, giới tài phiệt và đặc vụ cấp cao. Muốn lên đây phải có Thẻ Thông Hành sinh trắc học hoặc đường dây buôn lậu cực đắt đỏ; hệ thống cảm biến và Drone phản ứng nhanh bắn hạ mọi xâm nhập trái phép trong 90 giây.',
      '2. Tầng Phố Neon (100m – 480m): Khu vực đông đúc nhất, nơi hàng nghìn biển quảng cáo 3D khổng lồ phát sáng 24/7 xuyên qua màn mưa axit. Gồm cầu vượt nhiều tầng, tàu điện treo, phố đèn đỏ Khu 4, quán mì tổng hợp, hộp đêm, trụ sở các Fixer và văn phòng lính đánh thuê.',
      '3. Tầng Cống Ngầm (0m – 95m): Hạ tầng không bao giờ thấy mặt trời, ngập sương mù độc và nước thải axit rỉ xuống từ các tầng trên. Lãnh địa của chợ đen Ripperdoc, hầm máy chủ lậu, khu ổ chuột container và các băng đảng đường phố. Cảnh sát NCPD hiếm khi đặt chân xuống đây.',
    ].join('\n'),
    enabled: true,
    constant: true,
    order: 10,
  },
  {
    id: 'builtin_cyberpunk_02_five_megacorps',
    name: '02 · 5 Đại Tập Đoàn Thống Trị (Megacorps)',
    keywords: [
      'Aether Corp',
      'BioSyn',
      'Kurosawa Heavy',
      'Nexus Net',
      'OmniBank',
      'tập đoàn',
      'megacorp',
      'đặc vụ',
    ],
    content: [
      '[5 ĐẠI TẬP ĐOÀN THỐNG TRỊ TÂN CỬU LONG]',
      'Luật pháp quốc gia chỉ còn là hình thức; quyền lực thật sự nằm trong tay 5 Đại Tập Đoàn có quân đội tư nhân và đặc quyền miễn truy tố:',
      '1. Aether Corp: Thống trị năng lượng nhiệt hạch, hàng không quỹ đạo, phi thuyền cá nhân và cục tình báo phản gián tinh nhuệ nhất trên Tầng Mây.',
      '2. BioSyn: Độc quyền công nghệ sinh học, nội tạng nhân tạo, thuốc ức chế Loạn Thần (Immunoblocker), thực phẩm tổng hợp và các dự án thử nghiệm gen tối mật.',
      '3. Kurosawa Heavy: Gã khổng lồ quân sự & công nghiệp nặng — sản xuất súng thông minh, vũ khí năng lượng, xe bọc thép, cánh tay cơ khí quân dụng và đội đặc nhiệm dọn dẹp (Cleaners).',
      '4. Nexus Net: Kiểm soát hạ tầng mạng thần kinh toàn thành phố, Tường Lửa Đen (Blackwall), máy chủ đám mây, AI giám sát và săn lùng Hacker Mũ Đen không đăng ký.',
      '5. OmniBank: Tập đoàn tài chính tối thượng quản lý đồng tiền Credits (CR), hệ thống tín dụng công dân, bảo hiểm chấn thương Platinum (đội cứu thương vũ trang) và hợp đồng nợ sinh học.',
    ].join('\n'),
    enabled: true,
    constant: true,
    order: 12,
  },
  {
    id: 'builtin_cyberpunk_03_cyberware_cyberpsychosis',
    name: '03 · Luật Lệ Cấy Ghép Cyberware & Ngưỡng Loạn Thần Cyber',
    keywords: [
      'Cyberware',
      'cấy ghép',
      'Loạn Thần Cyber',
      'Nhân Tính',
      'Sandevistan',
      'Chrome',
      'Immunoblocker',
      'ảo giác',
    ],
    content: [
      '[LUẬT CẤY GHÉP CYBERWARE & NGƯỠNG LOẠN THẦN CYBER (0–100%)]',
      '- Cơ thể có 4 khe cấy ghép chính trên Đầu cuối Neural-Link: (1) Thị giác (Mắt quang học, cảm biến nhiệt), (2) Thần kinh (Sandevistan, bộ tăng tốc phản xạ, giảm đau), (3) Vũ khí (Cánh tay cơ khí, lưỡi ẩn, giáp dưới da), (4) Hệ điều hành Deck (Cyberdeck giải mã, khe RAM Quickhack).',
      '- Tải cấy ghép (Total Load): Mỗi thiết bị chiếm một mức tải (%). Vượt quá ngưỡng tải an toàn (thường 80%) khiến hệ thần kinh quá nhiệt, nhức đầu dữ dội và đốt Nhân Tính mỗi khi kích hoạt ép xung.',
      '- Nhân Tính (Humanity 0–100%): Phản ánh phần người còn lại trước sự xâm thực của sắt thép và phần mềm.',
      '  + 70% – 100%: Ổn định, cảm xúc bình thường.',
      '  + 30% – 69%: Lạnh nhạt dần, thỉnh thoảng nhiễu thị giác nhẹ, bắt đầu nhìn người xung quanh như "dữ liệu/thịt sống".',
      '  + DƯỚI 30% (NGƯỠNG LOẠN THẦN CYBER — BẮT BUỘC MIÊU TẢ): Xuất hiện ảo giác âm thanh/hình ảnh rõ rệt (tiếng rè tĩnh điện trong não, người lạ bỗng hiện khung mục tiêu đỏ, khoảng trống ký ức, run tay cơ khí, xung động bạo lực khó kiềm chế). Nếu chạm 0%, nhân vật mất hoàn toàn kiểm soát và trở thành mục tiêu tiêu diệt của đội Đặc Nhiệm Chống Loạn Thần.',
      '- Khắc phục: Tiêm thuốc ức chế Immunoblocker (đắt đỏ từ BioSyn hoặc chợ đen), nghỉ ngơi trị liệu tâm lý, hoặc nhờ Ripperdoc tháo bớt/hạ cấp cấy ghép quá tải.',
    ].join('\n'),
    enabled: true,
    constant: true,
    order: 14,
  },
  {
    id: 'builtin_cyberpunk_04_netrunning',
    name: '04 · Hệ Thống Hack Mạng Thần Kinh (Netrunning & ICE)',
    keywords: [
      'hack',
      'Netrunning',
      'Netrunner',
      'Cyberdeck',
      'Quickhack',
      'ICE',
      'tường lửa',
      'mạng thần kinh',
    ],
    content: [
      '[HỆ THỐNG HACK MẠNG THẦN KINH — NETRUNNING]',
      '- Mọi cư dân có cấy ghép cơ bản đều kết nối vào Mạng Lưới cục bộ (Local Net), tạo thành lỗ hổng để Netrunner khai thác thông qua Cyberdeck.',
      '- Quickhack thực chiến (tốn RAM & tăng Nhiệt Thần Kinh): Ngắn Mạch (sốc điện làm tê liệt Cyberware), Mù Quang Học (tắt mắt quang học địch 10 giây), Quá Nhiệt (đốt mạch bên trong), Chiếm Quyền Camera/Tháp Pháo, Xóa Dấu Vết.',
      '- Phòng thủ mạng (ICE — Intrusion Countermeasures Electronics): Hệ thống bình thường có ICE trắng (báo động, khóa cổng); mạng 5 Đại Tập Đoàn bảo vệ bằng ICE đen (Black ICE) có thể phóng xung điện ngược đốt cháy vỏ não Hacker nếu bị phát hiện quá lâu.',
      '- Lặn Sâu (Deep Dive): Cần bể làm mát đá/gel dẫn nhiệt để xâm nhập tầng dữ liệu sâu của Nexus Net — rủi ro cực cao nhưng mang về dữ liệu đáng giá hàng chục nghìn Credits.',
    ].join('\n'),
    enabled: true,
    constant: false,
    order: 20,
  },
  {
    id: 'builtin_cyberpunk_05_weapons_combat',
    name: '05 · Vũ Khí, Đạn Dược & Chiến Thuật Đô Thị',
    keywords: [
      'vũ khí',
      'súng',
      'đạn',
      'chiến đấu',
      'lưỡi ẩn',
      'EMP',
      'giáp',
    ],
    content: [
      '[VŨ KHÍ & ĐẠN DƯỢC NĂM 2099]',
      '- 3 dòng súng chủ đạo: (1) Súng Động Lực (Power) — rẻ, bền, đạn xuyên giáp nảy tường; (2) Súng Thông Minh (Smart) — cần liên kết mắt quang học hoặc tay cơ khí để đạn tự uốn quỹ đạo khóa mục tiêu; (3) Súng Điện Từ / Tech — sạc tụ điện bắn xuyên tường bê tông và giáp nặng Kurosawa.',
      '- Đạn chuyên dụng: Đạn thường, đạn xuyên giáp (AP), đạn xung điện từ EMP (chuyên trị mục tiêu nhiều Cyberware hoặc Drone), đạn hóa học.',
      '- Chiến đấu trong Tân Cửu Long cực kỳ chết chóc và chớp nhoáng: ưu tiên trinh sát, chọn góc bắn, kết hợp Quickhack/Sandevistan và tính toán đường rút trước khi đội phản ứng tập đoàn áp sát.',
    ].join('\n'),
    enabled: true,
    constant: false,
    order: 22,
  },
  {
    id: 'builtin_cyberpunk_06_ripperdoc_blackmarket',
    name: '06 · Chợ Đen Ripperdoc & Phẫu Thuật Lậu',
    keywords: [
      'Ripperdoc',
      'chợ đen',
      'bác sĩ',
      'phẫu thuật',
      'linh kiện',
      'tháo cấy ghép',
      'ghế mổ',
    ],
    content: [
      '[CHỢ ĐEN RIPPERDOC & LINH KIỆN LẬU]',
      '- Phòng khám tập đoàn chính hãng yêu cầu giấy phép công dân hạng A và tự động gắn chip theo dõi (DRM). Vì vậy lính đánh thuê và dân Tầng Phố Neon/Cống Ngầm đều tìm tới Ripperdoc chợ đen.',
      '- Ripperdoc nhận lắp đặt, nâng cấp, bẻ khóa DRM phần cứng quân dụng cướp được, bảo trì dây thần kinh bị mòn và bán thuốc ức chế Immunoblocker.',
      '- Hàng lậu giá rẻ (Chrome tái chế tháo từ xác lính đánh thuê) giúp tiết kiệm Credits nhưng thường kèm lỗi vặt, tăng tải cấy ghép cao hơn 5–10% và dễ kéo tụt Nhân Tính nếu không tinh chỉnh kỹ.',
    ].join('\n'),
    enabled: true,
    constant: false,
    order: 24,
  },
  {
    id: 'builtin_cyberpunk_07_currency_underground',
    name: '07 · Tiền Tệ Credits (CR) & Giao Dịch Ngầm',
    keywords: [
      'Credits',
      'CR',
      'tiền',
      'tín dụng',
      'chip tiền',
      'giao dịch',
      'nợ',
    ],
    content: [
      '[TIỀN TỆ CREDITS (CR) & GIÁ CẢ THỰC TẾ 2099]',
      '- Đơn vị tiền tệ chung: Credits (viết tắt: CR). Giao dịch hợp pháp đi qua sổ cái OmniBank (bị truy vết thuế & vị trí); giao dịch ngầm dùng Chip Tín Dụng Vô Danh (Credchip) trao tay trực tiếp.',
      '- Mặt bằng giá tham khảo:',
      '  + Bát mì tổng hợp / gói protein Tầng Phố Neon: 15 – 40 CR.',
      '  + 1 băng đạn đặc chủng / 1 ống thuốc ức chế Immunoblocker: 350 – 900 CR.',
      '  + Thiết bị Cyberware phổ thông: 2.500 – 6.000 CR; Cyberware quân dụng / nguyên mẫu: 10.000 – 35.000 CR.',
      '  + Hợp đồng Fixer hạng thấp: 1.500 – 4.000 CR; hạng trung: 5.000 – 12.000 CR; phi vụ đụng tới 5 Đại Tập Đoàn: 15.000 – 50.000+ CR.',
    ].join('\n'),
    enabled: true,
    constant: false,
    order: 26,
  },
  {
    id: 'builtin_cyberpunk_08_fixer_rules',
    name: '08 · Quy Tắc Fixer, Hợp Đồng & Uy Tín Đường Phố',
    keywords: [
      'Fixer',
      'hợp đồng',
      'nhiệm vụ',
      'Uy tín',
      'Street Cred',
      'Lão Quạ',
      'tiền thưởng',
    ],
    content: [
      '[QUY TẮC FIXER & UY TÍN ĐƯỜNG PHỐ]',
      '- Fixer là cầu nối bí mật giữa khách hàng giấu mặt (tập đoàn, quý tộc, băng đảng) và lính đánh thuê / Netrunner. Fixer ăn hoa hồng 15–20% và bảo lãnh thanh toán Credits.',
      '- 3 Luật bất thành văn: (1) Không hỏi danh tính thật của khách thuê trừ khi hợp đồng bị phản bội; (2) Hoàn thành gọn gàng đúng yêu cầu phụ (lén lút/không để lộ dấu vết) sẽ được thưởng thêm Uy Tín Đường Phố; (3) Bán đứng Fixer đồng nghĩa bị đưa vào sổ đen toàn Tầng Phố Neon.',
      '- Uy Tín Đường Phố (Street Cred 0–100): Càng cao càng mở khóa được hợp đồng thưởng lớn, quyền mua hàng quân dụng tại Ripperdoc và sự kiêng nể của băng đảng.',
    ].join('\n'),
    enabled: true,
    constant: false,
    order: 28,
  },
  {
    id: 'builtin_cyberpunk_09_street_gangs',
    name: '09 · Băng Đảng Đường Phố & Trật Tự Tầng Hạ',
    keywords: [
      'băng đảng',
      'Hắc Long Hội',
      'Lưỡi Dao Đèn Đỏ',
      'Bóng Ma Mạng',
      'địa bàn',
      'NCPD',
    ],
    content: [
      '[CÁC BĂNG ĐẢNG CHÍNH TẠI TÂN CỬU LONG]',
      '1. Hắc Long Hội: Kiểm soát khu chợ đêm, sòng bài và các đường dây buôn lậu từ bến cảng Tầng Phố Neon; trọng chữ tín giang hồ pha công nghệ vũ khí cận chiến.',
      '2. Lưỡi Dao Đèn Đỏ (Neon Blades): Nhóm nghiện cấy ghép cực đoan thống trị các con hẻm giải trí Khu 4, hung hãn, nhiều thành viên mấp mé ranh giới Loạn Thần Cyber.',
      '3. Bóng Ma Mạng (Ghost Wire): Tập hợp các Netrunner vô chính phủ ẩn náu dưới Tầng Cống Ngầm, thù địch sâu sắc với Nexus Net, chuyên buôn mã độc và danh tính giả.',
      '- Cảnh sát NCPD: Thiếu ngân sách và bị 5 Đại Tập Đoàn chi phối; chỉ phản ứng mạnh khi bạo lực tràn lên Tầng Mây hoặc chạm tới tài sản tập đoàn.',
    ].join('\n'),
    enabled: true,
    constant: false,
    order: 30,
  },
  {
    id: 'builtin_cyberpunk_10_noir_style_mvu',
    name: '10 · Văn Phong Sci-Fi Noir 2099 & Quy Chuẩn Đầu Cuối Neural-Link',
    keywords: [
      'Neural-Link',
      'Noir',
      'văn phong',
      'cập nhật biến',
      'UpdateVariable',
    ],
    content: [
      '[VĂN PHONG SCI-FI NOIR & ĐỒNG BỘ ĐẦU CUỐI NEURAL-LINK]',
      '- Giọng văn lạnh lùng, sắc nét, giàu chi tiết vật lý & công nghệ: tiếng quạt tản nhiệt công nghiệp, ánh đèn neon xanh-đỏ loang trên vũng mưa axit, độ giật kim loại của vũ khí, dòng thông số lướt qua góc võng mạc, mùi ozone và mì tổng hợp nóng.',
      '- Mọi lựa chọn đều có cái giá rõ ràng: dùng cấy ghép mạnh tiêu tốn Nhân Tính, nhận hợp đồng từ một Tập Đoàn có thể khiến Tập Đoàn đối thủ hạ danh vọng hoặc cử đội truy sát.',
      '- Không điều khiển hành động/lời nói thay nhân vật chính. Cuối mỗi lượt BẮT BUỘC xuất khối `<UpdateVariable><Analysis>...</Analysis><JSONPatch>[...]</JSONPatch></UpdateVariable>` chuẩn JSON để đồng bộ Đầu Cuối Neural-Link (khối này tự động ẩn khỏi khung truyện).',
      '- Khung UI Card tự động: bọc cảnh báo Neural-Link / quét võng mạc / hack ICE vào `:::system`, tin nhắn Holo-Call / mạng ngầm Net vào `:::chat`, bản tin NCPD / tập đoàn vào `:::news`, và bảng hợp đồng Fixer / giao dịch Eurodollar vào `:::dashboard`.',
    ].join('\n'),
    enabled: true,
    constant: true,
    order: 35,
  },
];

export function getCyberpunkBuiltInLorebookEntries(): WorldLorebookEntry[] {
  return CYBERPUNK_BUILTIN_LOREBOOK_ENTRIES.map((e) => ({
    ...e,
    keywords: [...e.keywords],
  }));
}

export function stripCyberpunkBuiltInLorebook(
  existing?: WorldLorebookEntry[] | null,
): WorldLorebookEntry[] {
  const list = Array.isArray(existing) ? existing : [];
  return list.filter(
    (entry) => !String(entry.id || '').startsWith('builtin_cyberpunk_'),
  );
}

export function mergeWithCyberpunkBuiltInLorebook(
  existing?: WorldLorebookEntry[] | null,
): WorldLorebookEntry[] {
  const list = Array.isArray(existing) ? existing : [];
  const customEntries = stripCyberpunkBuiltInLorebook(list);
  const existingMap = new Map<string, WorldLorebookEntry>();
  for (const e of list) {
    if (String(e.id || '').startsWith('builtin_cyberpunk_')) {
      existingMap.set(e.id, e);
    }
  }
  const builtIn = getCyberpunkBuiltInLorebookEntries().map((def) => {
    const prev = existingMap.get(def.id);
    if (!prev) return def;
    return {
      ...def,
      enabled: prev.enabled,
    };
  });
  return [...builtIn, ...customEntries];
}
