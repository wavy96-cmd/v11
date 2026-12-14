import type {
  SandboxGodProfile,
  SandboxGodStageId,
  SandboxGodTimeSpeed,
  WorldLorebookEntry,
} from '../types/ark';

export const SANDBOX_GOD_BUILTIN_ENTRY_PREFIX = 'builtin_sandbox_god_';

export const SANDBOX_GOD_BUILTIN_LOREBOOK_META = {
  entryCount: 7,
};

export interface SandboxGodStagePreset {
  id: SandboxGodStageId;
  label: string;
  badge: string;
  shortDesc: string;
  defaultEra: string;
  defaultAgeYears: number;
  defaultDominantSpecies: string;
  defaultPopulation: string;
  defaultCivilizationRank: string;
  defaultMaxRealm: string;
  defaultHostEnergy: number;
  defaultFaithImpurity: number;
  defaultHostRealm: string;
  defaultPlayersOnline: number;
  defaultMiniSandboxStatus: string;
  defaultSporeSpeciesNote: string;
  defaultAvatar: {
    name: string;
    form: string;
    location: string;
    status: string;
    note: string;
  };
  defaultHeroes: Array<{
    name: string;
    title: string;
    realm: string;
    era: string;
    status: string;
    note: string;
  }>;
  defaultGenePool: string[];
  defaultHarvest: Array<{
    name: string;
    kind: string;
    source: string;
    tier: string;
    effect: string;
  }>;
}

