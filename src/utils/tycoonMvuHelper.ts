import type {
  MvuDestinyProfile,
  MvuRelationItem,
  MvuSnapshot,
  MvuTycoonLeadItem,
  MvuTycoonMeta,
  MvuTycoonPortfolioItem,
  MvuTycoonRelationship,
  TycoonMode,
  TycoonOriginId,
  TycoonProfile,
} from '../types/ark';
import {
  DEFAULT_TYCOON_PROFILE,
  getTycoonOriginPreset,
  normalizeTycoonProfile,
} from '../data/tycoonBuiltInLorebook';

export function formatTycoonUsd(amount?: number | null): string {
  const n = Number(amount);
  if (!Number.isFinite(n) || n < 0) return '$0';
  return `$${Math.round(n).toLocaleString('en-US')}`;
}

export function formatTycoonCompactUsd(amount?: number | null): string {
  const n = Number(amount);
  if (!Number.isFinite(n) || n <= 0) return '$0';
  if (n >= 1_000_000_000) {
    const b = n / 1_000_000_000;
    return `$${b >= 10 ? b.toFixed(1).replace(/\.0$/, '') : b.toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')}B`;
  }
  if (n >= 1_000_000) {
    const m = n / 1_000_000;
    return `$${m >= 10 ? m.toFixed(1).replace(/\.0$/, '') : m.toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')}M`;
  }
  if (n >= 10_000) {
    const k = n / 1_000;
    return `$${k >= 100 ? Math.round(k) : k.toFixed(1).replace(/\.0$/, '')}K`;
  }
  return `$${Math.round(n).toLocaleString('en-US')}`;
}

export function parseTycoonMoneyUsd(raw: unknown, fallback = 0): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.max(0, Math.round(raw));
  }
  const s = String(raw || '').trim();
  if (!s) return fallback;

  const billMatch = /([\d.,]+)\s*(?:b|bn|tỷ|ty)\b/i.exec(s);
  if (billMatch) {
    const val = parseFloat(billMatch[1].replace(/,/g, ''));
    if (Number.isFinite(val)) return Math.max(0, Math.round(val * 1_000_000_000));
  }
  const millMatch = /([\d.,]+)\s*(?:m|mn|triệu|trieu|tr)\b/i.exec(s);
  if (millMatch) {
    const val = parseFloat(millMatch[1].replace(/,/g, ''));
    if (Number.isFinite(val)) return Math.max(0, Math.round(val * 1_000_000));
  }
  const kMatch = /([\d.,]+)\s*(?:k|nghìn|nghin)\b/i.exec(s);
  if (kMatch) {
    const val = parseFloat(kMatch[1].replace(/,/g, ''));
    if (Number.isFinite(val)) return Math.max(0, Math.round(val * 1_000));
  }

  const digits = s.replace(/[^\d.]/g, '');
  const parsed = Number(digits.replace(/,/g, ''));
  if (Number.isFinite(parsed) && parsed >= 0) {
    return Math.round(parsed);
  }
  return fallback;
}

export function formatTycoonCurrencyLabel(meta: MvuTycoonMeta): string {
  return `Tiền mặt ${formatTycoonUsd(meta.cashBalance)} · Net Worth ${formatTycoonUsd(meta.netWorth)}`;
}

export function inferTycoonOriginId(rawOrigin?: string): TycoonOriginId {
  const s = String(rawOrigin || '').toLowerCase();
  if (/phố\s*wall|pho\s*wall|quỹ\s*đầu\s*tư|hedge\s*fund|wall\s*street|cá\s*mập/.test(s)) {
    return 'wall_street_shark';
  }
  if (/chaebol|thiếu\s*gia|ái\s*nữ|tài\s*phiệt|hào\s*môn/.test(s)) {
    return 'chaebol_heir';
  }
  if (/thiên\s*thần|angel|chủ\s*tịch\s*tự\s*do|tự\s*do/.test(s)) {
    return 'angel_tycoon';
  }
  return 'founder_garage';
}

