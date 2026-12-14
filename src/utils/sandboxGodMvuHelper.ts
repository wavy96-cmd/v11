import type {
  MvuDestinyProfile,
  MvuRelationItem,
  MvuSandboxGodActiveSandbox,
  MvuSandboxGodAvatar,
  MvuSandboxGodEraHero,
  MvuSandboxGodGeneSlot,
  MvuSandboxGodHarvestItem,
  MvuSandboxGodMeta,
  MvuSnapshot,
  SandboxGodProfile,
  SandboxGodTimeSpeed,
} from '../types/ark';
import {
  DEFAULT_SANDBOX_GOD_PROFILE,
  getSandboxGodStagePreset,
  normalizeSandboxGodProfile,
  SANDBOX_GOD_DEFAULT_ASSETS_NOTE,
  SANDBOX_GOD_DEFAULT_CASH_RMB,
} from '../data/sandboxCreatorBuiltInLorebook';

export function formatSandboxGodRmb(amount?: number | null): string {
  const n = Number(amount);
  if (!Number.isFinite(n) || n < 0) return '¥0 tệ';
  return `¥${Math.round(n).toLocaleString('en-US')} tệ`;
}

export function parseSandboxGodRmb(raw: unknown, fallback = SANDBOX_GOD_DEFAULT_CASH_RMB): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.max(0, Math.round(raw));
  }
  const s = String(raw || '').trim();
  if (!s) return fallback;

  const vanMatch = /([\d.,]+)\s*(?:vạn|van|w)\b/i.exec(s);
  if (vanMatch) {
    const val = parseFloat(vanMatch[1].replace(/,/g, ''));
    if (Number.isFinite(val)) return Math.max(0, Math.round(val * 10_000));
  }
  const trieuMatch = /([\d.,]+)\s*(?:triệu|trieu|tr|m)\b/i.exec(s);
  if (trieuMatch) {
    const val = parseFloat(trieuMatch[1].replace(/,/g, ''));
    if (Number.isFinite(val)) return Math.max(0, Math.round(val * 1_000_000));
  }
  const kMatch = /([\d.,]+)\s*(?:k|nghìn|nghin)\b/i.exec(s);
  if (kMatch) {
    const val = parseFloat(kMatch[1].replace(/,/g, ''));
    if (Number.isFinite(val)) return Math.max(0, Math.round(val * 1_000));
  }

  const digits = s.replace(/[^\d.,]/g, '').replace(/,/g, '');
  const parsed = Number(digits);
  if (Number.isFinite(parsed) && parsed >= 0) {
    return Math.round(parsed);
  }
  return fallback;
}

export function parseSandboxGodNumber(raw: unknown, fallback = 0): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.max(0, raw);
  }
  const s = String(raw || '').trim();
  if (!s) return fallback;
  const digits = s.replace(/[^\d.-]/g, '');
  const parsed = Number(digits);
  return Number.isFinite(parsed) ? Math.max(0, parsed) : fallback;
}

function normalizeTimeSpeed(raw: unknown, fallback: SandboxGodTimeSpeed = '100x'): string {
  const s = String(raw || '').trim();
  if (!s) return fallback;
  if (/10[.,\s]*000|vạn/i.test(s)) return '10.000x';
  if (/1\s*:\s*1|đồng\s*bộ|hạ\s*phàm/i.test(s)) return '1:1';
  if (/100\s*x|x\s*100/i.test(s)) return '100x';
  return s;
}

