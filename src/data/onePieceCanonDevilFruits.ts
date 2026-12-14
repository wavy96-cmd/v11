import type { WorldLorebookEntry } from '../types/ark';

type RawCanonDevilFruitEntry = Omit<WorldLorebookEntry, 'updatedAt'>;

/**
 * 150 mục Trái Ác Quỷ chính truyện (Canon Devil Fruits) Việt hóa đầy đủ từ
 * `main_One Piece All Canon Devil Fruits_world_info.json`:
 * - UID 1: Tổng quan Quy luật Trái Ác Quỷ & Thức Tỉnh (`constant: true`)
 * - UID 2–95: 94 trái Hệ Paramecia (đã sửa lỗi copy nhầm Wara Wara no Mi & Oto Oto no Mi)
 * - UID 96–137: 42 mục Hệ Zoan (Thường, Cổ Đại, Thần Thoại & Zoan Nhân Tạo / SMILE)
 * - UID 138–150: 13 trái Hệ Logia
 * Toàn bộ 149 trái cụ thể đặt `constant: false` với bộ từ khóa lai (Việt + Nhật gốc)
 * để chỉ kích hoạt chính xác theo ngữ cảnh, tiết kiệm token.
 */
export const ONE_PIECE_CANON_DEVIL_FRUITS_ENTRIES: ReadonlyArray<RawCanonDevilFruitEntry> = [
  {
    id: 'op_builtin_df_1',
    name: '[📖] Bách Khoa Trái Ác Quỷ Chính Truyện (Quy Luật, Phân Hệ & Thức Tỉnh)',
    keywords: [
      'trái ác quỷ',
      'akuma no mi',
      'devil fruit',
      'paramecia',
      'zoan',
      'logia',
      'thức tỉnh trái ác quỷ',
      'máu xanh',
      'green blood',
      'hệ siêu nhân',
      'hệ động vật',
      'hệ tự nhiên',
    ],
    content: `<canon_devil_fruits_overview>
Trái Ác Quỷ (Akuma no Mi) là những trái cây thần bí mang trong mình quyền năng của một "ác quỷ". Khi người sở hữu Trái Ác Quỷ qua đời, linh hồn năng lực ấy sẽ tìm tới một trái cây bình thường gần nhất để nhập vào, biến đổi nó thành hình dáng và màu sắc xoắn ốc đặc trưng của Trái Ác Quỷ đó. Khi bất kỳ con người hay động vật nào ăn phải, năng lực lập tức hòa nhập vào cơ thể, đồng thời khiến người ăn vĩnh viễn mất khả năng bơi hay nổi trong nước biển; tiếp xúc với nước biển sẽ làm mất sạch sức lực và vô hiệu hóa việc tự chủ năng lực.

Trái Ác Quỷ được chia thành 3 hệ chính:
1. Hệ Paramecia (Siêu Nhân): Bao gồm mọi trái không thuộc Zoan hay Logia, ban cho một năng lực siêu phàm thuộc 5 nhóm nhỏ:
- Biến đổi cơ thể (Vĩnh viễn: thay đổi cấu trúc cơ thể mãi mãi; Theo ý muốn: kích hoạt biến đổi khi cần; Mở rộng: truyền đặc tính biến đổi sang môi trường xung quanh khi chạm vào).
- Thao túng môi trường: Tạo ra hiệu ứng siêu nhiên lên không gian, vật chất hoặc quy luật xung quanh.
- Tạo sinh chất: Tạo ra và điều khiển một loại vật chất (thường là vật chất nhân tạo, tinh chế hoặc mang hiệu ứng siêu nhiên) mà không biến cơ thể thành chất đó.
- Paramecia Đặc Biệt: Đến hiện tại chỉ có duy nhất một trái được ghi nhận là Mochi Mochi no Mi (Trái Bánh Dẻo).
- Paramecia Nhân Tạo: Không tồn tại quả nhân tạo đúng nghĩa, nhưng Tiến sĩ Vegapunk đã chế ra phương pháp tái tạo năng lực Paramecia bằng cách trích xuất DNA của chủ sở hữu gốc rồi pha vào "Máu Xanh" (Green Blood) truyền cho các nhân bản (như Seraphim).

2. Hệ Zoan (Động Vật): Cho phép biến hình qua 3 hình thái chuẩn (Dạng Thường, Dạng Thú, Dạng Lai Nhân Thú) để nhận thể chất và năng lực của loài vật. Zoan được chia thành các "dòng" (series) gồm nhiều "mẫu" (model), và còn có thể truyền vào vật vô tri (kiếm, súng, ấm trà...). Gồm 3 phân nhánh phụ:
- Zoan Cổ Đại (Ancient Zoan): Biến thành sinh vật tiền sử, khủng long đã tuyệt chủng.
- Zoan Thần Thoại (Mythical Zoan): Biến thành thần thú, sinh vật huyền thoại kèm dị năng siêu nhiên.
- Zoan Nhân Tạo (Artificial Zoan): Trái tái tạo nhân tạo (gồm bản thử nghiệm của Vegapunk và dòng SMILE).

3. Hệ Logia (Tự Nhiên): Cho phép tạo ra, điều khiển và biến toàn bộ cơ thể thành một nguyên tố tự nhiên (lửa, băng, ánh sáng, sét, dung nham, cát, khói...).

4. Thức Tỉnh (Awakening): Mọi Trái Ác Quỷ đều có tiềm năng Thức Tỉnh — cảnh giới tối cao mở khóa tầng sức mạnh hoàn toàn mới và cách vận dụng vượt xa giới hạn ban đầu.
</canon_devil_fruits_overview>`,
    enabled: true,
    constant: true,
    order: 11,
  },
  // ==================== HỆ PARAMECIA (UID 2 – 95) ====================
  {
    id: 'op_builtin_df_2',
    name: '[🍎/✨] Trái Cao Su / Thần Mặt Trời Nika (Gomu Gomu no Mi / Hito Hito no Mi, Model: Nika)',
    keywords: [
      'trái cao su',
      'gomu gomu',
      'gomu gomu no mi',
      'trái thần mặt trời',
      'hito hito no mi model nika',
      'model nika',
      'nika',
      'gum-gum',
      'joy boy',
    ],
    content: `<devil_fruit>
Tên trái: Trái Cao Su / Trái Người - Mẫu Thần Mặt Trời Nika (Gomu Gomu no Mi / Hito Hito no Mi, Model: Nika)
Phân loại hệ: Bị ngụy trang là Paramecia (Biến đổi Cơ thể Vĩnh viễn) — Thực chất là Zoan Thần Thoại (Mythical Zoan)
Hình dáng quả: Quả hình cầu màu tím giống dưa lưới, có cuống mọc trên đỉnh và phủ đầy hoa văn xoắn ốc hình chữ "S" uốn lượn.
Năng lực bề ngoài: Biến toàn bộ cơ thể người ăn thành cao su, giúp co giãn, nảy bật, thổi phồng tùy ý, miễn nhiễm với điện và gần như miễn nhiễm trước đòn đánh vật lý cùn lẫn đạn thường.
Năng lực thực sự: Cho phép hóa thân thành "Thần Mặt Trời" Nika, mang cơ thể cao su chiến đấu tự do vô hạn theo trí tưởng tượng và lan tỏa tiếng cười, niềm vui cho mọi người xung quanh.
Lịch sử & Tiền nhiệm: Từng thuộc về Joy Boy thời Thế Kỷ Trống. Tên thật là Hito Hito no Mi, Model: Nika thuộc hệ Zoan Thần Thoại nhưng đã bị Chính Quyền Thế Giới đổi tên để che giấu lịch sử.
Chủ sở hữu hiện tại: Monkey D. Luffy
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_3',
    name: '[🍎] Trái Phân Mảnh (Bara Bara no Mi)',
    keywords: ['trái phân mảnh', 'trái tách rời', 'bara bara', 'bara bara no mi', 'chop-chop'],
    content: `<devil_fruit>
Tên trái: Trái Phân Mảnh (Bara Bara no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể (Theo ý muốn)
Hình dáng quả: Quả hình bầu dục màu đỏ cam nhỏ gọn trong lòng bàn tay, kết thành từ nhiều khối cầu nhỏ có hoa văn xoắn ốc và chùm lá xanh mọc trên đỉnh.
Năng lực chi tiết: Cho phép người dùng tự tách cơ thể thành nhiều mảnh rời nhau, điều khiển chúng bay lơ lửng trong phạm vi nhất định và hoàn toàn miễn nhiễm với mọi đòn chém, cắt.
Chủ sở hữu hiện tại: Buggy
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_4',
    name: '[🍎] Trái Trơn Trượt (Sube Sube no Mi)',
    keywords: ['trái trơn trượt', 'trái mịn màng', 'sube sube', 'sube sube no mi', 'slip-slip', 'smooth-smooth'],
    content: `<devil_fruit>
Tên trái: Trái Trơn Trượt (Sube Sube no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể Vĩnh viễn
Hình dáng quả: Quả màu hồng bóng mượt giống quả đào, phủ hoa văn xoắn ốc chữ S cùng cuống xanh trên đỉnh.
Năng lực chi tiết: Khiến làn da người ăn trở nên cực kỳ trơn láng không ma sát, làm mọi đòn đánh, vật thể tấn công và cả mỡ thừa trên cơ thể trượt văng đi vô hại.
Chủ sở hữu hiện tại: Alvida
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_5',
    name: '[🍎] Trái Bom Nổ (Bomu Bomu no Mi)',
    keywords: ['trái bom', 'trái bom nổ', 'bomu bomu', 'bomu bomu no mi', 'bomb-bomb'],
    content: `<devil_fruit>
Tên trái: Trái Bom Nổ (Bomu Bomu no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể (Theo ý muốn)
Hình dáng quả: Giống quả táo tím sẫm phủ hoa văn xoắn chữ S với cuống vàng xù như dây thừng cháy dở, trông hệt quả bom tròn gắn dây ngòi.
Năng lực chi tiết: Cho phép kích nổ bất kỳ bộ phận nào trên cơ thể lẫn các dịch tiết (như hơi thở, gỉ mũi), đồng thời khiến bản thân hoàn toàn miễn nhiễm với mọi vụ nổ.
Chủ sở hữu hiện tại: Gem (Mr. 5)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_6',
    name: '[🍎] Trái Cân Nặng / Kilo (Kiro Kiro no Mi)',
    keywords: ['trái cân nặng', 'trái kilo', 'kiro kiro', 'kiro kiro no mi', 'kilo-kilo'],
    content: `<devil_fruit>
Tên trái: Trái Cân Nặng / Kilo (Kiro Kiro no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể (Theo ý muốn)
Hình dáng quả: Quả hình trụ màu hồng có vân xoắn đặc trưng, đỉnh gắn cuống xanh dày hình chữ T uốn cong một đầu, tổng thể tựa như quả cân.
Năng lực chi tiết: Cho phép tùy ý tăng hoặc giảm trọng lượng cơ thể trong khoảng từ 1 kg đến 10.000 kg mà không làm thay đổi kích thước cơ thể.
Chủ sở hữu hiện tại: Mikita (Miss Valentine)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_7',
    name: '[🍎] Trái Hoa Nở (Hana Hana no Mi)',
    keywords: ['trái hoa nở', 'trái bông hoa', 'hana hana', 'hana hana no mi', 'flower-flower'],
    content: `<devil_fruit>
Tên trái: Trái Hoa Nở (Hana Hana no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể (Theo ý muốn)
Hình dáng quả: Quả hình bông hoa màu hồng giống hoa thược dược với cuống mọc ở đỉnh và các đường xoắn chữ S phủ trên từng cánh hoa.
Năng lực chi tiết: Cho phép mọc bản sao của các bộ phận cơ thể (tay, chân, mắt, tai, thậm chí cả phân thân hoàn chỉnh) từ bất kỳ bề mặt nào trong tầm nhìn và điều khiển chúng như chi thật.
Chủ sở hữu hiện tại: Nico Robin
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_8',
    name: '[🍎] Trái Sáp Nến (Doru Doru no Mi)',
    keywords: ['trái sáp', 'trái sáp nến', 'doru doru', 'doru doru no mi', 'wax-wax'],
    content: `<devil_fruit>
Tên trái: Trái Sáp Nến (Doru Doru no Mi)
Phân loại hệ: Paramecia — Tạo Sinh Chất
Hình dáng quả: Quả hình quả lê màu trắng phủ vân xoắn, phần đỉnh có vết chảy tựa sáp nến tan và cuống xanh chia hai đầu như giọt sáp nhỏ xuống.
Năng lực chi tiết: Cho phép tạo ra và điều khiển vô hạn sáp nến; sáp khi đông cứng có độ bền cứng ngang thép và có thể đúc thành vũ khí, áo giáp, chìa khóa hay tượng sáp.
Chủ sở hữu hiện tại: Galdino (Mr. 3)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_9',
    name: '[🍎] Trái Phàm Ăn / Nhai Nuốt (Baku Baku no Mi)',
    keywords: ['trái phàm ăn', 'trái nhai nuốt', 'baku baku', 'baku baku no mi', 'munch-munch'],
    content: `<devil_fruit>
Tên trái: Trái Phàm Ăn / Nhai Nuốt (Baku Baku no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể (Theo ý muốn)
Hình dáng quả: Quả màu tím giống quả mận, bị xẻ giữa bởi đường răng cưa trông như bộ hàm sắc, đỉnh có cuống xanh xoắn và vỏ phủ hoa văn xoắn ốc.
Năng lực chi tiết: Cho phép mở rộng quai hàm ăn nuốt bất cứ vật gì (kể cả sắt thép, đại bác, người), sau đó biến đổi cơ thể tái hiện đặc tính và chức năng của những thứ đã ăn trong 24 giờ qua hoặc hợp nhất chúng lại.
Chủ sở hữu hiện tại: Wapol
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_10',
    name: '[🍎] Trái Bắt Chước / Giả Dạng (Mane Mane no Mi)',
    keywords: ['trái bắt chước', 'trái giả dạng', 'trái mô phỏng', 'mane mane', 'mane mane no mi', 'clone-clone'],
    content: `<devil_fruit>
Tên trái: Trái Bắt Chước / Giả Dạng (Mane Mane no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể (Theo ý muốn)
Hình dáng quả: Gồm một cặp quả hình hồ lô nối chung cuống, vỏ màu cam có sọc hồng và nhiều vòng xoắn ốc phủ trên nền cam.
Năng lực chi tiết: Cho phép ghi nhớ và biến đổi toàn bộ ngoại hình, giọng nói, thể chất thành bản sao y hệt bất kỳ ai mà người dùng từng chạm tay vào khuôn mặt.
Lịch sử & Tiền nhiệm: Từng do Kurozumi Higurashi ăn trước khi bà qua đời.
Chủ sở hữu hiện tại: Bentham (Mr. 2 Bon Clay)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_11',
    name: '[🍎] Trái Lưỡi Dao / Thép Cắt (Supa Supa no Mi)',
    keywords: ['trái lưỡi dao', 'trái dao cắt', 'supa supa', 'supa supa no mi', 'dice-dice'],
    content: `<devil_fruit>
Tên trái: Trái Lưỡi Dao / Thép Cắt (Supa Supa no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể (Theo ý muốn)
Hình dáng quả: Giống một nải chuối, mỗi quả tựa lưỡi kiếm có vân tôi thép lượn sóng: phần trắng là lưỡi sắc bén, phần xám đậm là sống kiếm mang hoa văn xoắn ốc.
Năng lực chi tiết: Cho phép biến bất kỳ bộ phận nào trên cơ thể thành lưỡi dao sắc bén để chém cắt, đồng thời khiến làn da cứng như sắt thép.
Chủ sở hữu hiện tại: Daz Bonez (Mr. 1)
Chủ sở hữu nhân tạo (Máu Xanh): S-Hawk
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_12',
    name: '[🍎] Trái Gai Nhọn (Toge Toge no Mi)',
    keywords: ['trái gai', 'trái gai nhọn', 'toge toge', 'toge toge no mi', 'spike-spike'],
    content: `<devil_fruit>
Tên trái: Trái Gai Nhọn (Toge Toge no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể (Theo ý muốn)
Năng lực chi tiết: Cho phép mọc ra những chiếc gai dài, sắc nhọn từ mọi vị trí trên cơ thể đủ sức đâm xuyên qua đá cứng và thậm chí châm cứu kích thích thể chất bản thân.
Chủ sở hữu hiện tại: Zala (Miss Doublefinger)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_13',
    name: '[🍎] Trái Lồng Sắt / Xiềng Xích (Ori Ori no Mi)',
    keywords: ['trái lồng sắt', 'trái xiềng xích', 'ori ori', 'ori ori no mi', 'cage-cage', 'bind-bind'],
    content: `<devil_fruit>
Tên trái: Trái Lồng Sắt / Xiềng Xích (Ori Ori no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể Mở rộng
Năng lực chi tiết: Cho phép tạo ra các thanh song sắt từ cơ thể và lập tức khóa trói bằng còng sắt lên bất kỳ đối thủ nào đi xuyên qua cơ thể hoặc chạm vào song sắt đó.
Chủ sở hữu hiện tại: Hina
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_14',
    name: '[🍎] Trái Lò Xo (Bane Bane no Mi)',
    keywords: ['trái lò xo', 'bane bane', 'bane bane no mi', 'spring-spring'],
    content: `<devil_fruit>
Tên trái: Trái Lò Xo (Bane Bane no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể (Theo ý muốn)
Năng lực chi tiết: Cho phép biến tứ chi và cơ thể thành lò xo đàn hồi, nén lực để bật nhảy với tốc độ cực cao và tung những cú đấm nén đầy uy lực.
Chủ sở hữu hiện tại: Bellamy
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_15',
    name: '[🍎] Trái Tơ Chỉ (Ito Ito no Mi)',
    keywords: ['trái tơ', 'trái tơ chỉ', 'trái dây tơ', 'ito ito', 'ito ito no mi', 'string-string'],
    content: `<devil_fruit>
Tên trái: Trái Tơ Chỉ (Ito Ito no Mi)
Phân loại hệ: Paramecia — Tạo Sinh Chất
Hình dáng quả: Quả hình quả lê màu tím hoa cà nhạt phủ kín vân xoắn, đỉnh có cuống xoăn màu hồng cánh sen.
Năng lực chi tiết: Cho phép tạo ra và điều khiển các sợi tơ siêu mảnh, sắc bén và cực bền để cắt vật thể, móc mây di chuyển, khống chế người khác như con rối, tạo phân thân tơ, khâu nội thương hoặc dựng Lồng Chim (và khi Thức Tỉnh có thể biến môi trường thành tơ).
Chủ sở hữu hiện tại: Donquixote Doflamingo
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_16',
    name: '[🍎] Trái Chậm Chạp (Noro Noro no Mi)',
    keywords: ['trái chậm chạp', 'tia noro', 'noro noro', 'noro noro no mi', 'slow-slow'],
    content: `<devil_fruit>
Tên trái: Trái Chậm Chạp (Noro Noro no Mi)
Phân loại hệ: Paramecia — Tạo Sinh Chất
Năng lực chi tiết: Cho phép phát ra chùm hạt photon đặc biệt (tia Noro); bất kỳ sinh vật hay vật thể nào trúng tia sẽ bị làm chậm chuyển động cực độ trong suốt 30 giây, đồng thời dồn toàn bộ động năng đòn đánh vào khoảnh khắc hết hiệu lực.
Chủ sở hữu hiện tại: Foxy
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_17',
    name: '[🍎] Trái Cánh Cửa (Doa Doa no Mi)',
    keywords: ['trái cánh cửa', 'trái cửa', 'doa doa', 'doa doa no mi', 'door-door', 'air door'],
    content: `<devil_fruit>
Tên trái: Trái Cánh Cửa (Doa Doa no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép tạo và mở cánh cửa trên mọi bề mặt, bao gồm tường đá, cơ thể sinh vật sống, và thậm chí cả không khí (Air Door) để ẩn nấp hoặc di chuyển qua không gian trung gian.
Chủ sở hữu hiện tại: Blueno
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_18',
    name: '[🍎] Trái Bong Bóng Xà Phòng (Awa Awa no Mi)',
    keywords: ['trái bong bóng', 'trái xà phòng', 'awa awa', 'awa awa no mi', 'bubble-bubble'],
    content: `<devil_fruit>
Tên trái: Trái Bong Bóng Xà Phòng (Awa Awa no Mi)
Phân loại hệ: Paramecia — Tạo Sinh Chất
Hình dáng quả: Quả hình dưa màu tím có vân xoắn và cuống xoăn trên đỉnh; ruột quả màu xanh lá sáng giống dưa mật và cũng phủ hoa văn xoắn ốc.
Năng lực chi tiết: Cho phép tạo và điều khiển bọt xà phòng có thể gột sạch mọi thứ, bao gồm rửa trôi cả sức mạnh thể chất và độ ma sát trên cơ thể đối thủ khiến họ trơn láng, mềm nhũn không thể cầm vũ khí.
Chủ sở hữu hiện tại: Kalifa
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_19',
    name: '[🍎] Trái Quả Mọng (Beri Beri no Mi)',
    keywords: ['trái quả mọng', 'trái bi cầu', 'beri beri', 'beri beri no mi', 'berry-berry'],
    content: `<devil_fruit>
Tên trái: Trái Quả Mọng (Beri Beri no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể (Theo ý muốn)
Năng lực chi tiết: Cho phép tách cơ thể thành hàng loạt khối cầu nhỏ giống quả mọng để né tránh đòn đánh cùn và lao tới tấn công đa hướng.
Chủ sở hữu hiện tại: Very Good
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_20',
    name: '[🍎] Trái Rỉ Sét (Sabi Sabi no Mi)',
    keywords: ['trái rỉ sét', 'trái gỉ sét', 'sabi sabi', 'sabi sabi no mi', 'rust-rust'],
    content: `<devil_fruit>
Tên trái: Trái Rỉ Sét (Sabi Sabi no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép làm rỉ sét và mục nát tức thì mọi thứ mà người dùng chạm vào, từ vũ khí kim loại, kiếm báu cho đến cả vật chất hữu cơ.
Chủ sở hữu hiện tại: Shu
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_21',
    name: '[🍎] Trái Bánh Xe (Shari Shari no Mi)',
    keywords: ['trái bánh xe', 'shari shari', 'shari shari no mi', 'wheel-wheel'],
    content: `<devil_fruit>
Tên trái: Trái Bánh Xe (Shari Shari no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể (Theo ý muốn)
Năng lực chi tiết: Cho phép biến tay chân thành những bánh xe xoay với tốc độ cao để di chuyển nhanh hoặc xoay nghiền đối thủ.
Chủ sở hữu hiện tại: Sharinguru
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_22',
    name: '[🍎] Trái Hồn Ma (Horo Horo no Mi)',
    keywords: ['trái hồn ma', 'trái bóng ma', 'horo horo', 'horo horo no mi', 'hollow-hollow', 'negative hollow'],
    content: `<devil_fruit>
Tên trái: Trái Hồn Ma (Horo Horo no Mi)
Phân loại hệ: Paramecia — Tạo Sinh Chất
Hình dáng quả: Quả màu vàng nhạt, dưới cuống xanh chữ T uốn cong hai đầu tách thành năm múi thon dài cong ngược lên giống nải chuối; mỗi múi có một vòng xoắn ở đỉnh cùng hai chấm giống đôi mắt khiến cả quả trông như năm bóng ma trùm vải.
Năng lực chi tiết: Cho phép tạo và điều khiển các hồn ma mang nhiều năng lực khác nhau như xuyên qua người gây cảm giác tuyệt vọng tột độ (Negative Hollow) hoặc phát nổ dữ dội; ngoài ra có thể xuất hồn bay lơ lửng trinh sát vô hình trước đòn vật lý.
Chủ sở hữu hiện tại: Perona
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_23',
    name: '[🍎] Trái Hồi Sinh / Hoàng Tuyền (Yomi Yomi no Mi)',
    keywords: ['trái hồi sinh', 'trái hoàng tuyền', 'yomi yomi', 'yomi yomi no mi', 'revive-revive'],
    content: `<devil_fruit>
Tên trái: Trái Hồi Sinh / Hoàng Tuyền (Yomi Yomi no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể (Theo ý muốn)
Hình dáng quả: Quả hình cầu màu vàng kim có cuống xanh và hoa văn xoắn ốc khắp bề mặt; phần đáy có bốn mấu ngắn nhô ra khiến toàn quả trông giống hộp sọ.
Năng lực chi tiết: Sau khi người ăn chết lần đầu, linh hồn được quay lại trần thế nhập vào thân xác để hồi sinh. Người dùng còn có thể tạm thời xuất hồn khỏi cơ thể và giải phóng luồng hàn khí lạnh giá từ thế giới bên kia để đóng băng vũ khí hoặc đối thủ.
Chủ sở hữu hiện tại: Brook
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_24',
    name: '[🍎] Trái Bóng Ma / Ảnh Chiếu (Kage Kage no Mi)',
    keywords: ['trái bóng', 'trái cái bóng', 'trái ảnh', 'kage kage', 'kage kage no mi', 'shadow-shadow'],
    content: `<devil_fruit>
Tên trái: Trái Bóng / Ảnh Chiếu (Kage Kage no Mi)
Phân loại hệ: Paramecia — Tạo Sinh Chất
Hình dáng quả: Quả hình cầu đen tuyền phủ hoa văn xoắn ốc, đỉnh có cuống xanh và hai bên vểnh lên lớp lá giống cổ áo choàng.
Năng lực chi tiết: Cho phép cụ thể hóa và điều khiển bóng đổ như thực thể vật chất. Có thể tách bóng của bản thân để chiến đấu hoặc hoán đổi vị trí, cắt trộm bóng của người khác để hấp thụ tăng vọt kích thước lẫn sức mạnh, hoặc cấy bóng vào xác chết để tạo quân đoàn thây ma (Zombie).
Chủ sở hữu hiện tại: Gecko Moria
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_25',
    name: '[🍎] Trái Tàng Hình (Suke Suke no Mi)',
    keywords: ['trái tàng hình', 'trái trong suốt', 'suke suke', 'suke suke no mi', 'clear-clear'],
    content: `<devil_fruit>
Tên trái: Trái Tàng Hình (Suke Suke no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể Mở rộng
Năng lực chi tiết: Cho phép người dùng hóa tàng hình hoàn toàn, đồng thời làm tàng hình bất kỳ vật thể hay con người nào mà họ chạm vào.
Lịch sử & Tiền nhiệm: Từng do Absalom ăn cho đến khi bị băng Râu Đen sát hại cướp trái.
Chủ sở hữu hiện tại: Shiryu
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_26',
    name: '[🍎] Trái Đệm Thịt / Bàn Chân Gấu (Nikyu Nikyu no Mi)',
    keywords: ['trái đệm thịt', 'trái bàn chân gấu', 'nikyu nikyu', 'nikyu nikyu no mi', 'niku niku', 'paw-paw'],
    content: `<devil_fruit>
Tên trái: Trái Đệm Thịt / Bàn Chân Gấu (Nikyu Nikyu no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể Vĩnh viễn Mở rộng
Hình dáng quả: Quả tròn tạo hình hệt dấu chân đệm thịt ba ngón với cuống xanh chữ T uốn cong một đầu.
Năng lực chi tiết: Ban cho lòng bàn tay các miếng đệm thịt có khả năng đẩy bật mọi thứ chạm vào ở tốc độ cực đại — từ đòn đánh, không khí (nén thành bom xung kích Ursus Shock), con người (đẩy bay đi xa hàng nghìn dặm), đến cả khái niệm vô hình như nỗi đau, sự mệt mỏi và ký ức thành bong bóng hữu hình.
Chủ sở hữu hiện tại: Bartholomew Kuma
Chủ sở hữu nhân tạo (Máu Xanh): S-Bear
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_27',
    name: '[🍎] Trái Tuổi Tác (Toshi Toshi no Mi)',
    keywords: ['trái tuổi tác', 'trái lão hóa', 'toshi toshi', 'toshi toshi no mi', 'age-age'],
    content: `<devil_fruit>
Tên trái: Trái Tuổi Tác (Toshi Toshi no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép thao túng quá trình già đi hoặc trẻ lại của bản thân, người khác lẫn vật thể, thậm chí hiện thực hóa hình thái tương lai giả định (Distorted Future).
Chủ sở hữu hiện tại: Jewelry Bonney
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_28',
    name: '[🍎] Trái Từ Tính / Nam Châm (Jiki Jiki no Mi)',
    keywords: ['trái từ tính', 'trái nam châm', 'jiki jiki', 'jiki jiki no mi', 'magnet-magnet'],
    content: `<devil_fruit>
Tên trái: Trái Từ Tính / Nam Châm (Jiki Jiki no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Hình dáng quả: Chùm quả cầu màu bạc kết thành cụm như chùm nho, quấn dây leo màu vàng lên tận cuống. Mỗi quả cầu mang vân xoắn cùng gai nhọn gãy khúc tựa tia sét, còn cuống quả cũng gấp khúc như tia chớp rồi xoắn tròn ở đầu.
Năng lực chi tiết: Cho phép tạo và điều khiển từ trường mạnh mẽ để hút, đẩy kim loại, lắp ghép cánh tay khổng lồ, giáp sắt hoặc đại bác điện từ; khi Thức Tỉnh có thể gán cực từ lên cả cơ thể đối thủ.
Chủ sở hữu hiện tại: Eustass Kid
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_29',
    name: '[🍎] Trái Phẫu Thuật (Ope Ope no Mi)',
    keywords: ['trái phẫu thuật', 'ope ope', 'ope ope no mi', 'op-op', 'phẫu thuật trường sinh'],
    content: `<devil_fruit>
Tên trái: Trái Phẫu Thuật (Ope Ope no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Hình dáng quả: Quả màu đỏ hình trái tim giống quả dâu tây nhỏ gọn giữa các ngón tay, bề mặt phủ vân xoắn và có cuống xoắn hướng lên trên.
Năng lực chi tiết: Cho phép tạo ra vùng không gian hình cầu ("ROOM"), bên trong đó người dùng có toàn quyền cắt tách không gây chết, hoán đổi vị trí, điều khiển nội tạng và thao túng không gian như một "phòng mổ tối thượng". Kỹ năng cấm tối cao là Phẫu Thuật Trường Sinh (đổi bằng sinh mạng người dùng).
Lịch sử & Tiền nhiệm: Từng do một danh y vô danh sở hữu trước khi qua đời.
Chủ sở hữu hiện tại: Trafalgar D. Water Law
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_30',
    name: '[🍎] Trái Thành Trì / Pháo Đài (Shiro Shiro no Mi)',
    keywords: ['trái thành trì', 'trái pháo đài', 'trái lâu đài', 'shiro shiro', 'shiro shiro no mi', 'castle-castle'],
    content: `<devil_fruit>
Tên trái: Trái Thành Trì / Pháo Đài (Shiro Shiro no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể (Theo ý muốn)
Năng lực chi tiết: Biến cơ thể người dùng thành một pháo đài sống trang bị đại bác (Big Father), đồng thời có thể thu nhỏ người, ngựa và vũ khí bước vào bên trong cơ thể để chứa quân đội và dàn trận tác chiến.
Chủ sở hữu hiện tại: Capone Bege
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_31',
    name: '[🍎] Trái Rơm Rạ (Wara Wara no Mi)',
    keywords: ['trái rơm', 'trái rơm rạ', 'wara wara', 'wara wara no mi', 'straw-straw', 'hình nhân rơm'],
    content: `<devil_fruit>
Tên trái: Trái Rơm Rạ (Wara Wara no Mi)
Phân loại hệ: Paramecia — Tạo Sinh Chất
Năng lực chi tiết: Cho phép tạo ra và điều khiển rơm rạ tùy ý, dệt thành kiếm rơm hoặc triệu hồi/biến thân thành bù nhìn quỷ rơm khổng lồ (Straw Man). Đặc biệt, người dùng có thể tạo các hình nhân rơm bùa ngải giấu trong cơ thể để liên kết với mục tiêu khác; mỗi khi bản thân hứng chịu sát thương chí mạng, sát thương sẽ lập tức chuyển sang hình nhân rơm và người bị liên kết thay vì làm hại người dùng.
Chủ sở hữu hiện tại: Basil Hawkins
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_32',
    name: '[🍎] Trái Âm Thanh / Nhạc Cụ (Oto Oto no Mi)',
    keywords: ['trái âm thanh', 'trái nhạc cụ', 'oto oto', 'oto oto no mi', 'tone-tone'],
    content: `<devil_fruit>
Tên trái: Trái Âm Thanh / Nhạc Cụ (Oto Oto no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể (Theo ý muốn)
Năng lực chi tiết: Cho phép biến các bộ phận cơ thể thành đủ loại nhạc cụ (răng thành phím đàn piano, cánh tay thành kèn đồng, ngực thành trống/chũm chọe...). Khi tấu nhạc, các sóng âm phát ra sẽ trực tiếp chém đứt, đánh đấm hoặc gây nổ tức thì lên bất kỳ mục tiêu nào nghe thấy giai điệu đó trong tầm nghe (chỉ bị vô hiệu nếu bịt kín tai không nghe được âm thanh).
Chủ sở hữu hiện tại: Scratchmen Apoo
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_33',
    name: '[🍎] Trái Mê Hoặc / Tình Yêu (Mero Mero no Mi)',
    keywords: ['trái mê hoặc', 'trái tình yêu', 'trái hóa đá', 'mero mero', 'mero mero no mi', 'love-love'],
    content: `<devil_fruit>
Tên trái: Trái Mê Hoặc / Tình Yêu (Mero Mero no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Hình dáng quả: Cặp quả tròn hình trái tim nối chung cuống tựa hai quả anh đào, màu đỏ pha tím với họa tiết trái tim hồng có vân xoắn bên trong; đỉnh cuống cũng uốn thành hình trái tim xoắn.
Năng lực chi tiết: Cho phép hóa đá bất kỳ ai nảy sinh cảm xúc say mê, ham muốn hay rung động trước người dùng thông qua tia Mero Mero Mellow, mũi tên hoặc đòn đá trực tiếp.
Chủ sở hữu hiện tại: Boa Hancock
Chủ sở hữu nhân tạo (Máu Xanh): S-Snake
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_34',
    name: '[🍎] Trái Độc Dược (Doku Doku no Mi)',
    keywords: ['trái độc', 'trái độc dược', 'doku doku', 'doku doku no mi', 'venom-venom'],
    content: `<devil_fruit>
Tên trái: Trái Độc Dược (Doku Doku no Mi)
Phân loại hệ: Paramecia — Tạo Sinh Chất
Năng lực chi tiết: Cho phép tạo ra và điều khiển vô số loại chất độc chết người (từ khí độc, axit ăn mòn, rồng độc Hydra đến độc tố lây lan Venom Demon), đồng thời giúp cơ thể miễn nhiễm với mọi loại độc.
Chủ sở hữu hiện tại: Magellan
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_35',
    name: '[🍎] Trái Hormone (Horu Horu no Mi)',
    keywords: ['trái hormone', 'trái hoóc môn', 'horu horu', 'horu horu no mi', 'horm-horm'],
    content: `<devil_fruit>
Tên trái: Trái Hormone (Horu Horu no Mi)
Phân loại hệ: Paramecia — Tạo Sinh Chất
Năng lực chi tiết: Cho phép tạo ra các loại hormone đặc biệt và biến ngón tay thành ống tiêm để chích vào bản thân hoặc người khác, qua đó biến đổi giới tính, kích thích hồi phục, tăng hưng phấn vượt mệt mỏi, thay đổi sắc tố hay kích thước cơ thể.
Chủ sở hữu hiện tại: Emporio Ivankov
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_36',
    name: '[🍎] Trái Cắt Kéo (Choki Choki no Mi)',
    keywords: ['trái cắt kéo', 'trái cái kéo', 'choki choki', 'choki choki no mi', 'snip-snip'],
    content: `<devil_fruit>
Tên trái: Trái Cắt Kéo (Choki Choki no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể Mở rộng
Năng lực chi tiết: Cho phép biến tay hoặc bộ phận cơ thể thành những chiếc kéo khổng lồ; mọi vật rắn (đá, sắt thép, mặt đất) khi bị kéo cắt qua sẽ tạm thời mang đặc tính mềm dẻo dễ gấp nếp như giấy.
Chủ sở hữu hiện tại: Inazuma
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_37',
    name: '[🍎] Trái Chấn Động (Gura Gura no Mi)',
    keywords: ['trái chấn động', 'trái động đất', 'gura gura', 'gura gura no mi', 'tremor-tremor'],
    content: `<devil_fruit>
Tên trái: Trái Chấn Động (Gura Gura no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép tạo ra sóng chấn động và địa chấn xé nứt cả không khí, gây động đất và sóng thần kinh thiên động địa. Được mệnh danh là Trái Ác Quỷ hệ Paramecia mạnh nhất, đủ sức hủy diệt thế giới.
Lịch sử & Tiền nhiệm: Từng thuộc về Tứ Hoàng Edward Newgate (Râu Trắng) trước khi bị Marshall D. Teach chiếm đoạt sau cái chết của ông tại Marineford.
Chủ sở hữu hiện tại: Marshall D. Teach (Râu Đen)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_38',
    name: '[🍎] Trái Kim Cương (Kira Kira no Mi)',
    keywords: ['trái kim cương', 'trái lấp lánh', 'kira kira', 'kira kira no mi', 'twinkle-twinkle'],
    content: `<devil_fruit>
Tên trái: Trái Kim Cương (Kira Kira no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể (Theo ý muốn)
Năng lực chi tiết: Cho phép biến một phần hoặc toàn bộ cơ thể thành kim cương siêu cứng, tăng vọt sức phòng thủ gần như bất hoại trước kiếm chém và gia tăng uy lực đòn va chạm.
Chủ sở hữu hiện tại: Jozu
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_39',
    name: '[🍎] Trái Túi Thần (Poke Poke no Mi)',
    keywords: ['trái túi thần', 'trái túi áo', 'poke poke', 'poke poke no mi', 'pocket-pocket'],
    content: `<devil_fruit>
Tên trái: Trái Túi Thần (Poke Poke no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể Vĩnh viễn Mở rộng
Năng lực chi tiết: Tạo ra những chiếc túi không gian trên cơ thể người dùng để cất giữ đồ vật, kể cả những vũ khí khổng lồ lớn hơn nhiều so với miệng túi, và rút chúng ra tùy ý khi chiến đấu.
Chủ sở hữu hiện tại: Blamenco
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_40',
    name: '[🍎] Trái Giặt Rửa (Woshu Woshu no Mi)',
    keywords: ['trái giặt rửa', 'trái giặt giũ', 'woshu woshu', 'woshu woshu no mi', 'wash-wash'],
    content: `<devil_fruit>
Tên trái: Trái Giặt Rửa (Woshu Woshu no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép giặt, vắt và phơi đối thủ phẳng lì như quần áo khiến họ mất sạch khả năng chiến đấu, đồng thời gột rửa bớt tà tâm trong lòng nạn nhân.
Chủ sở hữu hiện tại: Phó Đô Đốc Tsuru
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_41',
    name: '[🍎] Trái Lơ Lửng / Phi Không (Fuwa Fuwa no Mi)',
    keywords: ['trái lơ lửng', 'trái phi không', 'fuwa fuwa', 'fuwa fuwa no mi', 'float-float'],
    content: `<devil_fruit>
Tên trái: Trái Lơ Lửng / Phi Không (Fuwa Fuwa no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép bản thân bay lượn tự do và làm mất trọng lực, điều khiển bay lơ lửng bất kỳ vật thể vô tri nào từng chạm vào (từ chiến hạm cho tới cả những hòn đảo khổng lồ).
Chủ sở hữu hiện tại: Sư Tử Vàng Shiki
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_42',
    name: '[🍎] Trái Khổng Lồ (Deka Deka no Mi)',
    keywords: ['trái khổng lồ', 'trái phóng đại', 'deka deka', 'deka deka no mi', 'huge-huge'],
    content: `<devil_fruit>
Tên trái: Trái Khổng Lồ (Deka Deka no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể (Theo ý muốn)
Năng lực chi tiết: Cho phép phóng đại kích thước cơ thể lên mức khổng lồ vượt xa cả người khổng lồ thông thường.
Chủ sở hữu hiện tại: Sanjuan Wolf
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_43',
    name: '[🍎] Trái Đánh Dấu / Truy Đuổi (Mato Mato no Mi)',
    keywords: ['trái đánh dấu', 'trái mục tiêu', 'mato mato', 'mato mato no mi', 'mark-mark'],
    content: `<devil_fruit>
Tên trái: Trái Đánh Dấu / Truy Đuổi (Mato Mato no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép ghi nhớ mục tiêu bằng cách chạm bàn tay trực tiếp vào họ; từ đó bất kỳ vũ khí hay vật thể nào được ném bằng bàn tay ấy sẽ tự động truy đuổi không ngừng cho đến khi trúng mục tiêu hoặc bị cản phá.
Chủ sở hữu hiện tại: Vander Decken IX
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_44',
    name: '[🍎] Trái Trang Phục (Fuku Fuku no Mi)',
    keywords: ['trái trang phục', 'trái quần áo', 'fuku fuku', 'fuku fuku no mi', 'garb-garb'],
    content: `<devil_fruit>
Tên trái: Trái Trang Phục (Fuku Fuku no Mi)
Phân loại hệ: Paramecia — Tạo Sinh Chất
Năng lực chi tiết: Cho phép biến lá cây hoặc sỏi đá đặt trên đầu thành bất kỳ bộ quần áo, áo giáp hay đồ cải trang nào theo trí tưởng tượng (trang phục biến mất khi bị cởi ra).
Chủ sở hữu hiện tại: Kin'emon
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_45',
    name: '[🍎] Trái Đồ Chơi / Sở Thích (Hobi Hobi no Mi)',
    keywords: ['trái đồ chơi', 'trái sở thích', 'hobi hobi', 'hobi hobi no mi', 'hobby-hobby'],
    content: `<devil_fruit>
Tên trái: Trái Đồ Chơi / Sở Thích (Hobi Hobi no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Hình dáng quả: Quả hình bánh xe giống con yo-yo với lõi xoắn ốc vàng nhạt ở hai mặt và lớp vỏ đỏ có vân xoắn bao quanh viền; cuống dày uốn cong hình số 8 nằm ngang giống chìa khóa lên dây cót.
Năng lực chi tiết: Biến bất kỳ sinh vật sống nào bị chạm vào thành món đồ chơi sống phải tuyệt đối phục tùng giao ước, đồng thời xóa sạch mọi ký ức về nạn nhân khỏi tâm trí toàn nhân loại. Ngoài ra còn làm ngưng đọng quá trình lão hóa của người ăn vĩnh viễn.
Chủ sở hữu hiện tại: Sugar
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_46',
    name: '[🍎] Trái Vũ Khí (Buki Buki no Mi)',
    keywords: ['trái vũ khí', 'buki buki', 'buki buki no mi', 'arms-arms'],
    content: `<devil_fruit>
Tên trái: Trái Vũ Khí (Buki Buki no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể (Theo ý muốn)
Năng lực chi tiết: Cho phép biến đổi một phần hoặc toàn bộ cơ thể thành bất kỳ loại vũ khí nào, từ kiếm, súng máy, đại bác cho đến tên lửa tự sát (và tự tái hợp sau vụ nổ).
Chủ sở hữu hiện tại: Baby 5
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_47',
    name: '[🍎] Trái Xoay Tròn / Cánh Quạt (Guru Guru no Mi)',
    keywords: ['trái xoay tròn', 'trái cánh quạt', 'guru guru', 'guru guru no mi', 'spin-spin'],
    content: `<devil_fruit>
Tên trái: Trái Xoay Tròn / Cánh Quạt (Guru Guru no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể (Theo ý muốn)
Năng lực chi tiết: Cho phép xoay tít bất kỳ bộ phận nào trên cơ thể như cánh quạt máy bay để bay lượn trên không hoặc tạo luồng gió bão đẩy lùi đối thủ.
Chủ sở hữu hiện tại: Buffalo
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_48',
    name: '[🍎] Trái Chất Nhầy / Kết Dính (Beta Beta no Mi)',
    keywords: ['trái chất nhầy', 'trái keo dính', 'beta beta', 'beta beta no mi', 'stick-stick', 'sticky-sticky'],
    content: `<devil_fruit>
Tên trái: Trái Chất Nhầy / Kết Dính (Beta Beta no Mi)
Phân loại hệ: Paramecia — Tạo Sinh Chất
Năng lực chi tiết: Cho phép tiết ra và điều khiển chất dịch nhầy siêu dính, có thể trói chặt đối thủ hoặc bắt lửa phát nổ cực mạnh khi gặp nguồn nhiệt.
Chủ sở hữu hiện tại: Trebol
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_49',
    name: '[🍎] Trái Trọng Lực (Zushi Zushi no Mi)',
    keywords: ['trái trọng lực', 'trái áp lực', 'zushi zushi', 'zushi zushi no mi', 'press-press'],
    content: `<devil_fruit>
Tên trái: Trái Trọng Lực (Zushi Zushi no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép tạo ra và thao túng trường trọng lực cực lớn theo mọi hướng — nghiền nát đối thủ xuống lòng đất, nâng cả đống đổ nát lên không trung hoặc kéo thiên thạch từ ngoài vũ trụ giáng xuống.
Chủ sở hữu hiện tại: Đô Đốc Issho (Fujitora)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_50',
    name: '[🍎] Trái Rào Chắn (Bari Bari no Mi)',
    keywords: ['trái rào chắn', 'trái kết giới', 'bari bari', 'bari bari no mi', 'barrier-barrier'],
    content: `<devil_fruit>
Tên trái: Trái Rào Chắn (Bari Bari no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép tạo ra lớp rào chắn vô hình gần như bất khả xâm phạm bằng cách bắt chéo ngón tay, đồng thời biến hình rào chắn thành cầu thang, vợt hay nắm đấm tấn công. Giới hạn chỉ tạo được một rào chắn với diện tích cố định tại một thời điểm.
Lịch sử & Tiền nhiệm: Từng do Kurozumi Semimaru ăn trước khi qua đời.
Chủ sở hữu hiện tại: Bartolomeo
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_51',
    name: '[🍎] Trái Khâu Vá (Nui Nui no Mi)',
    keywords: ['trái khâu vá', 'trái may vá', 'nui nui', 'nui nui no mi', 'stitch-stitch'],
    content: `<devil_fruit>
Tên trái: Trái Khâu Vá (Nui Nui no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Hình dáng quả: Quả hình cầu chia nhiều múi màu sắc khác nhau tựa quả cam, nối liền nhau bằng các đường mọc giống mũi chỉ khâu; cuống quả trông hệt cây kim kim loại đâm xuyên qua thân quả với nhánh lá xanh nhạt luồn qua lỗ kim như sợi chỉ.
Năng lực chi tiết: Cho phép dùng kim chỉ khâu dính bất kỳ vật thể hay sinh vật sống nào lại với nhau (hoặc ghim chặt đối thủ xuống mặt đất) và tháo chỉ tùy ý.
Chủ sở hữu hiện tại: Leo
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_52',
    name: '[🍎] Trái Thấu Thị / Trừng Mắt (Giro Giro no Mi)',
    keywords: ['trái thấu thị', 'trái trừng mắt', 'giro giro', 'giro giro no mi', 'glare-glare'],
    content: `<devil_fruit>
Tên trái: Trái Thấu Thị / Trừng Mắt (Giro Giro no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép nhìn xuyên qua vật thể rắn, quan sát toàn cảnh ở khoảng cách hàng nghìn kilomet và đọc thấu tâm trí, ký ức của người khác khi tạo vòng tròn bằng ngón cái và ngón trỏ đặt trước mắt (còn có thể biến nước mắt thành cá voi khổng lồ tấn công).
Chủ sở hữu hiện tại: Viola
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_53',
    name: '[🍎] Trái Nghệ Thuật (Ato Ato no Mi)',
    keywords: ['trái nghệ thuật', 'ato ato', 'ato ato no mi', 'art-art'],
    content: `<devil_fruit>
Tên trái: Trái Nghệ Thuật (Ato Ato no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép biến đổi người, tàu thuyền và vật thể thành tác phẩm nghệ thuật trừu tượng méo mó khiến chúng mất hoàn toàn công năng vốn có.
Chủ sở hữu hiện tại: Giolla
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_54',
    name: '[🍎] Trái Áo Khoác (Jake Jake no Mi)',
    keywords: ['trái áo khoác', 'jake jake', 'jake jake no mi', 'jacket-jacket'],
    content: `<devil_fruit>
Tên trái: Trái Áo Khoác (Jake Jake no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể (Theo ý muốn)
Năng lực chi tiết: Cho phép biến toàn bộ cơ thể thành một chiếc áo khoác sống; khi người khác mặc vào, người dùng sẽ toàn quyền kiểm soát thân xác kẻ đó và kết hợp cả thể chất lẫn kỹ năng chiến đấu của cả hai.
Chủ sở hữu hiện tại: Kelly Funk
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_55',
    name: '[🍎] Trái Căng Phồng / Nổ Tung (Pamu Pamu no Mi)',
    keywords: ['trái căng phồng', 'trái nổ tung', 'pamu pamu', 'pamu pamu no mi', 'pop-pop'],
    content: `<devil_fruit>
Tên trái: Trái Căng Phồng / Nổ Tung (Pamu Pamu no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể Mở rộng
Năng lực chi tiết: Cho phép làm căng phồng và phát nổ dữ dội cả cơ thể mình (không bị thương) lẫn bất kỳ vật thể vô cơ nào chạm vào (mặt đất, tường đá, mũ giáp).
Chủ sở hữu hiện tại: Gladius
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_56',
    name: '[🍎] Trái Bơi Lội (Sui Sui no Mi)',
    keywords: ['trái bơi lội', 'trái bơi xuyên tường', 'sui sui', 'sui sui no mi', 'swim-swim'],
    content: `<devil_fruit>
Tên trái: Trái Bơi Lội (Sui Sui no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép bơi lặn tự do xuyên qua nền đất rắn, tường đá và công trình như thể đang bơi trong nước (nhưng vẫn không thể bơi trong nước biển thật).
Chủ sở hữu hiện tại: Senor Pink
Chủ sở hữu nhân tạo (Máu Xanh): S-Shark
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_57',
    name: '[🍎] Trái Siêu Trọng / Tấn (Ton Ton no Mi)',
    keywords: ['trái siêu trọng', 'trái hàng tấn', 'ton ton', 'ton ton no mi', 'ton-ton'],
    content: `<devil_fruit>
Tên trái: Trái Siêu Trọng / Tấn (Ton Ton no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể (Theo ý muốn)
Năng lực chi tiết: Phiên bản vượt trội hơn Kiro Kiro no Mi, cho phép tăng trọng lượng cơ thể lên tới hàng nghìn, thậm chí chục nghìn tấn để lao xuống đè bẹp đối thủ.
Chủ sở hữu hiện tại: Machvise
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_58',
    name: '[🍎] Trái Gợn Sóng / Lá Cờ (Hira Hira no Mi)',
    keywords: ['trái gợn sóng', 'trái lá cờ', 'hira hira', 'hira hira no mi', 'ripple-ripple'],
    content: `<devil_fruit>
Tên trái: Trái Gợn Sóng / Lá Cờ (Hira Hira no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể Mở rộng
Năng lực chi tiết: Cho phép biến bất cứ vật gì chạm vào (kể cả thép, thanh kiếm, đất đá) cũng như chính cơ thể mình trở nên mỏng nhẹ, mềm dẻo và bay phấp phới như vải cờ nhưng vẫn giữ nguyên độ cứng hay độ bén ban đầu.
Chủ sở hữu hiện tại: Diamante
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_59',
    name: '[🍎] Trái Đá Tảng (Ishi Ishi no Mi)',
    keywords: ['trái đá', 'trái đá tảng', 'ishi ishi', 'ishi ishi no mi', 'stone-stone'],
    content: `<devil_fruit>
Tên trái: Trái Đá Tảng (Ishi Ishi no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể Mở rộng
Năng lực chi tiết: Cho phép dung nhập cơ thể vào đá và thao túng khối đá khổng lồ xung quanh, kiến tạo tượng đá cao bằng cả thành phố hoặc ẩn thân di chuyển trong lòng đá.
Chủ sở hữu hiện tại: Pica
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_60',
    name: '[🍎] Trái Bút Lông (Fude Fude no Mi)',
    keywords: ['trái bút lông', 'trái nét vẽ', 'fude fude', 'fude fude no mi', 'brush-brush'],
    content: `<devil_fruit>
Tên trái: Trái Bút Lông (Fude Fude no Mi)
Phân loại hệ: Paramecia — Tạo Sinh Chất
Hình dáng quả: Dáng tựa phần đáy quả bầu với phần cổ hẹp rồi phình rộng bên dưới, chia hai mảng màu sáng tối; nửa dưới mang vân xoắn truyền thống, nửa trên phủ hoa văn móc câu độc đáo, đỉnh gắn cuống ngang uốn xoắn lên bên trái và xoắn xuống bên phải.
Năng lực chi tiết: Cho phép tạo và điều khiển mực vẽ, đồng thời biến mọi thứ do người dùng vẽ bằng bút lông trở thành vật thể hoặc sinh vật sống thật sự ngoài đời (chất lượng tùy theo tài hội họa).
Lịch sử & Tiền nhiệm: Từng do Kurozumi Kanjuro sở hữu cho đến khi qua đời tại Wano.
Chủ sở hữu hiện tại: Vô chủ (đã tái sinh)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_61',
    name: '[🍎] Trái Tĩnh Lặng (Nagi Nagi no Mi)',
    keywords: ['trái tĩnh lặng', 'trái im lặng', 'nagi nagi', 'nagi nagi no mi', 'calm-calm'],
    content: `<devil_fruit>
Tên trái: Trái Tĩnh Lặng (Nagi Nagi no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép tạo vùng cách âm vô hình triệt tiêu hoàn toàn mọi âm thanh truyền ra ngoài lẫn lọt vào trong, hoặc tắt tiếng mọi hành động của bản thân và mục tiêu.
Lịch sử & Tiền nhiệm: Từng do Donquixote Rosinante (Corazon) sở hữu cho đến khi hy sinh.
Chủ sở hữu hiện tại: Vô chủ (đã tái sinh)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_62',
    name: '[🍎] Trái Chữa Lành (Chiyu Chiyu no Mi)',
    keywords: ['trái chữa lành', 'trái trị thương', 'chiyu chiyu', 'chiyu chiyu no mi', 'heal-heal'],
    content: `<devil_fruit>
Tên trái: Trái Chữa Lành (Chiyu Chiyu no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép chữa lành tức thì mọi vết thương của sinh vật sống bằng nước mắt hoặc bồ công anh hồi phục, thậm chí có thể hồi nguyên vật vô tri bằng cách đánh đổi tuổi thọ của người dùng.
Chủ sở hữu hiện tại: Công chúa Mansherry
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_63',
    name: '[🍎] Trái Cuộn Giấy (Maki Maki no Mi)',
    keywords: ['trái cuộn giấy', 'trái quyển trục', 'maki maki', 'maki maki no mi', 'scroll-scroll'],
    content: `<devil_fruit>
Tên trái: Trái Cuộn Giấy (Maki Maki no Mi)
Phân loại hệ: Paramecia — Tạo Sinh Chất
Năng lực chi tiết: Cho phép tạo ra và điều khiển các cuộn giấy nhẫn thuật đặc biệt có khả năng hấp thụ, lưu trữ đồ vật, nước biển hoặc cả đòn tấn công năng lượng (như Bolo Breath) vào bên trong rồi phóng ngược trở ra.
Chủ sở hữu hiện tại: Raizo
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_64',
    name: '[🍎] Trái Linh Hồn (Soru Soru no Mi)',
    keywords: ['trái linh hồn', 'soru soru', 'soru soru no mi', 'soul-soul', 'homies'],
    content: `<devil_fruit>
Tên trái: Trái Linh Hồn (Soru Soru no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép rút linh hồn và tuổi thọ của bất kỳ ai tỏ ra sợ hãi người dùng, rồi thổi linh hồn vào vạn vật vô tri hay nguyên tố tự nhiên (mặt trời, mây sét, lửa, vũ khí) để tạo ra các Homies tuyệt đối trung thành. Những Homies mang mảnh linh hồn chính chủ sở hữu có sức mạnh vượt trội.
Lịch sử & Tiền nhiệm: Từng thuộc về Mẹ Carmel trước khi qua đời.
Chủ sở hữu hiện tại: Charlotte Linlin (Big Mom)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_65',
    name: '[🍎] Trái Gương Soi (Mira Mira no Mi)',
    keywords: ['trái gương', 'trái gương soi', 'mira mira', 'mira mira no mi', 'mirror-mirror', 'thế giới gương'],
    content: `<devil_fruit>
Tên trái: Trái Gương Soi (Mira Mira no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép tạo ra gương phản xạ ngược đòn đánh đối phương, biến sinh vật sống (kể cả bản thân) thành hình ảnh phản chiếu y hệt mục tiêu, và biến mọi chiếc gương thành cổng dẫn vào chiều không gian Thế Giới Gương (Mirro-World).
Chủ sở hữu hiện tại: Charlotte Brûlée
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_66',
    name: '[🍎] Trái Kẹo Ngọt (Pero Pero no Mi)',
    keywords: ['trái kẹo', 'trái kẹo ngọt', 'pero pero', 'pero pero no mi', 'lick-lick'],
    content: `<devil_fruit>
Tên trái: Trái Kẹo Ngọt (Pero Pero no Mi)
Phân loại hệ: Paramecia — Tạo Sinh Chất
Năng lực chi tiết: Cho phép tạo ra và điều khiển vô hạn kẹo đường, đông cứng thành bức tường, cầu thang, áo giáp, vũ khí hay bao bọc khiến đối thủ ngạt thở (kỵ nhiệt độ cao làm chảy kẹo).
Chủ sở hữu hiện tại: Charlotte Perospero
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_67',
    name: '[🍎] Trái Bánh Quy (Bisu Bisu no Mi)',
    keywords: ['trái bánh quy', 'bisu bisu', 'bisu bisu no mi', 'bis-bis'],
    content: `<devil_fruit>
Tên trái: Trái Bánh Quy (Bisu Bisu no Mi)
Phân loại hệ: Paramecia — Tạo Sinh Chất
Năng lực chi tiết: Cho phép tạo ra và điều khiển vô hạn bánh quy siêu cứng, chỉ cần vỗ tay là triệu hồi hàng loạt Binh Lính Bánh Quy chiến đấu ngang tầm cao thủ (dễ bị làm mềm khi dính nước).
Chủ sở hữu hiện tại: Charlotte Cracker
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_68',
    name: '[🍎] Trái Bơ Sữa (Bata Bata no Mi)',
    keywords: ['trái bơ', 'trái bơ sữa', 'bata bata', 'bata bata no mi', 'butter-butter'],
    content: `<devil_fruit>
Tên trái: Trái Bơ Sữa (Bata Bata no Mi)
Phân loại hệ: Paramecia — Tạo Sinh Chất
Năng lực chi tiết: Cho phép tạo ra và điều khiển bơ lỏng hoặc đặc để trói giữ, khống chế đối thủ từ xa.
Chủ sở hữu hiện tại: Charlotte Galette
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_69',
    name: '[🍎] Trái Sách Vở (Buku Buku no Mi)',
    keywords: ['trái sách', 'trái sách vở', 'buku buku', 'buku buku no mi', 'book-book'],
    content: `<devil_fruit>
Tên trái: Trái Sách Vở (Buku Buku no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép điều khiển sách bay lượn, tạo ảo giác không gian sách và giam cầm sinh vật sống vĩnh viễn không già đi bên trong các trang sách (chỉ thoát ra khi sách bị đốt cháy).
Chủ sở hữu hiện tại: Charlotte Mont-d'Or
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_70',
    name: '[🍎] Trái Kem Tươi (Kuri Kuri no Mi)',
    keywords: ['trái kem', 'trái kem tươi', 'kuri kuri', 'kuri kuri no mi', 'cream-cream'],
    content: `<devil_fruit>
Tên trái: Trái Kem Tươi (Kuri Kuri no Mi)
Phân loại hệ: Paramecia — Tạo Sinh Chất
Năng lực chi tiết: Cho phép tạo ra và điều khiển kem ngọt đặc quánh có thể gây bỏng rát da thịt khi phủ lên cơ thể đối phương.
Chủ sở hữu hiện tại: Charlotte Opera
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_71',
    name: '[🍎] Trái Vắt Kiệt (Shibo Shibo no Mi)',
    keywords: ['trái vắt kiệt', 'trái vắt nước', 'shibo shibo', 'shibo shibo no mi', 'wring-wring'],
    content: `<devil_fruit>
Tên trái: Trái Vắt Kiệt (Shibo Shibo no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép vắt kiệt chất lỏng (kể cả nước, độc tố hay sinh lực) ra khỏi sinh vật sống lẫn vật vô tri, rồi hấp thụ lượng chất lỏng đó vào cơ thể mình để phình to kích thước, gia tăng sức mạnh và tung nhát chém sóng nước khổng lồ.
Chủ sở hữu hiện tại: Charlotte Smoothie
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_72',
    name: '[🍎] Trái Ký Ức (Memo Memo no Mi)',
    keywords: ['trái ký ức', 'trái ghi nhớ', 'memo memo', 'memo memo no mi', 'memo-memo'],
    content: `<devil_fruit>
Tên trái: Trái Ký Ức (Memo Memo no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép kéo ký ức trong đầu người khác ra dưới dạng cuộn phim nhựa, tự do cắt bỏ, thay thế, chỉnh sửa hoặc chiếu lại ký ức khiến mục tiêu quên sạch hoặc tin vào ký ức giả.
Chủ sở hữu hiện tại: Charlotte Pudding
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_73',
    name: '[🍎] Trái Bánh Dẻo Mochi (Mochi Mochi no Mi)',
    keywords: ['trái mochi', 'trái bánh dẻo', 'mochi mochi', 'mochi mochi no mi', 'mochi-mochi', 'paramecia đặc biệt'],
    content: `<devil_fruit>
Tên trái: Trái Bánh Dẻo Mochi (Mochi Mochi no Mi)
Phân loại hệ: Paramecia Đặc Biệt (Special Paramecia — duy nhất được biết đến)
Hình dáng quả: Quả tròn màu trắng kem phủ vân xoắn đặc trưng; nửa dưới thắt eo nhỏ lại rồi phình thành đế dẹt giống bánh mochi nướng nở phồng phần đỉnh, trên đầu có cuống xanh xoắn một đầu.
Năng lực chi tiết: Cho phép tạo ra, điều khiển và biến chính cơ thể thành mochi dẻo dính (có thể phân tách cơ thể né đòn hệt hệ Logia khi kết hợp Haki Quan Sát thấu thị tương lai, và biến môi trường thành mochi khi Thức Tỉnh).
Chủ sở hữu hiện tại: Charlotte Katakuri
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_74',
    name: '[🍎] Trái Đèn Thần (Hoya Hoya no Mi)',
    keywords: ['trái đèn thần', 'trái thần đèn', 'hoya hoya', 'hoya hoya no mi', 'puff-puff'],
    content: `<devil_fruit>
Tên trái: Trái Đèn Thần (Hoya Hoya no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể (Theo ý muốn)
Năng lực chi tiết: Biến người dùng thành "người đèn thần", mỗi khi xoa bụng sẽ triệu hồi một vị thần đèn khổng lồ cầm đại đao đầy uy lực lao ra chiến đấu thay.
Chủ sở hữu hiện tại: Charlotte Daifuku
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_75',
    name: '[🍎] Trái Nhiệt Lượng (Netsu Netsu no Mi)',
    keywords: ['trái nhiệt lượng', 'trái tỏa nhiệt', 'netsu netsu', 'netsu netsu no mi', 'heat-heat'],
    content: `<devil_fruit>
Tên trái: Trái Nhiệt Lượng (Netsu Netsu no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể (Theo ý muốn)
Năng lực chi tiết: Cho phép tỏa ra nhiệt lượng cực cao từ cơ thể, truyền nhiệt nung chảy vũ khí đối thủ hoặc làm sôi sục cả một vùng biển rộng lớn khi nhúng tay xuống nước.
Chủ sở hữu hiện tại: Charlotte Oven
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_76',
    name: '[🍎] Trái Nấu Nướng (Kuku Kuku no Mi)',
    keywords: ['trái nấu nướng', 'trái ẩm thực', 'kuku kuku', 'kuku kuku no mi', 'cook-cook'],
    content: `<devil_fruit>
Tên trái: Trái Nấu Nướng (Kuku Kuku no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép biến mọi vật thể vô tri (cây cối, tòa nhà, đất đá) thành thức ăn giàu dinh dưỡng cứu đói, tuy nhiên hương vị của chúng khá dở.
Chủ sở hữu hiện tại: Streusen
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_77',
    name: '[🍎] Trái Hợp Thể (Gocha Gocha no Mi)',
    keywords: ['trái hợp thể', 'trái chồng chất', 'gocha gocha', 'gocha gocha no mi', 'pile-pile'],
    content: `<devil_fruit>
Tên trái: Trái Hợp Thể (Gocha Gocha no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép người dùng hợp nhất cơ thể mình với những người khác để tạo thành một chiến binh khổng lồ chung sức mạnh.
Chủ sở hữu hiện tại: Charlotte Newshi
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_78',
    name: '[🍎] Trái Đẩy Đất / Đất Sét (Oshi Oshi no Mi)',
    keywords: ['trái đẩy đất', 'trái đất sét', 'oshi oshi', 'oshi oshi no mi', 'push-push'],
    content: `<devil_fruit>
Tên trái: Trái Đẩy Đất / Đất Sét (Oshi Oshi no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép đẩy, nhào nặn và đào xuyên qua mặt đất lẫn tường đá dễ dàng như đất sét mềm mà không gây sụp đổ công trình phía trên (từng tạo ra Tầng 5.5 bí mật tại Impel Down).
Chủ sở hữu hiện tại: Morley (Quân Cách Mạng)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_79',
    name: '[🍎] Trái Cổ Vũ / Khích Lệ (Kobu Kobu no Mi)',
    keywords: ['trái cổ vũ', 'trái khích lệ', 'kobu kobu', 'kobu kobu no mi', 'pump-pump'],
    content: `<devil_fruit>
Tên trái: Trái Cổ Vũ / Khích Lệ (Kobu Kobu no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép vung cờ hô hào cổ vũ để đánh thức ý chí chiến đấu và khai phóng tiềm năng thể chất ẩn giấu trong những người nghe thấy, biến thường dân thành chiến binh mạnh mẽ.
Chủ sở hữu hiện tại: Belo Betty (Quân Cách Mạng)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_80',
    name: '[🍎] Trái Bánh Kibi / Thuần Hóa (Kibi Kibi no Mi)',
    keywords: ['trái bánh kibi', 'trái thuần hóa', 'kibi kibi', 'kibi kibi no mi', 'millet-millet', 'kibi dango'],
    content: `<devil_fruit>
Tên trái: Trái Bánh Kibi / Thuần Hóa (Kibi Kibi no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể Mở rộng
Năng lực chi tiết: Cho phép véo má tạo ra những viên bánh dango (kibi dango) thơm ngon nhưng không gây no; bất kỳ động vật hay người ăn trái SMILE nào ăn phải sẽ lập tức bị thuần hóa và tuyệt đối nghe lệnh người dùng trong vòng một tháng.
Chủ sở hữu hiện tại: Kurozumi Tama (Otama)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_81',
    name: '[🍎] Trái Thời Gian (Toki Toki no Mi)',
    keywords: ['trái thời gian', 'toki toki', 'toki toki no mi', 'time-time'],
    content: `<devil_fruit>
Tên trái: Trái Thời Gian (Toki Toki no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép đưa chính bản thân hoặc người khác nhảy vượt thời gian tiến tới tương lai (không thể quay ngược về quá khứ).
Lịch sử & Tiền nhiệm: Từng thuộc về Kouzuki Toki (vợ của Kouzuki Oden) cho đến khi bà qua đời tại Wano.
Chủ sở hữu hiện tại: Vô chủ (đã tái sinh)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_82',
    name: '[🍎] Trái Chín Muồi / Mục Rữa (Juku Juku no Mi)',
    keywords: ['trái chín muồi', 'trái mục rữa', 'juku juku', 'juku juku no mi', 'ripe-ripe'],
    content: `<devil_fruit>
Tên trái: Trái Chín Muồi / Mục Rữa (Juku Juku no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép đẩy nhanh quá trình trưởng thành hoặc mục nát của bất kỳ sinh vật sống hay vật thể nào mà người dùng chạm tay vào (từng giúp Momonosuke trưởng thành tức thì thêm 20 tuổi).
Chủ sở hữu hiện tại: Shinobu
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_83',
    name: '[🍎] Trái Bệnh Tật (Shiku Shiku no Mi)',
    keywords: ['trái bệnh tật', 'trái dịch bệnh', 'shiku shiku', 'shiku shiku no mi', 'sick-sick'],
    content: `<devil_fruit>
Tên trái: Trái Bệnh Tật (Shiku Shiku no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép gieo rắc đủ loại dịch bệnh kỳ dị lây nhiễm cho đối thủ (kể cả bệnh biến đổi giới tính; có thể bị kháng lại nếu mục tiêu vận Haki cực mạnh).
Chủ sở hữu hiện tại: Doc Q (Băng Râu Đen)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_84',
    name: '[🍎] Trái Dịch Chuyển (Wapu Wapu no Mi)',
    keywords: ['trái dịch chuyển', 'trái tức thời', 'wapu wapu', 'wapu wapu no mi', 'warp-warp'],
    content: `<devil_fruit>
Tên trái: Trái Dịch Chuyển (Wapu Wapu no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép dịch chuyển tức thời bản thân cùng đồng đội từ địa điểm này sang địa điểm khác trong phạm vi năng lực.
Chủ sở hữu hiện tại: Van Augur (Băng Râu Đen)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_85',
    name: '[🍎] Trái Siêu Lực (Riki Riki no Mi)',
    keywords: ['trái siêu lực', 'trái sức mạnh', 'riki riki', 'riki riki no mi', 'strong-strong'],
    content: `<devil_fruit>
Tên trái: Trái Siêu Lực (Riki Riki no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể Vĩnh viễn
Năng lực chi tiết: Ban cho người dùng sức mạnh thể chất siêu phàm kinh khủng, đủ sức nhấc bổng và ném bay cả một ngọn núi đá khổng lồ bằng tay không.
Chủ sở hữu hiện tại: Jesus Burgess (Băng Râu Đen)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_86',
    name: '[🍎] Trái Trí Não (Nomi Nomi no Mi)',
    keywords: ['trái trí não', 'trái bộ não', 'nomi nomi', 'nomi nomi no mi', 'brain-brain', 'punk records'],
    content: `<devil_fruit>
Tên trái: Trái Trí Não (Nomi Nomi no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể Vĩnh viễn
Năng lực chi tiết: Cho phép bộ não lưu trữ lượng tri thức vô hạn và nhớ chính xác mọi điều từng học suốt đời; tác dụng phụ là hộp sọ và bộ não không ngừng phình to theo lượng kiến thức tích lũy.
Lịch sử & Tiền nhiệm: Từng thuộc về Tiến sĩ Vegapunk (lưu giữ thành Punk Records) trước khi bản thể Stella qua đời tại Egghead.
Chủ sở hữu hiện tại: Vô chủ / Đang đồng bộ tại Punk Records
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_87',
    name: '[🍎] Trái Đảo Hoang / Đồng Hóa Đảo (Shima Shima no Mi)',
    keywords: ['trái đảo', 'trái hòn đảo', 'shima shima', 'shima shima no mi', 'isle-isle'],
    content: `<devil_fruit>
Tên trái: Trái Đảo / Đồng Hóa Đảo (Shima Shima no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể Mở rộng
Năng lực chi tiết: Cho phép người dùng hòa nhập bản thể vào cả một hòn đảo, cảm nhận mọi động tĩnh trên đảo và trực tiếp điều khiển địa hình, đất đá, công trình trên đảo tấn công kẻ địch (nhưng cũng chịu đau nếu đảo bị phá hủy nặng).
Chủ sở hữu hiện tại: Avalo Pizarro (Băng Râu Đen)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_88',
    name: '[🍎] Trái Rượu Cồn (Gabu Gabu no Mi)',
    keywords: ['trái rượu', 'trái rượu cồn', 'gabu gabu', 'gabu gabu no mi', 'glug-glug'],
    content: `<devil_fruit>
Tên trái: Trái Rượu Cồn (Gabu Gabu no Mi)
Phân loại hệ: Paramecia (chưa công bố phân nhóm chi tiết)
Năng lực chi tiết: Ban cho các năng lực liên quan đến rượu cồn, bao gồm phun lửa rượu và tạo bong bóng rượu tấn công.
Chủ sở hữu hiện tại: Vasco Shot (Băng Râu Đen)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_89',
    name: '[🍎] Trái Roi Da / Điều Khiển (Muchi Muchi no Mi)',
    keywords: ['trái roi', 'trái roi da', 'muchi muchi', 'muchi muchi no mi', 'whip-whip'],
    content: `<devil_fruit>
Tên trái: Trái Roi Da (Muchi Muchi no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép quất roi buộc bất cứ thứ gì bị đánh trúng (kể cả vật vô tri như tòa nhà, nền đất lẫn sinh vật) phải răm rắp tuân theo mệnh lệnh của người dùng.
Chủ sở hữu hiện tại: Chuẩn Đô Đốc Kujaku (SWORD)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_90',
    name: '[🍎] Trái Cưỡi Lái (Nori Nori no Mi)',
    keywords: ['trái cưỡi lái', 'trái điều khiển', 'nori nori', 'nori nori no mi', 'ride-ride'],
    content: `<devil_fruit>
Tên trái: Trái Cưỡi Lái (Nori Nori no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép toàn quyền điều khiển bất cứ thứ gì người dùng cưỡi lên trên, từ thú biển, vũ khí cho đến cả Pacifista.
Chủ sở hữu hiện tại: Phó Đô Đốc Bluegrass
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_91',
    name: '[🍎] Trái Đại Bác (Tsutsu Tsutsu no Mi)',
    keywords: ['trái đại bác', 'trái pháo', 'tsutsu tsutsu', 'tsutsu tsutsu no mi'],
    content: `<devil_fruit>
Tên trái: Trái Đại Bác (Tsutsu Tsutsu no Mi)
Phân loại hệ: Paramecia — Biến đổi Cơ thể (Theo ý muốn)
Năng lực chi tiết: Cho phép biến các bộ phận cơ thể (như đầu hoặc tay) thành nòng đại bác để bắn pháo trực tiếp.
Chủ sở hữu hiện tại: Phó Đô Đốc Urban
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_92',
    name: '[🍎] Trái Phóng To / Sinh Trưởng (Iku Iku no Mi)',
    keywords: ['trái phóng to', 'trái sinh trưởng', 'iku iku', 'iku iku no mi', 'grow-grow'],
    content: `<devil_fruit>
Tên trái: Trái Phóng To / Sinh Trưởng (Iku Iku no Mi)
Phân loại hệ: Paramecia — Thao túng Môi trường
Năng lực chi tiết: Cho phép phóng đại kích thước các vật thể vô cơ xung quanh lên gấp nhiều lần (như phóng to sách vở thành cỡ người khổng lồ tại Thư viện Cú ở Elbaph).
Chủ sở hữu hiện tại: Biblo
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_93',
    name: '[🍎] Trái Mũi Tên / Vector (Aro Aro no Mi)',
    keywords: ['trái mũi tên', 'trái vector mũi tên', 'aro aro', 'aro aro no mi', 'arrow-arrow'],
    content: `<devil_fruit>
Tên trái: Trái Mũi Tên (Aro Aro no Mi)
Phân loại hệ: Paramecia — Tạo Sinh Chất
Năng lực chi tiết: Cho phép tạo ra và điều khiển những dải mũi tên định hướng (vector) để định sẵn đường bay đòn tấn công, trói buộc, dẫn hướng hoặc đâm xuyên mục tiêu.
Chủ sở hữu hiện tại: Gunko (Kỵ Sĩ Thần)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_94',
    name: '[🍎] Trái Dây Gai (Iba Iba no Mi)',
    keywords: ['trái dây gai', 'trái bụi gai', 'iba iba', 'iba iba no mi', 'thorn-thorn'],
    content: `<devil_fruit>
Tên trái: Trái Dây Gai (Iba Iba no Mi)
Phân loại hệ: Paramecia — Tạo Sinh Chất
Năng lực chi tiết: Cho phép tạo ra và quấn các dây leo đầy gai sắc nhọn quanh bản thân lẫn đối thủ để phòng thủ, trói buộc và gây sát thương mỗi khi nạn nhân bị người thân chạm vào.
Chủ sở hữu hiện tại: Thánh Shepherd Sommers (Kỵ Sĩ Thần)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_95',
    name: '[🍎] Trái Paramecia Chưa Rõ Tên (Chuyển Hóa Sát Thương — Urouge)',
    keywords: ['trái của urouge', 'urouge', 'paramecia chưa rõ tên', 'chuyển hóa sát thương', 'unnamed paramecia'],
    content: `<devil_fruit>
Tên trái: Trái Ác Quỷ Paramecia chưa công bố tên chính thức (của Urouge)
Phân loại hệ: Paramecia — Biến đổi Cơ thể (Theo ý muốn)
Năng lực chi tiết: Cho phép hấp thụ sát thương vật lý mà bản thân gánh chịu rồi chuyển hóa trực tiếp thành sức mạnh thể chất và cơ bắp phình to khổng lồ để phản công áp đảo.
Chủ sở hữu hiện tại: "Quái Tăng" Urouge
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },

  // ==================== HỆ ZOAN (UID 96 – 137) ====================
  {
    id: 'op_builtin_df_96',
    name: '[✨] Trái Người - Mẫu Đại Phật (Hito Hito no Mi, Model: Daibutsu)',
    keywords: ['trái đại phật', 'trái phật tổ', 'hito hito no mi model daibutsu', 'daibutsu', 'sengoku'],
    content: `<devil_fruit>
Tên trái: Trái Người — Mẫu Đại Phật (Hito Hito no Mi, Model: Daibutsu)
Phân loại hệ: Zoan Thần Thoại (Mythical Zoan)
Năng lực chi tiết: Cho phép biến thân thành một pho tượng Đại Phật bằng vàng khổng lồ (dạng toàn thú hoặc bán lai), sở hữu sức mạnh vật lý áp đảo và khả năng phát ra sóng xung kích vàng rực cực mạnh từ lòng bàn tay.
Chủ sở hữu hiện tại: Cựu Thủy Sư Đô Đốc Sengoku
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_97',
    name: '[🐉] Trái Bò - Mẫu Bò Rừng (Ushi Ushi no Mi, Model: Bison)',
    keywords: ['trái bò rừng', 'ushi ushi', 'ushi ushi no mi model bison', 'model bison', 'bison'],
    content: `<devil_fruit>
Tên trái: Trái Bò — Mẫu Bò Rừng (Ushi Ushi no Mi, Model: Bison)
Phân loại hệ: Zoan Thường
Hình dáng quả: Hình dáng giống quả dâu tây mang nét đầu bò rừng đen có cặp sừng trắng, phủ hoa văn xoắn ốc trừ phần sừng, đỉnh có cuống xanh chữ T nhô ra từ đài quả.
Năng lực chi tiết: Cho phép biến thành bò rừng hoàn toàn hoặc dạng lai người-bò rừng, tăng mạnh tốc độ húc, sức bền và lực va chạm.
Chủ sở hữu hiện tại: Dalton
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_98',
    name: '[🐉] Trái Bò - Mẫu Hươu Cao Cổ (Ushi Ushi no Mi, Model: Giraffe)',
    keywords: ['trái hươu cao cổ', 'ushi ushi no mi model giraffe', 'model giraffe', 'giraffe'],
    content: `<devil_fruit>
Tên trái: Trái Bò — Mẫu Hươu Cao Cổ (Ushi Ushi no Mi, Model: Giraffe)
Phân loại hệ: Zoan Thường
Hình dáng quả: Quả màu đỏ mang hình dáng nải chuối phủ vân xoắn, nối với nhau bằng cuống xanh nhạt; bên trong ruột màu vàng cũng có hoa văn xoắn ốc.
Năng lực chi tiết: Cho phép biến thành hươu cao cổ hoàn toàn hoặc dạng lai, tận dụng chiếc cổ siêu dài và tứ chi chắc khỏe kết hợp Lục Thức (đặc biệt Rankyaku) tạo các đòn đá chém cực rộng; Kaku đã đạt cảnh giới Thức Tỉnh.
Chủ sở hữu hiện tại: Kaku (CP0)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_99',
    name: '[🐉] Trái Người (Hito Hito no Mi)',
    keywords: ['trái người', 'trái con người', 'hito hito no mi', 'human-human', 'chopper'],
    content: `<devil_fruit>
Tên trái: Trái Người (Hito Hito no Mi — Không có mẫu phụ)
Phân loại hệ: Zoan Thường
Hình dáng quả: Quả hình cây nấm có mũ đỏ, thân trắng ngà (giống nấm độc tán đỏ) kèm cuống trên đỉnh và hoa văn xoắn ốc chữ S.
Năng lực chi tiết: Khi động vật ăn phải sẽ có khả năng biến sang dạng người hoặc nửa người nửa thú, đồng thời được khai sáng trí tuệ ngang con người và nói được tiếng người.
Chủ sở hữu hiện tại: Tony Tony Chopper
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_100',
    name: '[✨] Trái Người - Mẫu Đại Tăng Yêu Quái (Hito Hito no Mi, Model: Onyudo)',
    keywords: ['trái onyudo', 'trái đại tăng', 'hito hito no mi model onyudo', 'onyudo', 'onimaru'],
    content: `<devil_fruit>
Tên trái: Trái Người — Mẫu Onyudo (Hito Hito no Mi, Model: Onyudo)
Phân loại hệ: Zoan Thần Thoại (Mythical Zoan)
Năng lực chi tiết: Cho phép biến thân thành yêu quái nhà sư khổng lồ Onyudo (dạng hoàn toàn hoặc dạng lai), đồng thời ban cho trí tuệ và tiếng nói như con người.
Chủ sở hữu hiện tại: Cáo thần Onimaru (Gyukimaru)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_101',
    name: '[🐉] Trái Chim - Mẫu Chim Ưng (Tori Tori no Mi, Model: Falcon)',
    keywords: ['trái chim ưng', 'tori tori no mi model falcon', 'model falcon', 'falcon', 'pell'],
    content: `<devil_fruit>
Tên trái: Trái Chim — Mẫu Chim Ưng (Tori Tori no Mi, Model: Falcon)
Phân loại hệ: Zoan Thường
Năng lực chi tiết: Cho phép hóa thành chim ưng hoàn toàn hoặc dạng lai người-ưng, sở hữu năng lực bay lượn siêu tốc (một trong số rất ít Trái Ác Quỷ ban khả năng bay thật sự) cùng thị lực và móng vuốt sắc bén.
Chủ sở hữu hiện tại: Pell (Vương quốc Alabasta)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_102',
    name: '[✨] Trái Chim - Mẫu Phượng Hoàng (Tori Tori no Mi, Model: Phoenix)',
    keywords: ['trái phượng hoàng', 'tori tori no mi model phoenix', 'model phoenix', 'phượng hoàng lửa xanh', 'marco'],
    content: `<devil_fruit>
Tên trái: Trái Chim — Mẫu Phượng Hoàng (Tori Tori no Mi, Model: Phoenix)
Phân loại hệ: Zoan Thần Thoại (Mythical Zoan)
Năng lực chi tiết: Cho phép hóa thành Phượng Hoàng lửa xanh hoặc dạng lai (kể cả biến đổi từng bộ phận riêng lẻ thành cánh/móng), bay lượn tự do và sử dụng "Ngọn Lửa Tái Sinh" màu xanh lam chữa lành tức thì gần như mọi vết thương chí mạng cho bản thân lẫn hỗ trợ hồi phục người khác.
Chủ sở hữu hiện tại: Marco
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_103',
    name: '[🐉] Trái Chim - Mẫu Hải Âu Lớn (Tori Tori no Mi, Model: Albatross)',
    keywords: ['trái hải âu', 'trái albatross', 'tori tori no mi model albatross', 'albatross', 'morgans'],
    content: `<devil_fruit>
Tên trái: Trái Chim — Mẫu Hải Âu Lớn (Tori Tori no Mi, Model: Albatross)
Phân loại hệ: Zoan Thường
Năng lực chi tiết: Cho phép biến thành chim hải âu lớn hoặc dạng lai người-hải âu (tuy nhiên Morgans chủ yếu giữ dạng lai để che giấu nhân dạng thật và tăng thể lực, không giỏi bay).
Chủ sở hữu hiện tại: "Big News" Morgans
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_104',
    name: '[🐉] Trái Chó - Mẫu Chó Lạp Xưởng (Inu Inu no Mi, Model: Dachshund)',
    keywords: ['trái chó lạp xưởng', 'inu inu no mi model dachshund', 'dachshund', 'lassoo'],
    content: `<devil_fruit>
Tên trái: Trái Chó — Mẫu Chó Lạp Xưởng (Inu Inu no Mi, Model: Dachshund)
Phân loại hệ: Zoan Thường (được truyền vào vật vô tri)
Năng lực chi tiết: Cho phép biến thành chó lạp xưởng hoàn toàn hoặc dạng lai chó-súng, tự do chạy nhảy và hắt hơi bắn ra đạn bóng chày phát nổ.
Chủ sở hữu hiện tại: Khẩu súng đại bác Lassoo của Babe (Mr. 4)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_105',
    name: '[🐉] Trái Chó - Mẫu Chó Rừng Jackal (Inu Inu no Mi, Model: Jackal)',
    keywords: ['trái chó rừng', 'trái jackal', 'inu inu no mi model jackal', 'jackal', 'chaka'],
    content: `<devil_fruit>
Tên trái: Trái Chó — Mẫu Chó Rừng (Inu Inu no Mi, Model: Jackal)
Phân loại hệ: Zoan Thường
Năng lực chi tiết: Cho phép hóa thành chó rừng Jackal hoặc dạng lai người-chó rừng, gia tăng vượt trội sức mạnh cận chiến, tốc độ và sự nhanh nhẹn.
Chủ sở hữu hiện tại: Chaka (Vương quốc Alabasta)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_106',
    name: '[🐉] Trái Chó - Mẫu Sói (Inu Inu no Mi, Model: Wolf)',
    keywords: ['trái sói', 'trái người sói', 'inu inu no mi model wolf', 'model wolf', 'jabra'],
    content: `<devil_fruit>
Tên trái: Trái Chó — Mẫu Sói (Inu Inu no Mi, Model: Wolf)
Phân loại hệ: Zoan Thường (Hệ Ăn Thịt)
Năng lực chi tiết: Cho phép biến thân thành sói hoặc dạng lai tương tự người sói với móng vuốt, răng nanh sắc bén và sức mạnh thể chất cực hung dữ của loài săn mồi ăn thịt.
Chủ sở hữu hiện tại: Jabra
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_107',
    name: '[🐉] Trái Chó - Mẫu Chồn Tanuki (Inu Inu no Mi, Model: Tanuki)',
    keywords: ['trái chồn tanuki', 'trái tanuki', 'inu inu no mi model tanuki', 'tanuki', 'bunbuku'],
    content: `<devil_fruit>
Tên trái: Trái Chó — Mẫu Chồn Tanuki (Inu Inu no Mi, Model: Tanuki)
Phân loại hệ: Zoan Thường (được truyền vào vật vô tri)
Năng lực chi tiết: Cho phép biến thành chồn chó Tanuki hoàn toàn hoặc dạng lai ấm trà-tanuki có sinh mạng và cảm xúc như thú cưng.
Chủ sở hữu hiện tại: Ấm trà Bunbuku của Kouzuki Sukiyaki
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_108',
    name: '[✨] Trái Chó - Mẫu Cửu Vĩ Hồ (Inu Inu no Mi, Model: Kyubi no Kitsune)',
    keywords: ['trái cửu vĩ hồ', 'cửu vĩ hồ', 'inu inu no mi model kyubi', 'kyubi no kitsune', 'nine-tailed fox', 'catarina devon'],
    content: `<devil_fruit>
Tên trái: Trái Chó — Mẫu Cửu Vĩ Hồ (Inu Inu no Mi, Model: Kyubi no Kitsune)
Phân loại hệ: Zoan Thần Thoại (Mythical Zoan)
Năng lực chi tiết: Cho phép biến thân thành Cửu Vĩ Hồ (cáo chín đuôi) hoặc dạng lai, đồng thời sở hữu năng lực huyễn thuật giả dạng hoàn hảo ngoại hình lẫn trang phục của bất kỳ ai (chỉ cần chạm vào đối tượng).
Chủ sở hữu hiện tại: Catarina Devon (Băng Râu Đen)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_109',
    name: '[✨] Trái Chó - Mẫu Thần Sói Okuchi no Makami (Inu Inu no Mi, Model: Okuchi no Makami)',
    keywords: ['trái thần sói', 'trái sói thần', 'okuchi no makami', 'inu inu no mi model okuchi', 'yamato'],
    content: `<devil_fruit>
Tên trái: Trái Chó — Mẫu Thần Sói Bảo Hộ (Inu Inu no Mi, Model: Okuchi no Makami)
Phân loại hệ: Zoan Thần Thoại (Mythical Zoan)
Hình dáng quả: Quả tròn hơi dẹt màu cam giống quả hồng, phần lớn bề mặt nhẵn nhưng có vòng hoa văn xoắn ốc hình móc câu kéo từ cuống xuống nửa thân quả; trên đỉnh có chùm lá nâu nhỏ và cuống cam nhạt xoắn lên bên trái.
Năng lực chi tiết: Cho phép hóa thành Thần Sói bảo hộ Wano — Okuchi no Makami (dạng toàn thú hoặc dạng lai), kèm năng lực tạo băng giá, phun hơi thở băng giá Namuji Glacier và tạo lớp giáp băng phòng ngự.
Chủ sở hữu hiện tại: Yamato
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_110',
    name: '[🐉] Trái Chó - Mẫu Chó Săn (Inu Inu no Mi, Model: Hound)',
    keywords: ['trái chó săn', 'inu inu no mi model hound', 'model hound', 'vice admiral hound'],
    content: `<devil_fruit>
Tên trái: Trái Chó — Mẫu Chó Săn (Inu Inu no Mi, Model: Hound)
Phân loại hệ: Zoan Thường
Năng lực chi tiết: Cho phép biến thành chó săn hoàn toàn hoặc dạng lai người-chó săn với khứu giác nhạy bén và sức cắn xé mạnh mẽ.
Chủ sở hữu hiện tại: Phó Đô Đốc Hound
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_111',
    name: '[🐉] Trái Ngựa (Uma Uma no Mi)',
    keywords: ['trái ngựa', 'uma uma no mi', 'horse-horse', 'pierre'],
    content: `<devil_fruit>
Tên trái: Trái Ngựa (Uma Uma no Mi — Không có mẫu phụ)
Phân loại hệ: Zoan Thường
Năng lực chi tiết: Cho phép biến thân thành ngựa hoặc dạng lai; vì người ăn là chim nên dạng lai trông như một con thiên mã có cánh.
Chủ sở hữu hiện tại: Chim cưng Pierre của Gan Fall
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_112',
    name: '[✨] Trái Ngựa - Mẫu Thiên Mã Pegasus (Uma Uma no Mi, Model: Pegasus)',
    keywords: ['trái thiên mã', 'trái pegasus', 'uma uma no mi model pegasus', 'pegasus', 'stronger'],
    content: `<devil_fruit>
Tên trái: Trái Ngựa — Mẫu Thiên Mã Pegasus (Uma Uma no Mi, Model: Pegasus)
Phân loại hệ: Zoan Thần Thoại (Mythical Zoan)
Năng lực chi tiết: Cho phép biến thành Thiên Mã Pegasus có đôi cánh khổng lồ hoặc dạng lai, bay lượn trên bầu trời chở người chiến đấu.
Chủ sở hữu hiện tại: Chiến mã Stronger của Doc Q (Băng Râu Đen)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_113',
    name: '[🐉] Trái Mèo - Mẫu Báo Đốm (Neko Neko no Mi, Model: Leopard)',
    keywords: ['trái báo đốm', 'trái báo hoa mai', 'neko neko no mi model leopard', 'model leopard', 'rob lucci'],
    content: `<devil_fruit>
Tên trái: Trái Mèo — Mẫu Báo Đốm (Neko Neko no Mi, Model: Leopard)
Phân loại hệ: Zoan Thường (Hệ Ăn Thịt)
Hình dáng quả: Hình dáng giống đầu một con báo đốm có đầy đủ đốm lông và đôi tai mang vân xoắn bên trong, đỉnh gắn cuống xanh chữ T uốn cong một đầu.
Năng lực chi tiết: Cho phép hóa thành báo đốm hoặc dạng lai người-báo cực kỳ tàn bạo, tốc độ và lực sát thương cận chiến vượt bậc; Rob Lucci đã đạt cảnh giới Thức Tỉnh với dải mây lửa đen quấn quanh vai.
Chủ sở hữu hiện tại: Rob Lucci (CP0)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_114',
    name: '[🦖] Trái Mèo - Mẫu Hổ Răng Kiếm (Neko Neko no Mi, Model: Saber Tiger)',
    keywords: ['trái hổ răng kiếm', 'neko neko no mi model saber tiger', 'saber tiger', 'saber-toothed tiger'],
    content: `<devil_fruit>
Tên trái: Trái Mèo — Mẫu Hổ Răng Kiếm (Neko Neko no Mi, Model: Saber Tiger)
Phân loại hệ: Zoan Cổ Đại (Ancient Zoan)
Năng lực chi tiết: Cho phép biến thành Hổ Răng Kiếm tiền sử khổng lồ hoặc dạng lai, sở hữu cặp răng nanh dài sắc lẹm, sức cắn kinh khủng cùng tốc độ và độ bền vượt trội của Zoan Cổ Đại.
Chủ sở hữu hiện tại: Who's-Who
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_115',
    name: '[🐉] Trái Voi (Zou Zou no Mi)',
    keywords: ['trái voi', 'zou zou no mi', 'elephant-elephant', 'funkfreed'],
    content: `<devil_fruit>
Tên trái: Trái Voi (Zou Zou no Mi — Không có mẫu phụ)
Phân loại hệ: Zoan Thường (được truyền vào vật vô tri)
Năng lực chi tiết: Cho phép biến hình thành voi hoàn toàn hoặc dạng lai kiếm-voi, giúp thanh kiếm có thể tự vươn dài vòi tấn công hoặc hóa voi khổng lồ đè bẹp kẻ địch.
Chủ sở hữu hiện tại: Thanh kiếm Funkfreed của Spandam
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_116',
    name: '[🦖] Trái Voi - Mẫu Voi Ma Mút (Zou Zou no Mi, Model: Mammoth)',
    keywords: ['trái voi ma mút', 'trái ma mút', 'zou zou no mi model mammoth', 'mammoth'],
    content: `<devil_fruit>
Tên trái: Trái Voi — Mẫu Voi Ma Mút (Zou Zou no Mi, Model: Mammoth)
Phân loại hệ: Zoan Cổ Đại (Ancient Zoan)
Năng lực chi tiết: Cho phép hóa thành Voi Ma Mút tiền sử đồ sộ hoặc dạng lai nhân thú, sở hữu lớp da dày, cặp ngà khổng lồ, sức phá hủy kinh hoàng và sức bền càn lướt bền bỉ.
Chủ sở hữu hiện tại: Jack Hạn Hán
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_117',
    name: '[🦖] Trái Khủng Long - Mẫu Allosaurus (Ryu Ryu no Mi, Model: Allosaurus)',
    keywords: ['trái allosaurus', 'ryu ryu no mi model allosaurus', 'allosaurus', 'x drake'],
    content: `<devil_fruit>
Tên trái: Trái Khủng Long — Mẫu Allosaurus (Ryu Ryu no Mi, Model: Allosaurus)
Phân loại hệ: Zoan Cổ Đại (Ancient Zoan)
Năng lực chi tiết: Cho phép biến thành khủng long săn mồi cổ đại Allosaurus hoặc dạng lai, sở hữu bộ hàm cắn xé mạnh mẽ, lớp vảy da bền chắc và thể lực vượt trội.
Chủ sở hữu hiện tại: X Drake (SWORD)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_118',
    name: '[🦖] Trái Khủng Long - Mẫu Spinosaurus (Ryu Ryu no Mi, Model: Spinosaurus)',
    keywords: ['trái spinosaurus', 'khủng long gai', 'ryu ryu no mi model spinosaurus', 'spinosaurus', 'page one'],
    content: `<devil_fruit>
Tên trái: Trái Khủng Long — Mẫu Spinosaurus (Ryu Ryu no Mi, Model: Spinosaurus)
Phân loại hệ: Zoan Cổ Đại (Ancient Zoan)
Năng lực chi tiết: Cho phép biến thành khủng long gai lưng Spinosaurus hoặc dạng lai, mang sức công phá từ đuôi, móng vuốt và khả năng chịu đòn cực cao.
Chủ sở hữu hiện tại: Page One
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_119',
    name: '[🦖] Trái Khủng Long - Mẫu Pteranodon (Ryu Ryu no Mi, Model: Pteranodon)',
    keywords: ['trái pteranodon', 'khủng long bay', 'ryu ryu no mi model pteranodon', 'pteranodon'],
    content: `<devil_fruit>
Tên trái: Trái Khủng Long — Mẫu Pteranodon (Ryu Ryu no Mi, Model: Pteranodon)
Phân loại hệ: Zoan Cổ Đại (Ancient Zoan)
Năng lực chi tiết: Cho phép biến thành dực long cổ đại Pteranodon hoặc dạng lai, bay lượn siêu tốc trên không trung, tung đòn lao bổ và kéo căng mào đầu bắn mặt như đạn xuyên phá.
Chủ sở hữu hiện tại: King Hỏa Hoạn (Alber)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_120',
    name: '[🦖] Trái Khủng Long - Mẫu Brachiosaurus (Ryu Ryu no Mi, Model: Brachiosaurus)',
    keywords: ['trái brachiosaurus', 'khủng long cổ dài', 'ryu ryu no mi model brachiosaurus', 'brachiosaurus'],
    content: `<devil_fruit>
Tên trái: Trái Khủng Long — Mẫu Brachiosaurus (Ryu Ryu no Mi, Model: Brachiosaurus)
Phân loại hệ: Zoan Cổ Đại (Ancient Zoan)
Năng lực chi tiết: Cho phép hóa thành khủng long cổ dài khổng lồ Brachiosaurus hoặc dạng lai, sở hữu trọng lượng nghiền nát, độ trâu bò kinh người và chiêu dị biệt tách cổ-đuôi quấn siết như rắn khổng lồ (Brachiojaurus).
Chủ sở hữu hiện tại: Queen Bệnh Dịch
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_121',
    name: '[🦖] Trái Khủng Long - Mẫu Pachycephalosaurus (Ryu Ryu no Mi, Model: Pachycephalosaurus)',
    keywords: ['trái pachycephalosaurus', 'khủng long đầu cứng', 'ryu ryu no mi model pachycephalosaurus', 'pachycephalosaurus', 'ulti'],
    content: `<devil_fruit>
Tên trái: Trái Khủng Long — Mẫu Pachycephalosaurus (Ryu Ryu no Mi, Model: Pachycephalosaurus)
Phân loại hệ: Zoan Cổ Đại (Ancient Zoan)
Năng lực chi tiết: Cho phép hóa thành khủng long hộp sọ cứng Pachycephalosaurus hoặc dạng lai, tăng cường cực đại độ cứng hộp sọ để tung những cú húc đầu kinh thiên (Ulti-Mortar).
Chủ sở hữu hiện tại: Ulti
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_122',
    name: '[🦖] Trái Khủng Long - Mẫu Triceratops (Ryu Ryu no Mi, Model: Triceratops)',
    keywords: ['trái triceratops', 'khủng long ba sừng', 'ryu ryu no mi model triceratops', 'triceratops', 'sasaki'],
    content: `<devil_fruit>
Tên trái: Trái Khủng Long — Mẫu Triceratops (Ryu Ryu no Mi, Model: Triceratops)
Phân loại hệ: Zoan Cổ Đại (Ancient Zoan)
Năng lực chi tiết: Cho phép hóa thành khủng long ba sừng Triceratops hoặc dạng lai, có lớp diềm cổ dày như khiên thép (thậm chí xoay diềm cổ như cánh quạt trực thăng để bay lao tới húc đối thủ).
Chủ sở hữu hiện tại: Sasaki
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_123',
    name: '[✨] Trái Rồng - Mẫu Kỳ Lân Kirin (Ryu Ryu no Mi, Model: Kirin)',
    keywords: ['trái kỳ lân', 'trái kirin', 'ryu ryu no mi model kirin', 'kirin', 'killingham'],
    content: `<devil_fruit>
Tên trái: Trái Rồng — Mẫu Kỳ Lân (Ryu Ryu no Mi, Model: Kirin)
Phân loại hệ: Zoan Thần Thoại (Mythical Zoan)
Năng lực chi tiết: Cho phép biến thân thành Thần Thú Kỳ Lân (Kirin) hoàn toàn hoặc dạng lai nhân thú với sức mạnh huyền thoại (cùng khả năng hiện thực hóa cơn ác mộng từ giấc ngủ của người khác).
Chủ sở hữu hiện tại: Thánh Rimoshifu Killingham (Kỵ Sĩ Thần)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_124',
    name: '[🐉] Trái Rắn - Mẫu Rắn Hổ Mang Chúa (Hebi Hebi no Mi, Model: King Cobra)',
    keywords: ['trái rắn hổ mang', 'trái hổ mang chúa', 'hebi hebi no mi model king cobra', 'king cobra', 'boa marigold'],
    content: `<devil_fruit>
Tên trái: Trái Rắn — Mẫu Rắn Hổ Mang Chúa (Hebi Hebi no Mi, Model: King Cobra)
Phân loại hệ: Zoan Thường
Năng lực chi tiết: Cho phép biến thành rắn hổ mang chúa khổng lồ hoặc dạng lai, sở hữu khả năng phun nọc độc mạnh và thân rắn linh hoạt.
Chủ sở hữu hiện tại: Boa Marigold
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_125',
    name: '[🐉] Trái Rắn - Mẫu Trăn Nam Mỹ (Hebi Hebi no Mi, Model: Anaconda)',
    keywords: ['trái trăn', 'trái anaconda', 'hebi hebi no mi model anaconda', 'anaconda', 'boa sandersonia'],
    content: `<devil_fruit>
Tên trái: Trái Rắn — Mẫu Trăn Nam Mỹ (Hebi Hebi no Mi, Model: Anaconda)
Phân loại hệ: Zoan Thường
Năng lực chi tiết: Cho phép biến thành trăn khổng lồ Anaconda hoặc dạng lai với lực siết nghiền nát cực mạnh và độ dẻo dai linh hoạt.
Chủ sở hữu hiện tại: Boa Sandersonia
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_126',
    name: '[✨] Trái Rắn - Mẫu Bát Kỳ Đại Xà (Hebi Hebi no Mi, Model: Yamata no Orochi)',
    keywords: ['trái bát kỳ đại xà', 'rắn tám đầu', 'yamata no orochi', 'hebi hebi no mi model yamata'],
    content: `<devil_fruit>
Tên trái: Trái Rắn — Mẫu Bát Kỳ Đại Xà (Hebi Hebi no Mi, Model: Yamata no Orochi)
Phân loại hệ: Zoan Thần Thoại (Mythical Zoan)
Hình dáng quả: Quả màu tím có lớp vảy và hình dáng tựa quả dứa, phủ hoa văn xoắn ốc trên từng mắt vảy, đỉnh mọc bảy lá xanh có đầu tam giác bo tròn.
Năng lực chi tiết: Cho phép biến thành Đại Xà tám đầu Yamata no Orochi hoặc dạng lai, giúp người ăn sống sót qua nhiều lần bị chặt đầu cho tới khi tất cả các đầu bị chém sạch.
Lịch sử & Tiền nhiệm: Từng thuộc về Kurozumi Orochi cho đến khi bị giết chết tại Wano.
Chủ sở hữu hiện tại: Vô chủ (đã tái sinh)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_127',
    name: '[🐉] Trái Kỳ Nhông - Mẫu Kỳ Giông Mexico (Sara Sara no Mi, Model: Axolotl)',
    keywords: ['trái kỳ nhông', 'trái kỳ giông', 'sara sara', 'sera sera', 'axolotl', 'smiley'],
    content: `<devil_fruit>
Tên trái: Trái Kỳ Nhông — Mẫu Kỳ Giông (Sara Sara no Mi, Model: Axolotl)
Phân loại hệ: Zoan Thường (từng truyền vào khí độc)
Hình dáng quả: Khi tái sinh sau cái chết của Smiley, năng lực đã nhập vào một quả táo gần đó biến nó thành quả tròn màu chàm khá nhỏ phủ vân xoắn cùng chiếc cuống xoăn tít.
Năng lực chi tiết: Cho phép biến thành kỳ giông Axolotl hoàn toàn hoặc dạng lai.
Lịch sử & Tiền nhiệm: Từng được truyền cho khối khí độc Smiley của Caesar Clown tạo thành sinh vật khí độc-kỳ giông cho đến khi Smiley tan biến tại Punk Hazard.
Chủ sở hữu hiện tại: Vô chủ (đã tái sinh)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_128',
    name: '[🐉] Trái Côn Trùng - Mẫu Bọ Cánh Cứng (Mushi Mushi no Mi, Model: Kabutomushi)',
    keywords: ['trái bọ cánh cứng', 'trái bọ hung', 'mushi mushi no mi model kabutomushi', 'kabutomushi'],
    content: `<devil_fruit>
Tên trái: Trái Côn Trùng — Mẫu Bọ Cánh Cứng Tê Giác (Mushi Mushi no Mi, Model: Kabutomushi)
Phân loại hệ: Zoan Thường
Năng lực chi tiết: Cho phép biến thành bọ cánh cứng tê giác hoàn toàn hoặc dạng lai với lớp vỏ giáp cứng cáp, chiếc sừng húc mạnh mẽ và khả năng bay lượn ở cả hai dạng.
Chủ sở hữu hiện tại: Kabu (Tộc Tontatta)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_129',
    name: '[🐉] Trái Côn Trùng - Mẫu Ong Bắp Cày (Mushi Mushi no Mi, Model: Suzumebachi)',
    keywords: ['trái ong bắp cày', 'mushi mushi no mi model suzumebachi', 'suzumebachi'],
    content: `<devil_fruit>
Tên trái: Trái Côn Trùng — Mẫu Ong Bắp Cày (Mushi Mushi no Mi, Model: Suzumebachi)
Phân loại hệ: Zoan Thường
Năng lực chi tiết: Cho phép biến thành ong bắp cày hoàn toàn hoặc dạng lai, bay lượn linh hoạt ở cả hai dạng và tấn công bằng ngòi chích sắc nhọn.
Chủ sở hữu hiện tại: Bian (Tộc Tontatta)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_130',
    name: '[✨] Trái Cá - Mẫu Thanh Long (Uo Uo no Mi, Model: Seiryu)',
    keywords: ['trái thanh long', 'trái rồng xanh', 'uo uo', 'uo uo no mi', 'seiryu', 'azure dragon'],
    content: `<devil_fruit>
Tên trái: Trái Cá — Mẫu Thanh Long (Uo Uo no Mi, Model: Seiryu)
Phân loại hệ: Zoan Thần Thoại (Mythical Zoan)
Hình dáng quả gốc: Quả hình cầu hơi thuôn dài tựa quả thông màu xanh lam, bề mặt xếp lớp như vảy rồng — giữa mỗi "vảy" có hình bầu dục xanh đậm mang vân xoắn ở đáy, viền ngoài xanh sáng; trên đỉnh có chùm lá cam cùng hai cuống riêng biệt màu tím và hồng nhạt.
Hình dáng quả nhân tạo: Giống quả táo xanh dương phủ hoa văn vòng tròn kép (vòng ngoài xanh lục đậm, vòng trong nhạt hơn).
Năng lực chi tiết: Cho phép hóa thành Thần Long phương Đông khổng lồ (Thanh Long) hoặc dạng lai nhân long với lớp vảy gần như bất hoại, tạo Mây Lửa (Homuragumo) để bay và nâng cả hòn đảo, khạc hơi thở hủy diệt Bolo Breath, chém phong nhận và gọi sấm sét cuồng phong.
Chủ sở hữu hiện tại: Kaido (Bách Thú)
Chủ sở hữu bản nhân tạo (do Vegapunk chế tạo): Kouzuki Momonosuke
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_131',
    name: '[🦖] Trái Nhện - Mẫu Nhện Cổ Đại Rosamygale Grauvogeli (Kumo Kumo no Mi, Model: Rosamygale Grauvogeli)',
    keywords: ['trái nhện cổ đại', 'kumo kumo no mi', 'rosamygale grauvogeli', 'black maria'],
    content: `<devil_fruit>
Tên trái: Trái Nhện — Mẫu Nhện Tiền Sử (Kumo Kumo no Mi, Model: Rosamygale Grauvogeli)
Phân loại hệ: Zoan Cổ Đại (Ancient Zoan)
Năng lực chi tiết: Cho phép biến thành loài nhện tiền sử khổng lồ Rosamygale grauvogeli hoặc dạng lai nửa người nửa nhện, bắn tơ siêu dính dễ cháy và tấn công bằng chân nhện mang nọc độc.
Chủ sở hữu hiện tại: Black Maria
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_132',
    name: '[🐉] Trái Chuột Chũi (Mogu Mogu no Mi)',
    keywords: ['trái chuột chũi', 'mogu mogu', 'mogu mogu no mi', 'mole-mole', 'diggy-diggy'],
    content: `<devil_fruit>
Tên trái: Trái Chuột Chũi (Mogu Mogu no Mi — Không có mẫu phụ)
Phân loại hệ: Zoan Thường
Năng lực chi tiết: Cho phép biến thành chuột chũi hoàn toàn hoặc dạng lai, dùng móng vuốt sắc cứng đào hầm xuyên lòng đất với tốc độ cực nhanh để phục kích đối thủ.
Chủ sở hữu hiện tại: Drophy (Miss Merry Christmas)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_133',
    name: '[🐉] Trái Rùa (Kame Kame no Mi)',
    keywords: ['trái rùa', 'kame kame', 'kame kame no mi', 'turtle-turtle', 'pekoms'],
    content: `<devil_fruit>
Tên trái: Trái Rùa (Kame Kame no Mi — Không có mẫu phụ)
Phân loại hệ: Zoan Thường
Năng lực chi tiết: Cho phép biến thành rùa hoàn toàn hoặc dạng lai với chiếc mai rùa cứng ngang kim cương để phòng thủ toàn diện (Pekoms vốn là tộc Mink sư tử nên khi hóa rùa trông giống quái thú Tarasque).
Chủ sở hữu hiện tại: Pekoms
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_134',
    name: '[🐉] Trái Trứng Gà (Tama Tama no Mi)',
    keywords: ['trái trứng', 'trái trứng gà', 'tama tama', 'tama tama no mi', 'egg-egg', 'tamago'],
    content: `<devil_fruit>
Tên trái: Trái Trứng (Tama Tama no Mi — Không có mẫu phụ)
Phân loại hệ: Zoan Thường (đặc biệt)
Năng lực chi tiết: Biến cơ thể người dùng mang cấu trúc quả trứng (Nam tước Tamago); mỗi khi vỏ trứng bị chém vỡ, người dùng sẽ tái sinh từ lòng đỏ sang hình thái gà mạnh hơn dần theo chu kỳ (Tử tước Hiyoko → Bá tước Niwatori) rồi quay vòng trở lại.
Chủ sở hữu hiện tại: Nam tước Tamago
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_135',
    name: '[🐉] Trái Dơi (Batto Batto no Mi)',
    keywords: ['trái dơi', 'batto batto', 'batto batto no mi', 'bat-bat', 'stussy'],
    content: `<devil_fruit>
Tên trái: Trái Dơi (Batto Batto no Mi — Không có mẫu phụ)
Phân loại hệ: Zoan Thường
Năng lực chi tiết: Cho phép biến thành dơi hoàn toàn hoặc dạng lai với đôi cánh dơi bay lượn và cặp răng nanh sắc bén hút máu gây mê đối thủ.
Chủ sở hữu hiện tại: Stussy
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_136',
    name: '[🐉] Trái Rái Cá Biển (Rako Rako no Mi)',
    keywords: ['trái rái cá', 'rako rako', 'rako rako no mi', 'otter-otter', 'pomsky'],
    content: `<devil_fruit>
Tên trái: Trái Rái Cá Biển (Rako Rako no Mi — Không có mẫu phụ)
Phân loại hệ: Zoan Thường
Năng lực chi tiết: Cho phép biến thành rái cá biển hoàn toàn hoặc dạng lai, sử dụng vỏ sò lớn cứng chắc làm vũ khí cận chiến.
Chủ sở hữu hiện tại: Phó Đô Đốc Pomsky
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_137',
    name: '[🧪] Trái Zoan Nhân Tạo & Trái SMILE (Artificial Zoan)',
    keywords: ['zoan nhân tạo', 'trái smile', 'artificial zoan', 'gifters', 'pleasures', 'sad'],
    content: `<devil_fruit>
Tên mục: Hệ Zoan Nhân Tạo & Trái SMILE (Artificial Zoan)
Phân loại hệ: Zoan Nhân Tạo
Cơ chế chi tiết: Khác với bản sao Thanh Long hoàn chỉnh của Tiến sĩ Vegapunk (do Kouzuki Momonosuke ăn), phần lớn Trái Zoan Nhân Tạo trên thế giới là dòng SMILE do Caesar Clown và Doflamingo sản xuất. Trái SMILE chỉ có 10% tỷ lệ thành công — người thành công (Gifters) bị kẹt vĩnh viễn ở dạng đột biến lai một phần cơ thể động vật kỳ dị; 90% thất bại (Pleasures) mất khả năng bơi lẫn toàn bộ cảm xúc tiêu cực, bị nguyền rủa chỉ có thể cười nói suốt đời dù đang đau khổ.
Danh sách người dùng Zoan Nhân Tạo thành công tiêu biểu:
- Kouzuki Momonosuke (Trái Uo Uo no Mi, Model: Seiryu nhân tạo do Tiến sĩ Vegapunk chế tạo — không phải SMILE)
- Các Gifters tiêu biểu của Băng Bách Thú: Sheepshead, Ginrummy, Batman, Gazelleman, Mouseman, Holdem, Speed, Snakeman, Rabbitman, Sarahebi, Dobon, Alpacaman, Daifugo, Babanuki, Solitaire, Madilloman, Dachoman, Hoisassa, Ageha Woman, Hawkman, Koshi Falcon, Bao Huang, Jumper, Beegirl, Battaman, Tenjo-Sagari, Chochinman, Usunoro, Nightcrab Girl, Nokokuwa Police, Mizerka, Redwolf, Beetleman, Kamakirigirl, Briscola, Caucasusman, Saitank, Bisley, Scorpionlady, Fourtricks, Hamlet, Poker, Nure-Onna, Bishonure-Onna, Yamanba, Caimanlady, Wanyudo, Horseman, Fuga, Anh em Doubt, cùng các Gifter Sói và Mary khác.
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },

  // ==================== HỆ LOGIA (UID 138 – 150) ====================
  {
    id: 'op_builtin_df_138',
    name: '[🔥] Trái Khói (Moku Moku no Mi)',
    keywords: ['trái khói', 'moku moku', 'moku moku no mi', 'plume-plume', 'smoke-smoke'],
    content: `<devil_fruit>
Tên trái: Trái Khói (Moku Moku no Mi)
Phân loại hệ: Logia (Tự Nhiên)
Hình dáng quả: Quả hình cầu màu xám nhạt giống quả dưa, gồm nhiều múi phồng tựa đám mây khói mang vân xoắn trên từng múi và cuống xanh mọc trên đỉnh.
Năng lực chi tiết: Cho phép tạo ra, điều khiển và biến cơ thể thành khói dày đặc để né đòn vật lý thường, bay lượn, phóng nắm đấm khói hoặc bao vây trói chặt kẻ địch.
Chủ sở hữu hiện tại: Phó Đô Đốc Smoker
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_139',
    name: '[🔥] Trái Cát (Suna Suna no Mi)',
    keywords: ['trái cát', 'suna suna', 'suna suna no mi', 'sand-sand'],
    content: `<devil_fruit>
Tên trái: Trái Cát (Suna Suna no Mi)
Phân loại hệ: Logia (Tự Nhiên)
Hình dáng quả: Giống cây xương rồng tròn màu vàng cát có hai nhánh nhỏ hướng lên trên, phủ hoa văn xoắn ốc và đỉnh gắn cuống xanh hình chữ T (nhánh phải dài hơn và hơi cong).
Năng lực chi tiết: Cho phép tạo ra, điều khiển và hóa thân thành cát, triệu hồi bão cát, tạo lưỡi cát chém nứt đất và hút cạn sạch hơi ẩm khỏi mọi vật chất phi kim loại (kể cả cơ thể sống). Điểm yếu khắc chế: bị dính nước hoặc chất lỏng sẽ làm cát kết khối không thể hóa lỏng né đòn.
Chủ sở hữu hiện tại: Sir Crocodile
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_140',
    name: '[🔥] Trái Lửa / Hỏa Quyền (Mera Mera no Mi)',
    keywords: ['trái lửa', 'trái hỏa', 'mera mera', 'mera mera no mi', 'flare-flare', 'flame-flame'],
    content: `<devil_fruit>
Tên trái: Trái Lửa (Mera Mera no Mi)
Phân loại hệ: Logia (Tự Nhiên)
Hình dáng quả: Quả tròn màu cam rực rỡ kết thành từ vô số múi hình ngọn lửa phủ hoa văn xoắn ốc trên từng múi cùng cuống xoắn ở đỉnh.
Năng lực chi tiết: Cho phép tạo ra, điều khiển và biến toàn bộ cơ thể thành ngọn lửa rực cháy dữ dội (như chiêu Hỏa Quyền, Đại Viêm Giới).
Lịch sử & Tiền nhiệm: Từng thuộc về Portgas D. Ace cho đến khi anh hy sinh tại Marineford.
Chủ sở hữu hiện tại: Sabo (Tổng Tham Mưu trưởng Quân Cách Mạng)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_141',
    name: '[🔥] Trái Sấm Sét (Goro Goro no Mi)',
    keywords: ['trái sấm sét', 'trái lôi điện', 'trái sét', 'goro goro', 'goro goro no mi', 'rumble-rumble'],
    content: `<devil_fruit>
Tên trái: Trái Sấm Sét (Goro Goro no Mi)
Phân loại hệ: Logia (Tự Nhiên)
Hình dáng quả: Quả tròn dáng quả lê thuôn dần về phía cuống giống quả tỳ bà, vỏ vàng rực phủ vân xoắn chồng lớp kết hợp các gai nhọn sắc cạnh đủ cỡ tựa tia điện xẹt; trên đỉnh là cuống xanh chữ T gãy khúc ziczac như tia sét (một đầu nhọn, một đầu dẹt).
Năng lực chi tiết: Cho phép tạo ra, điều khiển và hóa thân thành điện năng sấm sét (lên tới hàng trăm triệu vôn), di chuyển tức thời với tốc độ sét qua vật dẫn, nung chảy kim loại, tự kích tim hồi sinh và khuếch đại Haki Quan Sát (Mantra) nghe sóng điện từ khắp cả hòn đảo. Được mệnh danh là một trong những trái "bất khả chiến bại" (chỉ bị cao su cách điện khắc chế).
Chủ sở hữu hiện tại: Enel
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_142',
    name: '[🔥] Trái Băng Giá (Hie Hie no Mi)',
    keywords: ['trái băng', 'trái băng giá', 'hie hie', 'hie hie no mi', 'chilly-chilly', 'ice-ice'],
    content: `<devil_fruit>
Tên trái: Trái Băng Giá (Hie Hie no Mi)
Phân loại hệ: Logia (Tự Nhiên)
Năng lực chi tiết: Cho phép tạo ra, điều khiển và biến cơ thể thành băng giá thấu xương, đủ sức đóng băng tức thì cả đại dương mênh mông (vô hiệu hóa phần lớn bất lợi sợ rơi xuống biển) lẫn đông cứng hoàn toàn đối thủ.
Chủ sở hữu hiện tại: Kuzan (Cựu Đô Đốc Aokiji)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_143',
    name: '[🔥] Trái Bóng Tối / Hắc Ám (Yami Yami no Mi)',
    keywords: ['trái bóng tối', 'trái hắc ám', 'yami yami', 'yami yami no mi', 'dark-dark'],
    content: `<devil_fruit>
Tên trái: Trái Bóng Tối / Hắc Ám (Yami Yami no Mi)
Phân loại hệ: Logia (Tự Nhiên — Dị biệt)
Hình dáng quả: Quả lớn hình tròn màu tím nhạt kết thành từ nhiều múi hình giọt nước phủ vân xoắn và chùm lá xanh mọc trên đỉnh, tổng thể giống quả dứa hoặc chùm nho giọt lệ khổng lồ.
Năng lực chi tiết: Cho phép tạo ra và điều khiển bóng tối mang lực hút trọng lực cực mạnh như hố đen, sở hữu không gian vô hạn bên trong màn bóng tối để nuốt chửng và phóng trả vạn vật, đặc biệt có thể hút và vô hiệu hóa hoàn toàn năng lực Trái Ác Quỷ của bất kỳ kẻ nào bị chạm tay trực tiếp. Điểm dị biệt: người dùng không thể hóa nguyên tố né đòn vật lý và còn phải chịu cơn đau nhân đôi.
Chủ sở hữu hiện tại: Marshall D. Teach (Râu Đen)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_144',
    name: '[🔥] Trái Ánh Sáng (Pika Pika no Mi)',
    keywords: ['trái ánh sáng', 'trái quang năng', 'pika pika', 'pika pika no mi', 'glint-glint'],
    content: `<devil_fruit>
Tên trái: Trái Ánh Sáng (Pika Pika no Mi)
Phân loại hệ: Logia (Tự Nhiên)
Năng lực chi tiết: Cho phép tạo ra, điều khiển và hóa thân thành ánh sáng, di chuyển và tung những cú đá hủy diệt ở tốc độ ánh sáng, bắn tia laser phát nổ dữ dội, tạo kiếm ánh sáng và phân thân quang ảnh.
Chủ sở hữu hiện tại: Đô Đốc Borsalino (Kizaru)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_145',
    name: '[🔥] Trái Dung Nham (Magu Magu no Mi)',
    keywords: ['trái dung nham', 'trái nham thạch', 'magu magu', 'magu magu no mi', 'mag-mag'],
    content: `<devil_fruit>
Tên trái: Trái Dung Nham (Magu Magu no Mi)
Phân loại hệ: Logia (Tự Nhiên)
Năng lực chi tiết: Cho phép tạo ra, điều khiển và biến cơ thể thành dung nham núi lửa siêu nhiệt, sở hữu sức công phá tấn công thuộc hàng mạnh nhất trong tất cả các Trái Ác Quỷ (thậm chí thiêu rụi và áp chế cả lửa của Mera Mera no Mi).
Chủ sở hữu hiện tại: Thủy Sư Đô Đốc Sakazuki (Akainu)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_146',
    name: '[🔥] Trái Bồ Hóng (Susu Susu no Mi)',
    keywords: ['trái bồ hóng', 'trái muội than', 'susu susu', 'susu susu no mi', 'soot-soot'],
    content: `<devil_fruit>
Tên trái: Trái Bồ Hóng (Susu Susu no Mi)
Phân loại hệ: Logia (Tự Nhiên)
Năng lực chi tiết: Cho phép tạo ra, điều khiển và biến cơ thể thành bồ hóng đen mịn, kết tụ thành đàn quạ đen tấn công, trinh sát hoặc giải cứu từ xa.
Chủ sở hữu hiện tại: Karasu (Quân Cách Mạng)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_147',
    name: '[🔥] Trái Đầm Lầy (Numa Numa no Mi)',
    keywords: ['trái đầm lầy', 'trái bùn lầy', 'numa numa', 'numa numa no mi', 'swamp-swamp'],
    content: `<devil_fruit>
Tên trái: Trái Đầm Lầy (Numa Numa no Mi)
Phân loại hệ: Logia (Tự Nhiên)
Năng lực chi tiết: Cho phép tạo ra, điều khiển và biến cơ thể thành bùn lầy. Cơ thể người dùng là một "đầm lầy không đáy" có sức chứa vô hạn để cất giấu vũ khí, kho báu hay thậm chí cả con người bên trong, đồng thời tạo bẫy cát lún nhấn chìm kẻ địch.
Chủ sở hữu hiện tại: Caribou
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_148',
    name: '[🔥] Trái Khí Gas (Gasu Gasu no Mi)',
    keywords: ['trái khí gas', 'trái khí ga', 'trái chất khí', 'gasu gasu', 'gasu gasu no mi', 'gas-gas'],
    content: `<devil_fruit>
Tên trái: Trái Khí Gas (Gasu Gasu no Mi)
Phân loại hệ: Logia (Tự Nhiên)
Năng lực chi tiết: Cho phép tạo ra, điều khiển và biến cơ thể thành mọi loại chất khí — từ khí độc chết người, khí nổ cho đến rút cạn sạch oxy xung quanh làm đối thủ ngạt thở bất tỉnh.
Chủ sở hữu hiện tại: Caesar Clown
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_149',
    name: '[🔥] Trái Tuyết (Yuki Yuki no Mi)',
    keywords: ['trái tuyết', 'trái băng tuyết', 'yuki yuki', 'yuki yuki no mi', 'snow-snow'],
    content: `<devil_fruit>
Tên trái: Trái Tuyết (Yuki Yuki no Mi)
Phân loại hệ: Logia (Tự Nhiên)
Năng lực chi tiết: Cho phép tạo ra, điều khiển và biến cơ thể thành tuyết trắng, tạo bão tuyết, lều tuyết kiên cố và rút cạn thân nhiệt khiến đối thủ rơi vào giấc ngủ đông rồi chết cóng.
Lịch sử & Tiền nhiệm: Từng thuộc về Monet cho đến khi cô qua đời tại Punk Hazard.
Chủ sở hữu hiện tại: Vô chủ (đã tái sinh)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
  {
    id: 'op_builtin_df_150',
    name: '[🔥] Trái Rừng Rậm (Mori Mori no Mi)',
    keywords: ['trái rừng rậm', 'trái thực vật', 'trái cây cối', 'mori mori', 'mori mori no mi', 'woods-woods'],
    content: `<devil_fruit>
Tên trái: Trái Rừng Rậm (Mori Mori no Mi)
Phân loại hệ: Logia (Tự Nhiên)
Năng lực chi tiết: Cho phép tạo ra, điều khiển và biến cơ thể thành hệ thực vật sống — hóa thành cả một khu rừng rậm khổng lồ, đâm rễ hút cạn nước và dưỡng chất khỏi đối thủ, tái sinh cây cối và phủ xanh vùng đất cằn cỗi nơi đi qua.
Chủ sở hữu hiện tại: Đô Đốc Aramaki (Ryokugyu / Lục Ngưu)
</devil_fruit>`,
    enabled: true,
    constant: false,
    order: 12,
  },
];
