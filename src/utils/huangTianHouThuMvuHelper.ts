import {
  HuangTianHouThuProfile,
  HuangTianHouThuThemeId,
  MvuHuangTianHouThuArtifact,
  MvuHuangTianHouThuBagItem,
  MvuHuangTianHouThuBond,
  MvuHuangTianHouThuCultivationArt,
  MvuHuangTianHouThuDivineAbility,
  MvuHuangTianHouThuFortune,
  MvuHuangTianHouThuGrandEvent,
  MvuHuangTianHouThuKarma,
  MvuHuangTianHouThuMeta,
  MvuHuangTianHouThuNpc,
  MvuHuangTianHouThuOmen,
  MvuInventoryItem,
  MvuRelationItem,
  MvuSnapshot,
  MvuTechniqueItem,
} from '../types/ark';
import {
  getHuangTianHouThuSystemPreset,
  getHuangTianHouThuThemePreset,
  normalizeHuangTianHouThuProfile,
} from '../data/huangTianHouThuLorebook';

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const num =
    typeof value === 'number'
      ? value
      : Number(String(value ?? '').replace(/[^\d.-]/g, ''));
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function cleanStr(value: unknown, fallback = ''): string {
  if (typeof value === 'string') {
    const t = value.trim();
    return t || fallback;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value);
  }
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

function pickField(obj: Record<string, unknown> | null | undefined, keys: string[]): unknown {
  if (!obj || typeof obj !== 'object') return undefined;
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null) return obj[k];
  }
  return undefined;
}

function normalizeGrandStage(v: unknown): MvuHuangTianHouThuGrandEvent['stage'] {
  const raw = cleanStr(v, 'Khởi');
  const norm = normalizeKey(raw);
  if (norm.includes('hop')) return 'Hợp';
  if (norm.includes('chuyen')) return 'Chuyển';
  if (norm.includes('thua')) return 'Thừa';
  return 'Khởi';
}

function normalizeDivineMastery(v: unknown): MvuHuangTianHouThuDivineAbility['mastery'] {
  const raw = cleanStr(v, 'Sơ khuy');
  const norm = normalizeKey(raw);
  if (norm.includes('vien man')) return 'Viên mãn';
  if (norm.includes('dai thanh')) return 'Đại thành';
  if (norm.includes('tieu thanh')) return 'Tiểu thành';
  return 'Sơ khuy';
}

function normalizeBondRole(v: unknown): MvuHuangTianHouThuBond['role'] {
  const raw = cleanStr(v, 'Chí hữu');
  const norm = normalizeKey(raw);
  if (norm.includes('dao lu')) return 'Đạo lữ';
  if (norm.includes('linh thu')) return 'Linh thú';
  if (norm.includes('khi linh')) return 'Khí linh';
  return 'Chí hữu';
}

function normalizeKarmaCategory(v: unknown): MvuHuangTianHouThuKarma['category'] {
  const raw = cleanStr(v, 'Ân');
  const norm = normalizeKey(raw);
  if (norm.includes('oan')) return 'Oán';
  if (norm.includes('no')) return 'Nợ';
  if (norm.includes('the')) return 'Thề';
  return 'Ân';
}

function normalizeKarmaWeight(v: unknown): MvuHuangTianHouThuKarma['weight'] {
  const raw = cleanStr(v, 'Nhẹ');
  const norm = normalizeKey(raw);
  if (norm.includes('sinh tu')) return 'Sinh tử tương thác';
  if (norm.includes('bat tu')) return 'Bất tử bất hưu';
  if (norm.includes('nang')) return 'Nặng';
  return 'Nhẹ';
}

function normalizeOmenAuspice(v: unknown): MvuHuangTianHouThuOmen['auspice'] {
  const raw = cleanStr(v, 'Họa phúc khôn lường');
  const norm = normalizeKey(raw);
  if (norm.includes('co duyen') || norm.includes('cat')) return 'Cơ duyên';
  if (norm.includes('kiep so') || norm.includes('hung')) return 'Kiếp số';
  return 'Họa phúc khôn lường';
}

/** Converts either an array of items or a Zod-style Record<name, obj> into normalized entries */
function toNamedRecords(
  raw: unknown,
  nameKeys: string[] = ['name', 'Tên', 'title', 'target', 'event']
): Array<{ name: string; data: Record<string, unknown> }> {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw
      .map((item) => {
        if (!item || typeof item !== 'object') return null;
        const rec = item as Record<string, unknown>;
        const name = cleanStr(pickField(rec, nameKeys));
        if (!name || name === '$meta') return null;
        return { name, data: rec };
      })
      .filter((x): x is { name: string; data: Record<string, unknown> } => Boolean(x));
  }
  if (typeof raw === 'object') {
    const out: Array<{ name: string; data: Record<string, unknown> }> = [];
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      if (!k || k === '$meta') continue;
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        out.push({ name: k.trim(), data: v as Record<string, unknown> });
      }
    }
    return out;
  }
  return [];
}

