import {
  HuangTianHouThuProfile,
  HuangTianHouThuSystemId,
  HuangTianHouThuThemeId,
  WorldLorebookEntry,
} from '../types/ark';

export const HUANG_TIAN_HOU_THU_BUILTIN_ENTRY_PREFIX = 'builtin_htht_';

export const HUANG_TIAN_HOU_THU_BUILTIN_LOREBOOK_META = {
  id: 'builtin_huang_tian_hou_thu_v1',
  name: 'Hoàng Thiên Hậu Thổ · Lục Kỷ Tu Chân Thiên Thư (7 mục)',
  entryCount: 7,
};

export interface HuangTianHouThuSystemPreset {
  id: HuangTianHouThuSystemId;
  name: string;
  tagline: string;
  summary: string;
  realmLadder: string;
  coreMechanics: string;
  defaultLocation: {
    tinhHoan: string;
    daoVuc: string;
    daiGioi: string;
    khuVuc: string;
    diaDiem: string;
    hoanCanh: string;
  };
  defaultTime: string;
  defaultOpeningIdea: string;
}

export const HUANG_TIAN_HOU_THU_SYSTEMS: HuangTianHouThuSystemPreset[] = [
  {
    id: 'quang_am_chi_ngoai',
    name: 'Quang Âm Chi Ngoại',
    tagline: 'Tàn diện thần linh · Dị chất · Mệnh đăng · Cấm khu tàn khốc',
    summary:
      'Thế giới bị tàn diện thần linh rọi xuống gây ô nhiễm dị chất khắp sơn hà; sinh tử bạc bẽo, tu sĩ nhen nhóm Mệnh Đăng, rèn Kim Đan, vượt qua Cấm Khu cầu một tia sinh cơ.',
    realmLadder:
      'Phàm nhân (DC: 0) → Ngưng Khí (1–12 tầng) → Trúc Cơ (Khai Linh Hải · 1–4 Hải / Pháp Khiếu) → Kim Đan (Nhân/Địa/Thiên · Mệnh Đăng) → Nguyên Anh (Hóa Hải · Thiên Cung) → Linh Tàng → Quy Hư → Uẩn Thần → Chúa Tể',
    coreMechanics:
      'Dị chất xâm thực (cần thanh tẩy hoặc luyện hóa thành sát chiêu), Tàn diện thần linh giáng mắt (Cấm khu biến dị), Mệnh Đăng & Linh Hải, Độc đạo – Sát phạt quyết đoán.',
    defaultLocation: {
      tinhHoan: 'Vọng Cổ Tinh Hoàn',
      daoVuc: 'Nam Hoàng Châu Đạo Vực',
      daiGioi: 'Vọng Cổ Đại Lục',
      khuVuc: 'Biên Duyên Cấm Khu · Nam Hoàng Đổ Thành',
      diaDiem: 'Khu Thập Hoang Trấn · Ngoại Vi Bức Tường Đá',
      hoanCanh: 'Màn sương xám mang tia dị chất mỏng, gió lạnh mang mùi tro tàn và huyết khí nhạt',
    },
    defaultTime: 'Thiên Bảo lịch · Đêm Sương Dị Thứ 3',
    defaultOpeningIdea:
      'Đêm sương dị chất phủ xuống rìa Thập Hoang Trấn, phía chân trời xa tàn diện thần linh vừa khẽ hé mi mắt khiến linh khí quanh trấn chấn động.',
  },
  {
    id: 'tien_nghich',
    name: 'Tiên Nghịch',
    tagline: 'Thuận vi phàm · Nghịch vi tiên · Ý cảnh · Hóa phàm',
    summary:
      'Con đường nghịch thiên cải mệnh đầy cô độc và chấp niệm; từ Ngưng Khí trúc cơ đến Hóa Thần ngộ Ý Cảnh, trải trăm năm Hóa Phàm vấn đạo giữa Tu Chân Tinh mênh mông.',
    realmLadder:
      'Phàm nhân (DC: 0) → Ngưng Khí (1–15 tầng) → Trúc Cơ → Kết Đan → Nguyên Anh → Hóa Thần (Ngộ Ý Cảnh) → Anh Biến → Vấn Đỉnh → Âm Hư / Dương Thực → Khuy Niết → Tịnh Niết → Toái Niết → Không Niết → Không Linh → Không Huyền → Không Kiếp → Bước Thứ Ba',
    coreMechanics:
      'Ý Cảnh (Sinh Tử, Tuế Nguyệt, Sát Lục, Lôi Đình...), Hóa Phàm nhập thế mài giũa Đạo Tâm, Cấm Chế cổ xưa, Nguyên Thần xuất khiếu và phân thân.',
    defaultLocation: {
      tinhHoan: 'Động Phủ Giới Tinh Hoàn',
      daoVuc: 'Liên Minh Tinh Vực',
      daiGioi: 'Chu Tước Tinh',
      khuVuc: 'Triệu Quốc · Hằng Nhạc Sơn Mạch',
      diaDiem: 'Sườn Núi Ngoại Môn · Thanh Thạch Tiểu Đạo',
      hoanCanh: 'Mây mù quấn quanh vách đá cổ, tiếng chuông sớm vang vọng từ sâu trong sơn môn',
    },
    defaultTime: 'Chu Tước lịch · Cuối Thu Năm Thứ 412',
    defaultOpeningIdea:
      'Sáng sớm mù sương trên lối đá mòn dưới chân Hằng Nhạc Sơn, trong tay áo là một khối ngọc giản cũ mang hơi thở cấm chế thượng cổ.',
  },
  {
    id: 'cau_ma',
    name: 'Cầu Ma',
    tagline: 'Ma niệm · Man tộc · Tam hồn thất phách · Chấp niệm bất diệt',
    summary:
      'Giữa đất trời tang thương của Man Tộc và Tiên Tộc, kẻ cầu ma dùng huyết nhục khắc đồ đằng, lấy chấp niệm chống lại vận mệnh bị an bài.',
    realmLadder:
      'Phàm nhân (DC: 0) → Ngưng Huyết (1–9 tầng) → Khai Trần (1–9 tầng) → Tế Cốt → Man Hồn → Mệnh Giới → Man Thần / Tiên Cảnh → Vô Tận Đạo Cảnh',
    coreMechanics:
      'Ngưng Huyết Luyện Thể, Đồ Đằng Man Tộc, Tam Hồn Thất Phách, Ma Niệm & Chấp Niệm (chấp niệm càng sâu ma uy càng nặng nhưng dễ phản phệ Đạo Tâm).',
    defaultLocation: {
      tinhHoan: 'Thương Mang Tinh Hoàn',
      daoVuc: 'Tử Vực · Đông Hoang',
      daiGioi: 'Nam Thần Đại Lục',
      khuVuc: 'Ô Sơn Bộ Lạc · Chân Núi Tuyết',
      diaDiem: 'Bờ Suối Đá Đen Ngoài Bộ Lạc',
      hoanCanh: 'Gió tuyết mang hơi lạnh thấu xương, tiếng tù và săn đêm vọng lại từ rừng rậm',
    },
    defaultTime: 'Man Hoang Kỷ · Mùa Đông Tuyết Lớn',
    defaultOpeningIdea:
      'Tuyết đầu mùa phủ trắng sườn Ô Sơn, đồ đằng cổ trên cổ tay đột nhiên nóng rực khi một vệt huyết quang xé ngang bầu trời đêm.',
  },
  {
    id: 'nga_duc_phong_thien',
    name: 'Ngã Dục Phong Thiên',
    tagline: 'Phong yêu nhất mạch · Trảm linh · Vấn đạo · Ngã mệnh như yêu',
    summary:
      'Từ Nam Vực Kháo Sơn Tông vươn ra Cửu Đại Sơn Hải; tu sĩ Trúc Cơ Hoàn Mỹ, Kết Kim Đan Chí Tôn, Trảm Linh thành đạo, lấy Sơn Hải làm bàn cờ nghịch phong thiên địa.',
    realmLadder:
      'Phàm nhân (DC: 0) → Ngưng Khí (1–10 tầng) → Trúc Cơ (Huyết/Hoàn Mỹ) → Kết Đan (Tử Đan/Kim Đan) → Nguyên Anh → Trảm Linh (Nhất – Tam Trảm) → Vấn Đạo → Cổ Cảnh → Tiên Cảnh → Đạo Cảnh',
    coreMechanics:
      'Trúc Cơ Hoàn Mỹ, Trảm Linh (chém bỏ chấp chướng hoặc thiên địa trói buộc), Đan Đạo & Yêu Phong Cấm Thuật, Quy tắc Nhân Quả Sơn Hải.',
    defaultLocation: {
      tinhHoan: 'Sơn Hải Tinh Hoàn',
      daoVuc: 'Đệ Cửu Sơn Hải',
      daiGioi: 'Nam Thiên Tinh',
      khuVuc: 'Nam Vực · Triệu Quốc Đại Thanh Sơn',
      diaDiem: 'Đỉnh Vách Đá Ngoại Sơn · Tàn Tích Cổ Miếu',
      hoanCanh: 'Mây đỏ buổi hoàng hôn trải dài trên rừng trúc, linh khí thưa thớt nhưng ẩn mạch địa linh cổ',
    },
    defaultTime: 'Sơn Hải lịch · Chiều Thu Năm Thứ 908',
    defaultOpeningIdea:
      'Hoàng hôn nhuộm đỏ dãy Đại Thanh Sơn, một tờ đồng giản phong yêu tàn khuyết bất ngờ rung lên bên hông khi tiếng kiếm rít lướt qua tầng mây.',
  },
  {
    id: 'nhat_niem_vinh_hang',
    name: 'Nhất Niệm Vĩnh Hằng',
    tagline: 'Trường sinh đạo · Bất tử quyển · Luyện linh · Thông Thiên Hà',
    summary:
      'Dọc dòng Thông Thiên Hà mênh mông từ Linh Khê Tông tới Mãng Hoang, vừa có đan đạo luyện linh kỳ diệu, vừa có con đường Bất Tử Trường Sinh Đạo khắc nghiệt giữa đại chiến tông môn.',
    realmLadder:
      'Phàm nhân (DC: 0) → Ngưng Khí (1–10 tầng) → Trúc Cơ (Phàm/Địa Mạch/Thiên Đạo) → Kết Đan (Nhân/Địa/Thiên Đan) → Nguyên Anh → Thiên Nhân → Bán Thần → Thiên Tôn → Thái Cổ → Chủ Tể',
    coreMechanics:
      'Bất Tử Trường Sinh Công (Bất Tử Bì · Cốt · Huyết · Cân · Tạng), Luyện Đan kỳ dị & Luyện Linh tăng phẩm khí vật, Thiên Đạo Trúc Cơ và Địa Mạch Chi Khí.',
    defaultLocation: {
      tinhHoan: 'Vĩnh Hằng Tinh Hoàn',
      daoVuc: 'Thông Thiên Hải Đạo Vực',
      daiGioi: 'Thông Thiên Đại Lục',
      khuVuc: 'Đông Mạch Thông Thiên Hà · Hạ Du',
      diaDiem: 'Bến Đá Hương Vân Sơn · Chân Núi Linh Khê',
      hoanCanh: 'Sương sông ẩm mát, hương linh thảo từ các vườn dược của sơn môn thoảng trong gió nhẹ',
    },
    defaultTime: 'Thông Thiên lịch · Sáng Sớm Mùa Xuân',
    defaultOpeningIdea:
      'Sương sớm phủ trên bến đá Hương Vân Sơn, lò đan đồng cũ trên tay bỗng phát ra tiếng ngân khe khẽ trước giờ tuyển chọn đệ tử ngoại môn.',
  },
  {
    id: 'tam_thon_nhan_gian',
    name: 'Tam Thốn Nhân Gian',
    tagline: 'Cổ võ · Linh khí khôi phục · Minh Hoàng · Vị diện tinh hệ',
    summary:
      'Linh khí thức tỉnh trên nền văn minh cổ võ – pháp binh giao thoa; từ Cổ Võ Chân Tức đến Trúc Cơ, Kết Đan, Linh Tiên rồi đạp bước vào Tinh Hệ rộng lớn.',
    realmLadder:
      'Phàm nhân (DC: 0) → Cổ Võ (1–10 tầng) → Chân Tức → Trúc Cơ → Kết Đan → Nguyên Anh → Thông Thần → Hành Tinh → Hằng Tinh → Vũ Trụ',
    coreMechanics:
      'Cổ Võ kết hợp Pháp Binh (Linh Thạch khắc trận văn), Linh Khí Khôi Phục, Đạo Chủng & Minh Hoàng Truyền Thừa, di tích bí cảnh tinh không.',
    defaultLocation: {
      tinhHoan: 'Thái Dương Tinh Hoàn',
      daoVuc: 'Vị Ương Đạo Vực',
      daiGioi: 'Thương Lam Cổ Tinh',
      khuVuc: 'Phiêu Miểu Đạo Viện · Ngoại Thành Linh Võ',
      diaDiem: 'Trạm Dịch Kiếm Đá · Cổng Pháp Binh Các',
      hoanCanh: 'Linh văn đèn lồng ánh xanh dịu hòa cùng hơi sương lạnh ban đêm, khí cơ linh khí lưu chuyển rõ rệt',
    },
    defaultTime: 'Linh Nguyên Kỷ · Năm Thứ 38 · Đêm Thanh Phong',
    defaultOpeningIdea:
      'Đêm thanh phong trước cổng Pháp Binh Các, phiến linh thạch vỡ trong tay bất ngờ cộng hưởng với kiếm khí cổ xưa từ bí cảnh vừa mở.',
  },
];

