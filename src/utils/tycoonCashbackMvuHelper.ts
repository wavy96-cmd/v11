import type {
  MvuDestinyProfile,
  MvuRelationItem,
  MvuSnapshot,
  MvuTycoonCashbackAssetCategory,
  MvuTycoonCashbackAssetItem,
  MvuTycoonCashbackMessageCategory,
  MvuTycoonCashbackMessageItem,
  MvuTycoonCashbackMessageSender,
  MvuTycoonCashbackMeta,
  MvuTycoonCashbackQuestItem,
  MvuTycoonCashbackQuestStatus,
  MvuTycoonCashbackRelationItem,
  PlayerInfo,
  TycoonCashbackCity,
  TycoonCashbackDramaMode,
  TycoonCashbackModeId,
  TycoonCashbackProfile,
  WorldInfo,
} from '../types/ark';
import {
  DEFAULT_TYCOON_CASHBACK_PROFILE,
  getTycoonCashbackDramaMeta,
  getTycoonCashbackModeMeta,
  normalizeTycoonCashbackProfile,
} from '../data/tycoonCashbackBuiltInLorebook';

export interface TycoonCashbackBranchRules {
  systemType: TycoonCashbackModeId;
  label: string;
  shortBadge: string;
  fundUsageRule: string;
  validSpendRule: string;
  systemTone: string;
  starterFundRmb: number;
  starterQuest: MvuTycoonCashbackQuestItem;
  starterMessages: MvuTycoonCashbackMessageItem[];
}

export function resolveTycoonCashbackSystemType(options?: {
  rawSystemType?: unknown;
  profile?: Partial<TycoonCashbackProfile> | null;
  worldRules?: string;
  personalRules?: string;
}): TycoonCashbackModeId {
  const rawStr = String(options?.rawSystemType || '')
    .trim()
    .toLowerCase();

  if (
    rawStr === 'self_spending' ||
    /tiêu\s*cho\s*bản\s*thân|chi\s*cho\s*bản\s*thân|bản\s*thân|self[_\s-]*spend/.test(
      rawStr,
    )
  ) {
    return 'self_spending';
  }
  if (
    rawStr === 'drama_disbursement' ||
    /cẩu\s*huyết|giải\s*ngân|drama|vả\s*mặt|hiểu\s*lầm/.test(rawStr)
  ) {
    return 'drama_disbursement';
  }
  if (
    rawStr === 'daily_black_card' ||
    /thẻ\s*đen|theo\s*ngày|daily[_\s-]*black|hạn\s*mức\s*ngày/.test(rawStr)
  ) {
    return 'daily_black_card';
  }
  if (rawStr === 'cashback_x2_x10' || /hoàn\s*tiền\s*x2|cashback/.test(rawStr)) {
    return 'cashback_x2_x10';
  }

  const profileMode = options?.profile?.systemMode;
  if (profileMode === 'self_spending') return 'self_spending';
  if (profileMode === 'drama_disbursement') return 'drama_disbursement';
  if (profileMode === 'daily_black_card') return 'daily_black_card';
  if (profileMode === 'cashback_x2_x10') {
    const hints = `${options?.personalRules || ''} ${options?.worldRules || ''}`;
    if (/tiêu\s*cho\s*bản\s*thân|self[_\s-]*spending/i.test(hints)) {
      return 'self_spending';
    }
    return 'cashback_x2_x10';
  }

  const hints = `${options?.personalRules || ''} ${options?.worldRules || ''}`;
  if (/tiêu\s*cho\s*bản\s*thân|self[_\s-]*spending/i.test(hints)) {
    return 'self_spending';
  }
  if (/thẻ\s*đen|theo\s*ngày/i.test(hints)) {
    return 'daily_black_card';
  }
  if (/giải\s*ngân\s*cẩu\s*huyết/i.test(hints)) {
    return 'drama_disbursement';
  }
  return DEFAULT_TYCOON_CASHBACK_PROFILE.systemMode;
}

