import type {
  CharacterPersonalAssets,
  CharacterPresetFileV1,
  CharacterStartingStats,
  PersonalGarageVehicle,
  PersonalRealEstateItem,
  PersonalStudioEquipmentItem,
  PlayerInfo,
  ShowbizEconomyState,
  ShowbizRegionId,
  WorldGenreId,
  WorldSetupNpcDraft,
} from '../types/ark';
import {
  formatCompactCountDot,
  formatUsdStandard,
  parseFormattedMoney,
} from './currencyFormat';
import {
  resolveMediaSourceToDataUrl,
  storeDataUrlInMediaVault,
} from './mediaMemoryManager';
import {
  getShowbizRegionMeta,
  isValidShowbizRegion,
  normalizeStartingStats,
} from './showbizRegionEngine';

const MAX_EXPORT_AVATAR_BYTES = 1_600_000;
const VAULT_OFFLOAD_THRESHOLD_CHARS = 48_000;

const VALID_REAL_ESTATE_TYPES = new Set<PersonalRealEstateItem['propertyType']>([
  'penthouse',
  'villa',
  'apartment',
  'studio_building',
  'land',
  'commercial',
  'other',
]);

const VALID_VEHICLE_TYPES = new Set<PersonalGarageVehicle['vehicleType']>([
  'supercar',
  'luxury_sedan',
  'luxury_coupe',
  'suv',
  'sports',
  'motorcycle',
  'van',
  'other',
]);

export const VEHICLE_TYPE_OPTIONS: ReadonlyArray<{
  value: PersonalGarageVehicle['vehicleType'];
  label: string;
}> = [
  { value: 'supercar', label: 'Siêu xe' },
  { value: 'luxury_sedan', label: 'Sedan hạng sang' },
  { value: 'luxury_coupe', label: 'Coupe hạng sang' },
  { value: 'suv', label: 'SUV' },
  { value: 'sports', label: 'Thể thao' },
  { value: 'motorcycle', label: 'Mô tô' },
  { value: 'van', label: 'Xe lịch trình' },
  { value: 'other', label: 'Khác' },
];

export function getVehicleTypeLabel(
  type?: PersonalGarageVehicle['vehicleType'] | null,
): string {
  const found = VEHICLE_TYPE_OPTIONS.find((opt) => opt.value === type);
  return found ? found.label : 'Xe cá nhân';
}

const VALID_EQUIPMENT_CATS = new Set<PersonalStudioEquipmentItem['category']>([
  'studio',
  'equipment',
  'catalog',
  'instrument',
  'rights',
  'other',
]);

export function createEmptyPersonalAssets(
  cashUsd = 0,
): CharacterPersonalAssets {
  return {
    cashUsd: Number.isFinite(cashUsd) && cashUsd >= 0 ? Math.round(cashUsd) : 0,
    realEstate: [],
    garage: [],
    equipmentCatalog: [],
  };
}

export function normalizeCharacterHandle(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const cleaned = raw
    .trim()
    .replace(/\s+/g, '_')
    .replace(/^@+/, '')
    .replace(/[^a-zA-Z0-9._-]/g, '')
    .slice(0, 32);
  return cleaned ? `@${cleaned}` : '';
}

