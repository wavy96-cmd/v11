import type {
  MvuDestinyProfile,
  MvuRelationItem,
  MvuSnapshot,
  MvuWebnovelMeta,
  WebnovelAssistantId,
  WebnovelProfile,
  WebnovelStyleId,
} from '../types/ark';
import {
  DEFAULT_WEBNOVEL_PROFILE,
  getWebnovelAssistantMeta,
  normalizeWebnovelProfile,
} from '../data/webnovelBuiltInLorebook';

function safeText(val: unknown, fallback = '', maxLen = 280): string {
  if (typeof val !== 'string') return fallback;
  const clean = val.replace(/\s+/g, ' ').trim();
  return clean ? clean.slice(0, maxLen) : fallback;
}

function clampInt(
  val: unknown,
  min: number,
  max: number,
  fallback: number,
): number {
  const num =
    typeof val === 'number'
      ? val
      : Number(String(val ?? '').replace(/[^\d.-]/g, ''));
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function parseMoneyRmb(val: unknown, fallback = 0): number {
  if (typeof val === 'number' && Number.isFinite(val)) {
    return Math.max(0, Math.round(val));
  }
  const str = String(val ?? '').replace(/[,.\s_¥tệCNY]/gi, '');
  const m = str.match(/-?\d+/);
  if (!m) return Math.max(0, Math.round(fallback));
  const n = Number(m[0]);
  return Number.isFinite(n) ? Math.max(0, Math.round(n)) : fallback;
}

function normalizeRecordMap(
  raw: unknown,
  maxItems = 24,
  maxValLen = 240,
): Record<string, string> {
  if (!raw) return {};
  if (Array.isArray(raw)) {
    const out: Record<string, string> = {};
    for (const item of raw) {
      if (typeof item === 'string') {
        const s = item.trim();
        if (!s) continue;
        const idx = s.search(/[:\-–—]/);
        if (idx > 0) {
          const k = s.slice(0, idx).trim().slice(0, 64);
          const v = s.slice(idx + 1).trim().slice(0, maxValLen);
          if (k) out[k] = v || k;
        } else {
          out[s.slice(0, 64)] = s.slice(0, maxValLen);
        }
      } else if (item && typeof item === 'object') {
        const rec = item as Record<string, unknown>;
        const k = safeText(rec.name ?? rec.title ?? rec.key, '', 64);
        const v = safeText(
          rec.desc ?? rec.description ?? rec.value ?? rec.note ?? rec.role,
          '',
          maxValLen,
        );
        if (k) out[k] = v || k;
      }
      if (Object.keys(out).length >= maxItems) break;
    }
    return out;
  }
  if (typeof raw === 'string') {
    const out: Record<string, string> = {};
    for (const seg of raw.split(/[;|,\n]+/)) {
      const s = seg.trim();
      if (!s) continue;
      const paren = s.match(/^([^(]+)\(([^)]+)\)$/);
      if (paren) {
        const k = paren[1].trim().slice(0, 64);
        const v = paren[2].trim().slice(0, maxValLen);
        if (k) out[k] = v;
      } else {
        const colonIdx = s.search(/[:\-–—]/);
        if (colonIdx > 0) {
          const k = s.slice(0, colonIdx).trim().slice(0, 64);
          const v = s.slice(colonIdx + 1).trim().slice(0, maxValLen);
          if (k) out[k] = v || k;
        } else {
          out[s.slice(0, 64)] = '';
        }
      }
      if (Object.keys(out).length >= maxItems) break;
    }
    return out;
  }
  if (typeof raw === 'object') {
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      const cleanK = safeText(k, '', 64);
      if (!cleanK) continue;
      const cleanV =
        typeof v === 'string'
          ? safeText(v, '', maxValLen)
          : v !== null && v !== undefined
            ? safeText(String(v), '', maxValLen)
            : '';
      out[cleanK] = cleanV;
      if (Object.keys(out).length >= maxItems) break;
    }
    return out;
  }
  return {};
}