export function getTycoonCashbackBranchRules(
  systemType?: TycoonCashbackModeId | null,
): TycoonCashbackBranchRules {
  const mode = systemType || 'self_spending';
  if (mode === 'drama_disbursement') {
    return {
      systemType: 'drama_disbursement',
      label: 'Quỹ Giải Ngân Cẩu Huyết',
      shortBadge: 'Giải Ngân Cẩu Huyết',
      fundUsageRule:
        'Quỹ Hệ Thống chuyên giải ngân nóng khi Ký chủ kích hoạt tình huống hiểu lầm nghèo – giàu, bị coi thường hoặc vả mặt trà xanh / phú nhị đại.',
      validSpendRule:
        'Tính các khoản chi tiêu vả mặt đối thủ, tạo tương phản thân phận hoặc duy trì vỏ bọc sinh viên nghèo trước gia đình ở quê.',
      systemTone:
        'Hệ Thống hóng drama sắc sảo, thích kích thích màn vả mặt cực gắt và ting ting giải ngân đúng thời điểm cao trào.',
      starterFundRmb: 200_000,
      starterQuest: {
        id: 'quest_drama_init_1',
        title: 'Màn Vả Mặt & Giải Ngân Đầu Tiên',
        targetAmount: 100_000,
        spentAmount: 0,
        validCondition:
          'Chi tiêu từ Quỹ Hệ Thống trong tình huống bị khinh thường là sinh viên nghèo hoặc trước mặt đối thủ / trà xanh để kích hoạt hiệu ứng vả mặt.',
        deadline: 'Trong 24 giờ tới',
        reward: 'Giải ngân nóng +¥500,000 Tiền Mặt Cá Nhân + 250 Điểm Hệ Thống',
        cashbackMultiplier: 5,
        status: 'active',
      },
      starterMessages: [
        {
          id: 'sys_msg_init_1',
          sender: 'system',
          category: 'dialogue',
          content:
            '【Đinh! Hệ Thống Quỹ Giải Ngân Cẩu Huyết đã liên kết】 Số dư WeChat ¥138 thật thảm thương, nhưng càng bị nhìn bằng nửa con mắt, Quỹ Hệ Thống càng ting ting mạnh tay. Đã nạp ¥200,000 vào Quỹ Hệ Thống chờ Ký chủ xuất chiêu!',
          timestampLabel: 'Khởi tạo',
        },
        {
          id: 'sys_msg_init_2',
          sender: 'system',
          category: 'quest',
          content:
            'Nhiệm vụ mới: "Màn Vả Mặt & Giải Ngân Đầu Tiên" — Chi hợp lệ ¥100,000 trong bối cảnh bị coi thường hoặc hiểu lầm nghèo khó để mở khóa thưởng nóng ¥500,000 Tiền Mặt Cá Nhân.',
          timestampLabel: 'Nhiệm vụ #1',
        },
      ],
    };
  }

  if (mode === 'daily_black_card') {
    return {
      systemType: 'daily_black_card',
      label: 'Thẻ Đen Vô Hạn Theo Ngày',
      shortBadge: 'Thẻ Đen Theo Ngày',
      fundUsageRule:
        'Quỹ Hệ Thống cấp hạn mức Thẻ Đen khổng lồ mỗi ngày (tự reset lúc 00:00, không cộng dồn sang ngày mới).',
      validSpendRule:
        'Phải tiêu hết 100% hạn mức ngày cho trải nghiệm thực tế, mua sắm, xe cộ hoặc tặng quà hợp lệ trước 24:00; nghiêm cấm chuyển khoản lách luật hay rút tiền mặt giữ lại.',
      systemTone:
        'Hệ Thống lạnh lùng chuẩn xác kiểu quản gia Thẻ Đen, luôn thúc giục Ký chủ tiêu sạch hạn mức trước giờ G.',
      starterFundRmb: 500_000,
      starterQuest: {
        id: 'quest_blackcard_init_1',
        title: 'Tiêu Sạch Hạn Mức Thẻ Đen Ngày 1',
        targetAmount: 500_000,
        spentAmount: 0,
        validCondition:
          'Tiêu hết toàn bộ hạn mức ¥500,000 từ Quỹ Hệ Thống trong ngày (mua sắm, ăn chơi thượng lưu, xe/đồng hồ...); không tính chuyển khoản giữ hộ hoặc đầu cơ rửa tiền.',
        deadline: 'Trước 00:00 đêm nay',
        reward:
          'Mở khóa Tài Sản Cứng (Căn hộ cao cấp hoặc Siêu xe) + ¥200,000 Tiền Mặt Cá Nhân + 300 Điểm Hệ Thống',
        status: 'active',
      },
      starterMessages: [
        {
          id: 'sys_msg_init_1',
          sender: 'system',
          category: 'dialogue',
          content:
            '【Đinh! Thẻ Đen Vô Hạn Theo Ngày đã kích hoạt】 Đã cấp hạn mức Quỹ Hệ Thống hôm nay: ¥500,000. Lưu ý: 00:00 đêm nay toàn bộ hạn mức chưa tiêu sẽ tự xóa sạch!',
          timestampLabel: 'Khởi tạo',
        },
        {
          id: 'sys_msg_init_2',
          sender: 'system',
          category: 'quest',
          content:
            'Nhiệm vụ ngày: "Tiêu Sạch Hạn Mức Thẻ Đen Ngày 1" (¥0 / ¥500,000). Hoàn thành 100% để mở khóa tài sản bất động sản hoặc siêu xe vĩnh viễn.',
          timestampLabel: 'Nhiệm vụ #1',
        },
      ],
    };
  }

  if (mode === 'cashback_x2_x10') {
    return {
      systemType: 'cashback_x2_x10',
      label: 'Hoàn Tiền Tiêu Xài (x2–x10 lần)',
      shortBadge: 'Hoàn Tiền x2–x10',
      fundUsageRule:
        'Quỹ Hệ Thống giải ngân cho các nhiệm vụ tiêu xài hưởng thụ, tặng quà mỹ nhân (85+ nhan sắc) hoặc vả mặt.',
      validSpendRule:
        'Tính khoản chi hưởng thụ cá nhân, quà tặng mỹ nhân đạt chuẩn nhan sắc 85+ hoặc chi tiền vả mặt đối thủ.',
      systemTone:
        'Hệ Thống sảng văn nhiệt tình, tính nhanh hệ số hoàn tiền x2–x10 theo độ chịu chơi.',
      starterFundRmb: 100_000,
      starterQuest: {
        id: 'quest_cashback_init_1',
        title: 'Khởi Động Hoàn Tiền Đầu Tiên',
        targetAmount: 50_000,
        spentAmount: 0,
        validCondition:
          'Dùng Quỹ Hệ Thống để chi tiêu hưởng thụ xa hoa hoặc tặng quà cho mỹ nhân đạt chuẩn nhan sắc ≥ 85.',
        deadline: 'Trong hôm nay (trước 23:59)',
        reward: 'Hoàn tiền x5 vào Tiền Mặt Cá Nhân + 200 Điểm Hệ Thống',
        cashbackMultiplier: 5,
        status: 'active',
      },
      starterMessages: [
        {
          id: 'sys_msg_init_1',
          sender: 'system',
          category: 'dialogue',
          content:
            '【Đinh! Hệ Thống Hoàn Tiền Tiêu Xài x2–x10 đã kích hoạt】 Quỹ Hệ Thống đã nạp ¥100,000. Tiêu càng sảng khoái, hoàn tiền về Tiền Mặt Cá Nhân càng đậm!',
          timestampLabel: 'Khởi tạo',
        },
      ],
    };
  }

  // Canonical default: 'self_spending' (Tiêu Cho Bản Thân)
  return {
    systemType: 'self_spending',
    label: 'Tiêu Cho Bản Thân (Hoàn Tiền x2–x10)',
    shortBadge: 'Tiêu Cho Bản Thân',
    fundUsageRule:
      'Quỹ Hệ Thống CHỈ dùng để giải ngân làm nhiệm vụ tiêu tiền cho chính bản thân Ký chủ; Tiền Mặt Cá Nhân thu về từ hoàn tiền mới được chi tiêu tự do.',
    validSpendRule:
      'CHỈ tính khoản chi trực tiếp cho trải nghiệm, ẩm thực, trang phục, đồng hồ, xe cộ, nơi ở hoặc nâng cấp bản thân của chính main — TUYỆT ĐỐI KHÔNG tính mua quà, bao nuôi hay trả tiền hộ người khác.',
    systemTone:
      'Hệ Thống cực kỳ nguyên tắc nhưng cũng hay trêu chọc Ký chủ nếu định lén lút lấy Quỹ Hệ Thống chi cho gái hoặc bạn bè; cực kỳ hào phóng hoàn tiền x2–x10 khi main biết tự chiều chuộng bản thân.',
    starterFundRmb: 100_000,
    starterQuest: {
      id: 'quest_self_init_1',
      title: 'Nâng Cấp Trải Nghiệm Bản Thân Đầu Tiên',
      targetAmount: 50_000,
      spentAmount: 0,
      validCondition:
        'CHỈ tính khoản chi trực tiếp cho trải nghiệm, ăn uống, mua sắm đồ dùng, tài sản hoặc nâng cấp của chính bản thân main; KHÔNG tính chi hộ hay tặng quà cho người khác.',
      deadline: 'Trong hôm nay (trước 23:59)',
      reward:
        'Hoàn tiền x4 vào Tiền Mặt Cá Nhân (tiêu tự do) + 200 Điểm Tích Lũy Hệ Thống',
      cashbackMultiplier: 4,
      status: 'active',
    },
    starterMessages: [
      {
        id: 'sys_msg_init_1',
        sender: 'system',
        category: 'dialogue',
        content:
          '【Đinh! Hệ Thống Thần Hào — Nhánh "Tiêu Cho Bản Thân" đã kích hoạt】 Trong ví WeChat của Ký chủ còn đúng ¥138, vừa hay Quỹ Hệ Thống đã giải ngân sẵn ¥100,000. Nhắc trước: từng xu trong Quỹ này chỉ được tính nếu Ký chủ tiêu cho CHÍNH MÌNH!',
        timestampLabel: 'Khởi tạo',
      },
      {
        id: 'sys_msg_init_2',
        sender: 'system',
        category: 'quest',
        content:
          'Nhiệm vụ đầu tiên: "Nâng Cấp Trải Nghiệm Bản Thân Đầu Tiên" (¥0 / ¥50,000). Rời khỏi phòng KTX, ăn một bữa ra trò hoặc sắm sửa cho bản thân — hoàn thành sẽ hoàn tiền x4 về Tiền Mặt Cá Nhân!',
        timestampLabel: 'Nhiệm vụ #1',
      },
    ],
  };
}