export const SANDBOX_GOD_STAGE_PRESETS: SandboxGodStagePreset[] = [
  {
    id: 'hive_origin',
    label: 'Khởi Nguyên Trùng Sào',
    badge: 'Giai đoạn 1',
    shortDesc:
      'Vừa nghỉ việc về vườn đồi 100 mẫu Đồng Thành, nhận truyền thừa Trùng Sào & dựng Màn Chắn Sinh Học.',
    defaultEra: 'Thái Cổ Hỗn Độn · Diễn Hóa Vi Sinh Vật',
    defaultAgeYears: 120,
    defaultDominantSpecies: 'Bào Tử Sơ Khai & Sinh Vật Đơn Bào',
    defaultPopulation: '~1.2 tỷ cá thể vi mô',
    defaultCivilizationRank: 'Tiền Văn Minh (Sinh Thái Nguyên Thủy)',
    defaultMaxRealm: 'Cấp 0 (Chưa khai mở siêu phàm)',
    defaultHostEnergy: 120,
    defaultFaithImpurity: 0,
    defaultHostRealm: 'Phàm Nhân · Cộng Sinh Trùng Sào Phó Não',
    defaultPlayersOnline: 0,
    defaultMiniSandboxStatus: 'Chưa mở (Cần tích lũy năng lượng để dựng hồ 30m²)',
    defaultSporeSpeciesNote: 'Chưa kết nối người chơi Trái Đất',
    defaultAvatar: {
      name: 'Bản Thể Đang Quan Sát',
      form: 'Ý thức Trùng Sào Phó Não',
      location: 'Bên ngoài Màn Chắn Sinh Học · Vườn đồi Đồng Thành',
      status: 'dormant',
      note: 'Chưa tạo Hóa Thân nhập thế; đang điều tiết nhiệt độ và ánh sáng vườn đồi.',
    },
    defaultHeroes: [],
    defaultGenePool: ['Gene Tế Bào Trùng Sào Sơ Khai', 'Gene Phân Liệt Nhanh'],
    defaultHarvest: [],
  },
  {
    id: 'civilization_avatar',
    label: 'Kỷ Nguyên Văn Minh & Hóa Thân',
    badge: 'Giai đoạn 2',
    shortDesc:
      'Đại Sa Bàn đã có văn minh sơ khai như Babylon/Vu Sư/Tu Tiên, bắt đầu tạo Hóa Thân nhập thế truyền đạo.',
    defaultEra: 'Kỷ Nguyên Babylon · Thần Thoại & Vu Sư Khởi Nguyên',
    defaultAgeYears: 3450,
    defaultDominantSpecies: 'Nhân Tộc Sa Bàn & Huyết Mạch Tà Nhãn',
    defaultPopulation: '2.8 triệu sinh linh',
    defaultCivilizationRank: 'Văn Minh Thời Đại Đồ Đồng / Vu Sư Sơ Khai',
    defaultMaxRealm: 'Cấp 3 (Phóng Thích & Ngự Không)',
    defaultHostEnergy: 860,
    defaultFaithImpurity: 6,
    defaultHostRealm: 'Cấp 2 · Tẩy Rửa Tế Bào (Sơ Kỳ)',
    defaultPlayersOnline: 0,
    defaultMiniSandboxStatus: 'Đang chuẩn bị kết nối Mạng Lượng Tử',
    defaultSporeSpeciesNote: 'Đợi mở server Closed Beta Bào Tử Tiến Hóa',
    defaultAvatar: {
      name: 'Ngỗng Trắng Ba Mắt (Sáng Thế Sứ Giả)',
      form: 'Hóa Thân Siêu Vi Hình Tí Hon',
      location: 'Thành Bang Uruk · Lưỡng Hà Sa Bàn',
      status: 'active',
      note: 'Ẩn thân dẫn dắt hiền giả bản địa giải mã Minh Tưởng & chữ viết cổ.',
    },
    defaultHeroes: [
      {
        name: 'Gilgamesh',
        title: 'Hiền Vương Khai Phá Thành Bang',
        realm: 'Cấp 3 · Đỉnh Phong',
        era: 'Kỷ Nguyên Babylon',
        status: 'Đang truy cầu bất tử & phá sương mù Cấp 4',
        note: 'Kỷ Nguyên Chi Tử đầu tiên chạm ngưỡng Nén Chân Nguyên.',
      },
      {
        name: 'Medea',
        title: 'Nữ Vu Tối Cao Đời Đầu',
        realm: 'Cấp 2 · Hậu Kỳ',
        era: 'Kỷ Nguyên Babylon',
        status: 'Đang nghiên cứu Máu Tà Nhãn & Minh Tưởng Thuật',
        note: 'Đặt nền móng cho Văn Minh Vu Sư Chân Lý.',
      },
    ],
    defaultGenePool: [
      'Gene Tà Nhãn Minh Tưởng',
      'Gene Thịt Tái Sinh Sơ Cấp',
      'Gene Cộng Hưởng Tinh Thần',
    ],
    defaultHarvest: [
      {
        name: 'Bản Thảo Minh Tưởng Thuật Vu Sư Sơ Khai',
        kind: 'technique',
        source: 'Thành Bang Uruk · Medea',
        tier: 'Cấp 2–3',
        effect: 'Khơi thông Tinh Thần Lực & rèn luyện ý thức chịu tải gia tốc.',
      },
    ],
  },
  {
    id: 'spore_game',
    label: 'Khai Mở "Bào Tử Tiến Hóa" (Đệ Tứ Thiên Tai)',
    badge: 'Giai đoạn 3',
    shortDesc:
      'Mở Tiểu Sa Bàn 30m² kết nối Internet kéo game thủ Trái Đất vào làm cu li diễn hóa Gen.',
    defaultEra: 'Kỷ Nguyên Giao Thoa · Đệ Tứ Thiên Tai Giáng Lâm',
    defaultAgeYears: 12800,
    defaultDominantSpecies: 'Nhân Tộc Sa Bàn & Dị Chủng Bào Tử (Đệ Tứ Thiên Tai)',
    defaultPopulation: '18.5 triệu bản địa + 300 người chơi Close Beta',
    defaultCivilizationRank: 'Văn Minh Vu Sư & Tu Tiên Đan Xen',
    defaultMaxRealm: 'Cấp 5 (Vi Mô & Nội Thị)',
    defaultHostEnergy: 2450,
    defaultFaithImpurity: 11,
    defaultHostRealm: 'Cấp 4 · Kim Đan / Hạch Gen Ổn Định',
    defaultPlayersOnline: 248,
    defaultMiniSandboxStatus:
      'Đang mở Server Close Beta "Bào Tử Tiến Hóa" (Hồ dinh dưỡng 30m² sân trước)',
    defaultSporeSpeciesNote:
      'Mắt To Quái (Núi Akina Tốc Độ Xe), Sâu 6 Chân Bọc Thép, Cá Đi Bộ Lại Khắc',
    defaultAvatar: {
      name: 'Lão Ông Vườn Đồi (NPC Tiệm Tạp Hóa Thần Bí)',
      form: 'Hóa Thân Giao Dịch & Ban Thần Dụ',
      location: 'Cửa Đường Hầm Thế Giới · Tiểu Sa Bàn',
      status: 'active',
      note: 'Tuyển chọn game thủ có đột biến Gen xuất sắc cấp vé vào Đại Sa Bàn.',
    },
    defaultHeroes: [
      {
        name: 'Núi Akina Tốc Độ Xe',
        title: 'Thủ Lĩnh Đệ Tứ Thiên Tai (Game thủ)',
        realm: 'Cấp 2 · Dị Chủng Mắt To Quái',
        era: 'Close Beta Bào Tử',
        status: 'Đang nặn cấu trúc chân khí nén phản lực dưới hồ 30m²',
        note: 'Chuyên nghĩ ra các thiết kế sinh học quái dị nhưng hiệu quả cực cao.',
      },
      {
        name: 'Tam Đại Nữ Vu (Medea · Searcy · Cassandra)',
        title: 'Hội Đồng Vu Sư Tháp Chân Lý',
        realm: 'Cấp 5 · Vi Mô & Nội Thị',
        era: 'Kỷ Nguyên Vu Sư',
        status: 'Đang mổ xẻ xác Bào Tử người chơi gửi qua Đường Hầm Thế Giới',
        note: 'Trụ cột trí tuệ của Đại Sa Bàn.',
      },
    ],
    defaultGenePool: [
      'Gene Ma Phương (Trữ Vật & Tính Toán)',
      'Gene Vĩnh Sinh Sơ Khai',
      'Gene Tà Nhãn Vu Sư',
      'Gene Giáp Kitin Siêu Nhẹ (Từ Người Chơi)',
    ],
    defaultHarvest: [
      {
        name: 'Gene Phân Tách Tế Bào Siêu Tốc',
        kind: 'gene',
        source: 'Tiểu Sa Bàn · Bào Tử Tiến Hóa',
        tier: 'Tinh Anh',
        effect: 'Tăng gấp đôi tốc độ phục hồi và biên tập chuỗi ADN.',
      },
      {
        name: 'Phương Pháp Nén Chân Nguyên Cấp 4 (Tỷ lệ sống 65%)',
        kind: 'technique',
        source: 'Tháp Chân Lý · Đại Sa Bàn',
        tier: 'Cấp 4',
        effect: 'Giảm mạnh nguy cơ nổ xác khi ngưng tụ Hạch Gen / Kim Đan.',
      },
    ],
  },
];

