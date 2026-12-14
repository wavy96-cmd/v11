import type { WorldLorebookEntry } from '../types/ark';

export const COURT_INTRIGUE_BUILTIN_ID_PREFIX = 'court_intrigue_builtin_';

export const COURT_INTRIGUE_BUILTIN_LOREBOOK_META = {
  name: 'Quyền Mưu & Mỹ Nhân Bảng — Hậu Cung, Thế Gia & Sản Nghiệp (8 Entries)',
  description:
    'Từ điển Quyền Mưu & Cung Đấu cổ phong thanh nhã: Quy tắc MVU dễ chơi, 4 nhóm Mỹ Nhân Bảng (Khuynh Thành Mẫu Nghi, Tuyệt Sắc Khuynh Quốc, Thanh Lan Tú Huệ, Dị Vực Hồ Cơ & Tài Nữ), thang phẩm hàm – tước vị, sản nghiệp thương chiến và mưu lược hương liệu cổ đại.',
  entryCount: 8,
} as const;

const RAW_COURT_INTRIGUE_BUILTIN_ENTRIES: ReadonlyArray<
  Omit<WorldLorebookEntry, 'updatedAt'>
> = [
  {
    id: 'court_intrigue_builtin_0',
    name: '[HỆ THỐNG] Quy Tắc Thế Giới & Đồng Bộ MVU Quyền Mưu · Mỹ Nhân Bảng',
    keywords: [
      'quyền mưu',
      'cung đấu',
      'hậu cung',
      'mỹ nhân',
      'hoàng đế',
      'vương gia',
      'thế gia',
      'mvu',
    ],
    content:
      '[BỐI CẢNH & QUY TẮC MVU QUYỀN MƯU · MỸ NHÂN BẢNG]\n- Tông màu & Văn phong: Cổ phong thanh nhã, giàu mỹ cảm điện ảnh cổ trang Hoa ngữ — tôn vinh dung mạo, thần thái, y phục gấm vóc của dàn mỹ nhân kết hợp đấu trí nhẹ nhàng, dễ nắm bắt (không nhồi tên quan lại rắc rối).\n- Vị thế người chơi: Hoàng đế trẻ nắm triều chính, Vương gia quyền khuynh thiên hạ, hoặc Thiếu gia thế gia / Mưu sĩ được các mỹ nhân vây quanh.\n- Cơ chế Tương tác & Đồng bộ MVU bắt buộc:\n  1. Thu phục & Đồng hành Mỹ nhân: Mỗi mỹ nhân xuất hiện đều có dung mạo, khí chất riêng, sở trường hỗ trợ (quản lý sản nghiệp, thám thính tin tức, y thuật, đàn hát kết giao danh môn) và thanh *Độ tín nhiệm / Thiện cảm* trong sơ đồ phe phái.\n  2. Bố cục Mưu lược Dễ Hiểu: Khi giải quyết tranh đoạt nội trạch, hậu cung hoặc thương chiến gia tộc, đưa ra 2–3 hướng xử lý rõ ràng (lấy nhu thắng cương, dùng ngân phiếu/sản nghiệp thu mua, hoặc tung tin phản đòn) thay vì bày binh bố trận phức tạp.\n  3. Cập nhật MVU đầy đủ: Phẩm hàm / Tước vị, chỉ số *Uy tín / Thánh sủng*, *Sản nghiệp* (Ngân phiếu, Điền trang, Tửu lâu, Cửa hiệu) và *Mưu cục / Manh mối*.\n- Khung UI Card tự động: Bọc gọn Mỹ Nhân Bảng / thánh chỉ / tin đồn triều đình-kinh thành vào `:::news`, mật tín bồ câu / truyền lời kín vào `:::chat`, và sổ sách sản nghiệp · ngân phiếu vào `:::dashboard`.',
    enabled: true,
    constant: true,
    order: 100,
  },
  {
    id: 'court_intrigue_builtin_1',
    name: '[Mỹ Nhân Bảng · Hạng 1] Khuynh Thành Mẫu Nghi — Vẻ Đẹp Đài Các, Đoan Trang & Quyền Quý',
    keywords: [
      'mẫu nghi',
      'hoàng hậu',
      'quý phi',
      'đích nữ',
      'đoan trang',
      'lưu diệc phi',
      'tôn lệ',
      'tần lam',
      'đổng khiết',
      'phạm băng băng',
    ],
    content:
      'Nhóm Mỹ Nhân Đài Các & Quyền Quý (Khí chất Mẫu nghi thiên hạ / Đích nữ danh môn):\n- Dung mạo & Khí chất: Khuôn mặt trái xoan thanh tú, ánh mắt tĩnh tại mà uy nghi, cử chỉ khoan thai chuẩn mực lễ nghi hoàng thất (gợi nhớ thần thái của Lưu Diệc Phi, Tần Lam, Tôn Lệ hay nét kiều diễm lộng lẫy của Phạm Băng Băng).\n- Y phục đặc trưng: Phượng bào thêu chỉ vàng, trâm cài ngọc phỉ thúy, áo choàng lụa Tô Châu thêu mẫu đơn.\n- Vai trò & Sở trường trong MVU: Bậc thầy quản lý hậu cung / nội trạch, nắm giữ đối bài kho phủ, khéo léo thu phục lòng người và hóa giải sóng gió gia tộc bằng lễ pháp.',
    enabled: true,
    constant: false,
    order: 96,
  },
  {
    id: 'court_intrigue_builtin_2',
    name: '[Mỹ Nhân Bảng · Hạng 2] Tuyệt Sắc Khuynh Quốc — Vẻ Đẹp Kiều Diễm, Mị Hoặc & Tâm Cơ Sắc Sảo',
    keywords: [
      'khuynh quốc',
      'kiều diễm',
      'mị hoặc',
      'phi tần',
      'nghê ni',
      'trương thiên ái',
      'lý thấm',
      'cảnh điềm',
      'tưởng hân',
    ],
    content:
      'Nhóm Mỹ Nhân Kiều Diễm & Sắc Sảo (Khí chất sủng phi hậu cung / Hồng nhan tri kỷ):\n- Dung mạo & Khí chất: Đôi mắt phượng đong đưa có tình, làn da trắng như tuyết điểm sắc đào, nụ cười vừa ngây thơ vừa quyến rũ chết người (gợi nhớ thần thái của Nghê Ni, Cảnh Điềm, Lý Thấm, Trương Thiên Ái hay nét kiêu kỳ của Hoa Phi Tưởng Hân).\n- Y phục đặc trưng: Váy lụa đỏ thẫm hoặc tím khói tôn dáng thướt tha, thoang thoảng hương trầm và hoa mẫu đơn.\n- Vai trò & Sở trường trong MVU: Cánh tay phải đắc lực trên bàn tiệc yến ẩm, giỏi nhìn thấu tâm tư đối phương, dùng nhan sắc và lời nói khéo léo để khai thác bí mật từ các phe đối địch.',
    enabled: true,
    constant: false,
    order: 95,
  },
  {
    id: 'court_intrigue_builtin_3',
    name: '[Mỹ Nhân Bảng · Hạng 3] Thanh Lan Tú Huệ — Vẻ Đẹp Thanh Thuần, Ôn Nhu & Mưu Trí Thâm Trầm',
    keywords: [
      'thanh thuần',
      'ôn nhu',
      'thông tuệ',
      'minh lan',
      'triệu lệ dĩnh',
      'lưu thi thi',
      'đàm tùng vận',
      'trần đô linh',
      'bạch lộc',
    ],
    content:
      "Nhóm Mỹ Nhân Thanh Thuần & Thông Tuệ (Khí chất tiểu thư khuê các / Mưu nữ giấu mình):\n- Dung mạo & Khí chất: Vẻ đẹp trong trẻo như sương mai, đôi mắt sáng linh hoạt, bề ngoài dịu dàng nhún nhường nhưng nội tâm cực kỳ tỉnh táo và sắc bén (gợi nhớ thần thái của Triệu Lệ Dĩnh, Lưu Thi Thi, Trần Đô Linh, Bạch Lộc).\n- Y phục đặc trưng: Sa y màu ngọc bích, xanh thiên thanh hoặc trắng ngà thanh nhã, điểm xuyết trâm ngọc trai.\n- Vai trò & Sở trường trong MVU: Chuyên gia sổ sách, quản lý điền trang và cửa hiệu sinh lời, giỏi bày mưu 'lấy tĩnh chế động' giúp người chơi lật ngược thế cờ mà không lộ dấu vết.",
    enabled: true,
    constant: false,
    order: 94,
  },
  {
    id: 'court_intrigue_builtin_4',
    name: '[Mỹ Nhân Bảng · Hạng 4] Dị Vực Hồ Cơ & Tuyệt Thế Tài Nữ — Vũ Điệu Mê Hồn & Mạng Lưới Tình Báo',
    keywords: [
      'dị vực',
      'tài nữ',
      'kỹ phường',
      'tình báo',
      'địch lệ nhiệt ba',
      'cổ lực na trát',
      'đồng lệ á',
      'cáp ni khắc tư',
      'cung vũ',
    ],
    content:
      'Nhóm Mỹ Nhân Dị Vực & Tài Nữ Tuyệt Nghệ (Hoa khôi yến tiệc / Chủ nhân mạng lưới tin tức ngầm):\n- Dung mạo & Khí chất: Đường nét sắc sảo quyến rũ mang phong vị Tây Vực hoặc nét yêu kiều thoát tục của đệ nhất cầm sư kinh thành (gợi nhớ vẻ đẹp của Địch Lệ Nhiệt Ba, Cổ Lực Na Trát, Đồng Lệ Á, Cáp Ni Khắc Tư).\n- Y phục đặc trưng: Lụa mỏng bay bổng đính chuông bạc, mạng che mặt bán trong suốt, ôm đàn tỳ bà hoặc cổ cầm.\n- Vai trò & Sở trường trong MVU: Quản lý tửu lâu, trà quán và mạng lưới mật thám ngầm khắp kinh thành — mọi tin tức cơ mật của triều đình và các phủ đệ đều qua tay nàng tổng hợp.',
    enabled: true,
    constant: false,
    order: 93,
  },
  {
    id: 'court_intrigue_builtin_5',
    name: '[Phẩm Hàm & Tước Vị] Thang Cấp Hậu Cung, Triều Đình & Thế Gia Dễ Nắm Bắt',
    keywords: [
      'phẩm hàm',
      'tước vị',
      'đáp ứng',
      'thường tại',
      'quý nhân',
      'tần',
      'phi',
      'hoàng quý phi',
      'thừa tướng',
      'quốc công',
      'thái tử',
    ],
    content:
      'Hệ Thống Phẩm Hàm & Quyền Lực Gọn Rõ Trong MVU:\n- Hậu Cung (Từ thấp lên cao): Đáp ứng -> Thường tại -> Quý nhân -> Tần -> Phi -> Quý phi -> Hoàng quý phi -> Hoàng hậu (nắm phượng ấn quản lý lục cung).\n- Triều Đình & Thế Gia: Tú tài/Cử nhân -> Hàn Lâm Học Sĩ -> Thượng Thư Lục Bộ -> Nội Các Đại Học Sĩ / Thừa Tướng; Tước vị: Nam – Tử – Bá – Hầu – Quốc Công – Thân Vương – Thái Tử / Hoàng Đế.\n- Chỉ số *Uy tín / Thánh sủng*: Càng cao thì tiếng nói càng có trọng lượng, được ban thưởng thêm cung điện, ruộng đất và quyền định đoạt nhân sự.',
    enabled: true,
    constant: false,
    order: 90,
  },
  {
    id: 'court_intrigue_builtin_6',
    name: '[Sản Nghiệp & Thương Chiến] Ngân Phiếu, Điền Trang, Tửu Lâu & Của Hồi Môn',
    keywords: [
      'sản nghiệp',
      'ngân phiếu',
      'điền trang',
      'tửu lâu',
      'cửa hiệu',
      'hồi môn',
      'đối bài',
      'kho phủ',
      'bạc',
    ],
    content:
      'Quy Tắc Kinh Tế & Sản Nghiệp Trong Quyền Mưu:\n- Tiền bạc là huyết mạch của quyền lực: Nắm trong tay **Ngân phiếu thông hành**, **Điền trang ngoại ô** (thu tô lúa gạo), **Tửu lâu / Trà quán** (nơi giao lưu tin tức) và **Hiệu gấm / Trang sức** (lấy lòng các phu nhân danh môn).\n- Đối bài & Chìa khóa kho phủ: Ai giữ chìa khóa kho phủ thì người đó làm chủ chi tiêu toàn gia tộc hoặc hậu cung.',
    enabled: true,
    constant: false,
    order: 88,
  },
  {
    id: 'court_intrigue_builtin_7',
    name: '[Mưu Lược & Y Lý] Các Kế Sách Kinh Điển, Yến Tiệc Thưởng Hoa & Hương Liệu Cổ Đại',
    keywords: [
      'mưu kế',
      'yến tiệc',
      'thưởng hoa',
      'xạ hương',
      'an thần hương',
      'thái y',
      'tâm phúc',
      'nha hoàn',
      'ám vệ',
    ],
    content:
      'Những Mảnh Ghép Tạo Nên Không Khí Cung Đấu & Quyền Mưu Cuốn Hút:\n- Yến Tiệc Thưởng Hoa & Thi Hội: Sân khấu để các mỹ nhân khoe tài cầm kỳ thi họa, kết giao đồng minh hoặc khéo léo gài bẫy đối thủ trước mặt Hoàng đế / Gia chủ.\n- Tâm Phúc & Ám Vệ: Mỗi bên đều có nha hoàn hồi môn trung thành, quản gia tin cậy và ám vệ ẩn mình để thu thập chứng cứ, sổ sách giả hoặc bảo vệ chủ nhân.\n- Hương Liệu & Dược Lý: An thần hương, trầm hương, trà hoa cúc thanh tâm — hoặc những thủ đoạn tinh vi như trộn xạ hương, hồng hoa vào son phấn/lò sưởi mà chỉ người am hiểu y lý mới nhận ra.',
    enabled: true,
    constant: false,
    order: 85,
  },
];