export function formatCashbackRmb(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `¥${safe.toLocaleString('en-US')}`;
}

export function formatCashbackCompactRmb(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const abs = Math.abs(safe);
  const sign = safe < 0 ? '-' : '';
  if (abs >= 100_000_000) {
    const val = abs / 100_000_000;
    return `${sign}¥${val % 1 === 0 ? val.toFixed(0) : val.toFixed(2)} ức`;
  }
  if (abs >= 1_000_000) {
    const val = abs / 1_000_000;
    return `${sign}¥${val % 1 === 0 ? val.toFixed(0) : val.toFixed(2)} triệu`;
  }
  if (abs >= 10_000) {
    const val = abs / 10_000;
    return `${sign}¥${val % 1 === 0 ? val.toFixed(0) : val.toFixed(1)} vạn`;
  }
  return `${sign}¥${Math.round(abs).toLocaleString('en-US')}`;
}

export function formatCashbackCurrencyLabel(meta: MvuTycoonCashbackMeta): string {
  return `Quỹ HT ${formatCashbackCompactRmb(meta.systemFund)} · Cá nhân ${formatCashbackCompactRmb(meta.personalCash)} · Tài sản ${formatCashbackCompactRmb(meta.totalAssetsValue)}`;
}

export function parseCashbackMoneyRmb(raw: unknown, fallback = 0): number {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? Math.max(0, Math.round(raw)) : fallback;
  }
  const str = String(raw || '').trim();
  if (!str) return fallback;
  const cleaned = str.replace(/,/g, '').replace(/\s+/g, ' ');
  const m = /(-?\d+(?:\.\d+)?)\s*(ức|tỷ|ty|triệu|trieu|vạn|van|nghìn|nghin|k|m|b)?/i.exec(
    cleaned,
  );
  if (!m) return fallback;
  const base = Number(m[1]);
  if (!Number.isFinite(base)) return fallback;
  const unit = (m[2] || '').toLowerCase();
  let multiplier = 1;
  if (unit === 'ức' || unit === 'b') multiplier = 100_000_000;
  else if (unit === 'tỷ' || unit === 'ty') multiplier = 1_000_000_000;
  else if (unit === 'triệu' || unit === 'trieu' || unit === 'm')
    multiplier = 1_000_000;
  else if (unit === 'vạn' || unit === 'van') multiplier = 10_000;
  else if (unit === 'nghìn' || unit === 'nghin' || unit === 'k')
    multiplier = 1_000;
  return Math.max(0, Math.round(base * multiplier));
}