export function createDefaultHuangTianHouThuMeta(
  profile?: Partial<HuangTianHouThuProfile> | null,
  startClockLabel?: string,
  mcName?: string,
  mcGender?: string
): MvuHuangTianHouThuMeta {
  const p = normalizeHuangTianHouThuProfile(profile);
  const sys = getHuangTianHouThuSystemPreset(p.systemId);
  const finalName = cleanStr(mcName, p.name);
  const finalGender = cleanStr(mcGender, p.gender);

  return {
    theme: p.theme,
    world: {
      time: cleanStr(startClockLabel, sys.defaultTime),
      location: { ...sys.defaultLocation },
      dangerLevel: 'Thấp',
      grandEvents: [],
      opportunityCooldown: 15,
    },
    protagonist: {
      name: finalName,
      gender: finalGender,
      race: p.race,
      appearance: 'Ánh mắt trầm tĩnh, mang khí tức cẩn trọng của kẻ bước vào tu chân giới',
      physique: 'Cân đối, gân cốt dẻo dai',
      attire: 'Trường sam vải thô màu tối',
      origin: p.origin,
      systemId: sys.id,
      systemName: sys.name,
      realm: 'Phàm nhân (DC: 0)',
      cultivationProgress: 0,
      foundation: p.foundation,
      daoHeart: 50,
      obsession: p.obsession,
      hp: 100,
      bloodEssence: 100,
      spiritPower: 100,
      divineSense: 100,
      divineThought: 'Không',
      fortunes: [],
      status: 'Không bất thường',
      sect: p.sect || 'Tán tu',
      alchemy: { grade: 'Chưa nhập môn', proficiency: 0 },
      artifactCrafting: { grade: 'Chưa nhập môn', proficiency: 0 },
      storageBag: [],
      techniques: [],
      divineAbilities: [],
      artifacts: [],
    },
    bonds: [],
    characters: [],
    karma: [],
    celestialOmens: [],
  };
}

