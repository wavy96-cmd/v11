import {
  KhacBietVanTuongProfile,
  MvuDifferentLifeMeta,
  MvuKhacBietVanTuongMessage,
  MvuKhacBietVanTuongMeta,
  MvuKhacBietVanTuongNewsItem,
  MvuKhacBietVanTuongNpc,
  MvuKhacBietVanTuongScheduleItem,
  MvuKhacBietVanTuongTransaction,
  MvuSnapshot,
} from '../types/ark';
import {
  getKhacBietPacePreset,
  getKhacBietStagePreset,
  inferCurrencyByCountry,
  normalizeKhacBietVanTuongProfile,
} from '../data/khacBietVanTuongLorebook';

function toCleanString(val: unknown, fallback = ''): string {
  if (typeof val === 'string') {
    const trimmed = val.trim();
    return trimmed || fallback;
  }
  if (typeof val === 'number' && Number.isFinite(val)) return String(val);
  return fallback;
}

function toNumber(val: unknown, fallback = 0): number {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const cleaned = val
      .replace(/[^\d.,-]/g, '')
      .replace(/\.(?=\d{3}(?:\D|$))/g, '')
      .replace(/,(?=\d{3}(?:\D|$))/g, '')
      .replace(',', '.');
    const parsed = Number(cleaned);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function toStringArray(val: unknown, maxLen = 20): string[] {
  if (Array.isArray(val)) {
    const out: string[] = [];
    const seen = new Set<string>();
    for (const item of val) {
      const s = toCleanString(item);
      if (!s) continue;
      const key = s.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(s);
      if (out.length >= maxLen) break;
    }
    return out;
  }
  if (typeof val === 'string') {
    return toStringArray(
      val
        .split(/[·,;|\n]+/)
        .map((s) => s.trim())
        .filter(Boolean),
      maxLen
    );
  }
  return [];
}

function dedupeStrings(prev: string[], next: string[], maxLen = 24): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of [...next, ...prev]) {
    const s = toCleanString(item);
    if (!s) continue;
    const key = s.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(s);
    if (out.length >= maxLen) break;
  }
  return out;
}

export function formatKhacBietMoney(amount: number, currency = 'VNĐ'): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const formatted = safe.toLocaleString('vi-VN');
  const cur = (currency || 'VNĐ').trim();
  if (cur === 'USD') return `$${formatted}`;
  if (cur === 'EUR') return `€${formatted}`;
  if (cur === 'GBP') return `£${formatted}`;
  if (cur === 'JPY') return `¥${formatted}`;
  if (cur === 'CNY') return `${formatted} CNY`;
  if (cur === 'KRW') return `${formatted} KRW`;
  return `${formatted} ${cur}`;
}