function normalizeCity(raw: unknown, fallback: TycoonCashbackCity): TycoonCashbackCity {
  const s = String(raw || '').trim();
  if (s === 'Thượng Hải' || /thượng\s*hải|shanghai/i.test(s)) return 'Thượng Hải';
  if (s === 'Hàng Châu' || /hàng\s*châu|hangzhou/i.test(s)) return 'Hàng Châu';
  if (s === 'Thâm Quyến' || /thâm\s*quyến|shenzhen/i.test(s)) return 'Thâm Quyến';
  if (s === 'Bắc Kinh' || /bắc\s*kinh|beijing/i.test(s)) return 'Bắc Kinh';
  if (s === 'Thành Đô' || /thành\s*đô|chengdu/i.test(s)) return 'Thành Đô';
  return fallback;
}

function normalizeDramaMode(
  raw: unknown,
  fallback: TycoonCashbackDramaMode,
): TycoonCashbackDramaMode {
  const s = String(raw || '').trim().toLowerCase();
  if (s === 'heavy_dogblood' || /đậm|heavy|intense|cao/.test(s)) {
    return 'heavy_dogblood';
  }
  if (s === 'balanced_fun' || /cân\s*bằng|balanced/.test(s)) {
    return 'balanced_fun';
  }
  return fallback;
}

function normalizeAssetCategory(raw: unknown): MvuTycoonCashbackAssetCategory {
  const s = String(raw || '').toLowerCase();
  if (/real_estate|nhà|biệt\s*thự|penthouse|căn\s*hộ|bất\s*động\s*sản|villa/.test(s)) {
    return 'real_estate';
  }
  if (/supercar|xe|ferrari|lamborghini|porsche|rolls|maybach|bugatti|koenigsegg/.test(s)) {
    return 'supercar';
  }
  if (/equity|cổ\s*phần|cổ\s*phiếu|tập\s*đoàn|công\s*ty|hđqt/.test(s)) {
    return 'equity';
  }
  if (/luxury|đồng\s*hồ|patek|richard\s*mille|rolex|hàng\s*hiệu|túi|hermes|lv/.test(s)) {
    return 'luxury';
  }
  return 'other';
}

function sanitizeAssets(raw: unknown): MvuTycoonCashbackAssetItem[] {
  if (!Array.isArray(raw)) return [];
  const out: MvuTycoonCashbackAssetItem[] = [];
  for (const item of raw) {
    if (typeof item === 'string') {
      const clean = item.trim();
      if (!clean) continue;
      out.push({
        name: clean,
        category: normalizeAssetCategory(clean),
        estimatedValueRmb: parseCashbackMoneyRmb(clean, 0),
      });
      continue;
    }
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    const name = String(o.name || o.title || '').trim();
    if (!name) continue;
    const estimatedValueRmb = parseCashbackMoneyRmb(
      o.estimatedValueRmb ?? o.valueRmb ?? o.value ?? o.price,
      0,
    );
    const note = String(o.note || o.desc || '').trim();
    out.push({
      name,
      category: normalizeAssetCategory(o.category || o.type || name),
      estimatedValueRmb,
      ...(note ? { note } : {}),
    });
  }
  return out.slice(0, 24);
}

function sanitizeQuestStatus(
  rawStatus: unknown,
  spentAmount: number,
  targetAmount: number,
): MvuTycoonCashbackQuestStatus {
  const s = String(rawStatus || '').trim().toLowerCase();
  if (s === 'claimed' || /đã\s*nhận|claimed|nhận\s*thưởng\s*xong/.test(s)) {
    return 'claimed';
  }
  if (s === 'failed' || /thất\s*bại|hết\s*hạn|failed|expired/.test(s)) {
    return 'failed';
  }
  if (
    s === 'completed' ||
    /hoàn\s*thành|đủ\s*điều\s*kiện|completed|done|ready/.test(s) ||
    (targetAmount > 0 && spentAmount >= targetAmount)
  ) {
    return 'completed';
  }
  return 'active';
}