export const SANDBOX_GOD_TIME_SPEED_OPTIONS: Array<{
  id: SandboxGodTimeSpeed;
  label: string;
  shortBadge: string;
  desc: string;
}> = [
  {
    id: '100x',
    label: '100x · Văn Minh',
    shortBadge: '1 ngày = 100 năm',
    desc: 'Tỷ lệ chuẩn nuôi dưỡng văn minh, lịch sử và anh hùng Kỷ Nguyên Chi Tử.',
  },
  {
    id: '10000x',
    label: '10.000x · Diễn Hóa Cực Hạn',
    shortBadge: 'Treo máy sinh thái',
    desc: 'Sinh diệt theo bản năng trong vài giây thực tế để đẩy nhanh tiến hóa loài & đại diệt tuyệt.',
  },
  {
    id: '1:1',
    label: '1:1 · Đồng Bộ Hạ Phàm',
    shortBadge: 'Giao tiếp Hóa Thân',
    desc: 'Khớp thời gian thực để điều khiển Hóa Thân tí hon nhập thế truyền đạo & đối thoại NPC.',
  },
];

export const SANDBOX_GOD_DEFAULT_CASH_RMB = 40_000;
export const SANDBOX_GOD_DEFAULT_ASSETS_NOTE =
  'Vườn đồi 100 mẫu (66.667 m²) & căn nhà cũ Đồng Thành';

export const DEFAULT_SANDBOX_GOD_PROFILE: SandboxGodProfile = {
  stageId: 'hive_origin',
  stageLabel: SANDBOX_GOD_STAGE_PRESETS[0].label,
  timeSpeed: '100x',
  sandboxName: 'Sa Bàn Vườn Đồi Đồng Thành',
  startingCashRmb: SANDBOX_GOD_DEFAULT_CASH_RMB,
  realAssetsNote: SANDBOX_GOD_DEFAULT_ASSETS_NOTE,
};

export function getSandboxGodStagePreset(
  stageId?: SandboxGodStageId | string | null,
): SandboxGodStagePreset {
  return (
    SANDBOX_GOD_STAGE_PRESETS.find((item) => item.id === stageId) ||
    SANDBOX_GOD_STAGE_PRESETS[0]
  );
}

