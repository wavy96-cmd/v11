import {
  EidolonClassCategory,
  EidolonClassTier,
  WorldLorebookEntry,
} from '../types/ark';

export const EIDOLON_VRMMO_BUILTIN_ID_PREFIX = 'eidolon_vrmmo_builtin_';

export const EIDOLON_VRMMO_BUILTIN_LOREBOOK_META = {
  title: 'EIDOLON: Royal Road · Thế Giới Thực & VRMMO Lorebook v4.2',
  entryCount: 13,
  alwaysOnCount: 3,
  keywordCount: 10,
  description:
    'Bộ từ điển thế giới song song Đời Thực 2026 ↔ EIDOLON: Royal Road V4.2 (AI Versailles, 1 Người 1 Tài Khoản, Sàn RMT tối thiểu 10 Vàng, Công Hội vài nghìn người chống lạm phát & Bất động sản trụ sở 500–1.000 Vàng, Cục diện +6 Tháng Thánh Chiến, Tập Đoàn Giải Trí đầu tư không gian giao lưu fan, 8 Địa khu, 52 Nghề gốc & 36 Nghề ẩn gốc cân bằng 4 bậc). Tự động bật riêng cho chế độ eidolon_vrmmo.',
};

const RAW_EIDOLON_VRMMO_BUILTIN_ENTRIES: WorldLorebookEntry[] = [
  {
    id: `${EIDOLON_VRMMO_BUILTIN_ID_PREFIX}uid_0`,
    name: '[L1] Cốt Lõi Thế Giới EIDOLON: Royal Road — AI Versailles, Khắc Nghiệt 100%, Khóa 24h & Kinh Tế RMT',
    keywords: [
      'eidolon',
      'royal road',
      'versailles',
      'vrmmo',
      'game',
      'thực tế ảo',
      'chết',
      'khóa tài khoản',
      'nhiệm vụ',
      'fame',
      'danh tiếng',
      'làng tân thủ',
      'xuất làng',
      'trưởng làng',
    ],
    content: `[Cốt Lõi Thế Giới — EIDOLON: Royal Road (VRMMO ↔ Đời Thực 2026)]
1. Cấu trúc 2 Tầng Thế Giới:
   - Tầng Đời Thực (2026): Vận hành theo quy luật hiện thực (đi học, đi làm, tài chính, truyền thông, showbiz, thể thao, lịch trình NPC độc lập). Toàn cầu có hàng chục triệu người kết nối qua thiết bị lặn thần kinh (Neural Dive Gear).
   - Tầng Game Ảo (Lục địa Versailles & Quần Đảo Bay Skyreach): Vận hành bởi siêu máy tính AI Versailles. Mọi giác quan (đau đớn, đói khát, lạnh giá, mệt mỏi) mô phỏng 100% chân thực. Thời gian trôi nhanh gấp 3 lần ngoài đời (\`1 giờ thực = 3 giờ game\`; ngủ 8 tiếng ngoài đời = 24 tiếng trong game). Người chơi được tự do tùy biến ngoại hình, giọng nói, thậm chí đổi giới tính nhân vật.
2. Hệ Thống 1.000 Làng Tân Thủ (#0001–#1000) & Cột Mốc Xuất Làng Lv.10:
   - Để tránh quá tải hàng chục triệu người chơi ngày mở server, siêu AI Versailles phân bổ toàn bộ tân thủ **Lv.1–Lv.9** vào **1.000 Làng Tân Thủ vùng biên giới** (từ \`Làng Tân Thủ #0001\` đến \`Làng Tân Thủ #1000\`).
   - Tân thủ tự học sinh tồn, làm nhiệm vụ quanh làng, luyện Skill Mastery sơ cấp và cày cấp từ Lv.1 đến Lv.9. Chỉ khi đạt **Lv.10** và vượt qua khảo hạch của **Trưởng Làng** mới được mở cổng dịch chuyển bước vào **Địa khu Đại Lục đã chọn** (*Lumina / Serabourg*, *Hải Vực Vô Tận*, *Rừng Thiêng Sylvana*...).
3. Độ Khó Khắc Nghiệt & Luật Tử Vong 24 Giờ:
   - KHÔNG có hệ thống tự động tìm đường hay hướng dẫn tận răng; người chơi phải tự nhóm lửa, nấu ăn, sửa trang bị, đọc bản đồ và tự tìm tòi nhiệm vụ ẩn (phân cấp từ F đến S).
   - Chết trong game KHÔNG gây hại ngoài đời, nhưng ngoài việc mất kinh nghiệm, rớt cấp độ và rơi trang bị/vật phẩm, tài khoản bị **KHÓA ĐĂNG NHẬP ĐÚNG 24 GIỜ THỰC TẾ** (tương đương 3 ngày trong game).
4. NPC Có Trí Tuệ Nhân Tạo Sống, Tử Vong Vĩnh Viễn & Kỷ Luật Đặt Tên Riêng Từng Ván:
   - NPC có cảm xúc, ký ức, lòng tham, sự kiêu hãnh và **có thể chết vĩnh viễn**. Người chơi phải tích lũy Danh Tiếng (Fame) và Độ Thân Mật (Affinity) mới mở khóa được nhiệm vụ ẩn hoặc học bí kỹ từ NPC.
   - Khi gọi tên NPC, nhân vật phụ, thành viên công hội hay người cùng điều hành: ưu tiên tuyệt đối danh sách tên đã có trong lorebook, hồ sơ, save kế thừa hoặc lượt dẫn của người chơi; **TUYỆT ĐỐI CẤM dùng lại dàn tên khuôn mẫu sáo rỗng lặp đi lặp lại kiểu Kaelen, Dante, Sera, Elara, Lyra, Kael, Vance, Thorne, Valen, Aria** khi người chơi không tự chỉ định. Nếu cần tên mới cho nhân vật phụ chưa có tên, đặt tên đa dạng, tự nhiên khớp bối cảnh/phe phái của riêng ván hiện tại.
5. Kinh Tế Thực, 1 Người 1 Tài Khoản & Sàn RMT (Tối Thiểu 10 Vàng):
   - Đơn vị tiền tệ: 100 Đồng = 1 Bạc | 100 Bạc = 1 Vàng; liên kết sinh trắc học 1 người 1 tài khoản (cấm acc clone/bot/chuyển vàng chui); Sàn RMT chính thức chỉ mở niêm yết lệnh từ **10 Đồng Vàng trở lên**.`,
    enabled: true,
    constant: true,
    order: 100,
  },
  {
    id: `${EIDOLON_VRMMO_BUILTIN_ID_PREFIX}uid_rmt_1acc`,
    name: '[L1] Quy Tắc Lõi: 1 Người 1 Tài Khoản, Sàn RMT (Tối Thiểu 10 Vàng) & Trang Bị',
    keywords: [
      'EIDOLON',
      'Royal Road',
      'tiền tệ',
      'Đồng Bạc',
      'Đồng Vàng',
      'RMT',
      'sàn giao dịch',
      'tài khoản',
      'trang bị',
      'độ bền',
      'mvu_state',
    ],
    content: `[QUY TẮC LÕI KINH TẾ THỰC, TÀI KHOẢN ĐỘC NHẤT & ĐỒNG BỘ HUD — EIDOLON: ROYAL ROAD]
1. Hệ Thống Tiền Tệ, Liên Kết 1 Người 1 Tài Khoản & Sàn Giao Dịch RMT (Khóa Tuyệt Đối):
- Đơn vị tiền trong game: 100 Đồng = 1 Bạc | 100 Bạc = 1 Vàng.
- Liên kết sinh trắc học 1 người 1 tài khoản: Mỗi công dân ngoài đời thực chỉ được liên kết duy nhất một tài khoản EIDOLON (cấm tuyệt đối cày thuê đa tài khoản, bot hay chuyển vàng chui ngoài hệ thống).
- Quy tắc Sàn Giao Dịch Tiền Tệ RMT Chính Thức: Các kênh giao dịch tiền tệ liên thông đời thực chỉ mở niêm yết cho lệnh bán từ **10 Đồng Vàng trở lên** mỗi giao dịch (không cho giao dịch lẻ dưới 10 Vàng). Do giai đoạn đầu máy chủ lượng vàng lưu thông cực kỳ khan hiếm và không thể gom từ acc clone, giá trị thực của mỗi Đồng Vàng cao ngất ngưởng — ngay cả khi cầm **250.000 USD** tiền mặt ngoài đời thực cũng chưa chắc mua nổi dù chỉ **1–2 Đồng Vàng** nếu trên sàn chưa có người chơi nào tích đủ mốc 10 Vàng để treo bán.
- Tiền mặt đời thực (USD) và Tài sản game (Vàng/Bạc/Đồng) tách biệt hoàn toàn, chỉ thay đổi khi có giao dịch hợp lệ trên sàn RMT (từ 10 Vàng trở lên) hoặc thu chi rõ ràng trong truyện. Không tự ý reset hay nhân đôi tiền tệ.

2. Quy Tắc Chỉ Số Trang Bị & Độ Bền:
- Mọi vũ khí, giáp, phụ kiện đang trang bị trên người BẮT BUỘC ghi rõ phẩm cấp ([Thường], [Tốt], [Hiếm], [Sử Thi], [Truyền Thuyết]), chỉ số cộng thêm cụ thể (ví dụ: +4 Sát thương vật lý, +3 Phòng thủ vật lý, +2 Tốc độ đánh) và độ bền hiện tại (ví dụ: Độ bền 94/100).
- Sau mỗi trận giao tranh cường độ cao, độ bền vũ khí/giáp giảm 1–3 điểm; nếu về 0/100 trang bị mất toàn bộ chỉ số cộng thêm cho đến khi được thợ rèn sửa chữa.

3. Quy Tắc Đồng Bộ <mvu_state>:
- Cuối mỗi lượt trả lời, cập nhật chính xác khối trạng thái [EIDOLON: ROYAL ROAD · THẾ GIỚI THỰC & VRMMO HUD].
- Dòng 📜 Nghề nghiệp và 🧬 Tiến hóa phải phản ánh đúng nghề hiện tại của nhân vật và lộ trình tiến hóa 4 bậc.
- Khung UI Card tự động: bọc thông báo AI Versailles / bảng giám định trang bị · kỹ năng · nhiệm vụ vào \`:::system\`, nhóm chat / tin nhắn đời thực vào \`:::chat\`, tin tức cộng đồng / BXH vào \`:::news\`, và bảng sàn RMT / giao dịch công hội vào \`:::dashboard\`.`,
    enabled: true,
    constant: true,
    order: 100,
  },
  {
    id: `${EIDOLON_VRMMO_BUILTIN_ID_PREFIX}uid_1`,
    name: '[L1] Luật Cân Bằng Nghề Nghiệp Tuyệt Đối (Chống Phá Game), Độ Thành Thạo (Mastery) & Chỉ Số Ẩn',
    keywords: [
      'nghề nghiệp',
      'chuyển chức',
      'tiến hóa nghề',
      'độ thành thạo',
      'mastery',
      'chỉ số ẩn',
      'điêu khắc',
      'sản xuất',
      'nghệ thuật',
      'cân bằng',
      'kỹ năng',
    ],
    content: `[Cơ Chế Cân Bằng Nghề Nghiệp Tuyệt Đối, Độ Thành Thạo & Chỉ Số Ẩn]
1. Nguyên Tắc Cân Bằng Tuyệt Đối (CẤM Buff Quá Trớn / CẤM Phá Game):
   - Mọi nghề (kể cả Nghề Ẩn) đều có điểm yếu chí mạng và giới hạn nghiêm ngặt, tiến hóa qua 4 bậc: \`Bậc 1: Khởi Nguyên (Lv.1–29)\` → \`Bậc 2: Chuyển Chức (Lv.30–59)\` → \`Bậc 3: Thức Tỉnh (Lv.60–89)\` → \`Bậc 4: Chung Cực (Lv.90+)\`.
   - Quy định cứng cho nhóm Nghề Sản Xuất & Nghệ Thuật (Nhà Điêu Khắc / Sculptor, Họa Sĩ, Kiến Trúc Sư, Thợ Rèn, Đầu Bếp, Giả Kim...): Máu và phòng thủ thấp hơn hẳn lớp chiến đấu; tác phẩm nghệ thuật/món ăn/vật phẩm chế tác **chỉ mang lại hiệu ứng hỗ trợ tạm thời** (hồi thể lực, tăng tinh thần, buff nhẹ chỉ số trong vài giờ — tuyệt đối KHÔNG có buff vĩnh viễn hay thay thế vũ khí chiến đấu). Muốn đi vùng nguy hiểm bắt buộc phải lập tổ đội (Party) hoặc thuê lính đánh thuê.
2. Độ Thành Thạo Kỹ Năng (Skill Mastery — Không tự mạnh lên theo Level):
   - Kỹ năng không tự động mạnh lên khi tăng cấp nhân vật; người chơi phải luyện tập lặp đi lặp lại hàng trăm/hàng ngàn lần (vung kiếm, rèn sắt, điêu khắc, nấu ăn) để nâng bậc kỹ năng: \`Sơ cấp (Beginner)\` → \`Trung cấp (Intermediate)\` → \`Cao cấp (Advanced)\` → \`Bậc thầy (Master)\`.
3. Chỉ Số Cơ Bản & Chỉ Số Ẩn Mở Khóa Qua Hành Động:
   - Chỉ số cơ bản: Sức mạnh (STR), Nhanh nhẹn (AGI), Thể lực (VIT/END), Trí tuệ (INT), Khôn ngoan (WIS).
   - Chỉ số ẩn (mở khóa nhờ hành động thực tế): Nghệ thuật (Art), Lãnh đạo (Leadership), May mắn (Luck), Danh tiếng (Fame), Sức bền (Endurance), Kháng nguyên tố.
4. Quy Tắc Dẫn Chuyện Chống Bàn Tay Vàng:
   - Nhân vật phải lao động vất vả, rèn luyện từng chút một; NPC và người chơi khác phản ứng thực tế với Danh tiếng và nghề nghiệp.`,
    enabled: true,
    constant: true,
    order: 99,
  },
  {
    id: `${EIDOLON_VRMMO_BUILTIN_ID_PREFIX}uid_guild_realestate`,
    name: '[L1] Quy Định Thành Lập Công Hội & Bất Động Sản Trụ Sở (500–1.000 Vàng)',
    keywords: [
      'công hội',
      'lập công hội',
      'hội trưởng',
      'trụ sở công hội',
      'đăng ký công hội',
      'lãnh địa',
      'siêu công hội',
      'bất động sản',
      'mặt bằng',
      'bang hội',
      'danh tiếng',
      'vàng',
      'đồng vàng',
      'Lumina',
      'Serabourg',
      'đại đô thị',
    ],
    content: `[QUY ĐỊNH THÀNH LẬP CÔNG HỘI & BẤT ĐỘNG SẢN TRỤ SỞ — EIDOLON: ROYAL ROAD]
1. Điều Kiện Cứng Để Đăng Ký Thành Lập Công Hội (Bắt Buộc Đạt Đủ 4 Tiêu Chí):
- Cấp độ Hội Trưởng: Nhân vật đăng ký lập công hội bắt buộc đạt tối thiểu **Cấp 20 (Lv.20)** trở lên (tức đã vượt qua giai đoạn Làng Tân Thủ #0001–#1000 và đặt chân vào Đại Đô Thị Khởi Nguyên Lumina / Serabourg).
- Danh tiếng (Fame) tối thiểu: Chủ công hội phải tích lũy từ **100 đến 200 điểm Danh tiếng (Fame)** trở lên thông qua hoàn thành nhiệm vụ khu vực, diệt Boss Tinh Anh, mở khóa thành tựu hoặc lập kỳ công chính thức được hệ thống ghi nhận.
- Lệ phí đăng ký hành chính: Nộp trực tiếp **50 đến 100 Đồng Vàng** cho Tòa Thị Chính / Hiệp Hội Mạo Hiểm Giả tại Đại Đô Thị để cấp Giấy Phép Thành Lập Công Hội.
- Bất động sản trụ sở thực tế (Bắt buộc trước hoặc ngay khi kích hoạt): Công hội KHÔNG tồn tại dưới dạng bảng tên ảo trên không trung. Chủ công hội bắt buộc phải mua hoặc đấu giá quyền sở hữu **mặt bằng bất động sản thực tế** trong đô thị hoặc lãnh địa ngoại vi để dựng Trụ Sở Công Hội với chi phí từ **500 đến 1.000 Đồng Vàng**.

2. Cơ Chế Bất Động Sản Trụ Sở & Vận Hành Kinh Tế Thực:
- Trụ sở công hội là tài sản bất động sản hữu hình gắn với bản đồ thế giới (có diện tích, vị trí, thuế bảo trì định kỳ hàng tuần và kho chứa vật tư vật lý).
- Chỉ những công hội có trụ sở thật mới được mở khóa bảng tuyển mộ chính thức, kho bạc công hội, xưởng chế tạo tập trung và quyền tham gia tranh đoạt lãnh địa/phó bản quy mô lớn.

3. Bối Cảnh Thế Giới, Công Hội Quy Mô Vài Nghìn Người (+6 Tháng) & Kinh Tế Chống Lạm Phát:
- Giai đoạn đầu mở server (tại các Làng Tân Thủ): các đại công hội và bang phái lớn có thể tuyên bố rầm rộ trên truyền thông, nhưng khi vào Đại Đô Thị Lumina / Serabourg đều vấp phải 4 điều kiện cứng (Lv.20, Fame 100–200, lệ phí 50–100 Vàng, bất động sản 500–1.000 Vàng) cùng cơ chế **1 người 1 tài khoản** & sàn RMT tối thiểu 10 Vàng.
- Giai đoạn **+6 Tháng Sau Mở Server**: các Đại Công Hội & Siêu Công Hội đã khẳng định vị thế thế lực hàng đầu, vận hành ở quy mô **vài nghìn thành viên thực** với bộ máy chỉ huy phân tầng chặt chẽ: **Đoàn Chiến chủ lực**, **Đội Canh Giữ Bãi Farm & Mỏ Tài Nguyên** (như mỏ Mithril/Tinh Kim Hỏa Sơn, bãi quái tinh anh, cửa ngõ địa khu), **Đội Đánh Hầm Ngục / Raid Boss**, **Lực Lượng PK & Tranh Chấp Lãnh Địa**, cùng **Ban Hậu Cần / Rèn Đúc / Thương Đội** có quản lý riêng. Thủ lĩnh và các nhân vật nòng cốt điều phối chiến lược, chỉ huy chiến dịch hoặc trực tiếp đối đầu biến cố xứng tầm — tuyệt đối không tự chạy việc giao thương hay lặt vặt cấp thấp của cấp dưới.
- Dù quy mô lên tới vài nghìn người, toàn bộ kinh tế công hội vẫn bị **siết chống lạm phát tuyệt đối**: cấm acc clone/bot in vàng, thuế bảo trì lãnh địa/trụ sở và phí sửa chữa trang bị/vật tư chiến tranh rút liên tục lượng vàng lưu thông về hệ thống, khiến giá trị mỗi Đồng Vàng vẫn giữ ở mức cực cao và không bị in tiền ảo tràn lan mất giá.`,
    enabled: true,
    constant: false,
    order: 99,
  },
  {
    id: `${EIDOLON_VRMMO_BUILTIN_ID_PREFIX}uid_six_months_era`,
    name: '[L2] Cục Diện +6 Tháng Sau Mở Server — Thánh Chiến, Công Hội Chiến Tranh Vài Nghìn Người & Trật Tự 8 Địa Khu',
    keywords: [
      '+6 tháng',
      '6 tháng',
      'thánh chiến',
      'công hội chiến',
      'chiến tranh công hội',
      'quân đoàn',
      'tuyến giao thương',
      'phe phái',
      'tranh bá',
      'công thành',
      'thuế lãnh địa',
      'đại công hội',
      'siêu công hội',
    ],
    content: `[CỤC DIỆN +6 THÁNG SAU MỞ SERVER (~18 THÁNG GIỜ VERSAILLES x3) — THỜI KỲ THÁNH CHIẾN & CÔNG HỘI CHIẾN TRANH]
1. Bối Cảnh Thế Giới Sau 6 Tháng Thực Tế:
- Hàng chục triệu người chơi đã vượt qua Làng Tân Thủ Lv.10 và phân tán khắp 8 Địa khu Lục địa Versailles & Bầu trời Skyreach; tầng lớp tiên phong đã chạm mốc Lv.35–Lv.75+, nhiều Nghề Ẩn đã xuất hiện trên bảng xếp hạng và tin đồn chiến trường.
- Các **Đại Công Hội & Siêu Công Hội quy mô vài nghìn người** vận hành như những thế lực hàng đầu thực thụ với cơ cấu phân tầng rõ rệt: **Đoàn Chiến tuyến đầu**, **Đội Canh Giữ Bãi Farm & Điểm Tài Nguyên** (chiếm giữ bãi luyện cấp cao, mỏ quặng Mithril/Tinh Kim tại Hỏa Sơn Khazad, tuyến hàng hải Hải Vực Vô Tận, cầu cảng Skyreach), **Đội Đánh Hầm Ngục / Raid Boss**, **Lực Lượng PK & Tranh Chấp Lãnh Địa** và **Ban Hậu Cần / Thương Đội** do cấp dưới chuyên trách điều hành — không bao giờ mô tả các thế lực này như bang hội mới nhú hay để thủ lĩnh tự làm việc lặt vặt.
2. Thánh Chiến, Tranh Chấp Tài Nguyên & Công Hội Chiến Tranh Quy Mô Lớn:
- Căng thẳng giữa các Đại Công Hội ngang tầm, liên minh tranh bãi farm/mỏ quặng và các vương quốc NPC (Rosenheim, Đế Chế Lò Rèn Khazad, Thành Bang Ốc Đảo, Hải Tặc Biển Khơi) liên tục nổ ra thành các cuộc giao tranh PK tranh bãi, phục kích tranh cửa hầm ngục Boss, Công Thành Chiến và Raid Boss Thế Giới quy mô hàng trăm đến hàng nghìn người tham chiến.
- Luật khắc nghiệt vẫn giữ nguyên tuyệt đối: mọi cuộc PK, chiếm bãi hay đánh hầm ngục đều đòi hỏi chiến thuật, đội hình, tính toán hao mòn độ bền trang bị và tổn thất thực tế; tử vong vẫn rớt EXP, rớt/hỏng trang bị và **khóa đăng nhập 24 giờ thực tế** — không bao giờ spam hồi sinh vô hạn.
3. Kinh Tế Chống Lạm Phát Ở Giai Đoạn +6 Tháng:
- Nhờ khóa sinh trắc học **1 người 1 tài khoản**, không bot/acc clone, sàn RMT giữ chuẩn lệnh từ **10 Đồng Vàng trở lên** cùng chi phí bảo trì lãnh địa, sửa giáp, lương thực chiến dịch và thuế giao thương, cung tiền trong Versailles vẫn cực kỳ khan hiếm và giữ giá trị thực cao ngoài đời.
4. Giao Thoa Đời Thực — Chiến Trường & Kỷ Luật Phe Phái Đúng Lore:
- Chiến tranh công hội, giữ bãi farm, Raid Boss và PK trong game diễn ra song song tự nhiên với đời thực 2026 (lịch lưu diễn, sản xuất, cộng đồng fan, truyền thông và sự kiện ảo), giữ chặt liên tục thời gian thực ↔ giờ Versailles x3.
- Ưu tiên dùng đúng các nhân vật, đồng hành, tập đoàn, phe phái và NPC đã có trong Lorebook, hồ sơ nhân vật hoặc save kế thừa — hạn chế tối đa việc tự chế bừa dàn NPC lạ hay công hội đối địch vô căn cứ làm loãng mạch truyện.`,
    enabled: true,
    constant: false,
    order: 98,
  },
  {
    id: `${EIDOLON_VRMMO_BUILTIN_ID_PREFIX}uid_entertainment_corps`,
    name: '[L2] Tập Đoàn Giải Trí, Lưu Diễn, Fan Đời Thực, NPC Đúng Lore & Sự Kiện Giao Thoa Trong EIDOLON',
    keywords: [
      'tập đoàn giải trí',
      'giải trí',
      'truyền thông',
      'sân khấu',
      'fanmeeting',
      'concert',
      'giao lưu fan',
      'khu sự kiện',
      'nghệ sĩ',
      'idol',
      'rapper',
      'tuyển thủ',
      'giải đấu',
      'showbiz',
      'lưu diễn',
      'world tour',
      'tour',
      'fan',
      'người hâm mộ',
      'cộng đồng fan',
      'album',
      'sản xuất',
      'blackpink',
      'lisa',
      'jisoo',
      'jennie',
      'rosé',
      'npc',
      'HYBE',
      'YG',
      'UMG',
      'Live Nation',
    ],
    content: `[TẬP ĐOÀN GIẢI TRÍ, LƯU DIỄN, CỘNG ĐỒNG FAN ĐỜI THỰC & SỰ KIỆN GIAO THOA TRONG EIDOLON: ROYAL ROAD]
1. Không Gian Sự Kiện, Sân Khấu & Giải Đấu Có Kiểm Soát Trong Game:
- Các tập đoàn giải trí, âm nhạc và truyền thông toàn cầu (như HYBE, SM, YG, JYP, Universal Music, Sony Music, Live Nation, Netflix, Twitch, YouTube, Tencent, ByteDance...) đầu tư mua/thuê bất động sản hợp pháp tại các Đại Đô Thị (đặc biệt Lumina / Serabourg và Quảng Trường Nghệ Thuật) để xây dựng **sân khấu sự kiện ảo, nhà hát âm nhạc, đấu trường giải đấu Esports và khu tụ họp an toàn có kiểm soát (No-PK Zone)**.
2. Giao Lưu Fan Không Bào Mòn Lịch Trình Ngoài Đời Thực:
- Nhờ thiết bị Neural Dive Gear mô phỏng 100% âm thanh, ánh sáng, cảm xúc và thời gian x3, các nghệ sĩ, idol, rapper, streamer và tuyển thủ chuyên nghiệp có thể gặp gỡ, biểu diễn trực tiếp, tổ chức fanmeeting hoặc giao lưu cùng người hâm mộ ngay trong thế giới ảo mà **không phải bay chuyển liên tục qua nhiều múi giờ hay bào mòn lịch trình/sức khỏe ngoài đời thực**.
3. Ranh Giới Công Bằng, Ẩn Danh & Chống Lạm Phát Nghiêm Ngặt:
- Các khu sự kiện của tập đoàn giải trí vận hành theo quy chuẩn tách bạch khỏi kinh tế chiến đấu: vé vào cổng/vật phẩm lưu niệm mang tính sưu tầm & trải nghiệm, **tuyệt đối không phát vàng ảo hay trang bị phá cân bằng** (chống lạm phát và bảo vệ hệ thống tiền tệ 100 Đồng = 1 Bạc | 100 Bạc = 1 Vàng).
- Khi bước ra ngoài khu sự kiện để đi phiêu lưu, cày cấp hay tham gia công hội, nghệ sĩ/người nổi tiếng vẫn tuân thủ nguyên tắc công bằng (không kéo fan cày hộ, không thao túng giá thị trường) và có thể giữ chế độ ẩn danh ngoại hình/giọng nói khi cần.
4. Nhịp Song Hành Thực — Ảo: Lưu Diễn, Sản Xuất, Fan Đời Thực & Chiến Tranh Công Hội:
- Đời thực 2026 vận hành song song tự nhiên với chiến trường Versailles: ngoài chiến tranh công hội, tranh chấp lãnh địa, hầm ngục và PK trong game, vẫn có các mốc đời thực sống động như lịch lưu diễn (World Tour, festival, thu âm/sản xuất, quay hình), phản ứng thật của cộng đồng fan, tin tức truyền thông và các sự kiện giao thoa giữa hai thế giới mà không làm gãy mạch thời gian hay tính liên tục bối cảnh.
- Mọi diễn biến truyền thông, fan, lưu diễn hay xung đột đều có nguyên nhân, phản ứng thực tế (khen chê, đồn đoán, áp lực lịch trình, bảo mật đời tư) và hậu quả hợp lý — tuyệt đối KHÔNG thần thánh hóa quá đà hay bẻ sắc thái quan hệ/xưng hô sai lệch.
5. Kỷ Luật Dùng Đúng Dàn Nhân Vật, Tập Đoàn & NPC Có Trong Lore (Cấm Bịa Tên Nghệ Sĩ Giả & Cấm Tên Khuôn Mẫu):
- Khi nhắc tới giới giải trí, công ty quản lý, truyền thông, ban điều hành công hội hoặc NPC bản địa, **ưu tiên tối đa các nhân vật, nghệ sĩ, tập đoàn giải trí, công hội liên kết và NPC đã có sẵn trong Lorebook, hồ sơ nhân vật hoặc save kế thừa** (như BLACKPINK — Lisa, Jisoo, Jennie, Rosé; các hãng HYBE, YG, SM, JYP, UMG, Sony Music, Live Nation...; các vương quốc/tộc NPC bản địa như Rosenheim, Khazad, Sylvana, Thành Bang Ốc Đảo).
- **Cấm tự ghép tên nghệ sĩ/diễn viên/idol Hàn - Trung - Âu Mỹ giả và bịa danh tiếng:** Tuyệt đối KHÔNG tự ghép tên nghe giống người thật (như kiểu "Bae Jin-woo" hay tên ghép ngẫu nhiên tương tự) rồi gắn mác "diễn viên thực lực / ngôi sao nổi tiếng". Nếu cảnh truyện cần một vị trí giải trí/truyền thông chưa có nhân vật cụ thể trong lorebook, hồ sơ, save hoặc lượt dẫn của người chơi thì dùng vai trò/chức danh chung đúng ngữ cảnh (đạo diễn, nhà sản xuất, đại diện công ty, người dẫn chương trình...) thay vì bịa tên giả.
- Hạn chế tối đa việc tự chế bừa dàn NPC lạ, nhân vật phụ vô danh hoặc gán tên/vai trò vô căn cứ làm loãng mạch truyện; **cấm tái chế bộ tên khuôn mẫu sáo rỗng kiểu Kaelen, Dante, Sera, Elara, Lyra, Kael, Vance, Thorne, Valen, Aria**.`,
    enabled: true,
    constant: false,
    order: 95,
  },
  {
    id: `${EIDOLON_VRMMO_BUILTIN_ID_PREFIX}uid_2`,
    name: '[L2] Bản Đồ 8 Địa Khu Lục Địa Versailles & Bầu Trời Skyreach (Phe Phái, Tài Nguyên & Sự Kiện)',
    keywords: [
      'địa khu',
      'bản đồ',
      'vùng biển',
      'hải tặc',
      'thương nhân',
      'lumina',
      'đảo bay',
      'skyreach',
      'sa mạc',
      'rừng',
      'băng nguyên',
      'vực thẳm',
      'cảng',
      'versailles',
    ],
    content: `[Bản Đồ 8 Địa Khu Lục Địa Versailles & Bầu Trời Skyreach]
1. Đại Đô Thị Khởi Nguyên Lumina / Serabourg (Vùng Trung Tâm · Lv.1–30):
   - Thành phố cảng phồn hoa bậc nhất vương quốc Rosenheim, đặt Thánh Điện Chuyển Chức, Sàn Đấu Giá Liên Server, Hội Quán Lính Đánh Thuê, Quảng Trường Nghệ Thuật và hàng trăm lò rèn/tiệm ăn của người chơi.
2. Hải Vực Vô Tận & Quần Đảo San Hô (Vùng Biển Khơi · Lv.20–65):
   - Đại dương mênh mông nối liền các cảng tự do với tàu buồm ma đạo, thủy quái Leviathan và kho báu đắm tàu. Căng thẳng giữa **Hải Tặc Người Chơi** (cướp tàu hàng, treo tiền truy nã đỏ tên), **Hạm Đội Thương Nhân Biển** (chạy tuyến buôn gia vị/ngọc trai/tác phẩm điêu khắc kiếm hàng vạn Vàng), **Hải Quân Vương Quốc** và **Thợ Săn Kho Báu Đáy Biển**.
3. Quần Đảo Lơ Lửng Skyreach (Vùng Trời Không Trọng Lực · Lv.30–95):
   - Hàng ngàn hòn đảo bay chia làm 3 tầng mây (Mây Trắng Lv.30+ → Bão Điện Lv.60+ → Tinh Vân Lv.85+), kết nối bằng khinh khí cầu, Phi Long và Cự Ưng.
4. Đại Ngàn Rừng Thiêng Sylvana (Rừng Nguyên Sinh · Lv.15–55):
   - Rừng cổ thụ của bộ lạc Tinh Linh & Thú Nhân — thuần hóa tọa kỵ hiếm, hái thảo dược giả kim và khai thác gỗ quý cho Nhà Điêu Khắc & Thợ Mộc.
5. Hỏa Sơn & Đế Chế Lò Rèn Khazad (Vùng Núi Lửa & Hầm Mỏ · Lv.35–75):
   - Lãnh địa tộc Người Lùn (Dwarf) giữa dòng dung nham — khai thác quặng hiếm (Mithril, Tinh Kim) và đặt rèn vũ khí Sử Thi/Truyền Thuyết.
6. Đại Sa Mạc Cát Vàng & Thành Bang Ốc Đảo (Vùng Khô Cằn · Lv.40–80):
   - Biển cát của các đoàn lạc đà thương buôn, kim tự tháp cổ và sòng bạc ngầm Đạo Tặc.
7. Băng Nguyên Vĩnh Cửu & Thành Trì Phương Bắc (Vùng Băng Giá · Lv.50–85):
   - Vùng tuyết trắng với các trận Công Thành Chiến đẫm máu giữa các Siêu Công Hội tranh quyền thu thuế toàn vùng.
8. Vực Thẳm Cấm Kỵ & Vùng Đất Chết (Endgame · Lv.75–100+):
   - Chiến trường Raid Boss Thế Giới 24–100 người săn bản thiết kế Thần Thoại và đối mặt rủi ro tử vong mất đồ + khóa acc 24h.`,
    enabled: true,
    constant: false,
    order: 98,
  },
  {
    id: `${EIDOLON_VRMMO_BUILTIN_ID_PREFIX}uid_3`,
    name: '[L2] Nhóm 1 — Chiến Đấu Cận Chiến & Phòng Ngự (18 Nghề + Lộ Trình Tiến Hóa 4 Bậc)',
    keywords: [
      'kiếm sĩ',
      'chiến binh',
      'kỵ sĩ',
      'đấu sĩ',
      'cận chiến',
      'đỡ đòn',
      'tank',
      'cuồng chiến',
      'võ sư',
      'thương thủ',
    ],
    content: `[Danh Sách 18 Nghề Chiến Đấu Cận Chiến & Phòng Ngự — Tiến Hóa 4 Bậc]
1. Kiếm Sĩ (Swordsman): Kiếm Sĩ → Kiếm Khách → Kiếm Thánh → Vô Thượng Kiếm Đế.
2. Cuồng Chiến Binh (Berserker): Chiến Binh Hoang Dã → Cuồng Chiến Sĩ → Huyết Cuồng Chiến Thần → Chiến Thần Diệt Thế.
3. Đấu Sĩ Song Đao (Dual Blader): Đao Khách → Song Đao Vũ Giả → Ảnh Vũ Đao Tôn → Tu La Đao Hoàng.
4. Đại Kiếm Sĩ (Greatsword Master): Trọng Kiếm Sĩ → Phá Giáp Đại Kiếm → Cự Kiếm Bá Vương → Phá Thiên Trọng Đế.
5. Thương Thủ (Lancer): Tân Binh Thương → Du Kỵ Thương Sĩ → Long Thương Phá Trận → Thần Thương Xuyên Không.
6. Võ Sư Quyền Đạo (Monk / Brawler): Võ Sinh → Quyền Sư → Khí Công Tông Sư → Đấu Chiến Thánh Phật.
7. Đao Phủ (Executioner): Đao Thủ → Đồ Tể Chiến Trường → Phán Quyết Đao Phủ → Tử Thần Đoạt Mệnh.
8. Kiếm Ma (Spellblade): Ma Kiếm Sĩ → Nguyên Tố Kiếm Sư → Tinh Linh Kiếm Đế → Hỗn Nguyên Ma Kiếm Thần.
9. Vũ Công Chiến Trận (War Dancer): Chiến Vũ Giả → Kiếm Vũ Tinh Linh → Nguyệt Ảnh Vũ Thánh → Thiên Vũ Nữ Thần / Chiến Tôn.
10. Kỵ Sĩ Khiên (Shield Knight): Vệ Binh Khiên → Thiết Giáp Kỵ Sĩ → Bất Hoại Pháo Đài → Thần Khiên Hộ Thế.
11. Thánh Kỵ Sĩ (Paladin): Tập Sự Thánh Kỵ → Quang Minh Kỵ Sĩ → Thập Tự Chinh Thống Soái → Thánh Quang Đại Đế.
12. Hắc Kỵ Sĩ (Dark Knight): Ám Kỵ Sĩ → Vực Sâu Kỵ Sĩ → Tà Ảnh Ma Kỵ → Hắc Ám Ma Đế.
13. Long Kỵ Sĩ (Dragon Knight): Ngự Phong Kỵ → Á Long Kỵ Sĩ → Cự Long Kỵ Thống → Thương Khung Long Đế.
14. Hộ Vệ Hoàng Gia (Royal Guardian): Cấm Vệ Quân → Thiết Huyết Hộ Vệ → Bất Tử Thủ Hộ Giả → Vĩnh Hằng Thần Vệ.
15. Kỵ Sĩ Trọng Giáp (Juggernaut): Trọng Giáp Binh → Thiết Sơn Chiến Xa → Bất Động Minh Vương → Thái Sơn Cự Thần.
16. Lính Đánh Thuê (Mercenary): Lính Đánh Thuê → Đội Trưởng Chiến Đoàn → Bách Chiến Lãnh Chúa → Chiến Tranh Chi Vương.
17. Kỵ Sĩ Bầu Trời (Sky Cavalier — chuyên không chiến đảo bay): Không Kỵ Tập Sự → Vân Kỵ Sĩ → Bão Tố Không Kỵ → Thiên Không Bá Chủ.
18. Đấu Sĩ Giác Đấu (Gladiator): Đấu Sĩ → Quán Quân Đấu Trường → Bất Bại Chiến Vương → Đấu Thần Vĩnh Cửu.`,
    enabled: true,
    constant: false,
    order: 97,
  },
  {
    id: `${EIDOLON_VRMMO_BUILTIN_ID_PREFIX}uid_4`,
    name: '[L2] Nhóm 2 — Tầm Xa, Sát Thủ, Pháp Sư, Triệu Hồi & Hỗ Trợ (22 Nghề + Tiến Hóa 4 Bậc)',
    keywords: [
      'xạ thủ',
      'cung thủ',
      'sát thủ',
      'đạo tặc',
      'thích khách',
      'pháp sư',
      'nguyên tố',
      'triệu hồi',
      'mục sư',
      'hỗ trợ',
      'nhạc công',
    ],
    content: `[Danh Sách 22 Nghề Tầm Xa, Sát Thủ, Pháp Sư & Hỗ Trợ — Tiến Hóa 4 Bậc]
* Nhóm Xạ Thủ & Sát Thủ (8 nghề):
19. Cung Thủ (Archer): Cung Thủ → Du Hiệp Rừng Xanh → Thần Tiễn Thủ → Truy Tinh Xạ Thần.
20. Xạ Thủ Súng Ma Pháp (Gunner): Pháo Thủ Tập Sự → Ma Đạo Xạ Thủ → Trọng Pháo Công Thành Sư → Hủy Diệt Ma Pháo Đế.
21. Nỏ Thủ Cơ Giới (Crossbowman): Thợ Săn Nỏ → Liên Nỏ Tinh Nhuệ → Ám Ảnh Nỏ Thần → Thiên Cơ Xạ Vương.
22. Sát Thủ (Assassin): Đạo Tặc → Ảnh Sát Thủ → Vô Ảnh Thích Khách → Hư Không Ám Đế.
23. Ninja / Nhẫn Giả: Hạ Nhẫn → Thượng Nhẫn → Ảnh Nhẫn Tông Sư → Quỷ Thần Nhẫn Đế.
24. Đạo Tặc Kho Báu (Treasure Hunter): Kẻ Trộm Mộ → Thợ Săn Di Tích → Đại Đạo Tặc Bóng Đêm → Quái Đạo Thần Trộm.
25. Độc Sư (Poison Master): Dược Độc Đồ → Độc Ảnh Thích Khách → Vạn Độc Tôn Giả → Ôn Dịch Ma Thần.
26. Thợ Săn Quái Vật (Monster Hunter): Thợ Săn → Chuyên Gia Săn Boss → Đồ Long Liệp Nhân → Hoang Dã Thần Liệp.

* Nhóm Pháp Sư & Triệu Hồi (8 nghề):
27. Pháp Sư Nguyên Tố (Elementalist): Học Đồ Pháp Sư → Đại Pháp Sư Nguyên Tố → Nguyên Tố Hiền Giả → Pháp Thần Sáng Thế.
28. Hỏa Pháp Sư (Pyromancer): Hỏa Đồ → Viêm Ma Đạo Sư → Phượng Hoàng Hỏa Sư → Thái Dương Viêm Đế.
29. Băng Pháp Sư (Cryomancer): Băng Đồ → Hàn Sương Pháp Sư → Băng Hà Đại Hiền → Tuyệt Đối Linh Độ Thần.
30. Lôi Pháp Sư (Electromancer): Lôi Đồ → Lôi Đình Pháp Sư → Thiên Lôi Chưởng Khống Giả → Lôi Phạt Thần Đế.
31. Triệu Hồi Sư (Summoner): Triệu Hồi Tập Sự → Khế Ước Triệu Hồi Sư → Vạn Thú Triệu Hồi Vương → Chư Thần Triệu Hoán Đế.
32. Tử Linh Pháp Sư (Necromancer): Hắc Ám Học Đồ → Triệu Hồi Xác Sống → Vong Linh Quân Vương → Tử Thần Đại Đế.
33. Thuật Sĩ Thời Không (Chrono Mage): Tinh Chiêm Sư → Không Gian Thuật Sĩ → Thời Không Hành Giả → Chúa Tể Thời Không.
34. Huyễn Thuật Sư (Illusionist): Mê Hoặc Sư → Ảo Ảnh Đại Sư → Mộng Cảnh Chi Chủ → Chân Lý Ảo Thần.

* Nhóm Hỗ Trợ & Trị Liệu (6 nghề):
35. Mục Sư (Priest): Tu Sĩ → Đại Mục Sư → Thánh Quang Giáo Hoàng → Thần Sứ Cứu Rỗi.
36. Tu Sĩ Chiến Đấu (Battle Cleric): Võ Tăng Thánh Điện → Thẩm Phán Quan → Chiến Thần Tế Tư → Thần Phạt Đại Tế Tư.
37. Nhạc Công Chiến Trường (Bard): Nghệ Sĩ Lang Thang → Chiến Ca Nhạc Sư → Thiên Âm Đại Sư → Thần Khúc Chi Chủ.
38. Tiên Tri / Chiêm Tinh Sư (Oracle): Bói Toán Sư → Tinh Tượng Hiền Giả → Vận Mệnh Khuy Thị Giả → Thiên Cơ Thần Toán.
39. Vu Sư Bộ Lạc (Shaman): Vu Đồ → Linh Hồn Vu Sư → Đại Vu Tế → Nguyên Thủy Thần Vu.
40. Hiền Giả Thuần Hóa (Beast Tamer): Người Thuần Thú → Ngự Thú Đại Sư → Cự Long Ngự Sư → Vạn Thú Chi Hoàng.`,
    enabled: true,
    constant: false,
    order: 96,
  },
  {
    id: `${EIDOLON_VRMMO_BUILTIN_ID_PREFIX}uid_5`,
    name: '[L2] Nhóm 3 — 12 Nghề Sản Xuất & Nghệ Thuật (Cân Bằng Tuyệt Đối)',
    keywords: [
      'thợ rèn',
      'giả kim',
      'chế tạo',
      'điêu khắc',
      'họa sĩ',
      'kiến trúc',
      'nấu ăn',
      'thương nhân',
      'thợ may',
      'thợ kim hoàn',
      'thợ mỏ',
      'khảo cổ',
    ],
    content: `[12 Nghề Sản Xuất & Nghệ Thuật (Cân Bằng Tuyệt Đối) — Tiến Hóa 4 Bậc]
* Nhóm Sản Xuất & Nghệ Thuật (12 nghề — Máu/Thủ thấp, thuần sáng tạo/kinh tế/buff tạm thời, cần Party hoặc lính đánh thuê khi ra vùng nguy hiểm):
41. Nhà Điêu Khắc (Sculptor): Thợ Chạm Khắc → Nhà Điêu Khắc Tinh Xảo → Đại Sư Tạc Tượng → Tông Sư Nghệ Thuật Hoàng Gia (tác phẩm điêu khắc tăng buff tinh thần/hồi thể lực tạm thời, tăng Danh Tiếng & bán giá cực cao cho quý tộc/NPC, không trực tiếp thay thế vũ khí chiến đấu).
42. Họa Sĩ Ma Pháp (Painter): Họa Đồ → Họa Sĩ Phong Cảnh → Đại Họa Sư Hoàng Gia → Tông Sư Hội Họa (vẽ chân dung NPC tăng Affinity, vẽ bản đồ chuẩn xác).
43. Kiến Trúc Sư (Architect): Thợ Xây → Kiến Trúc Sư Thành Thị → Đại Sư Công Trình → Bậc Thầy Kỳ Quan (xây nhà, tường thành, công trình công hội).
44. Thợ Rèn Thần Khí (Blacksmith): Học Việc Lò Rèn → Đại Sư Rèn Đúc → Thần Tượng Đúc Binh → Bậc Thầy Rèn Đúc.
45. Nhà Giả Kim (Alchemist): Dược Sĩ Tập Sự → Đại Sư Giả Kim → Hiền Giả Chi Thạch Sư → Bậc Thầy Giả Kim.
46. Kỹ Sư Ma Đạo Cơ Giới (Magitech Engineer): Thợ Máy → Ma Đạo Công Trình Sư → Chiến Hạm Thiết Kế Sư → Thiên Cơ Công Tượng.
47. Nghệ Nhân Phù Văn (Runesmith): Khắc Ấn Sư → Đại Sư Phù Văn → Trận Pháp Tông Sư → Bậc Thầy Khắc Ấn.
48. Đầu Bếp Hoàng Gia (Gourmet Chef): Phụ Bếp → Bếp Trưởng Danh Vọng → Mỹ Thực Tông Sư → Bậc Thầy Ẩm Thực (nấu món hồi thể lực & buff chỉ số tạm thời trong vài giờ — cực kỳ thiết yếu cho tổ đội đi hầm ngục dài ngày).
49. Thợ May Ma Pháp (Tailor): Thợ May → Nhà Thiết Kế Chiến Bào → Thiên Y Đại Sư → Bậc Thầy Phục Trang.
50. Thợ Kim Hoàn (Jeweler): Thợ Mài Đá → Nghệ Nhân Khảm Ngọc → Bảo Thạch Tông Sư → Bậc Thầy Chế Tác.
51. Thương Nhân Liên Lục Địa (Merchant): Tiểu Thương → Hội Trưởng Thương Hội → Tài Phiệt Bầu Trời → Đại Thương Nhân Lục Địa.
52. Thợ Mỏ & Khảo Cổ (Miner & Archaeologist): Thợ Đào Mỏ → Thám Hiểm Gia Địa Chất → Chuyên Gia Khai Quật Cổ Đại → Bậc Thầy Khảo Cổ.`,
    enabled: true,
    constant: false,
    order: 96,
  },
  {
    id: `${EIDOLON_VRMMO_BUILTIN_ID_PREFIX}uid_hidden_36_part1`,
    name: '[L2] Hệ Thống 36 Nghề Ẩn Gốc (Nhóm 1–18: Chiến Đấu, Không Chiến, Hải Tặc, Độc Hành & Trinh Thám)',
    keywords: [
      'nghề ẩn',
      'hidden class',
      'chuyển chức',
      'kỳ ngộ',
      'kiếm ma',
      'dark knight',
      'hắc kỵ sĩ',
      'thánh kỵ sĩ',
      'kiếm sĩ',
      'chiến binh',
      'kỵ sĩ',
      'skywalker',
      'thợ săn thần linh',
      'độc hành',
      'hải tặc',
    ],
    content: `[36 NGHỀ ẨN (HIDDEN CLASSES) — PHẦN 1 (NGHỀ 1 ĐẾN 18) — ĐÃ SIẾT CÂN BẰNG]
(Mở khóa qua chuỗi nhiệm vụ bí mật, di tích hoặc kỳ ngộ từng địa khu; tiến hóa qua 4 bậc: Bậc 1 Khởi Nguyên → Bậc 2 Chuyển Chức → Bậc 3 Thức Tỉnh → Bậc 4 Chung Cực; mọi nghề đều có nhược điểm chí mạng để chống phá game)

1. **Kẻ Du Hành Bầu Trời (Skywalker)** *(Kỵ Sĩ Bầu Trời / Cung Thủ / Du Hiệp)*: Điều khiển đảo bay & khí lưu tại Skyreach, cơ động trên không cực cao. Nhược điểm: Giáp nhẹ yếu cận chiến trực diện.
2. **Thợ Săn Thần Linh (Godslayer)** *(Kiếm Sĩ / Đại Kiếm Sĩ / Thương Thủ / Thợ Săn Quái Vật)*: Tăng sát thương chuẩn lên Boss cấp cao và sinh vật khổng lồ. Nhược điểm: Phòng thủ thấp, dễ tử vong nếu ăn trọn đòn diện rộng.
3. **Kẻ Đánh Cắp Kỹ Năng (Skill Thief)** *(Sát Thủ / Đạo Tặc Kho Báu / Huyễn Thuật Sư)*: Sao chép tạm thời 1 kỹ năng vừa quan sát ở bậc Sơ cấp. Nhược điểm: Thời gian hồi chiêu cực lâu, tiêu hao MP lớn.
4. **Nghệ Nhân Rối Cơ Giới (Puppeteer)** *(Kỹ Sư Ma Đạo Cơ Giới / Triệu Hồi Sư)*: Điều khiển rối gỗ/kim loại chiến đấu thay thế nhược điểm cận chiến. Nhược điểm: Tốn nguyên liệu bảo dưỡng đắt đỏ, bản thể cực yếu.
5. **Kẻ Gác Đền Hư Không (Void Walker)** *(Sát Thủ / Thuật Sĩ Thời Không / Kiếm Ma)*: Mở khóa tại Vực Thẳm Cấm Kỵ, xuyên qua kết giới ngắn hạn và dịch chuyển cự ly ngắn. Nhược điểm: Tiêu hao MP khổng lồ, suy yếu nếu cạn năng lượng.
6. **Huyết Tộc Quý Tộc (Vampire Noble)** *(Hắc Kỵ Sĩ / Kiếm Ma / Huyết Pháp)*: Hút máu hồi phục nhẹ qua đòn đánh và kỹ năng đêm; ban ngày vẫn hoạt động và giao chiến bình thường (không bị giảm 40% toàn chỉ số dưới nắng, chỉ bớt phần cộng hưởng bóng tối/hút máu tăng cường về đêm). Nhược điểm: Lạm dụng huyết thuật tốn thêm sinh lực/ma lực duy trì và hao mòn trang bị/thể lực thực tế, không có miễn nhiễm sát thương chí mạng.
7. **Long Hồn Chiến Sĩ (Dragonborn)** *(Long Kỵ Sĩ / Cuồng Chiến Binh / Đấu Sĩ Giác Đấu)*: Hóa thân bán long tăng mạnh chỉ số trong 3 phút. Nhược điểm: Sau khi hết hiệu lực rơi vào trạng thái suy yếu cạn thể lực 30 phút.
8. **Con Bạc Vận Mệnh (Fate Gambler)** *(Đạo Tặc / Lính Đánh Thuê / Thương Nhân)*: Mở khóa tại sòng bạc ngầm Đại Sa Mạc; tăng tỷ lệ rớt đồ/bạo kích. Nhược điểm: Có xác suất gặp rủi ro phản phệ ngược tương đương.
9. **Ma Đạo Pháo Đài Sư (Fortress Architect)** *(Kiến Trúc Sư / Kỵ Sĩ Khiên / Kỹ Sư Ma Đạo)*: Dựng công sự phòng thủ và tháp pháo ma đạo tạm thời giữa trận. Nhược điểm: Không thể di chuyển khi đang duy trì công sự.
10. **Kẻ Phán Xét Tội Ác (Inquisitor)** *(Thánh Kỵ Sĩ / Tu Sĩ Chiến Đấu / Hộ Vệ Hoàng Gia)*: Chuyên săn Hải Tặc & người chơi PK đỏ tên, tăng sát thương lên mục tiêu có tội ác. Nhược điểm: Bị khóa kỹ năng nếu bản thân vi phạm luật lệ hoặc giết nhầm người vô tội.
11. **Người Chăn Rồng Đảo Bay (Sky-Dragon Breeder)** *(Hiền Giả Thuần Hóa / Long Kỵ Sĩ)*: Ấp nở & thuần dưỡng rồng bay tại Skyreach. Nhược điểm: Tốn cực nhiều vàng, thịt quái và thời gian chăm sóc.
12. **Nghệ Nhân Đúc Thần Binh (Mythic Forger)** *(Thợ Rèn Thần Khí / Thợ Mỏ & Khảo Cổ)*: Mở khóa tại Đế Chế Lò Rèn Khazad, chế tác vũ khí chất lượng Sử Thi/Truyền Thuyết. Nhược điểm: Lực chiến cận chiến bản thân yếu.
13. **Độc Hành Hiệp Khách (Lone Wolf)** *(Đấu Sĩ Song Đao / Kiếm Sĩ / Sát Thủ)*: Tăng 15% toàn chỉ số khi đi một mình không lập tổ đội. Nhược điểm: Bị khóa hoàn toàn buff đồng đội và dịch vụ tổ đội.
14. **Nhà Buôn Tin Tức Ngầm (Information Broker)** *(Thương Nhân Liên Lục Địa / Đạo Tặc)*: Mua bán bí mật NPC, vị trí Boss ẩn & bản đồ nhiệm vụ ẩn. Nhược điểm: Chỉ số chiến đấu thấp.
15. **Sứ Giả Tinh Linh (Spirit Envoy)** *(Triệu Hồi Sư / Vu Sư Bộ Lạc / Cung Thủ)*: Mở khóa tại Rừng Thiêng Sylvana nhờ Affinity cao với tộc Tinh Linh, gọi tinh linh tự nhiên trợ chiến. Nhược điểm: Bị giảm sức mạnh ở vùng đất chết/hỏa sơn.
16. **Người Quan Sát Thời Khắc (Chrono Observer)** *(Thuật Sĩ Thời Không / Tiên Tri)*: Giảm 15% thời gian hồi chiêu cá nhân và nhìn trước 1 giây quỹ đạo đòn đánh. Nhược điểm: Tiêu hao MP cực lớn, thể lực mỏng.
17. **Thống Soái Công Thành (Siege Commander)** *(Kỵ Sĩ Trọng Giáp / Lính Đánh Thuê / Thánh Kỵ Sĩ)*: Tăng mạnh hiệu quả chỉ huy và sĩ khí quân đoàn trong đại chiến công hội. Nhược điểm: Solo 1v1 rất yếu.
18. **Thuyền Trưởng Hải Tặc Ma Đạo (Phantom Pirate Captain)** *(Đao Phủ / Xạ Thủ Súng Ma Pháp / Vũ Công Chiến Trận)*: Mở khóa tại Hải Vực Vô Tận, triệu hồi tàu ma và pháo hạm. Nhược điểm: Chỉ phát huy sức mạnh khi lái tàu trên biển, lên bờ giảm mạnh chỉ số.`,
    enabled: true,
    constant: false,
    order: 96,
  },
  {
    id: `${EIDOLON_VRMMO_BUILTIN_ID_PREFIX}uid_hidden_36_part2`,
    name: '[L2] Hệ Thống 36 Nghề Ẩn Gốc (Nhóm 19–36: Kiếm Ma Huyết Nguyệt, Dark Knight Sa Ngã, Tử Linh, Ánh Trăng...)',
    keywords: [
      'nghề ẩn',
      'kiếm ma huyết nguyệt',
      'bloodmoon blademaster',
      'dark knight',
      'hắc kỵ sĩ',
      'thánh kỵ sĩ sa ngã',
      'vong linh quân chủ',
      'thích khách vô diện',
      'hạ nhẫn',
      'ninja',
      'thợ điêu khắc ánh trăng',
      'võ đế phá thiên',
      'họa sư',
      'dược sư',
    ],
    content: `[36 NGHỀ ẨN (HIDDEN CLASSES) — PHẦN 2 (NGHỀ 19 ĐẾN 36) — ĐÃ SIẾT CÂN BẰNG]
(Gắn trực tiếp với 52 nghề gốc gồm Kiếm Ma, Hắc Kỵ Sĩ / Dark Knight, Tử Linh Pháp Sư, Ninja, Súng Ma Pháp, Võ Sư, Pháp Sư, Nhạc Công, Điêu Khắc, Thợ Rèn, Giả Kim, Thương Nhân, Đầu Bếp, Khảo Cổ, Họa Sĩ, Tiên Tri, Thợ May, Kỹ Sư Cơ Giới)

19. **Vong Linh Quân Chủ (Sovereign of the Undead)** *(Ẩn từ Tử Linh Pháp Sư / Necromancer)*:
    - Lộ trình: Vong Linh Quân Chủ > Hắc Ám Triệu Hoán Vương > Minh Giới Chi Chủ > Tử Thần Vĩnh Hằng.
    - Năng lực: Hấp thụ tàn hồn Boss triệu hồi Tướng Xương có ý thức riêng. Nhược điểm: Tốn gấp đôi MP duy trì, bị khắc chế nặng bởi phép Thánh Quang và không nhận hồi máu từ Mục Sư thường.
20. **Kiếm Ma Huyết Nguyệt (Bloodmoon Blademaster)** *(Ẩn từ Kiếm Ma / Spellblade & Kiếm Sĩ)*:
    - Lộ trình: Kiếm Ma Huyết Nguyệt > Huyết Nguyệt Kiếm Sư > Huyết Ảnh Kiếm Đế > Hỗn Nguyên Huyết Nguyệt Thần.
    - Năng lực: Đốt HP bản thân tung kiếm khí huyết quang xuyên giáp, cộng hưởng hút máu và ma lực lưỡi kiếm. Nhược điểm: Tự rút máu liên tục khi kích hoạt trạng thái bộc phát.
21. **Thánh Kỵ Sĩ Sa Ngã (Fallen Seraph Knight)** *(Ẩn từ Hắc Kỵ Sĩ / Dark Knight & Thánh Kỵ Sĩ / Paladin)*:
    - Lộ trình: Thánh Kỵ Sĩ Sa Ngã > Ám Diệu Phán Quyết Kỵ > Vực Sâu Đọa Thiên Sứ > Hắc Ám Thánh Hoàng.
    - Năng lực: Song tu Thánh Quang & Hắc Ám (Dark Knight), hấp thụ sát thương và phản sát thương chuẩn bóng tối. Nhược điểm: Bị Thánh Điện truy nã nếu lộ thân phận, độ bền giáp hao nhanh gấp đôi.
22. **Thích Khách Vô Diện (Faceless Phantom)** *(Ẩn từ Sát Thủ & Ninja / Hạ Nhẫn)*:
    - Lộ trình: Thích Khách Vô Diện (hoặc Ảnh Nhẫn Tông Sư) > Vô Ảnh Huyễn Sát > Hư Không Nhẫn Đế > Vô Hình Ám Thần.
    - Năng lực: Ẩn mình tuyệt đối trong bóng tối, ngụy trang ngoại hình & giọng nói 5 phút, bạo kích điểm yếu. Nhược điểm: Phòng thủ cực thấp, lộ nguyên hình ngay khi dính sát thương diện rộng.
23. **Xạ Thủ Ma Đạn Hư Không (Void-Bullet Marksman)** *(Ẩn từ Xạ Thủ Súng Ma Pháp, Cung Thủ & Nỏ Thủ Cơ Giới)*:
    - Lộ trình: Xạ Thủ Ma Đạn Hư Không > Không Gian Pháo Thủ > Phá Giới Thần Xạ > Hư Không Ma Pháo Đế.
    - Năng lực: Bắn đạn không gian tầm siêu xa xuyên vật cản. Nhược điểm: Nạp đạn chậm, phải đứng bất động 2 giây khi ngắm bắn.
24. **Võ Đế Phá Thiên (Heaven-Shattering Pugilist)** *(Ẩn từ Võ Sư Quyền Đạo / Monk)*:
    - Lộ trình: Võ Đế Phá Thiên > Phá Giáp Quyền Tôn > Cương Nhu Võ Thánh > Đấu Chiến Phá Thiên Đế.
    - Năng lực: Tay không phá hủy vũ khí/khiên địch bằng nội kình thuần túy. Nhược điểm: Cấm trang bị mọi loại vũ khí, tầm đánh cực ngắn.
25. **Đại Phù Thủy Hỗn Mang (Archmage of Chaos)** *(Ẩn từ Pháp Sư Nguyên Tố, Hỏa/Băng/Lôi Pháp Sư)*:
    - Lộ trình: Đại Phù Thủy Hỗn Mang > Hỗn Nguyên Hiền Giả > Nguyên Tố Hủy Diệt Sư > Chúa Tể Hỗn Nguyên.
    - Năng lực: Dung hợp 2 nguyên tố trái ngược gây nổ diện rộng. Nhược điểm: Có 15% tỷ lệ phản phệ tự gây thương tích nếu chưa đạt Mastery Bậc thầy.
26. **Nhạc Sư Chiêu Hồn Khúc (Requiem Maestro)** *(Ẩn từ Nhạc Công Chiến Trường / Bard)*:
    - Lộ trình: Nhạc Sư Chiêu Hồn Khúc > Thiên Âm Mê Hồn Sư > Linh Hồn Nhạc Thánh > Thần Khúc Sáng Thế.
    - Năng lực: Gảy đàn thao túng cảm xúc, buff cuồng nộ hoặc ru ngủ quái vật/địch thủ. Nhược điểm: Không có sát thương trực diện, bị ngắt chiêu ngay khi trúng đòn.
27. **Thợ Điêu Khắc Ánh Trăng (Moonlight Sculptor)** *(Ẩn từ Nhà Điêu Khắc / Sculptor)*:
    - Lộ trình: Thợ Điêu Khắc Ánh Trăng > Nguyệt Ảnh Tạc Tượng Sư > Nghệ Thuật Tông Sư > Thần Tượng Sáng Thế.
    - Năng lực: Thổi hồn vào tượng gỗ/đá/băng tạo sinh vật trợ chiến và tăng Art cực cao. Nhược điểm: Chỉ số chiến đấu gốc thấp, duy trì tượng tốn nguyên liệu quý.
28. **Tông Sư Đúc Hồn Binh (Soul-Forging Grandmaster)** *(Ẩn từ Thợ Rèn Thần Khí / Blacksmith)*:
    - Lộ trình: Tông Sư Đúc Hồn Binh > Linh Hồn Chú Tạo Sư > Thần Khí Đại Sư > Tạo Hóa Thần Tượng.
    - Năng lực: Rèn linh hồn quái Tinh Anh vào vũ khí tạo trang bị có linh tính. Nhược điểm: Lực chiến solo yếu, cần tổ đội bảo kê đi săn nguyên liệu.
29. **Đại Sư Cổ Thuật Cấm Kỵ (Forbidden Alchemist)** *(Ẩn từ Nhà Giả Kim & Độc Sư)*:
    - Lộ trình: Đại Sư Cổ Thuật Cấm Kỵ > Cổ Phương Độc Dược Sư > Luyện Đan Tông Sư > Dược Độc Ma Thần.
    - Năng lực: Chế tạo đan dược biến dị vượt ngưỡng tạm thời hoặc độc ăn mòn giáp Boss. Nhược điểm: Gây suy yếu toàn diện sau khi hết thời gian hiệu lực.
30. **Thương Đế Chợ Đen Liên Server (Abyssal Syndicate Mogul)** *(Ẩn từ Thương Nhân Liên Lục Địa)*:
    - Lộ trình: Thương Đế Chợ Đen > Hội Trưởng Hắc Thị > Hoàng Kim Tài Phiệt > Thần Tài Đế Quốc.
    - Năng lực: Giảm 50% thuế đấu giá, mở khóa chợ đen NPC và thông tin đấu giá ngầm. Nhược điểm: Không có kỹ năng chiến đấu, phải thuê lính đánh thuê bảo vệ.
31. **Thực Thần Dị Giới (Abyssal Gourmet)** *(Ẩn từ Đầu Bếp Hoàng Gia)*:
    - Lộ trình: Thực Thần Dị Giới > Linh Thực Ngự Trù > Mỹ Thực Tiên Tông > Thực Thần Nhân Gian.
    - Năng lực: Nấu nguyên liệu quái Tinh Anh thành món giảm 50% tụt Thể lực/Độ đói trong 6 giờ và kháng môi trường khắc nghiệt. Nhược điểm: Nguyên liệu đắt đỏ, không có kỹ năng chiến đấu.
32. **Kẻ Khai Quật Di Tích Cổ (Relic Excavator)** *(Ẩn từ Thợ Mỏ & Khảo Cổ)*:
    - Lộ trình: Kẻ Khai Quật Di Tích Cổ > Thợ Săn Mật Thất > Cổ Ngữ Đại Sư > Chủ Nhân Di Tích Thần.
    - Năng lực: Cảm ứng mật thất ẩn, giải mã cổ ngữ hầm ngầm và khai thác quặng hiếm Mithril/Tinh Kim. Nhược điểm: Hành trang nặng, tốc độ di chuyển chậm.
33. **Họa Sư Phong Ấn Hồn Ảnh (Soul-Seal Painter)** *(Ẩn từ Họa Sĩ Ma Pháp)*:
    - Lộ trình: Họa Sư Phong Ấn Hồn Ảnh > Hồn Ảnh Đan Thanh Sư > Thiên Cơ Họa Thánh > Bút Thần Sáng Thế.
    - Năng lực: Vẽ chân dung tăng vọt Affinity với NPC, vẽ bản đồ chính xác 100% và phong ấn tạm linh hồn quái yếu vào tranh. Nhược điểm: Mực vẽ tốn kém, máu cực mỏng.
34. **Kẻ Dệt Sợi Vận Mệnh (Fate Weaver)** *(Ẩn từ Tiên Tri / Chiêm Tinh Sư & Mục Sư)*:
    - Lộ trình: Kẻ Dệt Sợi Vận Mệnh > Thiên Cơ Chiêm Tinh Sư > Vận Mệnh Hiền Giả > Chúa Tể Tinh Tú.
    - Năng lực: Phát hiện trước bẫy cơ quan hầm ngục hoặc gieo quẻ tăng nhẹ Luck cho cả tổ đội 1 lần/ngày. Nhược điểm: Cạn sạch MP và rơi vào trạng thái suy yếu 30 phút sau khi dùng.
35. **Nghệ Nhân Dệt Linh Trang (Spirit-Weave Artisan)** *(Ẩn từ Thợ May Ma Pháp & Thợ Kim Hoàn)*:
    - Lộ trình: Nghệ Nhân Dệt Linh Trang > Bảo Thạch Thiên Y Sư > Linh Trang Tông Sư > Thần Y Khảm Ngọc.
    - Năng lực: Chế tạo áo choàng/nhẫn khảm ngọc kháng nguyên tố và tăng hồi phục MP. Nhược điểm: Chỉ số công kích bằng 0.
36. **Thiên Cơ Trận Pháp Sư (Grand Runic Mechanist)** *(Ẩn từ Kỹ Sư Ma Đạo Cơ Giới & Nghệ Nhân Phù Văn)*:
    - Lộ trình: Thiên Cơ Trận Pháp Sư > Kỳ Môn Phù Văn Sư > Vạn Tượng Trận Chủ > Thiên Địa Cơ Giới Thần.
    - Năng lực: Dựng bẫy ma đạo và kết giới hồi phục dã chiến cho tổ đội cắm trại qua đêm. Nhược điểm: Cần thời gian bố trí trận pháp, vô dụng khi đánh chớp nhoáng.`,
    enabled: true,
    constant: false,
    order: 95,
  },
  {
    id: `${EIDOLON_VRMMO_BUILTIN_ID_PREFIX}uid_6`,
    name: '[L3] Tầng Đời Thực 2026: RMT Đổi Đời, Showbiz, Esports & Nhân Vật Nổi Tiếng Ẩn Danh Trong Game',
    keywords: [
      'đời thực',
      'ngoài đời',
      'tiền',
      'rmt',
      'công ty',
      'showbiz',
      'idol',
      'streamer',
      'esports',
      'diễn đàn',
      'offline',
      'ẩn danh',
      'người nổi tiếng',
      'nph',
      'công bằng',
      'nhóm chat',
      'bạn thân',
      'group chat',
      'lưu diễn',
      'tour',
      'fan',
      'người hâm mộ',
      'truyền thông',
    ],
    content: `[Tầng Đời Thực 2026 & Giao Thoa Người Nổi Tiếng Trong EIDOLON: Royal Road]
1. Quy luật Đời Thực & RMT:
   - Nhân vật chính có cuộc sống thực tế riêng (tiền mặt, tiền gửi, nghề nghiệp, chi phí sinh hoạt, lịch trình cá nhân). Kiếm được Vàng/Bạc hoặc bán tác phẩm nghệ thuật/trang bị hiếm trong Royal Road có thể quy đổi qua Sàn RMT Hợp Pháp (mốc tối thiểu 10 Đồng Vàng/lệnh) để nhận tiền mặt thật về tài khoản ngân hàng.
2. Cộng đồng, Lưu Diễn & Truyền thông Đời Thực:
   - Diễn đàn Reddit, FMKorea, Hupu, Tieba và các kênh livestream Twitch, YouTube, Douyin liên tục cập nhật bảng xếp hạng Danh tiếng, các thương vụ đấu giá tác phẩm nghệ thuật/thần binh và đại chiến giữa các Siêu Công Hội song song với tin tức giải trí, lịch lưu diễn, sản phẩm âm nhạc và phản ứng thực tế của cộng đồng fan ngoài đời.
3. Người nổi tiếng & Tập đoàn Đời Thật (Ưu Tiên Đúng Lore — Cấm Tự Ghép Tên Nghệ Sĩ Giả):
   - Các tập đoàn Big Tech, Giải trí & Quỹ đầu tư: NVIDIA, Apple, Meta, Tencent, ByteDance, Samsung, HYBE, YG, SM, JYP, Universal Music, Sony Music, Live Nation, Sequoia Capital, SoftBank.
   - Nhiều ngôi sao US-UK, K-Pop, C-Biz, Tuyển thủ Esports và nhân vật đời thật cũng tạo tài khoản ẩn danh trong game để giải tỏa áp lực (VD: Jisoo, Jennie, Rosé, Lisa, Karina, Jang Wonyoung, Jungkook, Cha Eun-woo, Địch Lệ Nhiệt Ba, Bạch Lộc, Triệu Lộ Tư, Faker, Chovy, Zeus, Bin, Knight, Levi, Kai Cenat, IShowSpeed, Travis Scott, Central Cee, Diêu An Na...) — khi nhắc tới nghệ sĩ, diễn viên, idol, rapper hoặc người nổi tiếng, **chỉ gọi đúng tên đã có trong Lorebook, hồ sơ, save kế thừa hoặc lượt dẫn của người chơi**; tuyệt đối KHÔNG tự ghép tên Hàn/Trung/Âu Mỹ giả (kiểu "Bae Jin-woo") rồi bịa mác "diễn viên thực lực / ngôi sao nổi tiếng" (nếu chưa có nhân vật cụ thể thì dùng vai trò/chức danh chung đúng ngữ cảnh).
4. Điều Khoản Công Bằng & Ẩn Danh Của NPH (Chỉ Áp Dụng Công Khai — Cho Phép Hội Bạn Thân Ngoài Đời):
   - Quy định cấm công khai danh tính của Nhà phát hành và siêu AI Versailles **CHỈ áp dụng trên kênh công cộng, livestream, diễn đàn, mạng xã hội hoặc trước người lạ** — nghiêm cấm người nổi tiếng dùng danh tiếng ngoài đời kéo fan vào cày hộ, nhận tài nguyên miễn phí hoặc thao túng giá thị trường (vi phạm bị **khóa vĩnh viễn thiết bị lặn thần kinh**).
   - Trước công chúng và người lạ trong *Royal Road*, mọi người nổi tiếng vẫn chỉnh sửa ngoại hình & giọng nói để ẩn danh, tự cày từ Lv.1 trong các Làng Tân Thủ và tự chịu rủi ro chết khóa acc 24h.
   - **Ngoại lệ hoàn toàn hợp lệ cho Hội Bạn Thân Ngoài Đời & Nhóm Chat Chung:** Người chơi và các thành viên trong **hội bạn thân quen biết sẵn ngoài đời thực** (bao gồm Justin Bieber, Zack Bia, BLACKPINK, Tyler, Kendall, Kylie, Fai, Simi, Haze... hoặc mọi nhóm bạn thân đã khai báo trong tiểu sử/hồ sơ) đã biết rõ thân phận nhau từ trước và **hoàn toàn được phép** gọi tên nhau, nhắc tới việc cùng mua máy chơi game, chia sẻ IGN (tên nhân vật), làng xuất phát và hẹn lập tổ đội với nhau trong **nhóm chat chung ngoài đời thực** mà không vi phạm quy định.`,
    enabled: true,
    constant: false,
    order: 94,
  },
];

