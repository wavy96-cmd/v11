import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Award,
  Backpack,
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronDown,
  Coins,
  Compass,
  Flame,
  Gem,
  HelpCircle,
  Map as MapIcon,
  MapPin,
  Megaphone,
  PawPrint,
  ScrollText,
  Send,
  Shield,
  Shirt,
  Skull,
  Sparkles,
  Swords,
  Target,
  Trash2,
  Trophy,
  UserRound,
  Users,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import type {
  MvuEquipmentLoadout,
  MvuEquipmentSlotKey,
  MvuInventoryItem,
  MvuObjectiveItem,
  MvuRelationItem,
  MvuRumorItem,
  MvuSnapshot,
  MvuTechniqueItem,
  MvuTechniqueMove,
  WorldLorebookEntry,
} from '../types/ark';
import {
  getMvuAffinityMeta,
  getMvuEquipmentSlotMeta,
  getMvuVitalPercent,
  inferEquipmentSlotFromItem,
  isMvuVitalDanger,
  MVU_EQUIPMENT_SLOT_KEYS,
  parseMvuAffinity,
  resolveMvuFactionAlignment,
  resolveMvuMoveStatusTone,
  resolveMvuQualityTier,
  resolveMvuRumorStatusTone,
  resolveMvuTitleTier,
  resolveTechniqueFragmentProgress,
  resolveTechniqueLayerProgress,
  resolveTechniqueMoves,
  resolveTechniqueQuality,
  type MvuAffinityTone,
  type MvuItemQualityTier,
  type MvuMoveStatusTone,
  type MvuRumorStatusTone,
  type MvuTitleTier,
} from '../utils/mvuState';
import {
  detectHighestWuxiaInnerArtRank,
  extractLayerNumberFromTechnique,
  findWuxiaRealmTierInText,
  getWuxiaInnerArtRankBySystemAndLayer,
  matchWuxiaInnerArtSpec,
} from '../utils/wuxiaJianghuRank';
import {
  resolveWuxiaMountProfile,
  resolveWuxiaPetProfile,
  WUXIA_MOUNT_CATALOG,
  WUXIA_PET_CATALOG,
} from '../data/wuxiaMountPetCatalog';
import {
  aggregateEquippedWuxiaPvcBonuses,
  ensureWuxiaPvcEquippedItem,
  ensureWuxiaPvcInventoryItem,
  formatPvcCombatChips,
  formatPvcStatChips,
  getWuxiaPvcTierMeta,
  inferWuxiaPvcSlot,
  resolveWuxiaPvcTier,
  type AggregatedPvcBonuses,
} from '../utils/wuxiaPvcEngine';
import {
  resolveEffectiveMvuPortrait,
  type MvuSessionImageOption,
} from '../utils/portraitImageCompress';
import { ResolvedAvatarImage } from './ResolvedAvatarImage';
import { MvuPortraitPickerModal } from './MvuPortraitPickerModal';
import { WuxiaLeaderboardTab } from './WuxiaLeaderboardTab';
import { WuxiaWorldMapTab } from './WuxiaWorldMapTab';

export type WuxiaChronicleTabId =
  | 'destiny'
  | 'techniques'
  | 'inventory'
  | 'relations'
  | 'rumors'
  | 'leaderboard'
  | 'map';

interface WuxiaChronicleMvuProps {
  snapshot: MvuSnapshot | null;
  lorebook: WorldLorebookEntry[];
  mcName: string;
  mcAvatarData?: string;
  sessionGallery?: MvuSessionImageOption[];
  storyDateLabel?: string;
  currentPageIndex: number;
  sourcePageIndex: number | null;
  isLiveStream?: boolean;
  onClose: () => void;
  onInjectAction: (actionText: string) => void;
  onUpdatePortrait?: (nextPortrait: string | null) => void;
  onEquipInventoryItem?: (
    item: MvuInventoryItem,
    invIndex: number,
    targetSlot: MvuEquipmentSlotKey,
  ) => void;
  onUnequipSlot?: (slot: MvuEquipmentSlotKey) => void;
  onDeleteInventoryItem?: (item: MvuInventoryItem, invIdx: number) => void;
  onDeleteRelation?: (targetName: string) => void;
  onDismissObjective?: (targetTitle: string) => void;
  onEquipLeaderboardTitle?: (title: string, tier: MvuTitleTier) => void;
  onUnequipLeaderboardTitle?: () => void;
}

interface QuickActionDef {
  id: string;
  label: string;
  prompt: string;
  primary?: boolean;
}

interface FiveElementStat {
  key: string;
  label: string;
  subLabel: string;
  baseValue: number;
  pvcBonus: number;
  value: number;
  max: number;
  accent: string;
}

const HERO_PVC_SLOTS: MvuEquipmentSlotKey[] = ['outfit', 'weapon', 'mount', 'pet'];

function isEmptyPlaceholder(val?: string): boolean {
  const s = (val || '').trim().toLowerCase();
  return (
    !s ||
    s === 'chưa có' ||
    s === 'chưa rõ' ||
    s === 'không' ||
    s === 'không có' ||
    s === 'none' ||
    s === 'n/a' ||
    s === '-'
  );
}

function getSlotIcon(slot: MvuEquipmentSlotKey) {
  switch (slot) {
    case 'outfit':
      return Shirt;
    case 'weapon':
      return Swords;
    case 'mount':
      return Wind;
    case 'pet':
      return PawPrint;
    case 'accessory':
    default:
      return Gem;
  }
}

function getParchmentQualityStyle(
  tier: MvuItemQualityTier,
  customLabel?: string,
): {
  label: string;
  text: string;
  border: string;
  bg: string;
} {
  switch (tier) {
    case 'than_thoai':
      return {
        label: customLabel || 'Thần Thoại',
        text: 'text-[#9a1c1c]',
        border: 'border-[#b51d1d]/60',
        bg: 'bg-[#b51d1d]/10',
      };
    case 'tuyet_the':
      return {
        label: customLabel || 'Tuyệt Thế',
        text: 'text-[#8c5a00]',
        border: 'border-[#b8860b]/70',
        bg: 'bg-[#b8860b]/14',
      };
    case 'thuong_pham':
      return {
        label: customLabel || 'Thượng Phẩm',
        text: 'text-[#136f63]',
        border: 'border-[#136f63]/55',
        bg: 'bg-[#136f63]/10',
      };
    case 'pham':
    default:
      return {
        label: customLabel || 'Phàm Phẩm',
        text: 'text-[#554632]',
        border: 'border-[#8f7958]/45',
        bg: 'bg-[#e8dcc4]/70',
      };
  }
}

function getParchmentTitleClass(tier: MvuTitleTier): string {
  switch (tier) {
    case 'than_thoai':
      return 'border-[#b8860b] bg-[#b8860b]/18 text-[#7a4f00]';
    case 'ma_dau':
      return 'border-[#b51d1d] bg-[#b51d1d]/12 text-[#9b1616]';
    case 'tuyet_the':
      return 'border-[#6b3fa0]/70 bg-[#6b3fa0]/12 text-[#522b80]';
    case 'cao_thu':
      return 'border-[#136f63]/70 bg-[#136f63]/12 text-[#0f574d]';
    default:
      return 'border-[#8c7450]/60 bg-[#e8dcc4] text-[#4a3b28]';
  }
}

function getParchmentAffinityStyle(tone: MvuAffinityTone): {
  text: string;
  bar: string;
} {
  switch (tone) {
    case 'hostile':
      return { text: 'text-[#9e1717]', bar: 'bg-[#b51d1d]' };
    case 'wary':
      return { text: 'text-[#b54708]', bar: 'bg-[#d97706]' };
    case 'devoted':
      return { text: 'text-[#8c1d40]', bar: 'bg-[#b83260]' };
    case 'friendly':
      return { text: 'text-[#0e6251]', bar: 'bg-[#136f63]' };
    case 'neutral':
    default:
      return { text: 'text-[#6b5b44]', bar: 'bg-[#947d5b]' };
  }
}

function getMoveToneClass(tone: MvuMoveStatusTone): string {
  switch (tone) {
    case 'learned':
      return 'border-[#136f63]/60 bg-[#136f63]/12 text-[#0f574d]';
    case 'training':
      return 'border-[#b8860b]/70 bg-[#b8860b]/14 text-[#7a4f00]';
    case 'locked':
    default:
      return 'border-[#8f7958]/45 bg-[#e8dcc4]/80 text-[#554632]';
  }
}

function getRumorStyle(tone: MvuRumorStatusTone): {
  border: string;
  bg: string;
  text: string;
  Icon: typeof Flame;
} {
  switch (tone) {
    case 'hot':
      return {
        border: 'border-[#b51d1d]/65',
        bg: 'bg-[#b51d1d]/10',
        text: 'text-[#9e1717]',
        Icon: Flame,
      };
    case 'verified':
      return {
        border: 'border-[#136f63]/60',
        bg: 'bg-[#136f63]/12',
        text: 'text-[#0f574d]',
        Icon: CheckCircle2,
      };
    default:
      return {
        border: 'border-[#b8860b]/60',
        bg: 'bg-[#b8860b]/12',
        text: 'text-[#7a5000]',
        Icon: HelpCircle,
      };
  }
}

function parseAlignmentMeter(reputationRaw: string): {
  righteous: number;
  infamy: number;
  hasNumbers: boolean;
  label: string;
  balancePct: number; // 0 = pure infamy, 50 = neutral, 100 = pure righteous
} {
  const raw = reputationRaw.trim();
  const rightMatch = /(?:hiệp\s*nghĩa|chính\s*khí|danh\s*vọng|thiện\s*danh)\s*[:=]?\s*([+-]?\d+)/i.exec(raw);
  const infamyMatch = /(?:ác\s*danh|sát\s*khí|sát\s*nghiệp|tà\s*danh|ma\s*tính)\s*[:=]?\s*([+-]?\d+)/i.exec(raw);

  const righteous = rightMatch ? Math.max(0, Number(rightMatch[1]) || 0) : 0;
  const infamy = infamyMatch ? Math.max(0, Number(infamyMatch[1]) || 0) : 0;
  const hasNumbers = Boolean(rightMatch || infamyMatch);

  if (hasNumbers) {
    const total = righteous + infamy;
    const balancePct =
      total === 0 ? 50 : Math.round(50 + ((righteous - infamy) / Math.max(total, 100)) * 50);
    const label =
      righteous > infamy + 15
        ? 'Hiệp Khí Lẫm Liệt'
        : infamy > righteous + 15
          ? 'Tà Khí Trùng Thiên'
          : righteous > 0 || infamy > 0
            ? 'Bán Chính Bán Tà'
            : 'Chưa Định Chính Tà';
    return {
      righteous,
      infamy,
      hasNumbers: true,
      label,
      balancePct: Math.max(4, Math.min(96, balancePct)),
    };
  }

  const lower = raw.toLowerCase();
  if (/ma\s*đầu|huyết\s*lệnh|ác\s*danh|tà\s*đạo|tàn\s*nhẫn|sát\s*thần/i.test(lower)) {
    return { righteous: 0, infamy: 65, hasNumbers: false, label: 'Ác Danh Viễn Dương', balancePct: 22 };
  }
  if (/hiệp|chính\s*nghĩa|nghĩa\s*hiệp|quân\s*tử|nhân\s*từ|chính\s*đạo/i.test(lower)) {
    return { righteous: 65, infamy: 0, hasNumbers: false, label: 'Hiệp Danh Giang Hồ', balancePct: 78 };
  }
  return { righteous: 0, infamy: 0, hasNumbers: false, label: 'Chưa Định Chính Tà', balancePct: 50 };
}

function inferInnerArtElement(
  techText: string,
  spiritRoot?: string,
): { label: 'Dương Cương' | 'Âm Nhu' | 'Thái Cực'; badgeClass: string } {
  const combined = `${techText} ${spiritRoot || ''}`.toLowerCase();
  if (
    /dương\s*cương|cương\s*mãnh|chí\s*dương|cửu\s*dương|tàn\s*dương|tử\s*hà|hàng\s*long|dịch\s*cân|la\s*hán|thiếu\s*lâm|cái\s*bang|huyết\s*đao|kim\s*chung|long\s*tượng|hỏa|lửa|thiêu/i.test(
      combined,
    )
  ) {
    return {
      label: 'Dương Cương',
      badgeClass: 'border-[#b51d1d]/55 bg-[#b51d1d]/10 text-[#9b1616]',
    };
  }
  if (
    /âm\s*nhu|chí\s*âm|cửu\s*âm|băng\s*tâm|hàn\s*băng|minh\s*ngọc|ngọc\s*nữ|nga\s*mi|cực\s*lạc|độc\s*thiềm|bắc\s*minh|tịch\s*tà|mị\s*ảnh|đường\s*môn|hàn|băng|tuyết/i.test(
      combined,
    )
  ) {
    return {
      label: 'Âm Nhu',
      badgeClass: 'border-[#1d5b84]/55 bg-[#1d5b84]/10 text-[#144769]',
    };
  }
  return {
    label: 'Thái Cực',
    badgeClass: 'border-[#136f63]/55 bg-[#136f63]/10 text-[#0f574d]',
  };
}

function inferWeatherAndEra(
  storyDateLabel?: string,
  location?: string,
  condition?: string,
): { eraText: string; locationText: string; weatherText: string } {
  const rawDate = (storyDateLabel || '').trim();
  const eraText = rawDate || 'Gia Tĩnh năm thứ 18';
  const locationText = (location || '').trim() || 'Trung Nguyên Giang Hồ';
  const condLow = `${condition || ''} ${rawDate}`.toLowerCase();

  let weatherText = 'Gió Nhẹ · Trời Quang';
  if (/mưa|bão|lũ|ẩm\s*ướt/i.test(condLow)) weatherText = 'Mưa Phùn Giang Nam';
  else if (/tuyết|băng|lạnh|đông/i.test(condLow)) weatherText = 'Sương Hàn Tuyết Phủ';
  else if (/đêm|tối|trăng|canh/i.test(condLow)) weatherText = 'Nguyệt Lãnh Đêm Sâu';
  else if (/sương|mù|rừng/i.test(condLow)) weatherText = 'Sương Mù Giăng Lối';
  else if (/nắng|sa\s*mạc|tây\s*vực/i.test(condLow)) weatherText = 'Nắng Gắt Phong Sa';

  return { eraText, locationText, weatherText };
}

