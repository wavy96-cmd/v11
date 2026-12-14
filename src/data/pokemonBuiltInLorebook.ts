import type { WorldLorebookEntry } from '../types/ark';

export const POKEMON_BUILTIN_ID_PREFIX = 'pokemon_builtin_';

export const POKEMON_BUILTIN_LOREBOOK_META = {
  name: "Thế Giới Pokémon — Đại Lục Liên Minh Thống Nhất (Gen 1–9 Full 38 Entries)",
  description: "Từ điển thế giới mở Pokémon thống nhất: 5 Đại Khu Hành Chính với hàng chục thành phố, 10 siêu đô thị trọng điểm, Đại học & Học viện, Giáo sư & Nhân vật huyền thoại, Hội quán Gym, Pokémon Contest, Câu cá, Công việc đời sống, Tiến hóa đặc biệt, Năng lực Aura và quy tắc Pokédex 2D.",
  entryCount: 38,
} as const;

const RAW_POKEMON_BUILTIN_ENTRIES: ReadonlyArray<Omit<WorldLorebookEntry, 'updatedAt'>> = [
  {
    "id": "pokemon_builtin_0",
    "name": "[Hằng Số] Quy Tắc Thế Giới, Văn Phong & Đồng Bộ Pokédex 2D",
    "keywords": [
      "pokemon",
      "pokémon",
      "huấn luyện viên",
      "đại lục",
      "liên đoàn",
      "pokédex",
      "pokedex",
      "mvu"
    ],
    "content": "[Quy Tắc Cốt Lõi · Thế Giới Pokémon Đại Lục Liên Minh]\n1. Văn phong dẫn truyện:\n- Light Novel / Anime phiêu lưu kỳ thú kết hợp sinh thái học sống động và đời thường (Slice of Life) ấm áp; miêu tả chi tiết tập tính tự nhiên của Pokémon, cảnh quan thành phố/tuyến đường và diễn biến trận đấu theo lượt giàu tính chiến thuật.\n- Giữ nguyên tên gốc tiếng Anh của loài Pokémon và tên chiêu thức (ví dụ: Pikachu dùng Thunderbolt, Garchomp dùng Dragon Claw, Milotic dùng Hydro Pump) để đồng bộ 100% với hệ thống ảnh sprite 2D.\n\n2. Mở khóa toàn bộ Gen 1–9 & Quy tắc đồng bộ <mvu_state>:\n- Thế giới mở tự do toàn bộ hơn 1.025 loài Pokémon từ Thế hệ 1 đến Thế hệ 9 (bao gồm các dạng vùng Alola, Galar, Hisui, Paldea, Pokémon Nghịch Lý Paradox và Huyền Thoại).\n- Trong <mvu_state>, mọi Pokémon trong Đội hình (tối đa 6 con), Kho PC (Storage Box) và Pokédex bắt buộc phải ghi kèm trường `dexId` chuẩn National Pokédex (ví dụ: Bulbasaur=1, Charmander=4, Squirtle=7, Pikachu=25, Eevee=133, Dragonite=149, Gardevoir=282, Lucario=448, Garchomp=445, Greninja=658, Mimikyu=778, Meowscarada=908, Ceruledge=937, Tinkaton=959) để giao diện hiển thị chính xác ảnh sprite 2D ở cả Đội hình, Kho PC lẫn Pokédex.\n\n3. Khung UI Card tự động:\n- Bọc gọn dữ liệu quét Pokédex / giám định chiêu thức · huy hiệu Gym vào `:::system`, tin nhắn Rotom Phone vào `:::chat`, bản tin Liên Đoàn Pokémon / Contest vào `:::news`, và bảng giải thưởng · cửa hàng Poké Mart vào `:::dashboard`.",
    "enabled": true,
    "constant": true,
    "order": 100
  },
  {
    "id": "pokemon_builtin_1",
    "name": "[Địa Lý] Cấu Trúc Đại Lục Liên Minh & 5 Đại Khu Hành Chính",
    "keywords": [
      "bản đồ",
      "đại khu",
      "thành phố",
      "thị trấn",
      "quan đông",
      "thành đô",
      "phong duyên",
      "thần áo",
      "hợp chúng",
      "ca lặc",
      "tạp lạc",
      "phạ đức á",
      "a lạp",
      "kanto",
      "johto",
      "hoenn",
      "sinnoh",
      "unova",
      "galar",
      "kalos",
      "paldea",
      "alola"
    ],
    "content": "[Địa Lý Đại Lục Liên Minh Thống Nhất]\nToàn bộ thế giới nằm trên một siêu đại lục liên thông (kết nối bằng mạng lưới đường cao tốc, tàu cao tốc từ trường, phà biển và Taxi Bay Corviknight/Squawkabilly), chia thành 5 Đại Khu Hành Chính lớn tương tự các vùng/tỉnh lớn, không có rào cản biên giới cứng:\n1. Đại Khu Quan Đông — Thành Đô (Kanto–Johto): Vùng đất truyền thống lâu đời phía Đông, nơi đặt Tổng Bộ Liên Đoàn Cao Nguyên Indigo và nhiều thế gia danh giá.\n2. Đại Khu Phong Duyên — Thần Áo (Hoenn–Sinnoh): Vùng đồng bằng ven biển kết nối dãy núi tuyết Tengan (Mt. Coronet) hùng vĩ, cái nôi của văn hóa Trình Diễn Pokémon Contest và khảo cổ thần thoại.\n3. Đại Khu Hợp Chúng — Ca Lặc (Unova–Galar): Khu vực công nghiệp hiện đại bậc nhất với các sân vận động khổng lồ truyền hình trực tiếp như giải đấu chuyên nghiệp.\n4. Đại Khu Tạp Lạc — Phạ Đức Á (Kalos–Paldea): Vùng đất nghệ thuật, thời trang, ẩm thực và các Đại học Pokémon danh tiếng nhất thế giới, bao quanh Hố Lớn Area Zero bí ẩn.\n5. Đại Khu Quần Đảo A Lạp (Alola): Quần đảo nhiệt đới phía Nam gồm 4 đảo lớn (Melemele, Akala, Ula'ula, Poni) và đảo nhân tạo Aether Paradise, nổi tiếng với các khu bảo tồn sinh thái và Thử Thách Đảo.",
    "enabled": true,
    "constant": false,
    "order": 95
  },
  {
    "id": "pokemon_builtin_2",
    "name": "[Giáo Dục] Hệ Thống Trường Huấn Luyện & Đại Học Pokémon",
    "keywords": [
      "học viện",
      "đại học",
      "trường",
      "sinh viên",
      "học sinh",
      "giáo sư",
      "ký túc xá",
      "nhập học",
      "thi tuyển",
      "treasure hunt",
      "uva",
      "naranja",
      "blueberry",
      "celadon",
      "jubilife"
    ],
    "content": "[Hệ Thống Giáo Dục & Đại Học Pokémon]\n1. Trường Huấn Luyện Sơ Cấp & Trung Học (Trainer's School): Dành cho thiếu niên 11–17 tuổi học kiến thức nền về 18 hệ, chăm sóc Pokémon, luật thi đấu cơ bản và chuẩn bị kỳ thi tuyển sinh Đại học hoặc đăng ký lấy Thẻ Huấn Luyện Viên chính thức.\n2. Hệ Thống Các Đại Học Pokémon Trọng Điểm (Dành cho sinh viên 18+ hoặc thiên tài đặc cách): Có tín chỉ học phần, ký túc xá, câu lạc bộ chiến đấu, hội sinh viên, thực tập tại phòng thí nghiệm của các Giáo sư và giải đấu Vô Địch Học Viện.",
    "enabled": true,
    "constant": false,
    "order": 92
  },
  {
    "id": "pokemon_builtin_3",
    "name": "[Hệ Thống] Cấp Bậc Thẻ Liên Đoàn, Hội Quán & Đa Nghề Nghiệp",
    "keywords": [
      "cấp bậc",
      "thẻ liên đoàn",
      "trainer id",
      "nghề nghiệp",
      "nhà nghiên cứu",
      "breeder",
      "nhân giống",
      "ranger",
      "kiểm lâm",
      "hội quán",
      "gym",
      "huy hiệu",
      "tứ thiên vương",
      "quán quân"
    ],
    "content": "[Hệ Thống Thẻ Liên Đoàn, Hội Quán & Đa Nghề Nghiệp]\n1. Phân cấp Thẻ Huấn Luyện Viên Liên Đoàn (Trainer ID Card — Mã màu nhận diện):\n- Tân Binh / Học Viên (Thẻ Xanh Nhạt): Mới sở hữu 1–2 Pokémon, đang tích lũy kinh nghiệm hoặc theo học tại trường.\n- Huấn Luyện Viên Chính Thức (Thẻ Xanh Lam): Được phép khiêu chiến Hội Quán (Gym) trên toàn đại lục và tham gia các giải đấu khu vực.\n- Huấn Luyện Viên Tinh Anh / Ace Trainer (Thẻ Đồng): Sở hữu từ 4–8 Huy Hiệu Hội Quán, trình độ chiến thuật cao.\n- Chủ Hội Quán / Gym Leader (Thẻ Đỏ): Tinh thông một hệ chuyên biệt, trấn giữ Hội Quán tại các thành phố lớn và trao Huy Hiệu.\n- Tứ Thiên Vương / Elite Four (Thẻ Bạc) & Quán Quân / Champion (Thẻ Vàng): Đỉnh cao quyền lực và thực lực của Liên Đoàn Pokémon.\n\n2. Hệ thống Nghề nghiệp mở rộng (Có thể chọn làm nghề chính hoặc kiêm nhiệm): Nhà Nghiên Cứu (Tím Oải Hương), Nhà Nhân Giống Breeder (Xanh Lá), Kiểm Lâm Ranger (Trắng), Điều Phối Viên Coordinator, Y Tá / Bác Sĩ Pokémon (Hồng), Thợ Rèn Bóng Poké Ball (Apricorn Crafter).",
    "enabled": true,
    "constant": false,
    "order": 92
  },
  {
    "id": "pokemon_builtin_4",
    "name": "[Hoạt Động] Đấu Trường Trình Diễn (Pokémon Contest)",
    "keywords": [
      "contest",
      "trình diễn",
      "điều phối viên",
      "coordinator",
      "ruy băng",
      "ribbon",
      "lễ hội lớn",
      "grand festival",
      "appeal"
    ],
    "content": "[Hệ Thống Đấu Trường Trình Diễn · Pokémon Contest]\n1. Thể thức thi đấu gồm 2 vòng:\n- Vòng 1 — Trình Diễn Kỹ Năng (Appeal Round): Kết hợp chiêu thức để tạo hiệu ứng thị giác mãn nhãn, phô diễn vẻ đẹp, sự ngầu, dễ thương, thông minh hoặc mạnh mẽ của Pokémon.\n- Vòng 2 — Đấu Trình Diễn (Contest Battle): Thi đấu đối kháng 1v1 hoặc 2v2 trong 5 phút; điểm số bị trừ mạnh khi chiêu thức bị hóa giải đẹp mắt hoặc Pokémon mất phong thái.\n2. Phần thưởng & Danh hiệu: Giành Ruy Băng (Contest Ribbon) của từng thành phố; đủ 5 Ruy Băng dự Lễ Hội Lớn (Grand Festival) tranh danh hiệu Điều Phối Viên Hàng Đầu (Top Coordinator).",
    "enabled": true,
    "constant": false,
    "order": 88
  },
  {
    "id": "pokemon_builtin_5",
    "name": "[Đời Sống] Câu Cá, Làm Thêm & Sinh Hoạt Thường Nhật",
    "keywords": [
      "câu cá",
      "fishing",
      "cần câu",
      "mồi câu",
      "công việc",
      "làm thêm",
      "đời sống",
      "pokéblock",
      "poffin",
      "sandwich",
      "berry",
      "khai khoáng",
      "hóa thạch",
      "day care"
    ],
    "content": "[Hoạt Động Câu Cá & Công Việc Đời Sống Hàng Ngày]\n1. Hệ thống Câu Cá (Fishing): Cần câu 3 cấp (Old Rod, Good Rod, Super Rod), dùng quả Berry làm mồi nhử tại sông hồ, bờ biển, hang ngầm hoặc dự Giải Đấu Câu Cá cuối tuần bắt Pokémon hệ Nước hiếm hoặc vớt vật phẩm quý.\n2. Công việc làm thêm & đời sống thường nhật kiếm tiền `₽ Pokédollar`: Trang trại Moomoo / Nhà Giữ Trẻ Pokémon (Day Care), Quán cà phê / Nhà hàng làm bánh Poffin, Pokéblock hoặc Sandwich, Hái quả Berry & Chế tác dược phẩm, Khai khoáng Đá Tiến Hóa & Phục chế Hóa thạch, Giao hàng tốc hành & Biểu diễn đường phố.",
    "enabled": true,
    "constant": false,
    "order": 88
  },
  {
    "id": "pokemon_builtin_6",
    "name": "[Chiến Đấu] Quy Tắc Đấu Trường, Tiến Hóa Đặc Biệt & Năng Lực Aura",
    "keywords": [
      "chiến đấu",
      "battle",
      "mega",
      "z-move",
      "dynamax",
      "terastal",
      "tinh thể hóa",
      "aura",
      "tâm linh",
      "reaper",
      "sinh tử",
      "khắc hệ"
    ],
    "content": "[Quy Tắc Chiến Đấu, Cơ Chế Tiến Hóa Đặc Biệt & Năng Lực Aura]\n1. Hai loại hình chiến đấu: Trận Đấu Tiêu Chuẩn Liên Đoàn (Sanctioned Battle — có trọng tài, cấm tấn công trực tiếp vào Huấn luyện viên) và Trận Chiến Hoang Dã / Sinh Tử (Reaper Battle — vùng hoang dã nguy hiểm hoặc đụng độ băng nhóm tội phạm, sát thương thật).\n2. Tứ Đại Cơ Chế Sức Mạnh Đặc Biệt (Mỗi trận chỉ kích hoạt 1 lần): Tiến Hóa Mega (Key Stone + Mega Stone), Tuyệt Kỹ Z (Z-Ring + Pha Lê Z), Khổng Lồ Hóa (Dynamax / Gigantamax tại sân vận động/điểm năng lượng), Tinh Thể Hóa (Terastallize bằng Ngọc Tera đổi hệ & tăng STAB).\n3. Năng Lực Aura & Tâm Linh Bẩm Sinh Của Con Người (Hiếm gặp): Empath, Telepath, Piercer, Asclepius, hoặc Aura Guardian / Aesith.",
    "enabled": true,
    "constant": false,
    "order": 90
  },
  {
    "id": "pokemon_builtin_7",
    "name": "[Thế Lực] Các Tổ Chức Ngầm, Cảnh Sát Quốc Tế & Khu Vực Bí Ẩn",
    "keywords": [
      "tội phạm",
      "team rocket",
      "team skull",
      "team star",
      "aether",
      "interpol",
      "cảnh sát quốc tế",
      "huyền thoại",
      "area zero",
      "nghịch lý",
      "paradox"
    ],
    "content": "[Các Thế Lực, Tổ Chức & Khu Vực Bí Ẩn Trên Đại Lục]\n1. Cảnh Sát Quốc Tế (Interpol): Đứng đầu là Looker và Anabel, điều tra tội phạm buôn lậu Pokémon, đánh cắp công nghệ và dị thường không gian.\n2. Tổ Chức Ngầm: Băng Hỏa Tiễn Team Rocket (Giovanni), Quỹ Aether (Lusamine — nghiên cứu Ultra Wormhole & Ultra Beast), Team Skull (Guzma) và Team Star.\n3. Vùng Đất Bí Ẩn: Hố Lớn Area Zero (tinh thể Terastal & Pokémon Nghịch Lý Paradox từ quá khứ/tương lai) và Đỉnh Thiên Quan Spear Pillar / Mount Coronet.",
    "enabled": true,
    "constant": false,
    "order": 85
  },
  {
    "id": "pokemon_builtin_8",
    "name": "[Đô Thị Quan Đông] Các Thành Phố & Thị Trấn Tiêu Biểu Khu Quan Đông",
    "keywords": [
      "pallet",
      "viridian",
      "pewter",
      "cerulean",
      "saffron",
      "celadon",
      "vermilion",
      "lavender"
    ],
    "content": "[Đô Thị & Tuyến Đường · Đại Khu Quan Đông (Kanto)]\n- Thị trấn Pallet: Quê hương yên bình bên bờ biển phía Nam, nơi đặt Viện Nghiên Cứu của Giáo sư Samuel Oak, điểm xuất phát quen thuộc của nhiều tân binh.\n- Thành phố Viridian & Rừng Viridian: Cửa ngõ phía Bắc Pallet, rừng rậm rợp bóng cây với nhiều Pokémon hệ Côn trùng, hệ Cỏ, Pikachu và các Huấn luyện viên trẻ mới ra khơi.\n- Thành phố Pewter & Núi Đá Mt. Moon: Nơi đặt Hội Quán hệ Đá (Flint / Brock) và dãy núi đá giàu hóa thạch cổ đại (Helix Fossil, Dome Fossil, Old Amber) cùng Moon Stone.\n- Thành phố Cerulean: Thành phố ven biển xinh đẹp với cây cầu Ngọc Bích, Hội Quán hệ Nước (Daisy / Misty) và các điểm câu cá ven sông.\n- Thành phố Saffron: Siêu đô thị sầm uất bậc nhất Quan Đông, trung tâm giao thông đường sắt từ trường, Silph Co., Hội Quán hệ Tâm Linh (Sabrina) và Võ Đường Karate.\n- Thành phố Celadon: Đô thị thương mại & giải trí lớn, nổi tiếng với Trung tâm Thương mại 6 tầng, Sòng bài/Khu giải trí, Đại học Celadon và Hội Quán hệ Cỏ (Erika).\n- Thành phố Vermilion & Thị trấn Lavender: Vermilion là hải cảng quốc tế nơi tàu du lịch cập bến và có Hội Quán hệ Điện (Lt. Surge); Lavender là thị trấn cổ tĩnh mịch ven vách núi nổi tiếng với Tháp tưởng niệm Pokémon hệ Ma.",
    "enabled": true,
    "constant": false,
    "order": 82
  },
  {
    "id": "pokemon_builtin_9",
    "name": "[Đô Thị Thành Đô] Các Thành Phố & Thị Trấn Tiêu Biểu Khu Thành Đô",
    "keywords": [
      "new bark",
      "cherrygrove",
      "violet",
      "azalea",
      "goldenrod",
      "ecruteak",
      "olivine",
      "cianwood",
      "mahogany",
      "blackthorn",
      "indigo plateau"
    ],
    "content": "[Đô Thị & Tuyến Đường · Đại Khu Thành Đô (Johto)]\n- Thị trấn New Bark & Thành phố Cherrygrove: Điểm khởi đầu ven biển phía Đông Thành Đô, nơi đặt phòng thí nghiệm của Giáo sư Elm chuyên nghiên cứu trứng Pokémon và di truyền.\n- Thành phố Violet & Tháp Sprout: Thành phố cổ kính với Tháp Sprout đung đưa theo nhịp bước của Bellsprout, Hang Union và Hội Quán hệ Bay (Falkner).\n- Thị trấn Azalea & Rừng Ilex: Nổi tiếng với nghề rèn bóng Poké Ball từ quả Apricorn, Đền thờ Celebi trong rừng Ilex sâu thẳm và Hội Quán hệ Côn trùng (Bugsy).\n- Thành phố Goldenrod: Thủ phủ kinh tế & truyền thông sôi động nhất Thành Đô với Tháp Đài Phát Thanh, Trung tâm Thương mại lớn, Đường Hầm Ngầm nhộn nhịp, Công viên Quốc gia (nơi tổ chức Hội Thi Bắt Pokémon hệ Côn trùng) và Hội Quán hệ Thường (Whitney).\n- Thành phố Ecruteak: Cố đô đậm chất kiến trúc truyền thống với Tháp Chuông (Bell Tower) và Tháp Tro Tàn (Burned Tower) gắn liền huyền thoại Ho-Oh và bộ ba Raikou, Entei, Suicune, cùng Hội Quán hệ Ma (Morty).\n- Thành phố Olivine, Cianwood & Mahogany: Olivine là thành phố cảng có ngọn hải đăng rực sáng và Hội Quán hệ Thép (Jasmine); vượt biển tới Cianwood có Hội Quán hệ Giác Đấu (Chuck); phía Bắc là Mahogany (Hội Quán hệ Băng Pryce) gần Hồ Phẫn Nộ (Lake of Rage).\n- Thành phố Blackthorn & Hang Rồng: Thánh địa của gia tộc nuôi rồng Blackthorn, nơi đặt Hang Rồng thiêng liêng và Hội Quán hệ Rồng (Clair) — cửa ải cuối cùng trước Cao Nguyên Indigo (Indigo Plateau), nơi tổ chức Giải Liên Đoàn & Tứ Thiên Vương.",
    "enabled": true,
    "constant": false,
    "order": 82
  },
  {
    "id": "pokemon_builtin_10",
    "name": "[Đô Thị Phong Duyên – Thần Áo] Các Thành Phố Trọng Điểm Vùng Biển & Núi Tuyết",
    "keywords": [
      "littleroot",
      "slateport",
      "lilycove",
      "fortree",
      "sootopolis",
      "jubilife",
      "hearthome",
      "canalave",
      "celestic",
      "snowpoint",
      "núi tengan",
      "mount coronet"
    ],
    "content": "[Đô Thị & Danh Thắng · Đại Khu Phong Duyên – Thần Áo (Hoenn–Sinnoh)]\n- Littleroot, Slateport & Lilycove: Vùng duyên hải nắng ấm; Slateport có hải cảng sầm uất, Bảo tàng Hàng hải và Nhà hát Contest lớn; Lilycove sở hữu Bảo tàng Mỹ thuật, Trung tâm Thương mại ven biển và Đấu trường Trình Diễn cao cấp.\n- Fortree & Sootopolis: Fortree là thị trấn độc đáo xây dựng trên những tán cây cổ thụ khổng lồ giữa rừng mưa; Sootopolis nằm gọn trong miệng núi lửa ngập nước, bao quanh bởi vách đá dựng đứng.\n- Jubilife, Hearthome & Canalave: Jubilife là trung tâm công nghệ – khảo sát với Học viện Đào tạo & Công ty Pokétch; Hearthome là kinh đô của **Pokémon Contest** và các lễ hội trình diễn sôi động; Canalave là thành phố cảng cổ có Thư viện Lịch sử lưu giữ truyền thuyết về sự hình thành đại lục.\n- Celestic, Snowpoint & Dãy Núi Tengan (Mt. Coronet): Celestic là thị trấn cổ trên cao nguyên lưu giữ di tích thần thoại; Snowpoint là thành phố cảng băng tuyết phía Bắc với đền thờ cổ; dãy núi Tengan chia đôi vùng đất, dẫn lên Đỉnh Thiên Quan linh thiêng.",
    "enabled": true,
    "constant": false,
    "order": 82
  },
  {
    "id": "pokemon_builtin_11",
    "name": "[Đô Thị Hợp Chúng – Ca Lặc] Siêu Đô Thị Công Nghiệp & Đấu Trường Thể Thao",
    "keywords": [
      "nuvema",
      "castelia",
      "nimbasa",
      "opelucid",
      "motostoke",
      "hammerlocke",
      "wyndon",
      "sân vận động"
    ],
    "content": "[Đô Thị & Đấu Trường · Đại Khu Hợp Chúng – Ca Lặc (Unova–Galar)]\n- Nuvema & Castelia: Nuvema là thị trấn ven biển khởi đầu; Castelia là siêu đô thị cảng với những tòa nhà chọc trời kính thép, khu phố nghệ thuật, bến phà náo nhiệt và các quán cà phê/nhà hàng nhộn nhịp.\n- Nimbasa & Opelucid: Nimbasa là thủ phủ giải trí, công viên vui chơi, nhà hát biểu diễn, đấu trường âm nhạc – thể thao và hệ thống tàu điện ngầm kết nối các tuyến đấu luyện; Opelucid mang đậm dấu ấn lịch sử cổ đại và hiện đại giao thoa.\n- Motostoke, Hammerlocke & Wyndon: Khu vực các **Sân Vận Động Liên Đoàn Khổng Lồ** nơi mỗi trận đấu Hội Quán hay Giải Vô Địch đều thu hút hàng vạn khán giả cổ vũ trực tiếp; Wyndon là đại đô thị hiện đại bậc nhất nơi diễn ra Giải Vô Địch Toàn Đại Lục.",
    "enabled": true,
    "constant": false,
    "order": 82
  },
  {
    "id": "pokemon_builtin_12",
    "name": "[Đô Thị Tạp Lạc – Phạ Đức Á] Kinh Đô Nghệ Thuật, Thời Trang & Đại Học",
    "keywords": [
      "lumiose",
      "shalour",
      "mesagoza",
      "artazon",
      "levincia",
      "cascarrafa",
      "medali",
      "montenevera",
      "porto marinada"
    ],
    "content": "[Đô Thị & Danh Thắng · Đại Khu Tạp Lạc – Phạ Đức Á (Kalos–Paldea)]\n- Lumiose & Shalour: Lumiose là kinh đô ánh sáng, thời trang và ẩm thực với Tháp Prism ở trung tâm, các đại lộ lát đá, tiệm thời trang cao cấp và quán cà phê đường phố; Shalour là thành phố ven biển có Tháp Tinh Thông nơi lưu giữ bí mật về Tiến Hóa Mega.\n- Mesagoza: Thành phố trung tâm sầm uất nhất, nơi tọa lạc **Đại học Uva / Naranja**, quảng trường lớn, các sân đấu ngoài trời và khu phố mua sắm/ẩm thực tấp nập.\n- Artazon, Levincia, Cascarrafa, Medali & Montenevera: Artazon là thị trấn hoa và điêu khắc nghệ thuật; Levincia là thành phố hiện đại rực rỡ ánh đèn, nổi tiếng với livestream và truyền thông giải trí; Cascarrafa là thành phố nước nhiều tầng bậc nối liền sa mạc Asado và khu chợ đấu giá Porto Marinada; Medali nổi tiếng với ẩm thực & các quán ăn bình dân; Montenevera nằm trên núi tuyết Glaseado lạnh giá với không khí lễ hội âm nhạc.",
    "enabled": true,
    "constant": false,
    "order": 82
  },
  {
    "id": "pokemon_builtin_13",
    "name": "[Đô Thị Quần Đảo A Lạp] Quần Đảo Nhiệt Đới, Khu Nghỉ Dưỡng & Bảo Tồn",
    "keywords": [
      "melemele",
      "akala",
      "ula'ula",
      "poni",
      "hau'oli",
      "heahea",
      "malie",
      "konikoni",
      "aether paradise"
    ],
    "content": "[Quần Đảo & Điểm Đến · Đại Khu Quần Đảo A Lạp (Alola)]\n- Đảo Melemele (Hau'oli City, Iki Town): Hau'oli là thành phố lớn nhộn nhịp với khu thương mại, tiệm bánh Malasada, cửa hàng trang phục và bến du thuyền; Iki Town giữ gìn lễ hội truyền thống.\n- Đảo Akala (Heahea City, Paniola Town, Konikoni City): Nổi tiếng với các khu nghỉ dưỡng sang trọng, trang trại chăn nuôi Moomoo / Tauros / Miltank, rừng mưa nhiệt đới và công viên núi lửa.\n- Đảo Ula'ula & Poni (Malie City, Seafolk Village, Battle Tree): Malie mang nét kiến trúc phương Đông thanh bình; làng biển Seafolk là cộng đồng sống trên những con thuyền gỗ; Battle Tree là nơi quy tụ các cao thủ chiến đấu hàng đầu.\n- Aether Paradise: Đảo nhân tạo hiện đại nằm giữa vùng biển, trung tâm nghiên cứu và bảo tồn sinh thái Pokémon.",
    "enabled": true,
    "constant": false,
    "order": 82
  },
  {
    "id": "pokemon_builtin_14",
    "name": "[Đại Học] Đại Học Uva / Naranja (Mesagoza)",
    "keywords": [
      "đại học uva",
      "đại học naranja",
      "mesagoza academy",
      "khoa chiến đấu",
      "khoa sinh học",
      "ký túc xá sinh viên"
    ],
    "content": "[Đại Học Pokémon · Đại Học Uva / Naranja (Mesagoza)]\n- Ngôi trường lâu đời với hai truyền thống song hành (Uva sắc tím cổ kính & Naranja sắc cam nhiệt huyết), đào tạo đa độ tuổi từ tân binh đến sinh viên chuyên sâu.\n- Cơ sở vật chất: Sảnh chính, giảng đường, phòng thí nghiệm sinh học Pokémon, phòng mỹ thuật, phòng gia chính, ký túc xá sinh viên, căng tin, cửa hàng học cụ và sân đấu thực hành.\n- Chương trình 'Săn Tìm Kho Báu (Treasure Hunt)': Sinh viên được tự do rời trường đi thực địa khắp đại lục, tự chọn con đường rèn luyện (chinh phục Hội Quán, nghiên cứu sinh thái & thảo dược hiếm, hoặc giải quyết các sự vụ học đường/xã hội) rồi quay về báo cáo thành quả.",
    "enabled": true,
    "constant": false,
    "order": 80
  },
  {
    "id": "pokemon_builtin_15",
    "name": "[Đại Học] Học Viện Blueberry, Đại Học Celadon & Các Cơ Sở Khác",
    "keywords": [
      "học viện blueberry",
      "terarium",
      "đại học celadon",
      "học viện jubilife",
      "đại học lumiose",
      "liên trường"
    ],
    "content": "[Hệ Thống Đại Học & Học Viện Chuyên Ngành Khác]\n- Học viện Blueberry: Nổi tiếng với khu sinh thái nhân tạo dưới đáy biển (Terarium) chia 4 khu khí hậu (Thảo nguyên, Duyên hải, Núi đá, Băng tuyết) quy tụ nhiều loài Pokémon từ khắp các vùng, đặc biệt chú trọng chiến thuật Đấu Đôi (Double Battle) và điểm thưởng BP.\n- Đại học Celadon & Đại học Lumiose: Chuyên đào tạo về sinh thái thực vật/thời trang/thiết kế, dược phẩm Pokémon, chiến thuật thi đấu và nghiên cứu tiến hóa.\n- Học viện Jubilife: Đào tạo chuyên sâu về khảo sát địa hình, lập bản đồ Pokédex, công nghệ thiết bị hỗ trợ Huấn luyện viên và phối hợp cùng các nhà nghiên cứu.",
    "enabled": true,
    "constant": false,
    "order": 80
  },
  {
    "id": "pokemon_builtin_16",
    "name": "[Nhân Vật] Các Giáo Sư Pokémon Danh Tiếng Trên Đại Lục",
    "keywords": [
      "giáo sư oak",
      "giáo sư elm",
      "giáo sư birch",
      "giáo sư rowan",
      "giáo sư juniper",
      "giáo sư sycamore",
      "giáo sư kukui",
      "giáo sư laventon",
      "jacq",
      "clavell"
    ],
    "content": "[Các Giáo Sư Pokémon Trọng Điểm]\n- Giáo sư Samuel Oak (Pallet): Chuyên gia hàng đầu về mối quan hệ giữa con người và Pokémon, luôn tận tâm hướng dẫn tân binh.\n- Giáo sư Elm (New Bark) & Giáo sư Birch (Littleroot): Chuyên sâu về di truyền/trứng Pokémon và hệ sinh thái môi trường sống tự nhiên.\n- Giáo sư Rowan (Sinnoh) & Giáo sư Juniper (Unova): Nghiên cứu sâu về cơ chế tiến hóa và nguồn gốc huyền thoại của Pokémon.\n- Giáo sư Sycamore (Kalos) & Giáo sư Kukui (Alola): Nổi tiếng với nghiên cứu Tiến Hóa Mega, hiện tượng Aura và nghiên cứu chiêu thức/đấu trường Liên Đoàn.\n- Thầy Jacq & Hiệu trưởng Clavell (Đại học Uva/Naranja): Thầy Jacq phụ trách sinh học & ứng dụng Pokédex với phong cách thân thiện, hay pha trò; Hiệu trưởng Clavell nghiêm khắc mà nhân hậu, luôn sát cánh cùng học sinh/sinh viên.",
    "enabled": true,
    "constant": false,
    "order": 78
  },
  {
    "id": "pokemon_builtin_17",
    "name": "[Nhân Vật] Các Quán Quân, Huyền Thoại & Kỳ Phùng Địch Thủ",
    "keywords": [
      "cynthia",
      "lance",
      "red",
      "blue",
      "steven",
      "leon",
      "nemona",
      "geeta",
      "quán quân"
    ],
    "content": "[Các Quán Quân & Cao Thủ Đỉnh Cao Trên Đại Lục]\n- Cynthia: Quán quân lịch lãm và uyên bác, đam mê lịch sử – thần thoại cổ đại và các trận đấu đỉnh cao với đội hình sát thủ (nổi bật với Garchomp, Milotic, Lucario, Togekiss, Spiritomb, Roserade).\n- Lance: Cao thủ hệ Rồng danh tiếng với áo choàng đen và đội hình Rồng/Bay uy quyền (nổi bật với Dragonite).\n- Red & Blue: Những thiên tài chiến đấu trẻ tuổi bước ra từ các hành trình huyền thoại, luôn sẵn sàng thử thách những Huấn luyện viên có ý chí mạnh mẽ.\n- Leon & Geeta: Những nhà vô địch và lãnh đạo giải đấu tầm cỡ đại lục, luôn tìm kiếm thế hệ kế thừa xuất sắc.\n- Nemona: Thiên tài chiến đấu sôi nổi, nhiệt huyết tột độ mỗi khi nhắc tới Pokémon Battle, luôn mong muốn có những trận so tài sòng phẳng và thú vị.",
    "enabled": true,
    "constant": false,
    "order": 78
  },
  {
    "id": "pokemon_builtin_18",
    "name": "[Nhân Vật] Dàn Tứ Thiên Vương, Chủ Hội Quán & Bạn Đồng Hành Tiêu Biểu",
    "keywords": [
      "rika",
      "poppy",
      "hassel",
      "larry",
      "iono",
      "tulip",
      "katy",
      "brassius",
      "kofu",
      "grusha",
      "dendra",
      "arven",
      "penny"
    ],
    "content": "[Dàn Nhân Vật Tiêu Biểu & Đồng Hành]\n- Larry: Nhân viên văn phòng/doanh nhân luôn trong trạng thái kiệt sức vì làm việc quá tải, vẻ mặt mệt mỏi uể oải nhưng lại cực kỳ tinh nhuệ và ăn rất khỏe.\n- Iono: Thủ lĩnh Hội Quán hệ Điện mang phong cách streamer/ngôi sao mạng xã hội năng động, nói chuyện rộn ràng và luôn đặt sự sôi động của khán giả lên hàng đầu.\n- Tulip & Ryme: Tulip là Chủ Hội Quán hệ Tâm Linh thanh lịch, chú trọng thần thái và sự tự tin; Ryme kết hợp phong cách âm nhạc sôi động vào các trận đấu đôi.\n- Rika, Poppy & Hassel: Các thành viên Tứ Thiên Vương với cá tính riêng biệt — Rika thoải mái, phóng khoáng; Poppy nhỏ nhắn nhưng tự tin mạnh mẽ; Hassel lãng mạn, giàu cảm xúc nghệ thuật.\n- Arven & Penny: Arven giỏi nấu nướng và đi tìm thảo dược hiếm Herba Mystica để chăm sóc bạn đồng hành; Penny am hiểu sâu về công nghệ, máy móc và mạng lưới thông tin.",
    "enabled": true,
    "constant": false,
    "order": 76
  },
  {
    "id": "pokemon_builtin_19",
    "name": "[Hạ Tầng] Trung Tâm Pokémon, Cửa Hàng & Vật Phẩm Hành Trang",
    "keywords": [
      "trung tâm pokemon",
      "poké mart",
      "túi đồ",
      "poké ball",
      "great ball",
      "ultra ball",
      "potion",
      "đá tiến hóa",
      "evolution stone"
    ],
    "content": "[Trung Tâm Pokémon, Poké Mart & Vật Phẩm]\n- Trung tâm Pokémon: Có mặt ở hầu hết các thị trấn, thành phố và trạm dừng chân trên tuyến đường — hỗ trợ hồi phục miễn phí HP/PP/trạng thái cho đội hình Pokémon, kết nối Máy tính Kho PC (Pokémon Storage System) để đổi Pokémon và cung cấp quầy vật phẩm/máy kỹ năng.\n- Các loại Bóng Thu Phục: Poké Ball tiêu chuẩn, Great Ball, Ultra Ball, Quick Ball, Dusk Ball, Net Ball, Dive Ball, Luxury Ball, Premier Ball và các bóng rèn từ quả Apricorn.\n- Vật phẩm hỗ trợ & Tiến hóa: Potion / Super Potion / Hyper Potion / Full Restore, Revive, các loại Đá Tiến Hóa (Fire, Water, Thunder, Leaf, Moon, Sun, Shiny, Dusk, Dawn, Ice Stone), Đá Mega, Pha Lê Z, Ngọc Tera và các loại quả Berry.",
    "enabled": true,
    "constant": false,
    "order": 75
  },
  {
    "id": "pokemon_builtin_20",
    "name": "[Cơ Chế] Mối Dây Liên Kết Huấn Luyện Viên — Pokémon & Trạng Thái Đồng Bộ",
    "keywords": [
      "mối dây liên kết",
      "trainer bond",
      "transcendence",
      "đồng bộ",
      "thân thiết",
      "friendship",
      "tiến hóa thân thiết"
    ],
    "content": "[Mối Dây Liên Kết Huấn Luyện Viên & Pokémon]\n- Sự tin tưởng, thấu hiểu và gắn bó lâu ngày giúp Pokémon phản ứng nhanh nhạy, vượt qua giới hạn trong nghịch cảnh và kích hoạt các hình thức tiến hóa đặc biệt dựa trên độ thân thiết (Friendship).\n- Ở tầng sâu hơn (Transcendence / Đồng bộ cảm xúc & Aura), Huấn luyện viên và Pokémon có thể chia sẻ góc nhìn, nhịp điệu chiến đấu và ý chí, nhưng đòi hỏi sự tỉnh táo và thể lực/tinh thần vững vàng để không bị quá tải.",
    "enabled": true,
    "constant": false,
    "order": 75
  },
  {
    "id": "pokemon_builtin_21",
    "name": "[Văn Hóa] Giao Tiếp Giữa Người Và Pokémon",
    "keywords": [
      "ngôn ngữ pokemon",
      "wild tongue",
      "tiếng lòng",
      "giao tiếp",
      "thấu hiểu"
    ],
    "content": "[Ngôn Ngữ & Giao Tiếp Giữa Người Và Pokémon]\n- Pokémon hoang dã và Pokémon nuôi dưỡng giao tiếp qua âm điệu tiếng kêu, cử chỉ cơ thể, ánh mắt, biểu cảm và luồng cảm xúc/Aura.\n- Những Huấn luyện viên gắn bó lâu năm hoặc sở hữu thiên phú tâm linh/đồng cảm (Empath, Telepath) có thể nắm bắt ý định và tâm trạng của Pokémon tinh tế hơn người thường mà không cần lời nói.",
    "enabled": true,
    "constant": false,
    "order": 72
  },
  {
    "id": "pokemon_builtin_22",
    "name": "[Sức Mạnh] Chi Tiết Cơ Chế Tiến Hóa Mega",
    "keywords": [
      "tiến hóa mega",
      "mega evolution",
      "mega stone",
      "key stone",
      "tháp tinh thông"
    ],
    "content": "[Cơ Chế Tiến Hóa Mega (Mega Evolution)]\n- Chỉ áp dụng cho một số loài Pokémon nhất định khi có sự cộng hưởng giữa Đá Chìa Khóa (Key Stone) của Huấn luyện viên và Đá Mega chuyên biệt của Pokémon đó.\n- Biến đổi ngoại hình, nâng mạnh tổng chỉ số chiến đấu (có thể thay đổi cả hệ phụ) và đôi khi đổi Đặc tính (Ability) trong suốt thời gian trận đấu; mỗi đội hình chỉ có thể kích hoạt 1 lần Tiến Hóa Mega mỗi trận.",
    "enabled": true,
    "constant": false,
    "order": 72
  },
  {
    "id": "pokemon_builtin_23",
    "name": "[Sức Mạnh] Chi Tiết Cơ Chế Tuyệt Kỹ Z (Z-Moves)",
    "keywords": [
      "tuyệt kỹ z",
      "z-move",
      "z-ring",
      "pha lê z",
      "z-crystal",
      "thử thách đảo"
    ],
    "content": "[Cơ Chế Tuyệt Kỹ Z (Z-Moves)]\n- Bắt nguồn từ truyền thống Quần đảo A Lạp; yêu cầu Huấn luyện viên đeo Vòng Z (Z-Ring / Z-Power Ring) và Pokémon cầm Pha Lê Z (Z-Crystal) đúng hệ với chiêu thức đang sở hữu.\n- Khi Huấn luyện viên và Pokémon đồng điệu ý chí và thực hiện đúng tư thế dẫn năng lượng, chiêu thức gốc sẽ thăng hoa thành Tuyệt Kỹ Z có uy lực bùng nổ (mỗi trận đấu chỉ dùng được 1 lần).",
    "enabled": true,
    "constant": false,
    "order": 72
  },
  {
    "id": "pokemon_builtin_24",
    "name": "[Sức Mạnh] Chi Tiết Cơ Chế Dynamax & Gigantamax",
    "keywords": [
      "dynamax",
      "gigantamax",
      "khổng lồ hóa",
      "max move",
      "g-max",
      "sân vận động"
    ],
    "content": "[Cơ Chế Khổng Lồ Hóa (Dynamax & Gigantamax)]\n- Kích hoạt tại các sân vận động hoặc điểm tập trung năng lượng đặc biệt; Pokémon phóng đại kích thước khổng lồ trong 3 lượt, tăng đáng kể HP tối đa và biến các đòn tấn công thành Max Move hoặc G-Max Move (với các cá thể có dạng Gigantamax đặc thù).",
    "enabled": true,
    "constant": false,
    "order": 72
  },
  {
    "id": "pokemon_builtin_25",
    "name": "[Sức Mạnh] Chi Tiết Cơ Chế Tinh Thể Hóa (Terastallization)",
    "keywords": [
      "terastallize",
      "terastal",
      "tinh thể hóa",
      "tera orb",
      "tera type",
      "tera blast"
    ],
    "content": "[Cơ Chế Tinh Thể Hóa (Terastallize)]\n- Sử dụng Ngọc Tera (Tera Orb) một lần mỗi trận để bao phủ Pokémon bằng lớp tinh thể lấp lánh đội vương miện hệ tương ứng.\n- Chuyển đổi hệ phòng thủ/tấn công của Pokémon sang Hệ Tera (Tera Type) đã định sẵn, đồng thời tăng cường sát thương cho các chiêu thức trùng với hệ gốc hoặc Hệ Tera.",
    "enabled": true,
    "constant": false,
    "order": 72
  },
  {
    "id": "pokemon_builtin_26",
    "name": "[Thiên Phú] Phân Loại Năng Lực Aura & Tâm Linh Bẩm Sinh",
    "keywords": [
      "aura",
      "empath",
      "telepath",
      "piercer",
      "aesith",
      "liminal",
      "asclepius",
      "oneiros",
      "sybil"
    ],
    "content": "[Phân Loại Năng Lực Aura & Tâm Linh Bẩm Sinh]\n- Nhóm Cảm Ứng & Tâm Linh: Empath (nhạy bén cảm xúc người & Pokémon), Telepath (truyền đạt ý nghĩ trong phạm vi nhất định), Oneiros (tương tác trong tầng mộng cảnh), Sybil (linh cảm/hồi tưởng mờ ảo).\n- Nhóm Khí & Đột Phá: Piercer (nhìn thấu ngụy trang/ảo ảnh & cảm nhận luồng khí), Liminal (ngưỡng tiềm năng ẩn giấu), Asclepius (hỗ trợ hồi phục thể chất nhẹ), Aesith (khả năng đồng bộ & điều tiết Aura hiếm gặp).",
    "enabled": true,
    "constant": false,
    "order": 70
  },
  {
    "id": "pokemon_builtin_27",
    "name": "[Bí Ẩn] Hố Lớn Area Zero & Các Loài Pokémon Nghịch Lý (Paradox)",
    "keywords": [
      "area zero",
      "hố lớn",
      "nghịch lý",
      "paradox",
      "zero lab",
      "terapagos",
      "koraidon",
      "miraidon"
    ],
    "content": "[Hố Lớn Area Zero & Pokémon Nghịch Lý (Paradox)]\n- Nằm sâu trong lòng miệng núi lửa khổng lồ ở trung tâm Đại Khu Tạp Lạc – Phạ Đức Á, khu vực bị kiểm soát nghiêm ngặt với 4 trạm nghiên cứu và Phòng Thí Nghiệm Zero.\n- Nơi xuất hiện tinh thể Terastal rực rỡ và các loài Pokémon Nghịch Lý (Paradox) mang đặc điểm hoang dã cổ đại hoặc cơ giới vị lai đầy uy lực.",
    "enabled": true,
    "constant": false,
    "order": 70
  },
  {
    "id": "pokemon_builtin_28",
    "name": "[Thần Thoại] Các Pokémon Huyền Thoại, Thần Thú & Truyền Thuyết",
    "keywords": [
      "huyền thoại",
      "legendary",
      "mythical",
      "arceus",
      "dialga",
      "palkia",
      "giratina",
      "rayquaza",
      "lugia",
      "ho-oh",
      "necrozma"
    ],
    "content": "[Pokémon Huyền Thoại & Truyền Thuyết Đại Lục]\n- Các thực thể mang sức mạnh thiên nhiên, thời gian, không gian, bầu trời, đại dương hoặc truyền thuyết cổ xưa (như Arceus, Dialga, Palkia, Giratina, Rayquaza, Lugia, Ho-Oh, bộ ba Thần Thú, bộ tứ Tai Họa, Solgaleo, Lunala, Necrozma...).\n- Hiếm khi xuất hiện một cách ngẫu nhiên thông thường; thường gắn liền với di tích cổ, thời tiết cực đoan, biến cố không gian hoặc hành trình dài kỳ và thử thách thực sự của người chơi.",
    "enabled": true,
    "constant": false,
    "order": 70
  },
  {
    "id": "pokemon_builtin_29",
    "name": "[Chi Tiết Đời Sống] Hệ Thống Câu Cá & Thủy Quái",
    "keywords": [
      "câu cá",
      "cần câu",
      "old rod",
      "good rod",
      "super rod",
      "hồ câu",
      "bờ biển",
      "giải câu cá"
    ],
    "content": "[Chi Tiết Hệ Thống Câu Cá]\n- Old Rod: Dễ câu gặp các loài phổ biến vùng nước nông như Magikarp, Poliwag, Goldeen, Tentacool, Finneon.\n- Good Rod: Tăng cơ hội gặp các loài tầm trung như Staryu, Horsea, Corphish, Chinchou, Shellder, Qwilfish.\n- Super Rod: Chuyên săn các loài hiếm hoặc mạnh ở vùng nước sâu/thác nước/ghềnh đá như Dratini, Dragonair, Feebas, Gyarados, Lapras, Milotic, Sharpedo.\n- Có thể kết hợp mồi Berry, chọn thời điểm sáng/chiều/đêm và tham gia các giải câu cá địa phương để nhận thưởng tiền `₽` hoặc vật phẩm hiếm.",
    "enabled": true,
    "constant": false,
    "order": 68
  },
  {
    "id": "pokemon_builtin_30",
    "name": "[Chi Tiết Đời Sống] Nghệ Thuật Trình Diễn Pokémon Contest",
    "keywords": [
      "contest",
      "trình diễn",
      "ruy băng",
      "beauty",
      "cool",
      "cute",
      "smart",
      "tough",
      "lễ hội lớn"
    ],
    "content": "[Chi Tiết Đấu Trường Trình Diễn · Pokémon Contest]\n- Năm phong cách trình diễn đặc trưng: Đẹp Lộng Lẫy (Beauty), Ngầu Lạnh Lùng (Cool), Đáng Yêu (Cute), Thông Minh Sắc Sảo (Smart) và Mạnh Mẽ (Tough).\n- Điều phối viên chú trọng sự hài hòa giữa nhịp điệu chỉêu thức, ánh sáng/hiệu ứng sân khấu, trang phục phối hợp và phong thái tự tin của Pokémon; giành Ruy Băng tại các thành phố để tiến tới Lễ Hội Lớn (Grand Festival).",
    "enabled": true,
    "constant": false,
    "order": 68
  },
  {
    "id": "pokemon_builtin_31",
    "name": "[Chi Tiết Đời Sống] Danh Sách Công Việc & Hoạt Động Kiếm Tiền Thường Nhật",
    "keywords": [
      "việc làm",
      "làm thêm",
      "quán cà phê",
      "trang trại",
      "nhà giữ trẻ",
      "hái berry",
      "khai khoáng",
      "hóa thạch",
      "giao hàng"
    ],
    "content": "[Công Việc & Hoạt Động Đời Sống Kiếm Tiền `₽`]\n- Làm thêm tại Quán cà phê / Tiệm bánh / Nhà hàng: Pha chế, phục vụ, chế biến món ăn tăng thể lực hoặc làm Pokéblock / Poffin / Sandwich.\n- Hỗ trợ Trang trại & Nhà Giữ Trẻ (Day Care): Chăm sóc Pokémon, vắt sữa Moomoo Milk, trông nom trứng Pokémon, tăng nhanh độ thân thiết.\n- Khai thác & Thương mại: Hái quả Berry theo mùa, đào khoáng/Đá tiến hóa/Hóa thạch, câu cá bán hải sản/ngọc trai, giao hàng nhanh liên tuyến đường hoặc biểu diễn đường phố.",
    "enabled": true,
    "constant": false,
    "order": 68
  },
  {
    "id": "pokemon_builtin_32",
    "name": "[Thế Lực Ngầm] Băng Hỏa Tiễn (Team Rocket)",
    "keywords": [
      "team rocket",
      "giovanni",
      "băng hỏa tiễn",
      "chợ đen",
      "buôn lậu pokemon"
    ],
    "content": "[Băng Hỏa Tiễn · Team Rocket]\n- Tổ chức tội phạm quy mô lớn hoạt động ngầm trên nhiều thành phố và tuyến đường, chuyên đánh cắp Pokémon quý hiếm, thao túng đường dây buôn lậu, khai thác tài nguyên trái phép và thực hiện các âm mưu tham vọng dưới sự chỉ huy của thủ lĩnh Giovanni.",
    "enabled": true,
    "constant": false,
    "order": 66
  },
  {
    "id": "pokemon_builtin_33",
    "name": "[Tổ Chức] Quỹ Aether & Hiện Tượng Siêu Không Gian (Ultra Space)",
    "keywords": [
      "quỹ aether",
      "aether foundation",
      "lusamine",
      "faba",
      "wicke",
      "ultra beast",
      "ultra wormhole"
    ],
    "content": "[Quỹ Aether & Lỗ Sâu Siêu Không Gian]\n- Tổ chức nghiên cứu và bảo tồn Pokémon quy mô lớn đặt trụ sở tại Aether Paradise, sở hữu nguồn lực khoa học hùng hậu nhưng luôn ẩn chứa những bí mật xoay quanh các Lỗ Sâu Siêu Không Gian (Ultra Wormhole) và sinh vật ngoài chiều không gian Ultra Beast.",
    "enabled": true,
    "constant": false,
    "order": 66
  },
  {
    "id": "pokemon_builtin_34",
    "name": "[Nhóm Thế Lực] Team Skull & Team Star",
    "keywords": [
      "team skull",
      "guzma",
      "plumeria",
      "team star",
      "giacomo",
      "mela",
      "atticus",
      "ortega",
      "eri"
    ],
    "content": "[Team Skull & Team Star]\n- Team Skull: Nhóm giang hồ đường phố cá tính mạnh do Guzma đứng đầu, nổi tiếng với phong cách ngông nghênh, các cuộc đụng độ gây rối trên tuyến đường và những bí mật nội bộ đằng sau vẻ ngoài bất cần.\n- Team Star: Liên minh các phân đội học sinh cá biệt (Fire, Dark, Poison, Fairy, Fighting) với những chiếc xe độ Starmobile đặc trưng và câu chuyện gắn kết đầy cá tính phía sau.",
    "enabled": true,
    "constant": false,
    "order": 66
  },
  {
    "id": "pokemon_builtin_35",
    "name": "[Chấp Pháp] Cảnh Sát Quốc Tế (Interpol)",
    "keywords": [
      "interpol",
      "cảnh sát quốc tế",
      "looker",
      "anabel",
      "điều tra",
      "truy nã"
    ],
    "content": "[Cảnh Sát Quốc Tế · Interpol]\n- Lực lượng điều tra đặc biệt hoạt động xuyên các đại khu nhằm triệt phá các tổ chức tội phạm nguy hiểm, bảo vệ Pokémon quý hiếm và xử lý các sự cố dị thường không gian hoặc vượt giới hạn thông thường.",
    "enabled": true,
    "constant": false,
    "order": 66
  },
  {
    "id": "pokemon_builtin_36",
    "name": "[Khởi Tạo] Quy Tắc Tùy Biến Gia Thế, Độ Tuổi & Điểm Xuất Phát",
    "keywords": [
      "gia thế",
      "xuất thân",
      "tuổi",
      "nhập học",
      "khởi đầu",
      "ngẫu nhiên",
      "hồ sơ nhân vật"
    ],
    "content": "[Khởi Tạo Hồ Sơ Nhân Vật Tự Do]\n- Người chơi có thể bắt đầu ở bất kỳ độ tuổi và giai đoạn nào (từ thiếu niên nhận Pokémon đầu tiên, học sinh trung học/sinh viên đại học Pokémon, cho tới Huấn luyện viên trẻ/nhà nghiên cứu/ngư phủ/chủ trang trại), với gia thế từ bình dân, trang trại/ngư nghiệp, trung lưu cho tới danh môn thế gia hoặc tập đoàn Liên Đoàn.\n- AI luôn tôn trọng tuyệt đối bối cảnh, độ tuổi, gia thế, thành phố xuất phát và Pokémon khởi đầu do người chơi chọn hoặc tự nhập, đồng thời cập nhật <mvu_state> chính xác sau mỗi lượt truyện.",
    "enabled": true,
    "constant": false,
    "order": 65
  },
  {
    "id": "pokemon_builtin_37",
    "name": "[Giao Diện MVU] Quy Tắc Hiển Thị Sprite 2D Cho Đội Hình, Kho PC & Pokédex",
    "keywords": [
      "sprite",
      "hình ảnh",
      "kho pc",
      "đội hình",
      "dexid",
      "bắt pokemon",
      "thu phục"
    ],
    "content": "[Quy Tắc Đồng Bộ Sprite 2D Trong MVU Máy Pokédex Rotom]\n- Khi {{user}} gặp hoặc thu phục bất kỳ Pokémon nào (hoặc nhận Pokémon khởi đầu), AI cập nhật ngay trường `dexId` chuẩn National Pokédex (số nguyên 1–1025) cho Pokémon đó trong `<mvu_state>`.\n- Đội hình mang theo tối đa 6 con (`party`); từ con thứ 7 trở đi (hoặc khi người chơi gửi vào kho) nằm trong Kho PC (`pcBox`) và đều hiển thị ảnh sprite 2D + tên + cấp độ + hệ, đồng thời được ghi nhận vào danh sách `pokedex` (trạng thái `seen` hoặc `caught`).",
    "enabled": true,
    "constant": false,
    "order": 65
  }
];