function sanitizeQuests(
  raw: unknown,
  defaultRule: string,
): MvuTycoonCashbackQuestItem[] {
  if (!Array.isArray(raw)) return [];
  const out: MvuTycoonCashbackQuestItem[] = [];
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    const title = String(
      o.title || o.name || o.questName || o.tenNhiemVu || '',
    ).trim();
    if (!title) continue;
    const targetAmount = Math.max(
      1,
      parseCashbackMoneyRmb(
        o.targetAmount ?? o.quota ?? o.hanMuc ?? o.target ?? o.limit,
        50_000,
      ),
    );
    const spentAmount = parseCashbackMoneyRmb(
      o.spentAmount ?? o.spent ?? o.daTieu ?? o.progress,
      0,
    );
    const validCondition = String(
      o.validCondition ||
        o.condition ||
        o.rule ||
        o.dieuKienHopLe ||
        o.dieuKien ||
        defaultRule,
    ).trim();
    const deadline = String(
      o.deadline || o.timeLimit || o.thoiHan || 'Trong ngày',
    ).trim();
    const reward = String(
      o.reward || o.phanThuong || 'Hoàn tiền & Điểm Tích Lũy Hệ Thống',
    ).trim();
    const rawMult = Number(o.cashbackMultiplier ?? o.multiplier);
    const status = sanitizeQuestStatus(o.status, spentAmount, targetAmount);
    const id =
      String(o.id || '').trim() ||
      `quest_${i + 1}_${title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12)}`;

    out.push({
      id,
      title,
      targetAmount,
      spentAmount,
      validCondition,
      deadline,
      reward,
      ...(Number.isFinite(rawMult) && rawMult > 1
        ? { cashbackMultiplier: Math.round(rawMult * 10) / 10 }
        : {}),
      status,
    });
  }
  return out.slice(0, 12);
}

function normalizeMessageSender(raw: unknown): MvuTycoonCashbackMessageSender {
  const s = String(raw || '').toLowerCase();
  if (s === 'mc' || s === 'user' || s === 'player' || s === 'main') {
    return 'mc';
  }
  return 'system';
}

function normalizeMessageCategory(
  raw: unknown,
  sender: MvuTycoonCashbackMessageSender,
): MvuTycoonCashbackMessageCategory {
  if (sender === 'mc') return 'user_query';
  const s = String(raw || '').toLowerCase();
  if (s === 'quest' || /nhiệm\s*vụ|quest/.test(s)) return 'quest';
  if (s === 'cashback' || /hoàn\s*tiền|giải\s*ngân|ting\s*ting|thưởng/.test(s)) {
    return 'cashback';
  }
  if (s === 'tease' || /trêu|cà\s*khịa|tease/.test(s)) return 'tease';
  if (s === 'warning' || /cảnh\s*báo|vi\s*phạm|từ\s*chối|warning/.test(s)) {
    return 'warning';
  }
  return 'dialogue';
}

function sanitizeSystemMessages(raw: unknown): MvuTycoonCashbackMessageItem[] {
  if (!Array.isArray(raw)) return [];
  const out: MvuTycoonCashbackMessageItem[] = [];
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (typeof item === 'string') {
      const clean = item.trim();
      if (!clean) continue;
      out.push({
        id: `sys_msg_${i + 1}`,
        sender: 'system',
        category: 'dialogue',
        content: clean,
      });
      continue;
    }
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    const content = String(o.content || o.text || o.message || '').trim();
    if (!content) continue;
    const sender = normalizeMessageSender(o.sender || o.role || o.from);
    const category = normalizeMessageCategory(o.category || o.type, sender);
    const timestampLabel = String(
      o.timestampLabel || o.time || o.timestamp || '',
    ).trim();
    const rawDelta =
      o.amountDelta !== undefined
        ? parseCashbackMoneyRmb(o.amountDelta, 0)
        : undefined;
    const id =
      String(o.id || '').trim() ||
      `sys_msg_${i + 1}_${content.length}`;
    out.push({
      id,
      sender,
      category,
      content,
      ...(timestampLabel ? { timestampLabel } : {}),
      ...(rawDelta && rawDelta > 0 ? { amountDelta: rawDelta } : {}),
    });
  }
  return out.slice(-30);
}

function sanitizeRelationships(raw: unknown): MvuTycoonCashbackRelationItem[] {
  if (!Array.isArray(raw)) return [];
  const out: MvuTycoonCashbackRelationItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    const name = String(o.name || '').trim();
    if (!name) continue;
    const role = String(o.role || o.kind || 'Nhân mạch').trim();
    const rawBeauty = Number(o.beautyScore ?? o.beauty ?? o.nhanSac);
    const rawAff = Number(o.affinity ?? o.haoCam);
    const shockLevel = String(o.shockLevel || o.kinhNgac || '').trim();
    const note = String(o.note || o.statusNote || '').trim();
    out.push({
      name,
      role,
      ...(Number.isFinite(rawBeauty) && rawBeauty > 0
        ? { beautyScore: Math.min(100, Math.max(0, Math.round(rawBeauty))) }
        : {}),
      affinity: Number.isFinite(rawAff)
        ? Math.min(100, Math.max(0, Math.round(rawAff)))
        : 50,
      ...(shockLevel ? { shockLevel } : {}),
      ...(note ? { note } : {}),
    });
  }
  return out.slice(0, 20);
}

