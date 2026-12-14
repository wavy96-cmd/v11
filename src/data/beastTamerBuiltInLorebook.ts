import type {
  BeastTamerContractStatus,
  BeastTamerProfile,
  BeastTamerRole,
  WorldLorebookEntry,
} from '../types/ark';

export const BEAST_TAMER_BUILTIN_ENTRY_PREFIX = 'builtin_beast_tamer_';

export const BEAST_TAMER_BUILTIN_LOREBOOK_META = {
  entryCount: 6,
};

export interface BeastTamerRoleOption {
  id: BeastTamerRole;
  label: string;
  badge: string;
  desc: string;
}

export const BEAST_TAMER_ROLE_OPTIONS: BeastTamerRoleOption[] = [
  {
    id: 'tamer',
    label: 'Ngự Thú Sư (Nhân Loại / Á Nhân)',
    badge: 'Vai trò 1',
    desc: 'Thắp Hồn Hỏa, ngưng tụ Hồn Ấn, ký khế ước với Sủng thú, dùng hệ thống Minh Kính soi chỉ số & tìm nguyên liệu tiến hóa cho đội sủng thú.',
  },
  {
    id: 'beast',
    label: 'Dị Thú Bản Thể (Hoang Dã / Thần Thú)',
    badge: 'Vai trò 2',
    desc: 'Minh Kính dung hợp thẳng vào Huyết Mạch Hạch Tâm (Tự Thân Minh Giám), tự chọn Hoang Dã tự do hoặc Đã ký khế ước có chủ nhân, tự săn mồi thôn phệ tiến hóa huyết mạch.',
  },
];

export interface BeastTamerLocationGroup {
  zone: string;
  locations: string[];
}

export const BEAST_TAMER_LOCATION_GROUPS: BeastTamerLocationGroup[] = [
  {
    zone: 'Vùng An Toàn',
    locations: [
      'Thánh Đô (Thượng / Trung Thành)',
      'Học Viện Tinh Thần',
      'Hạ Thành (Thánh Đô)',
      'Tường Thành Hợp Kim',
    ],
  },
  {
    zone: 'Điểm Trung Lập',
    locations: [
      'Vạn Bảo Các',
      'Quy Giáp Thành (Chợ Đen)',
      'Dinh Thự Von Draco',
    ],
  },
  {
    zone: 'Hoang Khu & Vùng Zero',
    locations: [
      'Man Hoang Cổ Lục',
      'Thành Trì Ngỗng Triều',
      'Cẩu Huyệt (Băng Cực)',
      'Vùng Zero',
    ],
  },
];

export const BEAST_TAMER_ELEMENTS: string[] = [
  'Hỏa',
  'Thủy',
  'Băng',
  'Lôi',
  'Phong',
  'Thổ',
  'Mộc',
  'Kim Loại',
  'Độc Dược',
  'Cường Hóa',
  'Ánh Sáng',
  'Bóng Tối',
  'Tinh Thần',
  'Sáng Tạo',
  'Hủy Diệt',
  'Thời Không',
  'Khái Niệm',
];

export const BEAST_TAMER_HUMAN_PROFESSIONS: string[] = [
  'Học viên Học Viện Tinh Thần',
  'Kẻ nhặt rác Hạ Thành',
  'Lính đánh thuê Hoang Khu',
  'Trị liệu sư thú y',
  'Nghiên cứu viên UHA đào tẩu',
  'Tội phạm vượt ngục Thiết Ngục',
  'Con cưng Quý tộc Thượng Thành',
  'Kẻ buôn lậu Quy Giáp Thành',
  'Chiến binh Thanh Hải Hội',
  'Kỹ sư Cơ khí Ngự Thú',
  'Người thừa kế Dinh Thự Von Draco',
  'Phế nhân trọng sinh',
];

