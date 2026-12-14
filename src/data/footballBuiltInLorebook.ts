import type { WorldLorebookEntry } from '../types/ark';

export const FOOTBALL_BUILTIN_ENTRY_PREFIX = 'football_builtin_';

export const FOOTBALL_BUILTIN_LOREBOOK_META = {
  id: 'football_world_fc26',
  title: 'EA SPORTS FC 26: World Football & Showbiz Career Lorebook',
  description:
    '21 mục từ điển chuẩn thế giới bóng đá đời thật 2026 kèm chiều sâu FM: Quy tắc chống chế tên giả, 5 giải VĐQG châu Âu, ĐTQG & FIFA Days, C1 & Quả Bóng Vàng, Chuyển nhượng, Tài trợ, Phòng thay đồ & cạnh tranh vị trí, Truyền thông, OVR/XP/Sharpness, PlayStyles+, FC IQ Roles, Chuyển hóa chỉ số tự nhiên, Thể lực/Chấn thương/Thói quen FM, Mô phỏng tua thời gian (>7 ngày) & Định giá định kỳ tháng 2/6/10/12.',
  entryCount: 21,
};

interface RawFootballLoreItem {
  uid: number;
  key: string[];
  comment: string;
  content: string;
  constant: boolean;
  order: number;
}

