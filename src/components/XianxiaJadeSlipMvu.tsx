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
  Cpu,
  Crown,
  Dices,
  Eye,
  Flame,
  Gem,
  Gift,
  Heart,
  HelpCircle,
  Layers,
  MapPin,
  Megaphone,
  Package,
  PawPrint,
  ScrollText,
  Send,
  Shield,
  Shirt,
  ShoppingBag,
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
  MvuSystemQuestItem,
  MvuSystemShopItem,
  MvuSystemStorageItem,
  MvuTechniqueItem,
  MvuTechniqueMove,
  MvuVitalStat,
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
  resolveMvuMoveStatusTone,
  resolveMvuQualityTier,
  resolveMvuRumorStatusTone,
  resolveTechniqueFragmentProgress,
  resolveTechniqueLayerProgress,
  resolveTechniqueMoves,
  resolveTechniqueQuality,
  type MvuAffinityTone,
  type MvuItemQualityTier,
  type MvuMoveStatusTone,
  type MvuRumorStatusTone,
} from '../utils/mvuState';
import {
  resolveEffectiveMvuPortrait,
  type MvuSessionImageOption,
} from '../utils/portraitImageCompress';
import { ResolvedAvatarImage } from './ResolvedAvatarImage';
import { MvuPortraitPickerModal } from './MvuPortraitPickerModal';

export type XianxiaJadeTabId =
  | 'dao'
  | 'techniques'
  | 'storage'
  | 'karma'
  | 'tianji'
  | 'system';

interface XianxiaJadeSlipMvuProps {
  snapshot: MvuSnapshot | null;
  lorebook: WorldLorebookEntry[];
  mcName: string;
  mcAvatarData?: string;
  sessionGallery?: MvuSessionImageOption[];
  storyDateLabel?: string;
  isTransmigratorHint?: boolean;
  currentPageIndex: number;
  sourcePageIndex: number | null;
  isLiveStream?: boolean;
  onClose: () => void;
  onInjectAction: (actionText: string) => void;
  onUpdateSnapshot?: (nextSnapshot: MvuSnapshot, notice?: string) => void;
  onUpdatePortrait?: (nextPortrait: string | null) => void;
  onEquipInventoryItem?: (
    item: MvuInventoryItem,
    invIndex: number,
    targetSlot: MvuEquipmentSlotKey,
  ) => void;
  onUnequipSlot?: (slot: MvuEquipmentSlotKey) => void;
  onDeleteInventoryItem?: (item: MvuInventoryItem, index: number) => void;
  onDeleteRelation?: (targetName: string) => void;
  onDismissObjective?: (targetTitle: string) => void;
}

interface XianxiaRealmStageDef {
  id: string;
  name: string;
  tier: number;
  domain: 'pham' | 'tien';
  defaultMaxLifespan: number | null; // null = Trường Sinh
  board: 'tiem_long' | 'nhan_dia' | 'thien';
  patterns: RegExp[];
}

const XIANXIA_REALM_STAGES: XianxiaRealmStageDef[] = [
  {
    id: 'pham_nhan',
    name: 'Phàm Nhân',
    tier: 0,
    domain: 'pham',
    defaultMaxLifespan: 80,
    board: 'tiem_long',
    patterns: [/phàm\s*nhân|phàm\s*phu|chưa\s*nhập\s*đạo|chưa\s*tu\s*luyện/i],
  },
  {
    id: 'luyen_khi',
    name: 'Luyện Khí',
    tier: 1,
    domain: 'pham',
    defaultMaxLifespan: 120,
    board: 'tiem_long',
    patterns: [/luyện\s*khí|ngưng\s*khí/i],
  },
  {
    id: 'truc_co',
    name: 'Trúc Cơ',
    tier: 2,
    domain: 'pham',
    defaultMaxLifespan: 220,
    board: 'tiem_long',
    patterns: [/trúc\s*cơ/i],
  },
  {
    id: 'kim_dan',
    name: 'Kim Đan',
    tier: 3,
    domain: 'pham',
    defaultMaxLifespan: 500,
    board: 'nhan_dia',
    patterns: [/kim\s*đan|kết\s*đan/i],
  },
  {
    id: 'nguyen_anh',
    name: 'Nguyên Anh',
    tier: 4,
    domain: 'pham',
    defaultMaxLifespan: 1000,
    board: 'nhan_dia',
    patterns: [/nguyên\s*anh/i],
  },
  {
    id: 'hoa_than',
    name: 'Hóa Thần',
    tier: 5,
    domain: 'pham',
    defaultMaxLifespan: 2500,
    board: 'thien',
    patterns: [/hóa\s*thần/i],
  },
  {
    id: 'luyen_hu',
    name: 'Luyện Hư',
    tier: 6,
    domain: 'pham',
    defaultMaxLifespan: 5000,
    board: 'thien',
    patterns: [/luyện\s*hư/i],
  },
  {
    id: 'hop_the',
    name: 'Hợp Thể',
    tier: 7,
    domain: 'pham',
    defaultMaxLifespan: 8000,
    board: 'thien',
    patterns: [/hợp\s*thể/i],
  },
  {
    id: 'dai_thua',
    name: 'Đại Thừa',
    tier: 8,
    domain: 'pham',
    defaultMaxLifespan: 20000,
    board: 'thien',
    patterns: [/đại\s*thừa/i],
  },
  {
    id: 'do_kiep',
    name: 'Độ Kiếp',
    tier: 9,
    domain: 'pham',
    defaultMaxLifespan: 50000,
    board: 'thien',
    patterns: [/độ\s*kiếp/i],
  },
  {
    id: 'ban_tien',
    name: 'Bán Tiên',
    tier: 10,
    domain: 'tien',
    defaultMaxLifespan: null,
    board: 'thien',
    patterns: [/bán\s*tiên|địa\s*tiên|nhân\s*tiên|tán\s*tiên/i],
  },
  {
    id: 'chan_tien',
    name: 'Chân Tiên',
    tier: 11,
    domain: 'tien',
    defaultMaxLifespan: null,
    board: 'thien',
    patterns: [/chân\s*tiên|thiên\s*tiên|huyền\s*tiên/i],
  },
  {
    id: 'kim_tien',
    name: 'Kim Tiên',
    tier: 12,
    domain: 'tien',
    defaultMaxLifespan: null,
    board: 'thien',
    patterns: [/(?<!đại\s*la\s*)(?<!thái\s*ất\s*)kim\s*tiên/i],
  },
  {
    id: 'thai_at',
    name: 'Thái Ất Chân Tiên',
    tier: 13,
    domain: 'tien',
    defaultMaxLifespan: null,
    board: 'thien',
    patterns: [/thái\s*ất/i],
  },
  {
    id: 'dai_la',
    name: 'Đại La Kim Tiên',
    tier: 14,
    domain: 'tien',
    defaultMaxLifespan: null,
    board: 'thien',
    patterns: [/đại\s*la/i],
  },
  {
    id: 'tien_vuong',
    name: 'Tiên Vương',
    tier: 15,
    domain: 'tien',
    defaultMaxLifespan: null,
    board: 'thien',
    patterns: [/tiên\s*vương|chuẩn\s*tiên\s*đế|tiên\s*tôn/i],
  },
  {
    id: 'tien_de',
    name: 'Tiên Đế',
    tier: 16,
    domain: 'tien',
    defaultMaxLifespan: null,
    board: 'thien',
    patterns: [/tiên\s*đế|đạo\s*tổ|chí\s*tôn\s*tiên/i],
  },
];

const DEFAULT_SYSTEM_SHOP_CATALOG: MvuSystemShopItem[] = [
  {
    id: 'sys_tay_tuy_dan',
    name: 'Tẩy Tủy Đan (Hệ Thống Tinh Luyện)',
    category: 'Đan Dược',
    price: 100,
    effect: 'Thanh lọc kinh mạch, tẩy tạp chất phàm thể, tăng nhẹ độ tinh thuần Linh Căn.',
    stock: '∞',
  },
  {
    id: 'sys_truc_co_dan',
    name: 'Cực Phẩm Trúc Cơ Đan',
    category: 'Đan Dược',
    price: 350,
    effect: 'Tăng mạnh tỷ lệ đột phá Trúc Cơ mà không để lại đan độc, đạo cơ vững chắc.',
    stock: '3',
  },
  {
    id: 'sys_the_trai_nghiem',
    name: 'Thẻ Trải Nghiệm Tu Vi Đỉnh Phong (1 khắc)',
    category: 'Thẻ Chiến Lược',
    price: 600,
    effect: 'Tạm thời mượn sức mạnh vượt 1 đại cảnh giới trong 1 khắc để thoát hiểm hoặc áp chế địch.',
    stock: '1',
  },
  {
    id: 'sys_ve_rut_thuong',
    name: 'Vé Rút Thưởng Vòng Quay Vạn Giới',
    category: 'Vé Đặc Biệt',
    price: 500,
    effect: 'Dùng quay Vòng Quay Vạn Giới (ngẫu nhiên rơi công pháp, linh bảo, dị hỏa mảnh hoặc đan dược).',
    stock: '∞',
  },
];

function resolveXianxiaRealmInfo(realmText?: string): {
  stage: XianxiaRealmStageDef;
  subScore: number;
  isImmortal: boolean;
} {
  const raw = (realmText || '').trim();
  let matched = XIANXIA_REALM_STAGES[0];
  for (let i = XIANXIA_REALM_STAGES.length - 1; i >= 0; i--) {
    const candidate = XIANXIA_REALM_STAGES[i];
    if (candidate.patterns.some((p) => p.test(raw))) {
      matched = candidate;
      break;
    }
  }
  let subScore = 0.2;
  const layerMatch = raw.match(/(?:tầng|trọng|cấp)\s*(\d+)/i);
  if (layerMatch) {
    const num = Number.parseInt(layerMatch[1], 10);
    if (Number.isFinite(num)) subScore = Math.min(0.95, num / 13);
  } else if (/viên\s*mãn|đại\s*viên\s*mãn|đỉnh\s*phong|cực\s*cảnh/i.test(raw)) {
    subScore = 0.9;
  } else if (/hậu\s*kỳ/i.test(raw)) {
    subScore = 0.7;
  } else if (/trung\s*kỳ/i.test(raw)) {
    subScore = 0.45;
  } else if (/sơ\s*kỳ/i.test(raw)) {
    subScore = 0.2;
  }
  return {
    stage: matched,
    subScore,
    isImmortal: matched.domain === 'tien',
  };
}

function formatLifespanReadout(
  realmText: string | undefined,
  lifespanLabel?: string,
  lifespanCurrent?: number,
  lifespanMax?: number,
): { text: string; pct: number | null; isImmortal: boolean; isLow: boolean } {
  const { stage, isImmortal } = resolveXianxiaRealmInfo(realmText);
  if (lifespanLabel && lifespanLabel.trim()) {
    const label = lifespanLabel.trim();
    const fracMatch = label.match(/(\d[\d.,]*)\s*\/\s*(\d[\d.,]*)/);
    if (fracMatch) {
      const cur = Number(fracMatch[1].replace(/[.,]/g, ''));
      const max = Number(fracMatch[2].replace(/[.,]/g, ''));
      if (Number.isFinite(cur) && Number.isFinite(max) && max > 0) {
        const remainingPct = Math.max(0, Math.min(100, Math.round(((max - cur) / max) * 100)));
        return {
          text: label,
          pct: remainingPct,
          isImmortal: /trường\s*sinh|vô\s*tận|bất\s*tử/i.test(label) || isImmortal,
          isLow: remainingPct <= 18,
        };
      }
    }
    return {
      text: label,
      pct: null,
      isImmortal: /trường\s*sinh|vô\s*tận|bất\s*tử/i.test(label) || isImmortal,
      isLow: false,
    };
  }
  if (isImmortal) {
    return {
      text:
        typeof lifespanCurrent === 'number' && lifespanCurrent > 0
          ? `${lifespanCurrent.toLocaleString('vi-VN')} năm · Trường Sinh`
          : 'Trường Sinh Bất Diệt',
      pct: 100,
      isImmortal: true,
      isLow: false,
    };
  }
  const resolvedMax =
    typeof lifespanMax === 'number' && lifespanMax > 0
      ? lifespanMax
      : stage.defaultMaxLifespan || 120;
  if (typeof lifespanCurrent === 'number' && lifespanCurrent >= 0) {
    const remainingPct = Math.max(
      0,
      Math.min(100, Math.round(((resolvedMax - lifespanCurrent) / resolvedMax) * 100)),
    );
    return {
      text: `${lifespanCurrent.toLocaleString('vi-VN')} / ${resolvedMax.toLocaleString('vi-VN')} năm`,
      pct: remainingPct,
      isImmortal: false,
      isLow: remainingPct <= 18,
    };
  }
  return {
    text: `Tối đa ~${resolvedMax.toLocaleString('vi-VN')} năm`,
    pct: null,
    isImmortal: false,
    isLow: false,
  };
}

function isRelationDeceased(rel: MvuRelationItem): boolean {
  if (rel.isDeceased) return true;
  const hay = `${rel.statusNote || ''} ${rel.attitude || ''} ${rel.kind || ''}`.toLowerCase();
  return /đã\s*chết|tử\s*vong|vẫn\s*lạc|tọa\s*hóa|hồn\s*phi\s*phách\s*tán|bỏ\s*mạng|từ\s*trần|hy\s*sinh|hình\s*thần\s*câu\s*diệt/.test(
    hay,
  );
}