export interface HuangTianHouThuThemePreset {
  id: HuangTianHouThuThemeId;
  name: string;
  subtitle: string;
  isLight: boolean;
  swatchBg: string;
  swatchAccent: string;
  swatchText: string;
}

export const HUANG_TIAN_HOU_THU_THEMES: HuangTianHouThuThemePreset[] = [
  {
    id: 'cm',
    name: 'Thương Mang',
    subtitle: 'Tối huyền bí · Vàng kim & Ngọc bích',
    isLight: false,
    swatchBg: '#17181c',
    swatchAccent: '#dcc58d',
    swatchText: '#eee4cd',
  },
  {
    id: 'qm',
    name: 'Man Cốt Khắc Khế',
    subtitle: 'Đỏ son nung · Khí chất Man Hoang',
    isLight: false,
    swatchBg: '#221b19',
    swatchAccent: '#de9878',
    swatchText: '#ecddc4',
  },
  {
    id: 'xn',
    name: 'Nghịch Trần Tinh Giản',
    subtitle: 'Bạc tinh không · Lạnh sắc u trầm',
    isLight: false,
    swatchBg: '#171c2c',
    swatchAccent: '#bac9f4',
    swatchText: '#e0e7f4',
  },
  {
    id: 'ft',
    name: 'Sơn Hải Phong Tiên',
    subtitle: 'Giấy cổ chu sa · Phong ấn cổ thư',
    isLight: true,
    swatchBg: '#eae1cd',
    swatchAccent: '#963e2e',
    swatchText: '#283735',
  },
  {
    id: 'yh',
    name: 'Trường Sinh Ngọc Độc',
    subtitle: 'Ngọc bích thanh nhã · Trúc giản đạo gia',
    isLight: true,
    swatchBg: '#dce5d7',
    swatchAccent: '#3e7460',
    swatchText: '#25443b',
  },
];