function computeRagePercent(
  hpPct: number,
  qiPct: number,
  condition: string,
  realmLevel: number,
): number {
  const lower = condition.toLowerCase();
  if (/cuồng\s*nộ|tẩu\s*hỏa|sát\s*ý\s*bùng|quyết\s*chiến|tử\s*chiến/i.test(lower)) {
    return 92;
  }
  if (/trọng\s*thương|nguy\s*kịch|đổ\s*máu|chiến\s*đấu|giao\s*tranh|bị\s*thương/i.test(lower)) {
    return Math.min(95, Math.max(55, Math.round(100 - hpPct * 0.65)));
  }
  const deficitBoost = Math.round((100 - hpPct) * 0.55 + (100 - qiPct) * 0.15);
  const base = Math.min(35, 15 + Math.floor(realmLevel * 0.8));
  return Math.max(10, Math.min(100, base + deficitBoost));
}

function classifyWuxiaTechniques(
  techniques: MvuTechniqueItem[],
  factionHint?: string,
): {
  innerArts: MvuTechniqueItem[];
  supremeArts: MvuTechniqueItem[];
  qinggongArts: MvuTechniqueItem[];
  hiddenPoisonArts: MvuTechniqueItem[];
} {
  const innerArts: MvuTechniqueItem[] = [];
  const supremeArts: MvuTechniqueItem[] = [];
  const qinggongArts: MvuTechniqueItem[] = [];
  const hiddenPoisonArts: MvuTechniqueItem[] = [];

  for (const tech of techniques) {
    const cat = (tech.category || '').toLowerCase();
    const name = (tech.name || '').toLowerCase();
    const combined = `${cat} ${name}`;

    const isMatchedInner = Boolean(matchWuxiaInnerArtSpec(tech.name, factionHint));
    const isQinggong =
      /khinh\s*công|thân\s*pháp|bộ\s*pháp|đạp\s*ba|lăng\s*ba|nhạn\s*hành|xuyên\s*vân|phù\s*diêu|thần\s*hành|thảo\s*thượng\s*phi|thượng\s*thiên\s*thê/i.test(
        combined,
      );
    const isHiddenPoison =
      /ám\s*khí|kỳ\s*độc|độc\s*công|độc\s*thuật|ngân\s*châm|phi\s*tiêu|tụ\s*tiễn|bạo\s*vũ\s*lê\s*hoa|mạn\s*thiên\s*hoa\s*vũ|châm\s*pháp|hạ\s*độc|cổ\s*độc|kỳ\s*môn|trận\s*pháp|cầm\s*âm/i.test(
        combined,
      );
    const isInner =
      isMatchedInner ||
      /nội\s*công|tâm\s*pháp|chân\s*kinh|thần\s*công|bảo\s*điển|tâm\s*quyết|nội\s*kình|công\s*quyết|huyền\s*công/i.test(
        combined,
      );

    if (isInner && !isQinggong) {
      innerArts.push(tech);
    } else if (isQinggong) {
      qinggongArts.push(tech);
    } else if (isHiddenPoison) {
      hiddenPoisonArts.push(tech);
    } else {
      supremeArts.push(tech);
    }
  }

  return { innerArts, supremeArts, qinggongArts, hiddenPoisonArts };
}

function buildFiveElementAttributes(
  realmLevel: number,
  elementLabel: 'Dương Cương' | 'Âm Nhu' | 'Thái Cực',
  pvcBonuses: AggregatedPvcBonuses,
  techniquesCount: number,
): FiveElementStat[] {
  const base = 36 + realmLevel * 9 + Math.min(24, techniquesCount * 2);

  const mods =
    elementLabel === 'Dương Cương'
      ? { luc: 1.18, than: 0.96, noi: 1.0, canh: 1.04, the: 1.2 }
      : elementLabel === 'Âm Nhu'
        ? { luc: 0.94, than: 1.18, noi: 1.2, canh: 1.06, the: 0.98 }
        : { luc: 1.06, than: 1.08, noi: 1.12, canh: 1.16, the: 1.08 };

  const rawRows = [
    {
      key: 'luc_tay',
      label: 'Lực Tay',
      subLabel: 'Cương Kình · Ngoại Công',
      baseValue: Math.round(base * mods.luc),
      pvcBonus: pvcBonuses.stats.lucTay,
      accent: 'bg-[#a81c1c]',
    },
    {
      key: 'than_phap',
      label: 'Thân Pháp',
      subLabel: 'Khinh Linh · Thân Thủ',
      baseValue: Math.round(base * mods.than),
      pvcBonus: pvcBonuses.stats.thanPhap,
      accent: 'bg-[#1d5b84]',
    },
    {
      key: 'noi_tuc',
      label: 'Nội Tức',
      subLabel: 'Chân Khí · Hồi Phục',
      baseValue: Math.round(base * mods.noi),
      pvcBonus: pvcBonuses.stats.noiTuc,
      accent: 'bg-[#136f63]',
    },
    {
      key: 'canh_khi',
      label: 'Canh Khí',
      subLabel: 'Bạo Kích · Đỡ Đòn',
      baseValue: Math.round(base * mods.canh),
      pvcBonus: pvcBonuses.stats.canhKhi,
      accent: 'bg-[#b8860b]',
    },
    {
      key: 'the_phach',
      label: 'Thể Phách',
      subLabel: 'Khí Huyết · Hộ Thể',
      baseValue: Math.round(base * mods.the),
      pvcBonus: pvcBonuses.stats.thePhach,
      accent: 'bg-[#7c3d12]',
    },
  ];

  const highestVal = Math.max(
    120,
    ...rawRows.map((r) => r.baseValue + r.pvcBonus),
  );
  const cap = Math.ceil(highestVal * 1.12);

  return rawRows.map((r) => ({
    ...r,
    value: r.baseValue + r.pvcBonus,
    max: cap,
  }));
}

function buildTechniqueActions(tech: MvuTechniqueItem, mcName: string): QuickActionDef[] {
  const actor = mcName.trim() || 'Ta';
  const cat = `${tech.category || ''} ${tech.name || ''}`.toLowerCase();
  if (/nội\s*công|tâm\s*pháp|chân\s*kinh|thần\s*công|công\s*quyết|huyền\s*công/i.test(cat)) {
    return [
      {
        id: 'meditate',
        label: 'Vận công điều tức',
        primary: true,
        prompt: `${actor} khoanh chân ngưng thần, âm thầm vận chuyển ${tech.name} một vòng đại chu thiên để củng cố chân khí và cảm ngộ tầng tiếp theo.`,
      },
      {
        id: 'channel',
        label: 'Kích phát nội kình',
        prompt: `${actor} âm thầm thúc động ${tech.name}, chân khí lưu chuyển khắp kinh mạch, sẵn sàng ứng biến trước mọi biến cố.`,
      },
    ];
  }
  if (/khinh\s*công|thân\s*pháp|bộ\s*pháp/i.test(cat)) {
    return [
      {
        id: 'qinggong',
        label: 'Thi triển khinh công',
        primary: true,
        prompt: `${actor} nhấc mũi chân thi triển ${tech.name}, thân hình nhẹ bẫng như cánh nhạn lướt qua khoảng không.`,
      },
      {
        id: 'evade',
        label: 'Ẩn thân / Lùi bước',
        prompt: `${actor} mượn thế ${tech.name} lách mình sang bên, giữ khoảng cách an toàn quan sát động tĩnh xung quanh.`,
      },
    ];
  }
  return [
    {
      id: 'cast',
      label: 'Thi triển bộ võ học',
      primary: true,
      prompt: `${actor} vận kình thi triển ${tech.name}, chiêu thức liền mạch sắc bén hướng về mục tiêu trước mắt.`,
    },
    {
      id: 'practice',
      label: 'Luyện chiêu lĩnh ngộ',
      prompt: `${actor} tranh thủ diễn luyện lại các thức yếu của ${tech.name}, khắc sâu biến chiêu và nội kình phát lực.`,
    },
  ];
}

function buildInventoryActions(item: MvuInventoryItem, mcName: string): QuickActionDef[] {
  const actor = mcName.trim() || 'Ta';
  const slot = inferEquipmentSlotFromItem(item);
  const rawType = `${item.category || ''} ${item.name || ''}`;
  if (slot === 'outfit') {
    return [
      {
        id: 'wear',
        label: 'Thay y phục',
        primary: true,
        prompt: `${actor} thay bộ ${item.name}, chỉnh đốn vạt áo gọn gàng rồi bước ra ngoài.`,
      },
      {
        id: 'inspect',
        label: 'Xem kỹ chất liệu',
        prompt: `${actor} xem kỹ đường kim mũi chỉ và cơ quan ẩn trên ${item.name}.`,
      },
    ];
  }
  if (slot === 'weapon') {
    return [
      {
        id: 'draw',
        label: 'Rút binh khí',
        primary: true,
        prompt: `${actor} nắm chặt ${item.name}, rút khỏi vỏ sẵn sàng lâm trận.`,
      },
      {
        id: 'polish',
        label: 'Kiểm tra binh khí',
        prompt: `${actor} khẽ miết dọc thân ${item.name}, cảm nhận hàn quang và độ bén của binh khí.`,
      },
    ];
  }
  if (slot === 'mount' || slot === 'pet') {
    return [
      {
        id: 'summon',
        label: slot === 'mount' ? 'Gọi tọa kỵ' : 'Gọi linh sủng',
        primary: true,
        prompt:
          slot === 'mount'
            ? `${actor} huýt sáo gọi ${item.name} tới bên cạnh, vỗ bờm rồi lên yên khởi hành.`
            : `${actor} khẽ gọi ${item.name} tới bên cạnh, ra hiệu cho nó đi cùng và cảnh giới xung quanh.`,
      },
    ];
  }
  if (/đan|dược|thuốc|hoàn|tán|trà|tửu|rượu|lương/i.test(rawType)) {
    return [
      {
        id: 'consume',
        label: 'Sử dụng ngay',
        primary: true,
        prompt: `${actor} lấy ${item.name} ra dùng ngay để hồi phục khí huyết và ổn định nội tức.`,
      },
    ];
  }
  if (/bí\s*kíp|tàn\s*quyển|cổ\s*phổ|kiếm\s*phổ|đao\s*phổ|mật\s*thư|quyển/i.test(rawType)) {
    return [
      {
        id: 'study',
        label: 'Mở ra lĩnh ngộ',
        primary: true,
        prompt: `${actor} mở ${item.name} ra cẩn thận nghiền ngẫm từng dòng khẩu quyết và hình vẽ kinh mạch bên trong.`,
      },
    ];
  }
  return [
    {
      id: 'use',
      label: 'Lấy ra xem xét',
      primary: true,
      prompt: `${actor} lấy ${item.name} ra kiểm tra kỹ lưỡng và tùy cơ ứng dụng vào tình thế trước mắt.`,
    },
  ];
}

function buildRelationActions(item: MvuRelationItem, mcName: string): QuickActionDef[] {
  const actor = mcName.trim() || 'Ta';
  const isFaction =
    /môn\s*phái|thế\s*lực|gia\s*tộc|bang\s*hội|bang\s*phái|giáo|triều\s*đình|cẩm\s*y\s*vệ/i.test(
      item.kind || '',
    );
  if (isFaction) {
    return [
      {
        id: 'inquire',
        label: 'Dò la động tĩnh',
        primary: true,
        prompt: `${actor} khẽ dò hỏi tin tức và động tĩnh gần đây của ${item.name} quanh vùng.`,
      },
      {
        id: 'contact',
        label: 'Tìm đến tiếp xúc',
        prompt: `${actor} cân nhắc tìm đường liên hệ hoặc bái phỏng người của ${item.name}.`,
      },
    ];
  }
  return [
    {
      id: 'approach',
      label: 'Bắt chuyện / Tiếp cận',
      primary: true,
      prompt: `${actor} chủ động bước tới gần ${item.name}, chắp tay mở lời bắt chuyện và thăm dò tình hình.`,
    },
    {
      id: 'whisper',
      label: 'Mật đàm / Gửi tin',
      prompt: `${actor} hạ giọng tìm cách mật đàm hoặc gửi mật thư riêng tới ${item.name}.`,
    },
    {
      id: 'observe',
      label: 'Dò xét khí tức',
      prompt: `${actor} giữ khoảng cách quan sát thần sắc, cử chỉ và nội lực thâm sâu của ${item.name}.`,
    },
  ];
}

function buildRumorActions(item: MvuRumorItem, mcName: string): QuickActionDef[] {
  const actor = mcName.trim() || 'Ta';
  const rawSource = (item.source || '').trim();
  const sourcePlace =
    !rawSource || /chưa\s*rõ|không\s*rõ|truyền\s*tai/i.test(rawSource)
      ? 'tửu lâu gần nhất'
      : rawSource;
  return [
    {
      id: 'investigate',
      label: 'Dò la tin đồn',
      primary: true,
      prompt: `${actor} ghé tới ${sourcePlace} gọi trà rượu, lặng lẽ dò la thực hư và đầu mối xoay quanh tin đồn "${item.title}".`,
    },
    {
      id: 'verify',
      label: 'Lên đường kiểm chứng',
      prompt: `${actor} thu xếp hành trang, trực tiếp lên đường hướng về nơi liên quan đến "${item.title}" để tự mình kiểm chứng.`,
    },
  ];
}