function buildDefaultGeneSlots(stageId?: string): MvuSandboxGodGeneSlot[] {
  if (stageId === 'spore_game') {
    return [
      {
        slot: 1,
        name: 'Gene Nhân Loại (Bản Thể Ký Chủ)',
        origin: 'Chủng tộc gốc',
        effect: 'Khung tế bào chủ đạo, chịu tải tốt các chuỗi gen ngoại lai.',
      },
      {
        slot: 2,
        name: 'Gene Phân Tách Tế Bào Siêu Tốc',
        origin: 'Tiểu Sa Bàn · Bào Tử Tiến Hóa',
        effect: 'Tái tạo vết thương nhanh & tăng độ ổn định khi biên tập gen.',
      },
      {
        slot: 3,
        name: 'Gene Tà Nhãn Minh Tưởng',
        origin: 'Đại Sa Bàn · Văn Minh Vu Sư',
        effect: 'Mở rộng Tinh Thần Lực và thị giác vi mô khi quan sát Sa Bàn.',
      },
      { slot: 4, name: 'Trống (Chưa khảm)' },
      { slot: 5, name: 'Trống (Chưa khảm)' },
    ];
  }
  if (stageId === 'civilization_avatar') {
    return [
      {
        slot: 1,
        name: 'Gene Nhân Loại (Bản Thể Ký Chủ)',
        origin: 'Chủng tộc gốc',
        effect: 'Khung tế bào chủ đạo của Ký chủ Trùng Sào.',
      },
      {
        slot: 2,
        name: 'Gene Thích Nghi Năng Lượng Sơ Khai',
        origin: 'Đại Sa Bàn · Lưỡng Hà',
        effect: 'Cường hóa thể chất lên ngưỡng Cấp 2.',
      },
      { slot: 3, name: 'Trống (Chưa khảm)' },
      { slot: 4, name: 'Trống (Chưa khảm)' },
      { slot: 5, name: 'Trống (Chưa khảm)' },
    ];
  }
  return [
    {
      slot: 1,
      name: 'Gene Nhân Loại (Bản Thể Ký Chủ)',
      origin: 'Chủng tộc gốc',
      effect: 'Cấu trúc gốc cộng sinh Trùng Sào Phó Não.',
    },
    { slot: 2, name: 'Trống (Chưa khảm)' },
    { slot: 3, name: 'Trống (Chưa khảm)' },
    { slot: 4, name: 'Trống (Chưa khảm)' },
    { slot: 5, name: 'Trống (Chưa khảm)' },
  ];
}

export function createDefaultSandboxGodMeta(
  profile?: Partial<SandboxGodProfile> | null,
  realTimeOverride?: string,
): MvuSandboxGodMeta {
  const p = normalizeSandboxGodProfile(profile || DEFAULT_SANDBOX_GOD_PROFILE);
  const stage = getSandboxGodStagePreset(p.stageId);

  return {
    stageId: p.stageId,
    realTimePassed:
      (realTimeOverride && realTimeOverride.trim()) ||
      (p.stageId === 'hive_origin'
        ? '0 Ngày 1h'
        : p.stageId === 'civilization_avatar'
          ? '14 Ngày 6h'
          : '38 Ngày 12h'),
    cashBalance: p.startingCashRmb,
    realAssets: p.realAssetsNote
      ? p.realAssetsNote
          .split(/[;\n+]+/)
          .map((x) => x.trim())
          .filter(Boolean)
      : [SANDBOX_GOD_DEFAULT_ASSETS_NOTE],
    hostEnergy: stage.defaultHostEnergy,
    faithImpurity: stage.defaultFaithImpurity,
    hostRealm: stage.defaultHostRealm,
    hostGeneSlots: buildDefaultGeneSlots(p.stageId),
    activeSandbox: {
      name: p.sandboxName,
      era: stage.defaultEra,
      ageYears: stage.defaultAgeYears,
      timeSpeed: p.timeSpeed === '10000x' ? '10.000x' : p.timeSpeed,
      dominantSpecies: stage.defaultDominantSpecies,
      population: stage.defaultPopulation,
      civilizationRank: stage.defaultCivilizationRank,
      maxRealm: stage.defaultMaxRealm,
      genePool: [...stage.defaultGenePool],
      eraHeroes: stage.defaultHeroes.map((h) => ({ ...h })),
      playersOnline: stage.defaultPlayersOnline,
      sporeSpeciesNote: stage.defaultSporeSpeciesNote,
      miniSandboxStatus: stage.defaultMiniSandboxStatus,
    },
    avatars: [{ ...stage.defaultAvatar }],
    harvestLog: stage.defaultHarvest.map((item) => ({ ...item })),
  };
}