export const HUANG_TIAN_HOU_THU_RACES = [
  'Nhân tộc',
  'Man tộc',
  'Yêu tộc',
  'Bán thần hậu duệ',
  'Dị tộc cổ mạch',
];

export const HUANG_TIAN_HOU_THU_ORIGINS = [
  'Tán tu',
  'Đệ tử ngoại môn',
  'Hậu duệ thế gia suy tàn',
  'Kẻ sống sót vùng cấm',
  'Dược đồng sơn môn',
  'Thợ rèn pháp khí biên cảnh',
];

export function getHuangTianHouThuSystemPreset(
  systemId?: string
): HuangTianHouThuSystemPreset {
  return (
    HUANG_TIAN_HOU_THU_SYSTEMS.find(
      (s) => s.id === systemId || s.name.toLowerCase() === String(systemId || '').trim().toLowerCase()
    ) || HUANG_TIAN_HOU_THU_SYSTEMS[0]
  );
}

export function getHuangTianHouThuThemePreset(
  themeId?: string
): HuangTianHouThuThemePreset {
  return (
    HUANG_TIAN_HOU_THU_THEMES.find((t) => t.id === themeId) ||
    HUANG_TIAN_HOU_THU_THEMES[0]
  );
}

export const DEFAULT_HUANG_TIAN_HOU_THU_PROFILE: HuangTianHouThuProfile = {
  systemId: 'quang_am_chi_ngoai',
  systemName: 'Quang Âm Chi Ngoại',
  theme: 'cm',
  name: 'Hứa Thanh Huyền',
  gender: 'Nam',
  race: 'Nhân tộc',
  origin: 'Kẻ sống sót vùng cấm',
  foundation: 'Phàm cốt kiên nghị, từng nếm dị chất mà chưa tuyệt mạch',
  obsession: 'Sống sót giữa thiên địa tàn khốc, tự tay nắm vận mệnh mình',
  sect: 'Tán tu',
};

