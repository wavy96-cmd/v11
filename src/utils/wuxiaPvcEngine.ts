import type {
  MvuEquipmentLoadout,
  MvuEquipmentSlotKey,
  MvuEquippedItem,
  MvuInventoryItem,
  MvuPvcCombatBonuses,
  MvuPvcQualityTier,
  MvuPvcStatBonuses,
  MvuSnapshot,
} from '../types/ark';

export interface WuxiaPvcTierMeta {
  tier: MvuPvcQualityTier;
  label: string;
  shortLabel: string;
  canonicalQuality: string;
  minStatBonus: number;
  maxStatBonus: number;
  minStatCount: number;
  maxStatCount: number;
  hasPassive: boolean;
  maxPassives: number;
  armorTearResistant: boolean;
  badgeClass: string;
}

export const WUXIA_PVC_TIER_META: Record<MvuPvcQualityTier, WuxiaPvcTierMeta> = {
  pho_thong: {
    tier: 'pho_thong',
    label: 'Phổ Thông · Ngân Phẩm',
    shortLabel: 'Ngân Phẩm',
    canonicalQuality: 'Phổ Thông / Ngân',
    minStatBonus: 10,
    maxStatBonus: 25,
    minStatCount: 1,
    maxStatCount: 2,
    hasPassive: false,
    maxPassives: 0,
    armorTearResistant: false,
    badgeClass: 'border-[#7c7468]/60 bg-[#e8e3d8] text-[#453d32]',
  },
  hiem: {
    tier: 'hiem',
    label: 'Hiếm · Kim Phẩm',
    shortLabel: 'Kim Phẩm',
    canonicalQuality: 'Hiếm / Kim',
    minStatBonus: 35,
    maxStatBonus: 60,
    minStatCount: 2,
    maxStatCount: 3,
    hasPassive: false,
    maxPassives: 0,
    armorTearResistant: false,
    badgeClass: 'border-[#b8860b]/75 bg-[#b8860b]/15 text-[#7a4f00]',
  },
  cuc_pham: {
    tier: 'cuc_pham',
    label: 'Cực Phẩm · Ngọc Phẩm',
    shortLabel: 'Ngọc Phẩm',
    canonicalQuality: 'Cực Phẩm / Ngọc',
    minStatBonus: 70,
    maxStatBonus: 110,
    minStatCount: 3,
    maxStatCount: 4,
    hasPassive: true,
    maxPassives: 1,
    armorTearResistant: true,
    badgeClass: 'border-[#136f63]/75 bg-[#136f63]/14 text-[#0b5248]',
  },
  tuyet_pham: {
    tier: 'tuyet_pham',
    label: 'Tuyệt Phẩm · Tuyệt Thế',
    shortLabel: 'Tuyệt Thế',
    canonicalQuality: 'Tuyệt Phẩm / Tuyệt Thế',
    minStatBonus: 130,
    maxStatBonus: 200,
    minStatCount: 4,
    maxStatCount: 5,
    hasPassive: true,
    maxPassives: 2,
    armorTearResistant: true,
    badgeClass: 'border-[#b51d1d]/75 bg-[#b51d1d]/12 text-[#8f1414]',
  },
};

export const WUXIA_PVC_STAT_LABELS: Record<keyof MvuPvcStatBonuses, string> = {
  lucTay: 'Lực Tay',
  thanPhap: 'Thân Pháp',
  noiTuc: 'Nội Tức',
  canhKhi: 'Canh Khí',
  thePhach: 'Thể Phách',
};

const STAT_KEYS_ORDER: Array<keyof MvuPvcStatBonuses> = [
  'lucTay',
  'thanPhap',
  'noiTuc',
  'canhKhi',
  'thePhach',
];

interface SignaturePvcPreset {
  pattern: RegExp;
  slot?: MvuEquipmentSlotKey;
  tier: MvuPvcQualityTier;
  qualityLabel: string;
  statBonuses: MvuPvcStatBonuses;
  combatBonuses: MvuPvcCombatBonuses;
  passives: string[];
  durability?: string;
  tearResistant?: boolean;
}