function sanitizeGeneSlots(
  raw: unknown,
  fallback: MvuSandboxGodGeneSlot[],
): MvuSandboxGodGeneSlot[] {
  const baseMap = new Map<number, MvuSandboxGodGeneSlot>();
  for (let i = 1; i <= 5; i += 1) {
    const fb = fallback.find((f) => f.slot === i) || {
      slot: i as 1 | 2 | 3 | 4 | 5,
      name: i === 1 ? 'Gene Nhân Loại (Bản Thể Ký Chủ)' : 'Trống (Chưa khảm)',
    };
    baseMap.set(i, { ...fb });
  }

  if (Array.isArray(raw)) {
    raw.slice(0, 5).forEach((entry, idx) => {
      const slotNum = (
        entry && typeof entry === 'object' && 'slot' in entry
          ? Number((entry as Record<string, unknown>).slot)
          : idx + 1
      ) as 1 | 2 | 3 | 4 | 5;
      const clampedSlot = (
        slotNum >= 1 && slotNum <= 5 ? Math.trunc(slotNum) : idx + 1
      ) as 1 | 2 | 3 | 4 | 5;

      if (typeof entry === 'string') {
        const clean = entry.replace(/^[1-5]\s*:\s*/, '').trim();
        if (clean) {
          baseMap.set(clampedSlot, {
            slot: clampedSlot,
            name: clean,
            origin: baseMap.get(clampedSlot)?.origin,
            effect: baseMap.get(clampedSlot)?.effect,
          });
        }
        return;
      }

      if (entry && typeof entry === 'object') {
        const o = entry as Record<string, unknown>;
        const name = String(o.name || o.gene || '').trim();
        if (!name) return;
        const origin = String(o.origin || o.source || '').trim();
        const effect = String(o.effect || o.note || '').trim();
        baseMap.set(clampedSlot, {
          slot: clampedSlot,
          name,
          ...(origin ? { origin } : {}),
          ...(effect ? { effect } : {}),
        });
      }
    });
  } else if (typeof raw === 'string' && raw.trim()) {
    const parts = raw
      .replace(/^\[|\]$/g, '')
      .split(/\s*\|\s*/)
      .map((s) => s.trim())
      .filter(Boolean);
    parts.slice(0, 5).forEach((part, idx) => {
      const m = /^([1-5])\s*:\s*(.+)$/.exec(part);
      const slot = (m ? Number(m[1]) : idx + 1) as 1 | 2 | 3 | 4 | 5;
      const name = (m ? m[2] : part).trim();
      if (name) {
        baseMap.set(slot, {
          slot,
          name,
          origin: baseMap.get(slot)?.origin,
          effect: baseMap.get(slot)?.effect,
        });
      }
    });
  }

  return ([1, 2, 3, 4, 5] as const).map((slot) => baseMap.get(slot)!);
}

function sanitizeEraHeroes(
  raw: unknown,
  fallback: MvuSandboxGodEraHero[],
): MvuSandboxGodEraHero[] {
  if (Array.isArray(raw)) {
    const list = raw
      .map((item): MvuSandboxGodEraHero | null => {
        if (typeof item === 'string') {
          const clean = item.trim();
          if (!clean || /^(?:chưa\s*có|không\s*có|none|null|-)$/i.test(clean)) {
            return null;
          }
          const m = /^([^([—-]+?)(?:\s*[([]([^)\]]+)[)\]])?(?:\s*[—-]\s*(.*))?$/.exec(
            clean,
          );
          return {
            name: (m?.[1] || clean).trim(),
            title: (m?.[2] || 'Kỷ Nguyên Chi Tử').trim(),
            ...(m?.[3]?.trim() ? { note: m[3].trim() } : {}),
          };
        }
        if (!item || typeof item !== 'object') return null;
        const o = item as Record<string, unknown>;
        const name = String(o.name || '').trim();
        if (!name) return null;
        const title = String(o.title || o.role || 'Kỷ Nguyên Chi Tử').trim();
        const realm = String(o.realm || '').trim();
        const era = String(o.era || '').trim();
        const status = String(o.status || '').trim();
        const note = String(o.note || '').trim();
        return {
          name,
          title,
          ...(realm ? { realm } : {}),
          ...(era ? { era } : {}),
          ...(status ? { status } : {}),
          ...(note ? { note } : {}),
        };
      })
      .filter((x): x is MvuSandboxGodEraHero => Boolean(x))
      .slice(0, 12);
    return list;
  }
  if (typeof raw === 'string' && raw.trim()) {
    if (/^(?:chưa\s*có|không\s*có|none|null|-)$/i.test(raw.trim())) {
      return [];
    }
    return raw
      .split(/[;\n|]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 10)
      .map((chunk) => {
        const m = /^([^([—-]+?)(?:\s*[([]([^)\]]+)[)\]])?(?:\s*[—-]\s*(.*))?$/.exec(
          chunk,
        );
        return {
          name: (m?.[1] || chunk).trim(),
          title: (m?.[2] || 'Nhân vật chủ chốt').trim(),
          ...(m?.[3]?.trim() ? { note: m[3].trim() } : {}),
        };
      });
  }
  return fallback;
}