export function createDefaultTycoonMeta(
  profile?: Partial<TycoonProfile> | null,
  clockLabel?: string,
): MvuTycoonMeta {
  const p = normalizeTycoonProfile(profile || DEFAULT_TYCOON_PROFILE);
  const preset = getTycoonOriginPreset(p.originId);
  const dateLabel =
    (clockLabel && clockLabel.trim()) ||
    `01/09/${p.startYear} · 09:00`;

  return {
    mode: p.mode,
    origin: preset.label,
    originId: preset.id,
    city: p.city,
    date: dateLabel,
    identityTitle: `${p.identityTitle || preset.defaultIdentityTitle} · ${p.companyName || preset.defaultCompanyName}`,
    cashBalance: preset.defaultCashBalance,
    netWorth: preset.defaultNetWorth,
    forbesNote:
      preset.defaultNetWorth >= 1_000_000_000
        ? 'Forbes Billionaires Real-Time'
        : preset.defaultNetWorth >= 100_000_000
          ? 'Giới Tài Phiệt / HNWI'
          : preset.defaultNetWorth >= 10_000_000
            ? 'Top Nhà Đầu Tư Tư Nhân'
            : 'Đang tích lũy vốn & cổ phần',
    companyName: p.companyName || preset.defaultCompanyName,
    companyValuation: preset.defaultCompanyValuation,
    ownershipPercent: preset.defaultOwnershipPercent,
    stage: preset.defaultStage,
    portfolio: preset.defaultPortfolio.map((item) => ({ ...item })),
    assets: [...preset.defaultAssets],
    systemLeads:
      p.mode === 'system'
        ? [
            {
              title: preset.starterLead.title,
              capitalNeeded: preset.starterLead.capitalNeeded,
              expectedReturn: preset.starterLead.expectedReturn,
              riskNote: preset.starterLead.riskNote,
              status: 'active',
            },
          ]
        : [],
    relationships: [],
  };
}

function sanitizePortfolioItems(raw: unknown): MvuTycoonPortfolioItem[] {
  if (Array.isArray(raw)) {
    return raw
      .map((item): MvuTycoonPortfolioItem | null => {
        if (typeof item === 'string') {
          const clean = item.trim();
          return clean ? { name: clean } : null;
        }
        if (!item || typeof item !== 'object') return null;
        const obj = item as Record<string, unknown>;
        const name = String(obj.name || obj.title || obj.deal || '').trim();
        if (!name) return null;
        const kind = String(obj.kind || obj.type || obj.category || '').trim();
        const stakeOrValue = String(
          obj.stakeOrValue || obj.value || obj.stake || '',
        ).trim();
        const status = String(obj.status || obj.stage || '').trim();
        const note = String(obj.note || '').trim();
        return {
          name,
          ...(kind ? { kind } : {}),
          ...(stakeOrValue ? { stakeOrValue } : {}),
          ...(status ? { status } : {}),
          ...(note ? { note } : {}),
        };
      })
      .filter((x): x is MvuTycoonPortfolioItem => Boolean(x))
      .slice(0, 12);
  }
  if (typeof raw === 'string' && raw.trim()) {
    return raw
      .split(/[;\n|]+/)
      .map((part) => part.trim())
      .filter(Boolean)
      .slice(0, 8)
      .map((name) => ({ name }));
  }
  return [];
}

function sanitizeAssetStrings(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw
      .map((item) => {
        if (typeof item === 'string') return item.trim();
        if (item && typeof item === 'object') {
          const o = item as Record<string, unknown>;
          return String(o.name || o.title || '').trim();
        }
        return '';
      })
      .filter(Boolean)
      .slice(0, 16);
  }
  if (typeof raw === 'string' && raw.trim()) {
    if (/^(?:chưa\s*có|không\s*có|none|null|-)$/i.test(raw.trim())) return [];
    return raw
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 16);
  }
  return [];
}