function getXianxiaSlotDisplay(slot: MvuEquipmentSlotKey): {
  label: string;
  shortLabel: string;
  placeholder: string;
} {
  switch (slot) {
    case 'outfit':
      return {
        label: 'Pháp Y / Đạo Bào',
        shortLabel: 'Pháp Y',
        placeholder: 'Chưa khoác pháp y',
      };
    case 'weapon':
      return {
        label: 'Bản Mệnh Pháp Bảo',
        shortLabel: 'Pháp Bảo',
        placeholder: 'Chưa tế luyện pháp bảo',
      };
    case 'mount':
      return {
        label: 'Linh Chu / Tọa Kỵ',
        shortLabel: 'Linh Chu',
        placeholder: 'Chưa có linh chu / tọa kỵ',
      };
    case 'pet':
      return {
        label: 'Linh Thú / Hộ Pháp',
        shortLabel: 'Linh Thú',
        placeholder: 'Chưa khế ước linh thú',
      };
    case 'accessory':
    default:
      return {
        label: 'Trân Bảo / Đạo Ấn',
        shortLabel: 'Trân Bảo',
        placeholder: 'Chưa đeo ngọc bội / ấn ký',
      };
  }
}

function getJadeQualityStyle(tier: MvuItemQualityTier): {
  border: string;
  text: string;
  bg: string;
} {
  switch (tier) {
    case 'than_thoai':
      return {
        border: 'border-[#f59e0b]/70',
        text: 'text-[#fde68a]',
        bg: 'bg-[#f59e0b]/15',
      };
    case 'tuyet_the':
      return {
        border: 'border-[#c084fc]/65',
        text: 'text-[#e9d5ff]',
        bg: 'bg-[#a855f7]/15',
      };
    case 'thuong_pham':
      return {
        border: 'border-[#2dd4bf]/60',
        text: 'text-[#99f6e4]',
        bg: 'bg-[#2dd4bf]/14',
      };
    default:
      return {
        border: 'border-[#d4af37]/30',
        text: 'text-[#cbd5c0]',
        bg: 'bg-[#1a3733]/75',
      };
  }
}

function getJadeAffinityAccent(tone: MvuAffinityTone): {
  bar: string;
  text: string;
  border: string;
} {
  switch (tone) {
    case 'devoted':
      return {
        bar: 'bg-[#2dd4bf]',
        text: 'text-[#5eead4]',
        border: 'border-[#2dd4bf]/50',
      };
    case 'friendly':
      return {
        bar: 'bg-emerald-400',
        text: 'text-emerald-300',
        border: 'border-emerald-400/40',
      };
    case 'wary':
      return {
        bar: 'bg-amber-400',
        text: 'text-amber-300',
        border: 'border-amber-400/40',
      };
    case 'hostile':
      return {
        bar: 'bg-rose-500',
        text: 'text-rose-300',
        border: 'border-rose-500/45',
      };
    default:
      return {
        bar: 'bg-[#94a3b8]',
        text: 'text-[#cbd5e1]',
        border: 'border-[#d4af37]/25',
      };
  }
}

function getMoveToneBadge(tone: MvuMoveStatusTone): {
  label: string;
  cls: string;
} {
  switch (tone) {
    case 'learned':
      return {
        label: 'Đã Lĩnh Ngộ',
        cls: 'border-[#2dd4bf]/50 bg-[#2dd4bf]/12 text-[#99f6e4]',
      };
    case 'training':
      return {
        label: 'Đang Luyện',
        cls: 'border-[#d4af37]/55 bg-[#d4af37]/15 text-[#fde68a]',
      };
    default:
      return {
        label: 'Chưa Mở',
        cls: 'border-white/15 bg-black/25 text-slate-400',
      };
  }
}

function getRumorToneClass(tone: MvuRumorStatusTone): string {
  switch (tone) {
    case 'verified':
      return 'border-[#2dd4bf]/55 bg-[#2dd4bf]/12 text-[#99f6e4]';
    case 'hot':
      return 'border-amber-400/65 bg-amber-500/18 text-amber-200';
    default:
      return 'border-[#d4af37]/55 bg-[#d4af37]/15 text-[#fde68a]';
  }
}

function classifyXianxiaTechnique(
  tech: MvuTechniqueItem,
): 'scripture' | 'spell' | 'movement' {
  const hay = `${tech.category || ''} ${tech.name || ''} ${tech.description || ''}`.toLowerCase();
  if (/độn|thân\s*pháp|bộ\s*pháp|ngự\s*kiếm\s*phi|súc\s*địa|thuấn\s*di|đằng\s*vân/.test(hay)) {
    return 'movement';
  }
  if (/tâm\s*pháp|nội\s*công|tiên\s*kinh|đạo\s*kinh|công\s*pháp\s*tu\s*luyện|quyết\s*tu\s*hành|luyện\s*khí\s*quyết|trường\s*sinh\s*kinh|thái\s*huyền\s*kinh/.test(hay)) {
    return 'scripture';
  }
  return 'spell';
}

function renderSlotIcon(slot: MvuEquipmentSlotKey) {
  switch (slot) {
    case 'outfit':
      return <Shirt className="h-3.5 w-3.5 text-[#d4af37]" />;
    case 'weapon':
      return <Swords className="h-3.5 w-3.5 text-[#2dd4bf]" />;
    case 'mount':
      return <Wind className="h-3.5 w-3.5 text-[#5eead4]" />;
    case 'pet':
      return <PawPrint className="h-3.5 w-3.5 text-[#fbbf24]" />;
    case 'accessory':
    default:
      return <Gem className="h-3.5 w-3.5 text-[#d4af37]" />;
  }
}

