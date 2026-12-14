import type {
  MvuDestinyProfile,
  MvuInventoryItem,
  MvuRealWorldSimAssets,
  MvuRealWorldSimAttributes,
  MvuRealWorldSimDynamic,
  MvuRealWorldSimEngine,
  MvuRealWorldSimMessage,
  MvuRealWorldSimMeta,
  MvuRealWorldSimMoment,
  MvuRealWorldSimNewsItem,
  MvuRealWorldSimNpc,
  MvuRealWorldSimPlayer,
  MvuRealWorldSimSkill,
  MvuRealWorldSimTransaction,
  MvuRelationItem,
  MvuSnapshot,
  RealWorldSimPalette,
  RealWorldSimProfile,
} from '../types/ark';
import {
  DEFAULT_REAL_WORLD_SIM_PROFILE,
  REAL_WORLD_SIM_LIFE_STATUS_OPTIONS,
  findRealWorldSimLocationPreset,
  getRealWorldSimWritingStylePreset,
  inferRealWorldSimCurrencyUnit,
  normalizeRealWorldSimProfile,
} from '../data/realWorldSimBuiltInLorebook';

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const n = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function toFiniteNumber(val: unknown, fallback = 0): number {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const parsed = parseRealWorldSimMoneyAmount(val);
    if (parsed !== null) return parsed;
  }
  return fallback;
}

function cleanStr(val: unknown, fallback = ''): string {
  if (typeof val === 'string') {
    const trimmed = val.trim();
    return trimmed || fallback;
  }
  if (typeof val === 'number' && Number.isFinite(val)) return String(val);
  return fallback;
}

function normalizeKey(s: string): string {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function formatRealWorldSimMoney(
  amount: number,
  currencyUnit = 'VNĐ',
): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  const unit = cleanStr(currencyUnit, 'VNĐ');
  const sign = safeAmount < 0 ? '-' : '';
  const abs = Math.abs(safeAmount);

  if (/^(vnđ|vnd|đ|đồng)$/i.test(unit)) {
    return `${sign}${abs.toLocaleString('vi-VN')} VNĐ`;
  }
  if (/^(usd|\$)$/i.test(unit)) {
    return `${sign}$${abs.toLocaleString('en-US')}`;
  }
  if (/^(¥|cny|rmb|tệ)$/i.test(unit)) {
    return `${sign}¥${abs.toLocaleString('en-US')}`;
  }
  if (/^(₩|krw|won)$/i.test(unit)) {
    return `${sign}₩${abs.toLocaleString('en-US')}`;
  }
  if (/^(jpy|yên)$/i.test(unit)) {
    return `${sign}¥${abs.toLocaleString('en-US')} JPY`;
  }
  if (/^(€|eur)$/i.test(unit)) {
    return `${sign}€${abs.toLocaleString('en-US')}`;
  }
  if (/^(£|gbp)$/i.test(unit)) {
    return `${sign}£${abs.toLocaleString('en-US')}`;
  }
  return `${sign}${abs.toLocaleString('en-US')} ${unit}`;
}

export function parseRealWorldSimMoneyAmount(raw: string): number | null {
  const text = String(raw || '').trim();
  if (!text) return null;
  const neg = /^-|\bâm\b/i.test(text);
  const cleaned = text
    .replace(/vnđ|vnd|usd|eur|gbp|krw|cny|rmb|jpy|đồng|tệ|won|yên|\$|¥|₩|€|£/gi, '')
    .trim();

  // Handle shorthand suffixes: tỷ, triệu, tr, nghìn, k, vạn, m, b
  const unitMatch = /^([+-]?\d+(?:[.,]\d+)?)\s*(tỷ|ty|triệu|trieu|tr|nghìn|nghin|ngàn|ngan|vạn|van|b|m|k)\b/i.exec(
    cleaned,
  );
  if (unitMatch) {
    const base = Number(unitMatch[1].replace(',', '.'));
    if (!Number.isFinite(base)) return null;
    const u = unitMatch[2].toLowerCase();
    let mult = 1;
    if (u === 'tỷ' || u === 'ty' || u === 'b') mult = 1_000_000_000;
    else if (u === 'triệu' || u === 'trieu' || u === 'tr' || u === 'm') mult = 1_000_000;
    else if (u === 'vạn' || u === 'van') mult = 10_000;
    else if (u === 'nghìn' || u === 'nghin' || u === 'ngàn' || u === 'ngan' || u === 'k') mult = 1_000;
    const val = Math.round(Math.abs(base) * mult);
    return neg ? -val : val;
  }

  // Handle formatted integers like 12.500.000 or 12,500,000
  const digitsMatch = /[+-]?\d{1,3}(?:[.,]\d{3})+|[+-]?\d+(?:[.,]\d+)?/.exec(cleaned);
  if (!digitsMatch) return null;
  const token = digitsMatch[0];
  let normalized = token;
  if (/^[+-]?\d{1,3}(?:\.\d{3})+$/.test(token)) {
    normalized = token.replace(/\./g, '');
  } else if (/^[+-]?\d{1,3}(?:,\d{3})+$/.test(token)) {
    normalized = token.replace(/,/g, '');
  } else {
    normalized = token.replace(/,/g, '');
  }
  const n = Number(normalized);
  if (!Number.isFinite(n)) return null;
  return neg ? -Math.abs(Math.round(n)) : Math.round(n);
}

function getWeekdayVi(year: number, month: number, day: number): string {
  try {
    const dt = new Date(year, Math.max(0, month - 1), Math.max(1, day));
    const idx = dt.getDay();
    if (idx === 0) return 'Chủ nhật';
    return `Thứ ${idx + 1}`;
  } catch {
    return 'Thứ 2';
  }
}