function sanitizeSystemLeads(raw: unknown, mode: TycoonMode): MvuTycoonLeadItem[] {
  if (mode !== 'system') return [];
  if (Array.isArray(raw)) {
    return raw
      .map((item): MvuTycoonLeadItem | null => {
        if (typeof item === 'string') {
          const clean = item.trim();
          if (
            !clean ||
            /tắt\s*\(chế\s*độ\s*thực\s*chiến\)|chế\s*độ\s*thực\s*chiến/i.test(clean)
          ) {
            return null;
          }
          return { title: clean, status: 'active' };
        }
        if (!item || typeof item !== 'object') return null;
        const o = item as Record<string, unknown>;
        const title = String(o.title || o.name || o.idea || '').trim();
        if (!title) return null;
        const capitalNeeded = String(o.capitalNeeded || o.capital || '').trim();
        const expectedReturn = String(o.expectedReturn || o.profit || '').trim();
        const riskNote = String(o.riskNote || o.risk || '').trim();
        const rawStatus = String(o.status || 'active').trim().toLowerCase();
        const status: 'active' | 'done' | 'skipped' =
          rawStatus === 'done' || rawStatus === 'completed'
            ? 'done'
            : rawStatus === 'skipped'
              ? 'skipped'
              : 'active';
        return {
          title,
          ...(capitalNeeded ? { capitalNeeded } : {}),
          ...(expectedReturn ? { expectedReturn } : {}),
          ...(riskNote ? { riskNote } : {}),
          status,
        };
      })
      .filter((x): x is MvuTycoonLeadItem => Boolean(x))
      .slice(0, 8);
  }
  if (typeof raw === 'string' && raw.trim()) {
    const clean = raw.trim();
    if (/tắt\s*\(chế\s*độ\s*thực\s*chiến\)|không\s*bật/i.test(clean)) return [];
    return [{ title: clean, status: 'active' }];
  }
  return [];
}

function sanitizeRelationships(raw: unknown): MvuTycoonRelationship[] {
  if (Array.isArray(raw)) {
    return raw
      .map((item): MvuTycoonRelationship | null => {
        if (typeof item === 'string') {
          const clean = item.trim();
          if (!clean) return null;
          const m = /^([^(:—-]+?)(?:\s*\(([^)]+)\))?(?:\s*[:—-]\s*(.*))?$/.exec(
            clean,
          );
          if (!m) return { name: clean, role: 'Nhân mạch', affinity: 55 };
          const pctMatch = /(\d{1,3})\s*%/.exec(clean);
          return {
            name: m[1].trim(),
            role: (m[2] || 'Nhân mạch').trim(),
            affinity: pctMatch
              ? Math.min(100, Math.max(0, Number(pctMatch[1])))
              : 55,
            ...(m[3]?.trim() ? { note: m[3].trim() } : {}),
          };
        }
        if (!item || typeof item !== 'object') return null;
        const o = item as Record<string, unknown>;
        const name = String(o.name || '').trim();
        if (!name) return null;
        const role = String(o.role || o.kind || 'Đối tác').trim();
        const rawAff = Number(o.affinity);
        const affinity = Number.isFinite(rawAff)
          ? Math.min(100, Math.max(0, Math.round(rawAff)))
          : 55;
        const note = String(o.note || o.statusNote || '').trim();
        return {
          name,
          role,
          affinity,
          ...(note ? { note } : {}),
        };
      })
      .filter((x): x is MvuTycoonRelationship => Boolean(x))
      .slice(0, 12);
  }
  if (typeof raw === 'string' && raw.trim()) {
    return raw
      .split(/[;\n|]+/)
      .map((chunk) => chunk.trim())
      .filter(Boolean)
      .slice(0, 8)
      .map((chunk) => {
        const pctMatch = /(\d{1,3})\s*%/.exec(chunk);
        const roleMatch = /\(([^)]+)\)/.exec(chunk);
        const name = chunk
          .replace(/\([^)]*\)/g, '')
          .replace(/[-–:].*$/, '')
          .trim();
        return {
          name: name || chunk,
          role: roleMatch ? roleMatch[1].trim() : 'Nhân mạch',
          affinity: pctMatch ? Math.min(100, Math.max(0, Number(pctMatch[1]))) : 55,
        };
      });
  }
  return [];
}