export function normalizeHuangTianHouThuProfile(
  raw?: Partial<HuangTianHouThuProfile> | null
): HuangTianHouThuProfile {
  const sys = getHuangTianHouThuSystemPreset(raw?.systemId || raw?.systemName);
  const theme = getHuangTianHouThuThemePreset(raw?.theme).id;
  return {
    systemId: sys.id,
    systemName: sys.name,
    theme,
    name: String(raw?.name || '').trim() || DEFAULT_HUANG_TIAN_HOU_THU_PROFILE.name,
    gender: String(raw?.gender || '').trim() || 'Nam',
    race: String(raw?.race || '').trim() || 'Nhân tộc',
    origin: String(raw?.origin || '').trim() || 'Tán tu',
    foundation:
      String(raw?.foundation || '').trim() ||
      DEFAULT_HUANG_TIAN_HOU_THU_PROFILE.foundation,
    obsession:
      String(raw?.obsession || '').trim() ||
      DEFAULT_HUANG_TIAN_HOU_THU_PROFILE.obsession,
    sect: String(raw?.sect || '').trim() || 'Tán tu',
  };
}

export function buildHuangTianHouThuProfilePromptBlock(
  profile?: Partial<HuangTianHouThuProfile> | null
): string {
  const p = normalizeHuangTianHouThuProfile(profile);
  const sys = getHuangTianHouThuSystemPreset(p.systemId);
  const theme = getHuangTianHouThuThemePreset(p.theme);
  return [
    '[HỒ SƠ KHỞI ĐẦU — HOÀNG THIÊN HẬU THỔ · VŨ TRỤ NHĨ CĂN]',
    `- Hệ thống tu hành ĐÃ CHỌN (BẮT BUỘC TUÂN THỦ 100%, CẤM PHA TRỘN BỘ KHÁC): ${sys.name} (${sys.tagline})`,
    `- Thang cảnh giới chuẩn của bộ ${sys.name}: ${sys.realmLadder}`,
    `- Đặc trưng cơ chế bộ ${sys.name}: ${sys.coreMechanics}`,
    `- Đạo hiệu / Họ tên: ${p.name} | Giới tính: ${p.gender} | Chủng tộc: ${p.race}`,
    `- Xuất thân: ${p.origin} | Tông môn khởi đầu: ${p.sect || 'Tán tu'}`,
    `- Căn cơ: ${p.foundation}`,
    `- Chấp niệm cốt lõi: ${p.obsession}`,
    `- Tọa độ 6 tầng gợi ý mở đầu: ${sys.defaultLocation.tinhHoan} → ${sys.defaultLocation.daoVuc} → ${sys.defaultLocation.daiGioi} → ${sys.defaultLocation.khuVuc} → ${sys.defaultLocation.diaDiem} (${sys.defaultLocation.hoanCanh})`,
    `- Chủ đề cổ phong: ${theme.name} (${theme.subtitle})`,
  ].join('\n');
}

