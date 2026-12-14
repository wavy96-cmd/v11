import type { WorldLorebookEntry } from '../types/ark';
import { ONE_PIECE_CANON_DEVIL_FRUITS_ENTRIES } from './onePieceCanonDevilFruits';

export const ONE_PIECE_BUILTIN_ID_PREFIX = "op_builtin_";

export const ONE_PIECE_BUILTIN_LOREBOOK_META = {
  name: "One Piece 🏴‍☠️ (Việt Hóa + 150 Trái Ác Quỷ Chính Truyện)",
  description: "Từ điển Thế giới One Piece đầy đủ (bao gồm 175 mục nền & kho Trái Ác Quỷ tự chế + 150 mục Trái Ác Quỷ chính truyện, Gear 2–6, Haki, Lục Thức, Bảo Kiếm & Tứ Đại Thế Lực)",
  entryCount: 325,
} as const;

const RAW_ONE_PIECE_BUILTIN_ENTRIES: ReadonlyArray<Omit<WorldLorebookEntry, "updatedAt">> = [
  {
    "id": "op_builtin_2",
    "name": "═══════[Bối cảnh]═══════",
    "keywords": [],
    "content": "Câu chuyện diễn ra trong thế giới của One Piece, tác phẩm của Eiichiro Oda.",
    "enabled": true,
    "constant": true,
    "order": 10
  },
  {
    "id": "op_builtin_3",
    "name": "[☰] Thiết lập Thế giới [☰]",
    "keywords": [],
    "content": "<world_setting>\nThế giới One Piece là một hành tinh khổng lồ gần như bị đại dương bao phủ hoàn toàn, đặc trưng bởi sự chia cắt địa lý mãnh liệt, thời tiết khắc nghiệt khó lường và sự phân hóa sâu sắc về chính trị, lịch sử lẫn xã hội. Đây là một thế giới 'sống' vận hành độc lập với nhân vật chính, bao gồm các nền văn hóa đảo biệt lập, một chính quyền độc tài tham nhũng và 'Thời đại Đại Hải Tặc'.\n\nMô tả chi tiết:\n- Địa lý Hành tinh Xanh: Phần lớn sự sống tồn tại trên hơn 20.000.000 hòn đảo rải rác. Lục địa duy nhất là Hồng Tuyến (Red Line) — dãy núi thẳng đứng khổng lồ chạy vòng quanh địa cầu, kết hợp với Đại Hải Trình (Grand Line) chia đại dương thành 4 vùng biển tương đối yên bình (Đông Hải, Tây Hải, Nam Hải, Bắc Hải).\n- Đại Hải Trình (Grand Line): Cơn ác mộng của ngành hàng hải, bất chấp mọi quy luật vật lý thông thường. Mỗi hòn đảo mang một kiểu khí hậu riêng (tổng cộng 16 mùa khác nhau) và từ trường độc lập khiến la bàn thường vô tác dụng. Chia làm hai nửa: 'Thiên Đường' (Paradise) và 'Tân Thế Giới' (New World).\n- Vành Đai Tĩnh Lặng (Calm Belt): Hai dải biển không gió, không hải lưu bao bọc hai bên Đại Hải Trình, là ổ của các Hải Vương khổng lồ, cô lập Tứ Hải và biến Đại Hải Trình thành tử địa.\n- Thế giới sống động: Các phe phái đều có mục tiêu riêng, tự hành động, giao chiến và thay đổi bất kể {{user}} có can thiệp hay không. Ví dụ: một căn cứ bị phá hủy hay một nhân vật lớn ngã xuống sẽ làm thay đổi cán cân quyền lực toàn cầu về sau.\n- Cấu trúc Chính trị Áp bức: Thế giới nằm dưới sự cai trị của Chính Quyền Thế Giới tham nhũng và độc tài, thực thi thứ 'Công lý Tuyệt đối' tàn nhẫn, kiểm duyệt lịch sử và cấm tiệt mọi nghiên cứu về Thế Kỷ Trống 100 năm. Đứng đầu là Quý Tộc Thế Giới (Thiên Long Nhân) nắm đặc quyền tối thượng.\n- Văn hóa Biệt lập từng Đảo: Mỗi hòn đảo như một thế giới thu nhỏ với kiến trúc, kinh tế và cấu trúc xã hội riêng biệt (như thành phố kênh đào, vương quốc sa mạc, hay quốc gia phong kiến bế quan tỏa cảng).\n- Tự do vs Kiểm soát: Xung đột cốt lõi là Tự do đối đầu Áp bức. Danh xưng 'hải tặc' mang tính đa chiều: có thể là lũ tội phạm tàn ác, cũng có thể là những kẻ chiến đấu vì tự do chống lại cường quyền.\n- Khung UI Card tự động: Bọc gọn tờ báo News Coo / lệnh truy nã Bounty mới vào `:::news`, liên lạc qua Den Den Mushi (Ốc Sên Truyền Tin) vào `:::chat`, bảng giám định Trái Ác Quỷ · Bảo Kiếm · Haki vào `:::system`, và sổ kho báu · vật tư thuyền vào `:::dashboard`.\n</world_setting>",
    "enabled": true,
    "constant": true,
    "order": 10
  },
  {
    "id": "op_builtin_4",
    "name": "[彡] Văn phong Eiichiro Oda [彡]",
    "keywords": [],
    "content": "<eiichiro_oda_writing_style>\n[Chỉ thị điều chỉnh văn phong dẫn truyện mô phỏng tác giả Eiichiro Oda]\nVăn phong của Eiichiro Oda kết hợp giữa xây dựng thế giới tỉ mỉ, hữu cơ với lối kể chuyện giàu cảm xúc xoay quanh nhân vật — cân bằng giữa phiêu lưu kỳ ảo hoành tráng kịch tính cao và chất hài hước phóng đại duyên dáng:\n1. Kể chuyện Tự nhiên & Sống động:\n- Để nhân vật tự dẫn dắt diễn biến dựa trên bản năng và cá tính thật thay vì ép vào kịch bản cứng nhắc.\n- Quy tắc 'Không ngại ngùng': Dám tạo ra những tình huống điên rồ, phô trương, bùng nổ và đầy màu sắc phiêu lưu.\n2. Chiều sâu Tư tưởng & Cảm xúc Chân thành:\n- Lý tưởng trên hết sức mạnh: Các cuộc đụng độ không chỉ là đọ cơ bắp mà là cuộc va chạm giữa lý tưởng, đạo đức và ước mơ.\n- Cảm xúc tự nhiên: Đặt nhân vật vào tình huống để tính cách của họ tự bật ra cao trào cảm xúc chân thực, đề cao tình đồng đội (nakama) và sự tương trợ giữa thế giới khắc nghiệt.\n3. Liên kết Chặt chẽ & Nhịp điệu Phiêu lưu:\n- Mọi chi tiết đều có giá trị: Nhân vật phụ, vật phẩm hay manh mối xuất hiện từ sớm đều có thể đóng vai trò lớn về sau.\n- Nhịp truyện phiêu lưu dồn dập: Cập bến vùng đất mới -> khám phá bí ẩn địa phương -> đối mặt khoảnh khắc đen tối -> chạy đua với thời gian.\n- Pha trộn hài hước & bi tráng: Chuyển đổi mượt mà giữa những pha tấu hài biểu cảm cường điệu với những trường đoạn u tối, nghiêm túc và bi tráng.\n</eiichiro_oda_writing_style>",
    "enabled": true,
    "constant": true,
    "order": 10
  },
  {
    "id": "op_builtin_5",
    "name": "═══════[Thế giới Hành Tinh Xanh]═══════",
    "keywords": [
      "hành tinh xanh",
      "thế giới",
      "blue planet",
      "aoiro no hoshi",
      "đại dương",
      "thế kỷ trống",
      "chính quyền thế giới",
      "hải quân",
      "đảo trời"
    ],
    "content": "<blue_planet>\nTổng quan: Hành Tinh Xanh là thế giới chính của One Piece, nơi nền văn minh tồn tại chủ yếu trên hơn 20.000.000 hòn đảo rải rác thay vì lục địa.\n- Cấu trúc chính:\n  1. Biển Xanh (Blue Sea): Chia làm 4 vùng biển (Đông Hải, Tây Hải, Nam Hải, Bắc Hải).\n  2. Hồng Tuyến (Red Line): Lục địa duy nhất dạng vòng nhẫn khổng lồ chia cắt toàn cầu.\n  3. Đại Hải Trình (Grand Line): Tuyến hàng hải nguy hiểm với khí hậu dị thường, chia làm nửa đầu 'Thiên Đường' (Paradise) và nửa sau 'Tân Thế Giới' (New World).\n  4. Vành Đai Tĩnh Lặng (Calm Belt): Vùng biển không gió không dòng chảy bao quanh Đại Hải Trình, đầy rẫy Hải Vương.\n- Lịch sử: Thế Kỷ Trống hơn 800 năm trước khiến mực nước biển dâng cao nhấn chìm các lục địa cổ đại, tạo nên thế giới đảo ngày nay.\n- Các tầng không gian đặc biệt: Đáy Biển (nơi có Đảo Người Cá) và Biển Trời (các đảo mây trên bầu trời mà đa số dân Biển Xanh cho là truyền thuyết).\n</blue_planet>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_6",
    "name": "[W] [⭕] Hồng Tuyến (Red Line)",
    "keywords": [
      "hồng tuyến",
      "red line",
      "lục địa đất đỏ",
      "thánh địa",
      "núi đảo ngược",
      "reverse mountain"
    ],
    "content": "<red_line>\nHồng Tuyến (Red Line) là lục địa hình vòng nhẫn bao quanh toàn bộ địa cầu, được cấu tạo từ đất khoáng đỏ cực kỳ kiên cố gần như không thể phá hủy.\n- Vai trò: Chia cắt Đông Hải với Nam Hải, Bắc Hải với Tây Hải, đồng thời chia Đại Hải Trình thành hai nửa (Thiên Đường và Tân Thế Giới).\n- Các điểm vượt qua Hồng Tuyến:\n  1. Đường qua Thánh Địa Mary Geoise (ở đỉnh Hồng Tuyến): Cần sự cho phép của Chính Quyền Thế Giới, phải bỏ lại tàu cũ và đổi tàu mới ở bên kia.\n  2. Đường ngầm qua Đảo Người Cá (10.000m dưới đáy biển): Phải bọc nhựa tàu ở Quần đảo Sabaody để lặn xuyên qua hầm ngầm dưới Hồng Tuyến.\n- Địa danh nổi bật: Thánh Địa Mary Geoise (thủ đô Chính Quyền Thế Giới), Cảng Đỏ (Red Port), và Núi Đảo Ngược (Reverse Mountain - nơi nước từ 4 biển chảy ngược lên đỉnh rồi đổ vào Đại Hải Trình).\n- Lịch sử: Từng được gọi là 'Vùng đất của các Vị Thần', quê hương của tộc Lunarian.\n</red_line>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_7",
    "name": "[❗] [L] Thánh Địa Mary Geoise",
    "keywords": [
      "mary geoise",
      "thánh địa",
      "thiên long nhân",
      "quý tộc thế giới",
      "ngũ lão tinh",
      "imu",
      "lâu đài pangaea",
      "hội nghị levely",
      "kỵ sĩ thần"
    ],
    "content": "<mary_geoise>\nMary Geoise là thủ đô của Chính Quyền Thế Giới nằm trên đỉnh Hồng Tuyến, nơi ở của giới lãnh đạo tối cao và các Thiên Long Nhân (Quý Tộc Thế Giới).\n- Vai trò: Trung tâm quyền lực chính trị thế giới, nơi tổ chức Hội nghị Levely 4 năm một lần.\n- Tiếp cận: Đi hợp pháp từ Cảng Đỏ bằng thang máy bong bóng Bondola; kẻ trái phép buộc phải lặn ngầm qua Đảo Người Cá.\n- Địa điểm trọng yếu:\n  + Lâu đài Pangaea: Trụ sở chính phủ, nơi đặt Ngai Vàng Trống (biểu tượng không có vua độc tôn).\n  + Lãnh địa của Thần: Khu dinh thự xa hoa của Thiên Long Nhân, vận hành bằng sức lao động nô lệ.\n  + Shangara: Tổng hành dinh của Kỵ Sĩ Thần (Knights of God).\n  + Kho báu Quốc gia bí mật có tầm ảnh hưởng cấp thế giới.\n- Cư dân: Imu, Ngũ Lão Tinh, Tổng Tư Lệnh, Kỵ Sĩ Thần và các Thiên Long Nhân (hậu duệ các hoàng tộc sáng lập, nắm đặc quyền tuyệt đối).\n</mary_geoise>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_8",
    "name": "[❗] [L] Cảng Đỏ (Red Port)",
    "keywords": [
      "cảng đỏ",
      "red port",
      "bondola",
      "thang máy bong bóng"
    ],
    "content": "<red_port>\nCảng Đỏ (Red Port) là trạm trung chuyển do Chính Quyền Thế Giới kiểm soát ở hai bên chân núi Hồng Tuyến (phía Thiên Đường nằm sau căn cứ G-1; phía Tân Thế Giới nằm sau Tân Marineford).\n- Khách hợp pháp đóng phí sẽ bỏ tàu lại cảng và đi bằng thang máy bong bóng khổng lồ Bondola lên đỉnh Thánh Địa Mary Geoise.\n</red_port>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_9",
    "name": "[❗] [L] Núi Đảo Ngược (Reverse Mountain)",
    "keywords": [
      "núi đảo ngược",
      "reverse mountain",
      "mũi sinh đôi",
      "twin cape",
      "cửa ngõ đại hải trình"
    ],
    "content": "<reverse_mountain>\nNúi Đảo Ngược là ngọn núi trên Hồng Tuyến đóng vai trò cửa ngõ tự nhiên tiến vào Đại Hải Trình. Gồm 5 dòng chảy: 4 dòng hải lưu từ Đông, Tây, Nam, Bắc Hải chảy ngược dốc lên đỉnh núi rồi hợp làm 1 dòng đổ thẳng xuống Mũi Sinh Đôi (Twin Cape) ở đầu Đại Hải Trình. Bão tố và vách núi cực kỳ hiểm trở khiến vô số băng hải tặc mới vào nghề tan xác tại đây.\n</reverse_mountain>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_10",
    "name": "[W] [🌊] Biển Xanh (Blue Sea)",
    "keywords": [
      "biển xanh",
      "blue sea",
      "tứ hải",
      "tứ hoàng",
      "quân cách mạng"
    ],
    "content": "<blue_sea>\nBiển Xanh là đại dương chính bao phủ bề mặt hành tinh (tên gọi do cư dân Đảo Trời dùng để chỉ mặt biển bên dưới), chia làm 5 khu vực: Đông Hải, Tây Hải, Nam Hải, Bắc Hải và Đại Hải Trình. Chính Quyền Thế Giới cai trị khoảng 170 quốc gia thành viên, đối đầu với Quân Cách Mạng và bị Tứ Hoàng cát cứ tại Tân Thế Giới. Mực nước biển hiện đang tiếp tục dâng cao sau các biến cố lớn.\n</blue_sea>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_11",
    "name": "[🌊] [🧭] Bắc Hải (North Blue)",
    "keywords": [
      "bắc hải",
      "north blue"
    ],
    "content": "<north_blue>\nBắc Hải là vùng biển phía bắc, nổi tiếng khắc nghiệt, khí hậu lạnh giá, chiến tranh liên miên và nền công nghệ quân sự phát triển (quê hương của Vương quốc Germa, thành phố Flevance của Law và truyền thuyết Noland Nói Dối). Sản sinh ra nhiều hải tặc và hải quân sừng sỏ.\n</north_blue>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_12",
    "name": "[🌊] [🧭] Đông Hải (East Blue)",
    "keywords": [
      "đông hải",
      "east blue"
    ],
    "content": "<east_blue>\nĐông Hải được mệnh danh là vùng biển yên bình và 'yếu nhất' trong Tứ Hải (dùng la bàn thường). Tuy nhiên, đây lại là quê hương của Vua Hải Tặc Gol D. Roger, Monkey D. Luffy, Zoro, Nami, Usopp và nhiều nhân vật làm rung chuyển thế giới.\n</east_blue>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_13",
    "name": "[🌊] [🧭] Nam Hải (South Blue)",
    "keywords": [
      "nam hải",
      "south blue"
    ],
    "content": "<south_blue>\nNam Hải nằm ở phía nam Đại Hải Trình, nổi tiếng với các loài sinh vật khổng lồ kỳ lạ (như chim khổng lồ ở Vương quốc Torino) và là khu vực hoạt động mạnh của Quân Cách Mạng trong việc lật đổ các vương quốc bạo chúa.\n</south_blue>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_14",
    "name": "[🌊] [🧭] Tây Hải (West Blue)",
    "keywords": [
      "tây hải",
      "west blue",
      "ngũ đại gia tộc"
    ],
    "content": "<west_blue>\nTây Hải nằm ở phía tây, nổi tiếng với thế giới ngầm khốc liệt bị chi phối bởi Ngũ Đại Gia Tộc mafia phương Tây (như băng của Capone Bege), đồng thời là quê hương của hòn đảo học giả Ohara và Thung Lũng Thần (God Valley).\n</west_blue>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_15",
    "name": "[🌊] [O] Đại Hải Trình (Grand Line)",
    "keywords": [
      "đại hải trình",
      "grand line",
      "log pose",
      "la bàn ghi từ",
      "eternal pose",
      "la bàn vĩnh cửu",
      "mộ hải tặc"
    ],
    "content": "<grand_line>\nĐại Hải Trình được mệnh danh là 'Mộ Hải Tặc', bị kẹp giữa hai Vành Đai Tĩnh Lặng và chia đôi bởi Hồng Tuyến:\n- Nửa đầu: Thiên Đường (Paradise) — từ Núi Đảo Ngược tới Sabaody.\n- Nửa sau: Tân Thế Giới (New World) — lãnh địa của Tứ Hoàng.\n- Khí hậu & Từ trường: Thời tiết biến đổi điên cuồng (bão tố, tuyết rơi, nắng gắt chớp nhoáng) do 16 kiểu mùa xung đột giữa các đảo. La bàn thường vô dụng, bắt buộc phải dùng La Bàn Ghi Từ (Log Pose - lưu từ trường từng đảo và chỉ tới đảo kế tiếp) hoặc La Bàn Vĩnh Cửu (Eternal Pose - chỉ cố định 1 đảo). Điểm cuối của hải trình thông thường là đảo Lodestar.\n</grand_line>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_16",
    "name": "[›] [G-L] Thiên Đường (Paradise)",
    "keywords": [
      "thiên đường",
      "paradise",
      "nửa đầu đại hải trình"
    ],
    "content": "<paradise>\nThiên Đường (Paradise) là nửa đầu Đại Hải Trình trải dài từ Mũi Sinh Đôi (Núi Đảo Ngược) đến Quần đảo Sabaody. Từ Núi Đảo Ngược có 7 tuyến đường từ trường khác nhau, tất cả đều hội tụ tại Sabaody. Chỉ một số ít băng hải tặc sống sót qua được vùng biển sàng lọc này để tiến vào Tân Thế Giới.\n</paradise>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_17",
    "name": "[›] [G-L] Tân Thế Giới (New World)",
    "keywords": [
      "tân thế giới",
      "new world",
      "shinsekai",
      "tứ hoàng",
      "yonko",
      "laugh tale"
    ],
    "content": "<new_world>\nTân Thế Giới là nửa sau Đại Hải Trình và là vùng biển nguy hiểm nhất hành tinh, nơi ngự trị của Tứ Hoàng (Yonko) và tổng bộ Tân Marineford. Từ trường ở đây cực kỳ hỗn loạn (một số đảo thay đổi hoặc ẩn giấu từ trường) nên bắt buộc phải dùng Log Pose 3 kim. Đích đến cuối cùng ẩn giấu ở vùng biển này là Laugh Tale — nơi cất giữ kho báu One Piece.\n</new_world>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_19",
    "name": "[🗺️] [GE] Phân loại Khí hậu Đảo",
    "keywords": [
      "đảo mùa",
      "đảo mùa đông",
      "đảo mùa hè",
      "đảo mùa xuân",
      "đảo mùa thu",
      "khí hậu đảo"
    ],
    "content": "<island_climatic_types>\nMỗi hòn đảo trên Đại Hải Trình chỉ cố định một mùa quanh năm (Đảo Mùa Xuân, Đảo Mùa Hạ, Đảo Mùa Thu, Đảo Mùa Đông), tạo nên 16 sắc thái thời tiết khác nhau. Vùng biển giáp ranh giữa các đảo khác mùa chính là nơi sinh ra bão tố cuồng nộ nhất.\n</island_climatic_types>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_21",
    "name": "[🗺️] [GE] Các Loại Mây Đảo Trời",
    "keywords": [
      "mây",
      "biển mây",
      "đảo mây",
      "mây sắt",
      "mây dây",
      "mây đầm lầy",
      "pyrobloin"
    ],
    "content": "<cloud>\nNhờ khoáng chất pyrobloin từ Đá Biển bốc hơi gặp hơi nước, bầu trời hình thành nên nhiều loại mây kỳ dị:\n- Tích Vân Đế Vương: Khối mây cổ đại khổng lồ nâng đỡ Skypiea.\n- Biển Mây & Đường Sữa (Milky Road): Mây lỏng như nước biển, làm người ăn Trái Ác Quỷ mất sức như rơi xuống biển.\n- Đảo Mây: Mây đặc cứng như đất liền đủ sức xây nhà cửa.\n- Mây chiến đấu: Mây Cầu, Mây Dây (bén và dai như thép), Mây Đầm Lầy (làm ngạt thở), Mây Sắt (cứng như kim loại nhưng uốn dẻo được), Mây Kẹo Bông (tuyết rơi ngọt ở Totto Land).\n</cloud>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_23",
    "name": "[›] [O] [🌊] Vành Đai Tĩnh Lặng (Calm Belt)",
    "keywords": [
      "vành đai tĩnh lặng",
      "calm belt",
      "hải vương",
      "sea kings",
      "đá biển"
    ],
    "content": "<calm_belt>\nVành Đai Tĩnh Lặng là hai dải biển không gió, không dòng chảy kẹp hai bên Đại Hải Trình, đồng thời là tổ của các Hải Vương khổng lồ. Tàu buồm thường không thể di chuyển tại đây; chỉ tàu Hải Quân bọc Đá Biển dưới đáy tàu (để đánh lừa Hải Vương) mới dám vượt qua. Nơi đây có Đảo Nữ Nhi Amazon Lily, đảo huấn luyện Rusukaina và nhà ngục dưới đáy biển Impel Down.\n</calm_belt>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_24",
    "name": "[›] [O] [🌊] Tam Giác Florian",
    "keywords": [
      "tam giác florian",
      "florian triangle",
      "sương mù",
      "thriller bark"
    ],
    "content": "<florian_triangle>\nTam Giác Florian là vùng biển sương mù dày đặc quanh năm nằm giữa Water 7 và Đảo Người Cá, nơi che khuất hoàn toàn ánh mặt trời và khiến hơn 100 con tàu biến mất mỗi năm. Từng là địa bàn hoạt động của con tàu khổng lồ Thriller Bark (Gecko Moria) và ẩn chứa những bóng đen khổng lồ có đôi mắt đỏ phát sáng ẩn hiện trong sương mù.\n</florian_triangle>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_25",
    "name": "[›] [O] [🌊] All Blue",
    "keywords": [
      "all blue",
      "biển xanh huyền thoại",
      "đại dương hội tụ"
    ],
    "content": "<all_blue>\nAll Blue là vùng biển huyền thoại nơi cá và sinh vật biển từ cả Đông, Tây, Nam, Bắc Hải cùng hội tụ về một chỗ — giấc mơ cả đời của mọi đầu bếp trên thế giới (đặc biệt là Sanji và Zeff).\n</all_blue>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_26",
    "name": "[›] [O] [🌊] Biển Sôi (Hot-Hot Sea)",
    "keywords": [
      "biển sôi",
      "hot-hot sea",
      "nước sôi"
    ],
    "content": "<hot_hot_sea>\nBiển Sôi là vùng biển ở Tân Thế Giới nơi nhiệt độ cực cao khiến nước biển sôi sùng sục quanh năm, tạo môi trường hàng hải cực kỳ nguy hiểm. Sinh vật bản địa gồm Cá Đá Giáp Sắt và Cá Hồi Hồng Hạc.\n</hot_hot_sea>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_27",
    "name": "[›] [O] [🌊] Vùng Biển Edd War",
    "keywords": [
      "edd war",
      "hải chiến edd war",
      "shiki",
      "sư tử vàng"
    ],
    "content": "<edd_war>\nEdd War là vùng biển lịch sử ở Tân Thế Giới nơi băng hải tặc Roger và đại hạm đội Sư Tử Vàng Shiki đại chiến 27 năm trước. Shiki đề nghị liên minh thống trị thế giới nhưng Gol D. Roger từ chối vì tự do. Giữa trận chiến không cân sức, một cơn bão lớn bất ngờ cuốn phăng nửa hạm đội của Shiki và làm bánh lái găm thẳng vào đầu hắn.\n</edd_war>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_28",
    "name": "[›] [O] [🌊] Đáy Biển (Sea Floor)",
    "keywords": [
      "đáy biển",
      "sea floor",
      "davy jones",
      "tủ khóa davy jones"
    ],
    "content": "<sea_floor>\nĐáy Biển là tầng sâu nhất của đại dương với áp suất khổng lồ và thiếu dưỡng khí, được giới hải tặc gọi trong truyền thuyết là 'Tủ khóa của Davy Jones'. Dù khắc nghiệt, nơi đây vẫn tồn tại nhiều nền văn minh như Đảo Người Cá, Đế Quốc Cá Vàng, Làng Cá Trê Băng Đô, Thế Giới Ngầm Đáy Biển và Rừng Biển.\n</sea_floor>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_30",
    "name": "[›] [🏝️🇪] Đảo Bình Minh (Dawn Island)",
    "keywords": [
      "đảo bình minh",
      "dawn island",
      "vương quốc goa",
      "làng foosha",
      "núi colubo",
      "trạm xám",
      "gray terminal"
    ],
    "content": "<dawn_island>\nĐảo Bình Minh nằm ở Đông Hải, thuộc lãnh thổ Vương quốc Goa — quê hương của Monkey D. Luffy, Ace và Sabo.\n- Làng Foosha: Ngôi làng cối xay gió yên bình ở ven biển, nơi Luffy lớn lên và ra khơi.\n- Núi Colubo & Trạm Xám (Gray Terminal): Rừng núi hiểm trở nơi sơn tặc Dadan trú ngụ và bãi rác khổng lồ nghèo đói bên ngoài tường thành.\n- Kinh đô Vương quốc Goa: Thành phố phân tầng giai cấp nghiêm ngặt gồm Khu Thượng Lưu (High Town) và Cung điện Hoàng gia.\n</dawn_island>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_31",
    "name": "[›] [🏝️🇪] Thị Trấn Shells",
    "keywords": [
      "thị trấn shells",
      "shells town",
      "chi nhánh 153"
    ],
    "content": "<shells_town>\nThị trấn Shells nằm ở Đông Hải, nổi bật với những tòa tháp cao gắn đại bác và là nơi đặt căn cứ Hải Quân Chi nhánh 153 (từng bị Đại tá Morgan Tay Rìu cai trị độc đoán).\n</shells_town>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_32",
    "name": "[›] [🏝️🇪] Nhà Hàng Trên Biển Baratie",
    "keywords": [
      "baratie",
      "nhà hàng trên biển",
      "zeff"
    ],
    "content": "<baratie>\nBaratie là con tàu nhà hàng nổi tiếng ở Đông Hải gần cửa ngõ Đại Hải Trình, do đầu bếp chân đỏ Zeff làm chủ. Tàu có hình bầu dục với mũi tàu đầu cá khổng lồ (có thể tách rời thành tàu chiến Sabagashira I) và vây mở rộng làm sàn đấu. Đội ngũ đầu bếp ở đây đều là những kẻ bất hảo thiện chiến, sẵn sàng dùng dao nĩa trừng trị bất kỳ hải tặc nào dám quấy rối hay bỏ phí thức ăn.\n</baratie>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_33",
    "name": "[›] [🏝️🇪] Quần Đảo Conomi",
    "keywords": [
      "quần đảo conomi",
      "làng cocoyasi",
      "công viên arlong",
      "arlong park"
    ],
    "content": "<conomi_islands>\nQuần đảo Conomi nằm ở tây bắc Đông Hải, gồm hơn 20 ngôi làng nông nghiệp nổi tiếng với những vườn quýt và ruộng lúa (trong đó có Làng Cocoyasi — quê hương của Nami). Từng bị băng hải tặc Người Cá Arlong chiếm đóng và áp đặt thuế mạng hàng tháng (100.000 Beli/người lớn, 50.000 Beli/trẻ em).\n</conomi_islands>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_34",
    "name": "[›] [🏝️🇪] Thị Trấn Loguetown",
    "keywords": [
      "loguetown",
      "thị trấn khởi đầu và kết thúc",
      "đài hành quyết"
    ],
    "content": "<loguetown>\nLoguetown là thành phố cảng sầm uất cuối cùng của Đông Hải trước khi tiến vào Núi Đảo Ngược để vào Đại Hải Trình. Được mệnh danh là 'Thị trấn của Khởi đầu và Kết thúc' vì đây vừa là nơi sinh ra vừa là nơi hành quyết Vua Hải Tặc Gol D. Roger. Lực lượng Hải Quân tại đây canh gác cực kỳ nghiêm ngặt để chặn đứng hải tặc trước ngưỡng cửa Đại Hải Trình.\n</loguetown>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_35",
    "name": "[›] [🏝️𝘸] Đảo Học Giả Ohara",
    "keywords": [
      "ohara",
      "cây tri thức",
      "đảo học giả"
    ],
    "content": "<ohara>\nOhara là hòn đảo ở Tây Hải từng là trung tâm khảo cổ học vĩ đại nhất thế giới và là quê hương của Nico Robin. Trái tim của đảo là Cây Tri Thức 5.000 năm tuổi lưu giữ kho tàng sách khổng lồ. Vì bí mật nghiên cứu về Thế Kỷ Trống và văn tự Poneglyph, Ohara đã bị Chính Quyền Thế Giới xóa sổ bằng lệnh Triệu Tập Hủy Diệt (Buster Call).\n</ohara>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_36",
    "name": "[›] [🏝️𝘸] Vương Quốc Ilisia",
    "keywords": [
      "vương quốc ilisia",
      "ilisia"
    ],
    "content": "<ilisia_kingdom>\nVương quốc Ilisia là một quốc gia thành viên của Chính Quyền Thế Giới nằm ở Tây Hải, có quyền tham dự Hội nghị Levely.\n</ilisia_kingdom>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_37",
    "name": "[›] [🏝️𝘸] Hoa Chi Quốc (Kano)",
    "keywords": [
      "hoa chi quốc",
      "kano",
      "gia tộc chinjao",
      "thủy quân bát bảo"
    ],
    "content": "<kano_country>\nHoa Chi Quốc (Kano) là quốc gia trực thuộc Chính Quyền Thế Giới ở Tây Hải, mang kiến trúc cổ kính Á Đông bao quanh bởi các cột đá sừng sững. Đây là quê hương của Gia tộc Chinjao và lực lượng Thủy Quân Bát Bảo.\n</kano_country>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_38",
    "name": "[›] [🏝️𝘸] Thung Lũng Thần (God Valley)",
    "keywords": [
      "thung lũng thần",
      "god valley",
      "sự kiện god valley"
    ],
    "content": "<god_valley>\nThung Lũng Thần (God Valley) từng là một hòn đảo giàu tài nguyên nhưng không trực thuộc Chính Quyền Thế Giới ở Tây Hải. 38 năm trước, nơi đây diễn ra Sự kiện God Valley chấn động (khi Thiên Long Nhân tổ chức cuộc săn người bản địa và băng hải tặc Rocks đụng độ liên minh Roger – Garp), sau đó hòn đảo bị xóa sổ và chìm vĩnh viễn xuống đáy biển.\n</god_valley>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_39",
    "name": "[›] [🏝️🇳] Vương Quốc Germa (Germa 66)",
    "keywords": [
      "vương quốc germa",
      "germa 66",
      "vinsmoke",
      "vương quốc khoa học"
    ],
    "content": "<germa_kingdom>\nVương quốc Germa là một 'quốc gia không lãnh thổ' di động trên biển ở Bắc Hải do Gia tộc Vinsmoke cai trị, nổi tiếng với danh xưng 'Vương quốc Khoa học'. Toàn bộ đất nước gồm hàng chục con tàu ốc sên khổng lồ có thể tách rời hoặc ghép lại thành một pháo đài thống nhất, thậm chí leo qua được Hồng Tuyến. Quân đội Germa 66 hoàn toàn là binh lính nhân bản vô tính phục vụ như lực lượng lính đánh thuê.\n</germa_kingdom>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_40",
    "name": "[›] [🏝️🇳] Vương Quốc Lvneel",
    "keywords": [
      "vương quốc lvneel",
      "lvneel",
      "noland",
      "noland nói dối"
    ],
    "content": "<lvneel_kingdom>\nVương quốc Lvneel nằm ở Bắc Hải, quê hương của nhà thám hiểm Mont Blanc Noland. Sau khi Noland dẫn nhà vua quay lại Jaya nhưng thành phố vàng Shandora đã bị dòng hải lưu đẩy lên trời, ông bị kết tội khi quân và hành quyết công khai, biến thành câu chuyện cổ tích bị bóp méo 'Noland Nói Dối'.\n</lvneel_kingdom>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_41",
    "name": "[›] [🏝️🇳] Đảo Downs",
    "keywords": [
      "đảo downs",
      "downs"
    ],
    "content": "<downs>\nDowns là một hòn đảo nghèo nàn, ngập rác thải ở Bắc Hải — nơi băng đảng đường phố thuở ban đầu của Donquixote Doflamingo được thành lập.\n</downs>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_42",
    "name": "[›] [🏝️🇳] Thành Phố Trắng Flevance",
    "keywords": [
      "flevance",
      "thành phố trắng",
      "chì hổ phách"
    ],
    "content": "<flevance>\nFlevance từng là quốc gia trù phú ở Bắc Hải nổi tiếng với khoáng sản Chì Hổ Phách tạo nên những công trình trắng muốt lộng lẫy và nền y học đỉnh cao (quê hương của Trafalgar Law). Quốc gia này đã bị hủy diệt hoàn toàn sau khi nhiễm độc chì lan rộng và bị các nước láng giềng cùng Chính Quyền Thế Giới tàn sát phong tỏa.\n</flevance>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_43",
    "name": "[›] [🏝️🇸] Vương Quốc Torino",
    "keywords": [
      "vương quốc torino",
      "torino",
      "đảo chim khổng lồ"
    ],
    "content": "<torino_kingdom>\nVương quốc Torino là hòn đảo nhỏ ở Nam Hải có một cái cây khổng lồ mọc đầy thảo dược quý giữa đảo và là nơi sinh sống của loài chim khổng lồ. Cư dân ở đây bề ngoài ăn mặc hoang sơ như bộ lạc nguyên thủy nhưng thực chất sở hữu thư viện nghiên cứu y dược học cực kỳ tiên tiến.\n</torino_kingdom>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_45",
    "name": "[›] [🌊🇨🇧] Đảo Nữ Nhi Amazon Lily",
    "keywords": [
      "amazon lily",
      "đảo nữ nhi",
      "bộ tộc kuja",
      "nữ hoàng hải tặc",
      "bệnh tương tư"
    ],
    "content": "<amazon_lily>\nAmazon Lily là đế chế của bộ tộc nữ chiến binh Kuja nằm ẩn mình trong Vành Đai Tĩnh Lặng, được bao bọc bởi các Hải Vương khổng lồ.\n- Luật lệ: Nghiêm cấm tuyệt đối đàn ông đặt chân lên đảo (vi phạm sẽ bị xử tử). Cư dân Kuja tôn thờ loài rắn, dùng rắn làm cung tên và luyện Haki Vũ Trang điêu luyện. Ngai vàng Nữ Hoàng thuộc về người phụ nữ mạnh nhất (quan niệm 'mạnh mẽ chính là xinh đẹp').\n- Đặc trưng: Phụ nữ Kuja ra khơi để mang thai nhưng mọi đứa trẻ sinh ra trên đảo đều là con gái; việc kìm nén cảm xúc khiến các Nữ Hoàng dễ mắc 'Bệnh Tương Tư' chết người nếu trót yêu.\n</amazon_lily>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_46",
    "name": "[›] [🌊🇨🇧] Đại Ngục Impel Down",
    "keywords": [
      "impel down",
      "đại ngục",
      "ngục dưới biển",
      "newkama land",
      "tầng 5.5",
      "tầng 6",
      "hải lâu thạch"
    ],
    "content": "<impel_down>\nImpel Down là nhà ngục tối cao dưới đáy biển của Chính Quyền Thế Giới nằm trong Vành Đai Tĩnh Lặng, kết nối với Tổng bộ Hải Quân và Enies Lobby qua Hải lưu Tarai và Cánh Cổng Công Lý. Toàn bộ xà lim làm bằng Đá Biển để vô hiệu hóa năng lực Trái Ác Quỷ, chia làm 6 tầng địa ngục từ trên xuống dưới:\n- Tầng 1 (Địa Ngục Hồng Liên): Rừng cây sắc như dao và cỏ kim đâm xuyên thịt.\n- Tầng 2 (Địa Ngục Mãnh Thú): Đầy rẫy quái thú săn đuổi tù nhân.\n- Tầng 3 (Địa Ngục Đói Khát): Sa mạc nóng bỏng vắt kiệt sức lực tù nhân.\n- Tầng 4 (Địa Ngục Rực Lửa): Vạc máu sôi và biển lửa khổng lồ (nơi đặt văn phòng Ngục trưởng Magellan).\n- Tầng 5 (Địa Ngục Băng Giá): Cái lạnh thấu xương gây hoại tử và bầy sói hung dữ.\n- Tầng 5.5 (Newkama Land): Thiên đường bí mật ẩn giữa tầng 5 và 6 do các tù nhân biến mất lập nên.\n- Tầng 6 (Địa Ngục Vô Hạn): Nơi giam giữ những quái vật huyền thoại nguy hiểm nhất bị xóa tên khỏi lịch sử.\n</impel_down>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_47",
    "name": "[›] [🌊🇨🇧] Đảo Huấn Luyện Rusukaina",
    "keywords": [
      "rusukaina",
      "đảo 48 mùa"
    ],
    "content": "<rusukaina>\nRusukaina là hòn đảo hoang dã đầy rẫy quái thú khổng lồ nằm ở Vành Đai Tĩnh Lặng phía tây bắc Amazon Lily. Nơi đây có tới 48 mùa thay đổi liên tục mỗi tuần, là bãi tập khắc nghiệt bậc nhất để rèn luyện Haki và sinh tồn.\n</rusukaina>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_49",
    "name": "[›] [🌊🇬🇱-🇵] Đảo Xương Rồng (Cactus Island)",
    "keywords": [
      "đảo xương rồng",
      "cactus island",
      "núi mộ"
    ],
    "content": "<cactus_island>\nĐảo Xương Rồng là một trong những điểm dừng chân đầu tiên ở nửa đầu Đại Hải Trình (Thiên Đường), nổi bật với những ngọn núi đá hình cây xương rồng khổng lồ mà gai nhọn thực chất là vô số bia mộ dày đặc.\n</cactus_island>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_50",
    "name": "[🏝️🇬🇱-🇵] Thị Trấn Whisky Peak",
    "keywords": [
      "whisky peak",
      "thị trấn thợ săn tiền thưởng",
      "baroque works"
    ],
    "content": "<whisky_peak>\nWhisky Peak là thị trấn duy nhất trên Đảo Xương Rồng, thực chất là hang ổ của các thợ săn tiền thưởng thuộc tổ chức Baroque Works. Cư dân giả vờ nồng nhiệt mở tiệc chuốc rượu say các băng hải tặc mới vào Đại Hải Trình rồi bất ngờ tập kích bắt giữ để lĩnh thưởng.\n</whisky_peak>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_51",
    "name": "[›] [🌊🇬🇱-🇵] Đảo Tiền Sử Little Garden",
    "keywords": [
      "little garden",
      "đảo khủng long",
      "đảo tiền sử",
      "dorry",
      "brogy"
    ],
    "content": "<little_garden>\nLittle Garden là hòn đảo rừng rậm tiền sử ở Thiên Đường (thời gian lưu từ trường Log Pose mất tới 1 năm), nơi khủng long và các loài sinh vật cổ đại vẫn sinh sống. Giữa đảo có hai bộ xương Hải Vương khổng lồ và những ngọn núi lửa phun trào đúng mỗi tiếng một lần — làm hiệu lệnh cho cuộc quyết đấu kéo dài 100 năm của hai chiến binh khổng lồ Elbaph là Dorry và Brogy.\n</little_garden>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_52",
    "name": "[›] [🌊🇬🇱-🇵] Đảo Mùa Đông Drum (Vương Quốc Sakura)",
    "keywords": [
      "đảo drum",
      "vương quốc sakura",
      "wapol",
      "kureha",
      "y thuật"
    ],
    "content": "<drum_island_former>\nĐảo Drum là hòn đảo mùa đông tuyết phủ quanh năm ở Thiên Đường, nổi tiếng với dãy núi hình cái trống (Drum Rockies) và nền y học đỉnh cao của nhóm bác sĩ Isshi-100 cùng nữ danh y Kureha. Sau khi bạo chúa Wapol bị đánh bại, hòn đảo đổi tên thành Vương quốc Sakura.\n</drum_island_former>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_53",
    "name": "[›] [🌊🇬🇱-🇵] Vương Quốc Sa Mạc Arabasta",
    "keywords": [
      "arabasta",
      "alabasta",
      "vương quốc sa mạc",
      "nefertari",
      "vivi",
      "pluton"
    ],
    "content": "<arabasta_kingdom>\nArabasta là vương quốc sa mạc rộng lớn (dân số ~10 triệu người) ở nửa đầu Đại Hải Trình, thuộc một trong 20 vương quốc sáng lập Chính Quyền Thế Giới nhưng Hoàng tộc Nefertari từ chối lên Thánh Địa mà ở lại cai trị đất nước. Nơi đây cất giữ phiến Poneglyph tiết lộ vị trí Vũ Khí Cổ Đại Pluton trong Lăng Mộ Hoàng Gia.\n</arabasta_kingdom>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_54",
    "name": "[🏝️🇬🇱-🇵] Sa Mạc Sandora",
    "keywords": [
      "sa mạc sandora",
      "sandora desert"
    ],
    "content": "<sandora_desert>\nSa mạc Sandora bao phủ gần như toàn bộ Vương quốc Arabasta với những cồn cát khổng lồ, bão cát dữ dội, ngày nóng cháy da đêm lạnh thấu xương cùng các sinh vật nguy hiểm như Thằn Lằn Sandora và Xương rồng ảo giác.\n</sandora_desert>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_55",
    "name": "[🏝️🇬🇱-🇵] Sông Sandora",
    "keywords": [
      "sông sandora",
      "sandora river",
      "bò biển kung-fu"
    ],
    "content": "<sandora_river>\nSông Sandora là con sông lớn nhất chia đôi vương quốc Arabasta từ bắc xuống nam, nơi sinh sống của loài Bò Biển Kung-Fu (Kung-Fu Dugong) hiếu chiến và Cá Trê Sandora khổng lồ.\n</sandora_river>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_56",
    "name": "[🏝️🇬🇱-🇵] Thành Phố Sòng Bạc Rainbase",
    "keywords": [
      "rainbase",
      "rain dinners",
      "sòng bạc rainbase",
      "cá sấu chuối"
    ],
    "content": "<rainbase>\nRainbase là thành phố sòng bạc sầm uất ở tây bắc Arabasta ('Thành phố của những Giấc mơ'), từng là sào huyệt bí mật của Crocodile và Baroque Works tại sòng bạc kim tự tháp Rain Dinners (nơi nuôi đàn Cá Sấu Chuối Bananawani khổng lồ).\n</rainbase>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_57",
    "name": "[🏝️🇬🇱-🇵] Kinh Đô Alubarna",
    "keywords": [
      "alubarna",
      "kinh đô arabasta",
      "lăng mộ hoàng gia"
    ],
    "content": "<alubarna>\nAlubarna là thủ đô của Vương quốc Arabasta xây dựng trên một cao nguyên đá kiến trúc mái vòm tráng lệ, gồm Cung điện Hoàng gia, Tháp Đồng Hồ trung tâm và Lăng Mộ Hoàng Gia ẩn chứa phiến Poneglyph cổ đại.\n</alubarna>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_58",
    "name": "[›] [🌊🇬🇱-🇵] Đảo Jaya",
    "keywords": [
      "jaya",
      "hải lưu knock-up",
      "knock-up stream",
      "chim phương nam",
      "đảo đầu lâu"
    ],
    "content": "<jaya>\nJaya là hòn đảo vô luật pháp ở Thiên Đường từng có hình dạng đầu lâu trước khi một nửa bị dòng hải lưu phun trào khổng lồ Knock-Up Stream hất tung lên trời 400 năm trước (trở thành Upper Yard của Skypiea). Nửa còn lại hình chữ U là rừng rậm nhiệt đới (nơi sống của loài Chim Phương Nam luôn chỉ hướng nam) và căn nhà ven biển của Mont Blanc Cricket.\n</jaya>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_59",
    "name": "[🏝️🇬🇱-🇵] Thị Trấn Hải Tặc Mock Town",
    "keywords": [
      "mock town",
      "thị trấn chế nhạo"
    ],
    "content": "<mock_town>\nMock Town ('Thị trấn Chế nhạo') là cảng biển sầm uất nằm ngoài vòng pháp luật trên đảo Jaya, nơi các băng hải tặc tụ tập tiêu tiền, đánh bạc và đánh giá nhau hoàn toàn dựa trên mức tiền truy nã, đồng thời chế giễu những kẻ tin vào giấc mơ như Đảo Trời hay One Piece.\n</mock_town>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_60",
    "name": "[›] [🌊🇬🇱-🇵] Long Ring Long Land",
    "keywords": [
      "long ring long land",
      "quần đảo vòng nhẫn"
    ],
    "content": "<long_ring_long_land>\nLong Ring Long Land là quần đảo gồm 10 hòn đảo xếp thành vòng tròn ở Thiên Đường, thực chất là một khối đất liền thống nhất chỉ lộ ra con đường nối khi thủy triều rút mỗi năm một lần. Nơi đây nổi tiếng với các loài sinh vật có cơ thể kéo dài kỳ dị và cộng đồng du mục sống trong lều yurt.\n</long_ring_long_land>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_61",
    "name": "[›] [🌊🇬🇱-🇵] Thành Phố Nước Water 7",
    "keywords": [
      "water 7",
      "thành phố nước",
      "galley-la",
      "xưởng đóng tàu",
      "aqua laguna",
      "yagara bull"
    ],
    "content": "<water_7>\nWater 7 ('Thủ đô của Nước') là trung tâm đóng tàu vĩ đại nhất thế giới ở Thiên Đường, xây dựng theo kiến trúc tầng bậc như đài phun nước với mạng lưới kênh đào chằng chịt thay cho đường bộ (di chuyển bằng thuyền kéo Yagara Bull). Nơi đây có công ty đóng tàu lừng danh Galley-La (do Iceburg đứng đầu), Nhà Franky và ga Tàu Biển Blue Station, nhưng hàng năm phải đối mặt với cơn sóng thần khổng lồ Aqua Laguna.\n</water_7>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_62",
    "name": "[›] [🌊🇬🇱-🇵] Đảo Tư Pháp Enies Lobby",
    "keywords": [
      "enies lobby",
      "đảo tư pháp",
      "cp9",
      "cánh cổng công lý",
      "cầu do dự"
    ],
    "content": "<enies_lobby>\nEnies Lobby ('Đảo Tư Pháp') là một trong ba pháo đài trọng yếu của Chính Quyền Thế Giới, lơ lửng trên một hố sâu không đáy giữa đại dương với ánh nắng ban ngày chiếu sáng vĩnh viễn. Đây là trụ sở của tổ chức tình báo bí mật CP9 (Tháp Công Lý), tòa án bù nhìn luôn tuyên án có tội và Cây Cầu Do Dự dẫn thẳng tới Cánh Cổng Công Lý để áp giải tù nhân sang Impel Down.\n</enies_lobby>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_63",
    "name": "[›] [🌊🇬🇱-🇵] Con Tàu Khổng Lồ Thriller Bark",
    "keywords": [
      "thriller bark",
      "con tàu ma",
      "gecko moria",
      "zombie",
      "perona"
    ],
    "content": "<thriller_bark>\nThriller Bark là con tàu hải tặc lớn nhất thế giới (cải tạo từ một hòn đảo của Tây Hải) do Thất Vũ Hải Gecko Moria chỉ huy, ẩn nấp trong lớp sương mù dày đặc của Tam Giác Florian. Bên trong mang kiến trúc kinh dị gothic với Khu Rừng Chết, nghĩa địa và phòng thí nghiệm của bác sĩ Hogback chuyên tạo ra đội quân xác sống (Zombie) bằng cách cướp bóng của nạn nhân.\n</thriller_bark>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_64",
    "name": "[›] [🌊🇬🇱-🇵] Quần Đảo Sabaody",
    "keywords": [
      "sabaody",
      "quần đảo sabaody",
      "bọc nhựa tàu",
      "nhà đấu giá nô lệ",
      "yarukiman"
    ],
    "content": "<sabaody_archipelago>\nQuần đảo Sabaody là khu rừng đước khổng lồ gồm 79 cây Yarukiman (đánh số từ Grove 1 đến 79) nằm ngay sát Hồng Tuyến — trạm dừng chân cuối cùng của nửa đầu Đại Hải Trình trước khi sang Tân Thế Giới.\n- Đặc trưng: Nhựa cây tạo ra các bong bóng lơ lửng dùng làm phương tiện di chuyển và bắt buộc dùng để bọc tàu lặn xuống Đảo Người Cá (10.000m dưới đáy biển). Vì nằm gần Thánh Địa Mary Geoise nên nơi đây có cả khu thương mại sầm uất lẫn khu vô luật pháp và Nhà Đấu Giá Nô Lệ ngầm.\n</sabaody_archipelago>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_65",
    "name": "[›] [🌊🇬🇱-🇵] Tổng Bộ Hải Quân Cũ Marineford",
    "keywords": [
      "marineford",
      "tổng bộ hải quân",
      "quảng trường oris"
    ],
    "content": "<marineford>\nMarineford là hòn đảo hình trăng lưỡi liềm từng là Tổng bộ Hải Quân tối cao (sau Trận chiến Thượng đỉnh đã chuyển đổi vị trí với căn cứ G-1). Đảo được bao bọc bởi bức tường thép khổng lồ có thể nâng lên từ đáy biển để bao vây vịnh và Quảng trường Oris trung tâm.\n</marineford>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_66",
    "name": "[›] [🌊🇬🇱-🇵] Đảo Cơ Khí Karakuri (Baldimore)",
    "keywords": [
      "đảo karakuri",
      "baldimore",
      "đảo cơ khí",
      "quốc gia tương lai",
      "vegapunk"
    ],
    "content": "<karakuri_island>\nĐảo Karakuri là hòn đảo mùa đông ở Thiên Đường, nơi tọa lạc của 'Quốc gia Tương lai' Baldimore — quê hương của thiên tài khoa học Tiến sĩ Vegapunk và các phòng thí nghiệm cơ khí, người máy tự động.\n</karakuri_island>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_67",
    "name": "[›] [🌊🇬🇱-🇵] Đảo Momoiro (Vương Quốc Kamabakka)",
    "keywords": [
      "đảo momoiro",
      "vương quốc kamabakka",
      "ivankov",
      "okama"
    ],
    "content": "<momoiro_island>\nĐảo Momoiro nằm ở Thiên Đường, là lãnh thổ của Vương quốc Kamabakka do Nữ hoàng Emporio Ivankov cai trị (và là căn cứ mới của Quân Cách Mạng sau khi Baltigo sụp đổ). Toàn bộ cây cối, động vật ở đây đều màu hồng; cư dân nổi tiếng với môn võ Okama Kenpo và 99 công thức 'Ẩm thực Công kích' giúp cường hóa thể chất.\n</momoiro_island>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_68",
    "name": "[›] [🌊🇬🇱-🇵] Quần Đảo Boin",
    "keywords": [
      "quần đảo boin",
      "rừng tham ăn",
      "pop green"
    ],
    "content": "<boin_archipelago>\nQuần đảo Boin gồm những hòn đảo hình bông hoa khổng lồ ở Thiên Đường, thực chất là những loài thực vật ăn thịt khổng lồ mang tên 'Stomach Baron'. Bề mặt phủ đầy thức ăn ngon lành trong 'Rừng Tham Ăn' để dụ con mồi vào sâu bên trong trước khi khép cánh tiêu hóa, đồng thời là nơi mọc các hạt giống chiến đấu Pop Green.\n</boin_archipelago>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_69",
    "name": "[›] [🌊🇬🇱-🇵] Đảo Namakura",
    "keywords": [
      "đảo namakura",
      "harahettania"
    ],
    "content": "<namakura_island>\nĐảo Namakura là vùng đất khô cằn nghèo đói ở Thiên Đường mang tên Vương quốc Harahettania, mang kiến trúc Nhật Bản cổ xưa đổ nát.\n</namakura_island>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_70",
    "name": "[›] [🌊🇬🇱-🇵] Đảo Kuraigana",
    "keywords": [
      "đảo kuraigana",
      "mihawk",
      "lâu đài shikkearu",
      "khỉ đầu chó"
    ],
    "content": "<kuraigana_island>\nĐảo Kuraigana là hòn đảo u ám phủ đầy sương mù và tàn tích đổ nát của vương quốc Shikkearu cũ ở Thiên Đường — nơi ở của 'Mắt Diều Hâu' Dracule Mihawk cùng bầy khỉ đầu chó Humandrill biết bắt chước kiếm thuật của con người.\n</kuraigana_island>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_71",
    "name": "[›] [🌊🇬🇱-🇵] Căn Cứ Hải Quân G-1",
    "keywords": [
      "căn cứ g-1",
      "g-1",
      "momonga"
    ],
    "content": "<g1_base>\nCăn cứ G-1 hiện đặt tại vị trí Tổng bộ Hải Quân cũ (Marineford) ở Thiên Đường gần Cảng Đỏ (sau khi Tổng bộ chuyển sang Tân Thế Giới), do Phó Đô đốc Momonga chỉ huy.\n</g1_base>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_72",
    "name": "[›] [🌊🇬🇱-🇵] Đảo Kiếm Sơn (Kenzan)",
    "keywords": [
      "đảo kenzan",
      "tộc tay dài",
      "tehno gehna"
    ],
    "content": "<kenzan_island>\nĐảo Kenzan ('Kiếm Sơn') là hòn đảo có những ngọn núi sắc nhọn như lưỡi kiếm bao quanh bởi xoáy nước ở Thiên Đường, là quê hương của Vương quốc Tehna Gehna thuộc Tộc Tay Dài.\n</kenzan_island>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_74",
    "name": "[›] [🌊🇬🇱-🇳] Đảo Hải Tặc Hachinosu",
    "keywords": [
      "hachinosu",
      "đảo hải tặc",
      "fullalead",
      "davy back fight",
      "râu đen"
    ],
    "content": "<hachinosu>\nHachinosu ('Tổ Ong' / 'Thiên đường Hải tặc') là hòn đảo vô luật pháp ở Tân Thế Giới nổi bật với ngọn núi đá hình đầu lâu khổng lồ ở trung tâm — nơi khai sinh trò chơi Davy Back Fight, từng là sào huyệt của băng Rocks huyền thoại và hiện do Tứ Hoàng Râu Đen chiếm đóng.\n</hachinosu>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_75",
    "name": "[›] [🌊🇬🇱-🇳] Wano Quốc",
    "keywords": [
      "wano",
      "wano quốc",
      "đất nước samurai",
      "kouzuki",
      "ryuo",
      "onigashima",
      "bế quan tỏa cảng"
    ],
    "content": "<wano_country>\nWano Quốc là quốc gia samurai độc lập, bế quan tỏa cảng và không trực thuộc Chính Quyền Thế Giới ở Tân Thế Giới, bao quanh bởi vách đá dựng đứng và thác nước hiểm trở.\n- Văn hóa & Võ học: Sử dụng tiền tệ riêng (Vàng, Bạc, Bạch Kim); nổi tiếng với nghề rèn kiếm huyền thoại, chế tác Đá Biển và gia tộc Kouzuki tạo ra Poneglyph. Người Wano gọi Trái Ác Quỷ là 'Yêu thuật' và gọi Haki Vũ Trang cấp cao là 'Ryuo'.\n- Địa lý: Chia thành 6 vùng (Hoa Đô, Kuri, Kibi, Udon, Hakumai, Ringo) và đảo quỷ Onigashima ngoài khơi. Dưới đáy biển sâu bên dưới Wano cổ đại còn cất giữ Vũ Khí Cổ Đại Pluton.\n</wano_country>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_76",
    "name": "[🏝️🇬🇱-🇳] Hoa Đô (Wano)",
    "keywords": [
      "hoa đô",
      "flower capital",
      "thị trấn ebisu",
      "lâu đài shogun"
    ],
    "content": "<flower_capital>\nHoa Đô là thủ đô phồn hoa của Wano Quốc và là nơi đặt Lâu đài Shogun (ẩn giấu một phiến Road Poneglyph dưới tầng hầm). Bên ngoài tường thành có Thị trấn Ebisu nghèo khổ nơi cư dân bị dính tác dụng phụ của trái SMILE khiến họ chỉ biết cười không ngừng.\n</flower_capital>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_77",
    "name": "[🏝️🇬🇱-🇳] Vùng Kuri (Wano)",
    "keywords": [
      "vùng kuri",
      "kuri",
      "làng amigasa",
      "thị trấn okobore",
      "cảng itachi"
    ],
    "content": "<kuri>\nKuri là vùng đất hoang dã ven biển của Wano Quốc từng được Kouzuki Oden khai khẩn, gồm Làng Amigasa trong rừng trúc, Thị trấn Okobore, Thị trấn Bakura, Nông trại Thiên Đường và Cảng Itachi.\n</kuri>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_78",
    "name": "[›] [🌊🇬🇱-🇳] Căn Cứ Hải Quân G-5",
    "keywords": [
      "căn cứ g-5",
      "g-5",
      "smoker"
    ],
    "content": "<g5_base>\nG-5 là căn cứ tiền tiêu của Hải Quân ở Tân Thế Giới ngay gần Hồng Tuyến để đón đầu hải tặc từ Đảo Người Cá trồi lên. Binh lính G-5 (khoảng 300 người, gồm Đơn vị 01 của Phó Đô đốc Smoker) nổi tiếng ngông cuồng, tàn bạo, bất chấp kỷ luật nhưng cực kỳ trọng tình đồng đội.\n</g5_base>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_79",
    "name": "[›] [🌊🇬🇱-🇳] Hòn Đảo Cuối Cùng Laugh Tale",
    "keywords": [
      "laugh tale",
      "raftel",
      "hòn đảo cuối cùng",
      "kho báu one piece",
      "road poneglyph"
    ],
    "content": "<laugh_tale>\nLaugh Tale là hòn đảo cuối cùng ở Tân Thế Giới nơi cất giữ kho báu vĩ đại One Piece của Joy Boy — chỉ mới có băng hải tặc của Gol D. Roger đặt chân tới và đặt tên. Không thể tìm thấy bằng Log Pose (kể cả sau khi tới đảo Lodestar); cách duy nhất là giải mã tọa độ từ cả 4 phiến Road Poneglyph đỏ hợp lại.\n</laugh_tale>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_80",
    "name": "[›] [🌊🇬🇱-🇳] Vạn Quốc Totto Land",
    "keywords": [
      "totto land",
      "vạn quốc",
      "lãnh thổ big mom",
      "homies",
      "thuế linh hồn"
    ],
    "content": "<totto_land>\nTotto Land ('Vạn Quốc') là quần đảo gồm 35 hòn đảo chủ đề bánh kẹo/thực phẩm ở Tân Thế Giới do Tứ Hoàng Big Mom cai trị, quy tụ đủ mọi chủng tộc cùng các vật thể có linh hồn (Homies) và binh đoàn Cờ Vua / Lính Bánh Quy. Cư dân phải nộp 'thuế tuổi thọ' định kỳ để đổi lấy sự bảo hộ.\n</totto_land>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_81",
    "name": "[🏝️🇬🇱-🇳] Đảo Bánh (Whole Cake Island)",
    "keywords": [
      "đảo bánh",
      "whole cake island",
      "rừng quyến rũ",
      "lâu đài bánh"
    ],
    "content": "<whole_cake_island>\nĐảo Bánh là hòn đảo trung tâm của Totto Land, nơi mọi công trình, sông suối và tuyết rơi đều làm từ bánh kẹo ngọt ngào, nổi bật với Thành phố Ngọt Ngào (Sweet City), Lâu đài Bánh khổng lồ và Khu Rừng Quyến Rũ (Seducing Woods) đầy cây cối biết nói.\n</whole_cake_island>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_82",
    "name": "[›] [🌊🇬🇱-🇳] Đảo Thí Nghiệm Punk Hazard",
    "keywords": [
      "punk hazard",
      "đảo băng lửa"
    ],
    "content": "<punk_hazard>\nPunk Hazard là hòn đảo bị phong tỏa ở Tân Thế Giới không hiện trên Log Pose, từng là phòng thí nghiệm bí mật của Chính Quyền Thế Giới (Vegapunk và Caesar Clown). Sau trận quyết đấu 10 ngày giữa Akainu và Aokiji, hòn đảo bị chia làm hai nửa đối lập vĩnh viễn: một nửa rực lửa thiêu đốt, một nửa đóng băng vĩnh cửu.\n</punk_hazard>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_83",
    "name": "[›] [🌊🇬🇱-🇳] Vương Quốc Dressrosa",
    "keywords": [
      "dressrosa",
      "đấu trường corrida",
      "nhà máy smile",
      "vương quốc tình yêu"
    ],
    "content": "<dressrosa>\nDressrosa ('Đất nước của Tình yêu, Đam mê và Đồ chơi') là vương quốc mang kiến trúc Tây Ban Nha rực rỡ ở Tân Thế Giới (từng bị Doflamingo chiếm đóng). Nổi bật với Đấu trường Corrida khổng lồ, Cao nguyên Vua ở trung tâm và cả một thế giới ngầm khổng lồ bên dưới gồm Cảng Giao Dịch Ngầm và Nhà máy sản xuất trái SMILE.\n</dressrosa>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_84",
    "name": "[›] [🌊🇬🇱-🇳] Đảo Rừng Green Bit",
    "keywords": [
      "green bit",
      "rừng nguyên sinh green bit"
    ],
    "content": "<green_bit>\nGreen Bit là hòn đảo rừng rậm khổng lồ nằm ngay phía bắc Dressrosa, nối với nhau bằng một cây cầu sắt bị phong tỏa do bầy Cá Chọi hung dữ dưới biển, đồng thời là nơi ẩn giấu Vương quốc Tontatta dưới lòng đất.\n</green_bit>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_85",
    "name": "[🏝️🇬🇱-🇳] Vương Quốc Người Lùn Tontatta",
    "keywords": [
      "vương quốc tontatta",
      "tộc người lùn",
      "tontatta"
    ],
    "content": "<tontatta_kingdom>\nVương quốc Tontatta nằm ẩn dưới lòng đất đảo Green Bit, là quê hương của tộc người lùn Tontatta tuy tí hon nhưng sở hữu sức mạnh cơ bắp phi thường, tốc độ cực nhanh và bản tính ngây thơ dễ tin người.\n</tontatta_kingdom>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_86",
    "name": "[›] [🌊🇬🇱-🇳] Đảo Voi Zou (Công Quốc Mokomo)",
    "keywords": [
      "zou",
      "zunesha",
      "tộc mink",
      "công quốc mokomo",
      "đảo voi"
    ],
    "content": "<zou>\nZou là hòn đảo di động nằm trên lưng con voi khổng lồ ngàn năm tuổi Zunesha lang thang khắp Tân Thế Giới (không thể tìm bằng Log Pose mà phải dùng Vivre Card). Nơi đây là quê hương của Tộc Mink (những chiến binh thú nhân thiện chiến sử dụng dòng điện Electro và hóa dạng Sulong dưới trăng tròn) cùng một phiến Road Poneglyph ẩn trong Cây Cá Voi.\n</zou>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_87",
    "name": "[›] [🌊🇬🇱-🇳] Đảo Tương Lai Egghead",
    "keywords": [
      "egghead",
      "đảo tương lai",
      "punk records",
      "pacifista",
      "vegapunk"
    ],
    "content": "<egghead>\nEgghead ('Đảo Tương Lai') là căn cứ nghiên cứu tối tân của Tiến sĩ Vegapunk ở Tân Thế Giới, chia làm 2 tầng kết nối bằng Tên lửa Chân không: tầng mặt đất Fabiriophase (nhà máy và công nghệ điều hòa khí hậu đảo) và tầng trên mây Labophase (phòng thí nghiệm hình quả trứng khổng lồ chứa Punk Records — bộ não lưu trữ dữ liệu khổng lồ của Vegapunk, được bảo vệ bởi dàn Pacifista và Vũ khí Quái thú Biển).\n</egghead>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_89",
    "name": "[›] [🪸🇸🇫-🇳] Đảo Người Cá (Fish-Man Island)",
    "keywords": [
      "đảo người cá",
      "fish-man island",
      "cây dương thụ eve",
      "10.000 mét"
    ],
    "content": "<fish_man_island>\nĐảo Người Cá nằm ở độ sâu 10.000m dưới đáy biển ngay bên dưới Hồng Tuyến, được bao bọc trong hai lớp bong bóng khổng lồ và chiếu sáng nhờ rễ Cây Dương Thụ Eve. Đây là quê hương của người cá và nhân ngư, đồng thời là tuyến đường ngầm duy nhất để hải tặc lặn sang Tân Thế Giới (tỷ lệ tàu chìm trên đường lặn lên tới 70%).\n</fish_man_island>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_90",
    "name": "[🪸🇸🇫-🇳] Vương Quốc Ryugu",
    "keywords": [
      "vương quốc ryugu",
      "cung điện ryugu",
      "neptune",
      "shirahoshi"
    ],
    "content": "<ryugu_kingdom>\nVương quốc Ryugu là chính thể cai trị Đảo Người Cá đặt tại Cung điện Ryugu ở tầng trên cùng, do Hoàng tộc Neptune trị vì (nơi công chúa nhân ngư Shirahoshi mang sức mạnh của Vũ Khí Cổ Đại Poseidon).\n</ryugu_kingdom>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_91",
    "name": "[🪸🇸🇫-🇳] Đồi San Hô & Quán Cà Phê Nhân Ngư",
    "keywords": [
      "đồi san hô",
      "coral hill",
      "quán cà phê nhân ngư",
      "shyarly"
    ],
    "content": "<coral_hill>\nĐồi San Hô là thị trấn cảng sầm uất trên Đảo Người Cá, nổi tiếng nhất với Quán Cà Phê Nhân Ngư của bà thầy bói Madam Shyarly cùng các nàng tiên cá phục vụ các món tráng miệng rong biển và hải sản.\n</coral_hill>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_92",
    "name": "[🪸🇸🇫-🇳] Khu Phố Người Cá",
    "keywords": [
      "khu phố người cá",
      "fish-man district",
      "con tàu noah"
    ],
    "content": "<fish_man_district>\nKhu Phố Người Cá là vùng ổ chuột vô luật pháp nằm tách biệt bên ngoài Đảo Người Cá, tập trung quanh con tàu khổng lồ Noah — nơi sinh ra nhiều nhóm người cá cực đoan căm ghét loài người.\n</fish_man_district>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_93",
    "name": "[🪸🇸🇫-🇳] Rừng Biển (Sea Forest)",
    "keywords": [
      "rừng biển",
      "sea forest",
      "nghĩa địa tàu đắm",
      "joy boy"
    ],
    "content": "<sea_forest>\nRừng Biển nằm ở đáy biển phía đông bắc Đảo Người Cá, là nghĩa địa của vô số con tàu đắm bị hải lưu cuốn tới, nơi đặt mộ Hoàng hậu Otohime và phiến Poneglyph ghi lời tạ lỗi của Joy Boy vì thất hứa đưa Đảo Người Cá lên mặt đất.\n</sea_forest>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_95",
    "name": "[›] [☁️🇸] Đảo Trời Skypiea",
    "keywords": [
      "skypiea",
      "đảo trời",
      "vearth",
      "ốc dial",
      "extol",
      "upper yard",
      "cổng thiên đường"
    ],
    "content": "<skypiea>\nSkypiea là quốc gia trên bầu trời nằm ở độ cao 10.000m phía trên Thiên Đường, xây dựng trên các Đảo Mây và Biển Trắng.\n- Văn hóa & Tiền tệ: Dùng đồng tiền Extol (10.000 Extol = 1 Beli); cư dân tôn thờ đất liền tự nhiên ('Vearth') như báu vật thiêng liêng (đặc biệt là khu rừng thánh Upper Yard vốn bị bắn từ Jaya lên).\n- Công nghệ Dial: Sử dụng vỏ ốc Dial kỳ diệu để lưu trữ và giải phóng gió, lửa, âm thanh, ánh sáng, xung lực chiến đấu và vận hành thuyền lướt mây Waver.\n</skypiea>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_97",
    "name": "[›] [𝐓] Tiền Tệ Beli (Belly)",
    "keywords": [
      "beli",
      "belly",
      "beri",
      "tiền tệ",
      "giá cả",
      "ngân lượng"
    ],
    "content": "<belly>\nBelly (Beli) là đơn vị tiền tệ chung toàn cầu do Chính Quyền Thế Giới phát hành (tiền xu 1–500 Beli, tiền giấy 1.000–10.000 Beli; quy đổi xấp xỉ 1 Beli ≈ 1 Yên Nhật).\n- Thang giá trị thực tế: 10.000 Beli là món đồ sinh hoạt đắt tiền; 100.000 Beli là khoản tiết kiệm nhỏ của dân thường; 100.000.000+ Beli là giá của một con tàu lớn; 200.000.000+ Beli là nguyên liệu hiếm như Gỗ Cây Báu Adam; hàng tỷ Beli là tài sản của các thế lực tối cao.\n</belly>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_98",
    "name": "[›] [𝐓] Kho Báu (Treasure)",
    "keywords": [
      "kho báu",
      "báu vật",
      "one piece",
      "tamatebako"
    ],
    "content": "<treasure>\nTrong thế giới One Piece, 'Kho báu' không chỉ là vàng bạc châu báu mà là bất cứ thứ gì mang giá trị tinh thần hoặc lịch sử vô giá đối với một người hay một dân tộc (như chiếc mũ rơm của Luffy, chiếc hộp Tamatebako của Đảo Người Cá, thanh kiếm Shusui của Wano, hay kho báu One Piece tại Laugh Tale).\n</treasure>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_99",
    "name": "[›] [𝐓] Cờ Hải Tặc (Jolly Roger)",
    "keywords": [
      "cờ hải tặc",
      "jolly roger",
      "biểu tượng băng"
    ],
    "content": "<jolly_roger>\nJolly Roger là lá cờ đầu lâu xương chéo (được cách điệu theo đặc trưng của thuyền trưởng) đại diện cho danh dự, tự do, lãnh thổ và tính mạng của cả băng hải tặc. Hạ hoặc làm nhục cờ hải tặc của một băng đồng nghĩa với tuyên chiến sinh tử.\n</jolly_roger>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_100",
    "name": "[›] [𝐓] Tam Đại Thế Lực",
    "keywords": [
      "tam đại thế lực",
      "three great powers",
      "thất vũ hải",
      "cân bằng thế giới"
    ],
    "content": "<three_great_powers>\nTam Đại Thế Lực là ba trụ cột quân sự duy trì thế cân bằng toàn cầu: Tổng Bộ Hải Quân (thuộc Chính Quyền Thế Giới), Tứ Hoàng (4 đại hải tặc cát cứ Tân Thế Giới) và Thất Vũ Hải (7 hải tặc khét tiếng được chính phủ hợp pháp hóa để kiềm chế các hải tặc khác). Khi một trụ cột sụp đổ, toàn bộ đại dương sẽ rơi vào đại loạn.\n</three_great_powers>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_101",
    "name": "[›] [𝐓] Ý Chí của D. (Will of D.)",
    "keywords": [
      "ý chí d",
      "chữ d",
      "gia tộc d",
      "will of d"
    ],
    "content": "<will_of_d_history>\nChữ lót 'D.' bí ẩn xuất hiện từ Thế Kỷ Trống (gắn liền với Nefertari D. Lili và Davy D. Jones) là biểu tượng của những kẻ đối đầu với Chính Quyền Thế Giới và Thiên Long Nhân ('Kẻ thù tự nhiên của Thần'). Những người mang chữ D. thường tạo ra những cơn bão làm thay đổi thời đại và luôn mỉm cười khi đối mặt với cái chết.\n</will_of_d_history>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_102",
    "name": "[›] [𝐓] Thế Hệ Tồi Tệ Nhất",
    "keywords": [
      "thế hệ tồi tệ nhất",
      "worst generation",
      "siêu tân tinh"
    ],
    "content": "<worst_generation>\nThế Hệ Tồi Tệ Nhất gồm 12 hải tặc khét tiếng nhất nổi lên ngay trước cuộc chiến thay đổi thời đại: 11 Siêu Tân Tinh (tân binh có mức truy nã trên 100 triệu Beli hội tụ tại Sabaody) cộng thêm Marshall D. Teach (Râu Đen).\n</worst_generation>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_103",
    "name": "[›] [𝐓] Thế Kỷ Trống (Void Century)",
    "keywords": [
      "thế kỷ trống",
      "void century",
      "100 năm trống",
      "lịch sử bị cấm"
    ],
    "content": "<void_century>\nThế Kỷ Trống là khoảng thời gian 100 năm (từ 900 đến 800 năm trước) bị xóa sổ hoàn toàn khỏi lịch sử nhân loại. Mọi hành vi nghiên cứu về giai đoạn này đều bị Chính Quyền Thế Giới coi là trọng tội tử hình (sẵn sàng phát động Buster Call hủy diệt cả hòn đảo). Sự thật chỉ còn được khắc trên các phiến đá Poneglyph.\n</void_century>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_104",
    "name": "[›] [𝐓] Tiếng Nói Vạn Vật",
    "keywords": [
      "tiếng nói vạn vật",
      "voice of all things"
    ],
    "content": "<voice_of_all_things>\nTiếng Nói Vạn Vật là năng lực bẩm sinh cực kỳ hiếm gặp (từng xuất hiện ở Gol D. Roger, Luffy, Kouzuki Oden, Momonosuke) cho phép người sở hữu cảm nhận được 'tiếng nói' và ý chí từ Hải Vương, voi khổng lồ Zunesha hay các phiến đá Poneglyph mà không cần phiên dịch.\n</voice_of_all_things>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_105",
    "name": "[›] [𝐓] Công Nghệ Nhân Bản Vô Tính",
    "keywords": [
      "nhân bản",
      "cloning",
      "seraphim",
      "mads",
      "stussy"
    ],
    "content": "<cloning>\nCông nghệ nhân bản vô tính dựa trên việc sao chép Nhân Tố Di Truyền (Lineage Factor), khởi nguồn từ nhóm khoa học MADS (tạo ra bản sao thành công đầu tiên là Stussy), sau đó được Germa 66 dùng để sản xuất hàng loạt binh lính và Chính Quyền Thế Giới nâng cấp thành các vũ khí tối thượng Seraphim (bản sao thời thơ ấu của Thất Vũ Hải mang huyết thống tộc Lunarian và Huyết Xanh Trái Ác Quỷ).\n</cloning>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_106",
    "name": "[›] [𝐓] Bình Minh của Thế Giới",
    "keywords": [
      "bình minh của thế giới",
      "dawn of the world",
      "thần mặt trời",
      "nika"
    ],
    "content": "<dawn_of_the_world>\n'Bình Minh của Thế Giới' là biến cố giải phóng vĩ đại được tộc Mink và gia tộc Kouzuki chờ đợi suốt 800 năm, gắn liền với biểu tượng Mặt Trời (Nika) xua tan màn đêm áp bức của thế giới.\n</dawn_of_the_world>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_107",
    "name": "[›] [𝐓] Chỉ Số Đạo Lực (Doriki)",
    "keywords": [
      "doriki",
      "đạo lực",
      "chỉ số sức mạnh"
    ],
    "content": "<doriki>\nĐạo Lực (Doriki) là đơn vị đo sức mạnh thể chất thuần túy do CP9 sử dụng (không tính năng lực Trái Ác Quỷ): 1 lính Hải Quân vũ trang thông thường = 10 Doriki; trên 500 Doriki được coi là siêu nhân (ví dụ: Rob Lucci đạt 4.000 Doriki, Kaku đạt 2.200 Doriki).\n</doriki>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_108",
    "name": "[›] [𝐓] Ước Mơ & Khát Vọng",
    "keywords": [
      "ước mơ",
      "giấc mơ hải tặc",
      "dream"
    ],
    "content": "<dream>\nƯớc mơ là động lực cốt lõi thúc đẩy Thời đại Đại Hải Tặc ('Ước mơ của con người không bao giờ kết thúc!'). Trong thế giới này, khát vọng mãnh liệt của nhân loại chính là nguồn gốc sinh ra Trái Ác Quỷ và định hình lại lịch sử.\n</dream>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_109",
    "name": "[›] [𝐓] Các Nguồn Năng Lượng",
    "keywords": [
      "năng lượng",
      "mother flame",
      "năng lượng cổ đại",
      "cola"
    ],
    "content": "<energy>\nNgoài lửa, gió và điện sinh học (Electro của tộc Mink), thế giới tồn tại những nguồn năng lượng đặc biệt: Năng lượng Cổ đại thất truyền từ Thế Kỷ Trống (vận hành người máy khổng lồ Emet), ngọn lửa nhân tạo 'Mother Flame' do Vegapunk chế tạo (đủ sức kích hoạt Vũ Khí Cổ Đại), và nước ngọt có ga Cola dùng cho công nghệ Cyborg.\n</energy>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_110",
    "name": "[›] [𝐓] Danh Hiệu & Biệt Danh",
    "keywords": [
      "biệt danh",
      "danh hiệu",
      "epithet"
    ],
    "content": "<epithet>\nHầu hết các nhân vật máu mặt (hải tặc, Hải Quân, thợ săn tiền thưởng) đều được gán một danh hiệu đặc trưng gắn liền với năng lực, ngoại hình hoặc chiến tích trên lệnh truy nã (như 'Mũ Rơm', 'Thợ Săn Hải Tặc', 'Bác Sĩ Tử Thần', 'Mắt Diều Hâu').\n</epithet>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_111",
    "name": "[›] [𝐓] Hạm Đội (Fleet)",
    "keywords": [
      "hạm đội",
      "đại hạm đội",
      "fleet"
    ],
    "content": "<fleet>\nHạm đội là tổ chức hải quân hoặc liên minh nhiều băng hải tặc hoạt động dưới một lá cờ thống nhất (theo mô hình 'băng mẹ – băng con' kết nghĩa qua chén rượu Sakazuki, như Đại Hạm Đội Mũ Rơm).\n</fleet>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_112",
    "name": "[›] [𝐓] Thí Nghiệm Khổng Lồ Hóa",
    "keywords": [
      "khổng lồ hóa",
      "gigantification",
      "rumble ball"
    ],
    "content": "<gigantification>\nKhổng lồ hóa là tham vọng khoa học kéo dài hàng thế kỷ của Chính Quyền Thế Giới nhằm tạo ra binh đoàn người khổng lồ nhân tạo (như nhóm Numbers ở Punk Hazard hay thí nghiệm bất nhân của Caesar Clown trên trẻ em), nhưng đều để lại tác dụng phụ nghiêm trọng.\n</gigantification>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_113",
    "name": "[›] [𝐓] Ý Chí Kế Thừa",
    "keywords": [
      "ý chí kế thừa",
      "inherited will"
    ],
    "content": "<inherited_will>\nÝ Chí Kế Thừa là quy luật bất biến của thế giới One Piece: lý tưởng và ước mơ của một người không bao giờ chết theo thể xác mà sẽ được thế hệ sau tiếp nhận và hoàn thành dù không cùng huyết thống.\n</inherited_will>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_114",
    "name": "[›] [𝐓] Nhân Tố Di Truyền (Lineage Factor)",
    "keywords": [
      "nhân tố di truyền",
      "lineage factor",
      "sad",
      "huyết xanh",
      "green blood"
    ],
    "content": "<lineage_factor>\nNhân Tố Di Truyền là 'bản thiết kế sự sống' (tương đương DNA) do Vegapunk và Vinsmoke Judge phát hiện. Khi ăn Trái Ác Quỷ, Nhân Tố Di Truyền của người dùng bị biến đổi — giúp giới khoa học có thể chiết xuất để chế tạo Trái Ác Quỷ nhân tạo (chất SAD tạo ra trái SMILE hệ Zoan) hoặc 'Huyết Xanh' (Green Blood) truyền năng lực hệ Paramecia cho Seraphim.\n</lineage_factor>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_115",
    "name": "[›] [𝐓] Văn Hóa Okama & Newkama",
    "keywords": [
      "okama",
      "newkama",
      "okama kenpo"
    ],
    "content": "<okama>\nOkama và Newkama (do Ivankov dẫn dắt) là cộng đồng những người mang 'trái tim thiếu nữ' vượt qua mọi ranh giới giới tính, nổi tiếng với tinh thần tự do phóng khoáng, tình bạn keo sơn và võ thuật Okama Kenpo / Newkama Kenpo lợi hại.\n</okama>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_116",
    "name": "[›] [𝐓] Liên Minh Hải Tặc",
    "keywords": [
      "liên minh hải tặc",
      "pirate alliance"
    ],
    "content": "<pirate_alliance>\nLiên minh Hải tặc là giao ước hợp tác bình đẳng giữa hai hoặc nhiều thuyền trưởng nhằm hạ bệ một mục tiêu khổng lồ (như lật đổ Tứ Hoàng). Tuy nhiên, trong giới hải tặc, các liên minh thường tiềm ẩn nguy cơ phản bội và đâm sau lưng cực cao.\n</pirate_alliance>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_117",
    "name": "[›] [𝐓] Nghi Thức Chén Rượu Sakazuki",
    "keywords": [
      "sakazuki",
      "chén rượu kết nghĩa",
      "uống rượu ăn thề"
    ],
    "content": "<sakazuki>\nSakazuki là nghi thức cùng uống chung chén rượu sake để lập lời thề sống chết: có thể là kết nghĩa huynh đệ ngang hàng (như Luffy – Ace – Sabo) hoặc kết nghĩa cha con / chủ tớ giữa thuyền trưởng và các băng thuộc hạ. Trả lại chén rượu đồng nghĩa với đoạn tuyệt quan hệ.\n</sakazuki>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_118",
    "name": "[›] [𝐓] Chế Độ Nô Lệ & Thiên Long Nhân",
    "keywords": [
      "nô lệ",
      "vòng cổ nổ",
      "móng vuốt thiên long",
      "buôn người",
      "tequila wolf"
    ],
    "content": "<slavery>\nDù Chính Quyền Thế Giới tuyên bố cấm buôn bán nô lệ trên danh nghĩa, Thiên Long Nhân vẫn có đặc quyền hợp pháp bắt giữ bất kỳ ai làm nô lệ, đóng dấu nung 'Móng Vuốt Thiên Long' lên lưng và đeo vòng cổ phát nổ (Bomb Collar) ngăn bỏ trốn. Các nhà đấu giá ngầm tại Sabaody và công trường cầu Tequila Wolf là những điểm đen của nạn buôn người.\n</slavery>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_119",
    "name": "[›] [𝐓] Linh Hồn (Tamashii)",
    "keywords": [
      "linh hồn",
      "tamashii",
      "tuổi thọ"
    ],
    "content": "<soul>\nLinh hồn (Tamashii) là bản chất sự sống gắn trực tiếp với tuổi thọ của sinh vật (nặng khoảng 21 gram khi rời khỏi thể xác lúc chết), có thể bị nhìn thấy hoặc thao túng bởi một số năng lực Trái Ác Quỷ đặc biệt như Soru Soru no Mi hoặc Yomi Yomi no Mi.\n</soul>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_120",
    "name": "[›] [𝐓] Khẩu Hiệu Chiến Đấu Sunacchi",
    "keywords": [
      "sunacchi",
      "vứt bỏ tên tuổi và lý trí"
    ],
    "content": "<sunacchi>\n'Sunacchi!' là tiếng hét xung trận cổ xưa bắt nguồn từ vùng Kuri của Wano (và truyền tới Làng Shimotsuki ở Đông Hải), mang nghĩa 'Vứt bỏ tên tuổi và lý trí của ngươi đi!' — giúp chiến binh gạt bỏ mọi nỗi sợ hãi và do dự để lao vào trận chiến sinh tử.\n</sunacchi>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_121",
    "name": "[›] [𝐓] Siêu Tân Tinh (Super Rookie)",
    "keywords": [
      "siêu tân tinh",
      "super rookie",
      "supernova",
      "100 triệu beli"
    ],
    "content": "<super_rookie>\nSiêu Tân Tinh (Supernova) là danh xưng dành cho những hải tặc tân binh mới nổi đã đạt mức tiền truy nã vượt ngưỡng 100.000.000 Beli ngay trước khi đặt chân tới Tân Thế Giới — dấu hiệu của những quái vật tương lai có khả năng khuấy đảo đại dương.\n</super_rookie>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_122",
    "name": "═══════[Xã hội & Văn hóa]═══════",
    "keywords": [
      "xã hội",
      "văn hóa",
      "áp bức",
      "tự do",
      "đồng đội",
      "nakama",
      "phân biệt chủng tộc"
    ],
    "content": "<society_culture>\nXã hội trong One Piece được định hình bởi sự bất bình đẳng tột độ, chế độ áp bức và khát vọng tự do không ngừng nghỉ:\n- Hệ thống Áp bức: Chính Quyền Thế Giới kiểm soát bằng quyền lực, kiểm duyệt lịch sử và áp lực kinh tế; Thiên Long Nhân đứng trên đỉnh đặc quyền; nạn buôn nô lệ và phân biệt chủng tộc (như với Người Cá) diễn ra phổ biến.\n- Tinh thần Phản kháng & Tình Đồng Đội (Nakama): Dù đối mặt với đói nghèo, mất mát và bạo lực, người dân và các băng hải tặc vẫn giữ gìn bản sắc văn hóa, đề cao tình đồng đội keo sơn và khát vọng tự do cá nhân lẫn tập thể.\n</society_culture>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_123",
    "name": "[›] [🫂] Công Lý (Justice)",
    "keywords": [
      "công lý",
      "justice",
      "công lý tuyệt đối",
      "hải quân",
      "xử tử",
      "luật pháp"
    ],
    "content": "<justice>\nCông lý là khẩu hiệu đạo đức do Hải Quân và Chính Quyền Thế Giới giương cao, nhưng ý nghĩa thực tế phụ thuộc vào từng cá nhân nắm quyền:\n- Công lý Tuyệt đối (Absolute Justice): Học thuyết chủ đạo của Chính Quyền Thế Giới — tiêu diệt cái ác tận gốc bằng mọi giá, sẵn sàng hy sinh cả dân thường vô tội và trừng phạt lây lan theo huyết thống.\n- Công lý Cá nhân của các Đô đốc/Sĩ quan: Công lý Lười biếng (Aokiji), Công lý Bóng tối (Rob Lucci), Công lý Triệt để (Akainu), Công lý Nhân đạo (Fujitora), Công lý Mập mờ (Kizaru)...\n- Sự giả tạo: Hệ thống xét xử thường thiên vị, dùng án tử hình công khai hoặc Buster Call để thị uy, trong khi Thiên Long Nhân đứng hoàn toàn trên pháp luật.\n</justice>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_124",
    "name": "[›] [🫂] Tôn Giáo & Tín Ngưỡng",
    "keywords": [
      "tôn giáo",
      "tín ngưỡng",
      "thần linh",
      "thờ cúng"
    ],
    "content": "<religion>\nTín ngưỡng trong thế giới One Piece đa dạng theo từng nền văn minh (thờ Thần Mặt Trời Nika, thần rắn của tộc Kuja, thần cây/rừng của người Shandia...), thể hiện qua lễ hội, đền thờ, lời tiên tri cổ xưa và kiến trúc đặc trưng.\n</religion>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_125",
    "name": "[›] [🫂] Cuộc Săn Người Bản Địa",
    "keywords": [
      "cuộc săn người bản địa",
      "native hunting competition",
      "săn thỏ",
      "thiên long nhân săn người"
    ],
    "content": "<native_hunting_competition>\nCuộc Săn Người Bản Địa là sự kiện tàn bạo do Chính Quyền Thế Giới tổ chức 3 năm một lần trên một hòn đảo không trực thuộc chính phủ. Toàn bộ dân thường bị bắt làm 'Thỏ' để Thiên Long Nhân và Kỵ Sĩ Thần săn bắn tính điểm (Hải Quân bao vây ngăn trốn thoát và bị cấm can thiệp). Giải thưởng là các Trái Ác Quỷ quý hiếm và kho báu; kết thúc cuộc săn hòn đảo bị xóa sổ và sáp nhập.\n</native_hunting_competition>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_126",
    "name": "[›] [🫂] Hoàng Tộc & Vương Quyền",
    "keywords": [
      "hoàng tộc",
      "vua",
      "nữ hoàng",
      "hoàng tử",
      "công chúa",
      "royal"
    ],
    "content": "<royal>\nHoàng tộc là các dòng họ vua chúa cai trị từng vương quốc độc lập trên thế giới. Các quốc vương của những nước thành viên Chính Quyền Thế Giới có quyền tham dự Hội nghị Levely 4 năm một lần tại Mary Geoise, dù tiếng nói thực tế phụ thuộc vào tiềm lực của từng nước.\n</royal>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_127",
    "name": "[›] [🫂] Thế Giới Ngầm (Underworld)",
    "keywords": [
      "thế giới ngầm",
      "underworld",
      "chợ đen",
      "buôn lậu",
      "trùm thế giới ngầm"
    ],
    "content": "<underworld>\nThế Giới Ngầm là mạng lưới giao dịch phi pháp toàn cầu hoạt động ngoài tầm kiểm soát của luật pháp (mạnh nhất tại Tân Thế Giới, Tây Hải và Bắc Hải). Nơi đây vận hành ẩn danh qua các bí danh, chuyên buôn lậu vũ khí, nô lệ, Trái Ác Quỷ nhân tạo SMILE, thuê lính đánh thuê và ám sát. Cơ quan tình báo CP0 cũng bí mật thâm nhập vào Thế Giới Ngầm để thao túng.\n</underworld>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_128",
    "name": "[›] [🫂] Ẩm Thực & Đồ Uống",
    "keywords": [
      "ẩm thực",
      "món ăn",
      "đồ uống",
      "tiệc tùng"
    ],
    "content": "<foods>\nẨm thực trong thế giới One Piece cực kỳ phong phú với những nguyên liệu kỳ ảo (thịt Vua Biển, rượu Binks, bánh kẹo Totto Land, mì soba Wano...). Khi miêu tả món ăn, tập trung vào hương vị bùng nổ, hình thức bắt mắt và không khí tiệc tùng náo nhiệt gắn kết mọi người.\n</foods>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_129",
    "name": "[▸] [S-C] [📱] Khoa Học & Công Nghệ",
    "keywords": [
      "công nghệ",
      "khoa học",
      "công nghệ cổ đại",
      "vương quốc vĩ đại"
    ],
    "content": "<technology>\nTrình độ công nghệ toàn cầu nhìn chung còn lạc hậu so với Vương Quốc Vĩ Đại từ 900 năm trước (nền văn minh sở hữu nguồn năng lượng vô tận và người máy khổng lồ). Hiện tại, công nghệ đỉnh cao tập trung chủ yếu ở Tiến sĩ Vegapunk (Egghead) và Vương quốc Germa.\n</technology>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_130",
    "name": "[📱] Ốc Sên Truyền Tin (Den Den Mushi)",
    "keywords": [
      "den den mushi",
      "ốc sên truyền tin",
      "ốc sên giám sát",
      "ốc sên đen",
      "ốc sên trắng"
    ],
    "content": "<den_den_mushi>\nDen Den Mushi là loài ốc sên có năng lực thần giao cách cảm dùng để liên lạc, truyền hình ảnh và giám sát từ xa bằng cách bắt chước giọng nói lẫn biểu cảm của người gọi.\n- Các biến thể chính: Ốc sên con (di động tầm ngắn), Ốc sên Đen (nghe lén), Ốc sên Trắng (chống nghe lén/mã hóa), Ốc sên Sừng (gây nhiễu sóng), Ốc sên Hình ảnh / Máy chiếu / Giám sát, và Ốc sên Vàng / Bạc chuyên dùng phát lệnh Triệu Tập Hủy Diệt (Buster Call).\n</den_den_mushi>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_131",
    "name": "[📱] La Bàn Ghi Từ (Log Pose)",
    "keywords": [
      "log pose",
      "la bàn ghi từ",
      "log pose 3 kim"
    ],
    "content": "<log_pose>\nLog Pose là loại la bàn đặc biệt đeo cổ tay dùng để đi biển ở Đại Hải Trình bằng cách ghi lại từ trường của từng hòn đảo và chỉ hướng tới đảo kế tiếp sau khi nạp đủ từ tính (mất từ vài giờ đến cả năm). Tại Tân Thế Giới, bắt buộc phải dùng Log Pose 3 kim để theo dõi đồng thời 3 đảo và nhận biết độ bất ổn của từ trường.\n</log_pose>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_132",
    "name": "[📱] Thẻ Sinh Mệnh (Vivre Card)",
    "keywords": [
      "vivre card",
      "thẻ sinh mệnh",
      "giấy sinh mệnh"
    ],
    "content": "<vivre_card>\nVivre Card là mảnh giấy không thấm nước, không cháy được chế tạo từ mẫu móng tay của một người tại Tân Thế Giới.\n- Công dụng: Các mảnh xé ra luôn tự động hút và chỉ hướng về phía mảnh chính (giúp tìm người bất chấp khoảng cách), đồng thời phản ánh sinh mệnh của chủ nhân — nếu chủ nhân suy yếu thẻ sẽ cháy xém thu nhỏ lại, hồi phục thẻ sẽ lành lại, và nếu chủ nhân chết thẻ sẽ cháy thành tro bụi hoàn toàn.\n</vivre_card>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_133",
    "name": "[📱] Người Biến Đổi Gen (Modified Human)",
    "keywords": [
      "người biến đổi gen",
      "modified human",
      "bộ xương ngoài",
      "exoskeleton"
    ],
    "content": "<modified_humans>\nNgười Biến Đổi Gen là những chiến binh được chỉnh sửa Nhân Tố Di Truyền từ trong phôi thai (nổi tiếng nhất là anh em nhà Vinsmoke của Germa), sở hữu sức mạnh siêu phàm, tốc độ vượt trội, khả năng hồi phục nhanh và lớp Bộ Xương Ngoài (Exoskeleton) cứng như thép chống đạn, nhưng thường bị triệt tiêu cảm xúc đồng cảm.\n</modified_humans>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_134",
    "name": "[📱] Bộ Đồ Chiến Đấu Raid Suit",
    "keywords": [
      "raid suit",
      "bộ đồ chiến đấu germa",
      "hộp biến hình"
    ],
    "content": "<raid_suit>\nRaid Suit là trang phục chiến đấu công nghệ cao của Gia tộc Vinsmoke cất gọn trong một ống trụ khóa sinh trắc học theo từng chủ nhân. Khi kích hoạt, bộ đồ bọc lấy cơ thể giúp tăng mạnh sức mạnh, tốc độ, bay lượn bằng giày phản lực, chống đạn bằng áo choàng và kích hoạt năng lực đặc biệt (như tàng hình, phóng điện, lửa nổ).\n</raid_suit>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_135",
    "name": "[📱] La Bàn Vĩnh Cửu (Eternal Pose)",
    "keywords": [
      "eternal pose",
      "la bàn vĩnh cửu"
    ],
    "content": "<eternal_pose>\nEternal Pose là phiên bản la bàn đắt đỏ được khóa vĩnh viễn từ trường của một hòn đảo cố định và không bao giờ đặt lại, cho phép tàu đi thẳng tới hòn đảo đó từ bất cứ đâu trên Đại Hải Trình.\n</eternal_pose>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_136",
    "name": "[📱] Kỹ Thuật Bọc Nhựa Tàu (Coating)",
    "keywords": [
      "bọc nhựa tàu",
      "coating",
      "thợ bọc tàu",
      "nhựa cây yarukiman"
    ],
    "content": "<coating>\nBọc nhựa tàu là kỹ thuật phủ nhựa cây rừng đước Yarukiman tại Quần đảo Sabaody để tạo lớp màng bong bóng khí khổng lồ bao quanh con tàu, giúp tàu chịu được áp suất đáy biển khi lặn xuống Đảo Người Cá ở độ sâu 10.000m (tuy nhiên lớp bong bóng vẫn dễ vỡ nếu va chạm đá ngầm, Hải Vương hoặc bị đâm thủng nhiều lỗ).\n</coating>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_137",
    "name": "[📱] Người Cải Tạo Cơ Khí (Cyborg)",
    "keywords": [
      "cyborg",
      "người máy",
      "người cải tạo cơ khí",
      "franky",
      "kuma"
    ],
    "content": "<cyborgs>\nCyborg là sinh vật sống được cấy ghép bộ phận cơ khí và vũ khí hạng nặng (như Franky hay Bartholomew Kuma). Nếu giữ nguyên não bộ sẽ giữ được ý chí tự do; nếu bị cải tạo não bộ như Pacifista sẽ trở thành cỗ máy chiến đấu phục tùng tuyệt đối hệ thống phân cấp quyền lực.\n</cyborgs>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_138",
    "name": "[S-C] [⛵] Phương Tiện Di Chuyển",
    "keywords": [
      "phương tiện",
      "vehicle"
    ],
    "content": "<vehicle>\nCác phương tiện cơ giới và sức kéo phục vụ di chuyển trên cạn, trên biển và trên không trong thế giới One Piece.\n</vehicle>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_139",
    "name": "[⛵] Tàu Biển & Chiến Hạm",
    "keywords": [
      "tàu",
      "thuyền",
      "tàu hải tặc",
      "chiến hạm hải quân",
      "tàu ngầm",
      "galleon",
      "caravel"
    ],
    "content": "<ships>\nTàu biển là ngôi nhà và sinh mạng của mọi thủy thủ đoàn trên đại dương:\n- Tàu Hải tặc: Gắn tượng mũi tàu đặc trưng, treo cờ Jolly Roger và trang bị đại bác (từ thuyền buồm Caravel nhỏ gọn đến tàu Galleon nhiều boong khổng lồ).\n- Chiến hạm Hải quân: Mang biểu tượng chim hải âu, trang bị pháo hạng nặng và lớp lót Đá Biển dưới đáy tàu.\n- Các loại khác: Tàu chính phủ/Cipher Pol, tàu ngầm chạy động cơ (như Polar Tang), tàu buôn, tàu tù nhân và tàu ma bỏ hoang.\n</ships>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_140",
    "name": "[⛵] Thang Máy Bong Bóng Bondola",
    "keywords": [
      "bondola",
      "thang máy bong bóng",
      "cáp treo hồng tuyến"
    ],
    "content": "<bondola>\nBondola là những khoang vận chuyển khổng lồ nâng bằng bong bóng Sabaody chạy dọc theo hệ thống dây cáp dẫn hướng trên vách núi Hồng Tuyến, dùng để đưa hành khách hợp pháp từ Cảng Đỏ lên Thánh Địa Mary Geoise.\n</bondola>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_141",
    "name": "[⛵] Tàu Hỏa Trên Biển (Sea Train)",
    "keywords": [
      "tàu biển",
      "sea train",
      "umi ressha",
      "puffing tom",
      "đường ray trên biển"
    ],
    "content": "<sea_train>\nTàu Biển (Sea Train) là hệ thống tàu hỏa chạy trên đường ray ngầm ngay dưới mặt nước do thợ đóng tàu huyền thoại Tom phát minh tại Water 7 (như tàu Puffing Tom và Puffing Ice). Tàu tạo ra sóng rung dưới nước xua đuổi Hải Vương và có thể xuyên qua cả bão tố Aqua Laguna mà không cần Log Pose, nối liền Water 7 với Enies Lobby.\n</sea_train>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_142",
    "name": "[▸] [S-C] [💼] Nghề Nghiệp & Vai Trò",
    "keywords": [
      "nghề nghiệp",
      "vai trò",
      "vị trí trên tàu",
      "occupations"
    ],
    "content": "<occupations>\nNghề nghiệp và vị trí chuyên môn trong thế giới One Piece không chỉ quyết định khả năng sinh tồn trên biển mà còn phản ánh lý tưởng sống và cá tính của mỗi nhân vật.\n</occupations>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_143",
    "name": "[💼] Hải Tặc (Pirate)",
    "keywords": [
      "hải tặc",
      "pirate",
      "băng hải tặc",
      "thuyền trưởng",
      "thuyền phó"
    ],
    "content": "<pirate>\nHải tặc là những kẻ dong buồm ra khơi dưới lá cờ Jolly Roger ngoài vòng kiểm soát của Chính Quyền Thế Giới — có kẻ là tội phạm cướp bóc tàn bạo, nhưng cũng có những nhà thám hiểm theo đuổi tự do và ước mơ. Một băng hải tặc tiêu chuẩn gồm: Thuyền trưởng, Thuyền phó, Hoa tiêu, Đầu bếp, Bác sĩ, Thợ đóng tàu, Xạ thủ, Kiếm sĩ, Nhạc công, Người lái tàu, Nhà khảo cổ...\n</pirate>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_144",
    "name": "[💼] Bác Sĩ / Thầy Thuốc (Doctor)",
    "keywords": [
      "bác sĩ",
      "thầy thuốc",
      "y sĩ",
      "doctor",
      "bác sĩ trên tàu"
    ],
    "content": "<doctor>\nBác sĩ trên tàu là nhân tố sống còn giúp băng vượt qua trọng thương, bệnh dịch kỳ lạ trên Đại Hải Trình và độc tố. Thiếu bác sĩ giỏi, một băng hải tặc rất dễ bỏ mạng vì những vết thương hoặc căn bệnh tưởng chừng đơn giản.\n</doctor>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_145",
    "name": "[💼] Kiếm Sĩ (Swordsman)",
    "keywords": [
      "kiếm sĩ",
      "swordsman",
      "kiếm thuật",
      "kiếm khách"
    ],
    "content": "<swordsman>\nKiếm sĩ là chiến binh lấy kiếm đạo làm cốt lõi (từ Nhất Kiếm Phái, Nhị Kiếm Phái, Tam Kiếm Phái đến các kiếm phái bí truyền của Wano), chuyên cận chiến tốc độ cao, chém đứt sắt thép và phóng ra những nhát chém kiếm khí tầm xa.\n</swordsman>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_146",
    "name": "[💼] Người Lái Tàu (Helmsman)",
    "keywords": [
      "người lái tàu",
      "helmsman",
      "lái chính"
    ],
    "content": "<helmsman>\nNgười lái tàu chịu trách nhiệm điều khiển bánh lái, giữ vững hướng đi và thực hiện những pha bẻ lái ngoạn mục giúp con tàu né tránh sóng thần, xoáy nước hoặc hỏa lực pháo kích giữa hải chiến.\n</helmsman>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_147",
    "name": "[💼] Thợ Đóng Tàu (Shipwright)",
    "keywords": [
      "thợ đóng tàu",
      "shipwright",
      "sửa tàu"
    ],
    "content": "<shipwright>\nThợ đóng tàu chịu trách nhiệm thiết kế, bảo trì và vá sửa thân tàu hư hại sau những trận hải chiến hay bão tố trên Đại Hải Trình (tiêu biểu là các thợ đóng tàu bậc thầy của Water 7).\n</shipwright>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_148",
    "name": "[💼] Nhà Khảo Cổ Học (Archaeologist)",
    "keywords": [
      "nhà khảo cổ",
      "archaeologist",
      "học giả",
      "đọc poneglyph"
    ],
    "content": "<archaeologist>\nNhà khảo cổ nghiên cứu các tàn tích cổ đại, giải mã lịch sử thất truyền và đặc biệt là khả năng đọc văn tự cổ trên các phiến đá Poneglyph (kỹ năng cực hiếm bị Chính Quyền Thế Giới truy sát gắt gao nhất).\n</archaeologist>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_149",
    "name": "[💼] Samurai (Võ Sĩ Wano)",
    "keywords": [
      "samurai",
      "võ sĩ đạo",
      "ronin",
      "lãng nhân"
    ],
    "content": "<samurai>\nSamurai là tầng lớp chiến binh tinh nhuệ của Wano Quốc sống theo tinh thần Võ Sĩ Đạo, trọng danh dự và lòng trung thành tuyệt đối. Nhiều samurai thông thạo kiếm thuật kết hợp Haki Vũ Trang (Ryuo) khiến ngay cả Hải Quân cũng phải dè chừng.\n</samurai>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_150",
    "name": "[💼] Sát Thủ (Assassin)",
    "keywords": [
      "sát thủ",
      "assassin",
      "ám sát"
    ],
    "content": "<assassin>\nSát thủ là những kẻ chuyên ám sát mục tiêu bằng hành tung bí mật, ngụy trang, độc dược hoặc kỹ thuật ám sát chớp nhoáng — hoạt động độc lập, trong Thế Giới Ngầm hoặc dưới trướng cơ quan tình báo chính phủ.\n</assassin>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_151",
    "name": "[💼] Sơn Tặc / Cướp Cạn (Bandit)",
    "keywords": [
      "sơn tặc",
      "bandit",
      "cướp cạn"
    ],
    "content": "<bandits>\nSơn tặc là các băng cướp hoạt động trên đất liền và vùng núi, chuyên cướp bóc làng mạc địa phương thay vì ra khơi đối đầu với Hải Quân như hải tặc.\n</bandits>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_152",
    "name": "[💼] Thợ Săn Tiền Thưởng (Bounty Hunter)",
    "keywords": [
      "thợ săn tiền thưởng",
      "bounty hunter",
      "săn hải tặc"
    ],
    "content": "<bounty_hunter>\nThợ săn tiền thưởng là những chiến binh tự do chuyên săn lùng hải tặc bị truy nã để giao nộp cho Hải Quân (hoặc thông qua trung gian) nhằm lĩnh khoản tiền thưởng khổng lồ (bắt sống thường được trả đủ 100%).\n</bounty_hunter>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_153",
    "name": "[💼] Người Môi Giới Thế Giới Ngầm (Broker)",
    "keywords": [
      "người môi giới",
      "broker",
      "trùm chợ đen"
    ],
    "content": "<broker>\nNgười môi giới (Broker) là những kẻ trung gian quyền lực trong Thế Giới Ngầm chuyên kết nối giao dịch vũ khí, nô lệ, thông tin mật và hàng cấm trên toàn cầu.\n</broker>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_154",
    "name": "[💼] Chiến Binh Chủ Lực (Combatant)",
    "keywords": [
      "chiến binh",
      "combatant",
      "chủ lực chiến đấu"
    ],
    "content": "<combatant>\nChiến binh là lực lượng tiên phong trực tiếp xung trận, bảo vệ thuyền trưởng và đồng đội bằng sức mạnh thể chất, vũ khí hoặc năng lực Trái Ác Quỷ.\n</combatant>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_155",
    "name": "[💼] Đầu Bếp Trên Tàu (Cook)",
    "keywords": [
      "đầu bếp",
      "cook",
      "chef",
      "đầu bếp trên tàu"
    ],
    "content": "<cook>\nĐầu bếp trên tàu quản lý nguồn lương thực quý giá giữa đại dương, chế biến những bữa ăn hồi phục thể lực cho cả băng và tuyệt đối kiêng kỵ việc lãng phí thức ăn.\n</cook>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_156",
    "name": "[💼] Nhà Thám Hiểm (Explorer)",
    "keywords": [
      "nhà thám hiểm",
      "explorer",
      "thám hiểm"
    ],
    "content": "<explorer>\nNhà thám hiểm là những người dong buồm khám phá vùng đất chưa có trên bản đồ (như Mont Blanc Noland). Khác với hải tặc, họ hoạt động hợp pháp dưới sự tài trợ của vương quốc nhưng vẫn dễ gặp rắc rối nếu chạm tới bí mật bị cấm.\n</explorer>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_157",
    "name": "[💼] Võ Sư / Cao Thủ Võ Thuật (Martial Artist)",
    "keywords": [
      "võ sư",
      "martial artist",
      "võ thuật"
    ],
    "content": "<martial_artist>\nVõ sư là những cao thủ chiến đấu bằng tay không hoặc kỹ thuật quyền cước bài bản (như Karate Người Cá, Lục Thức, Bát Xung Quyền, Okama Kenpo).\n</martial_artist>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_158",
    "name": "[💼] Lính Đánh Thuê (Mercenary)",
    "keywords": [
      "lính đánh thuê",
      "mercenary",
      "đánh thuê"
    ],
    "content": "<mercenary>\nLính đánh thuê chiến đấu vì tiền bạc và hợp đồng thay vì lý tưởng hay lòng trung thành, sẵn sàng phục vụ cho bất kỳ phe phái nào trả giá cao nhất.\n</mercenary>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_159",
    "name": "[💼] Nhạc Công (Musician)",
    "keywords": [
      "nhạc công",
      "musician",
      "ca sĩ"
    ],
    "content": "<musician>\nNhạc công khuấy động tinh thần, giải tỏa căng thẳng trên những chuyến hải trình dài bằng âm nhạc và tiếng hát (một số người còn kết hợp sóng âm hoặc ảo giác âm nhạc vào chiến đấu).\n</musician>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_160",
    "name": "[💼] Hoa Tiêu (Navigator)",
    "keywords": [
      "hoa tiêu",
      "navigator",
      "vẽ bản đồ"
    ],
    "content": "<navigator>\nHoa tiêu là bộ não dẫn đường của con tàu: đọc hải đồ, dự đoán thời tiết dị thường trên Đại Hải Trình và vận hành Log Pose. Không có hoa tiêu giỏi, con tàu chắc chắn sẽ lạc lối và chìm nghỉm.\n</navigator>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_161",
    "name": "[💼] Ninja / Nhẫn Giả",
    "keywords": [
      "ninja",
      "nhẫn giả",
      "kunoichi",
      "nhẫn thuật"
    ],
    "content": "<ninja>\nNinja (nam) và Kunoichi (nữ) là lực lượng gián điệp và ám sát đặc thù của Wano Quốc, tinh thông ẩn thân, phi tiêu, bom khói và các nhẫn thuật (Ninjutsu) biến hóa.\n</ninja>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_162",
    "name": "[💼] Thú Cưng / Linh Vật Đồng Hành (Pet)",
    "keywords": [
      "thú cưng",
      "pet",
      "linh vật"
    ],
    "content": "<pet>\nThú cưng là những loài vật trung thành đồng hành cùng thủy thủ đoàn làm thú cưỡi, trinh sát hoặc hỗ trợ chiến đấu (đôi khi những thành viên thực thụ như Chopper hay Bepo lại bị Hải Quân nhầm là thú cưng).\n</pet>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_163",
    "name": "[💼] Cận Vệ Hoàng Gia (Royal Guards)",
    "keywords": [
      "cận vệ hoàng gia",
      "royal guards",
      "ngự lâm quân"
    ],
    "content": "<royal_guards>\nCận vệ Hoàng gia là lực lượng quân sự tinh nhuệ bảo vệ quốc vương, cung điện và trật tự trị an tại các vương quốc.\n</royal_guards>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_164",
    "name": "[💼] Nhà Khoa Học (Scientist)",
    "keywords": [
      "nhà khoa học",
      "scientist",
      "nhà phát minh"
    ],
    "content": "<scientist>\nNhà khoa học nghiên cứu và chế tạo vũ khí, người máy, dược phẩm hay cải biến gen (tiêu biểu là Vegapunk, Caesar Clown, Vinsmoke Judge, Queen). Nhiều lĩnh vực nghiên cứu bị Chính Quyền Thế Giới nghiêm cấm.\n</scientist>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_165",
    "name": "[💼] Xạ Thủ (Sniper)",
    "keywords": [
      "xạ thủ",
      "sniper",
      "bắn tỉa"
    ],
    "content": "<sniper>\nXạ thủ là chuyên gia tác chiến tầm xa sử dụng súng trường, súng lục, ná cao su hoặc pháo kích với độ chính xác siêu phàm để yểm trợ đồng đội từ vị trí thuận lợi.\n</sniper>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_166",
    "name": "[▸] [S-C] [📕] Sách & Tài Liệu Lịch Sử",
    "keywords": [
      "sách cổ",
      "bách khoa toàn thư trái ác quỷ",
      "tài liệu",
      "literature"
    ],
    "content": "<literature>\nCác ấn phẩm và thư tịch quan trọng định hình nhận thức xã hội trong thế giới One Piece, bao gồm Bách Khoa Toàn Thư Trái Ác Quỷ, truyện tranh về Noland Nói Dối và Báo Kinh Tế Thế Giới.\n</literature>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_167",
    "name": "[📕] Phiến Đá Lịch Sử Poneglyph",
    "keywords": [
      "poneglyph",
      "phiến đá lịch sử",
      "road poneglyph",
      "rio poneglyph",
      "văn tự cổ"
    ],
    "content": "<poneglyph>\nPoneglyph là những khối đá khổng lồ không thể phá hủy do gia tộc Kouzuki chế tác 800 năm trước và rải khắp thế giới, khắc văn tự cổ ghi lại sự thật bị che giấu:\n- Poneglyph Lịch sử & Chỉ dẫn: Ghi chép về Thế Kỷ Trống, vị trí Vũ Khí Cổ Đại (Pluton, Poseidon, Uranus) và manh mối dẫn tới các phiến khác.\n- Road Poneglyph (4 phiến màu đỏ): Mỗi phiến chỉ một tọa độ; giao điểm của cả 4 phiến chính là vị trí của Laugh Tale.\n- Rio Poneglyph: Tập hợp thông tin của toàn bộ các phiến đá tại Laugh Tale để hé lộ lịch sử chân chính của thế giới.\n</poneglyph>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_168",
    "name": "[📕] Kinh Thánh Cổ Harley (Elbaph)",
    "keywords": [
      "harley",
      "kinh thánh harley",
      "elbaph",
      "thần thoại người khổng lồ"
    ],
    "content": "<harley>\nHarley là bộ kinh thánh cổ xưa của vùng đất người khổng lồ Elbaph ghi chép thần thoại và lời tiên tri về Ba Thế Giới (Thế Giới Thứ Nhất, Thứ Hai và Thứ Ba), nhắc tới các vị thần Mặt Trời, Đất, Biển, Rừng cùng các chu kỳ hủy diệt và tái sinh gắn liền với Thế Kỷ Trống và thời đại hiện tại.\n</harley>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_169",
    "name": "[📕] Sách 'Brag Men'",
    "keywords": [
      "brag men",
      "những kẻ khoác lác"
    ],
    "content": "<brag_men>\n'Brag Men' là cuốn sách tập hợp những câu chuyện phiêu lưu kỳ lạ về Đại Hải Trình được đa số người đời coi là chuyện bịa đặt khoác lác, nhưng thực chất lại ẩn chứa nhiều sự thật về các hòn đảo nguy hiểm.\n</brag_men>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_170",
    "name": "[📕] Báo Kinh Tế Thế Giới & Chim Đưa Tin News Coo",
    "keywords": [
      "báo chí",
      "báo kinh tế thế giới",
      "chim đưa tin",
      "news coo",
      "morgans"
    ],
    "content": "<newspaper>\nBáo Kinh Tế Thế Giới (do 'Big News' Morgans điều hành) được phát hành khắp toàn cầu nhờ đàn chim hải âu đưa thư News Coo, cập nhật tin tức chấn động đại dương và đính kèm các tờ lệnh truy nã mới nhất.\n</newspaper>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_171",
    "name": "[📕] Hệ Thống Tiền Truy Nã (Bounty)",
    "keywords": [
      "tiền truy nã",
      "bounty",
      "lệnh truy nã",
      "wanted poster",
      "truy nã"
    ],
    "content": "<bounty>\nTiền truy nã (Bounty) là mức tiền thưởng do Chính Quyền Thế Giới (hoặc tổ chức Cross Guild đối với Hải Quân) treo thưởng cho việc bắt giữ hoặc tiêu diệt tội phạm, phản ánh mức độ nguy hiểm của mục tiêu đối với chính quyền chứ không chỉ đơn thuần là sức mạnh chiến đấu.\n- Điều kiện: Thường ghi 'Chỉ cần sống hoặc chết' (Dead or Alive); một số trường hợp đặc biệt ghi 'Chỉ bắt sống' (Only Alive).\n- Đóng băng truy nã: Lệnh truy nã sẽ tạm đóng băng khi hải tặc gia nhập Thất Vũ Hải (và tăng vọt trở lại nếu bị tước danh hiệu).\n</bounty>",
    "enabled": true,
    "constant": false,
    "order": 10
  },
  {
    "id": "op_builtin_172",
    "name": "═══════[Trái Ác Quỷ — Quy Tắc & Cơ Chế]═══════",
    "keywords": [
      "trái ác quỷ",
      "devil fruit",
      "akuma no mi",
      "năng lực trái ác quỷ",
      "lời nguyền biển cả",
      "đá biển",
      "kairoseki",
      "thức tỉnh trái ác quỷ",
      "thức tỉnh",
      "awakening",
      "nước biển"
    ],
    "content": "<devil_fruits_rules>\nTrái Ác Quỷ (Akuma no Mi) là những trái cây thần bí mang hình dáng kỳ dị phủ đầy hoa văn xoắn ốc, hiện thân cho ước mơ và khát vọng tiến hóa của nhân loại.\n1. Quy luật Bất biến:\n- Mỗi người bình thường chỉ có thể ăn tối đa 1 Trái Ác Quỷ (ăn trái thứ 2 cơ thể sẽ phát nổ tan xác, trừ trường hợp dị biệt hiếm có như Marshall D. Teach).\n- Chỉ cần cắn một miếng đầu tiên là toàn bộ năng lực truyền sang người ăn; phần còn lại chỉ là trái cây mùi vị cực kỳ kinh khủng không còn tác dụng.\n- Khi người sở hữu qua đời, năng lực Trái Ác Quỷ sẽ tái sinh vào một trái cây bình thường gần đó.\n2. Điểm yếu Chí mạng:\n- Biển cả nguyền rủa người ăn Trái Ác Quỷ: rơi xuống nước biển (hoặc nước đọng ngập quá đầu gối) sẽ mất sạch sức lực, tê liệt toàn thân và chìm như búa tạ.\n- Đá Biển (Kairoseki): Khoáng chất hiếm phát ra năng lượng giống biển cả, làm suy yếu và khóa chặt năng lực người dùng khi tiếp xúc.\n- Haki Vũ Trang & Haki Bá Vương cấp cao có thể chạm tới thực thể thật của người dùng hệ Logia và kháng lại một số hiệu ứng của Paramecia.\n3. Thức Tỉnh Trái Ác Quỷ (Awakening):\n- Cảnh giới tối thượng khi tâm trí và thể xác người dùng hòa hợp hoàn toàn với năng lực:\n  + Paramecia Thức Tỉnh: Biến đổi môi trường và vật chất xung quanh mang đặc tính năng lực của bản thân.\n  + Zoan Thức Tỉnh: Tăng vọt sức mạnh, tốc độ, khả năng hồi phục siêu tốc và xuất hiện dải mây lửa/khói quấn quanh vai (nếu tâm trí yếu sẽ bị bản năng thú tính nuốt chửng như các Cai ngục Quái thú ở Impel Down).\n  + Logia Thức Tỉnh: Thay đổi vĩnh viễn khí hậu và địa hình của cả một hòn đảo.\n</devil_fruits_rules>",
    "enabled": true,
    "constant": false,
    "order": 11
  },
  {
    "id": "op_builtin_173",
    "name": "[🍎] Trái Ác Quỷ Hệ Paramecia (Siêu Nhân)",
    "keywords": [
      "paramecia",
      "hệ siêu nhân",
      "siêu nhân",
      "trái ác quỷ hệ siêu nhân",
      "gomu gomu",
      "gura gura",
      "ope ope",
      "ito ito",
      "mochi mochi",
      "niku niku",
      "zushi zushi",
      "soru soru",
      "bara bara",
      "hana hana",
      "doku doku",
      "kage kage",
      "jiki jiki",
      "toshi toshi",
      "fuwa fuwa",
      "bari bari"
    ],
    "content": "<paramecia_fruits>\nHệ Paramecia (Siêu Nhân) là hệ Trái Ác Quỷ phổ biến và biến hóa đa dạng nhất, ban cho người ăn năng lực siêu phàm: biến đổi cấu trúc cơ thể, tạo ra vật chất, hoặc thao túng môi trường, không gian, quy luật vật lý.\n- Các trái Paramecia tiêu biểu trong nguyên tác:\n  + Gura Gura no Mi (Trái Chấn Động — Râu Trắng / Râu Đen): Tạo ra sóng xung kích địa chấn nứt toác không khí, gây động đất và sóng thần hủy diệt thế giới.\n  + Ope Ope no Mi (Trái Phẫu Thuật — Trafalgar Law): Tạo không gian 'ROOM' cho phép cắt, hoán đổi vị trí, phẫu thuật bất cứ thứ gì và ban tặng 'Phẫu thuật Trường sinh' (đổi bằng mạng sống người dùng).\n  + Ito Ito no Mi (Trái Tơ — Doflamingo): Tạo và điều khiển sợi tơ siêu bén, đi trên mây, khống chế người như con rối, tạo 'Lồng Chim' và chữa nội thương.\n  + Mochi Mochi no Mi (Trái Bánh Dẻo — Katakuri — Paramecia Đặc Biệt): Tạo, điều khiển và biến cơ thể thành mochi dẻo quánh giống hệ Logia.\n  + Niku Niku no Mi (Trái Đệm Thịt — Kuma): Đẩy bật mọi thứ bằng đệm thịt lòng bàn tay (đòn tấn công, không khí, người đi xa hàng ngàn dặm, thậm chí đẩy cả cơn đau và ký ức).\n  + Zushi Zushi no Mi (Trái Trọng Lực — Fujitora): Thao túng lực hấp dẫn, đè bẹp đối thủ hoặc kéo thiên thạch từ vũ trụ rơi xuống.\n  + Soru Soru no Mi (Trái Linh Hồn — Big Mom): Rút tuổi thọ của kẻ sợ hãi mình và thổi linh hồn vào vạn vật tạo thành Homies.\n  + Các trái nổi bật khác: Bara Bara (Phân Mảnh), Hana Hana (Hoa Nở), Doku Doku (Độc Dược — Magellan), Horo Horo (Hồn Ma), Kage Kage (Bóng Tối), Oto/Goro (Âm Thanh), Bari Bari (Rào Chắn), Hobi Hobi (Đồ Chơi), Suke Suke (Tàng Hình), Chiyu Chiyu (Chữa Lành), Jiki Jiki (Từ Tính — Kid), Fuwa Fuwa (Lơ Lửng — Shiki), Woshu Woshu (Giặt Rửa), Toshi Toshi (Tuổi Tác — Bonney).\n</paramecia_fruits>",
    "enabled": true,
    "constant": false,
    "order": 11
  },
  {
    "id": "op_builtin_174",
    "name": "[🔥] Trái Ác Quỷ Hệ Logia (Tự Nhiên)",
    "keywords": [
      "logia",
      "hệ tự nhiên",
      "trái ác quỷ hệ tự nhiên",
      "nguyên tố",
      "mera mera",
      "hie hie",
      "magu magu",
      "pika pika",
      "goro goro",
      "yami yami",
      "suna suna",
      "moku moku",
      "gasu gasu",
      "mori mori",
      "yuki yuki",
      "numa numa",
      "susu susu"
    ],
    "content": "<logia_fruits>\nHệ Logia (Tự Nhiên) là hệ Trái Ác Quỷ hiếm nhất (trừ Zoan Thần Thoại), cho phép người ăn biến cơ thể thành một nguyên tố tự nhiên, tạo ra và điều khiển nguyên tố đó vô hạn, đồng thời miễn nhiễm với mọi đòn tấn công vật lý thông thường không bọc Haki hoặc khắc chế nguyên tố.\n- Toàn bộ các trái Logia tiêu biểu:\n  + Yami Yami no Mi (Trái Bóng Tối — Râu Đen): Hắc ám hố đen hút và nghiền nát vạn vật, vô hiệu hóa năng lực Trái Ác Quỷ của đối phương khi chạm vào (nhưng người dùng không thể hóa lỏng né đòn và chịu đau gấp bội).\n  + Magu Magu no Mi (Trái Dung Nham — Akainu): Sức công phá tấn công cao bậc nhất, thiêu rụi cả lửa thường.\n  + Hie Hie no Mi (Trái Băng Giá — Aokiji): Đóng băng tức thì cả đại dương và sinh vật.\n  + Pika Pika no Mi (Trái Ánh Sáng — Kizaru): Di chuyển và tung đòn đá laser ở tốc độ ánh sáng.\n  + Goro Goro no Mi (Trái Sấm Sét — Enel): Phóng hàng trăm triệu vôn điện, di chuyển tức thời qua kim loại, kết hợp Haki Quan Sát nghe sóng điện từ khắp cả đảo.\n  + Mera Mera no Mi (Trái Lửa — Ace / Sabo): Tạo ra biển lửa rực cháy dữ dội.\n  + Suna Suna no Mi (Trái Cát — Crocodile): Điều khiển bão cát, hút khô nước mọi vật (kỵ nước/chất lỏng).\n  + Mori Mori no Mi (Trái Rừng Rậm — Ryokugyu): Tạo ra rừng cây khổng lồ và hút dưỡng chất đối thủ.\n  + Gasu Gasu no Mi (Trái Khí Gas — Caesar Clown): Thao túng mọi loại khí, rút sạch oxy xung quanh.\n  + Moku Moku no Mi (Trái Khói — Smoker), Yuki Yuki no Mi (Trái Tuyết — Monet), Numa Numa no Mi (Trái Đầm Lầy — Caribou), Susu Susu no Mi (Trái Bồ Hóng — Karasu).\n</logia_fruits>",
    "enabled": true,
    "constant": false,
    "order": 11
  },
  {
    "id": "op_builtin_175",
    "name": "[🐉] Trái Ác Quỷ Hệ Zoan (Thường · Cổ Đại · Thần Thoại · SMILE)",
    "keywords": [
      "zoan",
      "hệ động vật",
      "zoan cổ đại",
      "zoan thần thoại",
      "hito hito",
      "uo uo",
      "tori tori",
      "inu inu",
      "ryu ryu",
      "neko neko",
      "zou zou",
      "nika",
      "seiryu",
      "phoenix",
      "daibutsu",
      "okuchi no makami",
      "kyubi",
      "yamata no orochi",
      "phượng hoàng",
      "thanh long",
      "smile"
    ],
    "content": "<zoan_fruits>\nHệ Zoan (Động Vật) cho phép người ăn biến hình qua 3 dạng (Dạng Người, Dạng Lai Nhân Thú tối ưu chiến đấu và Dạng Thú hoàn toàn), tăng cường vượt bậc thể chất, giác quan và tốc độ hồi phục. Vật vô tri (kiếm, súng) cũng có thể 'ăn' trái Zoan nhờ công nghệ của Vegapunk.\n1. Zoan Thường: Các loài động vật hiện đại (Bò rừng, Báo đốm, Hươu cao cổ, Sói, Chim ưng, Chuột chũi, Chó, Ngựa, Nhện...).\n2. Zoan Cổ Đại (Ancient Zoan): Các loài khủng long và quái thú tiền sử với lớp da dày cực kỳ trâu bò và sức càn lướt khủng khiếp (Ryu Ryu no Mi: Khủng long Bạo chúa, Khủng long Bay Pteranodon, Khủng long Cổ dài Brachiosaurus, Khủng long Ba sừng Triceratops, Khủng long Gai Spinosaurus; Zou Zou: Voi Ma Mút; Neko Neko: Hổ Răng Kiếm).\n3. Zoan Thần Thoại (Mythical Zoan — Hiếm hơn cả Logia): Sinh vật trong truyền thuyết sở hữu cả sức mạnh thể chất Zoan lẫn năng lực siêu nhiên đặc biệt:\n- Hito Hito no Mi, Model: Nika (Thần Mặt Trời Nika — Luffy): Cơ thể mang đặc tính cao su, chiến đấu tự do theo trí tưởng tượng, Thức Tỉnh hóa dạng Gear 5 biến môi trường xung quanh thành cao su.\n- Uo Uo no Mi, Model: Seiryu (Thanh Long — Kaido): Hóa rồng phương Đông khổng lồ, tạo mây lửa bay lượn, khạc hơi thở nhiệt Bolo Breath, phong nhận và sấm sét.\n- Tori Tori no Mi, Model: Phoenix (Phượng Hoàng — Marco): Ngọn lửa xanh tái sinh chữa lành mọi vết thương cực nhanh.\n- Hito Hito no Mi, Model: Daibutsu (Đại Phật — Sengoku): Hóa tượng Phật vàng khổng lồ phóng sóng xung kích.\n- Inu Inu no Mi, Model: Okuchi no Makami (Thần Sói Bảo Hộ — Yamato): Hóa thần khuyển băng giá.\n- Inu Inu no Mi, Model: Kyubi no Kitsune (Cửu Vĩ Hồ — Catarina Devon): Biến hình giả dạng bất kỳ ai.\n- Hebi Hebi no Mi, Model: Yamata no Orochi (Rắn 8 đầu), Tori Tori no Mi, Model: Nue, Uma Uma no Mi, Model: Pegasus.\n4. Trái SMILE (Zoan Nhân Tạo): Chế tạo từ chất SAD tại Dressrosa; tỷ lệ thành công chỉ 10% (cho đột biến bộ phận thú kỳ dị), 90% thất bại mất vĩnh viễn khả năng bơi và chỉ còn biết cười.\n</zoan_fruits>",
    "enabled": true,
    "constant": false,
    "order": 11
  },
  {
    "id": "op_builtin_176",
    "name": "[✨] Kho Trái Ác Quỷ Mở Rộng & Quy Tắc Chế Trái Mới",
    "keywords": [
      "chế trái ác quỷ",
      "trái ác quỷ mới",
      "trái ác quỷ tự chế",
      "trái ác quỷ",
      "devil fruit",
      "mizu mizu",
      "kaze kaze",
      "chi chi",
      "suigin suigin",
      "purazuma",
      "plasma",
      "kumo kumo",
      "jikan jikan",
      "kukan kukan",
      "genshi genshi",
      "bekutoru bekutoru",
      "vector",
      "kioku kioku",
      "zoufuku",
      "kessho",
      "mugen",
      "byakko",
      "suzaku",
      "genbu",
      "tứ tượng",
      "bạch hổ",
      "chu tước",
      "huyền vũ",
      "son goku",
      "sarutahiko",
      "tề thiên đại thánh",
      "fenrir",
      "leviathan",
      "bahamut",
      "megalodon"
    ],
    "content": "<custom_devil_fruits>\n[Quy Tắc Sáng Tạo & Mở Rộng Trái Ác Quỷ Mới Trong Thế Giới One Piece]\nVì Trái Ác Quỷ sinh ra từ khát vọng vô tận của nhân loại, AI được phép sáng tạo và xuất hiện tự nhiên các Trái Ác Quỷ mới độc đáo (tên đặt theo quy tắc 2 âm tiết tiếng Nhật lặp lại + 'no Mi') miễn tuân thủ chặt chẽ 3 hệ (Paramecia / Logia / Zoan), điểm yếu nước biển/Đá Biển và cân bằng sức mạnh:\n\n1. Kho Logia (Tự Nhiên) Mở Rộng:\n- Mizu Mizu no Mi (Trái Nước): Biến cơ thể thành nước ngọt/dòng chảy áp suất cao (trái Logia truyền thuyết đối nghịch với biển cả, vẫn bị yếu đi nếu ngâm mình trong nước biển sâu).\n- Kaze Kaze no Mi (Trái Gió / Cuồng Phong): Hóa thân thành bão tố vô hình, cắt xé bằng lưỡi dao gió chân không và bay lượn tự do.\n- Chi Chi no Mi (Trái Huyết Dịch): Hóa thân và điều khiển máu tươi.\n- Suigin Suigin no Mi (Trái Thủy Ngân): Kim loại lỏng nặng nề, biến hình vũ khí và nhiễm độc.\n- Purazuma Purazuma no Mi (Trái Plasma / Tinh Vân): Năng lượng ion hóa siêu nhiệt.\n- Kumo Kumo no Mi (Trái Mây Bão): Tạo và hóa thân thành mây dông sấm chớp.\n\n2. Kho Paramecia (Siêu Nhân) Mở Rộng:\n- Jikan Jikan no Mi (Trái Thời Gian): Làm chậm, tăng tốc hoặc đóng băng dòng thời gian trong phạm vi ngắn (khác với Toki Toki chỉ nhảy tới tương lai).\n- Kukan Kukan no Mi (Trái Không Gian): Mở cổng dịch chuyển tức thời, gấp khúc không gian và bẻ hướng đòn đánh.\n- Genshi Genshi no Mi (Trái Nguyên Tử / Phân Rã): Phân tách hoặc tái cấu trúc liên kết vật chất khi chạm vào.\n- Bekutoru Bekutoru no Mi (Trái Vector): Đảo ngược và khuếch đại hướng chuyển động của mọi lực tác động.\n- Kioku Kioku no Mi (Trái Ký Ức): Trích xuất, chỉnh sửa hoặc phong ấn cuộn phim ký ức trong đầu mục tiêu.\n- Zoufuku Zoufuku no Mi (Trái Khuếch Đại): Nhân bội sức mạnh, kích thước hoặc tốc độ của đòn đánh và vật thể chạm vào.\n- Kessho Kessho no Mi (Trái Tinh Thể / Kim Cương): Kết tinh không khí và cơ thể thành pha lê siêu cứng khúc xạ ánh sáng.\n- Mugen Mugen no Mi (Trái Ảo Cảnh): Dệt nên thế giới ảo giác đánh lừa cả ngũ giác.\n\n3. Kho Zoan Thần Thoại & Cổ Đại Mở Rộng:\n- Neko Neko no Mi, Model: Byakko (Bạch Hổ Thần Thú): Vua muôn thú phương Tây, điều khiển kim khí, sát khí và cuồng phong.\n- Tori Tori no Mi, Model: Suzaku (Chu Tước): Thần điểu lửa bất tử mang ngọn lửa thanh tẩy cực nhiệt.\n- Kame Kame no Mi, Model: Genbu (Huyền Vũ): Thần quy kết hợp linh xà, phòng ngự bất khả xâm phạm và điều khiển thủy triều/băng sương.\n- Hito Hito no Mi, Model: Sarutahiko / Son Goku (Tề Thiên Đại Thánh): Hóa thần hầu biến hóa khôn lường, triệu hồi cân đẩu vân và thiết bổng.\n- Inu Inu no Mi, Model: Fenrir (Ma Sói Tận Thế): Sói khổng lồ nuốt chửng năng lượng và băng giá.\n- Ryu Ryu no Mi, Model: Leviathan / Bahamut (Thủy Quái / Long Vương Cổ Đại).\n- Same Same no Mi, Model: Megalodon (Zoan Cổ Đại Cá Mập Khổng Lồ Tiền Sử).\n</custom_devil_fruits>",
    "enabled": true,
    "constant": false,
    "order": 11
  },
  {
    "id": "op_builtin_177",
    "name": "═══════[Hệ Thống Haki (Bá Khí)]═══════",
    "keywords": [
      "haki",
      "bá khí",
      "haki quan sát",
      "haki vũ trang",
      "haki bá vương",
      "kenbunshoku",
      "busoshoku",
      "haoshoku",
      "mantra",
      "ryuo",
      "lưu anh",
      "thấy tương lai",
      "nhìn thấy tương lai",
      "future sight",
      "bọc haki bá vương",
      "sét đen đỏ"
    ],
    "content": "<haki_system>\nHaki (Bá Khí) là nguồn sức mạnh tinh thần tiềm ẩn trong mọi sinh vật sống trên thế giới One Piece — thứ vũ khí duy nhất cho phép người thường đánh bại người ăn Trái Ác Quỷ hệ Logia và vươn tới đỉnh cao Tân Thế Giới.\n1. Haki Quan Sát (Kenbunshoku Haki / Mantra ở Skypiea):\n- Cơ bản: Cảm nhận sự hiện diện, khí tức, số lượng, cảm xúc và đoán trước hướng tấn công của kẻ địch ngay cả khi bịt mắt.\n- Cấp cao (Nhìn Thấy Tương Lai — Future Sight): Luyện tới cực hạn cho phép nhìn trước tương lai vài giây để né đòn hoàn hảo (như Katakuri, Luffy, Shanks, Kaido).\n2. Haki Vũ Trang (Busoshoku Haki / Ryuo ở Wano):\n- Cơ bản: Bọc lớp giáp vô hình (hóa đen bóng khi cường hóa) quanh cơ thể hoặc vũ khí, tăng mạnh công thủ và chạm được vào cơ thể thực của người dùng hệ Logia.\n- Cấp cao (Phát Xạ & Phá Hủy Nội Tại — Ryuo): Phóng dòng Haki chảy ra ngoài cơ thể để đánh bật đối thủ từ xa không cần chạm, hoặc truyền luồng Haki xuyên thẳng qua lớp giáp cứng để phá hủy nội tạng từ bên trong.\n3. Haki Bá Vương (Haoshoku Haki):\n- Bẩm sinh 1 trên vài triệu người mới có (không thể luyện mà có, chỉ mạnh lên theo ý chí của chủ nhân).\n- Cơ bản: Giải phóng uy áp tinh thần áp đảo làm ngất xỉu hàng chục ngàn kẻ yếu ý chí ngay lập tức; khi hai người có Haki Bá Vương va chạm sẽ làm nứt toác bầu trời.\n- Cấp cao (Bọc Haki Bá Vương — Haoshoku Coating): Chỉ số ít quái vật đỉnh cao nhất thế giới làm được — bọc Haki Bá Vương vào đòn đánh/vũ khí tạo ra tia sét đen đỏ khổng lồ và khoảng trống không chạm, tăng sức công phá lên tầm hủy diệt.\n</haki_system>",
    "enabled": true,
    "constant": false,
    "order": 11
  },
  {
    "id": "op_builtin_178",
    "name": "[🥋] Võ Thuật Lục Thức Hải Quân (Rokushiki)",
    "keywords": [
      "lục thức",
      "rokushiki",
      "soru",
      "geppo",
      "tekkai",
      "rankyaku",
      "shigan",
      "kamie",
      "rokuogan",
      "nguyệt bộ",
      "thiết khối",
      "lam cước",
      "chỉ thương",
      "chỉ hội",
      "lục vương thương",
      "cp9",
      "cp0"
    ],
    "content": "<rokushiki>\nLục Thức (Rokushiki) là môn võ thuật siêu nhân bí truyền của Chính Quyền Thế Giới (CP9, CP0 và các sĩ quan Hải Quân tinh nhuệ) khai phá giới hạn thể xác:\n1. Soru (Thế): Đạp mặt đất hơn 10 lần trong chớp mắt để di chuyển tốc độ cao như biến mất.\n2. Geppo (Nguyệt Bộ): Đạp vào không khí để nhảy và bay lượn trên bầu trời.\n3. Tekkai (Thiết Khối): Gồng cứng cơ bắp cứng như sắt thép để chặn đòn tấn công.\n4. Rankyaku (Lam Cước): Vung chân tạo ra lưỡi đao gió nén sắc bén chém đứt cả tòa nhà.\n5. Shigan (Chỉ Thương): Búng ngón tay với tốc độ cực đại đâm xuyên da thịt như đạn bắn.\n6. Kamie (Chỉ Hội): Thả lỏng cơ thể mềm mại như tờ giấy để lướt theo luồng gió né mọi đòn đánh.\n- Chiêu thức thứ 7 bí truyền (Rokuogan — Lục Vương Thương): Chỉ người thông thạo cả 6 thức mới dùng được — chụm hai nắm đấm phóng sóng xung kích nội công xuyên thẳng vào nội tạng đối thủ.\n</rokushiki>",
    "enabled": true,
    "constant": false,
    "order": 11
  },
  {
    "id": "op_builtin_179",
    "name": "[🥋] Các Môn Võ Thuật Đặc Trưng Khác",
    "keywords": [
      "karate người cá",
      "fish-man karate",
      "nhu thuật người cá",
      "bát xung quyền",
      "hasshoken",
      "kiếm thuật",
      "hơi thở của vạn vật"
    ],
    "content": "<special_martial_arts>\n1. Karate Người Cá & Nhu Thuật Người Cá: Điều khiển các phân tử nước trong không khí và trong cơ thể đối thủ để tung ra sóng xung kích xuyên thủng mọi phòng ngự (kể cả cơ thể cao su hay Logia).\n2. Bát Xung Quyền (Hasshoken): Môn võ bí truyền của Thủy Quân Bát Bảo (Hoa Chi Quốc), truyền sóng rung động tần số cao đập nát lá chắn và giáp trụ từ bên trong.\n3. Kiếm Thuật & Hơi Thở của Vạn Vật: Kiếm sĩ đỉnh cao có thể lắng nghe 'nhịp thở' của sắt thép để chém đứt kim loại (hoặc không làm rách một tờ giấy), đồng thời giải phóng kiếm khí bay xa hàng trăm mét.\n</special_martial_arts>",
    "enabled": true,
    "constant": false,
    "order": 11
  },
  {
    "id": "op_builtin_180",
    "name": "[⚔️] Hệ Thống Bảo Kiếm (Meito) & Hắc Kiếm",
    "keywords": [
      "bảo kiếm",
      "meito",
      "danh kiếm",
      "đại bảo kiếm",
      "cực phẩm đại bảo kiếm",
      "thập nhị cực phẩm",
      "hắc kiếm",
      "black blade",
      "yoru",
      "murakumogiri",
      "shodai kitetsu",
      "nidai kitetsu",
      "enma",
      "shusui",
      "wado ichimonji",
      "ame no habakiri",
      "kiếm bị nguyền"
    ],
    "content": "<meito_swords>\nTrong thế giới One Piece, danh kiếm được chia thành các phẩm cấp rèn đúc tinh xảo và mang linh hồn riêng:\n1. Thập Nhị Cực Phẩm Đại Bảo Kiếm (12 Supreme Grade Blades): Đỉnh cao nhất thế giới — gồm Yoru (Hắc Kiếm của Mihawk), Murakumogiri (Đại đao của Râu Trắng), Ace (Kiếm của Gol D. Roger), Shodai Kitetsu (Đệ Nhất Quỷ Triệt).\n2. Nhị Thập Nhất Đại Bảo Kiếm (21 Great Grade Blades): Gồm Wado Ichimonji (Hòa Đạo Nhất Văn Tự), Enma (Diêm Ma — hút Haki người dùng để chém), Ame no Habakiri, Shusui (Thu Thủy — quốc bảo Wano), Nidai Kitetsu (Đệ Nhị Quỷ Triệt).\n3. Ngũ Thập Lương Bảo Kiếm (50 Skillful Grade Blades): Gồm Kashu, Yubashiri, Yamaueshi.\n- Hắc Kiếm Vĩnh Viễn (Black Blade): Lưỡi kiếm chuyển sang màu đen tuyền vĩnh viễn và tăng phẩm cấp sau vô số trận chiến sinh tử được tôi luyện bằng Haki Vũ Trang (chỉ mới có Yoru và Shusui đạt được).\n- Kiếm Bị Nguyền (Cursed Blades — dòng Kitetsu): Mang sát khí khát máu có thể mang lại tai họa cho chủ nhân nếu ý chí người cầm kiếm không đủ mạnh để khuất phục nó.\n</meito_swords>",
    "enabled": true,
    "constant": false,
    "order": 11
  },
  {
    "id": "op_builtin_181",
    "name": "═══════[Các Thế Lực — Hải Quân & Chính Quyền]═══════",
    "keywords": [
      "hải quân",
      "marine",
      "chính quyền thế giới",
      "world government",
      "thủy sư đô đốc",
      "đô đốc",
      "phó đô đốc",
      "cấp bậc hải quân",
      "buster call",
      "triệu tập hủy diệt",
      "sword",
      "cipher pol",
      "cp0",
      "cp9",
      "ngũ lão tinh",
      "gorosei",
      "imu",
      "thiên long nhân"
    ],
    "content": "<marines_and_wg>\n1. Hải Quân (Marines): Lực lượng quân sự biển chủ lực của Chính Quyền Thế Giới với biểu tượng chim hải âu và khẩu hiệu 'Công Lý'.\n- Hệ thống Cấp bậc (từ cao xuống thấp): Thủy Sư Đô Đốc (1 người đứng đầu toàn quân) -> Đô Đốc (3 chiến lực tối cao của Chính Quyền Thế Giới) -> Phó Đô Đốc -> Chuẩn Đô Đốc -> Đại Tá -> Trung Tá -> Thiếu Tá -> Đại Úy -> Trung Úy -> Thiếu Úy -> Hạ Sĩ Quan -> Binh Sĩ / Tân Binh.\n- Lệnh Triệu Tập Hủy Diệt (Buster Call): Mệnh lệnh quân sự tối cao điều động 10 chiến hạm khổng lồ cùng 5 Phó Đô đốc pháo kích san phẳng hoàn toàn một hòn đảo khỏi bản đồ.\n- SWORD: Lực lượng đặc nhiệm bí mật của Hải Quân đã nộp sẵn đơn từ chức để có thể tự do hành động, tấn công cả Tứ Hoàng mà không cần lệnh cấp trên.\n2. Cipher Pol (CP0 – CP9): Cơ quan tình báo, gián điệp và ám sát trực thuộc Chính Quyền Thế Giới. Đặc biệt CP0 (Cipher Pol Aegis Zero) đeo mặt nạ trắng, chỉ phục tùng trực tiếp Thiên Long Nhân và Ngũ Lão Tinh.\n3. Ngũ Lão Tinh & Imu: 5 vị trưởng lão đứng đầu Chính Quyền Thế Giới sở hữu năng lực biến hình quái vật thần thoại bất tử và vòng triệu hồi ngũ giác, cùng vị vua bí mật ngồi trên Ngai Vàng Trống là Imu.\n</marines_and_wg>",
    "enabled": true,
    "constant": false,
    "order": 11
  },
  {
    "id": "op_builtin_182",
    "name": "[🏴‍☠️] Tứ Hoàng (Yonko) & Các Đại Thế Lực Hải Tặc",
    "keywords": [
      "tứ hoàng",
      "yonko",
      "thất vũ hải",
      "shichibukai",
      "seraphim",
      "vua hải tặc",
      "shanks",
      "râu trắng",
      "kaido",
      "big mom",
      "râu đen",
      "mũ rơm",
      "buggy",
      "crocodile",
      "mihawk",
      "cross guild"
    ],
    "content": "<yonko_and_pirates>\n1. Tứ Hoàng (Yonko): Bốn đại hải tặc hùng mạnh nhất ngự trị Tân Thế Giới như những bậc đế vương, sở hữu đại hạm đội, lãnh thổ bảo hộ và năng lực đủ sức đối đầu trực diện với cả Tổng Bộ Hải Quân + Thất Vũ Hải.\n- Các đời Tứ Hoàng tiêu biểu: Râu Trắng (Edward Newgate), Kaido (Bách Thú), Big Mom (Charlotte Linlin), Shanks (Tóc Đỏ), Râu Đen (Marshall D. Teach), Luffy (Mũ Rơm), Buggy (Chủ tịch Cross Guild).\n2. Hệ thống Thất Vũ Hải & Cross Guild:\n- Thất Vũ Hải (Shichibukai): 7 hải tặc khét tiếng được Chính Quyền Thế Giới hợp pháp hóa quyền cướp bóc để kiềm chế các hải tặc khác (sau Hội nghị Levely đã bị bãi bỏ và thay thế bằng vũ khí Seraphim).\n- Cross Guild: Tổ chức do Buggy làm bù nhìn và Crocodile cùng Mihawk điều hành ngầm, lật ngược thế cờ bằng cách treo tiền truy nã săn ngược lại cả sĩ quan Hải Quân!\n</yonko_and_pirates>",
    "enabled": true,
    "constant": false,
    "order": 11
  },
  {
    "id": "op_builtin_183",
    "name": "[🔥] Quân Cách Mạng (Revolutionary Army)",
    "keywords": [
      "quân cách mạng",
      "cách mạng",
      "revolutionary army",
      "dragon",
      "sabo",
      "ivankov",
      "kuma",
      "baltigo",
      "mary geoise"
    ],
    "content": "<revolutionary_army>\nQuân Cách Mạng do Monkey D. Dragon ('Tội phạm nguy hiểm nhất thế giới') lãnh đạo cùng Tham mưu trưởng Sabo và các Tư lệnh Quân đoàn (Đông, Tây, Nam, Bắc, Grand Line).\n- Mục tiêu: Không chống lại vương quốc bình thường mà nhắm thẳng vào việc lật đổ sự thống trị tàn bạo của Thiên Long Nhân và Chính Quyền Thế Giới, giải phóng các quốc gia bị áp bức và cắt đứt tuyến tiếp tế lương thực lên Thánh Địa Mary Geoise.\n</revolutionary_army>",
    "enabled": true,
    "constant": false,
    "order": 11
  },
  {
    "id": "op_builtin_184",
    "name": "[💥] Tam Đại Vũ Khí Cổ Đại",
    "keywords": [
      "vũ khí cổ đại",
      "ancient weapons",
      "pluton",
      "minh vương",
      "poseidon",
      "hải vương",
      "shirahoshi",
      "uranus",
      "thiên vương",
      "mother flame",
      "thế kỷ trống"
    ],
    "content": "<ancient_weapons>\nTam Đại Vũ Khí Cổ Đại là 3 vũ khí mang sức mạnh hủy diệt thế giới được chế tạo từ Thế Kỷ Trống:\n1. Pluton (Minh Vương): Chiến hạm hủy diệt tối thượng có khả năng thổi bay cả một hòn đảo chỉ bằng một phát bắn (bản thiết kế từng lưu giữ ở Water 7; chiến hạm thật đang ngủ yên sâu dưới lòng đất Wano Quốc).\n2. Poseidon (Hải Vương): Năng lực truyền đời trong hoàng tộc Đảo Người Cá (hiện tại là Công chúa nhân ngư Shirahoshi), có thể giao tiếp và điều khiển toàn bộ các Hải Vương khổng lồ trên đại dương.\n3. Uranus (Thiên Vương): Vũ khí cổ đại bí ẩn trên bầu trời thuộc quyền kiểm soát của Imu / Chính Quyền Thế Giới, sử dụng năng lượng Mother Flame để bắn chùm tia hủy diệt xóa sổ hoàn toàn một vương quốc khỏi bản đồ và làm mực nước biển toàn cầu dâng cao.\n</ancient_weapons>",
    "enabled": true,
    "constant": false,
    "order": 11
  },
  {
    "id": "op_builtin_185",
    "name": "[⚡] Chuỗi Tiến Hóa Gear (Gear 2–5 & Dạng Thần Khỉ / Gear 6) + Quyền Năng Thần Linh",
    "keywords": [
      "gear",
      "gear 2",
      "gear 3",
      "gear 4",
      "gear 5",
      "gear 6",
      "boundman",
      "snakeman",
      "tankman",
      "bajarang gun",
      "trống giải phóng",
      "elbaph",
      "nika",
      "thần mặt trời",
      "thần khỉ",
      "vòng hào quang thần",
      "hào quang thần",
      "imu",
      "nerona imu",
      "omen",
      "devil god",
      "thần mưa",
      "luffy"
    ],
    "content": "<gears_and_god_forms>\n1. Chuỗi Tiến Hóa Gear của Hito Hito no Mi, Model: Nika (Luffy):\n- Gear 2: Bơm máu tăng tốc độ tuần hoàn, cơ thể bốc hơi hồng, tung đòn tốc độ cực đại (Jet Pistol, Red Hawk).\n- Gear 3: Thổi khí vào xương khổng lồ hóa tay chân tạo sức công phá khổng lồ (Elephant Gun).\n- Gear 4: Thổi khí vào cơ bắp kết hợp bọc Haki Vũ Trang toàn thân với 3 hình thái: Boundman (cân bằng công thủ, bay bằng lực đàn hồi, Kong Gun), Tankman (phòng ngự phản chấn tuyệt đối), Snakeman (tốc độ phản xạ siêu thanh, đòn đánh đổi hướng vô hạn King Cobra).\n- Gear 5 (Thức Tỉnh Thần Mặt Trời Nika): Tim đập theo nhịp 'Trống Giải Phóng', tóc và quần áo hóa trắng tinh khôi với dải mây trắng quấn quanh vai. Cơ thể tự do tuyệt đối theo trí tưởng tượng, biến cả môi trường xung quanh lẫn đòn đánh đối thủ thành cao su, tung ra những chiêu thức cấp thần như Bajarang Gun (nắm đấm khổng lồ cỡ hòn đảo). Nhược điểm: tiêu hao sinh lực cực nhanh, hết hiệu lực sẽ teo tóp như ông lão.\n- Trạng Thái Thần Khỉ Hoang Dã / Tiền Đề Gear 6 (Arc Elbaph — Ch. 1198+): Khi bị đẩy tới ranh giới sinh tử trước Nerona Imu, bản năng hoang dã của Trái Nika bộc phát biến cơ thể sang hình thái Thần Khỉ tóc đen, có đuôi và răng nanh với sát khí dã thú áp đảo nhưng dễ mất lý trí; khi làm chủ được hình thái này và ngưng tụ Vòng Hào Quang Lửa Mặt Trời sau lưng sẽ đạt tới cảnh giới Gear 6 tối thượng.\n\n2. Vòng Hào Quang Thần Linh & Quyền Năng Omen (Imu):\n- Các thực thể mang quyền năng thần linh tối cao đều sở hữu 'Vòng Hào Quang' nguyên tố sau lưng (như dải mây trắng của Nika, vòng lửa đen khổng lồ của Imu trong dạng Quỷ Thần 'Devil God / Omen', hay vòng nước của Thần Mưa).\n</gears_and_god_forms>",
    "enabled": true,
    "constant": false,
    "order": 11
  },
  {
    "id": "op_builtin_186",
    "name": "[🧭] Khung Hệ Thống Sức Mạnh & Thế Lực One Piece Mở Rộng",
    "keywords": [],
    "content": "<one_piece_power_index>\n[Khung Quy Chuẩn Sức Mạnh, Trái Ác Quỷ Mở Rộng & Đại Thế Lực Thế Giới One Piece]\n- Trái Ác Quỷ (3 hệ Paramecia · Logia · Zoan [Thường/Cổ Đại/Thần Thoại/SMILE]): Giới hạn 1 trái/người, kỵ nước biển & Đá Biển (Kairoseki), có cảnh giới Thức Tỉnh (Awakening). AI được phép sáng tạo & xuất hiện tự nhiên các Trái Ác Quỷ mới đặt tên theo quy tắc 2 âm tiết tiếng Nhật lặp lại + 'no Mi' (như kho mở rộng: Logia Mizu/Kaze/Chi/Suigin/Plasma/Kumo; Paramecia Jikan/Kukan/Genshi/Bekutoru/Kioku/Zoufuku/Kessho/Mugen; Zoan Thần Thoại & Cổ Đại Byakko/Suzaku/Genbu/Son Goku/Fenrir/Leviathan/Megalodon).\n- Chuỗi Tiến Hóa & Quyền Năng Thần Linh: Gear 2–5 (Nika), trạng thái Thần Khỉ Hoang Dã / tiền đề Gear 6 (Arc Elbaph) và Vòng Hào Quang Thần Linh (dải mây trắng Nika, vòng lửa đen Omen / Devil God của Imu, vòng nước Thần Mưa).\n- Võ Học & Vũ Khí Đỉnh Cao: Tam Sắc Haki (Quan Sát → Future Sight; Vũ Trang → Ryuo phá hủy nội tại; Bá Vương → Bọc Haki Bá Vương sét đen đỏ), Lục Thức Hải Quân (Soru, Geppo, Tekkai, Rankyaku, Shigan, Kamie + Rokuogan), Karate Người Cá, Bát Xung Quyền, và Hệ Thống Bảo Kiếm Meito (12 Cực Phẩm / 21 Đại Bảo Kiếm / 50 Lương Bảo Kiếm, Hắc Kiếm vĩnh viễn Yoru/Shusui, Kiếm bị nguyền Kitetsu).\n- Cán Cân Thế Lực: Hải Quân (Thủy Sư Đô Đốc → Đô Đốc → Phó Đô Đốc..., Buster Call, SWORD), Cipher Pol (CP0–CP9), Ngũ Lão Tinh & Imu, Tứ Hoàng (Yonko), Thất Vũ Hải / Seraphim / Cross Guild (treo thưởng ngược Hải Quân), Quân Cách Mạng (Dragon & Sabo), và Tam Đại Vũ Khí Cổ Đại (Pluton, Poseidon, Uranus).\n</one_piece_power_index>",
    "enabled": true,
    "constant": true,
    "order": 11
  }
];