export function sanitizeMvuHuangTianHouThuMeta(
  raw: unknown,
  fallback?: MvuHuangTianHouThuMeta | null
): MvuHuangTianHouThuMeta | undefined {
  if (!raw || typeof raw !== 'object') return fallback || undefined;
  const src = raw as Record<string, unknown>;
  const base = fallback || createDefaultHuangTianHouThuMeta();

  const rawWorld = (pickField(src, ['world', 'Thế giới', 'theGioi']) || {}) as Record<string, unknown>;
  const rawLoc = (pickField(rawWorld, ['location', 'Vị trí', 'viTri']) || {}) as Record<string, unknown>;
  const rawProtag = (pickField(src, ['protagonist', 'Nhân vật chính', 'nhanVatChinh']) || {}) as Record<string, unknown>;

  const themeRaw = cleanStr(pickField(src, ['theme', 'chủ đề', 'chuDe']), base.theme);
  const theme: HuangTianHouThuThemeId = getHuangTianHouThuThemePreset(themeRaw).id;

  const sysRaw = cleanStr(
    pickField(rawProtag, ['systemId', 'systemName', 'Hệ thống tu hành', 'heThongTuHanh']),
    base.protagonist.systemId
  );
  const sysPreset = getHuangTianHouThuSystemPreset(sysRaw);

  // Grand events (cap 2)
  const rawGrandEvents = pickField(rawWorld, ['grandEvents', 'Đại thế', 'daiThe']);
  const grandEvents: MvuHuangTianHouThuGrandEvent[] =
    rawGrandEvents !== undefined
      ? toNamedRecords(rawGrandEvents, ['name', 'Tên', 'event'])
          .map(({ name, data }) => ({
            name,
            stage: normalizeGrandStage(pickField(data, ['stage', 'Giai đoạn', 'giaiDoan'])),
            scope: cleanStr(pickField(data, ['scope', 'Phạm vi ảnh hưởng', 'phamVi']), 'Chưa rõ'),
            summary: cleanStr(pickField(data, ['summary', 'Tóm lược', 'tomLuoc']), ''),
          }))
          .slice(-2)
      : base.world.grandEvents.slice(-2);

  // Fortunes
  const rawFortunes = pickField(rawProtag, ['fortunes', 'Khí vận', 'khiVan']);
  const fortunes: MvuHuangTianHouThuFortune[] =
    rawFortunes !== undefined
      ? toNamedRecords(rawFortunes).map(({ name, data }) => ({
          name,
          category: cleanStr(pickField(data, ['category', 'Loại hình', 'loaiHinh']), 'Bị động'),
          effect: cleanStr(pickField(data, ['effect', 'Hiệu quả', 'hieuQua']), ''),
          usageStatus: cleanStr(pickField(data, ['usageStatus', 'Trạng thái sử dụng']), 'Thường trực'),
          suppressionStatus: cleanStr(
            pickField(data, ['suppressionStatus', 'Trạng thái áp chế']),
            'Bình thường'
          ),
        }))
      : base.protagonist.fortunes;

  // Storage bag (filter qty > 0)
  const rawBag = pickField(rawProtag, ['storageBag', 'Túi trữ vật', 'tuiTruVat']);
  const storageBag: MvuHuangTianHouThuBagItem[] =
    rawBag !== undefined
      ? toNamedRecords(rawBag)
          .map(({ name, data }) => ({
            name,
            description: cleanStr(pickField(data, ['description', 'Mô tả', 'moTa']), ''),
            quantity: clampInt(pickField(data, ['quantity', 'Số lượng', 'soLuong']), 0, 99999, 1),
          }))
          .filter((item) => item.quantity > 0)
      : base.protagonist.storageBag.filter((item) => item.quantity > 0);

  // Techniques (Công pháp)
  const rawTechniques = pickField(rawProtag, ['techniques', 'Công pháp', 'congPhap']);
  const techniques: MvuHuangTianHouThuCultivationArt[] =
    rawTechniques !== undefined
      ? toNamedRecords(rawTechniques).map(({ name, data }) => ({
          name,
          category: cleanStr(pickField(data, ['category', 'Loại hình', 'loaiHinh']), 'Nội công'),
          stage: cleanStr(pickField(data, ['stage', 'Tầng thứ', 'tangThu']), 'Nhập môn'),
          proficiency: clampInt(pickField(data, ['proficiency', 'Độ thuần thục']), 0, 100, 0),
          description: cleanStr(pickField(data, ['description', 'Mô tả', 'moTa']), ''),
        }))
      : base.protagonist.techniques;

  // Divine Abilities (Thần thông)
  const rawDivine = pickField(rawProtag, ['divineAbilities', 'Thần thông', 'thanThong']);
  const divineAbilities: MvuHuangTianHouThuDivineAbility[] =
    rawDivine !== undefined
      ? toNamedRecords(rawDivine).map(({ name, data }) => ({
          name,
          category: cleanStr(pickField(data, ['category', 'Loại hình', 'loaiHinh']), 'Bí thuật'),
          mastery: normalizeDivineMastery(pickField(data, ['mastery', 'Độ nắm giữ', 'doNamGiu'])),
          description: cleanStr(pickField(data, ['description', 'Mô tả', 'moTa']), ''),
        }))
      : base.protagonist.divineAbilities;

  // Artifacts (Khí vật)
  const rawArtifacts = pickField(rawProtag, ['artifacts', 'Khí vật', 'khiVat']);
  const artifacts: MvuHuangTianHouThuArtifact[] =
    rawArtifacts !== undefined
      ? toNamedRecords(rawArtifacts).map(({ name, data }) => {
          const wear = clampInt(pickField(data, ['wear', 'Độ hao tổn', 'doHaoTon']), 0, 100, 0);
          const rawStatus = cleanStr(pickField(data, ['status', 'Trạng thái', 'trangThai']), 'Bình thường');
          return {
            name,
            grade: cleanStr(pickField(data, ['grade', 'Đẳng cấp', 'dangCap']), 'Phàm khí'),
            category: cleanStr(pickField(data, ['category', 'Loại hình', 'loaiHinh']), 'Pháp khí'),
            wear,
            status: wear >= 100 ? 'Vỡ nát' : rawStatus,
            description: cleanStr(pickField(data, ['description', 'Mô tả', 'moTa']), ''),
          };
        })
      : base.protagonist.artifacts;

  // Crafts (Đan đạo, Khí đạo)
  const rawAlchemy = (pickField(rawProtag, ['alchemy', 'Đan đạo', 'danDao']) || {}) as Record<string, unknown>;
  const rawCraft = (pickField(rawProtag, ['artifactCrafting', 'Khí đạo', 'khiDao']) || {}) as Record<string, unknown>;

  // Bonds (Mối gắn kết)
  const rawBonds = pickField(src, ['bonds', 'Mối gắn kết', 'moiGanKet']);
  const bonds: MvuHuangTianHouThuBond[] =
    rawBonds !== undefined
      ? toNamedRecords(rawBonds).map(({ name, data }) => ({
          name,
          role: normalizeBondRole(pickField(data, ['role', 'Thân phận', 'thanPhan'])),
          realm: cleanStr(pickField(data, ['realm', 'Cảnh giới', 'canhGioi']), 'Chưa rõ'),
          intimacy: clampInt(pickField(data, ['intimacy', 'Độ thân mật', 'doThanMat']), 0, 100, 50),
          location: cleanStr(pickField(data, ['location', 'Nơi ở', 'noiO']), 'Chưa rõ'),
          appearance: cleanStr(pickField(data, ['appearance', 'Ngoại hình', 'ngoaiHinh']), ''),
          status: cleanStr(pickField(data, ['status', 'Hiện trạng', 'hienTrang']), 'Bình thường'),
          innerVoice: cleanStr(pickField(data, ['innerVoice', 'Tiếng lòng', 'tiengLong']), ''),
        }))
      : base.bonds;

  // Characters (Nhân vật)
  const rawChars = pickField(src, ['characters', 'Nhân vật', 'nhanVat']);
  const characters: MvuHuangTianHouThuNpc[] =
    rawChars !== undefined
      ? toNamedRecords(rawChars).map(({ name, data }) => ({
          name,
          identity: cleanStr(pickField(data, ['identity', 'Thân phận', 'thanPhan']), 'Tu sĩ'),
          realm: cleanStr(pickField(data, ['realm', 'Cảnh giới', 'canhGioi']), 'Chưa rõ'),
          relation: cleanStr(pickField(data, ['relation', 'Quan hệ', 'quanHe']), 'Mới quen'),
          favorability: clampInt(pickField(data, ['favorability', 'Độ hảo cảm', 'doHaoCam']), 0, 100, 0),
          location: cleanStr(pickField(data, ['location', 'Nơi ở', 'noiO']), 'Chưa rõ'),
          recentStatus: cleanStr(
            pickField(data, ['recentStatus', 'Tình hình gần đây', 'tinhHinhGanDay']),
            ''
          ),
        }))
      : base.characters;

  // Karma (Nhân quả, cap 12)
  const rawKarma = pickField(src, ['karma', 'Nhân quả', 'nhanQua']);
  const karma: MvuHuangTianHouThuKarma[] =
    rawKarma !== undefined
      ? toNamedRecords(rawKarma, ['target', 'name', 'Đối tượng', 'Tên'])
          .map(({ name, data }) => ({
            target: name,
            category: normalizeKarmaCategory(pickField(data, ['category', 'Loại hình', 'loaiHinh'])),
            weight: normalizeKarmaWeight(pickField(data, ['weight', 'Sức nặng', 'sucNang'])),
            origin: cleanStr(pickField(data, ['origin', 'Khởi nguồn', 'khoiNguon']), ''),
            status: cleanStr(pickField(data, ['status', 'Hiện trạng', 'hienTrang']), 'Chưa kết'),
          }))
          .slice(-12)
      : base.karma.slice(-12);

  // Celestial Omens (Thiên cơ, cap 8)
  const rawOmens = pickField(src, ['celestialOmens', 'omens', 'Thiên cơ', 'thienCo']);
  const celestialOmens: MvuHuangTianHouThuOmen[] =
    rawOmens !== undefined
      ? toNamedRecords(rawOmens, ['event', 'name', 'Sự kiện', 'Tên'])
          .map(({ name, data }) => ({
            event: name,
            auspice: normalizeOmenAuspice(pickField(data, ['auspice', 'Cát hung', 'catHung'])),
            omen: cleanStr(pickField(data, ['omen', 'Điềm báo', 'diemBao']), ''),
            status: cleanStr(pickField(data, ['status', 'Hiện trạng', 'hienTrang']), 'Chưa ứng'),
          }))
          .slice(-8)
      : base.celestialOmens.slice(-8);

  return {
    theme,
    world: {
      time: cleanStr(pickField(rawWorld, ['time', 'Thời gian', 'thoiGian']), base.world.time),
      location: {
        tinhHoan: cleanStr(
          pickField(rawLoc, ['tinhHoan', 'Tinh hoàn', 'tinh_hoan']),
          base.world.location.tinhHoan
        ),
        daoVuc: cleanStr(
          pickField(rawLoc, ['daoVuc', 'Đạo vực', 'dao_vuc']),
          base.world.location.daoVuc
        ),
        daiGioi: cleanStr(
          pickField(rawLoc, ['daiGioi', 'Đại giới', 'dai_gioi']),
          base.world.location.daiGioi
        ),
        khuVuc: cleanStr(
          pickField(rawLoc, ['khuVuc', 'Khu vực', 'khu_vuc']),
          base.world.location.khuVuc
        ),
        diaDiem: cleanStr(
          pickField(rawLoc, ['diaDiem', 'Địa điểm', 'dia_diem']),
          base.world.location.diaDiem
        ),
        hoanCanh: cleanStr(
          pickField(rawLoc, ['hoanCanh', 'Hoàn cảnh', 'hoan_canh']),
          base.world.location.hoanCanh
        ),
      },
      dangerLevel: cleanStr(
        pickField(rawWorld, ['dangerLevel', 'Mức độ nguy cơ', 'mucDoNguyCo']),
        base.world.dangerLevel
      ),
      grandEvents,
      opportunityCooldown: clampInt(
        pickField(rawWorld, ['opportunityCooldown', 'Hồi chiêu kỳ ngộ', 'hoiChieuKyNgo']),
        0,
        15,
        base.world.opportunityCooldown
      ),
    },
    protagonist: {
      name: cleanStr(pickField(rawProtag, ['name', 'Họ tên', 'hoTen']), base.protagonist.name),
      gender: cleanStr(pickField(rawProtag, ['gender', 'Giới tính', 'gioiTinh']), base.protagonist.gender),
      race: cleanStr(pickField(rawProtag, ['race', 'Chủng tộc', 'chungToc']), base.protagonist.race),
      appearance: cleanStr(
        pickField(rawProtag, ['appearance', 'Dung mạo', 'dungMao']),
        base.protagonist.appearance
      ),
      physique: cleanStr(
        pickField(rawProtag, ['physique', 'Thân hình', 'thanHinh']),
        base.protagonist.physique
      ),
      attire: cleanStr(
        pickField(rawProtag, ['attire', 'Y phục', 'yPhuc']),
        base.protagonist.attire
      ),
      origin: cleanStr(
        pickField(rawProtag, ['origin', 'Xuất thân', 'xuatThan']),
        base.protagonist.origin
      ),
      systemId: sysPreset.id,
      systemName: sysPreset.name,
      realm: cleanStr(pickField(rawProtag, ['realm', 'Cảnh giới', 'canhGioi']), base.protagonist.realm),
      cultivationProgress: clampInt(
        pickField(rawProtag, ['cultivationProgress', 'Tu vi', 'tuVi']),
        0,
        100,
        base.protagonist.cultivationProgress
      ),
      foundation: cleanStr(
        pickField(rawProtag, ['foundation', 'Căn cơ', 'canCo']),
        base.protagonist.foundation
      ),
      daoHeart: clampInt(
        pickField(rawProtag, ['daoHeart', 'Đạo tâm', 'daoTam']),
        0,
        100,
        base.protagonist.daoHeart
      ),
      obsession: cleanStr(
        pickField(rawProtag, ['obsession', 'Chấp niệm', 'chapNiem']),
        base.protagonist.obsession
      ),
      hp: clampInt(pickField(rawProtag, ['hp', 'Sinh mệnh', 'sinhMenh']), 0, 100, base.protagonist.hp),
      bloodEssence: clampInt(
        pickField(rawProtag, ['bloodEssence', 'Tinh huyết', 'tinhHuyet']),
        0,
        100,
        base.protagonist.bloodEssence
      ),
      spiritPower: clampInt(
        pickField(rawProtag, ['spiritPower', 'Linh lực', 'linhLuc']),
        0,
        100,
        base.protagonist.spiritPower
      ),
      divineSense: clampInt(
        pickField(rawProtag, ['divineSense', 'Thần thức', 'thanThuc']),
        0,
        100,
        base.protagonist.divineSense
      ),
      divineThought: cleanStr(
        pickField(rawProtag, ['divineThought', 'Thần niệm', 'thanNiem']),
        base.protagonist.divineThought
      ),
      fortunes,
      status: cleanStr(
        pickField(rawProtag, ['status', 'Trạng thái', 'trangThai']),
        base.protagonist.status
      ),
      sect: cleanStr(pickField(rawProtag, ['sect', 'Tông môn', 'tongMon']), base.protagonist.sect),
      alchemy: {
        grade: cleanStr(
          pickField(rawAlchemy, ['grade', 'Giai cấp', 'giaiCap']),
          base.protagonist.alchemy.grade
        ),
        proficiency: clampInt(
          pickField(rawAlchemy, ['proficiency', 'Độ thuần thục', 'doThuanThuc']),
          0,
          100,
          base.protagonist.alchemy.proficiency
        ),
      },
      artifactCrafting: {
        grade: cleanStr(
          pickField(rawCraft, ['grade', 'Giai cấp', 'giaiCap']),
          base.protagonist.artifactCrafting.grade
        ),
        proficiency: clampInt(
          pickField(rawCraft, ['proficiency', 'Độ thuần thục', 'doThuanThuc']),
          0,
          100,
          base.protagonist.artifactCrafting.proficiency
        ),
      },
      storageBag,
      techniques,
      divineAbilities,
      artifacts,
    },
    bonds,
    characters,
    karma,
    celestialOmens,
  };
}