export const BEAST_TAMER_BEAST_IDENTITIES: string[] = [
  'Sủng thú trốn trại khỏi chợ đen',
  'Chúa tể lãnh thổ suy yếu sau đại chiến',
  'Vật thí nghiệm xổng chuồng Vườn Bất Tận',
  'Thần thú mồ côi giữ tàn huyết',
  'Kẻ đột biến sống sót từ Vùng Zero',
  'Sứ giả trí tuệ Thành Trì Ngỗng Triều',
  'Hậu duệ chân truyền Cẩu Đạo',
  'Hạt giống Hỗn Mang sơ sinh',
];

export const BEAST_TAMER_TALENTS: string[] = [
  'Bàn Tay Thân Thiện (An thần dị thú hoang)',
  'Lò Ấp Linh Hồn (Ấp trứng tăng tối đa thân mật)',
  'Đa Tâm Khống Chế (Điều khiển 3–5 sủng thú cùng lúc)',
  'Hợp Thể Đồng Sinh (Hợp nhất người & thú 3 phút)',
  'Chuyên Gia Giải Phẫu Lõi Quái (100% lấy nguyên lõi)',
  'Không Gian Dưỡng Tức (Hồi phục nhanh trong Hồn Ấn)',
  'Bản Năng Tầm Dược & Quặng (Định vị tài nguyên tiến hóa)',
  'Máu Hồi Sinh (Tăng tốc tái tạo thể chất & huyết mạch)',
  'Dạ Dày Hư Không (Thôn phệ vật liệu chuyển hóa năng lượng)',
  'Nhãn Thuật Chỉ Vận Mệnh (Nhìn thấu xác suất đột phá)',
];

export const BEAST_TAMER_BLOODLINES: Array<{
  species: string;
  bloodline: string;
  element: string;
  defaultPetName: string;
}> = [
  {
    species: 'Phong Ảnh Lang (Sói Bóng Đêm)',
    bloodline: 'Huyết mạch Sói Hoang Cổ Đại',
    element: 'Phong',
    defaultPetName: 'Lãnh Nha',
  },
  {
    species: 'Huyễn Ảnh Linh Hồ',
    bloodline: 'Cửu Vĩ Linh Hồ (Tàn Huyết)',
    element: 'Tinh Thần',
    defaultPetName: 'Tuyết Vĩ',
  },
  {
    species: 'Bạch Hổ Ấu Thú',
    bloodline: 'Bạch Hổ Tổ Cốt',
    element: 'Kim Loại',
    defaultPetName: 'Sương Hổ',
  },
  {
    species: 'Thủy Long Ấu Thú',
    bloodline: 'Cổ Long Tàn Huyết',
    element: 'Thủy',
    defaultPetName: 'Thanh Lân',
  },
  {
    species: 'Hỏa Tước Non',
    bloodline: 'Phượng Hoàng Tàn Huyết',
    element: 'Hỏa',
    defaultPetName: 'Xích Vũ',
  },
  {
    species: 'Tiểu Băng Cẩu',
    bloodline: 'Tiểu Cẩu Huyết Mạch (Cẩu Đạo)',
    element: 'Băng',
    defaultPetName: 'A Phúc',
  },
  {
    species: 'Hắc Đế Thú Con',
    bloodline: 'Thao Thiết Tổ Cốt',
    element: 'Bóng Tối',
    defaultPetName: 'Hắc Thôn',
  },
  {
    species: 'Thạch Giáp Quy',
    bloodline: 'Huyền Vũ Tổ Cốt',
    element: 'Thổ',
    defaultPetName: 'Trấn Sơn',
  },
  {
    species: 'Lôi Dực Điểu',
    bloodline: 'Kim Ô Chân Huyết',
    element: 'Lôi',
    defaultPetName: 'Kim Lôi',
  },
];

export const DEFAULT_BEAST_TAMER_PROFILE: BeastTamerProfile = {
  tamerRole: 'tamer',
  beastContractStatus: 'wild',
  masterName: '',
  locationZone: 'Vùng An Toàn',
  locationName: 'Học Viện Tinh Thần',
  profession: 'Học viên Học Viện Tinh Thần',
  spiritAffinity: 'Hỏa',
  talent: 'Lò Ấp Linh Hồn (Ấp trứng tăng tối đa thân mật)',
  bloodline: 'Cổ Long Tàn Huyết',
  starterPetName: 'Thanh Lân',
  starterPetSpecies: 'Thủy Long Ấu Thú',
};