const SIGNATURE_PVC_PRESETS: readonly SignaturePvcPreset[] = [
  {
    pattern: /hắc\s*bạch\s*vô\s*thường/i,
    slot: 'outfit',
    tier: 'tuyet_pham',
    qualityLabel: 'Tuyệt Phẩm / Tuyệt Thế',
    statBonuses: {
      lucTay: 135,
      thanPhap: 195,
      noiTuc: 185,
      canhKhi: 165,
      thePhach: 180,
    },
    combatBonuses: {
      damageReductionPct: 36,
      evasionPct: 20,
      critPct: 12,
    },
    passives: [
      'U Minh Quỷ Ảnh — tăng mạnh khinh công & né tránh, ẩn giấu khí tức ban đêm, kháng độc & giảm sát thương âm hàn.',
      'Vô Thường Bảo Y — lóe linh quang hộ thể, kháng rách trước binh khí thường & võ giả ngang/thấp cảnh giới, tự hồi phục khi vận công.',
    ],
    durability: 'Bảo Y Tuyệt Thế · Kháng Rách (100/100 · Tự hồi phục khi vận công)',
    tearResistant: true,
  },
  {
    pattern: /thiên\s*y\s*vô\s*phùng|kim\s*ti\s*bảo\s*giáp/i,
    slot: 'outfit',
    tier: 'tuyet_pham',
    qualityLabel: 'Tuyệt Phẩm / Tuyệt Thế',
    statBonuses: {
      lucTay: 130,
      thanPhap: 170,
      noiTuc: 180,
      canhKhi: 175,
      thePhach: 200,
    },
    combatBonuses: {
      damageReductionPct: 40,
      evasionPct: 20,
    },
    passives: [
      'Kim Ti Hộ Thể — đao thương bất nhập, hóa giải kình lực xung kích & giảm mạnh sát thương bạo kích.',
      'Bất Hoại Bảo Y — kháng rách tuyệt đối trước binh khí phàm tục và võ giả ngang/thấp cảnh giới, tự dưỡng sợi kim ti khi điều tức.',
    ],
    durability: 'Bảo Y Tuyệt Thế · Kháng Rách (100/100 · Tự hồi phục khi vận công)',
    tearResistant: true,
  },
  {
    pattern: /nhuyễn\s*vị\s*giáp/i,
    slot: 'outfit',
    tier: 'tuyet_pham',
    qualityLabel: 'Tuyệt Phẩm / Tuyệt Thế',
    statBonuses: {
      lucTay: 140,
      thanPhap: 155,
      noiTuc: 150,
      canhKhi: 165,
      thePhach: 195,
    },
    combatBonuses: {
      damageReductionPct: 38,
      evasionPct: 18,
      armorPenPct: 20,
    },
    passives: [
      'Phản Chấn Cương Thích — kẻ công kích cận thân bị gai thép phản sát thương và phá thế xuất chiêu.',
      'Bảo Giáp Kháng Rách — đao kiếm thường khó xuyên thủng hay làm rách y phục, tự phục hồi kết cấu khi vận công.',
    ],
    durability: 'Bảo Y Tuyệt Thế · Kháng Rách (100/100 · Tự hồi phục khi vận công)',
    tearResistant: true,
  },
  {
    pattern: /phi\s*ngư\s*phục|lưu\s*vân\s*cẩm\s*bào|lăng\s*la\s*vũ\s*y|nghê\s*thường/i,
    slot: 'outfit',
    tier: 'cuc_pham',
    qualityLabel: 'Cực Phẩm / Ngọc',
    statBonuses: {
      thanPhap: 100,
      noiTuc: 95,
      canhKhi: 85,
      thePhach: 105,
    },
    combatBonuses: {
      damageReductionPct: 24,
      evasionPct: 15,
    },
    passives: [
      'Linh Ti Hộ Y — giảm tiêu hao khinh công & tự kích hoạt lớp lụa hộ thể kháng rách trước binh khí thường.',
    ],
    durability: 'Bảo Y Cực Phẩm · Kháng Rách (100/100 · Tự hồi phục khi vận công)',
    tearResistant: true,
  },
  {
    pattern: /ỷ\s*thiên\s*kiếm|đồ\s*long\s*đao|đả\s*cẩu\s*bổng|bá\s*vương\s*thương|lịch\s*tuyền|khổng\s*tước\s*linh|thiên\s*cơ\s*tán/i,
    slot: 'weapon',
    tier: 'tuyet_pham',
    qualityLabel: 'Tuyệt Phẩm / Thần Binh',
    statBonuses: {
      lucTay: 195,
      thanPhap: 155,
      noiTuc: 165,
      canhKhi: 190,
      thePhach: 145,
    },
    combatBonuses: {
      skillDamagePct: 38,
      critPct: 20,
      armorPenPct: 20,
    },
    passives: [
      'Thần Binh Trảm Thiết — chém gãy binh khí phàm tục, xuyên phá hộ thể chân khí & tăng tốc độ tụ kình xuất chiêu.',
      'Kiếm Ý / Đao Uy Trấn Nhiếp — đòn bạo kích gây chấn động kinh mạch, làm suy giảm lực đỡ đòn của địch.',
    ],
  },
  {
    pattern: /huyền\s*thiết\s*trọng\s*kiếm|kim\s*xà\s*kiếm|tử\s*vi\s*nhuyễn\s*kiếm|bạo\s*vũ\s*lê\s*hoa/i,
    slot: 'weapon',
    tier: 'cuc_pham',
    qualityLabel: 'Cực Phẩm / Ngọc',
    statBonuses: {
      lucTay: 105,
      thanPhap: 85,
      noiTuc: 80,
      canhKhi: 100,
    },
    combatBonuses: {
      skillDamagePct: 24,
      critPct: 15,
      armorPenPct: 12,
    },
    passives: [
      'Phá Giáp Kiếm Kình — đòn đánh xuyên phá một phần phòng ngự địch và tăng tốc độ xuất chiêu liên hoàn.',
    ],
  },
];

function hashStringSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function seededRange(seed: number, salt: number, min: number, max: number): number {
  if (max <= min) return min;
  const mixed = Math.abs(Math.imul(seed ^ (salt * 2654435761), 1597334677));
  return min + (mixed % (max - min + 1));
}

function roundTo5(n: number): number {
  return Math.round(n / 5) * 5;
}