function CloudCornerFiligree({ position }: { position: 'tl' | 'tr' | 'bl' | 'br' }) {
  const flip =
    position === 'tr'
      ? 'scale-x-[-1]'
      : position === 'bl'
        ? 'scale-y-[-1]'
        : position === 'br'
          ? 'scale-[-1]'
          : '';
  const posClass =
    position === 'tl'
      ? 'left-0 top-0'
      : position === 'tr'
        ? 'right-0 top-0'
        : position === 'bl'
          ? 'bottom-0 left-0'
          : 'bottom-0 right-0';

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`pointer-events-none absolute z-10 h-5 w-5 text-[#b8860b] ${posClass} ${flip}`}
      fill="none"
    >
      <path
        d="M2 22V6.5C2 4 4 2 6.5 2H22"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M5.5 14C5.5 9.5 8.5 5.5 14 5.5"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeOpacity="0.85"
      />
      <circle cx="6.2" cy="6.2" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function WuxiaChronicleMvu({
  snapshot,
  lorebook,
  mcName,
  mcAvatarData,
  sessionGallery = [],
  storyDateLabel,
  currentPageIndex,
  sourcePageIndex,
  isLiveStream = false,
  onClose,
  onInjectAction,
  onUpdatePortrait,
  onEquipInventoryItem,
  onUnequipSlot,
  onDeleteInventoryItem,
  onDeleteRelation,
  onDismissObjective,
  onEquipLeaderboardTitle,
  onUnequipLeaderboardTitle,
}: WuxiaChronicleMvuProps) {
  const [activeTab, setActiveTab] = useState<WuxiaChronicleTabId>('destiny');
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const [expandedMoveKey, setExpandedMoveKey] = useState<string | null>(null);
  const [pickingSlot, setPickingSlot] = useState<MvuEquipmentSlotKey | null>(null);
  const [showMountPetGuide, setShowMountPetGuide] = useState<'mount' | 'pet' | null>(null);
  const [showDeceased, setShowDeceased] = useState(false);
  const [portraitPickerOpen, setPortraitPickerOpen] = useState(false);

  useEffect(() => {
    setExpandedKey(null);
    setExpandedMoveKey(null);
    setPickingSlot(null);
    setShowMountPetGuide(null);
  }, [activeTab, sourcePageIndex]);

  useEffect(() => {
    setExpandedMoveKey(null);
  }, [expandedKey]);

  const techniques = snapshot?.techniques || [];
  const inventory = snapshot?.inventory || [];
  const relations = snapshot?.relations || [];
  const objectives = snapshot?.objectives || [];
  const rumors = snapshot?.rumors || [];
  const destiny = snapshot?.destiny;
  const vitals = snapshot?.vitals;
  const equipment: MvuEquipmentLoadout = snapshot?.equipment || {};

  const livingRelations = useMemo(
    () => relations.filter((r) => !r.isDeceased),
    [relations],
  );
  const deceasedRelations = useMemo(
    () => relations.filter((r) => Boolean(r.isDeceased)),
    [relations],
  );

  const equippedCount = useMemo(
    () => MVU_EQUIPMENT_SLOT_KEYS.filter((k) => Boolean(equipment[k]?.name)).length,
    [equipment],
  );

  const effectivePortrait = useMemo(
    () => resolveEffectiveMvuPortrait(snapshot?.portraitImage, mcAvatarData),
    [snapshot?.portraitImage, mcAvatarData],
  );

  const displayName = destiny?.name?.trim() || mcName.trim() || 'Vô Danh Hiệp Khách';
  const rawTitle = (destiny?.title || '').trim();
  const titleEmpty = isEmptyPlaceholder(rawTitle);
  const titleTier = resolveMvuTitleTier(rawTitle, destiny?.titleTier);

  const rawFaction = (destiny?.faction || '').trim();
  const factionDisplay = isEmptyPlaceholder(rawFaction) ? 'Vô Môn Phái' : rawFaction;
  const factionAlignment = resolveMvuFactionAlignment(
    factionDisplay,
    destiny?.factionAlignment,
  );
  const rawGuild = (destiny?.guild || '').trim();
  const hasGuild = !isEmptyPlaceholder(rawGuild);

  // Sync GOSU Auto-Rank for Vermilion Seal Stamp
  const detectedGosuRank = useMemo(
    () => (snapshot ? detectHighestWuxiaInnerArtRank(snapshot) : null),
    [snapshot],
  );
  const realmDisplay =
    detectedGosuRank?.tier.realmName ||
    destiny?.realm?.trim() ||
    'Sơ Khuy Môn Kính';
  const realmTierObj = findWuxiaRealmTierInText(realmDisplay);
  const realmLevel = detectedGosuRank?.tier.realmLevel || realmTierObj?.level || 3;

  // Vitals: HP (Khí Huyết), MP (Nội Lực), Rage (Nộ Khí)
  const hpStat = vitals?.hp || { current: 100, max: 100 };
  const qiStat = vitals?.qi || { current: 100, max: 100 };
  const hpPct = getMvuVitalPercent(hpStat);
  const qiPct = getMvuVitalPercent(qiStat);
  const vitalDanger = isMvuVitalDanger(vitals, destiny?.bodyStatus);
  const vitalConditionDisplay =
    vitals?.condition?.trim() || destiny?.bodyStatus?.trim() || 'Khí tức bình hòa';
  const ragePct = useMemo(
    () => computeRagePercent(hpPct, qiPct, vitalConditionDisplay, realmLevel),
    [hpPct, qiPct, vitalConditionDisplay, realmLevel],
  );

  // Currency & Reputation
  const inferredCurrency = useMemo(() => {
    if (vitals?.currency?.trim()) return vitals.currency.trim();
    const moneyItem = inventory.find((it) =>
      /ngân\s*lượng|quan\s*ngân|toái\s*ngân|lạng\s*bạc|vàng/i.test(
        `${it.category || ''} ${it.name}`,
      ),
    );
    if (moneyItem) {
      return moneyItem.quantity && moneyItem.quantity !== '1'
        ? `${moneyItem.quantity} ${moneyItem.name}`
        : moneyItem.name;
    }
    return '0 Quan Ngân · 0 Toái Ngân';
  }, [vitals?.currency, inventory]);

  const rawReputation =
    vitals?.reputation?.trim() ||
    destiny?.fortune?.trim() ||
    'Hiệp Nghĩa 0 · Ác Danh 0';
  const alignmentMeter = useMemo(
    () => parseAlignmentMeter(rawReputation),
    [rawReputation],
  );

  // Era, Location & Weather
  const headerMeta = useMemo(
    () => inferWeatherAndEra(storyDateLabel, destiny?.location, vitalConditionDisplay),
    [storyDateLabel, destiny?.location, vitalConditionDisplay],
  );

  // Classify techniques into 4 classical chapters
  const classifiedTechs = useMemo(
    () => classifyWuxiaTechniques(techniques, factionDisplay),
    [techniques, factionDisplay],
  );

  const primaryInnerArt = classifiedTechs.innerArts[0];
  const activeElement = useMemo(
    () =>
      inferInnerArtElement(
        `${primaryInnerArt?.element || ''} ${primaryInnerArt?.name || ''} ${primaryInnerArt?.description || ''}`,
        destiny?.aptitude,
      ),
    [primaryInnerArt, destiny?.aptitude],
  );

  const pvcBonuses = useMemo(
    () => aggregateEquippedWuxiaPvcBonuses(equipment),
    [equipment],
  );

  const pvcCombatSummaryChips = useMemo(
    () => formatPvcCombatChips(pvcBonuses.combat),
    [pvcBonuses.combat],
  );

  const fiveElementStats = useMemo(
    () =>
      buildFiveElementAttributes(
        realmLevel,
        activeElement.label,
        pvcBonuses,
        techniques.length,
      ),
    [realmLevel, activeElement.label, pvcBonuses, techniques.length],
  );

  const meridianCount = Math.min(8, Math.max(1, Math.ceil(realmLevel / 3)));

  const syncLabel = isLiveStream
    ? `Trang ${currentPageIndex + 1} · Trực tiếp`
    : sourcePageIndex !== null && sourcePageIndex >= 0
      ? sourcePageIndex === currentPageIndex
        ? `Đồng bộ Trang ${sourcePageIndex + 1}`
        : `Giữ từ Trang ${sourcePageIndex + 1}`
      : `Trang ${currentPageIndex + 1}`;

  const tabs: Array<{
    id: WuxiaChronicleTabId;
    label: string;
    icon: typeof ScrollText;
    count: number | null;
  }> = [
    { id: 'destiny', label: 'Mệnh Cách', icon: UserRound, count: null },
    { id: 'techniques', label: 'Võ Học', icon: Swords, count: techniques.length },
    {
      id: 'inventory',
      label: 'Hành Trang',
      icon: Backpack,
      count: inventory.length + equippedCount,
    },
    { id: 'relations', label: 'Nhân Mạch', icon: Users, count: livingRelations.length },
    { id: 'rumors', label: 'Tin Đồn', icon: Megaphone, count: rumors.length },
    { id: 'leaderboard', label: 'Bảng Vàng', icon: Trophy, count: null },
    { id: 'map', label: 'Bản Đồ', icon: MapIcon, count: null },
  ];

  const handleOpenSlotPickerFromDestiny = (slot: MvuEquipmentSlotKey) => {
    setActiveTab('inventory');
    setPickingSlot(slot);
  };

  const renderTechniqueCard = (
    tech: MvuTechniqueItem,
    idx: number,
    sectionPrefix: string,
    isInnerSection: boolean,
  ) => {
    const key = `tech_${sectionPrefix}_${idx}_${tech.name}`;
    const expanded = expandedKey === key;
    const layerProg = resolveTechniqueLayerProgress(tech);
    const fragProg = resolveTechniqueFragmentProgress(tech);
    const { moves } = resolveTechniqueMoves(tech, 'wuxia');
    const resolvedQuality = resolveTechniqueQuality(tech, 'wuxia', lorebook);
    const qStyle = resolvedQuality
      ? getParchmentQualityStyle(resolvedQuality.tier, resolvedQuality.label)
      : null;
    const spec = isInnerSection
      ? matchWuxiaInnerArtSpec(tech.name, factionDisplay)
      : null;
    const parsedLayer = extractLayerNumberFromTechnique(tech);
    const gosuTier =
      spec && parsedLayer > 0
        ? getWuxiaInnerArtRankBySystemAndLayer(spec.system, parsedLayer)
        : null;
    const elemInfo = isInnerSection
      ? inferInnerArtElement(
          `${tech.element || ''} ${tech.name} ${tech.description || ''}`,
          destiny?.aptitude,
        )
      : null;
    const actions = buildTechniqueActions(tech, displayName);

    return (
      <div
        key={key}
        className="overflow-hidden border border-[#b8860b]/55 bg-[#fbf6ea] shadow-[0_1px_2px_rgba(28,25,21,0.06)] transition-colors"
      >
        <button
          type="button"
          onClick={() => setExpandedKey(expanded ? null : key)}
          aria-expanded={expanded}
          className="flex w-full items-start justify-between gap-2.5 px-3.5 py-3 text-left transition-colors hover:bg-[#f2e7cf]/70"
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-['Playfair_Display','Cinzel',Georgia,serif] text-[14.5px] font-bold text-[#1c1915]">
                {tech.name}
              </span>
              {elemInfo && (
                <span
                  className={`border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${elemInfo.badgeClass}`}
                >
                  {elemInfo.label}
                </span>
              )}
              {qStyle && (
                <span
                  className={`border px-1.5 py-0.5 text-[10px] font-semibold ${qStyle.border} ${qStyle.bg} ${qStyle.text}`}
                >
                  {qStyle.label}
                </span>
              )}
            </div>

            {/* Metadata line: category / GOSU auto-rank / fragment count */}
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-['Courier_Prime','JetBrains_Mono',monospace] text-[11px] text-[#554632] tabular-nums">
              {tech.category && <span>{tech.category}</span>}
              {tech.mastery && (
                <>
                  {tech.category && <span aria-hidden="true">·</span>}
                  <span className="font-bold text-[#1c1915]">{tech.mastery}</span>
                </>
              )}
              {gosuTier && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-bold text-[#b51d1d]">
                    [{gosuTier.realmName}]
                  </span>
                </>
              )}
              {spec && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#6b5b44]">{spec.systemLabel}</span>
                </>
              )}
              {fragProg && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-bold text-[#8c5a00]">
                    Tàn Quyển {fragProg.current}/{fragProg.max} mảnh
                  </span>
                </>
              )}
              {moves.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#136f63]">{moves.length} chiêu thức</span>
                </>
              )}
            </div>

            {/* Layer Progress Bar */}
            {layerProg && (
              <div className="mt-2">
                <div className="mb-1 flex items-center justify-between font-['Courier_Prime','JetBrains_Mono',monospace] text-[10.5px] text-[#554632] tabular-nums">
                  <span>
                    Tầng {layerProg.current}/{layerProg.max}
                  </span>
                  <span className="font-bold text-[#1c1915]">{layerProg.pct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden border border-[#b8860b]/40 bg-[#e8dcc4]">
                  <div
                    className={`h-full transition-all duration-300 ${
                      isInnerSection ? 'bg-[#136f63]' : 'bg-[#b8860b]'
                    }`}
                    style={{ width: `${layerProg.pct}%` }}
                  />
                </div>
              </div>
            )}

            {/* Fragment Progress Bar */}
            {fragProg && (
              <div className="mt-2">
                <div className="mb-1 flex items-center justify-between font-['Courier_Prime','JetBrains_Mono',monospace] text-[10.5px] text-[#7a5000] tabular-nums">
                  <span>
                    Cổ Phổ / Tàn Quyển · {fragProg.stage}
                  </span>
                  <span className="font-bold">
                    {fragProg.current}/{fragProg.max} mảnh
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden border border-[#b8860b]/45 bg-[#e8dcc4]">
                  <div
                    className="h-full bg-[#b51d1d] transition-all duration-300"
                    style={{ width: `${fragProg.pct}%` }}
                  />
                </div>
              </div>
            )}

            {tech.description && (
              <p
                className={`mt-1.5 text-xs leading-relaxed text-[#3f3324] ${
                  expanded ? '' : 'line-clamp-2'
                }`}
              >
                {tech.description}
              </p>
            )}
          </div>

          <ChevronDown
            className={`mt-1 h-4 w-4 shrink-0 text-[#6b5b44] transition-transform duration-150 ${
              expanded ? 'rotate-180 text-[#1c1915]' : ''
            }`}
          />
        </button>

        {expanded && (
          <div className="space-y-3 border-t border-[#b8860b]/35 bg-[#efe4cc]/80 px-3.5 py-3">
            {/* Sub-moves list */}
            {moves.length > 0 && (
              <div className="space-y-1.5">
                <div className="font-['Courier_Prime','JetBrains_Mono',monospace] text-[10.5px] font-bold uppercase tracking-wider text-[#554632]">
                  Chiêu Thức Thuộc Bộ ({moves.length})
                </div>
                <div className="space-y-1.5">
                  {moves.map((mv: MvuTechniqueMove, mIdx: number) => {
                    const mvKey = `${key}_mv_${mIdx}_${mv.name}`;
                    const mvExpanded = expandedMoveKey === mvKey;
                    const mvTone = resolveMvuMoveStatusTone(mv.status);
                    return (
                      <div
                        key={mvKey}
                        className="border border-[#b8860b]/40 bg-[#fbf6ea]"
                      >
                        <button
                          type="button"
                          onClick={() => setExpandedMoveKey(mvExpanded ? null : mvKey)}
                          className="flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left text-xs hover:bg-[#f2e7cf]/60"
                        >
                          <div className="min-w-0 flex-1">
                            <span className="font-bold text-[#1c1915]">{mv.name}</span>
                            {mv.status && (
                              <span
                                className={`ml-2 inline-block border px-1.5 py-0.5 text-[10px] font-semibold ${getMoveToneClass(
                                  mvTone,
                                )}`}
                              >
                                {mv.status}
                              </span>
                            )}
                          </div>
                          <ChevronDown
                            className={`h-3.5 w-3.5 shrink-0 text-[#6b5b44] transition-transform ${
                              mvExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        {mvExpanded && (
                          <div className="space-y-2 border-t border-[#b8860b]/25 bg-[#f4ecdc] px-2.5 py-2 text-xs text-[#3f3324]">
                            {mv.description && (
                              <p className="leading-relaxed">{mv.description}</p>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                onInjectAction(
                                  `${displayName} vận kình thi triển chiêu "${mv.name}" thuộc bộ ${tech.name}, xuất thủ sắc bén chuẩn xác.`,
                                )
                              }
                              className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#b51d1d] bg-[#b51d1d] px-3 py-1.5 text-[11px] font-bold text-[#fbf6ea] transition-colors hover:bg-[#931414]"
                            >
                              <Send className="h-3 w-3" />
                              <span>Thi triển chiêu này</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quick actions */}
            <div className="flex flex-wrap items-center gap-2">
              {actions.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => onInjectAction(act.prompt)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 px-3 py-1.5 text-xs font-bold transition-colors ${
                    act.primary
                      ? 'border border-[#1c1915] bg-[#1c1915] text-[#f4ecdc] hover:bg-[#b51d1d] hover:border-[#b51d1d]'
                      : 'border border-[#b8860b]/70 bg-[#fbf6ea] text-[#3a2f21] hover:bg-[#e8dcc4]'
                  }`}
                >
                  <Send className="h-3 w-3 shrink-0" />
                  <span>{act.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className={`relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl border-2 border-[#b8860b] bg-[#f4ecdc] text-[#1c1915] shadow-[0_24px_60px_rgba(0,0,0,0.68)] transition-all duration-200 sm:rounded-xl ${
        activeTab === 'map'
          ? 'max-w-3xl'
          : activeTab === 'leaderboard'
            ? 'max-w-2xl'
            : 'max-w-2xl'
      }`}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Subtle parchment inner frame border */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[3px] z-20 rounded-t-[13px] border border-[#b8860b]/35 sm:rounded-[9px]"
      />

      {/* Mobile grab bar */}
      <div className="flex justify-center bg-[#e8dcc4] pt-2 pb-1 sm:hidden">
        <div className="h-1 w-10 rounded-full bg-[#8c7450]/45" />
      </div>

      {/* =====================================================================
          1. ĐẦU MẬT LỤC (CLASSICAL MASTHEAD HEADER)
      ===================================================================== */}
      <div className="relative z-10 border-b-2 border-[#b8860b] bg-[#efe4cc]">
        {/* Top Archival Era, Location, Weather & Silver Currency Ribbon */}
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-[#b8860b]/45 bg-[#e6d7b8] px-3.5 py-1.5 sm:px-5">
          <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10.5px] font-semibold text-[#3f3222] tabular-nums">
            <span className="font-bold text-[#1c1915]">{headerMeta.eraText}</span>
            <span aria-hidden="true" className="text-[#9a7009]">·</span>
            <span className="inline-flex items-center gap-0.5 truncate">
              <MapPin className="h-3 w-3 shrink-0 text-[#b51d1d]" />
              <span className="truncate">{headerMeta.locationText}</span>
            </span>
            <span aria-hidden="true" className="hidden text-[#9a7009] sm:inline">·</span>
            <span className="hidden text-[#554632] sm:inline">{headerMeta.weatherText}</span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div
              className="inline-flex items-center gap-1 border border-[#b8860b]/60 bg-[#fbf6ea] px-2 py-0.5 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10.5px] font-bold text-[#7a4f00] tabular-nums"
              title="Ngân lượng hiện có (Quan Ngân / Toái Ngân)"
            >
              <Coins className="h-3 w-3 shrink-0 text-[#b8860b]" />
              <span className="max-w-[165px] truncate">{inferredCurrency}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng Mật Lục Giang Hồ"
              className="flex h-8 w-8 items-center justify-center border border-[#1c1915]/40 bg-[#fbf6ea] text-[#1c1915] transition-colors hover:border-[#b51d1d] hover:bg-[#b51d1d] hover:text-[#fbf6ea]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Main Classical Title + Carved Vermilion Realm Seal + Hiệp Nghĩa/Ác Danh */}
        <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 sm:px-5 sm:py-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 font-['Courier_Prime','JetBrains_Mono',monospace] text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#8c6408]">
              <ScrollText className="h-3 w-3 shrink-0" />
              <span className="truncate">ĐẠI MINH VÕ LÂM · {syncLabel}</span>
            </div>
            <h2 className="mt-0.5 font-['Cinzel','Playfair_Display',Georgia,serif] text-base font-extrabold tracking-wide text-[#1c1915] sm:text-xl">
              CỬU ÂM CHÂN KINH{' '}
              <span className="font-semibold text-[#8c6408]">— MẬT LỤC GIANG HỒ</span>
            </h2>

            {/* Hiệp Nghĩa / Ác Danh Dual Alignment Strip */}
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <div className="flex items-center gap-1.5">
                <span className="font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold uppercase text-[#136f63]">
                  Hiệp
                </span>
                <div className="relative h-1.5 w-24 overflow-hidden border border-[#8f7958]/60 bg-[#e6d7b8] sm:w-28">
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 left-1/2 w-[1px] bg-[#1c1915]/40"
                  />
                  {alignmentMeter.balancePct >= 50 ? (
                    <div
                      className="absolute inset-y-0 left-1/2 bg-[#136f63]"
                      style={{ width: `${alignmentMeter.balancePct - 50}%` }}
                    />
                  ) : (
                    <div
                      className="absolute inset-y-0 right-1/2 bg-[#b51d1d]"
                      style={{ width: `${50 - alignmentMeter.balancePct}%` }}
                    />
                  )}
                </div>
                <span className="font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold uppercase text-[#b51d1d]">
                  Ác
                </span>
              </div>
              <span className="truncate font-['Courier_Prime','JetBrains_Mono',monospace] text-[10.5px] font-semibold text-[#4c3f2e] tabular-nums">
                {rawReputation}
              </span>
            </div>
          </div>

          {/* Square Carved Vermilion Seal Stamp (Con dấu triện đỏ chu sa) */}
          <div
            title={`Cảnh Giới Thực Lực chuẩn Cửu Âm: ${realmDisplay}`}
            className="relative flex shrink-0 -rotate-[2deg] flex-col items-center justify-center border-2 border-[#b51d1d] bg-[#b51d1d]/[0.07] px-2.5 py-1.5 text-center shadow-[inset_0_0_0_1px_rgba(181,29,29,0.28)] sm:px-3"
          >
            <span className="font-['Courier_Prime','JetBrains_Mono',monospace] text-[8.5px] font-bold uppercase tracking-[0.2em] text-[#b51d1d]/85">
              CẢNH GIỚI
            </span>
            <span className="mt-0.5 max-w-[106px] font-['Cinzel','Playfair_Display',Georgia,serif] text-[11px] font-extrabold uppercase leading-tight tracking-wide text-[#b51d1d] sm:max-w-[128px] sm:text-xs">
              {realmDisplay}
            </span>
          </div>
        </div>
      </div>

      {/* =====================================================================
          2. THANH TAB 2 HÀNG SẮC NÉT (ZERO TEXT CLIPPING ON MOBILE)
      ===================================================================== */}
      <div
        role="tablist"
        aria-label="Các mục Mật Lục Giang Hồ"
        className="relative z-10 flex flex-wrap items-center gap-1.5 border-b border-[#b8860b]/55 bg-[#e8dcc4] px-3 py-2 sm:px-4"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex min-h-[36px] flex-1 basis-[calc(25%-6px)] items-center justify-center gap-1.5 border px-2 py-1.5 text-[11.5px] font-bold leading-normal whitespace-nowrap transition-colors sm:basis-auto sm:flex-initial sm:px-3 ${
                active
                  ? 'border-[#1c1915] bg-[#1c1915] text-[#f4ecdc] shadow-[inset_0_-2px_0_#b8860b]'
                  : 'border-[#b8860b]/50 bg-[#fbf6ea]/85 text-[#3a2f21] hover:border-[#8c6408] hover:bg-[#fbf6ea]'
              }`}
            >
              <Icon
                className={`h-3.5 w-3.5 shrink-0 ${
                  active ? 'text-[#e5b84b]' : 'text-[#8c6408]'
                }`}
              />
              <span>{tab.label}</span>
              {tab.count !== null && (
                <span
                  className={`font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] tabular-nums ${
                    active ? 'text-[#e5b84b]' : 'text-[#7c6648]'
                  }`}
                >
                  ({tab.count})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* =====================================================================
          3. SCROLLABLE CHRONICLE CONTENT BODY
      ===================================================================== */}
      <div className="relative z-10 flex-1 overflow-y-auto px-3.5 py-3.5 sm:px-5 sm:py-4">
        {activeTab === 'map' ? (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between border-b border-[#b8860b]/45 pb-2">
              <div>
                <div className="font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold uppercase tracking-widest text-[#8c6408]">
                  ĐẠI MINH DƯ ĐỊA CHÍ · BẢN ĐỒ HAI TẦNG
                </div>
                <h3 className="font-['Playfair_Display','Cinzel',Georgia,serif] text-sm font-bold text-[#1c1915]">
                  Bản Đồ Đại Minh &amp; Sơ Đồ Nội Thành Tương Tác
                </h3>
              </div>
              <span className="border border-[#b51d1d]/60 bg-[#b51d1d]/10 px-2 py-0.5 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold text-[#b51d1d]">
                {headerMeta.locationText}
              </span>
            </div>
            <div className="overflow-hidden border-2 border-[#b8860b] bg-[#14110e] p-2.5 text-slate-100 shadow-inner sm:p-3">
              <WuxiaWorldMapTab
                snapshot={snapshot}
                lorebook={lorebook}
                mcName={displayName}
                onInjectAction={onInjectAction}
              />
            </div>
          </div>
        ) : activeTab === 'leaderboard' ? (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between border-b border-[#b8860b]/45 pb-2">
              <div>
                <div className="font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold uppercase tracking-widest text-[#8c6408]">
                  BÁCH HIỂU ĐƯỜNG · THIÊN HẠ BẢNG VÀNG
                </div>
                <h3 className="font-['Playfair_Display','Cinzel',Georgia,serif] text-sm font-bold text-[#1c1915]">
                  Xếp Hạng Giang Hồ, Danh Hiệu &amp; Thần Binh
                </h3>
              </div>
              <span className="border border-[#b8860b]/70 bg-[#fbf6ea] px-2 py-0.5 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold text-[#7a4f00]">
                {realmDisplay}
              </span>
            </div>
            <div className="overflow-hidden border-2 border-[#b8860b] bg-[#14110e] p-2.5 text-slate-100 shadow-inner sm:p-3">
              <WuxiaLeaderboardTab
                snapshot={snapshot}
                mcName={displayName}
                activeTitle={titleEmpty ? '' : rawTitle}
                onEquipTitle={onEquipLeaderboardTitle}
                onUnequipTitle={onUnequipLeaderboardTitle}
                onInjectAction={onInjectAction}
              />
            </div>
          </div>
        ) : !snapshot ? (
          <div className="border border-[#b8860b]/60 bg-[#fbf6ea] px-5 py-8 text-center">
            <Compass className="mx-auto h-7 w-7 text-[#8c6408]" />
            <p className="mt-2.5 font-['Playfair_Display',Georgia,serif] text-base font-bold text-[#1c1915]">
              Chưa có bản ghi Mật Lục cho trang này
            </p>
            <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#554632]">
              Mật Lục Giang Hồ đồng bộ một chiều theo chính văn. Hãy tiếp tục một
              lượt truyện để ghi nhận Khí Huyết, Nội Lực, Võ Học, Phong Vật Chí,
              Nhân Mạch và Tin Đồn giang hồ.
            </p>
          </div>
        ) : activeTab === 'destiny' ? (
          <div className="space-y-4">
            {/* ===============================================================
                THẺ CHÂN DUNG HIỆP KHÁCH (HERO IDENTITY + 3 CỬU ÂM BARS)
            =============================================================== */}
            <div
              className={`border-2 p-3.5 transition-colors sm:p-4 ${
                vitalDanger
                  ? 'border-[#b51d1d] bg-[#fdf1ef]'
                  : 'border-[#b8860b]/75 bg-[#fbf6ea]'
              }`}
            >
              <div className="flex flex-col gap-3.5 sm:flex-row sm:items-stretch">
                {/* Clickable Classical Portrait Frame with Cloud-Motif Corners */}
                <div className="flex items-start gap-3 sm:block sm:shrink-0">
                  <button
                    type="button"
                    onClick={() => setPortraitPickerOpen(true)}
                    aria-label="Chọn hoặc đổi ảnh chân dung hiệp khách"
                    title="Bấm để tải ảnh từ máy, dán URL hoặc chọn từ Sảnh / Thư viện"
                    className="group relative aspect-[4/5] w-[88px] shrink-0 cursor-pointer overflow-hidden border-2 border-[#b8860b] bg-[#e6d7b8] p-1 transition-all hover:border-[#b51d1d] active:scale-[0.98] sm:w-[108px]"
                  >
                    <CloudCornerFiligree position="tl" />
                    <CloudCornerFiligree position="tr" />
                    <CloudCornerFiligree position="bl" />
                    <CloudCornerFiligree position="br" />

                    <div className="relative h-full w-full overflow-hidden border border-[#1c1915]/30 bg-[#dfd0b0]">
                      {effectivePortrait ? (
                        <ResolvedAvatarImage
                          src={effectivePortrait}
                          alt={displayName}
                          keyHint={`wuxia-chronicle-portrait-${displayName}`}
                          className="h-full w-full object-cover sepia-[0.10] contrast-[1.04] transition-transform duration-200 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center px-1 text-center text-[#5b4b36]">
                          <UserRound className="h-8 w-8 opacity-75" />
                          <span className="mt-1 font-['Courier_Prime','JetBrains_Mono',monospace] text-[9px] font-bold uppercase tracking-wider">
                            Chân Dung
                          </span>
                        </div>
                      )}
                    </div>

                    <span
                      aria-hidden="true"
                      className="absolute bottom-1.5 right-1.5 z-20 flex h-6 w-6 items-center justify-center border border-[#fbf6ea] bg-[#1c1915]/88 text-[#f4ecdc] transition-colors group-hover:bg-[#b51d1d]"
                    >
                      <Camera className="h-3 w-3" />
                    </span>
                  </button>

                  {/* Mobile inline name/title beside portrait */}
                  <div className="min-w-0 flex-1 sm:hidden">
                    <div className="font-['Playfair_Display','Cinzel',Georgia,serif] text-lg font-extrabold leading-tight text-[#1c1915]">
                      {displayName}
                    </div>
                    {!titleEmpty && (
                      <button
                        type="button"
                        onClick={() => setActiveTab('leaderboard')}
                        className={`mt-1 inline-flex max-w-full items-center gap-1 border px-2 py-0.5 text-[10.5px] font-bold ${getParchmentTitleClass(
                          titleTier,
                        )}`}
                      >
                        <Award className="h-3 w-3 shrink-0" />
                        <span className="truncate">{rawTitle}</span>
                      </button>
                    )}
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11.5px] font-medium text-[#4c3f2e]">
                      <span className="font-bold text-[#1c1915]">{factionDisplay}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#6b5b44]">
                        {factionAlignment === 'ac'
                          ? 'Tà Đạo'
                          : factionAlignment === 'hiep'
                            ? 'Chính Phái'
                            : 'Trung Lập'}
                      </span>
                      {hasGuild && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#8c6408]">Bang: {rawGuild}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Desktop Identity + 3 Classical Cửu Âm Progress Bars */}
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5">
                  {/* Desktop Identity Header */}
                  <div className="hidden sm:block">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-['Playfair_Display','Cinzel',Georgia,serif] text-xl font-extrabold leading-tight text-[#1c1915]">
                        {displayName}
                      </h3>
                      {!titleEmpty && (
                        <button
                          type="button"
                          onClick={() => setActiveTab('leaderboard')}
                          title="Mở Bảng Vàng & Danh Hiệu"
                          className={`inline-flex items-center gap-1 border px-2 py-0.5 text-[11px] font-bold transition-opacity hover:opacity-85 ${getParchmentTitleClass(
                            titleTier,
                          )}`}
                        >
                          <Award className="h-3 w-3 shrink-0" />
                          <span>{rawTitle}</span>
                        </button>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#4c3f2e]">
                      <span className="font-bold text-[#1c1915]">
                        Môn Phái: {factionDisplay}
                      </span>
                      <span aria-hidden="true" className="text-[#b8860b]">·</span>
                      <span>
                        {factionAlignment === 'ac'
                          ? 'Tà Đạo'
                          : factionAlignment === 'hiep'
                            ? 'Chính Phái'
                            : 'Giang Hồ Trung Lập'}
                      </span>
                      {hasGuild && (
                        <>
                          <span aria-hidden="true" className="text-[#b8860b]">·</span>
                          <span className="font-semibold text-[#7a4f00]">
                            Bang Hội: {rawGuild}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* 3 Cửu Âm Progress Bars: KHÍ HUYẾT / NỘI LỰC / NỘ KHÍ */}
                  <div className="space-y-2 border-t border-[#b8860b]/35 pt-2">
                    {/* KHÍ HUYẾT (HP — Deep Crimson #a81c1c) */}
                    <div>
                      <div className="mb-0.5 flex items-center justify-between font-['Courier_Prime','JetBrains_Mono',monospace] text-[11px] tabular-nums">
                        <span className="font-bold tracking-wider text-[#8c1515]">
                          KHÍ HUYẾT
                        </span>
                        <span className="font-bold text-[#1c1915]">
                          {hpStat.current}/{hpStat.max}{' '}
                          <span className="text-[#8c1515]">({hpPct}%)</span>
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden border border-[#8c1515]/50 bg-[#e8dcc4]">
                        <div
                          className="h-full bg-[#a81c1c] transition-all duration-300"
                          style={{ width: `${hpPct}%` }}
                        />
                      </div>
                    </div>

                    {/* NỘI LỰC (MP — Jade Green #136f63) */}
                    <div>
                      <div className="mb-0.5 flex items-center justify-between font-['Courier_Prime','JetBrains_Mono',monospace] text-[11px] tabular-nums">
                        <span className="font-bold tracking-wider text-[#0f5c52]">
                          NỘI LỰC
                        </span>
                        <span className="font-bold text-[#1c1915]">
                          {qiStat.current}/{qiStat.max}{' '}
                          <span className="text-[#0f5c52]">({qiPct}%)</span>
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden border border-[#136f63]/50 bg-[#e8dcc4]">
                        <div
                          className="h-full bg-[#136f63] transition-all duration-300"
                          style={{ width: `${qiPct}%` }}
                        />
                      </div>
                    </div>

                    {/* NỘ KHÍ (Rage — Antique Gold #d97706) */}
                    <div>
                      <div className="mb-0.5 flex items-center justify-between font-['Courier_Prime','JetBrains_Mono',monospace] text-[11px] tabular-nums">
                        <span className="font-bold tracking-wider text-[#9a5303]">
                          NỘ KHÍ
                        </span>
                        <span className="font-bold text-[#1c1915]">
                          {ragePct}/100{' '}
                          <span className="text-[#9a5303]">
                            {ragePct >= 80 ? '(Sẵn Nộ Chiêu)' : `(${ragePct}%)`}
                          </span>
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden border border-[#d97706]/55 bg-[#e8dcc4]">
                        <div
                          className="h-full bg-[#d97706] transition-all duration-300"
                          style={{ width: `${ragePct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Thể trạng / Condition line */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#b8860b]/25 pt-1.5 text-[11.5px]">
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        vitalDanger ? 'text-[#b51d1d]' : 'text-[#4c3f2e]'
                      }`}
                    >
                      {vitalDanger ? (
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#b51d1d]" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#8c6408]" />
                      )}
                      <span>Thể trạng: {vitalConditionDisplay}</span>
                    </span>
                    <span
                      className={`border px-1.5 py-0.5 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold uppercase ${activeElement.badgeClass}`}
                    >
                      Thuộc tính: {activeElement.label}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* ===============================================================
                BỐ CỤC 2 CỘT CỔ PHONG:
                - Cột Trái: Căn Cốt Ngũ Hành & Kỳ Kinh Bát Mạch
                - Cột Phải: 4 Ô Phong Vật Chí Đang Trang Bị
            =============================================================== */}
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {/* CỘT TRÁI: CĂN CỐT NGŨ HÀNH & KỲ KINH BÁT MẠCH */}
              <div className="flex flex-col gap-3">
                <div className="border border-[#b8860b]/65 bg-[#fbf6ea] p-3.5">
                  <div className="mb-2.5 flex items-center justify-between border-b border-[#b8860b]/40 pb-1.5">
                    <h4 className="font-['Cinzel','Playfair_Display',Georgia,serif] text-xs font-extrabold uppercase tracking-wider text-[#1c1915]">
                      Căn Cốt Ngũ Hành
                    </h4>
                    <div className="flex items-center gap-1.5 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold">
                      {pvcBonuses.totalStatSum > 0 && (
                        <span className="border border-[#136f63]/50 bg-[#136f63]/10 px-1.5 py-0 text-[#0f574d] tabular-nums">
                          PVC +{pvcBonuses.totalStatSum}
                        </span>
                      )}
                      <span className="text-[#8c6408]">
                        Bậc {realmLevel}/27
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {fiveElementStats.map((stat) => {
                      const pct = Math.min(100, Math.round((stat.value / stat.max) * 100));
                      return (
                        <div key={stat.key}>
                          <div className="mb-0.5 flex items-baseline justify-between gap-2">
                            <div className="flex items-baseline gap-1.5">
                              <span className="text-xs font-bold text-[#1c1915]">
                                {stat.label}
                              </span>
                              <span className="text-[10px] text-[#6b5b44]">
                                {stat.subLabel}
                              </span>
                            </div>
                            <span className="font-['Courier_Prime','JetBrains_Mono',monospace] text-xs font-bold text-[#1c1915] tabular-nums">
                              {stat.value}
                              {stat.pvcBonus > 0 && (
                                <span
                                  className="ml-1 text-[10px] font-bold text-[#136f63]"
                                  title={`Gốc ${stat.baseValue} + PVC ${stat.pvcBonus}`}
                                >
                                  (+{stat.pvcBonus} PVC)
                                </span>
                              )}
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden border border-[#b8860b]/35 bg-[#e8dcc4]">
                            <div
                              className={`h-full ${stat.accent} transition-all duration-300`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {(pvcCombatSummaryChips.length > 0 ||
                    pvcBonuses.tearResistantOutfit ||
                    pvcBonuses.passives.length > 0) && (
                    <div className="mt-3 space-y-2 border-t border-[#b8860b]/35 pt-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold uppercase tracking-wider text-[#7a4f00]">
                          Cộng Hưởng Thực Chiến PVC
                        </span>
                        {pvcBonuses.tearResistantOutfit && (
                          <span className="inline-flex items-center gap-1 border border-[#b51d1d]/55 bg-[#b51d1d]/10 px-1.5 py-0.5 font-['Courier_Prime','JetBrains_Mono',monospace] text-[9.5px] font-bold text-[#8f1414]">
                            <Shield className="h-2.5 w-2.5 shrink-0" />
                            <span>Bảo Y Kháng Rách</span>
                          </span>
                        )}
                      </div>

                      {pvcCombatSummaryChips.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {pvcCombatSummaryChips.map((chip) => (
                            <span
                              key={chip}
                              className="border border-[#b8860b]/55 bg-[#f4ecdc] px-1.5 py-0.5 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold text-[#7a4f00]"
                            >
                              {chip}
                            </span>
                          ))}
                        </div>
                      )}

                      {pvcBonuses.passives.length > 0 && (
                        <div className="space-y-1">
                          {pvcBonuses.passives.slice(0, 4).map((p, pIdx) => (
                            <div
                              key={`agg_p_${pIdx}_${p.itemName}`}
                              className="border-l-2 border-[#b51d1d]/65 bg-[#f4ecdc]/75 px-2 py-1 text-[10.5px] leading-snug text-[#3f3324]"
                            >
                              <span className="font-bold text-[#8f1414]">
                                [{p.itemName}]
                              </span>{' '}
                              {p.text}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Kỳ Kinh Bát Mạch */}
                <div className="border border-[#b8860b]/65 bg-[#fbf6ea] p-3.5">
                  <div className="mb-2 flex items-center justify-between border-b border-[#b8860b]/40 pb-1.5">
                    <h4 className="font-['Cinzel','Playfair_Display',Georgia,serif] text-xs font-extrabold uppercase tracking-wider text-[#1c1915]">
                      Kỳ Kinh Bát Mạch
                    </h4>
                    <span className="font-['Courier_Prime','JetBrains_Mono',monospace] text-[10.5px] font-bold text-[#136f63] tabular-nums">
                      Thông {meridianCount}/8 Mạch
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5 text-center">
                    {[
                      'Nhâm',
                      'Đốc',
                      'Xung',
                      'Đới',
                      'Âm Kiều',
                      'Dương Kiều',
                      'Âm Duy',
                      'Dương Duy',
                    ].map((meridian, mIdx) => {
                      const opened = mIdx < meridianCount;
                      return (
                        <div
                          key={meridian}
                          className={`border px-1 py-1 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold ${
                            opened
                              ? 'border-[#136f63]/55 bg-[#136f63]/12 text-[#0f574d]'
                              : 'border-[#b8860b]/30 bg-[#efe4cc]/60 text-[#8a785d]'
                          }`}
                        >
                          {meridian}
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#4c3f2e]">
                    {destiny?.bodyStatus?.trim()
                      ? destiny.bodyStatus
                      : `Chân khí vận chuyển ổn định theo hệ ${activeElement.label}, kinh mạch thông suốt.`}
                  </p>
                </div>
              </div>

              {/* CỘT PHẢI: 4 Ô PHONG VẬT CHÍ ĐANG TRANG BỊ */}
              <div className="flex flex-col border border-[#b8860b]/65 bg-[#fbf6ea] p-3.5">
                <div className="mb-2.5 flex items-center justify-between border-b border-[#b8860b]/40 pb-1.5">
                  <h4 className="font-['Cinzel','Playfair_Display',Georgia,serif] text-xs font-extrabold uppercase tracking-wider text-[#1c1915]">
                    4 Ô Phong Vật Chí
                  </h4>
                  <button
                    type="button"
                    onClick={() => setActiveTab('inventory')}
                    className="font-['Courier_Prime','JetBrains_Mono',monospace] text-[10.5px] font-bold text-[#8c6408] underline decoration-[#b8860b]/60 underline-offset-2 hover:text-[#b51d1d]"
                  >
                    Mở Hành Trang →
                  </button>
                </div>

                <div className="flex-1 space-y-2.5">
                  {HERO_PVC_SLOTS.map((slotKey) => {
                    const slotMeta = getMvuEquipmentSlotMeta(slotKey, 'wuxia');
                    const Icon = getSlotIcon(slotKey);
                    const rawEquipped = equipment[slotKey] || null;
                    const equipped = rawEquipped?.name
                      ? ensureWuxiaPvcEquippedItem(rawEquipped, slotKey).item
                      : null;
                    const mountProf =
                      slotKey === 'mount' && equipped?.name
                        ? resolveWuxiaMountProfile(equipped.name, equipped.effect)
                        : null;
                    const petProf =
                      slotKey === 'pet' && equipped?.name
                        ? resolveWuxiaPetProfile(equipped.name, equipped.effect)
                        : null;
                    const pvcTier = equipped
                      ? equipped.pvcTier ||
                        resolveWuxiaPvcTier(
                          equipped.quality ||
                            mountProf?.defaultQuality ||
                            petProf?.defaultQuality,
                          `${equipped.name} ${equipped.effect || ''}`,
                        )
                      : null;
                    const pvcTierMeta = pvcTier ? getWuxiaPvcTierMeta(pvcTier) : null;
                    const statChips = equipped
                      ? formatPvcStatChips(equipped.statBonuses)
                      : [];
                    const combatChips = equipped
                      ? formatPvcCombatChips(equipped.combatBonuses)
                      : [];
                    const passives = equipped?.passives || [];
                    const effectText =
                      equipped?.effect?.trim() ||
                      (mountProf
                        ? `${mountProf.skillName}: ${mountProf.skillDescription}`
                        : petProf
                          ? `${petProf.skillName}: ${petProf.skillDescription}`
                          : '');

                    return (
                      <div
                        key={slotKey}
                        className={`border p-2.5 transition-colors ${
                          equipped?.name
                            ? 'border-[#b8860b]/65 bg-[#f4ecdc]/85'
                            : 'border-dashed border-[#8f7958]/50 bg-[#efe4cc]/45'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 items-start gap-2">
                            <div
                              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center border ${
                                equipped?.name
                                  ? 'border-[#b8860b] bg-[#1c1915] text-[#e5b84b]'
                                  : 'border-[#8f7958]/45 bg-[#e8dcc4] text-[#6b5b44]'
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold uppercase tracking-wider text-[#6b5b44]">
                                  {slotMeta.shortLabel}
                                </span>
                                {pvcTierMeta && (
                                  <span
                                    className={`border px-1 py-0 text-[9.5px] font-bold ${pvcTierMeta.badgeClass}`}
                                  >
                                    {pvcTierMeta.shortLabel}
                                  </span>
                                )}
                                {equipped?.tearResistant && (
                                  <span className="inline-flex items-center gap-0.5 border border-[#b51d1d]/55 bg-[#b51d1d]/10 px-1 py-0 text-[9px] font-bold text-[#8f1414]">
                                    <Shield className="h-2.5 w-2.5" />
                                    Kháng Rách
                                  </span>
                                )}
                              </div>
                              <div
                                className={`mt-0.5 text-xs font-bold ${
                                  equipped?.name ? 'text-[#1c1915]' : 'italic text-[#7c6a50]'
                                }`}
                              >
                                {equipped?.name || 'Chưa trang bị'}
                              </div>
                              {(statChips.length > 0 || combatChips.length > 0) && (
                                <div className="mt-1 flex flex-wrap gap-1">
                                  {statChips.map((chip) => (
                                    <span
                                      key={chip}
                                      className="border border-[#136f63]/40 bg-[#136f63]/10 px-1 py-0 font-['Courier_Prime','JetBrains_Mono',monospace] text-[9.5px] font-bold text-[#0f574d]"
                                    >
                                      {chip}
                                    </span>
                                  ))}
                                  {combatChips.map((chip) => (
                                    <span
                                      key={chip}
                                      className="border border-[#b8860b]/50 bg-[#fbf6ea] px-1 py-0 font-['Courier_Prime','JetBrains_Mono',monospace] text-[9.5px] font-bold text-[#7a4f00]"
                                    >
                                      {chip}
                                    </span>
                                  ))}
                                </div>
                              )}
                              {passives.length > 0 && (
                                <div className="mt-1 space-y-0.5">
                                  {passives.map((p, pIdx) => (
                                    <p
                                      key={`hero_p_${slotKey}_${pIdx}`}
                                      className="text-[10.5px] leading-snug text-[#7a1d1d]"
                                    >
                                      <strong className="font-bold">Đặc hiệu:</strong> {p}
                                    </p>
                                  ))}
                                </div>
                              )}
                              {equipped?.durability && (
                                <div className="mt-0.5 font-['Courier_Prime','JetBrains_Mono',monospace] text-[9.5px] font-semibold text-[#554632]">
                                  Độ bền: {equipped.durability}
                                </div>
                              )}
                              {effectText && (
                                <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#4c3f2e]">
                                  {effectText}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex shrink-0 flex-col gap-1">
                            <button
                              type="button"
                              onClick={() => handleOpenSlotPickerFromDestiny(slotKey)}
                              className="border border-[#b8860b]/70 bg-[#fbf6ea] px-2 py-1 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold text-[#3a2f21] hover:bg-[#1c1915] hover:text-[#f4ecdc]"
                            >
                              {equipped?.name ? 'Đổi' : 'Mặc'}
                            </button>
                            {equipped?.name && onUnequipSlot && (
                              <button
                                type="button"
                                onClick={() => onUnequipSlot(slotKey)}
                                className="border border-[#b51d1d]/45 bg-transparent px-2 py-0.5 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold text-[#9e1717] hover:bg-[#b51d1d] hover:text-[#fbf6ea]"
                              >
                                Tháo
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Optional 5th slot (Trân Ngoạn) shown cleanly if equipped */}
                  {equipment.accessory?.name && (
                    <div className="border border-[#b8860b]/55 bg-[#f4ecdc]/75 px-2.5 py-2">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate">
                          <span className="font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold uppercase text-[#6b5b44]">
                            Trân Ngoạn:{' '}
                          </span>
                          <strong className="text-[#1c1915]">
                            {equipment.accessory.name}
                          </strong>
                        </span>
                        {onUnequipSlot && (
                          <button
                            type="button"
                            onClick={() => onUnequipSlot('accessory')}
                            className="shrink-0 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold text-[#9e1717] hover:underline"
                          >
                            Tháo
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Mục Tiêu / Kỳ Ngộ Đang Dở */}
            {objectives.length > 0 && (
              <div className="border border-[#b8860b]/65 bg-[#fbf6ea] p-3.5">
                <div className="mb-2.5 flex items-center justify-between border-b border-[#b8860b]/40 pb-1.5">
                  <h4 className="flex items-center gap-1.5 font-['Cinzel','Playfair_Display',Georgia,serif] text-xs font-extrabold uppercase tracking-wider text-[#1c1915]">
                    <Target className="h-3.5 w-3.5 text-[#b51d1d]" />
                    <span>Mục Tiêu &amp; Kỳ Ngộ Đang Dở ({objectives.length})</span>
                  </h4>
                </div>
                <div className="space-y-2">
                  {objectives.map((obj: MvuObjectiveItem, idx: number) => (
                    <div
                      key={`obj_${idx}_${obj.title}`}
                      className="flex flex-col gap-2 border border-[#b8860b]/35 bg-[#f4ecdc]/80 p-2.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-[#1c1915]">
                            {obj.title}
                          </span>
                          {obj.status && (
                            <span className="border border-[#b8860b]/55 bg-[#fbf6ea] px-1.5 py-0.5 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold text-[#7a4f00]">
                              {obj.status}
                            </span>
                          )}
                        </div>
                        {(obj.progress || obj.location) && (
                          <p className="mt-1 text-xs leading-relaxed text-[#4c3f2e]">
                            {obj.progress}
                            {obj.progress && obj.location ? ' · ' : ''}
                            {obj.location ? `Tại: ${obj.location}` : ''}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onInjectAction(
                              `${displayName} tập trung xúc tiến mục tiêu "${obj.title}"${obj.progress ? ` (${obj.progress})` : ''}.`,
                            )
                          }
                          className="inline-flex min-h-[34px] items-center gap-1 border border-[#1c1915] bg-[#1c1915] px-2.5 py-1 text-[11px] font-bold text-[#f4ecdc] hover:bg-[#b51d1d] hover:border-[#b51d1d]"
                        >
                          <Send className="h-3 w-3" />
                          <span>Tiếp tục</span>
                        </button>
                        {onDismissObjective && (
                          <button
                            type="button"
                            onClick={() => onDismissObjective(obj.title)}
                            aria-label={`Dọn mục tiêu ${obj.title}`}
                            title="Dọn mục tiêu đã xong"
                            className="flex h-[34px] w-[34px] items-center justify-center border border-[#8f7958]/50 bg-[#fbf6ea] text-[#6b5b44] hover:border-[#b51d1d] hover:text-[#b51d1d]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : activeTab === 'techniques' ? (
          /* =================================================================
             TAB VÕ HỌC — 4 KHU VỰC PHÂN LOẠI RÕ RÀNG
          ================================================================= */
          <div className="space-y-4">
            {/* Section 1: Nội Công Đang Vận Hành */}
            <section className="space-y-2">
              <div className="flex items-center justify-between border-b-2 border-[#136f63]/60 pb-1">
                <h3 className="flex items-center gap-1.5 font-['Cinzel','Playfair_Display',Georgia,serif] text-xs font-extrabold uppercase tracking-wider text-[#0f574d]">
                  <Zap className="h-3.5 w-3.5" />
                  <span>I. Nội Công Đang Vận Hành ({classifiedTechs.innerArts.length})</span>
                </h3>
                <span className="font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold text-[#554632]">
                  Tự quy đổi 3 hệ GOSU
                </span>
              </div>
              {classifiedTechs.innerArts.length === 0 ? (
                <div className="border border-dashed border-[#b8860b]/50 bg-[#fbf6ea]/70 px-3.5 py-3 text-xs italic text-[#6b5b44]">
                  Chưa ghi nhận tâm pháp nội công nào trong chính văn.
                </div>
              ) : (
                <div className="space-y-2">
                  {classifiedTechs.innerArts.map((t, i) =>
                    renderTechniqueCard(t, i, 'inner', true),
                  )}
                </div>
              )}
            </section>

            {/* Section 2: Tuyệt Học Cổ Phổ & Trấn Phái */}
            <section className="space-y-2">
              <div className="flex items-center justify-between border-b-2 border-[#b51d1d]/55 pb-1">
                <h3 className="flex items-center gap-1.5 font-['Cinzel','Playfair_Display',Georgia,serif] text-xs font-extrabold uppercase tracking-wider text-[#9b1616]">
                  <Swords className="h-3.5 w-3.5" />
                  <span>
                    II. Tuyệt Học Cổ Phổ &amp; Trấn Phái ({classifiedTechs.supremeArts.length})
                  </span>
                </h3>
                <span className="font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold text-[#554632]">
                  Chiêu thức · Tàn Quyển 3/6/9
                </span>
              </div>
              {classifiedTechs.supremeArts.length === 0 ? (
                <div className="border border-dashed border-[#b8860b]/50 bg-[#fbf6ea]/70 px-3.5 py-3 text-xs italic text-[#6b5b44]">
                  Chưa ghi nhận bộ võ học cổ phổ hoặc trấn phái nào.
                </div>
              ) : (
                <div className="space-y-2">
                  {classifiedTechs.supremeArts.map((t, i) =>
                    renderTechniqueCard(t, i, 'supreme', false),
                  )}
                </div>
              )}
            </section>

            {/* Section 3: Khinh Công */}
            <section className="space-y-2">
              <div className="flex items-center justify-between border-b-2 border-[#1d5b84]/55 pb-1">
                <h3 className="flex items-center gap-1.5 font-['Cinzel','Playfair_Display',Georgia,serif] text-xs font-extrabold uppercase tracking-wider text-[#144769]">
                  <Wind className="h-3.5 w-3.5" />
                  <span>III. Khinh Công ({classifiedTechs.qinggongArts.length})</span>
                </h3>
              </div>
              {classifiedTechs.qinggongArts.length === 0 ? (
                <div className="border border-dashed border-[#b8860b]/50 bg-[#fbf6ea]/70 px-3.5 py-2.5 text-xs italic text-[#6b5b44]">
                  Chưa lĩnh ngộ khinh công / thân pháp chuyên biệt.
                </div>
              ) : (
                <div className="space-y-2">
                  {classifiedTechs.qinggongArts.map((t, i) =>
                    renderTechniqueCard(t, i, 'qinggong', false),
                  )}
                </div>
              )}
            </section>

            {/* Section 4: Ám Khí / Kỳ Độc */}
            <section className="space-y-2">
              <div className="flex items-center justify-between border-b-2 border-[#6b3fa0]/55 pb-1">
                <h3 className="flex items-center gap-1.5 font-['Cinzel','Playfair_Display',Georgia,serif] text-xs font-extrabold uppercase tracking-wider text-[#522b80]">
                  <Flame className="h-3.5 w-3.5" />
                  <span>
                    IV. Ám Khí / Kỳ Độc ({classifiedTechs.hiddenPoisonArts.length})
                  </span>
                </h3>
              </div>
              {classifiedTechs.hiddenPoisonArts.length === 0 ? (
                <div className="border border-dashed border-[#b8860b]/50 bg-[#fbf6ea]/70 px-3.5 py-2.5 text-xs italic text-[#6b5b44]">
                  Chưa ghi nhận ám khí, độc công hay kỳ môn tạp học nào.
                </div>
              ) : (
                <div className="space-y-2">
                  {classifiedTechs.hiddenPoisonArts.map((t, i) =>
                    renderTechniqueCard(t, i, 'hidden', false),
                  )}
                </div>
              )}
            </section>
          </div>
        ) : activeTab === 'inventory' ? (
          /* =================================================================
             TAB HÀNH TRANG — 5 Ô PHONG VẬT CHÍ + CẨM NANG + TÚI ĐỒ
          ================================================================= */
          <div className="space-y-4">
            {/* 5-Slot PVC Interactive Loadout */}
            <div className="border border-[#b8860b]/70 bg-[#fbf6ea] p-3.5">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-[#b8860b]/40 pb-2">
                <div>
                  <h3 className="font-['Cinzel','Playfair_Display',Georgia,serif] text-xs font-extrabold uppercase tracking-wider text-[#1c1915]">
                    Phong Vật Chí Đang Trang Bị ({equippedCount}/5)
                  </h3>
                  <p className="text-[11px] text-[#554632]">
                    Bấm Mặc/Đổi để chọn vật phẩm trong rương hoặc Tháo về Hành Trang.
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setShowMountPetGuide((cur) => (cur === 'mount' ? null : 'mount'))
                    }
                    className={`inline-flex items-center gap-1 border px-2 py-1 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold transition-colors ${
                      showMountPetGuide === 'mount'
                        ? 'border-[#1c1915] bg-[#1c1915] text-[#f4ecdc]'
                        : 'border-[#b8860b]/60 bg-[#f4ecdc] text-[#4c3f2e] hover:bg-[#e8dcc4]'
                    }`}
                  >
                    <BookOpen className="h-3 w-3" />
                    <span>Tọa Kỵ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setShowMountPetGuide((cur) => (cur === 'pet' ? null : 'pet'))
                    }
                    className={`inline-flex items-center gap-1 border px-2 py-1 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold transition-colors ${
                      showMountPetGuide === 'pet'
                        ? 'border-[#1c1915] bg-[#1c1915] text-[#f4ecdc]'
                        : 'border-[#b8860b]/60 bg-[#f4ecdc] text-[#4c3f2e] hover:bg-[#e8dcc4]'
                    }`}
                  >
                    <PawPrint className="h-3 w-3" />
                    <span>Linh Sủng</span>
                  </button>
                </div>
              </div>

              {/* Optional Mount / Pet Encyclopedia Drawer */}
              {showMountPetGuide && (
                <div className="mb-3 max-h-52 space-y-1.5 overflow-y-auto border border-[#b8860b]/60 bg-[#f4ecdc] p-2.5">
                  <div className="flex items-center justify-between font-['Courier_Prime','JetBrains_Mono',monospace] text-[10.5px] font-bold uppercase text-[#7a4f00]">
                    <span>
                      {showMountPetGuide === 'mount'
                        ? 'Cẩm Nang Tọa Kỵ Cửu Âm Chân Kinh'
                        : 'Cẩm Nang Linh Sủng Cửu Âm Chân Kinh'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowMountPetGuide(null)}
                      className="text-[#9e1717] hover:underline"
                    >
                      Đóng
                    </button>
                  </div>
                  {showMountPetGuide === 'mount'
                    ? WUXIA_MOUNT_CATALOG.map((entry) => (
                        <div
                          key={entry.id}
                          className="border border-[#b8860b]/35 bg-[#fbf6ea] px-2.5 py-1.5 text-[11px]"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <span className="font-bold text-[#1c1915]">
                              {entry.canonicalName}
                            </span>
                            <span className="font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-semibold text-[#8c6408]">
                              {entry.tierLabel}
                            </span>
                          </div>
                          <p className="mt-0.5 leading-snug text-[#4c3f2e]">
                            <strong className="text-[#136f63]">{entry.skillName}:</strong>{' '}
                            {entry.skillDescription}
                          </p>
                        </div>
                      ))
                    : WUXIA_PET_CATALOG.map((entry) => (
                        <div
                          key={entry.id}
                          className="border border-[#b8860b]/35 bg-[#fbf6ea] px-2.5 py-1.5 text-[11px]"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <span className="font-bold text-[#1c1915]">
                              {entry.canonicalName}
                            </span>
                            <span className="font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-semibold text-[#8c6408]">
                              {entry.specialtyLabel}
                            </span>
                          </div>
                          <p className="mt-0.5 leading-snug text-[#4c3f2e]">
                            <strong className="text-[#136f63]">{entry.skillName}:</strong>{' '}
                            {entry.skillDescription}
                          </p>
                        </div>
                      ))}
                </div>
              )}

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {MVU_EQUIPMENT_SLOT_KEYS.map((slotKey) => {
                  const slotMeta = getMvuEquipmentSlotMeta(slotKey, 'wuxia');
                  const Icon = getSlotIcon(slotKey);
                  const rawEquipped = equipment[slotKey] || null;
                  const equipped = rawEquipped?.name
                    ? ensureWuxiaPvcEquippedItem(rawEquipped, slotKey).item
                    : null;
                  const isPicking = pickingSlot === slotKey;
                  const mountProf =
                    slotKey === 'mount' && equipped?.name
                      ? resolveWuxiaMountProfile(equipped.name, equipped.effect)
                      : null;
                  const petProf =
                    slotKey === 'pet' && equipped?.name
                      ? resolveWuxiaPetProfile(equipped.name, equipped.effect)
                      : null;
                  const pvcTier = equipped
                    ? equipped.pvcTier ||
                      resolveWuxiaPvcTier(
                        equipped.quality ||
                          mountProf?.defaultQuality ||
                          petProf?.defaultQuality,
                        `${equipped.name} ${equipped.effect || ''}`,
                      )
                    : null;
                  const pvcTierMeta = pvcTier ? getWuxiaPvcTierMeta(pvcTier) : null;
                  const statChips = equipped
                    ? formatPvcStatChips(equipped.statBonuses)
                    : [];
                  const combatChips = equipped
                    ? formatPvcCombatChips(equipped.combatBonuses)
                    : [];
                  const passives = equipped?.passives || [];
                  const effectText =
                    equipped?.effect?.trim() ||
                    (mountProf
                      ? `${mountProf.skillName}: ${mountProf.skillDescription}`
                      : petProf
                        ? `${petProf.skillName}: ${petProf.skillDescription}`
                        : '');

                  const candidates = inventory
                    .map((item, idx) => ({ item, idx }))
                    .filter(({ item }) => {
                      const inferred = inferEquipmentSlotFromItem(item);
                      return inferred === slotKey;
                    });

                  return (
                    <div
                      key={slotKey}
                      className={`border p-2.5 ${
                        isPicking
                          ? 'border-[#b51d1d] bg-[#fdf5ec]'
                          : equipped?.name
                            ? 'border-[#b8860b]/60 bg-[#f4ecdc]/85'
                            : 'border-dashed border-[#8f7958]/50 bg-[#efe4cc]/45'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-start gap-2">
                          <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#8c6408]" />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1">
                              <span className="font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold uppercase text-[#6b5b44]">
                                {slotMeta.label}
                              </span>
                              {pvcTierMeta && (
                                <span
                                  className={`border px-1 py-0 text-[9.5px] font-bold ${pvcTierMeta.badgeClass}`}
                                >
                                  {pvcTierMeta.shortLabel}
                                </span>
                              )}
                              {equipped?.tearResistant && (
                                <span className="inline-flex items-center gap-0.5 border border-[#b51d1d]/55 bg-[#b51d1d]/10 px-1 py-0 text-[9px] font-bold text-[#8f1414]">
                                  <Shield className="h-2.5 w-2.5" />
                                  Kháng Rách
                                </span>
                              )}
                            </div>
                            <div
                              className={`text-xs font-bold ${
                                equipped?.name ? 'text-[#1c1915]' : 'italic text-[#7c6a50]'
                              }`}
                            >
                              {equipped?.name || 'Trống'}
                            </div>
                            {(statChips.length > 0 || combatChips.length > 0) && (
                              <div className="mt-1 flex flex-wrap gap-1">
                                {statChips.map((chip) => (
                                  <span
                                    key={chip}
                                    className="border border-[#136f63]/40 bg-[#136f63]/10 px-1 py-0 font-['Courier_Prime','JetBrains_Mono',monospace] text-[9.5px] font-bold text-[#0f574d]"
                                  >
                                    {chip}
                                  </span>
                                ))}
                                {combatChips.map((chip) => (
                                  <span
                                    key={chip}
                                    className="border border-[#b8860b]/50 bg-[#fbf6ea] px-1 py-0 font-['Courier_Prime','JetBrains_Mono',monospace] text-[9.5px] font-bold text-[#7a4f00]"
                                  >
                                    {chip}
                                  </span>
                                ))}
                              </div>
                            )}
                            {passives.length > 0 && (
                              <div className="mt-1 space-y-0.5">
                                {passives.map((p, pIdx) => (
                                  <p
                                    key={`eq_p_${slotKey}_${pIdx}`}
                                    className="text-[10.5px] leading-snug text-[#7a1d1d]"
                                  >
                                    <strong>Đặc hiệu:</strong> {p}
                                  </p>
                                ))}
                              </div>
                            )}
                            {equipped?.durability && (
                              <div className="mt-0.5 font-['Courier_Prime','JetBrains_Mono',monospace] text-[9.5px] font-semibold text-[#554632]">
                                Độ bền: {equipped.durability}
                              </div>
                            )}
                            {effectText && (
                              <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#4c3f2e]">
                                {effectText}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex shrink-0 flex-col gap-1">
                          {onEquipInventoryItem && (
                            <button
                              type="button"
                              onClick={() => setPickingSlot(isPicking ? null : slotKey)}
                              className="border border-[#b8860b]/70 bg-[#fbf6ea] px-2 py-0.5 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold text-[#1c1915] hover:bg-[#1c1915] hover:text-[#f4ecdc]"
                            >
                              {isPicking ? 'Đóng' : equipped?.name ? 'Đổi' : 'Mặc'}
                            </button>
                          )}
                          {equipped?.name && onUnequipSlot && (
                            <button
                              type="button"
                              onClick={() => onUnequipSlot(slotKey)}
                              className="border border-[#b51d1d]/45 px-2 py-0.5 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold text-[#9e1717] hover:bg-[#b51d1d] hover:text-[#fbf6ea]"
                            >
                              Tháo
                            </button>
                          )}
                        </div>
                      </div>

                      {isPicking && onEquipInventoryItem && (
                        <div className="mt-2 space-y-1 border-t border-[#b8860b]/35 pt-2">
                          {candidates.length === 0 ? (
                            <p className="text-[11px] italic text-[#6b5b44]">
                              Không có vật phẩm phù hợp ô {slotMeta.shortLabel} trong Hành Trang.
                            </p>
                          ) : (
                            candidates.map(({ item, idx }) => {
                              const enrichedCand = ensureWuxiaPvcInventoryItem(item).item;
                              const candTier = getWuxiaPvcTierMeta(
                                enrichedCand.pvcTier ||
                                  resolveWuxiaPvcTier(enrichedCand.quality, enrichedCand.name),
                              );
                              const candStats = formatPvcStatChips(enrichedCand.statBonuses).slice(
                                0,
                                3,
                              );
                              return (
                                <button
                                  key={`pick_${slotKey}_${idx}_${item.name}`}
                                  type="button"
                                  onClick={() => {
                                    onEquipInventoryItem(enrichedCand, idx, slotKey);
                                    setPickingSlot(null);
                                  }}
                                  className="flex w-full flex-col gap-0.5 border border-[#b8860b]/45 bg-[#fbf6ea] px-2 py-1.5 text-left text-xs hover:border-[#1c1915] hover:bg-[#e8dcc4]"
                                >
                                  <div className="flex w-full items-center justify-between gap-1.5">
                                    <div className="flex min-w-0 items-center gap-1.5">
                                      <span className="truncate font-bold text-[#1c1915]">
                                        {item.name}
                                      </span>
                                      <span
                                        className={`shrink-0 border px-1 py-0 text-[9px] font-bold ${candTier.badgeClass}`}
                                      >
                                        {candTier.shortLabel}
                                      </span>
                                    </div>
                                    <span className="shrink-0 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold text-[#136f63]">
                                      Chọn mặc
                                    </span>
                                  </div>
                                  {candStats.length > 0 && (
                                    <div className="font-['Courier_Prime','JetBrains_Mono',monospace] text-[9.5px] text-[#0f574d]">
                                      {candStats.join(' · ')}
                                    </div>
                                  )}
                                </button>
                              );
                            })
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Inventory Bag Items */}
            <div className="space-y-2">
              <div className="flex items-center justify-between border-b border-[#b8860b]/50 pb-1">
                <h3 className="font-['Cinzel','Playfair_Display',Georgia,serif] text-xs font-extrabold uppercase tracking-wider text-[#1c1915]">
                  Hành Trang &amp; Vật Phẩm ({inventory.length})
                </h3>
                <span className="font-['Courier_Prime','JetBrains_Mono',monospace] text-[10.5px] font-bold text-[#7a4f00]">
                  {inferredCurrency}
                </span>
              </div>

              {inventory.length === 0 ? (
                <div className="border border-dashed border-[#b8860b]/50 bg-[#fbf6ea] px-4 py-6 text-center text-xs italic text-[#6b5b44]">
                  Hành trang hiện chưa ghi nhận đan dược, binh khí, tàn quyển hay vật phẩm nào.
                </div>
              ) : (
                <div className="space-y-2">
                  {inventory.map((rawItem, idx) => {
                    const pvcSlot = inferWuxiaPvcSlot(rawItem);
                    const item = pvcSlot
                      ? ensureWuxiaPvcInventoryItem(rawItem).item
                      : rawItem;
                    const key = `inv_${idx}_${item.name}`;
                    const expanded = expandedKey === key;
                    const pvcTierMeta = pvcSlot
                      ? getWuxiaPvcTierMeta(
                          item.pvcTier ||
                            resolveWuxiaPvcTier(
                              item.quality,
                              `${item.name} ${item.effect || ''}`,
                            ),
                        )
                      : null;
                    const qResolved = resolveMvuQualityTier(
                      item.quality,
                      `${item.name} ${item.effect || ''}`,
                    );
                    const qStyle = getParchmentQualityStyle(
                      qResolved.tier,
                      qResolved.label,
                    );
                    const statChips = pvcSlot
                      ? formatPvcStatChips(item.statBonuses)
                      : [];
                    const combatChips = pvcSlot
                      ? formatPvcCombatChips(item.combatBonuses)
                      : [];
                    const passives = pvcSlot ? item.passives || [] : [];
                    const equipSlot = pvcSlot || inferEquipmentSlotFromItem(item);
                    const actions = buildInventoryActions(item, displayName);

                    return (
                      <div
                        key={key}
                        className="overflow-hidden border border-[#b8860b]/55 bg-[#fbf6ea]"
                      >
                        <div className="flex items-start justify-between gap-2 px-3.5 py-2.5">
                          <button
                            type="button"
                            onClick={() => setExpandedKey(expanded ? null : key)}
                            aria-expanded={expanded}
                            className="min-w-0 flex-1 text-left"
                          >
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                              <span className="text-sm font-bold text-[#1c1915]">
                                {item.name}
                              </span>
                              {item.quantity && item.quantity !== '1' && (
                                <span className="font-['Courier_Prime','JetBrains_Mono',monospace] text-xs font-bold text-[#8c6408] tabular-nums">
                                  ×{item.quantity}
                                </span>
                              )}
                              {pvcTierMeta ? (
                                <span
                                  className={`border px-1.5 py-0.5 text-[10px] font-bold ${pvcTierMeta.badgeClass}`}
                                >
                                  {pvcTierMeta.label}
                                </span>
                              ) : (
                                <span
                                  className={`border px-1.5 py-0.5 text-[10px] font-semibold ${qStyle.border} ${qStyle.bg} ${qStyle.text}`}
                                >
                                  {qStyle.label}
                                </span>
                              )}
                              {item.tearResistant && (
                                <span className="inline-flex items-center gap-0.5 border border-[#b51d1d]/55 bg-[#b51d1d]/10 px-1.5 py-0.5 text-[9.5px] font-bold text-[#8f1414]">
                                  <Shield className="h-2.5 w-2.5" />
                                  Bảo Y Kháng Rách
                                </span>
                              )}
                            </div>
                            {item.category && (
                              <div className="mt-0.5 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10.5px] text-[#6b5b44]">
                                {item.category}
                              </div>
                            )}
                            {(statChips.length > 0 || combatChips.length > 0) && (
                              <div className="mt-1.5 flex flex-wrap gap-1">
                                {statChips.map((chip) => (
                                  <span
                                    key={chip}
                                    className="border border-[#136f63]/40 bg-[#136f63]/10 px-1.5 py-0.5 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold text-[#0f574d]"
                                  >
                                    {chip}
                                  </span>
                                ))}
                                {combatChips.map((chip) => (
                                  <span
                                    key={chip}
                                    className="border border-[#b8860b]/50 bg-[#f4ecdc] px-1.5 py-0.5 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold text-[#7a4f00]"
                                  >
                                    {chip}
                                  </span>
                                ))}
                              </div>
                            )}
                            {passives.length > 0 && (
                              <div className="mt-1 space-y-0.5">
                                {passives.map((p, pIdx) => (
                                  <p
                                    key={`inv_p_${idx}_${pIdx}`}
                                    className="text-[11px] leading-snug text-[#7a1d1d]"
                                  >
                                    <strong>Đặc hiệu:</strong> {p}
                                  </p>
                                ))}
                              </div>
                            )}
                            {item.durability && (
                              <div className="mt-0.5 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-semibold text-[#554632]">
                                Độ bền: {item.durability}
                              </div>
                            )}
                            {item.effect && (
                              <p
                                className={`mt-1 text-xs leading-relaxed text-[#4c3f2e] ${
                                  expanded ? '' : 'line-clamp-2'
                                }`}
                              >
                                {item.effect}
                              </p>
                            )}
                          </button>

                          <div className="flex shrink-0 items-center gap-1 pt-0.5">
                            {equipSlot && onEquipInventoryItem && (
                              <button
                                type="button"
                                onClick={() => onEquipInventoryItem(item, idx, equipSlot)}
                                className="border border-[#136f63]/65 bg-[#136f63]/10 px-2 py-1 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold text-[#0f574d] hover:bg-[#136f63] hover:text-[#fbf6ea]"
                              >
                                Mặc
                              </button>
                            )}
                            {onDeleteInventoryItem && (
                              <button
                                type="button"
                                onClick={() => onDeleteInventoryItem(item, idx)}
                                aria-label={`Xóa ${item.name}`}
                                title="Xóa vật phẩm này khỏi Hành Trang"
                                className="flex h-7 w-7 items-center justify-center border border-[#8f7958]/40 text-[#6b5b44] hover:border-[#b51d1d] hover:text-[#b51d1d]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setExpandedKey(expanded ? null : key)}
                              aria-label={expanded ? 'Thu gọn' : 'Mở rộng'}
                              className="flex h-7 w-7 items-center justify-center text-[#6b5b44] hover:text-[#1c1915]"
                            >
                              <ChevronDown
                                className={`h-4 w-4 transition-transform ${
                                  expanded ? 'rotate-180' : ''
                                }`}
                              />
                            </button>
                          </div>
                        </div>

                        {expanded && (
                          <div className="flex flex-wrap items-center gap-2 border-t border-[#b8860b]/35 bg-[#efe4cc]/80 px-3.5 py-2.5">
                            {actions.map((act) => (
                              <button
                                key={act.id}
                                type="button"
                                onClick={() => onInjectAction(act.prompt)}
                                className={`inline-flex min-h-[36px] items-center gap-1.5 px-3 py-1 text-xs font-bold ${
                                  act.primary
                                    ? 'border border-[#1c1915] bg-[#1c1915] text-[#f4ecdc] hover:bg-[#b51d1d] hover:border-[#b51d1d]'
                                    : 'border border-[#b8860b]/65 bg-[#fbf6ea] text-[#3a2f21] hover:bg-[#e8dcc4]'
                                }`}
                              >
                                <Send className="h-3 w-3" />
                                <span>{act.label}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : activeTab === 'relations' ? (
          /* =================================================================
             TAB NHÂN MẠCH — DANH LỤC GIANG HỒ & CỐ NHÂN
          ================================================================= */
          <div className="space-y-3">
            {livingRelations.length === 0 ? (
              <div className="border border-dashed border-[#b8860b]/55 bg-[#fbf6ea] px-4 py-6 text-center text-xs italic text-[#6b5b44]">
                Chưa có NPC hoặc môn phái, thế lực nào được ghi nhận trong mạch truyện tới trang này.
              </div>
            ) : (
              livingRelations.map((item, idx) => {
                const key = `rel_${idx}_${item.name}`;
                const expanded = expandedKey === key;
                const score = parseMvuAffinity(item);
                const affMeta = score !== undefined ? getMvuAffinityMeta(score) : null;
                const affStyle = affMeta ? getParchmentAffinityStyle(affMeta.tone) : null;
                const factionBadge = item.faction?.trim() || item.kind?.trim() || '';
                const actions = buildRelationActions(item, displayName);

                return (
                  <div
                    key={key}
                    className="overflow-hidden border border-[#b8860b]/60 bg-[#fbf6ea]"
                  >
                    <div className="flex items-start justify-between gap-2 px-3.5 py-3">
                      <button
                        type="button"
                        onClick={() => setExpandedKey(expanded ? null : key)}
                        aria-expanded={expanded}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-['Playfair_Display','Cinzel',Georgia,serif] text-[15px] font-bold text-[#1c1915]">
                            {item.name}
                          </span>
                          {factionBadge && (
                            <span className="inline-flex items-center gap-1 border border-[#b8860b]/55 bg-[#efe4cc] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#4c3f2e]">
                              <Shield className="h-2.5 w-2.5 shrink-0 text-[#8c6408]" />
                              <span className="max-w-[165px] truncate">{factionBadge}</span>
                            </span>
                          )}
                        </div>

                        {(item.realm || item.location) && (
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-['Courier_Prime','JetBrains_Mono',monospace] text-[11px] text-[#554632]">
                            {item.realm && (
                              <span className="font-bold text-[#9e1717]">{item.realm}</span>
                            )}
                            {item.realm && item.location && <span aria-hidden="true">·</span>}
                            {item.location && (
                              <span className="inline-flex items-center gap-0.5">
                                <MapPin className="h-3 w-3 shrink-0 text-[#8c6408]" />
                                <span>{item.location}</span>
                              </span>
                            )}
                          </div>
                        )}

                        {score !== undefined && affMeta && affStyle ? (
                          <div className="mt-2">
                            <div className="mb-1 flex items-center justify-between font-['Courier_Prime','JetBrains_Mono',monospace] text-[10.5px] tabular-nums">
                              <span className={`font-bold ${affStyle.text}`}>
                                {item.attitude?.trim() || affMeta.label}
                              </span>
                              <span className={`font-bold ${affStyle.text}`}>
                                Hảo cảm {score > 0 ? `+${score}` : score}
                              </span>
                            </div>
                            <div className="relative h-1.5 w-full overflow-hidden border border-[#8f7958]/45 bg-[#e8dcc4]">
                              <div
                                aria-hidden="true"
                                className="absolute inset-y-0 left-1/2 w-[1px] bg-[#1c1915]/35"
                              />
                              {score >= 0 ? (
                                <div
                                  className={`absolute inset-y-0 left-1/2 transition-all duration-300 ${affStyle.bar}`}
                                  style={{ width: `${Math.min(50, (score / 100) * 50)}%` }}
                                />
                              ) : (
                                <div
                                  className={`absolute inset-y-0 right-1/2 transition-all duration-300 ${affStyle.bar}`}
                                  style={{
                                    width: `${Math.min(50, (Math.abs(score) / 100) * 50)}%`,
                                  }}
                                />
                              )}
                            </div>
                          </div>
                        ) : item.attitude ? (
                          <div className="mt-1 text-xs font-semibold text-[#7a4f00]">
                            Thái độ: {item.attitude}
                          </div>
                        ) : null}

                        {item.statusNote && (
                          <p
                            className={`mt-1.5 text-xs leading-relaxed text-[#3f3324] ${
                              expanded ? '' : 'line-clamp-2'
                            }`}
                          >
                            {item.statusNote}
                          </p>
                        )}
                      </button>

                      <div className="flex shrink-0 flex-col items-center gap-1 pt-0.5">
                        {onDeleteRelation && (
                          <button
                            type="button"
                            onClick={() => onDeleteRelation(item.name)}
                            aria-label={`Gỡ ${item.name} khỏi Nhân Mạch`}
                            title="Xóa khỏi Nhân Mạch"
                            className="flex h-7 w-7 items-center justify-center border border-[#8f7958]/40 text-[#6b5b44] hover:border-[#b51d1d] hover:text-[#b51d1d]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setExpandedKey(expanded ? null : key)}
                          aria-label={expanded ? 'Thu gọn' : 'Mở hành động'}
                          className="flex h-7 w-7 items-center justify-center text-[#6b5b44] hover:text-[#1c1915]"
                        >
                          <ChevronDown
                            className={`h-4 w-4 transition-transform ${
                              expanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {expanded && (
                      <div className="flex flex-wrap items-center gap-2 border-t border-[#b8860b]/35 bg-[#efe4cc]/80 px-3.5 py-2.5">
                        {actions.map((act) => (
                          <button
                            key={act.id}
                            type="button"
                            onClick={() => onInjectAction(act.prompt)}
                            className={`inline-flex min-h-[36px] items-center gap-1.5 px-3 py-1 text-xs font-bold ${
                              act.primary
                                ? 'border border-[#1c1915] bg-[#1c1915] text-[#f4ecdc] hover:bg-[#b51d1d] hover:border-[#b51d1d]'
                                : 'border border-[#b8860b]/65 bg-[#fbf6ea] text-[#3a2f21] hover:bg-[#e8dcc4]'
                            }`}
                          >
                            <Send className="h-3 w-3" />
                            <span>{act.label}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}

            {/* Collapsible Deceased Relations Archive */}
            {deceasedRelations.length > 0 && (
              <div className="border border-[#8f7958]/60 bg-[#e8dcc4]/80">
                <button
                  type="button"
                  onClick={() => setShowDeceased((v) => !v)}
                  aria-expanded={showDeceased}
                  className="flex min-h-[42px] w-full items-center justify-between gap-2 px-3.5 py-2 text-left text-xs font-bold text-[#4c3f2e] hover:bg-[#e1d1b2]"
                >
                  <span className="flex items-center gap-2">
                    <Archive className="h-3.5 w-3.5 text-[#6b5b44]" />
                    <span>Cố Nhân / Đã Tử Vong ({deceasedRelations.length})</span>
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      showDeceased ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {showDeceased && (
                  <div className="divide-y divide-[#b8860b]/30 border-t border-[#b8860b]/35 bg-[#f4ecdc]">
                    {deceasedRelations.map((item, idx) => (
                      <div
                        key={`dead_${idx}_${item.name}`}
                        className="flex items-start justify-between gap-2 px-3.5 py-2.5"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Skull className="h-3.5 w-3.5 shrink-0 text-[#7c6a50]" />
                            <span className="text-xs font-bold text-[#4c3f2e] line-through">
                              {item.name}
                            </span>
                            {(item.faction || item.kind) && (
                              <span className="text-[11px] text-[#6b5b44]">
                                · {item.faction || item.kind}
                              </span>
                            )}
                          </div>
                          {item.statusNote && (
                            <p className="mt-0.5 text-[11.5px] leading-snug text-[#554632]">
                              {item.statusNote}
                            </p>
                          )}
                        </div>
                        {onDeleteRelation && (
                          <button
                            type="button"
                            onClick={() => onDeleteRelation(item.name)}
                            aria-label={`Xóa vĩnh viễn ${item.name}`}
                            className="flex h-7 w-7 shrink-0 items-center justify-center text-[#6b5b44] hover:text-[#b51d1d]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          /* =================================================================
             TAB TIN ĐỒN — GIANG HỒ MẬT BÁO
          ================================================================= */
          <div className="space-y-2.5">
            {rumors.length === 0 ? (
              <div className="border border-dashed border-[#b8860b]/55 bg-[#fbf6ea] px-4 py-6 text-center text-xs italic text-[#6b5b44]">
                Giang hồ hiện chưa ghi nhận tin đồn hay mật báo đặc biệt nào tại trang này.
              </div>
            ) : (
              rumors.map((item, idx) => {
                const key = `rumor_${idx}_${item.title}`;
                const expanded = expandedKey === key;
                const tone = resolveMvuRumorStatusTone(item.status);
                const rStyle = getRumorStyle(tone);
                const RIcon = rStyle.Icon;
                const actions = buildRumorActions(item, displayName);

                return (
                  <div
                    key={key}
                    className="overflow-hidden border border-[#b8860b]/60 bg-[#fbf6ea]"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedKey(expanded ? null : key)}
                      aria-expanded={expanded}
                      className="flex w-full items-start justify-between gap-2.5 px-3.5 py-3 text-left hover:bg-[#f2e7cf]/70"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-['Playfair_Display','Cinzel',Georgia,serif] text-sm font-bold text-[#1c1915]">
                            {item.title}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 border px-1.5 py-0.5 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold ${rStyle.border} ${rStyle.bg} ${rStyle.text}`}
                          >
                            <RIcon className="h-2.5 w-2.5 shrink-0" />
                            <span>{item.status || 'Chưa rõ thực hư'}</span>
                          </span>
                        </div>
                        {item.source && (
                          <div className="mt-1 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10.5px] text-[#6b5b44]">
                            Nguồn tin: {item.source}
                          </div>
                        )}
                        {item.content && (
                          <p
                            className={`mt-1 text-xs leading-relaxed text-[#3f3324] ${
                              expanded ? '' : 'line-clamp-2'
                            }`}
                          >
                            {item.content}
                          </p>
                        )}
                      </div>
                      <ChevronDown
                        className={`mt-1 h-4 w-4 shrink-0 text-[#6b5b44] transition-transform ${
                          expanded ? 'rotate-180 text-[#1c1915]' : ''
                        }`}
                      />
                    </button>

                    {expanded && (
                      <div className="flex flex-wrap items-center gap-2 border-t border-[#b8860b]/35 bg-[#efe4cc]/80 px-3.5 py-2.5">
                        {actions.map((act) => (
                          <button
                            key={act.id}
                            type="button"
                            onClick={() => onInjectAction(act.prompt)}
                            className={`inline-flex min-h-[36px] items-center gap-1.5 px-3 py-1 text-xs font-bold ${
                              act.primary
                                ? 'border border-[#1c1915] bg-[#1c1915] text-[#f4ecdc] hover:bg-[#b51d1d] hover:border-[#b51d1d]'
                                : 'border border-[#b8860b]/65 bg-[#fbf6ea] text-[#3a2f21] hover:bg-[#e8dcc4]'
                            }`}
                          >
                            <Send className="h-3 w-3" />
                            <span>{act.label}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* =====================================================================
          4. QUIET CLASSICAL ARCHIVAL FOOTER
      ===================================================================== */}
      <div className="relative z-10 flex items-center justify-between gap-2 border-t border-[#b8860b]/60 bg-[#e6d7b8] px-3.5 py-2 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10.5px] text-[#4c3f2e] sm:px-5">
        <span className="truncate">
          {activeTab === 'map'
            ? 'Chạm địa danh mở sơ đồ nội thành & điền lệnh hành trình'
            : activeTab === 'leaderboard'
              ? 'Chạm cao thủ khiêu chiến / bái phỏng hoặc đeo danh hiệu Bảng Vàng'
              : 'Bấm khung chân dung để đổi ảnh · Chạm mục để thi triển nhanh'}
        </span>
        <span className="hidden shrink-0 font-bold uppercase tracking-wider text-[#8c6408] sm:inline">
          CỬU ÂM MẬT LỤC
        </span>
      </div>

      {/* Portrait Picker Modal in matching classical parchment style */}
      <MvuPortraitPickerModal
        open={portraitPickerOpen}
        variant="wuxia_chronicle"
        mcName={displayName}
        currentPortrait={effectivePortrait}
        lobbyAvatarData={mcAvatarData}
        sessionGallery={sessionGallery}
        onClose={() => setPortraitPickerOpen(false)}
        onSelectPortrait={(nextPortrait) => {
          onUpdatePortrait?.(nextPortrait);
        }}
      />
    </div>
  );
}