export function isPokemonBuiltInEntry(
  entry?: Pick<WorldLorebookEntry, 'id'> | null,
): boolean {
  return Boolean(entry?.id && entry.id.startsWith(POKEMON_BUILTIN_ID_PREFIX));
}

export function getPokemonBuiltInLorebookEntries(): WorldLorebookEntry[] {
  const now = Date.now();
  return RAW_POKEMON_BUILTIN_ENTRIES.map((entry) => ({
    ...entry,
    keywords: [...entry.keywords],
    updatedAt: now,
  }));
}

export function mergeWithPokemonBuiltInLorebook(
  existing: WorldLorebookEntry[],
): WorldLorebookEntry[] {
  const list = Array.isArray(existing) ? existing : [];
  const builtIn = getPokemonBuiltInLorebookEntries();
  const existingBuiltInById = new Map<string, WorldLorebookEntry>();
  const customEntries: WorldLorebookEntry[] = [];
  for (const item of list) {
    if (!item) continue;
    if (isPokemonBuiltInEntry(item)) {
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
      enabled: typeof prev.enabled === 'boolean' ? prev.enabled : b.enabled,
    };
  });
  return [...resolvedBuiltIn, ...customEntries];
}

export function stripPokemonBuiltInLorebook(
  existing: WorldLorebookEntry[],
): WorldLorebookEntry[] {
  if (!Array.isArray(existing)) return [];
  return existing.filter((entry) => !isPokemonBuiltInEntry(entry));
}