export function normalizeSandboxGodProfile(
  raw?: Partial<SandboxGodProfile> | null,
): SandboxGodProfile {
  const stagePreset = getSandboxGodStagePreset(raw?.stageId);
  const timeSpeed: SandboxGodTimeSpeed =
    raw?.timeSpeed === '10000x' || raw?.timeSpeed === '1:1'
      ? raw.timeSpeed
      : '100x';
  const sandboxName =
    typeof raw?.sandboxName === 'string' && raw.sandboxName.trim()
      ? raw.sandboxName.trim()
      : DEFAULT_SANDBOX_GOD_PROFILE.sandboxName;
  const parsedCash = Number(raw?.startingCashRmb);
  const startingCashRmb =
    Number.isFinite(parsedCash) && parsedCash >= 0
      ? Math.round(parsedCash)
      : SANDBOX_GOD_DEFAULT_CASH_RMB;
  const realAssetsNote =
    typeof raw?.realAssetsNote === 'string' && raw.realAssetsNote.trim()
      ? raw.realAssetsNote.trim()
      : SANDBOX_GOD_DEFAULT_ASSETS_NOTE;

  return {
    stageId: stagePreset.id,
    stageLabel: stagePreset.label,
    timeSpeed,
    sandboxName,
    startingCashRmb,
    realAssetsNote,
  };
}

interface RawSandboxCreatorLoreDef {
  uid: number;
  comment: string;
  key: string[];
  content: string;
  constant: boolean;
  order: number;
}