export function XianxiaJadeSlipMvu({
  snapshot,
  lorebook,
  mcName,
  mcAvatarData,
  sessionGallery = [],
  storyDateLabel,
  isTransmigratorHint = false,
  currentPageIndex,
  sourcePageIndex,
  isLiveStream = false,
  onClose,
  onInjectAction,
  onUpdateSnapshot,
  onUpdatePortrait,
  onEquipInventoryItem,
  onUnequipSlot,
  onDeleteInventoryItem,
  onDeleteRelation,
  onDismissObjective,
}: XianxiaJadeSlipMvuProps) {
  const [activeTab, setActiveTab] = useState<XianxiaJadeTabId>('dao');
  const [portraitPickerOpen, setPortraitPickerOpen] = useState(false);
  const [expandedTechKeys, setExpandedTechKeys] = useState<Record<string, boolean>>({});
  const [equipPickerSlot, setEquipPickerSlot] = useState<MvuEquipmentSlotKey | null>(null);
  const [showDeceased, setShowDeceased] = useState(false);
  const [tianjiBoardFilter, setTianjiBoardFilter] = useState<
    'all' | 'tiem_long' | 'nhan_dia' | 'thien'
  >('all');
  const [systemFeedback, setSystemFeedback] = useState<{
    text: string;
    tone: 'ok' | 'warn';
    actionPrompt?: string;
  } | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !portraitPickerOpen) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, portraitPickerOpen]);

  const destiny = snapshot?.destiny;
  const vitals = snapshot?.vitals;
  const equipment: MvuEquipmentLoadout = snapshot?.equipment || {};
  const techniques = snapshot?.techniques || [];
  const inventory = snapshot?.inventory || [];
  const relations = snapshot?.relations || [];
  const objectives = snapshot?.objectives || [];
  const rumors = snapshot?.rumors || [];
  const xianxia = snapshot?.xianxia;
  const systemPanel = xianxia?.systemPanel;

  const displayName = destiny?.name?.trim() || mcName || 'Vô Danh Tu Sĩ';
  const realmText = destiny?.realm?.trim() || 'Luyện Khí Sơ Kỳ';
  const realmInfo = useMemo(() => resolveXianxiaRealmInfo(realmText), [realmText]);

  const lifespanInfo = useMemo(
    () =>
      formatLifespanReadout(
        realmText,
        xianxia?.lifespanLabel,
        xianxia?.lifespanCurrent,
        xianxia?.lifespanMax,
      ),
    [realmText, xianxia?.lifespanLabel, xianxia?.lifespanCurrent, xianxia?.lifespanMax],
  );

  const eraDateText =
    xianxia?.eraDate?.trim() || storyDateLabel?.trim() || 'Thái Huyền Lịch';
  const locationText = destiny?.location?.trim() || 'Đông Hoang · Ngoại Sơn';
  const currencyText = vitals?.currency?.trim() || '0 Hạ Phẩm Linh Thạch';

  const spiritRootText =
    xianxia?.spiritRoot?.trim() || destiny?.aptitude?.trim() || 'Chưa giám định Linh Căn';
  const physiqueText =
    xianxia?.physique?.trim() || destiny?.bodyStatus?.trim() || 'Phàm Thể · Khí Huyết Ổn Định';
  const heavenlyFlameText = xianxia?.heavenlyFlame?.trim() || '';

  const effectivePortrait = useMemo(
    () => resolveEffectiveMvuPortrait(snapshot?.portraitImage, mcAvatarData),
    [snapshot?.portraitImage, mcAvatarData],
  );

  // Detect whether Transmigration System should be highlighted / active
  const isSystemActive = useMemo(() => {
    if (systemPanel?.active === true) return true;
    if (systemPanel?.active === false) return false;
    if (
      Boolean(systemPanel?.systemName) ||
      typeof systemPanel?.points === 'number' ||
      (systemPanel?.quests && systemPanel.quests.length > 0) ||
      (systemPanel?.shop && systemPanel.shop.length > 0) ||
      (systemPanel?.storage && systemPanel.storage.length > 0)
    ) {
      return true;
    }
    const textHint = `${destiny?.title || ''} ${destiny?.fortune || ''} ${destiny?.faction || ''}`;
    if (/xuyên\s*không|ký\s*chủ|hệ\s*thống/i.test(textHint)) return true;
    return isTransmigratorHint;
  }, [systemPanel, destiny, isTransmigratorHint]);

  // 3 Vitals: Khí Huyết (HP), Linh Lực / Tiên Nguyên (QI), Thần Thức (Spirit Sense)
  const hpStat: MvuVitalStat = vitals?.hp || { current: 100, max: 100 };
  const mpStat: MvuVitalStat = vitals?.qi || { current: 100, max: 100 };
  const spiritSenseStat: MvuVitalStat = xianxia?.spiritSense || {
    current: Math.max(100, (realmInfo.stage.tier + 1) * 100),
    max: Math.max(100, (realmInfo.stage.tier + 1) * 100),
  };

  const hpPct = getMvuVitalPercent(hpStat);
  const mpPct = getMvuVitalPercent(mpStat);
  const spiritPct = getMvuVitalPercent(spiritSenseStat);
  const hpDanger = isMvuVitalDanger(vitals, destiny?.bodyStatus);
  const mpLabel = realmInfo.isImmortal ? 'TIÊN NGUYÊN' : 'LINH LỰC';

  // Techniques split
  const groupedTechniques = useMemo(() => {
    const scripture: MvuTechniqueItem[] = [];
    const spell: MvuTechniqueItem[] = [];
    const movement: MvuTechniqueItem[] = [];
    for (const tech of techniques) {
      const group = classifyXianxiaTechnique(tech);
      if (group === 'scripture') scripture.push(tech);
      else if (group === 'movement') movement.push(tech);
      else spell.push(tech);
    }
    return { scripture, spell, movement };
  }, [techniques]);

  // Relations split: Living vs Deceased
  const { livingRelations, deceasedRelations } = useMemo(() => {
    const living: { rel: MvuRelationItem; index: number }[] = [];
    const deceased: { rel: MvuRelationItem; index: number }[] = [];
    relations.forEach((rel, index) => {
      if (isRelationDeceased(rel)) deceased.push({ rel, index });
      else living.push({ rel, index });
    });
    return { livingRelations: living, deceasedRelations: deceased };
  }, [relations]);

  // Dynamic Thiên Cơ Bảng ranking combining MC + living cultivators
  const tianjiRankings = useMemo(() => {
    interface RankEntry {
      id: string;
      name: string;
      realm: string;
      faction: string;
      title?: string;
      isMc?: boolean;
      score: number;
      board: 'tiem_long' | 'nhan_dia' | 'thien';
      isImmortal: boolean;
      note?: string;
    }
    const entries: RankEntry[] = [];
    entries.push({
      id: '__mc__',
      name: displayName,
      realm: realmText,
      faction: destiny?.faction?.trim() || 'Tán Tu',
      title: xianxia?.heavenlyRank?.trim() || destiny?.title?.trim(),
      isMc: true,
      score: realmInfo.stage.tier + realmInfo.subScore,
      board: realmInfo.stage.board,
      isImmortal: realmInfo.isImmortal,
      note: spiritRootText,
    });
    livingRelations.forEach(({ rel, index }) => {
      const rRealm = rel.realm?.trim() || '';
      if (!rRealm && !rel.kind?.trim()) return;
      const info = resolveXianxiaRealmInfo(rRealm || rel.kind);
      entries.push({
        id: `rel-${index}-${rel.name}`,
        name: rel.name,
        realm: rRealm || 'Ẩn Tu / Chưa Rõ',
        faction: rel.faction?.trim() || rel.kind?.trim() || 'Giang Hồ Tu Chân',
        title: rel.attitude?.trim(),
        score: rRealm ? info.stage.tier + info.subScore : 0.1,
        board: info.stage.board,
        isImmortal: info.isImmortal,
        note: rel.statusNote || rel.location,
      });
    });
    entries.sort((a, b) => b.score - a.score);
    return entries;
  }, [
    displayName,
    realmText,
    destiny?.faction,
    destiny?.title,
    xianxia?.heavenlyRank,
    realmInfo,
    spiritRootText,
    livingRelations,
  ]);

  const filteredTianjiRankings = useMemo(() => {
    if (tianjiBoardFilter === 'all') return tianjiRankings;
    return tianjiRankings.filter((e) => e.board === tianjiBoardFilter);
  }, [tianjiRankings, tianjiBoardFilter]);

  // System Panel data & safe mutation helpers
  const systemPoints = typeof systemPanel?.points === 'number' ? systemPanel.points : 0;
  const systemTickets =
    typeof systemPanel?.gachaTickets === 'number' ? systemPanel.gachaTickets : 0;
  const systemQuests: MvuSystemQuestItem[] = systemPanel?.quests || [];
  const activeSystemQuests = systemQuests.filter((q) => q.status !== 'completed' && q.status !== 'failed');
  const finishedSystemQuests = systemQuests.filter(
    (q) => q.status === 'completed' || q.status === 'failed',
  );
  const usingFallbackShop = !systemPanel?.shop || systemPanel.shop.length === 0;
  const systemShopItems: MvuSystemShopItem[] = usingFallbackShop
    ? DEFAULT_SYSTEM_SHOP_CATALOG
    : systemPanel.shop || [];
  const systemStorageItems: MvuSystemStorageItem[] = systemPanel?.storage || [];

  const ensureSnapshotBase = (): MvuSnapshot => {
    if (snapshot) return snapshot;
    return {
      destiny: {
        name: displayName,
        title: '',
        realm: realmText,
        aptitude: spiritRootText,
        fortune: '',
        location: locationText,
      },
      vitals: { hp: hpStat, qi: mpStat, currency: currencyText },
      techniques: [],
      inventory: [],
      relations: [],
      objectives: [],
      rumors: [],
    };
  };

  const handleActivateSystemManually = () => {
    const base = ensureSnapshotBase();
    const nextSnapshot: MvuSnapshot = {
      ...base,
      xianxia: {
        ...(base.xianxia || {}),
        systemPanel: {
          ...(base.xianxia?.systemPanel || {}),
          active: true,
          systemName: base.xianxia?.systemPanel?.systemName || 'VẠN GIỚI TU TIÊN HỆ THỐNG',
          level: base.xianxia?.systemPanel?.level || 'Lv.1',
          points:
            typeof base.xianxia?.systemPanel?.points === 'number'
              ? base.xianxia.systemPanel.points
              : 100,
          gachaTickets:
            typeof base.xianxia?.systemPanel?.gachaTickets === 'number'
              ? base.xianxia.systemPanel.gachaTickets
              : 1,
          hostNote:
            base.xianxia?.systemPanel?.hostNote ||
            'Hệ Thống đã liên kết hoàn tất với thức hải Ký chủ.',
          quests: base.xianxia?.systemPanel?.quests || [],
          shop: base.xianxia?.systemPanel?.shop || [],
          storage: base.xianxia?.systemPanel?.storage || [],
        },
      },
    };
    onUpdateSnapshot?.(nextSnapshot, 'Đã thức tỉnh Hệ Thống Xuyên Không trong Thức Hải.');
    setSystemFeedback({
      text: 'Đinh! Liên kết Thức Hải thành công — Tặng gói tân thủ: +100 Điểm Hệ Thống & 1 Vé Rút Thưởng Vạn Giới.',
      tone: 'ok',
    });
  };

  const handleRedeemShopItem = (item: MvuSystemShopItem) => {
    const price = Math.max(0, Math.round(item.price || 0));
    if (systemPoints < price) {
      setSystemFeedback({
        text: `Không đủ Điểm Hệ Thống (cần ${price.toLocaleString('vi-VN')} điểm, hiện có ${systemPoints.toLocaleString('vi-VN')} điểm).`,
        tone: 'warn',
      });
      return;
    }

    const base = ensureSnapshotBase();
    const prevPanel = base.xianxia?.systemPanel || { active: true };
    const isTicketItem = /vé\s*rút\s*thưởng|vòng\s*quay/i.test(item.name);
    const nextPoints = Math.max(0, systemPoints - price);
    const nextTickets = isTicketItem ? systemTickets + 1 : systemTickets;
    const prevStorage = [...(prevPanel.storage || [])];

    if (!isTicketItem) {
      const existingIdx = prevStorage.findIndex(
        (s) => s.name.trim().toLowerCase() === item.name.trim().toLowerCase(),
      );
      if (existingIdx >= 0) {
        const curQty = Number.parseInt(
          String(prevStorage[existingIdx].quantity || '1').replace(/[^\d]/g, ''),
          10,
        );
        const nextQty = Number.isFinite(curQty) ? curQty + 1 : 2;
        prevStorage[existingIdx] = {
          ...prevStorage[existingIdx],
          quantity: `x${nextQty}`,
        };
      } else {
        prevStorage.unshift({
          name: item.name,
          category: item.category || 'Cửa Hàng Hệ Thống',
          quantity: 'x1',
          effect: item.effect,
          source: 'Đổi từ Cửa Hàng Hệ Thống',
        });
      }
    }

    const nextSnapshot: MvuSnapshot = {
      ...base,
      xianxia: {
        ...(base.xianxia || {}),
        systemPanel: {
          ...prevPanel,
          active: true,
          points: nextPoints,
          gachaTickets: nextTickets,
          storage: prevStorage,
        },
      },
    };
    onUpdateSnapshot?.(
      nextSnapshot,
      `Đổi thành công "${item.name}" (-${price.toLocaleString('vi-VN')} Điểm Hệ Thống).`,
    );
    setSystemFeedback({
      text: isTicketItem
        ? `Đinh! Đã tiêu hao ${price.toLocaleString('vi-VN')} Điểm Hệ Thống đổi 1 Vé Rút Thưởng Vạn Giới.`
        : `Đinh! Đã tiêu hao ${price.toLocaleString('vi-VN')} Điểm Hệ Thống đổi "${item.name}" — vật phẩm đã cất vào Kho Không Gian.`,
      tone: 'ok',
      actionPrompt: `[Hệ Thống] Ta mở giao diện trong thức hải, tiêu hao ${price.toLocaleString('vi-VN')} Điểm Hệ Thống để đổi "${item.name}" (${item.effect || 'vật phẩm hệ thống'}).`,
    });
  };

  const handleUseStorageItem = (item: MvuSystemStorageItem, index: number) => {
    const base = ensureSnapshotBase();
    const prevPanel = base.xianxia?.systemPanel || { active: true };
    const nextStorage = [...(prevPanel.storage || [])];
    const curQty = Number.parseInt(String(item.quantity || '1').replace(/[^\d]/g, ''), 10);
    if (Number.isFinite(curQty) && curQty > 1) {
      nextStorage[index] = { ...item, quantity: `x${curQty - 1}` };
    } else {
      nextStorage.splice(index, 1);
    }
    const nextSnapshot: MvuSnapshot = {
      ...base,
      xianxia: {
        ...(base.xianxia || {}),
        systemPanel: {
          ...prevPanel,
          active: true,
          storage: nextStorage,
        },
      },
    };
    onUpdateSnapshot?.(nextSnapshot, `Đã lấy "${item.name}" ra khỏi Kho Không Gian Hệ Thống.`);
    onInjectAction(
      `[Kho Không Gian Hệ Thống] Ta ý niệm khẽ động, lấy "${item.name}"${item.effect ? ` (${item.effect})` : ''} từ Kho Không Gian Hệ Thống ra sử dụng ngay lập tức.`,
    );
    onClose();
  };

  const handleSpinGacha = () => {
    if (systemTickets < 1) {
      setSystemFeedback({
        text: 'Chưa có Vé Rút Thưởng Vạn Giới. Hoàn thành nhiệm vụ hoặc đổi tại Cửa Hàng Hệ Thống (500 điểm).',
        tone: 'warn',
      });
      return;
    }
    const base = ensureSnapshotBase();
    const prevPanel = base.xianxia?.systemPanel || { active: true };
    const nextSnapshot: MvuSnapshot = {
      ...base,
      xianxia: {
        ...(base.xianxia || {}),
        systemPanel: {
          ...prevPanel,
          active: true,
          gachaTickets: Math.max(0, systemTickets - 1),
        },
      },
    };
    onUpdateSnapshot?.(nextSnapshot, 'Đã dùng 1 Vé Rút Thưởng Vòng Quay Vạn Giới.');
    onInjectAction(
      '[Hệ Thống — Vòng Quay Vạn Giới] Ta tiêu hao 1 Vé Rút Thưởng, khởi động Vòng Quay Vạn Giới trong thức hải để nhận thưởng ngẫu nhiên!',
    );
    onClose();
  };

  const tabs: {
    id: XianxiaJadeTabId;
    label: string;
    count?: number;
    icon: typeof Compass;
    isSystem?: boolean;
  }[] = [
    { id: 'dao', label: 'Đạo Cơ', icon: Compass },
    { id: 'techniques', label: 'Công Pháp', count: techniques.length, icon: BookOpen },
    { id: 'storage', label: 'Túi Trữ Vật', count: inventory.length, icon: Backpack },
    { id: 'karma', label: 'Nhân Quả', count: livingRelations.length, icon: Users },
    { id: 'tianji', label: 'Thiên Cơ Bảng', count: rumors.length || undefined, icon: Trophy },
    {
      id: 'system',
      label: 'Hệ Thống',
      count: isSystemActive ? activeSystemQuests.length || undefined : undefined,
      icon: Cpu,
      isSystem: true,
    },
  ];

  // Equipment picker eligible inventory items
  const equipPickerItems = useMemo(() => {
    if (!equipPickerSlot) return [];
    return inventory
      .map((item, idx) => ({
        item,
        idx,
        inferred: inferEquipmentSlotFromItem(item),
      }))
      .sort((a, b) => {
        const aMatch = a.inferred === equipPickerSlot ? 1 : 0;
        const bMatch = b.inferred === equipPickerSlot ? 1 : 0;
        return bMatch - aMatch;
      });
  }, [equipPickerSlot, inventory]);

  return (
    <>
      <div
        className={`relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border-2 shadow-[0_24px_80px_rgba(0,0,0,0.85)] transition-colors duration-300 sm:rounded-xl ${
          activeTab === 'system'
            ? 'border-[#38bdf8]/80 bg-[#0a192f] text-slate-100'
            : 'border-[#d4af37]/75 bg-[#0d1f1d] text-[#eef5f0]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle Decorative Top Aura */}
        {activeTab === 'system' ? (
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#38bdf8]/12 via-[#0284c7]/5 to-transparent" />
        ) : (
          <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#2dd4bf]/10 via-[#d4af37]/5 to-transparent" />
        )}

        {/* Mobile Grab Handle */}
        <div
          className={`flex justify-center pt-2 pb-0.5 sm:hidden ${
            activeTab === 'system' ? 'bg-[#081426]' : 'bg-[#0a1816]'
          }`}
        >
          <div
            className={`h-1 w-10 rounded-full ${
              activeTab === 'system' ? 'bg-[#38bdf8]/45' : 'bg-[#d4af37]/45'
            }`}
          />
        </div>

        {/* ════════════════════════════════════════════════════════════════
            HEADER NGỌC GIẢN TU CHÂN
        ════════════════════════════════════════════════════════════════ */}
        <header
          className={`relative z-10 border-b px-3.5 py-3 sm:px-5 ${
            activeTab === 'system'
              ? 'border-[#38bdf8]/35 bg-[#081426]/95'
              : 'border-[#d4af37]/40 bg-[#0a1816]/95'
          }`}
        >
          <div className="flex items-start justify-between gap-2.5">
            {/* Left Masthead */}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex h-6 w-6 shrink-0 items-center justify-center border ${
                    activeTab === 'system'
                      ? 'border-[#38bdf8]/70 bg-[#38bdf8]/15 text-[#38bdf8]'
                      : 'border-[#d4af37]/75 bg-[#132a27] text-[#2dd4bf]'
                  }`}
                >
                  {activeTab === 'system' ? (
                    <Cpu className="h-3.5 w-3.5" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                </span>
                <h2
                  className={
                    activeTab === 'system'
                      ? "truncate font-['JetBrains_Mono','Courier_Prime',monospace] text-sm font-bold uppercase tracking-[0.14em] text-[#7dd3fc] sm:text-base"
                      : "truncate font-['Cinzel','Playfair_Display',Georgia,serif] text-sm font-bold uppercase tracking-[0.14em] text-[#f3d98b] sm:text-base"
                  }
                >
                  {activeTab === 'system'
                    ? systemPanel?.systemName || 'HỆ THỐNG XUYÊN KHÔNG · HUD'
                    : 'NGỌC GIẢN TU CHÂN'}
                </h2>
                {isLiveStream && (
                  <span className="inline-flex items-center gap-1 border border-[#2dd4bf]/50 bg-[#2dd4bf]/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5eead4]">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#2dd4bf]" />
                    Đang cập nhật
                  </span>
                )}
              </div>

              {/* Era / Location / Spirit Stones Metadata Row */}
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] leading-snug text-[#b7cdc5]">
                <span className="inline-flex items-center gap-1">
                  <ScrollText className="h-3 w-3 shrink-0 text-[#d4af37]" />
                  <span>{eraDateText}</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3 shrink-0 text-[#2dd4bf]" />
                  <span className="truncate max-w-[180px] sm:max-w-[260px]">{locationText}</span>
                </span>
                <span className="inline-flex items-center gap-1 font-mono font-semibold tabular-nums text-[#fde68a]">
                  <Gem className="h-3 w-3 shrink-0 text-[#2dd4bf]" />
                  <span>{currencyText}</span>
                </span>
              </div>
            </div>

            {/* Right: Daoist Realm Seal + Lifespan + Close */}
            <div className="flex shrink-0 items-start gap-2">
              <div className="hidden flex-col items-end sm:flex">
                <div className="border border-[#d4af37]/80 bg-gradient-to-b from-[#173632] to-[#0f2422] px-2.5 py-1 shadow-[inset_0_0_0_1px_rgba(45,212,191,0.22)]">
                  <div className="font-['Cinzel','Playfair_Display',Georgia,serif] text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#f5df98]">
                    {realmText}
                  </div>
                </div>
                <div
                  className={`mt-1 flex items-center gap-1 font-mono text-[10.5px] tabular-nums ${
                    lifespanInfo.isImmortal
                      ? 'text-[#5eead4]'
                      : lifespanInfo.isLow
                        ? 'text-rose-300'
                        : 'text-[#a8c5bc]'
                  }`}
                >
                  <span>Thọ Nguyên:</span>
                  <strong className="font-bold text-[#eef5f0]">{lifespanInfo.text}</strong>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng Ngọc Giản Tu Chân"
                className={`flex h-8 w-8 shrink-0 items-center justify-center border transition-colors ${
                  activeTab === 'system'
                    ? 'border-[#38bdf8]/45 bg-[#0f2544] text-[#7dd3fc] hover:bg-[#38bdf8] hover:text-[#081426]'
                    : 'border-[#d4af37]/50 bg-[#132a27] text-[#f3d98b] hover:border-[#2dd4bf] hover:bg-[#1b3d39] hover:text-white'
                }`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Mobile Realm Seal + Lifespan Bar (compact, never clipped) */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#d4af37]/20 pt-2 sm:hidden">
            <div className="border border-[#d4af37]/75 bg-[#132a27] px-2 py-0.5 shadow-[inset_0_0_0_1px_rgba(45,212,191,0.18)]">
              <span className="font-['Cinzel','Playfair_Display',Georgia,serif] text-[10.5px] font-extrabold uppercase tracking-[0.1em] text-[#f5df98]">
                {realmText}
              </span>
            </div>
            <div className="font-mono text-[11px] tabular-nums text-[#b7cdc5]">
              Thọ Nguyên:{' '}
              <span
                className={`font-bold ${
                  lifespanInfo.isImmortal
                    ? 'text-[#5eead4]'
                    : lifespanInfo.isLow
                      ? 'text-rose-300'
                      : 'text-[#eef5f0]'
                }`}
              >
                {lifespanInfo.text}
              </span>
            </div>
          </div>
        </header>

        {/* ════════════════════════════════════════════════════════════════
            RESPONSIVE WRAPPING TAB BAR (ZERO CLIPPING ON MOBILE)
        ════════════════════════════════════════════════════════════════ */}
        <nav
          aria-label="Mục lục Ngọc Giản Tu Chân"
          className={`relative z-10 flex flex-wrap gap-1.5 border-b px-3 py-2.5 sm:px-5 ${
            activeTab === 'system'
              ? 'border-[#38bdf8]/30 bg-[#0b1d36]'
              : 'border-[#d4af37]/30 bg-[#102522]'
          }`}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const highlightSystem = Boolean(tab.isSystem && isSystemActive);

            let btnStyle =
              'border-[#d4af37]/25 bg-[#132a27]/85 text-[#c8dcd4] hover:border-[#d4af37]/60 hover:text-[#f5df98]';
            if (tab.isSystem) {
              if (isActive) {
                btnStyle =
                  'border-[#38bdf8] bg-[#0c2748] text-[#e0f2fe] shadow-[0_0_14px_rgba(56,189,248,0.35)]';
              } else if (highlightSystem) {
                btnStyle =
                  'border-[#38bdf8]/75 bg-[#0a1f3d] text-[#7dd3fc] shadow-[0_0_10px_rgba(56,189,248,0.22)] hover:border-[#38bdf8] hover:text-white';
              } else {
                btnStyle =
                  'border-slate-500/35 bg-[#0d1f26]/80 text-slate-300 hover:border-[#38bdf8]/55 hover:text-[#7dd3fc]';
              }
            } else if (isActive) {
              btnStyle =
                'border-[#d4af37] bg-[#1c3d38] text-[#fde68a] shadow-[inset_0_0_0_1px_rgba(45,212,191,0.28)]';
            }

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[34px] items-center gap-1.5 border px-2.5 py-1.5 text-xs font-semibold leading-normal transition-all ${btnStyle}`}
              >
                <Icon
                  className={`h-3.5 w-3.5 shrink-0 ${
                    tab.isSystem
                      ? highlightSystem || isActive
                        ? 'text-[#38bdf8]'
                        : 'text-slate-400'
                      : isActive
                        ? 'text-[#2dd4bf]'
                        : 'text-[#d4af37]/80'
                  }`}
                />
                <span className="whitespace-nowrap">{tab.label}</span>
                {highlightSystem && (
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#38bdf8] shadow-[0_0_6px_#38bdf8]"
                    title="Hệ Thống Xuyên Không đang kích hoạt"
                  />
                )}
                {typeof tab.count === 'number' && tab.count > 0 && (
                  <span
                    className={`ml-0.5 font-mono text-[10.5px] font-bold tabular-nums ${
                      tab.isSystem
                        ? 'text-[#38bdf8]'
                        : isActive
                          ? 'text-[#2dd4bf]'
                          : 'text-[#d4af37]'
                    }`}
                  >
                    ({tab.count})
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* ════════════════════════════════════════════════════════════════
            SCROLLABLE CONTENT AREA
        ════════════════════════════════════════════════════════════════ */}
        <div className="relative z-10 flex-1 overflow-y-auto px-3.5 py-4 sm:px-5">
          {/* ─────────────────── TAB 1: ĐẠO CƠ ─────────────────── */}
          {activeTab === 'dao' && (
            <div className="space-y-4">
              {/* CULTIVATOR PORTRAIT & 3 SPIRITUAL BARS HERO CARD */}
              <section className="relative border border-[#d4af37]/55 bg-gradient-to-br from-[#132a27] via-[#102421] to-[#0b1917] p-3.5 shadow-[inset_0_0_0_1px_rgba(45,212,191,0.12)] sm:p-4">
                <div className="flex flex-col gap-4 sm:flex-row">
                  {/* Clickable Portrait Frame */}
                  <div className="flex shrink-0 flex-row items-center gap-3.5 sm:flex-col sm:items-start">
                    <button
                      type="button"
                      onClick={() => setPortraitPickerOpen(true)}
                      aria-label="Đổi ảnh chân dung tu sĩ"
                      className="group relative h-[132px] w-[106px] shrink-0 overflow-hidden border-2 border-[#d4af37]/80 bg-[#0a1715] p-0.5 text-left shadow-[0_0_20px_rgba(45,212,191,0.12)] transition-all hover:border-[#2dd4bf] focus:outline-none sm:h-[154px] sm:w-[122px]"
                    >
                      {effectivePortrait ? (
                        <ResolvedAvatarImage
                          src={effectivePortrait}
                          alt={displayName}
                          keyHint={`xianxia-portrait-${displayName}`}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-[#0f2320] px-2 text-center text-[#94b8ad]">
                          <UserRound className="h-9 w-9 text-[#d4af37]/60" />
                          <span className="mt-1.5 font-['Cinzel','Playfair_Display',Georgia,serif] text-[10px] font-bold uppercase tracking-wider text-[#e5cf86]">
                            Chân Dung
                          </span>
                          <span className="mt-0.5 text-[9.5px] text-[#8eb2a7]">
                            Bấm gắn ảnh
                          </span>
                        </div>
                      )}
                      {/* Corner Jade-Gold Filigree Marks */}
                      <span className="pointer-events-none absolute left-1 top-1 h-2.5 w-2.5 border-l border-t border-[#2dd4bf]/70" />
                      <span className="pointer-events-none absolute right-1 top-1 h-2.5 w-2.5 border-r border-t border-[#2dd4bf]/70" />
                      {/* Bottom-right Camera Badge */}
                      <span className="absolute bottom-1.5 right-1.5 flex h-6 w-6 items-center justify-center border border-[#d4af37]/90 bg-[#0d1f1d]/90 text-[#f3d98b] shadow transition-colors group-hover:border-[#2dd4bf] group-hover:bg-[#132a27] group-hover:text-[#5eead4]">
                        <Camera className="h-3.5 w-3.5" />
                      </span>
                    </button>

                    {/* Mobile Identity next to Portrait */}
                    <div className="min-w-0 flex-1 sm:hidden">
                      <h3 className="font-['Cinzel','Playfair_Display',Georgia,serif] text-lg font-extrabold tracking-wide text-[#f7e7b4]">
                        {displayName}
                      </h3>
                      {destiny?.title && (
                        <div className="mt-0.5 text-xs font-semibold text-[#5eead4]">
                          Đạo hiệu: {destiny.title}
                        </div>
                      )}
                      <div className="mt-1 text-xs text-[#b7cdc5]">
                        {destiny?.faction || 'Tán Tu Tự Do'}
                        {destiny?.guild ? ` · ${destiny.guild}` : ''}
                      </div>
                      {xianxia?.heavenlyRank && (
                        <div className="mt-1.5 inline-flex items-center gap-1 border border-[#d4af37]/50 bg-[#d4af37]/12 px-2 py-0.5 text-[10.5px] font-semibold text-[#fde68a]">
                          <Crown className="h-3 w-3 text-[#d4af37]" />
                          <span>{xianxia.heavenlyRank}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Details & 3 Progress Bars */}
                  <div className="min-w-0 flex-1 space-y-3">
                    {/* Desktop Identity */}
                    <div className="hidden sm:block">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-['Cinzel','Playfair_Display',Georgia,serif] text-xl font-extrabold tracking-wide text-[#f7e7b4]">
                          {displayName}
                        </h3>
                        {xianxia?.heavenlyRank && (
                          <span className="inline-flex items-center gap-1 border border-[#d4af37]/55 bg-[#d4af37]/12 px-2 py-0.5 text-[11px] font-semibold text-[#fde68a]">
                            <Crown className="h-3 w-3 text-[#d4af37]" />
                            <span>{xianxia.heavenlyRank}</span>
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-[#b7cdc5]">
                        {destiny?.title && (
                          <span className="font-semibold text-[#5eead4]">
                            Đạo hiệu: {destiny.title}
                          </span>
                        )}
                        <span>
                          Tông môn:{' '}
                          <strong className="font-semibold text-[#eef5f0]">
                            {destiny?.faction || 'Tán Tu'}
                            {destiny?.guild ? ` · ${destiny.guild}` : ''}
                          </strong>
                        </span>
                      </div>
                    </div>

                    {/* Spirit Root, Physique & Heavenly Flame Ledger */}
                    <div className="grid grid-cols-1 gap-1.5 border-y border-[#d4af37]/25 py-2 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <span className="shrink-0 font-semibold uppercase tracking-wider text-[#d4af37]/90">
                          Linh Căn
                        </span>
                        <span className="text-right font-medium text-[#eef5f0]">
                          {spiritRootText}
                        </span>
                      </div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="shrink-0 font-semibold uppercase tracking-wider text-[#d4af37]/90">
                          Thể Chất
                        </span>
                        <span className="text-right font-medium text-[#eef5f0]">
                          {physiqueText}
                        </span>
                      </div>
                      {heavenlyFlameText && (
                        <div className="flex items-start justify-between gap-2">
                          <span className="inline-flex shrink-0 items-center gap-1 font-semibold uppercase tracking-wider text-amber-300">
                            <Flame className="h-3.5 w-3.5 text-orange-400" />
                            Dị Hỏa
                          </span>
                          <span className="text-right font-semibold text-amber-200">
                            {heavenlyFlameText}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* 3 CORE CULTIVATOR PROGRESS BARS */}
                    <div className="space-y-2">
                      {/* 1. KHÍ HUYẾT (HP) */}
                      <div>
                        <div className="mb-1 flex items-center justify-between text-[11px]">
                          <span className="inline-flex items-center gap-1 font-bold uppercase tracking-wider text-rose-300">
                            <Heart className="h-3 w-3 text-rose-400" />
                            KHÍ HUYẾT
                          </span>
                          <span className="font-mono font-bold tabular-nums text-[#eef5f0]">
                            {hpStat.current.toLocaleString('vi-VN')} /{' '}
                            {hpStat.max.toLocaleString('vi-VN')}
                            {hpStat.label ? ` · ${hpStat.label}` : ''}
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden border border-rose-500/35 bg-[#091513]">
                          <div
                            className={`h-full transition-all duration-500 ${
                              hpDanger
                                ? 'animate-pulse bg-gradient-to-r from-red-700 to-rose-500'
                                : 'bg-gradient-to-r from-red-600 via-rose-500 to-red-400'
                            }`}
                            style={{ width: `${hpPct}%` }}
                          />
                        </div>
                      </div>

                      {/* 2. LINH LỰC / TIÊN NGUYÊN (QI) */}
                      <div>
                        <div className="mb-1 flex items-center justify-between text-[11px]">
                          <span className="inline-flex items-center gap-1 font-bold uppercase tracking-wider text-[#5eead4]">
                            <Sparkles className="h-3 w-3 text-[#2dd4bf]" />
                            {mpLabel}
                          </span>
                          <span className="font-mono font-bold tabular-nums text-[#eef5f0]">
                            {mpStat.current.toLocaleString('vi-VN')} /{' '}
                            {mpStat.max.toLocaleString('vi-VN')}
                            {mpStat.label ? ` · ${mpStat.label}` : ''}
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden border border-[#2dd4bf]/40 bg-[#091513]">
                          <div
                            className="h-full bg-gradient-to-r from-[#0d9488] via-[#2dd4bf] to-[#5eead4] transition-all duration-500"
                            style={{ width: `${mpPct}%` }}
                          />
                        </div>
                      </div>

                      {/* 3. THẦN THỨC (SPIRIT SENSE) */}
                      <div>
                        <div className="mb-1 flex items-center justify-between text-[11px]">
                          <span className="inline-flex items-center gap-1 font-bold uppercase tracking-wider text-[#a5b4fc]">
                            <Eye className="h-3 w-3 text-[#818cf8]" />
                            THẦN THỨC
                          </span>
                          <span className="font-mono font-bold tabular-nums text-[#eef5f0]">
                            {spiritSenseStat.current.toLocaleString('vi-VN')} /{' '}
                            {spiritSenseStat.max.toLocaleString('vi-VN')}
                            {spiritSenseStat.label ? ` · ${spiritSenseStat.label}` : ''}
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden border border-[#818cf8]/40 bg-[#091513]">
                          <div
                            className="h-full bg-gradient-to-r from-[#4f46e5] via-[#818cf8] to-[#c4b5fd] transition-all duration-500"
                            style={{ width: `${spiritPct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Cultivation Bottleneck / Dao Heart Note */}
                {(destiny?.fortune || vitals?.condition) && (
                  <div className="mt-3 border-t border-[#d4af37]/25 pt-2.5 text-xs leading-relaxed text-[#cce0d8]">
                    <span className="font-semibold text-[#d4af37]">Khí Vận &amp; Trạng Thái: </span>
                    {[destiny?.fortune, vitals?.condition].filter(Boolean).join(' · ')}
                  </div>
                )}

                {/* Quick Transmigrator System Jump Banner if System Active */}
                {isSystemActive && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border border-[#38bdf8]/55 bg-[#0a192f]/90 px-3 py-2">
                    <div className="flex min-w-0 items-center gap-2 text-xs">
                      <Cpu className="h-4 w-4 shrink-0 text-[#38bdf8]" />
                      <div className="min-w-0">
                        <span className="font-mono font-bold text-[#7dd3fc]">
                          {systemPanel?.systemName || 'HỆ THỐNG XUYÊN KHÔNG'}
                        </span>
                        <span className="ml-2 font-mono text-[11px] tabular-nums text-sky-200/85">
                          {systemPoints.toLocaleString('vi-VN')} điểm · {systemTickets} vé ·{' '}
                          {activeSystemQuests.length} nhiệm vụ
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('system')}
                      className="shrink-0 border border-[#38bdf8] bg-[#38bdf8]/15 px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#e0f2fe] transition-colors hover:bg-[#38bdf8] hover:text-[#081426]"
                    >
                      Mở Thức Hải →
                    </button>
                  </div>
                )}
              </section>

              {/* REALM ASCENSION ROADMAP */}
              <section className="border border-[#d4af37]/35 bg-[#112623]/90 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-[#d4af37]" />
                    <h4 className="font-['Cinzel','Playfair_Display',Georgia,serif] text-xs font-bold uppercase tracking-[0.12em] text-[#f3d98b]">
                      {realmInfo.isImmortal
                        ? 'Tiên Giới Đạo Lộ (Bán Tiên → Tiên Đế)'
                        : 'Cửu Đại Cảnh Giới Phàm Giới'}
                    </h4>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onInjectAction(
                          'Ta khoanh chân tọa thiền, vận chuyển tâm pháp dẫn linh khí thiên địa nhập đan điền để củng cố đạo cơ và gia tăng tu vi.',
                        );
                        onClose();
                      }}
                      className="border border-[#2dd4bf]/55 bg-[#2dd4bf]/12 px-2.5 py-1 text-[11px] font-semibold text-[#99f6e4] transition-colors hover:bg-[#2dd4bf]/25"
                    >
                      Tọa thiền tu luyện
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onInjectAction(
                          `Ta nội thị đan điền và thức hải, cảm ngộ bình cảnh của cảnh giới ${realmText} để chuẩn bị thời cơ đột phá.`,
                        );
                        onClose();
                      }}
                      className="border border-[#d4af37]/55 bg-[#d4af37]/12 px-2.5 py-1 text-[11px] font-semibold text-[#fde68a] transition-colors hover:bg-[#d4af37]/25"
                    >
                      Cảm ngộ bình cảnh
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {XIANXIA_REALM_STAGES.filter((st) =>
                    realmInfo.isImmortal ? st.domain === 'tien' : st.domain === 'pham' && st.tier > 0,
                  ).map((st) => {
                    const isCurrent = st.id === realmInfo.stage.id;
                    const isPassed = realmInfo.stage.tier > st.tier;
                    return (
                      <div
                        key={st.id}
                        className={`border px-2 py-1 text-[11px] font-semibold transition-colors ${
                          isCurrent
                            ? 'border-[#2dd4bf] bg-[#2dd4bf]/20 text-[#e6fffa] shadow-[0_0_10px_rgba(45,212,191,0.25)]'
                            : isPassed
                              ? 'border-[#d4af37]/50 bg-[#d4af37]/12 text-[#f3d98b]'
                              : 'border-white/10 bg-[#0b1917]/70 text-[#7d9c92]'
                        }`}
                      >
                        {st.name}
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* EQUIPPED ARTIFACTS (5 SLOTS) */}
              <section className="border border-[#d4af37]/35 bg-[#112623]/90 p-3.5">
                <div className="mb-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-[#d4af37]" />
                    <h4 className="font-['Cinzel','Playfair_Display',Georgia,serif] text-xs font-bold uppercase tracking-[0.12em] text-[#f3d98b]">
                      Pháp Bảo &amp; Pháp Y Đang Tế Luyện
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('storage')}
                    className="text-[11px] font-semibold text-[#5eead4] hover:underline"
                  >
                    Mở Túi Trữ Vật →
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {MVU_EQUIPMENT_SLOT_KEYS.map((slot) => {
                    const eq = equipment[slot];
                    const disp = getXianxiaSlotDisplay(slot);
                    const q = eq
                      ? resolveMvuQualityTier(eq.quality, `${eq.name} ${eq.effect || ''}`)
                      : null;
                    const qStyle = q ? getJadeQualityStyle(q.tier) : null;
                    return (
                      <div
                        key={slot}
                        className={`flex items-start justify-between gap-2 border p-2.5 ${
                          eq && qStyle
                            ? `${qStyle.border} ${qStyle.bg}`
                            : 'border-[#d4af37]/20 bg-[#0b1917]/75'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#b7cdc5]">
                            {renderSlotIcon(slot)}
                            <span>{disp.label}</span>
                          </div>
                          {eq ? (
                            <>
                              <div className="mt-1 truncate text-xs font-bold text-[#eef5f0]">
                                {eq.name}
                              </div>
                              {eq.effect && (
                                <div className="mt-0.5 line-clamp-2 text-[11px] text-[#b7cdc5]">
                                  {eq.effect}
                                </div>
                              )}
                            </>
                          ) : (
                            <div className="mt-1 text-[11px] italic text-[#7a998f]">
                              {disp.placeholder}
                            </div>
                          )}
                        </div>
                        <div className="flex shrink-0 flex-col gap-1">
                          {onEquipInventoryItem && (
                            <button
                              type="button"
                              onClick={() => {
                                setEquipPickerSlot(slot);
                                setActiveTab('storage');
                              }}
                              className="border border-[#d4af37]/45 bg-[#132a27] px-2 py-0.5 text-[10.5px] font-semibold text-[#f3d98b] hover:border-[#2dd4bf] hover:text-white"
                            >
                              {eq ? 'Đổi' : 'Gắn'}
                            </button>
                          )}
                          {eq && onUnequipSlot && (
                            <button
                              type="button"
                              onClick={() => onUnequipSlot(slot)}
                              className="border border-rose-400/35 bg-rose-950/35 px-2 py-0.5 text-[10.5px] font-semibold text-rose-200 hover:bg-rose-500/25"
                            >
                              Tháo
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* ACTIVE DAO OBJECTIVES */}
              {objectives.length > 0 && (
                <section className="border border-[#d4af37]/35 bg-[#112623]/90 p-3.5">
                  <div className="mb-2.5 flex items-center gap-2">
                    <Target className="h-4 w-4 text-[#2dd4bf]" />
                    <h4 className="font-['Cinzel','Playfair_Display',Georgia,serif] text-xs font-bold uppercase tracking-[0.12em] text-[#f3d98b]">
                      Đạo Đồ &amp; Mục Tiêu Hiện Tại ({objectives.length})
                    </h4>
                  </div>
                  <div className="space-y-2">
                    {objectives.map((obj, idx) => (
                      <div
                        key={`${obj.title}-${idx}`}
                        className="flex items-start justify-between gap-2.5 border border-[#d4af37]/25 bg-[#0b1917]/80 p-2.5"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-[#eef5f0]">{obj.title}</span>
                            {obj.kind && (
                              <span className="border border-[#2dd4bf]/40 bg-[#2dd4bf]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#99f6e4]">
                                {obj.kind}
                              </span>
                            )}
                          </div>
                          {(obj.progress || obj.location) && (
                            <div className="mt-1 text-[11px] text-[#a8c5bc]">
                              {obj.progress}
                              {obj.progress && obj.location ? ' · ' : ''}
                              {obj.location ? `Địa điểm: ${obj.location}` : ''}
                            </div>
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onInjectAction(
                                `Ta tiếp tục tiến hành mục tiêu "${obj.title}"${obj.location ? ` tại ${obj.location}` : ''}.`,
                              );
                              onClose();
                            }}
                            className="border border-[#2dd4bf]/55 bg-[#2dd4bf]/12 px-2 py-1 text-[11px] font-semibold text-[#99f6e4] hover:bg-[#2dd4bf]/25"
                          >
                            Thực hiện
                          </button>
                          {onDismissObjective && (
                            <button
                              type="button"
                              onClick={() => onDismissObjective(obj.title)}
                              aria-label="Xóa mục tiêu"
                              className="flex h-7 w-7 items-center justify-center border border-white/10 text-slate-400 hover:border-rose-400/50 hover:text-rose-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          {/* ─────────────────── TAB 2: CÔNG PHÁP ─────────────────── */}
          {activeTab === 'techniques' && (
            <div className="space-y-4">
              {techniques.length === 0 ? (
                <div className="border border-[#d4af37]/30 bg-[#112623]/80 p-6 text-center">
                  <BookOpen className="mx-auto h-8 w-8 text-[#d4af37]/60" />
                  <p className="mt-2 text-sm font-semibold text-[#f3d98b]">
                    Chưa ghi nhận Công Pháp hay Thần Thông nào
                  </p>
                  <p className="mt-1 text-xs text-[#a8c5bc]">
                    Khi nhân vật lĩnh ngộ Tâm Pháp, Kiếm Quyết, Độn Thuật hoặc 16 Linh Khí Bí Thuật trong chính văn, Ngọc Giản sẽ tự động lưu lại.
                  </p>
                </div>
              ) : (
                (
                  [
                    {
                      key: 'scripture',
                      title: 'Tâm Pháp · Tiên Kinh Tu Luyện',
                      icon: Sparkles,
                      items: groupedTechniques.scripture,
                    },
                    {
                      key: 'spell',
                      title: 'Thần Thông · Kiếm Quyết · Bí Thuật',
                      icon: Swords,
                      items: groupedTechniques.spell,
                    },
                    {
                      key: 'movement',
                      title: 'Độn Thuật · Thân Pháp',
                      icon: Wind,
                      items: groupedTechniques.movement,
                    },
                  ] as const
                ).map((section) => {
                  if (section.items.length === 0) return null;
                  const SectionIcon = section.icon;
                  return (
                    <section key={section.key} className="space-y-2.5">
                      <div className="flex items-center gap-2 border-b border-[#d4af37]/30 pb-1.5">
                        <SectionIcon className="h-4 w-4 text-[#2dd4bf]" />
                        <h4 className="font-['Cinzel','Playfair_Display',Georgia,serif] text-xs font-bold uppercase tracking-[0.12em] text-[#f3d98b]">
                          {section.title} ({section.items.length})
                        </h4>
                      </div>
                      <div className="space-y-2.5">
                        {section.items.map((tech, idx) => {
                          const techKey = `${section.key}-${idx}-${tech.name}`;
                          const isExpanded = Boolean(expandedTechKeys[techKey]);
                          const quality = resolveTechniqueQuality(tech, 'xianxia', lorebook);
                          const qStyle = quality
                            ? getJadeQualityStyle(quality.tier)
                            : getJadeQualityStyle('pham');
                          const layerProg = resolveTechniqueLayerProgress(tech);
                          const fragProg = resolveTechniqueFragmentProgress(tech);
                          const { moves } = resolveTechniqueMoves(tech, 'xianxia');

                          return (
                            <div
                              key={techKey}
                              className={`border bg-[#112623]/90 p-3 ${qStyle.border}`}
                            >
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-sm font-bold text-[#f7e7b4]">
                                      {tech.name}
                                    </span>
                                    {quality && (
                                      <span
                                        className={`border px-1.5 py-0.5 text-[10px] font-bold uppercase ${qStyle.border} ${qStyle.bg} ${qStyle.text}`}
                                      >
                                        {quality.label}
                                      </span>
                                    )}
                                    {tech.element && (
                                      <span className="border border-[#2dd4bf]/35 bg-[#2dd4bf]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#99f6e4]">
                                        {tech.element}
                                      </span>
                                    )}
                                  </div>
                                  {tech.mastery && (
                                    <div className="mt-1 font-mono text-[11px] font-semibold text-[#5eead4]">
                                      Hỏa hầu: {tech.mastery}
                                    </div>
                                  )}
                                  {tech.description && (
                                    <p className="mt-1 text-xs leading-relaxed text-[#bdd3cb]">
                                      {tech.description}
                                    </p>
                                  )}
                                </div>

                                <div className="flex shrink-0 items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onInjectAction(
                                        section.key === 'scripture'
                                          ? `Ta vận chuyển tâm pháp "${tech.name}" dẫn linh khí chu thiên trong kinh mạch.`
                                          : `Ta kết ấn thi triển "${tech.name}"!`,
                                      );
                                      onClose();
                                    }}
                                    className="inline-flex items-center gap-1 border border-[#2dd4bf]/55 bg-[#2dd4bf]/12 px-2.5 py-1 text-[11px] font-semibold text-[#99f6e4] hover:bg-[#2dd4bf]/25"
                                  >
                                    <Zap className="h-3 w-3" />
                                    <span>{section.key === 'scripture' ? 'Vận công' : 'Thi triển'}</span>
                                  </button>
                                  {moves.length > 0 && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setExpandedTechKeys((prev) => ({
                                          ...prev,
                                          [techKey]: !prev[techKey],
                                        }))
                                      }
                                      className="inline-flex items-center gap-1 border border-[#d4af37]/40 bg-[#0d1f1d] px-2 py-1 text-[11px] font-semibold text-[#f3d98b] hover:border-[#d4af37]"
                                    >
                                      <span>{moves.length} thức</span>
                                      <ChevronDown
                                        className={`h-3.5 w-3.5 transition-transform ${
                                          isExpanded ? 'rotate-180' : ''
                                        }`}
                                      />
                                    </button>
                                  )}
                                </div>
                              </div>

                              {/* Layer or Fragment Progress */}
                              {(layerProg || fragProg) && (
                                <div className="mt-2.5 space-y-1.5">
                                  {layerProg && (
                                    <div>
                                      <div className="mb-0.5 flex justify-between font-mono text-[10.5px] tabular-nums text-[#a8c5bc]">
                                        <span>Tiến độ tầng công pháp</span>
                                        <span className="font-bold text-[#fde68a]">
                                          Tầng {layerProg.current} / {layerProg.max} ({layerProg.pct}%)
                                        </span>
                                      </div>
                                      <div className="h-1.5 w-full overflow-hidden bg-[#081513]">
                                        <div
                                          className="h-full bg-gradient-to-r from-[#d4af37] to-[#2dd4bf]"
                                          style={{ width: `${layerProg.pct}%` }}
                                        />
                                      </div>
                                    </div>
                                  )}
                                  {fragProg && (
                                    <div>
                                      <div className="mb-0.5 flex justify-between font-mono text-[10.5px] tabular-nums text-[#a8c5bc]">
                                        <span>Tàn quyển lĩnh ngộ</span>
                                        <span className="font-bold text-[#5eead4]">
                                          {fragProg.current} / {fragProg.max} mảnh ({fragProg.pct}%)
                                        </span>
                                      </div>
                                      <div className="h-1.5 w-full overflow-hidden bg-[#081513]">
                                        <div
                                          className="h-full bg-[#2dd4bf]"
                                          style={{ width: `${fragProg.pct}%` }}
                                        />
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* Expandable Moves */}
                              {isExpanded && moves.length > 0 && (
                                <div className="mt-3 space-y-1.5 border-t border-[#d4af37]/25 pt-2.5">
                                  {moves.map((mv: MvuTechniqueMove, mIdx: number) => {
                                    const mTone = resolveMvuMoveStatusTone(mv.status);
                                    const badge = getMoveToneBadge(mTone);
                                    return (
                                      <div
                                        key={`${mv.name}-${mIdx}`}
                                        className="flex items-start justify-between gap-2 border border-white/10 bg-[#0b1917]/80 px-2.5 py-2"
                                      >
                                        <div className="min-w-0 flex-1">
                                          <div className="flex flex-wrap items-center gap-1.5">
                                            <span className="text-xs font-bold text-[#eef5f0]">
                                              {mv.name}
                                            </span>
                                            <span
                                              className={`border px-1.5 py-0.5 text-[9.5px] font-bold uppercase ${badge.cls}`}
                                            >
                                              {badge.label}
                                            </span>
                                          </div>
                                          {mv.description && (
                                            <p className="mt-0.5 text-[11px] text-[#a8c5bc]">
                                              {mv.description}
                                            </p>
                                          )}
                                        </div>
                                        {mTone !== 'locked' && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              onInjectAction(
                                                `Ta thi triển chiêu thức "${mv.name}" thuộc bộ ${tech.name}!`,
                                              );
                                              onClose();
                                            }}
                                            className="shrink-0 border border-[#2dd4bf]/45 bg-[#2dd4bf]/10 px-2 py-0.5 text-[10.5px] font-semibold text-[#99f6e4] hover:bg-[#2dd4bf]/25"
                                          >
                                            Xuất chiêu
                                          </button>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  );
                })
              )}
            </div>
          )}

          {/* ─────────────────── TAB 3: TÚI TRỮ VẬT ─────────────────── */}
          {activeTab === 'storage' && (
            <div className="space-y-4">
              {/* Spirit Stones Summary */}
              <div className="flex flex-wrap items-center justify-between gap-2 border border-[#d4af37]/45 bg-[#132a27] px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <Coins className="h-4 w-4 text-[#d4af37]" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#b7cdc5]">
                    Linh Thạch / Tiên Tinh
                  </span>
                </div>
                <span className="font-mono text-sm font-bold tabular-nums text-[#fde68a]">
                  {currencyText}
                </span>
              </div>

              {/* Equipment Picker Banner if selecting for a slot */}
              {equipPickerSlot && onEquipInventoryItem && (
                <div className="border border-[#2dd4bf]/65 bg-[#132f2b] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-bold text-[#99f6e4]">
                      Chọn vật phẩm tế luyện vào ô: {getXianxiaSlotDisplay(equipPickerSlot).label}
                    </div>
                    <button
                      type="button"
                      onClick={() => setEquipPickerSlot(null)}
                      className="text-xs font-semibold text-[#d4af37] hover:underline"
                    >
                      Hủy chọn
                    </button>
                  </div>
                  {equipPickerItems.length === 0 ? (
                    <p className="mt-1.5 text-[11px] text-[#a8c5bc]">
                      Túi Trữ Vật hiện đang trống.
                    </p>
                  ) : (
                    <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {equipPickerItems.slice(0, 8).map(({ item, idx, inferred }) => (
                        <button
                          key={`pick-${idx}-${item.name}`}
                          type="button"
                          onClick={() => {
                            onEquipInventoryItem(item, idx, equipPickerSlot);
                            setEquipPickerSlot(null);
                          }}
                          className="flex items-center justify-between gap-2 border border-[#d4af37]/35 bg-[#0b1917] px-2.5 py-2 text-left transition-colors hover:border-[#2dd4bf]"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-xs font-bold text-[#eef5f0]">
                              {item.name}
                            </div>
                            <div className="truncate text-[10.5px] text-[#94b8ad]">
                              {inferred === equipPickerSlot ? 'Phù hợp ô này' : item.category || 'Vật phẩm'}
                            </div>
                          </div>
                          <span className="shrink-0 text-[11px] font-bold text-[#2dd4bf]">
                            Gắn
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Inventory List */}
              {inventory.length === 0 ? (
                <div className="border border-[#d4af37]/30 bg-[#112623]/80 p-6 text-center">
                  <Backpack className="mx-auto h-8 w-8 text-[#d4af37]/60" />
                  <p className="mt-2 text-sm font-semibold text-[#f3d98b]">
                    Túi Trữ Vật đang trống
                  </p>
                  <p className="mt-1 text-xs text-[#a8c5bc]">
                    Đan dược, linh thảo, pháp bảo, phù lục và ngọc giản thu thập được sẽ tự động lưu tại đây.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {inventory.map((item, idx) => {
                    const quality = resolveMvuQualityTier(
                      item.quality,
                      `${item.name} ${item.effect || ''} ${item.category || ''}`,
                    );
                    const qStyle = getJadeQualityStyle(quality.tier);
                    const inferredSlot = inferEquipmentSlotFromItem(item);
                    const slotMeta = inferredSlot
                      ? getMvuEquipmentSlotMeta(inferredSlot, 'xianxia')
                      : null;

                    return (
                      <div
                        key={`${item.name}-${idx}`}
                        className={`flex flex-wrap items-start justify-between gap-2.5 border p-3 ${qStyle.border} bg-[#112623]/90`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-[#eef5f0]">{item.name}</span>
                            {item.quantity && (
                              <span className="font-mono text-xs font-bold tabular-nums text-[#fde68a]">
                                {item.quantity}
                              </span>
                            )}
                            <span
                              className={`border px-1.5 py-0.5 text-[10px] font-bold uppercase ${qStyle.border} ${qStyle.bg} ${qStyle.text}`}
                            >
                              {quality.label}
                            </span>
                            {item.category && (
                              <span className="text-[11px] text-[#94b8ad]">{item.category}</span>
                            )}
                          </div>
                          {item.effect && (
                            <p className="mt-1 text-xs leading-relaxed text-[#bdd3cb]">
                              {item.effect}
                            </p>
                          )}
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                          {onEquipInventoryItem && inferredSlot && (
                            <button
                              type="button"
                              onClick={() => onEquipInventoryItem(item, idx, inferredSlot)}
                              className="border border-[#d4af37]/60 bg-[#d4af37]/15 px-2.5 py-1 text-[11px] font-semibold text-[#fde68a] hover:bg-[#d4af37]/30"
                            >
                              {slotMeta ? `Tế luyện (${slotMeta.shortLabel})` : 'Trang bị'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              onInjectAction(
                                `Ta lấy "${item.name}" từ Túi Trữ Vật ra sử dụng${item.effect ? ` (${item.effect})` : ''}.`,
                              );
                              onClose();
                            }}
                            className="border border-[#2dd4bf]/55 bg-[#2dd4bf]/12 px-2.5 py-1 text-[11px] font-semibold text-[#99f6e4] hover:bg-[#2dd4bf]/25"
                          >
                            Sử dụng
                          </button>
                          {onDeleteInventoryItem && (
                            <button
                              type="button"
                              onClick={() => onDeleteInventoryItem(item, idx)}
                              aria-label={`Xóa ${item.name}`}
                              className="flex h-7 w-7 items-center justify-center border border-white/10 text-slate-400 hover:border-rose-400/50 hover:text-rose-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ─────────────────── TAB 4: NHÂN QUẢ ─────────────────── */}
          {activeTab === 'karma' && (
            <div className="space-y-4">
              {livingRelations.length === 0 && deceasedRelations.length === 0 ? (
                <div className="border border-[#d4af37]/30 bg-[#112623]/80 p-6 text-center">
                  <Users className="mx-auto h-8 w-8 text-[#d4af37]/60" />
                  <p className="mt-2 text-sm font-semibold text-[#f3d98b]">
                    Chưa kết nhân quả với tu sĩ hay tông môn nào
                  </p>
                  <p className="mt-1 text-xs text-[#a8c5bc]">
                    Sư tôn, đạo lữ, đồng môn, cường địch và các đại tông môn sẽ được ghi chép tại đây kèm chỉ số hảo cảm.
                  </p>
                </div>
              ) : (
                <>
                  <div className="space-y-2.5">
                    {livingRelations.map(({ rel, index }) => {
                      const affScore = parseMvuAffinity(rel.affinity) ?? 0;
                      const affMeta = getMvuAffinityMeta(affScore);
                      const accent = getJadeAffinityAccent(affMeta.tone);
                      const isPos = affScore >= 0;
                      const halfPct = Math.min(50, Math.round((Math.abs(affScore) / 100) * 50));

                      return (
                        <div
                          key={`${rel.name}-${index}`}
                          className={`border bg-[#112623]/90 p-3 ${accent.border}`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-bold text-[#f7e7b4]">
                                  {rel.name}
                                </span>
                                {rel.realm && (
                                  <span className="border border-[#d4af37]/45 bg-[#0d1f1d] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#fde68a]">
                                    {rel.realm}
                                  </span>
                                )}
                                {rel.attitude && (
                                  <span className="text-xs font-medium text-[#5eead4]">
                                    · {rel.attitude}
                                  </span>
                                )}
                              </div>
                              <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-[#a8c5bc]">
                                {rel.faction && <span>Tông môn: {rel.faction}</span>}
                                {rel.location && <span>Vị trí: {rel.location}</span>}
                                {rel.kind && !rel.faction && <span>Thân phận: {rel.kind}</span>}
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  onInjectAction(
                                    `Ta lấy truyền âm ngọc giản liên hệ hoặc tìm gặp ${rel.name} để trao đổi sự tình.`,
                                  );
                                  onClose();
                                }}
                                className="inline-flex items-center gap-1 border border-[#2dd4bf]/50 bg-[#2dd4bf]/10 px-2 py-1 text-[11px] font-semibold text-[#99f6e4] hover:bg-[#2dd4bf]/25"
                              >
                                <Send className="h-3 w-3" />
                                <span>Truyền âm</span>
                              </button>
                              {onDeleteRelation && (
                                <button
                                  type="button"
                                  onClick={() => onDeleteRelation(rel.name)}
                                  aria-label={`Xóa nhân quả ${rel.name}`}
                                  className="flex h-7 w-7 items-center justify-center border border-white/10 text-slate-400 hover:border-rose-400/50 hover:text-rose-300"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Centered -100..+100 Affinity Bar */}
                          <div className="mt-2.5">
                            <div className="mb-1 flex items-center justify-between text-[11px]">
                              <span className={`font-semibold ${accent.text}`}>
                                {affMeta.label}
                              </span>
                              <span className="font-mono font-bold tabular-nums text-[#eef5f0]">
                                {affScore > 0 ? `+${affScore}` : affScore} / 100
                              </span>
                            </div>
                            <div className="relative h-2 w-full overflow-hidden bg-[#081513]">
                              <div className="absolute inset-y-0 left-1/2 w-px bg-white/25" />
                              <div
                                className={`absolute inset-y-0 ${accent.bar}`}
                                style={
                                  isPos
                                    ? { left: '50%', width: `${halfPct}%` }
                                    : { left: `${50 - halfPct}%`, width: `${halfPct}%` }
                                }
                              />
                            </div>
                          </div>

                          {rel.statusNote && (
                            <p className="mt-2 text-xs leading-relaxed text-[#bdd3cb]">
                              {rel.statusNote}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Collapsible Deceased Cultivators */}
                  {deceasedRelations.length > 0 && (
                    <div className="border border-white/10 bg-[#0b1917]/80">
                      <button
                        type="button"
                        onClick={() => setShowDeceased((v) => !v)}
                        className="flex w-full items-center justify-between px-3 py-2.5 text-xs font-semibold text-slate-300 hover:text-white"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Skull className="h-3.5 w-3.5 text-rose-400" />
                          <span>Đã Vẫn Lạc / Tọa Hóa ({deceasedRelations.length})</span>
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform ${showDeceased ? 'rotate-180' : ''}`}
                        />
                      </button>
                      {showDeceased && (
                        <div className="space-y-2 border-t border-white/10 p-3">
                          {deceasedRelations.map(({ rel, index }) => (
                            <div
                              key={`dead-${rel.name}-${index}`}
                              className="flex items-start justify-between gap-2 border border-white/10 bg-black/25 p-2.5 opacity-80"
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-200 line-through">
                                  {rel.name}
                                </div>
                                <div className="mt-0.5 text-[11px] text-slate-400">
                                  {rel.realm ? `${rel.realm} · ` : ''}
                                  {rel.statusNote || 'Đã vẫn lạc'}
                                </div>
                              </div>
                              {onDeleteRelation && (
                                <button
                                  type="button"
                                  onClick={() => onDeleteRelation(rel.name)}
                                  className="text-slate-500 hover:text-rose-300"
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
                </>
              )}
            </div>
          )}

          {/* ─────────────────── TAB 5: THIÊN CƠ BẢNG ─────────────────── */}
          {activeTab === 'tianji' && (
            <div className="space-y-4">
              {/* Board Filter Tabs */}
              <div className="border border-[#d4af37]/40 bg-[#112623]/90 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-[#d4af37]" />
                    <h4 className="font-['Cinzel','Playfair_Display',Georgia,serif] text-xs font-bold uppercase tracking-[0.12em] text-[#f3d98b]">
                      Thiên Cơ Các · Bảng Xếp Hạng Tu Chân
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onInjectAction(
                        'Ta ghé qua phân đà Thiên Cơ Các hoặc hỏi thăm tin tức về bảng xếp hạng Thiên Cơ Bảng mới nhất trong giới tu chân.',
                      );
                      onClose();
                    }}
                    className="border border-[#d4af37]/50 bg-[#d4af37]/12 px-2.5 py-1 text-[11px] font-semibold text-[#fde68a] hover:bg-[#d4af37]/25"
                  >
                    Dò la Thiên Cơ
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'all', label: 'Tất Cả' },
                      { id: 'tiem_long', label: 'Tiềm Long (Luyện Khí – Trúc Cơ)' },
                      { id: 'nhan_dia', label: 'Nhân & Địa Bảng (Kim Đan – Nguyên Anh)' },
                      { id: 'thien', label: 'Thiên Bảng (Hóa Thần – Tiên Đế)' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setTianjiBoardFilter(f.id)}
                      className={`border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        tianjiBoardFilter === f.id
                          ? 'border-[#2dd4bf] bg-[#2dd4bf]/18 text-[#e6fffa]'
                          : 'border-[#d4af37]/25 bg-[#0b1917] text-[#a8c5bc] hover:border-[#d4af37]/60 hover:text-[#fde68a]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {/* Ranked Cultivators List */}
                <div className="mt-3 space-y-2">
                  {filteredTianjiRankings.length === 0 ? (
                    <div className="border border-white/10 bg-[#0b1917]/75 p-4 text-center text-xs text-[#94b8ad]">
                      Chưa ghi nhận tu sĩ thuộc phân bảng này trong mạch truyện hiện tại.
                    </div>
                  ) : (
                    filteredTianjiRankings.map((entry, idx) => (
                      <div
                        key={entry.id}
                        className={`flex items-start justify-between gap-2.5 border p-2.5 ${
                          entry.isMc
                            ? 'border-[#2dd4bf]/70 bg-[#14332e]'
                            : 'border-[#d4af37]/25 bg-[#0b1917]/80'
                        }`}
                      >
                        <div className="flex min-w-0 items-start gap-2.5">
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center border font-mono text-xs font-extrabold tabular-nums ${
                              idx === 0
                                ? 'border-[#d4af37] bg-[#d4af37]/20 text-[#fde68a]'
                                : idx === 1
                                  ? 'border-slate-300/60 bg-slate-300/15 text-slate-100'
                                  : idx === 2
                                    ? 'border-amber-500/60 bg-amber-500/15 text-amber-200'
                                    : 'border-white/15 bg-black/30 text-[#94b8ad]'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-xs font-bold text-[#f7e7b4]">
                                {entry.name}
                              </span>
                              {entry.isMc && (
                                <span className="border border-[#2dd4bf]/60 bg-[#2dd4bf]/15 px-1.5 py-0.5 text-[9.5px] font-bold uppercase text-[#99f6e4]">
                                  Bản Thân
                                </span>
                              )}
                              {entry.title && (
                                <span className="text-[11px] text-[#5eead4]">
                                  · {entry.title}
                                </span>
                              )}
                            </div>
                            <div className="mt-0.5 text-[11px] text-[#a8c5bc]">
                              {entry.faction}
                              {entry.note ? ` · ${entry.note}` : ''}
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0 text-right">
                          <div
                            className={`border px-2 py-0.5 text-[10.5px] font-bold ${
                              entry.isImmortal
                                ? 'border-[#d4af37] bg-[#d4af37]/20 text-[#fde68a]'
                                : 'border-[#d4af37]/40 bg-[#132a27] text-[#eef5f0]'
                            }`}
                          >
                            {entry.realm}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Thiên Cơ Các Rumors / Secret Realms */}
              <section className="border border-[#d4af37]/35 bg-[#112623]/90 p-3.5">
                <div className="mb-2.5 flex items-center gap-2">
                  <Megaphone className="h-4 w-4 text-[#2dd4bf]" />
                  <h4 className="font-['Cinzel','Playfair_Display',Georgia,serif] text-xs font-bold uppercase tracking-[0.12em] text-[#f3d98b]">
                    Tin Đồn Bí Cảnh · Dị Hỏa · Đấu Giá ({rumors.length})
                  </h4>
                </div>
                {rumors.length === 0 ? (
                  <p className="text-xs text-[#94b8ad]">
                    Chưa có tin đồn bí cảnh, dị bảo hay đấu giá hội nào được ghi nhận.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {rumors.map((rm: MvuRumorItem, idx: number) => {
                      const tone = resolveMvuRumorStatusTone(rm.status);
                      return (
                        <div
                          key={`${rm.title}-${idx}`}
                          className="border border-[#d4af37]/25 bg-[#0b1917]/80 p-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-bold text-[#f7e7b4]">
                                  {rm.title}
                                </span>
                                {rm.status && (
                                  <span
                                    className={`border px-1.5 py-0.5 text-[10px] font-bold uppercase ${getRumorToneClass(tone)}`}
                                  >
                                    {rm.status}
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-[#bdd3cb]">
                                {rm.content}
                              </p>
                              {rm.source && (
                                <div className="mt-1 text-[10.5px] text-[#8eb2a7]">
                                  Nguồn tin: {rm.source}
                                </div>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                onInjectAction(
                                  `Ta theo dấu manh mối "${rm.title}" để dò la thực hư và tìm kiếm cơ duyên.`,
                                );
                                onClose();
                              }}
                              className="shrink-0 border border-[#2dd4bf]/50 bg-[#2dd4bf]/10 px-2.5 py-1 text-[11px] font-semibold text-[#99f6e4] hover:bg-[#2dd4bf]/25"
                            >
                              Tầm cơ duyên
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* ════════════════════════════════════════════════════════════════
              TAB 6: HỆ THỐNG XUYÊN KHÔNG (FUTURISTIC HOLOGRAPHIC SYSTEM PANEL)
          ════════════════════════════════════════════════════════════════ */}
          {activeTab === 'system' && (
            <div
              className="space-y-4"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(56,189,248,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.05) 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            >
              {!isSystemActive ? (
                /* Dormant Standby Mode for Pure Native Cultivators */
                <div className="border border-[#38bdf8]/40 bg-[#0b1f3a]/90 p-6 text-center shadow-[0_0_24px_rgba(56,189,248,0.08)]">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#38bdf8]/50 bg-[#38bdf8]/10 text-[#38bdf8]">
                    <Cpu className="h-6 w-6" />
                  </div>
                  <h3 className="mt-3 font-mono text-sm font-bold uppercase tracking-[0.14em] text-[#7dd3fc]">
                    THỨC HẢI TĨNH LẶNG · CHƯA KÍCH HOẠT HỆ THỐNG
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-sky-100/75">
                    Bảng Hệ Thống Xuyên Không chỉ tự động thức tỉnh khi nhân vật chính là{' '}
                    <strong className="text-[#7dd3fc]">Ký chủ xuyên không</strong> hoặc có cơ duyên
                    ràng buộc Hệ Thống trong chính văn.
                  </p>
                  {onUpdateSnapshot && (
                    <button
                      type="button"
                      onClick={handleActivateSystemManually}
                      className="mt-4 inline-flex items-center gap-2 border border-[#38bdf8] bg-[#38bdf8]/15 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#e0f2fe] transition-colors hover:bg-[#38bdf8] hover:text-[#081426]"
                    >
                      <Zap className="h-3.5 w-3.5" />
                      <span>Thức tỉnh Hệ Thống Xuyên Không</span>
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {/* Inline System Notification Banner */}
                  {systemFeedback && (
                    <div
                      className={`flex flex-wrap items-center justify-between gap-2 border px-3 py-2.5 text-xs ${
                        systemFeedback.tone === 'ok'
                          ? 'border-[#38bdf8]/75 bg-[#0c2d52] text-[#e0f2fe]'
                          : 'border-amber-400/70 bg-amber-950/60 text-amber-100'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        {systemFeedback.tone === 'ok' ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#38bdf8]" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" />
                        )}
                        <span className="font-mono leading-snug">{systemFeedback.text}</span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {systemFeedback.actionPrompt && (
                          <button
                            type="button"
                            onClick={() => {
                              if (systemFeedback.actionPrompt) {
                                onInjectAction(systemFeedback.actionPrompt);
                                onClose();
                              }
                            }}
                            className="border border-[#38bdf8] bg-[#38bdf8] px-2.5 py-1 font-mono text-[11px] font-bold text-[#081426] hover:bg-[#7dd3fc]"
                          >
                            Đưa vào truyện
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setSystemFeedback(null)}
                          className="text-sky-300/80 hover:text-white"
                          aria-label="Đóng thông báo hệ thống"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* ── BLOCK 1: TRẠNG THÁI KÝ CHỦ & SỐ DƯ ── */}
                  <section className="relative border border-[#38bdf8]/65 bg-[#0b1f3a]/95 p-3.5 shadow-[0_0_24px_rgba(56,189,248,0.12)] sm:p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="h-2 w-2 animate-pulse rounded-full bg-[#38bdf8] shadow-[0_0_8px_#38bdf8]" />
                          <h3 className="font-mono text-sm font-extrabold uppercase tracking-[0.14em] text-[#7dd3fc]">
                            {systemPanel?.systemName || 'VẠN GIỚI TU TIÊN HỆ THỐNG'}
                          </h3>
                          <span className="border border-[#38bdf8]/60 bg-[#38bdf8]/15 px-1.5 py-0.5 font-mono text-[10.5px] font-bold text-[#e0f2fe]">
                            {systemPanel?.level || 'Lv.1'}
                          </span>
                        </div>
                        <div className="mt-1 font-mono text-[11px] text-sky-200/80">
                          Ký Chủ: <strong className="text-white">{displayName}</strong> · Cảnh giới:{' '}
                          <strong className="text-[#38bdf8]">{realmText}</strong>
                        </div>
                        {systemPanel?.hostNote && (
                          <p className="mt-1.5 text-xs text-sky-100/80">{systemPanel.hostNote}</p>
                        )}
                      </div>
                    </div>

                    {/* Numeric HUD Readouts */}
                    <div className="mt-3 grid grid-cols-2 gap-2.5">
                      <div className="border border-[#38bdf8]/45 bg-[#071426] p-3">
                        <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-sky-300/80">
                          ĐIỂM HỆ THỐNG
                        </div>
                        <div className="mt-1 font-mono text-xl font-extrabold tabular-nums text-[#38bdf8]">
                          {systemPoints.toLocaleString('vi-VN')}
                        </div>
                      </div>
                      <div className="border border-[#38bdf8]/45 bg-[#071426] p-3">
                        <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-sky-300/80">
                          VÉ RÚT THƯỞNG VẠN GIỚI
                        </div>
                        <div className="mt-1 font-mono text-xl font-extrabold tabular-nums text-[#7dd3fc]">
                          {systemTickets.toLocaleString('vi-VN')}{' '}
                          <span className="text-xs font-semibold text-sky-300/75">vé</span>
                        </div>
                      </div>
                    </div>

                    {/* Quick System HUD Actions */}
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleSpinGacha}
                        className="inline-flex items-center gap-1.5 border border-[#38bdf8] bg-[#38bdf8]/18 px-3 py-1.5 font-mono text-xs font-bold text-[#e0f2fe] transition-colors hover:bg-[#38bdf8] hover:text-[#071426]"
                      >
                        <Dices className="h-3.5 w-3.5" />
                        <span>Quay Vòng Quay Vạn Giới ({systemTickets})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onInjectAction(
                            '[Hệ Thống — Kiểm Tra Thức Hải] Ta triệu hồi giao diện Hệ Thống trong thức hải, kiểm tra xem có nhiệm vụ đột xuất hay phần thưởng ẩn nào gần đây không.',
                          );
                          onClose();
                        }}
                        className="inline-flex items-center gap-1.5 border border-[#38bdf8]/45 bg-[#071426] px-3 py-1.5 font-mono text-xs font-semibold text-[#7dd3fc] hover:border-[#38bdf8] hover:text-white"
                      >
                        <HelpCircle className="h-3.5 w-3.5" />
                        <span>Quét Nhiệm Vụ Đột Xuất</span>
                      </button>
                    </div>
                  </section>

                  {/* ── BLOCK 2: NHIỆM VỤ ĐANG KÍCH HOẠT (QUESTS) ── */}
                  <section className="border border-[#38bdf8]/45 bg-[#0b1f3a]/90 p-3.5">
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Award className="h-4 w-4 text-[#38bdf8]" />
                        <h4 className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#7dd3fc]">
                          NHIỆM VỤ HỆ THỐNG ({activeSystemQuests.length} đang mở)
                        </h4>
                      </div>
                    </div>

                    {activeSystemQuests.length === 0 ? (
                      <div className="border border-[#38bdf8]/20 bg-[#071426]/80 p-4 text-center font-mono text-xs text-sky-200/70">
                        Chưa có nhiệm vụ chủ tuyến hoặc lựa chọn đột xuất nào đang kích hoạt.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {activeSystemQuests.map((quest, qIdx) => (
                          <div
                            key={quest.id || `${quest.title}-${qIdx}`}
                            className="border border-[#38bdf8]/45 bg-[#071426]/90 p-3"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-mono text-xs font-bold text-white">
                                    {quest.title}
                                  </span>
                                  {quest.kind && (
                                    <span className="border border-[#38bdf8]/55 bg-[#38bdf8]/15 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#7dd3fc]">
                                      {quest.kind}
                                    </span>
                                  )}
                                </div>
                                {quest.condition && (
                                  <div className="mt-1 text-xs text-sky-100/85">
                                    <span className="font-mono text-[11px] text-sky-300/80">
                                      Điều kiện:{' '}
                                    </span>
                                    {quest.condition}
                                  </div>
                                )}
                                {quest.reward && (
                                  <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                                    <Gift className="h-3.5 w-3.5 shrink-0" />
                                    <span>Phần thưởng: {quest.reward}</span>
                                  </div>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  onInjectAction(
                                    `[Nhiệm Vụ Hệ Thống] Ta nhận và tiến hành nhiệm vụ "${quest.title}"${quest.condition ? ` (${quest.condition})` : ''}.`,
                                  );
                                  onClose();
                                }}
                                className="shrink-0 border border-[#38bdf8] bg-[#38bdf8]/15 px-2.5 py-1 font-mono text-[11px] font-bold text-[#e0f2fe] hover:bg-[#38bdf8] hover:text-[#071426]"
                              >
                                Tiến hành
                              </button>
                            </div>

                            {/* Sudden Choice System Buttons */}
                            {quest.choices && quest.choices.length > 0 && (
                              <div className="mt-2.5 space-y-1.5 border-t border-[#38bdf8]/20 pt-2">
                                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#38bdf8]">
                                  Lựa chọn Hệ Thống:
                                </div>
                                {quest.choices.map((choiceText, cIdx) => (
                                  <button
                                    key={`${quest.title}-c-${cIdx}`}
                                    type="button"
                                    onClick={() => {
                                      onInjectAction(
                                        `[Lựa Chọn Hệ Thống — ${quest.title}] Ta chọn phương án ${cIdx + 1}: ${choiceText}`,
                                      );
                                      onClose();
                                    }}
                                    className="flex w-full items-center justify-between gap-2 border border-[#38bdf8]/35 bg-[#0c2342] px-2.5 py-2 text-left text-xs text-sky-100 transition-colors hover:border-[#38bdf8] hover:bg-[#10305a]"
                                  >
                                    <span>
                                      <strong className="mr-1.5 font-mono text-[#38bdf8]">
                                        [{cIdx + 1}]
                                      </strong>
                                      {choiceText}
                                    </span>
                                    <span className="shrink-0 font-mono text-[10.5px] font-bold text-[#38bdf8]">
                                      CHỌN →
                                    </span>
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {finishedSystemQuests.length > 0 && (
                      <div className="mt-3 space-y-1.5 border-t border-[#38bdf8]/20 pt-2.5">
                        <div className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-sky-300/70">
                          Lịch sử nhiệm vụ ({finishedSystemQuests.length})
                        </div>
                        {finishedSystemQuests.map((q, idx) => (
                          <div
                            key={`done-q-${idx}-${q.title}`}
                            className="flex items-center justify-between gap-2 border border-white/10 bg-[#071426]/60 px-2.5 py-1.5 text-xs text-sky-200/70"
                          >
                            <span className="truncate">{q.title}</span>
                            <span
                              className={`shrink-0 font-mono text-[10px] font-bold uppercase ${
                                q.status === 'completed' ? 'text-emerald-300' : 'text-rose-300'
                              }`}
                            >
                              {q.status === 'completed' ? 'Hoàn thành' : 'Thất bại'}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  {/* ── BLOCK 3: CỬA HÀNG HỆ THỐNG (SYSTEM SHOP) ── */}
                  <section className="border border-[#38bdf8]/45 bg-[#0b1f3a]/90 p-3.5">
                    <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <ShoppingBag className="h-4 w-4 text-[#38bdf8]" />
                        <h4 className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#7dd3fc]">
                          CỬA HÀNG HỆ THỐNG
                        </h4>
                      </div>
                      {usingFallbackShop && (
                        <span className="font-mono text-[10.5px] text-sky-300/75">
                          Danh mục cơ bản · Tự đồng bộ khi cốt truyện mở khóa
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {systemShopItems.map((item, sIdx) => {
                        const canAfford = systemPoints >= item.price;
                        return (
                          <div
                            key={item.id || `${item.name}-${sIdx}`}
                            className="flex flex-col justify-between gap-2.5 border border-[#38bdf8]/35 bg-[#071426]/90 p-3"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-xs font-bold text-white">{item.name}</span>
                                {item.category && (
                                  <span className="shrink-0 border border-[#38bdf8]/35 bg-[#38bdf8]/10 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-[#7dd3fc]">
                                    {item.category}
                                  </span>
                                )}
                              </div>
                              {item.effect && (
                                <p className="mt-1 text-[11px] leading-relaxed text-sky-100/75">
                                  {item.effect}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center justify-between gap-2 border-t border-[#38bdf8]/20 pt-2">
                              <div className="font-mono text-xs font-extrabold tabular-nums text-[#38bdf8]">
                                {item.price.toLocaleString('vi-VN')}{' '}
                                <span className="text-[10.5px] font-normal text-sky-300/80">
                                  điểm
                                </span>
                                {item.stock && (
                                  <span className="ml-2 text-[10px] text-sky-300/60">
                                    Kho: {item.stock}
                                  </span>
                                )}
                              </div>
                              <button
                                type="button"
                                disabled={!canAfford}
                                onClick={() => handleRedeemShopItem(item)}
                                className={`shrink-0 border px-2.5 py-1 font-mono text-[11px] font-bold uppercase transition-colors ${
                                  canAfford
                                    ? 'border-[#38bdf8] bg-[#38bdf8]/20 text-[#e0f2fe] hover:bg-[#38bdf8] hover:text-[#071426]'
                                    : 'cursor-not-allowed border-slate-600/50 bg-slate-800/60 text-slate-400'
                                }`}
                              >
                                {canAfford ? 'Đổi ngay' : 'Thiếu điểm'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* ── BLOCK 4: KHO KHÔNG GIAN HỆ THỐNG (SYSTEM STORAGE) ── */}
                  <section className="border border-[#38bdf8]/45 bg-[#0b1f3a]/90 p-3.5">
                    <div className="mb-2.5 flex items-center gap-2">
                      <Package className="h-4 w-4 text-[#38bdf8]" />
                      <h4 className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#7dd3fc]">
                        KHO KHÔNG GIAN HỆ THỐNG ({systemStorageItems.length})
                      </h4>
                    </div>

                    {systemStorageItems.length === 0 ? (
                      <div className="border border-[#38bdf8]/20 bg-[#071426]/80 p-4 text-center font-mono text-xs text-sky-200/70">
                        Kho Không Gian đang trống. Vật phẩm đổi từ Cửa Hàng hoặc thưởng nhiệm vụ sẽ lưu tại đây.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {systemStorageItems.map((stItem, stIdx) => (
                          <div
                            key={`${stItem.name}-${stIdx}`}
                            className="flex flex-wrap items-start justify-between gap-2 border border-[#38bdf8]/35 bg-[#071426]/90 p-3"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-bold text-white">{stItem.name}</span>
                                {stItem.quantity && (
                                  <span className="font-mono text-xs font-bold tabular-nums text-[#38bdf8]">
                                    {stItem.quantity}
                                  </span>
                                )}
                                {stItem.category && (
                                  <span className="text-[10.5px] text-sky-300/75">
                                    · {stItem.category}
                                  </span>
                                )}
                              </div>
                              {stItem.effect && (
                                <p className="mt-1 text-[11px] leading-relaxed text-sky-100/80">
                                  {stItem.effect}
                                </p>
                              )}
                              {stItem.source && (
                                <div className="mt-0.5 font-mono text-[10px] text-sky-300/60">
                                  Nguồn: {stItem.source}
                                </div>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => handleUseStorageItem(stItem, stIdx)}
                              className="shrink-0 border border-[#38bdf8] bg-[#38bdf8]/15 px-2.5 py-1 font-mono text-[11px] font-bold text-[#e0f2fe] hover:bg-[#38bdf8] hover:text-[#071426]"
                            >
                              Lấy ra dùng
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer Sync Indicator */}
        <footer
          className={`relative z-10 flex items-center justify-between gap-2 border-t px-4 py-2 font-mono text-[10.5px] ${
            activeTab === 'system'
              ? 'border-[#38bdf8]/25 bg-[#081426] text-sky-300/70'
              : 'border-[#d4af37]/25 bg-[#0a1816] text-[#8eb2a7]'
          }`}
        >
          <span className="truncate">
            {sourcePageIndex !== null
              ? `Đồng bộ tới Trang ${sourcePageIndex + 1} / ${currentPageIndex + 1}`
              : `Trang ${currentPageIndex + 1} · Tự động cập nhật theo chính văn`}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1">
            <Archive className="h-3 w-3" />
            <span>{activeTab === 'system' ? 'SYSTEM HUD' : 'NGỌC GIẢN TU CHÂN'}</span>
          </span>
        </footer>
      </div>

      {/* Portrait Picker Modal */}
      {onUpdatePortrait && (
        <MvuPortraitPickerModal
          open={portraitPickerOpen}
          variant="xianxia_jade"
          mcName={displayName}
          currentPortrait={effectivePortrait}
          lobbyAvatarData={mcAvatarData}
          sessionGallery={sessionGallery}
          onClose={() => setPortraitPickerOpen(false)}
          onSelectPortrait={onUpdatePortrait}
        />
      )}
    </>
  );
}