export function createDefaultKhacBietVanTuongMeta(
  profile?: Partial<KhacBietVanTuongProfile> | null,
  startClockLabel?: string,
  mcName?: string,
  mcGender?: string
): MvuKhacBietVanTuongMeta {
  const p = normalizeKhacBietVanTuongProfile(profile);
  const stagePreset = getKhacBietStagePreset(p.startingStage);
  const pacePreset = getKhacBietPacePreset(p.lifePace);
  const currency = inferCurrencyByCountry(p.country, p.regionContext);

  const isVnd = currency === 'VNĐ';
  const isKrw = currency === 'KRW';
  const isJpy = currency === 'JPY';
  const mult = isVnd ? 1000 : isKrw ? 100 : isJpy ? 10 : 1;

  const isStudent =
    p.startingStage === 'childhood' ||
    p.startingStage === 'high_school' ||
    p.startingStage === 'university_postgrad' ||
    p.startingStage === 'study_abroad';

  const cash =
    p.startingStage === 'childhood'
      ? 200 * mult
      : isStudent
      ? 1800 * mult
      : p.startingStage === 'midlife_retire'
      ? 15000 * mult
      : 6500 * mult;
  const deposit =
    p.startingStage === 'childhood'
      ? 0
      : isStudent
      ? 3500 * mult
      : p.startingStage === 'midlife_retire'
      ? 280000 * mult
      : 45000 * mult;
  const incomeMonthly =
    p.startingStage === 'childhood'
      ? 0
      : isStudent
      ? 3500 * mult
      : p.startingStage === 'midlife_retire'
      ? 24000 * mult
      : 14000 * mult;
  const expenseFixed =
    p.startingStage === 'childhood'
      ? 0
      : isStudent
      ? 2600 * mult
      : p.startingStage === 'midlife_retire'
      ? 12000 * mult
      : 8200 * mult;

  const birthYear = Math.max(1940, p.eraYear - stagePreset.defaultAge);
  const datetime =
    (startClockLabel || '').trim() || `${p.eraYear}-09-01 Thứ Ba 08:30`;

  return {
    world: {
      datetime,
      country: p.country,
      city: p.city,
      location: p.openingScene
        ? p.openingScene.slice(0, 72)
        : `${stagePreset.defaultHousing} · ${p.city}`,
      weather: 'Nắng nhẹ, gió mát đầu thu',
      era: `Năm ${p.eraYear}`,
      stage: stagePreset.label,
      lifePace: pacePreset.label,
      worldMod: p.worldMod || 'Thuần hiện thực',
      regionContext: p.regionContext,
    },
    player: {
      name: (mcName || '').trim() || 'Nhân vật chính',
      gender: (mcGender || '').trim() || 'Chưa rõ',
      birthDate: `${birthYear}-05-12`,
      age: stagePreset.defaultAge,
      identity: p.identityOrOccupation || stagePreset.defaultIdentity,
      familyBg: p.familyBg || 'Gia đình bình thường, sinh hoạt ổn định',
      housing: stagePreset.defaultHousing,
      education: stagePreset.defaultEducation,
      occupation: p.identityOrOccupation || stagePreset.defaultOccupation,
      health: 'Khỏe mạnh bình thường',
      energy: 'Tỉnh táo, đủ sức sinh hoạt',
      habits: ['Ngủ đúng giờ vừa phải', 'Tự lo sinh hoạt hàng ngày'],
      skills: ['Giao tiếp đời thường', 'Quản lý chi tiêu cơ bản'],
      traits: ['Thực tế', 'Tự chủ'],
      milestones: [`Bắt đầu chặng ${stagePreset.shortLabel} tại ${p.city} (${p.eraYear})`],
    },
    economy: {
      currency,
      cash,
      deposit,
      assets: [stagePreset.defaultHousing],
      debt: 0,
      incomeMonthly,
      expenseFixed,
      transactions: [],
      inventory: ['Điện thoại cá nhân', 'Ví & giấy tờ tùy thân', 'Chìa khóa'],
    },
    social: {
      npcs: [],
      schedule: [],
      messages: [],
      news: [
        {
          date: `${p.eraYear}-09-01`,
          headline: `Nhịp sống đầu tháng 9 tại ${p.city} diễn ra bình thường`,
          scope: 'local',
        },
      ],
    },
  };
}

export function convertLegacyDifferentLifeToKhacBietMeta(
  legacy?: MvuDifferentLifeMeta | null,
  profile?: Partial<KhacBietVanTuongProfile> | null
): MvuKhacBietVanTuongMeta {
  const base = createDefaultKhacBietVanTuongMeta(profile);
  if (!legacy) return base;

  const p = legacy.protagonist;
  const w = legacy.world;
  const f = legacy.finance;
  const n = legacy.network;
  const a = legacy.academics;

  const currency =
    w?.lifeStage === 'Giải trí Hàn'
      ? 'KRW'
      : inferCurrencyByCountry(p?.nationality || base.world.country, base.world.regionContext);

  const npcs: MvuKhacBietVanTuongNpc[] = [];
  if (n?.relationsBook && typeof n.relationsBook === 'object') {
    Object.entries(n.relationsBook).forEach(([name, desc], idx) => {
      const score = n.relationScores?.[name];
      npcs.push({
        id: `legacy_npc_${idx + 1}`,
        name,
        relation: toCleanString(desc, 'Quen biết'),
        occupation: 'Chưa rõ',
        currentLife: 'Đang sinh hoạt theo nhịp riêng',
        contactStatus: 'Có liên lạc',
        trustOrNote: typeof score === 'number' ? `Mức thân thiết: ${score}` : undefined,
      });
    });
  }

  const news: MvuKhacBietVanTuongNewsItem[] = [
    ...(w?.eraNews || []).map((headline) => ({ headline, scope: 'national' as const })),
    ...(w?.socialFocus || []).map((headline) => ({ headline, scope: 'local' as const })),
    ...(w?.industryNews || []).map((headline) => ({ headline, scope: 'industry' as const })),
  ].slice(0, 12);

  const assets = [
    ...Object.entries(f?.realEstate || {}).map(([k, v]) => `${k}: ${v}`),
    ...Object.entries(f?.fixedAssets || {}).map(([k, v]) => `${k}: ${v}`),
  ];

  const inventory = Object.entries(f?.importantItems || {}).map(([k, v]) =>
    v ? `${k} (${v})` : k
  );

  const transactions: MvuKhacBietVanTuongTransaction[] = Object.entries(f?.ledger || {})
    .slice(0, 12)
    .map(([title, val]) => ({
      date: toCleanString(w?.currentTime, base.world.datetime).slice(0, 10),
      title,
      amount: toNumber(val, 0),
    }));

  const education =
    a?.trainingProgram ||
    a?.highSchool?.school ||
    a?.postgrad?.degreeType ||
    p?.studentStatus ||
    base.player.education;

  return {
    world: {
      datetime: toCleanString(w?.currentTime, base.world.datetime),
      country: toCleanString(p?.nationality, base.world.country),
      city: toCleanString(p?.hometown, base.world.city),
      location: toCleanString(w?.currentLocation, base.world.location),
      weather: base.world.weather,
      era: toCleanString(w?.termProgress, base.world.era),
      stage: toCleanString(w?.lifeStage, base.world.stage),
      lifePace: base.world.lifePace,
      worldMod: base.world.worldMod,
      regionContext: base.world.regionContext,
    },
    player: {
      name: toCleanString(p?.fullName, base.player.name),
      gender: toCleanString(p?.gender, base.player.gender),
      birthDate: toCleanString(p?.birthDate, base.player.birthDate),
      age: toNumber(p?.age, base.player.age),
      identity: toCleanString(p?.occupation || p?.studentStatus, base.player.identity),
      familyBg: toCleanString(f?.familyAllowance, base.player.familyBg),
      housing: assets[0] || base.player.housing,
      education,
      occupation: toCleanString(p?.occupation || p?.position, base.player.occupation),
      health: toCleanString(p?.bodyStatus, base.player.health),
      energy: toCleanString(p?.mentalStatus, base.player.energy),
      habits: base.player.habits,
      skills: toStringArray(legacy.professionalEval?.professionalSkill),
      traits: toStringArray(p?.appearance, 4),
      milestones: toStringArray(Object.values(legacy.plot?.notebook || {}), 10),
    },
    economy: {
      currency,
      cash: toNumber(f?.cash, base.economy.cash),
      deposit: toNumber(p?.assets, base.economy.deposit),
      assets: assets.length > 0 ? assets : base.economy.assets,
      debt: toNumber(p?.debt, 0),
      incomeMonthly: toNumber(p?.monthlySalary, base.economy.incomeMonthly),
      expenseFixed: base.economy.expenseFixed,
      transactions,
      inventory: inventory.length > 0 ? inventory : base.economy.inventory,
    },
    social: {
      npcs,
      schedule: [],
      messages: [],
      news: news.length > 0 ? news : base.social.news,
    },
  };
}