function toSafeMoney(val: unknown, fallback = 0): number {
  if (val === null || val === undefined || val === '') return fallback;
  const parsed = parseFormattedMoney(val);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

export function normalizeRealEstateList(raw: unknown): PersonalRealEstateItem[] {
  if (!Array.isArray(raw)) return [];
  const now = Date.now();
  const seen = new Set<string>();
  const out: PersonalRealEstateItem[] = [];
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const name =
      typeof rec.name === 'string' ? rec.name.trim().slice(0, 96) : '';
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const propertyType =
      typeof rec.propertyType === 'string' &&
      VALID_REAL_ESTATE_TYPES.has(
        rec.propertyType as PersonalRealEstateItem['propertyType'],
      )
        ? (rec.propertyType as PersonalRealEstateItem['propertyType'])
        : 'apartment';
    const estimatedValueUsd = toSafeMoney(rec.estimatedValueUsd, 0);
    const purchasePriceUsd =
      rec.purchasePriceUsd !== undefined
        ? toSafeMoney(rec.purchasePriceUsd, estimatedValueUsd)
        : undefined;
    const monthlyIncomeUsd =
      rec.monthlyIncomeUsd !== undefined
        ? toSafeMoney(rec.monthlyIncomeUsd, 0)
        : undefined;
    const validRegions = new Set(['us_la', 'korea', 'japan', 'china', 'europe', 'other']);
    out.push({
      id:
        typeof rec.id === 'string' && rec.id.trim()
          ? rec.id.trim().slice(0, 64)
          : `re_${i}_${now}`,
      name,
      propertyType,
      location:
        typeof rec.location === 'string' && rec.location.trim()
          ? rec.location.trim().slice(0, 96)
          : 'Trung tâm thành phố',
      ...(typeof rec.country === 'string' && rec.country.trim()
        ? { country: rec.country.trim().slice(0, 48) }
        : {}),
      ...(typeof rec.city === 'string' && rec.city.trim()
        ? { city: rec.city.trim().slice(0, 48) }
        : {}),
      ...(typeof rec.regionTag === 'string' && validRegions.has(rec.regionTag)
        ? { regionTag: rec.regionTag as PersonalRealEstateItem['regionTag'] }
        : {}),
      estimatedValueUsd,
      ...(purchasePriceUsd !== undefined && purchasePriceUsd > 0
        ? { purchasePriceUsd }
        : {}),
      ...(monthlyIncomeUsd !== undefined && monthlyIncomeUsd > 0
        ? { monthlyIncomeUsd }
        : {}),
      ...(typeof rec.note === 'string' && rec.note.trim()
        ? { note: rec.note.trim().slice(0, 220) }
        : {}),
      ...(typeof rec.lawyerDelegated === 'boolean'
        ? { lawyerDelegated: rec.lawyerDelegated }
        : {}),
      ...(typeof rec.lawyerNote === 'string' && rec.lawyerNote.trim()
        ? { lawyerNote: rec.lawyerNote.trim().slice(0, 220) }
        : {}),
      ...(typeof rec.acquiredAt === 'number' && Number.isFinite(rec.acquiredAt)
        ? { acquiredAt: rec.acquiredAt }
        : {}),
      ...(typeof rec.imageData === 'string' && rec.imageData.trim().length > 0 && rec.imageData.length <= 260_000
        ? { imageData: rec.imageData.trim() }
        : {}),
    });
    if (out.length >= 60) break;
  }
  return out;
}

export function normalizeGarageList(raw: unknown): PersonalGarageVehicle[] {
  if (!Array.isArray(raw)) return [];
  const now = Date.now();
  const seen = new Set<string>();
  const out: PersonalGarageVehicle[] = [];
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const name =
      typeof rec.name === 'string' ? rec.name.trim().slice(0, 96) : '';
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const vehicleType =
      typeof rec.vehicleType === 'string' &&
      VALID_VEHICLE_TYPES.has(
        rec.vehicleType as PersonalGarageVehicle['vehicleType'],
      )
        ? (rec.vehicleType as PersonalGarageVehicle['vehicleType'])
        : 'luxury_sedan';
    const estimatedValueUsd = toSafeMoney(rec.estimatedValueUsd, 0);
    const purchasePriceUsd =
      rec.purchasePriceUsd !== undefined
        ? toSafeMoney(rec.purchasePriceUsd, estimatedValueUsd)
        : undefined;
    out.push({
      id:
        typeof rec.id === 'string' && rec.id.trim()
          ? rec.id.trim().slice(0, 64)
          : `veh_${i}_${now}`,
      name,
      brand:
        typeof rec.brand === 'string' && rec.brand.trim()
          ? rec.brand.trim().slice(0, 48)
          : name.split(/\s+/)[0] || 'Custom',
      vehicleType,
      estimatedValueUsd,
      ...(purchasePriceUsd !== undefined && purchasePriceUsd > 0
        ? { purchasePriceUsd }
        : {}),
      ...(typeof rec.color === 'string' && rec.color.trim()
        ? { color: rec.color.trim().slice(0, 40) }
        : {}),
      ...(typeof rec.plateNumber === 'string' && rec.plateNumber.trim()
        ? { plateNumber: rec.plateNumber.trim().slice(0, 24) }
        : {}),
      ...(typeof rec.note === 'string' && rec.note.trim()
        ? { note: rec.note.trim().slice(0, 220) }
        : {}),
      ...(typeof rec.acquiredAt === 'number' && Number.isFinite(rec.acquiredAt)
        ? { acquiredAt: rec.acquiredAt }
        : {}),
      ...(typeof rec.imageData === 'string' && rec.imageData.trim().length > 0 && rec.imageData.length <= 260_000
        ? { imageData: rec.imageData.trim() }
        : {}),
    });
    if (out.length >= 40) break;
  }
  return out;
}

