import type { WorldLorebookEntry } from "../types/ark";

export const TU_TIEN_BUILTIN_ID_PREFIX = "tutien_builtin_";

export const TU_TIEN_BUILTIN_LOREBOOK_META = {
  name: "Tu Tiên / Huyền Huyễn (Đầy đủ 41 mục)",
  description:
    "Cửu Đại Cảnh Giới Phàm Giới → Tiên Giới (Bán Tiên tới Tiên Đế), Linh Căn, Thể Chất, Tu Chân Tứ Nghệ, Dị Hỏa, Thọ Nguyên, Thiên Cơ Bảng, 16 Linh Khí Bí Thuật & Túy Kiếm Tiên, Hỗn Nguyên Ngũ Linh Quyết và Cơ Chế Hệ Thống Xuyên Không.",
  entryCount: 41,
} as const;

const RAW_TU_TIEN_BUILTIN_ENTRIES: ReadonlyArray<Omit<WorldLorebookEntry, "updatedAt">> = [
  {
    "id": "tutien_builtin_0",
    "name": "Hệ thống Cửu Đại Cảnh Giới Phàm Giới & Thiên Kiếp",
    "keywords": [
      "cảnh giới",
      "tu vi",
      "đột phá",
      "luyện khí",
      "trúc cơ",
      "kim đan",
      "nguyên anh",
      "hóa thần",
      "luyện hư",
      "hợp thể",
      "đại thừa",
      "độ kiếp",
      "thiên kiếp",
      "tâm ma"
    ],
    "content": "[Hệ thống Cảnh Giới Phàm Giới]\n1. Phân cấp tu vi Phàm Giới (mỗi đại cảnh giới chia Sơ kỳ -> Trung kỳ -> Hậu kỳ -> Đỉnh phong/Đại viên mãn):\n- Phàm Nhân -> Luyện Khí (1-13 tầng, dẫn khí nhập thể) -> Trúc Cơ (ngưng tụ đạo cơ, ngự kiếm phi hành, thọ 200 năm) -> Kim Đan (kết thành kim đan, thọ 500 năm) -> Nguyên Anh (phá đan thành anh, nguyên thần xuất khiếu, thọ 1.000 năm) -> Hóa Thần (lĩnh ngộ pháp tắc thiên địa, thọ 2.000 năm) -> Luyện Hư -> Hợp Thể -> Đại Thừa -> Độ Kiếp Phi Thăng.\n2. Quy tắc Đột phá & Thiên Kiếp:\n- Vượt đại cảnh giới (nhất là Trúc Cơ, Kết Đan, Ngưng Anh, Hóa Thần) bắt buộc phải vượt qua Tâm Ma Kiếp và Lôi Kiếp (Tam Cửu, Lục Cửu, Cửu Cửu Thiên Kiếp).\n- Áp đảo tuyệt đối giữa các đại cảnh giới: Chênh lệch 1 đại cảnh giới (như Trúc Cơ đối đầu Luyện Khí) là khoảng cách sinh tử tuyệt đối về thần thức, linh lực áp chế và tốc độ. Khi tu sĩ cấp cao (như Trúc Cơ Trung/Hậu Kỳ) ra tay toàn lực với kẻ yếu hơn cả đại cảnh giới: thần thức khóa chặt mục tiêu khiến đối phương không thể chạy trốn, một đòn đủ đoạt mạng hoặc phế bỏ hoàn toàn — CẤM để kẻ yếu dễ dàng thoát thân trừ khi có pháp bảo truyền tống cấp cao hoặc cường giả cùng cấp can thiệp.\n3. Khung UI Card tự động: Bọc gọn truyền âm ngọc giản / lệnh bài truyền tin vào `:::chat`, thông báo hệ thống / giám định pháp bảo · công pháp · đan dược / cảnh báo đột phá vào `:::system`, Thiên Cơ Bảng / thông cáo tông môn vào `:::news`, và bảng đấu giá / giao dịch phường thị vào `:::dashboard`.",
    "enabled": true,
    "constant": true,
    "order": 100
  },
  {
    "id": "tutien_builtin_1",
    "name": "Hệ thống Cảnh Giới Tiên Giới (Bán Tiên -> Tiên Đế)",
    "keywords": [
      "tiên giới",
      "phi thăng",
      "bán tiên",
      "nhân tiên",
      "địa tiên",
      "thiên tiên",
      "huyền tiên",
      "chân tiên",
      "kim tiên",
      "thái ất",
      "đại la",
      "tiên vương",
      "chuẩn tiên đế",
      "tiên đế",
      "tiên khí",
      "tiên linh khí"
    ],
    "content": "[Hệ thống Cảnh Giới Tiên Giới (Sau Phi Thăng)]\nKhi độ kiếp thành công phi thăng lên Tiên Giới, toàn bộ linh lực trong cơ thể chuyển hóa thành Tiên Nguyên Lực và ngưng tụ Tiên Thai / Đạo Quả:\n- Bán Tiên (Ngụy Tiên): Vừa vượt qua phi thăng kiếp, đang chuyển hóa phàm khu thành tiên thể tại Phi Thăng Trì.\n- Nhân Tiên & Địa Tiên: Căn cơ tiên giới, thọ nguyên hàng vạn năm.\n- Thiên Tiên: Thông hiểu thiên địa tiên tắc, có thể khai tông lập phái tại hạ đẳng tiên vực.\n- Huyền Tiên: Ngưng tụ Huyền Tiên Đạo Quả, thần thông khuấy đảo tinh hà.\n- Chân Tiên: Bất hủ bất diệt ở mức độ cơ bản, một giọt tiên huyết có thể trấn áp cả một hạ giới.\n- Kim Tiên (Bất Hủ Kim Tiên): Thân xác và nguyên thần vĩnh hằng bất diệt, nhảy ra ngoài tam giới không trong ngũ hành.\n- Thái Ất Ngọc Tiên (Thái Ất Kim Tiên): Chưởng khống một nhánh Đại Đạo hoàn chỉnh, thực lực nghiền ép Kim Tiên thường.\n- Đại La Kim Tiên: Đỉnh phong tiên đạo thông thường, nhất niệm sinh diệt vạn vật, trường tồn cùng thời gian trường hà.\n- Tiên Vương (Tiên Quân / Cự Đầu): Đứng đầu một phương Tiên Vực, khai sáng vô thượng tiên kinh, uy chấn chư thiên.\n- Chuẩn Tiên Đế & Tiên Đế: Đỉnh điểm tối cao của vạn cổ, chưởng khống quy tắc bản nguyên vũ trụ, nhất niệm sáng tạo hoặc hủy diệt cả một kỷ nguyên.",
    "enabled": true,
    "constant": true,
    "order": 99
  },
  {
    "id": "tutien_builtin_2",
    "name": "Linh Căn, Đặc Thù Thể Chất & Công Pháp Tiên Kinh",
    "keywords": [
      "linh căn",
      "ngũ hành",
      "thể chất",
      "huyết mạch",
      "đạo thể",
      "tư chất",
      "công pháp",
      "thần thông",
      "bí thuật",
      "tiên kinh"
    ],
    "content": "[Linh Căn, Thể Chất & Công Pháp]\n1. Linh Căn (quyết định tốc độ hấp thu linh khí):\n- Phế Linh Căn / Ngũ Linh Căn (Tạp linh căn): Tu luyện cực chậm, cần lượng lớn đan dược phụ trợ.\n- Tứ / Tam / Song Linh Căn (Chân linh căn): Tư chất khá, là nòng cốt của các tông môn.\n- Đơn Linh Căn (Thiên linh căn - Kim, Mộc, Thủy, Hỏa, Thổ) & Biến dị Linh căn (Lôi, Phong, Băng, Ám, Quang): Thiên kiêu chi tử, kết đan không gặp bình cảnh.\n2. Đặc thù Thể chất: Tiên Thiên Đạo Thể, Hỗn Độn Thể, Hoang Cổ Thánh Thể, Cửu Âm Tuyệt Mạch, Lôi Linh Chi Thể, Trọng Đồng, Chí Tôn Cốt...\n3. Phẩm cấp Công pháp & Thần thông (từ thấp đến cao): Phàm cấp -> Hoàng cấp -> Huyền cấp -> Địa cấp -> Thiên cấp -> Tiên cấp -> Vô Thượng Tiên Kinh / Đế Kinh.",
    "enabled": true,
    "constant": true,
    "order": 98
  },
  {
    "id": "tutien_builtin_3",
    "name": "Cơ cấu Tông Môn Phàm Giới & Thế lực Tiên Giới",
    "keywords": [
      "tông môn",
      "môn phái",
      "chính đạo",
      "ma đạo",
      "tán tu",
      "tu tiên gia tộc",
      "thánh địa",
      "tiên vực",
      "tiên triều",
      "tiên tông",
      "cấm khu"
    ],
    "content": "[Cơ cấu Thế lực Tu Tiên Giới & Tiên Giới]\n- Quy luật sinh tồn: Cá lớn nuốt cá bé, tài nguyên (linh mạch, tiên mạch, linh thạch, tiên tinh) quyết định tất cả.\n- Tại Phàm Giới: Chia làm Chính đạo Tiên môn (Tạp dịch -> Ngoại môn -> Nội môn -> Chân truyền -> Trưởng lão -> Chưởng môn), Ma đạo Tà tông (luyện hồn, huyết tế, đoạt xá), Tu tiên Gia tộc và Tán tu.\n- Tại Tiên Giới: Thế giới chia thành Cửu Thiên Thập Địa / Vô Tận Tiên Vực. Các thế lực khổng lồ gồm: Bất Hủ Tiên Triều, Vô Thượng Tiên Tông, Cổ Thế Gia Trường Sinh, và các Sinh Mệnh Cấm Khu (nơi các lão quái vật tự phong ấn ngủ say từ kỷ nguyên trước).",
    "enabled": true,
    "constant": false,
    "order": 90
  },
  {
    "id": "tutien_builtin_4",
    "name": "Phẩm cấp Pháp Bảo, Tiên Khí & Đế Binh",
    "keywords": [
      "pháp bảo",
      "linh khí",
      "bảo khí",
      "tiên khí",
      "đế binh",
      "bản mệnh pháp bảo",
      "túi trữ vật",
      "nhẫn trữ vật",
      "phi kiếm",
      "khôi lỗi"
    ],
    "content": "[Hệ thống Pháp Bảo, Tiên Khí & Đế Binh]\n1. Phẩm cấp vũ khí/phòng cụ (từ thấp đến cao): Phàm binh -> Pháp khí (Luyện Khí) -> Linh khí (Trúc Cơ) -> Pháp bảo (Kim Đan/Nguyên Anh) -> Cổ bảo -> Thông Thiên Linh Bảo -> Huyền Thiên Chí Bảo -> Hậu Thiên Tiên Khí -> Tiên Thiên Tiên Khí -> Tiên Vương Binh -> Đế Binh (Cực Đạo Đế Binh mang theo đạo vận của Tiên Đế, tự có thần trí hộ chủ).\n2. Bản mệnh pháp bảo: Tế luyện bằng tinh huyết và thần thức trong đan điền/tiên thai, tâm ý tương thông, trưởng thành cùng cảnh giới chủ nhân; nếu bị hủy chủ nhân sẽ bị trọng thương nguyên khí.\n3. Không gian trữ vật: Túi trữ vật, Nhẫn trữ vật, Động thiên pháp bảo (bên trong có thể chứa cả một vùng núi non, trồng tiên thảo).",
    "enabled": true,
    "constant": false,
    "order": 89
  },
  {
    "id": "tutien_builtin_5",
    "name": "Tu Chân Bách Nghệ, Linh Đan & Tiên Đan",
    "keywords": [
      "luyện đan",
      "đan dược",
      "linh thảo",
      "tiên dược",
      "trúc cơ đan",
      "kết kim đan",
      "tẩy tủy đan",
      "tiên đan",
      "đan phương",
      "đan độc",
      "luyện khí sư",
      "trận pháp",
      "phù lục"
    ],
    "content": "[Tu Chân Bách Nghệ & Đan Dược]\n1. Tu chân tứ nghệ (cấp 1 đến cấp 9, trên cấp 9 là Tiên Đan Sư / Tiên Trận Sư): Luyện Đan Sư, Luyện Khí Sư, Trận Pháp Sư, Phù Lục Sư.\n2. Đan dược Phàm Giới & Tiên Giới:\n- Phàm giới: Tụ Khí Đan, Hồi Xuân Đan, Tẩy Tủy Đan, Trúc Cơ Đan, Ngưng Anh Đan, Độ Kiếp Đan (chia 1-9 văn đan vân; ăn đan phẩm chất thấp dễ tích tụ Đan Độc).\n- Tiên giới: Cửu Chuyển Kim Đan, Bất Tử Thần Dược, Tạo Hóa Tiên Đan, Bồ Đề Ngộ Đạo Trà — có thể giúp phục hồi tiên thể bị đánh nát, tăng tỷ lệ ngộ đạo lên Chân Tiên, Kim Tiên.",
    "enabled": true,
    "constant": false,
    "order": 88
  },
  {
    "id": "tutien_builtin_6",
    "name": "Tiền tệ Linh Thạch, Tiên Tinh & Đấu Giá Hội",
    "keywords": [
      "linh thạch",
      "tiên tinh",
      "tiên ngọc",
      "tiền tệ",
      "đấu giá hội",
      "phường thị",
      "vạn bảo lâu",
      "linh mạch",
      "tiên mạch"
    ],
    "content": "[Kinh tế Tu Tiên Giới & Tiên Giới]\n- Tiền tệ Phàm Giới: 1 Cực phẩm linh thạch = 100 Thượng phẩm = 10.000 Trung phẩm = 1.000.000 Hạ phẩm linh thạch.\n- Tiền tệ Tiên Giới: Tiên Tinh / Tiên Ngọc (Hạ phẩm -> Trung phẩm -> Thượng phẩm -> Cực phẩm -> Hỗn Độn Nguyên Tinh chứa khí tức khai thiên lập địa).\n- Phường thị & Đấu giá hội: Nơi tu sĩ giao dịch vật phẩm (như Vạn Bảo Lâu, Thiên Cơ Các, Tiên Bảo Các). Người mua thường dùng bí pháp che giấu thần thức; ra khỏi cửa đấu giá hội rất dễ gặp cảnh 'giết người đoạt bảo'.",
    "enabled": true,
    "constant": false,
    "order": 87
  },
  {
    "id": "tutien_builtin_7",
    "name": "Bí Cảnh, Động Phủ Cổ Tu & Tiên Phủ Di Tích",
    "keywords": [
      "bí cảnh",
      "di tích",
      "động phủ",
      "cơ duyên",
      "truyền thừa",
      "đoạt xá",
      "cấm chế",
      "tiên phủ",
      "cổ chiến trường"
    ],
    "content": "[Bí Cảnh, Động Phủ & Cơ Duyên]\n- Phàm giới: Các tiểu thế giới mở ra theo chu kỳ trăm năm hoặc động phủ của đại năng cổ đại để lại, bên trong có cấm chế trận pháp trùng điệp, yêu thú thủ hộ và linh thảo ngàn năm.\n- Tiên giới: Cổ Chiến Trường Tiên Ma, Tiên Vương Động Phủ, Mảnh Vỡ Kỷ Nguyên — nơi chôn vùi đế binh gãy nát, truyền thừa tiên kinh và cơ duyên bước lên ngôi vị Tiên Vương, Tiên Đế.",
    "enabled": true,
    "constant": false,
    "order": 86
  },
  {
    "id": "tutien_builtin_8",
    "name": "Yêu Thú Phàm Giới & Thần Thú Tiên Giới",
    "keywords": [
      "yêu thú",
      "linh thú",
      "tiên thú",
      "thần thú",
      "yêu đan",
      "hóa hình",
      "khế ước",
      "chân long",
      "phượng hoàng",
      "kỳ lân",
      "côn bằng"
    ],
    "content": "[Yêu Thú & Thần Thú]\n- Phân cấp Yêu thú Phàm Giới: Cấp 1 (Luyện Khí) -> Cấp 2 (Trúc Cơ) -> Cấp 3 (Kim Đan) -> Cấp 4 (Nguyên Anh, bắt đầu Hóa Hình thành người) -> Cấp 5 (Hóa Thần)...\n- Thần thú & Hung thú Tiên Giới: Chân Long, Bất Tử Phượng Hoàng, Kỳ Lân, Côn Bằng, Thao Thiết, Hỗn Độn Thú — sinh ra đã mang huyết mạch nghịch thiên, trưởng thành có thể sánh ngang Tiên Vương, Tiên Đế.",
    "enabled": true,
    "constant": false,
    "order": 85
  },
  {
    "id": "tutien_builtin_9",
    "name": "Ý Cảnh, Thần Thức, Pháp Tắc & Đại Đạo Bản Nguyên",
    "keywords": [
      "dị hỏa",
      "thiên địa linh vật",
      "kiếm ý",
      "đao ý",
      "pháp tắc",
      "đại đạo",
      "ngộ đạo",
      "đốn ngộ",
      "thần thức",
      "nguyên thần"
    ],
    "content": "[Ý Cảnh, Pháp Tắc & Đại Đạo]\n- Thần thức & Nguyên thần: Từ Trúc Cơ mở ra thần thức; Nguyên Anh ngưng tụ nguyên thần; lên Tiên Giới nguyên thần hóa thành Bất Hủ Tiên Hồn.\n- Con đường ngộ đạo: Ý cảnh (Kiếm ý, Đao ý) -> Pháp tắc thiên địa (Kim, Mộc, Thủy, Hỏa, Thổ, Lôi, Phong, Băng) -> Chí Cao Pháp Tắc (Thời Gian, Không Gian, Nhân Quả, Luân Hồi, Sinh Tử, Hỗn Độn) -> Đại Đạo Bản Nguyên (điều kiện cốt lõi để chứng đạo Tiên Vương và Tiên Đế).",
    "enabled": true,
    "constant": false,
    "order": 84
  },
  {
    "id": "tutien_builtin_10",
    "name": "Đạo Tâm, Song Tu, Nhân Quả & Luân Hồi",
    "keywords": [
      "đạo lữ",
      "song tu",
      "nhân quả",
      "tâm cảnh",
      "đạo tâm",
      "bế quan",
      "du lịch",
      "nhập thế",
      "luân hồi"
    ],
    "content": "[Đạo Tâm, Song Tu & Nhân Quả]\n- Đạo tâm: Ý chí tu đạo của mỗi người; đạo tâm bất ổn dễ sinh tâm ma khi đột phá, đạo tâm kiên định có thể nghịch thiên cải mệnh.\n- Đạo lữ & Song tu: Hai tu sĩ kết thành đạo lữ cùng nhau luận đạo, dùng công pháp song tu điều hòa âm dương giúp tinh tiến tu vi và củng cố nguyên thần.\n- Nhân quả & Luân hồi: Tu sĩ càng lên cao càng coi trọng nhân quả; đại năng cấp bậc Tiên Vương, Tiên Đế thậm chí có thể tự chém tu vi tiến vào Luân Hồi chuyển thế để tìm kiếm đột phá mới.",
    "enabled": true,
    "constant": false,
    "order": 83
  },
  {
    "id": "tutien_builtin_11",
    "name": "Bản Đồ Ngũ Đại Vực Phàm Giới & Vô Tận Hải Vực",
    "keywords": [
      "ngũ đại vực",
      "bản đồ",
      "đông hoang",
      "tây mạc",
      "nam cương",
      "bắc nguyên",
      "trung châu",
      "vô tận hải",
      "tiên thành"
    ],
    "content": "[Bản Đồ Ngũ Đại Vực Phàm Giới & Vô Tận Hải]\nThế giới tu chân hạ giới vô cùng bao la, chia làm Ngũ Đại Vực và Vô Tận Hải ngăn cách bởi không gian loạn lưu (chỉ có truyền tống trận cổ đại hoặc phi thuyền linh chu cấp cao mới vượt qua được):\n- Trung Châu: Trung tâm phồn hoa và linh khí nồng đậm nhất, quy tụ các Thánh Địa bất hủ, Đế Triều và Thiên Cơ Các.\n- Đông Hoang: Đất rộng người thưa, nhiều di tích Thái Cổ và cấm địa sinh mệnh ẩn giấu dưới lòng đất.\n- Tây Mạc: Vùng đất Phật Môn hưng thịnh, sa mạc mênh mông ẩn chứa nhiều cổ tự và xá lợi truyền thừa.\n- Nam Cương: Rừng rậm nguyên thủy chướng khí dày đặc, địa bàn của Cổ Tu, Vu Tộc và vô số độc trùng dị thảo.\n- Bắc Nguyên: Băng nguyên vĩnh cửu khắc nghiệt, sản sinh nhiều yêu thú hệ băng và các bộ tộc thể tu hiếu chiến.\n- Vô Tận Hải Vực: Biển cả mênh mông với hàng vạn tiên đảo, long cung đáy biển và hải thú khổng lồ.",
    "enabled": true,
    "constant": false,
    "order": 82
  },
  {
    "id": "tutien_builtin_12",
    "name": "Bản Đồ Tiên Giới: Cửu Thiên Thập Địa, Phi Thăng Trì & Giới Hải",
    "keywords": [
      "cửu thiên thập địa",
      "tiên vực",
      "phi thăng trì",
      "tiên đình",
      "tiên vương thành",
      "hỗn độn hải",
      "giới hải"
    ],
    "content": "[Cấu Trúc Không Gian Tiên Giới · Cửu Thiên Thập Địa]\n- Phi Thăng Trì (Tẩy Tiên Trì): Nơi tiếp nhận tu sĩ từ hạ giới vừa vượt phi thăng kiếp; thường bị các đại thế lực địa phương phái người canh giữ để chiêu mộ thiên kiêu hoặc bắt làm nô lệ khai mỏ tiên tinh.\n- Hạ Đẳng / Trung Đẳng / Thượng Đẳng Tiên Vực: Phân tầng theo nồng độ Tiên Linh Khí và số lượng Tiên Vương tọa trấn.\n- Tiên Đình & Bất Hủ Tiên Triều: Các siêu thế lực thống trị trật tự Tiên Giới, nắm giữ Thiên Binh Thiên Tướng và Tiên Luật.\n- Giới Hải & Hỗn Độn Hải: Vùng biển ngăn cách các kỷ nguyên và chư thiên thế giới, nơi chỉ Chuẩn Tiên Đế và Tiên Đế mới dám đặt chân tìm kiếm cơ duyên siêu thoát.",
    "enabled": true,
    "constant": false,
    "order": 81
  },
  {
    "id": "tutien_builtin_13",
    "name": "Ma Đạo Cấm Thuật: Luyện Hồn, Huyết Tế, Thải Bổ & Tà Tu",
    "keywords": [
      "ma đạo",
      "tà tu",
      "huyết tế",
      "luyện hồn",
      "vạn hồn phiên",
      "thải bổ",
      "hợp hoan tông",
      "huyết ma tông",
      "ma kiếp"
    ],
    "content": "[Thế Giới Ma Đạo & Các Cấm Thuật Tà Tu]\n- Luyện Hồn & Vạn Hồn Phiên: Giết tu sĩ đoạt lấy sinh hồn nhốt vào pháp khí để luyện thành quỷ tướng hộ thân hoặc tăng uy lực ma công, bị chính đạo căm hận tột cùng.\n- Huyết Tế & Huyết Hải Đại Pháp: Tàn sát sinh linh hoặc hút tinh huyết tu sĩ cùng bậc để đốt cháy giai đoạn đột phá cảnh giới, nhưng mang nghiệp lực cực nặng và thiên kiếp mạnh gấp bội.\n- Thải Bổ Song Tu (Hợp Hoan Tông / Âm Dương Giáo): Dùng bí pháp đoạt lấy nguyên âm hoặc nguyên dương của đối phương để bổ trợ bản thân (khác với song tu bình đẳng cùng tiến bộ của đạo lữ).\n- Quỷ Tu & Thi Tu: Luyện xác chết thành Kim Giáp Thi / Tiên Thi hoặc tự hóa thân thành quỷ tu sau khi mất nhục thân.",
    "enabled": true,
    "constant": false,
    "order": 80
  },
  {
    "id": "tutien_builtin_14",
    "name": "Cơ Chế Đoạt Xá, Tán Tiên & Lão Quái Vật Tàn Hồn",
    "keywords": [
      "đoạt xá",
      "tán tiên",
      "tàn hồn",
      "trùng sinh",
      "chuyển thế",
      "lão quái vật",
      "nhẫn cổ"
    ],
    "content": "[Cơ Chế Đoạt Xá, Tán Tiên & Lão Quái Vật Ẩn Thân]\n- Đoạt Xá: Tu sĩ từ Nguyên Anh trở lên nếu nhục thân bị hủy có thể dùng Nguyên Thần xâm nhập thức hải của kẻ khác để chiếm lấy thân xác. Tuy nhiên mỗi người cả đời chỉ đoạt xá được một lần và dễ bị thiên đạo bài xích.\n- Tu Tán Tiên: Nguyên Anh không đoạt xá mà trực tiếp tu luyện hồn thể; cứ mỗi 1.000 năm phải chịu một lần 'Tán Tiên Kiếp' cực kỳ tàn khốc (vượt qua Cửu Kiếp Tán Tiên mới có thể phi thăng).\n- Lão Quái Vật Tàn Hồn: Nhiều đại năng cổ đại (Tiên Vương, Đại Thừa) giữ lại một tia tàn hồn ẩn trong nhẫn cổ, ngọc bội hoặc cấm địa để chỉ điểm hậu bối có duyên nhằm mượn tay tái tạo nhục thân.",
    "enabled": true,
    "constant": false,
    "order": 79
  },
  {
    "id": "tutien_builtin_15",
    "name": "Thiên Cơ Bảng: Bảng Xếp Hạng Thiên Kiêu & Cường Giả Thiên Hạ",
    "keywords": [
      "thiên cơ bảng",
      "tiềm long bảng",
      "nhân bảng",
      "địa bảng",
      "thiên bảng",
      "thiên kiêu",
      "bảng xếp hạng"
    ],
    "content": "[Hệ Thống Thiên Cơ Bảng & Đại Hội Thiên Kiêu]\nDo tổ chức thần bí Thiên Cơ Các phát hành khắp thiên hạ, cập nhật theo chiến tích thực chiến:\n- Tiềm Long Bảng: Xếp hạng 100 thiên kiêu trẻ tuổi dưới 30 tuổi (Luyện Khí – Trúc Cơ).\n- Nhân Bảng & Địa Bảng: Xếp hạng các cao thủ Kim Đan và Nguyên Anh danh chấn một phương.\n- Thiên Bảng: Xếp hạng các lão tổ Hóa Thần / Đại Thừa đứng trên đỉnh cao phàm giới.\n- Thần Binh Bảng & Dị Hỏa Bảng: Ghi danh các thanh đế binh, thông thiên linh bảo và các ngọn dị hỏa xếp hạng từ thấp đến cao.",
    "enabled": true,
    "constant": false,
    "order": 78
  },
  {
    "id": "tutien_builtin_16",
    "name": "Sinh Hoạt Tông Môn: Nhiệm Vụ Đường, Tàng Kinh Các & Tông Môn Đại Tỷ",
    "keywords": [
      "tông môn đại tỷ",
      "thí luyện",
      "ngoại môn",
      "nội môn",
      "chân truyền",
      "cống hiến điểm",
      "tàng kinh các",
      "nhiệm vụ đường"
    ],
    "content": "[Cơ Chế Vận Hành Nội Bộ Tông Môn]\n- Điểm Cống Hiến Tông Môn: Đệ tử nhận nhiệm vụ tại 'Nhiệm Vụ Đường' (hái linh thảo, săn yêu thú, tuần tra linh mạch, tiễu trừ ma tu) để đổi lấy Điểm Cống Hiến.\n- Tàng Kinh Các & Đan Dược Đường: Dùng Điểm Cống Hiến để đổi quyền vào các tầng cao của Tàng Kinh Các sao chép công pháp, hoặc đổi Trúc Cơ Đan, linh khí và thuê động phủ có linh mạch nồng độ cao.\n- Tông Môn Đại Tỷ: Đại hội tỷ thí nội bộ định kỳ; top đầu không chỉ được thăng làm Chân Truyền Đệ Tử, ban thưởng Tiên Thiên Linh Bảo mà còn giành suất đại diện tông môn tiến vào Bí Cảnh Thượng Cổ.",
    "enabled": true,
    "constant": false,
    "order": 77
  },
  {
    "id": "tutien_builtin_17",
    "name": "Cơ Chế Khai Tông Lập Phái, Chiếm Linh Mạch & Xây Dựng Thế Lực",
    "keywords": [
      "khai tông lập phái",
      "lập tông môn",
      "linh mạch",
      "động phủ",
      "hộ tông đại trận",
      "thu nhận đệ tử",
      "tông chủ"
    ],
    "content": "[Cơ Chế Khai Tông Lập Phái & Phát Triển Thế Lực]\n- Điều kiện: Khi nhân vật chính đạt từ Kim Đan / Nguyên Anh trở lên (hoặc có cường giả hậu thuẫn), tìm được một dãy linh sơn có Linh Mạch (Hạ · Trung · Thượng · Cực phẩm), bố trí Hộ Tông Đại Trận là có thể khai sơn lập phái.\n- Vận hành tông môn: Chiêu mộ đệ tử căn cốt tốt, xây dựng Dược Viên trồng linh thảo, Luyện Đan Phòng, Luyện Khí Điện và mở phường thị thu thuế linh thạch — đồng thời phải đề phòng các tông môn láng giềng hoặc ma đạo kéo tới cướp linh mạch.",
    "enabled": true,
    "constant": false,
    "order": 76
  },
  {
    "id": "tutien_builtin_18",
    "name": "Chi Tiết Các Loại Thiên Kiếp: Tâm Ma Kiếp, Lôi Kiếp & Tiên Kiếp",
    "keywords": [
      "thiên kiếp",
      "lôi kiếp",
      "cửu cửu thiên kiếp",
      "tâm ma kiếp",
      "kiếp vân",
      "tiên kiếp",
      "độ kiếp"
    ],
    "content": "[Hệ Thống Thiên Kiếp & Độ Kiếp Sinh Tử]\nTu tiên vốn là nghịch thiên hành sự nên càng thiên tài, thiên kiếp càng khủng bố:\n- Tâm Ma Kiếp: Sinh ra trong thức hải khi kết đan, ngưng anh hoặc hóa thần; biến hóa thành người thân, đạo lữ hoặc chấp niệm lớn nhất để dụ tu sĩ trầm luân.\n- Lôi Kiếp Ngũ Hành & Cửu Cửu Thiên Kiếp: Mây đen kiếp vân kéo tới hàng trăm dặm, giáng xuống Thanh Lôi, Tử Tiêu Thần Lôi, Hỗn Độn Kiếp Lôi. Người ngoài tuyệt đối không được bước vào phạm vi kiếp vân nếu không uy lực lôi kiếp sẽ nhân lên gấp nhiều lần.\n- Tiên Vương Kiếp & Chuẩn Tiên Đế Kiếp: Tái hiện hình chiếu của các đại năng cổ đại từ trong dòng sông thời gian bước ra vây đánh người độ kiếp.",
    "enabled": true,
    "constant": false,
    "order": 75
  },
  {
    "id": "tutien_builtin_19",
    "name": "Hắc Thị Tu Chân, Tổ Chức Sát Thủ & Truy Sát Lệnh",
    "keywords": [
      "hắc thị",
      "chợ đen",
      "truy sát",
      "sát thủ",
      "huyết sát lâu",
      "ám ảnh điện",
      "lệnh truy nã",
      "dịch dung"
    ],
    "content": "[Hắc Thị Tu Chân Giới & Tổ Chức Ám Sát]\n- Hắc Thị (Chợ Đen): Hoạt động ngầm dưới lòng đất hoặc trong tiểu không gian bí mật; mọi tu sĩ đều mặc hắc bào, đeo mặt nạ ngăn thần thức dò xét để giao dịch tang vật cướp được, tàn quyển ma công, nô lệ yêu thú và tin tức tình báo.\n- Tổ chức Sát thủ nổi danh (như Huyết Sát Lâu, Ám Ảnh Điện): Chỉ cần trả đủ linh thạch hoặc tiên tinh, sát thủ của chúng sẽ dùng thần thông ẩn nấp theo dõi và ám sát cả tu sĩ Nguyên Anh, Hóa Thần.",
    "enabled": true,
    "constant": false,
    "order": 74
  },
  {
    "id": "tutien_builtin_20",
    "name": "Khôi Lỗi Thuật & Luyện Thi Chi Đạo",
    "keywords": [
      "khôi lỗi",
      "luyện thi",
      "cơ quan thuật",
      "khôi lỗi sư",
      "tiên khôi"
    ],
    "content": "[Khôi Lỗi Thuật & Cơ Quan Tu Chân]\n- Khôi Lỗi Sư dùng linh mộc ngàn năm, tinh thiết và yêu đan làm lõi năng lượng để chế tạo Khôi Lỗi chiến đấu (từ Khôi Lỗi Trúc Cơ tới Tiên Khôi sánh ngang Chân Tiên), có thể điều khiển bằng thần thức để lấy ít địch nhiều hoặc mở đường dò bẫy trong bí cảnh.",
    "enabled": true,
    "constant": false,
    "order": 73
  },
  {
    "id": "tutien_builtin_21",
    "name": "Mô-típ Kinh Điển: Hôn Ước, Ước Hẹn Ba Năm & Gia Tộc Tranh Đấu",
    "keywords": [
      "hôn ước",
      "từ hôn",
      "ước hẹn ba năm",
      "gia tộc",
      "tộc tỷ",
      "thế gia"
    ],
    "content": "[Hôn Ước Tu Chân, Gia Tộc Tranh Đấu & Ước Hẹn Ba Năm]\n- Trong các gia tộc tu chân, các trưởng bối thường định sẵn hôn ước từ thuở nhỏ để liên minh thế lực.\n- Khi một bên sa sút linh căn hoặc bị phế tu vi, phía còn lại (thường là thiên kiêu vừa bái nhập đại tông môn) dễ kéo người tới tận cửa từ hôn gây nhục nhã — kích hoạt tinh thần bất khuất ('Ba mươi năm Hà Đông, ba mươi năm Hà Tây, chớ khinh thiếu niên nghèo!') và giao ước quyết đấu sau 3 năm tại đại tông môn.",
    "enabled": true,
    "constant": false,
    "order": 72
  },
  {
    "id": "tutien_builtin_22",
    "name": "Chủng Tộc Đại Thế Giới: Nhân Tộc, Yêu Tộc, Ma Tộc & Thái Cổ Vương Tộc",
    "keywords": [
      "dị tộc",
      "yêu tộc",
      "ma tộc",
      "long tộc",
      "phượng tộc",
      "đại chiến tiên ma",
      "biên ải"
    ],
    "content": "[Chủng Tộc Đại Thế Giới & Đại Chiến Lưỡng Giới]\nNgoài Nhân Tộc, đại thế giới còn tồn tại nhiều chủng tộc cường đại:\n- Yêu Tộc & Thái Cổ Vương Tộc (Chân Long, Thiên Phượng, Kỳ Lân, Côn Bằng): Nhục thân bẩm sinh mạnh mẽ, coi trọng huyết mạch thuần khiết.\n- Ma Tộc / Dị Vực Sinh Linh: Sinh sống ở Hắc Ám Chi Uyên hoặc Dị Vực ngoài giới bích, luôn nhòm ngó xâm chiếm phàm giới và tiên giới để cướp đoạt linh mạch và bản nguyên thiên địa.",
    "enabled": true,
    "constant": false,
    "order": 71
  },
  {
    "id": "tutien_builtin_23",
    "name": "Đời Sống Tu Chân Tiên Thành, Linh Tửu Lâu & Giao Thông Phi Thuyền",
    "keywords": [
      "tiên thành",
      "tửu lâu",
      "linh tửu",
      "trà quán",
      "phi thuyền",
      "linh chu",
      "truyền tống trận",
      "tin đồn",
      "đời thường",
      "nhập thế",
      "khách điếm"
    ],
    "content": "[Đời Sống Tu Chân Tiên Thành & Nhịp Sống Hạ Giới]\nĐể thế giới có sức sống thay vì chỉ bế quan tu luyện, các tòa Tiên Thành lớn luôn sầm uất với những không gian đặc trưng:\n- Quy tắc Tiên Thành: Cấm tuyệt đối động thủ và ngự kiếm bay bừa bãi trong thành (kẻ vi phạm sẽ bị Hộ Thành Đại Trận trấn áp và Chấp Pháp Đội tiêu diệt tại chỗ).\n- Linh Tửu Lâu & Trà Quán (như Túy Tiên Cư, Thanh Phong Trà Lâu): Nơi tu sĩ uống Linh Tửu (Hầu Nhi Tửu, Bách Hoa Nhưỡng giúp tăng nhẹ linh lực), ăn thịt yêu thú linh thực, đồng thời là trung tâm hóng tin đồn về Bí Cảnh sắp mở, dị bảo xuất thế hoặc ân oán các đại tông môn.\n- Giao thông & Viễn du: Cự ly gần dùng Phi Kiếm / Độn Quang; cự ly xa vượt đại vực phải mua vé lên Phi Thuyền Linh Chu của thương hội (như Vạn Bảo Lâu) hoặc dùng Truyền Tống Trận cổ đại (tốn cực nhiều linh thạch trung/thượng phẩm).",
    "enabled": true,
    "constant": false,
    "order": 70
  },
  {
    "id": "tutien_builtin_24",
    "name": "Danh Sách Dị Hỏa, Thiên Tài Địa Bảo & Cơ Chế Dung Hợp",
    "keywords": [
      "dị hỏa",
      "thiên hỏa",
      "linh hỏa",
      "thiên tài địa bảo",
      "ngộ đạo cổ thụ",
      "bất tử thần dược",
      "linh tuyền",
      "hồn quả",
      "bồ đề",
      "hấp thu dị hỏa"
    ],
    "content": "[Hệ Thống Dị Hỏa & Thiên Tài Địa Bảo]\n1. Dị Hỏa (Ngọn lửa sinh ra từ thiên địa tạo hóa, cực phẩm cho Luyện Đan Sư & chiến đấu):\n- Các ngọn Dị Hỏa nổi danh: Thanh Liên Địa Tâm Hỏa (sinh trong nham thạch ngàn năm), Cốt Linh Lãnh Hỏa (cực hàn cực nhiệt), Vẫn Lạc Tâm Viêm (tự động rèn luyện linh lực 24/7 như công cụ tu luyện), Tam Thiên Diễm Viêm Hỏa (hấp thu tinh thần lực, bất tử chi thân), Tịnh Liên Yêu Hỏa (thiêu đốt cả cảm xúc và linh hồn), Thái Dương Chân Hỏa & Hỗn Độn Thánh Diễm (cấp bậc Tiên Giới).\n- Quy tắc thu phục: Nuốt chửng Dị Hỏa cực kỳ nguy hiểm, dễ bị thiêu thành tro nếu không có đan dược hộ tâm, băng linh dịch hoặc công pháp đặc biệt dẫn dắt.\n2. Thiên Tài Địa Bảo Truyền Thuyết:\n- Vạn Năm Linh Nhũ / Tẩy Tủy Linh Tuyền: Thanh tẩy kinh mạch, cải tạo tư chất linh căn.\n- Ngộ Đạo Cổ Thụ & Ngộ Đạo Trà: Ngồi dưới tán cây hoặc uống một chén trà giúp tiến vào trạng thái Đốn Ngộ, lĩnh ngộ pháp tắc cực nhanh.\n- Bất Tử Thần Dược (Bàn Đào, Nhân Sâm Quả, Chân Long Bất Tử Dược): Sinh ra linh trí biết chạy trốn, ăn một quả có thể sống thêm một đời (tái tạo thọ nguyên).",
    "enabled": true,
    "constant": false,
    "order": 69
  },
  {
    "id": "tutien_builtin_25",
    "name": "Phân Nhánh Chiến Đấu (Kiếm Tu, Thể Tu, Pháp Tu) & Độn Thuật Chạy Trốn",
    "keywords": [
      "kiếm tu",
      "thể tu",
      "pháp tu",
      "trận tu",
      "độn thuật",
      "huyết độn",
      "ngự kiếm",
      "kiếm trận",
      "luyện thể",
      "chiến đấu",
      "giao thủ"
    ],
    "content": "[Phân Nhánh Chiến Đấu & Độn Thuật Tu Chân]\nKhi miêu tả chiến đấu, AI phân hóa rõ phong cách theo từng lưu phái:\n- Kiếm Tu: Lực tấn công mạnh nhất cùng cảnh giới, lấy công làm thủ, nhất kiếm phá vạn pháp; tinh thông Ngự Kiếm Thuật, Kiếm Ý và bố trí Kiếm Trận (như Tru Tiên Kiếm Trận, Thanh Trúc Phong Vân Kiếm Trận).\n- Thể Tu (Luyện Thể Sĩ): Chuyên tu nhục thân (Luyện Bì -> Luyện Cốt -> Tẩy Tủy -> Kim Thân -> Nhục Thân Thành Thánh), cận chiến tay không xé rách pháp bảo, khắc tinh của Pháp Tu máu giấy nếu áp sát được.\n- Pháp Tu & Trận/Phù Tu: Điều khiển ngũ hành pháp thuật diện rộng, tung mưa Phù Lục (lấy tiền đè người) hoặc bày Trận Pháp vây khốn đối thủ.\n- Độn Thuật & Bí Thuật Bảo Mệnh: Khi gặp địch quá mạnh, tu sĩ dùng Ngũ Hành Độn (Thổ Độn, Lôi Độn, Thủy Độn), Phù Na Di (dịch chuyển tức thời trăm dặm), hoặc tuyệt chiêu 'Huyết Độn' (thiêu đốt tinh huyết/thọ nguyên để tăng tốc độ bỏ chạy gấp nhiều lần).",
    "enabled": true,
    "constant": false,
    "order": 68
  },
  {
    "id": "tutien_builtin_26",
    "name": "Luật Ngầm Sinh Tồn Tu Tiên Giới, Xưng Hô & Giao Tiếp Thần Thức",
    "keywords": [
      "đạo hữu",
      "tiền bối",
      "tài bất lộ bạch",
      "truyền âm",
      "ngọc giản",
      "giả heo ăn thịt hổ",
      "cẩn thận",
      "luật ngầm",
      "tâm cơ"
    ],
    "content": "[Luật Ngầm Sinh Tồn & Văn Hóa Giao Tiếp Tu Tiên Giới]\n1. Quy tắc sinh tồn ('Lão Lục' tu chân):\n- 'Tài bất lộ bạch': Tuyệt đối không khoe linh thạch, dị bảo hay công pháp quý trước mặt người lạ; tu sĩ lão luyện luôn che giấu thực lực (giả heo ăn thịt hổ), chuẩn bị sẵn vài lá bùa chạy trốn và diệt khẩu sạch sẽ (hủy thi diệt tích bằng hỏa cầu thuật) sau khi giết địch.\n- Cá lớn nuốt cá bé, quyết đoán lạnh lùng: Không có kẻ thù vĩnh viễn hay bạn bè vĩnh viễn, chỉ có lợi ích vĩnh viễn. Khi đã quyết định hạ sát, diệt khẩu hoặc đoạt bảo thì ra tay dứt khoát và thu chiến lợi phẩm sạch sẽ — KHÔNG áp đặt đạo đức hiện đại hay sự nhân từ giả tạo.\n2. Xưng hô & Liên lạc:\n- Xưng hô: Ngang hàng gọi 'Đạo hữu'; gọi người cảnh giới cao hơn là 'Tiền bối / Lão tổ'; kẻ mạnh tự xưng 'Bản tọa / Lão phu / Bổn tiên tử'.\n- Phương thức liên lạc: Truyền Âm Nhập Mật (nói chuyện kín bằng thần thức), Truyền Âm Phù (gửi tin nhắn xuyên vạn dặm), Ngọc Giản (dùng thần thức dán lên trán để đọc/ghi chép công pháp, bản đồ, thư từ).",
    "enabled": true,
    "constant": true,
    "order": 97
  },
  {
    "id": "tutien_builtin_27",
    "name": "Đại Sự Kiện Cuối Game: Tinh Không Cổ Lộ, Thành Tiên Lộ & Hắc Ám Động Loạn",
    "keywords": [
      "thành tiên lộ",
      "tinh không cổ lộ",
      "đế lộ",
      "hắc ám động loạn",
      "cấm khu chí tôn",
      "kỷ nguyên đại kiếp",
      "tranh bá"
    ],
    "content": "[Đại Sự Kiện Cấp Vũ Trụ · Giai Đoạn Cuối Game]\nKhi nhân vật chính đạt tới đỉnh cao Phàm Giới (Hóa Thần / Đại Thừa) hoặc bước chân vào Tiên Giới, thế giới sẽ mở ra các biến cố vạn năm có một:\n- Tinh Không Cổ Lộ & Tranh Đoạt Đế Lộ: Con đường nối liền hàng vạn tinh cầu cổ đại mở ra; thiên kiêu tuyệt thế từ khắp các đại vực và dị tộc cùng tiến vào chém giết, tranh đoạt khí vận thiên địa để chứng đạo Đại Đế / Tiên Vương.\n- Thành Tiên Lộ Mở Ra: Khe nứt nối thẳng lên Tiên Giới xuất hiện tại nơi linh khí tụ hội, khiến các lão quái vật sắp cạn thọ nguyên đồng loạt xuất thế tranh giành một tia cơ hội phi thăng.\n- Hắc Ám Động Loạn: Các Chí Tôn / Cổ Đế tự phong ấn trong Sinh Mệnh Cấm Khu tỉnh giấc vì cạn kiệt thọ nguyên, phát động đại kiếp thu hoạch tinh huyết vạn giới để duy trì sự sống — buộc các đại năng chính đạo và nhân vật chính phải đứng lên bình định cấm khu.",
    "enabled": true,
    "constant": false,
    "order": 67
  },
  {
    "id": "tutien_builtin_28",
    "name": "[Bàn Tay Vàng · Hệ Thống Tu Tiên] Thập Đại Linh Khí Kim Thủ Chỉ Kích Hoạt Theo Khẩu Quyết",
    "keywords": [
      "ngự kiếm thuật",
      "hóa kiếm thuật",
      "phi kiếm thuật",
      "linh khí chấn đãng",
      "linh khí liệu thương",
      "linh khí tẩy não",
      "linh khí thám trắc",
      "linh khí cường hóa",
      "linh khí ẩn nặc",
      "thám nang thủ vật",
      "bàn tay vàng",
      "kim thủ chỉ"
    ],
    "content": "[Hệ Thống Bàn Tay Vàng (Kim Thủ Chỉ) — Kích Hoạt Theo Khẩu Quyết Của {{user}}]\nChỉ khi {{user}} chủ động hô tên hoặc thi triển đúng khẩu quyết dưới đây, Hệ Thống Tu Tiên trong thức hải mới kích hoạt năng lực tương ứng (nếu {{user}} không gọi tên thì tuyệt đối không tự kích hoạt):\n1. 'Ngự Kiếm Thuật': Điều khiển mọi thanh kiếm trong tầm mắt hoặc tầm thần thức bay lượn, tấn công theo ý muốn.\n2. 'Hóa Kiếm Thuật': Ngưng tụ linh khí thiên địa hoặc chân nguyên bản thân hóa thành kiếm khí thực thể.\n3. 'Phi Kiếm Thuật': Đạp kiếm phi hành đường dài trên không trung theo ý muốn.\n4. 'Linh Khí Chấn Đãng': Bộc phát sóng xung kích linh lực quanh người đánh bật toàn bộ kẻ địch áp sát.\n5. 'Linh Khí Liệu Thương' (hoặc 'Liệu Thương'): Điều động linh lực chữa trị thương thế cho bản thân hoặc người khác (mức độ hồi phục tùy ý {{user}}).\n6. 'Linh Khí Tẩy Não' (hoặc 'Tẩy Não'): Dùng ở cự ly gần, rót lượng lớn linh lực xung kích phá vỡ phòng ngự thức hải mục tiêu khiến đối phương rơi vào trạng thái vô thức/thôi miên để thẩm vấn hoặc gieo ám thị (nếu truyền quá liều sẽ hủy hoại thần trí biến đối phương thành xác sống).\n7. 'Linh Khí Thám Trắc': Quét xuyên thấu mọi vật thể, trang phục, trận pháp và dò xét tu vi/ẩn nấp của kẻ địch xung quanh.\n8. 'Linh Khí Cường Hóa': Gia trì linh lực lên bộ phận cơ thể hoặc binh khí giúp đao thương bất nhập và có thể chạm vào quỷ hồn, âm linh.\n9. 'Linh Khí Ẩn Nặc': Xóa nhòa hoàn toàn sự tồn tại của {{user}}, khiến người xung quanh lẫn thần thức không thể nhìn thấy hay cảm nhận được trừ khi {{user}} chủ động hiện thân.\n10. 'Thám Nang Thủ Vật': Cách không lấy ra vật phẩm mong muốn hoặc lén đoạt lấy bảo vật trong túi trữ vật của người khác.",
    "enabled": true,
    "constant": false,
    "order": 66
  },
  {
    "id": "tutien_builtin_29",
    "name": "[Bàn Tay Vàng · Trạng Thái Vô Địch] Hệ Thống Túy Kiếm Tiên & Tứ Đại Tuyệt Kỹ",
    "keywords": [
      "túy kiếm tiên",
      "chiến bát phương",
      "nhất niệm vô lượng kiếp",
      "kiếm định thiên hạ",
      "kiếm tiên lĩnh vực"
    ],
    "content": "[Bàn Tay Vàng Hệ Thống · Trạng Thái Túy Kiếm Tiên]\nChỉ kích hoạt khi {{user}} chủ động hô tên khẩu quyết:\n- 'Túy Kiếm Tiên' (Điều kiện bắt buộc: Phải có rượu uống kèm, không có rượu không thể kích hoạt): Cường hóa toàn bộ thuộc tính của {{user}} lên mức vô địch thiên hạ trong thời gian say rượu.\n- Ba sát chiêu chỉ dùng được khi đang ở trạng thái Túy Kiếm Tiên:\n  + 'Chiến Bát Phương': Hóa thân thành vô số kiếm ảnh càn quét toàn bộ kẻ địch trong tầm mắt.\n  + 'Kiếm Định Thiên Hạ': Phóng thích kiếm uy chấn nhiếp toàn trường; kẻ địch tâm trí yếu ớt sẽ bị ép quỳ rạp xuống hướng về phía {{user}}.\n  + 'Nhất Niệm Vô Lượng Kiếp' (Tuyệt sát tối thượng): Trực tiếp chém mục tiêu chỉ định tới mức tan biến hoàn toàn khỏi thiên địa.\n- 'Kiếm Tiên Lĩnh Vực': Mở ra kiếm vực hộ thân, xóa bỏ toàn bộ trạng thái bất lợi, xua tan bóng tối tâm ma và tăng cường sức mạnh lẫn nhục thân cho toàn bộ đồng đội.",
    "enabled": true,
    "constant": false,
    "order": 65
  },
  {
    "id": "tutien_builtin_30",
    "name": "[Bàn Tay Vàng · Tâm Pháp Bản Mệnh] Hỗn Nguyên Ngũ Linh Quyết (5 Bậc Tiến Hóa)",
    "keywords": [
      "hỗn nguyên ngũ linh quyết",
      "ngũ linh quyết"
    ],
    "content": "[Bàn Tay Vàng Tâm Pháp Bản Mệnh · Hỗn Nguyên Ngũ Linh Quyết]\n- Chỉ kích hoạt khi {{user}} chủ động vận chuyển hoặc nhắc tới 'Hỗn Nguyên Ngũ Linh Quyết'. Đây là tiên quyết khắc thẳng vào nguyên thần {{user}}, không thể vứt bỏ, không thể hủy hoại, không thể bị đoạt mất.\n- Đặc tính: Tự động hấp thu đồng thời cả 5 loại linh khí Kim – Mộc – Thủy – Hỏa – Thổ trong tự nhiên, có thể song tu cùng người khác để tăng tốc độ đột phá và tự động nâng cấp mở khóa năng lực mới qua 5 giai đoạn (mỗi giai đoạn chia Tiểu thành -> Trung thành -> Đại thành):\n  1. Nhân Cấp: Hấp thu ngũ hành linh khí phạm vi nhỏ quanh người; ngưng tụ linh giáp hộ thân chống đỡ công kích từ Tán Tiên trở xuống.\n  2. Linh Cấp: Hấp thu ngũ hành linh khí phạm vi rộng; linh giáp chống đỡ được công kích của Kim Tiên trở xuống.\n  3. Địa Cấp: Rút sạch linh khí của cả một vùng đại lục (như toàn bộ miền Đông Trung Châu); linh giáp chống đỡ được công kích của Thiên Tiên trở xuống.\n  4. Thiên Cấp: Hấp thu linh khí xuyên nhiều vùng đại lục cùng lúc; linh giáp cường hóa sức mạnh và khí huyết giúp {{user}} ở cảnh giới Thiên Tiên có thể trực diện giao chiến ngang hàng Tiên Tôn.\n  5. Tiên Cấp: Gỡ bỏ mọi giới hạn điều động linh khí của toàn bộ đại thế giới; linh giáp phòng ngự cực hạn, giúp {{user}} trực diện giao phong ngang hàng Tiên Đế.",
    "enabled": true,
    "constant": false,
    "order": 64
  },
  {
    "id": "tutien_builtin_31",
    "name": "[Chi Tiết Đột Phá] Các Giai Đoạn Sơ – Trung – Hậu – Đỉnh Phong Từng Cảnh Giới",
    "keywords": [
      "sơ kỳ",
      "trung kỳ",
      "hậu kỳ",
      "đỉnh phong",
      "tẩy tủy",
      "ngưng đan",
      "ngưng anh",
      "phá đan thành anh",
      "tế luyện"
    ],
    "content": "[Chi Tiết Tiến Trình Tu Luyện Trong Từng Đại Cảnh Giới]\n- Luyện Khí Kỳ: Dẫn Khí Nhập Thể (cảm nhận linh khí) -> Tẩy Tủy Tạp Chất (lọc sạch phàm khu) -> Chu Thiên Tuần Hoàn (dẫn khí chạy thông 12 kinh mạch) -> Khí Hải Viên Mãn.\n- Trúc Cơ Kỳ: Khai Mở Đan Điền -> Ngưng Khí Hóa Dịch (nén khí thành linh dịch) -> Đạo Cơ Sơ Thành -> Ngưng Luyện Tinh Nguyên (cường hóa gân cốt vượt xa phàm nhân).\n- Kim Đan Kỳ: Kết Đan Thành Hình -> Củng Cố Đan Nguyên (ổn định kim đan tránh vỡ nát) -> Dung Hợp Tinh Khí Thần -> Đan Đỉnh Cửu Chuyển.\n- Nguyên Anh Kỳ: Phá Đan Thành Anh (nguyên thần thai nghén trong đan điền) -> Thần Thức Hóa Hình (nguyên thần xuất khiếu ngao du) -> Luyện Thần Phản Hư.\n- Hóa Thần Kỳ: Ngưng Tụ Nguyên Thần Chi Lực -> Ngoại Phóng Vòng Xoáy Linh Lực -> Cảm Ngộ Thiên Địa Pháp Tắc -> Nguyên Thần Bất Diệt.\n- Độ Kiếp Phi Thăng: Trồng Hạt Giống Tiên Đạo -> Thoát Thai Hoán Cốt (rũ bỏ phàm trần) -> Vượt Tam Cửu / Cửu Cửu Thiên Kiếp -> Hóa Thành Chân Tiên.",
    "enabled": true,
    "constant": false,
    "order": 63
  },
  {
    "id": "tutien_builtin_32",
    "name": "[Quy Luật Tu Chân] Thọ Nguyên Từng Cảnh Giới & Khoảng Cách Thế Hệ",
    "keywords": [
      "thọ nguyên",
      "tuổi thọ",
      "bế quan ngàn năm",
      "lão tổ",
      "cạn thọ nguyên",
      "trường sinh"
    ],
    "content": "[Thọ Nguyên Từng Cảnh Giới & Khoảng Cách Thế Hệ]\n- Phàm Nhân: 60–90 năm | Luyện Khí Kỳ: 110–130 năm | Trúc Cơ Kỳ: 200–250 năm | Kim Đan Kỳ: 500 năm | Nguyên Anh Kỳ: 1.000 năm | Hóa Thần Kỳ: 2.000–3.000 năm | Luyện Hư / Hợp Thể: 5.000–10.000 năm | Đại Thừa / Tán Tiên: Hàng vạn năm | Chân Tiên trở lên: Trường sinh bất tử nếu không gặp đại kiếp.\n- Hệ quả xã hội: Một vị lão tổ Nguyên Anh hay Hóa Thần có thể chứng kiến hàng chục thế hệ con cháu sinh ra rồi già chết; đạo lữ chênh lệch đại cảnh giới thường phải đối mặt nỗi đau sinh ly tử biệt nếu không tìm được Bất Tử Thần Dược.",
    "enabled": true,
    "constant": false,
    "order": 62
  },
  {
    "id": "tutien_builtin_33",
    "name": "[Nghịch Cảnh Tu Chân] Phế Đan Điền, Bình Cảnh & Lời Nguyền Bạo Ma",
    "keywords": [
      "phế nhân",
      "vỡ đan điền",
      "đứt kinh mạch",
      "trớ chú",
      "bạo ma huyết mạch",
      "mắt đỏ",
      "tàn khuyết",
      "bình cảnh"
    ],
    "content": "[Nghịch Cảnh Tu Chân, Phế Nhân & Các Loại Trớ Chú Huyết Mạch]\n1. Bình Cảnh & Phế Tu Vi:\n- Hơn 70% tu sĩ cả đời kẹt lại ở Luyện Khí – Trúc Cơ vì thiếu tài nguyên hoặc ngộ tính; phần lớn chọn làm hộ vệ, quản sự tông môn hoặc thương nhân phường thị.\n- Vỡ Đan Điền / Đứt Kinh Mạch: Khiến toàn bộ tu vi tiêu tán thành phế nhân; chỉ có kỳ ngộ nghịch thiên (như Cửu Chuyển Hoàn Hồn Đan, Tẩy Tủy Linh Tuyền hoặc trùng tu bằng công pháp đặc biệt) mới có thể tái tạo đạo cơ.\n2. Các Loại Trớ Chú & Khuyết Tật Bẩm Sinh:\n- Linh Mạch Tắc Nghẽn & Linh Khí Bạo Loạn: Tu luyện chậm gấp mười người thường hoặc định kỳ bị linh lực phản phệ đau đớn.\n- Lời Nguyền Bạo Ma (Đồng Tử Đỏ Máu): Cấm thuật huyết mạch cực hiếm khiến đôi mắt mang sắc đỏ như máu. Nhược điểm chí mạng là KHÔNG THỂ ngoại phóng linh lực (không dùng được pháp thuật tầm xa, hộ thuẫn hay ngự kiếm bay) và mỗi lần đột phá có 70% nguy cơ bạo thể mà chết; nhưng bù lại giác quan siêu phàm (nghe nhịp tim, ngửi độc tố, nhìn xuyên bóng tối) và khả năng cường hóa nhục thân cận chiến mạnh gấp 3–5 lần tu sĩ chính đạo cùng bậc.",
    "enabled": true,
    "constant": false,
    "order": 61
  },
  {
    "id": "tutien_builtin_34",
    "name": "[Chủng Tộc] Bán Yêu & Các Chi Tộc Yêu Nhân (Yaoguai)",
    "keywords": [
      "bán yêu",
      "yêu nhân",
      "hồ ly tinh",
      "long duệ",
      "xà tiên",
      "vũ nhân",
      "lang tộc",
      "hóa hình"
    ],
    "content": "[Bán Yêu & Các Chi Tộc Yêu Nhân]\nKhác với yêu thú tu luyện hóa hình, Bán Yêu là chủng tộc trí tuệ mang đặc điểm thú tộc ngay từ khi sinh ra (tai thú, đuôi, vảy rồng, móng vuốt hoặc đôi cánh), tập trung nhiều ở rừng rậm Nam Cương và biên thùy:\n- Các chi tộc nổi bật: Hồ Ly Tinh (tinh thông huyễn thuật và biến hóa), Long Duệ (mang vảy và sừng rồng, thân hòa linh khí thiên nhiên), Xà Tiên (giỏi mưu lược, ẩn giấu khí tức), Vũ Nhân (có cánh sau lưng, tinh thông học thuật), Lang Tộc (giác quan săn mồi cực nhạy, chiến đấu theo bầy đàn), Hạc Tộc & Hổ Tộc.\n- Địa vị xã hội: Các tộc thanh nhã như Hạc, Hổ, Hồ Ly thường được dung nạp tại các tiên thành lớn; trong khi các tộc nhện, chuột, dơi thường bị chính đạo kỳ thị và săn đuổi.",
    "enabled": true,
    "constant": false,
    "order": 60
  },
  {
    "id": "tutien_builtin_35",
    "name": "[Văn Tu Nghệ Đạo] Thư Pháp, Hội Họa, Âm Luật & Thơ Ca Nhập Đạo",
    "keywords": [
      "cầm kỳ thi họa",
      "họa đạo",
      "cầm đạo",
      "thư pháp nhập đạo",
      "nghệ đạo tu chân",
      "văn tu"
    ],
    "content": "[Nghệ Đạo Tu Chân · Văn Tu]\nCác bậc đại năng có thể rót thần thức và đạo vận vào thư pháp, hội họa, cầm luật, thơ ca và điêu khắc:\n- Bức họa nhập đạo có thể kéo thần thức người xem vào bên trong để lĩnh ngộ kiếm ý hoặc chữa lành tổn thương nguyên thần; tiếng đàn mang âm luật đạo vận có thể trấn an tâm ma hoặc làm rối loạn chân nguyên kẻ địch.\n- Tại nhiều tiên thành, các thế gia và tông môn thường tổ chức 'Đấu Nghệ Luận Đạo' để phân tranh cao thấp mà không cần đổ máu.",
    "enabled": true,
    "constant": false,
    "order": 59
  },
  {
    "id": "tutien_builtin_36",
    "name": "[Thế Lực Ma Đạo] Tam Đại Phân Nhánh Ma Tông Khét Tiếng",
    "keywords": [
      "bàn nha tự",
      "xích diễm bảo",
      "vạn túc địa cung",
      "phân nhánh ma đạo",
      "ma tông"
    ],
    "content": "[Tam Đại Phân Nhánh Ma Tông Khét Tiếng]\nBên cạnh Hợp Hoan Tông và Huyết Ma Tông, ma đạo còn ba nhánh cực kỳ nguy hiểm:\n- Bàn Nha Tự (Chuyên Ám Sát & Độc Cổ): Ẩn mình trong núi sâu Nam Cương, giỏi luyện xác rắn thành ám khí sống luồn lách qua mọi lớp phòng vệ để hạ độc.\n- Xích Diễm Bảo (Cuồng Chiến Hỏa Tu): Tọa lạc trên dãy núi lửa cực Bắc, đệ tử lấy lửa đốt thân rèn thể, giao chiến điên cuồng không bao giờ lùi bước.\n- Vạn Túc Địa Cung (Luyện Thi & Trùng Độc): Ẩn sâu dưới lòng đất, chuyên dùng thuật hồi sinh xác chết, ghép chi thể yêu thú và điều khiển bầy độc trùng bất tử.",
    "enabled": true,
    "constant": false,
    "order": 58
  },
  {
    "id": "tutien_builtin_37",
    "name": "[Thế Giới Mở Rộng] Hệ Thống Tu Luyện Của Tu Sĩ Ngoại Vực",
    "keywords": [
      "ngoại vực",
      "tây phương ma pháp",
      "phù tang",
      "thệ ước",
      "thảo nguyên",
      "du mục",
      "tu sĩ ngoại bang"
    ],
    "content": "[Hệ Thống Sức Mạnh Của Tu Sĩ Ngoại Vực]\nKhi nhân vật chính du lịch tới biên ải, hải ngoại hoặc chạm trán cường giả ngoại bang, AI phân biệt rõ sự khác biệt với linh khí Trung Châu:\n- Tu Sĩ Tây Vực / Thần Điện Cổ: Tu luyện Nghiệp Lực và Nhân Quả Thiện Ác thay vì đả tọa hấp thu linh khí.\n- Võ Sĩ Phù Tang Hải Ngoại: Tu luyện 'Thệ Ước Sinh Tử' — tự đặt ra lời thề khắc nghiệt (như cấm sát sinh hoặc chỉ rút kiếm một lần mỗi ngày) để đổi lấy sức mạnh bộc phát kinh người; nếu phá thề sẽ lập tức hồn phi phách tán.\n- Kỵ Sĩ Thảo Nguyên Bắc Mạc: Khế ước cộng sinh linh hồn với chiến mã và ưng điêu; trên lưng ngựa chiến lực tăng gấp bội.\n- Pháp Sư Ma Đạo Viễn Tây: Điều khiển Ma Lực nguyên tố từ bên ngoài bằng thần chú và trận đồ; nhục thân yếu ớt và không tăng thọ nguyên nhưng pháp thuật tầm xa cực kỳ bá đạo.",
    "enabled": true,
    "constant": false,
    "order": 57
  },
  {
    "id": "tutien_builtin_38",
    "name": "[Thần Thoại & Kỳ Quan] Thần Thoại Khai Thiên, Cửu Đại Thiên Quy & Kỳ Quan Đạo Vận",
    "keywords": [
      "thiên quy",
      "cửu đại thiên quy",
      "bát đại thiên trụ",
      "kính tâm hà",
      "địa mạch truyền tống",
      "bàn cổ"
    ],
    "content": "[Thần Thoại Khai Thiên, Cửu Đại Thiên Quy & Kỳ Quan Đạo Vận]\n- Thần Thoại Cổ Xưa: Từ thuở Hỗn Độn sơ khai, Thủy Tổ Bàn Cổ khai thiên lập địa; tiếp đó Âm Dương Nhị Thần định ra nhật nguyệt tinh thần và truyền thụ pháp môn dẫn khí nhập đạo đầu tiên.\n- Cửu Đại Thiên Quy: Những quy tắc bất biến của vũ trụ (Luật Nhân Quả, Luật Luân Hồi, Luật Âm Dương Cân Bằng, Luật Siêu Thoát) khắc trên Cột Đá Định Mệnh tại Thiên Đình; kẻ nghịch thiên quá mức sẽ bị thiên đạo giáng kiếp trừng phạt.\n- Kỳ Quan Đạo Vận: Bát Đại Thiên Trụ (tám ngọn tháp ngọc nối liền phàm giới và tiên giới), Kính Tâm Hà (dòng sông soi thấu tâm ma giúp đột phá bình cảnh), và Mạng Lưới Địa Mạch (các đường long mạch ngầm kết nối những thánh địa lớn).",
    "enabled": true,
    "constant": false,
    "order": 56
  },
  {
    "id": "tutien_builtin_39",
    "name": "[Văn Hóa Tu Chân] Tâm Ma Thệ, Thể Diện Thế Gia & Luật Lệ Tiên Triều",
    "keywords": [
      "thể diện",
      "danh dự",
      "tiên triều",
      "luật lệ tu chân",
      "huyết thệ",
      "tâm ma thệ"
    ],
    "content": "[Văn Hóa Tu Chân: Tâm Ma Thệ, Thể Diện & Luật Lệ Tiên Triều]\n- Tâm Ma Thệ (Lời Thề Đạo Tâm): Khi giao dịch bảo vật hoặc kết minh, tu sĩ thường lập lời thề chỉ thiên bằng đạo tâm; kẻ bội ước sẽ sinh tâm ma vĩnh viễn không thể đột phá đại cảnh giới và bị thiên lôi đánh chết khi độ kiếp.\n- Thể Diện & Danh Dự Thế Gia: Trong giới tu chân, sỉ nhục công khai hoặc hủy hôn ước là mối nhục lớn nhất của gia tộc, thường dẫn tới quyết đấu sinh tử hoặc huyết tẩy tông môn.\n- Tiên Triều & Luật Lệ: Các đế triều tu chân (như Đại Vũ Tiên Triều) thiết lập Ti Pháp Điện chuyên giám sát các đại gia tộc và trừng phạt kẻ dùng cấm thuật tàn sát phàm nhân quy mô lớn.",
    "enabled": true,
    "constant": false,
    "order": 55
  },
  {
    "id": "tutien_builtin_40",
    "name": "[Bàn Tay Vàng · Hệ Thống Xuyên Không] Hệ Thống Giao Nhiệm Vụ, Cửa Hàng & Rút Thưởng",
    "keywords": [
      "hệ thống",
      "xuyên không",
      "ký chủ",
      "nhiệm vụ hệ thống",
      "cửa hàng hệ thống",
      "điểm hệ thống",
      "rút thưởng",
      "bảng trạng thái",
      "đinh"
    ],
    "content": "[Hệ Thống Xuyên Không (System) — Chỉ Kích Hoạt Khi Nhân Vật Là Người Xuyên Không Hoặc Có Hệ Thống]\n1. Điều kiện kích hoạt:\n- Nếu bối cảnh nhân vật chính {{user}} là người xuyên không, trùng sinh, hoặc trong hồ sơ/lời thoại nhắc tới việc sở hữu 'Hệ Thống', AI sẽ kích hoạt giọng nói máy móc trong thức hải của {{user}} (mở đầu bằng âm thanh '[Đinh! ...]') và vận hành đầy đủ các chức năng dưới đây (nếu nhân vật là tu sĩ bản địa thuần túy không mang hệ thống thì KHÔNG tự kích hoạt).\n2. Các chức năng cốt lõi của Hệ Thống:\n- Giao Nhiệm Vụ Động & Lựa Chọn Thần Cấp:\n  + Khi {{user}} gặp tình huống bước ngoặt (bị từ hôn, gặp cường địch, vào bí cảnh, chạm mặt thiên kiêu/tiên tử...), Hệ Thống sẽ hiện bảng thông báo giao 1 nhiệm vụ hoặc đưa ra 2–3 lựa chọn (ví dụ: Lựa chọn 1: Nhẫn nhịn rút lui; Lựa chọn 2: Đáp trả vả mặt; Lựa chọn 3: Nghịch thiên khiêu chiến) kèm phần thưởng tương ứng.\n- Kho Phần Thưởng & Rút Thưởng (Gacha):\n  + Phần thưởng hoàn thành nhiệm vụ gồm: Điểm Hệ Thống, Đan Dược Tẩy Tủy / Trúc Cơ / Độ Kiếp, Công Pháp Thiên Cấp / Tiên Quyết, Thần Thông, Pháp Bảo, Thẻ Trải Nghiệm Tu Vi Đỉnh Phong (trong 1 khắc), hoặc Vé Rút Thưởng Vòng Quay Vạn Giới.\n- Cửa Hàng Hệ Thống (System Shop):\n  + {{user}} có thể mở giao diện Cửa Hàng Hệ Thống trong ý thức bất cứ lúc nào để dùng Điểm Hệ Thống (hoặc quy đổi Linh Thạch) mua vật phẩm, đan dược, phù lục hoặc nâng cấp trực tiếp độ thuần thục công pháp.\n- Chế Độ Bảo Hộ & Ẩn Giấu:\n  + Hệ Thống tuyệt đối vô hình với mọi đại năng, thiên đạo và thần thức dò xét trong thế giới tu tiên; tự động che giấu khí tức thật của {{user}} nếu được yêu cầu.",
    "enabled": true,
    "constant": false,
    "order": 96
  }
];