// Verbatim 7-entry Lorebook from sandbox_creator_lore_a6056a3c.json (UIDs 0..6)
const SANDBOX_CREATOR_RAW_ENTRIES: RawSandboxCreatorLoreDef[] = [
  {
    uid: 0,
    key: [
      'sa bàn',
      'trùng sào',
      'phó não',
      'sáng thế',
      'ký chủ',
      'bào tử',
      'mẫu hoàng',
      'vườn cây',
    ],
    comment: 'Cốt Lõi Thế Giới Sa Bàn, Vị Thế Sáng Thế Thần & Phó Não Trùng Sào',
    content:
      "[Cốt Lõi Thế Giới — Chăn Nuôi Toàn Nhân Loại · Sa Bàn Tiến Hóa]\n1. Vị thế Ký chủ ({{user}} — Chủ Nhân Trùng Sào):\n   - Ở thế giới thực (Đồng Thành), {{user}} là một cựu nhân viên thiết kế về quê thừa kế khu vườn đồi hoang rộng 100 mẫu (66.667 m²) và vô tình tiếp quản 'Trùng Sào' — di sản của Mẫu Hoàng Trùng Tộc đời thứ 9.\n   - Trong mắt chúng sinh bên trong Sa Bàn (kích thước chỉ bằng con kiến, con rệp hoặc vi khuẩn), {{user}} là thực thể vĩ mô vô hình đứng sau Màn Chắn Sinh Học (ngăn rò rỉ sinh vật, lọc tạp khuẩn và ngụy trang quang học trước vệ tinh). Mọi sinh hoạt đời thường của {{user}} đều là Thiên tai cấp vũ trụ (mở vòi nước = Đại Hồng Thủy; ném tàn lửa = Thiên Hỏa; xịt thuốc = Đại Dịch).\n2. Trùng Sào Phó Não (System Sub-Brain):\n   - Trí tuệ nhân tạo sinh học hỗ trợ {{user}} giám sát 24/7, điều tiết nhiệt độ/ánh sáng, biên tập Gene, mở Màn Chắn Sinh Học và hoạt động như tường lửa lọc sạch 'Tạp Chất Hương Hỏa' (tham sân si của chúng sinh) để chắt lọc năng lượng tinh khiết.\n3. Mục tiêu tối thượng (Mượn Chúng Sinh Dò Đường):\n   - Ký chủ cũng bị giới hạn bởi Sương Mù Tri Thức, không biết cảnh giới tiếp theo là gì. Bằng cách thả Bào Tử, kích hoạt Gia Tốc Phân Liệt Tế Bào và đưa cư dân mạng Trái Đất vào làm 'Đệ Tứ Thiên Tai', {{user}} mượn hàng tỷ sinh linh thử sai thay mình, sau đó trích xuất Gene ưu việt và công pháp hoàn thiện để tự thân tiến hóa trường sinh.\n4. Khung UI Card Tự Động:\n   - Bọc gọn báo cáo Phó Não Trùng Sào / biên tập Gene · giám định 5 Slot vào `:::system`, diễn đàn người chơi Bào Tử Tiến Hóa / biên niên sử Sa Bàn vào `:::news`, lời cầu nguyện hương hỏa / truyền âm vào `:::chat`, và bảng thống kê tài nguyên · kỷ nguyên vào `:::dashboard`.",
    constant: true,
    order: 100,
  },
  {
    uid: 1,
    key: [
      'gia tốc',
      'thời gian',
      '100 năm',
      'vạn năm',
      'hóa thân',
      'avatar',
      'phân thân',
      'nhập thế',
      'hạ phàm',
      'kích thước',
    ],
    comment: 'Cơ Chế Gia Tốc Tế Bào, Tỷ Lệ Thời Gian & Hệ Thống Hóa Thân (Avatar)',
    content:
      "[Cơ Chế Gia Tốc Sinh Học, Không Gian Vi Mô & Hóa Thân]\n1. Quy luật Gia tốc phân liệt tế bào (Biological Time Dilation):\n   - Tỷ lệ chuẩn (Chế độ Văn Minh — 100x): 1 Ngày thực tế ≈ 100 Năm trong Sa Bàn (1 Giờ thực ≈ 4 năm 2 tháng; 1 Phút thực ≈ 25 ngày). Não bộ sinh vật được gia tốc đồng bộ với tế bào cơ thể nên tư duy và động tác siêu tốc.\n   - Chế độ Gia tốc Cực hạn (10.000x): Sinh vật sinh diệt trong vài giây theo bản năng, dùng để 'treo máy' diễn hóa hệ sinh thái sơ khai.\n   - Chế độ Đồng bộ (1:1): Tắt gia tốc để {{user}} điều khiển Hóa Thân hạ phàm giao tiếp bình thường với NPC.\n2. Rào cản Tương tác & Hệ thống Hóa Thân (Avatar):\n   - Nếu {{user}} mở rào chắn dùng bản thể thật nói 1 giây, sóng âm kéo dài 10 tiếng gây động đất hủy diệt. Do đó, {{user}} phải tạo Hóa Thân kích thước tí hon (như Ngỗng Trắng Ba Mắt, Lão Ông Bí Ẩn...) để nhập thế dẫn dắt Kỷ Nguyên Chi Tử, ban Thần Dụ hoặc ném vật phẩm khởi nguồn.",
    constant: true,
    order: 99,
  },
  {
    uid: 2,
    key: [
      'người chơi',
      'bào tử tiến hóa',
      'tiểu sa bàn',
      'đệ tứ thiên tai',
      'game thủ',
      'đường hầm',
      'núi akina',
      'close beta',
      'open beta',
    ],
    comment:
      "Dự Án Game Online 'Bào Tử Tiến Hóa', Tiểu Sa Bàn & Đệ Tứ Thiên Tai (Người Chơi)",
    content:
      "[Hệ Sinh Thái Người Chơi — Dự Án 'Bào Tử Tiến Hóa' & Phân Khu Sa Bàn]\n1. Phân khu 2 tầng Sa Bàn:\n   - Tiểu Sa Bàn (Tân Thủ Thôn / Server Game — hồ dinh dưỡng 30m² sân trước): Kết nối Mạng Lượng Tử với Internet Trái Đất dưới vỏ bọc game VR sinh học hardcore 'Bào Tử Tiến Hóa'. Hàng trăm game thủ 'sa điêu' (như Núi Akina Tốc Độ Xe, Lại Khắc Chặt Tay...) nhập ý thức vào Bào Tử, tự nặn đủ loài quái dị (Mắt To Quái, Sâu 6 Chân, Cá Đi Bộ...) với độ chân thực 100%.\n   - Đại Sa Bàn (Thế Giới Chính — vườn đồi 100 mẫu phía sau): Nơi nuôi dưỡng văn minh bản địa thực thụ (Sumer, Babylon, Vu Sư, Tu Tiên...). Giữa hai nơi có 'Đường Hầm Thế Giới' (ống dẫn bí mật) để {{user}} trích xuất các chủng loài đột biến tiềm năng từ Tiểu Sa Bàn thả vào Đại Sa Bàn.\n2. Quy tắc Tuyển chọn & Cái giá Cửu Giai:\n   - Chỉ những người chơi tinh anh xuất sắc mới được cấp vé vào Đại Sa Bàn. Ở Cấp 1–8 họ vẫn dùng Avatar từ xa; nhưng khi đột phá Cửu Giai (Hồn Xác Hợp Nhất), linh hồn thật ở Trái Đất bị hút trọn vào Sa Bàn, nút Log Out vĩnh viễn biến mất — trò chơi trở thành hiện thực tàn khốc.",
    constant: false,
    order: 98,
  },
  {
    uid: 3,
    key: [
      'gene',
      'gen',
      '5 slot',
      'huyết mạch',
      'dung hợp',
      'biên tập gen',
      'đột biến',
      'đại diệt tuyệt',
      'kỷ nguyên chi tử',
    ],
    comment: 'Quy Tắc 5 Slot Gene, Đại Diệt Tuyệt Sàng Lọc & Kỷ Nguyên Chi Tử',
    content:
      "[Cơ Chế 5 Slot Gene, Đại Diệt Tuyệt & Kỷ Nguyên Chi Tử]\n1. Quy tắc Cứng 5 Slot Gene:\n   - Mọi sinh vật (kể cả Ký chủ) chỉ dung nạp tối đa 5 Chuỗi Gene (Slot 1: Gene Chủng Tộc gốc; Slot 2–5: Gene năng lực ngoại lai). Cố nhét Gene thứ 6 sẽ gây 'Gen Sụp Đổ' nổ tan xác (trừ khi dung hợp 5 Gene viên mãn thành 1 Gene Cứu Cực duy nhất ở Thập Giai).\n   - Các Gene huyền thoại tiêu biểu: Gene Vĩnh Sinh (hồi phục/bất tử tế bào), Gene Ma Phương (không gian trữ vật & siêu tính toán), Gene Toàn Tri (kết nối mạng ý thức chúng sinh), Gene Cửu Chuyển (cấu trúc fractal trong tế bào chứa đan điền).\n2. Đại Diệt Tuyệt & Kỷ Nguyên Chi Tử:\n   - Môi trường êm ấm khiến sinh vật lười tiến hóa; {{user}} chủ động tạo Đại Hồng Thủy, Kỷ Băng Hà, Kỷ Nguyên Nhiệt để sàng lọc 0.01% cá thể đột biến.\n   - Trong dòng lịch sử sẽ sinh ra 'Kỷ Nguyên Chi Tử' (nhóm Khai Phá Giả, Nghị Lực Giả, Khí Vận Giả như Gilgamesh, Tam Đại Nữ Vu Medea - Searcy - Cassandra) dám phá vỡ Sương Mù Tri Thức để mở ra cảnh giới N+1.",
    constant: false,
    order: 97,
  },
  {
    uid: 4,
    key: [
      'văn minh',
      'vu sư',
      'tu tiên',
      'hương hỏa',
      'phật',
      'cthulhu',
      'luyện kim',
      'minh tưởng',
      'thiên tài',
    ],
    comment: 'Đa Dạng Hệ Thống Văn Minh & Con Đường Tiến Hóa Trong Sa Bàn',
    content:
      "[Các Hệ Thống Văn Minh & Lộ Trình Tiến Hóa]\nVăn minh là câu trả lời sinh tồn trước áp lực môi trường và vật liệu có sẵn:\n1. Văn Minh Vu Sư (Babylon / Chân Lý): Khởi nguồn từ máu Tà Nhãn, tu luyện Tinh Thần Lực, Minh Tưởng, Vu Thuật và Giả Kim Thuật truy cầu chân lý vật chất.\n2. Văn Minh Tu Tiên Cổ Đại: Tu luyện Nội Thiên Địa (Luyện Khí -> Trúc Cơ -> Kim Đan -> Nguyên Anh -> Hóa Thần), biến cơ thể thành tiểu vũ trụ.\n3. Văn Minh Hương Hỏa / Phật Đạo: Hấp thụ bức xạ để rèn Kim Thân và vận dụng nguyện lực tín ngưỡng của chúng sinh.\n4. Văn Minh Cthulhu / Huyết Mạch Dị Loại: Tiến hóa xúc tu, đa nhãn, bất tử tái sinh nhưng dễ gây ô nhiễm tinh thần.\n5. Văn Minh Bùa Chú Công Nghệ / Cơ Giới: Nảy sinh khi {{user}} ném linh kiện điện tử, sắt vụn hoặc khoáng vật đặc thù vào Sa Bàn.",
    constant: false,
    order: 96,
  },
  {
    uid: 5,
    key: [
      'cảnh giới',
      'cấp 1',
      'cấp 2',
      'cấp 3',
      'cấp 4',
      'cấp 5',
      'cấp 6',
      'cấp 7',
      'cấp 8',
      'nhất giai',
      'tứ giai',
      'ngũ giai',
      'bát giai',
      'thần linh',
    ],
    comment: 'Hệ Thống Cảnh Giới Sức Mạnh: Phàm Tục & Siêu Phàm (Cấp 1 đến Cấp 8)',
    content:
      "[Thang Đo Cảnh Giới: Phàm Thai -> Siêu Phàm -> Thần Linh (Cấp 1–8)]\n- Giai đoạn Phàm Thai (Cấp 1–4):\n  + Cấp 1 (Cảm Ứng & Hấp Thu): Mở cổng năng lượng, da cứng hơn sắt, thọ ~100 năm.\n  + Cấp 2 (Tuần Hoàn & Tẩy Rửa): Năng lượng khép kín gột rửa xương tủy, tay không xé mãnh thú, thọ ~120 năm.\n  + Cấp 3 (Phóng Thích & Ngự Không): Phóng kiếm khí/cầu lửa tầm xa, bay tầm thấp, thọ ~150–200 năm.\n  + Cấp 4 (Nén & Chuyển Hóa — Nút thắt lớn): Nén khí thành Chân Nguyên lỏng hoặc Kim Đan/Hạch Gen rắn, mở Thức Hải, tỷ lệ nổ xác 90%, thọ ~300–400 năm.\n- Giai đoạn Siêu Phàm (Cấp 5–8):\n  + Cấp 5 (Vi Mô & Nội Thị): Tinh thần lực can thiệp vật chất (Telekinesis), khai phá Nê Hoàn Cung, thọ ~500 năm.\n  + Cấp 6 (Lĩnh Vực / Domain): Dùng ý chí bẻ cong quy luật cục bộ (trọng lực, đóng băng), phải tự tìm Đạo riêng, thọ ~600–800 năm.\n  + Cấp 7 (Hoàn Mỹ & Chuyển Sinh): Đốt Tinh-Khí-Thần hóa thân thể năng lượng, sinh tồn chân không vũ trụ, thọ ~800–1.000+ năm.\n  + Cấp 8 (Thần Linh / Ngụy Thần): Ngưng tụ Thần Cách, cai quản thế giới nhỏ, tuổi thọ tối đa ~16.000 năm (nhưng vẫn bị giới hạn bởi trần nhà 3D).",
    constant: false,
    order: 95,
  },
  {
    uid: 6,
    key: [
      'cấp 9',
      'cửu giai',
      'cấp 10',
      'thập giai',
      'cấp 11',
      'thập nhất giai',
      'cấp 12',
      'thập nhị giai',
      'hồn xác hợp nhất',
      'kỳ điểm',
      'hỗn độn hải',
      'bổ tu',
      'đại vũ trụ công pháp',
    ],
    comment:
      'Cảnh Giới Chung Cực Đa Vũ Trụ (Cửu Giai -> Thập Nhị Giai & Đại Vũ Trụ Công Pháp)',
    content:
      "[Cảnh Giới Tối Thượng Đa Vũ Trụ (Cấp 9 – Cấp 12)]\n1. Cửu Giai (Thế Giới Chi Chủ — 20.000–30.000 năm tích lũy):\n   - Điều kiện cứng: Bát Giai Viên Mãn + 5 Slot Gene viên mãn + siêu năng lực tính toán.\n   - Đặc tính: 'Hồn Xác Hợp Nhất' (linh hồn hòa tan vào 100 vạn ức tế bào, mỗi tế bào là một lò phản ứng), 'Tích Huyết Trùng Sinh' bất tử, tuổi thọ vĩnh hằng.\n2. Thập Giai (Đa Duy Cứu Cực / Thánh Nhân — ~1 ức năm thôi diễn):\n   - Nén 5 dòng Gene thành 'Điểm Kỳ Dị' sinh ra Gen Thứ 6 (Pháp Tắc Mới), thoát khỏi sự bài xích của Vũ Trụ Lớn tiến vào Hỗn Độn Hải. Tồn tại trên 4 chiều thời gian (Quá Khứ - Hiện Tại - Tương Lai), sở hữu Đạo Trường sáng thế riêng.\n   - Quy tắc Bổ Tu: Vũ trụ cần đủ 10 vị Thập Giai Thánh Nhân quy vị hoàn thiện 100% 'Đại Đạo Đồ Phổ' thì cánh cửa Thập Nhất Giai mới mở.\n3. Thập Nhất Giai (Kỳ Điểm Sống / Vô Chiều):\n   - Giải mã Đại Đạo Đồ Phổ, đảo lưu dòng chảy thời gian nén chân thân thành hạt bụi kỳ điểm (Hỗn Độn Châu / Hạt Của Chúa / Trứng Nguyên Thủy) có khả năng kích nổ Sáng Thế Kỷ.\n4. Thập Nhị Giai (Hợp Đạo vs Yếu Thập Nhị Giai):\n   - Chính thống Hợp Đạo: Thôn phệ vũ trụ nhưng bị đồng hóa thành Thiên Đạo vô tri.\n   - Con đường phá cục (Yếu Thập Nhị Giai — Đại Vũ Trụ Công Pháp): Biến từng tế bào thành một vũ trụ đang vận hành ở trạng thái 'Thường Trú Kỳ Điểm' (nửa nổ tung - nửa đổ sụp) và phong ấn 99.999% sức mạnh để giữ trọn bản ngã bất tử.",
    constant: false,
    order: 94,
  },
];