export function normalizePvcTierValue(raw?: string): MvuPvcQualityTier | undefined {
  const s = (raw || '').trim().toLowerCase();
  if (!s) return undefined;
  if (
    /^(?:tuyet_pham|tuyet_the|than_binh|than_thoai|mythic|legendary)$/.test(s) ||
    /tuyệt\s*phẩm|tuyệt\s*thế|thần\s*binh|thần\s*thoại|chí\s*tôn|vô\s*thượng|tiên\s*khí|thánh\s*khí|hắc\s*bạch\s*vô\s*thường/i.test(
      s,
    )
  ) {
    return 'tuyet_pham';
  }
  if (
    /^(?:cuc_pham|ngoc|epic)$/.test(s) ||
    /cực\s*phẩm|ngọc\s*phẩm|\bngọc\b|trấn\s*phái|cổ\s*phổ|bảo\s*khí|linh\s*bảo/i.test(
      s,
    )
  ) {
    return 'cuc_pham';
  }
  if (
    /^(?:hiem|kim|rare|thuong_pham)$/.test(s) ||
    /\bhiếm\b|kim\s*phẩm|\bkim\b|thượng\s*phẩm|trân\s*phẩm|danh\s*kiếm|danh\s*đao|tinh\s*chế/i.test(
      s,
    )
  ) {
    return 'hiem';
  }
  if (
    /^(?:pho_thong|ngan|pham|common|uncommon)$/.test(s) ||
    /phổ\s*thông|ngân\s*phẩm|\bngân\b|phàm|trung\s*phẩm|hạ\s*phẩm|thường/i.test(s)
  ) {
    return 'pho_thong';
  }
  return undefined;
}

export function resolveWuxiaPvcTier(
  quality?: string,
  textHint?: string,
  explicitTier?: MvuPvcQualityTier,
): MvuPvcQualityTier {
  const rawHint = `${quality || ''} ${textHint || ''}`;

  // Check signature presets first so iconic Tuyệt phẩm items (like Hắc Bạch Vô Thường Y) are never under-tiered
  for (const preset of SIGNATURE_PVC_PRESETS) {
    if (preset.pattern.test(rawHint)) {
      return preset.tier;
    }
  }

  if (explicitTier && WUXIA_PVC_TIER_META[explicitTier]) {
    return explicitTier;
  }

  const fromQuality = normalizePvcTierValue(quality);
  if (fromQuality) return fromQuality;

  const combined = rawHint.toLowerCase();
  if (
    /tuyệt\s*phẩm|tuyệt\s*thế|thần\s*binh|thần\s*thoại|chí\s*tôn|vô\s*thượng|vô\s*thường\s*y|đồ\s*long|ỷ\s*thiên|bá\s*vương\s*thương|xích\s*thố|hống\s*thiên\s*kỳ\s*lân|cửu\s*vĩ|thanh\s*loan/i.test(
      combined,
    )
  ) {
    return 'tuyet_pham';
  }
  if (
    /cực\s*phẩm|ngọc\s*phẩm|phi\s*ngư|nghê\s*thường|lưu\s*vân\s*cẩm|lăng\s*la\s*vũ\s*y|huyền\s*thiết|kim\s*xà|tử\s*vi\s*nhuyễn|bạo\s*vũ\s*lê\s*hoa|thanh\s*long\s*ngọc\s*bội|bảo\s*giáp|bảo\s*y|bảo\s*khí|tuyệt\s*địa|bôn\s*tiêu|hãn\s*huyết\s*bảo\s*mã/i.test(
      combined,
    )
  ) {
    return 'cuc_pham';
  }
  if (
    /\bhiếm\b|kim\s*phẩm|thượng\s*phẩm|trân\s*phẩm|danh\s*kiếm|danh\s*đao|bảo\s*kiếm|bảo\s*đao|ngọc\s*tiêu|bạch\s*y\s*thắng\s*tuyết|tử\s*hà\s*đạo\s*bào|tuyết\s*hồ\s*cừu|trường\s*phong\s*y|kiếm\s*hạp|tinh\s*chế/i.test(
      combined,
    )
  ) {
    return 'hiem';
  }
  return 'pho_thong';
}

export function getWuxiaPvcTierMeta(tier: MvuPvcQualityTier): WuxiaPvcTierMeta {
  return WUXIA_PVC_TIER_META[tier] || WUXIA_PVC_TIER_META.pho_thong;
}

export function hasNonEmptyStatBonuses(stats?: MvuPvcStatBonuses | null): boolean {
  if (!stats) return false;
  return STAT_KEYS_ORDER.some((k) => {
    const v = stats[k];
    return typeof v === 'number' && Number.isFinite(v) && v > 0;
  });
}

export function hasNonEmptyCombatBonuses(
  combat?: MvuPvcCombatBonuses | null,
): boolean {
  if (!combat) return false;
  return (
    (typeof combat.skillDamagePct === 'number' && combat.skillDamagePct > 0) ||
    (typeof combat.damageReductionPct === 'number' &&
      combat.damageReductionPct > 0) ||
    (typeof combat.critPct === 'number' && combat.critPct > 0) ||
    (typeof combat.armorPenPct === 'number' && combat.armorPenPct > 0) ||
    (typeof combat.evasionPct === 'number' && combat.evasionPct > 0)
  );
}