export function createDefaultRealWorldSimMeta(
  rawProfile?: Partial<RealWorldSimProfile> | null,
  startClockLabel?: string,
  mcName?: string,
  mcGender?: string,
  mcAge?: number | string,
): MvuRealWorldSimMeta {
  const profile = normalizeRealWorldSimProfile(rawProfile || DEFAULT_REAL_WORLD_SIM_PROFILE);
  const stylePreset = getRealWorldSimWritingStylePreset(profile.writingStyle);
  const locPreset = findRealWorldSimLocationPreset(profile.country, profile.city);
  const statusPreset =
    REAL_WORLD_SIM_LIFE_STATUS_OPTIONS.find((s) => s.label === profile.lifeStatus) ||
    REAL_WORLD_SIM_LIFE_STATUS_OPTIONS[1];
  const currencyUnit = inferRealWorldSimCurrencyUnit(
    profile.country,
    profile.city,
    profile.currencyUnit || locPreset.currencyUnit,
  );

  const cashBalance = Math.round(locPreset.baseCash * statusPreset.cashMultiplier);
  const deposit = Math.round(locPreset.baseDeposit * statusPreset.cashMultiplier);
  const incomeMonthly = Math.round(locPreset.baseMonthlyIncome * statusPreset.incomeMultiplier);
  const expenseFixed = Math.round(locPreset.baseFixedExpense * statusPreset.expenseMultiplier);

  const parsedAge = Number(mcAge);
  const age = Number.isFinite(parsedAge) && parsedAge >= 12 && parsedAge <= 95 ? Math.trunc(parsedAge) : 23;

  const weekday = getWeekdayVi(profile.eraYear, 3, 16);
  const defaultDatetime =
    cleanStr(startClockLabel) || `${profile.eraYear}-03-16 ${weekday} 08:30`;

  const hasWorldMod = Boolean(profile.worldMod && profile.worldMod.trim());

  const starterNews: MvuRealWorldSimNewsItem[] = [
    {
      id: 'news_local_1',
      scope: 'local',
      headline: `Giao thông giờ cao điểm tại ${profile.city} tăng nhẹ đầu tuần, nhiều tuyến trục chính thi công chỉnh trang`,
      source: `Báo địa phương ${profile.city}`,
      reliabilityLevel: 3,
      summary: 'Người dân di chuyển buổi sáng được khuyến cáo chủ động trừ hao 15–20 phút.',
      time: '07:45',
    },
    {
      id: 'news_local_2',
      scope: 'local',
      headline: `Giá thuê nhà và chi phí sinh hoạt tại ${profile.district || profile.city} giữ mức ổn định nhẹ sau quý đầu năm`,
      source: 'Bản tin Đô thị',
      reliabilityLevel: 3,
      summary: 'Phân khúc căn hộ studio và phòng trọ gần khu văn phòng vẫn có tỷ lệ lấp đầy cao.',
      time: '08:10',
    },
    {
      id: 'news_world_1',
      scope: 'world',
      headline: 'Nhóm cổ phiếu công nghệ & AI toàn cầu (NVIDIA, Microsoft, Apple) biến động thận trọng trước tuần báo cáo kinh tế',
      source: 'Bloomberg / Reuters',
      reliabilityLevel: 3,
      summary: 'Giới đầu tư Phố Wall và Châu Á theo dõi sát tín hiệu lãi suất cùng chi tiêu hạ tầng dữ liệu.',
      time: '06:30',
    },
    {
      id: 'news_world_2',
      scope: 'world',
      headline: 'Cuộc đua vô địch Premier League và Champions League bước vào giai đoạn tăng tốc nước rút',
      source: 'The Athletic',
      reliabilityLevel: 3,
      summary: 'Arsenal, Man City, Real Madrid và Bayern Munich đều chuẩn bị cho lịch thi đấu dày đặc.',
      time: '07:05',
    },
  ];

  const starterSkills: MvuRealWorldSimSkill[] = [
    { name: 'Giao tiếp & Quan sát xã hội', level: 2, note: 'Đọc thái độ và nhịp trò chuyện đời thường' },
    { name: 'Quản lý công việc / Chuyên môn', level: statusPreset.label === 'Học sinh / Sinh viên' ? 1 : 2, note: profile.profession },
    { name: 'Tự chăm sóc & Nấu ăn cơ bản', level: 1, note: 'Tự xoay xở sinh hoạt hằng ngày' },
  ];

  const starterInventory = [
    'Điện thoại thông minh',
    'Ví tiền & Thẻ ngân hàng',
    'Chìa khóa nhà',
    'Tai nghe',
  ];

  return {
    engine: {
      datetime: defaultDatetime,
      location: profile.housing || 'Căn hộ thuê',
      district: profile.district || locPreset.district,
      city: profile.city,
      country: profile.country,
      era: `Năm ${profile.eraYear}`,
      writingStyle: stylePreset.id,
      writingStyleLabel: stylePreset.label,
      r18Enabled: profile.r18Enabled,
      worldRules: hasWorldMod
        ? `Bàn tay vàng: ${profile.worldMod}`
        : 'Thuần hiện thực 100%',
    },
    player: {
      name: cleanStr(mcName, 'Nhân vật chính'),
      gender: cleanStr(mcGender, 'Nam'),
      age,
      profession: profile.profession,
      lifeStatus: profile.lifeStatus,
      housing: profile.housing || 'Phòng thuê',
      attributes: {
        str: 10,
        agi: 10,
        con: 10,
        int: 12,
        per: 11,
        cha: 11,
      },
      dynamic: {
        hp: 95,
        energy: 86,
        stress: 24,
        lust: 12,
        mood: 'Bình tĩnh · Tập trung',
      },
      palette: { ...profile.palette },
      skills: starterSkills,
      traits: [
        profile.palette.mainColor.split('·')[0]?.trim() || 'Thực tế',
        hasWorldMod ? 'Mang quy tắc đặc biệt' : 'Người bình thường đời thực',
      ],
      inventory: starterInventory,
    },
    assets: {
      cashBalance,
      currencyUnit,
      deposit,
      invest: 0,
      debt: 0,
      incomeMonthly,
      expenseFixed,
      house: profile.housing || 'Nhà thuê',
      car: 'Chưa có xe riêng / Phương tiện công cộng',
      transactions: [
        {
          id: 'tx_init_1',
          date: defaultDatetime.slice(0, 10),
          label: 'Số dư khởi đầu đầu tháng',
          amount: cashBalance,
          category: 'Khởi tạo',
        },
      ],
    },
    npcs: [],
    phone: {
      messages: [
        {
          id: 'msg_init_1',
          sender: 'Chủ nhà / Ban quản lý',
          channel: 'Tin nhắn',
          time: '08:00',
          content: `Nhắc nhẹ lịch kiểm tra điện nước định kỳ cuối tuần này tại ${profile.district || profile.city}.`,
          unread: true,
        },
      ],
      moments: [],
      news: starterNews,
    },
  };
}