export function createDefaultTycoonCashbackMeta(
  profile?: Partial<TycoonCashbackProfile> | null,
  _mcName?: string,
  clockLabel?: string,
  world?: Partial<WorldInfo> | null,
  player?: Partial<PlayerInfo> | null,
): MvuTycoonCashbackMeta {
  const normalized = normalizeTycoonCashbackProfile(profile);
  const resolvedSystemType = resolveTycoonCashbackSystemType({
    profile: normalized,
    worldRules: world?.rules,
    personalRules: player?.personalRules,
  });
  const branch = getTycoonCashbackBranchRules(resolvedSystemType);

  return {
    systemType: resolvedSystemType,
    systemTypeLabel: branch.label,
    systemRuleSummary: branch.validSpendRule,
    city: normalized.city,
    dramaMode: normalized.dramaMode,
    storyDate: clockLabel || 'Thứ Ba · 12/05/2026 · 09:30',
    systemFund: branch.starterFundRmb,
    personalCash: 138,
    totalAssetsValue: 0,
    systemLevel: 1,
    systemPoints: 0,
    systemPointsNext: 1000,
    ...(resolvedSystemType === 'daily_black_card'
      ? {
          dailySpendLimit: branch.starterFundRmb,
          dailySpentAmount: 0,
        }
      : {}),
    assets: [],
    activeQuests: [branch.starterQuest],
    systemMessages: branch.starterMessages,
    relationships: [],
  };
}

export function sanitizeMvuTycoonCashbackMeta(
  raw: Record<string, unknown>,
  fallback?: MvuTycoonCashbackMeta | null,
  profile?: Partial<TycoonCashbackProfile> | null,
): MvuTycoonCashbackMeta {
  const base = fallback || createDefaultTycoonCashbackMeta(profile);
  const systemType = fallback?.systemType
    ? resolveTycoonCashbackSystemType({
        rawSystemType: raw.systemType ?? raw.systemMode ?? fallback.systemType,
        profile,
      })
    : resolveTycoonCashbackSystemType({
        rawSystemType: raw.systemType ?? raw.systemMode ?? profile?.systemMode,
        profile,
      });
  const branch = getTycoonCashbackBranchRules(systemType);

  const systemFund = parseCashbackMoneyRmb(
    raw.systemFund ?? raw.quyHeThong ?? raw.fundBalance,
    base.systemFund,
  );
  const personalCash = parseCashbackMoneyRmb(
    raw.personalCash ?? raw.tienMatCaNhan ?? raw.cashBalance ?? raw.personalBalance,
    base.personalCash,
  );

  const parsedAssets = sanitizeAssets(raw.assets ?? raw.taiSan);
  const assets = parsedAssets.length > 0 ? parsedAssets : base.assets;
  const computedAssetsSum = assets.reduce(
    (sum, a) => sum + (a.estimatedValueRmb || 0),
    0,
  );
  const rawTotalAssets = parseCashbackMoneyRmb(
    raw.totalAssetsValue ?? raw.totalAssets ?? raw.tongTaiSan,
    base.totalAssetsValue,
  );
  const totalAssetsValue = Math.max(rawTotalAssets, computedAssetsSum);

  const rawLv = Number(raw.systemLevel ?? raw.capDoHeThong ?? raw.level);
  const systemLevel =
    Number.isFinite(rawLv) && rawLv >= 1
      ? Math.min(99, Math.round(rawLv))
      : base.systemLevel;

  const rawPts = Number(
    raw.systemPoints ?? raw.diemTichLuy ?? raw.points ?? raw.exp,
  );
  const systemPoints =
    Number.isFinite(rawPts) && rawPts >= 0
      ? Math.round(rawPts)
      : base.systemPoints;

  const rawPtsNext = Number(raw.systemPointsNext ?? raw.pointsNext);
  const systemPointsNext =
    Number.isFinite(rawPtsNext) && rawPtsNext > 0
      ? Math.round(rawPtsNext)
      : systemLevel * 1000;

  const parsedQuests = sanitizeQuests(
    raw.activeQuests ?? raw.quests ?? raw.nhiemVu,
    branch.validSpendRule,
  );
  const activeQuests = parsedQuests.length > 0 ? parsedQuests : base.activeQuests;

  const parsedMessages = sanitizeSystemMessages(
    raw.systemMessages ?? raw.messages ?? raw.systemDialogue ?? raw.kenhHeThong,
  );
  const systemMessages =
    parsedMessages.length > 0 ? parsedMessages : base.systemMessages;

  const parsedRels = sanitizeRelationships(
    raw.relationships ?? raw.relations ?? raw.nhanMach,
  );
  const relationships = parsedRels.length > 0 ? parsedRels : base.relationships;

  const dailySpendLimit =
    raw.dailySpendLimit !== undefined
      ? parseCashbackMoneyRmb(raw.dailySpendLimit, base.dailySpendLimit ?? 0)
      : base.dailySpendLimit;
  const dailySpentAmount =
    raw.dailySpentAmount !== undefined
      ? parseCashbackMoneyRmb(raw.dailySpentAmount, base.dailySpentAmount ?? 0)
      : base.dailySpentAmount;

  const headline = String(raw.headline || base.headline || '').trim();

  return {
    systemType,
    systemTypeLabel:
      String(raw.systemTypeLabel || '').trim() || branch.label,
    systemRuleSummary:
      String(raw.systemRuleSummary || '').trim() || branch.validSpendRule,
    city: normalizeCity(raw.city ?? raw.location, base.city),
    dramaMode: normalizeDramaMode(raw.dramaMode, base.dramaMode),
    storyDate: String(raw.storyDate || raw.date || base.storyDate).trim(),
    systemFund,
    personalCash,
    totalAssetsValue,
    systemLevel,
    systemPoints,
    systemPointsNext,
    ...(dailySpendLimit !== undefined ? { dailySpendLimit } : {}),
    ...(dailySpentAmount !== undefined ? { dailySpentAmount } : {}),
    assets,
    activeQuests,
    systemMessages,
    relationships,
    ...(headline ? { headline } : {}),
  };
}

