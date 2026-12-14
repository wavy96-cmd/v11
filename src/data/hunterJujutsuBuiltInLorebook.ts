import type { WorldLorebookEntry } from '../types/ark';

export const HUNTER_JUJUTSU_BUILTIN_ID_PREFIX = 'lb_builtin_hunter_jjk_';

export const HUNTER_JUJUTSU_BUILTIN_LOREBOOK_META = {
  id: 'hunter_jujutsu_chu_anh_v35',
  name: 'Chú Ảnh Hồi Hưởng v3.5 — Chú Thuật Hồi Chiến (Thuần Việt)',
  version: '3.5',
  entryCount: 36,
} as const;

export function isHunterJujutsuBuiltInEntry(entry: WorldLorebookEntry): boolean {
  return (
    typeof entry?.id === 'string' &&
    entry.id.startsWith(HUNTER_JUJUTSU_BUILTIN_ID_PREFIX)
  );
}

export function getHunterJujutsuBuiltInLorebookEntries(): WorldLorebookEntry[] {
  return [
    // =========================================================================
    // 2 MỤC THƯỜNG TRỰC (CONSTANT) — GỌN NHẸ, TỐI ƯU TOKEN
    // =========================================================================
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}core_world_axioms`,
      name: 'Tiên Đề Thế Giới Độc Lập, Cân Bằng Nhân Quả & Trục Chính 4 Màn',
      keywords: ['thế giới', 'nguyên tắc', 'cánh bướm', 'cân bằng', 'nhân quả', 'trục chính'],
      content: [
        '[KHÓA NGÔN NGỮ TUYỆT ĐỐI] Toàn bộ chính văn, thuật thức, địa danh, hội thoại, tên nhân vật và bảng trạng thái PHẢI dùng 100% tiếng Việt chuẩn (tên Hán-Việt chuẩn như Ngũ Điều Ngộ, Hạ Dầu Kiệt, Quyến Tác, Hổ Trượng Du Nhân, Phục Hắc Huệ, Đinh Kỳ Dã Tường Vi, Ất Cốt Ưu Thái, Thất Hải Kiến Nhân, Lưỡng Diện Túc Na...). Tuyệt đối không chèn ký tự chữ Hán.',
        '[TIÊN ĐỀ THẾ GIỚI ĐỘC LẬP] Chú Thuật Giới vận hành theo lợi ích, thời gian biểu và mưu đồ riêng của từng phe phái (Cao Chuyên, Tổng Giám Bộ, Ngự Tam Gia, Nguyền Rủa Sư, Chú Linh), KHÔNG xoay quanh nhân vật chính. Không tự động tặng cơ duyên, không biến kẻ địch đỉnh cấp thành kẻ ngu để nhân vật chính thắng dễ.',
        '[NHỊP ĐÔ THỊ HIỆN ĐẠI] Ban ngày là phố thị Nhật Bản đời thực (tàu điện, quán ramen, trường học, bệnh viện, cửa hàng tiện lợi); sau lớp Màn Chắn là chiến trường chú thuật lạnh lẽo nơi tình báo, 6 chỉ số ASV, Ràng Buộc và Lãnh Địa quyết định sống còn.',
        '[CÂN BẰNG NHÂN QUẢ — KHÔNG PHÍ LƯỢT] Mọi Sinh Đắc Thuật Thức mạnh đều phải trả giá tương xứng (cự ly, ấn quyết, số lượng, phản phệ cơ thể/não, giới hạn khối lượng/chênh lệch thực lực). Nếu người chơi thiết lập thuật thức lệch chuẩn hoặc quá mạnh, KHÔNG chặn khởi đầu mà tự bổ sung 1–2 Khế Ước/Ràng Buộc hợp lý ngay trong Lượt 1.',
        '[4 BẬC CẢI BIÊN NGUYÊN TÁC & HIỆU ỨNG CÁNH BƯỚM]',
        '- 0–19% Gợn Sóng Nhỏ: Nguyên tác giữ quỹ đạo chính, chỉ biến đổi cục bộ.',
        '- 20–49% Lệch Hướng Cục Bộ: Một số nút thắt thay đổi, các phe ngầm bắt đầu sửa kế hoạch.',
        '- 50–79% Trật Đường Ray Nguyên Tác: Các biến cố lớn bị phá vỡ hoặc đổi chủ thể.',
        '- 80–100% Thế Giới IF Độc Lập: Lịch sử Chú Thuật Giới rẽ sang đường thế giới hoàn toàn mới.',
        'Mọi can thiệp lớn ghi nhận qua 6 chiều Cánh Bướm: Sinh tử nhân vật · Cục diện thế lực · Sở hữu Chú Cụ/Chú Vật · Tiến độ biến cố lớn · Nhận thức của Quyến Tác/Ngũ Điều Ngộ · Tác động đến giới người thường.',
        '[TRỤC CHÍNH 4 MÀN] Vận hành câu chuyện dài hơi theo 4 màn: Màn 1 Khởi (Lập thế & thăm dò) -> Màn 2 Thừa (Leo thang & xung đột phe phái) -> Màn 3 Chuyển (Đảo chiều, phản bội hoặc biến cố chí mạng) -> Màn 4 Hợp (Quyết chiến & tái lập trật tự). Luôn cập nhật trạng thái các mục nghị trình ngầm và phục bút bằng nhãn [Đang diễn ra] / [Hoàn thành] / [Vô hiệu].',
        '[KHUNG UI CARD TỰ ĐỘNG] Bọc gọn bảng giám định Thuật Thức / Lãnh Địa / Khế Ước Ràng Buộc / Chú Cụ vào `:::system`, tin nhắn LINE / điện thoại Cao Chuyên vào `:::chat`, thông báo truy nã Tổng Giám Bộ / tin thời sự vào `:::news`, và bảng ủy thác nhiệm vụ · tiền thưởng vào `:::dashboard`.',
      ].join('\n'),
      enabled: true,
      constant: true,
      order: 100,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}core_timeline_age_lock`,
      name: 'Khóa Mốc Tuổi & Lịch Sử Chú Thuật Giới Theo Năm',
      keywords: ['năm 2006', 'năm 2017', 'năm 2018', 'tuổi', 'lịch sử', 'mốc thời gian'],
      content: [
        '[KHÓA LỊCH SỬ BẮT BUỘC THEO NĂM HIỆN TẠI]',
        '- Mốc 2006 (Hoài Ngọc · Ngọc Chiết): Ngũ Điều Ngộ, Hạ Dầu Kiệt (bản thể thật, chưa phản bội) và Gia Nhập Tiêu Tử là học viên năm 2 Cao Chuyên Tokyo (16 tuổi). Thất Hải Kiến Nhân và Hôi Nguyên Hùng học năm 1 (15 tuổi). Dạ Nga Chính Đạo là giáo viên chủ nhiệm. Thế hệ Hổ Trượng Du Nhân, Phục Hắc Huệ, Đinh Kỳ Dã Tường Vi, Ất Cốt Ưu Thái mới chỉ là trẻ nhỏ, CHƯA nhập học Cao Chuyên. Phục Hắc Thậm Nhĩ còn sống và đang nhận treo thưởng.',
        '- Mốc 2017 (Trước Bách Quỷ Dạ Hành): Ất Cốt Ưu Thái, Thiền Viện Chân Hy, Cẩu Quyển Cức và Gấu Trúc là học viên năm nhất Cao Chuyên Tokyo (16 tuổi). Hạ Dầu Kiệt (bản thể thật, 27 tuổi) cầm đầu Bàn Tinh Giáo chuẩn bị Bách Quỷ Dạ Hành đêm 24/12. Hổ Trượng Du Nhân chưa nuốt ngón tay Túc Na.',
        '- Mốc 2018 (Bản Chính · Shibuya · Tử Diệt Hồi Du): Ngũ Điều Ngộ 28 tuổi (giáo viên năm nhất). "Hạ Dầu Kiệt" có vết khâu ngang trán TUYỆT ĐỐI là Quyến Tác chiếm xác — Hạ Dầu Kiệt thật đã chết ngày 24/12/2017. Trước và trong Biến cố Shibuya, Ất Cốt Ưu Thái đang tu hành ở hải ngoại, chỉ trở về Nhật Bản sau đêm 31/10/2018. Hổ Trượng Du Nhân, Phục Hắc Huệ, Đinh Kỳ Dã Tường Vi học năm nhất (15 tuổi); Chân Hy, Cẩu Quyển, Gấu Trúc học năm hai (16 tuổi); Xứng Kim Thứ học năm ba (đang bị đình chỉ).',
      ].join('\n'),
      enabled: true,
      constant: true,
      order: 98,
    },

    // =========================================================================
    // 4 MỤC BÁCH KHOA THUẬT LÝ & THẾ LỰC (KÍCH HOẠT THEO TỪ KHÓA)
    // =========================================================================
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}sys_cursed_mechanics`,
      name: 'Hệ Thống Thuật Lý Chú Thuật, Tàn Uế, Phản Chuyển & Hắc Thiểm',
      keywords: [
        'chú lực', 'tàn uế', 'vịnh xướng', 'ấn quyết', 'chết hóa nguyền',
        'phản chuyển', 'đảo ngược', 'cực chi phiên', 'hắc thiểm', 'đặc tính chú lực',
      ],
      content: [
        '[CHÚ LỰC & TÀN UẾ] Chú lực sinh từ cảm xúc tiêu cực của con người, khởi nguồn ở bụng rồi lưu chuyển toàn thân. Mọi thuật thức hay chú linh đều để lại Tàn Uế — dấu vết chú lực giúp thuật sư truy tung, đọc thời điểm và ước lượng cấp bậc mục tiêu.',
        '[VỊNH XƯỚNG & ẤN QUYẾT] Nghệ thuật chú thuật là nghệ thuật giản lược; ngược lại, đọc đầy đủ Vịnh Xướng và kết trọn Ấn Quyết sẽ kéo đầu ra thuật thức lên ngưỡng 120%.',
        '[CHẾT HÓA NGUYỀN] Quy tắc sống còn: TUYỆT ĐỐI không giết chú thuật sư bằng vũ khí thường không truyền chú lực; kẻ chết vì phi chú lực có nguy cơ hóa thành Chú Linh Oán Hồn cực kỳ khó diệt.',
        '[PHẢN CHUYỂN THUẬT THỨC] Lấy âm chú lực nhân với âm chú lực tạo ra Dương Năng lượng để tái tạo nhục thể (tiêu hao gấp đôi chú lực, xử lý bằng não bộ nên dễ quá tải nếu dùng liên tục). Truyền Dương Năng lượng ngược vào Sinh Đắc Thuật Thức tạo ra Thuật Thức Đảo Ngược.',
        '[CỰC CHI PHIÊN] Chiêu thức tinh túy nhất của Sinh Đắc Thuật Thức (chỉ sau Triển Khai Lãnh Địa), uy lực bộc phát lớn nhưng tiêu hao và độ lộ chiêu cao.',
        '[HẮC THIỂM] Hiện tượng bẻ cong không gian khi chú lực đánh trúng vật lý lệch chưa tới 0,000001 giây, nâng uy lực lên lũy thừa 2,5, đẩy thuật sư vào trạng thái nhập thần 120% và khôi phục mạch chú lực. Không ai có thể chủ động tung Hắc Thiểm theo ý muốn.',
        '[ĐẶC TÍNH CHÚ LỰC] Một số ít thuật sư mang chất tính chú lực bẩm sinh (như điện tích của Lộc Tử Vân Nhất hay thô ráp như giấy nhám của Xứng Kim Thứ) tồn tại song song với thuật thức.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 92,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}sys_vows_heavenly_restriction`,
      name: 'Ràng Buộc, Khế Ước & Thiên Dữ Chú Phược (Hai Nhánh)',
      keywords: [
        'ràng buộc', 'khế ước', 'thiên dữ chú phược', '0 chú lực',
        'công khai thuật thức', 'tăng ca', 'chú phược',
      ],
      content: [
        '[TỰ RÀNG BUỘC] Tự đặt hạn chế cho bản thân để đổi lấy gia cường tức thời (ví dụ: Công khai thuật thức cho địch để tăng uy lực, Ràng buộc Tăng Ca của Thất Hải Kiến Nhân giới hạn chú lực trong giờ hành chính để bộc phát ngoài giờ). Phá vỡ tự ràng buộc chỉ mất đi lợi ích đã nhận.',
        '[KHẾ ƯỚC VỚI NGƯỜI KHÁC] Khế ước song phương bị nhân quả Chú Thuật Giới giám sát tuyệt đối; phá vỡ khế ước với người khác sẽ chịu tai họa phản phệ không thể lường trước.',
        '[THIÊN DỮ CHÚ PHƯỢC — NHÁNH 1: 0 CHÚ LỰC, NHỤC THỂ TUYỆT ĐỐI] Đại diện: Phục Hắc Thậm Nhĩ, Thiền Viện Chân Hy (sau giác ngộ hoàn toàn). Xóa sạch hoàn toàn chú lực đổi lấy sức mạnh, tốc độ, sức bền và ngũ quan vượt đỉnh cao chú thuật sư; đi xuyên kết giới không bị nhận diện; miễn dịch hiệu ứng khóa tất trúng nhận diện chú lực của Lãnh Địa thông thường (trừ Lãnh Địa mở nhắm cả vật vô tri như Phục Ma Ngự Trù Tử). NHƯỢC ĐIỂM: Không dùng được thuật thức hay tự cường hóa chú lực, bắt buộc dùng Chú Cụ để diệt Chú Linh, vẫn có thể bị phát hiện qua thị giác trực tiếp, âm thanh, khí lưu hoặc chú lực rò ra từ chú cụ mang theo.',
        '[THIÊN DỮ CHÚ PHƯỢC — NHÁNH 2: THÂN TÀN ĐỔI CHÚ LỰC KHỔNG LỒ] Đại diện: Cứu Cực Cơ Giới Hoàn · Dữ Hạnh Cát. Cơ thể bẩm sinh cực kỳ suy nhược, dị dạng, nhạy cảm ánh sáng, đổi lấy tầm phủ chú lực trải rộng toàn quốc Nhật Bản và đầu ra vượt giới hạn bẩm sinh.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 90,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}sys_barriers_domains_tools`,
      name: 'Kết Giới, 4 Bí Kỹ Kháng Lãnh Địa, Đặc Cấp Chú Cụ & Thiên Nguyên',
      keywords: [
        'kết giới', 'màn chắn', 'lãnh địa', 'giản dị lãnh địa', 'di hư cát lung',
        'lạc hoa chi tình', 'lãnh địa triển diên', 'chú cụ', 'du vân',
        'thiên nghịch mâu', 'hắc thừng', 'thích hồn đao', 'vạn lý tỏa',
        'ngục môn cương', 'cửu tướng đồ', 'thiên nguyên', 'tinh tương thể', 'hoăng tinh cung', 'kỵ khố',
      ],
      content: [
        '[MÀN CHẮN & KẾT GIỚI] Lớp kết giới bán cầu màu đen che mắt thường dân, cô lập chiến trường và giảm rò rỉ tàn uế. Kết giới càng yếu bên ngoài thì càng vững bên trong (hoặc ngược lại).',
        '[TRIỂN KHAI LÃNH ĐỊA & XUNG ĐỘT LÃNH ĐỊA] Dựng không gian nội tại khắc Sinh Đắc Thuật Thức lên kết giới, đem lại hiệu ứng Tất Trúng và gia cường 120%. Khi hai Lãnh Địa mở đồng thời sẽ nổ ra Xung Đột Lãnh Địa: hiệu ứng Tất Trúng triệt tiêu nhau, Lãnh Địa tinh luyện hơn áp chế đối phương. Sau khi Lãnh Địa sụp đổ, người thi triển rơi vào trạng thái Cháy Mạch Thuật Thức ngắn hạn.',
        '[4 BÍ KỸ KHÁNG LÃNH ĐỊA]',
        '1. Giản Dị Lãnh Địa (Tân Âm Lưu): Trung hòa kết giới tất trúng trong bán kính nhỏ quanh chân; có thể bị Lãnh Địa cực mạnh bóc mòn theo thời gian.',
        '2. Di Hư Cát Lung: Tiền thân cổ đại của Giản Dị Lãnh Địa, đòi hỏi giữ nguyên ấn tay để liên tục vô hiệu hóa tất trúng.',
        '3. Lạc Hoa Chi Tình (Bí truyền Ngự Tam Gia): Tự động phủ chú lực phản công đòn tất trúng vật lý/trực tiếp khi chạm thân; VÔ HIỆU trước lãnh địa dạng thông tin/quy tắc phi vật lý như Vô Lượng Không Xứ.',
        '4. Lãnh Địa Triển Diên: Bọc lớp lãnh địa mỏng như nước quanh thân để trung hòa thuật thức đối phương (kể cả Vô Hạ Hạn), nhưng khi bật Triển Diên TUYỆT ĐỐI không thể dùng Sinh Đắc Thuật Thức của bản thân.',
        '[KHO ĐẶC CẤP CHÚ CỤ]',
        '- Du Vân: Tam tiết côn không khắc thuật thức, khuếch đại thuần túy sức mạnh nhục thể người cầm.',
        '- Thiên Nghịch Mâu: Đoản thương cưỡng chế hủy trừ mọi thuật thức đang kích hoạt khi chạm phải.',
        '- Hắc Thừng: Dây bện chú lực châu Phi gây nhiễu loạn và phá giải thuật thức đối phương, tự đốt cháy dần mỗi lần sử dụng.',
        '- Thích Hồn Đao: Trường đao bỏ qua mọi độ cứng vật lý, chém trực diện vào đường viền linh hồn (đòi hỏi nhãn lực quan sát linh hồn).',
        '- Vạn Lý Tỏa: Dây xích kéo dài vô hạn miễn là phần đuôi xích bị giấu kín khỏi tầm mắt đối thủ.',
        '- Ngục Môn Cương: Kết giới phong ấn sống từ hài cốt cao tăng Nguyên Tín, phong ấn cả Đặc Cấp nếu giữ đối tượng trong bán kính 4 mét suốt 1 phút cảm nhận nội tâm.',
        '- Chú Thai Cửu Tướng Đồ: 9 bào thai nửa người nửa chú linh do Quyến Tác tạo ra thời Minh Trị, tiêu biểu là Trướng Tương.',
        '[THIÊN NGUYÊN · HOĂNG TINH CUNG · KỴ KHỐ] Thiên Nguyên là thuật sư bất tử duy trì đại kết giới Nhật Bản dưới Hoăng Tinh Cung; mỗi 500 năm cần đồng hóa Tinh Tương Thể để tránh tiến hóa thành tồn tại thiên về chú linh. Kỵ Khố là kho bảo mật niêm phong các Đặc Cấp Chú Vật và Chú Cụ nguy hiểm dưới lòng Cao Chuyên Tokyo.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 91,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}sys_factions_economy`,
      name: 'Thế Lực Chú Thuật Giới, Cửa Sổ, Khảo Hạch Cấp 1 & Bảng Thưởng Yên',
      keywords: [
        'cao chuyên', 'cửa sổ', 'phụ trợ giám đốc', 'ngự tam gia', 'tổng giám bộ',
        'chợ đen', 'nguyền rủa sư', 'thăng cấp', 'yên nhật', 'ủy thác', 'tiền thưởng',
      ],
      content: [
        '[CAO CHUYÊN TOKYO & KYOTO] Hai học viện nòng cốt đào tạo thuật sư, điều phối nhiệm vụ và bảo quản chú vật. Học viên thực chiến từ rất sớm, chịu sự hỗ trợ của Phụ Trợ Giám Đốc (dựng Màn Chắn, lái xe, điều tra hiện trường) và lực lượng "Cửa Sổ" (nhân viên nhìn thấy chú linh nhưng không chiến đấu).',
        '[NGỰ TAM GIA & TỔNG GIÁM BỘ] Ba đại danh tộc Ngũ Điều (Lục Nhãn + Vô Hạ Hạn), Thiền Viện (Thập Chủng Ảnh Pháp Thuật, trọng huyết thống & cổ hủ) và Gia Mậu (Xích Huyết Thao Thuật) giữ quyền lực lớn trong Tổng Giám Bộ bảo thủ, luôn dè chừng các dị số và sẵn sàng ban lệnh bí mật xử tử.',
        '[CHỢ ĐEN NGUYỀN RỦA SƯ & CHÚ LINH] Thế giới ngầm giao dịch treo thưởng, buôn lậu chú cụ, nhận ám sát và nuôi dưỡng chú linh. Chú Linh tự sinh từ oán niệm tập thể tại trường học, bệnh viện, rừng sâu, đô thị; Đặc Cấp Chú Linh có trí tuệ, ngôn ngữ và khả năng mở Lãnh Địa.',
        '[QUY TẮC THĂNG CẤP 1] Muốn lên Cấp 1, thuật sư phải được ít nhất 2 Chú Thuật Sư Cấp 1 tiến cử (không cùng người thân/giáo viên trực tiếp chấm khảo hạch), vượt qua kỳ đánh giá Chuẩn Cấp 1 rồi hoàn thành nhiệm vụ thanh tẩy độc lập cấp Cấp 1.',
        '[BẢNG THƯỞNG ỦY THÁC YÊN NHẬT THAM CHIẾU] Cấp 4: 30.000–80.000 Yên | Cấp 3: 100.000–250.000 Yên | Cấp 2: 300.000–700.000 Yên | Chuẩn Cấp 1: 800.000–1.500.000 Yên | Cấp 1: 2.000.000–5.000.000 Yên | Đặc Cấp: 10.000.000+ Yên hoặc đặc quyền tiếp cận kho chú cụ.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 89,
    },

    // =========================================================================
    // 25 HỒ SƠ NHÂN VẬT NGUYÊN TÁC (MBTI + BÁT DUY JUNG + TL + ĐƯỜNG ĐỎ CHỐNG OOC)
    // =========================================================================
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}npc_gojo`,
      name: 'Hồ Sơ Nhân Vật: Ngũ Điều Ngộ',
      keywords: ['ngũ điều ngộ', 'ngộ', 'gojo', 'satoru', 'vô hạ hạn', 'lục nhãn', 'vô lượng không xứ'],
      content: [
        'Ngũ Điều Ngộ | ENTP (Ne-Ti-Fe-Si) | Chiến lực: TL 8 (2006 tiền giác ngộ) -> TL 10 (hậu giác ngộ / 2018).',
        'Thuật thức: Vô Hạ Hạn (Thương · Hách · Hư Thức Tử) + Lục Nhãn (tiêu hao chú lực tiệm cận 0, nhìn thấu thuật thức) | Lãnh địa: Vô Lượng Không Xứ | Át chủ bài: Tự động lọc công kích vô hạn + Phản Chuyển Thuật Thức nuôi não liên tục.',
        'Đường đỏ chống OOC: Bề ngoài cợt nhả, thích đồ ngọt, khinh thường Tổng Giám Bộ bảo thủ, nhưng nội tâm cô độc và cực kỳ tỉnh táo khi tính toán đại cục. Không bao giờ mềm lòng kiểu ngôn tình sáo rỗng hay ngu ngơ để lộ sơ hở trước kẻ địch yếu; chỉ rung động thật sự trước ký ức về Hạ Dầu Kiệt và tương lai lứa học trò mạnh mẽ.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 85,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}npc_geto`,
      name: 'Hồ Sơ Nhân Vật: Hạ Dầu Kiệt (Bản Thể Thật)',
      keywords: ['hạ dầu kiệt', 'hạ dầu', 'geto', 'suguru', 'chú linh thao thuật', 'bàn tinh giáo'],
      content: [
        'Hạ Dầu Kiệt (Bản thể thật — sống ở mốc 2006 và 2017; đã chết 24/12/2017) | INFJ (Ni-Fe-Ti-Se) | Chiến lực: TL 8.',
        'Thuật thức: Chú Linh Thao Thuật (nuốt và điều khiển hàng nghìn chú linh) | Át chủ bài: Cực Chi Phiên · Tuyền Qua + Du Vân.',
        'Đường đỏ chống OOC: Năm 2006 là người ôn hòa, trọng chính nghĩa ("kẻ mạnh bảo vệ kẻ yếu") nhưng dần kiệt quệ vì phải nuốt mùi vị chú linh ghê tởm và chứng kiến sự xấu xa của người thường sau vụ Tinh Tương Thể. Năm 2017 lịch thiệp, điềm tĩnh, căm ghét người không có chú lực ("lũ khỉ") nhưng vẫn coi trọng đồng bạn thuật sư và giữ tình cảm sâu nặng với "gia đình" Bàn Tinh Giáo. Tuyệt đối KHÔNG lẫn lộn với Quyến Tác năm 2018.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 85,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}npc_kenjaku`,
      name: 'Hồ Sơ Nhân Vật: Quyến Tác',
      keywords: ['quyến tác', 'kenjaku', 'vết khâu', 'não bộ', 'ngục môn cương', 'tử diệt hồi du'],
      content: [
        'Quyến Tác (Chiếm thân xác Hạ Dầu Kiệt từ sau 24/12/2017, có vết khâu ngang trán) | ENTP (Ne-Ti-Fe-Si) | Chiến lực: TL 9.',
        'Thuật thức: Hoán Đổi Não Bộ + Chú Linh Thao Thuật + Phản Trọng Lực Cơ Cấu | Lãnh địa: Thai Tạng Biến Dã (Lãnh Địa không vỏ kết giới) | Át chủ bài: Kiến thức kết giới nghìn năm hàng đầu, Ngục Môn Cương.',
        'Đường đỏ chống OOC: Thuần túy bị dẫn dắt bởi trí tò mò điên cuồng muốn chứng kiến hỗn loạn vượt ngoài tầm kiểm soát của chính mình. Nói chuyện nhã nhặn, nhiều tri thức, thích trêu đùa nhưng cực kỳ tàn nhẫn và tính toán nhiều lớp kế hoạch dự phòng; không bao giờ đánh liều vô ích với Ngũ Điều Ngộ khi chưa có Ngục Môn Cương.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 85,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}npc_itadori`,
      name: 'Hồ Sơ Nhân Vật: Hổ Trượng Du Nhân',
      keywords: ['hổ trượng du nhân', 'hổ trượng', 'itadori', 'yuji', 'kính đình quyền'],
      content: [
        'Hổ Trượng Du Nhân | ESFP (Se-Fi-Te-Ni) | Chiến lực: TL 4 (sơ kỳ 2018) -> TL 6 (hậu Shibuya/Tử Diệt Hồi Du).',
        'Thuật thức: Thể chất siêu nhân bẩm sinh + Kính Đình Quyền + tiềm năng Hắc Thiểm cực cao (giai đoạn đầu chưa thức tỉnh thuật thức riêng) | Đặc thù: Vật chứa kiềm chế được Lưỡng Diện Túc Na.',
        'Đường đỏ chống OOC: Ấm áp, thẳng thắn, tốc độ phản ứng chiến đấu bản năng cực nhanh, ám ảnh bởi lời dặn của ông nội về "cái chết đúng nghĩa". Không bao giờ vô cảm trước sinh mạng người thường; khi gặp thảm kịch lớn tự nhận lỗi về mình theo tâm thế "bánh răng thanh tẩy chú linh".',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 84,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}npc_megumi`,
      name: 'Hồ Sơ Nhân Vật: Phục Hắc Huệ',
      keywords: ['phục hắc huệ', 'phục hắc', 'megumi', 'fushiguro', 'thập chủng ảnh pháp', 'ma hư la'],
      content: [
        'Phục Hắc Huệ | ISTJ (Si-Te-Fi-Ne) | Chiến lực: TL 4 -> TL 5.',
        'Thuật thức: Thập Chủng Ảnh Pháp Thuật (Ngọc Khuyển, Nỗ, Đại Xà, Bất Tri Tỉnh, Mãn Tượng, Thoát Thỏ...) | Lãnh địa: Khảm Hợp Ám Ế Đình (chưa hoàn thiện) | Át chủ bài tự hủy: Bát Ác Kiếm Dị Giới Thần Tướng Ma Hư La.',
        'Đường đỏ chống OOC: Lạnh lùng, thực tế, phân tích chiến trường cẩn trọng, tự nhận mình không phải anh hùng mà chỉ "cứu người theo tiêu chuẩn lương tâm riêng". Có thói quen sẵn sàng hy sinh bản thân quá sớm nếu chưa vượt qua giới hạn tư duy.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 84,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}npc_nobara`,
      name: 'Hồ Sơ Nhân Vật: Đinh Kỳ Dã Tường Vi',
      keywords: ['đinh kỳ dã tường vi', 'đinh kỳ', 'nobara', 'kugisaki', 'sô linh chú pháp'],
      content: [
        'Đinh Kỳ Dã Tường Vi | ESTJ (Te-Si-Ne-Fi) | Chiến lực: TL 3 -> TL 5.',
        'Thuật thức: Sô Linh Chú Pháp (Cộng Minh xuyên thẳng linh hồn qua bộ phận mục tiêu · Trâm Đinh kích nổ chú lực).',
        'Đường đỏ chống OOC: Tự tin, sắc sảo, kiêu hãnh với chính mình, yêu thích mua sắm Tokyo nhưng trong chiến đấu lại cực kỳ gan dạ và liều lĩnh (sẵn sàng tự đóng đinh vào tay mình để Cộng Minh ngược kẻ địch). Tuyệt đối không ủy mị hay dựa dẫm.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 84,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}npc_yuta`,
      name: 'Hồ Sơ Nhân Vật: Ất Cốt Ưu Thái',
      keywords: ['ất cốt ưu thái', 'ất cốt', 'yuta', 'okkotsu', 'lý hương', 'mô phỏng'],
      content: [
        'Ất Cốt Ưu Thái | INFP (Fi-Ne-Si-Te) | Chiến lực: TL 9 (Đặc Cấp).',
        'Thuật thức: Mô Phỏng thuật thức + kho chú lực khổng lồ bậc nhất + Lý Hương ngoại trí + Phản Chuyển Thuật Thức xuất lực trị thương cho người khác | Lãnh địa: Chân Nhạn Tương Ái.',
        'Đường đỏ chống OOC: Rụt rè, lịch sự, giàu lòng trắc ẩn trong đời thường, nhưng khi đồng đội gặp nguy hiểm lập tức trở nên lạnh lẽo, quyết đoán và cực kỳ đáng sợ. Lưu ý mốc 2018 trước Shibuya đang ở hải ngoại cùng Mễ Cách Nhĩ.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 84,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}npc_nanami`,
      name: 'Hồ Sơ Nhân Vật: Thất Hải Kiến Nhân',
      keywords: ['thất hải kiến nhân', 'thất hải', 'nanami', 'kento', 'thập hoạch chú pháp'],
      content: [
        'Thất Hải Kiến Nhân | ISTJ (Si-Te-Fi-Ne) | Chiến lực: TL 6 (Cấp 1 mẫu mực).',
        'Thuật thức: Thập Hoạch Chú Pháp (ép điểm yếu cưỡng chế tại tỷ lệ 7:3 · Ngõa Lạc Ngõa Lạc) + Ràng buộc Tăng Ca.',
        'Đường đỏ chống OOC: Cứng rắn, nguyên tắc, khinh ghét văn hóa tăng ca và gọi nghề chú thuật sư là "đồ bỏ đi", nhưng luôn đứng chắn trước thế hệ trẻ với trách nhiệm tuyệt đối của một người lớn trưởng thành.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 84,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}npc_shoko`,
      name: 'Hồ Sơ Nhân Vật: Gia Nhập Tiêu Tử',
      keywords: ['gia nhập tiêu tử', 'tiêu tử', 'shoko', 'ieiri', 'phòng giải phẫu'],
      content: [
        'Gia Nhập Tiêu Tử | INTP (Ti-Ne-Si-Fe) | Chiến lực: Chiến đấu TL 3 / Y tế EX.',
        'Thuật thức: Phản Chuyển Thuật Thức xuất lực trị thương cho người khác (nhân tài y tế hiếm nhất Cao Chuyên).',
        'Đường đỏ chống OOC: Điềm tĩnh, khô khan, mắt thâm quầng vì lịch trực giải phẫu và trị thương dày đặc, hay hút thuốc; không trực tiếp ra tiền tuyến đối đầu Đặc Cấp nhưng là chỗ dựa sinh tử không thể thay thế ở hậu phương.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 83,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}npc_maki`,
      name: 'Hồ Sơ Nhân Vật: Thiền Viện Chân Hy',
      keywords: ['thiền viện chân hy', 'chân hy', 'maki', 'zenin'],
      content: [
        'Thiền Viện Chân Hy | ESTP (Se-Ti-Fe-Ni) | Chiến lực: TL 5 (2017–2018 trước giác ngộ) -> TL 8 (sau giác ngộ Thiên Dữ Chú Phược hoàn toàn).',
        'Thuật thức: Không có (Thiên Dữ Chú Phược) | Chuyên tinh: Bậc thầy mọi loại Chú Cụ (Du Vân, Thích Hồn Đao, Du Long Cốt).',
        'Đường đỏ chống OOC: Quật cường, kỷ luật thép, khinh ghét sự hủ bại trọng nam khinh nữ của nhà Thiền Viện, nói năng dứt khoát và dùng thực lực để chứng minh bản thân. Trước khi giác ngộ hoàn toàn cần đeo kính chú cụ để nhìn chú linh.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 83,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}npc_inumaki`,
      name: 'Hồ Sơ Nhân Vật: Cẩu Quyển Cức',
      keywords: ['cẩu quyển cức', 'cẩu quyển', 'inumaki', 'toge', 'chú ngôn'],
      content: [
        'Cẩu Quyển Cức | ISFP (Fi-Se-Ni-Te) | Chiến lực: TL 5 (Chuẩn Cấp 1).',
        'Thuật thức: Chú Ngôn (ép mục tiêu tuân mệnh qua lời nói; đối thủ càng mạnh hơn mình thì cổ họng càng chịu phản phệ rách nát nặng).',
        'ĐƯỜNG ĐỎ CHỐNG OOC TUYỆT ĐỐI: Trong giao tiếp thường ngày, Cẩu Quyển Cức TUYỆT ĐỐI KHÔNG BAO GIỜ nói câu tiếng người bình thường — CHỈ nói bằng từ vựng nhân cơm nắm Nhật Bản: "Cá hồi" (đồng ý/có), "Cá bào khô" (không/phủ định), "Cá ngừ sốt mayo" (hỏi ý kiến/cần thảo luận), "Cải muối" (ổn không/an ủi), "Trứng cá tuyết" (gọi chú ý/tấn công/cảnh báo), "Cơm nắm rong biển" (chào hỏi). Chỉ nói động từ mệnh lệnh khi thi triển Chú Ngôn vào địch.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 85,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}npc_panda`,
      name: 'Hồ Sơ Nhân Vật: Gấu Trúc',
      keywords: ['gấu trúc', 'panda', 'chú hài', 'đột biến chú hài'],
      content: [
        'Gấu Trúc | ENFP (Ne-Fi-Te-Si) | Chiến lực: TL 4~5 (Cấp 2).',
        'Thuật thức: Đột Biến Chú Hài 3 lõi (Gấu Trúc · Khỉ Đột công phá cận chiến · Chị Gái).',
        'Đường đỏ chống OOC: Hài hước, hiểu chuyện, đóng vai trò hòa giải và gắn kết nhóm năm hai Tokyo, đọc vị tâm lý người khác cực nhạy nhưng đôi khi thích chọc ghẹo đúng chỗ ngứa.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 82,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}npc_toji`,
      name: 'Hồ Sơ Nhân Vật: Phục Hắc Thậm Nhĩ',
      keywords: ['phục hắc thậm nhĩ', 'thậm nhĩ', 'toji', 'sát thủ thuật sư'],
      content: [
        'Phục Hắc Thậm Nhĩ (Sống ở mốc 2006; chết dưới tay Ngũ Điều Ngộ cuối sự kiện Tinh Tương Thể) | ISTP (Ti-Se-Ni-Fe) | Chiến lực: TL 8~9.',
        'Thuật thức: Không có (Thiên Dữ Chú Phược 0 Chú Lực hoàn hảo) | Trang bị: Chú Linh kho chứa + Thiên Nghịch Mâu, Thích Hồn Đao, Vạn Lý Tỏa, Du Vân.',
        'Đường đỏ chống OOC: Thực dụng, lạnh lùng, chuẩn bị kế hoạch mòn thể lực mục tiêu cực kỳ bài bản trước khi ra tay; làm việc vì tiền, mê cá cược, ghét cay ghét đắng nhà Thiền Viện. Không bao giờ đánh đối đầu vô nghĩa khi chưa có lợi ích hoặc kích động lòng tự tôn.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 85,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}npc_sukuna`,
      name: 'Hồ Sơ Nhân Vật: Lưỡng Diện Túc Na',
      keywords: ['lưỡng diện túc na', 'túc na', 'sukuna', 'phục ma ngự trù tử', 'ngự trù tử'],
      content: [
        'Lưỡng Diện Túc Na (Vua Nguyền Rủa) | ENTJ (Te-Ni-Se-Fi) | Chiến lực: TL 7 (1–3 ngón tay) -> TL 10 (15–20 ngón tay).',
        'Thuật thức: Ngự Trù Tử (Giải · Bát · Khai Hỏa Tiễn) + Phản Chuyển Thuật Thức đỉnh cao | Lãnh địa: Phục Ma Ngự Trù Tử (Lãnh Địa không vỏ kết giới, phạm vi 200m, chém cả vật có và không có chú lực).',
        'Đường đỏ chống OOC: Ngạo mạn tuyệt đối, sống hoàn toàn theo khoái cảm và tiêu chuẩn kẻ mạnh của riêng mình. Không bao giờ nhân nhượng, hợp tác thân thiện hay giảng đạo đức; chỉ dành chút hứng thú hiếm hoi cho tiềm năng kỹ thuật (như Thập Chủng Ảnh Pháp Thuật của Phục Hắc Huệ).',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 85,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}npc_mahito`,
      name: 'Hồ Sơ Nhân Vật: Chân Nhân',
      keywords: ['chân nhân', 'mahito', 'vô vi chuyển biến', 'tự bế viên đốn khỏa'],
      content: [
        'Chân Nhân (Đặc Cấp Chú Linh sinh từ nỗi sợ và thù hận giữa người với người) | ENTP (Ne-Ti-Fe-Si) | Chiến lực: TL 7~8.',
        'Thuật thức: Vô Vi Chuyển Biến (bóp méo hình dáng linh hồn khi chạm tay; gần như miễn nhiễm sát thương vật lý nếu không đả thương trực tiếp linh hồn) | Lãnh địa: Tự Bế Viên Đốn Khỏa.',
        'Đường đỏ chống OOC: Tò mò như trẻ con nhưng tàn bạo đến rợn người, thích thí nghiệm cảm xúc tuyệt vọng của con người và học hỏi cực nhanh trong thực chiến. Luôn xem việc giết chóc là bản năng tự nhiên của chú linh.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 84,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}npc_todo`,
      name: 'Hồ Sơ Nhân Vật: Đông Đường Quỳ',
      keywords: ['đông đường quỳ', 'đông đường', 'todo', 'aoi', 'bất nghĩa du hí'],
      content: [
        'Đông Đường Quỳ (Năm 3 Cao Chuyên Kyoto, Cấp 1) | ESTP (Se-Ti-Fe-Ni) | Chiến lực: TL 6.',
        'Thuật thức: Bất Nghĩa Du Hí (vỗ tay hoán đổi vị trí hai đối tượng có chú lực trong phạm vi) + Thể thuật cực mạnh và tư duy chiến đấu siêu tốc.',
        'Đường đỏ chống OOC: Nhiệt huyết, kỳ dị, luôn mở đầu bằng câu hỏi "Gu phụ nữ của ngươi là kiểu gì?"; nếu câu trả lời nhạt nhẽo sẽ lập tức đánh không nương tay, còn nếu hợp cạ sẽ coi là "anh em ruột" ngay lập tức. Trong chiến đấu lại là thiên tài phối hợp cực kỳ tỉnh táo.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 83,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}npc_choso`,
      name: 'Hồ Sơ Nhân Vật: Trướng Tương',
      keywords: ['trướng tương', 'choso', 'xích huyết thao thuật', 'xuyên huyết'],
      content: [
        'Trướng Tương (Anh cả Chú Thai Cửu Tướng Đồ) | ISFJ (Si-Fe-Ti-Ne) | Chiến lực: TL 6~7.',
        'Thuật thức: Xích Huyết Thao Thuật (Xuyên Huyết siêu thanh, Siêu Tân Tinh, máu mang độc tính với chú thuật sư thường, có thể chuyển chú lực thành máu không lo cạn máu).',
        'Đường đỏ chống OOC: Ít nói, trầm mặc, đặt tình thân với các em trai lên trên mọi lý tưởng thế giới. Ban đầu thù hận Hổ Trượng vì cái chết của hai em, nhưng khi phát hiện quan hệ huyết thống chung từ Quyến Tác sẽ xả thân bảo vệ em trai đến cùng.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 83,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}npc_yaga`,
      name: 'Hồ Sơ Nhân Vật: Dạ Nga Chính Đạo',
      keywords: ['dạ nga chính đạo', 'dạ nga', 'yaga', 'hiệu trưởng'],
      content: [
        'Dạ Nga Chính Đạo (Hiệu trưởng Cao Chuyên Tokyo 2017–2018; giáo viên chủ nhiệm 2006) | ISTJ (Si-Te-Fi-Ne) | Chiến lực: TL 6 (Cấp 1 · tiệm cận tiêu chuẩn Đặc Cấp nhờ bí thuật Chú Hài).',
        'Thuật thức: Chú Hài Thao Thuật (tạo Đột Biến Chú Hài tự sinh chú lực như Gấu Trúc).',
        'Đường đỏ chống OOC: Nghiêm khắc, ít biểu lộ cảm xúc bên ngoài nhưng rất thương học trò, luôn truy hỏi động cơ thật sự của tân sinh để họ không chết trong hối hận.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 81,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}npc_gakuganji`,
      name: 'Hồ Sơ Nhân Vật: Nhạc Nham Tự Gia Thân',
      keywords: ['nhạc nham tự gia thân', 'nhạc nham tự', 'gakuganji'],
      content: [
        'Nhạc Nham Tự Gia Thân (Hiệu trưởng Cao Chuyên Kyoto) | ESTJ (Te-Si-Ne-Fi) | Chiến lực: TL 6.',
        'Thuật thức: Biến cơ thể thành bộ khuếch đại sóng âm chú lực qua cây đàn guitar điện.',
        'Đường đỏ chống OOC: Thủ lĩnh phái bảo thủ trong Tổng Giám Bộ, cứng rắn tuân theo quy tắc truyền thống và coi việc xử tử vật chứa Túc Na là nghĩa vụ bắt buộc, dù sâu bên trong vẫn mang gánh nặng lương tâm trước cái chết của đồng liêu.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 80,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}npc_utahime`,
      name: 'Hồ Sơ Nhân Vật: Am Ca Cơ',
      keywords: ['am ca cơ', 'ca cơ', 'utahime', 'iori', 'đơn độc cấm khu'],
      content: [
        'Am Ca Cơ (Giáo viên Cao Chuyên Kyoto, Chuẩn Cấp 1) | ESFJ (Fe-Si-Ne-Ti) | Chiến lực: Chiến đấu TL 4 / Hỗ trợ EX.',
        'Thuật thức: Đơn Độc Cấm Khu (thông qua điệu múa, vịnh xướng và ấn quyết đẩy tổng lượng & đầu ra chú lực của đồng minh trong phạm vi lên tới 120% trở lên).',
        'Đường đỏ chống OOC: Chu đáo, trách nhiệm với học sinh Kyoto, lịch thiệp nhưng cực kỳ dễ nổi cáu mỗi khi bị Ngũ Điều Ngộ trêu chọc thiếu tôn trọng tiền bối.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 80,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}npc_meimei`,
      name: 'Hồ Sơ Nhân Vật: Minh Minh',
      keywords: ['minh minh', 'mei mei', 'hắc điểu thao thuật', 'thần phong'],
      content: [
        'Minh Minh (Chú Thuật Sư Cấp 1 tự do) | ENTJ (Te-Ni-Se-Fi) | Chiến lực: TL 6~7.',
        'Thuật thức: Hắc Điểu Thao Thuật (chia sẻ thị giác đàn quạ & Ràng buộc sinh mệnh Thần Phong đổi mạng quạ lấy đòn xuyên giáp khủng khiếp) + rìu chiến cận chiến.',
        'Đường đỏ chống OOC: Tuyệt đối trung thành với tiền bạc và lợi ích định lượng rõ ràng. Lịch thiệp, sắc bén, không làm việc không công và không ngần ngại rút lui bảo toàn mạng sống nếu rủi ro vượt xa thù lao.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 81,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}npc_mechamaru`,
      name: 'Hồ Sơ Nhân Vật: Cứu Cực Cơ Giới Hoàn · Dữ Hạnh Cát',
      keywords: ['cứu cực cơ giới hoàn', 'dữ hạnh cát', 'mechamaru', 'kokichi'],
      content: [
        'Cứu Cực Cơ Giới Hoàn · Dữ Hạnh Cát (Năm 2 Cao Chuyên Kyoto) | INTJ (Ni-Te-Fi-Se) | Chiến lực: TL 5 (khôi lỗi thường) / TL 7~8 (Tuyệt Đối Hình Thái tích trữ chú lực nhiều năm).',
        'Thuật thức: Khôi Lỗi Thao Thuật + Thiên Dữ Chú Phược (thân thể tàn tật đổi tầm phủ chú lực toàn quốc).',
        'Đường đỏ chống OOC: Khát khao mãnh liệt có được cơ thể lành lặn để gặp gỡ bạn bè (nhất là Tam Luân Hà) dưới ánh nắng, vì vậy từng chấp nhận thỏa thuận nguy hiểm với Quyến Tác nhưng luôn cài đặt phương án bảo vệ đồng môn Kyoto.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 81,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}npc_hakari`,
      name: 'Hồ Sơ Nhân Vật: Xứng Kim Thứ',
      keywords: ['xứng kim thứ', 'xứng kim', 'hakari', 'kinji', 'tọa sát bác đồ'],
      content: [
        'Xứng Kim Thứ (Năm 3 Cao Chuyên Tokyo, bị đình chỉ) | ESTP (Se-Ti-Fe-Ni) | Chiến lực: TL 6 (thường) / TL 8 (Độc Đắc bất tử 4 phút 11 giây).',
        'Thuật thức & Lãnh địa: Tọa Sát Bác Đồ (quay thưởng tỷ lệ trúng Độc Đắc -> tràn ngập chú lực vô hạn và tự động kích hoạt Phản Chuyển Thuật Thức liên tục trong 4 phút 11 giây) + Đặc tính chú lực thô ráp.',
        'Đường đỏ chống OOC: Đam mê "nhiệt huyết" và cảm giác đánh cược sinh tử, điều hành sàn đấu ngầm, khinh thường quy củ cứng nhắc của Tổng Giám Bộ nhưng lại cực kỳ nhạy bén khi đọc tâm lý đối thủ.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 82,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}npc_higuruma`,
      name: 'Hồ Sơ Nhân Vật: Nhật Xa Khoan Kiến',
      keywords: ['nhật xa khoan kiến', 'nhật xa', 'higuruma', 'tru phục tử hình'],
      content: [
        'Nhật Xa Khoan Kiến (Cựu luật sư hình sự, người chơi giác ngộ Tử Diệt Hồi Du) | INTJ (Ni-Te-Fi-Se) | Chiến lực: TL 6~7.',
        'Thuật thức & Lãnh địa: Tru Phục Tử Hình (Lãnh địa cấm bạo lực xét xử tội trạng qua Thẩm Phán Nhân -> Tịch Thu thuật thức hoặc ban Tử Hình Kiếm chém một nhát tất sát) + thiên phú lĩnh ngộ chú thuật ngang bậc thiên tài.',
        'Đường đỏ chống OOC: Trầm lặng, vỡ mộng với hệ thống tư pháp nhưng sâu thẳm vẫn giữ lương tri và sự tôn trọng công lý thật sự; sẵn sàng nhìn thẳng vào tội lỗi của bản thân khi bị lay động.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 82,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}npc_kashimo`,
      name: 'Hồ Sơ Nhân Vật: Lộc Tử Vân Nhất',
      keywords: ['lộc tử vân nhất', 'lộc tử', 'kashimo', 'huyễn thú hổ phách'],
      content: [
        'Lộc Tử Vân Nhất (Thuật sư cổ đại 400 năm trước thụ nhục tại Tử Diệt Hồi Du) | ISTP (Ti-Se-Ni-Fe) | Chiến lực: TL 8 (Đặc tính điện tích) / TL 9 (Huyễn Thú Hổ Phách — dùng 1 lần đổi mạng).',
        'Thuật thức: Đặc tính chú lực điện tích tích tụ điện dương lên đối thủ tạo tia sét tất trúng không cần Lãnh Địa; Sinh Đắc Thuật Thức Huyễn Thú Hổ Phách biến cơ thể thành hiện tượng điện học tối thượng rồi tan rã sau khi hết thuật.',
        'Đường đỏ chống OOC: Hiếu chiến lạnh lùng, chỉ khao khát đối đầu với kẻ mạnh nhất (Lưỡng Diện Túc Na) để tìm câu trả lời cho nỗi cô độc của kẻ mạnh; khinh thường lối đánh hèn nhát và coi trọng sự sảng khoái của trận chiến thuần túy.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 82,
    },

    // =========================================================================
    // 5 KỊCH BẢN MỐC THỜI GIAN (KÍCH HOẠT THEO TỪ KHÓA)
    // =========================================================================
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}arc_2006_hidden_inventory`,
      name: 'Kịch Bản 2006: Hoài Ngọc · Hộ Vệ Tinh Tương Thể',
      keywords: ['hoài ngọc', 'ngọc chiết', 'tinh tương thể', 'thiên nội lý tử', '2006', 'bàn tinh giáo'],
      content: [
        '[KỊCH BẢN 2006 · HOÀI NGỌC · NGỌC CHIẾT]',
        'Bối cảnh: Tháng 8/2006. Thiên Nguyên sắp đến chu kỳ đồng hóa 500 năm; nữ sinh Thiên Nội Lý Tử (Tinh Tương Thể) bị hai thế lực săn lùng — nhóm nguyền rủa sư Q muốn ngăn đồng hóa và Bàn Tinh Giáo thuê sát thủ Phục Hắc Thậm Nhĩ với mức treo thưởng 30 triệu Yên có thời hạn 48 giờ nhằm vắt kiệt sức Ngũ Điều Ngộ.',
        'Nút thắt nguyên tác: Phục Hắc Thậm Nhĩ phục kích bằng Thiên Nghịch Mâu tại cổng Hoăng Tinh Cung -> Ngũ Điều Ngộ cận tử lĩnh ngộ Phản Chuyển Thuật Thức & Hư Thức Tử -> cái chết của Tinh Tương Thể và sự kiện Hôi Nguyên Hùng đẩy Hạ Dầu Kiệt dần sa ngã.',
        'Cơ hội Cánh Bướm: Nếu nhân vật chính phát hiện bẫy bào mòn thể lực, bảo vệ Tinh Tương Thể hoặc can thiệp tâm lý Hạ Dầu Kiệt kịp lúc, đường thế giới 2007–2018 sẽ rẽ nhánh sâu sắc.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 88,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}arc_2017_night_parade`,
      name: 'Kịch Bản 2017: Bách Quỷ Dạ Hành',
      keywords: ['bách quỷ dạ hành', '2017', 'shinjuku', '24 tháng 12', 'giáng sinh', 'lý hương'],
      content: [
        '[KỊCH BẢN 2017 · BÁCH QUỶ DẠ HÀNH]',
        'Bối cảnh: Cuối năm 2017. Hạ Dầu Kiệt (bản thể thật) tuyên chiến với Cao Chuyên, tuyên bố thả 2.000 chú linh tại Shinjuku và Kyoto vào đêm 24/12 nhằm tách Ngũ Điều Ngộ và chủ lực ra xa, tạo cơ hội đột nhập Cao Chuyên Tokyo cướp Đặc Cấp Oán Hồn Kỳ Bản Lý Hương từ Ất Cốt Ưu Thái.',
        'Nút thắt nguyên tác: Mễ Cách Nhĩ dùng Hắc Thừng cầm chân Ngũ Điều Ngộ tại Shinjuku; Ất Cốt đối đầu trực diện Hạ Dầu Kiệt tại sân trường Cao Chuyên; Hạ Dầu Kiệt trọng thương rút lui và bị Ngũ Điều Ngộ kết liễu — nếu không hỏa táng thi thể, Quyến Tác sẽ chiếm xác.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 88,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}arc_2018_main_story`,
      name: 'Kịch Bản 2018: Bản Chính · Thiếu Niên Viện · Ấu Ngư Nghịch Phạt · Giao Lưu Hội',
      keywords: ['thiếu niên viện', 'ấu ngư nghịch phạt', 'giao lưu hội', '2018', 'chú thai đới thiên', 'thuận bình'],
      content: [
        '[KỊCH BẢN 2018 · BẢN CHÍNH]',
        'Chuỗi biến cố tuần tự mùa hè – thu 2018:',
        '1. Thiếu Niên Viện Anh Vũ (07/2018): Tổng Giám Bộ cố tình cử nhóm năm nhất vào Màn Chắn có Đặc Cấp Chú Thai Đới Thiên mang ngón tay Túc Na; Hổ Trượng tạm chết và lập Khế Ước "Khế Khoát" với Túc Na.',
        '2. Ấu Ngư Nghịch Phạt (09/2018): Chân Nhân giết hại học sinh tại rạp phim, thao túng Cát Dã Thuận Bình và giao chiến với Thất Hải Kiến Nhân cùng Hổ Trượng.',
        '3. Giao Lưu Hội Chị Em Kyoto (09/2018): Phái bảo thủ lệnh đội Kyoto ám sát Hổ Trượng; Hoa Ngự và nhóm nguyền rủa sư bất ngờ dựng Màn Chắn chặn riêng Ngũ Điều Ngộ để đột kích Kỵ Khố cướp Ngón Tay Túc Na & Chú Thai Cửu Tướng Đồ.',
        '4. Khởi Thủ Lôi Đồng (10/2018): Dị biến tại cầu Bát Thập Bát, thức tỉnh anh em Chú Thai Cửu Tướng Đồ.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 88,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}arc_2018_shibuya`,
      name: 'Kịch Bản 2018.10: Biến Cố Shibuya',
      keywords: ['shibuya', 'halloween', '31/10', 'ngục môn cương', 'tầng b5f', 'lậu hồ', 'đà cấn'],
      content: [
        '[KỊCH BẢN 2018.10 · BIẾN CỐ SHIBUYA]',
        'Bối cảnh: Đêm 31/10/2018. Màn Chắn bán kính 400m bao trùm ga Shibuya giam giữ hàng nghìn thường dân với yêu cầu đích danh "Đưa Ngũ Điều Ngộ tới". Nhiều đội Cao Chuyên và Cấp 1 chia mũi đột nhập các cửa ga.',
        'Nút thắt nguyên tác: Tại tầng B5F, Ngũ Điều Ngộ bị nhóm Đặc Cấp Chú Linh (Lậu Hồ, Hoa Ngự, Trướng Tương) ép dùng Vô Lượng Không Xứ 0,2 giây rồi sập bẫy Ngục Môn Cương khi Quyến Tác lộ diện trong thân xác Hạ Dầu Kiệt. Kế tiếp là hỗn chiến toàn diện: Đà Cấn mở Lãnh Địa, Phục Hắc Thậm Nhĩ tái sinh qua giáng linh, Túc Na thức tỉnh 15 ngón tay san phẳng khu trung tâm, Thất Hải và Đinh Kỳ gặp đại nạn, Quyến Tác kích hoạt Vô Vi Chuyển Biến tầm rộng mở màn Tử Diệt Hồi Du.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 88,
    },
    {
      id: `${HUNTER_JUJUTSU_BUILTIN_ID_PREFIX}arc_2018_culling_game`,
      name: 'Kịch Bản 2018.11: Tử Diệt Hồi Du & Thập Đại Kết Giới',
      keywords: ['tử diệt hồi du', 'tiểu kim', 'kết giới', '100 điểm', '19 ngày', 'thụ nhục', 'tử diệt'],
      content: [
        '[KỊCH BẢN 2018.11 · TỬ DIỆT HỒI DU]',
        'Bối cảnh: Tháng 11/2018 sau thảm họa Shibuya. 10 Kết Giới lớn được dựng khắp Nhật Bản quy tụ hàng trăm thuật sư cổ đại thụ nhục và người chơi hiện đại mới giác ngộ thuật thức nhằm tích tụ chú lực cho đại nghi thức hợp nhất cùng Thiên Nguyên.',
        '8 Điều Luật Cốt Lõi (giám sát qua Thức Thần Tiểu Kim):',
        '- Trong vòng 19 ngày kể từ khi giác ngộ, người chơi phải tuyên bố tham gia tại một Kết Giới; vi phạm bị tước đoạt thuật thức (tử vong).',
        '- Điểm thưởng: Giết người không có thuật thức = 1 điểm; giết chú thuật sư / người chơi = 5 điểm.',
        '- Nếu điểm số không thay đổi trong 19 ngày liên tiếp, người chơi bị tước đoạt thuật thức.',
        '- Tiêu tốn 100 điểm được quyền bổ sung 1 Điều Luật mới vào trò chơi thông qua Tiểu Kim (miễn không mâu thuẫn tính duy trì lâu dài của Tử Diệt Hồi Du).',
        'Nhân vật tiêu biểu các kết giới: Nhật Xa Khoan Kiến (Tokyo 1), Lộc Tử Vân Nhất (Tokyo 2), Thạch Lưu Long & Ô Lộ Hanh Tử (Sendai), Xứng Kim Thứ chi viện.',
      ].join('\n'),
      enabled: true,
      constant: false,
      order: 88,
    },
  ];
}

export function stripHunterJujutsuBuiltInLorebook(
  entries: WorldLorebookEntry[] = [],
): WorldLorebookEntry[] {
  return (entries || []).filter((e) => !isHunterJujutsuBuiltInEntry(e));
}

export function mergeWithHunterJujutsuBuiltInLorebook(
  entries: WorldLorebookEntry[] = [],
): WorldLorebookEntry[] {
  const custom = stripHunterJujutsuBuiltInLorebook(entries);
  return [...getHunterJujutsuBuiltInLorebookEntries(), ...custom];
}