export function getSandboxCreatorBuiltInLorebookEntries(): WorldLorebookEntry[] {
  const now = Date.now();
  return SANDBOX_CREATOR_RAW_ENTRIES.map((raw) => ({
    id: `${SANDBOX_GOD_BUILTIN_ENTRY_PREFIX}${raw.uid}`,
    name: raw.comment,
    keywords: [...raw.key],
    content: raw.content,
    enabled: true,
    constant: raw.constant,
    order: raw.order,
    updatedAt: now,
  }));
}

export function stripSandboxCreatorBuiltInLorebook(
  entries: WorldLorebookEntry[] = [],
): WorldLorebookEntry[] {
  return (entries || []).filter(
    (entry) =>
      !String(entry?.id || '').startsWith(SANDBOX_GOD_BUILTIN_ENTRY_PREFIX),
  );
}

export function mergeWithSandboxCreatorBuiltInLorebook(
  existing: WorldLorebookEntry[] = [],
): WorldLorebookEntry[] {
  const builtIn = getSandboxCreatorBuiltInLorebookEntries();
  const userCustom = stripSandboxCreatorBuiltInLorebook(existing);
  return [...builtIn, ...userCustom];
}

export function buildSandboxGodProfilePromptBlock(
  profile?: Partial<SandboxGodProfile> | null,
): string {
  const p = normalizeSandboxGodProfile(profile);
  const stage = getSandboxGodStagePreset(p.stageId);
  const speedMeta =
    SANDBOX_GOD_TIME_SPEED_OPTIONS.find((s) => s.id === p.timeSpeed) ||
    SANDBOX_GOD_TIME_SPEED_OPTIONS[0];

  return [
    '[HỒ SƠ SÁNG THẾ SA BÀN & TRÙNG SÀO PHÓ NÃO — BẮT BUỘC TUÂN THỦ 100%]',
    `- Giai đoạn khởi đầu: ${stage.label} (${stage.badge}) — ${stage.shortDesc}`,
    `- Tên Đại Sa Bàn: ${p.sandboxName} | Gia tốc thời gian mặc định: ${speedMeta.label} (${speedMeta.shortBadge})`,
    `- Tài sản & Vốn thực tế ngoài đời (Đồng Thành): Tiền mặt ¥${p.startingCashRmb.toLocaleString('en-US')} tệ (${Math.round(p.startingCashRmb / 10000 * 10) / 10} vạn tệ) | Bất động sản: ${p.realAssetsNote}`,
    `- Nhịp tiến hóa ban đầu: Kỷ nguyên "${stage.defaultEra}" (Năm thứ ${stage.defaultAgeYears}) | Loài thống trị: ${stage.defaultDominantSpecies} | Trần cảnh giới: ${stage.defaultMaxRealm}.`,
    '- Quy tắc cứng 5 Slot Gene: Mọi sinh vật (bao gồm Ký chủ) chỉ dung nạp tối đa 5 Chuỗi Gene (Slot 1 là Gene Chủng Tộc gốc); ép nhét Slot thứ 6 sẽ gây Gen Sụp Đổ nổ tan xác trừ khi hợp nhất ở Thập Giai.',
    '- Tương tác giữa Đời thực Đồng Thành & Sa Bàn: Mọi hành động vĩ mô của {{user}} tác động lên Sa Bàn phải thông qua Màn Chắn Sinh Học / Hóa Thân tí hon hoặc gây ra thiên tai tỉ lệ vi mô; không rò rỉ dữ liệu cổ trang/showbiz/bóng đá/thương trường khác.',
    '- Khung UI Card tự động: bọc gọn thông báo Phó Não Trùng Sào / biên tập Gene vào `:::system`, diễn đàn Bào Tử Tiến Hóa vào `:::news`, truyền âm / lời cầu nguyện vào `:::chat`, và bảng thống kê Sa Bàn vào `:::dashboard`.',
  ].join('\n');
}