export function sanitizeMvuKhacBietVanTuongMeta(
  raw: unknown,
  fallback?: MvuKhacBietVanTuongMeta | null
): MvuKhacBietVanTuongMeta | undefined {
  if (!raw || typeof raw !== 'object') return fallback || undefined;
  const r = raw as Record<string, unknown>;
  const base = fallback || createDefaultKhacBietVanTuongMeta();

  const rawWorld = (r.world && typeof r.world === 'object' ? r.world : {}) as Record<string, unknown>;
  const rawPlayer = (r.player && typeof r.player === 'object' ? r.player : {}) as Record<string, unknown>;
  const rawEconomy = (r.economy && typeof r.economy === 'object' ? r.economy : {}) as Record<string, unknown>;
  const rawSocial = (r.social && typeof r.social === 'object' ? r.social : {}) as Record<string, unknown>;

  const transactions: MvuKhacBietVanTuongTransaction[] = Array.isArray(rawEconomy.transactions)
    ? rawEconomy.transactions
        .map((t): MvuKhacBietVanTuongTransaction | null => {
          if (!t || typeof t !== 'object') return null;
          const obj = t as Record<string, unknown>;
          const title = toCleanString(obj.title || obj.note || obj.item);
          if (!title) return null;
          return {
            date: toCleanString(obj.date, toCleanString(rawWorld.datetime, base.world.datetime).slice(0, 10)),
            title,
            amount: toNumber(obj.amount, 0),
            category: toCleanString(obj.category) || undefined,
          };
        })
        .filter((x): x is MvuKhacBietVanTuongTransaction => Boolean(x))
        .slice(0, 30)
    : base.economy.transactions;

  const npcs: MvuKhacBietVanTuongNpc[] = Array.isArray(rawSocial.npcs)
    ? rawSocial.npcs
        .map((n, idx): MvuKhacBietVanTuongNpc | null => {
          if (!n || typeof n !== 'object') return null;
          const obj = n as Record<string, unknown>;
          const name = toCleanString(obj.name);
          if (!name) return null;
          const rawAge = Number(obj.age);
          return {
            id: toCleanString(obj.id, `npc_${idx + 1}_${name.toLowerCase().replace(/\s+/g, '_')}`),
            name,
            age: Number.isFinite(rawAge) && rawAge > 0 && rawAge < 120 ? Math.round(rawAge) : undefined,
            relation: toCleanString(obj.relation, 'Quen biết'),
            occupation: toCleanString(obj.occupation, 'Chưa rõ'),
            currentLife: toCleanString(obj.currentLife || obj.status, 'Đang theo nhịp sống riêng'),
            contactStatus: toCleanString(obj.contactStatus, 'Bình thường'),
            trustOrNote: toCleanString(obj.trustOrNote || obj.note) || undefined,
          };
        })
        .filter((x): x is MvuKhacBietVanTuongNpc => Boolean(x))
        .slice(0, 30)
    : base.social.npcs;

  const schedule: MvuKhacBietVanTuongScheduleItem[] = Array.isArray(rawSocial.schedule)
    ? rawSocial.schedule
        .map((s): MvuKhacBietVanTuongScheduleItem | null => {
          if (typeof s === 'string' && s.trim()) {
            return { time: '', title: s.trim(), status: 'upcoming' };
          }
          if (!s || typeof s !== 'object') return null;
          const obj = s as Record<string, unknown>;
          const title = toCleanString(obj.title || obj.event);
          if (!title) return null;
          const st = toCleanString(obj.status);
          const status: MvuKhacBietVanTuongScheduleItem['status'] =
            st === 'done' || st === 'missed' || st === 'ongoing' ? st : 'upcoming';
          return {
            time: toCleanString(obj.time || obj.date),
            title,
            location: toCleanString(obj.location) || undefined,
            status,
          };
        })
        .filter((x): x is MvuKhacBietVanTuongScheduleItem => Boolean(x))
        .slice(0, 20)
    : base.social.schedule;

  const messages: MvuKhacBietVanTuongMessage[] = Array.isArray(rawSocial.messages)
    ? rawSocial.messages
        .map((m): MvuKhacBietVanTuongMessage | null => {
          if (!m || typeof m !== 'object') return null;
          const obj = m as Record<string, unknown>;
          const sender = toCleanString(obj.sender || obj.from);
          const preview = toCleanString(obj.preview || obj.content || obj.text);
          if (!sender && !preview) return null;
          return {
            sender: sender || 'Thông báo',
            channel: toCleanString(obj.channel) || undefined,
            time: toCleanString(obj.time, ''),
            preview: preview || '...',
            unread: typeof obj.unread === 'boolean' ? obj.unread : undefined,
          };
        })
        .filter((x): x is MvuKhacBietVanTuongMessage => Boolean(x))
        .slice(0, 20)
    : base.social.messages;

  const news: MvuKhacBietVanTuongNewsItem[] = Array.isArray(rawSocial.news)
    ? rawSocial.news
        .map((n): MvuKhacBietVanTuongNewsItem | null => {
          if (typeof n === 'string' && n.trim()) {
            return { headline: n.trim(), scope: 'local' };
          }
          if (!n || typeof n !== 'object') return null;
          const obj = n as Record<string, unknown>;
          const headline = toCleanString(obj.headline || obj.title);
          if (!headline) return null;
          const sc = toCleanString(obj.scope);
          const scope: MvuKhacBietVanTuongNewsItem['scope'] =
            sc === 'national' || sc === 'global' || sc === 'industry' ? sc : 'local';
          return {
            date: toCleanString(obj.date) || undefined,
            headline,
            scope,
            detail: toCleanString(obj.detail || obj.summary) || undefined,
          };
        })
        .filter((x): x is MvuKhacBietVanTuongNewsItem => Boolean(x))
        .slice(0, 16)
    : base.social.news;

  const rawRegion = toCleanString(rawWorld.regionContext);
  const regionContext =
    rawRegion === 'korea' || rawRegion === 'international' || rawRegion === 'domestic'
      ? rawRegion
      : base.world.regionContext;

  const rawAge = toNumber(rawPlayer.age, base.player.age);

  return {
    world: {
      datetime: toCleanString(rawWorld.datetime, base.world.datetime),
      country: toCleanString(rawWorld.country, base.world.country),
      city: toCleanString(rawWorld.city, base.world.city),
      location: toCleanString(rawWorld.location, base.world.location),
      weather: toCleanString(rawWorld.weather, base.world.weather),
      era: toCleanString(rawWorld.era, base.world.era),
      stage: toCleanString(rawWorld.stage, base.world.stage),
      lifePace: toCleanString(rawWorld.lifePace, base.world.lifePace),
      worldMod: toCleanString(rawWorld.worldMod, base.world.worldMod),
      regionContext,
    },
    player: {
      name: toCleanString(rawPlayer.name, base.player.name),
      gender: toCleanString(rawPlayer.gender, base.player.gender),
      birthDate: toCleanString(rawPlayer.birthDate, base.player.birthDate),
      age: rawAge > 0 && rawAge < 120 ? Math.round(rawAge) : base.player.age,
      identity: toCleanString(rawPlayer.identity, base.player.identity),
      familyBg: toCleanString(rawPlayer.familyBg, base.player.familyBg),
      housing: toCleanString(rawPlayer.housing, base.player.housing),
      education: toCleanString(rawPlayer.education, base.player.education),
      occupation: toCleanString(rawPlayer.occupation, base.player.occupation),
      health: toCleanString(rawPlayer.health, base.player.health),
      energy: toCleanString(rawPlayer.energy, base.player.energy),
      habits:
        rawPlayer.habits !== undefined ? toStringArray(rawPlayer.habits, 12) : base.player.habits,
      skills:
        rawPlayer.skills !== undefined ? toStringArray(rawPlayer.skills, 16) : base.player.skills,
      traits:
        rawPlayer.traits !== undefined ? toStringArray(rawPlayer.traits, 12) : base.player.traits,
      milestones:
        rawPlayer.milestones !== undefined
          ? toStringArray(rawPlayer.milestones, 24)
          : base.player.milestones,
    },
    economy: {
      currency: toCleanString(
        rawEconomy.currency,
        inferCurrencyByCountry(toCleanString(rawWorld.country, base.world.country), regionContext)
      ),
      cash:
        rawEconomy.cash !== undefined ? toNumber(rawEconomy.cash, base.economy.cash) : base.economy.cash,
      deposit:
        rawEconomy.deposit !== undefined
          ? toNumber(rawEconomy.deposit, base.economy.deposit)
          : base.economy.deposit,
      assets:
        rawEconomy.assets !== undefined ? toStringArray(rawEconomy.assets, 16) : base.economy.assets,
      debt:
        rawEconomy.debt !== undefined ? Math.max(0, toNumber(rawEconomy.debt, base.economy.debt)) : base.economy.debt,
      incomeMonthly:
        rawEconomy.incomeMonthly !== undefined
          ? Math.max(0, toNumber(rawEconomy.incomeMonthly, base.economy.incomeMonthly))
          : base.economy.incomeMonthly,
      expenseFixed:
        rawEconomy.expenseFixed !== undefined
          ? Math.max(0, toNumber(rawEconomy.expenseFixed, base.economy.expenseFixed))
          : base.economy.expenseFixed,
      transactions,
      inventory:
        rawEconomy.inventory !== undefined
          ? toStringArray(rawEconomy.inventory, 24)
          : base.economy.inventory,
    },
    social: {
      npcs,
      schedule,
      messages,
      news,
    },
  };
}