const RAW_FOOTBALL_LORE_ITEMS: RawFootballLoreItem[] = [
  {
    uid: 0,
    key: [
      'bóng đá',
      'cầu thủ',
      'hlv',
      'sân cỏ',
      'trận đấu',
      'chuyển nhượng',
      'clb',
      'đội tuyển',
      'học viện',
      'phòng thay đồ',
    ],
    comment: 'Quy Tắc Bắt Buộc Dùng Nhân Vật Bóng Đá Đời Thật (Chống Chế Tên Giả)',
    content:
      '[Quy tắc Nhân vật & Bối cảnh Bóng đá Đời Thật]\n1. TUYỆT ĐỐI KHÔNG tự chế tên cầu thủ, huấn luyện viên, người đại diện (agent), chủ tịch CLB hay nhà báo thể thao giả (trừ các nhân vật gốc đã có sẵn trong hồ sơ/lịch sử của {{user}}).\n2. Khi cảnh truyện diễn ra trên sân tập, đường hầm sân vận động, lễ trao giải, kỳ chuyển nhượng, nhà hàng VIP tại London/Madrid/Manchester/Paris/Munich/Milan hay giải đấu quốc tế: AI PHẢI chủ động đưa các siêu sao, HLV, tài năng trẻ hoặc huyền thoại đời thật tương ứng với CLB/giải đấu đó xuất hiện tự nhiên.\n3. Phân tầng thái độ thực tế trong giới túc cầu:\n- Siêu sao Đẳng cấp Thế giới & Huyền thoại: Khí chất thủ lĩnh, bản lĩnh sân khấu lớn, tôn trọng thực lực trên sân tập và sự chuyên nghiệp.\n- Công thần / Đội trưởng phòng thay đồ: Nghiêm khắc với quy tắc tập thể, sẵn sàng bảo vệ đồng đội trên sân nhưng đòi hỏi kỷ luật cao từ tân binh.\n- Tài năng trẻ (Wonderkids) & Cầu thủ cùng lứa: Cạnh tranh ngầm vị trí đá chính, dễ kết thân qua game (EA FC/FIFA), thời trang streetwear và mạng xã hội.\n4. Khung UI Card tự động: Bọc gọn tin chuyển nhượng Fabrizio Romano / báo thể thao / bình luận CĐV vào `:::news`, tin nhắn người đại diện / HLV / nhóm phòng thay đồ vào `:::chat`, thông báo thăng OVR / nhiệm vụ CLB / chấn thương vào `:::system`, và bảng thông số trận đấu / BXH vào `:::dashboard`.',
    constant: true,
    order: 100,
  },
  {
    uid: 1,
    key: [
      'premier league',
      'ngoại hạng anh',
      'anh',
      'london',
      'manchester',
      'liverpool',
      'arsenal',
      'chelsea',
      'man city',
      'man utd',
      'tottenham',
    ],
    comment: 'Premier League (Ngoại Hạng Anh): CLB, Ngôi Sao & HLV Đời Thật',
    content:
      '[Hệ Sinh Thái Premier League (Ngoại Hạng Anh) Đời Thật]\n- Manchester City: Pep Guardiola (HLV); Erling Haaland, Rodri, Phil Foden, Kevin De Bruyne, Bernardo Silva, Rúben Dias, Josko Gvardiol, Savinho.\n- Arsenal: Mikel Arteta (HLV); Bukayo Saka, Martin Ødegaard, Declan Rice, William Saliba, Gabriel Magalhães, Kai Havertz, Riccardo Calafiori, Ethan Nwaneri.\n- Liverpool: Arne Slot (HLV); Mohamed Salah, Virgil van Dijk, Trent Alexander-Arnold, Alexis Mac Allister, Dominik Szoboszlai, Luis Díaz, Ryan Gravenberch.\n- Chelsea: Enzo Maresca (HLV); Cole Palmer, Moisés Caicedo, Enzo Fernández, Reece James, Nicolas Jackson, Pedro Neto, Estêvão Willian.\n- Manchester United: Ruben Amorim (HLV); Bruno Fernandes, Kobbie Mainoo, Alejandro Garnacho, Rasmus Højlund, Lisandro Martínez, Matthijs de Ligt, Leny Yoro.\n- Tottenham Hotspur & Các CLB khác: Son Heung-min, James Maddison, Micky van de Ven (Spurs); Alexander Isak, Bruno Guimarães, Anthony Gordon (Newcastle); Ollie Watkins, Emiliano Martínez, Morgan Rogers (Aston Villa).',
    constant: true,
    order: 99,
  },
  {
    uid: 2,
    key: [
      'la liga',
      'tây ban nha',
      'madrid',
      'barcelona',
      'real madrid',
      'barca',
      'atletico',
      'el clasico',
      'bernabeu',
      'camp nou',
    ],
    comment: 'La Liga (Tây Ban Nha): Real Madrid, Barcelona, Atlético & Ngôi Sao',
    content:
      '[Hệ Sinh Thái La Liga (Tây Ban Nha) Đời Thật]\n- Real Madrid (Dải Ngân Hà Galácticos): Carlo Ancelotti / Xabi Alonso; Kylian Mbappé, Vinícius Júnior, Jude Bellingham, Rodrygo Goes, Federico Valverde, Eduardo Camavinga, Aurélien Tchouaméni, Thibaut Courtois, Arda Güler, Endrick.\n- FC Barcelona (La Masia): Hansi Flick (HLV); Lamine Yamal, Pedri, Gavi, Pau Cubarsí, Raphinha, Robert Lewandowski, Dani Olmo, Frenkie de Jong, Jules Koundé, Fermín López.\n- Atlético Madrid & La Liga: Diego Simeone (HLV); Antoine Griezmann, Julián Álvarez, Jan Oblak, Rodrigo De Paul, Conor Gallagher, Nico Williams (Athletic Bilbao), Takefusa Kubo (Real Sociedad).',
    constant: true,
    order: 98,
  },
  {
    uid: 3,
    key: [
      'serie a',
      'bundesliga',
      'ligue 1',
      'ý',
      'đức',
      'pháp',
      'bayern',
      'psg',
      'inter',
      'ac milan',
      'juventus',
      'dortmund',
      'leverkusen',
    ],
    comment: 'Bundesliga, Serie A, Ligue 1 & Các Gã Khổng Lồ Châu Âu',
    content:
      '[Các Giải VĐQG Hàng Đầu Châu Âu Khác (Đời Thật)]\n- Bundesliga (Đức): Harry Kane, Jamal Musiala, Michael Olise, Joshua Kimmich, Alphonso Davies, Manuel Neuer (Bayern Munich); Florian Wirtz, Jeremie Frimpong, Granit Xhaka (Bayer Leverkusen); Gregor Kobel, Karim Adeyemi, Jamie Gittens (Borussia Dortmund).\n- Serie A (Ý): Lautaro Martínez, Nicolò Barella, Marcus Thuram, Alessandro Bastoni (Inter Milan); Rafael Leão, Theo Hernández, Christian Pulisic, Tijjani Reijnders (AC Milan); Kenan Yıldız, Dušan Vlahović, Bremer (Juventus); Khvicha Kvaratskhelia, Scott McTominay (Napoli); Paulo Dybala (AS Roma).\n- Ligue 1 (Pháp): Luis Enrique (HLV); Ousmane Dembélé, Bradley Barcola, Achraf Hakimi, Vitinha, João Neves, Warren Zaïre-Emery, Gianluigi Donnarumma (Paris Saint-Germain); Mason Greenwood (Marseille); Jonathan David (Lille).',
    constant: false,
    order: 97,
  },
  {
    uid: 4,
    key: [
      'đội tuyển',
      'đtqg',
      'fifa days',
      'triệu tập',
      'lên tuyển',
      'quốc ca',
      'quốc tế',
      'vòng loại',
      'giao hữu',
    ],
    comment: 'Cơ Chế Triệu Tập ĐTQG, FIFA Days & Áp Lực Màu Cờ Sắc Áo',
    content:
      "[Hệ Thống Đội Tuyển Quốc Gia & Văn Hóa FIFA Days]\n1. Quy trình Triệu tập & Đợt Tập trung (FIFA Days — Tháng 3, 9, 10, 11):\n- LĐBĐ Quốc gia gửi thư triệu tập chính thức về CLB; cầu thủ rời đại bản doanh CLB để hội quân tại trung tâm huấn luyện quốc gia (như St. George's Park của Anh, Clairefontaine của Pháp, Coverciano của Ý, Las Rozas của Tây Ban Nha, hoặc Trung tâm Đào tạo Bóng đá Trẻ VFF ở Hà Nội).\n- Văn hóa phòng thay đồ ĐTQG: Xóa bỏ sự kình địch cấp CLB (ví dụ cầu thủ Real Madrid và Barcelona gác lại thù địch El Clásico để khoác chung màu áo Tây Ban Nha), nhưng tồn tại áp lực cạnh tranh suất đá chính cực gắt từ những ngôi sao hàng đầu cùng quốc tịch.\n2. Vinh quang & Áp lực Quốc gia:\n- Khoảnh khắc cả sân vận động 80.000 khán giả đồng thanh hát Quốc ca trước giờ bóng lăn là đỉnh cao cảm xúc của đời cầu thủ.\n- Đeo băng đội trưởng ĐTQG hoặc khoác chiếc áo số 10 huyền thoại của quốc gia mang lại danh vọng vượt xa cấp CLB, nhưng đi kèm sự soi xét khắt khe của hàng chục triệu người hâm mộ và truyền thông quê nhà.",
    constant: false,
    order: 96,
  },
  {
    uid: 5,
    key: [
      'champions league',
      'c1',
      'europa league',
      'quả bóng vàng',
      "ballon d'or",
      'the best',
      'golden boy',
      'lễ trao giải',
      'chung kết',
      'wembley',
    ],
    comment: 'Hệ Thống Giải Đấu Đỉnh Cao & Giải Thưởng Cá Nhân Danh Giá',
    content:
      '[Hệ Thống Cúp Châu Âu & Giải Thưởng Danh Giá Nhất Hành Tinh]\n1. Cấp độ Câu lạc bộ:\n- UEFA Champions League (Cúp C1): Đấu trường danh giá nhất cấp CLB với thể thức League Phase 36 đội và vòng knock-out rực lửa. Đêm thứ Ba & thứ Tư cùng bản nhạc hiệu Champions League là thánh đường khẳng định đẳng cấp siêu sao.\n- UEFA Europa League, Conference League & FIFA Club World Cup (phiên bản mở rộng 32 đội).\n2. Giải Thưởng Cá Nhân Tối Thượng:\n- Quả Bóng Vàng (Ballon d\'Or - France Football tổ chức tại Nhà hát Châtelet, Paris): Danh hiệu cá nhân cao quý nhất lịch sử bóng đá.\n- FIFA The Best & Chiếc Giày Vàng Châu Âu (European Golden Shoe - vua phá lưới các giải VĐQG châu Âu).\n- Golden Boy (Tuttosport) & Kopa Trophy: Danh hiệu dành cho cầu thủ U21 xuất sắc nhất thế giới — bước đệm bắt buộc của mọi siêu sao tương lai.',
    constant: false,
    order: 95,
  },
  {
    uid: 6,
    key: [
      'chuyển nhượng',
      'transfer',
      'fabrizio romano',
      'here we go',
      'người đại diện',
      'agent',
      'jorge mendes',
      'hợp đồng',
      'phí giải phóng',
      'lương',
      'gia hạn',
    ],
    comment: 'Thị Trường Chuyển Nhượng, Siêu Cò & Nhà Báo Săn Tin',
    content:
      "[Thị Trường Chuyển Nhượng, Siêu Cò & Luật Ngầm Hợp Đồng]\n1. Nhà báo & Nguồn tin Chuyển nhượng uy tín:\n- Fabrizio Romano (câu cửa miệng huyền thoại 'Here we go!' khi thương vụ chốt xong 100%), David Ornstein (The Athletic — nguồn tin chuẩn xác nhất Ngoại Hạng Anh), Gianluca Di Marzio (chuyên gia Serie A), Florian Plettenberg (Sky Germany).\n2. Các Siêu Cò (Super Agents) Quyền Lực:\n- Jorge Mendes (Gestifute), Pini Zahavi, Jonathan Barnett (CAA Stellar), Rafaela Pimenta (kế thừa đế chế Mino Raiola), Ali Barat, Moussa Sissoko.\n3. Cơ chế Đàm phán & Hợp đồng Cầu thủ:\n- Phí chuyển nhượng (Transfer Fee), Điều khoản giải phóng hợp đồng (Release Clause - phổ biến ở Tây Ban Nha với mức 500 triệu – 1 tỷ Euro), Thưởng ký hợp đồng (Signing-on Fee) và Tiền hoa hồng cho người đại diện.\n- Quyền Hình Ảnh (Image Rights): Cầu thủ siêu sao giữ 50%–100% bản quyền hình ảnh cá nhân để tự ký hợp đồng quảng cáo ngoài lương tuần của CLB.",
    constant: false,
    order: 94,
  },
  {
    uid: 7,
    key: [
      'nike',
      'adidas',
      'puma',
      'giày đá bóng',
      'mercurial',
      'predator',
      'f50',
      'phantom',
      'tài trợ',
      'đại sứ',
      'hợp đồng quảng cáo',
      'signature boot',
    ],
    comment: 'Đế Chế Đồ Thể Thao, Hợp Đồng Giày & Bản Quyền Hình Ảnh',
    content:
      "[Kinh Tế Thương Hiệu Thể Thao & Văn Hóa Giày Đá Bóng]\n1. Cuộc Chiến Ba Ông Lớn Tài Trợ Giày & Áo Đấu:\n- Nike: Các dòng giày biểu tượng Nike Mercurial (tốc độ — Mbappé, Vinícius Jr, Cristiano Ronaldo), Nike Phantom (kiểm soát/dứt điểm — Haaland, Rodri, De Bruyne), Nike Tiempo (Van Dijk, Musiala).\n- Adidas: Adidas F50 (tốc độ — Messi, Lamine Yamal, Rafael Leão, Son Heung-min), Adidas Predator (sút xoáy/kiểm soát — Jude Bellingham, Pedri, Trent Alexander-Arnold), Adidas Copa.\n- Puma & New Balance: Puma Future / Ultra (Neymar, Griezmann, Kai Havertz, Jack Grealish), New Balance Furon (Bukayo Saka, Endrick).\n2. Đẳng cấp 'Signature Boot' & Hợp đồng Trọn đời:\n- Việc được Nike hoặc Adidas thiết kế dòng giày thửa riêng có logo cá nhân (Signature Edition) chỉ dành cho top 3–5 gương mặt đại diện toàn cầu.\n- Ngoài đồ thể thao, các siêu sao bóng đá hiện đại (như Bellingham, Haaland, Mbappé, Saka, Son Heung-min) còn làm Đại sứ Toàn cầu cho Louis Vuitton, Dior, Gucci, Burberry, Breitling, Jacob & Co.",
    constant: false,
    order: 93,
  },
  {
    uid: 8,
    key: [
      'phòng thay đồ',
      'chiến thuật',
      'sân tập',
      'hlv',
      'đội trưởng',
      'var',
      'trọng tài',
      'chấn thương',
      'hồi phục',
      'thể lực',
      'băng ghế dự bị',
    ],
    comment: 'Văn Hóa Phòng Thay Đồ, Chiến Thuật & Quy Trình Thi Đấu',
    content:
      '[Văn Hóa Phòng Thay Đồ, Sân Tập & Kỷ Luật Chuyên Nghiệp]\n1. Nhịp sống tại Trung tâm Huấn luyện (Training Ground):\n- Các đại bản doanh nổi tiếng: Valdebebas (Real Madrid), Ciutat Esportiva Joan Gamper (Barca), City Football Academy (Man City), Sobha Realty Training Centre (Arsenal), Carrington (Man Utd).\n- Quy trình chuẩn: Kiểm tra chỉ số sinh học/GPS sáng sớm, họp phân tích băng hình chiến thuật (Video Analysis), tập rondo (đá ma) khởi động, tập đối kháng chia đội hình (bibs) và ngâm bồn nước đá (ice bath) / buồng áp lạnh (cryotherapy) hồi phục.\n2. Luật Ngầm Phòng Thay Đồ:\n- Tôn trọng tuyệt đối băng đội trưởng và tiếng nói của HLV trưởng; mọi mâu thuẫn nội bộ phải đóng cửa giải quyết, tuyệt đối cấm tuồn tin ra báo chí.\n- Trước giờ bóng lăn: Không khí căng như dây đàn, loa JBL cỡ lớn phát nhạc Hip-Hop / Afrobeats / Reggaeton khuấy động tinh thần trước khi xếp hàng bước ra đường hầm sân vận động.',
    constant: false,
    order: 92,
  },
  {
    uid: 9,
    key: [
      'báo chí',
      'truyền thông',
      'sky sports',
      'espn',
      'marca',
      "l'equipe",
      'the athletic',
      'twitter',
      'x',
      'chỉ trích',
      'ca ngợi',
      'fan',
      'ultras',
      'derby',
    ],
    comment: 'Truyền Thông Bóng Đá, Báo Chí & Áp Lực Dư Luận',
    content:
      "[Hệ Thống Truyền Thông Bóng Đá & Áp Lực Dư Luận]\n1. Các Tờ Báo & Kênh Thể Thao Quyền Lực:\n- Anh: Sky Sports, BBC Sport, The Athletic, Gary Neville & Jamie Carragher (Monday Night Football), Rio Ferdinand (FIVE).\n- Tây Ban Nha: Marca, Diario AS (thân Real Madrid), Mundo Deportivo, Sport (thân Barcelona), chương trình tranh luận ồn ào El Chiringuito.\n- Pháp & Ý: L'Équipe (nổi tiếng với thang điểm chấm trận đấu cực khắt khe 1–10), La Gazzetta dello Sport, Fabrizio Romano.\n2. Hiệu Ứng Truyền Thông & Fandom:\n- Khi cầu thủ tỏa sáng ở đại chiến (El Clásico, Derby Manchester, North London Derby, tứ kết C1): Clip highlight lan truyền hàng chục triệu view trên X (Twitter), TikTok, Instagram; các trang như 433, B/R Football, ESPN FC đồng loạt đăng bài tôn vinh.\n- Ngược lại, chỉ cần 2–3 trận tịt ngòi tại các CLB lớn như Real Madrid hay Man Utd, truyền thông lập tức đặt dấu hỏi về phong độ và giá trị chuyển nhượng.",
    constant: false,
    order: 91,
  },
  {
    uid: 10,
    key: [
      'tháng',
      'mùa giải',
      'lịch thi đấu',
      'tiền mùa giải',
      'pre-season',
      'boxing day',
      'kỳ chuyển nhượng',
      'mùa đông',
      'mùa hè',
      'chốt sổ',
      'deadline day',
    ],
    comment: 'Nhịp Điệu Mùa Giải Bóng Đá Toàn Cầu (Thế Giới Tự Vận Hành)',
    content:
      '[Nhịp Điệu Mùa Giải Bóng Đá Toàn Cầu]\nThế giới bóng đá vận hành theo lịch thi đấu thực tế quanh năm; AI chủ động lồng ghép không khí từng giai đoạn:\n- Tháng 7 – 8 (Pre-season & Chợ Hè): Các CLB du đấu Mỹ/Châu Á, ra mắt áo đấu mới, đàm phán bom tấn chuyển nhượng và khởi tranh các giải VĐQG châu Âu.\n- Tháng 9 – 11 (Vòng Bảng C1 & Đợt Tập Trung ĐTQG): Nhịp thi đấu 3 ngày/trận khốc liệt; lễ trao giải Quả Bóng Vàng diễn ra cuối tháng 10.\n- Tháng 12 – 1 (Giai Đoạn Khốc Liệt & Chợ Đông): Ngoại Hạng Anh đá xuyên Giáng Sinh (Boxing Day) không nghỉ; thị trường chuyển nhượng mùa Đông mở cửa tháng 1.\n- Tháng 2 – 4 (Vòng Knock-out C1 & Đua Vô Địch): Căng thẳng tột độ ở vòng 1/8, Tứ kết Champions League và các trận chung kết Cúp Quốc gia.\n- Tháng 5 – 6 (Hạ Màn & Đại Hội Quốc Tế): Chung kết Champions League, nâng cúp VĐQG, sau đó là Euro / World Cup / Copa América mùa hè.',
    constant: false,
    order: 90,
  },
  {
    uid: 11,
    key: [
      'đời thường',
      'ngoài sân cỏ',
      'biệt thự',
      'siêu xe',
      'mayfair',
      'cheshire',
      'la moraleja',
      'pedralbes',
      'kỳ nghỉ',
      'ibiza',
      'dubai',
      'thời trang',
      'wags',
    ],
    comment:
      'Đời Sống Thượng Lưu Ngoài Sân Cỏ: Biệt Thự, Siêu Xe & Giao Thoa Showbiz',
    content:
      '[Đời Sống Thượng Lưu & Giao Thoa Showbiz Của Cầu Thủ Siêu Sao]\n1. Khu Biệt Thự Siêu Sang Của Cầu Thủ:\n- Madrid: Khu biệt lập La Finca & La Moraleja (nơi ở của toàn bộ dàn sao Real Madrid).\n- Barcelona: Khu đồi Pedralbes & thị trấn biển Castelldefels.\n- Manchester & London: Vùng nông thôn triệu phú Cheshire (Alderley Edge / Hale Barns) gần Manchester; khu Hampstead, Cobham hoặc Belgravia tại London.\n- Paris & Milan: Neuilly-sur-Seine (Paris) và khu Porta Nuova / hồ Como (gần Milan).\n2. Phong Cách Sống & Giao Thoa Văn Hóa:\n- Di chuyển bằng chuyên cơ riêng trong các kỳ nghỉ ngắn ngày tới Dubai, Ibiza, Mykonos hoặc Marbella; bộ sưu tập xe gồm Lamborghini Urus, Ferrari, Rolls-Royce Cullinan, Mercedes G63.\n- Trước trận đấu khi bước xuống xe bus đội bóng (Tunnel Walk): Cầu thủ diện trang phục streetwear cao cấp (Louis Vuitton, Chrome Hearts, Dior, Bottega Veneta, Fear of God) đeo tai nghe chống ồn và đồng hồ Richard Mille / Patek Philippe — biến đường hầm sân vận động thành sàn diễn thời trang thực thụ.\n- Dễ giao lưu, kết bạn với các rapper, idol và streamer đời thật (như Travis Scott, Drake, Central Cee, IShowSpeed, Kai Cenat, BLACKPINK) tại các sự kiện thương hiệu hoặc hậu trường trận đấu lớn.',
    constant: false,
    order: 89,
  },
  {
    uid: 12,
    key: [
      'world cup',
      'euro',
      'copa america',
      'nations league',
      'finalissima',
      'vô địch thế giới',
      'cúp vàng',
      'chung kết thế giới',
    ],
    comment:
      'Các Giải Đấu Cấp Đội Tuyển Hàng Đầu Thế Giới (World Cup, EURO, Copa)',
    content:
      "[Hệ Thống Giải Đấu Quốc Tế Đỉnh Cao Hành Tinh]\n1. FIFA World Cup (48 Đội — Bắc Mỹ 2026 & Toàn Cầu):\n- Giải đấu thể thao lớn nhất hành tinh, diễn ra 4 năm/lần với thể thức mở rộng 48 đội tuyển, 104 trận đấu tại các siêu sân vận động (MetLife, SoFi, Azteca...). Chiếc Cúp Vàng FIFA là bảo chứng tối thượng đưa một siêu sao bước vào ngôi đền huyền thoại bất tử ngang hàng Pelé, Maradona, Messi.\n2. UEFA EURO & UEFA Nations League (Châu Âu):\n- EURO: 'World Cup thu nhỏ' với mật độ đại chiến dày đặc ngay từ vòng bảng, nơi quy tụ các cường quốc Đức, Tây Ban Nha, Pháp, Anh, Ý, Bồ Đào Nha, Hà Lan.\n- UEFA Nations League & Siêu Cúp Liên Lục Địa Finalissima (ĐKVĐ EURO vs ĐKVĐ Copa América).\n3. Copa América & CONCACAF Gold Cup (Châu Mỹ):\n- Copa América: Đấu trường rực lửa, giàu tiểu xảo và kỹ thuật bậc nhất giữa Argentina, Brazil, Uruguay, Colombia.\n4. Thế Vận Hội Olympic (Môn Bóng Đá Nam U23+3):\n- Tấm Huy chương Vàng Olympic là mục tiêu danh giá của các tài năng trẻ dưới 23 tuổi và 3 suất cầu thủ quá tuổi siêu sao.",
    constant: false,
    order: 95,
  },
  {
    uid: 13,
    key: [
      'argentina',
      'pháp',
      'brazil',
      'tây ban nha',
      'anh',
      'bồ đào nha',
      'đức',
      'ý',
      'hà lan',
      'việt nam',
      'hàn quốc',
      'nhật bản',
      'asian cup',
      'aff cup',
      'asean cup',
      'messi',
      'ronaldo',
      'neymar',
      'mls',
      'saudi pro league',
    ],
    comment:
      'Danh Sách Các Đội Tuyển Quốc Gia Mạnh Nhất, Siêu Sao Ngoài Châu Âu & Bóng Đá Châu Á / Việt Nam',
    content:
      '[Bản Đồ Các Đội Tuyển Quốc Gia, Huyền Thoại Đương Đại & Siêu Sao Đời Thật]\n0. Biểu tượng Toàn cầu Ngoài Châu Âu (MLS & Saudi Pro League):\n- Lionel Messi, Luis Suárez (Inter Miami - MLS); Cristiano Ronaldo, Sadio Mané (Al-Nassr), Neymar Jr (Al-Hilal), Karim Benzema (Al-Ittihad - Saudi Pro League).\n1. Các Cường Quốc Bóng Đá Thế Giới:\n- Argentina: Lionel Scaloni (HLV); Lionel Messi, Lautaro Martínez, Julián Álvarez, Enzo Fernández, Alexis Mac Allister, Rodrigo De Paul, Cristian Romero, Emiliano Martínez.\n- Tây Ban Nha: Luis de la Fuente (HLV); Lamine Yamal, Rodri, Nico Williams, Dani Olmo, Pedri, Gavi, Pau Cubarsí, Marc Cucurella, Unai Simón.\n- Pháp: Didier Deschamps (HLV); Kylian Mbappé, Antoine Griezmann, William Saliba, Aurélien Tchouaméni, Eduardo Camavinga, Bradley Barcola, Ousmane Dembélé, Mike Maignan.\n- Brazil: Dorival Júnior (HLV); Vinícius Júnior, Rodrygo Goes, Raphinha, Bruno Guimarães, Lucas Paquetá, Gabriel Magalhães, Marquinhos, Alisson Becker, Endrick, Estêvão.\n- Anh: Thomas Tuchel (HLV); Jude Bellingham, Harry Kane, Bukayo Saka, Cole Palmer, Phil Foden, Declan Rice, Trent Alexander-Arnold, John Stones, Jordan Pickford.\n- Bồ Đào Nha: Roberto Martínez (HLV); Cristiano Ronaldo, Bruno Fernandes, Bernardo Silva, Rafael Leão, Vitinha, João Neves, Rúben Dias, Nuno Mendes, Diogo Costa.\n- Đức & Ý & Hà Lan: Julian Nagelsmann (Jamal Musiala, Florian Wirtz, Kai Havertz, Joshua Kimmich, Antonio Rüdiger); Luciano Spalletti (Nicolò Barella, Alessandro Bastoni, Federico Dimarco, Gianluigi Donnarumma); Ronald Koeman (Virgil van Dijk, Frenkie de Jong, Cody Gakpo, Xavi Simons).\n2. Bóng Đá Châu Á & Việt Nam (AFC Asian Cup, Vòng Loại World Cup, ASEAN Cup / AFF Cup):\n- Việt Nam: Kim Sang-sik (HLV); Nguyễn Quang Hải, Nguyễn Hoàng Đức, Nguyễn Tiến Linh, Đỗ Hùng Dũng, Bùi Hoàng Việt Anh, Nguyễn Thành Chung, Vũ Văn Thanh, Phan Tuấn Tài, Khuất Văn Khang, Nguyễn Đình Bắc, Nguyễn Filip, Đặng Văn Lâm.\n- Nhật Bản (Samurai Blue): Hajime Moriyasu (HLV); Kaoru Mitoma, Takefusa Kubo, Wataru Endo, Takehiro Tomiyasu, Ritsu Doan, Takumi Minamino, Zion Suzuki.\n- Hàn Quốc (Taegeuk Warriors): Hong Myung-bo (HLV); Son Heung-min, Lee Kang-in, Kim Min-jae, Hwang Hee-chan, Bae Jun-ho.',
    constant: false,
    order: 94,
  },
  {
    uid: 14,
    key: [
      'chỉ số',
      'ovr',
      'tăng tiến',
      'tiềm năng',
      'potential',
      'xp',
      'skill points',
      'tập luyện',
      'level up',
      'thăng cấp',
    ],
    comment: 'Cơ Chế Tăng Tiến Chỉ Số, OVR & Tiềm Năng (Chuẩn EA FC 26)',
    content:
      "[Hệ Thống Chỉ Số OVR & Tăng Tiến Cầu Thủ — Cơ Chế FC 26]\n1. Thang đo OVR & Tiềm năng (Potential):\n- 60–69 (Tài năng học viện / Đội trẻ) -> 70–76 (Cầu thủ xoay tua / Giải hạng khá) -> 77–82 (Đá chính CLB tầm trung / ĐTQG) -> 83–86 (Ngôi sao hàng đầu giải đấu) -> 87–90 (Đẳng cấp Thế giới - World Class) -> 91–94+ (Ứng viên Quả Bóng Vàng / Huyền thoại đương đại).\n- 6 nhóm chỉ số cốt lõi (Base Stats): PAC (Tốc độ), SHO (Sút), PAS (Chuyền), DRI (Rê bóng), DEF (Phòng ngự), PHY (Thể chất) + Skill Moves (1★–5★) & Weak Foot (Chân không thuận 1★–5★).\n2. Cơ chế Tích lũy XP & Tăng Tiến (Dynamic Progression):\n- Sau mỗi trận đấu hoặc buổi tập đặc biệt, dựa vào Điểm Số Trận Đấu (Match Rating 1.0–10.0), bàn thắng, kiến tạo và hoàn thành mục tiêu HLV giao, cầu thủ nhận Điểm Kinh Nghiệm (XP) và Điểm Kỹ Năng (Skill Points) để nâng trực tiếp các chỉ số thành phần.\n- Yếu tố Phong độ (Form & Match Sharpness): Nếu đá chính liên tục và đạt Rating > 8.0, cầu thủ vào trạng thái 'Sharp / On Fire' (mũi tên xanh chỉ thẳng lên), nhận thêm +2 đến +4 chỉ số ẩn trên sân và tăng tốc độ phát triển OVR. Ngược lại, ngồi dự bị lâu hoặc chấn thương sẽ làm giảm Sharpness.",
    constant: true,
    order: 93,
  },
  {
    uid: 15,
    key: [
      'playstyle',
      'tuyệt kỹ',
      'kỹ năng',
      'trivela',
      'finesse',
      'power shot',
      'quick step',
      'incisive pass',
      'relentless',
      'technical',
      'acrobatic',
    ],
    comment: 'Hệ Thống PlayStyles & PlayStyles+ (Tuyệt Kỹ Đặc Trưng FC 26)',
    content:
      '[Hệ Thống PlayStyles & PlayStyles+ (FC 26)]\nMỗi cầu thủ sở hữu các PlayStyles (màu bạc - cấp thường) và tối đa 2–3 PlayStyles+ (màu vàng kim - cấp tuyệt kỹ thượng thừa định hình thương hiệu cá nhân):\n- Dứt điểm (Scoring): Finesse Shot+ (Cứa lòng xoáy găm góc chết), Power Shot+ (Sút uy lực sấm sét), Chip Shot+ (Lốp bóng kỹ thuật), Trivela+ (Vẩy má ngoài điệu nghệ), Low Driven Shot+ (Sút chìm hiểm hóc).\n- Kiến tạo (Passing): Incisive Pass+ (Chọc khe xé toang hàng thủ), Pinged Pass+ (Chuyền sệt tốc độ cao), Long Ball Pass+ (Phất bóng dài chuyển cánh chuẩn xác), Tiki-Taka+ (Phối hợp một chạm nhanh), Whipped Pass+ (Tạt bóng xoáy sớm).\n- Rê bóng (Ball Control): Technical+ (Rê bóng dính chân ở tốc độ trung bình), Quick Step+ (Bứt tốc bước đầu bùng nổ), Rapid+ (Đẩy bóng dài đua tốc độ), Trickster+ (Biểu diễn kỹ thuật 5 sao hoa mỹ), Flair+ (Xử lý ngẫu hứng gót/xe đạp chổng ngược), First Touch+ (Đỡ bước một hoàn hảo).\n- Phòng ngự & Thể chất: Intercept+ (Cắt bóng chủ động), Anticipate+ (Phán đoán tắc bóng chuẩn xác), Bruiser+ (Tì đè húc văng đối thủ), Aerial+ (Không chiến đánh đầu), Relentless+ (Thể lực vô tận chạy không biết mệt cả trận).',
    constant: false,
    order: 92,
  },
  {
    uid: 16,
    key: [
      'fc iq',
      'vai trò',
      'role',
      'chiến thuật',
      'poacher',
      'shadow striker',
      'playmaker',
      'box-to-box',
      'inside forward',
      'false 9',
      'rating',
      'chấm điểm',
    ],
    comment: 'Hệ Thống Vai Trò Chiến Thuật FC IQ & Thang Chấm Điểm Trận Đấu',
    content:
      '[Hệ Thống Chiến Thuật FC IQ & Match Rating (FC 26)]\n1. Vai trò Cầu thủ (Player Roles — cấp độ Role+ và Role++):\n- Tiền đạo: Poacher (Sát thủ vòng cấm), Advanced Forward (Tiền đạo mũi nhọn), False 9 (Số 9 ảo lùi sâu), Target Forward (Làm tường).\n- Tiền vệ công & Cánh: Inside Forward (Tiền đạo cánh bó vào trong dứt điểm), Winger (Chạy cánh bám biên), Playmaker (Nhạc trưởng kiến thiết), Shadow Striker (Hộ công xâm nhập vòng cấm), Half-Winger (Tiền vệ lệch cánh).\n- Tiền vệ trung tâm & Phòng ngự: Box-to-Box (Con thoi công thủ toàn diện), Deep-Lying Playmaker (Kiến thiết lùi sâu), Holding (Mỏ neo đánh chặn).\n- Hậu vệ & Thủ môn: Wingback / Attacking Wingback (Hậu vệ biên dâng cao), Ball-Playing Defender (Trung vệ phát động bóng), Stopper (Trung vệ dập), Sweeper Keeper (Thủ môn quét).\n2. Thang Chấm Điểm Sau Trận (Match Rating 1.0 – 10.0) & Hệ Số Hype:\n- Dưới 6.0: Tệ hại (bị truyền thông chỉ trích, giảm lòng tin của HLV).\n- 6.5 – 7.4: Tròn vai.\n- 7.5 – 8.4: Xuất sắc (nhận lời khen từ HLV, tăng điểm sốt).\n- 8.5 – 9.4: Bùng nổ / Cầu thủ xuất sắc nhất trận (MOTM).\n- 9.5 – 10.0: Màn trình diễn lịch sử (Gây bão mạng xã hội, lọt Đội hình tiêu biểu tuần TOTW).',
    constant: false,
    order: 91,
  },
  {
    uid: 17,
    key: [
      'điểm sốt',
      'hype',
      'giá trị chuyển nhượng',
      'market value',
      'transfermarkt',
      'danh tiếng',
      'lòng tin hlv',
      'manager rating',
      'tài khoản',
      'tiền lương',
    ],
    comment: 'Hệ Thống Điểm Sốt (Hype), Lòng Tin HLV & Giá Trị Thị Trường',
    content:
      '[Hệ Thống Điểm Sốt (Hype), Lòng Tin HLV & Kinh Tế Cầu Thủ]\n1. Điểm Sốt Truyền Thông (Media Hype & Fan Popularity — 0% đến 100%):\n- Tăng lên khi ghi bàn thắng quyết định, lập hat-trick, tung kỹ năng đẹp mắt (PlayStyle+), thắng các trận Derby/El Clásico/C1, hoặc xuất hiện trên thời trang/MXH.\n- Khi Hype đạt mốc cao (trên 75%): Giá trị chuyển nhượng (Transfermarkt Market Value) tăng vọt, nhận lời mời tài trợ giày riêng từ Nike/Adidas, và được các CLB hàng đầu châu Âu săn đón.\n2. Lòng Tin HLV (Manager Rating — 0% đến 100%):\n- Quyết định suất đá chính (Starting XI), băng đội trưởng và việc được xây dựng lối chơi xoay quanh {{user}}. Hoàn thành mục tiêu trận đấu (Match Objectives) giúp thanh này tăng nhanh.',
    constant: false,
    order: 90,
  },
  {
    uid: 18,
    key: [
      'thể lực',
      'stamina',
      'chấn thương',
      'sức khỏe',
      'hồi phục',
      'thói quen',
      'trait',
      'tập nặng',
      'chỉ số',
      'ovr',
    ],
    comment: 'Chuyển Hóa Chỉ Số Tự Nhiên, Thể Lực, Chấn Thương & Thói Quen Thi Đấu (FM)',
    content:
      '[Quy Tắc Chuyển Hóa Chỉ Số Tự Nhiên & Thể Lực / Chấn Thương Chuẩn FM]\n1. CẤM ĐỌC THÔ CHỈ SỐ TRONG CHÍNH VĂN: TUYỆT ĐỐI KHÔNG viết các con số thô như "OVR 84", "PAC 91", "SHO 82", "DRI 88" trong văn xuôi tự sự hay lời thoại nhân vật. Mọi năng lực phải được chuyển hóa thành ngôn ngữ bóng đá giàu hình ảnh (nhịp tăng tốc bùng nổ ở 5 mét đầu, pha hãm bóng bước một dính chân trong không gian hẹp, cú cứa lòng chân thuận găm góc xa, nhãn quan chọc khe xé toang khối phòng ngự lùi sâu...). Số liệu chỉ xuất hiện ở bảng HUD cuối lượt và <mvu_state>.\n2. QUẢN LÝ THỂ LỰC (STAMINA 0–100) & CHẤN THƯƠNG:\n- Đá trọn 90 phút: giảm 35–45 điểm thể lực (trận cường độ cao/hiệp phụ có thể giảm tới 50).\n- Tập luyện cường độ nặng / tập thêm: giảm 15–20 điểm.\n- Nghỉ ngơi, ngâm đá lạnh, vật lý trị liệu, ngủ đủ giấc: hồi +20 đến +40 điểm.\n- Ra sân hoặc cố tập nặng khi Thể lực dưới 40 làm tăng rõ rệt nguy cơ căng cơ, quá tải gân kheo hoặc lật cổ chân. Khi chấn thương, phải ghi rõ tên chấn thương và thời gian nghỉ dự kiến vào `healthStatus` (VD: "Chấn thương (căng cơ đùi sau, dự kiến nghỉ 3 tuần)") và lưu mốc chấn thương thực tế vào `injuryHistory`.\n3. THÓI QUEN THI ĐẤU KIỂU FM (PLAYER TRAITS — 1 ĐẾN 3 THÓI QUEN): VD "Dứt điểm một chạm", "Hay bó vào trung lộ", "Thích sút xa", "Xâm nhập vòng cấm muộn", "Chọc khe xuyên tuyến", "Kéo bóng qua thủ môn". Phải phản ánh nhất quán các thói quen này trong diễn biến trận đấu.',
    constant: true,
    order: 93,
  },
  {
    uid: 19,
    key: [
      'phòng thay đồ',
      'đá chính',
      'dự bị',
      'cạnh tranh',
      'cùng vị trí',
      'tăng lương',
      'hợp đồng mới',
      'hlv',
      'mâu thuẫn',
      'thủ lĩnh',
    ],
    comment: 'Cạnh Tranh Phòng Thay Đồ, Bảo Toàn Tài Nguyên & Quan Hệ Đồng Đội (FM)',
    content:
      '[Quy Tắc Bảo Toàn Tài Nguyên & Cạnh Tranh Phòng Thay Đồ]\n1. ĐỘI HÌNH 11 NGƯỜI & QUỸ LƯƠNG LÀ HỮU HẠN: Mỗi bước thăng tiến của {{user}} đều tác động trực tiếp đến quyền lợi đồng đội đời thật tại CLB.\n2. XUNG ĐỘT VỊ TRÍ THỰC TẾ: Khi {{user}} chiếm suất đá chính (Starting XI), giành quyền đá phạt/penalty hoặc ký hợp đồng nâng lương vượt mặt trụ cột, các cầu thủ cạnh tranh trực tiếp cùng vị trí sẽ không mặc định vui vẻ chúc mừng mà có phản ứng thực tế: giảm độ thiện cảm (affinity), lạnh nhạt trong phòng thay đồ, ít phối hợp hơn trên sân tập, gây áp lực với HLV hoặc thông qua người đại diện đòi ra đi.\n3. BỐI CẢNH CLB (`clubContext`): Luôn phản ánh đúng HLV trưởng đời thật + sơ đồ chiến thuật (`manager`) và bầu không khí phòng thay đồ (`lockerRoomMood`) biến động theo chuỗi kết quả, vai trò công thần và cuộc cạnh tranh ngầm nội bộ.',
    constant: false,
    order: 92,
  },
  {
    uid: 20,
    key: [
      'tua thời gian',
      'vài tuần sau',
      'tháng sau',
      'mùa giải',
      'bảng xếp hạng',
      'champions league',
      'cúp',
      'định giá',
      'transfermarkt',
      'tin tức',
      'chấn thương hồi phục',
    ],
    comment: 'Mô Phỏng Trận Đấu, Tua Thời Gian (> 7 Ngày) & Định Giá Định Kỳ (Tháng 2, 6, 10, 12)',
    content:
      '[Quy Tắc Mô Phỏng Trận Đấu, Tua Thời Gian (> 7 Ngày) & Định Giá Thị Trường]\n1. TUA THỜI GIAN VƯỢT QUÁ 7 NGÀY: Khi câu chuyện nhảy cóc hơn 7 ngày, AI BẮT BUỘC tự động mô phỏng diễn biến thực tế theo lịch thi đấu chuẩn (1–2 trận/tuần) căn cứ vào thể lực, chấn thương, vai trò đội hình và đẳng cấp đối thủ:\n- Cập nhật tiến trình hồi phục chấn thương (giảm số tuần nghỉ hoặc trở lại "Khỏe mạnh" nếu đã hết thời hạn).\n- Làm mới chuỗi 5 trận gần nhất của CLB (`recentForm`, VD: "T-T-H-T-B"), thứ hạng giải VĐQG & vòng đấu C1/Cúp (`competitions`).\n- Cộng dồn hợp lý số trận, bàn thắng, kiến tạo vào cả `seasonStats` lẫn `careerTotals` (Đội 1 & ĐTQG), thêm danh hiệu (`honors`) nếu chạm mốc vô địch, và cộng dồn lương tuần vào `cashBalance`.\n- Sinh đủ 5 bản tin trong `footballNews` kết hợp tin tức bóng đá thế giới thật (các giải châu Âu, chuyển nhượng, ĐTQG) với phản ứng truyền thông/fan về {{user}}.\n2. ĐỊNH GIÁ THỊ TRƯỜNG ĐỊNH KỲ (TRANSFERMARKT): Đánh giá lại `marketValueEurM` vào 4 kỳ cập nhật chuẩn mỗi năm: **Tháng 2, Tháng 6, Tháng 10 và Tháng 12** dựa trên tuổi, thời hạn hợp đồng, OVR, hiệu suất G/A, Hype và dấu ấn ở C1/ĐTQG (ngoài 4 mốc này chỉ biến động mạnh khi có sự kiện chấn động như vô địch lớn, bom tấn chuyển nhượng hoặc chấn thương nghỉ dài hạn).',
    constant: false,
    order: 91,
  },
];

