import type { DouluoEraId, WorldLorebookEntry } from '../types/ark';

export const DOULUO_BUILTIN_ID_PREFIX = 'douluo_builtin_';
export const DEFAULT_DOULUO_ERA: DouluoEraId = 'douluo_1';

export interface DouluoEraMeta {
  id: DouluoEraId;
  shortLabel: string;
  title: string;
  badge: string;
  subtitle: string;
  defaultEraDate: string;
  defaultArc: string;
  coreMechanicsNote: string;
}

export const DOULUO_ERAS: DouluoEraMeta[] = [
  {
    id: 'douluo_1',
    shortLabel: 'Đấu 1',
    title: 'Đấu La Đại Lục',
    badge: 'Mặc định',
    subtitle:
      'Thời đại Đường Tam · Sử Lai Khắc Thất Quái, Võ Hồn Điện, Hải Thần Đảo & Gia Lăng Quan',
    defaultEraDate: 'Đấu La Lịch năm 2637 · Thời đại Đường Tam',
    defaultArc: 'Thiên 1 · Thánh Hồn Thôn & Học Viện Nặc Đinh',
    coreMechanicsNote:
      'Trọng tâm Đấu 1: Thức tỉnh Võ Hồn, săn Hồn Thú hấp thụ Hồn Hoàn & Hồn Cốt, Ám Khí Đường Môn, Đại hội Tinh Anh Hồn Sư toàn đại lục, Sát Lục Chi Đô, Hải Thần Đảo Cửu Khảo và đại chiến Gia Lăng Quan giữa Thiên Đấu/Tinh La với Võ Hồn Đế Quốc. Chưa có Đấu Khải, Cơ Giáp đại trà hay Hồn Linh nhân tạo.',
  },
  {
    id: 'douluo_2',
    shortLabel: 'Đấu 2',
    title: 'Tuyệt Thế Đường Môn',
    badge: 'Vạn năm sau',
    subtitle:
      'Thời đại Hoắc Vũ Hạo · Nhật Nguyệt Đế Quốc, Hồn Đạo Khí, Hồn Linh & Càn Khôn Vấn Tình',
    defaultEraDate: 'Đấu La Lịch · Vạn Năm Sau (Thời đại Hoắc Vũ Hạo)',
    defaultArc: 'Thiên 1 · Tinh Đấu Đại Sâm Lâm & Tân Sử Lai Khắc',
    coreMechanicsNote:
      'Trọng tâm Đấu 2: Đường Môn suy vi chờ tái hưng, Tân Sử Lai Khắc Thất Quái, xung đột giữa 3 Đế Quốc cũ (Thiên Hồn, Đấu Linh, Tinh La) và Nhật Nguyệt Đế Quốc hùng mạnh về Hồn Đạo Khí (cấp 1–10, Đạn Pháo Hồn Đạo Định Trang), sự ra đời của hệ thống Hồn Linh & Truyền Linh Tháp, Bản Thể Tông, Thánh Linh Giáo (Tà Hồn Sư), Cực Bắc Chi Địa và Càn Khôn Vấn Tình Cốc.',
  },
  {
    id: 'douluo_3',
    shortLabel: 'Đấu 3',
    title: 'Long Vương Truyền Thuyết',
    badge: '2 Vạn năm sau',
    subtitle:
      'Thời đại Đường Vũ Lân · Liên Bang Đấu La, Đấu Khải 1–4 chữ, Cơ Giáp & Truyền Linh Tháp',
    defaultEraDate: 'Đấu La Liên Bang Lịch · 2 Vạn Năm Sau (Thời đại Đường Vũ Lân)',
    defaultArc: 'Thiên 1 · Đông Hải Học Viện & Rèn Đúc Đấu Khải',
    coreMechanicsNote:
      'Trọng tâm Đấu 3: Liên Bang Đấu La hiện đại hóa, Hồn Thú hoang dã gần như tuyệt chủng phải dùng Hồn Linh nhân tạo từ Truyền Linh Tháp; bùng nổ công nghệ Đấu Khải (1–4 chữ: Bách rèn → Thiên rèn → Linh rèn → Thiên rèn sinh linh) và Cơ Giáp (Trắng/Vàng/Tím/Đen/Đỏ); huyết mạch Kim Long Vương / Ngân Long Vương Cổ Nguyệt Na, Huyết Thần Quân Đoàn trấn thủ và cuộc xâm lăng của Thâm Uyên Vị Diện.',
  },
];

export function getDouluoEraMeta(era?: DouluoEraId | null): DouluoEraMeta {
  return DOULUO_ERAS.find((e) => e.id === era) || DOULUO_ERAS[0];
}