export function normalizeBeastTamerProfile(
  raw?: Partial<BeastTamerProfile> | null,
): BeastTamerProfile {
  const role: BeastTamerRole = raw?.tamerRole === 'beast' ? 'beast' : 'tamer';
  const contractStatus: BeastTamerContractStatus =
    raw?.beastContractStatus === 'contracted' ? 'contracted' : 'wild';

  return {
    tamerRole: role,
    beastContractStatus: contractStatus,
    masterName: String(raw?.masterName || '').trim(),
    locationZone:
      String(raw?.locationZone || '').trim() ||
      DEFAULT_BEAST_TAMER_PROFILE.locationZone,
    locationName:
      String(raw?.locationName || '').trim() ||
      DEFAULT_BEAST_TAMER_PROFILE.locationName,
    profession:
      String(raw?.profession || '').trim() ||
      (role === 'beast'
        ? BEAST_TAMER_BEAST_IDENTITIES[0]
        : DEFAULT_BEAST_TAMER_PROFILE.profession),
    spiritAffinity:
      String(raw?.spiritAffinity || '').trim() ||
      DEFAULT_BEAST_TAMER_PROFILE.spiritAffinity,
    talent:
      String(raw?.talent || '').trim() ||
      (role === 'beast'
        ? 'Tự Thân Minh Giám (Huyết Mạch Dẫn Lộ)'
        : DEFAULT_BEAST_TAMER_PROFILE.talent),
    bloodline:
      String(raw?.bloodline || '').trim() ||
      DEFAULT_BEAST_TAMER_PROFILE.bloodline,
    starterPetName:
      String(raw?.starterPetName || '').trim() ||
      DEFAULT_BEAST_TAMER_PROFILE.starterPetName,
    starterPetSpecies:
      String(raw?.starterPetSpecies || '').trim() ||
      DEFAULT_BEAST_TAMER_PROFILE.starterPetSpecies,
  };
}

export function rollBeastTamerProfile(
  current?: Partial<BeastTamerProfile> | null,
): BeastTamerProfile {
  const base = normalizeBeastTamerProfile(current);
  const pick = <T,>(arr: T[]): T =>
    arr[Math.floor(Math.random() * arr.length)];

  const role = base.tamerRole;
  const group = pick(BEAST_TAMER_LOCATION_GROUPS);
  const loc = pick(group.locations);
  const element = pick(BEAST_TAMER_ELEMENTS);
  const bloodPick = pick(BEAST_TAMER_BLOODLINES);
  const talent =
    role === 'beast'
      ? `Tự Thân Minh Giám · ${pick(BEAST_TAMER_TALENTS)}`
      : pick(BEAST_TAMER_TALENTS);
  const profession =
    role === 'beast'
      ? pick(BEAST_TAMER_BEAST_IDENTITIES)
      : pick(BEAST_TAMER_HUMAN_PROFESSIONS);

  return {
    ...base,
    locationZone: group.zone,
    locationName: loc,
    profession,
    spiritAffinity: element,
    talent,
    bloodline: bloodPick.bloodline,
    starterPetName: bloodPick.defaultPetName,
    starterPetSpecies: bloodPick.species,
  };
}

interface RawBeastTamerLoreEntry {
  uid: number;
  key: string[];
  comment: string;
  content: string;
  constant: boolean;
  order: number;
}

