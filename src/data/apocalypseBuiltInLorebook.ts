import type {
  ApocalypseCharacterProfile,
  ApocalypseEntryId,
  ApocalypseFamilyTierId,
  ApocalypseGoldenFingerId,
  ApocalypseSubMode,
  WorldLorebookEntry,
} from '../types/ark';
import { APOCALYPSE_V3_LORE_ENTRIES } from './apocalypseBuiltInLorebookData';

// ═══════════════════════════════════════════════════════════════════════════
// BĂNG PHONG TOÀN CẦU v3.1.3 — DỮ LIỆU TẠO NHÂN VẬT & LOREBOOK TÍCH HỢP
// ═══════════════════════════════════════════════════════════════════════════

export interface ApocalypseFamilyIdentityCard {
  id: string;
  tier: ApocalypseFamilyTierId;
  tierLabel: string;
  label: string;
  defaultShelter: string;
  startingSupplies: string;
  startingManpower: string;
  note: string;
}

export interface ApocalypseFamilyTierGroup {
  id: ApocalypseFamilyTierId;
  label: string;
  badge: string;
  summary: string;
  locksGoldenFinger: boolean;
  shelterSuggestions: string[];
  cards: ApocalypseFamilyIdentityCard[];
}

export const APOCALYPSE_FAMILY_TIERS: ApocalypseFamilyTierGroup[] = [
  {
    id: 'top',
    label: 'Tầng Đỉnh',
    badge: 'Khóa Bàn Tay Vàng',
    summary:
      'Tài nguyên & quyền lực đứng đầu xã hội. BẮT BUỘC Bàn Tay Vàng = Không (khóa loại trừ lẫn nhau).',
    locksGoldenFinger: true,
    shelterSuggestions: [
      'Khu tị nạn ngầm cấp cơ mật vùng ven',
      'Dinh thự cổ kiên cố có hầm trú ẩn riêng',
      'Khu biệt thự an ninh khép kín mới xây',
      'Căn cứ nghiên cứu ngầm được cấp phép',
    ],
    cards: [
      {
        id: 'top_red3',
        tier: 'top',
        tierLabel: 'Tầng Đỉnh',
        label: 'Con cháu thế hệ thứ ba tầng đỉnh',
        defaultShelter: 'Khu tị nạn ngầm cấp cơ mật',
        startingSupplies: 'Cực kỳ dồi dào',
        startingManpower: 'Cực ít (cận vệ tinh nhuệ)',
        note: 'Nắm thông tin Kế Hoạch Hỏa Chủng từ sớm, sở hữu quyền tiếp cận hầm ngầm cấp nhà nước.',
      },
      {
        id: 'top_tycoon',
        tier: 'top',
        tierLabel: 'Tầng Đỉnh',
        label: 'Phú thương tầng đỉnh',
        defaultShelter: 'Dinh thự lâu đời / Nhà an toàn riêng',
        startingSupplies: 'Cực kỳ dồi dào',
        startingManpower: 'Bình thường (bảo vệ & gia nhân)',
        note: 'Nguồn vốn khổng lồ đủ thu mua vật tư số lượng lớn trong 30 ngày cảnh báo.',
      },
      {
        id: 'top_scientist',
        tier: 'top',
        tierLabel: 'Tầng Đỉnh',
        label: 'Nghiên cứu khoa học hàng đầu / Chuyên gia kỹ thuật',
        defaultShelter: 'Nhà an ninh khu biệt thự mới xây',
        startingSupplies: 'Dồi dào',
        startingManpower: 'Bình thường (nhóm kỹ thuật)',
        note: 'Nhân tài chiến lược được ưu tiên trong hệ thống trú ẩn và tự chủ kỹ thuật sưởi/điện.',
      },
    ],
  },
  {
    id: 'wealthy',
    label: 'Giàu Có',
    badge: 'Tài lực mạnh',
    summary:
      'Tích lũy tài sản và quan hệ xã hội vững chắc, đủ điều kiện cải tạo nhà ở & mua sắm vật tư quy mô lớn.',
    locksGoldenFinger: false,
    shelterSuggestions: [
      'Biệt thự ngoại ô có tầng hầm riêng',
      'Nhà riêng hai tầng độc lập có máy phát điện',
      'Nhà phố có sân kín & kho hàng mặt tiền',
      'Trang trại sinh thái khép kín ven đô',
    ],
    cards: [
      {
        id: 'wealthy_owner',
        tier: 'wealthy',
        tierLabel: 'Giàu Có',
        label: 'Chủ doanh nghiệp quy mô trung bình',
        defaultShelter: 'Khu biệt thự ngoại ô',
        startingSupplies: 'Dồi dào',
        startingManpower: 'Bình thường',
        note: 'Có kho hàng, xe vận tải và nhân viên thân tín để triển khai dự trữ nhanh.',
      },
      {
        id: 'wealthy_cadre',
        tier: 'wealthy',
        tierLabel: 'Giàu Có',
        label: 'Cán bộ thực quyền trong thể chế',
        defaultShelter: 'Nhà riêng hai tầng độc lập',
        startingSupplies: 'Dồi dào',
        startingManpower: 'Bình thường',
        note: 'Hiểu rõ quy trình ứng phó của chính quyền và có kênh tiếp cận tin nội bộ sớm.',
      },
      {
        id: 'wealthy_merchant',
        tier: 'wealthy',
        tierLabel: 'Giàu Có',
        label: 'Người kinh doanh thành đạt',
        defaultShelter: 'Nhà riêng có sân / Cửa hàng mặt phố',
        startingSupplies: 'Khá dồi dào',
        startingManpower: 'Bình thường',
        note: 'Nhạy bén với chuỗi cung ứng, quen biết nhiều đầu mối sỉ lương thực & nhiên liệu.',
      },
    ],
  },
  {
    id: 'middle',
    label: 'Trung Lưu',
    badge: 'Cân bằng',
    summary:
      'Thu nhập và nơi ở ổn định, cần tính toán chặt chẽ dòng tiền trong 30 ngày trước khi băng phong giáng xuống.',
    locksGoldenFinger: false,
    shelterSuggestions: [
      'Căn hộ khu dân cư mới xây ở phía nam thành phố',
      'Nhà tự xây ba tầng trong làng giữa phố',
      'Căn hộ tầng trung có ban công kín & kho nhỏ',
      'Nhà tập thể kiên cố gần siêu thị đầu mối',
    ],
    cards: [
      {
        id: 'middle_office',
        tier: 'middle',
        tierLabel: 'Trung Lưu',
        label: 'Nhân viên văn phòng / Nhân viên bình thường trong thể chế',
        defaultShelter: 'Căn hộ khu dân cư mới xây ở phía nam thành phố',
        startingSupplies: 'Bình thường',
        startingManpower: 'Ít',
        note: 'Cuộc sống đô thị tiêu chuẩn, cần tận dụng khoản tiết kiệm để gia cố cách nhiệt và trữ thực phẩm.',
      },
      {
        id: 'middle_selfbuilt',
        tier: 'middle',
        tierLabel: 'Trung Lưu',
        label: 'Hộ gia đình được đền bù giải tỏa / Người kinh doanh cá thể',
        defaultShelter: 'Nhà tự xây ba tầng trong làng giữa phố',
        startingSupplies: 'Bình thường',
        startingManpower: 'Nhiều (họ hàng & hàng xóm)',
        note: 'Có không gian nhà tự xây dễ cải tạo bếp củi và kho chứa, nhưng cũng dễ bị chú ý.',
      },
    ],
  },
  {
    id: 'bottom',
    label: 'Tầng Đáy',
    badge: 'Khắc nghiệt',
    summary:
      'Thiếu thốn tài chính và nơi trú ẩn chống rét, mọi lon đồ hộp và nguồn nhiệt đều phải đánh đổi bằng sinh mạng.',
    locksGoldenFinger: false,
    shelterSuggestions: [
      'Phòng đơn tầng hầm trong làng giữa phố',
      'Căn hộ khu dân cư cũ kỹ trong thành phố',
      'Khu dân cư cũ 6 tầng không thang máy',
      'Gầm cầu / Công trường bỏ hoang',
    ],
    cards: [
      {
        id: 'bottom_renter',
        tier: 'bottom',
        tierLabel: 'Tầng Đáy',
        label: 'Người thuê nhà trong làng giữa phố',
        defaultShelter: 'Phòng đơn tầng hầm trong làng giữa phố',
        startingSupplies: 'Cực kỳ thiếu hụt',
        startingManpower: 'Cực ít',
        note: 'Tầng hầm giữ nhiệt tốt hơn ngoài trời nhưng dễ ẩm mốc, thiếu thông gió và cúp điện sớm.',
      },
      {
        id: 'bottom_worker',
        tier: 'bottom',
        tierLabel: 'Tầng Đáy',
        label: 'Người làm công ăn lương / Lao động chân tay',
        defaultShelter: 'Căn hộ khu dân cư cũ kỹ trong thành phố',
        startingSupplies: 'Thiếu hụt',
        startingManpower: 'Ít',
        note: 'Thể lực bền bỉ, quen sửa chữa thực tế và thích nghi nhanh với lao động nặng.',
      },
      {
        id: 'bottom_retired',
        tier: 'bottom',
        tierLabel: 'Tầng Đáy',
        label: 'Người già nghỉ hưu',
        defaultShelter: 'Khu dân cư cũ 6 tầng nhà cũ',
        startingSupplies: 'Thiếu hụt',
        startingManpower: 'Bình thường',
        note: 'Có kinh nghiệm sống và quan hệ khu phố cũ, nhưng thể trạng nhạy cảm với giá lạnh.',
      },
      {
        id: 'bottom_vagrant',
        tier: 'bottom',
        tierLabel: 'Tầng Đáy',
        label: 'Người lang thang',
        defaultShelter: 'Gầm cầu / Công trường bỏ hoang',
        startingSupplies: 'Gần như không có',
        startingManpower: 'Nhiều (giới đầu đường)',
        note: 'Bắt đầu từ hai bàn tay trắng, am hiểu mọi ngõ ngách tối và các điểm bỏ hoang trong thành phố.',
      },
    ],
  },
];