export function normalizeEquipmentCatalogList(
  raw: unknown,
): PersonalStudioEquipmentItem[] {
  if (!Array.isArray(raw)) return [];
  const now = Date.now();
  const seen = new Set<string>();
  const out: PersonalStudioEquipmentItem[] = [];
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const name =
      typeof rec.name === 'string' ? rec.name.trim().slice(0, 96) : '';
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const category =
      typeof rec.category === 'string' &&
      VALID_EQUIPMENT_CATS.has(
        rec.category as PersonalStudioEquipmentItem['category'],
      )
        ? (rec.category as PersonalStudioEquipmentItem['category'])
        : 'studio';
    const VALID_SLOT_TYPES = new Set<string>([
      'mic',
      'mixer',
      'acoustic',
      'mastering',
      'instrument',
      'catalog',
      'other',
    ]);
    const slotType =
      typeof rec.slotType === 'string' && VALID_SLOT_TYPES.has(rec.slotType)
        ? (rec.slotType as PersonalStudioEquipmentItem['slotType'])
        : undefined;
    const toBonus = (val: unknown): number | undefined =>
      typeof val === 'number' && Number.isFinite(val) && val > 0
        ? Math.min(40, Math.round(val))
        : undefined;
    const audioQualityBonus = toBonus(rec.audioQualityBonus);
    const mixBonus = toBonus(rec.mixBonus);
    const masterBonus = toBonus(rec.masterBonus);
    const arrangementBonus = toBonus(rec.arrangementBonus);
    out.push({
      id:
        typeof rec.id === 'string' && rec.id.trim()
          ? rec.id.trim().slice(0, 64)
          : `eq_${i}_${now}`,
      name,
      category,
      estimatedValueUsd: toSafeMoney(rec.estimatedValueUsd, 0),
      ...(typeof rec.note === 'string' && rec.note.trim()
        ? { note: rec.note.trim().slice(0, 220) }
        : {}),
      ...(typeof rec.imageData === 'string' && rec.imageData.trim().length > 0 && rec.imageData.length <= 260_000
        ? { imageData: rec.imageData.trim() }
        : {}),
      ...(slotType ? { slotType } : {}),
      ...(typeof rec.equippedInStudio === 'boolean'
        ? { equippedInStudio: rec.equippedInStudio }
        : {}),
      ...(audioQualityBonus ? { audioQualityBonus } : {}),
      ...(mixBonus ? { mixBonus } : {}),
      ...(masterBonus ? { masterBonus } : {}),
      ...(arrangementBonus ? { arrangementBonus } : {}),
    });
    if (out.length >= 50) break;
  }
  return out;
}

export function normalizePersonalAssets(
  raw: unknown,
): CharacterPersonalAssets {
  if (!raw || typeof raw !== 'object') {
    return createEmptyPersonalAssets(0);
  }
  const rec = raw as Record<string, unknown>;
  const cashUsd = toSafeMoney(rec.cashUsd, 0);
  const realEstate = normalizeRealEstateList(rec.realEstate);
  const garage = normalizeGarageList(rec.garage);
  const equipmentCatalog = normalizeEquipmentCatalogList(rec.equipmentCatalog);
  const calculatedNet =
    cashUsd +
    realEstate.reduce((s, r) => s + r.estimatedValueUsd, 0) +
    garage.reduce((s, g) => s + g.estimatedValueUsd, 0) +
    equipmentCatalog.reduce((s, e) => s + e.estimatedValueUsd, 0);
  const explicitNet =
    rec.netWorthUsd !== undefined ? toSafeMoney(rec.netWorthUsd, 0) : 0;
  const netWorthUsd =
    explicitNet > 0 ? Math.max(explicitNet, calculatedNet) : calculatedNet;
  const assetNotes =
    typeof rec.assetNotes === 'string' && rec.assetNotes.trim()
      ? rec.assetNotes.trim().slice(0, 400)
      : undefined;

  return {
    ...(netWorthUsd > 0 ? { netWorthUsd: Number(netWorthUsd.toFixed(2)) } : {}),
    cashUsd,
    realEstate,
    garage,
    equipmentCatalog,
    ...(assetNotes ? { assetNotes } : {}),
  };
}

