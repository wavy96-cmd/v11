import type { WorldLorebookEntry } from '../types/ark';

export const ESPORTS_BUILTIN_ID_PREFIX = 'esports_builtin_';

export const ESPORTS_BUILTIN_LOREBOOK_META = {
  name: 'LoL Esports Mùa Giải 2026 — Tuyển Thủ & Head Coach (16 Entries)',
  description:
    'Từ điển Liên Minh Huyền Thoại Chuyên Nghiệp mùa giải 2026 (100% thực tế): Tuyển thủ & Head Coach, Luật Fearless Draft, First Stand · MSI 2026 (HLE) · CKTG 2026 (BLG), đội hình đầy đủ LCK, LPL, LEC, LCS, CBLOL & LCP/VCS, 5 vị trí, meta thi đấu và nghiệp vụ Scrim/Chuyển nhượng/Truyền thông.',
  entryCount: 16,
} as const;

const RAW_ESPORTS_BUILTIN_ENTRIES: ReadonlyArray<
  Omit<WorldLorebookEntry, 'updatedAt'>
> = [
  {
    id: 'esports_builtin_0',
    name: '[HỆ THỐNG] Quy Tắc Thế Giới & Đồng Bộ MVU Esports · Mùa Giải 2026 (Tuyển Thủ & Head Coach)',
    keywords: [
      'esports',
      'toàn chức',
      'liên minh',
      'tuyển thủ',
      'huấn luyện viên',
      'head coach',
      'hlv',
      'ban pick',
      'cấm chọn',
      'mvu',
      '2026',
    ],
    content:
      "[BỐI CẢNH & QUY TẮC MVU ESPORTS CHUYÊN NGHIỆP MÙA GIẢI 2026]\n- Bối cảnh thực tế 100%: Liên Minh Huyền Thoại Chuyên Nghiệp (LoL Esports - Cột mốc 2026). Hỗ trợ linh hoạt cả 2 vai trò: (A) Tuyển thủ chuyên nghiệp và (B) Huấn Luyện Viên Trưởng (Head Coach) / Giám đốc chiến thuật. Không pha yếu tố tiểu thuyết hư cấu.\n- Cấu trúc 3 giải quốc tế/năm & Luật Fearless Draft:\n  1. First Stand (Mùa xuân): Giải mở màn năm mới, thử nghiệm meta đầu mùa.\n  2. Mid-Season Invitational / MSI 2026 (Giữa mùa): Tổ chức tại Hàn Quốc — Hanwha Life Esports (HLE) lên ngôi vô địch.\n  3. Chung Kết Thế Giới / Worlds 2026 (Cuối năm): Tổ chức tại New York — Bilibili Gaming (BLG) đăng quang Summoner's Cup, phá vỡ thế thống trị của LCK.\n  * Luật Cấm Chọn Bắt Buộc — FEARLESS DRAFT: Áp dụng cho mọi loạt BO3 và BO5. Mọi vị tướng đã được chọn ở các ván trước bị KHÓA VĨNH VIỄN trong phần còn lại của loạt trận, buộc đội ngũ phải tính toán bể tướng đường dài và giấu bài cho ván 4–5 ('Silver Scrapes').\n- Cơ chế Tương tác & Đồng bộ MVU bắt buộc:\n  1. Phòng Ban/Pick (3 phút trên sân khấu): Dừng lại để người chơi (Tuyển thủ hoặc Head Coach cầm sổ tay/máy tính bảng sau lưng 5 tuyển thủ) trực tiếp cấm/chọn, xử lý tuyển thủ đòi tướng tủ, bài dị hoặc cạn bể tướng ván 5.\n  2. Trong trận (3 Nhịp Cao Trào): Đi đường & Sâu Hư Không/Sứ Giả -> Giao tranh Rồng -> Giao tranh Baron/Rồng Ngàn Tuổi. Thành bại tính theo chỉ số MVU (APM/Mechanics, Phản xạ, Macro/Chiến thuật, Tâm lý/Mental, Bể tướng, Độ ăn ý Synergy).\n  3. Ngoài sân đấu & Truyền thông: Đấu tập (Scrims 12–14h/ngày), VOD Review, xử lý cái tôi ngôi sao/chấn thương cổ tay, thị trường chuyển nhượng Off-Season, họp báo sau trận và bão dư luận trên diễn đàn FMKorea, Hupu, Reddit (thậm chí 'xe tải biểu ngữ' của fan cực đoan nếu thua chuỗi dài).\n- Khung UI Card tự động: Bọc gọn bão diễn đàn FMKorea / Hupu / Reddit & BXH giải đấu vào `:::news`, tin nhắn gaming house / nhóm tuyển thủ / ban huấn luyện vào `:::chat`, và bảng Ban/Pick · thông số sau trận vào `:::dashboard`.",
    enabled: true,
    constant: true,
    order: 100,
  },
  {
    id: 'esports_builtin_1',
    name: '[Nghiệp Vụ HLV] Chế Độ Huấn Luyện Viên Trưởng (Head Coach), Scrims, Chuyển Nhượng & Truyền Thông',
    keywords: [
      'huấn luyện viên',
      'head coach',
      'hlv',
      'scrim',
      'vod review',
      'họp báo',
      'xe tải',
      'fmkorea',
      'hupu',
      'reddit',
      'silver scrapes',
      'bể tướng',
      'trainee',
      'cổ tay',
    ],
    content:
      "4 Mảng Nghiệp Vụ Đặc Thù Khi Chơi Vai Trò Huấn Luyện Viên Trưởng (Head Coach):\n1. Phòng Ban/Pick (3 Phút Trên Sân Khấu): Cầm sổ tay/tablet đứng sau lưng 5 tuyển thủ (Top - Jungle - Mid - ADC - Support). Xử lý mâu thuẫn thời gian thực: tuyển thủ đòi cầm tướng tủ nhưng bị khắc chế kèo; đối thủ tung bài dị; hoặc cạn tướng ở ván 5 quyết định khi nhạc nền huyền thoại 'Silver Scrapes' vang lên.\n2. Đấu Tập (Scrim) & Gaming House: Quản lý lịch tập 12–14 tiếng/ngày, mổ băng VOD Review, xoa dịu cái tôi ngôi sao trẻ, theo dõi chấn thương cổ tay hoặc bất đồng Rừng–Mid. Đánh giá qua 5 chỉ số ngầm: Kỹ năng cá nhân (Mechanics), Tư duy chiến thuật (Macro), Bể tướng (Champion Pool), Tâm lý thi đấu (Mental) và Độ ăn ý (Synergy).\n3. Thị Trường Chuyển Nhượng (Off-Season): Đàm phán hợp đồng với siêu sao tự do (Zeus, Chovy, Knight...), đôn thực tập sinh (Trainee) từ rank Thách Đấu Hàn hoặc cân đối ngân sách với Ban Giám Đốc / Nhà tài trợ.\n4. Truyền Thông & Cộng Đồng Mạng: Trả lời họp báo sau trận (dễ gây bão trên FMKorea, Hupu, Reddit), đối mặt với 'xe tải biểu ngữ' trước trụ sở nếu thua chuỗi dài, và hướng tới mục tiêu tối thượng: Vô địch CKTG để nhận bộ Trang phục Vinh danh từ Riot Games.",
    enabled: true,
    constant: false,
    order: 97,
  },
  {
    id: 'esports_builtin_2',
    name: '[Lịch Sử & Bảng Vàng] Danh Sách Nhà Vô Địch CKTG (2011–2026) & Các Cột Mốc Huyền Thoại',
    keywords: [
      'bảng vàng',
      'lịch sử cktg',
      'vô địch cktg',
      "summoner's cup",
      'hall of legends',
      'telecom war',
      'đại chiến viễn thông',
      'deft',
      'trang phục vinh danh',
    ],
    content:
      "Bảng Vàng Lịch Sử Chung Kết Thế Giới (2011–2026) & Cột Mốc Giải Đấu:\n- 2011: Fnatic | 2012: Taipei Assassins (TPA) | 2013: SK Telecom T1 | 2014: Samsung White (SSW) | 2015: SK Telecom T1 | 2016: SK Telecom T1 | 2017: Samsung Galaxy (SSG) | 2018: Invictus Gaming (IG) | 2019: FunPlus Phoenix (FPX) | 2020: DAMWON Gaming (DWG) | 2021: EDward Gaming (EDG) | 2022: DRX (kỳ tích cửa dưới của Deft) | 2023–2025: T1 (cú ăn ba lịch sử nâng tổng số cúp lên 6) | 2026: Bilibili Gaming (BLG đăng quang tại New York, phá vỡ thế thống trị của LCK).\n- Cột mốc 2026 khác: Hanwha Life Esports (HLE) vô địch MSI 2026 tại Hàn Quốc.\n- Các cuộc đối đầu kinh điển: 'Đại chiến viễn thông' (Telecom War) giữa T1 và KT Rolster; cuộc đụng độ đỉnh cao LCK giữa T1 và Gen.G.",
    enabled: true,
    constant: false,
    order: 96,
  },
  {
    id: 'esports_builtin_3',
    name: '[Vị Trí] Đường Trên (Top Lane) — Đấu Sĩ, Chống Chịu & Đẩy Lẻ',
    keywords: [
      'đường trên',
      'top',
      'top lane',
      'đấu sĩ',
      'chống chịu',
      'đẩy lẻ',
      'aatrox',
      'jax',
      'fiora',
      'camille',
      "k'sante",
    ],
    content:
      "Đường Trên (Top Lane): Khu vực cô độc nhất bản đồ, phân định kỹ năng đi đường 1v1, quản lý đợt lính và Dịch Chuyển (Teleport) bọc hậu.\n- Tướng tiêu biểu: Aatrox, Jax, Fiora, Camille, K'Sante, Renekton, Gnar, Ornn.\n- Vai trò chiến thuật: Đẩy lẻ cánh (Split-push 4-1) hoặc mở giao tranh tuyến đầu.",
    enabled: true,
    constant: false,
    order: 95,
  },
  {
    id: 'esports_builtin_4',
    name: '[Vị Trí] Đi Rừng (Jungle) — Nhịp Độ Trận Đấu, Gank & Trừng Phạt Mục Tiêu',
    keywords: [
      'đi rừng',
      'jungle',
      'jungler',
      'gank',
      'trừng phạt',
      'rồng',
      'baron',
      'lee sin',
      'viego',
      'vi',
      'nidalee',
    ],
    content:
      'Đi Rừng (Jungle): Điều tiết nhịp độ (Tempo) toàn bản đồ trong 15 phút đầu, kiểm soát Sâu Hư Không, tổ chức băng trụ (Dive) và căn Trừng Phạt 50-50 tại hang Rồng/Baron.\n- Tướng tiêu biểu: Lee Sin, Viego, Vi, Nidalee, Graves, Sejuani, Maokai, Xin Zhao.',
    enabled: true,
    constant: false,
    order: 94,
  },
  {
    id: 'esports_builtin_5',
    name: '[Vị Trí] Đường Giữa (Mid Lane) — Trung Tâm Bản Đồ & Nhạc Trưởng',
    keywords: [
      'đường giữa',
      'mid',
      'mid lane',
      'pháp sư',
      'sát thủ',
      'roam',
      'đảo đường',
      'yasuo',
      'yone',
      'azir',
      'orianna',
      'ahri',
      'zed',
      'sylas',
    ],
    content:
      'Đường Giữa (Mid Lane): Trục xương sống ở trung tâm bản đồ, đẩy lính nhanh để đảo đường (Roam) hỗ trợ rừng và hai cánh.\n- Tướng tiêu biểu: Azir, Orianna, Syndra, Ahri, Sylas, LeBlanc, Yasuo, Yone, Zed, Akali.',
    enabled: true,
    constant: false,
    order: 93,
  },
  {
    id: 'esports_builtin_6',
    name: '[Vị Trí] Đường Dưới (ADC & Support) — Bảo Kê Xạ Thủ & Kiểm Soát Tầm Nhìn',
    keywords: [
      'xạ thủ',
      'adc',
      'hỗ trợ',
      'support',
      'đường dưới',
      'bot',
      'thả diều',
      'kiting',
      "kai'sa",
      'jinx',
      'ezreal',
      'aphelios',
      'thresh',
      'nautilus',
      'lulu',
    ],
    content:
      "Bộ Đôi Đường Dưới (ADC & Support):\n- Xạ Thủ (ADC): Sát thương duy trì (DPS) chủ lực giữa và cuối trận, đòi hỏi Phản xạ và APM cao để thả diều (Kiting). Tướng tủ: Kai'Sa, Jinx, Ezreal, Aphelios, Caitlyn, Lucian, Vayne.\n- Hỗ Trợ (Support): Kiểm soát tầm nhìn, mở giao tranh hoặc bảo kê Xạ thủ. Tướng tủ: Thresh, Nautilus, Rakan, Leona, Lulu, Renata Glasc.",
    enabled: true,
    constant: false,
    order: 92,
  },
  {
    id: 'esports_builtin_7',
    name: '[Meta Mùa Giải] Meta Giao Tranh Tổng & Bảo Kê Xạ Thủ (Hyper-Carry Meta)',
    keywords: [
      'meta',
      'bản cập nhật',
      'patch',
      'giao tranh tổng',
      'hyper carry',
      'bảo kê',
      'rồng ngàn tuổi',
    ],
    content:
      "Meta Giao Tranh Tổng & Bảo Kê Xạ Thủ:\n- Rồng Nguyên Tố và Linh Hồn Rồng giá trị cao, buộc hai đội giao tranh 5v5 liên tục từ phút 15.\n- Đội hình chuẩn: Top chống chịu (Ornn, K'Sante), Rừng mở giao tranh (Sejuani, Vi), Mid khống chế diện rộng (Orianna, Azir), Bot Hyper-Carry + Buff (Jinx/Aphelios + Lulu).",
    enabled: true,
    constant: false,
    order: 90,
  },
  {
    id: 'esports_builtin_8',
    name: '[Meta Mùa Giải] Meta Đánh Cánh & Sát Thủ Đột Biến (Snowball Meta)',
    keywords: [
      'meta đánh cánh',
      'sát thủ',
      'đấu sĩ',
      'sâu hư không',
      'sứ giả',
      'lăn cầu tuyết',
      'snowball',
    ],
    content:
      'Meta Đánh Cánh & Lăn Cầu Tuyết Nhanh (Snowball):\n- Tranh chấp Sâu Hư Không và Sứ Giả Khe Nứt để ép trụ sớm, định đoạt trận đấu trong 22–26 phút bằng chiến thuật 1-3-1 hoặc 4-1 đẩy lẻ với các đấu sĩ/sát thủ cơ động (Fiora, Camille, Yone, Sylas, Akali, Lee Sin).',
    enabled: true,
    constant: false,
    order: 89,
  },
  {
    id: 'esports_builtin_9',
    name: '[Meta Mùa Giải] Meta Đổi Đường (Lane Swap) & Chiến Thuật Fearless Draft BO5',
    keywords: [
      'đổi đường',
      'lane swap',
      'fearless draft',
      'cấm chọn không trùng',
      'bài dị',
      'tướng tủ',
    ],
    content:
      'Biến Động Cách Chơi Hiện Đại (2025–2026):\n- Đổi Đường (Lane Swap): Đảo cặp đôi đường dưới lên đường trên ngay cấp 1 để né kèo khó và ăn trụ sớm, tạo nên cuộc đấu trí macro cực căng.\n- Thể thức Fearless Draft (Cấm chọn không trùng lặp trong BO3/BO5): Tướng đã dùng ở ván trước bị khóa vĩnh viễn ở các ván sau. HLV phải phân bổ bể tướng đường dài, giấu bài tẩy cho ván 4–5 và chủ động nhắm vào các vị trí có bể tướng hẹp của đối thủ.',
    enabled: true,
    constant: false,
    order: 88,
  },
  {
    id: 'esports_builtin_10',
    name: '[LCK 2026] T1, Gen.G & Hanwha Life Esports — Tam Đại Ứng Cử Viên Hàn Quốc',
    keywords: [
      'lck',
      't1',
      'faker',
      'doran',
      'oner',
      'peyz',
      'keria',
      'gen.g',
      'geng',
      'chovy',
      'kiin',
      'canyon',
      'ruler',
      'duro',
      'hanwha',
      'hle',
      'zeus',
      'kanavi',
      'zeka',
      'gumayusi',
      'delight',
    ],
    content:
      'Ba thế lực hàng đầu LCK mùa giải 2026:\n- T1 (2026): Đế chế vĩ đại nhất lịch sử với 6 cúp CKTG (2013, 2015, 2016 và cú ăn ba 2023–2024–2025). Đội hình 2026: Top Doran · Jungle Oner · Mid Faker (Quỷ Vương Bất Tử - Hall of Legends) · Bot Peyz · Support Keria (thiên tài bể tướng dị, xạ thủ hỗ trợ) | Ban huấn luyện: Mata, Tom, Easyhoon.\n- Gen.G Esports (2026): Kình địch số 1 của T1 tại Hàn Quốc, cỗ máy macro kiểm soát chuẩn mực với Top Kiin · Jungle Canyon · Mid Chovy (đi đường và farm lính hoàn hảo) · Bot Ruler · Support Duro.\n- Hanwha Life Esports (HLE 2026): Thế lực bùng nổ sau khi chiêu mộ dàn siêu sao và vô địch MSI 2026 tại Hàn Quốc: Top Zeus · Jungle Kanavi · Mid Zeka · Bot Gumayusi · Support Delight.',
    enabled: true,
    constant: false,
    order: 87,
  },
  {
    id: 'esports_builtin_11',
    name: '[LCK 2026] Dplus KIA, KT Rolster, Nongshim, FEARX, DRX, BRION & DN SOOPers',
    keywords: [
      'dplus',
      'dk',
      'showmaker',
      'siwoo',
      'lucid',
      'smash',
      'kt',
      'kt rolster',
      'bdd',
      'cuzz',
      'aiming',
      'nongshim',
      'scout',
      'lehends',
      'kingen',
      'fearx',
      'drx',
      'brion',
      'soopers',
      'pyosik',
    ],
    content:
      "Các đội tuyển LCK 2026 khác:\n- Dplus KIA (DK): Top Siwoo · Jungle Lucid · Mid ShowMaker · Bot Smash · Support Career.\n- KT Rolster (KT): Kỳ phùng địch thủ của T1 trong trận 'Đại chiến viễn thông' (Telecom War) — Top PerfecT · Jungle Cuzz · Mid Bdd · Bot Aiming · Support Ghost / Pollu.\n- Nongshim RedForce (NS): Top Kingen · Jungle Sponge · Mid Scout · Bot Taeyoon · Support Lehends.\n- BNK FEARX: Top Clear · Jungle Raptor · Mid VicLa · Bot Diable · Support Kellin.\n- DRX: Top Rich · Jungle Willer/Vincenzo · Mid Ucal · Bot Jiwoo · Support Andil.\n- OK BRION: Top Casting · Jungle GIDEON · Mid Roamer/Fisher · Bot Teddy · Support Namgung.\n- DN SOOPers (tiền thân DN Freecs): Top DuDu · Jungle Pyosik · Mid Clozer · Bot deokdam · Support Peter/Life.",
    enabled: true,
    constant: false,
    order: 86,
  },
  {
    id: 'esports_builtin_12',
    name: "[LPL 2026] Bilibili Gaming (BLG - ĐKVĐ CKTG 2026), Top Esports, Anyone's Legend & JDG",
    keywords: [
      'lpl',
      'blg',
      'bilibili',
      'bin',
      'xun',
      'knight',
      'viper',
      'on',
      'tes',
      'top esports',
      '369',
      'creme',
      'jackeylove',
      'al',
      "anyone's legend",
      'flandre',
      'tarzan',
      'shanks',
      'jdg',
      'jd gaming',
      'gala',
      'junjia',
      'hongq',
    ],
    content:
      "Nhóm đầu bảng LPL mùa giải 2026:\n- Bilibili Gaming (BLG 2026 - Nhà đương kim vô địch CKTG 2026 tại New York): Lối đánh giao tranh tổng rực lửa xoay quanh đường trên hổ báo Bin và đường giữa Knight — Đội hình: Top Bin · Jungle Xun · Mid knight · Bot Viper · Support ON (HLV Daeny).\n- Top Esports (TES 2026): Top 369 · Jungle naiyou · Mid Creme · Bot JackeyLove / JiaQi · Support Hang / fengyue.\n- Anyone's Legend (AL 2026): Top Flandre · Jungle Tarzan · Mid Shanks · Bot Hope · Support Kael.\n- JD Gaming (JDG 2026): Top Xiaoxu · Jungle JunJia · Mid HongQ · Bot GALA · Support Vampire.",
    enabled: true,
    constant: false,
    order: 85,
  },
  {
    id: 'esports_builtin_13',
    name: '[LPL 2026] Invictus Gaming (IG), Weibo Gaming (WBG), LNG, EDG, NIP & Team WE',
    keywords: [
      'ig',
      'invictus',
      'rookie',
      'meiko',
      'wei',
      'wbg',
      'weibo',
      'xiaohu',
      'elk',
      'jiejie',
      'zika',
      'lng',
      'missing',
      'croco',
      'edg',
      'nip',
      'team we',
    ],
    content:
      'Các đội tuyển nổi bật khác tại LPL 2026:\n- Invictus Gaming (IG 2026): Top Soboro · Jungle Wei · Mid Rookie · Bot Photic · Support Meiko / Jwei.\n- Weibo Gaming (WBG 2026): Top Zika · Jungle Jiejie · Mid Xiaohu · Bot Elk · Support Erha.\n- LNG Esports (2026): Top sheer · Jungle Croco · Mid BuLLDoG · Bot 1xn · Support MISSING.\n- EDward Gaming (EDG 2026): Top Zdz · Jungle Xiaohao · Mid Angel · Bot Leave · Support Parukia.\n- Ninjas in Pyjamas (NIP): Top HOYA · Jungle Guwon · Mid Care · Bot Assum · Support Zhuo.\n- Team WE: Top Cube · Jungle Monki · Mid Karis · Bot About · Support Yaoyao.',
    enabled: true,
    constant: false,
    order: 84,
  },
  {
    id: 'esports_builtin_14',
    name: "[LEC, LCS & CBLOL 2026] G2 Esports ('Rạp Xiếc' Châu Âu), Karmine Corp, MKOI, Cloud9, FlyQuest & TL",
    keywords: [
      'lec',
      'lcs',
      'cblol',
      'g2',
      'caps',
      'brokenblade',
      'hans sama',
      'karmine corp',
      'kc',
      'busio',
      'movistar koi',
      'mkoi',
      'jojopyun',
      'elyoya',
      'fnatic',
      'cloud9',
      'c9',
      'blaber',
      'apa',
      'flyquest',
      'quad',
      'massu',
      'team liquid',
      'tl',
      'corejj',
      'quid',
      'sentinels',
      'impact',
    ],
    content:
      "Các đội tuyển hàng đầu phương Tây mùa giải 2026:\n- LEC (EMEA - Châu Âu):\n  + G2 Esports: 'Rạp xiếc' châu Âu nổi tiếng với các bài dị phá vỡ meta — Top BrokenBlade · Jungle SkewMond · Mid Caps · Bot Hans Sama · Support Labrov.\n  + Karmine Corp (KC): Caliste · Canna · Yike · kyeahoo · Busio.\n  + Movistar KOI (MKOI): Myrwn · Elyoya · Jojopyun · Supa · Alvaro | Ngoài ra còn Fnatic, Team Vitality, NAVI, GIANTX.\n- LCS (Bắc Mỹ) & CBLOL (Brazil):\n  + Cloud9 (C9): Thanatos · Blaber · APA · Zven · Vulcan | Team Liquid (TL): Morgan · Josedeodo · Quid · Yeon · CoreJJ.\n  + FlyQuest (FLY): Gakgos · Quad · Massu | Sentinels (SEN): Impact · HamBak · DARKWINGS · Rahel · huhi | Shopify Rebellion (SR): Fudge · Contractz · Zinie · Bvoy · Ceos.",
    enabled: true,
    constant: false,
    order: 83,
  },
  {
    id: 'esports_builtin_15',
    name: '[LCP / VCS 2026] GAM Esports (Levi), Team Secret Whales (TSW), MVK Esports & CTBC Flying Oyster',
    keywords: [
      'vcs',
      'lcp',
      'gam',
      'gam esports',
      'levi',
      'kiaya',
      'secret whales',
      'tsw',
      'hizto',
      'dire',
      'eddie',
      'bie',
      'hiro02',
      'pun',
      'mvk',
      'vikings',
      'cfo',
      'flying oyster',
    ],
    content:
      'Các đại diện Việt Nam & Châu Á – Thái Bình Dương tại giải Tier 1 LCP (2026):\n- GAM Esports (LCP): Niềm tự hào giàu truyền thống của Việt Nam dưới sự dẫn dắt của người đi rừng kỳ cựu Levi cùng đường trên Kiaya, nổi tiếng với lối đánh giao tranh bùng nổ không ngại va chạm các ông lớn quốc tế.\n- Team Secret Whales (TSW 2026): Thế lực trẻ thống trị các vòng đấu LCP 2026 với Top Hiro02 / Pun · Jungle Hizto · Mid Dire · Bot Eddie · Support Bie (HLV WarHorse).\n- MVK Esports (Vikings) & CTBC Flying Oyster (CFO - Đài Bắc Trung Hoa): Những đối trọng đáng gờm trong cuộc đua giành vé dự First Stand, MSI và CKTG.',
    enabled: true,
    constant: false,
    order: 82,
  },
];