export interface ApocalypseEntryMeta {
  id: ApocalypseEntryId;
  name: string;
  tag: string;
  summary: string;
  isSnowpiercerDlc?: boolean;
}

export const APOCALYPSE_ENTRIES: ApocalypseEntryMeta[] = [
  {
    id: 0,
    name: 'Sinh tồn độc lập',
    tag: 'Tự chủ',
    summary:
      'Tự do xây dựng nơi ẩn náu, tích trữ vật tư trong 30 ngày cảnh báo và chiêu mộ thần dân lập cứ điểm riêng.',
  },
  {
    id: 1,
    name: 'Cứ điểm nhỏ · Công nhân tầng đáy',
    tag: 'Không tài sản',
    summary:
      'Khởi đầu với tư cách lao động phổ thông tại một cứ điểm nhỏ bị cai quản chặt chẽ, từng bước trỗi dậy.',
  },
  {
    id: 2,
    name: 'Nơi trú ẩn của chính phủ',
    tag: 'Trong thể chế',
    summary:
      'Tiến vào hệ thống Khu Tị Nạn do nhà nước & quân đội vận hành trong Kế Hoạch Hỏa Chủng.',
  },
  {
    id: 3,
    name: 'Chuyến tàu tuyết quốc · Toa cuối',
    tag: 'Snowpiercer DLC',
    summary:
      'Lên con tàu vĩnh cửu xuyên qua đại địa đóng băng với thân phận hành khách không vé bị nhồi nhét ở toa cuối.',
    isSnowpiercerDlc: true,
  },
  {
    id: 4,
    name: 'Chuyến tàu tuyết quốc · Tổ tiếp viên',
    tag: 'Snowpiercer DLC',
    summary:
      'Nhân sự phục vụ / quản lý khoang trên Chuyến Tàu Tuyết Quốc, đứng giữa tầng lớp thượng lưu và toa cuối nổi dậy.',
    isSnowpiercerDlc: true,
  },
];

