import type { MvuSnapshot } from '../types/ark';
import type { MvuTitleTier } from '../utils/mvuState';
import {
  auditWuxiaNpcMartialProfile,
  extractLayerNumberFromTechnique,
  getEquivalentStandardLayerForArt,
  getMasterRealmByLevel,
  getMasterRealmTierForInnerArt,
  isJianghuSystem,
  matchWuxiaInnerArtSpec,
  WUXIA_MASTER_REALMS,
  type WuxiaInnerArtSpec,
  type WuxiaMasterRealmTier,
} from '../utils/wuxiaJianghuRank';

export type WuxiaBoardId =
  | 'sect'
  | 'rising'
  | 'grandmaster'
  | 'righteous'
  | 'infamy'
  | 'wealth';

export type WuxiaRealmTier = WuxiaMasterRealmTier;

export const WUXIA_25_REALMS: WuxiaRealmTier[] = WUXIA_MASTER_REALMS;

export interface WuxiaLeaderboardEntry {
  id: string;
  rank: number;
  name: string;
  faction: string;
  realm: string;
  realmLevel: number;
  innerArt: string;
  innerLayer: number;
  score: number;
  metricLabel: string;
  titleGranted?: string;
  signatureNote?: string;
  bountyLabel?: string;
  isMc?: boolean;
}

export interface WuxiaSectConfig {
  id: string;
  name: string;
  shortName: string;
  alignment: 'Chính Phái' | 'Tà Phái' | 'Trung Lập' | 'Thế Lực';
  aliases: string[];
  topTitles: [string, string, string]; // Ranks 1, 2, 3
  eliteTitle: string; // Ranks 4-6
  stewardTitle: string; // Ranks 7-10
  roster: Array<{
    name: string;
    realmLevel: number;
    innerArt: string;
    innerLayer: number;
    note?: string;
  }>;
}

export interface WuxiaUnlockedTitle {
  id: string;
  title: string;
  tier: MvuTitleTier;
  boardId: WuxiaBoardId;
  boardLabel: string;
  rankText: string;
  requirement: string;
  unlocked: boolean;
  npcReaction: string;
}

export interface McWuxiaRankingSummary {
  mcName: string;
  factionName: string;
  matchedSectId: string | null;
  isFactionlessOrHidden: boolean;
  realmLevel: number;
  realmName: string;
  innerArtName: string;
  innerLayer: number;
  isJianghuInnerArt: boolean;
  combatScore: number;
  righteousPoints: number;
  infamyPoints: number;
  wealthQuan: number;
  wealthDisplay: string;
  artifactCount: number;
  signatureArtifact: string;
  sectRank: number | null; // 1..10 or null
  risingEligible: boolean;
  risingEligibilityNote: string;
  risingRank: number | null; // 1..25 or null
  grandmasterRank: number | null; // 1..15 or null
  righteousRank: number | null;
  infamyRank: number | null;
  wealthRank: number | null;
}