const BEAST_TAMER_RAW_ENTRIES: RawBeastTamerLoreEntry[] = [
  {
    uid: 0,
    key: [
      'ngự thú',
      'dị thú',
      'sủng thú',
      'minh kính',
      'hồn ấn',
      'hồn hỏa',
      'khế ước',
      'ngự thú đại lục',
      'hoang khu',
    ],
    comment:
      'Cốt Lõi Thế Giới Ngự Thú Đại Lục, Hệ Thống Minh Kính & 2 Chế Độ Chơi (Ngự Thú Sư / Dị Thú Bản Thể)',
    content:
      "[Cốt Lõi Thế Giới — Ngự Thú Đại Lục & Hệ Thống Minh Kính]\n1. Bối cảnh Thế Giới (Kỷ Nguyên Sinh Tồn — Năm 30001):\n   - Hàng ngàn năm trước, thảm họa 'Thiên Khải' xé toạc thực tại, mở ra Cổng Không Gian thả vô số Dị Thú mang sức mạnh nguyên tố tàn phá Lam Tinh. 80% thế giới là Hoang Khu đầy rẫy nguy hiểm và ô nhiễm; nhân loại co cụm trong Vùng An Toàn sau Tường Thành Hợp Kim.\n   - Con người thức tỉnh Tinh Thần Lực, thắp lên Hồn Hỏa và ngưng tụ Hồn Văn / Hồn Ấn để ký khế ước với Dị Thú trở thành Ngự Thú Sư.\n2. Hệ Thống Minh Kính (Bio-AI Diễn Hóa Gen):\n   - Tàn dư khoa học tối thượng của Lam Tinh trước ngày tận thế, không phải thần khí tu tiên mà là Siêu Trí Tuệ Nhân Tạo Sinh Học.\n   - Tính năng cốt lõi:\n     + Phân Tích (Scan): Soi chỉ số, kỹ năng, trạng thái (đói, trung thành, ô nhiễm) và độ tinh khiết huyết mạch Dị Thú.\n     + Diễn Hóa (Evolution): Vạch lộ trình tiến hóa đột phá giới hạn gen, chỉ rõ tài nguyên cần thiết (Lõi quái, Thảo dược, Khoáng thạch) và tỷ lệ thành công.\n     + Cơ chế tiêu hao: Cần nạp năng lượng từ Tinh Thạch hoặc Lõi Dị Thú; cạn năng lượng Minh Kính sẽ ngủ say.\n     + Tự Thân Minh Giám (Khi {{user}} chọn vai Dị Thú Bản Thể): Minh Kính dung hợp thẳng vào Huyết Mạch Hạch Tâm, giúp tự quét tiềm năng bản thân và dùng 'Huyết Mạch Dẫn Lộ' dẫn dắt đồng loại tiến hóa.",
    constant: true,
    order: 100,
  },
  {
    uid: 1,
    key: [
      'cảnh giới',
      'phàm giai',
      'hắc thiết',
      'thiết giai',
      'ngân giai',
      'kim giai',
      'diệu giai',
      'thánh giai',
      'thần giai',
      'man thú',
      'linh thú',
      'vương thú',
      'tiến hóa',
    ],
    comment:
      'Hệ Thống Cảnh Giới Ngự Thú Sư & Dị Thú (Phàm Giai -> Thần Giai) & Chỉ Số Cốt Lõi',
    content:
      '[Thang Đo Cảnh Giới & Cơ Chế Chỉ Số Ngự Thú Đại Lục]\n1. Cảnh giới Ngự Thú Sư (Nhân loại / Á nhân):\n   - Phàm Giai (Chưa thức tỉnh hoàn toàn, chưa có MP) -> Hắc Thiết (Ngưng tụ Hồn Ấn, triệu hồi sủng thú) -> Thiết Giai -> Ngân Giai -> Kim Giai -> Diệu Giai -> Thánh Giai -> Thần Giai.\n   - Cấp bậc cao hơn mở khóa thêm Khe Khế Ước (Active Contract Slots), tăng giới hạn MP và tầm kiểm soát Hồn Ấn.\n2. Cảnh giới Dị Thú / Sủng Thú:\n   - Man Thú (Nhất Giai) -> Linh Thú (Nhị Giai) -> Huyền Thú / Thiết Giai -> Ngân Giai -> Vương Thú (Kim Giai) -> Diệu Giai -> Thánh Thú -> Thái Cổ Thần Thú.\n3. Chỉ số & Tài nguyên Tiền tệ:\n   - 8 chỉ số gốc: STR (Sức mạnh), AGI (Tốc độ), INT (Trí tuệ), CON (Thể chất), SPI (Tinh thần lực), DEF (Phòng thủ), BLD (Huyết mạch), LUCK (Khí vận), cùng HP, MP và Sanity (Lý trí — tụt mạnh khi vào Vùng Zero hoặc gặp thực thể khái niệm).\n   - Tiền tệ lưu thông: Tinh Thạch (Hạ phẩm / Trung phẩm / Thượng phẩm / Cực phẩm) & Lõi Dị Thú.',
    constant: true,
    order: 99,
  },
  {
    uid: 2,
    key: [
      'hệ nguyên tố',
      'hồn hỏa',
      'cộng hưởng',
      'hỏa',
      'thủy',
      'băng',
      'lôi',
      'phong',
      'thổ',
      'mộc',
      'kim loại',
      'độc',
      'quang',
      'ám',
      'tinh thần',
      'thời không',
      'khái niệm',
    ],
    comment:
      '17 Hệ Nguyên Tố, Thuộc Tính Hồn Hỏa & Quy Tắc Cộng Hưởng Nguyên Tố',
    content:
      '[Hệ Thống 17 Nguyên Tố & Cộng Hưởng Nguyên Tố]\n1. Phân nhóm 17 Hệ Nguyên Tố:\n   - Hệ Cổ Điển: Hỏa, Thủy, Băng, Lôi, Phong, Thổ, Mộc.\n   - Hệ Vật Chất: Kim Loại, Độc Dược, Cường Hóa.\n   - Hệ Năng Lượng & Sinh Mệnh: Ánh Sáng (Quang), Bóng Tối (Ám), Tinh Thần, Sáng Tạo, Hủy Diệt.\n   - Hệ Trừu Tượng (Cực Hiếm): Thời Không, Khái Niệm.\n2. Cộng hưởng Nguyên tố (Elemental Synergy) khi phối hợp kỹ năng hoặc Tamer + Pet đồng hệ:\n   - Hỏa + Thủy = Hơi Nước Áp Suất | Hỏa + Phong = Bão Lửa | Hỏa + Thổ = Dung Nham | Hỏa + Lôi = Plasma | Hỏa + Băng = Sốc Nhiệt phá giáp | Hỏa + Bóng Tối = Hắc Hỏa thiêu đốt linh hồn.\n   - Thủy + Lôi = Thủy Điện dẫn truyền AoE | Thủy + Băng = Băng Vĩnh Cửu | Phong + Lôi = Bão Tố | Thổ + Kim Loại = Pháo Đài Bất Hoại.\n   - Ánh Sáng + Bóng Tối = Hỗn Mang | Thời Không + Khái Niệm = Thao Túng Thực Tại | Ngũ Hành (Kim-Mộc-Thủy-Hỏa-Thổ) = Tương Sinh vô tận | Tứ Trụ Nghịch Thiên (Sáng Tạo - Hủy Diệt - Thời Không - Khái Niệm).',
    constant: false,
    order: 98,
  },
  {
    uid: 3,
    key: [
      'địa điểm',
      'thánh đô',
      'học viện',
      'hạ thành',
      'tường thành',
      'vạn bảo các',
      'quy giáp thành',
      'von draco',
      'thanh hải',
      'thiết ngục',
      'vùng zero',
      'ngỗng triều',
      'cẩu huyệt',
      'vạn thú',
    ],
    comment:
      'Bản Đồ Thế Giới: Vùng An Toàn, Chợ Đen, Hoang Khu, Vùng Zero & Các Thế Lực',
    content:
      "[Bản Đồ Địa Lý & Các Thế Lực Lớn Trên Ngự Thú Đại Lục]\n1. Khu vực Nhân Loại & Điểm Trung Lập:\n   - Thánh Đô & Học Viện Tinh Thần: Thủ đô của UHA (Liên Minh Nhân Loại Thống Nhất) và Tinh Thần Điện; chia 3 tầng Thượng Thành (quý tộc) - Trung Thành - Hạ Thành (khu ổ chuột).\n   - Tường Thành Hợp Kim & Trại Đánh Thuê Vùng Đệm: Tuyến phòng thủ sinh tử ngăn Thú Triều từ Hoang Khu.\n   - Vạn Bảo Các (thương hội khổng lồ nằm trên lưng Dị Thú Thần Thoại du hành) & Quy Giáp Thành (thành phố chợ đen trung lập trên lưng Thái Cổ Huyền Vũ).\n   - Dinh Thự Von Draco (gia tộc ma cà rồng cổ xưa tôn thờ 'Tình Yêu & Cộng Sinh', chia sẻ máu & tuổi thọ với sủng thú) & Thanh Hải Chi Vực (thánh địa của Thanh Hải Hội chống nô dịch Hồn Ấn).\n   - Thiết Ngục Vô Tận (đảo núi lửa giam giữ tội phạm phản loạn) & Chiến Trường Huyết Nguyệt.\n2. Hoang Khu & Lãnh Địa Dị Thú:\n   - Man Hoang Cổ Lục: Vạn Thú Chi Lĩnh (thánh địa Vương Thú), Thành Trì Ngỗng Triều (vương quốc dị thú trí tuệ cao do Đại Trí Giả Thiên Ngỗng lãnh đạo), Rừng Nguyên Sinh, Vĩnh Hằng Lam Chướng, Vực Sâu Tuyệt Vọng, Thung Lũng Cốt Lõm, Tổ Trùng Khổng Lồ.\n   - Băng Cực Phế Thổ: Lõi Băng Vĩnh Cửu & Cẩu Huyệt (địa đạo sinh tồn sâu 999km dưới băng của Cẩu Đạo Nhân — tôn chỉ: trốn là thượng sách, đánh lén là vinh quang).\n   - Vùng Zero & Khe Hở Hư Vô: Tâm điểm ô nhiễm Thiên Khải gây đột biến gen điên loạn; Vườn Bất Tận của tổ chức tà ác Giao Hoan Hội (chuyên cấy ghép gen quái dị).",
    constant: false,
    order: 97,
  },
  {
    uid: 4,
    key: [
      'huyết mạch',
      'tổ cốt',
      'thao thiết',
      'cửu vĩ',
      'bạch hổ',
      'huyền vũ',
      'cùng kỳ',
      'cổ long',
      'phượng hoàng',
      'kim ô',
      'leviathan',
      'mẫu hoàng',
      'thế giới chi thụ',
      'đột biến',
    ],
    comment:
      'Hệ Thống Huyết Mạch Thần Thoại, Long Tộc, Hải Thú, Trùng Tộc & Dị Biến',
    content:
      '[Hệ Thống Huyết Mạch Căn Nguyên & Đặc Tính Sinh Học]\nMỗi Dị Thú mang một Huyết Mạch quyết định tiềm năng tiến hóa, kỹ năng thức tỉnh và tác dụng phụ:\n- Thần Thú & Cự Thú: Thao Thiết Tổ Cốt (nuốt vạn vật hóa năng lượng nhưng đói khát vĩnh hằng), Cửu Vĩ Linh Hồ (mị hoặc & hóa hình), Bạch Hổ Tổ Cốt (xé giáp & chảy máu không ngừng), Huyền Vũ Tổ Cốt (phòng thủ bất hoại nhưng cực chậm), Cùng Kỳ Ác Huyết (hấp thụ nỗi sợ để mạnh lên), Tiểu Cẩu Huyết Mạch (giả chết & phát hiện nguy hiểm 10km), Cự Thú Titan.\n- Long Tộc & Điểu Tộc: Cổ Long Tàn Huyết (Long Uy áp chế), Băng Sương Cự Long, Hắc Ám Ma Long, Hoàng Kim Long, Lôi Long, Hải Long Vương, Không Gian Cổ Long (xé không gian Blink nhưng hao tuổi thọ), Tử Linh Cốt Long; Phượng Hoàng Tàn Huyết (Niết Bàn giữ 1 HP), Kim Ô Chân Huyết, Tử Dạ Khổng Tước.\n- Hải Thú & Trùng Tộc: Leviathan Tàn Huyết (bá chủ biển sâu), Bạo Thủy Kình, Hắc Hải Yêu, Hư Không Thủy Mẫu; Mẫu Hoàng Trùng Tộc (đẻ quân bầy đàn), Ma Nhãn Thù Hoàng, Đường Lang Tử Thần, Ký Sinh Não Trùng.\n- Vùng Zero & Khái Niệm (Diệu Giai / Kim Giai — sức mạnh nghịch thiên kèm tác dụng phụ nặng): Hỗn Độn Dị Năng, Hạch Thể, Cơ Học Cốt, Zero Gen, Dữ Liệu Mã Hóa Thân (Glitch né đòn), Tinh Thần Nguyên Thể, Thời Gian Sa Huyết Mạch, Vận Mệnh Nguyên Thể, Ký Sinh Huyết Mạch (ẩn vào bóng 2D).',
    constant: false,
    order: 96,
  },
  {
    uid: 5,
    key: [
      'thiên phú',
      'hồn hỏa',
      'khế ước',
      'hợp thể',
      'tẩy não',
      'lò ấp',
      'đa tâm',
      'ngự thú sư',
      'nghề nghiệp',
      'quý tộc',
      'thợ săn',
    ],
    comment:
      'Thiên Phú Linh Hồn Ngự Thú Sư, Kỹ Năng Khế Ước & Thân Phận Xuất Thân',
    content:
      '[Thiên Phú Linh Hồn & Nghiệp Vụ Ngự Thú Sư]\n1. Các Thiên Phú Linh Hồn đặc trưng:\n   - Nhóm Tương tác & Khế ước: Bàn Tay Thân Thiện (an thần dị thú hoang), Lò Ấp Linh Hồn (ấp trứng bằng mana bản thân tăng tối đa độ thân mật), Đa Tâm Khống Chế (điều khiển 3–5 sủng thú cùng lúc), Hợp Thể Đồng Sinh (hợp nhất người và thú có Intimacy > 90 trong 3 phút), Không Gian Dưỡng Tức (hồi phục nhanh trong Hồn Ấn), Tiếng Gọi Cứu Viện Tuyệt Đối, Khế Ước Cưỡng Chế (bắt ép nhưng thú dễ phản chủ).\n   - Nhóm Sinh tồn & Thu thập: Máu Hồi Sinh, Dạ Dày Hư Không, Khứu Giác Tầm Quặng, Bản Năng Tầm Dược, Chuyên Gia Giải Phẫu Lõi Quái (100% lấy nguyên lõi), Không Gian Bỏ Túi Dị Thường, Thích Nghi Phế Liệu Công Nghệ.\n   - Nhóm Trừu tượng & Hắc ám: Quản Lý Thời Gian Mili-Giây, Nhãn Thuật Chỉ Vận Mệnh, Tráo Đổi Khái Niệm Thực Tại, Đốt Tuổi Thọ Chuyển Sinh, Búp Bê Thế Mạng Voodoo.\n2. Hệ thống Thân phận Xuất thân:\n   - Ngự Thú Sư: Học viên Học Viện Tinh Thần, Kẻ nhặt rác Hạ Thành, Lính đánh thuê Hoang Khu, Trị liệu sư thú y, Nghiên cứu viên UHA phản bội, Tội phạm đào tẩu Thiết Ngục, Con cưng Quý tộc Thượng Thành, Kẻ buôn lậu Quy Giáp Thành, Giáo đồ Giao Hoan Hội, Chiến binh Thanh Hải Hội, Kỹ sư Cơ khí, Người thừa kế Von Draco, Phế nhân trọng sinh.\n   - Dị Thú Bản Thể: Sủng thú trốn trại, Chúa tể lãnh thổ suy yếu, Vật thí nghiệm xổng chuồng Vườn Bất Tận, Thần thú mồ côi, Kẻ đột biến Zero, Sứ giả Ngỗng Triều, Hậu duệ Cẩu Đạo, Hạt giống Hỗn Mang.',
    constant: false,
    order: 95,
  },
];

