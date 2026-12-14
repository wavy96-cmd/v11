import type {
  MvuDongKinhMeta,
  MvuDongKinhRelation,
  MvuDongKinhReputation,
  MvuDongKinhTodoItem,
  MvuRelationItem,
  MvuSnapshot,
} from '../types/ark';
import { repairTruncatedJson } from './saveParser';

export interface DongKinhJsonPatchOp {
  op: 'replace' | 'add' | 'remove';
  path: string;
  value?: unknown;
}

const DEFAULT_FACTION_LIST: ReadonlyArray<{
  canonical: string;
  aliases: string[];
  defaultFame: number;
  defaultAttitude: string;
}> = [
  {
    canonical: 'Phủ Khai Phong',
    aliases: ['nha mon phu khai phong', 'phu khai phong', 'quan phu', 'nha mon'],
    defaultFame: 8,
    defaultAttitude: 'Xưa nay chưa từng qua lại',
  },
  {
    canonical: 'Đồn tuần tra quân sự',
    aliases: ['diem tuan canh', 'don tuan tra quan su', 'don tuan tra', 'linh tuan'],
    defaultFame: 15,
    defaultAttitude: 'Lính tuần đêm đã nhẵn mặt',
  },
  {
    canonical: 'Láng giềng trong phố',
    aliases: ['hang xom lang gieng', 'lang gieng trong pho', 'lang gieng', 'hang xom'],
    defaultFame: 40,
    defaultAttitude: 'Nhẵn mặt, giao tình chào hỏi',
  },
  {
    canonical: 'Lão hành khu Ngõa Thị',
    aliases: [
      'trum phuong rap ngo',
      'lao hanh khu ngoa thi',
      'ngoa thi',
      'hanh lao',
      'trum phuong',
    ],
    defaultFame: 12,
    defaultAttitude: 'Xưa nay chưa từng qua lại',
  },
  {
    canonical: 'Chùa Tương Quốc',
    aliases: ['chua tuong quoc', 'chua dai tuong quoc'],
    defaultFame: 10,
    defaultAttitude: 'Đã vài bận ghé chơi chợ phiên trong chùa',
  },
  {
    canonical: 'Cung cấm',
    aliases: ['cung cam', 'hoang cung', 'noi dinh'],
    defaultFame: 0,
    defaultAttitude: 'Xưa nay chưa từng qua lại',
  },
];