export function computePersonalAssetsTotals(
  assets?: CharacterPersonalAssets | null,
): {
  cashUsd: number;
  realEstateTotalUsd: number;
  garageTotalUsd: number;
  equipmentTotalUsd: number;
  computedTotalUsd: number;
  displayNetWorthUsd: number;
} {
  if (!assets) {
    return {
      cashUsd: 0,
      realEstateTotalUsd: 0,
      garageTotalUsd: 0,
      equipmentTotalUsd: 0,
      computedTotalUsd: 0,
      displayNetWorthUsd: 0,
    };
  }
  const cashUsd = toSafeMoney(assets.cashUsd, 0);
  const realEstateTotalUsd = (assets.realEstate || []).reduce(
    (sum, item) => sum + toSafeMoney(item.estimatedValueUsd, 0),
    0,
  );
  const garageTotalUsd = (assets.garage || []).reduce(
    (sum, item) => sum + toSafeMoney(item.estimatedValueUsd, 0),
    0,
  );
  const equipmentTotalUsd = (assets.equipmentCatalog || []).reduce(
    (sum, item) => sum + toSafeMoney(item.estimatedValueUsd, 0),
    0,
  );
  const computedTotalUsd = Number(
    (cashUsd + realEstateTotalUsd + garageTotalUsd + equipmentTotalUsd).toFixed(
      2,
    ),
  );
  const declared = toSafeMoney(assets.netWorthUsd, 0);
  const displayNetWorthUsd =
    declared > computedTotalUsd ? declared : computedTotalUsd;

  return {
    cashUsd,
    realEstateTotalUsd: Number(realEstateTotalUsd.toFixed(2)),
    garageTotalUsd: Number(garageTotalUsd.toFixed(2)),
    equipmentTotalUsd: Number(equipmentTotalUsd.toFixed(2)),
    computedTotalUsd,
    displayNetWorthUsd: Number(displayNetWorthUsd.toFixed(2)),
  };
}

export function mergePersonalAssetsWithEconomy(
  playerAssets?: CharacterPersonalAssets | null,
  economy?: ShowbizEconomyState | null,
): CharacterPersonalAssets {
  const base = normalizePersonalAssets(playerAssets);
  if (!economy) return base;

  const mergedRealEstate = normalizeRealEstateList([
    ...(economy.realEstate || []),
    ...(base.realEstate || []),
  ]);
  const mergedGarage = normalizeGarageList([
    ...(economy.garage || []),
    ...(base.garage || []),
  ]);
  const mergedEquipment = normalizeEquipmentCatalogList([
    ...(economy.equipmentCatalog || []),
    ...(base.equipmentCatalog || []),
  ]);
  const cashUsd =
    typeof economy.personalBalanceUsd === 'number' &&
    Number.isFinite(economy.personalBalanceUsd) &&
    economy.personalBalanceUsd >= 0
      ? Number(economy.personalBalanceUsd.toFixed(2))
      : base.cashUsd;

  const totals = computePersonalAssetsTotals({
    ...base,
    cashUsd,
    realEstate: mergedRealEstate,
    garage: mergedGarage,
    equipmentCatalog: mergedEquipment,
  });

  return {
    ...base,
    cashUsd,
    realEstate: mergedRealEstate,
    garage: mergedGarage,
    equipmentCatalog: mergedEquipment,
    netWorthUsd: totals.displayNetWorthUsd,
  };
}

export function isSafeCharacterAvatarUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('media:')) return true;
  if (/^https?:\/\/[^\s"'<>]+$/i.test(trimmed)) return true;
  if (
    /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[a-zA-Z0-9+/=\s]+$/i.test(
      trimmed,
    )
  ) {
    return trimmed.length <= MAX_EXPORT_AVATAR_BYTES;
  }
  return false;
}

export async function sanitizeCharacterAvatarForExport(
  rawAvatar?: string | null,
): Promise<string | undefined> {
  if (!rawAvatar || typeof rawAvatar !== 'string') return undefined;
  const trimmed = rawAvatar.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\/[^\s"'<>]+$/i.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.startsWith('media:')) {
    try {
      const resolved = await resolveMediaSourceToDataUrl(trimmed);
      if (resolved && isSafeCharacterAvatarUrl(resolved)) {
        return resolved;
      }
    } catch {
      return undefined;
    }
    return undefined;
  }
  if (isSafeCharacterAvatarUrl(trimmed)) {
    return trimmed;
  }
  return undefined;
}

export async function storeImportedCharacterAvatar(
  rawAvatar?: string | null,
  keyHint = 'mc_avatar',
): Promise<string | undefined> {
  if (!rawAvatar || typeof rawAvatar !== 'string') return undefined;
  const trimmed = rawAvatar.trim();
  if (!trimmed || !isSafeCharacterAvatarUrl(trimmed)) return undefined;
  if (trimmed.startsWith('media:') || /^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.length > VAULT_OFFLOAD_THRESHOLD_CHARS) {
    try {
      const safeKey = `char_avatar_${keyHint.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 32)}_${Date.now()}`;
      const mediaRef = await storeDataUrlInMediaVault(safeKey, trimmed);
      return mediaRef || trimmed;
    } catch {
      return trimmed;
    }
  }
  return trimmed;
}

function normalizeNpcDraftsForPreset(raw: unknown): WorldSetupNpcDraft[] {
  if (!Array.isArray(raw)) return [];
  const now = Date.now();
  const out: WorldSetupNpcDraft[] = [];
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const name =
      typeof rec.name === 'string' ? rec.name.trim().slice(0, 64) : '';
    if (!name) continue;
    out.push({
      id:
        typeof rec.id === 'string' && rec.id.trim()
          ? rec.id.trim().slice(0, 64)
          : `npc_preset_${i}_${now}`,
      name,
      role: typeof rec.role === 'string' ? rec.role.trim().slice(0, 96) : '',
      personality:
        typeof rec.personality === 'string'
          ? rec.personality.trim().slice(0, 360)
          : '',
      appearance:
        typeof rec.appearance === 'string'
          ? rec.appearance.trim().slice(0, 360)
          : '',
      ...(typeof rec.initialLocation === 'string' && rec.initialLocation.trim()
        ? { initialLocation: rec.initialLocation.trim().slice(0, 96) }
        : {}),
      ...(typeof rec.relationshipToMc === 'string' && rec.relationshipToMc.trim()
        ? { relationshipToMc: rec.relationshipToMc.trim().slice(0, 220) }
        : typeof rec.relationships === 'string' && rec.relationships.trim()
          ? { relationshipToMc: rec.relationships.trim().slice(0, 220) }
          : {}),
      ...(typeof rec.initialMood === 'string' && rec.initialMood.trim()
        ? { initialMood: rec.initialMood.trim().slice(0, 64) }
        : {}),
      ...(typeof rec.privateSecret === 'string' && rec.privateSecret.trim()
        ? { privateSecret: rec.privateSecret.trim().slice(0, 300) }
        : {}),
    });
    if (out.length >= 25) break;
  }
  return out;
}

export async function buildCharacterPresetFile(params: {
  name: string;
  pronoun: string;
  gender?: string;
  age?: string;
  handle?: string;
  role?: string;
  description?: string;
  personalRules?: string;
  backstory?: string;
  initialRelationships?: string;
  absentAtStart?: boolean;
  avatarData?: string;
  region?: ShowbizRegionId;
  startingStats?: CharacterStartingStats;
  assets?: CharacterPersonalAssets;
  startingNpcs?: WorldSetupNpcDraft[];
  worldName?: string;
  genre?: WorldGenreId;
  genreLabel?: string;
}): Promise<CharacterPresetFileV1> {
  const safeAvatar = await sanitizeCharacterAvatarForExport(params.avatarData);
  const assets = normalizePersonalAssets(params.assets);
  const totals = computePersonalAssetsTotals(assets);
  const normalizedNpcs = normalizeNpcDraftsForPreset(params.startingNpcs);
  const normalizedStats = normalizeStartingStats(params.startingStats);
  const validRegion = isValidShowbizRegion(params.region)
    ? params.region
    : undefined;

  return {
    format: 'ark-character-preset',
    version: 1,
    exportedAt: Date.now(),
    character: {
      name: params.name.trim().slice(0, 64),
      pronoun: params.pronoun.trim().slice(0, 36),
      ...(params.gender?.trim()
        ? { gender: params.gender.trim().slice(0, 32) }
        : {}),
      ...(params.age?.trim()
        ? { age: params.age.trim().slice(0, 32) }
        : {}),
      ...(normalizeCharacterHandle(params.handle)
        ? { handle: normalizeCharacterHandle(params.handle) }
        : {}),
      ...(params.role?.trim()
        ? { role: params.role.trim().slice(0, 140) }
        : {}),
      ...(params.description?.trim()
        ? { description: params.description.trim().slice(0, 1800) }
        : {}),
      ...(params.personalRules?.trim()
        ? { personalRules: params.personalRules.trim().slice(0, 1200) }
        : {}),
      ...(params.backstory?.trim()
        ? { backstory: params.backstory.trim().slice(0, 12000) }
        : {}),
      ...(params.initialRelationships?.trim()
        ? {
            initialRelationships: params.initialRelationships
              .trim()
              .slice(0, 2400),
          }
        : {}),
      ...(params.absentAtStart ? { absentAtStart: true } : {}),
      ...(safeAvatar ? { avatarData: safeAvatar } : {}),
      ...(validRegion ? { region: validRegion } : {}),
      ...(normalizedStats ? { startingStats: normalizedStats } : {}),
      assets: {
        ...assets,
        netWorthUsd: totals.displayNetWorthUsd,
      },
    },
    ...(normalizedNpcs.length > 0 ? { startingNpcs: normalizedNpcs } : {}),
    ...(params.worldName?.trim() ||
    params.genre ||
    params.genreLabel?.trim() ||
    validRegion
      ? {
          meta: {
            ...(params.worldName?.trim()
              ? { worldName: params.worldName.trim().slice(0, 96) }
              : {}),
            ...(params.genre ? { genre: params.genre } : {}),
            ...(params.genreLabel?.trim()
              ? { genreLabel: params.genreLabel.trim().slice(0, 64) }
              : {}),
            ...(validRegion ? { region: validRegion } : {}),
          },
        }
      : {}),
  };
}