export function mergeMvuTycoonCashbackMeta(
  prev?: MvuTycoonCashbackMeta | null,
  incoming?: MvuTycoonCashbackMeta | null,
): MvuTycoonCashbackMeta | undefined {
  if (!prev && !incoming) return undefined;
  if (!prev) return incoming || undefined;
  if (!incoming) return prev;

  // Always lock character-creation systemType from prev if valid
  const systemType = prev.systemType || incoming.systemType;
  const branch = getTycoonCashbackBranchRules(systemType);

  // Merge quests preserving locally claimed statuses and quest identity
  const prevQuestByKey = new Map<string, MvuTycoonCashbackQuestItem>();
  for (const q of prev.activeQuests || []) {
    prevQuestByKey.set(q.id.toLowerCase(), q);
    prevQuestByKey.set(q.title.trim().toLowerCase(), q);
  }

  const mergedQuests: MvuTycoonCashbackQuestItem[] = [];
  const seenQuestTitle = new Set<string>();
  for (const q of incoming.activeQuests || []) {
    const titleKey = q.title.trim().toLowerCase();
    const matchedPrev =
      prevQuestByKey.get(q.id.toLowerCase()) || prevQuestByKey.get(titleKey);
    const finalStatus: MvuTycoonCashbackQuestStatus =
      matchedPrev?.status === 'claimed' ? 'claimed' : q.status;
    mergedQuests.push({
      ...q,
      status: finalStatus,
    });
    seenQuestTitle.add(titleKey);
  }
  // Keep still-active quests from prev if incoming omitted them transiently
  for (const pq of prev.activeQuests || []) {
    const titleKey = pq.title.trim().toLowerCase();
    if (!seenQuestTitle.has(titleKey) && pq.status === 'active') {
      mergedQuests.push(pq);
      seenQuestTitle.add(titleKey);
    }
  }

  // Merge system messages chronologically without duplicating recent content
  const mergedMessages: MvuTycoonCashbackMessageItem[] = [
    ...(prev.systemMessages || []),
  ];
  const seenContents = new Set(
    mergedMessages.map((m) => `${m.sender}:${m.content.trim().toLowerCase()}`),
  );
  for (const msg of incoming.systemMessages || []) {
    const key = `${msg.sender}:${msg.content.trim().toLowerCase()}`;
    if (!seenContents.has(key)) {
      mergedMessages.push(msg);
      seenContents.add(key);
    }
  }

  // Merge assets by normalized name
  const assetMap = new Map<string, MvuTycoonCashbackAssetItem>();
  for (const a of prev.assets || []) {
    assetMap.set(a.name.trim().toLowerCase(), a);
  }
  for (const a of incoming.assets || []) {
    assetMap.set(a.name.trim().toLowerCase(), a);
  }
  const mergedAssets = Array.from(assetMap.values()).slice(0, 24);
  const assetsSum = mergedAssets.reduce(
    (sum, a) => sum + (a.estimatedValueRmb || 0),
    0,
  );

  // Merge relationships without silently deleting met characters
  const relMap = new Map<string, MvuTycoonCashbackRelationItem>();
  for (const r of prev.relationships || []) {
    relMap.set(r.name.trim().toLowerCase(), r);
  }
  for (const r of incoming.relationships || []) {
    const key = r.name.trim().toLowerCase();
    const oldR = relMap.get(key);
    relMap.set(key, {
      ...(oldR || {}),
      ...r,
      beautyScore: r.beautyScore ?? oldR?.beautyScore,
      shockLevel: r.shockLevel || oldR?.shockLevel,
      note: r.note || oldR?.note,
    });
  }

  const nextLevel = Math.max(prev.systemLevel || 1, incoming.systemLevel || 1);

  return {
    systemType,
    systemTypeLabel: branch.label,
    systemRuleSummary: incoming.systemRuleSummary || prev.systemRuleSummary || branch.validSpendRule,
    city: incoming.city || prev.city,
    dramaMode: incoming.dramaMode || prev.dramaMode,
    storyDate: incoming.storyDate || prev.storyDate,
    systemFund: Number.isFinite(incoming.systemFund)
      ? incoming.systemFund
      : prev.systemFund,
    personalCash: Number.isFinite(incoming.personalCash)
      ? incoming.personalCash
      : prev.personalCash,
    totalAssetsValue: Math.max(
      Number.isFinite(incoming.totalAssetsValue)
        ? incoming.totalAssetsValue
        : prev.totalAssetsValue,
      assetsSum,
    ),
    systemLevel: nextLevel,
    systemPoints: Number.isFinite(incoming.systemPoints)
      ? incoming.systemPoints
      : prev.systemPoints,
    systemPointsNext: incoming.systemPointsNext || nextLevel * 1000,
    ...(incoming.dailySpendLimit !== undefined || prev.dailySpendLimit !== undefined
      ? {
          dailySpendLimit:
            incoming.dailySpendLimit ?? prev.dailySpendLimit,
          dailySpentAmount:
            incoming.dailySpentAmount ?? prev.dailySpentAmount ?? 0,
        }
      : {}),
    assets: mergedAssets,
    activeQuests: mergedQuests.slice(0, 12),
    systemMessages: mergedMessages.slice(-30),
    relationships: Array.from(relMap.values()).slice(0, 20),
    ...(incoming.headline || prev.headline
      ? { headline: incoming.headline || prev.headline }
      : {}),
  };
}