export function isEidolonVrmmoBuiltInEntry(entry: WorldLorebookEntry): boolean {
  return typeof entry.id === 'string' && entry.id.startsWith(EIDOLON_VRMMO_BUILTIN_ID_PREFIX);
}

export function getEidolonVrmmoBuiltInLorebookEntries(): WorldLorebookEntry[] {
  return RAW_EIDOLON_VRMMO_BUILTIN_ENTRIES.map((e) => ({
    ...e,
    keywords: [...e.keywords],
  }));
}

export function stripEidolonVrmmoBuiltInLorebook(
  entries?: WorldLorebookEntry[],
): WorldLorebookEntry[] {
  if (!Array.isArray(entries)) return [];
  return entries.filter((e) => !isEidolonVrmmoBuiltInEntry(e));
}

export function mergeWithEidolonVrmmoBuiltInLorebook(
  existing?: WorldLorebookEntry[],
): WorldLorebookEntry[] {
  const customOnly = stripEidolonVrmmoBuiltInLorebook(existing);
  return [...getEidolonVrmmoBuiltInLorebookEntries(), ...customOnly];
}

export interface EidolonHiddenClassOption {
  id: string;
  number: number;
  name: string;
  baseOrigin: string;
  category: EidolonClassCategory;
  tiers: [string, string, string, string];
  evolutionPath: string;
  ability: string;
  drawback: string;
  starterSkills: string[];
  isProductionOrArt: boolean;
}