function sanitizeAttributes(raw: unknown, fallback?: MvuRealWorldSimAttributes): MvuRealWorldSimAttributes {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const fb = fallback || { str: 10, agi: 10, con: 10, int: 11, per: 11, cha: 10 };
  return {
    str: clampInt(obj.str ?? obj.STR, 1, 20, fb.str),
    agi: clampInt(obj.agi ?? obj.AGI, 1, 20, fb.agi),
    con: clampInt(obj.con ?? obj.CON, 1, 20, fb.con),
    int: clampInt(obj.int ?? obj.INT, 1, 20, fb.int),
    per: clampInt(obj.per ?? obj.PER, 1, 20, fb.per),
    cha: clampInt(obj.cha ?? obj.CHA, 1, 20, fb.cha),
  };
}

function sanitizeDynamic(raw: unknown, fallback?: MvuRealWorldSimDynamic): MvuRealWorldSimDynamic {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const fb = fallback || { hp: 95, energy: 85, stress: 25, lust: 10, mood: 'Bình tĩnh' };
  return {
    hp: clampInt(obj.hp ?? obj.HP ?? obj.sinhLuc, 0, 100, fb.hp),
    energy: clampInt(obj.energy ?? obj.tinhLuc ?? obj.stamina, 0, 100, fb.energy),
    stress: clampInt(obj.stress ?? obj.apLuc, 0, 100, fb.stress),
    lust: clampInt(obj.lust ?? obj.ducVong, 0, 100, fb.lust),
    mood: cleanStr(obj.mood ?? obj.tamTrang, fb.mood),
  };
}

function sanitizePalette(raw: unknown, fallback?: RealWorldSimPalette): RealWorldSimPalette {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const fb = fallback || DEFAULT_REAL_WORLD_SIM_PROFILE.palette;
  const mainColor = cleanStr(obj.mainColor ?? obj.main ?? obj.mauChinh, fb.mainColor);
  const subColor = cleanStr(obj.subColor ?? obj.sub ?? obj.mauPhu, fb.subColor);
  const shadowColor = cleanStr(obj.shadowColor ?? obj.shadow ?? obj.mauBongToi, fb.shadowColor);
  const desire = cleanStr(obj.desire ?? obj.ducVong, fb.desire);
  const fear = cleanStr(obj.fear ?? obj.noiSo, fb.fear);
  const coreContradiction = cleanStr(
    obj.coreContradiction ?? obj.contradiction ?? obj.mauThuan,
    fb.coreContradiction || '',
  );
  return {
    mainColor,
    subColor,
    shadowColor,
    desire,
    fear,
    ...(coreContradiction ? { coreContradiction } : {}),
  };
}

function sanitizeSkills(raw: unknown): MvuRealWorldSimSkill[] {
  if (!Array.isArray(raw)) return [];
  const out: MvuRealWorldSimSkill[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (typeof item === 'string') {
      const name = item.trim();
      if (!name) continue;
      const key = normalizeKey(name);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ name, level: 1 });
      continue;
    }
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const name = cleanStr(obj.name ?? obj.skill ?? obj.ten);
    if (!name) continue;
    const key = normalizeKey(name);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      name,
      level: clampInt(obj.level ?? obj.lv ?? obj.cap, 0, 5, 1),
      ...(cleanStr(obj.note ?? obj.desc) ? { note: cleanStr(obj.note ?? obj.desc) } : {}),
    });
  }
  return out.slice(0, 18);
}

function sanitizeTransactions(raw: unknown): MvuRealWorldSimTransaction[] {
  if (!Array.isArray(raw)) return [];
  const out: MvuRealWorldSimTransaction[] = [];
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const label = cleanStr(obj.label ?? obj.note ?? obj.desc ?? obj.title);
    if (!label) continue;
    const amount = toFiniteNumber(obj.amount ?? obj.delta ?? obj.value, 0);
    out.push({
      id: cleanStr(obj.id, `tx_${i}_${normalizeKey(label).slice(0, 12)}`),
      ...(cleanStr(obj.date ?? obj.time) ? { date: cleanStr(obj.date ?? obj.time) } : {}),
      label,
      amount: Math.round(amount),
      ...(cleanStr(obj.category ?? obj.type) ? { category: cleanStr(obj.category ?? obj.type) } : {}),
    });
  }
  return out.slice(0, 24);
}

function sanitizeNpcs(raw: unknown): MvuRealWorldSimNpc[] {
  if (!Array.isArray(raw)) return [];
  const out: MvuRealWorldSimNpc[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const name = cleanStr(obj.name ?? obj.ten);
    if (!name) continue;
    const key = normalizeKey(name);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      id: cleanStr(obj.id, `npc_${key.replace(/\s+/g, '_') || i}`),
      name,
      ...(cleanStr(obj.gender ?? obj.gioiTinh) ? { gender: cleanStr(obj.gender ?? obj.gioiTinh) } : {}),
      ...(cleanStr(obj.ageRange ?? obj.age ?? obj.doTuoi)
        ? { ageRange: cleanStr(obj.ageRange ?? obj.age ?? obj.doTuoi) }
        : {}),
      relationType: cleanStr(obj.relationType ?? obj.relation ?? obj.role ?? obj.quanHe, 'Người quen'),
      statusImpression: cleanStr(
        obj.statusImpression ?? obj.impression ?? obj.attitude ?? obj.anTuong,
        'Bình thường',
      ),
      currentActivity: cleanStr(
        obj.currentActivity ?? obj.schedule ?? obj.activity ?? obj.lichTrinh,
        'Sinh hoạt theo lịch trình riêng',
      ),
      affection: clampInt(obj.affection ?? obj.affinity ?? obj.thienCam, -100, 100, 10),
      trust: clampInt(obj.trust ?? obj.tinTuong, -100, 100, 10),
      attraction: clampInt(obj.attraction ?? obj.hapDan, 0, 100, 5),
      ...(cleanStr(obj.paletteHint ?? obj.palette)
        ? { paletteHint: cleanStr(obj.paletteHint ?? obj.palette) }
        : {}),
      ...(cleanStr(obj.lastContact) ? { lastContact: cleanStr(obj.lastContact) } : {}),
    });
  }
  return out.slice(0, 24);
}