export interface ApocalypseGoldenFingerMeta {
  id: ApocalypseGoldenFingerId;
  rank: 'Cấp S' | 'Phàm Nhân';
  tagline: string;
  summary: string;
  lv1Spec: string;
}

export const APOCALYPSE_GOLDEN_FINGERS: ApocalypseGoldenFingerMeta[] = [
  {
    id: 'Không gian chứa đồ',
    rank: 'Cấp S',
    tagline: '10m³ → 10.000m³ · Ngưng đọng thời gian',
    summary:
      'Không gian dị độ ngưng đọng thời gian tuyệt đối: thức ăn nóng không nguội, thuốc men không hết hạn, nâng cấp tới Lv.10.',
    lv1Spec: 'Lv.1: Thể tích 10m³, cự ly thu lấy 1m, thời gian tĩnh hoàn toàn.',
  },
  {
    id: 'Cửa hàng hệ thống',
    rank: 'Cấp S',
    tagline: 'Đổi điểm tích lũy lấy vật tư, kỹ năng & trang bị',
    summary:
      'Tiêu hao Điểm Tích Lũy sinh tồn để mua lương thực, dược phẩm, nhiên liệu, bản vẽ công nghệ cứ điểm và trang bị đặc chủng.',
    lv1Spec: 'Lv.1: Mở khóa quầy nhu yếu phẩm cơ bản & công cụ sinh tồn.',
  },
  {
    id: 'Quay ngược thời gian',
    rank: 'Cấp S',
    tagline: 'Đảo ngược bản thân · Tránh tử vong & sai lầm',
    summary:
      'Quay ngược dòng thời gian của bản thân (có hồi chiêu), giữ nguyên ký ức để né phục kích, tai nạn sập tuyết và quyết định sai.',
    lv1Spec: 'Lv.1: Quay ngược tối đa 1 phút, hồi chiêu 24 giờ.',
  },
  {
    id: 'Tiến hóa vô hạn',
    rank: 'Cấp S',
    tagline: 'Cường hóa cơ thể · Kháng hàn & tiệm cận bất tử',
    summary:
      'Tích lũy năng lượng sinh tồn để cường hóa thể chất, kháng lạnh cực hạn, hồi phục thương tích và giác quan siêu phàm.',
    lv1Spec: 'Lv.1: Thể lực & khả năng chịu lạnh +30%, giảm tiêu hao Tinh Lực.',
  },
  {
    id: 'Lò luyện vạn vật',
    rank: 'Cấp S',
    tagline: 'Phân giải & tái tổ hợp vật chất bảo toàn khối lượng',
    summary:
      'Đưa phế liệu, tuyết băng hoặc đồ cũ vào lò luyện để tinh lọc thành nhiên liệu, linh kiện, thuốc cơ bản hoặc hợp kim giữ nhiệt.',
    lv1Spec: 'Lv.1: Chuyển hóa vật liệu cùng cấp cơ bản, bảo toàn khối lượng.',
  },
  {
    id: 'Không',
    rank: 'Phàm Nhân',
    tagline: 'Khởi đầu phàm nhân · Bắt buộc với Gia Cảnh Tầng Đỉnh',
    summary:
      'Không có siêu năng lực hay hệ thống hỗ trợ — sống sót hoàn toàn bằng trí tuệ, tài lực, tổ chức nhân sự và kỷ luật.',
    lv1Spec: 'Phàm nhân thuần túy (không có Bàn Tay Vàng).',
  },
];