export function sanitizeMvuTycoonMeta(
  raw: Record<string, unknown>,
  fallback?: MvuTycoonMeta | null,
): MvuTycoonMeta {
  const modeRaw = String(raw.mode || fallback?.mode || 'realistic').toLowerCase();
  const mode: TycoonMode =
    /system|hệ\s*thống|dắt\s*mối|thần\s*hào/.test(modeRaw)
      ? 'system'
      : 'realistic';

  const rawOriginId = String(raw.originId || fallback?.originId || '').trim();
  const originStr = String(
    raw.origin || fallback?.origin || DEFAULT_TYCOON_PROFILE.originLabel,
  ).trim();
  const originId: TycoonOriginId =
    rawOriginId === 'founder_garage' ||
    rawOriginId === 'wall_street_shark' ||
    rawOriginId === 'chaebol_heir' ||
    rawOriginId === 'angel_tycoon'
      ? rawOriginId
      : inferTycoonOriginId(originStr);

  const originPreset = getTycoonOriginPreset(originId);

  const cashBalance = parseTycoonMoneyUsd(
    raw.cashBalance ?? raw.cash ?? raw.cashUsd,
    fallback?.cashBalance ?? originPreset.defaultCashBalance,
  );
  const netWorth = parseTycoonMoneyUsd(
    raw.netWorth ?? raw.totalNetWorth,
    fallback?.netWorth ?? Math.max(cashBalance, originPreset.defaultNetWorth),
  );
  const companyValuation = parseTycoonMoneyUsd(
    raw.companyValuation ?? raw.valuation,
    fallback?.companyValuation ?? originPreset.defaultCompanyValuation,
  );

  const rawOwn = Number(
    String(raw.ownershipPercent ?? raw.ownership ?? '').replace(/[^\d.]/g, ''),
  );
  const ownershipPercent =
    Number.isFinite(rawOwn) && rawOwn > 0
      ? Math.min(100, Math.max(0, Math.round(rawOwn * 10) / 10))
      : fallback?.ownershipPercent ?? originPreset.defaultOwnershipPercent;

  const portfolio = sanitizePortfolioItems(raw.portfolio);
  const assets = sanitizeAssetStrings(raw.assets);
  const systemLeads = sanitizeSystemLeads(raw.systemLeads, mode);
  const relationships = sanitizeRelationships(raw.relationships);

  const forbesNote =
    typeof raw.forbesNote === 'string' && raw.forbesNote.trim()
      ? raw.forbesNote.trim()
      : fallback?.forbesNote;
  const headline =
    typeof raw.headline === 'string' && raw.headline.trim()
      ? raw.headline.trim()
      : fallback?.headline;

  return {
    mode,
    origin: originStr || originPreset.label,
    originId,
    city:
      String(raw.city || raw.location || fallback?.city || DEFAULT_TYCOON_PROFILE.city).trim(),
    date: String(raw.date || raw.time || fallback?.date || '').trim(),
    identityTitle: String(
      raw.identityTitle ||
        raw.title ||
        fallback?.identityTitle ||
        originPreset.defaultIdentityTitle,
    ).trim(),
    cashBalance,
    netWorth: Math.max(cashBalance, netWorth),
    ...(forbesNote ? { forbesNote } : {}),
    companyName: String(
      raw.companyName || fallback?.companyName || originPreset.defaultCompanyName,
    ).trim(),
    companyValuation,
    ownershipPercent,
    stage: String(raw.stage || fallback?.stage || originPreset.defaultStage).trim(),
    portfolio: portfolio.length > 0 ? portfolio : fallback?.portfolio || [],
    assets: assets.length > 0 ? assets : fallback?.assets || [],
    systemLeads:
      mode === 'system'
        ? systemLeads.length > 0
          ? systemLeads
          : fallback?.systemLeads || []
        : [],
    relationships:
      relationships.length > 0 ? relationships : fallback?.relationships || [],
    ...(headline ? { headline } : {}),
  };
}

export function mergeMvuTycoonMeta(
  prev?: MvuTycoonMeta | null,
  incoming?: MvuTycoonMeta | null,
): MvuTycoonMeta | undefined {
  if (!prev && !incoming) return undefined;
  if (!prev) return incoming || undefined;
  if (!incoming) return prev;

  const mode: TycoonMode = incoming.mode || prev.mode;
  return {
    mode,
    origin: incoming.origin || prev.origin,
    originId: incoming.originId || prev.originId,
    city: incoming.city || prev.city,
    date: incoming.date || prev.date,
    identityTitle: incoming.identityTitle || prev.identityTitle,
    cashBalance:
      Number.isFinite(incoming.cashBalance) && incoming.cashBalance >= 0
        ? incoming.cashBalance
        : prev.cashBalance,
    netWorth:
      Number.isFinite(incoming.netWorth) && incoming.netWorth >= 0
        ? incoming.netWorth
        : prev.netWorth,
    forbesNote: incoming.forbesNote || prev.forbesNote,
    companyName: incoming.companyName || prev.companyName,
    companyValuation:
      Number.isFinite(incoming.companyValuation) && incoming.companyValuation >= 0
        ? incoming.companyValuation
        : prev.companyValuation,
    ownershipPercent:
      Number.isFinite(incoming.ownershipPercent) && incoming.ownershipPercent > 0
        ? incoming.ownershipPercent
        : prev.ownershipPercent,
    stage: incoming.stage || prev.stage,
    portfolio:
      incoming.portfolio && incoming.portfolio.length > 0
        ? incoming.portfolio
        : prev.portfolio,
    assets:
      incoming.assets && incoming.assets.length > 0 ? incoming.assets : prev.assets,
    systemLeads:
      mode === 'system'
        ? incoming.systemLeads && incoming.systemLeads.length > 0
          ? incoming.systemLeads
          : prev.systemLeads
        : [],
    relationships:
      incoming.relationships && incoming.relationships.length > 0
        ? incoming.relationships
        : prev.relationships,
    headline: incoming.headline || prev.headline,
  };
}

