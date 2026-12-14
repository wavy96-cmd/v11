import type {
  BeastTamerContractStatus,
  BeastTamerProfile,
  BeastTamerRole,
  MvuBeastTamerMeta,
  MvuBeastTamerPetItem,
  MvuBeastTamerStats,
  MvuDestinyProfile,
  MvuRelationItem,
  MvuSnapshot,
} from '../types/ark';
import {
  DEFAULT_BEAST_TAMER_PROFILE,
  normalizeBeastTamerProfile,
} from '../data/beastTamerBuiltInLorebook';

export function formatBeastTamerSpiritStones(amount?: number | null): string {
  const n = Math.max(0, Math.round(Number(amount) || 0));
  if (n >= 10000) {
    const thuong = Math.floor(n / 10000);
    const rem = n % 10000;
    const trung = Math.floor(rem / 100);
    const ha = rem % 100;
    const parts: string[] = [`${thuong} Thượng phẩm`];
    if (trung > 0) parts.push(`${trung} Trung phẩm`);
    if (ha > 0) parts.push(`${ha} Hạ phẩm`);
    return `${parts.join(' · ')} Tinh Thạch`;
  }
  if (n >= 100) {
    const trung = Math.floor(n / 100);
    const ha = n % 100;
    return ha > 0
      ? `${trung} Trung phẩm · ${ha} Hạ phẩm Tinh Thạch`
      : `${trung} Tinh Thạch Trung phẩm`;
  }
  return `${n.toLocaleString('en-US')} Tinh Thạch Hạ phẩm`;
}

export function parseBeastTamerSpiritStones(
  raw: unknown,
  fallback = 150,
): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.max(0, Math.round(raw));
  }
  const s = String(raw || '').trim();
  if (!s) return fallback;

  let total = 0;
  let matchedTier = false;
  const cucMatch = /([\d.,]+)\s*(?:cực\s*phẩm)/i.exec(s);
  if (cucMatch?.[1]) {
    total += Math.round(parseFloat(cucMatch[1].replace(/,/g, '')) * 1_000_000);
    matchedTier = true;
  }
  const thuongMatch = /([\d.,]+)\s*(?:thượng\s*phẩm)/i.exec(s);
  if (thuongMatch?.[1]) {
    total += Math.round(parseFloat(thuongMatch[1].replace(/,/g, '')) * 10_000);
    matchedTier = true;
  }
  const trungMatch = /([\d.,]+)\s*(?:trung\s*phẩm)/i.exec(s);
  if (trungMatch?.[1]) {
    total += Math.round(parseFloat(trungMatch[1].replace(/,/g, '')) * 100);
    matchedTier = true;
  }
  const haMatch = /([\d.,]+)\s*(?:hạ\s*phẩm)/i.exec(s);
  if (haMatch?.[1]) {
    total += Math.round(parseFloat(haMatch[1].replace(/,/g, '')));
    matchedTier = true;
  }
  if (matchedTier) return Math.max(0, total);

  const digits = s.replace(/[^\d.,]/g, '').replace(/,/g, '');
  const parsed = Number(digits);
  if (Number.isFinite(parsed) && parsed >= 0) {
    return Math.round(parsed);
  }
  return fallback;
}