export function computeApocalypseGapNote(
  familyTier: ApocalypseFamilyTierId,
  entryId: ApocalypseEntryId,
): string {
  if (entryId === 0) return '';
  if (familyTier === 'top' || familyTier === 'wealthy') {
    if (entryId === 1) {
      return 'Giải thích chênh lệch hoàn cảnh: Gia cảnh vốn thuộc tầng lớp có tài sản/quyền thế, nhưng chuỗi tài sản bị đóng băng đột ngột hoặc thất lạc gia tộc lúc thảm họa bùng phát nên buộc phải ẩn thân làm công nhân tầng đáy trong cứ điểm nhỏ.';
    }
    if (entryId === 3) {
      return 'Giải thích chênh lệch hoàn cảnh: Dù xuất thân cao quý, vé lên khoang hạng nhất bị cướp hoặc giấy tờ thất lạc trong hỗn loạn sơ tán, buộc phải chen lên Toa Cuối của Chuyến Tàu Tuyết Quốc để giữ mạng.';
    }
  }
  if (familyTier === 'bottom') {
    if (entryId === 2) {
      return 'Giải thích chênh lệch hoàn cảnh: Xuất thân tầng đáy nhưng trúng diện bốc thăm sơ tán khẩn cấp hoặc có tay nghề kỹ thuật/lao động thiết yếu nên được tiếp nhận vào Nơi trú ẩn của chính phủ.';
    }
    if (entryId === 4) {
      return 'Giải thích chênh lệch hoàn cảnh: Xuất thân tầng đáy nhưng được tuyển gấp vào Tổ tiếp viên/phục vụ hậu cần của Chuyến Tàu Tuyết Quốc nhờ thể lực tốt, khéo léo hoặc quen biết nội bộ.';
    }
  }
  return '';
}