function foldKey(input: string): string {
  return String(input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  const n = typeof val === 'number' ? val : Number(String(val ?? '').replace(/[^0-9.-]/g, ''));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function cleanStr(val: unknown, fallback = '', maxLen = 260): string {
  if (val === null || val === undefined) return fallback;
  const s = String(val).replace(/\s+/g, ' ').trim();
  return s ? s.slice(0, maxLen) : fallback;
}

export function createDefaultDongKinhMeta(): MvuDongKinhMeta {
  return {
    time: {
      era: 'Năm Tuyên Hòa thứ sáu',
      date: 'Ngày 15 tháng Hai',
      hour: 'Canh năm',
      weather: 'Sương mù mỏng chưa tan, bầu trời xanh xám',
      solarTerm: 'Tiết Hoa Triều đang đến gần',
    },
    affairs: {
      rumor: 'Đầu ngõ kháo nhau tiệm trà nhà họ Lý vừa nhập một lô bánh trà Kiến Châu',
      market: 'Giá gạo ổn định, củi than hơi tăng nhẹ',
      curfew: 'Canh năm, các cổng thành chưa mở, lệnh giới nghiêm ban đêm đã gỡ bỏ',
      courtSituation: 'Vùng Hà Bắc yên ổn, việc thu gom Hoa Thạch Cương vừa tạm lắng',
    },
    travel: {
      location: 'Gian nhà ở lối ngõ hẹp phía tây cầu Kim Lương, mạn tây châu thành',
      destination: 'Chưa định',
    },
    wealth: {
      cash: 2400,
      silver: 0,
      estate: 'Chút vốn liếng đất đai nhỏ, một căn nhà có sân vườn',
    },
    relations: [
      {
        name: 'Yến Nhi',
        title: 'Người hầu gái trong nhà',
        affinity: 70,
        recentNote: 'Sáng sớm nhóm lửa đun nước, bưng trà đứng chờ ngoài cửa',
      },
      {
        name: 'Mạnh Nguyên Lão',
        title: 'Cư sĩ U Lan nhà bên',
        affinity: 55,
        recentNote:
          'Hôm qua ngồi nghe kể chuyện tếu suốt nửa ngày ở rạp Tây Oa, trong bụng đang ắp đầy chuyện mới lạ',
      },
    ],
    reputation: DEFAULT_FACTION_LIST.map((f) => ({
      faction: f.canonical,
      fame: f.defaultFame,
      attitude: f.defaultAttitude,
    })),
    tasks: {
      current: 'Sáng sớm trở dậy, Yến Nhi chuẩn bị trà nóng, hỏi hôm nay có ra ngoài không',
      todos: [
        {
          title: 'Mua sắm gạo bột',
          detail: 'Gạo bột trong nhà sắp cạn, sai Yến Nhi đi một chuyến ra chợ Úng Thị Tử',
        },
      ],
    },
  };
}

export function createEmptyDongKinhMeta(): MvuDongKinhMeta {
  return {
    time: {
      era: '',
      date: '',
      hour: '',
      weather: '',
      solarTerm: '',
    },
    affairs: {
      rumor: '',
      market: '',
      curfew: '',
      courtSituation: '',
    },
    travel: {
      location: '',
      destination: '',
    },
    wealth: {
      cash: 0,
      silver: 0,
      estate: '',
    },
    relations: [],
    reputation: [],
    tasks: {
      current: '',
      todos: [],
    },
  };
}

const DONG_KINH_PATCH_ROOT_KEYS = new Set([
  'thoi gian',
  'the su',
  'hanh tung',
  'tai san',
  'tui tien',
  'quan he',
  'danh tieng',
  'cong viec',
  'su viec',
  'time',
  'affairs',
  'travel',
  'wealth',
  'reputation',
  'tasks',
  'cash',
  'silver',
]);

export function isDongKinhJsonPatchOps(ops: DongKinhJsonPatchOp[]): boolean {
  if (!Array.isArray(ops) || ops.length === 0) return false;
  return ops.some((op) => {
    if (!op || typeof op.path !== 'string') return false;
    const firstSeg = op.path.split('/').slice(1)[0] || '';
    return DONG_KINH_PATCH_ROOT_KEYS.has(foldKey(unescapeJsonPointerSegment(firstSeg)));
  });
}

function resolveCanonicalFactionName(rawName: string): string {
  const folded = foldKey(rawName);
  for (const f of DEFAULT_FACTION_LIST) {
    if (folded === foldKey(f.canonical) || f.aliases.includes(folded)) {
      return f.canonical;
    }
  }
  return cleanStr(rawName, '', 64);
}

function pickKey(
  obj: Record<string, unknown> | undefined | null,
  candidates: string[],
): unknown {
  if (!obj || typeof obj !== 'object') return undefined;
  for (const key of candidates) {
    if (key in obj && obj[key] !== undefined) return obj[key];
  }
  const lowered = new Map<string, unknown>();
  for (const [k, v] of Object.entries(obj)) {
    lowered.set(foldKey(k), v);
  }
  for (const key of candidates) {
    const f = foldKey(key);
    if (lowered.has(f)) return lowered.get(f);
  }
  return undefined;
}

export function sanitizeMvuDongKinhMeta(raw: unknown): MvuDongKinhMeta | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const rec = raw as Record<string, unknown>;
  const empty = createEmptyDongKinhMeta();

  const rawTime = pickKey(rec, ['time', 'Thời gian', 'thoiGian', 'thoi_gian']) as
    | Record<string, unknown>
    | undefined;
  const rawAffairs = pickKey(rec, ['affairs', 'Thế sự', 'theSu', 'the_su']) as
    | Record<string, unknown>
    | undefined;
  const rawTravel = pickKey(rec, ['travel', 'Hành tung', 'hanhTung', 'hanh_tung']) as
    | Record<string, unknown>
    | undefined;
  const rawWealth = pickKey(rec, [
    'wealth',
    'Tài sản',
    'Túi tiền',
    'taiSan',
    'tuiTien',
  ]) as Record<string, unknown> | undefined;
  const rawRelations = pickKey(rec, [
    'relations',
    'Quan hệ',
    'Mối quan hệ',
    'quanHe',
  ]);
  const rawReputation = pickKey(rec, [
    'reputation',
    'Danh tiếng',
    'danhTieng',
    'danh_tieng',
  ]);
  const rawTasks = pickKey(rec, [
    'tasks',
    'Công việc',
    'Sự việc',
    'congViec',
    'suViec',
  ]) as Record<string, unknown> | undefined;

  const hasAnyField = Boolean(
    rawTime ||
      rawAffairs ||
      rawTravel ||
      rawWealth ||
      rawRelations ||
      rawReputation ||
      rawTasks,
  );
  if (!hasAnyField) return undefined;

  const time = {
    era: cleanStr(pickKey(rawTime, ['era', 'Niên hiệu']), empty.time.era, 80),
    date: cleanStr(pickKey(rawTime, ['date', 'Ngày tháng']), empty.time.date, 80),
    hour: cleanStr(pickKey(rawTime, ['hour', 'Giờ khắc']), empty.time.hour, 60),
    weather: cleanStr(
      pickKey(rawTime, ['weather', 'Thời tiết']),
      empty.time.weather,
      160,
    ),
    solarTerm: cleanStr(
      pickKey(rawTime, ['solarTerm', 'Tiết khí']),
      empty.time.solarTerm,
      120,
    ),
  };

  const affairs = {
    rumor: cleanStr(
      pickKey(rawAffairs, ['rumor', 'Tin đồn']),
      empty.affairs.rumor,
      260,
    ),
    market: cleanStr(
      pickKey(rawAffairs, ['market', 'Tình hình thị trường']),
      empty.affairs.market,
      220,
    ),
    curfew: cleanStr(
      pickKey(rawAffairs, ['curfew', 'Lệnh giới nghiêm']),
      empty.affairs.curfew,
      220,
    ),
    courtSituation: cleanStr(
      pickKey(rawAffairs, [
        'courtSituation',
        'Tình hình triều chính',
        'Cục diện triều chính',
      ]),
      empty.affairs.courtSituation,
      240,
    ),
  };

  const travel = {
    location: cleanStr(
      pickKey(rawTravel, ['location', 'Nơi ở', 'Vị trí']),
      empty.travel.location,
      180,
    ),
    destination: cleanStr(
      pickKey(rawTravel, ['destination', 'Điểm đến']),
      empty.travel.destination,
      140,
    ),
  };

  const wealth = {
    cash: clampNum(
      pickKey(rawWealth, ['cash', 'Tiền mặt', 'Tiền đồng']),
      0,
      200000,
      empty.wealth.cash,
    ),
    silver: clampNum(
      pickKey(rawWealth, ['silver', 'Lượng bạc', 'Bạc vụn']),
      0,
      1000,
      empty.wealth.silver,
    ),
    estate: cleanStr(
      pickKey(rawWealth, ['estate', 'Gia sản']),
      empty.wealth.estate,
      240,
    ),
  };

  const relations: MvuDongKinhRelation[] = [];
  if (Array.isArray(rawRelations)) {
    for (const item of rawRelations) {
      if (!item || typeof item !== 'object') continue;
      const r = item as Record<string, unknown>;
      const name = cleanStr(pickKey(r, ['name', 'Tên']), '', 64);
      if (!name) continue;
      relations.push({
        name,
        title: cleanStr(
          pickKey(r, ['title', 'Cách xưng hô', 'Xưng hô']),
          '',
          80,
        ),
        affinity: clampNum(
          pickKey(r, ['affinity', 'Thiện cảm', 'Hảo cảm']),
          0,
          100,
          0,
        ),
        recentNote: cleanStr(
          pickKey(r, ['recentNote', 'Tình hình gần đây', 'Gần đây']),
          '',
          220,
        ),
        ...(typeof r.delta === 'number' && Number.isFinite(r.delta) && r.delta !== 0
          ? { delta: Math.round(r.delta) }
          : {}),
      });
    }
  } else if (rawRelations && typeof rawRelations === 'object') {
    for (const [keyName, val] of Object.entries(
      rawRelations as Record<string, unknown>,
    )) {
      if (!val || typeof val !== 'object') continue;
      const r = val as Record<string, unknown>;
      const name = cleanStr(keyName, '', 64);
      if (!name) continue;
      relations.push({
        name,
        title: cleanStr(
          pickKey(r, ['title', 'Cách xưng hô', 'Xưng hô']),
          '',
          80,
        ),
        affinity: clampNum(
          pickKey(r, ['affinity', 'Thiện cảm', 'Hảo cảm']),
          0,
          100,
          0,
        ),
        recentNote: cleanStr(
          pickKey(r, ['recentNote', 'Tình hình gần đây', 'Gần đây']),
          '',
          220,
        ),
      });
    }
  }

  const repByCanonical = new Map<string, MvuDongKinhReputation>();
  if (Array.isArray(rawReputation)) {
    for (const item of rawReputation) {
      if (!item || typeof item !== 'object') continue;
      const r = item as Record<string, unknown>;
      const rawFaction = cleanStr(pickKey(r, ['faction', 'name', 'Thế lực']), '', 64);
      if (!rawFaction) continue;
      const canonical = resolveCanonicalFactionName(rawFaction);
      if (!canonical) continue;
      const prev = repByCanonical.get(canonical);
      repByCanonical.set(canonical, {
        faction: canonical,
        fame: clampNum(
          pickKey(r, ['fame', 'Danh vọng', 'Uy tín']),
          0,
          100,
          prev?.fame ?? 0,
        ),
        attitude: cleanStr(
          pickKey(r, ['attitude', 'Thái độ']),
          prev?.attitude || '',
          160,
        ),
        ...(typeof r.delta === 'number' && Number.isFinite(r.delta) && r.delta !== 0
          ? { delta: Math.round(r.delta) }
          : {}),
      });
    }
  } else if (rawReputation && typeof rawReputation === 'object') {
    for (const [rawFaction, val] of Object.entries(
      rawReputation as Record<string, unknown>,
    )) {
      if (!val || typeof val !== 'object') continue;
      const r = val as Record<string, unknown>;
      const canonical = resolveCanonicalFactionName(rawFaction);
      if (!canonical) continue;
      const prev = repByCanonical.get(canonical);
      repByCanonical.set(canonical, {
        faction: canonical,
        fame: clampNum(
          pickKey(r, ['fame', 'Danh vọng', 'Uy tín']),
          0,
          100,
          prev?.fame ?? 0,
        ),
        attitude: cleanStr(
          pickKey(r, ['attitude', 'Thái độ']),
          prev?.attitude || '',
          160,
        ),
      });
    }
  }

  const todos: MvuDongKinhTodoItem[] = [];
  const rawTodos = pickKey(rawTasks, ['todos', 'Việc cần làm', 'Cần làm']);
  if (Array.isArray(rawTodos)) {
    for (const item of rawTodos) {
      if (!item || typeof item !== 'object') continue;
      const t = item as Record<string, unknown>;
      const title = cleanStr(pickKey(t, ['title', 'name', 'Tên']), '', 90);
      if (!title) continue;
      todos.push({
        title,
        detail: cleanStr(pickKey(t, ['detail', 'value', 'Tiến độ']), '', 200),
      });
    }
  } else if (rawTodos && typeof rawTodos === 'object') {
    for (const [k, v] of Object.entries(rawTodos as Record<string, unknown>)) {
      const title = cleanStr(k, '', 90);
      if (!title) continue;
      todos.push({
        title,
        detail: cleanStr(v, '', 200),
      });
    }
  }

  const tasks = {
    current: cleanStr(
      pickKey(rawTasks, ['current', 'Việc hiện tại', 'Hiện tại']),
      empty.tasks.current,
      240,
    ),
    todos: todos.slice(0, 5),
  };

  return {
    time,
    affairs,
    travel,
    wealth,
    relations: relations.slice(0, 12),
    reputation: Array.from(repByCanonical.values()),
    tasks,
    ...(typeof rec.cashDelta === 'number' &&
    Number.isFinite(rec.cashDelta) &&
    rec.cashDelta !== 0
      ? { cashDelta: Math.round(rec.cashDelta) }
      : {}),
    ...(typeof rec.silverDelta === 'number' &&
    Number.isFinite(rec.silverDelta) &&
    rec.silverDelta !== 0
      ? { silverDelta: Math.round(rec.silverDelta) }
      : {}),
  };
}

function unescapeJsonPointerSegment(seg: string): string {
  return seg.replace(/~1/g, '/').replace(/~0/g, '~');
}

function tryParseJsonPatchArray(rawJson: string): DongKinhJsonPatchOp[] {
  const cleaned = String(rawJson || '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  if (!cleaned) return [];

  const attempt = (s: string): DongKinhJsonPatchOp[] | null => {
    try {
      const parsed = JSON.parse(s);
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      const ops: DongKinhJsonPatchOp[] = [];
      for (const item of arr) {
        if (!item || typeof item !== 'object') continue;
        const rec = item as Record<string, unknown>;
        const opRaw = String(rec.op || '').trim().toLowerCase();
        const path = String(rec.path || '').trim();
        if (
          (opRaw === 'replace' || opRaw === 'add' || opRaw === 'remove') &&
          path.startsWith('/')
        ) {
          ops.push({
            op: opRaw,
            path,
            ...(rec.value !== undefined ? { value: rec.value } : {}),
          });
        }
      }
      return ops.length > 0 ? ops : null;
    } catch {
      return null;
    }
  };

  const direct = attempt(cleaned);
  if (direct) return direct;

  const firstBracket = cleaned.indexOf('[');
  const lastBracket = cleaned.lastIndexOf(']');
  if (firstBracket >= 0 && lastBracket > firstBracket) {
    const sliced = attempt(cleaned.slice(firstBracket, lastBracket + 1));
    if (sliced) return sliced;
  }
  if (firstBracket >= 0) {
    const repaired = attempt(repairTruncatedJson(cleaned.slice(firstBracket)));
    if (repaired) return repaired;
  }
  return [];
}

/**
 * Extracts RFC 6902 JSONPatch operations from `<UpdateVariable><JSONPatch>...</JSONPatch></UpdateVariable>`.
 */
export function extractDongKinhJsonPatchFromText(
  rawText: string,
  options?: { requireClosed?: boolean },
): DongKinhJsonPatchOp[] {
  try {
    const source = String(rawText || '');
    if (!source || !/<(?:UpdateVariable|JSONPatch)\b/i.test(source)) return [];

    const patches: string[] = [];
    const patchClosedRe = /<JSONPatch\b[^>]*>([\s\S]*?)<\/JSONPatch\s*>/gi;
    let m: RegExpExecArray | null;
    while ((m = patchClosedRe.exec(source)) !== null) {
      if (m[1]?.trim()) patches.push(m[1].trim());
    }

    for (let i = patches.length - 1; i >= 0; i -= 1) {
      const parsed = tryParseJsonPatchArray(patches[i]);
      if (parsed.length > 0) return parsed;
    }

    if (!options?.requireClosed) {
      const openMatch = /<JSONPatch\b[^>]*>([\s\S]*?)(?:<\/UpdateVariable\s*>|$)/i.exec(
        source,
      );
      if (openMatch?.[1]?.trim()) {
        return tryParseJsonPatchArray(openMatch[1].trim());
      }
    }

    return [];
  } catch {
    return [];
  }
}

/**
 * Applies RFC 6902 JSONPatch operations from `<UpdateVariable>` onto a `MvuDongKinhMeta` state,
 * preserving all unmodified fields and computing turn-over-turn numeric deltas.
 */
export function applyDongKinhJsonPatch(
  baseMeta: MvuDongKinhMeta | undefined | null,
  ops: DongKinhJsonPatchOp[],
): MvuDongKinhMeta {
  const defaults = createEmptyDongKinhMeta();
  let prev: MvuDongKinhMeta;
  try {
    const cloned = baseMeta
      ? (JSON.parse(JSON.stringify(baseMeta)) as Partial<MvuDongKinhMeta>)
      : {};
    prev = {
      ...defaults,
      ...cloned,
      time: { ...defaults.time, ...(cloned.time || {}) },
      affairs: { ...defaults.affairs, ...(cloned.affairs || {}) },
      travel: { ...defaults.travel, ...(cloned.travel || {}) },
      wealth: { ...defaults.wealth, ...(cloned.wealth || {}) },
      relations: Array.isArray(cloned.relations) ? cloned.relations : defaults.relations,
      reputation: Array.isArray(cloned.reputation) ? cloned.reputation : defaults.reputation,
      tasks: {
        ...defaults.tasks,
        ...(cloned.tasks || {}),
        todos: Array.isArray(cloned.tasks?.todos)
          ? cloned.tasks.todos
          : defaults.tasks.todos,
      },
    };
  } catch {
    prev = defaults;
  }

  try {
    const next: MvuDongKinhMeta = JSON.parse(JSON.stringify(prev));

    // Clear previous deltas before applying this turn's ops
    delete next.cashDelta;
    delete next.silverDelta;
    for (const r of next.relations) delete r.delta;
    for (const rep of next.reputation) delete rep.delta;

    for (const op of Array.isArray(ops) ? ops : []) {
      try {
        if (!op || typeof op.path !== 'string') continue;
        const segs = op.path
          .split('/')
          .slice(1)
          .map((s) => unescapeJsonPointerSegment(s).trim())
          .filter(Boolean);
        if (segs.length === 0) continue;

        const groupFold = foldKey(segs[0]);
        const fieldFold = segs[1] ? foldKey(segs[1]) : '';
        const subFold = segs[2] ? foldKey(segs[2]) : '';

        // 1. Thời gian
        if (groupFold === 'thoi gian' || groupFold === 'time') {
          if (fieldFold === 'nien hieu' || fieldFold === 'era') {
            next.time.era = cleanStr(op.value, next.time.era, 80);
          } else if (fieldFold === 'ngay thang' || fieldFold === 'date') {
            next.time.date = cleanStr(op.value, next.time.date, 80);
          } else if (fieldFold === 'gio khac' || fieldFold === 'hour') {
            next.time.hour = cleanStr(op.value, next.time.hour, 60);
          } else if (fieldFold === 'thoi tiet' || fieldFold === 'weather') {
            next.time.weather = cleanStr(op.value, next.time.weather, 160);
          } else if (fieldFold === 'tiet khi' || fieldFold === 'solarterm') {
            next.time.solarTerm = cleanStr(op.value, next.time.solarTerm, 120);
          }
          continue;
        }

        // 2. Thế sự
        if (groupFold === 'the su' || groupFold === 'affairs') {
          if (fieldFold === 'tin don' || fieldFold === 'rumor') {
            next.affairs.rumor = cleanStr(op.value, next.affairs.rumor, 260);
          } else if (
            fieldFold === 'tinh hinh thi truong' ||
            fieldFold === 'thi truong' ||
            fieldFold === 'market'
          ) {
            next.affairs.market = cleanStr(op.value, next.affairs.market, 220);
          } else if (
            fieldFold === 'lenh gioi nghiem' ||
            fieldFold === 'gioi nghiem' ||
            fieldFold === 'curfew'
          ) {
            next.affairs.curfew = cleanStr(op.value, next.affairs.curfew, 220);
          } else if (
            fieldFold === 'tinh hinh trieu chinh' ||
            fieldFold === 'cuc dien trieu chinh' ||
            fieldFold === 'trieu chinh' ||
            fieldFold === 'courtsituation'
          ) {
            next.affairs.courtSituation = cleanStr(
              op.value,
              next.affairs.courtSituation,
              240,
            );
          }
          continue;
        }

        // 3. Hành tung
        if (groupFold === 'hanh tung' || groupFold === 'travel') {
          if (
            fieldFold === 'noi o' ||
            fieldFold === 'vi tri' ||
            fieldFold === 'location'
          ) {
            next.travel.location = cleanStr(op.value, next.travel.location, 180);
          } else if (fieldFold === 'diem den' || fieldFold === 'destination') {
            next.travel.destination = cleanStr(
              op.value,
              next.travel.destination,
              140,
            );
          }
          continue;
        }

        // 4. Tài sản / Túi tiền
        if (
          groupFold === 'tai san' ||
          groupFold === 'tui tien' ||
          groupFold === 'wealth'
        ) {
          if (
            fieldFold === 'tien mat' ||
            fieldFold === 'tien dong' ||
            fieldFold === 'cash'
          ) {
            next.wealth.cash = clampNum(op.value, 0, 200000, next.wealth.cash);
          } else if (
            fieldFold === 'luong bac' ||
            fieldFold === 'bac vun' ||
            fieldFold === 'silver'
          ) {
            next.wealth.silver = clampNum(op.value, 0, 1000, next.wealth.silver);
          } else if (fieldFold === 'gia san' || fieldFold === 'estate') {
            next.wealth.estate = cleanStr(op.value, next.wealth.estate, 240);
          }
          continue;
        }

        // 5. Quan hệ / Mối quan hệ
        if (
          groupFold === 'quan he' ||
          groupFold === 'moi quan he' ||
          groupFold === 'relations'
        ) {
          const charName = segs[1];
          if (!charName) continue;
          const charFold = foldKey(charName);
          const existingIdx = next.relations.findIndex(
            (r) => foldKey(r.name) === charFold,
          );

          if (op.op === 'remove' && segs.length === 2) {
            if (existingIdx >= 0) {
              next.relations.splice(existingIdx, 1);
            }
            continue;
          }

          if (segs.length === 2 && op.value && typeof op.value === 'object') {
            const rec = op.value as Record<string, unknown>;
            const entry: MvuDongKinhRelation = {
              name: cleanStr(charName, charName, 64),
              title: cleanStr(
                pickKey(rec, ['Cách xưng hô', 'Xưng hô', 'title']),
                existingIdx >= 0 ? next.relations[existingIdx].title : 'Người quen phố thị',
                80,
              ),
              affinity: clampNum(
                pickKey(rec, ['Thiện cảm', 'Hảo cảm', 'affinity']),
                0,
                100,
                existingIdx >= 0 ? next.relations[existingIdx].affinity : 40,
              ),
              recentNote: cleanStr(
                pickKey(rec, ['Tình hình gần đây', 'Gần đây', 'recentNote']),
                existingIdx >= 0 ? next.relations[existingIdx].recentNote : '',
                220,
              ),
            };
            if (existingIdx >= 0) {
              next.relations[existingIdx] = entry;
            } else {
              next.relations.push(entry);
            }
            continue;
          }

          if (segs.length >= 3) {
            let target = existingIdx >= 0 ? next.relations[existingIdx] : undefined;
            if (!target) {
              target = {
                name: cleanStr(charName, charName, 64),
                title: 'Người quen chốn kinh kỳ',
                affinity: 40,
                recentNote: '',
              };
              next.relations.push(target);
            }
            if (
              subFold === 'thien cam' ||
              subFold === 'hao cam' ||
              subFold === 'affinity'
            ) {
              target.affinity = clampNum(op.value, 0, 100, target.affinity);
            } else if (
              subFold === 'cach xung ho' ||
              subFold === 'xung ho' ||
              subFold === 'title'
            ) {
              target.title = cleanStr(op.value, target.title, 80);
            } else if (
              subFold === 'tinh hinh gan day' ||
              subFold === 'gan day' ||
              subFold === 'recentnote'
            ) {
              target.recentNote = cleanStr(op.value, target.recentNote, 220);
            }
          }
          continue;
        }

        // 6. Danh tiếng
        if (groupFold === 'danh tieng' || groupFold === 'reputation') {
          const rawFaction = segs[1];
          if (!rawFaction) continue;
          const canonical = resolveCanonicalFactionName(rawFaction);
          let target = next.reputation.find((r) => r.faction === canonical);
          if (!target) {
            target = {
              faction: canonical,
              fame: 10,
              attitude: 'Xưa nay chưa từng qua lại',
            };
            next.reputation.push(target);
          }
          if (segs.length === 2 && op.value && typeof op.value === 'object') {
            const rec = op.value as Record<string, unknown>;
            target.fame = clampNum(
              pickKey(rec, ['Danh vọng', 'Uy tín', 'fame']),
              0,
              100,
              target.fame,
            );
            target.attitude = cleanStr(
              pickKey(rec, ['Thái độ', 'attitude']),
              target.attitude,
              160,
            );
          } else if (segs.length >= 3) {
            if (
              subFold === 'danh vong' ||
              subFold === 'uy tin' ||
              subFold === 'fame'
            ) {
              target.fame = clampNum(op.value, 0, 100, target.fame);
            } else if (subFold === 'thai do' || subFold === 'attitude') {
              target.attitude = cleanStr(op.value, target.attitude, 160);
            }
          }
          continue;
        }

        // 7. Công việc / Sự việc
        if (
          groupFold === 'cong viec' ||
          groupFold === 'su viec' ||
          groupFold === 'tasks'
        ) {
          if (
            fieldFold === 'viec hien tai' ||
            fieldFold === 'hien tai' ||
            fieldFold === 'current'
          ) {
            next.tasks.current = cleanStr(op.value, next.tasks.current, 240);
          } else if (
            fieldFold === 'viec can lam' ||
            fieldFold === 'can lam' ||
            fieldFold === 'todos'
          ) {
            if (segs.length === 2 && op.value && typeof op.value === 'object') {
              const updated: MvuDongKinhTodoItem[] = [];
              for (const [k, v] of Object.entries(op.value as Record<string, unknown>)) {
                const title = cleanStr(k, '', 90);
                if (title) updated.push({ title, detail: cleanStr(v, '', 200) });
              }
              next.tasks.todos = updated.slice(0, 5);
            } else if (segs.length >= 3) {
              const todoTitle = cleanStr(segs[2], '', 90);
              if (!todoTitle) continue;
              const tFold = foldKey(todoTitle);
              const idx = next.tasks.todos.findIndex((t) => foldKey(t.title) === tFold);
              if (op.op === 'remove') {
                if (idx >= 0) next.tasks.todos.splice(idx, 1);
              } else {
                const detail = cleanStr(op.value, '', 200);
                if (idx >= 0) {
                  next.tasks.todos[idx] = { title: todoTitle, detail };
                } else {
                  next.tasks.todos.push({ title: todoTitle, detail });
                }
              }
            }
          }
        }
      } catch {
        // Safely skip malformed individual Đông Kinh patch op
      }
    }

    // Enforce limits
    next.relations = next.relations.slice(0, 10);
    next.tasks.todos = next.tasks.todos.slice(0, 5);

    // Compute turn-over-turn deltas
    const cashDiff = next.wealth.cash - prev.wealth.cash;
    if (cashDiff !== 0) next.cashDelta = cashDiff;
    const silverDiff = next.wealth.silver - prev.wealth.silver;
    if (silverDiff !== 0) next.silverDelta = silverDiff;

    for (const rel of next.relations) {
      const oldRel = prev.relations.find((r) => foldKey(r.name) === foldKey(rel.name));
      if (oldRel) {
        const d = rel.affinity - oldRel.affinity;
        if (d !== 0) rel.delta = d;
      }
    }
    for (const rep of next.reputation) {
      const oldRep = prev.reputation.find((r) => r.faction === rep.faction);
      if (oldRep) {
        const d = rep.fame - oldRep.fame;
        if (d !== 0) rep.delta = d;
      }
    }

    return next;
  } catch {
    return prev;
  }
}

export function mergeMvuDongKinhMeta(
  prev?: MvuDongKinhMeta | null,
  incoming?: MvuDongKinhMeta | null,
): MvuDongKinhMeta | undefined {
  if (!prev && !incoming) return undefined;
  if (!prev) return incoming ? { ...incoming } : undefined;
  if (!incoming) return { ...prev };
  return {
    time: { ...prev.time, ...incoming.time },
    affairs: { ...prev.affairs, ...incoming.affairs },
    travel: { ...prev.travel, ...incoming.travel },
    wealth: { ...prev.wealth, ...incoming.wealth },
    relations:
      incoming.relations && incoming.relations.length > 0
        ? incoming.relations.slice(0, 10)
        : prev.relations,
    reputation:
      incoming.reputation && incoming.reputation.length > 0
        ? incoming.reputation
        : prev.reputation,
    tasks: {
      current: incoming.tasks?.current || prev.tasks.current,
      todos: Array.isArray(incoming.tasks?.todos)
        ? incoming.tasks.todos.slice(0, 5)
        : prev.tasks.todos,
    },
    ...(incoming.cashDelta ? { cashDelta: incoming.cashDelta } : {}),
    ...(incoming.silverDelta ? { silverDelta: incoming.silverDelta } : {}),
  };
}

export function formatDongKinhCurrencyLabel(wealth?: MvuDongKinhMeta['wealth']): string {
  if (!wealth) return '';
  const cashText = `${wealth.cash.toLocaleString('vi-VN')} văn`;
  if (wealth.silver > 0) {
    return `${cashText} · ${wealth.silver.toLocaleString('vi-VN')} lượng bạc`;
  }
  return cashText;
}

export function syncDongKinhSnapshotFromMeta(
  meta: MvuDongKinhMeta,
  prevSnapshot?: MvuSnapshot | null,
  mcName?: string,
): MvuSnapshot {
  const mappedRelations: MvuRelationItem[] = meta.relations.map((r) => ({
    name: r.name,
    kind: r.title,
    realm: r.title,
    affinity: r.affinity,
    attitude:
      r.affinity >= 80
        ? 'Tri kỷ / chí cốt'
        : r.affinity >= 60
          ? 'Thân thiết'
          : r.affinity >= 40
            ? 'Người quen'
            : r.affinity >= 20
              ? 'Quen sơ'
              : 'Xa lạ',
    statusNote: r.recentNote,
  }));

  const objectives = [
    ...(meta.tasks.current
      ? [
          {
            title: meta.tasks.current,
            kind: 'Hiện tại',
            status: 'active' as const,
            ...(meta.travel.destination && meta.travel.destination !== 'Chưa định'
              ? { location: meta.travel.destination }
              : {}),
          },
        ]
      : []),
    ...meta.tasks.todos.map((t) => ({
      title: t.title,
      kind: 'Việc cần làm',
      status: 'active' as const,
      progress: t.detail,
    })),
  ];

  const rumors = meta.affairs.rumor
    ? [
        {
          title: meta.affairs.rumor,
          content: [meta.affairs.market, meta.affairs.courtSituation]
            .filter(Boolean)
            .join(' · '),
          source: meta.travel.location ? 'Tin đồn phố phường' : '',
          status: 'Tin đồn phố phường',
        },
      ]
    : [];

  return {
    destiny: {
      name: mcName?.trim() || prevSnapshot?.destiny?.name || '',
      realm: [meta.time.date, meta.time.hour].filter(Boolean).join(' · '),
      title: meta.time.era,
      aptitude: meta.wealth.estate,
      fortune: formatDongKinhCurrencyLabel(meta.wealth),
      faction: prevSnapshot?.destiny?.faction || '',
      location: meta.travel.location,
      bodyStatus: meta.time.weather,
    },
    vitals: {
      currency: formatDongKinhCurrencyLabel(meta.wealth),
      reputation: meta.time.solarTerm,
      condition: meta.affairs.curfew,
    },
    techniques: prevSnapshot?.techniques || [],
    inventory: prevSnapshot?.inventory || [],
    relations: mappedRelations,
    objectives,
    rumors,
    dongKinh: meta,
    ...(prevSnapshot?.portraitImage
      ? { portraitImage: prevSnapshot.portraitImage }
      : {}),
  };
}

export function createDefaultDongKinhMvuSnapshot(mcName?: string): MvuSnapshot {
  return syncDongKinhSnapshotFromMeta(
    createDefaultDongKinhMeta(),
    null,
    mcName,
  );
}

/**
 * Converts `MvuDongKinhMeta` into the clean Vietnamese `stat_data` JSON structure
 * expected by the Đông Kinh Mộng Hoa Lục `<UpdateVariable>` JSONPatch rules.
 */
export function buildDongKinhStatDataObject(
  meta: MvuDongKinhMeta,
): Record<string, unknown> {
  const relationsObj: Record<string, unknown> = {};
  for (const r of meta.relations) {
    relationsObj[r.name] = {
      'Cách xưng hô': r.title,
      'Thiện cảm': r.affinity,
      'Tình hình gần đây': r.recentNote,
    };
  }
  const repObj: Record<string, unknown> = {};
  for (const f of meta.reputation) {
    repObj[f.faction] = {
      'Danh vọng': f.fame,
      'Thái độ': f.attitude,
    };
  }
  const todosObj: Record<string, string> = {};
  for (const t of meta.tasks.todos) {
    todosObj[t.title] = t.detail;
  }
  return {
    'Thời gian': {
      'Niên hiệu': meta.time.era,
      'Ngày tháng': meta.time.date,
      'Giờ khắc': meta.time.hour,
      'Thời tiết': meta.time.weather,
      'Tiết khí': meta.time.solarTerm,
    },
    'Thế sự': {
      'Tin đồn': meta.affairs.rumor,
      'Tình hình thị trường': meta.affairs.market,
      'Lệnh giới nghiêm': meta.affairs.curfew,
      'Tình hình triều chính': meta.affairs.courtSituation,
    },
    'Hành tung': {
      'Nơi ở': meta.travel.location,
      'Điểm đến': meta.travel.destination,
    },
    'Tài sản': {
      'Tiền mặt': meta.wealth.cash,
      'Lượng bạc': meta.wealth.silver,
      'Gia sản': meta.wealth.estate,
    },
    'Quan hệ': relationsObj,
    'Danh tiếng': repObj,
    'Công việc': {
      'Việc hiện tại': meta.tasks.current,
      'Việc cần làm': todosObj,
    },
  };
}

export function buildDongKinhMvuPromptDirective(
  mcName: string,
  previousMvu?: MvuSnapshot | null,
): string {
  const currentMeta = previousMvu?.dongKinh || createDefaultDongKinhMeta();
  const statJson = JSON.stringify(buildDongKinhStatDataObject(currentMeta), null, 2);

  return [
    '=== CHỈ THỊ TỰ SỰ & SỔ HÀNH TUNG — ĐÔNG KINH MỘNG HOA LỤC (BẮC TỐNG · NĂM TUYÊN HÒA THỨ SÁU, 1124) ===',
    `Nhân vật trung tâm: ${mcName || 'Quan nhân / khách trú cầu Kim Lương'}.`,
    '',
    '1. QUY TẮC TỰ SỰ & KHẢO CHỨNG LỊCH SỬ BẮC TỐNG (BẮT BUỘC):',
    '- Luôn mở đầu chính văn bằng đúng một dòng thời gian trong ngoặc vuông đen: 【Năm Tuyên Hòa thứ X, ngày X tháng X, Giờ/Canh...】 (tiến triển hợp lý theo hành động của lượt).',
    '- Ngôi kể thứ ba khách quan bám sát ngũ quan người chơi. Tuyệt đối KHÔNG thay người chơi quyết định hành động, lời nói hay cảm xúc nội tâm; luôn dừng lại ở khoảng trống tự nhiên để người chơi tự phản hồi.',
    '- Chuẩn từ vựng & xưng hô kinh thành Biện Kinh thời Tống: dùng "quan nhân", "nương tử", "khách quan", "lão trượng", "bác sĩ" (thầy rót rượu/bưng trà), "tiểu ất" / "hỏa kế", "Quan gia" (hoàng đế), "nội thị / trung quý nhân" (hoạn quan), tiền tệ "văn / quán / mạch / lượng". CẤM TUYỆT ĐỐI từ hiện đại hoặc hậu thế (như "ông chủ", "tiểu thư", "phu nhân", "hoàng thượng", "thái giám", "nhà hàng", "ship hàng", "nhân viên"). Lần đầu nhắc tiếng lóng/nghề nghiệp nhà Tống (như lượng tửu bác sĩ, khoán tao, nhàn hán, tứ ty nhân...) phải kèm chú thích gọn trong ngoặc đơn.',
    '- Ranh giới nhận thức lịch sử năm 1124: Mọi nhân vật chỉ sống trong thực tại năm Tuyên Hòa thứ sáu; TUYỆT ĐỐI CẤM tiên tri hay ẩn ý về biến cố Tĩnh Khang (1125–1127) hoặc quân Kim nam hạ.',
    '',
    '2. TRẠNG THÁI SỔ HÀNH TUNG HIỆN TẠI (stat_data):',
    '```json',
    statJson,
    '```',
    '',
    '3. QUY TẮC XUẤT KHỐI CẬP NHẬT BIẾN <UpdateVariable> CUỐI MỖI LƯỢT (BẮT BUỘC):',
    'Ở CUỐI CÙNG câu trả lời (sau khi kết thúc hoàn toàn chính văn truyện và trước thẻ <lk_choices> nếu có), BẮT BUỘC xuất một khối <UpdateVariable> duy nhất chứa <Analysis> (1–4 dòng phân tích ngắn gọn biến nào đổi, ghi rõ phép tính cũ + thay đổi = mới) và <JSONPatch> chứa mảng JSON RFC 6902 hợp lệ:',
    '<UpdateVariable>',
    '<Analysis>',
    '- Thời gian: Canh năm -> Giờ Mão (người chơi ra phố mua đồ)',
    '- Tiền mặt: 2400 - 35 = 2365 văn (mua trà và bánh nóng)',
    '</Analysis>',
    '<JSONPatch>',
    '[',
    '  { "op": "replace", "path": "/Thời gian/Giờ khắc", "value": "Giờ Mão" },',
    '  { "op": "replace", "path": "/Tài sản/Tiền mặt", "value": 2365 },',
    '  { "op": "replace", "path": "/Hành tung/Nơi ở", "value": "Đầu cầu Kim Lương" },',
    '  { "op": "replace", "path": "/Công việc/Việc hiện tại", "value": "Đang dừng chân mua bánh nóng bên cầu Kim Lương" }',
    ']',
    '</JSONPatch>',
    '</UpdateVariable>',
    '- Đường dẫn JSONPatch chỉ dùng 7 nhóm gốc: `/Thời gian/...`, `/Thế sự/...`, `/Hành tung/...`, `/Tài sản/...`, `/Quan hệ/{Tên}/...`, `/Danh tiếng/{Thế lực}/...`, `/Công việc/...`.',
    '- Chỉ cập nhật những mục thực sự biến đổi trong lượt. Không tự ý tăng giảm tiền mặt (`0–200000` văn) hoặc lượng bạc (`0–1000`); chi tiêu trà nước, điểm tâm, thưởng tiền đều phải cộng/trừ chính xác.',
    '- Quan hệ (`0–100`): Chỉ tăng/giảm ±1 đến ±5 mỗi lượt tương tác thực chất. Thêm nhân vật mới có tương tác sâu bằng `"op": "add", "path": "/Quan hệ/Tên nhân vật", "value": {"Cách xưng hô": "...", "Thiện cảm": 45, "Tình hình gần đây": "..."}` (tối đa 10 người); nhân vật rời đi hẳn thì dùng `"op": "remove"`.',
    '- Danh tiếng 6 thế lực (`Phủ Khai Phong`, `Đồn tuần tra quân sự`, `Láng giềng trong phố`, `Lão hành khu Ngõa Thị`, `Chùa Tương Quốc`, `Cung cấm`, `0–100`): điều chỉnh ±1–5 khi có giao thiệp, ±6–10 khi có việc lớn; cập nhật Thái độ tương xứng.',
    '- Việc cần làm (`/Công việc/Việc cần làm/{Tên việc}`): tối đa 5 mục; hoàn thành thì dùng `"op": "remove"`.',
    '- TUYỆT ĐỐI KHÔNG chèn `<StatusPlaceHolderImpl/>` hay mã HTML/CSS trong câu trả lời.',
  ].join('\n');
}