export function mergeMvuKhacBietVanTuongMeta(
  prev?: MvuKhacBietVanTuongMeta | null,
  incoming?: MvuKhacBietVanTuongMeta | null
): MvuKhacBietVanTuongMeta | undefined {
  if (!prev && !incoming) return undefined;
  if (!prev) return incoming || undefined;
  if (!incoming) return prev;

  const npcMap = new Map<string, MvuKhacBietVanTuongNpc>();
  for (const n of prev.social.npcs) {
    npcMap.set(n.name.trim().toLowerCase(), n);
  }
  for (const n of incoming.social.npcs) {
    const key = n.name.trim().toLowerCase();
    const old = npcMap.get(key);
    npcMap.set(key, {
      ...(old || {}),
      ...n,
      id: n.id || old?.id || `npc_${key}`,
      age: n.age ?? old?.age,
      relation: n.relation || old?.relation || 'Quen biết',
      occupation: n.occupation && n.occupation !== 'Chưa rõ' ? n.occupation : old?.occupation || 'Chưa rõ',
      currentLife: n.currentLife || old?.currentLife || 'Đang theo nhịp sống riêng',
      contactStatus: n.contactStatus || old?.contactStatus || 'Bình thường',
      trustOrNote: n.trustOrNote || old?.trustOrNote,
    });
  }

  const txKey = (t: MvuKhacBietVanTuongTransaction) =>
    `${t.date}|${t.title.toLowerCase()}|${t.amount}`;
  const txMap = new Map<string, MvuKhacBietVanTuongTransaction>();
  for (const t of [...incoming.economy.transactions, ...prev.economy.transactions]) {
    const k = txKey(t);
    if (!txMap.has(k)) txMap.set(k, t);
  }

  const msgKey = (m: MvuKhacBietVanTuongMessage) =>
    `${m.sender.toLowerCase()}|${m.time}|${m.preview.slice(0, 36).toLowerCase()}`;
  const msgMap = new Map<string, MvuKhacBietVanTuongMessage>();
  for (const m of [...incoming.social.messages, ...prev.social.messages]) {
    const k = msgKey(m);
    if (!msgMap.has(k)) msgMap.set(k, m);
  }

  const newsMap = new Map<string, MvuKhacBietVanTuongNewsItem>();
  for (const n of [...incoming.social.news, ...prev.social.news]) {
    const k = n.headline.trim().toLowerCase();
    if (!newsMap.has(k)) newsMap.set(k, n);
  }

  const schedMap = new Map<string, MvuKhacBietVanTuongScheduleItem>();
  for (const s of [...incoming.social.schedule, ...prev.social.schedule]) {
    const k = `${s.time}|${s.title.trim().toLowerCase()}`;
    if (!schedMap.has(k)) schedMap.set(k, s);
  }

  return {
    world: {
      datetime: incoming.world.datetime || prev.world.datetime,
      country: incoming.world.country || prev.world.country,
      city: incoming.world.city || prev.world.city,
      location: incoming.world.location || prev.world.location,
      weather: incoming.world.weather || prev.world.weather,
      era: incoming.world.era || prev.world.era,
      stage: incoming.world.stage || prev.world.stage,
      lifePace: incoming.world.lifePace || prev.world.lifePace,
      worldMod: incoming.world.worldMod || prev.world.worldMod,
      regionContext: incoming.world.regionContext || prev.world.regionContext,
    },
    player: {
      name: incoming.player.name || prev.player.name,
      gender: incoming.player.gender || prev.player.gender,
      birthDate: incoming.player.birthDate || prev.player.birthDate,
      age: incoming.player.age || prev.player.age,
      identity: incoming.player.identity || prev.player.identity,
      familyBg: incoming.player.familyBg || prev.player.familyBg,
      housing: incoming.player.housing || prev.player.housing,
      education: incoming.player.education || prev.player.education,
      occupation: incoming.player.occupation || prev.player.occupation,
      health: incoming.player.health || prev.player.health,
      energy: incoming.player.energy || prev.player.energy,
      habits: dedupeStrings(prev.player.habits, incoming.player.habits, 12),
      skills: dedupeStrings(prev.player.skills, incoming.player.skills, 18),
      traits: dedupeStrings(prev.player.traits, incoming.player.traits, 12),
      milestones: dedupeStrings(prev.player.milestones, incoming.player.milestones, 24),
    },
    economy: {
      currency: incoming.economy.currency || prev.economy.currency,
      cash: incoming.economy.cash,
      deposit: incoming.economy.deposit,
      assets:
        incoming.economy.assets.length > 0
          ? dedupeStrings(prev.economy.assets, incoming.economy.assets, 16)
          : prev.economy.assets,
      debt: incoming.economy.debt,
      incomeMonthly: incoming.economy.incomeMonthly,
      expenseFixed: incoming.economy.expenseFixed,
      transactions: Array.from(txMap.values()).slice(0, 30),
      inventory:
        incoming.economy.inventory.length > 0
          ? incoming.economy.inventory
          : prev.economy.inventory,
    },
    social: {
      npcs: Array.from(npcMap.values()).slice(0, 30),
      schedule: Array.from(schedMap.values()).slice(0, 20),
      messages: Array.from(msgMap.values()).slice(0, 20),
      news: Array.from(newsMap.values()).slice(0, 16),
    },
  };
}