/**
 * Infers whether an inventory or equipped item is a Cửu Âm equipable gear / PVC item
 * (never matches consumables, manuals, fragments, currency, materials, or quest letters).
 */
export function inferWuxiaPvcSlot(item: {
  name: string;
  category?: string;
  slot?: MvuEquipmentSlotKey;
  effect?: string;
}): MvuEquipmentSlotKey | null {
  if (item.slot) return item.slot;
  const nameAndCat = `${item.category || ''} ${item.name || ''}`.toLowerCase();

  // Exclude non-equipment items strictly
  if (
    /đan|dược|thuốc|hoàn|tán|cao\s*dán|tửu|rượu|trà|ngân\s*lượng|quan\s*ngân|toái\s*ngân|bạc|vàng|hoàng\s*kim|ngân\s*phiếu|bí\s*kíp|tàn\s*quyển|cổ\s*phổ|mảnh|khẩu\s*quyết|kiếm\s*phổ|đao\s*phổ|mật\s*thư|thư\s*tín|khoáng|quặng|thảo\s*dược|nguyên\s*liệu/i.test(
      nameAndCat,
    )
  ) {
    return null;
  }

  if (
    /y\s*phục|ngoại\s*trang|trường\s*bào|đạo\s*bào|cẩm\s*bào|giáp|bảo\s*y|vô\s*thường\s*y|phi\s*ngư|nghê\s*thường|vũ\s*y|hiệp\s*khách\s*phục|dạ\s*hành\s*y|thanh\s*sam|áo\s*choàng|thiên\s*y|trường\s*phong\s*y|y\s*giáp/i.test(
      nameAndCat,
    )
  ) {
    return 'outfit';
  }
  if (
    /vũ\s*khí|binh\s*khí|thần\s*binh|kiếm|đao|thương|bổng|côn|tiêu|sáo|chùy|phủ|phiến|quạt|chủy\s*thủ|song\s*thích|ngân\s*châm|lê\s*hoa\s*châm|khổng\s*tước\s*linh|kiếm\s*hạp|tán|cầm|đàn/i.test(
      nameAndCat,
    )
  ) {
    return 'weapon';
  }
  if (
    /tọa\s*kỵ|tuấn\s*mã|bảo\s*mã|xích\s*thố|ô\s*chuy|bôn\s*tiêu|tuyệt\s*địa|lạc\s*đà|bảo\s*câu|lư\s*vĩ|ngựa/i.test(
      nameAndCat,
    )
  ) {
    return 'mount';
  }
  if (
    /linh\s*sủng|linh\s*thú|bạch\s*ưng|thần\s*điêu|cú\s*đêm|xích\s*hỏa\s*điểu|bạch\s*linh\s*nhi|kỳ\s*lân|bạch\s*hổ|điêu\s*bạc|sóc\s*nhỏ|hầu\s*tử|kim\s*mao\s*thử/i.test(
      nameAndCat,
    )
  ) {
    return 'pet';
  }
  if (
    /trân\s*ngoạn|bối\s*sức|ngọc\s*bội|hương\s*nang|mặt\s*nạ|lệnh\s*bài|tín\s*vật|đai\s*ngọc|trâm|vòng\s*ngọc|phụ\s*kiện/i.test(
      nameAndCat,
    )
  ) {
    return 'accessory';
  }
  return null;
}