function parseIntSafe(raw: unknown, fallback: number, min = 0, max = 999999): number {
  const n =
    typeof raw === 'number'
      ? raw
      : Number(String(raw ?? '').replace(/[^\d.-]/g, ''));
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function buildDefaultStats(role: BeastTamerRole): MvuBeastTamerStats {
  if (role === 'beast') {
    return {
      str: 18,
      agi: 20,
      int: 12,
      con: 19,
      spi: 14,
      def: 15,
      bld: 28,
      luck: 14,
      hp: 240,
      maxHp: 240,
      mp: 120,
      maxMp: 120,
      sanity: 95,
    };
  }
  return {
    str: 10,
    agi: 12,
    int: 15,
    con: 11,
    spi: 22,
    def: 10,
    bld: 10,
    luck: 14,
    hp: 120,
    maxHp: 120,
    mp: 160,
    maxMp: 160,
    sanity: 100,
  };
}

export function createDefaultBeastTamerMeta(
  profile?: Partial<BeastTamerProfile> | null,
  dateOverride?: string,
): MvuBeastTamerMeta {
  const p = normalizeBeastTamerProfile(profile || DEFAULT_BEAST_TAMER_PROFILE);
  const isBeast = p.tamerRole === 'beast';
  const defaultDate =
    (dateOverride && dateOverride.trim()) ||
    '01/09/30001 · Kỷ Nguyên Sinh Tồn';

  const starterPet: MvuBeastTamerPetItem = isBeast
    ? {
        name:
          p.beastContractStatus === 'contracted'
            ? p.masterName || 'Chủ Nhân Khế Ước'
            : 'Bầy Đàn / Sủng Thú Dẫn Lộ',
        species:
          p.beastContractStatus === 'contracted'
            ? 'Ngự Thú Sư Khế Ước'
            : 'Chưa thu nạp bầy đàn',
        rank: p.beastContractStatus === 'contracted' ? 'Hắc Thiết' : 'Man Thú',
        element: p.spiritAffinity,
        bloodline:
          p.beastContractStatus === 'contracted'
            ? 'Cộng sinh Hồn Ấn'
            : 'Đồng loại Hoang Khu',
        loyalty: p.beastContractStatus === 'contracted' ? 68 : 100,
        skills: ['Huyết Mạch Dẫn Lộ', 'Tự Thân Minh Giám'],
        evolutionPath: `Cần Lõi Dị Thú ${p.spiritAffinity} & Thảo dược Huyết Mạch để đột phá Linh Thú`,
      }
    : {
        name: p.starterPetName || 'Thanh Lân',
        species: p.starterPetSpecies || 'Thủy Long Ấu Thú',
        rank: 'Man Thú (Nhất Giai)',
        element: p.spiritAffinity,
        bloodline: p.bloodline,
        loyalty: 75,
        skills: ['Nguyên Tố Trảo', 'Cảm Ứng Hồn Ấn'],
        evolutionPath: `Cần 3 Lõi Man Thú hệ ${p.spiritAffinity} + Tinh Hoa Huyết Mạch (65% thành công)`,
      };

  return {
    role: p.tamerRole,
    ...(isBeast ? { beastContractStatus: p.beastContractStatus } : {}),
    ...(isBeast && p.beastContractStatus === 'contracted' && p.masterName
      ? { masterName: p.masterName }
      : {}),
    location: `${p.locationName} (${p.locationZone})`,
    profession: p.profession,
    date: defaultDate,
    rank: isBeast ? 'Man Thú (Nhất Giai)' : 'Hắc Thiết Sơ Kỳ (1 Khe Khế Ước)',
    spiritAffinity: p.spiritAffinity,
    talent: p.talent,
    bloodline: p.bloodline,
    stats: buildDefaultStats(p.tamerRole),
    minhKinhEnergy: 85,
    cashBalance: isBeast ? 40 : 180,
    spiritStoneLabel: formatBeastTamerSpiritStones(isBeast ? 40 : 180),
    assets: isBeast
      ? [
          '1 Lõi Man Thú Sơ Cấp (nạp Minh Kính)',
          `Sào huyệt tạm thời tại ${p.locationName}`,
        ]
      : [
          '2 Lõi Man Thú Hạ Phẩm',
          '1 Bình Dịch Dinh Dưỡng Sủng Thú',
          'Khế Ước Bàn & Hồn Ấn Sơ Khai',
        ],
    pets: [starterPet],
  };
}

function sanitizeStats(
  raw: unknown,
  fallback: MvuBeastTamerStats,
): MvuBeastTamerStats {
  if (!raw || typeof raw !== 'object') return { ...fallback };
  const obj = raw as Record<string, unknown>;
  const maxHp = parseIntSafe(obj.maxHp ?? obj.max_hp, fallback.maxHp, 1);
  const hp = parseIntSafe(obj.hp, fallback.hp, 0, maxHp);
  const maxMp = parseIntSafe(obj.maxMp ?? obj.max_mp, fallback.maxMp, 0);
  const mp = parseIntSafe(obj.mp, fallback.mp, 0, Math.max(maxMp, 999999));

  return {
    str: parseIntSafe(obj.str ?? obj.STR, fallback.str, 1),
    agi: parseIntSafe(obj.agi ?? obj.AGI, fallback.agi, 1),
    int: parseIntSafe(obj.int ?? obj.INT, fallback.int, 1),
    con: parseIntSafe(obj.con ?? obj.CON, fallback.con, 1),
    spi: parseIntSafe(obj.spi ?? obj.SPI, fallback.spi, 1),
    def: parseIntSafe(obj.def ?? obj.DEF, fallback.def, 1),
    bld: parseIntSafe(obj.bld ?? obj.BLD, fallback.bld, 1),
    luck: parseIntSafe(obj.luck ?? obj.LUCK, fallback.luck, 1),
    hp,
    maxHp,
    mp,
    maxMp,
    sanity: parseIntSafe(obj.sanity ?? obj.Sanity, fallback.sanity, 0, 100),
  };
}

function sanitizePets(
  raw: unknown,
  fallback: MvuBeastTamerPetItem[],
): MvuBeastTamerPetItem[] {
  if (!Array.isArray(raw)) return fallback;
  const parsed: MvuBeastTamerPetItem[] = [];
  for (const item of raw) {
    if (!item) continue;
    if (typeof item === 'string') {
      const clean = item.trim();
      if (!clean) continue;
      parsed.push({
        name: clean,
        species: 'Dị Thú',
        rank: 'Man Thú',
        element: 'Cường Hóa',
        bloodline: 'Chưa giám định',
        loyalty: 70,
        skills: [],
        evolutionPath: 'Chờ Minh Kính phân tích',
      });
      continue;
    }
    if (typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const name = String(obj.name || '').trim();
    if (!name) continue;
    const skills = Array.isArray(obj.skills)
      ? obj.skills.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 8)
      : typeof obj.skills === 'string'
        ? obj.skills.split(/[,;]+/).map((s) => s.trim()).filter(Boolean).slice(0, 8)
        : [];
    parsed.push({
      name,
      species: String(obj.species || 'Dị Thú').trim(),
      rank: String(obj.rank || 'Man Thú').trim(),
      element: String(obj.element || 'Cường Hóa').trim(),
      bloodline: String(obj.bloodline || 'Sơ khai').trim(),
      loyalty: parseIntSafe(obj.loyalty, 75, 0, 100),
      skills,
      evolutionPath: String(
        obj.evolutionPath || obj.evolution || 'Chờ Minh Kính suy diễn lộ trình',
      ).trim(),
      ...(typeof obj.note === 'string' && obj.note.trim()
        ? { note: obj.note.trim() }
        : {}),
    });
  }
  return parsed.length > 0 ? parsed.slice(0, 12) : fallback;
}

export function sanitizeMvuBeastTamerMeta(
  raw: unknown,
  fallbackProfile?: Partial<BeastTamerProfile> | null,
): MvuBeastTamerMeta {
  const base = createDefaultBeastTamerMeta(fallbackProfile);
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;

  const roleRaw = String(obj.role || obj.tamerRole || '').trim().toLowerCase();
  const role: BeastTamerRole =
    roleRaw === 'beast' || /dị\s*thú/i.test(roleRaw)
      ? 'beast'
      : roleRaw === 'tamer' || /ngự\s*thú/i.test(roleRaw)
        ? 'tamer'
        : base.role;

  const contractRaw = String(obj.beastContractStatus || '').trim().toLowerCase();
  const beastContractStatus: BeastTamerContractStatus | undefined =
    role === 'beast'
      ? contractRaw === 'contracted' || /khế\s*ước/i.test(contractRaw)
        ? 'contracted'
        : 'wild'
      : undefined;

  const cashBalance = parseBeastTamerSpiritStones(
    obj.cashBalance ?? obj.spiritStones ?? obj.spiritStoneLabel,
    base.cashBalance,
  );
  const spiritStoneLabel =
    typeof obj.spiritStoneLabel === 'string' && obj.spiritStoneLabel.trim()
      ? obj.spiritStoneLabel.trim()
      : formatBeastTamerSpiritStones(cashBalance);

  const assets = Array.isArray(obj.assets)
    ? obj.assets.map((a) => String(a || '').trim()).filter(Boolean).slice(0, 24)
    : typeof obj.assets === 'string'
      ? obj.assets
          .split(/[;,\n]+/)
          .map((a) => a.trim())
          .filter(Boolean)
          .slice(0, 24)
      : base.assets;

  return {
    role,
    ...(beastContractStatus ? { beastContractStatus } : {}),
    ...(typeof obj.masterName === 'string' && obj.masterName.trim()
      ? { masterName: obj.masterName.trim() }
      : base.masterName
        ? { masterName: base.masterName }
        : {}),
    location: String(obj.location || base.location).trim() || base.location,
    profession: String(obj.profession || base.profession).trim() || base.profession,
    date: String(obj.date || base.date).trim() || base.date,
    rank: String(obj.rank || base.rank).trim() || base.rank,
    spiritAffinity:
      String(obj.spiritAffinity || base.spiritAffinity).trim() ||
      base.spiritAffinity,
    talent: String(obj.talent || base.talent).trim() || base.talent,
    bloodline: String(obj.bloodline || base.bloodline).trim() || base.bloodline,
    stats: sanitizeStats(obj.stats, base.stats),
    minhKinhEnergy: parseIntSafe(
      obj.minhKinhEnergy ?? obj.energy,
      base.minhKinhEnergy,
      0,
      100,
    ),
    cashBalance,
    spiritStoneLabel,
    assets,
    pets: sanitizePets(obj.pets, base.pets),
  };
}

export function mergeMvuBeastTamerMeta(
  prev?: MvuBeastTamerMeta | null,
  incoming?: MvuBeastTamerMeta | null,
): MvuBeastTamerMeta | undefined {
  if (!prev && !incoming) return undefined;
  if (!prev) return incoming || undefined;
  if (!incoming) return prev;

  return {
    role: incoming.role || prev.role,
    ...(incoming.beastContractStatus || prev.beastContractStatus
      ? {
          beastContractStatus:
            incoming.beastContractStatus || prev.beastContractStatus,
        }
      : {}),
    ...(incoming.masterName || prev.masterName
      ? { masterName: incoming.masterName || prev.masterName }
      : {}),
    location: incoming.location || prev.location,
    profession: incoming.profession || prev.profession,
    date: incoming.date || prev.date,
    rank: incoming.rank || prev.rank,
    spiritAffinity: incoming.spiritAffinity || prev.spiritAffinity,
    talent: incoming.talent || prev.talent,
    bloodline: incoming.bloodline || prev.bloodline,
    stats: {
      ...prev.stats,
      ...incoming.stats,
    },
    minhKinhEnergy:
      typeof incoming.minhKinhEnergy === 'number'
        ? incoming.minhKinhEnergy
        : prev.minhKinhEnergy,
    cashBalance:
      typeof incoming.cashBalance === 'number'
        ? incoming.cashBalance
        : prev.cashBalance,
    spiritStoneLabel:
      incoming.spiritStoneLabel ||
      prev.spiritStoneLabel ||
      formatBeastTamerSpiritStones(incoming.cashBalance ?? prev.cashBalance),
    assets: incoming.assets.length > 0 ? incoming.assets : prev.assets,
    pets: incoming.pets.length > 0 ? incoming.pets : prev.pets,
  };
}

export function parseBeastTamerHudFromText(
  rawText: string,
  previousMeta?: MvuBeastTamerMeta | null,
): MvuBeastTamerMeta | undefined {
  const text = String(rawText || '');
  if (!/🔮?\s*\[MINH\s*KÍNH(?:\s*[·|]\s*NGỰ\s*THÚ\s*ĐẠI\s*LỤC)?\s*HUD\]/i.test(text)) {
    return undefined;
  }

  const base = previousMeta ? { ...previousMeta } : createDefaultBeastTamerMeta();
  const grabLine = (re: RegExp): string => {
    const m = re.exec(text);
    return m?.[1] ? m[1].trim() : '';
  };

  let date = base.date;
  let location = base.location;
  const timeLocLine = grabLine(/📅\s*Thời\s*gian\s*:\s*([^\n]+)/i);
  if (timeLocLine) {
    const parts = timeLocLine.split('|').map((s) => s.trim());
    if (parts[0]) date = parts[0];
    const locPart = parts.find((p) => /Khu\s*vực/i.test(p));
    if (locPart) {
      location = locPart.replace(/^[^:]*:\s*/, '').trim() || location;
    }
  }

  let role: BeastTamerRole = base.role;
  let rank = base.rank;
  const roleLine = grabLine(/🧿\s*Vai\s*trò\s*:\s*([^\n]+)/i);
  if (roleLine) {
    const parts = roleLine.split('|').map((s) => s.trim());
    if (parts[0]) {
      role = /dị\s*thú/i.test(parts[0]) ? 'beast' : 'tamer';
    }
    const rankPart = parts.find((p) => /Cảnh\s*giới/i.test(p));
    if (rankPart) {
      rank = rankPart.replace(/^[^:]*:\s*/, '').trim() || rank;
    }
  }

  let spiritAffinity = base.spiritAffinity;
  let talent = base.talent;
  let bloodline = base.bloodline;
  const elemLine = grabLine(/🔥\s*Hệ\s*Hồn\s*Hỏa(?:\s*\/\s*Nguyên\s*tố)?\s*:\s*([^\n]+)/i);
  if (elemLine) {
    const parts = elemLine.split('|').map((s) => s.trim());
    if (parts[0]) spiritAffinity = parts[0];
    const talPart = parts.find((p) => /Thiên\s*phú|Huyết\s*mạch/i.test(p));
    if (talPart) {
      const cleaned = talPart.replace(/^[^:]*:\s*/, '').trim();
      if (cleaned) {
        if (role === 'beast') {
          bloodline = cleaned;
        } else {
          talent = cleaned;
        }
      }
    }
  }

  const nextStats: MvuBeastTamerStats = { ...base.stats };
  const statsLine = grabLine(/📊\s*Chỉ\s*số\s*:\s*([^\n]+)/i);
  if (statsLine) {
    const pullStat = (label: string, cur: number) => {
      const m = new RegExp(`\\b${label}\\s+(\\d+)`, 'i').exec(statsLine);
      return m?.[1] ? parseIntSafe(m[1], cur, 1) : cur;
    };
    nextStats.str = pullStat('STR', nextStats.str);
    nextStats.agi = pullStat('AGI', nextStats.agi);
    nextStats.int = pullStat('INT', nextStats.int);
    nextStats.con = pullStat('CON', nextStats.con);
    nextStats.spi = pullStat('SPI', nextStats.spi);
    nextStats.def = pullStat('DEF', nextStats.def);
    nextStats.bld = pullStat('BLD', nextStats.bld);
    nextStats.luck = pullStat('LUCK', nextStats.luck);
  }

  let minhKinhEnergy = base.minhKinhEnergy;
  const vitLine = grabLine(/❤️\s*Sinh\s*lực\s*&\s*Tinh\s*thần\s*:\s*([^\n]+)/i);
  if (vitLine) {
    const hpMatch = /\bHP\s+(\d+)\s*\/\s*(\d+)/i.exec(vitLine);
    if (hpMatch) {
      nextStats.maxHp = parseIntSafe(hpMatch[2], nextStats.maxHp, 1);
      nextStats.hp = parseIntSafe(hpMatch[1], nextStats.hp, 0, nextStats.maxHp);
    }
    const mpMatch = /\bMP\s+(\d+)\s*\/\s*(\d+)/i.exec(vitLine);
    if (mpMatch) {
      nextStats.maxMp = parseIntSafe(mpMatch[2], nextStats.maxMp, 0);
      nextStats.mp = parseIntSafe(mpMatch[1], nextStats.mp, 0);
    }
    const sanMatch = /\bSanity\s+(\d+)\s*%/i.exec(vitLine);
    if (sanMatch) {
      nextStats.sanity = parseIntSafe(sanMatch[1], nextStats.sanity, 0, 100);
    }
    const mkMatch = /Năng\s*lượng\s*Minh\s*Kính\s*:\s*(\d+)\s*%/i.exec(vitLine);
    if (mkMatch) {
      minhKinhEnergy = parseIntSafe(mkMatch[1], minhKinhEnergy, 0, 100);
    }
  }

  let cashBalance = base.cashBalance;
  let spiritStoneLabel = base.spiritStoneLabel || formatBeastTamerSpiritStones(cashBalance);
  let assets = base.assets;
  const resLine = grabLine(/💎\s*Tài\s*nguyên\s*&\s*Tài\s*sản\s*:\s*([^\n]+)/i);
  if (resLine) {
    const parts = resLine.split('|').map((s) => s.trim());
    if (parts[0]) {
      spiritStoneLabel = parts[0];
      cashBalance = parseBeastTamerSpiritStones(parts[0], cashBalance);
    }
    if (parts.slice(1).join(' ').trim()) {
      const parsedAssets = parts
        .slice(1)
        .join(', ')
        .split(/[,;]+/)
        .map((x) => x.trim())
        .filter(Boolean)
        .slice(0, 24);
      if (parsedAssets.length > 0) assets = parsedAssets;
    }
  }

  let pets = base.pets;
  const petsLine = grabLine(/🐾\s*Đội\s*hình\s*Sủng\s*thú[^:]*:\s*([^\n]+)/i);
  if (petsLine) {
    const petEntries = petsLine
      .split(/\s*(?:\||;)\s*/)
      .map((s) => s.trim())
      .filter((s) => s && !/^chưa\s*có/i.test(s));
    if (petEntries.length > 0) {
      pets = petEntries.map((entry, idx) => {
        const segs = entry.split(/\s*·\s*/).map((s) => s.trim());
        const existing = base.pets[idx];
        const loyaltyMatch = /(\d+)\s*%/.exec(entry);
        return {
          name: segs[0] || existing?.name || `Sủng thú ${idx + 1}`,
          species: segs[1] || existing?.species || 'Dị Thú',
          rank: segs[2] || existing?.rank || 'Man Thú',
          element: segs[3] || existing?.element || spiritAffinity,
          bloodline: existing?.bloodline || bloodline,
          loyalty: loyaltyMatch
            ? parseIntSafe(loyaltyMatch[1], existing?.loyalty ?? 75, 0, 100)
            : existing?.loyalty ?? 75,
          skills: existing?.skills || [],
          evolutionPath:
            segs.slice(5).join(' · ') ||
            existing?.evolutionPath ||
            'Đang theo dõi lộ trình Minh Kính',
        };
      });
    }
  }

  return {
    ...base,
    role,
    location,
    date,
    rank,
    spiritAffinity,
    talent,
    bloodline,
    stats: nextStats,
    minhKinhEnergy,
    cashBalance,
    spiritStoneLabel,
    assets,
    pets,
  };
}

export function syncBeastTamerSnapshotFromMeta(
  meta: MvuBeastTamerMeta,
  baseSnapshot?: MvuSnapshot | null,
  mcName?: string,
): MvuSnapshot {
  const prevDestiny = baseSnapshot?.destiny || ({} as MvuDestinyProfile);
  const currencyLabel =
    meta.spiritStoneLabel || formatBeastTamerSpiritStones(meta.cashBalance);

  const syncedRelations: MvuRelationItem[] =
    meta.pets.length > 0
      ? meta.pets.map((p) => ({
          name: p.name,
          kind:
            meta.role === 'beast' && meta.beastContractStatus === 'contracted'
              ? 'Chủ Nhân / Đồng Hành'
              : `Sủng thú · ${p.species}`,
          realm: p.rank,
          faction: p.element,
          attitude:
            p.loyalty >= 90
              ? 'Trung thành tuyệt đối'
              : p.loyalty >= 70
                ? 'Gắn bó thân thiết'
                : 'Đang bồi dưỡng',
          affinity: p.loyalty,
          statusNote: p.evolutionPath || p.bloodline,
        }))
      : baseSnapshot?.relations || [];

  return {
    ...(baseSnapshot || {}),
    destiny: {
      ...prevDestiny,
      name: prevDestiny.name || mcName || 'Ngự Thú Sư',
      title:
        meta.role === 'beast'
          ? `Dị Thú Bản Thể · ${meta.bloodline}`
          : meta.profession,
      realm: meta.rank,
      aptitude: `${meta.spiritAffinity} · ${meta.talent}`,
      faction:
        meta.role === 'beast'
          ? meta.beastContractStatus === 'contracted'
            ? `Khế ước (${meta.masterName || 'Chủ nhân'})`
            : 'Hoang Dã Tự Do'
          : 'Hệ Thống Minh Kính',
      location: meta.location,
    },
    vitals: {
      ...(baseSnapshot?.vitals || {}),
      hp: { current: meta.stats.hp, max: meta.stats.maxHp },
      qi: { current: meta.stats.mp, max: meta.stats.maxMp },
      condition: `Sanity ${meta.stats.sanity}% · Minh Kính ${meta.minhKinhEnergy}%`,
      currency: currencyLabel,
      reputation: `${meta.date} · ${meta.rank}`,
    },
    techniques: baseSnapshot?.techniques || [],
    inventory: baseSnapshot?.inventory || [],
    relations: syncedRelations,
    beastTamer: meta,
  };
}