export function parseTycoonHudFromText(
  text: string,
  prev?: MvuTycoonMeta | null,
  profile?: Partial<TycoonProfile> | null,
): MvuTycoonMeta | undefined {
  const source = String(text || '');
  if (
    !/💼?\s*\[TYCOON\s*[·|]\s*ĐẾ\s*CHẾ\s*TÀI\s*CHÍNH/i.test(source) &&
    !/💵\s*Tiền\s*mặt\s*khả\s*dụng\s*:/i.test(source)
  ) {
    return undefined;
  }

  const base = prev || createDefaultTycoonMeta(profile);
  const grabLine = (pattern: RegExp): string => {
    const m = pattern.exec(source);
    return m?.[1]?.trim() || '';
  };

  const timeLine = grabLine(/📅\s*Thời\s*gian\s*:\s*([^\n]+)/i);
  let date = base.date;
  let city = base.city;
  if (timeLine) {
    const parts = timeLine.split('|').map((s) => s.trim());
    if (parts[0]) date = parts[0];
    const locPart = parts.find((p) => /📍\s*Địa\s*điểm\s*:/i.test(p));
    if (locPart) {
      city = locPart.replace(/^📍\s*Địa\s*điểm\s*:\s*/i, '').trim() || city;
    }
  }

  const modeLine = grabLine(/⚙️\s*Chế\s*độ\s*:\s*([^\n]+)/i);
  let mode: TycoonMode = base.mode;
  let identityTitle = base.identityTitle;
  if (modeLine) {
    const parts = modeLine.split('|').map((s) => s.trim());
    if (parts[0]) {
      mode = /hệ\s*thống|dắt\s*mối|system|thần\s*hào/i.test(parts[0])
        ? 'system'
        : /thực\s*chiến|realistic/i.test(parts[0])
          ? 'realistic'
          : base.mode;
    }
    const idPart = parts.find((p) => /👔\s*Thân\s*phận\s*:/i.test(p));
    if (idPart) {
      identityTitle =
        idPart.replace(/^👔\s*Thân\s*phận\s*:\s*/i, '').trim() || identityTitle;
    }
  }

  const moneyLine = grabLine(/💵\s*Tiền\s*mặt\s*khả\s*dụng\s*:\s*([^\n]+)/i);
  let cashBalance = base.cashBalance;
  let netWorth = base.netWorth;
  if (moneyLine) {
    const parts = moneyLine.split('|').map((s) => s.trim());
    if (parts[0]) {
      cashBalance = parseTycoonMoneyUsd(parts[0], cashBalance);
    }
    const nwPart = parts.find((p) => /Tài\s*sản\s*ròng|Net\s*Worth/i.test(p));
    if (nwPart) {
      const cleanedNw = nwPart.replace(/^[^:]*:\s*/, '').trim();
      netWorth = parseTycoonMoneyUsd(cleanedNw, netWorth);
    }
  }

  const companyLine = grabLine(/🏢\s*Doanh\s*nghiệp\s*(?:\/\s*Quỹ)?\s*:\s*([^\n]+)/i);
  let companyName = base.companyName;
  let companyValuation = base.companyValuation;
  let stage = base.stage;
  let ownershipPercent = base.ownershipPercent;
  if (companyLine) {
    const parts = companyLine.split('|').map((s) => s.trim());
    if (parts[0]) companyName = parts[0];
    const valPart = parts.find((p) => /📈\s*Định\s*giá\s*:/i.test(p));
    if (valPart) {
      const cleanVal = valPart.replace(/^📈\s*Định\s*giá\s*:\s*/i, '').trim();
      companyValuation = parseTycoonMoneyUsd(cleanVal, companyValuation);
      const parenMatch = /\(([^)]+)\)/.exec(cleanVal);
      if (parenMatch?.[1]) {
        const inner = parenMatch[1];
        const stageChunk = inner.split('·')[0]?.trim();
        if (stageChunk && !/sở\s*hữu/i.test(stageChunk)) {
          stage = stageChunk;
        }
        const ownMatch = /Sở\s*hữu\s*([\d.]+)\s*%/i.exec(inner);
        if (ownMatch?.[1]) {
          ownershipPercent = Math.min(100, Math.max(0, Number(ownMatch[1])));
        }
      }
    }
  }

  const portfolioLine = grabLine(/📊\s*Danh\s*mục\s*&\s*Thương\s*vụ\s*:\s*([^\n]+)/i);
  const portfolio = portfolioLine
    ? sanitizePortfolioItems(portfolioLine)
    : base.portfolio;

  const assetsLine = grabLine(/💎\s*Tài\s*sản\s*thượng\s*lưu\s*:\s*([^\n]+)/i);
  const assets = assetsLine ? sanitizeAssetStrings(assetsLine) : base.assets;

  const leadLine = grabLine(/💡\s*Kèo\s*Hệ\s*Thống[^:]*:\s*([^\n]+)/i);
  const systemLeads =
    mode === 'system'
      ? leadLine
        ? sanitizeSystemLeads(leadLine, mode)
        : base.systemLeads
      : [];

  const relLine = grabLine(/❤️\s*Quan\s*hệ\s*&\s*Nhân\s*mạch\s*:\s*([^\n]+)/i);
  const relationships = relLine ? sanitizeRelationships(relLine) : base.relationships;

  return {
    ...base,
    mode,
    city,
    date,
    identityTitle,
    cashBalance,
    netWorth: Math.max(cashBalance, netWorth),
    companyName,
    companyValuation,
    ownershipPercent,
    stage,
    portfolio,
    assets,
    systemLeads,
    relationships,
  };
}