function generateDefaultPvcProfile(
  name: string,
  slot: MvuEquipmentSlotKey,
  tier: MvuPvcQualityTier,
  effectHint?: string,
): {
  qualityLabel: string;
  statBonuses: MvuPvcStatBonuses;
  combatBonuses: MvuPvcCombatBonuses;
  passives: string[];
  durability?: string;
  tearResistant?: boolean;
} {
  const combined = `${name} ${effectHint || ''}`;
  for (const preset of SIGNATURE_PVC_PRESETS) {
    if (preset.pattern.test(combined)) {
      return {
        qualityLabel: preset.qualityLabel,
        statBonuses: { ...preset.statBonuses },
        combatBonuses: { ...preset.combatBonuses },
        passives: [...preset.passives],
        ...(preset.durability ? { durability: preset.durability } : {}),
        ...(preset.tearResistant ? { tearResistant: true } : {}),
      };
    }
  }

  const meta = WUXIA_PVC_TIER_META[tier];
  const seed = hashStringSeed(`${name.toLowerCase()}::${slot}::${tier}`);

  // Priority order of the 5 core stats by slot and flavor keywords
  let priority: Array<keyof MvuPvcStatBonuses>;
  if (slot === 'outfit') {
    if (/âm|u\s*minh|quỷ|dạ\s*hành|lăng\s*la|vũ\s*y|băng|tuyết/i.test(combined)) {
      priority = ['thanPhap', 'noiTuc', 'thePhach', 'canhKhi', 'lucTay'];
    } else if (/giáp|thiết|kim\s*ti|nhuyễn\s*vị|chiến\s*bào|phi\s*ngư/i.test(combined)) {
      priority = ['thePhach', 'canhKhi', 'lucTay', 'noiTuc', 'thanPhap'];
    } else {
      priority = ['thePhach', 'thanPhap', 'noiTuc', 'canhKhi', 'lucTay'];
    }
  } else if (slot === 'weapon') {
    if (/trọng\s*kiếm|đao|thương|bổng|côn|chùy|phủ|đại\s*kiếm/i.test(combined)) {
      priority = ['lucTay', 'canhKhi', 'thePhach', 'noiTuc', 'thanPhap'];
    } else if (/tiêu|sáo|cầm|đàn|phiến|quạt|tán|nhuyễn\s*kiếm|châm|ám\s*khí/i.test(combined)) {
      priority = ['noiTuc', 'thanPhap', 'canhKhi', 'lucTay', 'thePhach'];
    } else {
      priority = ['lucTay', 'canhKhi', 'thanPhap', 'noiTuc', 'thePhach'];
    }
  } else if (slot === 'mount') {
    priority = ['thanPhap', 'thePhach', 'canhKhi', 'lucTay', 'noiTuc'];
  } else if (slot === 'pet') {
    priority = ['noiTuc', 'thanPhap', 'canhKhi', 'thePhach', 'lucTay'];
  } else {
    priority = ['noiTuc', 'canhKhi', 'thanPhap', 'thePhach', 'lucTay'];
  }

  const count =
    tier === 'pho_thong'
      ? 2
      : tier === 'hiem'
        ? 3
        : tier === 'cuc_pham'
          ? 4
          : 5;

  const statBonuses: MvuPvcStatBonuses = {};
  for (let i = 0; i < count; i += 1) {
    const key = priority[i];
    const rankBias = Math.max(0, 1 - i * 0.14);
    const span = meta.maxStatBonus - meta.minStatBonus;
    const raw =
      meta.minStatBonus +
      Math.round(
        span * (0.35 + rankBias * 0.55) +
          seededRange(seed, i + 1, -Math.round(span * 0.15), Math.round(span * 0.12)),
      );
    const clamped = Math.max(
      meta.minStatBonus,
      Math.min(meta.maxStatBonus, roundTo5(raw)),
    );
    statBonuses[key] = clamped;
  }

  // Combat bonuses by slot & tier following the exact 4-tier scale
  const combatBonuses: MvuPvcCombatBonuses = {};
  const isDefensiveSlot = slot === 'outfit';
  if (tier === 'pho_thong') {
    if (isDefensiveSlot) {
      combatBonuses.damageReductionPct = 5;
    } else {
      combatBonuses.skillDamagePct = 5;
    }
  } else if (tier === 'hiem') {
    if (isDefensiveSlot) {
      combatBonuses.damageReductionPct = seededRange(seed, 11, 12, 15);
      combatBonuses.evasionPct = 8;
    } else {
      combatBonuses.skillDamagePct = seededRange(seed, 12, 12, 15);
      combatBonuses.critPct = 8;
    }
  } else if (tier === 'cuc_pham') {
    if (isDefensiveSlot) {
      combatBonuses.damageReductionPct = seededRange(seed, 13, 20, 25);
      combatBonuses.evasionPct = 15;
    } else {
      combatBonuses.skillDamagePct = seededRange(seed, 14, 20, 25);
      combatBonuses.critPct = 15;
    }
  } else {
    // tuyet_pham
    if (isDefensiveSlot) {
      combatBonuses.damageReductionPct = seededRange(seed, 15, 32, 40);
      combatBonuses.evasionPct = 20;
    } else {
      combatBonuses.skillDamagePct = seededRange(seed, 16, 32, 40);
      combatBonuses.critPct = 20;
      combatBonuses.armorPenPct = 20;
    }
  }

  // Passive effects for Cực phẩm (1) and Tuyệt phẩm (1-2)
  const passives: string[] = [];
  if (tier === 'cuc_pham') {
    if (slot === 'outfit') {
      passives.push(
        'Ngọc Tơ Hộ Thể — giảm 20% tiêu hao khinh công, tăng độ bền bảo y kháng rách trước binh khí thường.',
      );
    } else if (slot === 'weapon') {
      passives.push(
        'Phá Giáp Tụ Kình — đòn đánh xuyên phá một phần hộ thể địch và tăng tốc độ xuất chiêu liên hoàn.',
      );
    } else if (slot === 'mount') {
      passives.push(
        'Nhật Hành Thiên Lý — tăng tốc độ truy kích/rút lui và hồi phục nhẹ nội lực khi di chuyển.',
      );
    } else if (slot === 'pet') {
      passives.push(
        'Linh Giác Hộ Chủ — cảnh báo sớm sát khí, ám khí và hỗ trợ điều hòa chân khí khi giao đấu.',
      );
    } else {
      passives.push(
        'Tĩnh Tâm Dưỡng Khí — tăng tốc độ hồi phục nội lực và kháng hiệu ứng nhiễu loạn tâm thần.',
      );
    }
  } else if (tier === 'tuyet_pham') {
    if (slot === 'outfit') {
      passives.push(
        'Linh Quang Hộ Thân — tăng mạnh khinh công & né tránh, kháng độc và giảm sát thương kình lực xuyên thấu.',
      );
      passives.push(
        'Tuyệt Thế Bảo Y — kháng rách trước binh khí thường & võ giả ngang/thấp cảnh giới, tự hồi phục khi vận công.',
      );
    } else if (slot === 'weapon') {
      passives.push(
        'Thần Binh Phá Giáp — chém gãy binh khí thường, xuyên thấu hộ thể chân khí và khuếch đại uy lực tuyệt học.',
      );
      passives.push(
        'Sát Ý Xuất Chiêu — tăng mạnh tốc độ ra đòn, khi bạo kích hồi phục một phần nội lực và áp chế khí thế địch.',
      );
    } else if (slot === 'mount') {
      passives.push(
        'Đạp Phong Phá Trận — thân pháp phi phàm, miễn nhiễm địa hình hiểm trở và tạo uy áp khi xung phong.',
      );
    } else if (slot === 'pet') {
      passives.push(
        'Thần Sủng Cộng Hưởng — hộ chủ phá giải ám khí, phát hiện ẩn thân và tăng tốc hồi phục nội lực liên tục.',
      );
    } else {
      passives.push(
        'Chí Bảo Điều Tức — tự động vận chuyển chân khí hộ mạch, giảm tiêu hao nội lực và tăng tỷ lệ bạo kích chiêu thức.',
      );
    }
  }

  const tearResistant = slot === 'outfit' && meta.armorTearResistant;
  const durability = tearResistant
    ? tier === 'tuyet_pham'
      ? 'Bảo Y Tuyệt Thế · Kháng Rách (100/100 · Tự hồi phục khi vận công)'
      : 'Bảo Y Cực Phẩm · Kháng Rách (100/100 · Tự hồi phục khi vận công)'
    : undefined;

  return {
    qualityLabel: meta.canonicalQuality,
    statBonuses,
    combatBonuses,
    passives,
    ...(durability ? { durability } : {}),
    ...(tearResistant ? { tearResistant: true } : {}),
  };
}