function mergeByKey<T>(
  prev: T[],
  incoming: T[],
  getKey: (item: T) => string,
  mergeItem: (a: T, b: T) => T,
  maxItems?: number
): T[] {
  const map = new Map<string, T>();
  const order: string[] = [];
  for (const item of prev) {
    const k = normalizeKey(getKey(item));
    if (!k) continue;
    if (!map.has(k)) order.push(k);
    map.set(k, item);
  }
  for (const item of incoming) {
    const k = normalizeKey(getKey(item));
    if (!k) continue;
    const existing = map.get(k);
    if (existing) {
      map.set(k, mergeItem(existing, item));
    } else {
      order.push(k);
      map.set(k, item);
    }
  }
  const result = order.map((k) => map.get(k)!).filter(Boolean);
  return typeof maxItems === 'number' && maxItems > 0 ? result.slice(-maxItems) : result;
}

export function mergeMvuHuangTianHouThuMeta(
  prev?: MvuHuangTianHouThuMeta | null,
  incoming?: MvuHuangTianHouThuMeta | null
): MvuHuangTianHouThuMeta | undefined {
  if (!prev) return incoming || undefined;
  if (!incoming) return prev;

  return {
    theme: incoming.theme || prev.theme,
    world: {
      time: incoming.world.time || prev.world.time,
      location: {
        tinhHoan: incoming.world.location.tinhHoan || prev.world.location.tinhHoan,
        daoVuc: incoming.world.location.daoVuc || prev.world.location.daoVuc,
        daiGioi: incoming.world.location.daiGioi || prev.world.location.daiGioi,
        khuVuc: incoming.world.location.khuVuc || prev.world.location.khuVuc,
        diaDiem: incoming.world.location.diaDiem || prev.world.location.diaDiem,
        hoanCanh: incoming.world.location.hoanCanh || prev.world.location.hoanCanh,
      },
      dangerLevel: incoming.world.dangerLevel || prev.world.dangerLevel,
      grandEvents: mergeByKey(
        prev.world.grandEvents,
        incoming.world.grandEvents,
        (x) => x.name,
        (a, b) => ({
          name: b.name || a.name,
          stage: b.stage || a.stage,
          scope: b.scope || a.scope,
          summary: b.summary || a.summary,
        }),
        2
      ),
      opportunityCooldown: clampInt(
        incoming.world.opportunityCooldown,
        0,
        15,
        prev.world.opportunityCooldown
      ),
    },
    protagonist: {
      ...prev.protagonist,
      ...incoming.protagonist,
      name: incoming.protagonist.name || prev.protagonist.name,
      systemId: incoming.protagonist.systemId || prev.protagonist.systemId,
      systemName: incoming.protagonist.systemName || prev.protagonist.systemName,
      realm: incoming.protagonist.realm || prev.protagonist.realm,
      fortunes: mergeByKey(
        prev.protagonist.fortunes,
        incoming.protagonist.fortunes,
        (x) => x.name,
        (a, b) => ({
          name: b.name || a.name,
          category: b.category || a.category,
          effect: b.effect || a.effect,
          usageStatus: b.usageStatus || a.usageStatus,
          suppressionStatus: b.suppressionStatus || a.suppressionStatus,
        })
      ),
      storageBag: mergeByKey(
        prev.protagonist.storageBag,
        incoming.protagonist.storageBag,
        (x) => x.name,
        (a, b) => ({
          name: b.name || a.name,
          description: b.description || a.description,
          quantity: b.quantity,
        })
      ).filter((item) => item.quantity > 0),
      techniques: mergeByKey(
        prev.protagonist.techniques,
        incoming.protagonist.techniques,
        (x) => x.name,
        (a, b) => ({
          name: b.name || a.name,
          category: b.category || a.category,
          stage: b.stage || a.stage,
          proficiency: b.proficiency,
          description: b.description || a.description,
        })
      ),
      divineAbilities: mergeByKey(
        prev.protagonist.divineAbilities,
        incoming.protagonist.divineAbilities,
        (x) => x.name,
        (a, b) => ({
          name: b.name || a.name,
          category: b.category || a.category,
          mastery: b.mastery || a.mastery,
          description: b.description || a.description,
        })
      ),
      artifacts: mergeByKey(
        prev.protagonist.artifacts,
        incoming.protagonist.artifacts,
        (x) => x.name,
        (a, b) => ({
          name: b.name || a.name,
          grade: b.grade || a.grade,
          category: b.category || a.category,
          wear: b.wear,
          status: b.wear >= 100 ? 'Vỡ nát' : b.status || a.status,
          description: b.description || a.description,
        })
      ),
    },
    bonds: mergeByKey(
      prev.bonds,
      incoming.bonds,
      (x) => x.name,
      (a, b) => ({
        name: b.name || a.name,
        role: b.role || a.role,
        realm: b.realm || a.realm,
        intimacy: b.intimacy,
        location: b.location || a.location,
        appearance: b.appearance || a.appearance,
        status: b.status || a.status,
        innerVoice: b.innerVoice || a.innerVoice,
      })
    ),
    characters: mergeByKey(
      prev.characters,
      incoming.characters,
      (x) => x.name,
      (a, b) => ({
        name: b.name || a.name,
        identity: b.identity || a.identity,
        realm: b.realm || a.realm,
        relation: b.relation || a.relation,
        favorability: b.favorability,
        location: b.location || a.location,
        recentStatus: b.recentStatus || a.recentStatus,
      })
    ),
    karma: mergeByKey(
      prev.karma,
      incoming.karma,
      (x) => x.target,
      (a, b) => ({
        target: b.target || a.target,
        category: b.category || a.category,
        weight: b.weight || a.weight,
        origin: b.origin || a.origin,
        status: b.status || a.status,
      }),
      12
    ),
    celestialOmens: mergeByKey(
      prev.celestialOmens,
      incoming.celestialOmens,
      (x) => x.event,
      (a, b) => ({
        event: b.event || a.event,
        auspice: b.auspice || a.auspice,
        omen: b.omen || a.omen,
        status: b.status || a.status,
      }),
      8
    ),
  };
}