function sanitizeMessages(raw: unknown): MvuRealWorldSimMessage[] {
  if (!Array.isArray(raw)) return [];
  const out: MvuRealWorldSimMessage[] = [];
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const sender = cleanStr(obj.sender ?? obj.from ?? obj.name);
    const content = cleanStr(obj.content ?? obj.text ?? obj.message);
    if (!sender || !content) continue;
    out.push({
      id: cleanStr(obj.id, `msg_${i}_${normalizeKey(sender).slice(0, 10)}`),
      sender,
      ...(cleanStr(obj.channel ?? obj.app) ? { channel: cleanStr(obj.channel ?? obj.app) } : {}),
      time: cleanStr(obj.time ?? obj.date, 'Vừa xong'),
      content,
      unread: Boolean(obj.unread),
    });
  }
  return out.slice(0, 25);
}

function sanitizeMoments(raw: unknown): MvuRealWorldSimMoment[] {
  if (!Array.isArray(raw)) return [];
  const out: MvuRealWorldSimMoment[] = [];
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const author = cleanStr(obj.author ?? obj.name ?? obj.user);
    const content = cleanStr(obj.content ?? obj.text ?? obj.caption);
    if (!author || !content) continue;
    const likesNum = Number(obj.likes);
    out.push({
      id: cleanStr(obj.id, `mom_${i}_${normalizeKey(author).slice(0, 10)}`),
      author,
      ...(cleanStr(obj.platform ?? obj.app) ? { platform: cleanStr(obj.platform ?? obj.app) } : {}),
      time: cleanStr(obj.time, 'Gần đây'),
      content,
      ...(Number.isFinite(likesNum) ? { likes: Math.max(0, Math.round(likesNum)) } : {}),
      ...(cleanStr(obj.commentHint ?? obj.comment)
        ? { commentHint: cleanStr(obj.commentHint ?? obj.comment) }
        : {}),
    });
  }
  return out.slice(0, 20);
}

function enforceNewsCap(items: MvuRealWorldSimNewsItem[]): MvuRealWorldSimNewsItem[] {
  const local: MvuRealWorldSimNewsItem[] = [];
  const world: MvuRealWorldSimNewsItem[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    const key = normalizeKey(item.headline);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    if (item.scope === 'world') {
      if (world.length < 3) world.push(item);
    } else {
      if (local.length < 5) local.push(item);
    }
  }
  return [...local, ...world];
}

function sanitizeNews(raw: unknown): MvuRealWorldSimNewsItem[] {
  if (!Array.isArray(raw)) return [];
  const out: MvuRealWorldSimNewsItem[] = [];
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (typeof item === 'string') {
      const headline = item.trim();
      if (!headline) continue;
      const isWorld = /thế\s*giới|quốc\s*tế|world|phố\s*wall|champions|world\s*cup|esports|cktg/i.test(headline);
      out.push({
        id: `news_${i}_${normalizeKey(headline).slice(0, 10)}`,
        scope: isWorld ? 'world' : 'local',
        headline,
        reliabilityLevel: 3,
      });
      continue;
    }
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const headline = cleanStr(obj.headline ?? obj.title ?? obj.text);
    if (!headline) continue;
    const rawScope = cleanStr(obj.scope ?? obj.type ?? obj.category).toLowerCase();
    const scope: 'local' | 'world' =
      rawScope === 'world' || /thế\s*giới|quốc\s*tế|global|world/i.test(rawScope)
        ? 'world'
        : 'local';
    out.push({
      id: cleanStr(obj.id, `news_${scope}_${i}_${normalizeKey(headline).slice(0, 10)}`),
      scope,
      headline,
      ...(cleanStr(obj.source ?? obj.nguon) ? { source: cleanStr(obj.source ?? obj.nguon) } : {}),
      reliabilityLevel: clampInt(obj.reliabilityLevel ?? obj.trustLevel ?? obj.level, 1, 8, 3),
      ...(cleanStr(obj.summary ?? obj.desc) ? { summary: cleanStr(obj.summary ?? obj.desc) } : {}),
      ...(cleanStr(obj.time) ? { time: cleanStr(obj.time) } : {}),
    });
  }
  return enforceNewsCap(out);
}