export function syncTycoonCashbackSnapshotFromMeta(
  meta: MvuTycoonCashbackMeta,
  baseSnapshot?: MvuSnapshot | null,
  mcName?: string,
): MvuSnapshot {
  const branch = getTycoonCashbackBranchRules(meta.systemType);
  const normalizedMeta: MvuTycoonCashbackMeta = {
    ...meta,
    systemTypeLabel: meta.systemTypeLabel || branch.label,
    systemRuleSummary: meta.systemRuleSummary || branch.validSpendRule,
  };

  const prevDestiny = baseSnapshot?.destiny || ({} as MvuDestinyProfile);
  const syncedRelations: MvuRelationItem[] =
    normalizedMeta.relationships.length > 0
      ? normalizedMeta.relationships.map((r) => ({
          name: r.name,
          kind: r.role || 'Nhân mạch',
          realm:
            typeof r.beautyScore === 'number' && r.beautyScore > 0
              ? `Nhan sắc ${r.beautyScore}/100`
              : r.role || 'Nhân vật',
          faction: normalizedMeta.city || '',
          attitude: r.shockLevel || r.role || 'Bình thường',
          affinity: r.affinity,
          statusNote: r.note || r.shockLevel || r.role,
        }))
      : baseSnapshot?.relations || [];

  const activeQuestCount = normalizedMeta.activeQuests.filter(
    (q) => q.status === 'active' || q.status === 'completed',
  ).length;

  const nextSnap: MvuSnapshot = {
    ...(baseSnapshot || {}),
    destiny: {
      ...prevDestiny,
      name: prevDestiny.name || mcName || 'Trần Mặc',
      title: `Hệ Thống Lv.${normalizedMeta.systemLevel} · ${branch.shortBadge}`,
      realm: `${branch.shortBadge} · ${normalizedMeta.systemPoints}/${normalizedMeta.systemPointsNext || normalizedMeta.systemLevel * 1000} Điểm`,
      aptitude: branch.label,
      faction: `Quỹ HT ${formatCashbackCompactRmb(normalizedMeta.systemFund)}`,
      location: normalizedMeta.city,
    },
    vitals: {
      ...(baseSnapshot?.vitals || {}),
      hp: baseSnapshot?.vitals?.hp || { current: 100, max: 100 },
      condition: `${activeQuestCount} nhiệm vụ đang mở`,
      currency: formatCashbackCurrencyLabel(normalizedMeta),
      reputation: `Tổng tài sản ${formatCashbackCompactRmb(normalizedMeta.totalAssetsValue)}`,
    },
    techniques: baseSnapshot?.techniques || [],
    inventory: baseSnapshot?.inventory || [],
    relations: syncedRelations,
    tycoonCashback: normalizedMeta,
  };

  // Strictly isolate from Showbiz and Thương Trường Tycoon MVU keys
  delete nextSnap.showbiz;
  delete nextSnap.tycoon;
  return nextSnap;
}

export function buildTycoonCashbackProfilePromptBlock(
  profile?: Partial<TycoonCashbackProfile> | null,
  worldRules?: string,
  personalRules?: string,
): string {
  const p = normalizeTycoonCashbackProfile(profile);
  const resolvedType = resolveTycoonCashbackSystemType({
    profile: p,
    worldRules,
    personalRules,
  });
  const branch = getTycoonCashbackBranchRules(resolvedType);
  const dramaMeta = getTycoonCashbackDramaMeta(p.dramaMode);
  const modeMeta = getTycoonCashbackModeMeta(resolvedType);

  return [
    '[HỒ SƠ KHỞI ĐẦU THẦN HÀO CẨU HUYẾT — BẮT BUỘC TUÂN THỦ 100%]',
    `- Thành phố xuất phát: ${p.city} (Trung Quốc 2026).`,
    `- Nhánh Hệ Thống đã chọn: ${branch.label} (${resolvedType}).`,
    `- Quy tắc nhánh Hệ Thống: ${modeMeta.systemRuleDetail}`,
    `- Tách bạch tài chính bắt buộc: Quỹ Hệ Thống (CHỈ dùng giải ngân cho nhiệm vụ hợp lệ theo nhánh) ≠ Tiền Mặt Cá Nhân (tiền thưởng/hoàn tiền tiêu tự do) ≠ Tổng Tài Sản (bất động sản, siêu xe, hàng hiệu, cổ phần).`,
    `- Điều kiện hợp lệ nhiệm vụ: ${branch.validSpendRule}`,
    `- Mức độ Cẩu Huyết: ${dramaMeta.label} — ${dramaMeta.desc}`,
    '- Lệnh cấm tuyệt đối: Hệ thống 100% thuần tiền bạc & tài sản, KHÔNG thưởng y thuật/võ thuật/nấu ăn/lái xe thần sầu và KHÔNG bắt chạy bàn/khởi nghiệp khổ sai.',
  ].join('\n');
}