export function parseHuangTianHouThuHudFromText(
  text: string,
  fallbackMeta?: MvuHuangTianHouThuMeta | null,
  profile?: Partial<HuangTianHouThuProfile> | null
): MvuHuangTianHouThuMeta | undefined {
  if (!text) return undefined;
  const headerIdx = text.search(/\[HOÀNG THIÊN HẬU THỔ\s*[·•-]\s*THIÊN CƠ BẢNG HUD\]/i);
  if (headerIdx === -1) return undefined;

  const block = text.slice(headerIdx, headerIdx + 3600);
  const base = fallbackMeta
    ? JSON.parse(JSON.stringify(fallbackMeta)) as MvuHuangTianHouThuMeta
    : createDefaultHuangTianHouThuMeta(profile);

  // ⏳ Thời gian & ⚠️ Nguy cơ
  const timeMatch = block.match(/Thời gian:\s*([^|\n]+)/i);
  if (timeMatch?.[1]) base.world.time = timeMatch[1].trim();
  const dangerMatch = block.match(/Nguy cơ:\s*([^\n|]+)/i);
  if (dangerMatch?.[1]) base.world.dangerLevel = dangerMatch[1].trim();

  // 📍 Tọa độ: Tinh hoàn · Đạo vực · Đại giới · Khu vực · Địa điểm
  const locMatch = block.match(/Tọa độ:\s*([^\n]+)/i);
  if (locMatch?.[1]) {
    const parts = locMatch[1]
      .split(/[·•→>|]/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts[0]) base.world.location.tinhHoan = parts[0];
    if (parts[1]) base.world.location.daoVuc = parts[1];
    if (parts[2]) base.world.location.daiGioi = parts[2];
    if (parts[3]) base.world.location.khuVuc = parts[3];
    if (parts[4]) base.world.location.diaDiem = parts[4];
    if (parts[5]) base.world.location.hoanCanh = parts[5];
  }

  // 🌊 Đại thế & 🎲 Hồi chiêu kỳ ngộ
  const grandMatch = block.match(/Đại thế:\s*([^|\n]+)/i);
  if (grandMatch?.[1]) {
    const rawGrand = grandMatch[1].trim();
    if (rawGrand && !/^(không|chưa có|trống|-)$/i.test(rawGrand)) {
      const stageM = rawGrand.match(/Giai đoạn:\s*(Khởi|Thừa|Chuyển|Hợp)/i);
      const namePart = rawGrand.replace(/[·•|]?\s*Giai đoạn:.*$/i, '').trim();
      if (namePart) {
        const entry: MvuHuangTianHouThuGrandEvent = {
          name: namePart,
          stage: normalizeGrandStage(stageM?.[1] || 'Khởi'),
          scope: base.world.location.daiGioi || 'Toàn vực',
          summary: rawGrand,
        };
        base.world.grandEvents = mergeByKey(
          base.world.grandEvents,
          [entry],
          (x) => x.name,
          (a, b) => ({ ...a, stage: b.stage }),
          2
        );
      }
    }
  }
  const cdMatch = block.match(/Hồi chiêu kỳ ngộ:\s*(\d+)\s*\/\s*15/i);
  if (cdMatch?.[1]) {
    base.world.opportunityCooldown = clampInt(cdMatch[1], 0, 15, base.world.opportunityCooldown);
  }

  // 👤 Đạo hiệu & 📜 Hệ thống
  const nameLine = block.match(/Đạo hiệu:\s*([^|\n]+)/i);
  if (nameLine?.[1]) {
    const m = nameLine[1].trim().match(/^([^(]+)(?:\(([^)]+)\))?/);
    if (m?.[1]?.trim()) base.protagonist.name = m[1].trim();
    if (m?.[2]) {
      const sub = m[2].split(/[·•,]/).map((s) => s.trim()).filter(Boolean);
      if (sub[0]) base.protagonist.race = sub[0];
      if (sub[1]) base.protagonist.sect = sub[1];
    }
  }
  const sysLine = block.match(/Hệ thống:\s*([^\n|]+)/i);
  if (sysLine?.[1]) {
    const sys = getHuangTianHouThuSystemPreset(sysLine[1].trim());
    base.protagonist.systemId = sys.id;
    base.protagonist.systemName = sys.name;
  }

  // 境界 Cảnh giới & Tu vi & Đạo tâm
  const realmMatch = block.match(/Cảnh giới:\s*([^|\n(]+)(?:\(Tu vi:\s*(\d+)%?\))?/i);
  if (realmMatch?.[1]?.trim()) base.protagonist.realm = realmMatch[1].trim();
  if (realmMatch?.[2]) {
    base.protagonist.cultivationProgress = clampInt(
      realmMatch[2],
      0,
      100,
      base.protagonist.cultivationProgress
    );
  }
  const daoHeartMatch = block.match(/Đạo tâm:\s*(\d+)\s*\/\s*100/i);
  if (daoHeartMatch?.[1]) {
    base.protagonist.daoHeart = clampInt(daoHeartMatch[1], 0, 100, base.protagonist.daoHeart);
  }

  // ❤️ Sinh lực: Sinh mệnh xx · Tinh huyết xx · Linh lực xx · Thần thức xx
  const hpM = block.match(/Sinh mệnh\s*:?\s*(\d+)/i);
  if (hpM?.[1]) base.protagonist.hp = clampInt(hpM[1], 0, 100, base.protagonist.hp);
  const bloodM = block.match(/Tinh huyết\s*:?\s*(\d+)/i);
  if (bloodM?.[1]) {
    base.protagonist.bloodEssence = clampInt(bloodM[1], 0, 100, base.protagonist.bloodEssence);
  }
  const spiritM = block.match(/Linh lực\s*:?\s*(\d+)/i);
  if (spiritM?.[1]) {
    base.protagonist.spiritPower = clampInt(spiritM[1], 0, 100, base.protagonist.spiritPower);
  }
  const senseM = block.match(/Thần thức\s*:?\s*(\d+)/i);
  if (senseM?.[1]) {
    base.protagonist.divineSense = clampInt(senseM[1], 0, 100, base.protagonist.divineSense);
  }

  // 🔮 Khí vận & Trạng thái
  const statusLine = block.match(/Khí vận\s*&\s*Trạng thái:\s*([^\n]+)/i);
  if (statusLine?.[1]) {
    const parts = statusLine[1].split(/[·•|]/).map((s) => s.trim()).filter(Boolean);
    if (parts.length >= 2) {
      base.protagonist.status = parts[parts.length - 1];
    } else if (parts.length === 1) {
      base.protagonist.status = parts[0];
    }
  }

  return base;
}

export function syncHuangTianHouThuSnapshotFromMeta(
  meta: MvuHuangTianHouThuMeta,
  baseSnapshot?: MvuSnapshot | null,
  mcName?: string
): MvuSnapshot {
  const protag = meta.protagonist;
  const primaryFortune = protag.fortunes[0]
    ? `${protag.fortunes[0].name} (${protag.fortunes[0].usageStatus})`
    : `Đạo tâm ${protag.daoHeart}/100 · ${protag.systemName}`;

  const techniques: MvuTechniqueItem[] = [
    ...protag.techniques.map((t) => ({
      name: t.name,
      category: t.category,
      mastery: `${t.stage} (${t.proficiency}%)`,
      description: `${t.category}${t.description ? ` — ${t.description}` : ''}`,
    })),
    ...protag.divineAbilities.map((d) => ({
      name: `[Thần thông] ${d.name}`,
      category: d.category,
      mastery: d.mastery,
      description: `${d.category}${d.description ? ` — ${d.description}` : ''}`,
    })),
  ];

  const inventory: MvuInventoryItem[] = [
    ...protag.artifacts.map((a) => ({
      name: `${a.name} (${a.grade})`,
      category: a.category,
      quantity: '1',
      effect: `${a.category} · Hao tổn ${a.wear}% (${a.status})${a.description ? ` — ${a.description}` : ''}`,
      durability: `${Math.max(0, 100 - a.wear)}%`,
    })),
    ...protag.storageBag.map((item) => ({
      name: item.name,
      category: 'Túi trữ vật',
      quantity: String(item.quantity),
      effect: item.description || 'Vật phẩm trong túi trữ vật',
    })),
  ];

  const relations: MvuRelationItem[] = [
    ...meta.bonds.map((b) => ({
      name: b.name,
      kind: b.role,
      realm: b.realm,
      location: b.location,
      attitude: b.status,
      affinity: b.intimacy,
      statusNote: b.innerVoice ? `“${b.innerVoice}”` : b.status,
    })),
    ...meta.characters.map((c) => ({
      name: c.name,
      kind: c.identity,
      realm: c.realm,
      location: c.location,
      attitude: c.relation,
      affinity: c.favorability,
      statusNote: c.recentStatus || c.relation,
    })),
  ];

  const locLabel =
    [meta.world.location.khuVuc, meta.world.location.diaDiem].filter(Boolean).join(' · ') ||
    baseSnapshot?.destiny?.location ||
    'Chưa rõ';

  return {
    ...(baseSnapshot || {}),
    destiny: {
      ...(baseSnapshot?.destiny || {}),
      name: protag.name || mcName || baseSnapshot?.destiny?.name || 'Tu Sĩ Vô Danh',
      title: `${protag.systemName} · ${protag.sect}`,
      realm: `${protag.realm} (Tu vi ${protag.cultivationProgress}%)`,
      aptitude: protag.foundation || `${protag.race} · ${protag.origin}`,
      bodyStatus: `${protag.race} · ${protag.status}`,
      faction: protag.sect || 'Tán tu',
      fortune: primaryFortune,
      location: locLabel,
    },
    vitals: {
      ...(baseSnapshot?.vitals || {}),
      hp: { current: protag.hp, max: 100, label: 'Sinh mệnh' },
      qi: { current: protag.spiritPower, max: 100, label: 'Linh lực' },
      condition: `${protag.status} · Đạo tâm ${protag.daoHeart}/100 · Nguy cơ: ${meta.world.dangerLevel}`,
      reputation: `Hồi chiêu kỳ ngộ ${meta.world.opportunityCooldown}/15 · Thần thức ${protag.divineSense}/100`,
    },
    techniques,
    inventory,
    relations,
    huangTianHouThu: meta,
  };
}