export function buildCharacterPresetFilename(name: string): string {
  const slug = (name || 'nhan_vat')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 36);
  const datePart = new Date().toISOString().slice(0, 10);
  return `ARK_character_${slug || 'profile'}_${datePart}.json`;
}

export function downloadCharacterPresetFile(preset: CharacterPresetFileV1): string {
  const filename = buildCharacterPresetFilename(preset.character.name);
  const blob = new Blob([JSON.stringify(preset, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  return filename;
}

export type CharacterPresetParseResult =
  | { ok: true; preset: CharacterPresetFileV1 }
  | { ok: false; error: string };

export function parseAndValidateCharacterPresetJson(
  rawText: string,
): CharacterPresetParseResult {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    return { ok: false, error: 'File trống hoặc không có dữ liệu JSON.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      error: 'File không đúng cú pháp JSON hoặc đã bị hỏng.',
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      ok: false,
      error: 'Cấu trúc file nhân vật không hợp lệ (cần đối tượng JSON).',
    };
  }

  const obj = parsed as Record<string, unknown>;

  // Reject full Ark save files or prompt preset bundles with a clear message
  if (
    Array.isArray(obj.turns) ||
    Array.isArray(obj.slots) ||
    (obj.config && typeof obj.config === 'object' && !obj.character)
  ) {
    return {
      ok: false,
      error:
        'Đây là file Save game đầy đủ, không phải file hồ sơ Nhân vật riêng. Hãy nạp ở mục Dữ liệu / Save.',
    };
  }
  if (Array.isArray(obj.prompts) || Array.isArray(obj.presets)) {
    return {
      ok: false,
      error:
        'Đây là file Preset văn phong / Tawa, không phải file Nhân vật riêng.',
    };
  }

  const hasExplicitFormat = obj.format === 'ark-character-preset';
  const charRaw =
    obj.character && typeof obj.character === 'object' && !Array.isArray(obj.character)
      ? (obj.character as Record<string, unknown>)
      : obj.mc && typeof obj.mc === 'object' && !Array.isArray(obj.mc)
        ? (obj.mc as Record<string, unknown>)
        : null;

  if (!charRaw) {
    return {
      ok: false,
      error:
        'File không chứa khối hồ sơ nhân vật hợp lệ (thiếu định dạng ark-character-preset).',
    };
  }

  const name =
    typeof charRaw.name === 'string' ? charRaw.name.trim().slice(0, 64) : '';
  const pronoun =
    typeof charRaw.pronoun === 'string'
      ? charRaw.pronoun.trim().slice(0, 36)
      : '';
  const gender =
    typeof charRaw.gender === 'string' ? charRaw.gender.trim().slice(0, 32) : '';
  const age =
    typeof charRaw.age === 'string' || typeof charRaw.age === 'number'
      ? String(charRaw.age).trim().slice(0, 32)
      : '';
  const handle = normalizeCharacterHandle(charRaw.handle);
  const role =
    typeof charRaw.role === 'string' ? charRaw.role.trim().slice(0, 140) : '';
  const description =
    typeof charRaw.description === 'string'
      ? charRaw.description.trim().slice(0, 1800)
      : '';
  const personalRules =
    typeof charRaw.personalRules === 'string'
      ? charRaw.personalRules.trim().slice(0, 1200)
      : '';
  const backstory =
    typeof charRaw.backstory === 'string'
      ? charRaw.backstory.trim().slice(0, 12000)
      : '';
  const initialRelationships =
    typeof charRaw.initialRelationships === 'string'
      ? charRaw.initialRelationships.trim().slice(0, 2400)
      : '';
  const absentAtStart = Boolean(charRaw.absentAtStart);
  const avatarData = isSafeCharacterAvatarUrl(charRaw.avatarData)
    ? charRaw.avatarData.trim()
    : undefined;

  if (!hasExplicitFormat && !name && !description && !role) {
    return {
      ok: false,
      error:
        'File JSON không nhận diện được là hồ sơ nhân vật (thiếu tên, vai trò hoặc mô tả).',
    };
  }

  if (!name && !absentAtStart) {
    return {
      ok: false,
      error: 'Hồ sơ nhân vật trong file bị thiếu tên hiển thị.',
    };
  }

  const assets = normalizePersonalAssets(charRaw.assets);
  const startingNpcs = normalizeNpcDraftsForPreset(
    obj.startingNpcs ?? obj.npcs,
  );

  const metaRaw =
    obj.meta && typeof obj.meta === 'object'
      ? (obj.meta as Record<string, unknown>)
      : undefined;

  const rawRegion = charRaw.region ?? metaRaw?.region;
  const parsedRegion = isValidShowbizRegion(rawRegion) ? rawRegion : undefined;
  const rawStats =
    charRaw.startingStats && typeof charRaw.startingStats === 'object'
      ? (charRaw.startingStats as Record<string, unknown>)
      : undefined;
  const parsedStartingStats = rawStats
    ? normalizeStartingStats({
        fameTier:
          typeof rawStats.fameTier === 'string'
            ? (rawStats.fameTier as CharacterStartingStats['fameTier'])
            : undefined,
        instaFollowers:
          rawStats.instaFollowers !== undefined
            ? parseFormattedMoney(rawStats.instaFollowers, { integerOnly: true })
            : undefined,
        youtubeSubscribers:
          rawStats.youtubeSubscribers !== undefined
            ? parseFormattedMoney(rawStats.youtubeSubscribers, {
                integerOnly: true,
              })
            : undefined,
        spotifyMonthlyListeners:
          rawStats.spotifyMonthlyListeners !== undefined
            ? parseFormattedMoney(rawStats.spotifyMonthlyListeners, {
                integerOnly: true,
              })
            : undefined,
        startingTrackTitle:
          typeof rawStats.startingTrackTitle === 'string' &&
          rawStats.startingTrackTitle.trim()
            ? rawStats.startingTrackTitle.trim().slice(0, 120)
            : undefined,
      })
    : undefined;

  const preset: CharacterPresetFileV1 = {
    format: 'ark-character-preset',
    version: 1,
    exportedAt:
      typeof obj.exportedAt === 'number' && Number.isFinite(obj.exportedAt)
        ? obj.exportedAt
        : Date.now(),
    character: {
      name,
      pronoun,
      ...(gender ? { gender } : {}),
      ...(age ? { age } : {}),
      ...(handle ? { handle } : {}),
      ...(role ? { role } : {}),
      ...(description ? { description } : {}),
      ...(personalRules ? { personalRules } : {}),
      ...(backstory ? { backstory } : {}),
      ...(initialRelationships ? { initialRelationships } : {}),
      ...(absentAtStart ? { absentAtStart: true } : {}),
      ...(avatarData ? { avatarData } : {}),
      ...(parsedRegion ? { region: parsedRegion } : {}),
      ...(parsedStartingStats ? { startingStats: parsedStartingStats } : {}),
      assets,
    },
    ...(startingNpcs.length > 0 ? { startingNpcs } : {}),
    ...(metaRaw || parsedRegion
      ? {
          meta: {
            ...(typeof metaRaw?.worldName === 'string' &&
            metaRaw.worldName.trim()
              ? { worldName: metaRaw.worldName.trim().slice(0, 96) }
              : {}),
            ...(typeof metaRaw?.genre === 'string' && metaRaw.genre.trim()
              ? { genre: metaRaw.genre.trim() as WorldGenreId }
              : {}),
            ...(typeof metaRaw?.genreLabel === 'string' &&
            metaRaw.genreLabel.trim()
              ? { genreLabel: metaRaw.genreLabel.trim().slice(0, 64) }
              : {}),
            ...(parsedRegion ? { region: parsedRegion } : {}),
          },
        }
      : {}),
  };

  return { ok: true, preset };
}

export function formatUsdShort(amount: number): string {
  return formatUsdStandard(amount, { compact: true });
}

export function formatCharacterPersonalRulesAndAssetsNote(
  player?: PlayerInfo | null,
  options?: { includeShowbizFields?: boolean },
): string {
  if (!player) return '';
  const includeShowbizFields = options?.includeShowbizFields !== false;
  const lines: string[] = [];
  if (includeShowbizFields) {
    if (player.handle) {
      lines.push(`@Tag / Handle MXH: ${player.handle}`);
    }
    if (player.region && isValidShowbizRegion(player.region)) {
      const rm = getShowbizRegionMeta(player.region);
      lines.push(`Khu vực / Thị trường hoạt động: ${rm.label}`);
    }
    if (player.startingStats) {
      const bits: string[] = [];
      if (player.startingStats.instaFollowers) {
        bits.push(
          `Insta ${formatCompactCountDot(player.startingStats.instaFollowers)}`,
        );
      }
      if (player.startingStats.youtubeSubscribers) {
        bits.push(
          `YouTube ${formatCompactCountDot(player.startingStats.youtubeSubscribers)} sub`,
        );
      }
      if (player.startingStats.spotifyMonthlyListeners) {
        bits.push(
          `Spotify ${formatCompactCountDot(player.startingStats.spotifyMonthlyListeners)} ML`,
        );
      }
      if (player.startingStats.startingTrackTitle) {
        bits.push(
          `Bài hát khởi đầu: "${player.startingStats.startingTrackTitle}"`,
        );
      }
      if (bits.length > 0) {
        lines.push(`Chỉ số mạng xã hội khởi đầu: ${bits.join(' · ')}`);
      }
    }
  }
  if (player.gender?.trim() || player.age?.trim()) {
    const bioBits = [
      player.gender?.trim() ? `Giới tính: ${player.gender.trim()}` : '',
      player.age?.trim() ? `Tuổi: ${player.age.trim()}` : '',
    ].filter(Boolean);
    if (bioBits.length > 0) {
      lines.push(bioBits.join(' · '));
    }
  }
  if (player.personalRules?.trim()) {
    lines.push(
      `Quy tắc riêng & ngôn ngữ nhân vật: ${player.personalRules.trim()}`,
    );
  }
  if (player.backstory?.trim()) {
    lines.push(
      `Lịch sử cuộc đời & Mối quan hệ tiền truyện (Backstory · Hội bạn · Đối thủ · Cơ ngơi):\n${player.backstory.trim()}`,
    );
  }
  if (player.initialRelationships?.trim()) {
    lines.push(
      `Mối quan hệ ban đầu của nhân vật chính:\n${player.initialRelationships.trim()}`,
    );
  }
  if (includeShowbizFields && player.assets) {
    const totals = computePersonalAssetsTotals(player.assets);
    const hasAnyAsset =
      totals.displayNetWorthUsd > 0 ||
      totals.cashUsd > 0 ||
      player.assets.realEstate.length > 0 ||
      player.assets.garage.length > 0 ||
      player.assets.equipmentCatalog.length > 0 ||
      Boolean(player.assets.assetNotes?.trim());
    if (hasAnyAsset) {
      const parts: string[] = [
        `Tổng tài sản ròng: ~${formatUsdShort(totals.displayNetWorthUsd)}`,
        `Tiền mặt: ${formatUsdShort(totals.cashUsd)}`,
      ];
      if (player.assets.realEstate.length > 0) {
        parts.push(
          `BĐS (${player.assets.realEstate.length}): ${player.assets.realEstate
            .slice(0, 4)
            .map((r) => `${r.name} (${formatUsdShort(r.estimatedValueUsd)})`)
            .join(', ')}`,
        );
      }
      if (player.assets.garage.length > 0) {
        parts.push(
          `Garage (${player.assets.garage.length}): ${player.assets.garage
            .slice(0, 4)
            .map((v) => `${v.name} (${formatUsdShort(v.estimatedValueUsd)})`)
            .join(', ')}`,
        );
      }
      if (player.assets.equipmentCatalog.length > 0) {
        parts.push(
          `Studio/Thiết bị/Catalog (${player.assets.equipmentCatalog.length}): ${player.assets.equipmentCatalog
            .slice(0, 4)
            .map((e) => e.name)
            .join(', ')}`,
        );
      }
      if (player.assets.assetNotes?.trim()) {
        parts.push(`Ghi chú tài sản: ${player.assets.assetNotes.trim()}`);
      }
      lines.push(`Tài sản riêng: ${parts.join(' | ')}`);
    }
  }
  return lines.join('\n');
}