export const EIDOLON_36_HIDDEN_CLASSES: readonly EidolonHiddenClassOption[] = [
  {
    id: 'hidden_skywalker',
    number: 1,
    name: 'Kẻ Du Hành Bầu Trời (Skywalker)',
    baseOrigin: 'Kỵ Sĩ Bầu Trời / Cung Thủ / Du Hiệp',
    category: 'Chiến Đấu',
    tiers: ['Kẻ Du Hành Bầu Trời', 'Ngự Phong Không Hành Giả', 'Thiên Khung Du Hiệp Thánh', 'Chúa Tể Khí Lưu Skyreach'],
    evolutionPath: 'Kẻ Du Hành Bầu Trời → Ngự Phong Không Hành Giả → Thiên Khung Du Hiệp Thánh → Chúa Tể Khí Lưu Skyreach',
    ability: 'Điều khiển đảo bay & khí lưu tại Skyreach, cơ động trên không cực cao.',
    drawback: 'Giáp nhẹ yếu cận chiến trực diện.',
    starterSkills: ['Ngự Khí Lưu Không Chiến', 'Bộ Pháp Xuyên Mây'],
    isProductionOrArt: false,
  },
  {
    id: 'hidden_godslayer',
    number: 2,
    name: 'Thợ Săn Thần Linh (Godslayer)',
    baseOrigin: 'Kiếm Sĩ / Đại Kiếm Sĩ / Thương Thủ / Thợ Săn Quái Vật',
    category: 'Chiến Đấu',
    tiers: ['Thợ Săn Thần Linh', 'Trảm Cự Thú Liệp Nhân', 'Phá Thần Chiến Thánh', 'Sát Thần Vĩnh Hằng'],
    evolutionPath: 'Thợ Săn Thần Linh → Trảm Cự Thú Liệp Nhân → Phá Thần Chiến Thánh → Sát Thần Vĩnh Hằng',
    ability: 'Tăng sát thương chuẩn lên Boss cấp cao và sinh vật khổng lồ.',
    drawback: 'Phòng thủ thấp, dễ tử vong nếu ăn trọn đòn diện rộng.',
    starterSkills: ['Phá Giáp Cự Thú', 'Trảm Điểm Yếu Boss'],
    isProductionOrArt: false,
  },
  {
    id: 'hidden_skill_thief',
    number: 3,
    name: 'Kẻ Đánh Cắp Kỹ Năng (Skill Thief)',
    baseOrigin: 'Sát Thủ / Đạo Tặc Kho Báu / Huyễn Thuật Sư',
    category: 'Chiến Đấu',
    tiers: ['Kẻ Đánh Cắp Kỹ Năng', 'Mô Phỏng Đạo Ảnh', 'Vạn Kỹ Huyễn Đạo Sư', 'Hư Không Đoạt Kỹ Đế'],
    evolutionPath: 'Kẻ Đánh Cắp Kỹ Năng → Mô Phỏng Đạo Ảnh → Vạn Kỹ Huyễn Đạo Sư → Hư Không Đoạt Kỹ Đế',
    ability: 'Sao chép tạm thời 1 kỹ năng vừa quan sát ở bậc Sơ cấp.',
    drawback: 'Thời gian hồi chiêu cực lâu, tiêu hao MP lớn.',
    starterSkills: ['Quan Sát Mô Phỏng', 'Ẩn Thân Đạo Ảnh'],
    isProductionOrArt: false,
  },
  {
    id: 'hidden_puppeteer',
    number: 4,
    name: 'Nghệ Nhân Rối Cơ Giới (Puppeteer)',
    baseOrigin: 'Kỹ Sư Ma Đạo Cơ Giới / Triệu Hồi Sư',
    category: 'Sản Xuất & Nghệ Thuật',
    tiers: ['Nghệ Nhân Rối Cơ Giới', 'Khôi Lỗi Ma Đạo Sư', 'Thiên Cơ Khôi Lỗi Tông Sư', 'Vạn Tượng Cơ Giới Đế'],
    evolutionPath: 'Nghệ Nhân Rối Cơ Giới → Khôi Lỗi Ma Đạo Sư → Thiên Cơ Khôi Lỗi Tông Sư → Vạn Tượng Cơ Giới Đế',
    ability: 'Điều khiển rối gỗ/kim loại chiến đấu thay thế nhược điểm cận chiến.',
    drawback: 'Tốn nguyên liệu bảo dưỡng đắt đỏ, bản thể cực yếu.',
    starterSkills: ['Thao Túng Dây Ma Lực', 'Chế Tạo & Bảo Dưỡng Rối'],
    isProductionOrArt: true,
  },
  {
    id: 'hidden_void_walker',
    number: 5,
    name: 'Kẻ Gác Đền Hư Không (Void Walker)',
    baseOrigin: 'Sát Thủ / Thuật Sĩ Thời Không / Kiếm Ma',
    category: 'Chiến Đấu',
    tiers: ['Kẻ Gác Đền Hư Không', 'Hư Không Hành Giả', 'Phá Giới Thủ Môn Nhân', 'Hư Vô Chi Chủ'],
    evolutionPath: 'Kẻ Gác Đền Hư Không → Hư Không Hành Giả → Phá Giới Thủ Môn Nhân → Hư Vô Chi Chủ',
    ability: 'Mở khóa tại Vực Thẳm Cấm Kỵ, xuyên qua kết giới ngắn hạn và dịch chuyển cự ly ngắn.',
    drawback: 'Tiêu hao MP khổng lồ, suy yếu nếu cạn năng lượng.',
    starterSkills: ['Bước Nhảy Hư Không', 'Cắt Xuyên Kết Giới'],
    isProductionOrArt: false,
  },
  {
    id: 'hidden_vampire_noble',
    number: 6,
    name: 'Huyết Tộc Quý Tộc (Vampire Noble)',
    baseOrigin: 'Hắc Kỵ Sĩ / Kiếm Ma / Huyết Pháp',
    category: 'Chiến Đấu',
    tiers: ['Huyết Tộc Quý Tộc', 'Huyết Nguyệt Bá Tước', 'Huyết Ảnh Công Tước', 'Huyết Tộc Thủy Tổ'],
    evolutionPath: 'Huyết Tộc Quý Tộc → Huyết Nguyệt Bá Tước → Huyết Ảnh Công Tước → Huyết Tộc Thủy Tổ',
    ability: 'Hút máu hồi phục nhẹ qua đòn đánh và kỹ năng đêm; ban ngày vẫn hoạt động và giao chiến bình thường (không bị giảm 40% toàn chỉ số dưới nắng, chỉ bớt phần cộng hưởng bóng tối/hút máu tăng cường về đêm).',
    drawback: 'Lạm dụng huyết thuật tốn thêm sinh lực/ma lực duy trì và hao mòn trang bị/thể lực thực tế, không có miễn nhiễm sát thương chí mạng.',
    starterSkills: ['Huyết Ấn Hấp Thu', 'Dạ Ảnh Huyết Kiếm'],
    isProductionOrArt: false,
  },
  {
    id: 'hidden_dragonborn',
    number: 7,
    name: 'Long Hồn Chiến Sĩ (Dragonborn)',
    baseOrigin: 'Long Kỵ Sĩ / Cuồng Chiến Binh / Đấu Sĩ Giác Đấu',
    category: 'Chiến Đấu',
    tiers: ['Long Hồn Chiến Sĩ', 'Bán Long Chiến Tướng', 'Long Huyết Chiến Thánh', 'Cổ Long Chiến Đế'],
    evolutionPath: 'Long Hồn Chiến Sĩ → Bán Long Chiến Tướng → Long Huyết Chiến Thánh → Cổ Long Chiến Đế',
    ability: 'Hóa thân bán long tăng mạnh chỉ số trong 3 phút.',
    drawback: 'Sau khi hết hiệu lực rơi vào trạng thái suy yếu cạn thể lực 30 phút.',
    starterSkills: ['Kích Hoạt Long Hồn', 'Long Lực Trảm'],
    isProductionOrArt: false,
  },
  {
    id: 'hidden_fate_gambler',
    number: 8,
    name: 'Con Bạc Vận Mệnh (Fate Gambler)',
    baseOrigin: 'Đạo Tặc / Lính Đánh Thuê / Thương Nhân',
    category: 'Hỗ Trợ',
    tiers: ['Con Bạc Vận Mệnh', 'Đổ Thần Sa Mạc', 'Xúc Xắc Vận Mệnh Sư', 'Chúa Tể Xác Suất'],
    evolutionPath: 'Con Bạc Vận Mệnh → Đổ Thần Sa Mạc → Xúc Xắc Vận Mệnh Sư → Chúa Tể Xác Suất',
    ability: 'Mở khóa tại sòng bạc ngầm Đại Sa Mạc; tăng tỷ lệ rớt đồ/bạo kích.',
    drawback: 'Có xác suất gặp rủi ro phản phệ ngược tương đương.',
    starterSkills: ['Tung Xúc Xắc Vận Mệnh', 'Đánh Cược Bạo Kích'],
    isProductionOrArt: false,
  },
  {
    id: 'hidden_fortress_architect',
    number: 9,
    name: 'Ma Đạo Pháo Đài Sư (Fortress Architect)',
    baseOrigin: 'Kiến Trúc Sư / Kỵ Sĩ Khiên / Kỹ Sư Ma Đạo',
    category: 'Sản Xuất & Nghệ Thuật',
    tiers: ['Ma Đạo Pháo Đài Sư', 'Chiến Địa Công Trình Sư', 'Bất Hoại Pháo Đài Tông Sư', 'Thiên Cơ Thành Lũy Thần'],
    evolutionPath: 'Ma Đạo Pháo Đài Sư → Chiến Địa Công Trình Sư → Bất Hoại Pháo Đài Tông Sư → Thiên Cơ Thành Lũy Thần',
    ability: 'Dựng công sự phòng thủ và tháp pháo ma đạo tạm thời giữa trận.',
    drawback: 'Không thể di chuyển khi đang duy trì công sự.',
    starterSkills: ['Dựng Lũy Ma Đạo', 'Triển Khai Tháp Pháo Dã Chiến'],
    isProductionOrArt: true,
  },
  {
    id: 'hidden_inquisitor',
    number: 10,
    name: 'Kẻ Phán Xét Tội Ác (Inquisitor)',
    baseOrigin: 'Thánh Kỵ Sĩ / Tu Sĩ Chiến Đấu / Hộ Vệ Hoàng Gia',
    category: 'Chiến Đấu',
    tiers: ['Kẻ Phán Xét Tội Ác', 'Thiết Huyết Thẩm Phán Quan', 'Thánh Hỏa Tru Tà Sứ', 'Tối Cao Phán Quyết Đế'],
    evolutionPath: 'Kẻ Phán Xét Tội Ác → Thiết Huyết Thẩm Phán Quan → Thánh Hỏa Tru Tà Sứ → Tối Cao Phán Quyết Đế',
    ability: 'Chuyên săn Hải Tặc & người chơi PK đỏ tên, tăng sát thương lên mục tiêu có tội ác.',
    drawback: 'Bị khóa kỹ năng nếu bản thân vi phạm luật lệ hoặc giết nhầm người vô tội.',
    starterSkills: ['Ấn Ký Truy Nã', 'Trừng Phạt Đỏ Tên'],
    isProductionOrArt: false,
  },
  {
    id: 'hidden_sky_dragon_breeder',
    number: 11,
    name: 'Người Chăn Rồng Đảo Bay (Sky-Dragon Breeder)',
    baseOrigin: 'Hiền Giả Thuần Hóa / Long Kỵ Sĩ',
    category: 'Hỗ Trợ',
    tiers: ['Người Chăn Rồng Đảo Bay', 'Ngự Phi Long Sư', 'Thiên Long Thuần Dưỡng Tông Sư', 'Long Cốc Chi Chủ'],
    evolutionPath: 'Người Chăn Rồng Đảo Bay → Ngự Phi Long Sư → Thiên Long Thuần Dưỡng Tông Sư → Long Cốc Chi Chủ',
    ability: 'Ấp nở & thuần dưỡng rồng bay tại Skyreach.',
    drawback: 'Tốn cực nhiều vàng, thịt quái và thời gian chăm sóc.',
    starterSkills: ['Thuần Dưỡng Phi Long', 'Khế Ước Tổ Rồng'],
    isProductionOrArt: false,
  },
  {
    id: 'hidden_mythic_forger',
    number: 12,
    name: 'Nghệ Nhân Đúc Thần Binh (Mythic Forger)',
    baseOrigin: 'Thợ Rèn Thần Khí / Thợ Mỏ & Khảo Cổ',
    category: 'Sản Xuất & Nghệ Thuật',
    tiers: ['Nghệ Nhân Đúc Thần Binh', 'Khazad Lò Rèn Đại Sư', 'Thần Binh Chú Tạo Tông Sư', 'Tạo Hóa Thần Tượng'],
    evolutionPath: 'Nghệ Nhân Đúc Thần Binh → Khazad Lò Rèn Đại Sư → Thần Binh Chú Tạo Tông Sư → Tạo Hóa Thần Tượng',
    ability: 'Mở khóa tại Đế Chế Lò Rèn Khazad, chế tác vũ khí chất lượng Sử Thi/Truyền Thuyết.',
    drawback: 'Lực chiến cận chiến bản thân yếu.',
    starterSkills: ['Rèn Dung Nham Khazad', 'Thẩm Định Quặng Hiếm'],
    isProductionOrArt: true,
  },
  {
    id: 'hidden_lone_wolf',
    number: 13,
    name: 'Độc Hành Hiệp Khách (Lone Wolf)',
    baseOrigin: 'Đấu Sĩ Song Đao / Kiếm Sĩ / Sát Thủ',
    category: 'Chiến Đấu',
    tiers: ['Độc Hành Hiệp Khách', 'Cô Lang Chiến Khách', 'Độc Bộ Kiếm Tôn', 'Vô Song Độc Hành Đế'],
    evolutionPath: 'Độc Hành Hiệp Khách → Cô Lang Chiến Khách → Độc Bộ Kiếm Tôn → Vô Song Độc Hành Đế',
    ability: 'Tăng 15% toàn chỉ số khi đi một mình không lập tổ đội.',
    drawback: 'Bị khóa hoàn toàn buff đồng đội và dịch vụ tổ đội.',
    starterSkills: ['Ý Chí Cô Lang', 'Sinh Tồn Độc Hành'],
    isProductionOrArt: false,
  },
  {
    id: 'hidden_info_broker',
    number: 14,
    name: 'Nhà Buôn Tin Tức Ngầm (Information Broker)',
    baseOrigin: 'Thương Nhân Liên Lục Địa / Đạo Tặc',
    category: 'Sản Xuất & Nghệ Thuật',
    tiers: ['Nhà Buôn Tin Tức Ngầm', 'Mạng Lưới Tình Báo Sư', 'Ảnh Giới Môi Giới Vương', 'Toàn Tri Hắc Thị Đế'],
    evolutionPath: 'Nhà Buôn Tin Tức Ngầm → Mạng Lưới Tình Báo Sư → Ảnh Giới Môi Giới Vương → Toàn Tri Hắc Thị Đế',
    ability: 'Mua bán bí mật NPC, vị trí Boss ẩn & bản đồ nhiệm vụ ẩn.',
    drawback: 'Chỉ số chiến đấu thấp.',
    starterSkills: ['Thu Thập Tình Báo NPC', 'Giải Mã Bản Đồ Ẩn'],
    isProductionOrArt: true,
  },
  {
    id: 'hidden_spirit_envoy',
    number: 15,
    name: 'Sứ Giả Tinh Linh (Spirit Envoy)',
    baseOrigin: 'Triệu Hồi Sư / Vu Sư Bộ Lạc / Cung Thủ',
    category: 'Hỗ Trợ',
    tiers: ['Sứ Giả Tinh Linh', 'Sylvana Khế Ước Sư', 'Đại Tinh Linh Hiền Giả', 'Tự Nhiên Tinh Linh Vương'],
    evolutionPath: 'Sứ Giả Tinh Linh → Sylvana Khế Ước Sư → Đại Tinh Linh Hiền Giả → Tự Nhiên Tinh Linh Vương',
    ability: 'Mở khóa tại Rừng Thiêng Sylvana nhờ Affinity cao với tộc Tinh Linh, gọi tinh linh tự nhiên trợ chiến.',
    drawback: 'Bị giảm sức mạnh ở vùng đất chết/hỏa sơn.',
    starterSkills: ['Khế Ước Tinh Linh Rừng', 'Cộng Hưởng Tự Nhiên'],
    isProductionOrArt: false,
  },
  {
    id: 'hidden_chrono_observer',
    number: 16,
    name: 'Người Quan Sát Thời Khắc (Chrono Observer)',
    baseOrigin: 'Thuật Sĩ Thời Không / Tiên Tri',
    category: 'Hỗ Trợ',
    tiers: ['Người Quan Sát Thời Khắc', 'Thời Quang Khuy Thị Sư', 'Thiên Cơ Thời Khắc Hiền Giả', 'Kẻ Gác Dòng Thời Gian'],
    evolutionPath: 'Người Quan Sát Thời Khắc → Thời Quang Khuy Thị Sư → Thiên Cơ Thời Khắc Hiền Giả → Kẻ Gác Dòng Thời Gian',
    ability: 'Giảm 15% thời gian hồi chiêu cá nhân và nhìn trước 1 giây quỹ đạo đòn đánh.',
    drawback: 'Tiêu hao MP cực lớn, thể lực mỏng.',
    starterSkills: ['Dự Đoán 1 Giây', 'Nén Nhịp Hồi Chiêu'],
    isProductionOrArt: false,
  },
  {
    id: 'hidden_siege_commander',
    number: 17,
    name: 'Thống Soái Công Thành (Siege Commander)',
    baseOrigin: 'Kỵ Sĩ Trọng Giáp / Lính Đánh Thuê / Thánh Kỵ Sĩ',
    category: 'Chiến Đấu',
    tiers: ['Thống Soái Công Thành', 'Quân Đoàn Tổng Tư Lệnh', 'Bá Chủ Chiến Trường', 'Vạn Quân Đại Nguyên Soái'],
    evolutionPath: 'Thống Soái Công Thành → Quân Đoàn Tổng Tư Lệnh → Bá Chủ Chiến Trường → Vạn Quân Đại Nguyên Soái',
    ability: 'Tăng mạnh hiệu quả chỉ huy và sĩ khí quân đoàn trong đại chiến công hội.',
    drawback: 'Solo 1v1 rất yếu.',
    starterSkills: ['Hiệu Lệnh Công Thành', 'Cổ Vũ Sĩ Khí Quân Đoàn'],
    isProductionOrArt: false,
  },
  {
    id: 'hidden_phantom_pirate',
    number: 18,
    name: 'Thuyền Trưởng Hải Tặc Ma Đạo (Phantom Pirate Captain)',
    baseOrigin: 'Đao Phủ / Xạ Thủ Súng Ma Pháp / Vũ Công Chiến Trận',
    category: 'Chiến Đấu',
    tiers: ['Thuyền Trưởng Hải Tặc Ma Đạo', 'U Linh Hạm Trưởng', 'Hải Vực Bá Vương', 'Bất Tử Hải Hoàng'],
    evolutionPath: 'Thuyền Trưởng Hải Tặc Ma Đạo → U Linh Hạm Trưởng → Hải Vực Bá Vương → Bất Tử Hải Hoàng',
    ability: 'Mở khóa tại Hải Vực Vô Tận, triệu hồi tàu ma và pháo hạm.',
    drawback: 'Chỉ phát huy sức mạnh khi lái tàu trên biển, lên bờ giảm mạnh chỉ số.',
    starterSkills: ['Điều Khiển U Linh Hạm', 'Loạt Pháo Hạm Ma Đạo'],
    isProductionOrArt: false,
  },
  {
    id: 'hidden_sovereign_undead',
    number: 19,
    name: 'Vong Linh Quân Chủ (Sovereign of the Undead)',
    baseOrigin: 'Tử Linh Pháp Sư / Necromancer',
    category: 'Chiến Đấu',
    tiers: ['Vong Linh Quân Chủ', 'Hắc Ám Triệu Hoán Vương', 'Minh Giới Chi Chủ', 'Tử Thần Vĩnh Hằng'],
    evolutionPath: 'Vong Linh Quân Chủ → Hắc Ám Triệu Hoán Vương → Minh Giới Chi Chủ → Tử Thần Vĩnh Hằng',
    ability: 'Hấp thụ tàn hồn Boss triệu hồi Tướng Xương có ý thức riêng.',
    drawback: 'Tốn gấp đôi MP duy trì, bị khắc chế nặng bởi phép Thánh Quang và không nhận hồi máu từ Mục Sư thường.',
    starterSkills: ['Chiêu Hồn Tướng Xương', 'Hắc Ám Khế Ước Vong Linh'],
    isProductionOrArt: false,
  },
  {
    id: 'hidden_bloodmoon_blademaster',
    number: 20,
    name: 'Kiếm Ma Huyết Nguyệt (Bloodmoon Blademaster)',
    baseOrigin: 'Kiếm Ma / Spellblade & Kiếm Sĩ',
    category: 'Chiến Đấu',
    tiers: ['Kiếm Ma Huyết Nguyệt', 'Huyết Nguyệt Kiếm Sư', 'Huyết Ảnh Kiếm Đế', 'Hỗn Nguyên Huyết Nguyệt Thần'],
    evolutionPath: 'Kiếm Ma Huyết Nguyệt → Huyết Nguyệt Kiếm Sư → Huyết Ảnh Kiếm Đế → Hỗn Nguyên Huyết Nguyệt Thần',
    ability: 'Đốt HP bản thân tung kiếm khí huyết quang xuyên giáp, cộng hưởng hút máu và ma lực lưỡi kiếm.',
    drawback: 'Tự rút máu liên tục khi kích hoạt trạng thái bộc phát.',
    starterSkills: ['Huyết Quang Xuyên Giáp Trảm', 'Bộc Phát Huyết Nguyệt'],
    isProductionOrArt: false,
  },
  {
    id: 'hidden_fallen_seraph',
    number: 21,
    name: 'Thánh Kỵ Sĩ Sa Ngã (Fallen Seraph Knight)',
    baseOrigin: 'Hắc Kỵ Sĩ / Dark Knight & Thánh Kỵ Sĩ / Paladin',
    category: 'Chiến Đấu',
    tiers: ['Thánh Kỵ Sĩ Sa Ngã', 'Ám Diệu Phán Quyết Kỵ', 'Vực Sâu Đọa Thiên Sứ', 'Hắc Ám Thánh Hoàng'],
    evolutionPath: 'Thánh Kỵ Sĩ Sa Ngã → Ám Diệu Phán Quyết Kỵ → Vực Sâu Đọa Thiên Sứ → Hắc Ám Thánh Hoàng',
    ability: 'Song tu Thánh Quang & Hắc Ám (Dark Knight), hấp thụ sát thương và phản sát thương chuẩn bóng tối.',
    drawback: 'Bị Thánh Điện truy nã nếu lộ thân phận, độ bền giáp hao nhanh gấp đôi.',
    starterSkills: ['Quang Ám Song Trảm', 'Phản Chấn Hắc Ám'],
    isProductionOrArt: false,
  },
  {
    id: 'hidden_faceless_phantom',
    number: 22,
    name: 'Thích Khách Vô Diện (Faceless Phantom)',
    baseOrigin: 'Sát Thủ & Ninja / Hạ Nhẫn',
    category: 'Chiến Đấu',
    tiers: ['Thích Khách Vô Diện', 'Vô Ảnh Huyễn Sát', 'Hư Không Nhẫn Đế', 'Vô Hình Ám Thần'],
    evolutionPath: 'Thích Khách Vô Diện → Vô Ảnh Huyễn Sát → Hư Không Nhẫn Đế → Vô Hình Ám Thần',
    ability: 'Ẩn mình tuyệt đối trong bóng tối, ngụy trang ngoại hình & giọng nói 5 phút, bạo kích điểm yếu.',
    drawback: 'Phòng thủ cực thấp, lộ nguyên hình ngay khi dính sát thương diện rộng.',
    starterSkills: ['Dịch Dung Vô Diện', 'Ảnh Sát Điểm Yếu'],
    isProductionOrArt: false,
  },
  {
    id: 'hidden_void_bullet_marksman',
    number: 23,
    name: 'Xạ Thủ Ma Đạn Hư Không (Void-Bullet Marksman)',
    baseOrigin: 'Xạ Thủ Súng Ma Pháp, Cung Thủ & Nỏ Thủ Cơ Giới',
    category: 'Chiến Đấu',
    tiers: ['Xạ Thủ Ma Đạn Hư Không', 'Không Gian Pháo Thủ', 'Phá Giới Thần Xạ', 'Hư Không Ma Pháo Đế'],
    evolutionPath: 'Xạ Thủ Ma Đạn Hư Không → Không Gian Pháo Thủ → Phá Giới Thần Xạ → Hư Không Ma Pháo Đế',
    ability: 'Bắn đạn không gian tầm siêu xa xuyên vật cản.',
    drawback: 'Nạp đạn chậm, phải đứng bất động 2 giây khi ngắm bắn.',
    starterSkills: ['Nạp Đạn Không Gian', 'Xạ Kích Xuyên Giới'],
    isProductionOrArt: false,
  },
  {
    id: 'hidden_heaven_pugilist',
    number: 24,
    name: 'Võ Đế Phá Thiên (Heaven-Shattering Pugilist)',
    baseOrigin: 'Võ Sư Quyền Đạo / Monk',
    category: 'Chiến Đấu',
    tiers: ['Võ Đế Phá Thiên', 'Phá Giáp Quyền Tôn', 'Cương Nhu Võ Thánh', 'Đấu Chiến Phá Thiên Đế'],
    evolutionPath: 'Võ Đế Phá Thiên → Phá Giáp Quyền Tôn → Cương Nhu Võ Thánh → Đấu Chiến Phá Thiên Đế',
    ability: 'Tay không phá hủy vũ khí/khiên địch bằng nội kình thuần túy.',
    drawback: 'Cấm trang bị mọi loại vũ khí, tầm đánh cực ngắn.',
    starterSkills: ['Nội Kình Phá Binh', 'Thốn Kình Liên Hoàn'],
    isProductionOrArt: false,
  },
  {
    id: 'hidden_archmage_chaos',
    number: 25,
    name: 'Đại Phù Thủy Hỗn Mang (Archmage of Chaos)',
    baseOrigin: 'Pháp Sư Nguyên Tố, Hỏa/Băng/Lôi Pháp Sư',
    category: 'Chiến Đấu',
    tiers: ['Đại Phù Thủy Hỗn Mang', 'Hỗn Nguyên Hiền Giả', 'Nguyên Tố Hủy Diệt Sư', 'Chúa Tể Hỗn Nguyên'],
    evolutionPath: 'Đại Phù Thủy Hỗn Mang → Hỗn Nguyên Hiền Giả → Nguyên Tố Hủy Diệt Sư → Chúa Tể Hỗn Nguyên',
    ability: 'Dung hợp 2 nguyên tố trái ngược gây nổ diện rộng.',
    drawback: 'Có 15% tỷ lệ phản phệ tự gây thương tích nếu chưa đạt Mastery Bậc thầy.',
    starterSkills: ['Dung Hợp Nguyên Tố', 'Bạo Liệt Hỗn Mang'],
    isProductionOrArt: false,
  },
  {
    id: 'hidden_requiem_maestro',
    number: 26,
    name: 'Nhạc Sư Chiêu Hồn Khúc (Requiem Maestro)',
    baseOrigin: 'Nhạc Công Chiến Trường / Bard',
    category: 'Hỗ Trợ',
    tiers: ['Nhạc Sư Chiêu Hồn Khúc', 'Thiên Âm Mê Hồn Sư', 'Linh Hồn Nhạc Thánh', 'Thần Khúc Sáng Thế'],
    evolutionPath: 'Nhạc Sư Chiêu Hồn Khúc → Thiên Âm Mê Hồn Sư → Linh Hồn Nhạc Thánh → Thần Khúc Sáng Thế',
    ability: 'Gảy đàn thao túng cảm xúc, buff cuồng nộ hoặc ru ngủ quái vật/địch thủ.',
    drawback: 'Không có sát thương trực diện, bị ngắt chiêu ngay khi trúng đòn.',
    starterSkills: ['Chiêu Hồn Khúc', 'Âm Luật Thao Túng'],
    isProductionOrArt: false,
  },
  {
    id: 'hidden_moonlight_sculptor',
    number: 27,
    name: 'Thợ Điêu Khắc Ánh Trăng (Moonlight Sculptor)',
    baseOrigin: 'Nhà Điêu Khắc / Sculptor',
    category: 'Sản Xuất & Nghệ Thuật',
    tiers: ['Thợ Điêu Khắc Ánh Trăng', 'Nguyệt Ảnh Tạc Tượng Sư', 'Nghệ Thuật Tông Sư', 'Thần Tượng Sáng Thế'],
    evolutionPath: 'Thợ Điêu Khắc Ánh Trăng → Nguyệt Ảnh Tạc Tượng Sư → Nghệ Thuật Tông Sư → Thần Tượng Sáng Thế',
    ability: 'Thổi hồn vào tượng gỗ/đá/băng tạo sinh vật trợ chiến và tăng Art cực cao.',
    drawback: 'Chỉ số chiến đấu gốc thấp, duy trì tượng tốn nguyên liệu quý.',
    starterSkills: ['Nguyệt Quang Điêu Khắc Thuật', 'Ban Sinh Mệnh Tượng'],
    isProductionOrArt: true,
  },
  {
    id: 'hidden_soul_forging_grandmaster',
    number: 28,
    name: 'Tông Sư Đúc Hồn Binh (Soul-Forging Grandmaster)',
    baseOrigin: 'Thợ Rèn Thần Khí / Blacksmith',
    category: 'Sản Xuất & Nghệ Thuật',
    tiers: ['Tông Sư Đúc Hồn Binh', 'Linh Hồn Chú Tạo Sư', 'Thần Khí Đại Sư', 'Tạo Hóa Thần Tượng'],
    evolutionPath: 'Tông Sư Đúc Hồn Binh → Linh Hồn Chú Tạo Sư → Thần Khí Đại Sư → Tạo Hóa Thần Tượng',
    ability: 'Rèn linh hồn quái Tinh Anh vào vũ khí tạo trang bị có linh tính.',
    drawback: 'Lực chiến solo yếu, cần tổ đội bảo kê đi săn nguyên liệu.',
    starterSkills: ['Chú Hồn Luyện Binh', 'Cảm Ứng Linh Tính Vũ Khí'],
    isProductionOrArt: true,
  },
  {
    id: 'hidden_forbidden_alchemist',
    number: 29,
    name: 'Đại Sư Cổ Thuật Cấm Kỵ (Forbidden Alchemist)',
    baseOrigin: 'Nhà Giả Kim & Độc Sư',
    category: 'Sản Xuất & Nghệ Thuật',
    tiers: ['Đại Sư Cổ Thuật Cấm Kỵ', 'Cổ Phương Độc Dược Sư', 'Luyện Đan Tông Sư', 'Dược Độc Ma Thần'],
    evolutionPath: 'Đại Sư Cổ Thuật Cấm Kỵ → Cổ Phương Độc Dược Sư → Luyện Đan Tông Sư → Dược Độc Ma Thần',
    ability: 'Chế tạo đan dược biến dị vượt ngưỡng tạm thời hoặc độc ăn mòn giáp Boss.',
    drawback: 'Gây suy yếu toàn diện sau khi hết thời gian hiệu lực.',
    starterSkills: ['Luyện Đan Biến Dị', 'Độc Dịch Ăn Mòn'],
    isProductionOrArt: true,
  },
  {
    id: 'hidden_abyssal_mogul',
    number: 30,
    name: 'Thương Đế Chợ Đen Liên Server (Abyssal Syndicate Mogul)',
    baseOrigin: 'Thương Nhân Liên Lục Địa',
    category: 'Sản Xuất & Nghệ Thuật',
    tiers: ['Thương Đế Chợ Đen', 'Hội Trưởng Hắc Thị', 'Hoàng Kim Tài Phiệt', 'Thần Tài Đế Quốc'],
    evolutionPath: 'Thương Đế Chợ Đen → Hội Trưởng Hắc Thị → Hoàng Kim Tài Phiệt → Thần Tài Đế Quốc',
    ability: 'Giảm 50% thuế đấu giá, mở khóa chợ đen NPC và thông tin đấu giá ngầm.',
    drawback: 'Không có kỹ năng chiến đấu, phải thuê lính đánh thuê bảo vệ.',
    starterSkills: ['Giám Định Hắc Thị', 'Đàm Phán Giảm Thuế'],
    isProductionOrArt: true,
  },
  {
    id: 'hidden_abyssal_gourmet',
    number: 31,
    name: 'Thực Thần Dị Giới (Abyssal Gourmet)',
    baseOrigin: 'Đầu Bếp Hoàng Gia',
    category: 'Sản Xuất & Nghệ Thuật',
    tiers: ['Thực Thần Dị Giới', 'Linh Thực Ngự Trù', 'Mỹ Thực Tiên Tông', 'Thực Thần Nhân Gian'],
    evolutionPath: 'Thực Thần Dị Giới → Linh Thực Ngự Trù → Mỹ Thực Tiên Tông → Thực Thần Nhân Gian',
    ability: 'Nấu nguyên liệu quái Tinh Anh thành món giảm 50% tụt Thể lực/Độ đói trong 6 giờ và kháng môi trường khắc nghiệt.',
    drawback: 'Nguyên liệu đắt đỏ, không có kỹ năng chiến đấu.',
    starterSkills: ['Chế Biến Linh Thực Quái', 'Ẩm Thực Kháng Môi Trường'],
    isProductionOrArt: true,
  },
  {
    id: 'hidden_relic_excavator',
    number: 32,
    name: 'Kẻ Khai Quật Di Tích Cổ (Relic Excavator)',
    baseOrigin: 'Thợ Mỏ & Khảo Cổ',
    category: 'Sản Xuất & Nghệ Thuật',
    tiers: ['Kẻ Khai Quật Di Tích Cổ', 'Thợ Săn Mật Thất', 'Cổ Ngữ Đại Sư', 'Chủ Nhân Di Tích Thần'],
    evolutionPath: 'Kẻ Khai Quật Di Tích Cổ → Thợ Săn Mật Thất → Cổ Ngữ Đại Sư → Chủ Nhân Di Tích Thần',
    ability: 'Cảm ứng mật thất ẩn, giải mã cổ ngữ hầm ngầm và khai thác quặng hiếm Mithril/Tinh Kim.',
    drawback: 'Hành trang nặng, tốc độ di chuyển chậm.',
    starterSkills: ['Cảm Ứng Mật Thất Cổ', 'Khai Thác Quặng Hiếm'],
    isProductionOrArt: true,
  },
  {
    id: 'hidden_soul_seal_painter',
    number: 33,
    name: 'Họa Sư Phong Ấn Hồn Ảnh (Soul-Seal Painter)',
    baseOrigin: 'Họa Sĩ Ma Pháp',
    category: 'Sản Xuất & Nghệ Thuật',
    tiers: ['Họa Sư Phong Ấn Hồn Ảnh', 'Hồn Ảnh Đan Thanh Sư', 'Thiên Cơ Họa Thánh', 'Bút Thần Sáng Thế'],
    evolutionPath: 'Họa Sư Phong Ấn Hồn Ảnh → Hồn Ảnh Đan Thanh Sư → Thiên Cơ Họa Thánh → Bút Thần Sáng Thế',
    ability: 'Vẽ chân dung tăng vọt Affinity với NPC, vẽ bản đồ chính xác 100% và phong ấn tạm linh hồn quái yếu vào tranh.',
    drawback: 'Mực vẽ tốn kém, máu cực mỏng.',
    starterSkills: ['Đan Thanh Phong Hồn', 'Họa Đồ Địa Hình Chuẩn Xác'],
    isProductionOrArt: true,
  },
  {
    id: 'hidden_fate_weaver',
    number: 34,
    name: 'Kẻ Dệt Sợi Vận Mệnh (Fate Weaver)',
    baseOrigin: 'Tiên Tri / Chiêm Tinh Sư & Mục Sư',
    category: 'Hỗ Trợ',
    tiers: ['Kẻ Dệt Sợi Vận Mệnh', 'Thiên Cơ Chiêm Tinh Sư', 'Vận Mệnh Hiền Giả', 'Chúa Tể Tinh Tú'],
    evolutionPath: 'Kẻ Dệt Sợi Vận Mệnh → Thiên Cơ Chiêm Tinh Sư → Vận Mệnh Hiền Giả → Chúa Tể Tinh Tú',
    ability: 'Phát hiện trước bẫy cơ quan hầm ngục hoặc gieo quẻ tăng nhẹ Luck cho cả tổ đội 1 lần/ngày.',
    drawback: 'Cạn sạch MP và rơi vào trạng thái suy yếu 30 phút sau khi dùng.',
    starterSkills: ['Gieo Quẻ Vận Mệnh', 'Cảm Ứng Bẫy Hầm Ngục'],
    isProductionOrArt: false,
  },
  {
    id: 'hidden_spirit_weave_artisan',
    number: 35,
    name: 'Nghệ Nhân Dệt Linh Trang (Spirit-Weave Artisan)',
    baseOrigin: 'Thợ May Ma Pháp & Thợ Kim Hoàn',
    category: 'Sản Xuất & Nghệ Thuật',
    tiers: ['Nghệ Nhân Dệt Linh Trang', 'Bảo Thạch Thiên Y Sư', 'Linh Trang Tông Sư', 'Thần Y Khảm Ngọc'],
    evolutionPath: 'Nghệ Nhân Dệt Linh Trang → Bảo Thạch Thiên Y Sư → Linh Trang Tông Sư → Thần Y Khảm Ngọc',
    ability: 'Chế tạo áo choàng/nhẫn khảm ngọc kháng nguyên tố và tăng hồi phục MP.',
    drawback: 'Chỉ số công kích bằng 0.',
    starterSkills: ['Dệt Sợi Ma Lực', 'Khảm Ngọc Kháng Nguyên Tố'],
    isProductionOrArt: true,
  },
  {
    id: 'hidden_grand_runic_mechanist',
    number: 36,
    name: 'Thiên Cơ Trận Pháp Sư (Grand Runic Mechanist)',
    baseOrigin: 'Kỹ Sư Ma Đạo Cơ Giới & Nghệ Nhân Phù Văn',
    category: 'Sản Xuất & Nghệ Thuật',
    tiers: ['Thiên Cơ Trận Pháp Sư', 'Kỳ Môn Phù Văn Sư', 'Vạn Tượng Trận Chủ', 'Thiên Địa Cơ Giới Thần'],
    evolutionPath: 'Thiên Cơ Trận Pháp Sư → Kỳ Môn Phù Văn Sư → Vạn Tượng Trận Chủ → Thiên Địa Cơ Giới Thần',
    ability: 'Dựng bẫy ma đạo và kết giới hồi phục dã chiến cho tổ đội cắm trại qua đêm.',
    drawback: 'Cần thời gian bố trí trận pháp, vô dụng khi đánh chớp nhoáng.',
    starterSkills: ['Bố Trí Trận Pháp Ma Đạo', 'Kết Giới Hồi Phục Dã Chiến'],
    isProductionOrArt: true,
  },
];

export function getEidolonHiddenClassById(
  id?: string,
): EidolonHiddenClassOption | undefined {
  if (!id) return undefined;
  const trimmed = id.trim();
  if (!trimmed) return undefined;
  return EIDOLON_36_HIDDEN_CLASSES.find((c) => c.id === trimmed);
}

export function resolveEidolonClassTierForLevel(level: number): EidolonClassTier {
  if (level >= 90) return 'Bậc 4';
  if (level >= 60) return 'Bậc 3';
  if (level >= 30) return 'Bậc 2';
  return 'Bậc 1';
}

export function resolveTierIndexForLevel(level: number): 0 | 1 | 2 | 3 {
  if (level >= 90) return 3;
  if (level >= 60) return 2;
  if (level >= 30) return 1;
  return 0;
}

export function resolveTierNameFromEvolutionPath(
  evolutionPath: string,
  level: number,
): string {
  const parts = String(evolutionPath || '')
    .split(/→|>/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length === 0) return '';
  const idx = Math.min(parts.length - 1, resolveTierIndexForLevel(level));
  return parts[idx] || parts[0];
}