/**
 * Ensures an equipped PVC item has complete tier-accurate stats, combat bonuses,
 * passives (Cực phẩm+), and tear-resistant durability (Cực phẩm+ outfits).
 */
export function ensureWuxiaPvcEquippedItem(
  item: MvuEquippedItem,
  slot: MvuEquipmentSlotKey,
): { item: MvuEquippedItem; changed: boolean } {
  const resolvedTier = resolveWuxiaPvcTier(
    item.quality,
    `${item.name} ${item.effect || ''}`,
    item.pvcTier,
  );
  const meta = WUXIA_PVC_TIER_META[resolvedTier];
  const fallback = generateDefaultPvcProfile(
    item.name,
    slot,
    resolvedTier,
    item.effect,
  );

  const hasStats = hasNonEmptyStatBonuses(item.statBonuses);
  const hasCombat = hasNonEmptyCombatBonuses(item.combatBonuses);
  const needsPassives =
    meta.hasPassive && (!Array.isArray(item.passives) || item.passives.length === 0);
  const needsArmorDurability =
    slot === 'outfit' &&
    meta.armorTearResistant &&
    (!item.tearResistant || !item.durability?.trim());

  // Also fix under-tiered signature items (e.g. Hắc Bạch Vô Thường Y saved with old low stats or quality)
  const existingMaxStat = hasStats
    ? Math.max(
        0,
        ...STAT_KEYS_ORDER.map((k) => Number(item.statBonuses?.[k] || 0)),
      )
    : 0;
  const statsUnderTier = hasStats && existingMaxStat < meta.minStatBonus;

  const nextStatBonuses =
    !hasStats || statsUnderTier ? fallback.statBonuses : item.statBonuses;
  const nextCombatBonuses = !hasCombat ? fallback.combatBonuses : item.combatBonuses;
  const nextPassives = needsPassives
    ? fallback.passives
    : Array.isArray(item.passives) && item.passives.length > 0
      ? item.passives
      : undefined;
  const nextTearResistant =
    slot === 'outfit' && meta.armorTearResistant
      ? true
      : item.tearResistant || undefined;
  const nextDurability =
    slot === 'outfit' && meta.armorTearResistant
      ? item.durability?.trim() || fallback.durability
      : item.durability;

  const qualityNeedsUpgrade =
    !item.quality?.trim() ||
    (resolvedTier === 'tuyet_pham' &&
      normalizePvcTierValue(item.quality) !== 'tuyet_pham') ||
    (resolvedTier === 'cuc_pham' &&
      normalizePvcTierValue(item.quality) === 'pho_thong');
  const nextQuality = qualityNeedsUpgrade
    ? fallback.qualityLabel
    : item.quality!.trim();

  const nextPvcTier = resolvedTier;
  const changed =
    item.pvcTier !== nextPvcTier ||
    item.quality !== nextQuality ||
    !hasStats ||
    statsUnderTier ||
    !hasCombat ||
    needsPassives ||
    needsArmorDurability ||
    !item.isPvc;

  if (!changed) {
    return { item, changed: false };
  }

  return {
    item: {
      ...item,
      quality: nextQuality,
      isPvc: true,
      pvcTier: nextPvcTier,
      statBonuses: nextStatBonuses,
      combatBonuses: nextCombatBonuses,
      ...(nextPassives && nextPassives.length > 0 ? { passives: nextPassives } : {}),
      ...(nextDurability ? { durability: nextDurability } : {}),
      ...(nextTearResistant ? { tearResistant: true } : {}),
    },
    changed: true,
  };
}