function parseMoneyChunk(raw?: string): number | undefined {
  if (!raw) return undefined;
  const cleaned = raw
    .replace(/[^\d.,-]/g, '')
    .replace(/\.(?=\d{3}(?:\D|$))/g, '')
    .replace(/,(?=\d{3}(?:\D|$))/g, '')
    .replace(',', '.');
  if (!cleaned || cleaned === '-') return undefined;
  const val = Number(cleaned);
  return Number.isFinite(val) ? val : undefined;
}

export function parseKhacBietVanTuongHudFromText(
  text: string,
  fallbackMeta?: MvuKhacBietVanTuongMeta | null,
  profile?: Partial<KhacBietVanTuongProfile> | null
): MvuKhacBietVanTuongMeta | undefined {
  if (!text || !text.includes('KHÁC BIỆT × VẠN TƯỢNG')) return undefined;
  const startIdx = text.lastIndexOf('KHÁC BIỆT × VẠN TƯỢNG');
  if (startIdx < 0) return undefined;

  const block = text.slice(Math.max(0, startIdx - 12), startIdx + 2200);
  const lines = block
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const base = fallbackMeta
    ? structuredClone(fallbackMeta)
    : createDefaultKhacBietVanTuongMeta(profile);

  let matchedAny = false;

  for (const line of lines) {
    if (/^<\/mvu_state>/i.test(line) || /^<mvu_state>/i.test(line)) break;

    if (/Thời gian:/i.test(line)) {
      matchedAny = true;
      const timeMatch = line.match(/Thời gian:\s*([^|]+)/i);
      const locMatch = line.match(/Vị trí:\s*(.+)$/i);
      if (timeMatch?.[1]) {
        base.world.datetime = timeMatch[1].replace(/[[\]]/g, '').trim();
      }
      if (locMatch?.[1]) {
        const locRaw = locMatch[1].replace(/[[\]]/g, '').trim();
        base.world.location = locRaw;
        const parts = locRaw.split('·').map((s) => s.trim()).filter(Boolean);
        if (parts.length >= 2) {
          base.world.city = parts[parts.length - 1];
        }
      }
    } else if (/Giai đoạn:/i.test(line)) {
      matchedAny = true;
      const stageMatch = line.match(/Giai đoạn:\s*([^|]+)/i);
      const modeMatch = line.match(/Chế độ:\s*(.+)$/i);
      if (stageMatch?.[1]) {
        const rawStage = stageMatch[1].replace(/[[\]]/g, '').trim();
        const ageMatch = rawStage.match(/(\d{1,3})\s*tuổi/i);
        if (ageMatch?.[1]) {
          base.player.age = Number(ageMatch[1]);
        }
        base.world.stage = rawStage.split('·')[0].trim() || base.world.stage;
      }
      if (modeMatch?.[1]) {
        base.world.worldMod = modeMatch[1].replace(/[[\]]/g, '').trim();
      }
    } else if (/Nhân vật:/i.test(line)) {
      matchedAny = true;
      const charMatch = line.match(/Nhân vật:\s*([^|]+)/i);
      const healthMatch = line.match(/Thể trạng:\s*(.+)$/i);
      if (charMatch?.[1]) {
        const parts = charMatch[1]
          .replace(/[[\]]/g, '')
          .split('·')
          .map((s) => s.trim())
          .filter(Boolean);
        if (parts[0]) base.player.name = parts[0];
        if (parts[1]) base.player.identity = parts.slice(1).join(' · ');
      }
      if (healthMatch?.[1]) {
        const parts = healthMatch[1]
          .replace(/[[\]]/g, '')
          .split('·')
          .map((s) => s.trim())
          .filter(Boolean);
        if (parts[0]) base.player.health = parts[0];
        if (parts[1]) base.player.energy = parts.slice(1).join(' · ');
      }
    } else if (/Học vấn\s*&\s*Sự nghiệp:/i.test(line)) {
      matchedAny = true;
      const eduMatch = line.match(/Học vấn\s*&\s*Sự nghiệp:\s*(.+)$/i);
      if (eduMatch?.[1]) {
        const val = eduMatch[1].replace(/[[\]]/g, '').trim();
        base.player.occupation = val;
        if (!base.player.education || /tự sinh/i.test(base.player.education)) {
          base.player.education = val;
        }
      }
    } else if (/Tài chính:/i.test(line)) {
      matchedAny = true;
      const cashM = line.match(/Tiền mặt\s*([^·|(\n]+)/i);
      const depM = line.match(/Tiết kiệm\s*([^·|(\n]+)/i);
      const debtM = line.match(/Nợ\s*([^·|(\n]+)/i);
      const flowM = line.match(/Thu\/Chi tháng:\s*([^)\n]+)/i);
      const cashVal = parseMoneyChunk(cashM?.[1]);
      const depVal = parseMoneyChunk(depM?.[1]);
      const debtVal = parseMoneyChunk(debtM?.[1]);
      if (cashVal !== undefined) base.economy.cash = cashVal;
      if (depVal !== undefined) base.economy.deposit = depVal;
      if (debtVal !== undefined) base.economy.debt = Math.max(0, debtVal);
      if (flowM?.[1]) {
        const [incStr, expStr] = flowM[1].split('/');
        const incVal = parseMoneyChunk(incStr);
        const expVal = parseMoneyChunk(expStr);
        if (incVal !== undefined) base.economy.incomeMonthly = Math.abs(incVal);
        if (expVal !== undefined) base.economy.expenseFixed = Math.abs(expVal);
      }
      if (/VNĐ|VND/i.test(line)) base.economy.currency = 'VNĐ';
      else if (/KRW|won/i.test(line)) base.economy.currency = 'KRW';
      else if (/CNY|tệ/i.test(line)) base.economy.currency = 'CNY';
      else if (/JPY|yên/i.test(line)) base.economy.currency = 'JPY';
      else if (/USD|\$/i.test(line)) base.economy.currency = 'USD';
    } else if (/Tài sản\s*&\s*Hành trang:/i.test(line)) {
      matchedAny = true;
      const assetM = line.match(/Tài sản\s*&\s*Hành trang:\s*(.+)$/i);
      if (assetM?.[1]) {
        const items = toStringArray(assetM[1].replace(/[[\]]/g, ''), 16);
        if (items.length > 0) base.economy.inventory = items;
      }
    } else if (/Nhân vật\s*&\s*Lịch trình:/i.test(line)) {
      matchedAny = true;
      const socialM = line.match(/Nhân vật\s*&\s*Lịch trình:\s*(.+)$/i);
      if (socialM?.[1]) {
        const cleaned = socialM[1].replace(/[[\]]/g, '').trim();
        if (cleaned && !/chưa có|trống/i.test(cleaned)) {
          const exists = base.social.schedule.some(
            (s) => s.title.toLowerCase() === cleaned.toLowerCase()
          );
          if (!exists && base.social.schedule.length === 0) {
            base.social.schedule.push({
              time: base.world.datetime.slice(0, 16),
              title: cleaned,
              status: 'upcoming',
            });
          }
        }
      }
    } else if (/Liên lạc\s*&\s*Xã hội:/i.test(line)) {
      matchedAny = true;
      const commM = line.match(/Liên lạc\s*&\s*Xã hội:\s*(.+)$/i);
      if (commM?.[1]) {
        const cleaned = commM[1].replace(/[[\]]/g, '').trim();
        if (cleaned && !/chưa có|không có/i.test(cleaned)) {
          const exists = base.social.news.some(
            (n) => n.headline.toLowerCase() === cleaned.toLowerCase()
          );
          if (!exists) {
            base.social.news.unshift({
              date: base.world.datetime.slice(0, 10),
              headline: cleaned,
              scope: 'local',
            });
            base.social.news = base.social.news.slice(0, 12);
          }
        }
      }
    }
  }

  return matchedAny ? base : undefined;
}

export function syncKhacBietVanTuongSnapshotFromMeta(
  meta: MvuKhacBietVanTuongMeta,
  baseSnapshot?: Partial<MvuSnapshot> | null,
  mcName?: string
): MvuSnapshot {
  const playerName = (meta.player.name || mcName || 'Nhân vật chính').trim();
  const netWorth = Math.max(
    0,
    Math.round(meta.economy.cash + meta.economy.deposit - meta.economy.debt)
  );

  return {
    ...(baseSnapshot || {}),
    destiny: {
      ...(baseSnapshot?.destiny || {}),
      name: playerName,
      title: meta.player.identity || meta.player.occupation || 'Đời thường',
      realm: `${meta.world.stage} · ${meta.player.age} tuổi`,
      aptitude: meta.player.education || meta.player.occupation || 'Học tập & Sự nghiệp',
      bodyStatus: `${meta.player.health} · ${meta.player.energy}`,
      faction: meta.world.era || meta.world.country,
      fortune: `Tài sản ròng: ${formatKhacBietMoney(netWorth, meta.economy.currency)}`,
      location: `${meta.world.location} · ${meta.world.city}`,
    },
    vitals: {
      ...(baseSnapshot?.vitals || {}),
      condition: `${meta.player.health} · ${meta.player.energy}`,
      currency: `Tiền mặt ${formatKhacBietMoney(meta.economy.cash, meta.economy.currency)} · Tiết kiệm ${formatKhacBietMoney(meta.economy.deposit, meta.economy.currency)}`,
      reputation: `${meta.world.datetime} · ${meta.world.worldMod || 'Thuần hiện thực'}`,
    },
    inventory: [
      ...meta.economy.assets.map((name) => ({
        name,
        category: 'Tài sản',
        quantity: '1',
        effect: 'Tài sản & Chỗ ở',
      })),
      ...meta.economy.inventory.map((name) => ({
        name,
        category: 'Hành trang',
        quantity: '1',
        effect: 'Đồ mang theo / Vật dụng',
      })),
    ].slice(0, 24),
    techniques: meta.player.skills.map((name) => ({
      name,
      category: 'Kỹ năng',
      mastery: 'Thực dụng',
      description: 'Kỹ năng đời sống & chuyên môn',
    })),
    relations: meta.social.npcs.map((npc) => ({
      name: npc.name,
      kind: npc.relation || 'Quen biết',
      realm: npc.occupation || 'Đời thường',
      attitude: npc.contactStatus || 'Bình thường',
      statusNote: [npc.currentLife, npc.trustOrNote].filter(Boolean).join(' · '),
    })),
    objectives: meta.social.schedule.map((item) => ({
      title: item.title,
      kind: 'Lịch trình',
      progress: item.time || (item.status === 'done' ? 'Hoàn thành' : 'Sắp tới'),
      location: item.location,
      status:
        item.status === 'done'
          ? 'completed'
          : item.status === 'missed'
          ? 'failed'
          : 'active',
    })),
    rumors: meta.social.news.slice(0, 8).map((n) => ({
      title: n.headline,
      content: n.detail,
      source: n.scope === 'national' ? 'Thời sự' : n.scope === 'industry' ? 'Ngành nghề' : meta.world.city,
      status: n.date || meta.world.datetime.slice(0, 10),
    })),
    khacBietVanTuong: meta,
  };
}