export function buildDouluoEraPromptBlock(era?: DouluoEraId | null): string {
  const meta = getDouluoEraMeta(era);
  return [
    `[THỜI ĐẠI VŨ TRỤ ĐẤU LA ĐANG KÍCH HOẠT: ${meta.shortLabel.toUpperCase()} — ${meta.title.toUpperCase()}]`,
    `- Bối cảnh & nhân vật thời đại: ${meta.subtitle}.`,
    `- Mốc khởi đầu tham chiếu: ${meta.defaultEraDate} | ${meta.defaultArc}.`,
    `- Quy tắc kỹ thuật & sức mạnh đúng thời đại: ${meta.coreMechanicsNote}`,
    '- Hiệu ứng Hồ Điệp (Butterfly Effect): Nhân vật chính có toàn quyền can thiệp, kết giao, cướp cơ duyên hoặc đối đầu với nhân vật nguyên tác. Mọi thay đổi lớn (cứu người lẽ ra tử vong, đổi chủ Hồn Cốt/Thần Vị, bẻ gãy âm mưu) đều tạo thành VIẾT LẠI VĨNH VIỄN, không ép kéo ngược về kịch bản cũ một cách vô lý.',
    '- Đồng bộ MVU: Luôn cập nhật chính xác khối `douluo` trong `<mvu_state>` gồm Phần (`era`), Thiên & Màn (`arcTitle`, `sceneTitle`), Đấu La lịch (`douluoDate`), Hiệu ứng Hồ Điệp (`butterflyScore`, `butterflySummary`, `butterflyEvents`), Hồn lực (1–150+) & Danh hiệu, Võ Hồn + Hồn Hoàn (niên hạn, màu, số vân vàng, hồn kỹ), Hồn Cốt 6 vị trí + Ngoại Phụ Hồn Cốt, Đấu Khải, Cơ Giáp, Hồn Đạo Khí, Thần Vị/Cửu Khảo, Kim Hồn Tệ & Danh vọng Thế lực.',
  ].join('\n');
}

interface RawDouluoEntry {
  uid: number;
  comment: string;
  key: string[];
  constant: boolean;
  order: number;
  content: string;
}