export function isCourtIntrigueBuiltInEntry(
  entry?: Pick<WorldLorebookEntry, 'id'> | null,
): boolean {
  return Boolean(
    entry?.id && entry.id.startsWith(COURT_INTRIGUE_BUILTIN_ID_PREFIX),
  );
}

export function getCourtIntrigueBuiltInLorebookEntries(): WorldLorebookEntry[] {
  const now = Date.now();
  return RAW_COURT_INTRIGUE_BUILTIN_ENTRIES.map((entry) => ({
    ...entry,
    keywords: [...entry.keywords],
    updatedAt: now,
  }));
}

export function mergeWithCourtIntrigueBuiltInLorebook(
  existing: WorldLorebookEntry[],
): WorldLorebookEntry[] {
  const list = Array.isArray(existing) ? existing : [];
  const builtIn = getCourtIntrigueBuiltInLorebookEntries();
  const builtInFingerprints = new Set(
    builtIn.map(
      (b) => `${b.name.trim().toLowerCase()}::${b.content.trim().toLowerCase()}`,
    ),
  );
  const existingBuiltInById = new Map<string, WorldLorebookEntry>();
  const customEntries: WorldLorebookEntry[] = [];

  for (const item of list) {
    if (!item) continue;
    if (isCourtIntrigueBuiltInEntry(item)) {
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

export function stripCourtIntrigueBuiltInLorebook(
  existing: WorldLorebookEntry[],
): WorldLorebookEntry[] {
  if (!Array.isArray(existing)) return [];
  return existing.filter((entry) => !isCourtIntrigueBuiltInEntry(entry));
}