function foldVi(input: string): string {
  return String(input || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getRealmByLevel(level: number): WuxiaRealmTier {
  return getMasterRealmByLevel(level);
}

export function resolveRealmLevelFromText(
  realmText?: string,
  innerLayer?: number,
  innerArtName?: string,
  factionHint?: string,
): WuxiaRealmTier {
  const layer = typeof innerLayer === 'number' && innerLayer > 0 ? innerLayer : 0;
  const matchedSpec =
    matchWuxiaInnerArtSpec(innerArtName, factionHint) ||
    matchWuxiaInnerArtSpec(realmText, factionHint);
  const specTier =
    matchedSpec && layer > 0
      ? getMasterRealmTierForInnerArt(matchedSpec, layer, factionHint)
      : null;

  let textTier: WuxiaRealmTier | null = null;
  const folded = foldVi(realmText || '');
  if (folded) {
    for (let i = WUXIA_25_REALMS.length - 1; i >= 0; i--) {
      const r = WUXIA_25_REALMS[i];
      if (r.aliases.some((al) => folded.includes(al))) {
        textTier = r;
        break;
      }
    }
    if (!textTier) {
      // Common wuxia prose realm aliases
      if (/tuyet dinh|dai tong su|vo lam minh chu/.test(folded)) textTier = WUXIA_25_REALMS[16];
      else if (/tong su|nhat luu dinh/.test(folded)) textTier = WUXIA_25_REALMS[14];
      else if (/nhat luu|cao thu/.test(folded)) textTier = WUXIA_25_REALMS[9];
      else if (/nhi luu/.test(folded)) textTier = WUXIA_25_REALMS[5];
      else if (/tam luu|hau thien/.test(folded)) textTier = WUXIA_25_REALMS[2];
    }
  }

  if (specTier) {
    return specTier;
  }

  if (textTier) return textTier;

  const fallbackLayer = layer > 0 ? layer : 1;
  for (let i = WUXIA_25_REALMS.length - 1; i >= 0; i--) {
    if (fallbackLayer >= WUXIA_25_REALMS[i].minLayer) {
      return WUXIA_25_REALMS[i];
    }
  }
  return WUXIA_25_REALMS[0];
}

function resolveNpcRealmTier(
  name: string,
  baseRealmLevel: number,
  innerArt: string,
  innerLayer: number,
  factionHint?: string,
  roleNote?: string,
  isSupremeLegend = false,
): {
  innerArt: string;
  innerLayer: number;
  tier: WuxiaRealmTier;
  matchedSpec: WuxiaInnerArtSpec | null;
} {
  const audited = auditWuxiaNpcMartialProfile({
    name,
    faction: factionHint,
    innerArt,
    innerLayer,
    realmLevel: baseRealmLevel,
    roleNote,
    isSupremeLegend,
  });
  return {
    innerArt: audited.innerArt,
    innerLayer: audited.innerLayer,
    tier: getRealmByLevel(audited.realmLevel),
    matchedSpec: audited.matchedSpec,
  };
}

function computeCombatScore(
  realmLevel: number,
  innerLayer: number,
  matchedSpec: WuxiaInnerArtSpec | null = null,
): number {
  const scoringLayer =
    matchedSpec && innerLayer > 0 && innerLayer <= matchedSpec.maxLayer
      ? getEquivalentStandardLayerForArt(matchedSpec, innerLayer)
      : Math.min(99, Math.max(0, innerLayer));
  return Math.round(realmLevel * 10000 + scoringLayer * 10);
}

// ============================================================================
// 1. MÔN PHÁI BẢNG — 19 Môn Phái & Thế Lực Lớn (Top 10 nội bộ từng phái)
// ============================================================================

export const WUXIA_SECT_BOARDS: WuxiaSectConfig[] = [
  {
    id: 'thieu-lam',
    name: 'Thiếu Lâm Tự',
    shortName: 'Thiếu Lâm',
    alignment: 'Chính Phái',
    aliases: ['thieu lam', 'thieu lam tu', 'tung son thieu lam'],
    topTitles: ['Chưởng Môn Chân Truyền · Thiếu Lâm', 'Thủ Tọa La Hán Đường', 'Thiếu Lâm Đại Sư Huynh'],
    eliteTitle: 'Tinh Anh Nội Môn · Thiếu Lâm',
    stewardTitle: 'Chấp Sự Võ Tăng · Thiếu Lâm',
    roster: [
      { name: 'Huyền Từ Phương Trượng', realmLevel: 18, innerArt: 'Dịch Cân Kinh', innerLayer: 58 },
      { name: 'Huyền Nạn Thủ Tọa', realmLevel: 16, innerArt: 'Tẩy Tủy Kinh', innerLayer: 48 },
      { name: 'Hư Trúc', realmLevel: 15, innerArt: 'Tiểu Vô Tướng Công', innerLayer: 43 },
      { name: 'Không Kiến Thần Tăng', realmLevel: 14, innerArt: 'Kim Cang Bất Hoại', innerLayer: 38 },
      { name: 'Không Văn Đại Sư', realmLevel: 12, innerArt: 'La Hán Phục Ma Công', innerLayer: 33 },
      { name: 'Tuệ Minh Võ Tăng', realmLevel: 9, innerArt: 'Thiền Định Tâm Pháp', innerLayer: 28 },
      { name: 'Tuệ Luân', realmLevel: 7, innerArt: 'Nhị Chỉ Thiền Công', innerLayer: 24 },
      { name: 'Giác Viễn', realmLevel: 6, innerArt: 'La Hán Phục Ma Công', innerLayer: 21 },
      { name: 'Tịnh Không', realmLevel: 4, innerArt: 'Thiếu Lâm Nội Công Nhị Giai', innerLayer: 16 },
      { name: 'Tịnh Trần', realmLevel: 3, innerArt: 'Thiền Định Tâm Pháp', innerLayer: 12 },
    ],
  },
  {
    id: 'vo-dang',
    name: 'Võ Đang Phái',
    shortName: 'Võ Đang',
    alignment: 'Chính Phái',
    aliases: ['vo dang', 'vo dang phai', 'vo dang son'],
    topTitles: ['Chưởng Môn Chân Truyền · Võ Đang', 'Thủ Tọa Tử Tiêu Cung', 'Võ Đang Đại Sư Huynh'],
    eliteTitle: 'Tinh Anh Nội Môn · Võ Đang',
    stewardTitle: 'Kiếm Chấp Sự · Võ Đang',
    roster: [
      { name: 'Tống Viễn Kiều', realmLevel: 16, innerArt: 'Thuần Dương Vô Cực Công', innerLayer: 47 },
      { name: 'Du Liên Châu', realmLevel: 16, innerArt: 'Thái Cực Thần Công', innerLayer: 46 },
      { name: 'Trương Tùng Khê', realmLevel: 14, innerArt: 'Nội Đan Thuật', innerLayer: 37 },
      { name: 'Ân Lê Đình', realmLevel: 12, innerArt: 'Thượng Thanh Vô Cực', innerLayer: 33 },
      { name: 'Mạc Thanh Cốc', realmLevel: 11, innerArt: 'Lưỡng Nghi Hộ Tâm Công', innerLayer: 31 },
      { name: 'Tống Thanh Thư', realmLevel: 9, innerArt: 'Thuần Dương Vô Cực Công', innerLayer: 27 },
      { name: 'Thanh Phong Đạo Nhân', realmLevel: 7, innerArt: 'Lưỡng Nghi Hộ Tâm Công', innerLayer: 23 },
      { name: 'Minh Nguyệt Kiếm Sĩ', realmLevel: 6, innerArt: 'Nội Đan Thuật', innerLayer: 20 },
      { name: 'Huyền Thanh Tử', realmLevel: 4, innerArt: 'Võ Đang Tâm Pháp', innerLayer: 16 },
      { name: 'Tử Hà Đạo Đồng', realmLevel: 3, innerArt: 'Võ Đang Tâm Pháp', innerLayer: 12 },
    ],
  },
  {
    id: 'nga-mi',
    name: 'Nga Mi Phái',
    shortName: 'Nga Mi',
    alignment: 'Chính Phái',
    aliases: ['nga mi', 'nga my', 'nga mi phai'],
    topTitles: ['Chưởng Môn Chân Truyền · Nga Mi', 'Thủ Tọa Kim Đỉnh', 'Nga Mi Đại Sư Tỷ'],
    eliteTitle: 'Tinh Anh Nội Môn · Nga Mi',
    stewardTitle: 'Chấp Sự Kim Đỉnh · Nga Mi',
    roster: [
      { name: 'Diệt Tuyệt Sư Thái', realmLevel: 16, innerArt: 'Nga Mi Cửu Dương Công', innerLayer: 46 },
      { name: 'Chu Chỉ Nhược', realmLevel: 14, innerArt: 'Băng Tâm Quyết · Cửu Âm', innerLayer: 38 },
      { name: 'Quách Tương (Ảnh Tượng)', realmLevel: 15, innerArt: 'Nga Mi Cửu Dương Công', innerLayer: 41 },
      { name: 'Kỷ Hiểu Phù', realmLevel: 11, innerArt: 'Ngũ Phù Kinh', innerLayer: 31 },
      { name: 'Đinh Mẫn Quân', realmLevel: 10, innerArt: 'Phi Huyền Công', innerLayer: 29 },
      { name: 'Bối Cẩm Nghi', realmLevel: 8, innerArt: 'Băng Tâm Quyết', innerLayer: 25 },
      { name: 'Tĩnh Huyền Sư Tỷ', realmLevel: 7, innerArt: 'Ngũ Phù Kinh', innerLayer: 23 },
      { name: 'Tô Mộng Thanh', realmLevel: 5, innerArt: 'Khí Trang Công', innerLayer: 19 },
      { name: 'Liễu Như Yên', realmLevel: 4, innerArt: 'Khí Trang Công', innerLayer: 16 },
      { name: 'Thanh Liên Ni Cô', realmLevel: 3, innerArt: 'Nga Mi Tâm Pháp', innerLayer: 12 },
    ],
  },
  {
    id: 'cai-bang',
    name: 'Cái Bang',
    shortName: 'Cái Bang',
    alignment: 'Chính Phái',
    aliases: ['cai bang', 'thien ha de nhat bang'],
    topTitles: ['Chưởng Bổng Chân Truyền · Cái Bang', 'Cửu Đại Trưởng Lão', 'Cái Bang Đại Sư Huynh'],
    eliteTitle: 'Tinh Anh Bát Đại · Cái Bang',
    stewardTitle: 'Chấp Sự Phân Đà · Cái Bang',
    roster: [
      { name: 'Kiều Phong (Thiếu Bang Chủ)', realmLevel: 17, innerArt: 'Hàng Long Nội Kình', innerLayer: 52 },
      { name: 'Sử Hỏa Long', realmLevel: 15, innerArt: 'Hỗn Thiên Công', innerLayer: 42 },
      { name: 'Bạch Thế Kính', realmLevel: 13, innerArt: 'Tiêu Dao Tâm Kinh', innerLayer: 35 },
      { name: 'Trần Hữu Lượng', realmLevel: 11, innerArt: 'Ngọc Dương Thần Công', innerLayer: 31 },
      { name: 'Ngô Trường Phong', realmLevel: 10, innerArt: 'Hỗn Thiên Công', innerLayer: 30 },
      { name: 'Hề Sơn Hành', realmLevel: 9, innerArt: 'Tiêu Dao Tâm Kinh', innerLayer: 27 },
      { name: 'Lỗ Hữu Cước', realmLevel: 8, innerArt: 'Hàng Long Thập Bát Khí', innerLayer: 25 },
      { name: 'Tống Chấp Sự', realmLevel: 6, innerArt: 'Tiêu Dao Tâm Kinh', innerLayer: 21 },
      { name: 'Trần Lục Đại', realmLevel: 4, innerArt: 'Cái Bang Nhập Môn Khí', innerLayer: 16 },
      { name: 'Tiểu Ngũ Đà Chủ', realmLevel: 3, innerArt: 'Cái Bang Nhập Môn Khí', innerLayer: 12 },
    ],
  },
  {
    id: 'duong-mon',
    name: 'Đường Môn (Thục Trung)',
    shortName: 'Đường Môn',
    alignment: 'Trung Lập',
    aliases: ['duong mon', 'duong gia bao', 'thuc trung duong mon'],
    topTitles: ['Thiếu Chủ Đường Gia Bảo', 'Thủ Tọa Ám Khí Đường', 'Đường Môn Chân Truyền'],
    eliteTitle: 'Tinh Anh Nội Bảo · Đường Môn',
    stewardTitle: 'Chấp Sự Cơ Quan · Đường Môn',
    roster: [
      { name: 'Đường Thiên Hành', realmLevel: 16, innerArt: 'Lục Hợp Kinh', innerLayer: 47 },
      { name: 'Đường Vô Song', realmLevel: 13, innerArt: 'Ngũ Độc Kỳ Kinh', innerLayer: 35 },
      { name: 'Đường Lão Thái Hậu Nhân', realmLevel: 12, innerArt: 'Thất Tuyệt Kinh', innerLayer: 33 },
      { name: 'Đường Bất Nhiễm', realmLevel: 10, innerArt: 'Lục Hợp Kinh', innerLayer: 30 },
      { name: 'Đường Mạn Đà', realmLevel: 9, innerArt: 'Băng Tằm Độc Kinh', innerLayer: 27 },
      { name: 'Đường Cửu Ưng', realmLevel: 8, innerArt: 'Thất Tuyệt Kinh', innerLayer: 25 },
      { name: 'Đường Tiểu Bạch', realmLevel: 6, innerArt: 'Ám Ảnh Tâm Quyết', innerLayer: 21 },
      { name: 'Đường Thanh Phong', realmLevel: 5, innerArt: 'Lục Hợp Kinh', innerLayer: 18 },
      { name: 'Đường Khởi Minh', realmLevel: 4, innerArt: 'Đường Gia Nội Công', innerLayer: 15 },
      { name: 'Đường Lăng', realmLevel: 3, innerArt: 'Đường Gia Nội Công', innerLayer: 11 },
    ],
  },
  {
    id: 'quan-tu-duong',
    name: 'Quân Tử Đường',
    shortName: 'Quân Tử Đường',
    alignment: 'Trung Lập',
    aliases: ['quan tu duong', 'quan tu'],
    topTitles: ['Chưởng Môn Chân Truyền · Quân Tử', 'Thủ Tọa Tiêu Tương Các', 'Quân Tử Đại Sư Huynh'],
    eliteTitle: 'Tinh Anh Văn Võ · Quân Tử',
    stewardTitle: 'Chấp Sự Nhã Các · Quân Tử',
    roster: [
      { name: 'Tiêu Biệt Tình', realmLevel: 16, innerArt: 'Minh Ngọc Công · Vong Tình', innerLayer: 46 },
      { name: 'Thạch Nghiễn Băng', realmLevel: 14, innerArt: 'Lạc Anh Tâm Pháp', innerLayer: 37 },
      { name: 'Tô Mặc Ly', realmLevel: 12, innerArt: 'Tiêu Tương Cầm Quyết', innerLayer: 33 },
      { name: 'Cố Trường Phong', realmLevel: 10, innerArt: 'Thông Tuệ Công', innerLayer: 29 },
      { name: 'Liễu Tương Tư', realmLevel: 9, innerArt: 'Lạc Anh Tâm Pháp', innerLayer: 27 },
      { name: 'Tạ Vân Khanh', realmLevel: 8, innerArt: 'Minh Ngọc Sơ Thiên', innerLayer: 25 },
      { name: 'Thẩm Nghiễn Chi', realmLevel: 6, innerArt: 'Thông Tuệ Công', innerLayer: 21 },
      { name: 'Hạ Lan Quân', realmLevel: 5, innerArt: 'Tiêu Tương Cầm Quyết', innerLayer: 18 },
      { name: 'Lâm Sở Sinh', realmLevel: 4, innerArt: 'Quân Tử Tâm Pháp', innerLayer: 15 },
      { name: 'Chu Văn Dật', realmLevel: 3, innerArt: 'Quân Tử Tâm Pháp', innerLayer: 11 },
    ],
  },
  {
    id: 'cam-y-ve',
    name: 'Cẩm Y Vệ (Bắc Trấn Phủ Tư)',
    shortName: 'Cẩm Y Vệ',
    alignment: 'Thế Lực',
    aliases: ['cam y ve', 'bac tran phu tu', 'tran phu tu', 'dong xuong'],
    topTitles: ['Trấn Phủ Sứ · Cẩm Y Vệ', 'Thiên Hộ Đại Nhân · Phi Ngư', 'Bách Hộ Chân Truyền · Cẩm Y'],
    eliteTitle: 'Tinh Anh Phi Ngư · Cẩm Y Vệ',
    stewardTitle: 'Chấp Sự Tổng Kỳ · Cẩm Y Vệ',
    roster: [
      { name: 'Hoàng Phủ Dao', realmLevel: 17, innerArt: 'Thất Sát Tâm Kinh', innerLayer: 51 },
      { name: 'Lục Bính Thiên Hộ', realmLevel: 15, innerArt: 'Huyết Hải Ma Công', innerLayer: 42 },
      { name: 'Tần Vô Thương', realmLevel: 13, innerArt: 'Huyền Nguyên Kinh', innerLayer: 35 },
      { name: 'Thẩm Luyện', realmLevel: 11, innerArt: 'Thất Sát Tâm Kinh', innerLayer: 31 },
      { name: 'Lư Kiếm Tinh', realmLevel: 10, innerArt: 'Phi Ngư Nội Kình', innerLayer: 29 },
      { name: 'Cận Nhất Xuyên', realmLevel: 9, innerArt: 'Đinh Tu Đao Quyết', innerLayer: 27 },
      { name: 'Triệu Thiên Hùng', realmLevel: 7, innerArt: 'Huyền Nguyên Kinh', innerLayer: 23 },
      { name: 'Tạ Thiết Ưng', realmLevel: 6, innerArt: 'Phi Ngư Nội Kình', innerLayer: 20 },
      { name: 'Ngụy Tiểu Kỳ', realmLevel: 4, innerArt: 'Cẩm Y Tâm Pháp', innerLayer: 16 },
      { name: 'Trần Hiệu Úy', realmLevel: 3, innerArt: 'Cẩm Y Tâm Pháp', innerLayer: 12 },
    ],
  },
  {
    id: 'cuc-lac-coc',
    name: 'Cực Lạc Cốc',
    shortName: 'Cực Lạc Cốc',
    alignment: 'Tà Phái',
    aliases: ['cuc lac coc', 'cuc lac'],
    topTitles: ['Cốc Chủ Chân Truyền · Cực Lạc', 'Quỷ Vương Thủ Tọa', 'Tả Hữu Hộ Pháp · Cực Lạc'],
    eliteTitle: 'Tinh Anh Ma Cốc · Cực Lạc',
    stewardTitle: 'Chấp Sự Huyết Đường · Cực Lạc',
    roster: [
      { name: 'Đơn Thiên Tà', realmLevel: 17, innerArt: 'Thiên Ma Bát Âm Tâm Pháp', innerLayer: 49, note: 'Cốc chủ ma đạo · Khống chế sát thủ' },
      { name: 'U Minh Quỷ Sứ', realmLevel: 14, innerArt: 'Quỷ Vương Bí Quyết', innerLayer: 40, note: 'Thủ tọa Quỷ Đường · Nội công âm hàn' },
      { name: 'Bạch Cốt Phu Nhân', realmLevel: 11, innerArt: 'Hợp Hoan Quyết', innerLayer: 34, note: 'Trưởng lão Cực Lạc Cốc · Thủ đoạn tàn độc' },
      { name: 'Huyết Ảnh Ma Đao', realmLevel: 10, innerArt: 'Hợp Hoan Quyết', innerLayer: 31 },
      { name: 'Lệ Vô Tâm', realmLevel: 8, innerArt: 'Thiếu Dương Thần Công', innerLayer: 28 },
      { name: 'Mị Nương Tử', realmLevel: 7, innerArt: 'Thiếu Dương Thần Công', innerLayer: 24 },
      { name: 'Độc Lang Quân', realmLevel: 6, innerArt: 'Song Tu Quyết', innerLayer: 26 },
      { name: 'Giang Vạn Độc', realmLevel: 5, innerArt: 'Thiếu Dương Thần Công', innerLayer: 14, note: 'Đệ tử ngoại môn Cực Lạc Cốc · Độc thủ âm hiểm' },
      { name: 'Hắc Phong Sát', realmLevel: 4, innerArt: 'Song Tu Quyết', innerLayer: 18 },
      { name: 'Tử Y Đệ Tử', realmLevel: 3, innerArt: 'Song Tu Quyết', innerLayer: 12 },
    ],
  },
  {
    id: 'co-mo',
    name: 'Cổ Mộ Phái (Chung Nam Sơn)',
    shortName: 'Cổ Mộ Phái',
    alignment: 'Trung Lập',
    aliases: ['co mo', 'co mo phai', 'hoat tu nhan mo'],
    topTitles: ['Chưởng Môn Chân Truyền · Cổ Mộ', 'Ngọc Nữ Truyền Nhân', 'Cổ Mộ Đại Sư Tỷ'],
    eliteTitle: 'Tinh Anh Chung Nam · Cổ Mộ',
    stewardTitle: 'Thủ Mộ Đệ Tử · Cổ Mộ',
    roster: [
      { name: 'Dương Quá', realmLevel: 17, innerArt: 'Ngọc Nữ Tâm Kinh · Cửu Âm', innerLayer: 52 },
      { name: 'Tiểu Long Nữ', realmLevel: 16, innerArt: 'Ngọc Nữ Tâm Kinh', innerLayer: 48 },
      { name: 'Hoàng Sam Nữ Tử', realmLevel: 17, innerArt: 'Cửu Âm Chân Kinh (Cổ Mộ)', innerLayer: 53 },
      { name: 'Lý Mạc Sầu', realmLevel: 13, innerArt: 'Ngũ Độc Thần Chưởng · Băng Phách', innerLayer: 35 },
      { name: 'Hồng Lăng Ba', realmLevel: 9, innerArt: 'Ngọc Nữ Sơ Thiên', innerLayer: 27 },
      { name: 'Lục Vô Song', realmLevel: 8, innerArt: 'Ngọc Nữ Sơ Thiên', innerLayer: 25 },
      { name: 'Lâm Triều Anh Truyền Ảnh', realmLevel: 7, innerArt: 'Hàn Ngọc Sàng Tâm Pháp', innerLayer: 23 },
      { name: 'Tôn Bà Bà Hậu Nhân', realmLevel: 6, innerArt: 'Hàn Ngọc Sàng Tâm Pháp', innerLayer: 20 },
      { name: 'Thanh Y Thủ Mộ', realmLevel: 4, innerArt: 'Cổ Mộ Nhập Môn Khí', innerLayer: 16 },
      { name: 'Bạch Hạc Đồng Tử', realmLevel: 3, innerArt: 'Cổ Mộ Nhập Môn Khí', innerLayer: 11 },
    ],
  },
  {
    id: 'minh-giao',
    name: 'Minh Giáo (Quang Minh Đỉnh)',
    shortName: 'Minh Giáo',
    alignment: 'Thế Lực',
    aliases: ['minh giao', 'quang minh dinh', 'ma giao'],
    topTitles: ['Quang Minh Tả Hữu Sứ', 'Hộ Giáo Pháp Vương', 'Minh Giáo Chân Truyền'],
    eliteTitle: 'Tinh Anh Thánh Hỏa · Minh Giáo',
    stewardTitle: 'Chấp Sự Ngũ Kỳ · Minh Giáo',
    roster: [
      { name: 'Trương Vô Kỵ', realmLevel: 18, innerArt: 'Cửu Dương Thần Công · Càn Khôn', innerLayer: 56 },
      { name: 'Dương Tiêu', realmLevel: 16, innerArt: 'Càn Khôn Đại Na Di', innerLayer: 46 },
      { name: 'Phạm Dao', realmLevel: 15, innerArt: 'Thánh Hỏa Lệnh Tâm Pháp', innerLayer: 43 },
      { name: 'Ân Thiên Chính', realmLevel: 15, innerArt: 'Ưng Trảo Cầm Nã Kình', innerLayer: 42 },
      { name: 'Tạ Tốn', realmLevel: 15, innerArt: 'Thất Thương Nội Kình', innerLayer: 41 },
      { name: 'Vi Nhất Tiếu', realmLevel: 14, innerArt: 'Hàn Băng Miên Chưởng', innerLayer: 37 },
      { name: 'Dương Bất Hối', realmLevel: 9, innerArt: 'Quang Minh Tâm Pháp', innerLayer: 27 },
      { name: 'Ân Ly', realmLevel: 8, innerArt: 'Thiên Chu Vạn Độc Thủ', innerLayer: 25 },
      { name: 'Nhuệ Kim Kỳ Chưởng Kỳ', realmLevel: 6, innerArt: 'Thánh Hỏa Nội Kình', innerLayer: 21 },
      { name: 'Liệt Hỏa Kỳ Chấp Sự', realmLevel: 4, innerArt: 'Thánh Hỏa Nội Kình', innerLayer: 15 },
    ],
  },
  {
    id: 'thien-son',
    name: 'Thiên Sơn (Linh Thứu Cung)',
    shortName: 'Thiên Sơn',
    alignment: 'Trung Lập',
    aliases: ['thien son', 'linh thuu cung', 'phieu mieu phong'],
    topTitles: ['Chưởng Môn Chân Truyền · Thiên Sơn', 'Thủ Tọa Linh Thứu Cung', 'Thiên Sơn Đại Sư Tỷ'],
    eliteTitle: 'Tinh Anh Cửu Thiên · Thiên Sơn',
    stewardTitle: 'Chấp Sự Bộ Chúng · Thiên Sơn',
    roster: [
      { name: 'Hư Trúc (Cung Chủ)', realmLevel: 18, innerArt: 'Bắc Minh Thần Công · Bát Hoang', innerLayer: 57 },
      { name: 'Mai Kiếm', realmLevel: 12, innerArt: 'Bát Hoang Lục Hợp Công', innerLayer: 33 },
      { name: 'Lan Kiếm', realmLevel: 12, innerArt: 'Bát Hoang Lục Hợp Công', innerLayer: 32 },
      { name: 'Trúc Kiếm', realmLevel: 11, innerArt: 'Thiên Sơn Lục Dương Chưởng', innerLayer: 31 },
      { name: 'Cúc Kiếm', realmLevel: 11, innerArt: 'Thiên Sơn Chiết Mai Thủ', innerLayer: 31 },
      { name: 'Dư Bà Bà', realmLevel: 10, innerArt: 'Thiên Sơn Nội Kình', innerLayer: 29 },
      { name: 'Thạch Tẩu', realmLevel: 9, innerArt: 'Thiên Sơn Nội Kình', innerLayer: 27 },
      { name: 'Hạo Thiên Bộ Thủ Lĩnh', realmLevel: 7, innerArt: 'Linh Thứu Tâm Pháp', innerLayer: 23 },
      { name: 'Dương Thiên Bộ Chấp Sự', realmLevel: 5, innerArt: 'Linh Thứu Tâm Pháp', innerLayer: 18 },
      { name: 'Xích Thiên Bộ Đệ Tử', realmLevel: 3, innerArt: 'Linh Thứu Tâm Pháp', innerLayer: 13 },
    ],
  },
  {
    id: 'hoa-son',
    name: 'Hoa Sơn Phái',
    shortName: 'Hoa Sơn',
    alignment: 'Chính Phái',
    aliases: ['hoa son', 'hoa son phai'],
    topTitles: ['Hoa Sơn Chân Truyền', 'Thủ Tọa Ngọc Nữ Phong', 'Hoa Sơn Đại Sư Huynh'],
    eliteTitle: 'Tinh Anh Kiếm Các · Hoa Sơn',
    stewardTitle: 'Chấp Sự Khí Tông · Hoa Sơn',
    roster: [
      { name: 'Lệnh Hồ Xung', realmLevel: 16, innerArt: 'Dịch Cân Kinh · Độc Cô Cửu Kiếm', innerLayer: 47 },
      { name: 'Nhạc Bất Quần', realmLevel: 15, innerArt: 'Tử Hà Thần Công', innerLayer: 43 },
      { name: 'Ninh Trung Tắc', realmLevel: 13, innerArt: 'Tử Hà Thần Công', innerLayer: 35 },
      { name: 'Phong Bất Bình', realmLevel: 13, innerArt: 'Kiếm Tông Cuồng Phong Kình', innerLayer: 34 },
      { name: 'Thành Bất Ưu', realmLevel: 11, innerArt: 'Hoa Sơn Kiếm Khí', innerLayer: 31 },
      { name: 'Lao Đức Nặc', realmLevel: 9, innerArt: 'Hỗn Nguyên Công', innerLayer: 28 },
      { name: 'Lâm Bình Chi', realmLevel: 9, innerArt: 'Tịch Tà Kiếm Ý', innerLayer: 27 },
      { name: 'Nhạc Linh San', realmLevel: 7, innerArt: 'Hỗn Nguyên Công', innerLayer: 23 },
      { name: 'Lục Đại Hữu', realmLevel: 5, innerArt: 'Hoa Sơn Tâm Pháp', innerLayer: 18 },
      { name: 'Lương Phát', realmLevel: 4, innerArt: 'Hoa Sơn Tâm Pháp', innerLayer: 15 },
    ],
  },
  {
    id: 'ngu-tien-giao',
    name: 'Ngũ Tiên Giáo (Ngũ Độc)',
    shortName: 'Ngũ Tiên Giáo',
    alignment: 'Tà Phái',
    aliases: ['ngu tien giao', 'ngu doc giao', 'ngu tien', 'ngu doc'],
    topTitles: ['Thánh Nữ Chân Truyền · Ngũ Tiên', 'Đại Hộ Pháp Ngũ Độc', 'Thủ Tọa Cổ Trì'],
    eliteTitle: 'Tinh Anh Miêu Cương · Ngũ Tiên',
    stewardTitle: 'Chấp Sự Ngũ Độc · Ngũ Tiên',
    roster: [
      { name: 'Lam Phượng Hoàng', realmLevel: 14, innerArt: 'Ngũ Tiên Cổ Kinh', innerLayer: 38 },
      { name: 'Hà Thiết Thủ', realmLevel: 14, innerArt: 'Hàm Sa Xạ Ảnh · Độc Kinh', innerLayer: 37 },
      { name: 'Tề Vân Ngao', realmLevel: 12, innerArt: 'Kim Tằm Cổ Pháp', innerLayer: 32 },
      { name: 'Sầm Kỳ Tư', realmLevel: 10, innerArt: 'Bích Xà Thần Công', innerLayer: 29 },
      { name: 'Sa Thiên Giang', realmLevel: 9, innerArt: 'Ngũ Độc Tâm Kinh', innerLayer: 27 },
      { name: 'Hồ Quế Nam', realmLevel: 8, innerArt: 'Kim Tằm Cổ Pháp', innerLayer: 25 },
      { name: 'Miêu Nhược Điệp', realmLevel: 6, innerArt: 'Ngũ Độc Tâm Kinh', innerLayer: 21 },
      { name: 'Thanh Xà Hộ Pháp', realmLevel: 5, innerArt: 'Cổ Độc Nhập Môn', innerLayer: 18 },
      { name: 'Xích Hạt Chấp Sự', realmLevel: 4, innerArt: 'Cổ Độc Nhập Môn', innerLayer: 15 },
      { name: 'Ngân Ngô Đệ Tử', realmLevel: 3, innerArt: 'Cổ Độc Nhập Môn', innerLayer: 11 },
    ],
  },
  {
    id: 'truong-phong',
    name: 'Trường Phong Tiêu Cục',
    shortName: 'Trường Phong',
    alignment: 'Chính Phái',
    aliases: ['truong phong', 'truong phong tieu cuc', 'tieu cuc'],
    topTitles: ['Thiếu Tổng Tiêu Đầu · Trường Phong', 'Thủ Tọa Hộ Tiêu', 'Trường Phong Đại Sư Huynh'],
    eliteTitle: 'Tinh Anh Tiêu Sư · Trường Phong',
    stewardTitle: 'Chấp Sự Lục Đạo · Trường Phong',
    roster: [
      { name: 'Quách Húc Tổng Tiêu Đầu', realmLevel: 14, innerArt: 'Hạo Nhiên Chính Khí', innerLayer: 38 },
      { name: 'Trình Thiết Y', realmLevel: 13, innerArt: 'Phong Lôi Nội Kình', innerLayer: 34 },
      { name: 'Thương Lục Gia', realmLevel: 11, innerArt: 'Trường Phong Tâm Quyết', innerLayer: 31 },
      { name: 'Phong Tiêu Tiêu', realmLevel: 10, innerArt: 'Liệt Phong Kình', innerLayer: 29 },
      { name: 'Yên Thất', realmLevel: 8, innerArt: 'Trường Phong Tâm Quyết', innerLayer: 25 },
      { name: 'Tần Hào Kiệt', realmLevel: 7, innerArt: 'Bát Quái Hộ Tiêu Khí', innerLayer: 23 },
      { name: 'Lục Đại Tiêu Sư', realmLevel: 6, innerArt: 'Bát Quái Hộ Tiêu Khí', innerLayer: 20 },
      { name: 'Triệu Hổ', realmLevel: 5, innerArt: 'Trường Phong Nội Công', innerLayer: 18 },
      { name: 'Trần Tiêu Đầu', realmLevel: 4, innerArt: 'Trường Phong Nội Công', innerLayer: 15 },
      { name: 'Tiểu Phong Tiêu Sư', realmLevel: 3, innerArt: 'Trường Phong Nội Công', innerLayer: 11 },
    ],
  },
  {
    id: 'di-hoa-cung',
    name: 'Di Hoa Cung',
    shortName: 'Di Hoa Cung',
    alignment: 'Trung Lập',
    aliases: ['di hoa cung', 'di hoa'],
    topTitles: ['Cung Chủ Chân Truyền · Di Hoa', 'Thiếu Cung Chủ Di Hoa', 'Di Hoa Đại Sư Tỷ'],
    eliteTitle: 'Tinh Anh Hoa Cung · Di Hoa',
    stewardTitle: 'Chấp Sự Ngọc Điện · Di Hoa',
    roster: [
      { name: 'Yêu Nguyệt Cung Chủ', realmLevel: 20, innerArt: 'Minh Ngọc Thần Công', innerLayer: 79 },
      { name: 'Liên Tinh Nhị Cung Chủ', realmLevel: 16, innerArt: 'Minh Ngọc Thần Công', innerLayer: 66 },
      { name: 'Hoa Vô Khuyết', realmLevel: 10, innerArt: 'Minh Ngọc Thần Công', innerLayer: 36 },
      { name: 'Hoa Nguyệt Nô', realmLevel: 9, innerArt: 'Minh Ngọc Thần Công', innerLayer: 31 },
      { name: 'Hà Lộ', realmLevel: 8, innerArt: 'Minh Ngọc Thần Công', innerLayer: 27 },
      { name: 'Mộng Điệp Sư Tỷ', realmLevel: 7, innerArt: 'Minh Ngọc Thần Công', innerLayer: 24 },
      { name: 'Lãnh Sương', realmLevel: 6, innerArt: 'Minh Ngọc Thần Công', innerLayer: 19 },
      { name: 'Tử Yên', realmLevel: 5, innerArt: 'Minh Ngọc Thần Công', innerLayer: 14 },
      { name: 'Thanh Lan', realmLevel: 4, innerArt: 'Minh Ngọc Thần Công', innerLayer: 9 },
      { name: 'Bạch Lộ', realmLevel: 3, innerArt: 'Minh Ngọc Thần Công', innerLayer: 6 },
    ],
  },
  {
    id: 'vo-can-mon',
    name: 'Vô Căn Môn',
    shortName: 'Vô Căn Môn',
    alignment: 'Tà Phái',
    aliases: ['vo can mon', 'vo can'],
    topTitles: ['Chưởng Ấn Chân Truyền · Vô Căn', 'Đại Hộ Pháp Vô Căn', 'Thủ Tọa Tịch Tà'],
    eliteTitle: 'Tinh Anh Nội Môn · Vô Căn',
    stewardTitle: 'Chấp Sự Ám Ti · Vô Căn',
    roster: [
      { name: 'Hồng An Thông Ảnh Sứ', realmLevel: 15, innerArt: 'Quỳ Hoa Tâm Pháp', innerLayer: 60 },
      { name: 'Vũ Hóa Điền Hậu Nhân', realmLevel: 13, innerArt: 'Quỳ Hoa Tâm Pháp', innerLayer: 52 },
      { name: 'Lục Công Công', realmLevel: 11, innerArt: 'Quỳ Hoa Tâm Pháp', innerLayer: 42 },
      { name: 'Tào Chính Thuần Đệ Tử', realmLevel: 10, innerArt: 'Quỳ Hoa Tâm Pháp', innerLayer: 36 },
      { name: 'Bạch Liên Ám Sứ', realmLevel: 8, innerArt: 'Quỳ Hoa Tâm Pháp', innerLayer: 27 },
      { name: 'Chu Tước Ti Thủ', realmLevel: 7, innerArt: 'Quỳ Hoa Tâm Pháp', innerLayer: 23 },
      { name: 'Âm Phong Chấp Sự', realmLevel: 6, innerArt: 'Quỳ Hoa Tâm Pháp', innerLayer: 18 },
      { name: 'Hàn Châm Tử', realmLevel: 5, innerArt: 'Quỳ Hoa Tâm Pháp', innerLayer: 13 },
      { name: 'Tiểu Phúc Tử', realmLevel: 4, innerArt: 'Quỳ Hoa Tâm Pháp', innerLayer: 8 },
      { name: 'Ám Ti Đệ Tử', realmLevel: 3, innerArt: 'Quỳ Hoa Tâm Pháp', innerLayer: 6 },
    ],
  },
  {
    id: 'van-thu-son-trang',
    name: 'Vạn Thú Sơn Trang',
    shortName: 'Vạn Thú Sơn Trang',
    alignment: 'Trung Lập',
    aliases: ['van thu son trang', 'van thu'],
    topTitles: ['Thiếu Trang Chủ Vạn Thú', 'Ngự Thú Chân Truyền', 'Thủ Tọa Linh Thú Đường'],
    eliteTitle: 'Tinh Anh Nội Trang · Vạn Thú',
    stewardTitle: 'Chấp Sự Thuần Thú · Vạn Thú',
    roster: [
      { name: 'Sử Bá Uy', realmLevel: 12, innerArt: 'Vạn Thú Tâm Kinh', innerLayer: 46 },
      { name: 'Sử Trọng Anh', realmLevel: 10, innerArt: 'Vạn Thú Tâm Kinh', innerLayer: 37 },
      { name: 'Sử Thúc Cương', realmLevel: 9, innerArt: 'Vạn Thú Tâm Kinh', innerLayer: 33 },
      { name: 'Sử Quý Cường', realmLevel: 8, innerArt: 'Vạn Thú Tâm Kinh', innerLayer: 28 },
      { name: 'Sử Mạnh Tiệp', realmLevel: 7, innerArt: 'Vạn Thú Tâm Kinh', innerLayer: 24 },
      { name: 'Hổ Khiếu Chấp Sự', realmLevel: 6, innerArt: 'Vạn Thú Tâm Kinh', innerLayer: 19 },
      { name: 'Ưng Trảo Đệ Tử', realmLevel: 5, innerArt: 'Vạn Thú Tâm Kinh', innerLayer: 14 },
      { name: 'Lục Lang Sứ', realmLevel: 4, innerArt: 'Vạn Thú Tâm Kinh', innerLayer: 9 },
      { name: 'Bạch Báo Đường Chủ', realmLevel: 3, innerArt: 'Vạn Thú Tâm Kinh', innerLayer: 6 },
      { name: 'Tiểu Mục Đồng', realmLevel: 2, innerArt: 'Vạn Thú Tâm Kinh', innerLayer: 4 },
    ],
  },
  {
    id: 'kim-cham-tham-gia',
    name: 'Kim Châm Thẩm Gia',
    shortName: 'Kim Châm Thẩm Gia',
    alignment: 'Chính Phái',
    aliases: ['kim cham tham gia', 'tham gia', 'kim cham'],
    topTitles: ['Thiếu Gia Chủ Thẩm Gia', 'Kim Châm Chân Truyền', 'Thủ Tọa Y Võ Đường'],
    eliteTitle: 'Tinh Anh Thẩm Phủ · Kim Châm',
    stewardTitle: 'Chấp Sự Dược Đường · Thẩm Gia',
    roster: [
      { name: 'Thẩm Nhược Lan', realmLevel: 10, innerArt: 'Tam Dương Huyền Công', innerLayer: 36 },
      { name: 'Thẩm Thiên Hành', realmLevel: 9, innerArt: 'Tam Dương Huyền Công', innerLayer: 32 },
      { name: 'Thẩm Vô Bệnh', realmLevel: 8, innerArt: 'Tam Dương Huyền Công', innerLayer: 28 },
      { name: 'Thẩm Bích Liên', realmLevel: 7, innerArt: 'Tam Dương Huyền Công', innerLayer: 24 },
      { name: 'Thẩm Yến Nhi', realmLevel: 7, innerArt: 'Tam Dương Huyền Công', innerLayer: 21 },
      { name: 'Thẩm Thanh Tùng', realmLevel: 6, innerArt: 'Tam Dương Huyền Công', innerLayer: 18 },
      { name: 'Thẩm Minh Viễn', realmLevel: 6, innerArt: 'Tam Dương Huyền Công', innerLayer: 16 },
      { name: 'Thẩm Hoài An', realmLevel: 5, innerArt: 'Tam Dương Huyền Công', innerLayer: 13 },
      { name: 'Thẩm Tiểu Huyên', realmLevel: 4, innerArt: 'Tam Dương Huyền Công', innerLayer: 8 },
      { name: 'Thẩm Dược Đồng', realmLevel: 3, innerArt: 'Tam Dương Huyền Công', innerLayer: 5 },
    ],
  },
  {
    id: 'nhat-nguyet',
    name: 'Nhật Nguyệt Thần Giáo (Hắc Mộc Nhai)',
    shortName: 'Nhật Nguyệt',
    alignment: 'Tà Phái',
    aliases: ['nhat nguyet', 'nhat nguyet than giao', 'hac moc nhai'],
    topTitles: ['Thánh Cô / Quang Minh Hữu Sứ', 'Tổng Quản Hắc Mộc Nhai', 'Đường Chủ Chân Truyền'],
    eliteTitle: 'Tinh Anh Thần Giáo · Hắc Mộc Nhai',
    stewardTitle: 'Chấp Sự Hương Chủ · Thần Giáo',
    roster: [
      { name: 'Nhậm Ngã Hành', realmLevel: 17, innerArt: 'Hấp Tinh Đại Pháp', innerLayer: 52 },
      { name: 'Hướng Vấn Thiên', realmLevel: 15, innerArt: 'Thiên Vương Nội Kình', innerLayer: 42 },
      { name: 'Nhậm Doanh Doanh', realmLevel: 12, innerArt: 'Thanh Tâm Phổ Thiện · Thần Giáo', innerLayer: 33 },
      { name: 'Khúc Dương', realmLevel: 12, innerArt: 'Hắc Huyết Thần Châm Kình', innerLayer: 32 },
      { name: 'Đồng Bách Hùng', realmLevel: 11, innerArt: 'Phong Lôi Đao Kình', innerLayer: 31 },
      { name: 'Thượng Quan Vân', realmLevel: 9, innerArt: 'Bạch Hổ Đường Tâm Pháp', innerLayer: 28 },
      { name: 'Tang Tam Nương', realmLevel: 8, innerArt: 'Thiên Hương Độc Kình', innerLayer: 25 },
      { name: 'Giả Bố', realmLevel: 7, innerArt: 'Thanh Long Đường Tâm Pháp', innerLayer: 23 },
      { name: 'Bào Đại Sở', realmLevel: 5, innerArt: 'Thần Giáo Nội Kình', innerLayer: 18 },
      { name: 'Tần Vĩ Bang', realmLevel: 4, innerArt: 'Thần Giáo Nội Kình', innerLayer: 15 },
    ],
  },
];

// ============================================================================
// 2. TÂN TINH BẢNG & KỲ TÀI VÕ LÂM (Top 25 Toàn Giang Hồ)
// ============================================================================

const RISING_PRODIGY_SEEDS: Array<{
  name: string;
  faction: string;
  realmLevel: number;
  innerArt: string;
  innerLayer: number;
  note: string;
}> = [
  { name: 'Trương Vô Kỵ', faction: 'Minh Giáo', realmLevel: 18, innerArt: 'Cửu Dương Thần Công', innerLayer: 56, note: 'Càn Khôn Đại Na Di · Giáo chủ trẻ tuổi' },
  { name: 'Kiều Phong (Thời Trẻ)', faction: 'Cái Bang', realmLevel: 17, innerArt: 'Túy Tiên Công', innerLayer: 49, note: 'Bắc Kiều Phong · Khí phách cái thế' },
  { name: 'Dương Quá', faction: 'Cổ Mộ Phái', realmLevel: 17, innerArt: 'Cửu Âm Chân Kinh', innerLayer: 51, note: 'Ám Nhiên Tiêu Hồn · Thần Điêu Hiệp' },
  { name: 'Hư Trúc', faction: 'Thiếu Lâm · Thiên Sơn', realmLevel: 17, innerArt: 'Bắc Minh Thần Công', innerLayer: 50, note: 'Chưởng môn Tiêu Dao & Linh Thứu Cung' },
  { name: 'Đoàn Dự', faction: 'Đại Lý Đoàn Thị', realmLevel: 16, innerArt: 'Bắc Minh Thần Công', innerLayer: 48, note: 'Lục Mạch Thần Kiếm · Lăng Ba Vi Bộ' },
  { name: 'Tiểu Long Nữ', faction: 'Cổ Mộ Phái', realmLevel: 16, innerArt: 'Ngọc Nữ Tâm Kinh', innerLayer: 66, note: 'Song Thủ Hỗ Bác · Ngọc Nữ Tố Tâm Kiếm' },
  { name: 'Lệnh Hồ Xung', faction: 'Hoa Sơn Phái', realmLevel: 16, innerArt: 'Dịch Cân Kinh', innerLayer: 46, note: 'Độc Cô Cửu Kiếm · Tiêu dao giang hồ' },
  { name: 'Quách Tương', faction: 'Nga Mi Phái', realmLevel: 15, innerArt: 'Nga Mi Cửu Dương Công', innerLayer: 61, note: 'Tiểu Đông Tà · Khai sơn Nga Mi' },
  { name: 'Mộ Dung Phục', faction: 'Cô Tô Mộ Dung', realmLevel: 15, innerArt: 'Tham Hợp Tâm Pháp', innerLayer: 60, note: 'Nam Mộ Dung · Bách gia võ học' },
  { name: 'Chu Chỉ Nhược', faction: 'Nga Mi Phái', realmLevel: 14, innerArt: 'Băng Tâm Quyết', innerLayer: 38, note: 'Cửu Âm Bạch Cốt Trảo · Chưởng môn trẻ' },
  { name: 'Đường Vô Song', faction: 'Đường Môn', realmLevel: 11, innerArt: 'Lục Hợp Kinh', innerLayer: 34, note: 'Thục Trung ám khí đệ nhất tân tinh' },
  { name: 'Hoa Vô Khuyết', faction: 'Di Hoa Cung', realmLevel: 10, innerArt: 'Minh Ngọc Thần Công', innerLayer: 36, note: 'Di Hoa Tiếp Ngọc · Phong hoa tuyệt đại' },
  { name: 'Thẩm Nhược Lan', faction: 'Kim Châm Thẩm Gia', realmLevel: 10, innerArt: 'Tam Dương Huyền Công', innerLayer: 36, note: 'Kim Châm song tuyệt · Ẩn nhẫn tinh diệu' },
  { name: 'Nhậm Doanh Doanh', faction: 'Nhật Nguyệt Thần Giáo', realmLevel: 10, innerArt: 'Thanh Tâm Phổ Thiện Chú', innerLayer: 35, note: 'Thánh Cô Hắc Mộc Nhai · Cầm kiếm song tuyệt' },
  { name: 'Triệu Mẫn', faction: 'Nhữ Dương Vương Phủ', realmLevel: 9, innerArt: 'Hỗn Nguyên Công', innerLayer: 28, note: 'Thiệu Mẫn Quận Chúa · Đa mưu túc trí' },
  { name: 'Tống Thanh Thư', faction: 'Võ Đang Phái', realmLevel: 9, innerArt: 'Thượng Thanh Vô Cực Công', innerLayer: 29, note: 'Võ Đang Ngọc Diện Mạnh Thường' },
  { name: 'Lâm Bình Chi', faction: 'Hoa Sơn Phái', realmLevel: 8, innerArt: 'Hoa Sơn Tâm Pháp', innerLayer: 27, note: 'Kiếm tốc quỷ dị · Án diệt môn Phúc Uy' },
  { name: 'Dương Bất Hối', faction: 'Minh Giáo', realmLevel: 8, innerArt: 'Quang Minh Tâm Pháp', innerLayer: 25, note: 'Ái nữ Quang Minh Tả Sứ' },
  { name: 'Ân Ly', faction: 'Ngũ Tiên · Bạch Đà', realmLevel: 7, innerArt: 'Ngũ Độc Tâm Kinh', innerLayer: 24, note: 'Độc công âm nhu sắc bén' },
  { name: 'Trình Anh', faction: 'Đào Hoa Đảo', realmLevel: 7, innerArt: 'Bích Hải Triều Sinh Khúc', innerLayer: 23, note: 'Ngọc Tiêu Kiếm Pháp · Kỳ môn bát quái' },
  { name: 'Mộc Uyển Thanh', faction: 'Đại Lý · Vô Lượng Sơn', realmLevel: 7, innerArt: 'Vô Lượng Tâm Pháp', innerLayer: 21, note: 'Hắc Mai Côi · Tụ tiễn bách phát bách trúng' },
  { name: 'Thẩm Thanh Tùng', faction: 'Kim Châm Thẩm Gia', realmLevel: 6, innerArt: 'Tam Dương Huyền Công', innerLayer: 18, note: 'Kim Châm Thẩm Gia · Y võ song tu' },
  { name: 'Lục Vô Song', faction: 'Cổ Mộ Phái', realmLevel: 6, innerArt: 'Ngọc Nữ Tâm Kinh', innerLayer: 17, note: 'Đao pháp linh hoạt · Cổ Mộ truyền thừa' },
  { name: 'Giang Vạn Độc', faction: 'Cực Lạc Cốc', realmLevel: 5, innerArt: 'Thiếu Dương Thần Công', innerLayer: 14, note: 'Đệ tử ngoại môn Cực Lạc Cốc · Thủ đoạn âm độc' },
  { name: 'Nghi Lâm', faction: 'Hằng Sơn Phái', realmLevel: 4, innerArt: 'Hằng Sơn Tâm Pháp', innerLayer: 9, note: 'Vạn Hoa Kiếm Pháp · Tâm địa thuần khiết' },
];

// ============================================================================
// 3. THIÊN HẠ CAO THỦ & VÕ LÂM MINH CHỦ BẢNG (Top 15 Đại Tông Sư)
// ============================================================================

const GRANDMASTER_SEEDS: Array<{
  name: string;
  faction: string;
  realmLevel: number;
  innerArt: string;
  innerLayer: number;
  titleGranted: string;
  note: string;
}> = [
  { name: 'Độc Cô Cầu Bại', faction: 'Ẩn Thế Kiếm Ma', realmLevel: 25, innerArt: 'Cửu Âm Chân Kinh', innerLayer: 80, titleGranted: 'Kiếm Ma Vô Địch', note: 'Tung hoành thiên hạ cầu một bại không được' },
  { name: 'Tảo Địa Tăng', faction: 'Thiếu Lâm Tàng Kinh Các', realmLevel: 25, innerArt: 'Tẩy Tủy Kinh', innerLayer: 80, titleGranted: 'Thần Tăng Tàng Kinh', note: 'Thâm tàng bất lộ · Khí tường tam xích' },
  { name: 'Trương Tam Phong', faction: 'Võ Đang Phái', realmLevel: 24, innerArt: 'Thái Cực Thần Công', innerLayer: 74, titleGranted: 'Võ Lâm Thái Đẩu', note: 'Bách tuế chân nhân · Sáng lập Thái Cực' },
  { name: 'Vương Trùng Dương', faction: 'Toàn Chân Giáo', realmLevel: 23, innerArt: 'Tiên Thiên Công', innerLayer: 85, titleGranted: 'Trung Thần Thông', note: 'Hoa Sơn Luận Kiếm thiên hạ đệ nhất' },
  { name: 'Đông Phương Bất Bại', faction: 'Nhật Nguyệt Thần Giáo', realmLevel: 23, innerArt: 'Quỳ Hoa Bảo Điển', innerLayer: 49, titleGranted: 'Nhật Xuất Đông Phương', note: 'Một kim thêu địch tứ đại cao thủ' },
  { name: 'Tiêu Dao Tử', faction: 'Tiêu Dao Phái', realmLevel: 22, innerArt: 'Bắc Minh Thần Công', innerLayer: 69, titleGranted: 'Tiêu Dao Đạo Tổ', note: 'Khai tông lập phái · Ngạo thị hồng trần' },
  { name: 'Thiên Sơn Đồng Lão', faction: 'Thiên Sơn · Linh Thứu Cung', realmLevel: 22, innerArt: 'Bát Hoang Lục Hợp Công', innerLayer: 84, titleGranted: 'Cửu Thiên Độc Tôn', note: 'Sinh Tử Phù chấn nhiếp thất thập nhị đảo' },
  { name: 'Phong Thanh Dương', faction: 'Hoa Sơn Tư Quá Nhai', realmLevel: 21, innerArt: 'Tử Hà Thần Công', innerLayer: 82, titleGranted: 'Kiếm Tông Thái Đẩu', note: 'Ẩn cư hậu sơn · Kiếm ý vô chiêu' },
  { name: 'Yêu Nguyệt Cung Chủ', faction: 'Di Hoa Cung', realmLevel: 20, innerArt: 'Minh Ngọc Thần Công', innerLayer: 79, titleGranted: 'Di Hoa Tuyệt Thế', note: 'Nội lực hút ngược · Băng lãnh vô tình' },
  { name: 'Quách Tĩnh', faction: 'Tương Dương · Cái Bang', realmLevel: 20, innerArt: 'Cửu Âm Chân Kinh', innerLayer: 63, titleGranted: 'Hiệp Chi Đại Giả', note: 'Trấn thủ Tương Dương · Chính khí lẫm liệt' },
  { name: 'Tiêu Phong', faction: 'Cái Bang (Cựu Bang Chủ)', realmLevel: 19, innerArt: 'Cầm Long Công', innerLayer: 61, titleGranted: 'Chiến Thần Giang Hồ', note: 'Gặp mạnh càng mạnh · Vô địch thực chiến' },
  { name: 'Trương Vô Kỵ (Đỉnh Phong)', faction: 'Minh Giáo', realmLevel: 19, innerArt: 'Cửu Dương Thần Công', innerLayer: 60, titleGranted: 'Minh Giáo Chí Tôn', note: 'Tụ hội tam đại thần công' },
  { name: 'Hoàng Dược Sư', faction: 'Đào Hoa Đảo', realmLevel: 18, innerArt: 'Bích Hải Triều Sinh Khúc', innerLayer: 74, titleGranted: 'Đông Tà Tông Sư', note: 'Kỳ môn độn giáp · Cầm kỳ thi họa tuyệt đỉnh' },
  { name: 'Chu Bá Thông', faction: 'Toàn Chân · Bách Hoa Cốc', realmLevel: 18, innerArt: 'Tiên Thiên Công', innerLayer: 73, titleGranted: 'Trung Ngoan Đồng', note: 'Tâm tính hồn nhiên · Nội lực thâm hậu' },
  { name: 'Dương Quá (Đỉnh Phong)', faction: 'Cổ Mộ Phái', realmLevel: 18, innerArt: 'Cửu Âm Chân Kinh', innerLayer: 56, titleGranted: 'Thần Điêu Đại Hiệp', note: 'Trọng kiếm vô phong · Đại xảo bất công' },
];

// ============================================================================
// 4. HIỆP NGHĨA BẢNG (Top 15 Đại Hiệp Chính Đạo)
// ============================================================================

const RIGHTEOUS_SEEDS: Array<{
  name: string;
  faction: string;
  realmLevel: number;
  innerArt: string;
  innerLayer: number;
  righteousPoints: number;
  note: string;
}> = [
  { name: 'Quách Tĩnh', faction: 'Tương Dương · Cái Bang', realmLevel: 20, innerArt: 'Cửu Âm Chân Kinh', innerLayer: 63, righteousPoints: 9800, note: 'Vì nước vì dân · Hiệp chi đại giả' },
  { name: 'Trương Tam Phong', faction: 'Võ Đang Phái', realmLevel: 24, innerArt: 'Thái Cực Thần Công', innerLayer: 74, righteousPoints: 9400, note: 'Hộ trì chính đạo hơn trăm năm' },
  { name: 'Tiêu Phong', faction: 'Cái Bang', realmLevel: 19, innerArt: 'Cầm Long Công', innerLayer: 61, righteousPoints: 8900, note: 'Nghĩa khí ngất trời · Xả thân ngăn chiến' },
  { name: 'Hồng Thất Công', faction: 'Cái Bang', realmLevel: 18, innerArt: 'Túy Tiên Công', innerLayer: 57, righteousPoints: 8450, note: 'Cửu Chỉ Thần Cái · Diệt ác trừ gian' },
  { name: 'Dương Quá', faction: 'Cổ Mộ Phái', realmLevel: 18, innerArt: 'Cửu Âm Chân Kinh', innerLayer: 56, righteousPoints: 7900, note: 'Hành hiệp Tây Bắc · Cứu nguy Tương Dương' },
  { name: 'Trương Vô Kỵ', faction: 'Minh Giáo', realmLevel: 18, innerArt: 'Cửu Dương Thần Công', innerLayer: 56, righteousPoints: 7400, note: 'Hóa giải hận thù Lục Đại Phái' },
  { name: 'Phương Chứng Đại Sư', faction: 'Thiếu Lâm Tự', realmLevel: 16, innerArt: 'Dịch Cân Kinh', innerLayer: 49, righteousPoints: 6850, note: 'Từ bi bác ái · Trụ cột võ lâm' },
  { name: 'Xung Hư Đạo Trưởng', faction: 'Võ Đang Phái', realmLevel: 16, innerArt: 'Thái Cực Thần Công', innerLayer: 49, righteousPoints: 6200, note: 'Công tâm chính trực · Bảo vệ chính đạo' },
  { name: 'Lệnh Hồ Xung', faction: 'Hoa Sơn · Hằng Sơn', realmLevel: 16, innerArt: 'Dịch Cân Kinh', innerLayer: 47, righteousPoints: 5600, note: 'Trượng nghĩa bất chấp thị phi' },
  { name: 'Hư Trúc', faction: 'Thiếu Lâm · Thiên Sơn', realmLevel: 17, innerArt: 'Bắc Minh Thần Công', innerLayer: 50, righteousPoints: 5100, note: 'Giải sinh tử phù cứu vạn nhân' },
  { name: 'Quách Tương', faction: 'Nga Mi Phái', realmLevel: 15, innerArt: 'Nga Mi Cửu Dương Công', innerLayer: 61, righteousPoints: 4400, note: 'Hào sảng trọng nghĩa · Cứu khổ phò nguy' },
  { name: 'Tống Viễn Kiều', faction: 'Võ Đang Phái', realmLevel: 15, innerArt: 'Thuần Dương Vô Cực Công', innerLayer: 47, righteousPoints: 3800, note: 'Võ Đang Thất Hiệp thủ lĩnh' },
  { name: 'Thẩm Thanh Tùng', faction: 'Kim Châm Thẩm Gia', realmLevel: 6, innerArt: 'Tam Dương Huyền Công', innerLayer: 18, righteousPoints: 3100, note: 'Hành y tế thế · Cứu người không cầu báo' },
  { name: 'Quách Húc', faction: 'Trường Phong Tiêu Cục', realmLevel: 10, innerArt: 'Phá Lãng Quyết', innerLayer: 38, righteousPoints: 2350, note: 'Giữ chữ tín ngàn vàng khắp Lục Đạo' },
  { name: 'Trình Anh', faction: 'Đào Hoa Đảo', realmLevel: 7, innerArt: 'Bích Hải Triều Sinh Khúc', innerLayer: 23, righteousPoints: 1450, note: 'Ôn nhu chính trực · Giúp bạn quên mình' },
];

// ============================================================================
// 5. ÁC NHÂN BẢNG & HUYẾT LỆNH TRUY NÃ (Top 15 Ma Đầu / Tội Phạm)
// ============================================================================

const INFAMY_SEEDS: Array<{
  name: string;
  faction: string;
  realmLevel: number;
  innerArt: string;
  innerLayer: number;
  infamyPoints: number;
  bountyLabel: string;
  note: string;
}> = [
  { name: 'Đông Phương Bất Bại', faction: 'Nhật Nguyệt Thần Giáo', realmLevel: 23, innerArt: 'Quỳ Hoa Bảo Điển', innerLayer: 49, infamyPoints: 9900, bountyLabel: 'Huyết Lệnh Đỏ · 50.000 Quan', note: 'Thống lãnh ma giáo · Sát phạt vô tình' },
  { name: 'Đinh Xuân Thu', faction: 'Tinh Túc Phái', realmLevel: 17, innerArt: 'Hóa Công Đại Pháp', innerLayer: 70, infamyPoints: 9100, bountyLabel: 'Huyết Lệnh Đỏ · 32.000 Quan', note: 'Tinh Túc Lão Quái · Độc sát vô số' },
  { name: 'Âu Dương Phong', faction: 'Bạch Đà Sơn', realmLevel: 19, innerArt: 'Cáp Mô Công', innerLayer: 76, infamyPoints: 8700, bountyLabel: 'Huyết Lệnh Đỏ · 30.000 Quan', note: 'Tây Độc · Thâm độc hiểm ác' },
  { name: 'Nhậm Ngã Hành', faction: 'Nhật Nguyệt Thần Giáo', realmLevel: 18, innerArt: 'Hấp Tinh Đại Pháp', innerLayer: 46, infamyPoints: 8200, bountyLabel: 'Huyết Lệnh Đỏ · 26.000 Quan', note: 'Ngạo mạn độc đoán · Hút cạn nội lực' },
  { name: 'Thành Côn (Viên Chân)', faction: 'Bí Ẩn · Mật Thám', realmLevel: 16, innerArt: 'Hỗn Nguyên Công', innerLayer: 47, infamyPoints: 7600, bountyLabel: 'Huyết Lệnh Đen · 22.000 Quan', note: 'Hỗn Nguyên Tích Lịch Thủ · Gây họa Minh Giáo' },
  { name: 'Đoạn Diên Khánh', faction: 'Tứ Đại Ác Nhân', realmLevel: 15, innerArt: 'Vô Lượng Tâm Pháp', innerLayer: 61, infamyPoints: 7100, bountyLabel: 'Huyết Lệnh Đen · 18.000 Quan', note: 'Ác Quán Mãn Doanh · Đứng đầu Tứ Đại Ác Nhân' },
  { name: 'Đơn Thiên Tà', faction: 'Cực Lạc Cốc', realmLevel: 17, innerArt: 'Thiên Ma Bát Âm Tâm Pháp', innerLayer: 49, infamyPoints: 6500, bountyLabel: 'Huyết Lệnh Đen · 16.000 Quan', note: 'Cốc chủ ma đạo · Khống chế sát thủ' },
  { name: 'Tạ Tốn', faction: 'Minh Giáo (Kim Mao Sư Vương)', realmLevel: 15, innerArt: 'Hỗn Nguyên Công', innerLayer: 41, infamyPoints: 5900, bountyLabel: 'Truy Nã Đặc Cấp · 15.000 Quan', note: 'Đồ Long Đao · Sát lục báo thù' },
  { name: 'Lý Mạc Sầu', faction: 'Cổ Mộ (Phản Sư)', realmLevel: 10, innerArt: 'Ngọc Nữ Tâm Kinh', innerLayer: 35, infamyPoints: 5200, bountyLabel: 'Truy Nã Đặc Cấp · 12.000 Quan', note: 'Xích Luyện Tiên Tử · Băng Phách Ngân Châm' },
  { name: 'Diệp Nhị Nương', faction: 'Tứ Đại Ác Nhân', realmLevel: 9, innerArt: 'Huyết Đao Tâm Pháp', innerLayer: 34, infamyPoints: 4600, bountyLabel: 'Lệnh Bắt Cẩm Y · 9.500 Quan', note: 'Vô Ác Bất Tác · Ác danh lẫy lừng' },
  { name: 'Tả Lãnh Thiền', faction: 'Tung Sơn Phái', realmLevel: 14, innerArt: 'Hàn Băng Chân Khí', innerLayer: 57, infamyPoints: 4100, bountyLabel: 'Hồ Sơ Đen Lục Phiến · 8.000 Quan', note: 'Mưu thôn tính Ngũ Nhạc Kiếm Phái' },
  { name: 'Nhạc Lão Tam', faction: 'Tứ Đại Ác Nhân', realmLevel: 9, innerArt: 'Vô Lượng Tâm Pháp', innerLayer: 32, infamyPoints: 2800, bountyLabel: 'Lệnh Bắt Cẩm Y · 5.000 Quan', note: 'Hung Thần Ác Sát · Khát máu bạo liệt' },
  { name: 'Điền Bá Quang', faction: 'Độc Hành Đạo Tặc', realmLevel: 8, innerArt: 'Trường Phong Tâm Pháp', innerLayer: 29, infamyPoints: 2100, bountyLabel: 'Truy Nã Giang Hồ · 3.500 Quan', note: 'Vạn Lý Độc Hành · Khinh công trác tuyệt' },
  { name: 'Vân Trung Hạc', faction: 'Tứ Đại Ác Nhân', realmLevel: 8, innerArt: 'Vô Lượng Tâm Pháp', innerLayer: 28, infamyPoints: 1800, bountyLabel: 'Truy Nã Giang Hồ · 2.500 Quan', note: 'Cùng Hung Cực Ác · Thân pháp quỷ mị' },
  { name: 'Giang Vạn Độc', faction: 'Cực Lạc Cốc', realmLevel: 5, innerArt: 'Thiếu Dương Thần Công', innerLayer: 14, infamyPoints: 1500, bountyLabel: 'Lệnh Bắt Lục Phiến · 1.800 Quan', note: 'Đệ tử ngoại môn Cực Lạc Cốc · Lợi dụng cổ trùng' },
];

// ============================================================================
// 6. PHÚ HỘ & THẦN BINH BẢNG (Top 15 Đại Gia Quan Ngân & Thần Binh / PVC 3 Sao)
// ============================================================================

const WEALTH_SEEDS: Array<{
  name: string;
  faction: string;
  wealthQuan: number;
  artifactCount: number;
  signatureArtifact: string;
  note: string;
}> = [
  { name: 'Thẩm Vạn Tam (Kim Lăng Đệ Nhất Phú)', faction: 'Thương Hội Giang Nam', wealthQuan: 185000, artifactCount: 5, signatureArtifact: 'Tụ Bảo Bồn · Kim Long Y (PVC 3 Sao)', note: 'Phú khả địch quốc · Khống chế ngân hào Đại Minh' },
  { name: 'Nhữ Dương Vương Phủ', faction: 'Hoàng Thất Triều Đình', wealthQuan: 142000, artifactCount: 4, signatureArtifact: 'Ỷ Thiên Kiếm (Thần Binh) · Huyền Giáp 3 Sao', note: 'Kho tàng hoàng gia · Bảo vật vô số' },
  { name: 'Hoàng Dược Sư (Đào Hoa Đảo)', faction: 'Đào Hoa Đảo', wealthQuan: 96000, artifactCount: 4, signatureArtifact: 'Nhuyễn Vị Giáp · Ngọc Tiêu Thần Binh', note: 'Kỳ trân dị bảo thu thập khắp Đông Hải' },
  { name: 'Cô Tô Mộ Dung Sơn Trang', faction: 'Cô Tô Mộ Dung', wealthQuan: 84000, artifactCount: 3, signatureArtifact: 'Hoàn Thi Thủy Các · Tinh Di Trường Bào (3 Sao)', note: 'Thế gia đại tộc vùng Giang Nam' },
  { name: 'Đường Gia Bảo Tài Khố', faction: 'Thục Trung Đường Môn', wealthQuan: 72000, artifactCount: 3, signatureArtifact: 'Khổng Tước Linh (Thần Binh 3 Sao)', note: 'Lũng đoạn cơ quan & dược liệu Ba Thục' },
  { name: 'Kim Châm Thẩm Gia', faction: 'Kim Châm Thẩm Gia', wealthQuan: 61000, artifactCount: 3, signatureArtifact: 'Thiên Tằm Kim Châm (PVC 3 Sao)', note: 'Hệ thống y quán trải rộng Ngũ Đại Thành Thị' },
  { name: 'Lạc Dương Đại Sòng Bạc Chủ', faction: 'Thương Hội Trung Nguyên', wealthQuan: 52000, artifactCount: 2, signatureArtifact: 'Ngọc Long Phiến (Thần Binh 3 Sao)', note: 'Dòng tiền ngầm lớn nhất Lạc Dương' },
  { name: 'Di Hoa Cung Ngọc Khố', faction: 'Di Hoa Cung', wealthQuan: 45000, artifactCount: 3, signatureArtifact: 'Minh Ngọc Nghê Thường (PVC 3 Sao)', note: 'Cống phẩm tuyệt thế từ khắp võ lâm' },
  { name: 'Trường Phong Tổng Tiêu Cục', faction: 'Trường Phong Tiêu Cục', wealthQuan: 38000, artifactCount: 2, signatureArtifact: 'Huyết Long Hộ Tiêu Đao (3 Sao)', note: 'Mạng lưới áp tiêu quan ngân toàn Đại Minh' },
  { name: 'Tô Châu Túy Tiên Lâu Chủ', faction: 'Thương Nhân Giang Nam', wealthQuan: 29500, artifactCount: 2, signatureArtifact: 'Túy Tiên Hồ Lô (Trân Ngoạn 3 Sao)', note: 'Đầu mối giao dịch tình báo & đấu giá Giang Nam' },
  { name: 'Minh Giáo Quang Minh Bảo Khố', faction: 'Minh Giáo', wealthQuan: 24000, artifactCount: 3, signatureArtifact: 'Thánh Hỏa Lệnh (Thần Binh 3 Sao)', note: 'Cất giữ kỳ bảo Tây Vực và Ba Tư' },
  { name: 'Kim Lăng Đấu Giá Đường Chủ', faction: 'Chợ Đen Ngõ Hạnh Hoa', wealthQuan: 18500, artifactCount: 2, signatureArtifact: 'Huyền Thiết Kiếm Hạp (PVC 3 Sao)', note: 'Nơi hội tụ cổ phổ và thần binh mất tích' },
  { name: 'Vạn Thú Sơn Trang Chủ', faction: 'Vạn Thú Sơn Trang', wealthQuan: 14200, artifactCount: 2, signatureArtifact: 'Tuyệt Địa Thần Câu · Ngự Thú Linh (3 Sao)', note: 'Bậc thầy thuần dưỡng thần câu & linh sủng quý' },
  { name: 'Cẩm Y Vệ Bắc Tư Khố Phòng', faction: 'Cẩm Y Vệ', wealthQuan: 9800, artifactCount: 2, signatureArtifact: 'Tú Xuân Đao · Phi Ngư Phục (PVC 3 Sao)', note: 'Tịch biên gia sản tham quan & tội phạm' },
  { name: 'Bách Hiểu Sinh Thương Hội', faction: 'Giang Hồ Tình Báo', wealthQuan: 5500, artifactCount: 1, signatureArtifact: 'Thiên Cơ Ngọc Bài (3 Sao)', note: 'Buôn bán tin đồn và bí lục võ lâm' },
];

// ============================================================================
// PARSERS — Đọc trực tiếp từ MvuSnapshot hiện tại của {{user}}
// ============================================================================

export function matchSectIdFromFaction(factionText?: string): string | null {
  const folded = foldVi(factionText || '');
  if (!folded || /vo mon phai|tan tu|doc hanh|chua gia nhap|khong|an the/.test(folded)) {
    return null;
  }
  for (const sect of WUXIA_SECT_BOARDS) {
    if (sect.aliases.some((al) => folded.includes(al))) {
      return sect.id;
    }
  }
  return null;
}

function parseInnerArtFromSnapshot(snapshot: MvuSnapshot | null): {
  innerArtName: string;
  innerLayer: number;
  isJianghuHighTier: boolean;
  matchedSpec: WuxiaInnerArtSpec | null;
} {
  const techs = snapshot?.techniques || [];
  const factionHint = snapshot?.destiny?.faction || '';
  let bestName = 'Nội Công Cơ Bản';
  let bestLayer = 1;
  let bestEffectiveLevel = 0;
  let bestSpec: WuxiaInnerArtSpec | null = null;

  for (const t of techs) {
    if (!t?.name) continue;
    const spec = matchWuxiaInnerArtSpec(t.name, factionHint);
    const isInner =
      Boolean(spec) ||
      /nội\s*công|tâm\s*pháp|chân\s*kinh|thần\s*công|bảo\s*điển|tâm\s*quyết|nội\s*kình|công\s*quyết/i.test(
        `${t.category || ''} ${t.name || ''}`,
      );
    const layer = extractLayerNumberFromTechnique(t);
    if (layer <= 0) continue;

    const effectiveLevel = spec
      ? (getMasterRealmTierForInnerArt(spec, layer, factionHint)?.level ?? 1)
      : resolveRealmLevelFromText('', layer, undefined, factionHint).level;

    if (isInner) {
      const beatsCurrent =
        effectiveLevel > bestEffectiveLevel ||
        (effectiveLevel === bestEffectiveLevel &&
          (spec && !bestSpec
            ? true
            : layer >= bestLayer));
      if (beatsCurrent) {
        bestEffectiveLevel = effectiveLevel;
        bestLayer = layer;
        bestName = t.name.trim();
        bestSpec = spec;
      }
    } else if (bestEffectiveLevel === 0 && layer > bestLayer) {
      bestLayer = layer;
      bestName = t.name.trim();
      bestSpec = null;
    }
  }

  return {
    innerArtName: bestName,
    innerLayer: Math.max(1, bestLayer),
    isJianghuHighTier: Boolean(bestSpec && isJianghuSystem(bestSpec.system)),
    matchedSpec: bestSpec,
  };
}

function parseReputationScores(repText?: string): {
  righteous: number;
  infamy: number;
} {
  const raw = String(repText || '');
  let righteous = 0;
  let infamy = 0;

  const rMatch =
    /(?:hiệp\s*nghĩa|chính\s*khí|danh\s*vọng\s*chính|thiện\s*danh)\s*[:：=]?\s*([+-]?\d[\d.,]*)/i.exec(
      raw,
    );
  if (rMatch) {
    righteous = Math.max(0, Number(rMatch[1].replace(/[.,]/g, '')) || 0);
  }

  const iMatch =
    /(?:ác\s*danh|sát\s*khí|sát\s*nghiệp|truy\s*nã|tà\s*khí)\s*[:：=]?\s*([+-]?\d[\d.,]*)/i.exec(
      raw,
    );
  if (iMatch) {
    infamy = Math.max(0, Number(iMatch[1].replace(/[.,]/g, '')) || 0);
  }

  return { righteous, infamy };
}

function parseCurrencyToQuan(
  currencyText?: string,
  inventory?: MvuSnapshot['inventory'],
): { quan: number; display: string } {
  const sources = [
    String(currencyText || ''),
    ...(inventory || [])
      .filter((it) =>
        /ngân|bạc|vàng|quan|lượng|ngân\s*phiếu/i.test(`${it.name} ${it.category || ''}`),
      )
      .map((it) => `${it.quantity || ''} ${it.name} ${it.effect || ''}`),
  ].join(' · ');

  let totalQuan = 0;
  const matchAll = (re: RegExp, multiplier: number) => {
    let m: RegExpExecArray | null;
    while ((m = re.exec(sources)) !== null) {
      const n = Number(m[1].replace(/[.,]/g, '')) || 0;
      totalQuan += n * multiplier;
    }
  };

  // 1 Đĩnh vàng ≈ 10 Quan ngân, 1 Quan ngân ≈ 1 Lượng bạc, 1000 Văn ≈ 1 Quan
  matchAll(/(\d[\d.,]*)\s*(?:đĩnh\s*vàng|lạng\s*vàng|hoàng\s*kim)/gi, 10);
  matchAll(/(\d[\d.,]*)\s*(?:quan\s*ngân|quan\s*tiền|quan\b|lượng\s*bạc|lạng\s*bạc|ngân\s*lượng|bạc\s*nén)/gi, 1);
  matchAll(/(\d[\d.,]*)\s*(?:văn\s*tiền|đồng\s*văn)/gi, 0.001);

  const rounded = Math.round(totalQuan);
  const display =
    rounded > 0
      ? `${rounded.toLocaleString('vi-VN')} Quan Ngân`
      : (currencyText || '').trim() || 'Chưa rõ tài sản';

  return { quan: rounded, display };
}

function countArtifactsAndSignature(snapshot: MvuSnapshot | null): {
  artifactCount: number;
  signatureArtifact: string;
} {
  if (!snapshot) return { artifactCount: 0, signatureArtifact: 'Chưa sở hữu Thần Binh / PVC 3 Sao' };
  const eq = snapshot.equipment || {};
  const candidates: Array<{ name: string; score: number }> = [];

  const evalItem = (name: string, quality?: string, effect?: string, isPvc?: boolean) => {
    const hay = `${name} ${quality || ''} ${effect || ''}`;
    let score = 0;
    if (/3\s*sao|tam\s*tinh|thần\s*binh|thần\s*phẩm|cổ\s*phổ|tuyệt\s*thế/i.test(hay)) score = 3;
    else if (isPvc || /pvc|phong\s*vật\s*chí|thiên\s*phẩm|hoàng\s*kim|trấn\s*phái/i.test(hay)) score = 2;
    else if (/địa\s*phẩm|bảo\s*kiếm|bảo\s*đao|danh\s*mã/i.test(hay)) score = 1;
    if (score >= 2) {
      candidates.push({ name: name.trim(), score });
    }
  };

  for (const key of ['weapon', 'outfit', 'mount', 'pet', 'accessory'] as const) {
    const it = eq[key];
    if (it?.name) evalItem(it.name, it.quality, it.effect, it.isPvc);
  }
  for (const it of snapshot.inventory || []) {
    if (it?.name && !/tàn\s*quyển|mảnh/i.test(it.name)) {
      evalItem(it.name, it.quality, it.effect, false);
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  return {
    artifactCount: candidates.length,
    signatureArtifact:
      candidates[0]?.name ||
      eq.weapon?.name ||
      'Chưa sở hữu Thần Binh / PVC 3 Sao',
  };
}

// ============================================================================
// DYNAMIC LEADERBOARD COMPUTATION
// ============================================================================

export function buildWuxiaLeaderboards(
  snapshot: MvuSnapshot | null,
  mcNameInput: string,
  selectedSectId?: string | null,
): {
  summary: McWuxiaRankingSummary;
  activeSect: WuxiaSectConfig;
  sectEntries: WuxiaLeaderboardEntry[];
  risingEntries: WuxiaLeaderboardEntry[];
  grandmasterEntries: WuxiaLeaderboardEntry[];
  righteousEntries: WuxiaLeaderboardEntry[];
  infamyEntries: WuxiaLeaderboardEntry[];
  wealthEntries: WuxiaLeaderboardEntry[];
  titles: WuxiaUnlockedTitle[];
} {
  const mcName = (snapshot?.destiny.name || mcNameInput || 'Nhân vật chính').trim();
  const rawFaction = (snapshot?.destiny.faction || '').trim();
  const matchedSectId = matchSectIdFromFaction(rawFaction);
  const isFactionlessOrHidden = !matchedSectId;
  const factionDisplay = rawFaction || 'Vô Môn Phái';

  const { innerArtName, innerLayer, isJianghuHighTier, matchedSpec } =
    parseInnerArtFromSnapshot(snapshot);
  const realmTier = resolveRealmLevelFromText(
    snapshot?.destiny.realm,
    innerLayer,
    innerArtName,
    rawFaction,
  );
  // Preserve authentic layer count whenever matched against any of the 3 GOSU systems
  const displayLayer = matchedSpec
    ? innerLayer
    : Math.max(innerLayer, realmTier.minLayer);
  const combatScore = computeCombatScore(
    realmTier.level,
    displayLayer,
    matchedSpec,
  );

  const { righteous: righteousPoints, infamy: infamyPoints } = parseReputationScores(
    snapshot?.vitals?.reputation,
  );
  const { quan: wealthQuan, display: wealthDisplay } = parseCurrencyToQuan(
    snapshot?.vitals?.currency,
    snapshot?.inventory,
  );
  const { artifactCount, signatureArtifact } = countArtifactsAndSignature(snapshot);

  // 1. Compute MC's OWN Sect Ranking (if in a sect)
  let mcOwnSectRank: number | null = null;
  let mcOwnSectConfig: WuxiaSectConfig | null = null;
  if (matchedSectId) {
    mcOwnSectConfig =
      WUXIA_SECT_BOARDS.find((s) => s.id === matchedSectId) || null;
  }

  const buildSectBoard = (
    sect: WuxiaSectConfig,
    includeMc: boolean,
  ): { entries: WuxiaLeaderboardEntry[]; mcRank: number | null } => {
    const rawList: Array<Omit<WuxiaLeaderboardEntry, 'rank' | 'titleGranted'>> =
      sect.roster.map((m, i) => {
        const resolved = resolveNpcRealmTier(
          m.name,
          m.realmLevel,
          m.innerArt,
          m.innerLayer,
          sect.name,
          m.note,
          false,
        );
        const sc = computeCombatScore(
          resolved.tier.level,
          resolved.innerLayer,
          resolved.matchedSpec,
        );
        return {
          id: `sect_${sect.id}_${i}`,
          name: m.name,
          faction: sect.shortName,
          realm: resolved.tier.name,
          realmLevel: resolved.tier.level,
          innerArt: resolved.innerArt,
          innerLayer: resolved.innerLayer,
          score: sc,
          metricLabel: `Tầng ${resolved.innerLayer}`,
          signatureNote: m.note,
          isMc: false,
        };
      });

    if (includeMc) {
      rawList.push({
        id: `sect_${sect.id}_mc`,
        name: mcName,
        faction: sect.shortName,
        realm: realmTier.name,
        realmLevel: realmTier.level,
        innerArt: innerArtName,
        innerLayer: displayLayer,
        score: combatScore + 1, // tie-break slightly in MC's favor on equal stats
        metricLabel: `Tầng ${displayLayer}`,
        isMc: true,
      });
    }

    rawList.sort((a, b) => b.score - a.score);
    const top10 = rawList.slice(0, 10).map((item, idx) => {
      const rank = idx + 1;
      const titleGranted =
        rank <= 3
          ? sect.topTitles[rank - 1]
          : rank <= 6
            ? sect.eliteTitle
            : sect.stewardTitle;
      return {
        ...item,
        rank,
        titleGranted,
      };
    });

    const mcIdx = rawList.findIndex((x) => x.isMc);
    const mcRank = mcIdx >= 0 && mcIdx < 10 ? mcIdx + 1 : null;
    return { entries: top10, mcRank };
  };

  if (mcOwnSectConfig) {
    mcOwnSectRank = buildSectBoard(mcOwnSectConfig, true).mcRank;
  }

  const activeSect =
    WUXIA_SECT_BOARDS.find((s) => s.id === selectedSectId) ||
    mcOwnSectConfig ||
    WUXIA_SECT_BOARDS[0];
  const activeSectBuilt = buildSectBoard(
    activeSect,
    activeSect.id === matchedSectId,
  );

  // Promotion Gate Rule for Tân Tinh Bảng:
  // Sect members MUST reach Top 5 of Môn Phái Bảng; Vô Môn Phái / Ẩn Thế unlocks at realmLevel >= 4 (Lược Hữu Tiểu Thành / Tầng 15+)
  const risingEligible = isFactionlessOrHidden
    ? realmTier.level >= 4 || displayLayer >= 15
    : mcOwnSectRank !== null && mcOwnSectRank <= 5;

  const risingEligibilityNote = isFactionlessOrHidden
    ? risingEligible
      ? `Độc hành Vô Môn Phái đạt cảnh giới ${realmTier.name} — đủ tư cách ghi danh Tân Tinh Bảng toàn võ lâm.`
      : `Vô Môn Phái / Ẩn Thế cần đạt tối thiểu Lược Hữu Tiểu Thành (Nội công tầng 15) để bước chân lên Tân Tinh Bảng.`
    : risingEligible
      ? `Đã đạt Hạng ${mcOwnSectRank} tại ${mcOwnSectConfig?.shortName} (Top 5 Môn Phái) — chính thức mở khóa Tân Tinh Bảng toàn võ lâm!`
      : `Quy tắc thăng tiến: Cần leo vào Top 5 của Môn Phái Bảng (${mcOwnSectConfig?.shortName}) mới mở khóa tư cách lên Tân Tinh Bảng${
          mcOwnSectRank ? ` (Hiện tại: Hạng ${mcOwnSectRank}/10)` : ' (Hiện chưa lọt Top 10 phái)'
        }.`;

  // 2. Tân Tinh Bảng & Kỳ Tài Võ Lâm (Top 25)
  const risingRaw: Array<Omit<WuxiaLeaderboardEntry, 'rank'>> = RISING_PRODIGY_SEEDS.map(
    (p, idx) => {
      const resolved = resolveNpcRealmTier(
        p.name,
        p.realmLevel,
        p.innerArt,
        p.innerLayer,
        p.faction,
        p.note,
        false,
      );
      return {
        id: `rising_${idx}`,
        name: p.name,
        faction: p.faction,
        realm: resolved.tier.name,
        realmLevel: resolved.tier.level,
        innerArt: resolved.innerArt,
        innerLayer: resolved.innerLayer,
        score: computeCombatScore(
          resolved.tier.level,
          resolved.innerLayer,
          resolved.matchedSpec,
        ),
        metricLabel: `${resolved.innerArt} · Tầng ${resolved.innerLayer}`,
        signatureNote: p.note,
        isMc: false,
      };
    },
  );

  if (risingEligible) {
    risingRaw.push({
      id: 'rising_mc',
      name: mcName,
      faction: factionDisplay,
      realm: realmTier.name,
      realmLevel: realmTier.level,
      innerArt: innerArtName,
      innerLayer: displayLayer,
      score: combatScore + 1,
      metricLabel: `${innerArtName} · Tầng ${displayLayer}`,
      signatureNote: matchedSpec
        ? `Nhân vật chính · Quy đổi ${matchedSpec.systemLabel} (${innerArtName} Tầng ${displayLayer} → ${realmTier.name})`
        : 'Nhân vật chính · Vị trí động theo tầng Nội Công & Cảnh Giới',
      isMc: true,
    });
  }

  risingRaw.sort((a, b) => b.score - a.score);
  const risingEntries: WuxiaLeaderboardEntry[] = risingRaw
    .slice(0, 25)
    .map((item, idx) => {
      const rank = idx + 1;
      const titleGranted =
        rank === 1
          ? 'Thiên Hạ Đệ Nhất Kỳ Tài'
          : rank <= 3
            ? 'Tân Tinh Tam Kiệt Võ Lâm'
            : rank <= 10
              ? 'Thập Đại Kỳ Tài Giang Hồ'
              : 'Tân Tinh Bảng Danh Tú';
      return { ...item, rank, titleGranted };
    });
  const risingMcIdx = risingEntries.findIndex((e) => e.isMc);
  const risingRank = risingMcIdx >= 0 ? risingMcIdx + 1 : null;

  // 3. Thiên Hạ Cao Thủ & Võ Lâm Minh Chủ Bảng (Top 15)
  const gmRaw: Array<Omit<WuxiaLeaderboardEntry, 'rank'>> = GRANDMASTER_SEEDS.map(
    (g, idx) => {
      const resolved = resolveNpcRealmTier(
        g.name,
        g.realmLevel,
        g.innerArt,
        g.innerLayer,
        g.faction,
        `${g.titleGranted} ${g.note}`,
        true,
      );
      return {
        id: `gm_${idx}`,
        name: g.name,
        faction: g.faction,
        realm: resolved.tier.name,
        realmLevel: resolved.tier.level,
        innerArt: resolved.innerArt,
        innerLayer: resolved.innerLayer,
        score: computeCombatScore(
          resolved.tier.level,
          resolved.innerLayer,
          resolved.matchedSpec,
        ),
        metricLabel: `${resolved.innerArt} · Tầng ${resolved.innerLayer}`,
        titleGranted: g.titleGranted,
        signatureNote: g.note,
        isMc: false,
      };
    },
  );
  if (realmTier.level >= 15) {
    gmRaw.push({
      id: 'gm_mc',
      name: mcName,
      faction: factionDisplay,
      realm: realmTier.name,
      realmLevel: realmTier.level,
      innerArt: innerArtName,
      innerLayer: displayLayer,
      score: combatScore + 1,
      metricLabel: `${innerArtName} · Tầng ${displayLayer}`,
      titleGranted:
        realmTier.level >= 22 ? 'Võ Lâm Chí Tôn · Thiên Hạ Đệ Nhất' : 'Thiên Hạ Đại Tông Sư',
      signatureNote: 'Bước chân vào hàng ngũ Đại Tông Sư đỉnh phong',
      isMc: true,
    });
  }
  gmRaw.sort((a, b) => b.score - a.score);
  const grandmasterEntries: WuxiaLeaderboardEntry[] = gmRaw
    .slice(0, 15)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));
  const gmMcIdx = grandmasterEntries.findIndex((e) => e.isMc);
  const grandmasterRank = gmMcIdx >= 0 ? gmMcIdx + 1 : null;

  // 4. Hiệp Nghĩa Bảng (Top 15)
  const righteousRaw: Array<Omit<WuxiaLeaderboardEntry, 'rank'>> =
    RIGHTEOUS_SEEDS.map((r, idx) => {
      const resolved = resolveNpcRealmTier(
        r.name,
        r.realmLevel,
        r.innerArt,
        r.innerLayer,
        r.faction,
        r.note,
        r.realmLevel >= 19,
      );
      return {
        id: `right_${idx}`,
        name: r.name,
        faction: r.faction,
        realm: resolved.tier.name,
        realmLevel: resolved.tier.level,
        innerArt: resolved.innerArt,
        innerLayer: resolved.innerLayer,
        score: r.righteousPoints,
        metricLabel: `${r.righteousPoints.toLocaleString('vi-VN')} điểm Hiệp Nghĩa`,
        signatureNote: r.note,
        isMc: false,
      };
    });
  if (righteousPoints > 0) {
    righteousRaw.push({
      id: 'right_mc',
      name: mcName,
      faction: factionDisplay,
      realm: realmTier.name,
      realmLevel: realmTier.level,
      innerArt: innerArtName,
      innerLayer: displayLayer,
      score: righteousPoints + 0.1,
      metricLabel: `${righteousPoints.toLocaleString('vi-VN')} điểm Hiệp Nghĩa`,
      signatureNote: 'Điểm Hiệp Nghĩa đồng bộ trực tiếp từ hành trạng chính văn',
      isMc: true,
    });
  }
  righteousRaw.sort((a, b) => b.score - a.score);
  const righteousEntries: WuxiaLeaderboardEntry[] = righteousRaw
    .slice(0, 15)
    .map((item, idx) => {
      const rank = idx + 1;
      const titleGranted =
        rank === 1
          ? 'Thiên Hạ Đệ Nhất Đại Hiệp'
          : rank <= 5
            ? 'Chính Đạo Ngũ Đại Hiệp Khách'
            : 'Hiệp Nghĩa Danh Hiệp';
      return { ...item, rank, titleGranted };
    });
  const rightMcIdx = righteousEntries.findIndex((e) => e.isMc);
  const righteousRank = rightMcIdx >= 0 ? rightMcIdx + 1 : null;

  // 5. Ác Nhân Bảng & Huyết Lệnh Truy Nã (Top 15)
  const infamyRaw: Array<Omit<WuxiaLeaderboardEntry, 'rank'>> = INFAMY_SEEDS.map(
    (v, idx) => {
      const resolved = resolveNpcRealmTier(
        v.name,
        v.realmLevel,
        v.innerArt,
        v.innerLayer,
        v.faction,
        v.note,
        v.realmLevel >= 19,
      );
      return {
        id: `infamy_${idx}`,
        name: v.name,
        faction: v.faction,
        realm: resolved.tier.name,
        realmLevel: resolved.tier.level,
        innerArt: resolved.innerArt,
        innerLayer: resolved.innerLayer,
        score: v.infamyPoints,
        metricLabel: `${v.infamyPoints.toLocaleString('vi-VN')} điểm Ác Danh`,
        bountyLabel: v.bountyLabel,
        signatureNote: v.note,
        isMc: false,
      };
    },
  );
  if (infamyPoints > 0) {
    const estBounty = Math.max(500, Math.round(infamyPoints * 2.5));
    infamyRaw.push({
      id: 'infamy_mc',
      name: mcName,
      faction: factionDisplay,
      realm: realmTier.name,
      realmLevel: realmTier.level,
      innerArt: innerArtName,
      innerLayer: displayLayer,
      score: infamyPoints + 0.1,
      metricLabel: `${infamyPoints.toLocaleString('vi-VN')} điểm Ác Danh`,
      bountyLabel:
        infamyPoints >= 5000
          ? `Huyết Lệnh Đỏ · ${estBounty.toLocaleString('vi-VN')} Quan`
          : `Truy Nã Cẩm Y Vệ · ${estBounty.toLocaleString('vi-VN')} Quan`,
      signatureNote: 'Mức Ác Danh bị Cẩm Y Vệ & Lục Phiến Môn theo dõi',
      isMc: true,
    });
  }
  infamyRaw.sort((a, b) => b.score - a.score);
  const infamyEntries: WuxiaLeaderboardEntry[] = infamyRaw
    .slice(0, 15)
    .map((item, idx) => {
      const rank = idx + 1;
      const titleGranted =
        rank === 1
          ? 'Thiên Hạ Đệ Nhất Ma Đầu'
          : rank <= 5
            ? 'Huyết Lệnh Tuyệt Sát Ma Tôn'
            : 'Ác Nhân Bảng Trọng Phạm';
      return { ...item, rank, titleGranted };
    });
  const infamyMcIdx = infamyEntries.findIndex((e) => e.isMc);
  const infamyRank = infamyMcIdx >= 0 ? infamyMcIdx + 1 : null;

  // 6. Phú Hộ & Thần Binh Bảng (Top 15)
  const wealthRaw: Array<Omit<WuxiaLeaderboardEntry, 'rank'>> = WEALTH_SEEDS.map(
    (w, idx) => ({
      id: `wealth_${idx}`,
      name: w.name,
      faction: w.faction,
      realm: `${w.artifactCount} Thần Binh / PVC 3★`,
      realmLevel: w.artifactCount,
      innerArt: w.signatureArtifact,
      innerLayer: w.artifactCount,
      score: w.wealthQuan + w.artifactCount * 4000,
      metricLabel: `${w.wealthQuan.toLocaleString('vi-VN')} Quan Ngân`,
      signatureNote: w.note,
      isMc: false,
    }),
  );
  if (wealthQuan > 0 || artifactCount > 0) {
    wealthRaw.push({
      id: 'wealth_mc',
      name: mcName,
      faction: factionDisplay,
      realm: `${artifactCount} Thần Binh / PVC`,
      realmLevel: artifactCount,
      innerArt: signatureArtifact,
      innerLayer: artifactCount,
      score: wealthQuan + artifactCount * 4000 + 0.1,
      metricLabel: wealthDisplay,
      signatureNote: 'Tài sản Quan Ngân & Thần Binh / PVC đồng bộ từ Hành Trang',
      isMc: true,
    });
  }
  wealthRaw.sort((a, b) => b.score - a.score);
  const wealthEntries: WuxiaLeaderboardEntry[] = wealthRaw
    .slice(0, 15)
    .map((item, idx) => {
      const rank = idx + 1;
      const titleGranted =
        rank === 1
          ? 'Phú Khả Địch Quốc · Thần Binh Chi Chủ'
          : rank <= 5
            ? 'Đại Minh Cự Phú · Tàng Bảo Tôn Giả'
            : 'Phú Giáp Nhất Phương';
      return { ...item, rank, titleGranted };
    });
  const wealthMcIdx = wealthEntries.findIndex((e) => e.isMc);
  const wealthRank = wealthMcIdx >= 0 ? wealthMcIdx + 1 : null;

  // ============================================================================
  // UNLOCKABLE TITLES — Tự động mở khóa theo thứ hạng trên 6 bảng
  // ============================================================================
  const titles: WuxiaUnlockedTitle[] = [];

  // Title A: Môn Phái Bảng
  if (mcOwnSectConfig) {
    const sectTitleName =
      mcOwnSectRank && mcOwnSectRank <= 3
        ? mcOwnSectConfig.topTitles[mcOwnSectRank - 1]
        : mcOwnSectRank && mcOwnSectRank <= 6
          ? mcOwnSectConfig.eliteTitle
          : mcOwnSectConfig.stewardTitle;
    titles.push({
      id: `title_sect_${mcOwnSectConfig.id}`,
      title: sectTitleName,
      tier:
        mcOwnSectRank && mcOwnSectRank <= 3
          ? 'tuyet_the'
          : mcOwnSectRank
            ? 'cao_thu'
            : 'tan_tu',
      boardId: 'sect',
      boardLabel: `Môn Phái Bảng · ${mcOwnSectConfig.shortName}`,
      rankText: mcOwnSectRank ? `Hạng ${mcOwnSectRank}/10` : 'Chưa lọt Top 10',
      requirement: `Đạt Top 10 nội bộ ${mcOwnSectConfig.shortName}`,
      unlocked: mcOwnSectRank !== null,
      npcReaction: `Đồng môn ${mcOwnSectConfig.shortName} hành lễ kính trọng, nhân sĩ các phái khác kiêng nể thân phận nội môn.`,
    });
  } else {
    titles.push({
      id: 'title_hidden_wanderer',
      title: realmTier.level >= 10 ? 'Ẩn Thế Kỳ Nhân' : 'Giang Hồ Độc Hành Khách',
      tier: realmTier.level >= 10 ? 'cao_thu' : 'tan_tu',
      boardId: 'sect',
      boardLabel: 'Môn Phái / Ẩn Thế',
      rankText: `Vô Môn Phái · ${realmTier.name}`,
      requirement: 'Khởi đầu Vô Môn Phái / Ẩn Thế tự do hành tẩu giang hồ',
      unlocked: true,
      npcReaction: 'Giang hồ nhân sĩ tò mò lai lịch bí ẩn, không dám khinh suất coi thường.',
    });
  }

  // Title B: Tân Tinh Bảng
  const risingTitle =
    risingRank === 1
      ? 'Thiên Hạ Đệ Nhất Kỳ Tài'
      : risingRank && risingRank <= 3
        ? 'Tân Tinh Tam Kiệt Võ Lâm'
        : risingRank && risingRank <= 10
          ? 'Thập Đại Kỳ Tài Giang Hồ'
          : 'Tân Tinh Bảng Danh Tú';
  titles.push({
    id: 'title_rising',
    title: risingTitle,
    tier:
      risingRank && risingRank <= 3
        ? 'than_thoai'
        : risingRank && risingRank <= 10
          ? 'tuyet_the'
          : 'cao_thu',
    boardId: 'rising',
    boardLabel: 'Tân Tinh Bảng & Kỳ Tài',
    rankText: risingRank ? `Hạng ${risingRank}/25` : 'Chưa ghi danh',
    requirement: isFactionlessOrHidden
      ? 'Đạt cảnh giới Lược Hữu Tiểu Thành (Tầng 15+) và lọt Top 25 Tân Tinh Bảng'
      : `Vào Top 5 Môn Phái Bảng (${mcOwnSectConfig?.shortName}) và lọt Top 25 Tân Tinh Bảng`,
    unlocked: risingRank !== null,
    npcReaction: 'Các chưởng môn, trưởng lão và kỳ tài trẻ tuổi toàn Đại Minh nhận diện danh tiếng trên Tân Tinh Bảng.',
  });

  // Title C: Thiên Hạ Cao Thủ & Võ Lâm Minh Chủ
  const gmTitle =
    grandmasterRank === 1
      ? 'Võ Lâm Minh Chủ · Thiên Hạ Đệ Nhất'
      : grandmasterRank && grandmasterRank <= 5
        ? 'Ngũ Tuyệt Đại Tông Sư'
        : 'Thiên Hạ Đại Tông Sư';
  titles.push({
    id: 'title_grandmaster',
    title: gmTitle,
    tier: 'than_thoai',
    boardId: 'grandmaster',
    boardLabel: 'Thiên Hạ Cao Thủ Bảng',
    rankText: grandmasterRank ? `Hạng ${grandmasterRank}/15` : 'Chưa đạt Tông Sư',
    requirement: 'Đạt từ Nhất Đại Tôn Sư (Bậc 15+) và ghi danh Top 15 Thiên Hạ Bảng',
    unlocked: grandmasterRank !== null,
    npcReaction: 'Uy áp Tông Sư chấn nhiếp toàn trường, hắc bạch lưỡng đạo nghe danh đều biến sắc cúi chào.',
  });

  // Title D: Hiệp Nghĩa Bảng
  const righteousTitle =
    righteousRank === 1
      ? 'Thiên Hạ Đệ Nhất Đại Hiệp'
      : righteousRank && righteousRank <= 5
        ? 'Chính Đạo Ngũ Đại Hiệp Khách'
        : 'Hiệp Nghĩa Danh Hiệp';
  titles.push({
    id: 'title_righteous',
    title: righteousTitle,
    tier: righteousRank && righteousRank <= 5 ? 'than_thoai' : 'tuyet_the',
    boardId: 'righteous',
    boardLabel: 'Hiệp Nghĩa Bảng',
    rankText: righteousRank
      ? `Hạng ${righteousRank}/15`
      : `${righteousPoints.toLocaleString('vi-VN')} điểm Hiệp Nghĩa`,
    requirement: 'Tích lũy điểm Hiệp Nghĩa để lọt Top 15 Chính Đạo',
    unlocked: righteousRank !== null,
    npcReaction: 'Bách tính cảm ân, chính phái võ lâm hết lòng tương trợ và ưu ái trao kỳ ngộ chính đạo.',
  });

  // Title E: Ác Nhân Bảng & Huyết Lệnh
  const infamyTitle =
    infamyRank === 1
      ? 'Thiên Hạ Đệ Nhất Ma Đầu'
      : infamyRank && infamyRank <= 5
        ? 'Huyết Lệnh Tuyệt Sát Ma Tôn'
        : 'Ác Nhân Bảng Trọng Phạm';
  titles.push({
    id: 'title_infamy',
    title: infamyTitle,
    tier: 'ma_dau',
    boardId: 'infamy',
    boardLabel: 'Ác Nhân & Huyết Lệnh Bảng',
    rankText: infamyRank
      ? `Hạng ${infamyRank}/15`
      : `${infamyPoints.toLocaleString('vi-VN')} điểm Ác Danh`,
    requirement: 'Tích lũy Ác Danh lọt Top 15 Huyết Lệnh Truy Nã',
    unlocked: infamyRank !== null,
    npcReaction: 'Chính phái kinh hãi rút kiếm cảnh giới, tà phái kiêng dè cung kính, Cẩm Y Vệ ráo riết săn lùng.',
  });

  // Title F: Phú Hộ & Thần Binh Bảng
  const wealthTitle =
    wealthRank === 1
      ? 'Phú Khả Địch Quốc · Thần Binh Chi Chủ'
      : wealthRank && wealthRank <= 5
        ? 'Đại Minh Cự Phú · Tàng Bảo Tôn Giả'
        : 'Phú Giáp Nhất Phương';
  titles.push({
    id: 'title_wealth',
    title: wealthTitle,
    tier: wealthRank && wealthRank <= 5 ? 'than_thoai' : 'cao_thu',
    boardId: 'wealth',
    boardLabel: 'Phú Hộ & Thần Binh Bảng',
    rankText: wealthRank ? `Hạng ${wealthRank}/15` : wealthDisplay,
    requirement: 'Sở hữu nhiều Quan Ngân hoặc Thần Binh / PVC 3 Sao để lọt Top 15',
    unlocked: wealthRank !== null,
    npcReaction: 'Thương hội, đấu giá đường và chủ tửu lâu kính trọng như thượng khách VIP, mở cửa giao dịch mật.',
  });

  return {
    summary: {
      mcName,
      factionName: factionDisplay,
      matchedSectId,
      isFactionlessOrHidden,
      realmLevel: realmTier.level,
      realmName: realmTier.name,
      innerArtName,
      innerLayer: displayLayer,
      isJianghuInnerArt: isJianghuHighTier,
      combatScore,
      righteousPoints,
      infamyPoints,
      wealthQuan,
      wealthDisplay,
      artifactCount,
      signatureArtifact,
      sectRank: mcOwnSectRank,
      risingEligible,
      risingEligibilityNote,
      risingRank,
      grandmasterRank,
      righteousRank,
      infamyRank,
      wealthRank,
    },
    activeSect,
    sectEntries: activeSectBuilt.entries,
    risingEntries,
    grandmasterEntries,
    righteousEntries,
    infamyEntries,
    wealthEntries,
    titles,
  };
}