const DOULUO_BUILTIN_RAW: RawDouluoEntry[] = [
  {
    uid: 0,
    comment: 'Hệ Thống Vũ Trụ Đấu La 3 Phần · Quy Tắc Mira & Hiệu Ứng Hồ Điệp',
    key: [
      'đấu la',
      'douluo',
      'hồn sư',
      'võ hồn',
      'hồn hoàn',
      'hiệu ứng hồ điệp',
      'đấu 1',
      'đấu 2',
      'đấu 3',
    ],
    constant: true,
    order: 100,
    content: [
      '【VŨ TRỤ ĐẤU LA ĐẠI LỤC — QUY TẮC HỆ THỐNG CHUẨN MIRA (3 PHẦN)】',
      '1. TÔN TRỌNG THỜI ĐẠI ĐANG CHỌN (Đấu 1 / Đấu 2 / Đấu 3):',
      '- Đấu 1 (Đấu La Đại Lục): Thời đại Đường Tam. Hồn Thú phong phú, Võ Hồn Điện hưng thịnh, chưa có Đấu Khải/Cơ Giáp đại trà hay Hồn Linh nhân tạo; Hồn Đạo Khí cực hiếm (chủ yếu loại trữ vật như Nhị Thập Tứ Kiều Minh Nguyệt Dạ), Ám Khí Đường Môn là vũ khí đột phá.',
      '- Đấu 2 (Tuyệt Thế Đường Môn — 1 vạn năm sau): Thời đại Hoắc Vũ Hạo. Nhật Nguyệt Đế Quốc phát triển Hồn Đạo Khí cấp 1–10 & Đạn Pháo Định Trang; Hồn Linh & Truyền Linh Tháp mới ra đời; xuất hiện Tà Hồn Sư Thánh Linh Giáo.',
      '- Đấu 3 (Long Vương Truyền Thuyết — 2 vạn năm sau): Thời đại Đường Vũ Lân. Liên Bang Đấu La hiện đại hóa, Hồn Thú gần tuyệt chủng phải dùng Hồn Linh nhân tạo; Đấu Khải 1–4 chữ và Cơ Giáp 5 màu là trụ cột chiến lực bên cạnh Hồn lực; mối họa Thâm Uyên Vị Diện và sự trở lại của Cổ Nguyệt Na (Ngân Long Vương).',
      '2. CƠ CHẾ HIỆU ỨNG HỒ ĐIỆP & VIẾT LẠI VĨNH VIỄN:',
      '- Mọi hành động của người chơi làm thay đổi vận mệnh nhân vật nguyên tác, cướp trước Tiên Thảo (Băng Hỏa Lưỡng Nghi Nhãn), chiếm trước Hồn Cốt/Thần Khảo hoặc thay đổi kết cục chiến dịch đều làm tăng chỉ số Hiệu Ứng Hồ Điệp (0–100%) và ghi nhận vào lịch sử sai lệch vĩnh viễn.',
      '- Không ép bẻ ngược cốt truyện về nguyên tác nếu nguyên nhân đã bị thay đổi; các thế lực (Võ Hồn Điện, Sử Lai Khắc, Nhật Nguyệt Đế Quốc, Truyền Linh Tháp...) phải phản ứng logic theo tình thế mới.',
      '3. NHỊP KỂ & VĂN PHONG HUYỀN HUYỄN ĐẤU LA:',
      '- Nhịp kể hào hùng, sắc nét khi giao chiến: miêu tả rõ ánh sáng Hồn Hoàn bay lên theo đúng thứ tự màu sắc, uy áp Võ Hồn, đòn Hồn Kỹ có tên gọi và hiệu ứng chuẩn xác, độ chênh lệch cấp bậc Hồn lực và mưu lược giữa các thế lực.',
      '- Không buff phi lý: Hồn lực tăng có lộ trình, vượt cấp hấp thụ Hồn Hoàn phải chịu áp lực thân thể/tinh thần thực tế trừ khi có Tiên Thảo, Huyết mạch cực hạn hoặc Thể chất đặc thù.',
      '4. KHUNG UI CARD TỰ ĐỘNG:',
      '- Bọc gọn bảng giám định Võ Hồn · Hồn Hoàn · Hồn Cốt · Đấu Khải vào `:::system`, truyền âm Hồn Đạo Khí / tin nhắn đồng đội vào `:::chat`, bảng xếp hạng đại hội / thông cáo Võ Hồn Điện · Truyền Linh Tháp vào `:::news`, và bảng đấu giá · giao dịch vào `:::dashboard`.',
    ].join('\n'),
  },
  {
    uid: 1,
    comment: 'Thang Đo Tu Vi Hồn Lực (1–150+) & Niên Hạn Hồn Thú',
    key: [
      'hồn lực',
      'hồn sĩ',
      'hồn sư',
      'đại hồn sư',
      'hồn tôn',
      'hồn tông',
      'hồn vương',
      'hồn đế',
      'hồn thánh',
      'hồn đấu la',
      'phong hào đấu la',
      'siêu cấp đấu la',
      'cực hạn đấu la',
      'bán thần',
      'chuẩn thần',
      'thần cấp',
      'hồn thú',
      'hung thú',
      'niên hạn',
    ],
    constant: false,
    order: 96,
    content: [
      '【THANG ĐO TU VI HỒN LỰC 100+ CẤP — CHUẨN ĐẤU LA】',
      '- Cấp 1–10: Hồn Sĩ (chưa có Hồn Hoàn; cấp 10 đạt bình cảnh cần săn Hồn Hoàn thứ 1).',
      '- Cấp 11–20: Hồn Sư (1 Hồn Hoàn).',
      '- Cấp 21–30: Đại Hồn Sư (2 Hồn Hoàn).',
      '- Cấp 31–40: Hồn Tôn (3 Hồn Hoàn).',
      '- Cấp 41–50: Hồn Tông (4 Hồn Hoàn).',
      '- Cấp 51–60: Hồn Vương (5 Hồn Hoàn — bắt đầu bước vào hàng ngũ trung kiên thế lực).',
      '- Cấp 61–70: Hồn Đế (6 Hồn Hoàn).',
      '- Cấp 71–80: Hồn Thánh (7 Hồn Hoàn — kích hoạt Võ Hồn Chân Thân, chất biến thực lực).',
      '- Cấp 81–90: Hồn Đấu La (8 Hồn Hoàn — cường giả đỉnh tiêm một phương).',
      '- Cấp 91–94: Phong Hào Đấu La (9 Hồn Hoàn — được ban Phong Hào, đỉnh cao phàm giới).',
      '- Cấp 95–98: Siêu Cấp Đấu La (mỗi 1 cấp là một trời một vực về Hồn lực & Hồn hạch).',
      '- Cấp 99: Cực Hạn Đấu La — chia 3 tầng: Phổ thông Cực Hạn → Chuẩn Bán Thần → Bán Thần / Chuẩn Thần (sánh ngang Chiến Thần, cận kề Thần Vị).',
      '- Cấp 100+: Thần Cấp — Thần Quan (100–109) → Tam Cấp Thần (110–119) → Nhị Cấp Thần (120–129) → Nhất Cấp Thần (130–139) → Chuẩn Thần Vương (140–149) → Thần Vương (150+).',
      '',
      '【NIÊN HẠN TU VI HỒN THÚ】',
      '- Mười năm (10–99 năm): Hồn thú cấp thấp, dễ săn.',
      '- Trăm năm (100–999 năm): Có linh trí sơ khai, phù hợp Hồn Hoàn 1–2.',
      '- Nghìn năm (1.000–9.999 năm): Sức chiến đấu ngang Hồn Tôn–Hồn Vương, có kỹ năng thiên phú.',
      '- Vạn năm (10.000–99.999 năm): Linh trí cao, bắt đầu có khả năng sinh Hồn Cốt, uy áp ngang Hồn Đế–Hồn Đấu La.',
      '- Mười vạn năm (100.000–199.999 năm): Đại yêu đỉnh cấp, có thể hóa hình làm người tu luyện lại hoặc độ Thiên Kiếp; khi tử vong 100% rơi Hồn Hoàn 10 vạn năm + Hồn Cốt 10 vạn năm (2 Hồn Kỹ mỗi cái).',
      '- Hung Thú (20 vạn – 90 vạn năm): Độ qua nhiều lần Đại Thiên Kiếp (VD: Đế Thiên 80+ vạn năm, Tuyết Đế 70 vạn năm, Băng Đế 40 vạn năm, Tà Đế 79 vạn năm, Ma Hồn Đại Bạch Sa, Thâm Hải Ma Kình Vương 99 vạn năm). Chiến lực sánh ngang Siêu Cấp đến Cực Hạn Đấu La.',
      '- Triệu năm (1.000.000 năm): Huyền thoại vượt giới hạn (như Thiên Mộng Băng Tằm, Thâm Hải Ma Kình Vương bán thần).',
    ].join('\n'),
  },
  {
    uid: 2,
    comment: 'Hệ Thống Võ Hồn · Phẩm Chất · Song Sinh & Thuộc Tính Cực Hạn',
    key: [
      'võ hồn',
      'thức tỉnh',
      'song sinh võ hồn',
      'cực hạn',
      'võ hồn chân thân',
      'thú võ hồn',
      'khí võ hồn',
      'bản thể võ hồn',
      'hạo thiên chùy',
      'lam ngân hoàng',
      'lục dực thiên sứ',
      'thất bảo lưu ly',
    ],
    constant: false,
    order: 94,
    content: [
      '【HỆ THỐNG VÕ HỒN — PHẨM CHẤT, PHÂN LOẠI & CỰC HẠN】',
      '1. Phân loại Võ Hồn:',
      '- Thú Võ Hồn: Phụ thể tăng cường mạnh mẽ thể chất và năng lực thú hóa (Lam Điện Bá Vương Long, Tà Mâu Bạch Hổ, U Minh Linh Miêu, Băng Bích Đế Hoàng Hạt, Hoàng Kim Long...).',
      '- Khí Võ Hồn: Triệu hồi binh khí/vật thể/thực vật (Hạo Thiên Chùy, Thất Sát Kiếm, Thất Bảo/Cửu Bảo Lưu Ly Tháp, Lam Ngân Thảo/Lam Ngân Hoàng, Hải Thần Tam Xoa Kích...).',
      '- Bản Thể Võ Hồn: Bộ phận cơ thể người (Linh Mâu, Hoàng Kim Tả Tí, Não Bộ...) có khả năng Nhị Thứ Giác Tỉnh (Bạch Ngân / Hoàng Kim cấp).',
      '2. 5 Bậc Phẩm Chất Võ Hồn:',
      '- Phế Võ Hồn (không có Hồn lực tiên thiên hoặc cực yếu, trừ khi đột biến/hấp thụ Tiên Thảo).',
      '- Phổ Thông (tiên thiên Hồn lực 1–4).',
      '- Ưu Tú (tiên thiên 5–7, tinh anh các tông môn vừa).',
      '- Đỉnh Cấp (tiên thiên 8–10: Hạo Thiên Chùy, Lam Điện Bá Vương Long, Thất Sát Kiếm, Cửu Tâm Hải Đường, Phượng Hoàng Tà Hỏa...).',
      '- Thần Cấp (tiên thiên 10–20: Lục Dực Thiên Sứ, Hải Thần, Quang Minh Thánh Long, Hoàng Kim Long / Ngân Long Vương, Đọa Lạc Thiên Sứ...).',
      '3. Song Sinh Võ Hồn:',
      '- Cực kỳ hiếm gặp, yêu cầu tiên thiên mãn Hồn lực (cấp 10+). Quy tắc sinh tồn: không được vội gắn Hồn Hoàn cho Võ Hồn thứ 2 khi thân thể chưa đủ mạnh (thường đợi Võ Hồn 1 đạt Hồn Đấu La/Phong Hào rồi mới gắn toàn bộ Hồn Hoàn vạn năm/mười vạn năm cho Võ Hồn 2).',
      '4. Võ Hồn Chân Thân (Hồn Kỹ thứ 7):',
      '- Khi đạt cấp 70 Hồn Thánh, Hồn Kỹ thứ 7 cố định là Võ Hồn Chân Thân, đẩy toàn bộ chỉ số & uy lực Hồn Kỹ 1–6 lên một tầng chất biến hoàn toàn mới.',
      '5. Thuộc Tính Cực Hạn (Ultimate Attributes):',
      '- Các thuộc tính đạt tới đỉnh phong tuyệt đối, áp chế hoàn toàn cùng hệ thường và không sợ khắc chế ngược: Cực Hạn Chi Băng, Cực Hạn Chi Hỏa, Cực Hạn Quang Minh, Cực Hạn Hắc Ám, Cực Hạn Không Gian, Cực Hạn Thời Gian, Cực Hạn Sinh Mệnh, Cực Hạn Hủy Diệt.',
      '- Nhược điểm cân bằng: trước cấp 70 tu luyện tốc độ thường chậm hơn bình thường (đặc biệt mốc 30–70), nhưng một khi đột phá Cấp 70+ sẽ nghiền ép cùng cấp.',
    ].join('\n'),
  },
  {
    uid: 3,
    comment: 'Hệ Thống Hồn Hoàn · Màu Sắc Niên Hạn & Vân Vàng Hung Thú',
    key: [
      'hồn hoàn',
      'vân vàng',
      'trắng',
      'vàng',
      'tím',
      'đen',
      'đỏ',
      'cam kim',
      'thần kim',
      'mười vạn năm',
      'vạn năm',
      'triệu năm',
      'hồn kỹ',
    ],
    constant: false,
    order: 92,
    content: [
      '【HỆ THỐNG HỒN HOÀN — BẢNG MÀU CHUẨN & QUY TẮC VÂN VÀNG】',
      'Màu sắc Hồn Hoàn bay quanh Hồn Sư phản ánh trực tiếp niên hạn & nguồn gốc:',
      '- Trắng: Hồn Hoàn 10 năm (10–99 năm) — cực yếu, chỉ Hồn Sư tầng đáy dùng.',
      '- Vàng: Hồn Hoàn Trăm năm (100–999 năm) — tiêu chuẩn cho Hồn Hoàn 1–2.',
      '- Tím: Hồn Hoàn Nghìn năm (1.000–9.999 năm) — tiêu chuẩn cho Hồn Hoàn 3–4 (thiên tài có thể hấp thụ sớm ở Hoàn 2–3).',
      '- Đen: Hồn Hoàn Vạn năm (10.000–99.999 năm) — tiêu chuẩn cho Hồn Hoàn 5–9 (Đường Tam hấp thụ sớm từ Hoàn 4).',
      '- Đỏ: Hồn Hoàn Mười Vạn Năm (100.000+ năm) — mang ĐÚNG 2 Hồn Kỹ mạnh mẽ. Quy tắc Vân Vàng chuẩn Mira: 10 vạn năm là Đỏ thuần (1 vân/không vân); cứ mỗi 10 vạn năm tăng thêm sẽ xuất hiện thêm 1 đạo Vân Vàng trên vòng đỏ (20 vạn = Đỏ 2 vân vàng, 30 vạn = Đỏ 3 vân vàng ... 90 vạn = Đỏ 9 vân vàng).',
      '- Cam Kim (Hung Thú): Hồn Hoàn sinh ra từ Hung Thú (20–90 vạn năm) hoặc Hồn Linh Hung Thú hiến tế (như Tuyết Đế, Băng Đế, Đế Thiên), tỏa uy áp bá đạo, mang 2–4 Hồn Kỹ hoặc kèm lĩnh vực bẩm sinh.',
      '- Vàng Kim / Bạch Kim (Triệu Năm): Hồn Hoàn 1.000.000 năm (như Thiên Mộng Băng Tằm), mang tới 4 Hồn Kỹ tinh thần/phụ trợ độc nhất vô nhị.',
      '- Thần Kim (Thần Tứ / Thần Cấp): Hồn Hoàn do Thần Vị ban tặng hoặc Hồn Hoàn thứ 10 khi thành Thần (ánh vàng ròng/huyết kim/xích kim tùy Thần Vị).',
      '',
      '【GIỚI HẠN HẤP THỤ HỒN HOÀN CƠ BẢN (NGƯỜI THƯỜNG)】',
      '- Hoàn 1: ≤ 423 năm | Hoàn 2: ≤ 764 năm | Hoàn 3: ≤ 1.760 năm | Hoàn 4: ≤ 5.000 năm | Hoàn 5: ≤ 12.000 năm | Hoàn 6: ≤ 20.000 năm | Hoàn 7: ≤ 50.000 năm | Hoàn 8–9: 5–10 vạn năm.',
      '- Vượt ngưỡng chỉ khả thi khi có Tiên Thảo cải tạo kinh mạch, Hồn Cốt phụ trợ, Huyết mạch Thần thú/Cực hạn hoặc Thần Tứ Hồn Hoàn.',
    ].join('\n'),
  },
  {
    uid: 4,
    comment: 'Hệ Thống Hồn Cốt 6 Vị Trí & Ngoại Phụ Hồn Cốt',
    key: [
      'hồn cốt',
      'ngoại phụ hồn cốt',
      'bát chu mâu',
      'khủng trảo',
      'đầu cốt',
      'thân mình cốt',
      'tay trái',
      'tay phải',
      'chân trái',
      'chân phải',
    ],
    constant: false,
    order: 90,
    content: [
      '【HỆ THỐNG HỒN CỐT 6 VỊ TRÍ & NGOẠI PHỤ HỒN CỐT】',
      '1. 6 Vị Trí Hồn Cốt Chính (tỷ lệ rơi cực thấp < 1/1000 ở Hồn Thú thường, 100% rơi ở Hồn Thú 10 vạn năm):',
      '- Đầu Cốt (Đầu): Hiếm nhất, tăng mạnh Tinh thần lực, nhận thức, miễn khống chế hoặc kỹ năng tinh thần.',
      '- Thân Mình Cốt (Thân mình): Hiếm thứ hai, tăng toàn diện sinh mệnh, phòng ngự và lõi Hồn lực.',
      '- Tả Tí Cốt (Tay trái) & Hữu Tí Cốt (Tay phải): Tăng công kích, tốc độ xuất chiêu, kỹ năng cận chiến/viễn chiến.',
      '- Tả Thối Cốt (Chân trái) & Hữu Thối Cốt (Chân phải): Tăng tốc độ, thân pháp, phi hành hoặc bộc phát lực đạp.',
      '- Tập hợp đủ bộ 6 khối Hồn Cốt cùng nguồn hoặc Thần Trang Hồn Cốt (như Thiên Sứ Thần Trang) có thể tiến hóa thành Thần Giáp.',
      '2. Ngoại Phụ Hồn Cốt (Độ hiếm chỉ sau Hồn Hoàn 10 vạn năm):',
      '- Nằm ngoài 6 vị trí chuẩn, có đặc tính TIẾN HÓA THEO CHỦ NHÂN (niên hạn tăng dần cùng thực lực Hồn Sư).',
      '- Điển hình: Bát Chu Mâu (Đường Tam — kịch độc, hấp thụ sinh mệnh, tiến hóa thành Hải Thần Bát Dực), Ám Kim Khủng Trảo Hùng Hữu Chưởng Cốt (Khủng Trảo phá phòng tuyệt đối), Cương Dực / Băng Hoàng Chi Dực, Thất Thải Long Dực...',
    ].join('\n'),
  },
  {
    uid: 5,
    comment: 'Lĩnh Vực · Võ Hồn Dung Hợp Kỹ & Hồn Linh',
    key: [
      'lĩnh vực',
      'sát thần lĩnh vực',
      'lam ngân lĩnh vực',
      'võ hồn dung hợp kỹ',
      'dung hợp kỹ',
      'hồn linh',
      'thiên mộng',
      'băng đế',
      'tuyết đế',
      'truyền linh tháp',
    ],
    constant: false,
    order: 88,
    content: [
      '【LĨNH VỰC · VÕ HỒN DUNG HỢP KỸ & HỒN LINH】',
      '1. Lĩnh Vực (Domain):',
      '- Nguồn gốc: Tiên Thiên Lĩnh Vực (Võ Hồn Thần cấp/Đỉnh cấp như Thiên Sứ Lĩnh Vực, Lam Ngân Lĩnh Vực), Lịch Luyện Lĩnh Vực (Sát Thần Lĩnh Vực từ Sát Lục Chi Đô, Hải Thần Lĩnh Vực), hoặc Hồn Hoàn 10 vạn năm/Thần Vị ban tặng.',
      '- Hiệu quả: Tăng mạnh thuộc tính bản thân & đồng minh trong phạm vi, đồng thời áp chế/giảm tốc/suy yếu Hồn lực đối thủ (từ 10%–30% trở lên).',
      '2. Võ Hồn Dung Hợp Kỹ:',
      '- Khi 2 hoặc nhiều Hồn Sư có Võ Hồn tương hợp cao (độ khế hợp ≥ 90%), hoặc Song Sinh Võ Hồn tự dung hợp, có thể thi triển kỹ năng vượt cấp nghiền ép: U Minh Bạch Hổ (Đái Mộc Bạch + Chu Trúc Thanh), Lưỡng Cực Tĩnh Chỉ Lĩnh Vực (Cúc + Quỷ Đấu La), Hạo Đông Chi Lực / Quang Chi Nghê Thường (Hoắc Vũ Hạo + Vương Đông Nhi), Long Thần Biến (Đường Vũ Lân + Cổ Nguyệt Na).',
      '3. Hệ Thống Hồn Linh (Xuất hiện từ Đấu 2 & phổ biến ở Đấu 3):',
      '- Hồn Thú sắp hết thọ mệnh hoặc tự nguyện ký khế ước linh hồn với Hồn Sư, tồn tại trong tinh thần hải dưới dạng linh thể có thể triệu hồi ra trợ chiến và cung cấp 1 hoặc nhiều Hồn Hoàn.',
      '- Hồn Linh Truyền Thuyết (Đấu 2): Thiên Mộng Băng Tằm, Băng Bích Đế Hoàng Hạt (Băng Đế), Tuyết Đế, Bát Giác Huyền Băng Thảo, Nhân Ngư Công Chúa Lệ Nhã.',
      '- Hồn Linh Nhân Tạo (Đấu 3 — Truyền Linh Tháp): Mua bằng điểm công hiến/Kim Hồn Tệ, phân cấp Trắng → Vàng → Tím → Đen → Đỏ/Cam Kim; hiếm nhất là Hồn Linh Hung Thú khế ước bình đẳng.',
    ].join('\n'),
  },
  {
    uid: 6,
    comment: 'Đấu Khải 1–4 Chữ · Cơ Giáp & Hồn Đạo Khí (Đấu 2 & Đấu 3)',
    key: [
      'đấu khải',
      'cơ giáp',
      'hồn đạo khí',
      'hồn đạo sư',
      'đạn pháo hồn đạo',
      'thiên rèn',
      'linh rèn',
      'bách rèn',
      'tứ tự đấu khải',
      'nhất tự',
      'nhị tự',
      'tam tự',
      'tứ tự',
    ],
    constant: false,
    order: 86,
    content: [
      '【HỒN ĐẠO KHÍ · ĐẤU KHẢI (1–4 CHỮ) & CƠ GIÁP】',
      '1. Hồn Đạo Khí (Bùng nổ ở Đấu 2 & Đấu 3; Đấu 1 cực hiếm chủ yếu là loại trữ vật):',
      '- Phân cấp Cấp 1 → Cấp 9 (tương ứng Hồn Sư đến Phong Hào Đấu La) và Cấp 10 (Thần Cấp Hồn Đạo Khí).',
      '- Các loại tiêu biểu: Hồn Đạo Khí cận chiến/viễn chiến (Hồn Đạo Pháo, Liên Động Pháo), Phi hành Hồn Đạo Khí, Phòng ngự Vô Địch Hộ Tráo, Nhân Hình Hồn Đạo Khí, và Đạn Pháo Hồn Đạo Định Trang (cấp 8–10 có sức hủy diệt cả một tòa thành).',
      '2. Hệ Thống Đấu Khải (Đỉnh cao kết hợp Rèn Đúc + Thiết Kế + Chế Tạo + Sửa Chữa ở Đấu 3):',
      '- Nhất Tự Đấu Khải (1 Chữ — Vàng / Bách rèn → Thiên rèn): Dành cho Hồn Vương–Hồn Đế, tăng mạnh phòng ngự & Hồn lực (+1–2 bậc thực chiến).',
      '- Nhị Tự Đấu Khải (2 Chữ — Tím / Linh rèn): Dành cho Hồn Thánh–Hồn Đấu La, khắc trận pháp lõi tương hợp Võ Hồn.',
      '- Tam Tự Đấu Khải (3 Chữ — Đen / Hồn rèn): Dành cho Phong Hào–Siêu Cấp Đấu La, dung hợp sâu với huyết mạch.',
      '- Tứ Tự Đấu Khải (4 Chữ — Đỏ / Thiên Rèn Sinh Linh): Đỉnh phong phàm giới, chỉ dành cho Cực Hạn Đấu La; mang linh tính tự chủ, tăng chiến lực sánh ngang Chuẩn Thần/Thần Quan.',
      '3. Hệ Thống Cơ Giáp (Đấu 3):',
      '- Phân 5 cấp màu: Cơ Giáp Trắng (dân dụng/tân binh) → Vàng (sơ cấp quân đội) → Tím (trung cấp, Hồn Sư tinh anh) → Đen (cao cấp, ngang Hồn Thánh–Hồn Đấu La) → Đỏ (Thần Cấp Cơ Giáp, ngang Phong Hào Đấu La trở lên).',
    ].join('\n'),
  },
  {
    uid: 7,
    comment: 'Thần Giới · Thần Vị · Cửu Khảo & Thần Khí',
    key: [
      'thần vị',
      'thần khảo',
      'cửu khảo',
      'thần giới',
      'thần khí',
      'hải thần',
      'tu la thần',
      'thiên sứ thần',
      'la sát thần',
      'long thần',
      'dã thần',
      'thần vương',
    ],
    constant: false,
    order: 84,
    content: [
      '【THẦN GIỚI · THẦN VỊ · CỬU KHẢO & THẦN KHÍ】',
      '1. Phân Cấp Thần Vị:',
      '- Dã Thần / Thần Quan (Cấp 100–109): Chưa có Thần Vị chính thức hoặc chỉ là Thần cấp thấp không nắm quyền thần giới.',
      '- Tam Cấp Thần (110–119) & Nhị Cấp Thần (120–129): Thực Thần (Áo Tư Tạp), Cửu Thải Thần Nữ (Ninh Vinh Vinh), Chiến Thần, Tốc Độ Chi Thần, Phượng Hoàng Chi Thần...',
      '- Nhất Cấp Thần / Chủ Thần (130–139): Hải Thần (Tam Xoa Kích), Thiên Sứ Thần (Thiên Sứ Thánh Kiếm), La Sát Thần (La Sát Ma Liêm), Cảm Xúc Chi Thần (Hoắc Vũ Hạo)...',
      '- Thần Vương / Chí Cao Thần (150+): Tu La Thần (Chấp Pháp — Tu La Ma Kiếm), Hủy Diệt Chi Thần, Sinh Mệnh Nữ Thần, Thiện Lương & Tà Ác Chi Thần, Long Thần thượng cổ (tách thành Kim Long Vương & Ngân Long Vương).',
      '2. Hệ Thống Thần Khảo:',
      '- Bạch Cấp → Hoàng Cấp → Tử Cấp → Hắc Cấp (4–8 khảo) → Đỉnh Cấp (7–8 khảo) → Thần Vị Cửu Khảo (Đỏ 9 khảo: Hải Thần Cửu Khảo, Thiên Sứ Cửu Khảo, La Sát Cửu Khảo).',
      '- Mỗi ải Thần Khảo hoàn thành đều thưởng Hồn lực, nâng niên hạn toàn bộ Hồn Hoàn, tăng độ thân hòa Thần Vị (đạt 100% thì kế thừa Thần Vị & Thần Khí).',
      '3. Lưu ý thời đại:',
      '- Đấu 1: Thần Giới kết nối thông suốt, Đường Tam (Song Thần Vị Hải Thần + Tu La Thần), Thiên Nhận Tuyết (Thiên Sứ), Bỉ Bỉ Đông (La Sát).',
      '- Đấu 2: Đường Tam làm Thần Vương chấp chưởng Thần Giới, Hoắc Vũ Hạo kế thừa Cảm Xúc Chi Thần.',
      '- Đấu 3: Thần Giới bị cuốn vào Loạn Lưu Thời Không mất tích; đấu tranh ở Đấu La Đại Lục xoay quanh Vị Diện Chi Chủ, Long Thần huyết mạch và chống Thâm Uyên Thánh Quân.',
    ].join('\n'),
  },
  {
    uid: 8,
    comment: 'Bản Đồ Thế Lực & Mục Lục Cốt Truyện 3 Thời Đại (Đấu 1 · Đấu 2 · Đấu 3)',
    key: [
      'sử lai khắc',
      'võ hồn điện',
      'thiên đấu',
      'tinh la',
      'hạo thiên tông',
      'thất bảo lưu ly',
      'hải thần đảo',
      'gia lăng quan',
      'nhật nguyệt',
      'đường môn',
      'thánh linh giáo',
      'liên bang',
      'huyết thần',
      'thâm uyên',
      'đường tam',
      'hoắc vũ hạo',
      'đường vũ lân',
      'cổ nguyệt na',
    ],
    constant: false,
    order: 82,
    content: [
      '【BẢN ĐỒ THẾ LỰC & MỤC LỤC 3 THỜI ĐẠI ĐẤU LA】',
      '═══ PHẦN 1: ĐẤU 1 · ĐẤU LA ĐẠI LỤC (Thời đại Đường Tam) ═══',
      '- Thế lực lớn: Võ Hồn Điện (Giáo Hoàng Bỉ Bỉ Đông, Cung Phụng Điện Thiên Đạo Lưu, Thiên Nhận Tuyết), Thiên Đấu Đế Quốc, Tinh La Đế Quốc, Thượng Tam Tông (Hạo Thiên Tông, Thất Bảo Lưu Ly Tông, Lam Điện Bá Vương Long), Học Viện Sử Lai Khắc, Hải Thần Đảo (Ba Tái Tây), Sát Lục Chi Đô.',
      '- Mục lục Thiên/Màn tiêu biểu: (1) Thánh Hồn Thôn & Học Viện Nặc Đinh → (2) Học Viện Sử Lai Khắc & Tinh Đấu Đại Sâm Lâm → (3) Băng Hỏa Lưỡng Nghi Nhãn (Độc Cô Bác) & Đại Hội Tinh Anh Hồn Sư Toàn Đại Lục → (4) Sát Lục Chi Đô & Hạo Thiên Tông → (5) Liệp Hồn Hành Động & Lập Đường Môn → (6) Hải Thần Đảo Cửu Khảo → (7) Song Thần Thành Tựu & Quyết Chiến Gia Lăng Quan.',
      '',
      '═══ PHẦN 2: ĐẤU 2 · TUYỆT THẾ ĐƯỜNG MÔN (Thời đại Hoắc Vũ Hạo) ═══',
      '- Thế lực lớn: Học Viện Sử Lai Khắc (Hải Thần Các · Mục Ân), Đường Môn tái hưng, Nhật Nguyệt Đế Quốc (Minh Đức Đường · Hồn Đạo Sư), 3 Đế Quốc cũ (Tinh La, Thiên Hồn, Đấu Linh), Truyền Linh Tháp, Bản Thể Tông (Độc Bất Tử), Thánh Linh Giáo (Diệp Tịch Thủy · Chung Ly Ô), Cực Bắc Chi Địa (Tuyết Đế · Băng Đế), Tinh Đấu (Đế Thiên).',
      '- Mục lục Thiên/Màn tiêu biểu: (1) Công Tước Phủ & Thiên Mộng Băng Tằm → (2) Tân Sử Lai Khắc Thất Quái & Đại Hội Toàn Đại Lục → (3) Giao Lưu Nhật Nguyệt Đế Quốc & Tuyết Đế → (4) Băng Hỏa Lưỡng Nghi Nhãn & Càn Khôn Vấn Tình Cốc → (5) Thành Lập Truyền Linh Tháp & Chiến Tranh Nhật Nguyệt – Thánh Linh Giáo → (6) Phi Thăng Thần Giới.',
      '',
      '═══ PHẦN 3: ĐẤU 3 · LONG VƯƠNG TRUYỀN THUYẾT (Thời đại Đường Vũ Lân) ═══',
      '- Thế lực lớn: Liên Bang Đấu La, Học Viện Sử Lai Khắc (Hải Thần Các · Vân Minh), Đường Môn, Truyền Linh Tháp (Thiên Cổ Đông Phong), Chiến Thần Điện, Huyết Thần Quân Đoàn, Thánh Linh Giáo tàn dư, Cổ Nguyệt Na / Ngân Long Vương & Hung Thú, Thâm Uyên Vị Diện (Thâm Uyên Thánh Quân).',
      '- Mục lục Thiên/Màn tiêu biểu: (1) Ngạo Lai Thành & Đông Hải Học Viện → (2) Sử Lai Khắc & Rèn Đúc Đấu Khải 1–4 Chữ → (3) Tinh La Đại Lục & Phá Giải Phong Ấn Kim Long Vương → (4) Thí Sát Sử Lai Khắc & Tái Thiết → (5) Huyết Thần Quân Đoàn & Tỉ Võ Chiêu Thân Ngân Long Công Chúa → (6) Quyết Chiến Thâm Uyên Vị Diện & Vĩnh Đống Băng Phong.',
    ].join('\n'),
  },
];