export function sanitizeMvuRealWorldSimMeta(
  raw: Record<string, unknown>,
  fallback?: MvuRealWorldSimMeta | null,
): MvuRealWorldSimMeta {
  const base = fallback || createDefaultRealWorldSimMeta();
  const rawEngine =
    raw.engine && typeof raw.engine === 'object'
      ? (raw.engine as Record<string, unknown>)
      : {};
  const rawPlayer =
    raw.player && typeof raw.player === 'object'
      ? (raw.player as Record<string, unknown>)
      : {};
  const rawAssets =
    raw.assets && typeof raw.assets === 'object'
      ? (raw.assets as Record<string, unknown>)
      : {};
  const rawPhone =
    raw.phone && typeof raw.phone === 'object'
      ? (raw.phone as Record<string, unknown>)
      : {};

  const stylePreset = getRealWorldSimWritingStylePreset(
    cleanStr(rawEngine.writingStyle ?? rawEngine.writingStyleLabel, base.engine.writingStyle),
  );

  const country = cleanStr(rawEngine.country, base.engine.country);
  const city = cleanStr(rawEngine.city, base.engine.city);
  const currencyUnit = inferRealWorldSimCurrencyUnit(
    country,
    city,
    cleanStr(rawAssets.currencyUnit ?? rawAssets.currency, base.assets.currencyUnit),
  );

  const engine: MvuRealWorldSimEngine = {
    datetime: cleanStr(rawEngine.datetime ?? rawEngine.time ?? raw.datetime, base.engine.datetime),
    location: cleanStr(rawEngine.location ?? raw.location, base.engine.location),
    district: cleanStr(rawEngine.district, base.engine.district),
    city,
    country,
    era: cleanStr(rawEngine.era, base.engine.era),
    writingStyle: stylePreset.id,
    writingStyleLabel: cleanStr(rawEngine.writingStyleLabel, stylePreset.label),
    r18Enabled:
      typeof rawEngine.r18Enabled === 'boolean'
        ? rawEngine.r18Enabled
        : base.engine.r18Enabled,
    worldRules: cleanStr(rawEngine.worldRules ?? rawEngine.worldMod, base.engine.worldRules),
  };

  const traitsRaw = Array.isArray(rawPlayer.traits)
    ? rawPlayer.traits.map((t) => cleanStr(t)).filter(Boolean)
    : base.player.traits;
  const invRaw = Array.isArray(rawPlayer.inventory)
    ? rawPlayer.inventory.map((i) => cleanStr(i)).filter(Boolean)
    : base.player.inventory;

  const player: MvuRealWorldSimPlayer = {
    name: cleanStr(rawPlayer.name, base.player.name),
    gender: cleanStr(rawPlayer.gender, base.player.gender),
    age: clampInt(rawPlayer.age, 10, 110, base.player.age),
    profession: cleanStr(rawPlayer.profession ?? rawPlayer.job, base.player.profession),
    lifeStatus: cleanStr(rawPlayer.lifeStatus, base.player.lifeStatus),
    housing: cleanStr(rawPlayer.housing ?? rawAssets.house, base.player.housing),
    attributes: sanitizeAttributes(rawPlayer.attributes, base.player.attributes),
    dynamic: sanitizeDynamic(rawPlayer.dynamic, base.player.dynamic),
    palette: sanitizePalette(rawPlayer.palette, base.player.palette),
    skills: Array.isArray(rawPlayer.skills)
      ? sanitizeSkills(rawPlayer.skills)
      : base.player.skills,
    traits: Array.from(new Set(traitsRaw)).slice(0, 12),
    inventory: Array.from(new Set(invRaw)).slice(0, 24),
  };

  const assets: MvuRealWorldSimAssets = {
    cashBalance: Math.round(
      toFiniteNumber(rawAssets.cashBalance ?? rawAssets.cash, base.assets.cashBalance),
    ),
    currencyUnit,
    deposit: Math.round(toFiniteNumber(rawAssets.deposit, base.assets.deposit)),
    invest: Math.round(toFiniteNumber(rawAssets.invest, base.assets.invest)),
    debt: Math.max(0, Math.round(toFiniteNumber(rawAssets.debt, base.assets.debt))),
    incomeMonthly: Math.max(
      0,
      Math.round(toFiniteNumber(rawAssets.incomeMonthly, base.assets.incomeMonthly)),
    ),
    expenseFixed: Math.max(
      0,
      Math.round(toFiniteNumber(rawAssets.expenseFixed, base.assets.expenseFixed)),
    ),
    house: cleanStr(rawAssets.house, base.assets.house),
    car: cleanStr(rawAssets.car, base.assets.car),
    transactions: Array.isArray(rawAssets.transactions)
      ? sanitizeTransactions(rawAssets.transactions)
      : base.assets.transactions,
  };

  const npcs = Array.isArray(raw.npcs) ? sanitizeNpcs(raw.npcs) : base.npcs;
  const phone = {
    messages: Array.isArray(rawPhone.messages)
      ? sanitizeMessages(rawPhone.messages)
      : base.phone.messages,
    moments: Array.isArray(rawPhone.moments)
      ? sanitizeMoments(rawPhone.moments)
      : base.phone.moments,
    news: Array.isArray(rawPhone.news)
      ? sanitizeNews(rawPhone.news)
      : base.phone.news,
  };

  return {
    engine,
    player,
    assets,
    npcs,
    phone,
  };
}

export function mergeMvuRealWorldSimMeta(
  prev?: MvuRealWorldSimMeta | null,
  incoming?: MvuRealWorldSimMeta | null,
): MvuRealWorldSimMeta | undefined {
  if (!prev && !incoming) return undefined;
  if (!prev) return incoming || undefined;
  if (!incoming) return prev;

  // Merge skills (incoming updates level/note, keep prior skills)
  const skillMap = new Map<string, MvuRealWorldSimSkill>();
  for (const s of prev.player.skills || []) {
    skillMap.set(normalizeKey(s.name), s);
  }
  for (const s of incoming.player.skills || []) {
    const k = normalizeKey(s.name);
    const old = skillMap.get(k);
    skillMap.set(k, {
      name: s.name,
      level: Math.max(old?.level ?? 0, s.level),
      ...(s.note || old?.note ? { note: s.note || old?.note } : {}),
    });
  }

  // Merge transactions (newest first, deduped by date+label+amount)
  const txSeen = new Set<string>();
  const mergedTx: MvuRealWorldSimTransaction[] = [];
  for (const tx of [...(incoming.assets.transactions || []), ...(prev.assets.transactions || [])]) {
    const k = `${tx.date || ''}|${normalizeKey(tx.label)}|${tx.amount}`;
    if (txSeen.has(k)) continue;
    txSeen.add(k);
    mergedTx.push(tx);
  }

  // Merge NPCs (preserve prior NPCs, update incoming fields)
  const npcMap = new Map<string, MvuRealWorldSimNpc>();
  for (const n of prev.npcs || []) {
    npcMap.set(normalizeKey(n.name), n);
  }
  for (const n of incoming.npcs || []) {
    const k = normalizeKey(n.name);
    const old = npcMap.get(k);
    npcMap.set(k, {
      ...(old || {}),
      ...n,
      id: n.id || old?.id || `npc_${k.replace(/\s+/g, '_')}`,
      gender: n.gender || old?.gender,
      ageRange: n.ageRange || old?.ageRange,
      paletteHint: n.paletteHint || old?.paletteHint,
      lastContact: n.lastContact || old?.lastContact,
    });
  }

  // Merge Messages (newest first, deduped by sender+content)
  const msgSeen = new Set<string>();
  const mergedMessages: MvuRealWorldSimMessage[] = [];
  for (const m of [...(incoming.phone.messages || []), ...(prev.phone.messages || [])]) {
    const k = `${normalizeKey(m.sender)}|${normalizeKey(m.content).slice(0, 48)}`;
    if (msgSeen.has(k)) continue;
    msgSeen.add(k);
    mergedMessages.push(m);
  }

  // Merge Moments
  const momSeen = new Set<string>();
  const mergedMoments: MvuRealWorldSimMoment[] = [];
  for (const m of [...(incoming.phone.moments || []), ...(prev.phone.moments || [])]) {
    const k = `${normalizeKey(m.author)}|${normalizeKey(m.content).slice(0, 48)}`;
    if (momSeen.has(k)) continue;
    momSeen.add(k);
    mergedMoments.push(m);
  }

  // Merge News (incoming prioritized, enforce max 5 local + 3 world)
  const mergedNews = enforceNewsCap([
    ...(incoming.phone.news || []),
    ...(prev.phone.news || []),
  ]);

  return {
    engine: {
      ...prev.engine,
      ...incoming.engine,
      datetime: incoming.engine.datetime || prev.engine.datetime,
      location: incoming.engine.location || prev.engine.location,
      district: incoming.engine.district || prev.engine.district,
      city: incoming.engine.city || prev.engine.city,
      country: incoming.engine.country || prev.engine.country,
      era: incoming.engine.era || prev.engine.era,
      worldRules: incoming.engine.worldRules || prev.engine.worldRules,
    },
    player: {
      ...prev.player,
      ...incoming.player,
      name: incoming.player.name || prev.player.name,
      profession: incoming.player.profession || prev.player.profession,
      housing: incoming.player.housing || prev.player.housing,
      attributes: {
        ...prev.player.attributes,
        ...incoming.player.attributes,
      },
      dynamic: {
        ...prev.player.dynamic,
        ...incoming.player.dynamic,
      },
      palette: {
        ...prev.player.palette,
        ...incoming.player.palette,
      },
      skills: Array.from(skillMap.values()).slice(0, 18),
      traits:
        incoming.player.traits && incoming.player.traits.length > 0
          ? incoming.player.traits
          : prev.player.traits,
      inventory:
        incoming.player.inventory && incoming.player.inventory.length > 0
          ? incoming.player.inventory
          : prev.player.inventory,
    },
    assets: {
      ...prev.assets,
      ...incoming.assets,
      currencyUnit: incoming.assets.currencyUnit || prev.assets.currencyUnit,
      house: incoming.assets.house || prev.assets.house,
      car: incoming.assets.car || prev.assets.car,
      transactions: mergedTx.slice(0, 24),
    },
    npcs: Array.from(npcMap.values()).slice(0, 24),
    phone: {
      messages: mergedMessages.slice(0, 25),
      moments: mergedMoments.slice(0, 20),
      news: mergedNews,
    },
  };
}

