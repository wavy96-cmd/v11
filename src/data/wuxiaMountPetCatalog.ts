import type { MvuEquippedItem } from '../types/ark';
import type { WuxiaMapLocation, WuxiaSubZone } from './wuxiaWorldMap';

export type WuxiaMountTier = 'common' | 'famous' | 'divine' | 'two_seater';

export interface WuxiaMountProfile {
  id: string;
  canonicalName: string;
  examples: string[];
  aliases: string[];
  tier: WuxiaMountTier;
  tierLabel: string;
  defaultQuality: string;
  speedBonus: string;
  skillName: string;
  skillDescription: string;
  isTwoSeater?: boolean;
  desertImmune?: boolean;
  concealsAura?: boolean;
  riverCharge?: boolean;
  quickActionLabel: string;
  buildQuickActionPrompt: (
    mcName: string,
    mountName: string,
    locationText?: string,
  ) => string;
  buildMapTravelPrompt: (
    mcName: string,
    mountName: string,
    loc: WuxiaMapLocation,
    subZone: WuxiaSubZone,
  ) => string;
}

export type WuxiaPetRole =
  | 'messenger'
  | 'meditation'
  | 'qinggong'
  | 'scout'
  | 'treasure'
  | 'disrupt';

export interface WuxiaPetProfile {
  id: string;
  canonicalName: string;
  examples: string[];
  aliases: string[];
  role: WuxiaPetRole;
  specialtyLabel: string;
  defaultQuality: string;
  skillName: string;
  skillDescription: string;
  quickActionLabel: string;
  mapSupportNote: string;
  buildQuickActionPrompt: (
    mcName: string,
    petName: string,
    locationText?: string,
  ) => string;
}