export function getApocalypseShelterSuggestions(
  tier: ApocalypseFamilyTierId,
): string[] {
  const found = APOCALYPSE_FAMILY_TIERS.find((t) => t.id === tier);
  return found?.shelterSuggestions || APOCALYPSE_FAMILY_TIERS[2].shelterSuggestions;
}

export const DEFAULT_APOCALYPSE_PROFILE: ApocalypseCharacterProfile = {
  name: 'Lâm Thần',
  gender: 'Nam',
  age: 25,
  occupation: 'Nhân viên văn phòng',
  familyTier: 'middle',
  familyLabel: 'Nhân viên văn phòng / Nhân viên bình thường trong thể chế',
  shelterCustom: '',
  shelterDefault: 'Căn hộ khu dân cư mới xây ở phía nam thành phố',
  startingSuppliesNote: 'Bình thường',
  startingManpowerNote: 'Ít',
  entryId: 0,
  entryName: 'Sinh tồn độc lập',
  goldenFinger: 'Không gian chứa đồ',
  gapNote: '',
  snowpiercerDlc: false,
};

/**
 * Formats the Turn-1 structured creation block matching `Xử Lý Tạo Nhân Vật` (entry 15) in v3.1.3.
 */
export function formatApocalypseCreationPrompt(
  profile: ApocalypseCharacterProfile,
  extraScenario?: string,
): string {
  const tierMeta =
    APOCALYPSE_FAMILY_TIERS.find((t) => t.id === profile.familyTier) ||
    APOCALYPSE_FAMILY_TIERS[2];
  const effectiveGoldenFinger: ApocalypseGoldenFingerId =
    profile.familyTier === 'top' ? 'Không' : profile.goldenFinger;
  const shelterText =
    profile.shelterCustom?.trim() ||
    `${profile.shelterDefault} (mặc định theo gia cảnh)`;
  const gapNote =
    profile.gapNote?.trim() ||
    computeApocalypseGapNote(profile.familyTier, profile.entryId);

  const lines = [
    '【Tạo Nhân Vật】',
    `- Họ Tên: ${profile.name.trim() || 'Lâm Thần'}`,
    `- Giới Tính: ${profile.gender || 'Nam'}`,
    `- Tuổi: ${profile.age || 25}`,
    `- Nghề Nghiệp trước tận thế: ${profile.occupation.trim() || 'Nhân viên văn phòng'}`,
    `- Gia Cảnh: [${tierMeta.label}] ${profile.familyLabel}`,
    `- Nơi Ẩn Náu Khởi Đầu: ${shelterText}`,
    `- Vật Tư & Nhân Lực Khởi Đầu: Vật tư ${profile.startingSuppliesNote} · Nhân lực ${profile.startingManpowerNote}`,
    `- Lối Vào Tận Thế: [${profile.entryId}] ${profile.entryName}${profile.snowpiercerDlc ? ' (Kích hoạt Snowpiercer DLC)' : ''}`,
    `- Bàn Tay Vàng: ${effectiveGoldenFinger}${profile.familyTier === 'top' ? ' (Khóa loại trừ do chọn Gia Cảnh Tầng Đỉnh)' : ''}`,
    ...(gapNote ? [`- ${gapNote}`] : []),
    '',
    'Mốc khởi đầu: Ngày 1 Tháng 3 Năm 2026, 08:00 — Thời Kỳ Cảnh Báo (Còn Lại 30 Ngày trước khi Băng Phong Toàn Cầu -40°C~-80°C bùng phát).',
    ...(extraScenario?.trim() ? [`Bối cảnh bổ sung: ${extraScenario.trim()}`] : []),
    'Hãy khởi chạy mở màn chuẩn quy tắc Băng Phong Toàn Cầu v3.1.3 và ghi nhận đầy đủ biến số khởi đầu bằng khối <UpdateVariable><Analysis>...</Analysis><JSONPatch>[...]</JSONPatch></UpdateVariable>.',
  ];

  return lines.join('\n');
}

/**
 * Concise persistent system-prompt anchor so AI never forgets the player's v3.1.3 character build.
 */