export function getBeastTamerBuiltInLorebookEntries(): WorldLorebookEntry[] {
  const now = Date.now();
  return BEAST_TAMER_RAW_ENTRIES.map((raw) => ({
    id: `${BEAST_TAMER_BUILTIN_ENTRY_PREFIX}${raw.uid}`,
    name: raw.comment,
    keywords: [...raw.key],
    content: raw.content,
    enabled: true,
    constant: raw.constant,
    order: raw.order,
    updatedAt: now,
  }));
}

export function stripBeastTamerBuiltInLorebook(
  entries: WorldLorebookEntry[] = [],
): WorldLorebookEntry[] {
  return (entries || []).filter(
    (entry) =>
      !String(entry?.id || '').startsWith(BEAST_TAMER_BUILTIN_ENTRY_PREFIX),
  );
}

export function mergeWithBeastTamerBuiltInLorebook(
  existing: WorldLorebookEntry[] = [],
): WorldLorebookEntry[] {
  const builtIn = getBeastTamerBuiltInLorebookEntries();
  const userCustom = stripBeastTamerBuiltInLorebook(existing);
  return [...builtIn, ...userCustom];
}

export function buildBeastTamerProfilePromptBlock(
  profile?: Partial<BeastTamerProfile> | null,
): string {
  const p = normalizeBeastTamerProfile(profile);
  const isBeast = p.tamerRole === 'beast';

  return [
    '[HỒ SƠ KHỞI TẠO NGỰ THÚ ĐẠI LỤC & HỆ THỐNG MINH KÍNH — BẮT BUỘC TUÂN THỦ 100%]',
    '- Mốc thời gian: Năm 30001 — Kỷ Nguyên Sinh Tồn (Kỷ Nguyên Đại Dương Xanh Thẳm).',
    `- Vai trò thể xác đang chơi: ${
      isBeast
        ? `**DỊ THÚ BẢN THỂ** — Minh Kính dung hợp thẳng vào Huyết Mạch Hạch Tâm (*Tự Thân Minh Giám*), trạng thái: ${
            p.beastContractStatus === 'contracted'
              ? `Đã ký khế ước với Chủ nhân (${p.masterName || 'Chủ nhân bí ẩn'})`
              : 'Hoang Dã tự do — tự săn mồi thôn phệ tiến hóa'
          }.`
        : '**NGỰ THÚ SƯ (Nhân Loại / Á Nhân)** — Thắp Hồn Hỏa, ngưng tụ Hồn Ấn, ký khế ước và dùng Bio-AI Minh Kính soi chỉ số + vạch lộ trình tiến hóa cho Sủng thú.'
    }`,
    `- Địa điểm đổ bộ: ${p.locationName} (${p.locationZone}).`,
    `- Thân phận khởi đầu: ${p.profession}.`,
    `- Hệ Hồn Hỏa / Nguyên tố: ${p.spiritAffinity} | Thiên phú linh hồn: ${p.talent}.`,
    isBeast
      ? `- Chủng tộc & Huyết mạch bản thể: ${p.starterPetSpecies} (${p.bloodline}).`
      : `- Sủng thú khởi đầu đồng hành: ${p.starterPetName} (${p.starterPetSpecies} · Huyết mạch ${p.bloodline}).`,
    '- Cô lập 100% dữ liệu Ngự Thú Đại Lục (KHÔNG rò rỉ dữ liệu cổ trang, showbiz, bóng đá, văn học mạng, thương trường hay sa bàn trùng sào).',
    '- Khung UI Card tự động: bọc bảng giám định Minh Kính (chỉ số, huyết mạch, nguyên liệu tiến hóa sủng thú) vào `:::system`, truyền tin đồng đội / khế ước tinh thần vào `:::chat`, thông cáo Học Viện / Vạn Bảo Các vào `:::news`, và bảng đấu giá / giao dịch tài nguyên vào `:::dashboard`.',
  ].join('\n');
}