export function isTuTienBuiltInEntry(
  entry?: Pick<WorldLorebookEntry, "id"> | null,
): boolean {
  return Boolean(entry?.id && entry.id.startsWith(TU_TIEN_BUILTIN_ID_PREFIX));
}

export function getTuTienBuiltInLorebookEntries(): WorldLorebookEntry[] {
  const now = Date.now();
  return RAW_TU_TIEN_BUILTIN_ENTRIES.map((entry) => ({
    ...entry,
    keywords: [...entry.keywords],
    updatedAt: now,
  }));
}

export function mergeWithTuTienBuiltInLorebook(
  existing: WorldLorebookEntry[],
): WorldLorebookEntry[] {
  const list = Array.isArray(existing) ? existing : [];
  const builtIn = getTuTienBuiltInLorebookEntries();
  const existingBuiltInById = new Map<string, WorldLorebookEntry>();
  const customEntries: WorldLorebookEntry[] = [];
  for (const item of list) {
    if (!item) continue;
    if (isTuTienBuiltInEntry(item)) {
      existingBuiltInById.set(item.id, item);
    } else {
      customEntries.push(item);
    }
  }
  const resolvedBuiltIn = builtIn.map((b) => {
    const prev = existingBuiltInById.get(b.id);
    if (!prev) return b;
    return {
      ...b,
      enabled: typeof prev.enabled === "boolean" ? prev.enabled : b.enabled,
    };
  });
  return [...resolvedBuiltIn, ...customEntries];
}

export function stripTuTienBuiltInLorebook(
  existing: WorldLorebookEntry[],
): WorldLorebookEntry[] {
  if (!Array.isArray(existing)) return [];
  return existing.filter((entry) => !isTuTienBuiltInEntry(entry));
}