export function parseRealWorldSimHudFromText(
  text: string,
  fallbackMeta?: MvuRealWorldSimMeta | null,
  profile?: Partial<RealWorldSimProfile> | null,
): MvuRealWorldSimMeta | undefined {
  const source = String(text || '');
  const headerRe =
    /🌐?\s*\[REAL\s*WORLD\s*SIM(?:\s*[·|]\s*HỒ\s*SƠ\s*THẾ\s*GIỚI\s*THỰC)?\s*HUD\]/i;
  const headerMatch = headerRe.exec(source);
  if (!headerMatch) return undefined;

  const hudSlice = source
    .slice(headerMatch.index)
    .split(/<mvu_state\b|<lk_choices\b/i)[0]
    .slice(0, 3200);

  const base =
    fallbackMeta ||
    createDefaultRealWorldSimMeta(profile || DEFAULT_REAL_WORLD_SIM_PROFILE);

  const next: MvuRealWorldSimMeta = {
    engine: { ...base.engine },
    player: {
      ...base.player,
      attributes: { ...base.player.attributes },
      dynamic: { ...base.player.dynamic },
      palette: { ...base.player.palette },
      skills: [...base.player.skills],
      traits: [...base.player.traits],
      inventory: [...base.player.inventory],
    },
    assets: {
      ...base.assets,
      transactions: [...base.assets.transactions],
    },
    npcs: base.npcs.map((n) => ({ ...n })),
    phone: {
      messages: [...base.phone.messages],
      moments: [...base.phone.moments],
      news: [...base.phone.news],
    },
  };

  // Line 1: 📅 Thời gian: [...] | 📍 Vị trí: [...]
  const timeLocMatch = /📅\s*Thời\s*gian\s*:\s*([^|\n]+?)(?:\s*\|\s*📍\s*Vị\s*trí\s*:\s*([^\n]+))?$/im.exec(
    hudSlice,
  );
  if (timeLocMatch) {
    if (timeLocMatch[1]?.trim()) {
      next.engine.datetime = timeLocMatch[1].trim();
    }
    if (timeLocMatch[2]?.trim()) {
      const locParts = timeLocMatch[2].trim().split(/[·•]/).map((s) => s.trim()).filter(Boolean);
      if (locParts.length >= 2) {
        next.engine.location = locParts[0];
        const tail = locParts.slice(1).join(' · ');
        const slashParts = tail.split('/').map((s) => s.trim()).filter(Boolean);
        if (slashParts.length >= 2) {
          next.engine.district = slashParts[0];
          next.engine.city = slashParts[1];
        } else {
          next.engine.district = tail;
        }
      } else {
        next.engine.location = timeLocMatch[2].trim();
      }
    }
  }

  // Line 2: 🎭 Văn phong: [...] | ⚖️ Quy tắc thế giới: [...]
  const styleRuleMatch = /🎭\s*Văn\s*phong\s*:\s*([^|\n]+?)(?:\s*\|\s*⚖️?\s*Quy\s*tắc\s*thế\s*giới\s*:\s*([^\n]+))?$/im.exec(
    hudSlice,
  );
  if (styleRuleMatch) {
    if (styleRuleMatch[1]?.trim()) {
      const preset = getRealWorldSimWritingStylePreset(styleRuleMatch[1].trim());
      next.engine.writingStyle = preset.id;
      next.engine.writingStyleLabel = styleRuleMatch[1].trim();
    }
    if (styleRuleMatch[2]?.trim()) {
      next.engine.worldRules = styleRuleMatch[2].trim();
    }
  }

  // Line 3: 👤 Nhân vật: [Tên · Tuổi · Nghề nghiệp] | 🎨 Bảng màu: [Chính] / [Phụ] / [Bóng tối]
  const playerPaletteMatch = /👤\s*Nhân\s*vật\s*:\s*([^|\n]+?)(?:\s*\|\s*🎨\s*Bảng\s*màu\s*:\s*([^\n]+))?$/im.exec(
    hudSlice,
  );
  if (playerPaletteMatch) {
    if (playerPaletteMatch[1]?.trim()) {
      const parts = playerPaletteMatch[1]
        .trim()
        .split(/[·•]/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (parts[0]) next.player.name = parts[0];
      for (const p of parts.slice(1)) {
        const ageM = /(\d{2})\s*tuổi/i.exec(p) || /^(\d{2})$/.exec(p);
        if (ageM) {
          next.player.age = clampInt(ageM[1], 10, 110, next.player.age);
        } else {
          next.player.profession = p;
        }
      }
    }
    if (playerPaletteMatch[2]?.trim()) {
      const colors = playerPaletteMatch[2]
        .trim()
        .split('/')
        .map((s) => s.trim())
        .filter(Boolean);
      if (colors[0]) next.player.palette.mainColor = colors[0];
      if (colors[1]) next.player.palette.subColor = colors[1];
      if (colors[2]) next.player.palette.shadowColor = colors[2];
    }
  }

  // Line 4: ❤️ Trạng thái: Sinh lực [xx]/100 · Tinh lực [xx]/100 · Áp lực [xx]/100 · Tâm trạng: [...]
  const statusLine = /❤️?\s*Trạng\s*thái\s*:\s*([^\n]+)/i.exec(hudSlice)?.[1];
  if (statusLine) {
    const hpM = /Sinh\s*lực\s*[:\s]*(\d+)/i.exec(statusLine);
    const enM = /Tinh\s*lực\s*[:\s]*(\d+)/i.exec(statusLine);
    const stM = /Áp\s*lực\s*[:\s]*(\d+)/i.exec(statusLine);
    const moodM = /Tâm\s*trạng\s*:\s*([^\n]+)/i.exec(statusLine);
    if (hpM) next.player.dynamic.hp = clampInt(hpM[1], 0, 100, next.player.dynamic.hp);
    if (enM) next.player.dynamic.energy = clampInt(enM[1], 0, 100, next.player.dynamic.energy);
    if (stM) next.player.dynamic.stress = clampInt(stM[1], 0, 100, next.player.dynamic.stress);
    if (moodM?.[1]?.trim()) next.player.dynamic.mood = moodM[1].trim();
  }

  // Line 5: 📊 Chỉ số (1–20): STR [x] · AGI [x] · INT [x] · CON [x] · PER [x] · CHA [x]
  const statsLine = /📊\s*Chỉ\s*số[^:\n]*:\s*([^\n]+)/i.exec(hudSlice)?.[1];
  if (statsLine) {
    const pullStat = (label: string, fb: number) => {
      const m = new RegExp(`\\b${label}\\b\\s*[:=]?\\s*(\\d+)`, 'i').exec(statsLine);
      return m ? clampInt(m[1], 1, 20, fb) : fb;
    };
    next.player.attributes = {
      str: pullStat('STR', next.player.attributes.str),
      agi: pullStat('AGI', next.player.attributes.agi),
      int: pullStat('INT', next.player.attributes.int),
      con: pullStat('CON', next.player.attributes.con),
      per: pullStat('PER', next.player.attributes.per),
      cha: pullStat('CHA', next.player.attributes.cha),
    };
  }

  // Line 6: 💵 Tài chính: Tiền mặt [...] · Tiết kiệm [...] · Nợ [...] (Thu/Chi tháng: +[x] / -[x])
  const finLine = /💵\s*Tài\s*chính\s*:\s*([^\n]+)/i.exec(hudSlice)?.[1];
  if (finLine) {
    const cashM = /Tiền\s*mặt\s*[:\s]*([^·|\n(]+)/i.exec(finLine);
    const depM = /Tiết\s*kiệm\s*[:\s]*([^·|\n(]+)/i.exec(finLine);
    const debtM = /Nợ\s*[:\s]*([^·|\n(]+)/i.exec(finLine);
    const flowM = /Thu\s*\/\s*Chi[^:\n]*:\s*\+?\s*([^/\n)]+)\s*\/\s*-?\s*([^\n)]+)/i.exec(finLine);

    if (cashM?.[1]) {
      const amt = parseRealWorldSimMoneyAmount(cashM[1]);
      if (amt !== null) next.assets.cashBalance = amt;
      if (/vnđ|vnd/i.test(cashM[1])) next.assets.currencyUnit = 'VNĐ';
      else if (/\$|usd/i.test(cashM[1])) next.assets.currencyUnit = 'USD';
      else if (/₩|krw/i.test(cashM[1])) next.assets.currencyUnit = '₩';
      else if (/jpy/i.test(cashM[1])) next.assets.currencyUnit = 'JPY';
      else if (/¥|cny|rmb/i.test(cashM[1])) next.assets.currencyUnit = '¥';
      else if (/€|eur/i.test(cashM[1])) next.assets.currencyUnit = '€';
      else if (/£|gbp/i.test(cashM[1])) next.assets.currencyUnit = '£';
    }
    if (depM?.[1]) {
      const amt = parseRealWorldSimMoneyAmount(depM[1]);
      if (amt !== null) next.assets.deposit = Math.max(0, amt);
    }
    if (debtM?.[1]) {
      const amt = parseRealWorldSimMoneyAmount(debtM[1]);
      if (amt !== null) next.assets.debt = Math.max(0, amt);
    }
    if (flowM) {
      const inc = parseRealWorldSimMoneyAmount(flowM[1]);
      const exp = parseRealWorldSimMoneyAmount(flowM[2]);
      if (inc !== null) next.assets.incomeMonthly = Math.max(0, Math.abs(inc));
      if (exp !== null) next.assets.expenseFixed = Math.max(0, Math.abs(exp));
    }
  }

  // Line 7: 🎒 Tài sản & Hành trang: [...]
  const invLine = /🎒\s*Tài\s*sản\s*&\s*Hành\s*trang\s*:\s*([^\n]+)/i.exec(hudSlice)?.[1];
  if (invLine?.trim()) {
    const items = invLine
      .split(/[,;·]/)
      .map((s) => s.trim())
      .filter((s) => s && !/^chưa\s*có$/i.test(s));
    if (items.length > 0) {
      next.player.inventory = Array.from(new Set(items)).slice(0, 24);
    }
  }

  // Line 8: 👥 Nhân vật liên quan & Lịch trình: [...]
  const npcLine = /👥\s*Nhân\s*vật\s*liên\s*quan[^:\n]*:\s*([^\n]+)/i.exec(hudSlice)?.[1];
  if (npcLine?.trim() && !/^(chưa\s*có|không\s*có|trống)/i.test(npcLine.trim())) {
    const entries = npcLine
      .split(/[;|]/)
      .map((s) => s.trim())
      .filter(Boolean);
    const existingMap = new Map(next.npcs.map((n) => [normalizeKey(n.name), n]));
    for (const chunk of entries) {
      const parts = chunk.split(/[·—–-]/).map((s) => s.trim()).filter(Boolean);
      const name = parts[0];
      if (!name || name.length > 48) continue;
      const key = normalizeKey(name);
      const prevNpc = existingMap.get(key);
      const relationType = parts[1] || prevNpc?.relationType || 'Người quen';
      const currentActivity =
        parts.slice(2).join(' · ') || prevNpc?.currentActivity || 'Đang sinh hoạt theo lịch riêng';
      existingMap.set(key, {
        id: prevNpc?.id || `npc_${key.replace(/\s+/g, '_')}`,
        name,
        gender: prevNpc?.gender,
        ageRange: prevNpc?.ageRange,
        relationType,
        statusImpression: prevNpc?.statusImpression || 'Bình thường',
        currentActivity,
        affection: prevNpc?.affection ?? 15,
        trust: prevNpc?.trust ?? 15,
        attraction: prevNpc?.attraction ?? 5,
        paletteHint: prevNpc?.paletteHint,
      });
    }
    next.npcs = Array.from(existingMap.values()).slice(0, 24);
  }

  // Line 9: 📱 Tin nhắn & Bảng tin thế giới: [...]
  const phoneLine = /📱\s*Tin\s*nhắn\s*&\s*Bảng\s*tin[^:\n]*:\s*([^\n]+)/i.exec(hudSlice)?.[1];
  if (phoneLine?.trim() && !/^(chưa\s*có|không\s*có)/i.test(phoneLine.trim())) {
    const headline = phoneLine.trim();
    const exists = next.phone.news.some(
      (n) => normalizeKey(n.headline) === normalizeKey(headline),
    );
    if (!exists) {
      const isWorld = /thế\s*giới|quốc\s*tế|world|phố\s*wall|champions|esports|cktg/i.test(headline);
      next.phone.news = enforceNewsCap([
        {
          id: `news_hud_${Date.now()}`,
          scope: isWorld ? 'world' : 'local',
          headline,
          source: isWorld ? 'Tin thế giới' : `Tin ${next.engine.city}`,
          reliabilityLevel: 3,
          time: next.engine.datetime.slice(-5),
        },
        ...next.phone.news,
      ]);
    }
  }

  return next;
}

export function syncRealWorldSimSnapshotFromMeta(
  meta: MvuRealWorldSimMeta,
  baseSnapshot?: MvuSnapshot | null,
  mcName?: string,
): MvuSnapshot {
  const prev = baseSnapshot || ({} as Partial<MvuSnapshot>);
  const resolvedName = cleanStr(meta.player.name || mcName || prev.destiny?.name, 'Nhân vật chính');
  const cashLabel = formatRealWorldSimMoney(meta.assets.cashBalance, meta.assets.currencyUnit);
  const placeLabel = [meta.engine.location, meta.engine.district || meta.engine.city]
    .filter(Boolean)
    .join(' · ');

  const syncedDestiny: MvuDestinyProfile = {
    ...(prev.destiny || {}),
    name: resolvedName,
    title: `${meta.player.profession} (${meta.player.age} tuổi)`,
    realm: `${meta.engine.writingStyleLabel} · ${meta.engine.era}`,
    aptitude: `${meta.player.palette.mainColor} / ${meta.player.palette.subColor}`,
    faction: meta.engine.worldRules,
    location: placeLabel || meta.engine.city,
    fortune: prev.destiny?.fortune || meta.player.dynamic.mood || 'Ổn định',
  };

  const syncedRelations: MvuRelationItem[] = (meta.npcs || []).slice(0, 16).map((npc) => ({
    name: npc.name,
    kind: npc.relationType || 'Người quen',
    realm: npc.currentActivity || '',
    faction: npc.ageRange || '',
    attitude: npc.statusImpression || 'Bình thường',
    affinity: clampInt(Math.round((npc.affection + 100) / 2), 0, 100, 50),
    statusNote: `Đang: ${npc.currentActivity} · Tin tưởng ${npc.trust} · Hấp dẫn ${npc.attraction}`,
  }));

  const syncedInventory: MvuInventoryItem[] = (meta.player.inventory || [])
    .slice(0, 20)
    .map((item) => ({
      name: item,
      category: 'Vật dụng đời thực',
      quantity: '1',
      effect: 'Vật dụng cá nhân',
    }));

  const syncedTechniques = (meta.player.skills || []).slice(0, 14).map((skill) => ({
    name: skill.name,
    category: 'Kỹ năng đời thực',
    mastery: `Cấp ${skill.level}/5`,
    description: skill.note || `Trình độ cấp ${skill.level}/5`,
  }));

  return {
    ...(prev.equipment ? { equipment: prev.equipment } : {}),
    ...(prev.objectives ? { objectives: prev.objectives } : {}),
    ...(prev.rumors ? { rumors: prev.rumors } : {}),
    ...(prev.portraitImage ? { portraitImage: prev.portraitImage } : {}),
    ...(prev.deletedInventoryKeys ? { deletedInventoryKeys: prev.deletedInventoryKeys } : {}),
    ...(prev.deletedRelationKeys ? { deletedRelationKeys: prev.deletedRelationKeys } : {}),
    destiny: syncedDestiny,
    vitals: {
      ...(prev.vitals || {}),
      hp: { current: meta.player.dynamic.hp, max: 100 },
      qi: { current: meta.player.dynamic.energy, max: 100 },
      condition: `${meta.player.dynamic.mood} · Áp lực ${meta.player.dynamic.stress}/100`,
      currency: cashLabel,
      reputation: meta.assets.debt > 0
        ? `Tiết kiệm ${formatRealWorldSimMoney(meta.assets.deposit, meta.assets.currencyUnit)} · Nợ ${formatRealWorldSimMoney(meta.assets.debt, meta.assets.currencyUnit)}`
        : `Tiết kiệm ${formatRealWorldSimMoney(meta.assets.deposit, meta.assets.currencyUnit)}`,
    },
    techniques: syncedTechniques,
    inventory: syncedInventory.length > 0 ? syncedInventory : prev.inventory || [],
    relations: syncedRelations.length > 0 ? syncedRelations : prev.relations || [],
    realWorldSim: {
      ...meta,
      player: {
        ...meta.player,
        name: resolvedName,
      },
    },
  };
}