function normalizeTagList(raw: unknown, fallback: string[]): string[] {
  if (Array.isArray(raw)) {
    const list = raw
      .map((t) => safeText(String(t ?? ''), '', 40))
      .filter(Boolean)
      .slice(0, 12);
    return list.length > 0 ? list : fallback;
  }
  if (typeof raw === 'string') {
    const list = raw
      .split(/[,;|·\n]+/)
      .map((t) => t.trim().slice(0, 40))
      .filter(Boolean)
      .slice(0, 12);
    return list.length > 0 ? list : fallback;
  }
  return fallback;
}

function parseIsoTimestampFromLabel(label: string): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  comparable: number;
} | null {
  const m = String(label || '').match(
    /(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[^0-9]+(\d{1,2}):(\d{1,2}))?/,
  );
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const hour = m[4] ? Number(m[4]) : 0;
  const minute = m[5] ? Number(m[5]) : 0;
  if (
    !Number.isFinite(year) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return null;
  }
  const comparable =
    year * 100000000 + month * 1000000 + day * 10000 + hour * 100 + minute;
  return { year, month, day, hour, minute, comparable };
}

function normalizeBookKey(title?: string): string {
  return String(title || '')
    .trim()
    .toLowerCase()
    .replace(/[《》「」『』"'“”`]/g, '')
    .replace(/\s+/g, ' ');
}

export function createDefaultWebnovelMeta(
  rawProfile?: Partial<WebnovelProfile> | null,
  startTimeLabel?: string,
): MvuWebnovelMeta {
  const profile = normalizeWebnovelProfile(rawProfile || DEFAULT_WEBNOVEL_PROFILE);
  const assistant = getWebnovelAssistantMeta(profile.assistantId);
  const mainChars = normalizeRecordMap(profile.novelMainCharacters, 12, 180);

  return {
    assistantId: profile.assistantId,
    styleId: profile.styleId,
    cashBalance: 2000,
    assets: 'Phòng trọ thuê · Laptop làm việc',
    relationships: 'Độc thân · Chưa có mối quan hệ thân mật ngoài đời',
    narrative: {
      title: 'Đêm Gõ Chữ Đầu Tiên',
      lead: `Bản thảo "${profile.novelTitle}" đã sẵn sàng trên hậu đài ${profile.platform}.`,
      currentTime: startTimeLabel?.trim() || '2024-09-01 Chủ nhật 20:00',
      assistantHint: `${assistant.name}: Kiểm tra đại cương và mở màn Chương 1 ngay!`,
    },
    protagonist: {
      fullName: profile.fullName,
      penName: profile.penName,
      gender: profile.gender,
      age: profile.age,
      appearance: profile.appearance,
    },
    platform: {
      featuredWorks: {},
      contractPlatform: profile.platform,
      contractType: 'Chưa ký hợp đồng (Giai đoạn sách mới)',
      totalIncome: 0,
      workRating: 'Chưa đánh giá · Khởi động lạnh 0/50.000 chữ',
      readerHype: 'Sách mới vừa lập hồ sơ · 0 sưu tầm · 0 đặt mua',
    },
    novel: {
      title: profile.novelTitle,
      genre: profile.novelGenre,
      progress: '0 chữ / Chương 0 (Chuẩn bị mở màn)',
      tags: [...profile.novelTags],
      outline: profile.novelOutline,
      mainCharacters: mainChars,
      supportingCharacters: {},
      notes: {},
    },
  };
}

export function sanitizeMvuWebnovelMeta(
  raw: unknown,
  fallback?: Partial<MvuWebnovelMeta> | Partial<WebnovelProfile> | null,
): MvuWebnovelMeta | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const obj = raw as Record<string, unknown>;

  const base =
    fallback && 'narrative' in fallback
      ? ({
          ...createDefaultWebnovelMeta(),
          ...fallback,
        } as MvuWebnovelMeta)
      : createDefaultWebnovelMeta(fallback as Partial<WebnovelProfile> | null);

  const rawNarrative =
    obj.narrative && typeof obj.narrative === 'object'
      ? (obj.narrative as Record<string, unknown>)
      : {};
  const rawProtagonist =
    obj.protagonist && typeof obj.protagonist === 'object'
      ? (obj.protagonist as Record<string, unknown>)
      : {};
  const rawPlatform =
    obj.platform && typeof obj.platform === 'object'
      ? (obj.platform as Record<string, unknown>)
      : {};
  const rawNovel =
    obj.novel && typeof obj.novel === 'object'
      ? (obj.novel as Record<string, unknown>)
      : {};

  const assistantId: WebnovelAssistantId =
    obj.assistantId === 'tangyuan' || base.assistantId === 'tangyuan'
      ? 'tangyuan'
      : 'zhagao';
  const styleId: WebnovelStyleId =
    obj.styleId === 'hanhan' ||
    obj.styleId === 'maboyong' ||
    obj.styleId === 'liuzhenyun' ||
    obj.styleId === 'maoni'
      ? obj.styleId
      : base.styleId || 'maoni';

  const notesMap = normalizeRecordMap(
    rawNovel.notes ?? obj.notes,
    8,
    200,
  );

  const mainChars = normalizeRecordMap(
    rawNovel.mainCharacters ?? obj.mainCharacters,
    12,
    200,
  );
  const supportChars = normalizeRecordMap(
    rawNovel.supportingCharacters ?? obj.supportingCharacters,
    16,
    200,
  );
  const featuredWorks = normalizeRecordMap(
    rawPlatform.featuredWorks ?? obj.featuredWorks,
    12,
    180,
  );

  return {
    assistantId,
    styleId,
    cashBalance: parseMoneyRmb(
      obj.cashBalance ?? rawPlatform.cashBalance ?? rawProtagonist.cashBalance,
      base.cashBalance ?? 2000,
    ),
    assets: safeText(
      obj.assets ?? rawPlatform.assets ?? rawProtagonist.assets,
      base.assets || 'Phòng trọ thuê · Laptop làm việc',
      300,
    ),
    relationships: safeText(
      obj.relationships ??
        rawProtagonist.relationships ??
        rawNarrative.relationships,
      base.relationships || 'Độc thân · Chưa có mối quan hệ thân mật ngoài đời',
      300,
    ),
    narrative: {
      title: safeText(
        rawNarrative.title ?? obj.turnTitle ?? obj.sceneTitle,
        base.narrative.title,
        100,
      ),
      lead: safeText(
        rawNarrative.lead ?? obj.lead,
        base.narrative.lead,
        180,
      ),
      currentTime: safeText(
        rawNarrative.currentTime ?? obj.currentTime,
        base.narrative.currentTime,
        64,
      ),
      assistantHint: safeText(
        rawNarrative.assistantHint ?? obj.assistantHint,
        base.narrative.assistantHint,
        180,
      ),
    },
    protagonist: {
      fullName: safeText(
        rawProtagonist.fullName ?? obj.fullName,
        base.protagonist.fullName,
        80,
      ),
      penName: safeText(
        rawProtagonist.penName ?? obj.penName,
        base.protagonist.penName,
        80,
      ),
      gender: safeText(
        rawProtagonist.gender ?? obj.gender,
        base.protagonist.gender,
        30,
      ),
      age: clampInt(
        rawProtagonist.age ?? obj.age,
        12,
        90,
        base.protagonist.age,
      ),
      appearance: safeText(
        rawProtagonist.appearance ?? obj.appearance,
        base.protagonist.appearance,
        300,
      ),
    },
    platform: {
      featuredWorks:
        Object.keys(featuredWorks).length > 0
          ? featuredWorks
          : base.platform.featuredWorks,
      contractPlatform: safeText(
        rawPlatform.contractPlatform ?? obj.contractPlatform,
        base.platform.contractPlatform,
        80,
      ),
      contractType: safeText(
        rawPlatform.contractType ?? obj.contractType,
        base.platform.contractType,
        140,
      ),
      totalIncome: parseMoneyRmb(
        rawPlatform.totalIncome ?? obj.totalIncome,
        base.platform.totalIncome,
      ),
      workRating: safeText(
        rawPlatform.workRating ?? obj.workRating,
        base.platform.workRating,
        160,
      ),
      readerHype: safeText(
        rawPlatform.readerHype ?? obj.readerHype,
        base.platform.readerHype,
        220,
      ),
    },
    novel: {
      title: safeText(rawNovel.title ?? obj.novelTitle, base.novel.title, 100),
      genre: safeText(rawNovel.genre ?? obj.novelGenre, base.novel.genre, 80),
      progress: safeText(
        rawNovel.progress ?? obj.progress,
        base.novel.progress,
        120,
      ),
      tags: normalizeTagList(rawNovel.tags ?? obj.tags, base.novel.tags),
      outline: safeText(
        rawNovel.outline ?? obj.outline,
        base.novel.outline,
        600,
      ),
      mainCharacters:
        Object.keys(mainChars).length > 0 ? mainChars : base.novel.mainCharacters,
      supportingCharacters:
        Object.keys(supportChars).length > 0
          ? supportChars
          : base.novel.supportingCharacters,
      notes:
        Object.keys(notesMap).length > 0
          ? notesMap
          : base.novel.notes,
    },
  };
}

export function mergeMvuWebnovelMeta(
  prev?: MvuWebnovelMeta,
  incoming?: MvuWebnovelMeta,
): MvuWebnovelMeta | undefined {
  if (!prev && !incoming) return undefined;
  if (!prev) return incoming;
  if (!incoming) return prev;

  // Monotonic time check
  const prevParsedTime = parseIsoTimestampFromLabel(prev.narrative.currentTime);
  const nextParsedTime = parseIsoTimestampFromLabel(
    incoming.narrative.currentTime,
  );
  const keepPrevTime =
    prevParsedTime &&
    nextParsedTime &&
    nextParsedTime.comparable < prevParsedTime.comparable;

  const currentTime = keepPrevTime
    ? prev.narrative.currentTime
    : incoming.narrative.currentTime || prev.narrative.currentTime;

  // Age only increments cleanly on year rollover (or explicit valid bump >= prev.age)
  let nextAge = prev.protagonist.age;
  if (
    prevParsedTime &&
    nextParsedTime &&
    nextParsedTime.year > prevParsedTime.year &&
    incoming.protagonist.age >= prev.protagonist.age
  ) {
    nextAge = prev.protagonist.age + (nextParsedTime.year - prevParsedTime.year);
  } else if (
    incoming.protagonist.age > prev.protagonist.age &&
    incoming.protagonist.age - prev.protagonist.age <= 2
  ) {
    nextAge = incoming.protagonist.age;
  }

  // Detect new-book switch so supportingCharacters / notes reset cleanly while archiving old book
  const prevBookKey = normalizeBookKey(prev.novel.title);
  const nextBookKey = normalizeBookKey(incoming.novel.title);
  const switchedBook = Boolean(prevBookKey && nextBookKey && prevBookKey !== nextBookKey);

  const mergedFeaturedWorks: Record<string, string> = {
    ...(prev.platform.featuredWorks || {}),
    ...(incoming.platform.featuredWorks || {}),
  };
  if (switchedBook && prev.novel.title && !mergedFeaturedWorks[prev.novel.title]) {
    mergedFeaturedWorks[prev.novel.title] = `${prev.novel.genre} · ${prev.novel.progress}`;
  }

  const mergedNotesRaw: Record<string, string> = switchedBook
    ? { ...(incoming.novel.notes || {}) }
    : {
        ...(prev.novel.notes || {}),
        ...(incoming.novel.notes || {}),
      };
  const cappedNotes: Record<string, string> = {};
  const noteEntries = Object.entries(mergedNotesRaw);
  for (const [k, v] of noteEntries.slice(Math.max(0, noteEntries.length - 8))) {
    cappedNotes[k] = v;
  }

  return {
    assistantId: incoming.assistantId || prev.assistantId || 'zhagao',
    styleId: incoming.styleId || prev.styleId || 'maoni',
    cashBalance:
      typeof incoming.cashBalance === 'number' &&
      Number.isFinite(incoming.cashBalance)
        ? Math.max(0, Math.round(incoming.cashBalance))
        : prev.cashBalance ?? 2000,
    assets:
      incoming.assets ||
      prev.assets ||
      'Phòng trọ thuê · Laptop làm việc',
    relationships:
      incoming.relationships ||
      prev.relationships ||
      'Độc thân · Chưa có mối quan hệ thân mật ngoài đời',
    narrative: {
      title: incoming.narrative.title || prev.narrative.title,
      lead: incoming.narrative.lead || prev.narrative.lead,
      currentTime,
      assistantHint:
        incoming.narrative.assistantHint || prev.narrative.assistantHint,
    },
    protagonist: {
      fullName: incoming.protagonist.fullName || prev.protagonist.fullName,
      penName: incoming.protagonist.penName || prev.protagonist.penName,
      gender: incoming.protagonist.gender || prev.protagonist.gender,
      age: nextAge,
      appearance: incoming.protagonist.appearance || prev.protagonist.appearance,
    },
    platform: {
      featuredWorks: mergedFeaturedWorks,
      contractPlatform:
        incoming.platform.contractPlatform || prev.platform.contractPlatform,
      contractType: incoming.platform.contractType || prev.platform.contractType,
      totalIncome: Math.max(
        prev.platform.totalIncome || 0,
        incoming.platform.totalIncome || 0,
      ),
      workRating: incoming.platform.workRating || prev.platform.workRating,
      readerHype: incoming.platform.readerHype || prev.platform.readerHype,
    },
    novel: {
      title: incoming.novel.title || prev.novel.title,
      genre: incoming.novel.genre || prev.novel.genre,
      progress: incoming.novel.progress || prev.novel.progress,
      tags:
        incoming.novel.tags?.length > 0
          ? incoming.novel.tags
          : switchedBook
            ? []
            : prev.novel.tags,
      outline: incoming.novel.outline || (switchedBook ? '' : prev.novel.outline),
      mainCharacters:
        Object.keys(incoming.novel.mainCharacters || {}).length > 0
          ? incoming.novel.mainCharacters
          : switchedBook
            ? {}
            : prev.novel.mainCharacters,
      supportingCharacters: switchedBook
        ? { ...(incoming.novel.supportingCharacters || {}) }
        : {
            ...(prev.novel.supportingCharacters || {}),
            ...(incoming.novel.supportingCharacters || {}),
          },
      notes: cappedNotes,
    },
  };
}

export function parseWebnovelHudFromText(
  rawText: string,
  fallback?: MvuWebnovelMeta | null,
): MvuWebnovelMeta | undefined {
  const source = String(rawText || '');
  const headerRe =
    /✍️?\s*\[KHỞI\s*ĐIỂM\s*[·|]\s*HỒ\s*SƠ\s*TÁC\s*GIẢ\s*&\s*SÁNG\s*TÁC\s*HUD\]/i;
  const match = headerRe.exec(source);
  if (!match) return undefined;

  const hudSlice = source
    .slice(match.index)
    .split(/<(?:mvu_state|lk_choices|UpdateVariable)\b/i)[0]
    .trim();
  const lines = hudSlice
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const base = fallback || createDefaultWebnovelMeta();

  let currentTime = base.narrative.currentTime;
  let title = base.narrative.title;
  let lead = base.narrative.lead;
  let assistantHint = base.narrative.assistantHint;
  let penName = base.protagonist.penName;
  let fullName = base.protagonist.fullName;
  let gender = base.protagonist.gender;
  let age = base.protagonist.age;
  let contractPlatform = base.platform.contractPlatform;
  let contractType = base.platform.contractType;
  let totalIncome = base.platform.totalIncome;
  let cashBalance = base.cashBalance ?? 2000;
  let assets = base.assets || 'Phòng trọ thuê · Laptop làm việc';
  let relationships =
    base.relationships || 'Độc thân · Chưa có mối quan hệ thân mật ngoài đời';
  let workRating = base.platform.workRating;
  let readerHype = base.platform.readerHype;
  let novelTitle = base.novel.title;
  let novelGenre = base.novel.genre;
  let progress = base.novel.progress;
  let tags = base.novel.tags;
  let mainCharacters = base.novel.mainCharacters;
  let supportingCharacters = base.novel.supportingCharacters;

  for (const line of lines) {
    if (/^📅\s*Thời\s*gian\s*:/i.test(line)) {
      currentTime = line.replace(/^📅\s*Thời\s*gian\s*:\s*/i, '').trim() || currentTime;
    } else if (/^📌\s*Tiêu\s*đề\s*lượt\s*:/i.test(line)) {
      const body = line.replace(/^📌\s*Tiêu\s*đề\s*lượt\s*:\s*/i, '');
      const [left, right] = body.split(/\|\s*💬\s*Lời\s*dẫn\s*:\s*/i);
      if (left?.trim()) title = left.trim();
      if (right?.trim()) lead = right.trim();
    } else if (/^👤\s*Tác\s*giả\s*:/i.test(line)) {
      const body = line.replace(/^👤\s*Tác\s*giả\s*:\s*/i, '').trim();
      const authorMatch = body.match(
        /^(.+?)\s*\(([^)·]+)(?:[·,]\s*([^),]+))?(?:[·,]\s*(\d+)\s*tuổi)?\)/i,
      );
      if (authorMatch) {
        if (authorMatch[1]?.trim()) penName = authorMatch[1].trim();
        if (authorMatch[2]?.trim()) fullName = authorMatch[2].trim();
        if (authorMatch[3]?.trim()) gender = authorMatch[3].trim();
        if (authorMatch[4]) age = clampInt(authorMatch[4], 12, 90, age);
      } else if (body) {
        penName = body;
      }
    } else if (/^🏢\s*Nền\s*tảng\s*:/i.test(line)) {
      const body = line.replace(/^🏢\s*Nền\s*tảng\s*:\s*/i, '');
      const [plat, contract] = body.split(/\|\s*📝\s*Hợp\s*đồng\s*:\s*/i);
      if (plat?.trim()) contractPlatform = plat.trim();
      if (contract?.trim()) contractType = contract.trim();
    } else if (/^💰\s*Thu\s*nhập\s*tích\s*lũy\s*:/i.test(line)) {
      totalIncome = parseMoneyRmb(
        line.replace(/^💰\s*Thu\s*nhập\s*tích\s*lũy\s*:\s*/i, ''),
        totalIncome,
      );
    } else if (
      /^🏦\s*Số\s*dư\s*khả\s*dụng\s*:/i.test(line) ||
      /💎\s*Tài\s*sản\s*:/i.test(line)
    ) {
      const body = line.replace(/^🏦\s*Số\s*dư\s*khả\s*dụng\s*:\s*/i, '');
      const [cashPart, assetsPart] = body.split(/\|\s*💎\s*Tài\s*sản\s*:\s*/i);
      if (cashPart?.trim() && !/^💎\s*Tài\s*sản/i.test(cashPart.trim())) {
        cashBalance = parseMoneyRmb(cashPart, cashBalance);
      }
      if (assetsPart?.trim()) {
        assets = assetsPart.trim();
      } else {
        const directAssets = line.match(/💎\s*Tài\s*sản\s*:\s*(.+)$/i);
        if (directAssets?.[1]?.trim()) assets = directAssets[1].trim();
      }
    } else if (/^❤️?\s*Quan\s*hệ\s*(?:&\s*Hẹn\s*hò)?\s*:/i.test(line)) {
      relationships =
        line
          .replace(/^❤️?\s*Quan\s*hệ\s*(?:&\s*Hẹn\s*hò)?\s*:\s*/i, '')
          .trim() || relationships;
    } else if (/^📖\s*Tiểu\s*thuyết\s*:/i.test(line)) {
      const body = line.replace(/^📖\s*Tiểu\s*thuyết\s*:\s*/i, '').trim();
      const bookMatch = body.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
      if (bookMatch) {
        novelTitle = bookMatch[1].trim() || novelTitle;
        novelGenre = bookMatch[2].trim() || novelGenre;
      } else if (body) {
        novelTitle = body;
      }
    } else if (/^📊\s*Tiến\s*độ\s*:/i.test(line)) {
      progress = line.replace(/^📊\s*Tiến\s*độ\s*:\s*/i, '').trim() || progress;
    } else if (/^🏅\s*Đánh\s*giá\s*:/i.test(line)) {
      workRating = line.replace(/^🏅\s*Đánh\s*giá\s*:\s*/i, '').trim() || workRating;
    } else if (/^🔥\s*Sức\s*hút\s*độc\s*giả\s*:/i.test(line)) {
      readerHype = line.replace(/^🔥\s*Sức\s*hút\s*độc\s*giả\s*:\s*/i, '').trim() || readerHype;
    } else if (/^🏷️?\s*Thẻ\s*:/i.test(line)) {
      tags = normalizeTagList(line.replace(/^🏷️?\s*Thẻ\s*:\s*/i, ''), tags);
    } else if (/^🎭\s*Nhân\s*vật\s*chính\s*truyện\s*:/i.test(line)) {
      const parsed = normalizeRecordMap(
        line.replace(/^🎭\s*Nhân\s*vật\s*chính\s*truyện\s*:\s*/i, ''),
        12,
        200,
      );
      if (Object.keys(parsed).length > 0) mainCharacters = parsed;
    } else if (/^👥\s*Nhân\s*vật\s*phụ/i.test(line)) {
      const body = line.replace(/^👥\s*Nhân\s*vật\s*phụ(?:\s*&\s*Ghi\s*chú)?\s*:\s*/i, '');
      const parsed = normalizeRecordMap(body, 16, 200);
      if (Object.keys(parsed).length > 0) supportingCharacters = parsed;
    } else if (/^💡\s*Gợi\s*ý\s*trợ\s*lý/i.test(line)) {
      assistantHint =
        line.replace(/^💡\s*Gợi\s*ý\s*trợ\s*lý(?:\s*\([^)]*\))?\s*:\s*/i, '').trim() ||
        assistantHint;
    }
  }

  return {
    ...base,
    cashBalance,
    assets,
    relationships,
    narrative: {
      title,
      lead,
      currentTime,
      assistantHint,
    },
    protagonist: {
      ...base.protagonist,
      fullName,
      penName,
      gender,
      age,
    },
    platform: {
      ...base.platform,
      contractPlatform,
      contractType,
      totalIncome,
      workRating,
      readerHype,
    },
    novel: {
      ...base.novel,
      title: novelTitle,
      genre: novelGenre,
      progress,
      tags,
      mainCharacters,
      supportingCharacters,
    },
  };
}