export function buildApocalypseProfilePromptBlock(
  profile?: ApocalypseCharacterProfile | null,
): string {
  if (!profile) return '';
  const tierMeta =
    APOCALYPSE_FAMILY_TIERS.find((t) => t.id === profile.familyTier) ||
    APOCALYPSE_FAMILY_TIERS[2];
  const effectiveGF: ApocalypseGoldenFingerId =
    profile.familyTier === 'top' ? 'Không' : profile.goldenFinger;
  const shelterText = profile.shelterCustom?.trim() || profile.shelterDefault;
  const gapNote =
    profile.gapNote?.trim() ||
    computeApocalypseGapNote(profile.familyTier, profile.entryId);

  return [
    '[HỒ SƠ KHỞI ĐẦU BĂNG PHONG TOÀN CẦU v3.1.3 — KHÓA NHẤT QUÁN]',
    `- Nhân vật chính: ${profile.name} (${profile.gender}, ${profile.age} tuổi, nghề nghiệp: ${profile.occupation}).`,
    `- Gia Cảnh (${tierMeta.label}): ${profile.familyLabel} · Nơi ẩn náu: ${shelterText} · Vật tư khởi đầu: ${profile.startingSuppliesNote} · Nhân lực: ${profile.startingManpowerNote}.`,
    `- Lối vào tận thế: ${profile.entryName}${profile.snowpiercerDlc ? ' (Snowpiercer DLC đang bật)' : ''}.`,
    `- Bàn Tay Vàng: ${effectiveGF}${profile.familyTier === 'top' ? ' (TUYỆT ĐỐI KHÔNG tự cấp Bàn Tay Vàng vì Gia Cảnh = Tầng Đỉnh)' : ' (tuân thủ hệ thống cấp độ Lv.1–Lv.10 trong Đồ Giám Bàn Tay Vàng)'}.`,
    ...(gapNote ? [`- ${gapNote}`] : []),
    '- Quy tắc bất biến: Mốc thời gian bắt đầu 2026-03-01 08:00 (Thời Kỳ Cảnh Báo · Còn Lại 30 Ngày); bộ máy nhà nước và Kế Hoạch Hỏa Chủng vẫn vận hành; nhiệt độ cực hạn -40°C~-80°C.',
    `- Khung UI Card tự động: bọc cảnh báo nhiệt độ / sinh tồn${profile.familyTier === 'top' ? '' : ' / Bàn Tay Vàng'} vào \`:::system\`, tin nhắn nhóm cư dân / bộ đàm khẩn cấp vào \`:::chat\`, thông báo Kế Hoạch Hỏa Chủng / đài phát thanh Khu Tị Nạn vào \`:::news\`, và bảng kiểm kê vật tư vào \`:::dashboard\`.`,
  ].join('\n');
}

// ═══════════════════════════════════════════════════════════════════════════
// BACKWARD-COMPATIBLE V2 SUB-MODE EXPORTS (cho các bản lưu Mạt Thế cũ)
// ═══════════════════════════════════════════════════════════════════════════

export interface ApocalypseSubModeMeta {
  id: ApocalypseSubMode;
  shortLabel: string;
  title: string;
  subtitle: string;
  badge: string;
  promptDirective: string;
}

export const DEFAULT_APOCALYPSE_SUB_MODE: ApocalypseSubMode = 'hybrid_base';

export const APOCALYPSE_SUB_MODES: ApocalypseSubModeMeta[] = [
  {
    id: 'ability_evolution',
    shortLabel: 'Chế độ 1',
    title: 'Dị Năng Tiến Hóa & Săn Tinh Hạch',
    subtitle: 'Trọng tâm thức tỉnh dị năng đa hệ, săn Tinh Hạch đột phá Cấp 1–7',
    badge: 'Dị Năng · Tinh Hạch',
    promptDirective:
      'Chế độ 1 (Dị năng tiến hóa — lưu bản cũ): giữ nguyên diễn tiến dị năng và Tinh Hạch nếu cốt truyện cũ đang dùng.',
  },
  {
    id: 'hardcore_survival',
    shortLabel: 'Chế độ 2',
    title: 'Sinh Tồn Thực Tế Không Dị Năng',
    subtitle: 'Thuần tả thực khắc nghiệt: vật tư, vũ khí, y tế, tâm lý & phe phái',
    badge: 'Tả Thực · Hardcore',
    promptDirective:
      'Chế độ 2 (Sinh tồn thực tế): tuyệt đối không dị năng ma thuật, tập trung vật tư, thân nhiệt và tâm lý sinh tồn.',
  },
  {
    id: 'hybrid_base',
    shortLabel: 'Chế độ 3',
    title: 'Băng Phong Toàn Cầu · Khu Tị Nạn v3.1.3',
    subtitle: 'Chuẩn Băng Phong Toàn Cầu v3.1.3: 30 ngày cảnh báo, 4 tầng gia cảnh & 7 tab MVU',
    badge: 'Chuẩn v3.1.3',
    promptDirective:
      'Chế độ chuẩn Băng Phong Toàn Cầu v3.1.3: kỷ băng hà -40°C~-80°C, bộ máy nhà nước vẫn vận hành, chỉ nhân vật chính có thể sở hữu 1 trong 5 Bàn Tay Vàng cấp S (hoặc Không nếu Tầng Đỉnh), phát triển Khu Tị Nạn và thống kê thần dân.',
  },
];