export const DOULUO_BUILTIN_LOREBOOK_META = {
  title: 'Lorebook Vũ Trụ Đấu La Đại Lục 3 Phần (Chuẩn Mira)',
  entryCount: DOULUO_BUILTIN_RAW.length,
  version: 'mira-v1',
};

export function isDouluoBuiltInEntry(entry: WorldLorebookEntry): boolean {
  return String(entry?.id || '').startsWith(DOULUO_BUILTIN_ID_PREFIX);
}

export function getDouluoBuiltInLorebookEntries(): WorldLorebookEntry[] {
  return DOULUO_BUILTIN_RAW.map((item) => ({
    id: `${DOULUO_BUILTIN_ID_PREFIX}${item.uid}`,
    name: item.comment,
    keywords: [...item.key],
    content: item.content,
    enabled: true,
    constant: item.constant,
    order: item.order,
  }));
}

export function stripDouluoBuiltInLorebook(
  entries: WorldLorebookEntry[],
): WorldLorebookEntry[] {
  if (!Array.isArray(entries) || entries.length === 0) return [];
  return entries.filter((e) => !isDouluoBuiltInEntry(e));
}

export function mergeWithDouluoBuiltInLorebook(
  existing: WorldLorebookEntry[],
): WorldLorebookEntry[] {
  const customOnly = stripDouluoBuiltInLorebook(
    Array.isArray(existing) ? existing : [],
  );
  const builtIn = getDouluoBuiltInLorebookEntries();
  return [...builtIn, ...customOnly];
}