export function syncWebnovelSnapshotFromMeta(
  meta: MvuWebnovelMeta,
  basePrev?: MvuSnapshot | null,
  mcName?: string,
): MvuSnapshot {
  const prevDestiny: MvuDestinyProfile = basePrev?.destiny || ({} as MvuDestinyProfile);
  const authorDisplay =
    meta.protagonist.penName ||
    meta.protagonist.fullName ||
    mcName ||
    prevDestiny.name ||
    'Tác giả';

  const existingRels = Array.isArray(basePrev?.relations) ? basePrev.relations : [];
  const hasMatOng = existingRels.some((r) =>
    /mật\s*ong|biên\s*tập/i.test(r.name || ''),
  );
  const nextRels: MvuRelationItem[] = hasMatOng
    ? existingRels
    : [
        {
          name: 'Mật Ong (Biên tập viên phụ trách)',
          kind: 'Biên tập viên',
          realm: 'BTV Chuyên Trách',
          faction: meta.platform.contractPlatform,
          attitude: 'Tsundere · Khắt khe nhưng âm thầm nâng đỡ',
          affinity: 38,
          statusNote: `Phụ trách duyệt hợp đồng & đề cử trên ${meta.platform.contractPlatform}.`,
        },
        ...existingRels,
      ];

  return {
    ...(basePrev || {}),
    destiny: {
      ...prevDestiny,
      name: authorDisplay,
      title: `Tác giả ${meta.platform.contractPlatform}`,
      realm: meta.platform.workRating,
      aptitude: meta.novel.genre,
      bodyStatus: `${meta.protagonist.gender}, ${meta.protagonist.age} tuổi`,
      faction: meta.platform.contractPlatform,
      location: meta.narrative.currentTime,
    },
    vitals: {
      ...(basePrev?.vitals || {}),
      hp: basePrev?.vitals?.hp || { current: 100, max: 100 },
      condition: meta.narrative.title,
      currency: `Khả dụng ¥${(meta.cashBalance ?? 0).toLocaleString('en-US')} · Tích lũy ¥${meta.platform.totalIncome.toLocaleString('en-US')} tệ`,
      reputation: meta.platform.readerHype,
    },
    techniques: basePrev?.techniques || [],
    inventory: basePrev?.inventory || [],
    relations: nextRels,
    webnovel: meta,
  };
}