export function getApocalypseSubModeMeta(
  subMode?: ApocalypseSubMode | null,
): ApocalypseSubModeMeta {
  return (
    APOCALYPSE_SUB_MODES.find((m) => m.id === subMode) ||
    APOCALYPSE_SUB_MODES[2]
  );
}

export function buildApocalypseSubModePromptBlock(
  subMode?: ApocalypseSubMode | null,
): string {
  const meta = getApocalypseSubModeMeta(subMode);
  return `[CHẾ ĐỘ MẠT THẾ: ${meta.title}] ${meta.promptDirective}`;
}

// ═══════════════════════════════════════════════════════════════════════════
// BUILT-IN LOREBOOK REGISTRY (Băng Phong Toàn Cầu v3.1.3)
// ═══════════════════════════════════════════════════════════════════════════

export const APOCALYPSE_BUILTIN_LOREBOOK_META = {
  id: 'apocalypse_frozen_global_v3_1_3',
  name: 'Lorebook Băng Phong Toàn Cầu v3.1.3',
  entryCount: APOCALYPSE_V3_LORE_ENTRIES.length,
  summary:
    'Tích hợp trọn bộ Lorebook Băng Phong Toàn Cầu v3.1.3: Thảm họa -40°C~-80°C, 4 cấp hạ thân nhiệt, bão tuyết sử thi 7 ngày, Kế Hoạch Hỏa Chủng, 5 Bàn Tay Vàng cấp S Lv.1–10, Gia Cảnh 4 tầng, Ghi Chép Khám Phá địa điểm và mối đe dọa nhân tính.',
} as const;

export function buildApocalypseBuiltInLorebookEntries(): WorldLorebookEntry[] {
  return APOCALYPSE_V3_LORE_ENTRIES.map((raw) => ({
    id: raw.id,
    name: raw.title,
    keywords: [...raw.keys],
    content: raw.content,
    enabled: true,
    constant: raw.constant,
    order: raw.order,
  }));
}

export function getApocalypseBuiltInLorebookEntries(): WorldLorebookEntry[] {
  return buildApocalypseBuiltInLorebookEntries();
}

/**
 * Ensures the built-in Băng Phong Toàn Cầu v3.1.3 Lorebook entries exist on an Apocalypse world,
 * upgrading legacy `builtin_apoc_` V2 entries when missing v3 entries while keeping custom entries intact.
 */
export function ensureApocalypseBuiltInLorebook(
  existing?: WorldLorebookEntry[] | null,
): WorldLorebookEntry[] {
  const list = Array.isArray(existing) ? existing : [];
  const builtIn = buildApocalypseBuiltInLorebookEntries();
  const builtInIds = new Set(builtIn.map((e) => e.id));
  const customEntries = list.filter(
    (entry) =>
      !builtInIds.has(entry.id) &&
      !String(entry.id || '').startsWith('builtin_apoc_'),
  );
  return [...builtIn, ...customEntries];
}

export function mergeWithApocalypseBuiltInLorebook(
  existing?: WorldLorebookEntry[] | null,
): WorldLorebookEntry[] {
  return ensureApocalypseBuiltInLorebook(existing);
}

export function stripApocalypseBuiltInLorebook(
  existing?: WorldLorebookEntry[] | null,
): WorldLorebookEntry[] {
  const list = Array.isArray(existing) ? existing : [];
  return list.filter(
    (entry) => !String(entry.id || '').startsWith('builtin_apoc_'),
  );
}