export function syncTycoonSnapshotFromMeta(
  meta: MvuTycoonMeta,
  baseSnapshot?: MvuSnapshot | null,
  mcName?: string,
): MvuSnapshot {
  const normalizedMeta: MvuTycoonMeta = {
    ...meta,
    systemLeads: meta.mode === 'system' ? meta.systemLeads : [],
  };

  const prevDestiny = baseSnapshot?.destiny || ({} as MvuDestinyProfile);
  const syncedRelations: MvuRelationItem[] =
    normalizedMeta.relationships.length > 0
      ? normalizedMeta.relationships.map((r) => ({
          name: r.name,
          kind: r.role || 'Nhân mạch',
          realm: r.role || 'Đối tác',
          faction: normalizedMeta.companyName || '',
          attitude: r.role || 'Đối tác',
          affinity: r.affinity,
          statusNote: r.note || r.role,
        }))
      : baseSnapshot?.relations || [];

  return {
    ...(baseSnapshot || {}),
    destiny: {
      ...prevDestiny,
      name: prevDestiny.name || mcName || 'Nhà sáng lập',
      title: normalizedMeta.identityTitle,
      realm: `${normalizedMeta.stage} · Định giá ${formatTycoonCompactUsd(normalizedMeta.companyValuation)}`,
      aptitude:
        normalizedMeta.mode === 'system'
          ? 'Hệ Thống Dắt Mối · Thần Hào'
          : 'Thực Chiến Thương Trường',
      faction: normalizedMeta.companyName,
      location: normalizedMeta.city,
    },
    vitals: {
      ...(baseSnapshot?.vitals || {}),
      hp: baseSnapshot?.vitals?.hp || { current: 100, max: 100 },
      condition:
        baseSnapshot?.vitals?.condition ||
        (normalizedMeta.mode === 'system'
          ? 'Hệ Thống Kích Hoạt'
          : 'Thực Chiến Thương Trường'),
      currency: formatTycoonCurrencyLabel(normalizedMeta),
      reputation:
        normalizedMeta.forbesNote ||
        `Net Worth ${formatTycoonCompactUsd(normalizedMeta.netWorth)}`,
    },
    techniques: baseSnapshot?.techniques || [],
    inventory: baseSnapshot?.inventory || [],
    relations: syncedRelations,
    tycoon: normalizedMeta,
  };
}
