import type { WorldLorebookEntry } from '../types/ark';

export const HK_TRIAD_BUILTIN_ID_PREFIX = 'hk_triad_builtin_';

export const HK_TRIAD_BUILTIN_LOREBOOK_META = {
  name: 'Giang Hồ Hồng Kông 80–90 — Hội Tam Hoàng, Địa Bàn & Showbiz Hương Cảng (15 Entries)',
  description:
    'Từ điển thế giới Giang Hồ Hồng Kông thập niên 80–90: Quy tắc MVU & thứ bậc Xã đoàn, Tân Nghĩa An, 14K, Hòa Thắng Hòa, Thủy Phòng, Đại Quyển Bang, Tiêm Sa Chủy – Vượng Giác – Loan Tể – Thành Trại Cửu Long – Sòng bạc Ma Cao, vũ khí, xe cộ, các ông trùm và dàn mỹ nhân Hồng Kông 80–90.',
  entryCount: 15,
} as const;

const RAW_HK_TRIAD_BUILTIN_ENTRIES: ReadonlyArray<
  Omit<WorldLorebookEntry, 'updatedAt'>
> = [
  {
    id: 'hk_triad_builtin_0',
    name: '[HỆ THỐNG] Quy Tắc Thế Giới & Đồng Bộ MVU Giang Hồ Hồng Kông 80-90',
    keywords: [
      'giang hồ',
      'hồng kông',
      'hong kong',
      'xã đoàn',
      'tam hoàng',
      'cổ hoặc tử',
      'mvu',
    ],
    content:
      '[BỐI CẢNH & QUY TẮC MVU GIANG HỒ HỒNG KÔNG THẬP NIÊN 80–90]\n- Thời đại: Hồng Kông thuộc Anh cuối thập niên 1980 – đầu 1990 (trước năm 1997). Rực rỡ ánh đèn neon, kinh tế bùng nổ, thời kỳ hoàng kim của điện ảnh, ca nhạc và các bang hội Hội Tam Hoàng hoạt động bán công khai.\n- Văn phong bắt buộc: Điện ảnh TVB / Cổ Hoặc Tử — xen kẽ nhịp sống đời thường bụi bặm (trà lâu dimsum đêm, đua xe, tiệc mừng, tán gẫu) với nghĩa khí anh em, đàm phán bàn tiệc và tranh giành địa bàn. CẤM viết máu me bạo lực cực đoan u ám.\n- Đồng bộ MVU bắt buộc:\n  1. Thứ bậc Xã đoàn chuẩn: Tứ Cửu (Đàn em nhập môn) -> Thảo Hài (Tướng đánh) -> Bạch Chỉ Phiến (Quân sư/Tài chính) -> Hồng Côn (Đường chủ/Lão đại khu vực) -> Phó Sơn Chủ -> Long Đầu / Tọa Quán.\n  2. Tiền tệ: Đô-la Hồng Kông (HK$). Các nguồn thu chính gồm bảo kê hộp đêm/quán bar, sòng bạc VIP (Bạt Mã Tử Ma Cao), cho vay nặng lãi và cổ phần công ty giải trí/bất động sản.\n  3. Cảnh sát Hoàng gia Hồng Kông (RHKP), Đội Chống Tam Hoàng (O记 / OCTB) và Ủy ban Độc lập Chống Tham nhũng (ICAC): Mức độ chú ý tăng lên nếu dùng vũ khí nóng giữa phố đông hoặc gây náo loạn lớn.\n- Khung UI Card tự động: Bọc gọn máy nhắn tin Pager / điện thoại bàn vào `:::chat`, báo lá cải Hương Cảng / thông cáo xã đoàn vào `:::news`, và sổ thu chi địa bàn · sòng bạc vào `:::dashboard`.',
    enabled: true,
    constant: true,
    order: 100,
  },
  {
    id: 'hk_triad_builtin_1',
    name: '[Băng Nhóm] Tân Nghĩa An (Sun Yee On) & Gia Tộc Họ Hướng',
    keywords: [
      'tân nghĩa an',
      'sun yee on',
      'họ hướng',
      'hướng hoa cường',
      'hướng hoa thắng',
      'vĩnh thịnh',
    ],
    content:
      "Tân Nghĩa An (Sun Yee On): Băng nhóm lớn và có tổ chức chặt chẽ bậc nhất Hồng Kông, do gia tộc họ Hướng (anh em Hướng Hoa Cường, Hướng Hoa Thắng) nắm giữ. Thế lực trải rộng từ bảo kê bến cảng, hộp đêm Tiêm Sa Chủy, Loan Tể cho tới ngành giải trí điện ảnh (hãng phim Vĩnh Thịnh - Win's Entertainment). Nghi thức kết nạp truyền thống: bái Quan Công, uống máu ăn thề, dùng thơ mật mã.",
    enabled: true,
    constant: false,
    order: 95,
  },
  {
    id: 'hk_triad_builtin_2',
    name: '[Băng Nhóm] Hội 14K & Các Nhánh Tự Đầu',
    keywords: [
      '14k',
      'tự đầu',
      'ma cao',
      'doãn quốc câu',
      'răng sứt',
      'broken tooth',
    ],
    content:
      "14K: Băng nhóm đông thành viên nhất Hồng Kông nhưng chia thành nhiều nhánh nhỏ độc lập gọi là 'tự đầu' (như Hiếu, Nghĩa, Tín, Dũng...). Xuất thân từ tàn quân Quốc Dân Đảng chạy sang Hồng Kông, nổi tiếng hung hãn, dám đánh dám liều. Địa bàn trải rộng từ Cửu Long sang tới các sòng bạc Ma Cao (với nhân vật khét tiếng Doãn Quốc Câu - 'Răng Sứt').",
    enabled: true,
    constant: false,
    order: 94,
  },
  {
    id: 'hk_triad_builtin_3',
    name: '[Băng Nhóm] Hòa Thắng Hòa (Wo Shing Wo) & Hệ Thống Hòa Tự Đầu',
    keywords: [
      'hòa thắng hòa',
      'wo shing wo',
      'hòa tự đầu',
      'tọa quán',
      'thủy phòng',
      'wo on lok',
    ],
    content:
      "Hòa Thắng Hòa (Wo Shing Wo): Thuộc hệ thống 'Hòa Tự Đầu' có lịch sử lâu đời nhất Hồng Kông. Điểm đặc biệt là không có một Long Đầu cố định suốt đời mà các nguyên lão bầu chọn 'Tọa Quán' theo nhiệm kỳ 2–3 năm một lần. Chuyên về bảo kê phố đêm, cho vay nặng lãi và sòng bạc. Nhánh lớn cùng hệ thống là Thủy Phòng (Wo On Lok), hoạt động mạnh ở Thâm Thủy Bộ và Tiêm Sa Chủy.",
    enabled: true,
    constant: false,
    order: 93,
  },
  {
    id: 'hk_triad_builtin_4',
    name: '[Băng Nhóm] Đại Quyển Bang (Big Circle Gang)',
    keywords: [
      'đại quyển bang',
      'big circle',
      'đại lục',
      'cướp tiệm vàng',
      'diệp kế hoan',
    ],
    content:
      'Đại Quyển Bang (Big Circle Gang): Không phải Hội Tam Hoàng truyền thống mà là nhóm cựu Hồng vệ binh từ Đại Lục vượt biên sang Hồng Kông. Tác phong quân đội, kỷ luật thép, không ngại dùng vũ khí nóng (súng ngắn K54, súng trường AK-47, lựu đạn mỏ vịt). Chuyên thực hiện các phi vụ lớn như cướp tiệm vàng, bắt cóc tống tiền đại gia hoặc làm sát thủ đánh thuê.',
    enabled: true,
    constant: false,
    order: 92,
  },
  {
    id: 'hk_triad_builtin_5',
    name: '[Địa Bàn] Tiêm Sa Chủy (Tsim Sha Tsui) & Vượng Giác (Mong Kok)',
    keywords: [
      'tiêm sa chủy',
      'tsim sha tsui',
      'vượng giác',
      'mong kok',
      'đường portland',
      'đường nathan',
      'hộp đêm',
      'karaoke',
    ],
    content:
      'Tiêm Sa Chủy (Tsim Sha Tsui) & Vượng Giác (Mong Kok): Thánh địa ăn chơi sầm uất nhất Cửu Long với rừng bảng hiệu đèn neon rực rỡ suốt đêm. Tập trung dày đặc hộp đêm (Nightclub), quán karaoke, phòng massage, sòng bạc chui và phố đèn đỏ (đặc biệt khu đường Portland và đường Nathan). Đây là tuyến đầu hốt bạc nhưng cũng là nơi các xã đoàn tranh giành từng mét vuông vỉa hè.',
    enabled: true,
    constant: false,
    order: 90,
  },
  {
    id: 'hk_triad_builtin_6',
    name: '[Địa Bàn] Loan Tể (Wan Chai) & Bến Cảng Victoria',
    keywords: [
      'loan tể',
      'wan chai',
      'victoria',
      'quán bar',
      'vũ trường',
      'bến cảng',
    ],
    content:
      "Loan Tể (Wan Chai): Khu phố giải trí náo nhiệt nằm bên bờ đảo Hồng Kông, thu hút cả giới ăn chơi bản địa lẫn thủy thủ, lính thủy đánh bộ nước ngoài. Nổi tiếng với các quán bar nhạc sống, vũ trường sành điệu và những cuộc đua xe đêm. Trước năm 1993, khu vực này gắn liền với danh tiếng của 'Hổ Vịnh Loan Tể' Trần Diệu Hưng.",
    enabled: true,
    constant: false,
    order: 89,
  },
  {
    id: 'hk_triad_builtin_7',
    name: '[Địa Bàn] Thành Trại Cửu Long (Kowloon Walled City)',
    keywords: [
      'thành trại cửu long',
      'cửu long thành trại',
      'kowloon walled city',
      'vô chính phủ',
      'thuốc phiện',
    ],
    content:
      "Thành Trại Cửu Long (Kowloon Walled City - tồn tại đến trước khi bị phá dỡ năm 1993): Khu phức hợp chằng chịt như mê cung tối tăm, vùng đất 'vô chính phủ' mà cảnh sát Anh hiếm khi dám đặt chân vào. Là nơi ẩn náu lý tưởng của dân giang hồ trốn truy nã, sới bạc ngầm, phòng khám chui không giấy phép, xưởng làm hàng giả và các giao dịch chợ đen kín tiếng.",
    enabled: true,
    constant: false,
    order: 88,
  },
  {
    id: 'hk_triad_builtin_8',
    name: '[Địa Bàn] Sòng Bạc Ma Cao & Phòng VIP Bạt Mã Tử',
    keywords: [
      'ma cao',
      'macau',
      'lisboa',
      'bạt mã tử',
      'rửa tiền',
      'giặt tiền',
      'hà hồng sân',
      'sòng bạc',
    ],
    content:
      "Sòng bạc Ma Cao (tiêu biểu là khách sạn sòng bạc Lisboa của 'Vua sòng bạc' Hà Hồng Sân): Chỉ cách Hồng Kông một chuyến tàu cánh ngầm qua cửa biển. Đây là nơi các đại ca Hồng Kông mang tiền mặt sang 'giặt tiền' (rửa tiền) và mở các phòng VIP dưới danh nghĩa 'Bạt Mã Tử' (cò mồi dẫn khách đại gia đánh lớn để ăn hoa hồng phỉnh cược), mang lại nguồn lợi nhuận khổng lồ.",
    enabled: true,
    constant: false,
    order: 87,
  },
  {
    id: 'hk_triad_builtin_9',
    name: '[Trang Bị & Vũ Khí] Vũ Khí Lạnh Giang Hồ & Hàng Nóng Chợ Đen',
    keywords: [
      'dao phay',
      'dao dưa hấu',
      'ống tuýp',
      'mã tấu',
      'k54',
      'hắc tinh',
      'ak-47',
      'lựu đạn',
      'vũ khí',
      'chém lộn',
    ],
    content:
      "Trang bị đặc trưng giang hồ Hồng Kông (do luật cấm súng của chính quyền Anh rất gắt):\n- Vũ khí lạnh phổ thông: Dao phay chặt thịt / Dao dưa hấu (Watermelon knife — vũ khí quốc dân của cổ hoặc tử, dễ mua ở chợ, bọc trong báo giấy hoặc giấu dưới áo khoác), ống tuýp nước, mã tấu tự chế, xích sắt.\n- Vũ khí nóng chợ đen (chủ yếu do Đại Quyển Bang hoặc sát thủ chuyên nghiệp dùng): Súng ngắn K54 (Type 54 - 'Hắc Tinh' buôn lậu từ Đại Lục), súng trường AK-47 và lựu đạn mỏ vịt. Rút súng nổ giữa phố sẽ lập tức kéo Đội Chống Tam Hoàng O记 vào cuộc.",
    enabled: true,
    constant: false,
    order: 85,
  },
  {
    id: 'hk_triad_builtin_10',
    name: '[Phương Tiện] Xe Hơi Đẳng Cấp Đại Ca, Xe Bánh Mì & Xe Đua JDM',
    keywords: [
      'hổ đầu bôn',
      'mercedes',
      'w126',
      'w140',
      'bmw',
      'toyota crown',
      'hiace',
      'xe bánh mì',
      'rx-7',
      'gt-r',
      'nsx',
      'đua xe',
    ],
    content:
      "Thước đo đẳng cấp xe cộ Hồng Kông thập niên 80–90:\n- Mercedes-Benz S-Class (W126 / W140 - gọi là 'Hổ Đầu Bôn'): Biểu tượng quyền lực tối thượng của Long Đầu, ông trùm và đại gia.\n- BMW 5-Series (E34) & 7-Series (E32): Xe ưa chuộng của các Hồng Côn, đường chủ trẻ.\n- Toyota Crown & Nissan Cedric: Xe hạng sang phổ thông chở đàn em hoặc taxi đỏ đặc trưng.\n- Xe Van Toyota HiAce ('Xe bánh mì'): Phương tiện tiêu chuẩn chở 10–15 đàn em cầm dao đi giải quyết ân oán.\n- Xe thể thao JDM (Mazda RX-7, Nissan Skyline GT-R R32, Honda NSX): Thú chơi tốc độ của các công tử và tay đua đường phố đêm khuya.",
    enabled: true,
    constant: false,
    order: 84,
  },
  {
    id: 'hk_triad_builtin_11',
    name: '[Nhân Vật Thực] Các Ông Trùm, Đại Ca & Đại Gia Khét Tiếng HK–Ma Cao',
    keywords: [
      'trần diệu hưng',
      'hổ vịnh loan tể',
      'trương tử cường',
      'đại phú hào',
      'hà hồng sân',
      'lưu loan hùng',
      'đại ca',
      'ông trùm',
    ],
    content:
      "Những cái tên lẫy lừng giới giang hồ & thương trường Hồng Kông – Ma Cao thời kỳ này:\n- Hướng Hoa Cường & Hướng Hoa Thắng: Anh em quyền lực bậc nhất làng phim ảnh (Hãng Vĩnh Thịnh) đồng thời xuất thân từ gia tộc sáng lập Tân Nghĩa An.\n- Trần Diệu Hưng ('Hổ Vịnh Loan Tể'): Nguyên mẫu nhân vật Trần Hạo Nam, trùm khu Wan Chai của Tân Nghĩa An, đam mê đua xe.\n- Doãn Quốc Câu ('Răng Sứt'): Trùm 14K Ma Cao đầy uy thế trên sới bạc.\n- Hà Hồng Sân (Stanley Ho): 'Vua sòng bạc' Ma Cao được mọi bang hội kính nể.\n- Trương Tử Cường ('Đại Phú Hào') & Diệp Kế Hoan ('Tặc vương' AK-47): Những kẻ làm rúng động cả giới tài phiệt lẫn cảnh sát Hoàng gia.",
    enabled: true,
    constant: false,
    order: 82,
  },
  {
    id: 'hk_triad_builtin_12',
    name: '[Showbiz & Mỹ Nhân] Hoa Hậu Hồng Kông & Thế Hệ Nhan Sắc Tuổi 17-18',
    keywords: [
      'hoa hậu hồng kông',
      'thái thiếu phân',
      'lý gia hân',
      'viên vịnh nghi',
      'lê tư',
      'chu nhân',
      'trương bá chi',
      'tvb',
      'ngọc nữ',
    ],
    content:
      'Thời kỳ hoàng kim nhan sắc Hồng Kông 80–90 (nhiều mỹ nhân bước vào showbiz từ năm 17–18 tuổi qua cuộc thi Hoa hậu Hồng Kông hoặc lớp đào tạo TVB, nơi ranh giới giữa làng giải trí và các đại gia/đại ca rất gần):\n- Thái Thiếu Phân (Ada Choi): Á hậu 2 Hoa hậu HK 1991 lúc 17 tuổi, vẻ đẹp mong manh thuần khiết, sớm gánh nợ gia đình.\n- Lý Gia Hân (Michelle Reis): Đăng quang Hoa hậu HK 1988 năm 18 tuổi, nét đẹp lai Bồ Đào Nha kiêu sa bậc nhất Hương Cảng.\n- Viên Vịnh Nghi (Anita Yuen): Hoa hậu HK 1990 năm 18 tuổi, tóc ngắn cá tính, hoạt bát.\n- Lê Tư (Gigi Lai): Gia nhập nghề sớm phụ giúp gia đình, tuổi 17–18 nổi tiếng với nét đẹp ngọt ngào cùng lúm đồng tiền.\n- Chu Nhân (Athena Chu) & Trương Bá Chi (Cecilia Cheung, nổi lên cuối thập niên 90 năm 18 tuổi qua quảng cáo trà chanh và phim Vua Hài Kịch).',
    enabled: true,
    constant: false,
    order: 80,
  },
  {
    id: 'hk_triad_builtin_13',
    name: '[Showbiz & Mỹ Nhân] Tứ Đại Mỹ Nhân, Ngọc Nữ & Thiên Hậu Hồng Kông',
    keywords: [
      'vương tổ hiền',
      'quan chi lâm',
      'khâu thục trinh',
      'trương mạn ngọc',
      'mai diễm phương',
      'lưu gia linh',
      'vương tinh',
      'thiên hậu',
    ],
    content:
      "Những biểu tượng nhan sắc & nghệ sĩ huyền thoại của Hồng Kông thập niên 80–90:\n- Vương Tổ Hiền (Joey Wong): Vẻ đẹp ma mị, u buồn kinh điển.\n- Quan Chi Lâm (Rosamund Kwan): 'Đệ nhất mỹ nhân Hương Cảng' với đôi mắt to tròn kiều diễm.\n- Khâu Thục Trinh (Chingmy Yau): Nàng thơ của đạo diễn Vương Tinh, kết hợp hoàn hảo nét ngây thơ và quyến rũ.\n- Trương Mạn Ngọc (Maggie Cheung): Á hậu 1 Hoa hậu HK 1983 (18 tuổi), biểu tượng điện ảnh & thời trang đỉnh cao.\n- Mai Diễm Phương (Anita Mui): 'Con gái của Hồng Kông', nữ hoàng sân khấu ca nhạc tính cách hào sảng như đàn anh trong giới, thường đứng ra hòa giải va chạm giữa nghệ sĩ và giang hồ.\n- Lưu Gia Linh (Carina Lau): Ngôi sao tài sắc từng đối mặt áp lực từ các ông trùm điện ảnh ngầm đầu thập niên 90.",
    enabled: true,
    constant: false,
    order: 79,
  },
  {
    id: 'hk_triad_builtin_14',
    name: '[Đời Thường HK] Trà Lâu Dimsum Đêm, Cơm Hộp Xá Xíu & Văn Hóa Đàm Phán',
    keywords: [
      'trà lâu',
      'dimsum',
      'cơm xá xíu',
      'trà sữa uyên ương',
      'bàn tiệc',
      'đàm phán',
      'bái quan công',
      'thơ mật mã',
    ],
    content:
      "Hương vị đời thường & nghi thức đặc trưng của giang hồ Hồng Kông:\n- Sau mỗi cuộc họp bàn địa bàn hay một đêm tuần tra phố, anh em thường kéo nhau vào trà lâu mở xuyên đêm ăn há cảo, xíu mại, cơm xá xíu trứng ốp la và uống trà sữa uyên ương.\n- Giải quyết mâu thuẫn ưu tiên 'uống trà giảng hòa' (đặt chén trà xin lỗi hoặc chia lại phần trăm bảo kê) trước khi động tay chân.\n- Trong đường khẩu luôn đặt tượng Quan Nhị Ca (Quan Công) thắp hương để giữ chữ Tín và Nghĩa.",
    enabled: true,
    constant: false,
    order: 75,
  },
];