function sanitizeAvatars(
  raw: unknown,
  fallback: MvuSandboxGodAvatar[],
): MvuSandboxGodAvatar[] {
  if (Array.isArray(raw)) {
    const list = raw
      .map((item): MvuSandboxGodAvatar | null => {
        if (typeof item === 'string') {
          const clean = item.trim();
          if (!clean) return null;
          return {
            name: clean,
            form: 'Hóa Thân Vi Mô',
            location: 'Đại Sa Bàn',
            status: /hy\s*sinh|hủy|tan/i.test(clean) ? 'sacrificed' : 'active',
          };
        }
        if (!item || typeof item !== 'object') return null;
        const o = item as Record<string, unknown>;
        const name = String(o.name || '').trim();
        if (!name) return null;
        return {
          name,
          form: String(o.form || o.type || 'Hóa Thân Vi Mô').trim(),
          location: String(o.location || 'Đại Sa Bàn').trim(),
          status: String(o.status || 'active').trim(),
          ...(o.note ? { note: String(o.note).trim() } : {}),
        };
      })
      .filter((x): x is MvuSandboxGodAvatar => Boolean(x))
      .slice(0, 10);
    return list.length > 0 ? list : fallback;
  }
  if (typeof raw === 'string' && raw.trim()) {
    const parts = raw
      .split(/[;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 6);
    if (parts.length > 0) {
      return parts.map((chunk) => {
        const atIdx = chunk.search(/\s+tại\s+|\s*@\s*|\s*\(/i);
        const name = atIdx > 0 ? chunk.slice(0, atIdx).trim() : chunk;
        const loc =
          atIdx > 0
            ? chunk
                .slice(atIdx)
                .replace(/^(?:\s+tại\s+|\s*@\s*)/i, '')
                .replace(/[()]/g, '')
                .trim()
            : 'Sa Bàn';
        return {
          name,
          form: 'Hóa Thân Hạ Phàm',
          location: loc || 'Sa Bàn',
          status: /hy\s*sinh|tạm\s*ngắt|chưa\s*tạo/i.test(chunk)
            ? 'dormant'
            : 'active',
        };
      });
    }
  }
  return fallback;
}

function sanitizeHarvestLog(
  raw: unknown,
  fallback: MvuSandboxGodHarvestItem[],
): MvuSandboxGodHarvestItem[] {
  if (Array.isArray(raw)) {
    return raw
      .map((item): MvuSandboxGodHarvestItem | null => {
        if (typeof item === 'string') {
          const clean = item.trim();
          if (!clean || /^(?:chưa\s*có|không\s*có|none|-)$/i.test(clean)) return null;
          return {
            name: clean,
            kind: /công\s*pháp|thuật|kinh|bí\s*tịch/i.test(clean)
              ? 'technique'
              : 'gene',
          };
        }
        if (!item || typeof item !== 'object') return null;
        const o = item as Record<string, unknown>;
        const name = String(o.name || o.title || '').trim();
        if (!name) return null;
        const kind = String(o.kind || o.type || 'gene').trim();
        const source = String(o.source || '').trim();
        const tier = String(o.tier || '').trim();
        const effect = String(o.effect || o.note || '').trim();
        return {
          name,
          kind,
          ...(source ? { source } : {}),
          ...(tier ? { tier } : {}),
          ...(effect ? { effect } : {}),
        };
      })
      .filter((x): x is MvuSandboxGodHarvestItem => Boolean(x))
      .slice(0, 20);
  }
  if (typeof raw === 'string' && raw.trim()) {
    if (/^(?:chưa\s*có|không\s*có|none|-)$/i.test(raw.trim())) return [];
    return raw
      .split(/[,;\n+]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 12)
      .map((name) => ({
        name,
        kind: /công\s*pháp|thuật|kinh/i.test(name) ? 'technique' : 'gene',
      }));
  }
  return fallback;
}

function sanitizeStringList(raw: unknown, fallback: string[]): string[] {
  if (Array.isArray(raw)) {
    const out = raw
      .map((x) => (typeof x === 'string' ? x.trim() : ''))
      .filter(Boolean)
      .slice(0, 16);
    return out.length > 0 ? out : fallback;
  }
  if (typeof raw === 'string' && raw.trim()) {
    const out = raw
      .split(/[,;\n+]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 16);
    return out.length > 0 ? out : fallback;
  }
  return fallback;
}

export function sanitizeMvuSandboxGodMeta(
  raw: Record<string, unknown>,
  fallback?: MvuSandboxGodMeta | null,
): MvuSandboxGodMeta {
  const base = fallback || createDefaultSandboxGodMeta();
  const rawSandbox =
    raw.activeSandbox && typeof raw.activeSandbox === 'object'
      ? (raw.activeSandbox as Record<string, unknown>)
      : {};

  const ageYears = Math.max(
    0,
    Math.round(
      parseSandboxGodNumber(
        rawSandbox.ageYears ?? raw.ageYears,
        base.activeSandbox.ageYears,
      ),
    ),
  );
  const playersOnline = Math.max(
    0,
    Math.round(
      parseSandboxGodNumber(
        rawSandbox.playersOnline ?? raw.playersOnline,
        base.activeSandbox.playersOnline,
      ),
    ),
  );

  const activeSandbox: MvuSandboxGodActiveSandbox = {
    name: String(
      rawSandbox.name || raw.sandboxName || base.activeSandbox.name,
    ).trim(),
    era: String(rawSandbox.era || raw.era || base.activeSandbox.era).trim(),
    ageYears,
    timeSpeed: normalizeTimeSpeed(
      rawSandbox.timeSpeed ?? raw.timeSpeed,
      (base.activeSandbox.timeSpeed as SandboxGodTimeSpeed) || '100x',
    ),
    dominantSpecies: String(
      rawSandbox.dominantSpecies ||
        raw.dominantSpecies ||
        base.activeSandbox.dominantSpecies,
    ).trim(),
    population: String(
      rawSandbox.population || raw.population || base.activeSandbox.population,
    ).trim(),
    civilizationRank: String(
      rawSandbox.civilizationRank ||
        raw.civilizationRank ||
        base.activeSandbox.civilizationRank,
    ).trim(),
    maxRealm: String(
      rawSandbox.maxRealm || raw.maxRealm || base.activeSandbox.maxRealm,
    ).trim(),
    genePool: sanitizeStringList(
      rawSandbox.genePool,
      base.activeSandbox.genePool,
    ),
    eraHeroes: sanitizeEraHeroes(
      rawSandbox.eraHeroes,
      base.activeSandbox.eraHeroes,
    ),
    playersOnline,
    ...(rawSandbox.sporeSpeciesNote
      ? { sporeSpeciesNote: String(rawSandbox.sporeSpeciesNote).trim() }
      : base.activeSandbox.sporeSpeciesNote
        ? { sporeSpeciesNote: base.activeSandbox.sporeSpeciesNote }
        : {}),
    ...(rawSandbox.miniSandboxStatus
      ? { miniSandboxStatus: String(rawSandbox.miniSandboxStatus).trim() }
      : base.activeSandbox.miniSandboxStatus
        ? { miniSandboxStatus: base.activeSandbox.miniSandboxStatus }
        : {}),
  };

  const hostEnergy = Math.max(
    0,
    Math.round(parseSandboxGodNumber(raw.hostEnergy, base.hostEnergy)),
  );
  const faithImpurity = Math.min(
    100,
    Math.max(
      0,
      Math.round(parseSandboxGodNumber(raw.faithImpurity, base.faithImpurity)),
    ),
  );

  return {
    stageId: base.stageId,
    realTimePassed: String(
      raw.realTimePassed || base.realTimePassed,
    ).trim(),
    cashBalance: parseSandboxGodRmb(raw.cashBalance, base.cashBalance),
    realAssets: sanitizeStringList(raw.realAssets, base.realAssets),
    hostEnergy,
    faithImpurity,
    hostRealm: String(raw.hostRealm || base.hostRealm).trim(),
    hostGeneSlots: sanitizeGeneSlots(raw.hostGeneSlots, base.hostGeneSlots),
    activeSandbox,
    avatars: sanitizeAvatars(raw.avatars, base.avatars),
    harvestLog: sanitizeHarvestLog(raw.harvestLog, base.harvestLog),
  };
}

export function mergeMvuSandboxGodMeta(
  prev?: MvuSandboxGodMeta | null,
  incoming?: MvuSandboxGodMeta | null,
): MvuSandboxGodMeta | undefined {
  if (!prev && !incoming) return undefined;
  if (!prev) return incoming || undefined;
  if (!incoming) return prev;

  return {
    stageId: incoming.stageId || prev.stageId,
    realTimePassed: incoming.realTimePassed || prev.realTimePassed,
    cashBalance: Number.isFinite(incoming.cashBalance)
      ? incoming.cashBalance
      : prev.cashBalance,
    realAssets:
      incoming.realAssets && incoming.realAssets.length > 0
        ? incoming.realAssets
        : prev.realAssets,
    hostEnergy: Number.isFinite(incoming.hostEnergy)
      ? incoming.hostEnergy
      : prev.hostEnergy,
    faithImpurity: Number.isFinite(incoming.faithImpurity)
      ? incoming.faithImpurity
      : prev.faithImpurity,
    hostRealm: incoming.hostRealm || prev.hostRealm,
    hostGeneSlots:
      incoming.hostGeneSlots && incoming.hostGeneSlots.length === 5
        ? incoming.hostGeneSlots
        : prev.hostGeneSlots,
    activeSandbox: {
      name: incoming.activeSandbox.name || prev.activeSandbox.name,
      era: incoming.activeSandbox.era || prev.activeSandbox.era,
      ageYears: Number.isFinite(incoming.activeSandbox.ageYears)
        ? incoming.activeSandbox.ageYears
        : prev.activeSandbox.ageYears,
      timeSpeed:
        incoming.activeSandbox.timeSpeed || prev.activeSandbox.timeSpeed,
      dominantSpecies:
        incoming.activeSandbox.dominantSpecies ||
        prev.activeSandbox.dominantSpecies,
      population:
        incoming.activeSandbox.population || prev.activeSandbox.population,
      civilizationRank:
        incoming.activeSandbox.civilizationRank ||
        prev.activeSandbox.civilizationRank,
      maxRealm: incoming.activeSandbox.maxRealm || prev.activeSandbox.maxRealm,
      genePool:
        incoming.activeSandbox.genePool &&
        incoming.activeSandbox.genePool.length > 0
          ? incoming.activeSandbox.genePool
          : prev.activeSandbox.genePool,
      eraHeroes:
        incoming.activeSandbox.eraHeroes &&
        incoming.activeSandbox.eraHeroes.length > 0
          ? incoming.activeSandbox.eraHeroes
          : prev.activeSandbox.eraHeroes,
      playersOnline: Number.isFinite(incoming.activeSandbox.playersOnline)
        ? incoming.activeSandbox.playersOnline
        : prev.activeSandbox.playersOnline,
      sporeSpeciesNote:
        incoming.activeSandbox.sporeSpeciesNote ||
        prev.activeSandbox.sporeSpeciesNote,
      miniSandboxStatus:
        incoming.activeSandbox.miniSandboxStatus ||
        prev.activeSandbox.miniSandboxStatus,
    },
    avatars:
      incoming.avatars && incoming.avatars.length > 0
        ? incoming.avatars
        : prev.avatars,
    harvestLog:
      incoming.harvestLog && incoming.harvestLog.length > 0
        ? incoming.harvestLog
        : prev.harvestLog,
  };
}

export function parseSandboxGodHudFromText(
  text: string,
  prev?: MvuSandboxGodMeta | null,
  profile?: Partial<SandboxGodProfile> | null,
): MvuSandboxGodMeta | undefined {
  const source = String(text || '');
  if (
    !/🧬?\s*\[TRÙNG\s*SÀO\s*PHÓ\s*NÃO/i.test(source) &&
    !/🌍\s*Đại\s*Sa\s*Bàn\s*:/i.test(source) &&
    !/🧬\s*5\s*Slot\s*Gene\s*Ký\s*chủ\s*:/i.test(source)
  ) {
    return undefined;
  }

  const base = prev || createDefaultSandboxGodMeta(profile);
  const grabLine = (pattern: RegExp): string => {
    const m = pattern.exec(source);
    return m?.[1]?.trim() || '';
  };

  let realTimePassed = base.realTimePassed;
  let hostEnergy = base.hostEnergy;
  let faithImpurity = base.faithImpurity;
  const timeLine = grabLine(/⏱️\s*Thời\s*gian\s*thực\s*:\s*([^\n]+)/i);
  if (timeLine) {
    const parts = timeLine.split('|').map((s) => s.trim());
    if (parts[0]) realTimePassed = parts[0];
    const energyPart = parts.find((p) => /Năng\s*lượng\s*Trùng\s*Sào/i.test(p));
    if (energyPart) {
      hostEnergy = Math.round(
        parseSandboxGodNumber(
          energyPart.replace(/^[^:]*:\s*/, ''),
          hostEnergy,
        ),
      );
    }
    const impPart = parts.find((p) => /Tạp\s*chất\s*hương\s*hỏa/i.test(p));
    if (impPart) {
      faithImpurity = Math.min(
        100,
        Math.round(
          parseSandboxGodNumber(impPart.replace(/^[^:]*:\s*/, ''), faithImpurity),
        ),
      );
    }
  }

  let hostRealm = base.hostRealm;
  let cashBalance = base.cashBalance;
  const hostLine = grabLine(/👑\s*Ký\s*chủ\s*:\s*([^\n]+)/i);
  if (hostLine) {
    const parts = hostLine.split('|').map((s) => s.trim());
    if (parts[0]) {
      const paren = /\(([^)]+)\)/.exec(parts[0]);
      if (paren?.[1]?.trim()) {
        hostRealm = paren[1].trim();
      } else {
        const clean = parts[0].replace(/^[^:]*:\s*/, '').trim();
        if (clean) hostRealm = clean;
      }
    }
    const cashPart = parts.find((p) => /Tiền\s*mặt\s*thực\s*tế/i.test(p));
    if (cashPart) {
      cashBalance = parseSandboxGodRmb(
        cashPart.replace(/^[^:]*:\s*/, ''),
        cashBalance,
      );
    }
  }

  const geneLine = grabLine(/🧬\s*5\s*Slot\s*Gene\s*Ký\s*chủ\s*:\s*([^\n]+)/i);
  const hostGeneSlots = geneLine
    ? sanitizeGeneSlots(geneLine, base.hostGeneSlots)
    : base.hostGeneSlots;

  let sandboxName = base.activeSandbox.name;
  let era = base.activeSandbox.era;
  let ageYears = base.activeSandbox.ageYears;
  let timeSpeed = base.activeSandbox.timeSpeed;
  const sbLine = grabLine(/🌍\s*Đại\s*Sa\s*Bàn\s*:\s*([^\n]+)/i);
  if (sbLine) {
    const parts = sbLine.split('|').map((s) => s.trim());
    if (parts[0]) sandboxName = parts[0];
    const eraPart = parts.find((p) => /Kỷ\s*nguyên/i.test(p));
    if (eraPart) {
      const cleanEra = eraPart.replace(/^[^:]*:\s*/, '').trim();
      const parenIdx = cleanEra.indexOf('(');
      if (parenIdx > 0) {
        era = cleanEra.slice(0, parenIdx).trim() || era;
        const inner = cleanEra.slice(parenIdx);
        const ageMatch = /Năm\s*thứ\s*([\d.,]+)/i.exec(inner);
        if (ageMatch?.[1]) {
          ageYears = Math.round(parseSandboxGodNumber(ageMatch[1], ageYears));
        }
        const spdMatch = /Gia\s*tốc\s*([^)\n]+)/i.exec(inner);
        if (spdMatch?.[1]) {
          timeSpeed = normalizeTimeSpeed(spdMatch[1], '100x');
        }
      } else if (cleanEra) {
        era = cleanEra;
      }
    }
  }

  let dominantSpecies = base.activeSandbox.dominantSpecies;
  let population = base.activeSandbox.population;
  let maxRealm = base.activeSandbox.maxRealm;
  const speciesLine = grabLine(/🐾\s*Chủng\s*tộc\s*&\s*Văn\s*minh\s*:\s*([^\n]+)/i);
  if (speciesLine) {
    const parts = speciesLine.split(/\s*·\s*/).map((s) => s.trim());
    if (parts[0]) dominantSpecies = parts[0];
    const popPart = parts.find((p) => /Dân\s*số\s*:/i.test(p));
    if (popPart) {
      population = popPart.replace(/^[^:]*:\s*/, '').trim() || population;
    }
    const maxPart = parts.find((p) => /Trần\s*cảnh\s*giới\s*:/i.test(p));
    if (maxPart) {
      maxRealm = maxPart.replace(/^[^:]*:\s*/, '').trim() || maxRealm;
    }
  }

  const heroesLine = grabLine(
    /🌟\s*Kỷ\s*Nguyên\s*Chi\s*Tử(?:\s*\/\s*Nhân\s*vật)?\s*:\s*([^\n]+)/i,
  );
  const eraHeroes = heroesLine
    ? sanitizeEraHeroes(heroesLine, base.activeSandbox.eraHeroes)
    : base.activeSandbox.eraHeroes;

  let playersOnline = base.activeSandbox.playersOnline;
  let miniSandboxStatus = base.activeSandbox.miniSandboxStatus;
  let sporeSpeciesNote = base.activeSandbox.sporeSpeciesNote;
  const miniLine = grabLine(/🎮\s*Tiểu\s*Sa\s*Bàn[^:]*:\s*([^\n]+)/i);
  if (miniLine) {
    miniSandboxStatus = miniLine;
    const plMatch = /(\d[\d.,]*)\s*(?:người\s*chơi|players?|online)/i.exec(
      miniLine,
    );
    if (plMatch?.[1]) {
      playersOnline = Math.round(parseSandboxGodNumber(plMatch[1], playersOnline));
    } else if (/chưa\s*mở|đang\s*đóng|tắt/i.test(miniLine)) {
      playersOnline = 0;
    }
    const parts = miniLine.split(/\s*\/\s*/).map((s) => s.trim());
    if (parts.length >= 3) {
      sporeSpeciesNote = parts.slice(2).join(' / ');
    }
  }

  const avatarLine = grabLine(/🎭\s*Hóa\s*Thân[^:]*:\s*([^\n]+)/i);
  const avatars = avatarLine ? sanitizeAvatars(avatarLine, base.avatars) : base.avatars;

  let harvestLog = base.harvestLog;
  let realAssets = base.realAssets;
  const harvestLine = grabLine(/📦\s*Thu\s*hoạch\s*&\s*Tài\s*sản\s*:\s*([^\n]+)/i);
  if (harvestLine) {
    const segments = harvestLine.split(/\s*\+\s*/).map((s) => s.trim());
    if (segments[0]) {
      const parsedHarvest = sanitizeHarvestLog(segments[0], base.harvestLog);
      if (parsedHarvest.length > 0) harvestLog = parsedHarvest;
    }
    if (segments.length > 1) {
      realAssets = segments.slice(1).filter(Boolean);
    }
  }

  return {
    ...base,
    realTimePassed,
    cashBalance,
    realAssets,
    hostEnergy,
    faithImpurity,
    hostRealm,
    hostGeneSlots,
    activeSandbox: {
      ...base.activeSandbox,
      name: sandboxName,
      era,
      ageYears,
      timeSpeed,
      dominantSpecies,
      population,
      maxRealm,
      eraHeroes,
      playersOnline,
      sporeSpeciesNote,
      miniSandboxStatus,
    },
    avatars,
    harvestLog,
  };
}

export function syncSandboxGodSnapshotFromMeta(
  meta: MvuSandboxGodMeta,
  baseSnapshot?: MvuSnapshot | null,
  mcName?: string,
): MvuSnapshot {
  const syncedRelations: MvuRelationItem[] =
    meta.activeSandbox.eraHeroes.length > 0
      ? meta.activeSandbox.eraHeroes.map((h) => ({
          name: h.name,
          kind: h.title || 'Kỷ Nguyên Chi Tử',
          realm: h.realm || meta.activeSandbox.maxRealm,
          faction: meta.activeSandbox.era,
          attitude: h.status || 'Tín đồ / Khai phá giả',
          affinity: 70,
          statusNote: h.note || h.status || h.title,
        }))
      : baseSnapshot?.relations || [];

  const prevDestiny = baseSnapshot?.destiny || ({} as MvuDestinyProfile);

  return {
    ...(baseSnapshot || {}),
    destiny: {
      ...prevDestiny,
      name: prevDestiny.name || mcName || 'Chủ Nhân Trùng Sào',
      title: `Sáng Thế Chủ · ${meta.activeSandbox.name}`,
      realm: meta.hostRealm,
      aptitude: `Gia tốc ${meta.activeSandbox.timeSpeed} · ${meta.hostGeneSlots.filter((g) => !/trống/i.test(g.name)).length}/5 Slot Gene`,
      faction: 'Trùng Sào Phó Não',
      location: 'Vườn đồi 100 mẫu · Đồng Thành',
    },
    vitals: {
      ...(baseSnapshot?.vitals || {}),
      hp: baseSnapshot?.vitals?.hp || { current: 100, max: 100 },
      qi: { current: meta.hostEnergy, max: Math.max(1000, meta.hostEnergy) },
      condition: `Tạp chất hương hỏa ${meta.faithImpurity}%`,
      currency: formatSandboxGodRmb(meta.cashBalance),
      reputation: `${meta.activeSandbox.era} · Năm ${meta.activeSandbox.ageYears.toLocaleString('en-US')}`,
    },
    techniques: baseSnapshot?.techniques || [],
    inventory: baseSnapshot?.inventory || [],
    relations: syncedRelations,
    sandboxGod: meta,
  };
}