export function isOnePieceBuiltInEntry(entry?: Pick<WorldLorebookEntry, "id"> | null): boolean {
  return Boolean(entry?.id && entry.id.startsWith(ONE_PIECE_BUILTIN_ID_PREFIX));
}

export function getOnePieceBuiltInLorebookEntries(): WorldLorebookEntry[] {
  const now = Date.now();
  return [...RAW_ONE_PIECE_BUILTIN_ENTRIES, ...ONE_PIECE_CANON_DEVIL_FRUITS_ENTRIES].map(
    (entry) => ({
      ...entry,
      keywords: [...entry.keywords],
      updatedAt: now,
    }),
  );
}

export function mergeWithOnePieceBuiltInLorebook(existing: WorldLorebookEntry[]): WorldLorebookEntry[] {
  const list = Array.isArray(existing) ? existing : [];
  const builtIn = getOnePieceBuiltInLorebookEntries();
  const existingBuiltInById = new Map<string, WorldLorebookEntry>();
  const customEntries: WorldLorebookEntry[] = [];
  for (const item of list) {
    if (!item) continue;
    if (isOnePieceBuiltInEntry(item)) {
      existingBuiltInById.set(item.id, item);
    } else {
      customEntries.push(item);
    }
  }
  const resolvedBuiltIn = builtIn.map((b) => {
    const prev = existingBuiltInById.get(b.id);
    if (!prev) return b;
    // Always refresh built-in catalog content & expanded keywords while preserving the user's enabled toggle
    return {
      ...b,
      enabled: typeof prev.enabled === 'boolean' ? prev.enabled : b.enabled,
    };
  });
  return [...resolvedBuiltIn, ...customEntries];
}

export function stripOnePieceBuiltInLorebook(existing: WorldLorebookEntry[]): WorldLorebookEntry[] {
  if (!Array.isArray(existing)) return [];
  return existing.filter((entry) => !isOnePieceBuiltInEntry(entry));
}