export function isHkTriadBuiltInEntry(
  entry?: Pick<WorldLorebookEntry, 'id'> | null,
): boolean {
  return Boolean(entry?.id && entry.id.startsWith(HK_TRIAD_BUILTIN_ID_PREFIX));
}

export function getHkTriadBuiltInLorebookEntries(): WorldLorebookEntry[] {
  const now = Date.now();
  return RAW_HK_TRIAD_BUILTIN_ENTRIES.map((entry) => ({
    ...entry,
    keywords: [...entry.keywords],
    updatedAt: now,
  }));
}

export function mergeWithHkTriadBuiltInLorebook(
  existing: WorldLorebookEntry[],
): WorldLorebookEntry[] {
  const list = Array.isArray(existing) ? existing : [];
  const builtIn = getHkTriadBuiltInLorebookEntries();
  const builtInFingerprints = new Set(
    builtIn.map(
      (b) => `${b.name.trim().toLowerCase()}::${b.content.trim().toLowerCase()}`,
    ),
  );
  const existingBuiltInById = new Map<string, WorldLorebookEntry>();
  const customEntries: WorldLorebookEntry[] = [];

  for (const item of list) {
    if (!item) continue;
    if (isHkTriadBuiltInEntry(item)) {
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

export function stripHkTriadBuiltInLorebook(
  existing: WorldLorebookEntry[],
): WorldLorebookEntry[] {
  if (!Array.isArray(existing)) return [];
  return existing.filter((entry) => !isHkTriadBuiltInEntry(entry));
}