function foldVietnamese(input: string): string {
  return String(input || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanActor(mcName: string): string {
  const trimmed = (mcName || '').trim();
  return trimmed && trimmed !== 'Chưa rõ' ? trimmed : 'Nhân vật chính';
}

export const WUXIA_MOUNT_CATALOG: WuxiaMountProfile[] = [
  {
    id: 'mount-two-seater',
    canonicalName: 'Thú Cưỡi Đặc Biệt & Song Nhân',
    examples: ['Lạc Đà Đôi', 'Kiệu', 'Chó Kéo Xe', 'Bạch Mã Song Kỵ'],
    aliases: [
      'lac da doi',
      'kieu',
      'cho keo xe',
      'bach ma song ky',
      'song ky',
      'song nhan',
      'xe ngua song nhan',
      'thuy kieu',
      'hoa kieu',
    ],
    tier: 'two_seater',
    tierLabel: 'Tọa Kỵ Song Nhân',
    defaultQuality: 'Thiên Phẩm',
    speedBonus: '+30% tốc độ · Chở đôi đồng hành',
    skillName: 'Song Kỵ Đồng Hành',
    skillDescription:
      'Cho phép chở theo đồng hành hoặc hồng nhan cùng di chuyển xuyên bản đồ, giữ trọn phong thái ung dung và tăng thiện cảm dọc đường.',
    isTwoSeater: true,
    quickActionLabel: 'Mời đồng hành cùng song kỵ',
    buildQuickActionPrompt: (mcName, mountName, locationText) => {
      const actor = cleanActor(mcName);
      const locPart = locationText ? ` rời khỏi ${locationText}` : '';
      return `${actor} triệu gọi ${mountName}, lịch thiệp mời đồng hành / hồng nhan bên cạnh cùng lên yên song kỵ${locPart}, vừa thong dong hành trình vừa trò chuyện dò xét động tĩnh giang hồ.`;
    },
    buildMapTravelPrompt: (mcName, mountName, loc, subZone) => {
      const actor = cleanActor(mcName);
      return `${actor} triệu gọi ${mountName} (tọa kỵ song nhân), đưa đồng hành / hồng nhan cùng ngồi chung tiến thẳng tới ${subZone.name} thuộc khu vực ${loc.name}, vừa hành trình vừa quan sát phong cảnh và động tĩnh xung quanh.`;
    },
  },
  {
    id: 'mount-juedi-benxiao',
    canonicalName: 'Tuyệt Địa / Bôn Tiêu',
    examples: ['Tuyệt Địa (Jue Di)', 'Bôn Tiêu (Ben Xiao)'],
    aliases: ['tuyet dia', 'jue di', 'bon tieu', 'ben xiao'],
    tier: 'divine',
    tierLabel: 'Thần Câu Giang Hồ',
    defaultQuality: 'Thần Phẩm',
    speedBonus: '+50% bứt tốc đường dài & đồi núi',
    skillName: 'Truy Phong Trục Điện',
    skillDescription:
      'Bứt tốc cực đại như chớp giật, tăng mạnh tốc độ di chuyển đường dài giữa Ngũ Đại Thành Thị và rút ngắn đáng kể thời gian vượt địa hình đồi núi hiểm trở.',
    quickActionLabel: 'Thúc ngựa bứt tốc cực đại',
    buildQuickActionPrompt: (mcName, mountName, locationText) => {
      const actor = cleanActor(mcName);
      const locPart = locationText ? ` từ ${locationText}` : '';
      return `${actor} phi thân lên lưng thần câu ${mountName}, kích hoạt bứt tốc cực đại lao đi như gió cuốn${locPart}, dễ dàng bỏ xa mọi kẻ truy đuổi và vượt qua địa hình đồi núi hiểm trở.`;
    },
    buildMapTravelPrompt: (mcName, mountName, loc, subZone) => {
      const actor = cleanActor(mcName);
      return `${actor} cưỡi thần câu ${mountName} phát động bứt tốc cực đại, phóng băng qua đường dài và địa hình đồi núi để nhanh chóng tới thẳng ${subZone.name} tại ${loc.name} trong thời gian ngắn nhất.`;
    },
  },
  {
    id: 'mount-chitu-han-huyet',
    canonicalName: 'Xích Thố / Hãn Huyết Bảo Mã',
    examples: ['Xích Thố (Chi Tu)', 'Hãn Huyết Bảo Mã'],
    aliases: ['xich tho', 'chi tu', 'han huyet bao ma', 'han huyet', 'bao ma do'],
    tier: 'divine',
    tierLabel: 'Chiến Mã Thần Câu',
    defaultQuality: 'Thần Phẩm',
    speedBonus: '+48% bền bỉ · Vượt sông & xung phong',
    skillName: 'Huyết Hãn Đạp Lãng',
    skillDescription:
      'Chiến mã đỏ rực bền bỉ vô song, có thể phóng nước đại vượt sông cạn và gây áp lực khí thế kinh người khi xung phong mở đường.',
    riverCharge: true,
    quickActionLabel: 'Xung phong tạo áp lực khí thế',
    buildQuickActionPrompt: (mcName, mountName) => {
      const actor = cleanActor(mcName);
      return `${actor} thúc chiến mã ${mountName} cất tiếng hí vang rền, tung vó phóng nước đại tạo áp lực khí thế áp đảo khiến đám nhân sĩ và tuần tra quanh đó phải dạt ra nhường lối.`;
    },
    buildMapTravelPrompt: (mcName, mountName, loc, subZone) => {
      const actor = cleanActor(mcName);
      return `${actor} cưỡi chiến mã ${mountName} đỏ rực bền bỉ vô song, phóng nước đại băng qua đường xa lẫn sông cạn với khí thế bức người tiến thẳng tới ${subZone.name} thuộc ${loc.name}.`;
    },
  },
  {
    id: 'mount-wuzhui-black-pony',
    canonicalName: 'Ô Chuy / Hắc Bảo Câu',
    examples: ['Ô Chuy (Wu Zhui)', 'Hắc Bảo Câu (Black Pony)'],
    aliases: ['o chuy', 'wu zhui', 'hac bao cau', 'black pony', 'o chuy ma'],
    tier: 'famous',
    tierLabel: 'Danh Mã Chiến Trường',
    defaultQuality: 'Thiên Phẩm',
    speedBonus: '+38% tốc độ · Miễn hoảng loạn sát khí',
    skillName: 'Thiết Đảm Trấn Hồn',
    skillDescription:
      'Chiến mã đen tuyền dũng mãnh, bước chân vững chãi giữa chiến địa, tuyệt đối không hoảng loạn trước sát khí nồng đậm hay tiếng binh khí va chạm.',
    quickActionLabel: 'Cưỡi chiến mã trấn định đối trận',
    buildQuickActionPrompt: (mcName, mountName) => {
      const actor = cleanActor(mcName);
      return `${actor} ngồi vững trên lưng chiến mã đen tuyền ${mountName}, mặc cho sát khí và tiếng binh khí vây quanh vẫn vững như bàn thạch, ung dung tiến lên áp sát cục diện.`;
    },
    buildMapTravelPrompt: (mcName, mountName, loc, subZone) => {
      const actor = cleanActor(mcName);
      return `${actor} cưỡi danh mã ${mountName} đen tuyền dũng mãnh, bất chấp sát khí hay phục kích dọc đường tiến thẳng tới ${subZone.name} tại ${loc.name} trong tư thế sẵn sàng nghênh chiến.`;
    },
  },
  {
    id: 'mount-luwei',
    canonicalName: 'Lư Vĩ (Lừa Vui Vẻ / Lừa Cưỡi Ngược)',
    examples: ['Lư Vĩ (Lu Wei)', 'Lừa Vui Vẻ', 'Lừa Cưỡi Ngược'],
    aliases: ['lu vi', 'lu wei', 'lua vui ve', 'lua cuoi nguoc', 'tieu lu'],
    tier: 'famous',
    tierLabel: 'Kỳ Kỵ Tiêu Dao',
    defaultQuality: 'Địa Phẩm',
    speedBonus: '+24% tốc độ · Ẩn giấu khí tức cao thủ',
    skillName: 'Tiêu Dao Ẩn Tức',
    skillDescription:
      'Mang phong thái tiêu dao giang hồ như Trương Quả Lão, tự nhiên che giấu sát khí và cảnh giới thực lực, khiến người ngoài chỉ coi như một lữ khách bình thường.',
    concealsAura: true,
    quickActionLabel: 'Cưỡi lừa ẩn khí tức tiêu dao',
    buildQuickActionPrompt: (mcName, mountName) => {
      const actor = cleanActor(mcName);
      return `${actor} ung dung cưỡi ngược trên lưng ${mountName} theo phong thái tiêu dao giang hồ, thu liễm hoàn toàn khí tức cao thủ để hòa vào dòng người qua lại như một lữ khách bình thường mà không bị tai mắt nghi ngờ.`;
    },
    buildMapTravelPrompt: (mcName, mountName, loc, subZone) => {
      const actor = cleanActor(mcName);
      return `${actor} thong dong cưỡi ${mountName} theo phong thái tiêu dao ẩn giấu toàn bộ khí tức cao thủ, hóa trang như lữ khách bình thường chậm rãi tiến vào ${subZone.name} tại ${loc.name} để dò xét tình hình.`;
    },
  },
  {
    id: 'mount-white-camel',
    canonicalName: 'Bạch Lạc Đà',
    examples: ['Bạch Lạc Đà'],
    aliases: ['bach lac da', 'lac da trang', 'lac da tay vuc', 'lac da'],
    tier: 'common',
    tierLabel: 'Tọa Kỵ Đại Mạc',
    defaultQuality: 'Huyền Phẩm',
    speedBonus: '+20% tốc độ · Miễn hao thể lực Đại Mạc',
    skillName: 'Đạp Sa Vô Ngại',
    skillDescription:
      'Tăng tốc hành trình đường bộ ổn định và miễn nhiễm hoàn toàn tiêu hao thể lực khi băng qua bão cát Đại Mạc Tây Vực.',
    desertImmune: true,
    quickActionLabel: 'Băng sa mạc không hao thể lực',
    buildQuickActionPrompt: (mcName, mountName) => {
      const actor = cleanActor(mcName);
      return `${actor} cưỡi ${mountName} sải bước vững vàng băng qua địa hình cát sỏi khô cằn, nhờ sức bền đặc thù của lạc đà mà bảo toàn nguyên vẹn thể lực lẫn chân khí.`;
    },
    buildMapTravelPrompt: (mcName, mountName, loc, subZone) => {
      const actor = cleanActor(mcName);
      const isDesert =
        loc.id === 'trai-ngoai-dai-mac' ||
        loc.id === 'minh-giao-quang-minh-dinh' ||
        loc.id === 'ac-nhan-coc';
      return isDesert
        ? `${actor} cưỡi ${mountName} băng qua vùng cát vàng nắng gắt mà không hề suy hao thể lực, vững vàng tiến thẳng tới ${subZone.name} thuộc ${loc.name}.`
        : `${actor} cưỡi ${mountName} thong thả vượt chặng đường bộ dài, giữ trọn thể lực tiến thẳng tới ${subZone.name} thuộc ${loc.name}.`;
    },
  },
  {
    id: 'mount-common-horse',
    canonicalName: 'Tuấn Mã Dịch Trạm',
    examples: ['Tuấn Mã Nâu', 'Bạch Mã', 'Hắc Mã', 'Xích Mã'],
    aliases: [
      'tuan ma nau',
      'tuan ma',
      'bach ma',
      'hac ma',
      'xich ma',
      'ngua nau',
      'ngua trang',
      'ngua den',
      'ngua do',
      'ngua dich tram',
      'chien ma',
      'bao ma',
    ],
    tier: 'common',
    tierLabel: 'Ngựa Phổ Thông & Dịch Trạm',
    defaultQuality: 'Phàm Phẩm',
    speedBonus: '+18% tốc độ đường bộ',
    skillName: 'Khinh Kỵ Hành Trình',
    skillDescription:
      'Tăng nhẹ tốc độ di chuyển đường bộ giữa các thành thị và thôn trấn, giúp rút ngắn thời gian chạy việc và đuổi dấu vết.',
    quickActionLabel: 'Triệu gọi & phóng ngựa lên đường',
    buildQuickActionPrompt: (mcName, mountName, locationText) => {
      const actor = cleanActor(mcName);
      const locPart = locationText ? ` rời ${locationText}` : '';
      return `${actor} huýt sáo gọi ${mountName}, tung mình lên yên thúc ngựa nước kiệu${locPart} để đẩy nhanh tốc độ hành trình đường bộ.`;
    },
    buildMapTravelPrompt: (mcName, mountName, loc, subZone) => {
      const actor = cleanActor(mcName);
      return `${actor} lên yên ${mountName} thúc ngựa dọc quan đạo, đẩy nhanh hành trình đường bộ tiến thẳng tới ${subZone.name} tại ${loc.name}.`;
    },
  },
];

export const WUXIA_PET_CATALOG: WuxiaPetProfile[] = [
  {
    id: 'pet-messenger-bird',
    canonicalName: 'Chim Ưng Truyền Thư',
    examples: ['Bạch Linh Nhi', 'Xích Hỏa Điểu', 'Bạch Ưng', 'Cú Đêm'],
    aliases: [
      'bach linh nhi',
      'xich hoa dieu',
      'bach ung',
      'cu dem',
      'linh dieu',
      'chim ung',
      'dai bang',
    ],
    role: 'messenger',
    specialtyLabel: 'Truyền Thư Mật · Mở Kho Từ Xa',
    defaultQuality: 'Thiên Phẩm',
    skillName: 'Phi Ưng Truyền Tín',
    skillDescription:
      'Truyền thư mật khắp giang hồ tới bất kỳ nhân mạch nào mà không cần bồ câu đưa thư, đồng thời mở kho đồ hoặc chuyển ngân phiếu từ xa.',
    quickActionLabel: 'Truyền mật thư / Mở kho từ xa',
    mapSupportNote:
      'Có thể thả chim truyền mật thư khắp Đại Minh hoặc gọi lấy vật phẩm/ngân phiếu từ kho đồ từ xa.',
    buildQuickActionPrompt: (mcName, petName) => {
      const actor = cleanActor(mcName);
      return `${actor} nâng cánh tay cho ${petName} đậu lên, buộc mật thư (hoặc lệnh bài mở kho đồ / điều chuyển ngân phiếu từ xa) rồi thả ${petName} vút lên không trung gửi đi khắp giang hồ.`;
    },
  },
  {
    id: 'pet-meditation-mink',
    canonicalName: 'Điêu Bạc Chung Linh / Thiểm Điện Điêu',
    examples: ['Điêu Bạc Chung Linh', 'Thiểm Điện Điêu'],
    aliases: [
      'dieu bac chung linh',
      'thiem dien dieu',
      'chung linh dieu',
      'dieu bac',
    ],
    role: 'meditation',
    specialtyLabel: 'Đả Tọa Hồi Khí x2',
    defaultQuality: 'Thiên Phẩm',
    skillName: 'Linh Điêu Hộ Khí',
    skillDescription:
      'Nhân đôi tốc độ hồi phục chân khí (Nội Lực) và điểm khinh công mỗi khi nhân vật ngồi đả tọa điều tức, giúp mau chóng trở lại trạng thái đỉnh phong.',
    quickActionLabel: 'Đả tọa điều tức hồi khí x2',
    mapSupportNote:
      'Ngồi nghỉ điều tức tại khu vực an toàn sẽ nhân đôi tốc độ hồi phục nội lực và điểm khinh công.',
    buildQuickActionPrompt: (mcName, petName, locationText) => {
      const actor = cleanActor(mcName);
      const locPart = locationText ? ` tại góc khuất yên tĩnh ở ${locationText}` : '';
      return `${actor} khoanh chân ngồi đả tọa điều tức${locPart}, để ${petName} cuộn tròn bên cạnh hộ pháp — linh khí cộng hưởng giúp tốc độ hồi phục chân khí và thể lực khinh công tăng gấp đôi.`;
    },
  },
  {
    id: 'pet-qinggong-lamb',
    canonicalName: 'Tiểu Dương Mị Mị / Tiểu Thú Manh Manh',
    examples: ['Tiểu Dương Mị Mị', 'Tiểu Thú Manh Manh'],
    aliases: [
      'tieu duong mi mi',
      'tieu thu manh manh',
      'mi mi',
      'manh manh',
      'tieu duong',
    ],
    role: 'qinggong',
    specialtyLabel: 'Cường Hóa Khinh Công',
    defaultQuality: 'Địa Phẩm',
    skillName: 'Khinh Linh Phù Dao',
    skillDescription:
      'Cường hóa tốc độ, cự ly các chiêu khinh công (Xuyên Vân Tung, Nhạn Hành Công, Phù Dao Bộ Pháp) và rút ngắn thời gian hồi chiêu di chuyển.',
    quickActionLabel: 'Kích hoạt cường hóa khinh công',
    mapSupportNote:
      'Tăng cự ly và tốc độ Xuyên Vân Tung, Nhạn Hành Công khi lẻn vào khu vực nguy hiểm.',
    buildQuickActionPrompt: (mcName, petName) => {
      const actor = cleanActor(mcName);
      return `${actor} ra hiệu cho ${petName} phát động linh lực phụ trợ thân pháp, lập tức cảm thấy thân thể nhẹ bẫng, thi triển Nhạn Hành Công và Xuyên Vân Tung xa hơn, nhanh hơn hẳn thường ngày.`;
    },
  },
  {
    id: 'pet-scout-hound',
    canonicalName: 'Hoàng Điêu / Thổ Khuyển',
    examples: ['Hoàng Điêu', 'Thổ Khuyển'],
    aliases: ['hoang dieu', 'tho khuyen', 'linh khuyen', 'cho san'],
    role: 'scout',
    specialtyLabel: 'Tầm Dược · Dò Bẫy & Mật Thất',
    defaultQuality: 'Địa Phẩm',
    skillName: 'Linh Khứu Tầm Tung',
    skillDescription:
      'Đánh hơi thảo dược quý hiếm, sớm phát hiện cơ quan bẫy rập độc khí và lần ra lối vào hang động hoặc mật thất bí mật bị che giấu.',
    quickActionLabel: 'Đánh hơi thảo dược, bẫy & mật thất',
    mapSupportNote:
      'Tự động đánh hơi cơ quan độc khí, thảo dược quý và phát hiện cửa mật thất ẩn trong khu vực.',
    buildQuickActionPrompt: (mcName, petName, locationText) => {
      const actor = cleanActor(mcName);
      const locPart = locationText ? ` quanh ${locationText}` : ' quanh khu vực hiện tại';
      return `${actor} thả ${petName} chạy rà sát mặt đất đánh hơi${locPart} để truy tìm thảo dược quý, sớm cảnh báo cơ quan bẫy rập độc khí và dò tìm lối vào mật thất bí mật.`;
    },
  },
  {
    id: 'pet-treasure-hunter',
    canonicalName: 'Kim Mao Thử / Hầu Tử Giang Nam / Hống Thiên Kỳ Lân',
    examples: ['Kim Mao Thử', 'Hầu Tử Giang Nam', 'Hống Thiên Kỳ Lân'],
    aliases: [
      'kim mao thu',
      'hau tu giang nam',
      'hong thien ky lan',
      'tieu bach hau',
      'ky lan',
      'khi giang nam',
    ],
    role: 'treasure',
    specialtyLabel: 'Tầm Bảo · Mở Kho · Tăng Kỳ Ngộ',
    defaultQuality: 'Thiên Phẩm',
    skillName: 'Kim Khứu Tầm Bảo',
    skillDescription:
      'Đánh hơi ngân lượng và bảo vật ẩn giấu, hỗ trợ mở kho đồ từ xa và tăng rõ rệt tỷ lệ kích hoạt kỳ ngộ nhặt rương cổ hoặc tàn quyển bí kíp.',
    quickActionLabel: 'Đánh hơi bảo vật & tìm kỳ ngộ',
    mapSupportNote:
      'Tăng khả năng đánh hơi ngân lượng, rương cổ giấu kín và kích hoạt kỳ ngộ khi thám hiểm.',
    buildQuickActionPrompt: (mcName, petName, locationText) => {
      const actor = cleanActor(mcName);
      const locPart = locationText ? ` quanh ${locationText}` : '';
      return `${actor} vỗ nhẹ đầu ${petName}, thả nó lần theo mùi kim khí và linh bảo${locPart} để đánh hơi ngân lượng, rương cổ giấu kín hoặc manh mối kích hoạt kỳ ngộ giang hồ.`;
    },
  },
  {
    id: 'pet-disrupt-squirrel',
    canonicalName: 'Sóc Nhỏ Quả Quả',
    examples: ['Sóc Nhỏ Quả Quả'],
    aliases: ['soc nho qua qua', 'qua qua', 'soc nho', 'linh thu soc'],
    role: 'disrupt',
    specialtyLabel: 'Ném Hạt Phá Nhịp Đối Thủ',
    defaultQuality: 'Địa Phẩm',
    skillName: 'Phi Quả Đoạt Nhịp',
    skillDescription:
      'Linh hoạt ném hạt cứng từ xa đánh lạc hướng, làm khựng nhịp xuất chiêu Thực – Hư – Giá của đối thủ để tạo sơ hở phản công.',
    quickActionLabel: 'Ném hạt đánh lạc hướng phá chiêu',
    mapSupportNote:
      'Có thể tung đòn ném hạt bất ngờ đánh lạc hướng tuần tra hoặc làm khựng nhịp ra chiêu địch.',
    buildQuickActionPrompt: (mcName, petName) => {
      const actor = cleanActor(mcName);
      return `${actor} khẽ búng ngón tay ra hiệu — ${petName} lập tức nhảy vọt lên cao, tung loạt hạt cứng từ góc khuất ném thẳng vào mặt đối thủ / kẻ canh gác để đánh lạc hướng và làm khựng nhịp xuất chiêu.`;
    },
  },
];

export function resolveWuxiaMountProfile(
  name?: string | null,
  effect?: string | null,
): WuxiaMountProfile | null {
  const hay = foldVietnamese(`${name || ''} ${effect || ''}`);
  if (!hay) return null;

  for (const profile of WUXIA_MOUNT_CATALOG) {
    if (profile.aliases.some((alias) => hay.includes(alias))) {
      return profile;
    }
  }

  // Fallback for any other custom mount in a wuxia story
  if (
    /\b(ma|ngua|toa ky|than cau|than dieu|bach ho|ky lan|lac da|kieu|lua)\b/.test(
      hay,
    )
  ) {
    return {
      id: 'mount-custom',
      canonicalName: (name || 'Tọa Kỵ Giang Hồ').trim(),
      examples: [],
      aliases: [],
      tier: 'famous',
      tierLabel: 'Tọa Kỵ Giang Hồ',
      defaultQuality: 'Huyền Phẩm',
      speedBonus: '+25% tốc độ di chuyển',
      skillName: 'Tật Phong Hành Trình',
      skillDescription:
        (effect || '').trim() ||
        'Tăng tốc độ hành trình trên bản đồ Đại Minh và giảm mệt mỏi đường dài.',
      quickActionLabel: 'Triệu gọi & cưỡi tọa kỵ lên đường',
      buildQuickActionPrompt: (mcName, mountName, locationText) => {
        const actor = cleanActor(mcName);
        const locPart = locationText ? ` tại ${locationText}` : '';
        return `${actor} triệu gọi ${mountName}${locPart}, tung mình lên yên thúc tọa kỵ tăng tốc hành trình dọc đường giang hồ.`;
      },
      buildMapTravelPrompt: (mcName, mountName, loc, subZone) => {
        const actor = cleanActor(mcName);
        return `${actor} cưỡi ${mountName} vượt đường xa tiến thẳng tới ${subZone.name} thuộc khu vực ${loc.name}, sẵn sàng ứng biến trước mọi động tĩnh.`;
      },
    };
  }

  return null;
}

export function resolveWuxiaPetProfile(
  name?: string | null,
  effect?: string | null,
): WuxiaPetProfile | null {
  const hay = foldVietnamese(`${name || ''} ${effect || ''}`);
  if (!hay) return null;

  for (const profile of WUXIA_PET_CATALOG) {
    if (profile.aliases.some((alias) => hay.includes(alias))) {
      return profile;
    }
  }

  if (
    /\b(linh sung|thu cung|dieu|chim|ung|cu|soc|thu|hau|khuyen|cho|meo|ho|duong)\b/.test(
      hay,
    )
  ) {
    return {
      id: 'pet-custom',
      canonicalName: (name || 'Linh Sủng Giang Hồ').trim(),
      examples: [],
      aliases: [],
      role: 'scout',
      specialtyLabel: 'Linh Sủng Đồng Hành',
      defaultQuality: 'Huyền Phẩm',
      skillName: 'Linh Thú Trợ Chiến',
      skillDescription:
        (effect || '').trim() ||
        'Đồng hành cùng chủ nhân, hỗ trợ cảnh giới xung quanh và tương tác linh hoạt trong giang hồ.',
      quickActionLabel: 'Kích hoạt kỹ năng linh sủng',
      mapSupportNote: 'Cảnh giới động tĩnh bất thường quanh khu vực.',
      buildQuickActionPrompt: (mcName, petName) => {
        const actor = cleanActor(mcName);
        return `${actor} ra hiệu cho linh sủng ${petName} phát huy bản lĩnh đặc trưng để trinh sát xung quanh và hỗ trợ mình hành sự.`;
      },
    };
  }

  return null;
}

export function isWuxiaMountName(text: string): boolean {
  const hay = foldVietnamese(text);
  if (!hay) return false;
  return WUXIA_MOUNT_CATALOG.some((p) =>
    p.aliases.some((alias) => hay.includes(alias)),
  );
}

export function isWuxiaPetName(text: string): boolean {
  const hay = foldVietnamese(text);
  if (!hay) return false;
  return WUXIA_PET_CATALOG.some((p) =>
    p.aliases.some((alias) => hay.includes(alias)),
  );
}

export function buildActiveMountPetPromptSummary(
  mount: MvuEquippedItem | null | undefined,
  pet: MvuEquippedItem | null | undefined,
): string[] {
  const lines: string[] = [];

  if (mount?.name) {
    const profile = resolveWuxiaMountProfile(mount.name, mount.effect);
    if (profile) {
      lines.push(
        `- BẮT BUỘC KỸ NĂNG TỌA KỴ PVC (${mount.name} · ${profile.skillName}): ${profile.skillDescription} Khi di chuyển giữa các địa điểm hoặc hành sự trên bản đồ Đại Minh, PHẢI thể hiện rõ ưu thế này (VD: ${
          profile.desertImmune
            ? 'miễn nhiễm tiêu hao thể lực giữa Đại Mạc'
            : profile.concealsAura
              ? 'che giấu hoàn toàn khí tức cao thủ như lữ khách bình thường'
              : profile.isTwoSeater
                ? 'chở được đồng hành / hồng nhan đi cùng'
                : profile.riverCharge
                  ? 'phóng nước đại vượt sông cạn & áp bức khí thế'
                  : 'tốc độ và sự bền bỉ vượt trội'
        }).`,
      );
    }
  }

  if (pet?.name) {
    const profile = resolveWuxiaPetProfile(pet.name, pet.effect);
    if (profile) {
      lines.push(
        `- BẮT BUỘC KỸ NĂNG LINH SỦNG PVC (${pet.name} · ${profile.skillName}): ${profile.skillDescription} Chủ động để ${pet.name} xuất hiện tự nhiên và kích hoạt đúng công năng đặc trưng này khi tình huống phù hợp.`,
      );
    }
  }

  return lines;
}