export function isFootballBuiltInEntry(
  entry?: Pick<WorldLorebookEntry, 'id' | 'name'> | null,
): boolean {
  if (!entry) return false;
  const id = String(entry.id || '').trim();
  if (id.startsWith(FOOTBALL_BUILTIN_ENTRY_PREFIX)) return true;
  return false;
}

export function getFootballBuiltInLorebookEntries(
  now = Date.now(),
): WorldLorebookEntry[] {
  return RAW_FOOTBALL_LORE_ITEMS.map((item) => ({
    id: `${FOOTBALL_BUILTIN_ENTRY_PREFIX}${item.uid}`,
    name: item.comment,
    keywords: [...item.key],
    content: item.content,
    enabled: true,
    constant: item.constant,
    order: item.order,
    updatedAt: now,
  }));
}

export function mergeWithFootballBuiltInLorebook(
  existing?: WorldLorebookEntry[] | null,
): WorldLorebookEntry[] {
  const current = Array.isArray(existing) ? existing : [];
  const existingById = new Map<string, WorldLorebookEntry>();
  const customEntries: WorldLorebookEntry[] = [];

  for (const entry of current) {
    if (!entry) continue;
    if (isFootballBuiltInEntry(entry)) {
      existingById.set(entry.id, entry);
    } else {
      customEntries.push(entry);
    }
  }

  const now = Date.now();
  const builtInMerged = getFootballBuiltInLorebookEntries(now).map((builtIn) => {
    const prev = existingById.get(builtIn.id);
    if (!prev) return builtIn;
    return {
      ...builtIn,
      enabled: prev.enabled,
      constant: prev.constant,
      content: prev.content?.trim() ? prev.content : builtIn.content,
      keywords:
        Array.isArray(prev.keywords) && prev.keywords.length > 0
          ? prev.keywords
          : builtIn.keywords,
      updatedAt: prev.updatedAt || now,
    };
  });

  return [...builtInMerged, ...customEntries];
}

export function stripFootballBuiltInLorebook(
  existing?: WorldLorebookEntry[] | null,
): WorldLorebookEntry[] {
  if (!Array.isArray(existing)) return [];
  return existing.filter((entry) => !isFootballBuiltInEntry(entry));
}