/**
 * Ensures an equipable/PVC inventory item has complete tier-accurate stats,
 * combat bonuses, passives, and durability so players inspect and equip full stats immediately.
 */
export function ensureWuxiaPvcInventoryItem(
  item: MvuInventoryItem,
): { item: MvuInventoryItem; changed: boolean } {
  const slot = inferWuxiaPvcSlot(item);
  if (!slot) {
    return { item, changed: false };
  }
  const asEquipped: MvuEquippedItem = {
    name: item.name,
    quality: item.quality,
    effect: item.effect,
    isPvc: item.isPvc,
    pvcTier: item.pvcTier,
    statBonuses: item.statBonuses,
    combatBonuses: item.combatBonuses,
    passives: item.passives,
    durability: item.durability,
    tearResistant: item.tearResistant,
  };
  const enriched = ensureWuxiaPvcEquippedItem(asEquipped, slot);
  const slotMissing = item.slot !== slot;
  if (!enriched.changed && !slotMissing) {
    return { item, changed: false };
  }
  return {
    item: {
      ...item,
      slot,
      quality: enriched.item.quality,
      isPvc: true,
      pvcTier: enriched.item.pvcTier,
      statBonuses: enriched.item.statBonuses,
      combatBonuses: enriched.item.combatBonuses,
      ...(enriched.item.passives?.length ? { passives: enriched.item.passives } : {}),
      ...(enriched.item.durability ? { durability: enriched.item.durability } : {}),
      ...(enriched.item.tearResistant ? { tearResistant: true } : {}),
    },
    changed: true,
  };
}

/**
 * Auto-checks all existing PVC/equipable items in a Wuxia MVU snapshot (both equipped
 * loadout slots and inventory bag, including Hắc Bạch Vô Thường Y and PVC weapons).
 * Backfills missing stats, passives, and armor durability matching the 4-tier scale.
 */
export function reconcileMvuSnapshotWuxiaPvc(
  snapshot: MvuSnapshot | null,
): { snapshot: MvuSnapshot | null; changed: boolean } {
  if (!snapshot) return { snapshot: null, changed: false };
  // Never run Wuxia PVC enrichment on Showbiz, Pokemon, One Piece, or Xianxia snapshots
  if (snapshot.showbiz || snapshot.pokemon || snapshot.journal || snapshot.xianxia) {
    return { snapshot, changed: false };
  }

  let changed = false;
  let nextEquipment: MvuEquipmentLoadout | undefined = snapshot.equipment;
  if (snapshot.equipment) {
    const eqDraft: MvuEquipmentLoadout = { ...snapshot.equipment };
    const slots: MvuEquipmentSlotKey[] = [
      'outfit',
      'weapon',
      'mount',
      'pet',
      'accessory',
    ];
    for (const slotKey of slots) {
      const current = eqDraft[slotKey];
      if (!current?.name) continue;
      const res = ensureWuxiaPvcEquippedItem(current, slotKey);
      if (res.changed) {
        eqDraft[slotKey] = res.item;
        changed = true;
      }
    }
    if (changed) {
      nextEquipment = eqDraft;
    }
  }

  let invChanged = false;
  const nextInventory = (snapshot.inventory || []).map((item) => {
    const res = ensureWuxiaPvcInventoryItem(item);
    if (res.changed) invChanged = true;
    return res.item;
  });

  if (!changed && !invChanged) {
    return { snapshot, changed: false };
  }

  return {
    snapshot: {
      ...snapshot,
      ...(nextEquipment ? { equipment: nextEquipment } : {}),
      inventory: nextInventory,
    },
    changed: true,
  };
}

export interface AggregatedPvcBonuses {
  stats: Required<MvuPvcStatBonuses>;
  combat: Required<MvuPvcCombatBonuses>;
  passives: Array<{
    slot: MvuEquipmentSlotKey;
    itemName: string;
    tier: MvuPvcQualityTier;
    text: string;
  }>;
  tearResistantOutfit: {
    name: string;
    tier: MvuPvcQualityTier;
    durability: string;
  } | null;
  totalStatSum: number;
}

/**
 * Aggregates real-time 5-stat bonuses, combat percentage bonuses, active passives,
 * and tear-resistant armor status across all currently equipped PVC slots.
 */