export function getHuangTianHouThuBuiltInLorebookEntries(): WorldLorebookEntry[] {
  const entries: Array<{
    uid: number;
    title: string;
    keys: string[];
    constant: boolean;
    order: number;
    content: string;
  }> = [
    {
      uid: 0,
      title: '00 · Quy Tắc Thiên Đạo, Tầng Bậc Không Gian & Nhịp Đại Thế',
      keys: ['thiên đạo', 'tọa độ', 'tinh hoàn', 'đạo vực', 'đại giới', 'đại thế', 'kỳ ngộ', 'nguy cơ'],
      constant: true,
      order: 100,
      content: `[HOÀNG THIÊN HẬU THỔ — QUY TẮC THIÊN ĐẠO & KHÔNG GIAN 6 TẦNG]
1. KHÔNG GIAN 6 TẦNG BẮT BUỘC:
   Mọi vị trí trong vũ trụ Hoàng Thiên Hậu Thổ đều có tọa độ 6 lớp phân cấp rõ ràng:
   Tinh hoàn → Đạo vực → Đại giới → Khu vực → Địa điểm → Hoàn cảnh (khí hậu, linh khí, dị chất, âm thanh, hơi thở không gian).
   Mức độ nguy cơ hiện tại phân làm 5 bậc: Không / Thấp / Trung / Cao / Tuyệt cảnh.
2. NHỊP ĐẠI THẾ (TỐI ĐA 2 ĐẠI SỰ KIỆN ĐỒNG THỜI):
   - Thiên địa tự vận động, không đứng yên chờ nhân vật chính. Mỗi đại sự kiện trải qua 4 giai đoạn chặt chẽ: Khởi (mầm mống, dị tượng) → Thừa (lan rộng, thế lực nhập cuộc) → Chuyển (biến cố đảo chiều, đổ máu/phản bội) → Hợp (kết cục, đổi thay cục diện, sinh ra nhân quả mới).
   - Luôn ghi rõ Phạm vi ảnh hưởng và Tóm lược. Khi đã kết thúc một Đại thế hoặc có sự kiện lớn hơn thay thế, giữ tối đa 2 Đại thế nổi bật nhất.
3. HỒI CHIÊU KỲ NGỘ (0–15 LƯỢT):
   - Mỗi lượt trôi qua trong diễn tiến chính giảm Hồi chiêu kỳ ngộ đi 1 (tối thiểu 0).
   - Khi Hồi chiêu > 0: không nhồi nhét cơ duyên nghịch thiên rơi từ trên trời; thu hoạch chỉ đến từ nỗ lực, giao dịch, mưu tính hoặc đánh đổi tương xứng.
   - Khi Hồi chiêu về 0: cho phép kích hoạt một kỳ ngộ/bí cảnh/di tích/cơ duyên có nhân quả rõ ràng và rủi ro đi kèm, sau đó đặt lại Hồi chiêu kỳ ngộ về 15.`,
    },
    {
      uid: 1,
      title: '01 · Hệ Thống Tu Hành Lục Bộ & Cảnh Giới',
      keys: ['tu hành', 'cảnh giới', 'tu vi', 'đạo tâm', 'sinh mệnh', 'tinh huyết', 'linh lực', 'thần thức', 'đột phá'],
      constant: true,
      order: 99,
      content: `[HỆ THỐNG TU HÀNH LỤC BỘ NHĨ CĂN & CHỈ SỐ BẢN MỆNH]
1. TUYỆT ĐỐI CHUNG THỦY 1 BỘ HỆ THỐNG:
   - Chỉ sử dụng đúng tên cảnh giới, cơ chế tu luyện và danh từ của bộ truyện Nhĩ Căn mà người chơi đã chọn (Quang Âm Chi Ngoại / Tiên Nghịch / Cầu Ma / Ngã Dục Phong Thiên / Nhất Niệm Vĩnh Hằng / Tam Thốn Nhân Gian).
   - Khởi đầu mặc định ở "Phàm nhân (DC: 0)" trừ khi thiết lập nhân vật có cảnh giới rõ ràng hơn. Cấm pha trộn tên cảnh giới của bộ khác hoặc chế hệ thống tiên hiệp đại trà (như Đấu Khí, Hồn Hoàn, Hệ thống cộng điểm).
2. CHỈ SỐ BẢN MỆNH (0–100):
   - Tu vi (0–100%): độ tích lũy trong tiểu cảnh giới hiện tại; đủ 100% vẫn cần cơ duyên/ngộ tính/tài nguyên/tâm cảnh để đột phá, không tự động nhảy bậc vô lý.
   - Đạo tâm (0–100): thước đo bản tâm và khả năng chống tâm ma/ô nhiễm dị chất. Vi phạm Chấp niệm cốt lõi hoặc gặp đại kiếp tinh thần khiến Đạo tâm suy giảm; giữ vững bản tâm vượt nghịch cảnh giúp Đạo tâm tôi luyện tăng lên.
   - Sinh mệnh (0–100), Tinh huyết (0–100), Linh lực (0–100), Thần thức (0–100), cùng Thần niệm (tầm bao phủ/tính chất thần niệm) và Trạng thái hiện tại (trúng độc, nhiễm dị chất, trọng thương, linh khí khô kiệt, thanh tỉnh...).
   - Chiến đấu vượt cấp phải có lý do xác đáng (pháp bảo, trận pháp, dị chất, độc thuật, mưu kế, thương thế đối thủ) và luôn có cái giá về Tinh huyết/Linh lực/Độ hao tổn khí vật.`,
    },
    {
      uid: 2,
      title: '02 · Khí Vận, Công Pháp, Thần Thông, Khí Vật & Bách Nghệ',
      keys: ['khí vận', 'công pháp', 'thần thông', 'khí vật', 'pháp bảo', 'đan đạo', 'khí đạo', 'túi trữ vật', 'luyện đan', 'luyện khí'],
      constant: false,
      order: 98,
      content: `[KHÍ VẬN · CÔNG PHÁP · THẦN THÔNG · KHÍ VẬT · BÁCH NGHỆ]
1. KHÍ VẬN (Thiên phú / Vận thế / Mệnh cách):
   - Mỗi Khí vận có: Loại hình (Bị động / Chủ động / Mệnh cách / Nguyền rủa), Hiệu quả cụ thể, Trạng thái sử dụng (Thường trực / Đang kích hoạt / Chưa khai mở / Hồi phục), Trạng thái áp chế (Bình thường / Bị phong ấn / Bị thiên cơ áp chế).
2. CÔNG PHÁP & THẦN THÔNG:
   - Công pháp: Loại hình (Nội công, Luyện thể, Độc kinh, Kiếm quyết, Ma công...), Tầng thứ (Nhập môn → Tiểu thành → Đại thành → Viên mãn), Độ thuần thục (0–100), Mô tả.
   - Thần thông (bí thuật/sát chiêu): Loại hình, Độ nắm giữ chuẩn 4 bậc (Sơ khuy → Tiểu thành → Đại thành → Viên mãn), Mô tả rõ uy lực và cái giá thi triển.
3. KHÍ VẬT & ĐỘ HAO TỔN:
   - Mỗi Khí vật ghi rõ: Đẳng cấp, Loại hình (Pháp khí, Linh bảo, Cổ bảo, Đan lô, Trận bàn...), Độ hao tổn (0–100; 0 là nguyên vẹn, >=70 là rạn nứt suy giảm uy lực, 100 là VỠ NÁT hoàn toàn), Trạng thái (Bình thường / Hư tổn / Phong ấn / Vỡ nát), Mô tả.
4. BÁCH NGHỆ & TÚI TRỮ VẬT:
   - Đan đạo & Khí đạo: Giai cấp (Chưa nhập môn → Nhất giai → Nhị giai → Tam giai...) và Độ thuần thục (0–100).
   - Túi trữ vật: chỉ ghi nhận vật phẩm thực sự sở hữu với Số lượng > 0; dùng hết, mất hoặc giao dịch xong phải trừ số lượng hoặc xóa khỏi túi.`,
    },
    {
      uid: 3,
      title: '03 · Mối Gắn Kết, Nhân Vật & Hệ Thống Nhân Quả',
      keys: ['đạo lữ', 'chí hữu', 'linh thú', 'khí linh', 'nhân vật', 'hảo cảm', 'thân mật', 'nhân quả', 'ân oán', 'thề', 'tiếng lòng'],
      constant: false,
      order: 97,
      content: `[MỐI GẮN KẾT · NHÂN VẬT · SỔ NHÂN QUẢ]
1. MỐI GẮN KẾT (4 loại thân phận sâu sắc):
   - Chỉ gồm 4 loại: Đạo lữ | Chí hữu | Linh thú | Khí linh.
   - Lưu đầy đủ: Thân phận, Cảnh giới, Độ thân mật (0–100), Nơi ở, Ngoại hình, Hiện trạng, và Tiếng lòng (một câu nội tâm chân thực, thầm kín, không dễ nói thành lời của đối phương ở thời điểm hiện tại).
2. NHÂN VẬT (Chúng sinh trong thiên địa):
   - Mỗi NPC quan trọng có mục tiêu, lợi ích và hành trình riêng; ghi rõ Thân phận, Cảnh giới, Quan hệ, Độ hảo cảm (0–100), Nơi ở, Tình hình gần đây.
   - Cấm để NPC nịnh bợ vô cớ hay quên mất ân oán, cảnh giác của giới tu chân.
3. SỔ NHÂN QUẢ (TỐI ĐA 12 MỤC):
   - Mọi ân cứu mạng, huyết thù diệt môn, món nợ tài nguyên hay lời thề đạo tâm đều kết thành Nhân Quả.
   - 4 loại hình: Ân | Oán | Nợ | Thề.
   - 4 bậc sức nặng: Nhẹ | Nặng | Bất tử bất hưu | Sinh tử tương thác.
   - Ghi rõ Đối tượng, Khởi nguồn, Hiện trạng (Chưa kết / Đang dây dưa / Đã trả xong / Đã thanh toán bằng máu). Nhân quả bậc "Bất tử bất hưu" hoặc "Sinh tử tương thác" có thể kéo theo biến cố Thiên Cơ ở các hồi sau.`,
    },
    {
      uid: 4,
      title: '04 · Thiên Cơ & Điềm Báo',
      keys: ['thiên cơ', 'điềm báo', 'cơ duyên', 'kiếp số', 'quẻ', 'dị tượng', 'phá cục', 'sát kiếp'],
      constant: false,
      order: 96,
      content: `[THIÊN CƠ BẢNG & ĐIỀM BÁO (TỐI ĐA 8 MỤC)]
1. Thiên cơ là những sợi chỉ vận mệnh mờ ảo lộ ra qua dị tượng thiên địa, trực giác thần thức, lời sấm cổ, hoặc phản phệ nhân quả.
2. Mỗi quẻ Thiên cơ gồm:
   - Tên sự kiện / đầu mối thiên cơ
   - Cát hung (chọn 1 trong 3): Cơ duyên | Kiếp số | Họa phúc khôn lường
   - Điềm báo: lời báo hiệu hàm súc, cổ phong, gợi manh mối chứ không spoil trắng trợn toàn bộ kết quả
   - Hiện trạng: Chưa ứng | Đang ứng | Đã phá cục (hoặc Đã ứng nghiệm).
3. Giữ tối đa 8 mục Thiên cơ đang còn sức nặng; khi một kiếp số được hóa giải hoặc cơ duyên đã khép lại, cập nhật Hiện trạng rồi nhường chỗ cho quẻ mới khi đại cục biến đổi.`,
    },
    {
      uid: 5,
      title: '05 · Kỷ Luật Tự Sự Cổ Phong Huyền Huyễn',
      keys: ['tự sự', 'văn phong', 'cổ phong', 'thần thức', 'linh khí', 'nhĩ căn'],
      constant: true,
      order: 95,
      content: `[KỶ LUẬT TỰ SỰ CỔ PHONG HUYỀN HUYỄN — PHONG VỊ VŨ TRỤ NHĨ CĂN]
1. KHÍ CHẤT VĂN PHONG:
   - Thương mang, thâm trầm, cổ nhã nhưng sắc lạnh và giàu sức nặng nhân sinh; khắc họa rõ sự nhỏ bé của sinh linh trước tuế nguyệt, tàn khốc của đại đạo, và tia sáng cố chấp không chịu khuất phục trong ánh mắt tu sĩ.
   - Tuyệt đối KHÔNG dùng tiếng lóng hiện đại, từ ngữ mạng, văn phong trò chơi điện tử ("level up", "HP tụt", "NPC", "skill cooldown", "buff") trong chính văn.
2. GIÁC QUAN TU CHÂN:
   - Miêu tả cụ thể luồng linh khí xoay chuyển trong kinh mạch, cảm giác thần thức quét qua từng phiến đá giọt sương, hơi lạnh của dị chất, mùi thảo dược – hương trầm – máu tanh, uy áp vô hình đè nặng lên lồng ngực khi đối diện cường giả.
3. KẾT LƯỢT MỞ BIẾN SỐ:
   - Không viết thay hành động hay quyết định lớn của nhân vật chính.
   - Cuối phần tự sự luôn khép lại bằng một biến số tự nhiên, ánh nhìn thăm dò, tiếng động dị thường hoặc điềm báo thiên cơ mở ra nhiều hướng xử lý cho lượt kế tiếp.
4. KHUNG UI CARD TỰ ĐỘNG:
   - Khi có truyền âm ngọc giản / mật tín hãy bọc vào \`:::chat\`; giám định cổ bảo · dị chất · mệnh đăng hoặc cảnh báo cấm chế vào \`:::system\`; bảng Thiên Cơ / cáo thị đạo vực vào \`:::news\`; bảng giao dịch / đấu giá tông môn vào \`:::dashboard\`.`,
    },
    {
      uid: 6,
      title: '06 · Bối Cảnh & Thang Cảnh Giới Đặc Thù Lục Bộ Nhĩ Căn',
      keys: [
        'quang âm chi ngoại',
        'tiên nghịch',
        'cầu ma',
        'ngã dục phong thiên',
        'nhất niệm vĩnh hằng',
        'tam thốn nhân gian',
        'mệnh đăng',
        'ý cảnh',
        'trảm linh',
        'bất tử quyển',
        'dị chất',
        'man tộc',
        'cổ võ',
      ],
      constant: false,
      order: 94,
      content: `[TỪ ĐIỂN LỤC BỘ NHĨ CĂN — THAM CHIẾU CHUẨN XÁC]
- QUANG ÂM CHI NGOẠI: Vọng Cổ đại lục dưới ánh nhìn của Tàn Diện Thần Linh; dị chất ăn mòn mọi sinh linh; tu sĩ cầu sinh trong Cấm Khu, Ngưng Khí → Trúc Cơ (Linh Hải/Pháp Khiếu) → Kim Đan (Mệnh Đăng) → Nguyên Anh (Thiên Cung) → Linh Tàng → Quy Hư → Uẩn Thần → Chúa Tể. Không khí lạnh lẽo, cẩn trọng, sinh tử khắc nghiệt.
- TIÊN NGHỊCH: "Thuận vi phàm, nghịch vi tiên"; Chu Tước Tinh, Tu Chân Tinh Hải, Tiên Giới tan vỡ; Ngưng Khí → Trúc Cơ → Kết Đan → Nguyên Anh → Hóa Thần (Ý Cảnh) → Anh Biến → Vấn Đỉnh → Âm Hư/Dương Thực → Khuy/Tịnh/Toái Niết → Không Niết/Linh/Huyền/Kiếp → Bước Thứ Ba. Đậm chất cô độc, hóa phàm ngộ đạo, cấm chế thâm sâu.
- CẦU MA: Man Tộc đồ đằng và Ma niệm chấp chướng; Ngưng Huyết → Khai Trần → Tế Cốt → Man Hồn → Mệnh Giới → Man Thần/Tiên Cảnh → Vô Tận Đạo Cảnh. Bi tráng, tang thương, chấp niệm chống lại số mệnh.
- NGÃ DỤC PHONG THIÊN: Cửu Đại Sơn Hải, Nam Vực, Phong Yêu Nhất Mạch; Ngưng Khí → Trúc Cơ (Hoàn Mỹ) → Kết Đan → Nguyên Anh → Trảm Linh → Vấn Đạo → Cổ Cảnh → Tiên Cảnh → Đạo Cảnh. Hào hùng, phóng khoáng, nhân quả sơn hải sâu rộng.
- NHẤT NIỆM VĨNH HẰNG: Thông Thiên Hà, Linh Khê/Huyết Khê/Huyền Khê/Đan Khê Tông, Mãng Hoang; Ngưng Khí → Trúc Cơ (Địa Mạch/Thiên Đạo) → Kết Đan → Nguyên Anh → Thiên Nhân → Bán Thần → Thiên Tôn → Thái Cổ → Chủ Tể. Nổi bật Bất Tử Trường Sinh Công, luyện đan và luyện linh.
- TAM THỐN NHÂN GIAN: Linh khí khôi phục, Cổ Võ song hành Pháp Binh và tinh hệ vị diện; Cổ Võ → Chân Tức → Trúc Cơ → Kết Đan → Nguyên Anh → Thông Thần → Hành Tinh → Hằng Tinh → Vũ Trụ.`,
    },
  ];

  return entries.map((item) => ({
    id: `${HUANG_TIAN_HOU_THU_BUILTIN_ENTRY_PREFIX}${item.uid}`,
    name: item.title,
    keywords: item.keys,
    content: item.content,
    enabled: true,
    constant: item.constant,
    order: item.order,
  }));
}

export function stripHuangTianHouThuBuiltInLorebook(
  entries?: WorldLorebookEntry[]
): WorldLorebookEntry[] {
  if (!Array.isArray(entries)) return [];
  return entries.filter(
    (entry) =>
      !String(entry?.id || '').startsWith(HUANG_TIAN_HOU_THU_BUILTIN_ENTRY_PREFIX)
  );
}

export function mergeWithHuangTianHouThuBuiltInLorebook(
  existing?: WorldLorebookEntry[]
): WorldLorebookEntry[] {
  const builtIns = getHuangTianHouThuBuiltInLorebookEntries();
  const custom = stripHuangTianHouThuBuiltInLorebook(existing);
  return [...builtIns, ...custom];
}