export function isEsportsBuiltInEntry(
  entry?: Pick<WorldLorebookEntry, 'id'> | null,
): boolean {
  return Boolean(entry?.id && entry.id.startsWith(ESPORTS_BUILTIN_ID_PREFIX));
}

export function getEsportsBuiltInLorebookEntries(): WorldLorebookEntry[] {
  const now = Date.now();
  return RAW_ESPORTS_BUILTIN_ENTRIES.map((entry) => ({
    ...entry,
    keywords: [...entry.keywords],
    updatedAt: now,
  }));
}

export function mergeWithEsportsBuiltInLorebook(
  existing: WorldLorebookEntry[],
): WorldLorebookEntry[] {
  const list = Array.isArray(existing) ? existing : [];
  const builtIn = getEsportsBuiltInLorebookEntries();
  const builtInFingerprints = new Set(
    builtIn.map(
      (b) => `${b.name.trim().toLowerCase()}::${b.content.trim().toLowerCase()}`,
    ),
  );
  const existingBuiltInById = new Map<string, WorldLorebookEntry>();
  const customEntries: WorldLorebookEntry[] = [];

  for (const item of list) {
    if (!item) continue;
    if (isEsportsBuiltInEntry(item)) {
      existingBuiltInById.set(item.id, item);
    } else {
      const fp = `${(item.name || '').trim().toLowerCase()}::${(item.content || '').trim().toLowerCase()}`;
      if (!builtInFingerprints.has(fp)) {
        customEntries.push(item);
      }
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

export function stripEsportsBuiltInLorebook(
  existing: WorldLorebookEntry[],
): WorldLorebookEntry[] {
  if (!Array.isArray(existing)) return [];
  return existing.filter((entry) => !isEsportsBuiltInEntry(entry));
}