export function aggregateEquippedWuxiaPvcBonuses(
  equipment?: MvuEquipmentLoadout | null,
): AggregatedPvcBonuses {
  const stats: Required<MvuPvcStatBonuses> = {
    lucTay: 0,
    thanPhap: 0,
    noiTuc: 0,
    canhKhi: 0,
    thePhach: 0,
  };
  const combat: Required<MvuPvcCombatBonuses> = {
    skillDamagePct: 0,
    damageReductionPct: 0,
    critPct: 0,
    armorPenPct: 0,
    evasionPct: 0,
  };
  const passives: AggregatedPvcBonuses['passives'] = [];
  let tearResistantOutfit: AggregatedPvcBonuses['tearResistantOutfit'] = null;

  if (!equipment) {
    return { stats, combat, passives, tearResistantOutfit, totalStatSum: 0 };
  }

  const slots: MvuEquipmentSlotKey[] = [
    'outfit',
    'weapon',
    'mount',
    'pet',
    'accessory',
  ];
  for (const slotKey of slots) {
    const rawItem = equipment[slotKey];
    if (!rawItem?.name) continue;
    const item = ensureWuxiaPvcEquippedItem(rawItem, slotKey).item;
    const tier = item.pvcTier || resolveWuxiaPvcTier(item.quality, item.name);

    if (item.statBonuses) {
      stats.lucTay += Math.max(0, Math.round(item.statBonuses.lucTay || 0));
      stats.thanPhap += Math.max(0, Math.round(item.statBonuses.thanPhap || 0));
      stats.noiTuc += Math.max(0, Math.round(item.statBonuses.noiTuc || 0));
      stats.canhKhi += Math.max(0, Math.round(item.statBonuses.canhKhi || 0));
      stats.thePhach += Math.max(0, Math.round(item.statBonuses.thePhach || 0));
    }
    if (item.combatBonuses) {
      combat.skillDamagePct += Math.max(
        0,
        Math.round(item.combatBonuses.skillDamagePct || 0),
      );
      combat.damageReductionPct += Math.max(
        0,
        Math.round(item.combatBonuses.damageReductionPct || 0),
      );
      combat.critPct += Math.max(0, Math.round(item.combatBonuses.critPct || 0));
      combat.armorPenPct += Math.max(
        0,
        Math.round(item.combatBonuses.armorPenPct || 0),
      );
      combat.evasionPct += Math.max(
        0,
        Math.round(item.combatBonuses.evasionPct || 0),
      );
    }
    if (Array.isArray(item.passives)) {
      for (const p of item.passives) {
        const clean = p.trim();
        if (clean) {
          passives.push({
            slot: slotKey,
            itemName: item.name,
            tier,
            text: clean,
          });
        }
      }
    }
    if (slotKey === 'outfit' && item.tearResistant) {
      tearResistantOutfit = {
        name: item.name,
        tier,
        durability:
          item.durability ||
          'Bảo Y Cao Cấp · Kháng Rách (100/100 · Tự hồi phục khi vận công)',
      };
    }
  }

  const totalStatSum =
    stats.lucTay +
    stats.thanPhap +
    stats.noiTuc +
    stats.canhKhi +
    stats.thePhach;

  return {
    stats,
    combat,
    passives,
    tearResistantOutfit,
    totalStatSum,
  };
}

export function formatPvcStatChips(stats?: MvuPvcStatBonuses | null): string[] {
  if (!stats) return [];
  const chips: string[] = [];
  for (const key of STAT_KEYS_ORDER) {
    const val = stats[key];
    if (typeof val === 'number' && val > 0) {
      chips.push(`${WUXIA_PVC_STAT_LABELS[key]} +${Math.round(val)}`);
    }
  }
  return chips;
}

export function formatPvcCombatChips(
  combat?: MvuPvcCombatBonuses | null,
): string[] {
  if (!combat) return [];
  const chips: string[] = [];
  if (combat.skillDamagePct && combat.skillDamagePct > 0) {
    chips.push(`+${Math.round(combat.skillDamagePct)}% ST Chiêu thức`);
  }
  if (combat.damageReductionPct && combat.damageReductionPct > 0) {
    chips.push(`+${Math.round(combat.damageReductionPct)}% Hộ thể/Kháng đòn`);
  }
  if (combat.critPct && combat.critPct > 0) {
    chips.push(`+${Math.round(combat.critPct)}% Bạo kích`);
  }
  if (combat.armorPenPct && combat.armorPenPct > 0) {
    chips.push(`+${Math.round(combat.armorPenPct)}% Xuyên giáp`);
  }
  if (combat.evasionPct && combat.evasionPct > 0) {
    chips.push(`+${Math.round(combat.evasionPct)}% Né tránh`);
  }
  return chips;
}

export function formatPvcSummaryLineForPrompt(
  item: MvuEquippedItem,
  slot: MvuEquipmentSlotKey,
): string {
  const ensured = ensureWuxiaPvcEquippedItem(item, slot).item;
  const tierMeta = getWuxiaPvcTierMeta(
    ensured.pvcTier || resolveWuxiaPvcTier(ensured.quality, ensured.name),
  );
  const statLine = formatPvcStatChips(ensured.statBonuses).join(', ');
  const combatLine = formatPvcCombatChips(ensured.combatBonuses).join(', ');
  const passiveLine =
    ensured.passives && ensured.passives.length > 0
      ? `Đặc hiệu: ${ensured.passives.join(' | ')}`
      : '';
  const durabilityLine =
    ensured.tearResistant && ensured.durability
      ? `Độ bền: ${ensured.durability}`
      : '';
  return [
    `[${tierMeta.label}]`,
    statLine ? `Chỉ số: ${statLine}` : '',
    combatLine ? `Chiến đấu: ${combatLine}` : '',
    passiveLine,
    durabilityLine,
    ensured.effect?.trim() ? `Mô tả: ${ensured.effect.trim()}` : '',
  ]
    .filter(Boolean)
    .join(' · ');
}
