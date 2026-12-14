import type {
  AppConfig,
  ArkState,
  CharacterPortrait,
  MemoryEntry,
  MemoryEntryCategory,
  MemoryImportance,
  ShowbizAccountType,
  ShowbizCommentGroup,
  ShowbizContactChannel,
  ShowbizDmDeliveryMode,
  ShowbizEconomyState,
  ShowbizGroupCategory,
  ShowbizIncomingSource,
  ShowbizMusicChartEntry,
  ShowbizPhoneApiConfig,
  ShowbizPhoneComment,
  ShowbizPhoneContact,
  ShowbizPhoneGroup,
  ShowbizPhoneMessage,
  ShowbizPhonePost,
  ShowbizPhoneState,
} from '../types/ark';
import {
  callAiJsonOrTextDetailed,
  extractPresentCharactersFromScene,
  resolveModelForTask,
  stripStoryPlanningAndMeta,
} from './api';
import {
  getShowbizRegionMeta,
  resolveShowbizRegion,
} from './showbizRegionEngine';
import {
  areIdentityKeysShadowMatch,
  findKnownCelebritiesInText,
  isAnimeOrFictionalCharacterName,
  isChatOrNonPersonDescription,
  isDateOrTimeJunkName,
  isHardBlacklistedJunkCharacterName,
  isLyricOrExclamationJunkName,
  isNonPersonBrandObjectSongOrMetaName,
  isNonPersonCultivationOrWorldTerm,
  isShortCodeOrBracketedJunkName,
  isShortenedTailOfFullNameKey,
  isShowbizStrictNonRealPersonName,
  isSongOrWorkTitleJunkName,
  isStadiumOrVenueJunkName,
  isTechToolOrPlatformJunkName,
  lookupKnownCelebrityProfile,
  normalizeCharacterKey,
  normalizeStrictDedupKey,
  resolvePortraitRoleTier,
  sanitizeCharacterName,
} from './characterUtils';
import {
  createDefaultShowbizPhoneState,
  getStoryBoundCompanionFromState,
  sanitizeShowbizPhoneApiConfig,
} from './storage';
import { getStoryClockStamp } from './storyClock';

export interface ShowbizPhoneRuntimeSummary {
  effectiveProxyUrl: string;
  effectiveModel: string;
  effectiveProtocol: AppConfig['apiProtocol'];
  effectiveUseServerProxy: boolean;
  hasCustomEndpoint: boolean;
  hasCustomModel: boolean;
  hasCustomKey: boolean;
  isReady: boolean;
}

export interface ShowbizMcProfile {
  /** Tên hiển thị MXH / Điện thoại đang hoạt động (ưu tiên nghệ danh tùy chỉnh nếu có, ngược lại dùng realName) */
  name: string;
  /** Tag / handle MXH đang hoạt động dạng "@..." */
  handle: string;
  /** Tên thật của thẻ Main trong save / mạch truyện chính (VD: "Trần Thiện") — luôn được bảo toàn */
  realName: string;
  /** Tag / handle mặc định suy ra từ tên thật của thẻ Main (VD: "@tranthien") */
  defaultHandle: string;
  /** Đang dùng Tên hiển thị MXH hoặc @handle tùy chỉnh riêng cho Điện thoại Showbiz */
  hasCustomSocialIdentity: boolean;
  /** Giá trị tùy chỉnh đang lưu trong save hiện tại (rỗng nếu dùng mặc định) */
  customDisplayName: string;
  customHandle: string;
  role: string;
  pronoun: string;
  bio: string;
  avatarData?: string;
  sourceLabel: string;
  isGenericFallback: boolean;
}

export interface ShowbizMcIdentityPreset {
  id: string;
  displayName: string;
  handle: string;
  vibe: string;
}

export const SHOWBIZ_MC_IDENTITY_PRESETS: ReadonlyArray<ShowbizMcIdentityPreset> = [
  { id: 'wavy', displayName: 'Wavy', handle: '@wavy', vibe: 'Rapper / Producer' },
  {
    id: 'jennierubyjen',
    displayName: 'jennierubyjen',
    handle: '@jennierubyjen',
    vibe: 'Idol / Fashion',
  },
  { id: 'lalalisa', displayName: 'lalalisa', handle: '@lalalisa', vibe: 'Global Star' },
  {
    id: 'imnotwinter',
    displayName: 'imnotwinter',
    handle: '@imnotwinter',
    vibe: 'Visual / Idol',
  },
  {
    id: 'foreveryoung',
    displayName: 'foreveryoung',
    handle: '@foreveryoung',
    vibe: 'It-Girl / Model',
  },
];

export function resolveShowbizPhoneRuntimeSummary(
  config?: Partial<AppConfig> | null,
): ShowbizPhoneRuntimeSummary {
  const dedicated: ShowbizPhoneApiConfig = sanitizeShowbizPhoneApiConfig(
    config?.showbizPhoneConfig,
  );
  const mainUrl = (config?.proxyUrl || '').trim();
  const effectiveProxyUrl = (dedicated.proxyUrl || mainUrl).trim();
  const hasCustomEndpoint = Boolean(
    dedicated.proxyUrl && dedicated.proxyUrl !== mainUrl,
  );
  const resolvedSlot = resolveModelForTask(config, 'showbizPhone');
  const effectiveModel = (
    dedicated.model ||
    resolvedSlot.model ||
    ''
  ).trim();
  const hasCustomModel = Boolean(
    dedicated.model || (config?.taskModels?.showbizPhone || '').trim(),
  );
  const hasCustomKey = Boolean(dedicated.proxyKey);
  const effectiveProtocol: AppConfig['apiProtocol'] =
    dedicated.apiProtocol === 'openai' ||
    dedicated.apiProtocol === 'auto' ||
    dedicated.apiProtocol === 'gemini'
      ? dedicated.apiProtocol
      : config?.apiProtocol || 'openai';
  const effectiveUseServerProxy =
    typeof dedicated.useServerProxy === 'boolean'
      ? dedicated.useServerProxy
      : typeof config?.useServerProxy === 'boolean'
        ? config.useServerProxy
        : true;

  return {
    effectiveProxyUrl,
    effectiveModel,
    effectiveProtocol,
    effectiveUseServerProxy,
    hasCustomEndpoint,
    hasCustomModel,
    hasCustomKey,
    isReady: Boolean(effectiveProxyUrl),
  };
}

/**
 * Tạo bản sao nhẹ của ArkState với cấu hình AI đã được cô lập riêng cho Điện thoại Showbiz.
 * Hoàn toàn không chỉnh sửa `state.config` gốc hay ngữ cảnh màn Truyện chính.
 */
export function buildShowbizPhoneEffectiveState(state: ArkState): ArkState {
  const dedicated = sanitizeShowbizPhoneApiConfig(
    state.config?.showbizPhoneConfig,
  );
  const runtime = resolveShowbizPhoneRuntimeSummary(state.config);
  const effectiveKey = (dedicated.proxyKey || state.config?.proxyKey || '').trim();

  const effectiveConfig: AppConfig = {
    ...state.config,
    proxyUrl: runtime.effectiveProxyUrl,
    proxyKey: effectiveKey,
    model: runtime.effectiveModel || state.config.model,
    apiProtocol: runtime.effectiveProtocol,
    useServerProxy: runtime.effectiveUseServerProxy,
    taskModels: {
      ...(state.config.taskModels || {}),
      ...(runtime.effectiveModel ? { showbizPhone: runtime.effectiveModel } : {}),
    },
    showbizPhoneConfig: dedicated,
  };

  return {
    ...state,
    config: effectiveConfig,
  };
}

export function makeShowbizHandle(name: string, fallbackIdx = 1): string {
  const cleaned = String(name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .replace(/[^a-zA-Z0-9]+/g, '')
    .toLowerCase();
  return `@${cleaned || `contact${fallbackIdx}`}`;
}

export function sanitizeShowbizDisplayName(raw?: string | null): string {
  return String(raw || '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 48);
}

export function sanitizeShowbizCustomHandle(raw?: string | null): string {
  const slug = String(raw || '')
    .trim()
    .replace(/^@+/, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9._]+/g, '')
    .replace(/\.{2,}/g, '.')
    .replace(/^\.+|\.+$/g, '')
    .slice(0, 30);
  return slug ? `@${slug}` : '';
}

const GENERIC_MC_PLACEHOLDER_RE =
  /^(?:nhân\s*vật\s*chính|nv\s*chính|mc|main|player|người\s*chơi|tôi|bạn)$/i;

const EXPLICIT_PLAYER_MAIN_ROLE_RE =
  /(?:^|\s|\/|·|-|:)(?:main|nhân\s*vật\s*chính|nv\s*chính|mc)(?:\s|$|\/|·|-|:)/i;

const EXPLICIT_NON_MAIN_ROLE_RE =
  /(?:^|\s|\/|·|-|:)(?:npc|vai\s*phụ|nhân\s*vật\s*phụ|mob|quần\s*chúng|qua\s*đường|người\s*nền)(?:\s|$|\/|·|-|:)/i;

function isGenericMcPlaceholderName(rawName?: string | null): boolean {
  const clean = String(rawName || '').trim();
  return !clean || GENERIC_MC_PLACEHOLDER_RE.test(clean);
}

function isPortraitDemotedToNonMain(
  p: Pick<CharacterPortrait, 'role' | 'isMc'>,
): boolean {
  const role = String(p.role || '').trim();
  if (EXPLICIT_NON_MAIN_ROLE_RE.test(role)) return true;
  const tierInfo = resolvePortraitRoleTier(p);
  return tierInfo.tier === 'npc' || tierInfo.tier === 'mob';
}

function isPortraitExplicitPlayerMain(
  p: Pick<CharacterPortrait, 'role' | 'isMc'>,
): boolean {
  if (isPortraitDemotedToNonMain(p)) return false;
  return EXPLICIT_PLAYER_MAIN_ROLE_RE.test(String(p.role || '').trim());
}

function isContactNameMc(name: string, mcName: string): boolean {
  const key = normalizeCharacterKey(name);
  const mcKey = normalizeCharacterKey(mcName);
  if (!key || !mcKey) return false;
  return (
    key === mcKey ||
    areIdentityKeysShadowMatch(new Set([key]), new Set([mcKey]))
  );
}

function isNameMarkedNonMainInPortraits(
  rawName: string,
  portraits: CharacterPortrait[],
): boolean {
  const clean = String(rawName || '').trim();
  if (!clean || !portraits.length) return false;
  const matches = portraits.filter((p) => isContactNameMc(p.name, clean));
  if (!matches.length) return false;
  // Chỉ coi là non-main nếu tất cả thẻ trùng tên đều đang ở tier NPC/Mob
  return matches.every((p) => isPortraitDemotedToNonMain(p));
}

/**
 * Xác định CHÍNH XÁC duy nhất chủ điện thoại (nhân vật gắn thẻ "Main" / MC hiện tại của save).
 * Tuyệt đối không lấy NPC phụ hoặc thẻ đã hạ xuống NPC/Mob làm người sử dụng điện thoại.
 */
export function getShowbizMcProfile(state: ArkState): ShowbizMcProfile {
  const portraits = state.portraitBank?.portraits || [];
  const storyComp = getStoryBoundCompanionFromState(state);
  const charStates = state.memory?.characterStates || [];
  const playerName = String(state.player?.name || '').trim();
  const hasConcretePlayerName = !isGenericMcPlaceholderName(playerName);

  const validNamedPortraits = portraits.filter(
    (p) => !isGenericMcPlaceholderName(p.name),
  );

  // Nhóm 1: Thẻ được gắn rõ nhãn "Main" / "Nhân vật chính" / "MC" và không bị hạ thành NPC/Mob
  const explicitMainPortraits = validNamedPortraits.filter((p) =>
    isPortraitExplicitPlayerMain(p),
  );

  // Nhóm 2: Thẻ có cờ isMc=true và KHÔNG bị hạ vai trò thành NPC/Mob
  const activeMcFlagPortraits = validNamedPortraits.filter(
    (p) => p.isMc && !isPortraitDemotedToNonMain(p),
  );

  // Nhóm 3: Thẻ có tier === 'main' (bao gồm Nam chính / Nữ chính) khi không có thẻ Main tường minh nào khác
  const tierMainPortraits = validNamedPortraits.filter(
    (p) => !isPortraitDemotedToNonMain(p) && resolvePortraitRoleTier(p).tier === 'main',
  );

  let chosenName = '';
  let chosenPortrait: CharacterPortrait | undefined;
  let sourceLabel = 'Thẻ Main';
  let isGenericFallback = false;

  // Ưu tiên 1: Thẻ Main tường minh khớp với tên player hoặc có cờ isMc
  if (explicitMainPortraits.length > 0) {
    chosenPortrait =
      (hasConcretePlayerName
        ? explicitMainPortraits.find((p) => isContactNameMc(p.name, playerName))
        : undefined) ||
      explicitMainPortraits.find((p) => p.isMc) ||
      explicitMainPortraits[0];
    chosenName = chosenPortrait.name.trim();
    sourceLabel = 'Thẻ Main';
  }

  // Ưu tiên 2: Thẻ có cờ isMc còn hiệu lực (không bị hạ xuống NPC/Mob)
  if (!chosenName && activeMcFlagPortraits.length > 0) {
    chosenPortrait =
      (hasConcretePlayerName
        ? activeMcFlagPortraits.find((p) => isContactNameMc(p.name, playerName))
        : undefined) || activeMcFlagPortraits[0];
    chosenName = chosenPortrait.name.trim();
    sourceLabel = 'Thẻ Main';
  }

  // Ưu tiên 3: Tên nhân vật chính thiết lập trong save hiện tại (state.player.name), miễn không bị gắn nhãn NPC/Mob
  if (
    !chosenName &&
    hasConcretePlayerName &&
    !isNameMarkedNonMainInPortraits(playerName, portraits)
  ) {
    chosenName = playerName;
    chosenPortrait = validNamedPortraits.find(
      (p) => !isPortraitDemotedToNonMain(p) && isContactNameMc(p.name, playerName),
    );
    sourceLabel = 'Hồ sơ MC của save';
  }

  // Ưu tiên 4: Trạng thái nhân vật có isMc=true trong memory của save hiện tại (không bị hạ xuống NPC/Mob)
  if (!chosenName) {
    const mcCharState = charStates.find(
      (cs) =>
        cs.isMc &&
        !isGenericMcPlaceholderName(cs.name) &&
        !isNameMarkedNonMainInPortraits(cs.name, portraits),
    );
    if (mcCharState) {
      chosenName = mcCharState.name.trim();
      chosenPortrait = validNamedPortraits.find(
        (p) => !isPortraitDemotedToNonMain(p) && isContactNameMc(p.name, chosenName),
      );
      sourceLabel = 'Trạng thái MC của save';
    }
  }

  // Ưu tiên 5: MC trong Đồng hành ĐANG GẮN trực tiếp với save (chỉ khi không bị đánh dấu NPC/Mob trong thư viện ảnh)
  if (
    !chosenName &&
    storyComp?.mc?.name &&
    !isGenericMcPlaceholderName(storyComp.mc.name) &&
    !isNameMarkedNonMainInPortraits(storyComp.mc.name, portraits)
  ) {
    chosenName = storyComp.mc.name.trim();
    chosenPortrait = validNamedPortraits.find(
      (p) => !isPortraitDemotedToNonMain(p) && isContactNameMc(p.name, chosenName),
    );
    sourceLabel = 'Đồng hành gắn save';
  }

  // Ưu tiên 6: Thẻ tier === 'main' còn lại trong thư viện ảnh của save
  if (!chosenName && tierMainPortraits.length > 0) {
    chosenPortrait = tierMainPortraits[0];
    chosenName = chosenPortrait.name.trim();
    sourceLabel = 'Thẻ Main';
  }

  // Fallback cuối cùng nếu save chưa đặt tên/thẻ main nào
  if (!chosenName) {
    chosenName = 'Nhân vật chính';
    sourceLabel = 'Chưa gắn thẻ Main';
    isGenericFallback = true;
  }

  // Chỉ lấy vai trò / tiểu sử / xưng hô từ nguồn KHỚP ĐÚNG với chosenName (tránh kéo nhầm hồ sơ NPC phụ hay MC cũ)
  const playerMatchesChosen =
    !isGenericFallback &&
    (!hasConcretePlayerName || isContactNameMc(playerName, chosenName));
  const compMcMatchesChosen = Boolean(
    !isGenericFallback &&
      storyComp?.mc?.name &&
      isContactNameMc(storyComp.mc.name, chosenName),
  );

  const rawRole = (
    chosenPortrait?.role ||
    (playerMatchesChosen ? state.player?.role : '') ||
    (compMcMatchesChosen ? storyComp?.mc?.originRole : '') ||
    'Nhân vật chính (Main)'
  ).trim();

  const pronoun = (
    (playerMatchesChosen ? state.player?.pronoun : '') ||
    (compMcMatchesChosen ? storyComp?.mc?.pronoun : '') ||
    ''
  ).trim();

  const bioParts = [
    chosenPortrait?.personality,
    chosenPortrait?.signature,
    chosenPortrait?.relationships,
    playerMatchesChosen ? state.player?.description : '',
    compMcMatchesChosen ? storyComp?.mc?.personality : '',
  ]
    .map((s) => String(s || '').trim())
    .filter(Boolean);

  const defaultHandle = makeShowbizHandle(chosenName, 0);
  const customDisplayName = sanitizeShowbizDisplayName(
    state.showbizPhone?.customDisplayName,
  );
  const customHandle = sanitizeShowbizCustomHandle(
    state.showbizPhone?.customHandle,
  );
  const activeDisplayName = customDisplayName || chosenName;
  const activeHandle =
    customHandle ||
    (customDisplayName ? makeShowbizHandle(customDisplayName, 0) : defaultHandle);
  const hasCustomSocialIdentity = Boolean(
    (customDisplayName && customDisplayName !== chosenName) ||
      (customHandle && customHandle !== defaultHandle),
  );

  return {
    name: activeDisplayName,
    handle: activeHandle,
    realName: chosenName,
    defaultHandle,
    hasCustomSocialIdentity,
    customDisplayName,
    customHandle,
    role: rawRole,
    pronoun,
    bio: Array.from(new Set(bioParts)).join(' · ').slice(0, 320),
    avatarData:
      (state.showbizPhone?.customMcAvatarData || '').trim() ||
      chosenPortrait?.imageData ||
      chosenPortrait?.referenceImageData ||
      '',
    sourceLabel,
    isGenericFallback,
  };
}

const SHOWBIZ_DISALLOWED_PUNCT_RE = /[\[\](){}:;!?/\\=+<>|,~`•·…—–\n\r]/;

const SHOWBIZ_SINGLE_WORD_BLOCKLIST = new Set([
  'npc',
  'admin',
  'staff',
  'crew',
  'fan',
  'fans',
  'netizen',
  'anti',
  'antifan',
  'system',
  'main',
  'player',
  'user',
  'assistant',
  'manager',
  'director',
  'host',
  'guest',
  'stranger',
  'crowd',
  'everyone',
  'nobody',
  'someone',
  'unknown',
  'anonymous',
  'studio',
  'agency',
  'company',
  'group',
  'team',
  'club',
  'hotel',
  'bar',
  'cafe',
  'room',
  'hall',
  'stage',
  'street',
  'city',
  'khach',
  'nguoi',
  'dam',
  'nhom',
  'tong',
  'phong',
  'cong',
  'hang',
  'bao',
  'dai',
  'kenh',
  'nha',
  'pho',
  'duong',
  'quan',
  'tinh',
  'thanh',
  'sanh',
  'dreamer',
  'latin',
  'play',
  'remake',
  'remix',
  'phantom',
  'sprinter',
  'centurion',
  'aeron',
  'utopia',
  'supreme',
  'yeezy',
  'americano',
  'melodic',
  'hoodie',
  'piano',
  'steinway',
  'chanel',
  'hannam',
]);

// Danh sách chặn tuyệt đối các mục không phải liên hệ DM hợp lệ từng bị lọt vào danh bạ
const SHOWBIZ_DM_EXPLICIT_BLOCKED_KEYS = new Set([
  'hoang long',
  'trung tran',
  'dreamer',
  'haru haru remake',
  'dai han dan quoc',
  'bat dau phan truyen',
  'focal grande utopia',
  'american express centurion',
  'analog outboard gear',
  'herman miller aeron',
  'nine one hannam',
  'mui chanel no',
  'le labo another',
  'va jennie kim',
  'grand piano steinway',
  'tom ford',
  'rick owens',
  'air jordan',
  'tube tech cl',
  'audeze lcd',
  'melodic rap',
  'rolls royce phantom',
  'hoodie supreme',
  'yeezy slide',
  'iced americano',
  'an play',
  'mercedes benz sprinter',
  'latin',
  'quan',
  'wabyss',
  'wabyss 01',
  'wabyss01',
  'wavys',
  'wavys lab',
  'wavy lab',
  'atelier',
  'celine',
  'tap doan ho tran',
  'dinh thu ho tran',
  'biet thu ho tran',
  'paris',
  'thuong hai',
  'pho dong',
  'pho tay',
  'tan thien dia',
  'blackpink',
  'black pink',
  'team wang',
  'the9',
  'higher brothers',
  'nhan vat trong ky uc',
]);

const SHOWBIZ_DM_EXPLICIT_BLOCKED_HANDLES = new Set([
  'hoanglong',
  'trungtran',
  'dreamer',
  'haruharuremake',
  'daihandanquoc',
  'batdauphantruyen',
  'focalgrandeutopia',
  'americanexpresscenturion',
  'analogoutboardgear',
  'hermanmilleraeron',
  'nineonehannam',
  'muichanelno',
  'lelaboanother',
  'vajenniekim',
  'grandpianosteinway',
  'tomford',
  'rickowens',
  'airjordan',
  'tubetechcl',
  'audezelcd',
  'melodicrap',
  'rollsroycephantom',
  'hoodiesupreme',
  'yeezyslide',
  'icedamericano',
  'anplay',
  'mercedesbenzsprinter',
  'latin',
  'quan',
  'wabyss',
  'wabyss01',
  'wavys',
  'wavyslab',
  'wavylab',
  'atelier',
  'celine',
  'tapdoanhotran',
  'dinhthuhotran',
  'bietthuhotran',
  'paris',
  'thuonghai',
  'phodong',
  'photay',
  'tanthiendia',
  'blackpink',
  'teamwang',
  'the9',
  'higherbrothers',
  'nhanvattrongkyuc',
]);

function normalizeShowbizHandleKey(rawHandle?: string | null): string {
  return String(rawHandle || '')
    .trim()
    .replace(/^@+/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function normalizeShowbizHandleForTextCheck(rawHandle?: string | null): string {
  return String(rawHandle || '')
    .trim()
    .replace(/^@+/, '')
    .replace(/[._-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildShowbizProtectedMainKeys(state?: ArkState | null): Set<string> {
  const keys = new Set<string>();
  if (!state) return keys;
  const mc = getShowbizMcProfile(state);
  const candidates = [
    mc.realName,
    mc.name,
    mc.customDisplayName,
    mc.handle.replace(/^@+/, ''),
    mc.defaultHandle.replace(/^@+/, ''),
    mc.customHandle.replace(/^@+/, ''),
  ];
  for (const raw of candidates) {
    const clean = String(raw || '').trim();
    if (!clean || isGenericMcPlaceholderName(clean)) continue;
    const strict = normalizeStrictDedupKey(clean);
    if (strict && strict.length >= 2) {
      keys.add(strict);
      keys.add(strict.replace(/\s+/g, ''));
    }
  }
  return keys;
}

export function buildShowbizWorkTitleKeys(
  phone?: Partial<ShowbizPhoneState> | null,
): Set<string> {
  const keys = new Set<string>();
  if (!phone) return keys;
  for (const rel of phone.musicReleases || []) {
    const k = normalizeStrictDedupKey(rel?.title || '');
    if (k && k.length >= 3) {
      keys.add(k);
    }
  }
  for (const vid of phone.trendingVideos || []) {
    const k = normalizeStrictDedupKey(vid?.title || '');
    if (k && k.length >= 3) {
      keys.add(k);
    }
  }
  const chartEntries = [
    ...(phone.economy?.billboard || []),
    ...(phone.economy?.melon || []),
  ];
  for (const entry of chartEntries) {
    const k = normalizeStrictDedupKey(entry?.title || '');
    if (k && k.length >= 3) {
      keys.add(k);
    }
  }
  return keys;
}

function isJunkShowbizHandleValue(
  rawHandle?: string | null,
  options?: {
    protectedKeys?: Set<string>;
    extraWorkTitleKeys?: Set<string>;
  },
): boolean {
  const handleText = normalizeShowbizHandleForTextCheck(rawHandle);
  if (!handleText) return false;
  const strict = normalizeStrictDedupKey(handleText);
  const compact = strict.replace(/\s+/g, '');
  if (!strict) return false;
  if (
    options?.protectedKeys &&
    (options.protectedKeys.has(strict) || options.protectedKeys.has(compact))
  ) {
    return false;
  }
  if (
    SHOWBIZ_DM_EXPLICIT_BLOCKED_HANDLES.has(compact) ||
    SHOWBIZ_DM_EXPLICIT_BLOCKED_KEYS.has(strict)
  ) {
    return true;
  }
  if (isDateOrTimeJunkName(handleText)) return true;
  if (isTechToolOrPlatformJunkName(handleText)) return true;
  if (isAnimeOrFictionalCharacterName(handleText)) return true;
  if (isStadiumOrVenueJunkName(handleText)) return true;
  if (isSongOrWorkTitleJunkName(handleText, options?.extraWorkTitleKeys)) return true;
  if (isNonPersonCultivationOrWorldTerm(handleText)) return true;
  return false;
}

const SHOWBIZ_NON_PERSON_LEAD_RE =
  /^(?:phòng|sảnh|khách\s+sạn|nhà\s+hàng|quán|công\s+ty|tập\s+đoàn|hãng|đài|kênh|báo|tạp\s+chí|sân\s+khấu|hội\s+trường|trường\s+quay|phim\s+trường|bệnh\s+viện|sân\s+bay|sân\s+vận\s+động|người|nhóm|đám|bộ|câu|lời|tin\s+nhắn|cuộc\s+gọi|những|các|một|mọi|cả|khi|nếu|vì|để|từ|trong|ngoài|trên|dưới|bên|giữa|sau|trước|đang|đã|sẽ|không|chưa|và|hay|hoặc|cùng|với|của|cho|bởi|về|tại|ở|ấn|bấm|nhấn|mùi|hương|bắt\s+đầu|kết\s+thúc|hoodie|grand\s+piano|analog|the|this|that|from|with|studio|hotel|agency|company|group|team|staff|crew|club|room|hall|stage|stadium|arena|street|city)\b/i;

const SHOWBIZ_PHONE_MENTION_RE =
  /(?:lưu\s+số(?:\s+của)?|số\s+(?:điện\s+thoại|đt|máy)\s+của|nhắn\s+tin\s+(?:cho|từ|với)|tin\s+nhắn\s+(?:từ|của)|gọi\s+(?:điện\s+)?(?:cho|từ)|cuộc\s+gọi\s+(?:từ|của)|add\s+(?:số|zalo|ig|instagram|wechat|kakaotalk)\s+(?:của)?|sđt\s+(?:của)?)\s+([A-ZÀ-Ỹ][a-zà-ỹA-ZÀ-Ỹ'-]{1,20}(?:\s+[A-ZÀ-Ỹ][a-zà-ỹA-ZÀ-Ỹ'-]{1,20}){1,2})/g;

/**
 * Chuẩn hóa tên liên hệ Showbiz an toàn:
 * - Chặn mã viết tắt rác (VT, HS, NPC, VT [Vô Trần]), ngày tháng/thứ ngày ("Chủ nhật"...),
 *   sân vận động/địa điểm, nhân vật anime/hư cấu ("Naruto"...), từ khóa kỹ thuật ("colab", "ai studio"...),
 *   nhãn hàng/đồ vật/bài hát/tác phẩm/mốc truyện/câu mô tả.
 * - Giữ nguyên các tên 2+ từ và nghệ danh hợp lệ (VD: "Jennie Kim", "Kendall Jenner", "Đen Vâu", "G-Dragon", "Ninh Dương Lan Ngọc", "HIEUTHUHAI").
 */
const SHOWBIZ_NON_HUMAN_VEHICLE_RE =
  /\b(lexus|lx\s*\d{2,4}|maybach|porsche|lamborghini|ferrari|rolls[\s-]*royce|bentley|bugatti|mclaren|mercedes|mercedes[\s-]*benz|bmw|audi|range\s+rover|land\s+rover|cadillac|escalade|tesla|g63|g-?wagon|urus|cayenne|panamera|cullinan|phantom|chiron|veyron|aventador|huracan|svj|s500|s680|lx570|lx600|ducati|harley|kawasaki|aston\s+martin|maserati|corvette|mustang|camaro|civic|camry|vinfast|pagani|koenigsegg|supercar|siêu\s+xe|xe\s+hơi|xe\s+sang|ô\s+tô)\b/i;

const SHOWBIZ_NON_HUMAN_SUBSTANCE_ITEM_RE =
  /\b(golden\s+pill|purple\s+lean|double\s+cup|codeine|promethazine|syrup|pill|pills|capsule|xanax|percocet|molly|lean|cigar|vape|whiskey|whisky|champagne|hennessy|dom\s+perignon|moet|vodka|tequila|cognac|bourbon|cocktail|espresso|latte|cappuccino|matcha|boba|ramen|sushi|steak|rolex|patek\s+philippe|audemars\s+piguet|richard\s+mille|birkin|hermes|iphone|macbook|playstation|guitar|microphone|thuốc\s+lắc|rượu\s+vang|sâm\s+banh)\b/i;

const SHOWBIZ_NON_HUMAN_ORG_PLACE_RE =
  /\b(wav\s*lab|wavys?\s*lab|wabyss(?:\s*\d+)?|celine|team\s*wang|black\s*pink|blackpink|higher\s+brothers|the9|oddatelier|lloud|blissoo|lab|labs|laboratory|studio|studios|records|recordings|record\s+label|entertainment|agency|productions?|music\s+group|media\s+group|holdings?|corp|corporation|inc|ltd|llc|company|maison|atelier|boutique|clinic|hospital|nightclub|club|lounge|hotel|resort|villa|penthouse|mansion|tower|plaza|mall|center|centre|arena|stadium|theater|theatre|academy|university|school|cafe|coffee|restaurant|bistro|barbershop|salon|spa|soundcloud|spotify|youtube|tiktok|instagram|twitter|facebook|billboard|melon|grammy|oscar|coachella|rolling\s+loud|met\s+gala|phòng\s+thu|công\s+ty|hãng\s+đĩa|tập\s+đoàn|nhà\s+mốt|khách\s+sạn|quán\s+bar|sân\s+vận\s+động|dinh\s+thự|phố\s*(?:đông|tây)|tân\s+thiên\s+địa|thượng\s+hải|paris)\b/i;

const SHOWBIZ_NON_HUMAN_MYTH_EXCLAMATION_RE =
  /\b(tề\s+thiên\s+đại\s+thánh|tề\s+thiên|đại\s+thánh|tôn\s+ngộ\s+không|phật\s+tổ|như\s+lai|ngọc\s+hoàng|thiên\s+đế|quan\s+âm|diêm\s+vương|thần\s+chết|ác\s+quỷ|thiên\s+thần|long\s+vương|ma\s+vương|bồ\s+tát|lão\s+tôn|trời\s+đất\s+ơi|ôi\s+trời|chúa\s+ơi|lạy\s+chúa|vãi\s+chưởng|đỉnh\s+của\s+chóp|bá\s+cháy|siêu\s+nhân|người\s+nhện|batman|superman|iron\s+man|thanos|goku|luffy|naruto|sasuke|gojo|sukuna|monkey\s+king|sun\s+wukong)\b/i;

const SHOWBIZ_HUMAN_ROLE_MENTION_RE =
  /(?:ca\s+sĩ|rapper|idol|producer|nhạc\s+sĩ|quản\s+lý|manager|đạo\s+diễn|diễn\s+viên|người\s+mẫu|model|stylist|nhà\s+sản\s+xuất|chủ\s+tịch|ceo|a&r|dj|nghệ\s+sĩ|mc|biên\s+đạo|nhà\s+báo|phóng\s+viên|bầu\s+show)\s+([A-ZÀ-Ỹ][A-Za-zÀ-ỹ0-9'’-]{1,18}(?:\s+[A-ZÀ-Ỹ][A-Za-zÀ-ỹ0-9'’-]{1,18}){0,2})/g;

export function isNonHumanShowbizEntityName(rawName: string): boolean {
  const trimmed = String(rawName || '').trim();
  if (!trimmed) return true;
  // Nghệ sĩ thật đã xác minh luôn được bảo toàn
  if (lookupKnownCelebrityProfile(trimmed)) return false;
  if (SHOWBIZ_NON_HUMAN_VEHICLE_RE.test(trimmed)) return true;
  if (SHOWBIZ_NON_HUMAN_SUBSTANCE_ITEM_RE.test(trimmed)) return true;
  if (SHOWBIZ_NON_HUMAN_ORG_PLACE_RE.test(trimmed)) return true;
  if (SHOWBIZ_NON_HUMAN_MYTH_EXCLAMATION_RE.test(trimmed)) return true;
  // Chuỗi kiểu mã xe / model sản phẩm (VD: "LX 600", "S 500", "GT3 RS", "M4 CSL")
  if (/^(?:[A-Z]{1,3}[\s-]?\d{2,4}(?:\s*[A-Z]{1,3})?|\d{3,4}\s*[A-Z]{1,3})$/.test(trimmed)) {
    return true;
  }
  return false;
}

export function buildBlockedShowbizKeySet(blockedNames?: string[]): Set<string> {
  const set = new Set<string>();
  if (!Array.isArray(blockedNames)) return set;
  for (const raw of blockedNames) {
    const clean = String(raw || '').trim();
    if (!clean) continue;
    const strippedAt = clean.replace(/^@+/, '').trim();
    const charKey = normalizeCharacterKey(strippedAt);
    const strictKey = normalizeStrictDedupKey(strippedAt);
    const handleKey = normalizeShowbizHandleKey(clean);
    if (charKey) {
      set.add(charKey);
      set.add(charKey.replace(/\s+/g, ''));
    }
    if (strictKey) {
      set.add(strictKey);
      set.add(strictKey.replace(/\s+/g, ''));
    }
    if (handleKey) {
      set.add(handleKey);
    }
  }
  return set;
}

export function isBlockedShowbizContact(
  name: string,
  handle?: string,
  blockedSet?: Set<string>,
): boolean {
  if (!blockedSet || blockedSet.size === 0) return false;
  const cleanName = String(name || '').trim();
  if (cleanName) {
    const charKey = normalizeCharacterKey(cleanName);
    const strictKey = normalizeStrictDedupKey(cleanName);
    if (
      (charKey && (blockedSet.has(charKey) || blockedSet.has(charKey.replace(/\s+/g, '')))) ||
      (strictKey && (blockedSet.has(strictKey) || blockedSet.has(strictKey.replace(/\s+/g, ''))))
    ) {
      return true;
    }
  }
  if (handle) {
    const handleKey = normalizeShowbizHandleKey(handle);
    if (handleKey && blockedSet.has(handleKey)) {
      return true;
    }
  }
  return false;
}

export function addEntriesToBlockedShowbizNames(
  existing: string[] | undefined,
  entries: Array<string | undefined | null>,
): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  const push = (val?: string | null) => {
    const clean = String(val || '').trim().slice(0, 90);
    if (!clean) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push(clean);
  };
  for (const item of existing || []) push(item);
  for (const item of entries) push(item);
  return out.slice(-300);
}

export function removeEntriesFromBlockedShowbizNames(
  existing: string[] | undefined,
  entries: Array<string | undefined | null>,
): string[] {
  if (!Array.isArray(existing) || existing.length === 0) return [];
  const removeKeys = buildBlockedShowbizKeySet(
    entries.filter((x): x is string => typeof x === 'string' && Boolean(x.trim())),
  );
  if (removeKeys.size === 0) return existing;
  return existing.filter((item) => !isBlockedShowbizContact(item, item, removeKeys));
}

export function normalizeShowbizContactName(
  rawName: string,
  allowedRosterKeys?: Set<string>,
  extraWorkTitleKeys?: Set<string>,
): string | null {
  const trimmed = String(rawName || '')
    .replace(/^[\s"'“”‘’*`]+|[\s"'“”‘’*`]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!trimmed || trimmed.length < 2 || trimmed.length > 42) return null;
  if (isShortCodeOrBracketedJunkName(trimmed)) return null;
  if (isNonHumanShowbizEntityName(trimmed)) return null;
  if (isShowbizStrictNonRealPersonName(trimmed, { extraWorkTitleKeys })) return null;
  if (isNonPersonCultivationOrWorldTerm(trimmed)) return null;
  if (isNonPersonBrandObjectSongOrMetaName(trimmed)) return null;

  const strictTrimmedKey = normalizeStrictDedupKey(trimmed);
  if (
    !strictTrimmedKey ||
    SHOWBIZ_DM_EXPLICIT_BLOCKED_KEYS.has(strictTrimmedKey) ||
    SHOWBIZ_DM_EXPLICIT_BLOCKED_HANDLES.has(strictTrimmedKey.replace(/\s+/g, ''))
  ) {
    return null;
  }

  const knownCeleb = lookupKnownCelebrityProfile(trimmed);
  if (knownCeleb?.canonicalName) {
    const celebStrict = normalizeStrictDedupKey(knownCeleb.canonicalName);
    if (celebStrict && SHOWBIZ_DM_EXPLICIT_BLOCKED_KEYS.has(celebStrict)) {
      return null;
    }
    return knownCeleb.canonicalName;
  }

  const sanitized = sanitizeCharacterName(trimmed, allowedRosterKeys);
  if (
    sanitized &&
    !isShortCodeOrBracketedJunkName(sanitized) &&
    !isShowbizStrictNonRealPersonName(sanitized, { extraWorkTitleKeys }) &&
    !isNonPersonCultivationOrWorldTerm(sanitized) &&
    !isNonPersonBrandObjectSongOrMetaName(sanitized) &&
    !isLyricOrExclamationJunkName(sanitized) &&
    !isHardBlacklistedJunkCharacterName(sanitized)
  ) {
    const sanitizedStrict = normalizeStrictDedupKey(sanitized);
    if (
      sanitizedStrict &&
      !SHOWBIZ_DM_EXPLICIT_BLOCKED_KEYS.has(sanitizedStrict) &&
      !SHOWBIZ_DM_EXPLICIT_BLOCKED_HANDLES.has(sanitizedStrict.replace(/\s+/g, ''))
    ) {
      return sanitized;
    }
  }

  // Fallback bảo vệ nghệ danh / tên 2–4 từ hợp lệ trong bối cảnh Showbiz (vẫn phải vượt qua mọi bộ lọc rác)
  if (SHOWBIZ_DISALLOWED_PUNCT_RE.test(trimmed)) return null;
  if (isLyricOrExclamationJunkName(trimmed)) return null;
  if (isChatOrNonPersonDescription(trimmed)) return null;
  if (isHardBlacklistedJunkCharacterName(trimmed)) return null;
  if (!/\p{L}/u.test(trimmed)) return null;
  if (SHOWBIZ_NON_PERSON_LEAD_RE.test(trimmed)) return null;

  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length === 0 || words.length > 4) return null;

  // Cần có ít nhất 1 chữ cái viết hoa để phân biệt tên riêng / nghệ danh với cụm mô tả thường
  if (!/[A-ZÀ-Ỹ]/.test(trimmed)) return null;

  const normKey = normalizeCharacterKey(trimmed);
  if (!normKey || normKey.length < 2) return null;
  if (
    SHOWBIZ_DM_EXPLICIT_BLOCKED_KEYS.has(normKey) ||
    SHOWBIZ_DM_EXPLICIT_BLOCKED_HANDLES.has(normKey.replace(/\s+/g, ''))
  ) {
    return null;
  }

  if (words.length === 1) {
    if (trimmed.length < 3) return null;
    if (SHOWBIZ_SINGLE_WORD_BLOCKLIST.has(normKey)) return null;
    return trimmed;
  }

  return trimmed;
}

function isShortenedTailInKeySet(
  key: string,
  allKnownKeys: Set<string>,
): boolean {
  for (const fullKey of allKnownKeys) {
    if (fullKey !== key && isShortenedTailOfFullNameKey(key, fullKey)) {
      return true;
    }
  }
  return false;
}

function buildThreadCountByContactId(
  dmThreads?: Record<string, ShowbizPhoneMessage[]>,
): Record<string, number> {
  const counts: Record<string, number> = {};
  if (!dmThreads) return counts;
  for (const [id, msgs] of Object.entries(dmThreads)) {
    if (Array.isArray(msgs) && msgs.length > 0) {
      counts[id] = msgs.length;
    }
  }
  return counts;
}

/**
 * Chuyển đổi an toàn `dmThreads` và `groups.memberIds` sau khi gộp/dọn danh bạ
 * để không bao giờ mất lịch sử nhắn tin khi gộp bản sao (VD: "Jennie" -> "Jennie Kim").
 */
export function remapShowbizPhoneContactIds(
  phone: ShowbizPhoneState,
  contacts: ShowbizPhoneContact[],
  mergedIdMap: Record<string, string>,
): ShowbizPhoneState {
  const validIds = new Set(contacts.map((c) => c.id));
  const resolveId = (id: string): string => {
    let cur = id;
    const seen = new Set<string>();
    while (mergedIdMap[cur] && !seen.has(cur)) {
      seen.add(cur);
      cur = mergedIdMap[cur];
    }
    return cur;
  };

  const nextDmThreads: Record<string, ShowbizPhoneMessage[]> = {};
  for (const [rawId, rawMsgs] of Object.entries(phone.dmThreads || {})) {
    const targetId = resolveId(rawId);
    if (!validIds.has(targetId)) continue;
    const incoming = Array.isArray(rawMsgs) ? rawMsgs : [];
    const existing = nextDmThreads[targetId] || [];
    if (!existing.length) {
      nextDmThreads[targetId] = incoming;
    } else if (incoming.length) {
      const byMsgId = new Map<string, ShowbizPhoneMessage>();
      for (const m of [...existing, ...incoming]) {
        byMsgId.set(m.id, m);
      }
      nextDmThreads[targetId] = Array.from(byMsgId.values()).sort(
        (a, b) => (a.createdAt || 0) - (b.createdAt || 0),
      );
    }
  }

  const nextGroups = (phone.groups || []).map((g) => {
    const nextMembers = Array.from(
      new Set(
        (g.memberIds || [])
          .map((id) => resolveId(id))
          .filter((id) => validIds.has(id)),
      ),
    );
    return {
      ...g,
      memberIds: nextMembers,
    };
  });

  return {
    ...phone,
    contacts,
    dmThreads: nextDmThreads,
    groups: nextGroups,
  };
}

/**
 * Kiểm tra tên liên hệ có phải tên rác (mã viết tắt VT/HS/NPC, địa danh/núi sông,
 * cụm cảnh vật/chiêu thức, hoặc tên rút gọn đuôi của nhân vật đã có đủ họ tên) không.
 */
export function isJunkShowbizContactName(
  rawName: string,
  allKnownKeys: Set<string>,
  mcName?: string,
  allowedRosterKeys?: Set<string>,
  rawHandle?: string,
  extraWorkTitleKeys?: Set<string>,
  blockedKeys?: Set<string>,
): boolean {
  const trimmed = String(rawName || '').trim();
  if (!trimmed) return true;
  if (isBlockedShowbizContact(trimmed, rawHandle, blockedKeys)) return true;
  if (isShortCodeOrBracketedJunkName(trimmed)) return true;
  if (isNonHumanShowbizEntityName(trimmed)) return true;
  if (isShowbizStrictNonRealPersonName(trimmed, { extraWorkTitleKeys })) return true;
  if (isNonPersonBrandObjectSongOrMetaName(trimmed)) return true;

  const strictRawKey = normalizeStrictDedupKey(trimmed);
  const handleKey = normalizeShowbizHandleKey(rawHandle);
  if (
    !strictRawKey ||
    SHOWBIZ_DM_EXPLICIT_BLOCKED_KEYS.has(strictRawKey) ||
    SHOWBIZ_DM_EXPLICIT_BLOCKED_HANDLES.has(strictRawKey.replace(/\s+/g, '')) ||
    (handleKey && SHOWBIZ_DM_EXPLICIT_BLOCKED_HANDLES.has(handleKey)) ||
    isJunkShowbizHandleValue(rawHandle, { extraWorkTitleKeys })
  ) {
    return true;
  }

  const cleaned = normalizeShowbizContactName(
    trimmed,
    allowedRosterKeys,
    extraWorkTitleKeys,
  );
  if (!cleaned) return true;
  if (isBlockedShowbizContact(cleaned, rawHandle, blockedKeys)) return true;
  if (isShortCodeOrBracketedJunkName(cleaned)) return true;
  if (isNonHumanShowbizEntityName(cleaned)) return true;
  if (isShowbizStrictNonRealPersonName(cleaned, { extraWorkTitleKeys })) return true;
  if (isNonPersonCultivationOrWorldTerm(cleaned)) return true;
  if (isNonPersonBrandObjectSongOrMetaName(cleaned)) return true;

  const cleanedKey = normalizeCharacterKey(cleaned);
  const cleanedStrictKey = normalizeStrictDedupKey(cleaned);
  if (
    !cleanedKey ||
    cleanedKey.length < 2 ||
    SHOWBIZ_DM_EXPLICIT_BLOCKED_KEYS.has(cleanedStrictKey) ||
    SHOWBIZ_DM_EXPLICIT_BLOCKED_HANDLES.has(cleanedStrictKey.replace(/\s+/g, ''))
  ) {
    return true;
  }

  // Chỉ người thật/nghệ sĩ nổi tiếng đã xác minh mới được miễn heuristic chung — không cho danh sách cũ bypass blacklist rác
  const isVerifiedCelebrity = Boolean(lookupKnownCelebrityProfile(cleaned));
  if (!isVerifiedCelebrity && isHardBlacklistedJunkCharacterName(cleaned)) {
    return true;
  }
  if (mcName && !isGenericMcPlaceholderName(mcName) && isContactNameMc(cleaned, mcName)) {
    return true;
  }

  if (isShortenedTailInKeySet(cleanedKey, allKnownKeys)) return true;
  return false;
}

/**
 * Kiểm tra tác giả bài đăng / bình luận trên Insta Showbiz có phải tài khoản rác
 * (ngày tháng/thứ ngày "Chủ nhật", sân vận động/địa điểm, nhân vật anime/hư cấu "Naruto",
 * từ khóa công cụ/kỹ thuật "colab", "ai studio", tên bài nhạc/tác phẩm, tu tiên/kiếm hiệp) hay không.
 * Luôn bảo toàn tài khoản của Main (`isMc` hoặc khớp `protectedMainKeys`).
 */
export function isJunkShowbizSocialAuthor(
  rawName?: string | null,
  rawHandle?: string | null,
  options?: {
    isMc?: boolean;
    protectedMainKeys?: Set<string>;
    extraWorkTitleKeys?: Set<string>;
    allowMediaOrFanAccount?: boolean;
  },
): boolean {
  if (options?.isMc) return false;
  const trimmed = String(rawName || '').trim();
  if (!trimmed) return true;

  const strict = normalizeStrictDedupKey(trimmed);
  const compact = strict.replace(/\s+/g, '');
  if (
    options?.protectedMainKeys &&
    strict &&
    (options.protectedMainKeys.has(strict) ||
      options.protectedMainKeys.has(compact))
  ) {
    return false;
  }

  if (
    SHOWBIZ_DM_EXPLICIT_BLOCKED_KEYS.has(strict) ||
    SHOWBIZ_DM_EXPLICIT_BLOCKED_HANDLES.has(compact)
  ) {
    return true;
  }
  if (isShortCodeOrBracketedJunkName(trimmed)) return true;
  if (
    isShowbizStrictNonRealPersonName(trimmed, {
      protectedKeys: options?.protectedMainKeys,
      extraWorkTitleKeys: options?.extraWorkTitleKeys,
      allowMediaOrFanAccount: options?.allowMediaOrFanAccount,
    })
  ) {
    return true;
  }
  if (
    isJunkShowbizHandleValue(rawHandle, {
      protectedKeys: options?.protectedMainKeys,
      extraWorkTitleKeys: options?.extraWorkTitleKeys,
    })
  ) {
    return true;
  }
  return false;
}

const SHOWBIZ_MEDIA_OR_FAN_POST_TYPES = new Set<string>([
  'media',
  'gossip',
  'paparazzi',
  'fanpage',
  'brand',
]);

const SHOWBIZ_MEDIA_OR_FAN_COMMENT_GROUPS = new Set<string>([
  'fan',
  'netizen',
  'media',
  'paparazzi',
  'brand',
]);

/**
 * Dọn sạch bài đăng và bình luận rác trên feed Insta Showbiz (kể cả rác cũ lưu sẵn trong save),
 * nhưng luôn bảo toàn tuyệt đối bài đăng & bình luận của Main (thẻ Main / tên hiển thị / @tag).
 */
export function cleanJunkShowbizPosts(
  posts: ShowbizPhonePost[],
  options?: {
    protectedMainKeys?: Set<string>;
    extraWorkTitleKeys?: Set<string>;
  },
): {
  posts: ShowbizPhonePost[];
  removedPostsCount: number;
  removedCommentsCount: number;
  removedNames: string[];
} {
  const list = Array.isArray(posts) ? posts : [];
  if (!list.length) {
    return {
      posts: [],
      removedPostsCount: 0,
      removedCommentsCount: 0,
      removedNames: [],
    };
  }

  const keptPosts: ShowbizPhonePost[] = [];
  let removedPostsCount = 0;
  let removedCommentsCount = 0;
  const removedNames: string[] = [];

  for (const post of list) {
    if (!post) continue;
    const isMcPost = Boolean(post.isMc || post.authorId === 'mc');
    if (!isMcPost) {
      const allowMediaOrFan = SHOWBIZ_MEDIA_OR_FAN_POST_TYPES.has(
        String(post.authorType || '').toLowerCase(),
      );
      if (
        isJunkShowbizSocialAuthor(post.authorName, post.authorHandle, {
          isMc: false,
          protectedMainKeys: options?.protectedMainKeys,
          extraWorkTitleKeys: options?.extraWorkTitleKeys,
          allowMediaOrFanAccount: allowMediaOrFan,
        })
      ) {
        removedPostsCount += 1;
        if (post.authorName) removedNames.push(post.authorName);
        continue;
      }
    }

    const origComments = Array.isArray(post.comments) ? post.comments : [];
    let commentsChanged = false;
    const cleanComments: ShowbizPhoneComment[] = [];

    for (const cm of origComments) {
      if (!cm) continue;
      const isMcComment = Boolean(cm.isMc || cm.authorId === 'mc');
      if (!isMcComment) {
        const allowMediaOrFan = SHOWBIZ_MEDIA_OR_FAN_COMMENT_GROUPS.has(
          String(cm.authorGroup || '').toLowerCase(),
        );
        if (
          isJunkShowbizSocialAuthor(cm.authorName, cm.authorHandle, {
            isMc: false,
            protectedMainKeys: options?.protectedMainKeys,
            extraWorkTitleKeys: options?.extraWorkTitleKeys,
            allowMediaOrFanAccount: allowMediaOrFan,
          })
        ) {
          removedCommentsCount += 1;
          commentsChanged = true;
          if (cm.authorName) removedNames.push(cm.authorName);
          continue;
        }
      }
      cleanComments.push(cm);
    }

    keptPosts.push(
      commentsChanged ? { ...post, comments: cleanComments } : post,
    );
  }

  return {
    posts: keptPosts,
    removedPostsCount,
    removedCommentsCount,
    removedNames,
  };
}

/**
 * Lọc tên rác thực sự và gộp các bản sao trùng danh tính trong danh bạ Điện thoại Showbiz.
 * Bảo toàn tên 2 từ / nghệ danh hợp lệ (VD: "Jennie Kim", "Đen Vâu", "G-Dragon") và trả về
 * `mergedIdMap` để chuyển tiếp lịch sử DM/nhóm mượt mà.
 */
export function cleanJunkShowbizContacts(
  contacts: ShowbizPhoneContact[],
  mcName?: string,
  options?: {
    allowedRosterKeys?: Set<string>;
    threadCountById?: Record<string, number>;
    extraWorkTitleKeys?: Set<string>;
    blockedKeys?: Set<string>;
  },
): {
  contacts: ShowbizPhoneContact[];
  removedCount: number;
  removedNames: string[];
  mergedIdMap: Record<string, string>;
} {
  const list = Array.isArray(contacts) ? contacts : [];
  if (!list.length) {
    return { contacts: [], removedCount: 0, removedNames: [], mergedIdMap: {} };
  }

  const allowedRosterKeys = options?.allowedRosterKeys;
  const threadCountById = options?.threadCountById || {};
  const extraWorkTitleKeys = options?.extraWorkTitleKeys;
  const blockedKeys = options?.blockedKeys;

  // Bước 1: Thu thập trước toàn bộ khóa đầy đủ (2+ từ, không rác) để bắt tên rút gọn đuôi
  const fullNameKeys = new Set<string>();
  const mcClean =
    mcName && !isGenericMcPlaceholderName(mcName)
      ? normalizeShowbizContactName(mcName, allowedRosterKeys, extraWorkTitleKeys) ||
        mcName.trim()
      : '';
  if (mcClean) {
    const mcKey = normalizeCharacterKey(mcClean);
    if (mcKey) fullNameKeys.add(mcKey);
  }
  for (const c of list) {
    if (isShortCodeOrBracketedJunkName(c.name)) continue;
    const clean = normalizeShowbizContactName(
      c.name,
      allowedRosterKeys,
      extraWorkTitleKeys,
    );
    if (!clean || isNonPersonCultivationOrWorldTerm(clean)) continue;
    const key = normalizeCharacterKey(clean);
    if (key && key.split(' ').length >= 2) {
      fullNameKeys.add(key);
    }
  }

  // Sắp xếp ưu tiên tên đầy đủ dài hơn, có lịch sử DM, và liên hệ đã có avatar/hồ sơ trước
  const ordered = [...list].sort((a, b) => {
    const aw = normalizeCharacterKey(a.name).split(' ').length;
    const bw = normalizeCharacterKey(b.name).split(' ').length;
    if (aw !== bw) return bw - aw;
    const aMsgs = threadCountById[a.id] || 0;
    const bMsgs = threadCountById[b.id] || 0;
    if (aMsgs !== bMsgs) return bMsgs - aMsgs;
    const aRich = (a.avatarData ? 2 : 0) + (a.role ? 1 : 0) + (a.bio ? 1 : 0);
    const bRich = (b.avatarData ? 2 : 0) + (b.role ? 1 : 0) + (b.bio ? 1 : 0);
    return bRich - aRich;
  });

  const kept: ShowbizPhoneContact[] = [];
  const removedNames: string[] = [];
  const mergedIdMap: Record<string, string> = {};

  for (const item of ordered) {
    if (
      /nhân\s*vật\s*trong\s*ký\s*ức/i.test(
        `${item.role || ''} ${item.relation || ''}`,
      )
    ) {
      removedNames.push(item.name);
      continue;
    }
    if (isBlockedShowbizContact(item.name, item.handle, blockedKeys)) {
      removedNames.push(item.name);
      continue;
    }

    const isIncomingExternalChannel =
      item.contactChannel === 'fan' ||
      item.contactChannel === 'stranger' ||
      item.contactChannel === 'page';

    if (isIncomingExternalChannel) {
      const trimmedExt = String(item.name || '').trim();
      const strictExt = normalizeStrictDedupKey(trimmedExt);
      const matchesMc =
        Boolean(mcName && !isGenericMcPlaceholderName(mcName)) &&
        isContactNameMc(trimmedExt, mcName!);
      if (
        !trimmedExt ||
        matchesMc ||
        SHOWBIZ_DM_EXPLICIT_BLOCKED_KEYS.has(strictExt) ||
        SHOWBIZ_DM_EXPLICIT_BLOCKED_HANDLES.has(strictExt.replace(/\s+/g, '')) ||
        isShortCodeOrBracketedJunkName(trimmedExt) ||
        isNonHumanShowbizEntityName(trimmedExt) ||
        isShowbizStrictNonRealPersonName(trimmedExt, {
          extraWorkTitleKeys,
          allowMediaOrFanAccount: true,
        }) ||
        isJunkShowbizHandleValue(item.handle, { extraWorkTitleKeys }) ||
        isNonPersonCultivationOrWorldTerm(trimmedExt)
      ) {
        removedNames.push(item.name);
        continue;
      }
    } else if (
      isJunkShowbizContactName(
        item.name,
        fullNameKeys,
        mcName,
        allowedRosterKeys,
        item.handle,
        extraWorkTitleKeys,
        blockedKeys,
      )
    ) {
      removedNames.push(item.name);
      continue;
    }
    const cleanName = isIncomingExternalChannel
      ? String(item.name || '').trim()
      : normalizeShowbizContactName(
          item.name,
          allowedRosterKeys,
          extraWorkTitleKeys,
        ) || item.name.trim();
    const key = normalizeCharacterKey(cleanName);
    const existingIdx = kept.findIndex((k) => {
      const kKey = normalizeCharacterKey(k.name);
      return (
        kKey === key ||
        areIdentityKeysShadowMatch(new Set([kKey]), new Set([key]))
      );
    });
    if (existingIdx >= 0) {
      const prev = kept[existingIdx];
      const prevKey = normalizeCharacterKey(prev.name);
      const prevWords = prevKey.split(' ').filter(Boolean).length;
      const itemWords = key.split(' ').filter(Boolean).length;
      const bestName = itemWords > prevWords ? cleanName : prev.name;
      const prevMsgs = threadCountById[prev.id] || 0;
      const itemMsgs = threadCountById[item.id] || 0;
      const keepItemId = itemMsgs > prevMsgs;
      const survivorId = keepItemId ? item.id : prev.id;
      const droppedId = keepItemId ? prev.id : item.id;
      mergedIdMap[droppedId] = survivorId;
      const combinedUnread = Math.min(
        99,
        (prev.unreadCount || 0) + (item.unreadCount || 0),
      );

      kept[existingIdx] = {
        ...prev,
        id: survivorId,
        name: bestName,
        handle:
          itemWords > prevWords
            ? makeShowbizHandle(bestName, existingIdx + 1)
            : prev.handle || item.handle || makeShowbizHandle(bestName, existingIdx + 1),
        role: prev.role || item.role || '',
        bio: prev.bio || item.bio || '',
        relation: prev.relation || item.relation || '',
        avatarData: prev.avatarData || item.avatarData || '',
        contactChannel: prev.contactChannel || item.contactChannel,
        unreadCount: combinedUnread > 0 ? combinedUnread : undefined,
        verified: Boolean(prev.verified || item.verified),
        followers:
          typeof prev.followers === 'number' && prev.followers > 0
            ? prev.followers
            : item.followers,
        followerDelta:
          prev.followerDelta !== undefined ? prev.followerDelta : item.followerDelta,
        followerEventReason:
          prev.followerEventReason || item.followerEventReason,
        followerUpdatedAt:
          Math.max(prev.followerUpdatedAt || 0, item.followerUpdatedAt || 0) ||
          undefined,
        appliedFollowerEventIds: Array.from(
          new Set([
            ...(prev.appliedFollowerEventIds || []),
            ...(item.appliedFollowerEventIds || []),
          ]),
        ).slice(-30),
        lastActiveAt:
          Math.max(prev.lastActiveAt || 0, item.lastActiveAt || 0) || undefined,
      };
      removedNames.push(item.name);
      continue;
    }
    kept.push({
      ...item,
      name: cleanName,
      handle: item.handle?.trim() || makeShowbizHandle(cleanName, kept.length + 1),
    });
  }

  return {
    contacts: kept,
    removedCount: Math.max(0, list.length - kept.length),
    removedNames,
    mergedIdMap,
  };
}

// Danh sách bổ sung số lượng follower thực tế ngoài đời cho các ngôi sao quốc tế, K-pop & V-biz
const SUPPLEMENTARY_REAL_CELEBRITY_FOLLOWERS: Record<string, number> = {
  beyonce: 316_000_000,
  'lady gaga': 58_200_000,
  'bruno mars': 38_500_000,
  shakira: 91_200_000,
  'cristiano ronaldo': 650_000_000,
  ronaldo: 650_000_000,
  'lionel messi': 505_000_000,
  messi: 505_000_000,
  neymar: 228_000_000,
  'tom holland': 64_200_000,
  'margot robbie': 29_500_000,
  'scarlett johansson': 18_200_000,
  'emma watson': 74_500_000,
  'anne hathaway': 35_800_000,
  'gal gadot': 108_000_000,
  'dwayne johnson': 395_000_000,
  'chris hemsworth': 58_600_000,
  'robert downey jr': 57_200_000,
  'johnny depp': 28_900_000,
  'angelina jolie': 15_600_000,
  'kaia gerber': 9_900_000,
  'emily ratajkowski': 29_600_000,
  'irina shayk': 23_600_000,
  'adriana lima': 17_500_000,
  'barbara palvin': 20_500_000,
  'olivia rodrigo': 38_600_000,
  'miley cyrus': 213_000_000,
  'katy perry': 205_000_000,
  'nicki minaj': 227_000_000,
  'cardi b': 164_000_000,
  'doja cat': 24_100_000,
  'post malone': 27_400_000,
  'kendrick lamar': 18_700_000,
  eminem: 44_800_000,
  'snoop dogg': 88_600_000,
  'pharrell williams': 15_100_000,
  'calvin harris': 11_400_000,
  'martin garrix': 15_600_000,
  diplo: 5_900_000,
  'steve aoki': 11_500_000,
  marshmello: 29_700_000,
  'alan walker': 10_200_000,
  zedd: 5_900_000,
  'david guetta': 10_100_000,
  'elon musk': 215_000_000,
  'mark zuckerberg': 15_400_000,
  'jeff bezos': 4_300_000,
  jimin: 53_500_000,
  'park jimin': 53_500_000,
  suga: 49_400_000,
  'j-hope': 49_800_000,
  jin: 50_100_000,
  rm: 46_800_000,
  'cha eunwoo': 47_400_000,
  'cha eun-woo': 47_400_000,
  'song hye kyo': 17_900_000,
  'bae suzy': 20_200_000,
  suzy: 20_200_000,
  'han so hee': 17_600_000,
  'go youn jung': 8_900_000,
  'lee min ho': 35_100_000,
  'ji chang wook': 27_700_000,
  'park seo joon': 25_800_000,
  'son ye jin': 8_500_000,
  winter: 13_800_000,
  ningning: 10_200_000,
  giselle: 9_800_000,
  hanni: 8_200_000,
  minji: 7_900_000,
  'son tung m-tp': 7_900_000,
  'son tung mtp': 7_900_000,
  'son tung': 7_900_000,
  hieuthuhai: 2_600_000,
  mono: 1_200_000,
  'my tam': 4_800_000,
  'chi pu': 5_900_000,
  'tran thanh': 6_200_000,
  'ho ngoc ha': 4_400_000,
  'ninh duong lan ngoc': 6_100_000,
  'thuy tien': 2_800_000,
  'den vau': 2_400_000,
  binz: 1_800_000,
  soobin: 1_700_000,
  tlinh: 1_400_000,
  'wren evans': 680_000,
  'hoa minzy': 3_500_000,
  'toc tien': 2_600_000,
  isaac: 1_900_000,
  'noo phuoc thinh': 2_500_000,
  'dong nhi': 3_200_000,
  'minh hang': 2_800_000,
  'tang thanh ha': 1_900_000,
  'ngoc trinh': 5_600_000,
  'ky duyen': 1_800_000,
};

const SHOWBIZ_ORDINARY_OR_ANON_ACCOUNT_RE =
  /\b(tài khoản thường|người dùng thường|tài khoản phụ|nick ảo|nick clone|clone|ẩn danh|vô danh|page vô danh|page ẩn danh|page rác|page hóng|page tin đồn|hội hóng|cư dân mạng|netizen|người qua đường|qua đường|quần chúng|mob|người nền|người lạ|không xác định|chưa rõ|fan ẩn danh|anti[\s-]?fan|tài khoản lạ|paparazzi ẩn danh|trạm hóng)\b/i;

const SHOWBIZ_CELEBRITY_VERIFIED_ROLE_RE =
  /\b(người nổi tiếng|ngôi sao|siêu sao|minh tinh|nghệ sĩ|ca sĩ|nhạc sĩ|diễn viên|ảnh đế|ảnh hậu|tài tử|người mẫu|siêu mẫu|model|rapper|dj|doanh nhân|chủ tịch|ceo|tổng tài|tỷ phú|nhà sáng lập|founder|idol|thần tượng|celeb|celebrity|influencer|kol|biểu tượng thời trang|ngôi sao truyền hình|ngôi sao mạng xã hội|nhà sản xuất|producer|đạo diễn|biên kịch|nhà thiết kế|designer|vũ công|hoa hậu|á hậu|quản lý|blackpink|hollywood|star|artist|actor|actress|singer|supermodel|entrepreneur|billionaire)\b/i;

const SHOWBIZ_SUPERSTAR_TIER_RE =
  /\b(ảnh đế|ảnh hậu|siêu sao|tỷ phú|billionaire|biểu tượng|ngôi sao hàng đầu|hạng a|a-list|minh tinh quốc tế|hollywood|global)\b/i;

const SHOWBIZ_MAJOR_STAR_TIER_RE =
  /\b(ca sĩ|diễn viên|siêu mẫu|rapper|idol|thần tượng|ngôi sao|minh tinh|nghệ sĩ|hoa hậu|celebrity|singer|actor|actress|supermodel)\b/i;

const SHOWBIZ_MAJOR_POSITIVE_EVENT_RE =
  /(đoạt giải|chiến thắng|giành giải|oscar|grammy|cannes|billboard|no\.?\s*1|top\s*1|hạng\s*1|quán quân|comeback|ra mắt album|mv mới|bùng nổ|gây sốt|phá kỷ lục|cháy vé|sold\s*out|đại sứ toàn cầu|đại sứ thương hiệu|met gala|tuần lễ thời trang|fashion week|bìa tạp chí|vogue|siêu phẩm|phòng vé|doanh thu khủng|hợp tác chấn động|song ca|viral|hot search|lên xu hướng|triệu view|từ thiện|quyên góp|đám cưới|cầu hôn|thảm đỏ|tỏa sáng|khen ngợi hết lời|cơn sốt|kỷ lục mới|ký hợp đồng lớn)/i;

const SHOWBIZ_MAJOR_NEGATIVE_EVENT_RE =
  /(scandal|bê bối|tẩy chay|phong sát|hủy hợp đồng|cắt hợp đồng|mất đại sứ|phốt lớn|bóc phốt|vạ miệng|phát ngôn gây tranh cãi|ngoại tình|phản bội|lừa đảo|bị kiện|cảnh sát|bị bắt|đánh nhau|hành hung|đạo nhái|hát nhép|sụp đổ hình tượng|xin lỗi công khai|hứng gạch đá|làn sóng chỉ trích|quay lưng|tụt hạng|flop|lộ clip|rò rỉ ảnh nhạy cảm|bị chỉ trích dữ dội|khủng hoảng truyền thông|tranh cãi dữ dội)/i;

/**
 * Từ khóa tu tiên / kiếm hiệp / huyền huyễn / Kho đồ Phong Vật Chí:
 * TUYỆT ĐỐI không để lọt vào ngữ cảnh, bài đăng, DM hay tích xanh của "Điện thoại Showbiz" (hiện đại).
 */
const SHOWBIZ_CULTIVATION_OR_WUXIA_ROLE_RE =
  /\b(tu\s*tiên|tu\s*sĩ|tu\s*chân|tiên\s*hiệp|kiếm\s*hiệp|kiếm\s*tiên|kiếm\s*tu|ma\s*tu|đạo\s*hữu|tông\s*chủ|chưởng\s*môn|trưởng\s*lão|sư\s*tôn|đệ\s*tử\s*(?:nội|ngoại|chân\s*truyền)|võ\s*lâm|giang\s*hồ|tông\s*môn|cảnh\s*giới|linh\s*khí|đan\s*dược|pháp\s*bảo|luyện\s*khí|trúc\s*cơ|kim\s*đan|nguyên\s*anh|hóa\s*thần|độ\s*kiếp|phong\s*vật\s*chí|cultivation)\b/i;

const SHOWBIZ_CULTIVATION_SENTENCE_LEAK_RE =
  /(?:tu\s*tiên|tiên\s*hiệp|kiếm\s*hiệp|tu\s*chân|huyền\s*huyễn|cảnh\s*giới|tu\s*vi|đột\s*phá\s*cảnh\s*giới|linh\s*khí|linh\s*lực|chân\s*khí|nội\s*công|kinh\s*mạch|đan\s*điền|đan\s*dược|linh\s*thạch|pháp\s*bảo|linh\s*khí\s*hội\s*tụ|độ\s*kiếp|lôi\s*kiếp|luyện\s*khí\s*(?:kỳ|tầng)?|trúc\s*cơ\s*(?:kỳ|tầng)?|kim\s*đan\s*(?:kỳ|tầng)?|nguyên\s*anh\s*(?:kỳ|tầng)?|hóa\s*thần\s*(?:kỳ|tầng)?|luyện\s*hư|hợp\s*thể\s*kỳ|đại\s*thừa\s*kỳ|phi\s*thăng|bế\s*quan|tông\s*môn|sơn\s*môn|võ\s*lâm|giang\s*hồ|bí\s*kíp|kiếm\s*ý|kiếm\s*khí|trận\s*pháp|linh\s*thú|tiên\s*giới|ma\s*đạo|phong\s*vật\s*chí|kho\s*đồ\s*phong\s*vật\s*chí|cultivation)/i;

const SHOWBIZ_CULTIVATION_PHRASE_STRIP_RE =
  /(?:kho\s*đồ\s*phong\s*vật\s*chí|phong\s*vật\s*chí|cảnh\s*giới\s*tu\s*luyện|cảnh\s*giới|tu\s*tiên|tiên\s*hiệp|kiếm\s*hiệp|linh\s*khí|đan\s*dược|pháp\s*bảo|độ\s*kiếp|luyện\s*khí|trúc\s*cơ|kim\s*đan|nguyên\s*anh|hóa\s*thần|tông\s*môn|võ\s*lâm|giang\s*hồ|tu\s*vi|chân\s*khí|nội\s*công|linh\s*thạch|bí\s*kíp|bế\s*quan|đạo\s*hữu|sư\s*tôn|chưởng\s*môn|tông\s*chủ|trưởng\s*lão|cultivation)/gi;

/**
 * Lọc sạch mọi chi tiết tu tiên / kiếm hiệp / cảnh giới / Kho đồ Phong Vật Chí
 * trước khi đưa ngữ cảnh vào Điện thoại Showbiz để giữ 100% mạch đời thường & giải trí hiện đại.
 */
export function sanitizeModernShowbizContextText(
  raw: string,
  maxLen?: number,
): string {
  const input = String(raw || '').trim();
  if (!input) return '';

  // Tách theo dòng / câu để loại bỏ trọn vẹn câu nhiễm tu tiên/kiếm hiệp/Phong Vật Chí
  const lines = input.split(/\n+/);
  const keptLines: string[] = [];

  for (const line of lines) {
    const trimmedLine = line.trim();
    if (!trimmedLine) continue;

    if (!SHOWBIZ_CULTIVATION_SENTENCE_LEAK_RE.test(trimmedLine)) {
      keptLines.push(trimmedLine);
      continue;
    }

    const sentences = trimmedLine
      .split(/(?<=[.!?…;])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const cleanSentences = sentences.filter(
      (s) => !SHOWBIZ_CULTIVATION_SENTENCE_LEAK_RE.test(s),
    );

    if (cleanSentences.length > 0) {
      keptLines.push(cleanSentences.join(' '));
    }
  }

  let result = keptLines
    .join('\n')
    .replace(SHOWBIZ_CULTIVATION_PHRASE_STRIP_RE, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (typeof maxLen === 'number' && maxLen > 0 && result.length > maxLen) {
    result = result.slice(0, maxLen).trim();
  }

  return result;
}

function hashStableString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function lookupRealWorldCelebrityFollowers(
  name: string,
): { followers: number; isRealCeleb: boolean; canonicalName: string } | null {
  const clean = String(name || '').trim();
  if (!clean) return null;
  const known = lookupKnownCelebrityProfile(clean);
  if (known && typeof known.realFollowers === 'number' && known.realFollowers > 0) {
    return {
      followers: known.realFollowers,
      isRealCeleb: true,
      canonicalName: known.canonicalName,
    };
  }
  const key = normalizeCharacterKey(clean);
  if (!key) return null;
  const supp = SUPPLEMENTARY_REAL_CELEBRITY_FOLLOWERS[key];
  if (typeof supp === 'number' && supp > 0) {
    return {
      followers: supp,
      isRealCeleb: true,
      canonicalName: clean,
    };
  }
  return null;
}

export interface ShowbizBluecheckInput {
  name: string;
  role?: string;
  bio?: string;
  handle?: string;
  authorType?: ShowbizAccountType;
  isMc?: boolean;
  inPortraitBank?: boolean;
  portrait?: CharacterPortrait | null;
}

/**
 * Quy tắc gắn dấu tích xanh (Bluecheck):
 * - Tự động bật cho ngôi sao thực tế (danh sách ngôi sao), nhân vật có vai trò nổi tiếng
 *   (người nổi tiếng, nghệ sĩ, diễn viên, người mẫu, rapper, DJ, doanh nhân/người nổi tiếng),
 *   hoặc hồ sơ có trong Portrait Bank (trừ mob/tài khoản thường).
 * - Tài khoản thường, cư dân mạng, page vô danh / ẩn danh / gossip / fanpage KHÔNG có tích xanh.
 */
export function resolveShowbizBluecheck(input: ShowbizBluecheckInput): boolean {
  const name = String(input.name || '').trim();
  const role = String(input.role || '').trim();
  const bio = String(input.bio || '').trim();
  const handle = String(input.handle || '').trim();

  // 1. Ngôi sao có thật trong danh sách ngôi sao luôn có bluecheck
  if (lookupKnownCelebrityProfile(name) || lookupRealWorldCelebrityFollowers(name)) {
    return true;
  }

  const combinedMeta = `${name} ${role} ${bio} ${handle}`.trim();

  // 1b. Tách bạch ngữ cảnh hiện đại: vai trò thuần tu tiên / kiếm hiệp / cổ trang không nhận tích xanh MXH Showbiz
  if (
    !input.isMc &&
    SHOWBIZ_CULTIVATION_OR_WUXIA_ROLE_RE.test(`${name} ${role} ${bio}`) &&
    !SHOWBIZ_CELEBRITY_VERIFIED_ROLE_RE.test(role)
  ) {
    return false;
  }

  // 2. Loại trừ tài khoản thường / page vô danh / gossip / fanpage / paparazzi ẩn danh
  if (
    input.authorType === 'gossip' ||
    input.authorType === 'fanpage' ||
    input.authorType === 'paparazzi'
  ) {
    return false;
  }

  if (
    input.portrait &&
    resolvePortraitRoleTier(input.portrait).tier === 'mob'
  ) {
    return false;
  }

  if (
    !input.isMc &&
    SHOWBIZ_ORDINARY_OR_ANON_ACCOUNT_RE.test(combinedMeta) &&
    !SHOWBIZ_CELEBRITY_VERIFIED_ROLE_RE.test(role)
  ) {
    return false;
  }

  if (input.authorType === 'user' && !input.isMc) {
    return SHOWBIZ_CELEBRITY_VERIFIED_ROLE_RE.test(`${role} ${bio}`);
  }

  // 3. Tự động bật cho vai trò nổi tiếng hoặc hồ sơ trong Portrait Bank
  if (SHOWBIZ_CELEBRITY_VERIFIED_ROLE_RE.test(`${role} ${bio}`)) {
    return true;
  }

  if (input.inPortraitBank || Boolean(input.portrait)) {
    return !SHOWBIZ_ORDINARY_OR_ANON_ACCOUNT_RE.test(combinedMeta);
  }

  if (input.authorType === 'celebrity' || input.authorType === 'artist') {
    return true;
  }

  if (input.authorType === 'brand') {
    return !SHOWBIZ_ORDINARY_OR_ANON_ACCOUNT_RE.test(combinedMeta);
  }

  if (input.authorType === 'media') {
    // Chỉ báo chí/tạp chí chính thống có tên rõ ràng, không bật cho page vô danh/hóng tin đồn
    return (
      !SHOWBIZ_ORDINARY_OR_ANON_ACCOUNT_RE.test(combinedMeta) &&
      !/\b(hóng|drama|scandal|tin đồn|gossip|bóc phốt|trạm tin)\b/i.test(
        combinedMeta,
      )
    );
  }

  if (input.isMc) {
    return !SHOWBIZ_ORDINARY_OR_ANON_ACCOUNT_RE.test(combinedMeta);
  }

  return false;
}

/**
 * Ước lượng số follower nền cho liên hệ:
 * - Ưu tiên số liệu thật ngoài đời cho người nổi tiếng.
 * - Nếu là nhân vật nổi tiếng/Portrait Bank hư cấu có tích xanh: tạo con số ổn định theo hạng vai trò.
 * - Tài khoản thường/page vô danh không gắn số follower ngôi sao.
 */
export function resolveBaselineFollowersForContact(input: {
  name: string;
  role?: string;
  bio?: string;
  verified: boolean;
  inPortraitBank?: boolean;
}): number | undefined {
  const real = lookupRealWorldCelebrityFollowers(input.name);
  if (real) return real.followers;
  if (!input.verified) return undefined;

  const roleText = `${input.role || ''} ${input.bio || ''}`.trim();
  const h = hashStableString(normalizeCharacterKey(input.name) || input.name);
  const ratio = (h % 1000) / 1000;

  if (SHOWBIZ_SUPERSTAR_TIER_RE.test(roleText)) {
    const raw = 8_200_000 + ratio * 33_800_000;
    return Math.round(raw / 100_000) * 100_000;
  }
  if (SHOWBIZ_MAJOR_STAR_TIER_RE.test(roleText)) {
    const raw = 1_400_000 + ratio * 12_600_000;
    return Math.round(raw / 50_000) * 50_000;
  }
  if (SHOWBIZ_CELEBRITY_VERIFIED_ROLE_RE.test(roleText)) {
    const raw = 380_000 + ratio * 4_200_000;
    return Math.round(raw / 10_000) * 10_000;
  }
  if (input.inPortraitBank) {
    const raw = 160_000 + ratio * 840_000;
    return Math.round(raw / 5_000) * 5_000;
  }
  return undefined;
}

const SHOWBIZ_BUSY_SCHEDULE_ROLE_RE =
  /(?:^|[\s/|,.;:()\-–—•])(người nổi tiếng|ngôi sao|siêu sao|minh tinh|nghệ sĩ|ca sĩ|nhạc sĩ|diễn viên|ảnh đế|ảnh hậu|tài tử|người mẫu|siêu mẫu|model|rapper|dj|idol|thần tượng|celeb|celebrity|influencer|kol|quản lý|manager|đạo diễn|biên kịch|nhà sản xuất|producer|stylist|mc|phóng viên|paparazzi|biên tập|truyền thông|chủ tịch|ceo|tổng tài|hoa hậu|á hậu|vũ công|nhà thiết kế|designer|singer|actor|actress|artist|supermodel)(?=$|[\s/|,.;:()\-–—•])/i;

const SHOWBIZ_BUSY_ACTIVITY_CUE_RE =
  /(lịch\s*trình|chạy\s*show|quay\s*phim|phim\s*trường|studio|phòng\s*thu|concert|biểu\s*diễn|thảm\s*đỏ|sự\s*kiện|gala|chụp\s*hình|tạp\s*chí|livestream|comeback|debut|hậu\s*trường|tập\s*nhảy|họp\s*báo|fashion\s*week|tuần\s*lễ\s*thời\s*trang|nhãn\s*hàng)/i;

const SHOWBIZ_NIGHT_OWL_ROLE_RE =
  /(?:^|[\s/|,.;:()\-–—•])(dj|rapper|producer|nhà sản xuất|nhạc sĩ|stylist|biên kịch|đạo diễn|paparazzi)(?=$|[\s/|,.;:()\-–—•])/i;

const SHOWBIZ_INDUSTRY_OFFICE_ROLE_RE =
  /(?:^|[\s/|,.;:()\-–—•])(quản lý|manager|chủ tịch|ceo|tổng tài|phóng viên|biên tập|truyền thông|nhà thiết kế|designer)(?=$|[\s/|,.;:()\-–—•])/i;

const SHOWBIZ_EXPLICIT_OFFLINE_STATE_RE =
  /(đang\s*ngủ|ngủ\s*say|đi\s*ngủ|tắt\s*máy|chế\s*độ\s*máy\s*bay|mất\s*liên\s*lạc|bất\s*tỉnh|ngất|hôn\s*mê|mất\s*tích)/i;

const SHOWBIZ_EXPLICIT_ONLINE_STATE_RE =
  /(lướt\s*điện\s*thoại|nhắn\s*tin|cầm\s*điện\s*thoại|livestream|nghỉ\s*giải\s*lao|chờ\s*quay|phòng\s*chờ|hậu\s*trường|online|đang\s*rảnh)/i;

export type ShowbizStoryConditionKind =
  | 'normal'
  | 'with_mc'
  | 'hospitalized_or_injured'
  | 'unreachable'
  | 'busy_schedule'
  | 'crisis_or_tension';

export interface ShowbizContactStoryCondition {
  kind: ShowbizStoryConditionKind;
  badgeLabel: string;
  detail: string;
  cannotReplyDirectly: boolean;
  delayedReply: boolean;
  allowProxyReply: boolean;
  evidenceSnippet: string;
}

const SHOWBIZ_STORY_CRITICAL_MEDICAL_RE =
  /(nhập\s*viện|cấp\s*cứu|phòng\s*cấp\s*cứu|phẫu\s*thuật|phòng\s*mổ|hôn\s*mê|bất\s*tỉnh|ngất\s*xỉu|bị\s*thương\s*nặng|chấn\s*thương\s*nặng|tai\s*nạn\s*(?:xe|giao\s*thông|nặng|nghiêm\s*trọng)|nằm\s*hồi\s*sức|\bicu\b|mất\s*máu\s*nhiều|gãy\s*xương|nguy\s*kịch|đang\s*mổ|vào\s*viện\s*gấp)/i;

const SHOWBIZ_STORY_MILD_MEDICAL_RE =
  /(đang\s*nằm\s*viện|ở\s*bệnh\s*viện|trong\s*bệnh\s*viện|đang\s*ở\s*viện|truyền\s*nước|bị\s*thương|chấn\s*thương|băng\s*bó|tai\s*nạn|sốt\s*cao|suy\s*nhược|ngã\s*sân\s*khấu|bong\s*gân|nhập\s*viện\s*theo\s*dõi)/i;

const SHOWBIZ_STORY_UNREACHABLE_RE =
  /(mất\s*liên\s*lạc|tắt\s*máy|tắt\s*nguồn|hết\s*pin|mất\s*điện\s*thoại|hỏng\s*điện\s*thoại|vỡ\s*điện\s*thoại|bị\s*tịch\s*thu\s*điện\s*thoại|không\s*bắt\s*máy|không\s*liên\s*lạc\s*được|mất\s*tích|bị\s*bắt\s*cóc|bị\s*giam|bị\s*tạm\s*giữ|cắt\s*liên\s*lạc|chặn\s*số|block\s*số|đang\s*trên\s*máy\s*bay|chế\s*độ\s*máy\s*bay|không\s*có\s*sóng|thuê\s*bao\s*không\s*liên\s*lạc|đang\s*bị\s*cách\s*ly)/i;

const SHOWBIZ_STORY_BUSY_SCHEDULE_RE =
  /(đang\s*quay\s*phim|đang\s*ghi\s*hình|trên\s*trường\s*quay|đang\s*biểu\s*diễn|đang\s*trên\s*sân\s*khấu|đang\s*diễn|tổng\s*duyệt|đang\s*thu\s*âm|trong\s*phòng\s*thu|đang\s*họp\s*kín|đang\s*họp|họp\s*báo|đang\s*chụp\s*hình|chụp\s*tạp\s*chí|chạy\s*lịch\s*trình|lịch\s*trình\s*dày\s*đặc|đang\s*lái\s*xe|đang\s*tập\s*luyện|tập\s*vũ\s*đạo|đang\s*phỏng\s*vấn|sự\s*kiện\s*thảm\s*đỏ|đang\s*ngủ\s*say|đã\s*ngủ)/i;

const SHOWBIZ_STORY_CRISIS_OR_SHIFT_RE =
  /(tách\s*nhóm|rời\s*nhóm|tan\s*rã|chia\s*tay|cãi\s*nhau\s*lớn|cãi\s*vã\s*kịch\s*liệt|chiến\s*tranh\s*lạnh|cạch\s*mặt|tuyệt\s*giao|lạnh\s*nhạt|giận\s*dữ|khủng\s*hoảng\s*truyền\s*thông|scandal\s*lớn|bị\s*phong\s*sát|đình\s*chỉ\s*hoạt\s*động|hủy\s*hợp\s*đồng|tẩy\s*chay|bị\s*công\s*kích|lộ\s*tin\s*hẹn\s*hò|vỡ\s*lở|suy\s*sụp|khủng\s*hoảng)/i;

const SHOWBIZ_STORY_RECOVERY_CLEAR_RE =
  /(đã\s*xuất\s*viện|xuất\s*viện\s*rồi|về\s*nhà\s*nghỉ\s*ngơi|đã\s*khỏi|hồi\s*phục\s*ổn\s*định|đã\s*tỉnh\s*lại\s*và\s*(?:cầm|mở)\s*điện\s*thoại|kết\s*thúc\s*lịch\s*quay|xong\s*lịch\s*trình|đã\s*mở\s*lại\s*máy|đã\s*liên\s*lạc\s*lại\s*được|vừa\s*hạ\s*cánh|làm\s*hòa)/i;

const SHOWBIZ_STORY_WITH_MC_CUE_RE =
  /(đi\s*cùng|đi\s*chung|ngồi\s*(?:bên\s*)?cạnh|ngồi\s*cùng\s*xe|chung\s*xe|trên\s*cùng\s*(?:một\s*)?(?:chiếc\s*)?xe|ở\s*(?:ngay\s*)?(?:bên\s*)?cạnh|đứng\s*(?:ngay\s*)?(?:bên\s*)?cạnh|đồng\s*hành|cùng\s*nhau|đang\s*ở\s*cùng|dự\s*(?:sự\s*kiện|tiệc|show|lễ)?\s*cùng|cùng\s*(?:bước|đi|tới|đến|ghé|ăn|uống|ngồi|trò\s*chuyện|nói\s*chuyện|rời\s*khỏi|về)|ghé\s*sát|kề\s*bên|sát\s*bên|hai\s*người\s*(?:đang|cùng|ngồi|đứng|bước|trò\s*chuyện)|đối\s*diện\s*(?:nhau|với)|bên\s*cạnh\s*(?:tôi|anh|em|cậu|hắn|nàng|cô)|cùng\s*(?:tôi|anh|em|cậu)|vừa\s*quay\s*sang|ngước\s*nhìn\s*(?:tôi|cậu|anh|em)|mỉm\s*cười\s*với\s*(?:tôi|cậu|anh|em)|khẽ\s*chạm|khoác\s*tay|nắm\s*tay)/i;

const SHOWBIZ_STORY_SEPARATED_FROM_MC_RE =
  /(đã\s*rời\s*đi|vừa\s*rời\s*khỏi|quay\s*lưng\s*bước\s*đi|tạm\s*biệt\s*rồi\s*đi|ở\s*(?:một\s*)?(?:thành\s*phố|nơi|đất\s*nước)\s*khác|cách\s*(?:nhau\s*)?(?:xa|nửa\s*vòng)|đang\s*bay\s*(?:sang|tới|về)|chỉ\s*nhắn\s*tin\s*từ\s*xa|gọi\s*điện\s*từ\s*(?:xa|seoul|paris|new\s*york|tokyo|london)|không\s*có\s*mặt\s*ở\s*đây|bận\s*ở\s*nơi\s*khác)/i;

function extractSentencesMentioningName(text: string, name: string): string[] {
  const clean = sanitizeModernShowbizContextText(text || '');
  if (!clean || !name.trim()) return [];
  const sentences = clean
    .split(/(?<=[.!?…\n])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 6);
  const hits: string[] = [];
  for (let i = 0; i < sentences.length; i++) {
    if (textMentionsCharacterName(sentences[i], name)) {
      hits.push(sentences[i]);
      if (sentences[i + 1] && sentences[i + 1].length <= 180) {
        hits.push(sentences[i + 1]);
      }
    }
  }
  return hits;
}

/**
 * Phân tích tình trạng thực tế hiện thời của một nhân vật trong mạch truyện chính
 * (chấn thương/nhập viện, mất liên lạc, bận lịch trình dày đặc, biến cố/rạn nứt quan hệ)
 * để Điện thoại Showbiz phản ánh đúng nhân quả và không giả vờ như nhân vật rảnh rỗi bình thường.
 */
export function resolveShowbizContactStoryCondition(
  contact: Pick<ShowbizPhoneContact, 'name' | 'role' | 'relation'>,
  state: ArkState,
): ShowbizContactStoryCondition {
  const normalResult: ShowbizContactStoryCondition = {
    kind: 'normal',
    badgeLabel: '',
    detail: '',
    cannotReplyDirectly: false,
    delayedReply: false,
    allowProxyReply: false,
    evidenceSnippet: '',
  };
  const name = String(contact?.name || '').trim();
  if (!name) return normalResult;

  const contactKey = normalizeCharacterKey(name);
  const matchedCharState = (state.memory?.characterStates || []).find(
    (cs) => normalizeCharacterKey(cs.name) === contactKey,
  );
  const stateBlob = matchedCharState
    ? sanitizeModernShowbizContextText(
        [
          matchedCharState.status ? `Trạng thái: ${matchedCharState.status}` : '',
          matchedCharState.location ? `Vị trí: ${matchedCharState.location}` : '',
          matchedCharState.mood ? `Tâm trạng: ${matchedCharState.mood}` : '',
        ]
          .filter(Boolean)
          .join(' · '),
        220,
      )
    : '';

  const mcNameRaw = String(
    state.player?.name || getShowbizMcProfile(state).realName || '',
  ).trim();
  const mcKey = normalizeCharacterKey(mcNameRaw);
  const mcCharState = (state.memory?.characterStates || []).find(
    (cs) => mcKey && normalizeCharacterKey(cs.name) === mcKey,
  );

  // Kiểm chứng chặt 2 tầng (vị trí hiện tại + lịch sử gặp gỡ/quen biết) để KHÔNG nhận nhầm "ở ngay cạnh" từ city-level hay lượt cũ
  const proxAndFam = resolveShowbizContactFamiliarityAndProximity(contact, state);

  if (
    proxAndFam.proximity === 'same_scene' &&
    !SHOWBIZ_STORY_CRITICAL_MEDICAL_RE.test(proxAndFam.evidence) &&
    !SHOWBIZ_STORY_CRITICAL_MEDICAL_RE.test(stateBlob) &&
    !SHOWBIZ_STORY_UNREACHABLE_RE.test(stateBlob)
  ) {
    return {
      kind: 'with_mc',
      badgeLabel: 'Đang ở cùng cảnh với bạn',
      detail: 'Đang có mặt cùng địa điểm cụ thể với bạn ở lượt truyện hiện tại',
      cannotReplyDirectly: false,
      delayedReply: false,
      allowProxyReply: false,
      evidenceSnippet: proxAndFam.evidence || (matchedCharState?.location ? `Cùng địa điểm: ${matchedCharState.location}` : ''),
    };
  }

  // Giữ biến mcCharState được dùng cho ngữ cảnh mở rộng
  void mcCharState;

  // Thu thập theo thứ tự mới nhất -> cũ hơn để tôn trọng hồi phục / xuất viện / kết thúc lịch quay
  const recentEvidenceSources: Array<{ text: string; priority: number }> = [];
  if (stateBlob) {
    recentEvidenceSources.push({ text: stateBlob, priority: 3 });
  }

  const recentTurns = (state.turns || []).slice(-6);
  for (let i = recentTurns.length - 1; i >= 0; i--) {
    const t = recentTurns[i];
    const combinedTurn = [
      t?.user || '',
      stripStoryPlanningAndMeta(t?.assistant || ''),
    ]
      .filter(Boolean)
      .join('\n');
    const hits = extractSentencesMentioningName(combinedTurn, name);
    if (hits.length > 0) {
      recentEvidenceSources.push({
        text: hits.slice(-3).join(' ').slice(0, 260),
        priority: i === recentTurns.length - 1 ? 3 : 2,
      });
    }
  }

  const relevantMemories = (state.memory?.entries || [])
    .filter((m) => {
      const entityHit = (m.entities || []).some(
        (e) => normalizeCharacterKey(e) === contactKey,
      );
      if (entityHit) return true;
      return textMentionsCharacterName(`${m.title || ''} ${m.content || ''}`, name);
    })
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
    .slice(0, 4);
  for (const m of relevantMemories) {
    const cleanMem = sanitizeModernShowbizContextText(
      `${m.title ? `${m.title}: ` : ''}${m.content || ''}`,
      200,
    );
    if (cleanMem) {
      recentEvidenceSources.push({ text: cleanMem, priority: 1 });
    }
  }

  const rollingHits = extractSentencesMentioningName(
    state.memory?.rollingSummary?.content || '',
    name,
  );
  if (rollingHits.length > 0) {
    recentEvidenceSources.push({
      text: rollingHits.slice(-2).join(' ').slice(0, 220),
      priority: 1,
    });
  }

  if (recentEvidenceSources.length === 0) return normalResult;

  // Nếu nguồn mới nhất (characterState hoặc lượt gần nhất) báo đã hồi phục/xuất viện/mở máy lại,
  // chỉ giữ cảnh báo nếu chính nguồn mới nhất vẫn còn điều kiện bất khả kháng.
  const newestSource = recentEvidenceSources[0]?.text || '';
  const recoveredInNewest = SHOWBIZ_STORY_RECOVERY_CLEAR_RE.test(newestSource);

  const evaluateSource = (
    text: string,
  ): ShowbizContactStoryCondition | null => {
    if (SHOWBIZ_STORY_CRITICAL_MEDICAL_RE.test(text)) {
      const isEmergency =
        /(?:cấp\s*cứu|phòng\s*mổ|phẫu\s*thuật|hôn\s*mê|bất\s*tỉnh|nguy\s*kịch|hồi\s*sức|icu|tai\s*nạn|gãy\s*xương|mất\s*máu)/i.test(
          text,
        );
      return {
        kind: 'hospitalized_or_injured',
        badgeLabel: isEmergency ? 'Đang cấp cứu' : 'Đang nhập viện',
        detail: isEmergency
          ? 'Đang cấp cứu / chấn thương nặng trong truyện — chưa thể đọc hoặc tự trả lời ngay.'
          : 'Đang nhập viện điều trị trong truyện — khó tự cầm máy trả lời ngay.',
        cannotReplyDirectly: true,
        delayedReply: true,
        allowProxyReply: true,
        evidenceSnippet: text.slice(0, 180),
      };
    }
    if (SHOWBIZ_STORY_UNREACHABLE_RE.test(text)) {
      const isSignalLoss =
        /(?:mất\s*sóng|không\s*có\s*sóng|tắt\s*máy|hết\s*pin|máy\s*bay|chuyến\s*bay|chế\s*độ\s*máy\s*bay|sập\s*nguồn)/i.test(
          text,
        );
      return {
        kind: 'unreachable',
        badgeLabel: isSignalLoss ? 'Mất tín hiệu' : 'Mất liên lạc',
        detail: isSignalLoss
          ? 'Điện thoại đang tắt máy hoặc mất tín hiệu theo mạch truyện — tin nhắn chưa tới được.'
          : 'Hiện đang mất liên lạc theo mạch truyện — chưa thể nhận hoặc phản hồi tin nhắn.',
        cannotReplyDirectly: true,
        delayedReply: true,
        allowProxyReply: false,
        evidenceSnippet: text.slice(0, 180),
      };
    }
    if (SHOWBIZ_STORY_MILD_MEDICAL_RE.test(text)) {
      const isInHospital =
        /(?:nhập\s*viện|nằm\s*viện|bệnh\s*viện|phòng\s*bệnh|truyền\s*nước)/i.test(
          text,
        );
      return {
        kind: 'hospitalized_or_injured',
        badgeLabel: isInHospital ? 'Đang nhập viện' : 'Đang bị thương',
        detail: isInHospital
          ? 'Đang nằm viện nghỉ dưỡng theo mạch truyện — có thể trả lời chậm hoặc có người cầm máy hộ.'
          : 'Đang bị thương / mệt trong truyện — có thể xem và trả lời chậm hơn bình thường.',
        cannotReplyDirectly: false,
        delayedReply: true,
        allowProxyReply: true,
        evidenceSnippet: text.slice(0, 180),
      };
    }
    if (SHOWBIZ_STORY_BUSY_SCHEDULE_RE.test(text)) {
      return {
        kind: 'busy_schedule',
        badgeLabel: 'Bận quay/lịch trình',
        detail:
          'Đang bận quay, diễn hoặc lịch trình kín theo mạch truyện — có thể xem và trả lời trễ.',
        cannotReplyDirectly: false,
        delayedReply: true,
        allowProxyReply: false,
        evidenceSnippet: text.slice(0, 180),
      };
    }
    if (SHOWBIZ_STORY_CRISIS_OR_SHIFT_RE.test(text)) {
      return {
        kind: 'crisis_or_tension',
        badgeLabel: 'Đang gặp biến cố',
        detail:
          'Vừa có biến cố hoặc thay đổi quan hệ trong mạch truyện — sắc thái phản hồi sẽ đổi theo bối cảnh.',
        cannotReplyDirectly: false,
        delayedReply: false,
        allowProxyReply: false,
        evidenceSnippet: text.slice(0, 180),
      };
    }
    return null;
  };

  if (recoveredInNewest) {
    const newestMatch = evaluateSource(newestSource);
    return newestMatch || normalResult;
  }

  // Kiểm tra theo thứ tự ưu tiên từ mới nhất tới cũ hơn
  for (const src of recentEvidenceSources) {
    const matched = evaluateSource(src.text);
    if (matched) return matched;
  }

  return normalResult;
}

export type ShowbizContactFamiliarityLevel =
  | 'never_met'
  | 'acquainted'
  | 'met_familiar';

export type ShowbizContactProximityLevel =
  | 'same_scene'
  | 'same_city_different_place'
  | 'different_location'
  | 'unknown';

export interface ShowbizContactFamiliarityAndProximity {
  familiarity: ShowbizContactFamiliarityLevel;
  familiarityLabel: string;
  proximity: ShowbizContactProximityLevel;
  proximityLabel: string;
  mcLocation: string;
  npcLocation: string;
  evidence: string;
  promptDirective: string;
}

const BROAD_GEO_ONLY_LOCATION_RE =
  /^(?:seoul|busan|incheon|gangnam|hongdae|itaewon|los\s*angeles|la|hollywood|beverly\s*hills|new\s*york|nyc|manhattan|brooklyn|california|london|paris|tokyo|shibuya|osaka|singapore|bangkok|hà\s*nội|ha\s*noi|hanoi|tp\.?\s*hcm|sài\s*gòn|sai\s*gon|đà\s*nẵng|việt\s*nam|vietnam|hàn\s*quốc|korea|south\s*korea|mỹ|hoa\s*kỳ|usa|us|united\s*states|anh|uk|pháp|france|nhật\s*bản|japan|châu\s*âu|europe|quốc\s*tế|global)$/i;

const SPECIFIC_VENUE_HINT_RE =
  /(phòng|studio|căn\s*hộ|biệt\s*thự|nhà\s*riêng|khách\s*sạn|hotel|quán|café|cafe|cà\s*phê|nhà\s*hàng|restaurant|bar|lounge|hậu\s*trường|backstage|sân\s*khấu|stage|trường\s*quay|set\s*quay|văn\s*phòng|công\s*ty|trụ\s*sở|sân\s*bay|airport|bệnh\s*viện|xe\s*hơi|trong\s*xe|van|limo|booth|phòng\s*thu|phòng\s*tập|phòng\s*họp|sảnh|thảm\s*đỏ|gala|showroom|boutique|tầng\s*\d)/i;

const STRONG_FAMILIAR_RELATION_RE =
  /(bạn\s*thân|người\s*yêu|bạn\s*gái|bạn\s*trai|vợ|chồng|hôn\s*thê|gia\s*đình|anh\s*trai|chị\s*gái|em\s*trai|em\s*gái|bố|mẹ|quản\s*lý|manager|trợ\s*lý|đồng\s*nghiệp\s*thân|cộng\s*sự|đối\s*tác\s*thân|đã\s*gặp\s*trực\s*tiếp|từng\s*làm\s*việc\s*cùng|bạn\s*bè|thân\s*thiết|bạn\s*cùng\s*nhóm|thành\s*viên\s*cùng)/i;

const ACQUAINTED_RELATION_RE =
  /(quen\s*sơ|đã\s*biết\s*qua|từng\s*chào\s*hỏi|từng\s*nhắn|nghe\s*danh|đồng\s*nghiệp|trong\s*ngành|biết\s*mặt|từng\s*gặp\s*qua|đối\s*tác|hợp\s*tác)/i;

const NEVER_MET_RELATION_RE =
  /(chưa\s*từng\s*gặp|chưa\s*quen|người\s*lạ|không\s*quen|chưa\s*tiếp\s*xúc|siêu\s*sao\s*bxh|nghệ\s*sĩ\s*bxh|chỉ\s*biết\s*trên\s*mạng)/i;

function isBroadGeoOnlyLocation(loc: string): boolean {
  const clean = loc.trim().replace(/[.,;:]+$/g, '').trim();
  if (!clean) return true;
  if (SPECIFIC_VENUE_HINT_RE.test(clean)) return false;
  if (BROAD_GEO_ONLY_LOCATION_RE.test(clean)) return true;
  const tokens = clean.split(/\s+/).filter(Boolean);
  return tokens.length <= 2 && clean.length <= 16;
}

function extractCityToken(loc: string): string {
  const low = loc.toLowerCase();
  const cities = [
    'seoul', 'busan', 'los angeles', 'hollywood', 'new york', 'nyc',
    'london', 'paris', 'tokyo', 'osaka', 'hà nội', 'hanoi', 'sài gòn', 'tp.hcm', 'tp hcm',
  ];
  for (const c of cities) {
    if (low.includes(c)) return c;
  }
  return '';
}

/**
 * Kiểm chứng chặt chẽ 2 điều kiện trước khi NPC nhắn DM hoặc cắt cảnh POV:
 * 1) Vị trí / Khoảng cách hiện tại (chỉ tính 'same_scene' khi CẢ HAI ở đúng cùng địa điểm cụ thể ở lượt hiện tại; KHÔNG tính trùng tên thành phố hay lượt cũ).
 * 2) Mức độ quen biết / lịch sử gặp gỡ ('never_met' | 'acquainted' | 'met_familiar').
 */
export function resolveShowbizContactFamiliarityAndProximity(
  contact: Pick<ShowbizPhoneContact, 'name' | 'relation' | 'role'> &
    Partial<Pick<ShowbizPhoneContact, 'id' | 'contactChannel' | 'memoryNotes'>>,
  state: ArkState,
): ShowbizContactFamiliarityAndProximity {
  const name = (contact.name || '').trim();
  const contactKey = normalizeCharacterKey(name);
  const mc = getShowbizMcProfile(state);
  const mcNameRaw = String(state.player?.name || mc.realName || mc.name || '').trim();
  const mcKey = normalizeCharacterKey(mcNameRaw);

  const charStates = state.memory?.characterStates || [];
  const matchedCharState = charStates.find(
    (cs) => normalizeCharacterKey(cs.name) === contactKey,
  );
  const mcCharState = charStates.find(
    (cs) => mcKey && normalizeCharacterKey(cs.name) === mcKey,
  );

  const npcLocation = String(matchedCharState?.location || '').trim();
  const mcLocation = String(mcCharState?.location || '').trim();

  // --- 1. XÁC ĐỊNH MỨC ĐỘ QUEN BIẾT / LỊCH SỬ GẶP GỠ ---
  const activeComp =
    (state.companions || []).find(
      (c) => c.id === (state.activeStoryCompanionId || state.activeCompanionId),
    ) || (state.companions || [])[0];
  const compNpc = (activeComp?.npcs || []).find(
    (n) => normalizeCharacterKey(n.name) === contactKey,
  );
  const portraitRel = (state.portraitBank?.portraits || []).find(
    (p) => normalizeCharacterKey(p.name) === contactKey,
  )?.relationships;

  const relationBlob = [
    contact.relation || '',
    compNpc?.relationships || '',
    portraitRel || '',
    ...(contact.memoryNotes || []),
  ]
    .filter(Boolean)
    .join(' | ');

  const turns = state.turns || [];
  let storyMentionTurns = 0;
  let storyDirectMeetingTurns = 0;
  for (const t of turns) {
    const body = `${t?.user || ''}\n${stripStoryPlanningAndMeta(t?.assistant || '')}`;
    const hits = extractSentencesMentioningName(body, name);
    if (hits.length === 0) continue;
    storyMentionTurns += 1;
    const chunk = hits.join(' ');
    const hasMcInSameSentence =
      (mcNameRaw && textMentionsCharacterName(chunk, mcNameRaw)) ||
      /\b(nói\s*chuyện|trò\s*chuyện|bắt\s*tay|gặp\s*mặt|nhìn\s*nhau|đối\s*diện|cười\s*với|quay\s*sang|ngồi\s*cạnh|đi\s*cùng)\b/i.test(
        chunk,
      );
    if (hasMcInSameSentence) {
      storyDirectMeetingTurns += 1;
    }
  }

  const resolvedContactId =
    contact.id ||
    (state.showbizPhone?.contacts || []).find(
      (c) => normalizeCharacterKey(c.name) === contactKey,
    )?.id ||
    '';
  const dmList: ShowbizPhoneMessage[] = resolvedContactId
    ? (state.showbizPhone?.dmThreads || {})[resolvedContactId] || []
    : [];
  const npcRealReplies = dmList.filter((m) => !m.isMc && !m.isSystemNotice).length;

  const relevantMemories = (state.memory?.entries || []).filter((m) => {
    const entityHit = (m.entities || []).some(
      (e) => normalizeCharacterKey(e) === contactKey,
    );
    return entityHit || textMentionsCharacterName(`${m.title || ''} ${m.content || ''}`, name);
  });

  const hasSignedContractWithNpc = (state.showbizPhone?.economy?.contracts || []).some(
    (c) =>
      (c.status === 'active' || c.status === 'completed') &&
      normalizeCharacterKey(c.partnerName) === contactKey,
  );

  let familiarity: ShowbizContactFamiliarityLevel = 'never_met';
  if (
    !NEVER_MET_RELATION_RE.test(relationBlob) &&
    (STRONG_FAMILIAR_RELATION_RE.test(relationBlob) ||
      storyDirectMeetingTurns >= 2 ||
      hasSignedContractWithNpc ||
      (npcRealReplies >= 3 && storyMentionTurns >= 1) ||
      relevantMemories.length >= 2)
  ) {
    familiarity = 'met_familiar';
  } else if (
    !NEVER_MET_RELATION_RE.test(relationBlob) &&
    (ACQUAINTED_RELATION_RE.test(relationBlob) ||
      storyDirectMeetingTurns >= 1 ||
      npcRealReplies >= 1 ||
      relevantMemories.length >= 1)
  ) {
    familiarity = 'acquainted';
  } else {
    familiarity = 'never_met';
  }

  // --- 2. XÁC ĐỊNH VỊ TRÍ / KHOẢNG CÁCH Ở LƯỢT HIỆN TẠI (CHỈ XÉT LƯỢT MỚI NHẤT + ĐỊA ĐIỂM CỤ THỂ) ---
  let proximity: ShowbizContactProximityLevel = 'unknown';
  let evidence = '';

  const latestTurn = turns.length > 0 ? turns[turns.length - 1] : null;
  let separatedInLatestTurn = false;
  let coPresentInLatestTurn = false;

  if (latestTurn && name) {
    const latestCombined = [
      latestTurn.user || '',
      stripStoryPlanningAndMeta(latestTurn.assistant || ''),
    ]
      .filter(Boolean)
      .join('\n');
    const latestHits = extractSentencesMentioningName(latestCombined, name);
    if (latestHits.length > 0) {
      const latestChunk = latestHits.slice(-4).join(' ');
      if (SHOWBIZ_STORY_SEPARATED_FROM_MC_RE.test(latestChunk)) {
        separatedInLatestTurn = true;
      } else {
        const mentionsMcOrDirectAction =
          (mcNameRaw && textMentionsCharacterName(latestChunk, mcNameRaw)) ||
          /\b(hai\s*người|chúng\s*ta|bên\s*cạnh|ngồi\s*cạnh|đứng\s*cạnh|đối\s*diện|chung\s*phòng|chung\s*xe|cùng\s*nhau)\b/i.test(
            latestChunk,
          );
        if (SHOWBIZ_STORY_WITH_MC_CUE_RE.test(latestChunk) && mentionsMcOrDirectAction) {
          coPresentInLatestTurn = true;
          evidence = latestChunk.slice(0, 180);
        }
      }
    }
  }

  if (coPresentInLatestTurn && !separatedInLatestTurn) {
    proximity = 'same_scene';
    if (familiarity === 'never_met') {
      familiarity = 'acquainted';
    }
  } else if (!separatedInLatestTurn && npcLocation && mcLocation) {
    const nLow = npcLocation.toLowerCase();
    const mLow = mcLocation.toLowerCase();
    const bothSpecific =
      !isBroadGeoOnlyLocation(npcLocation) && !isBroadGeoOnlyLocation(mcLocation);
    const exactSpecificMatch =
      bothSpecific &&
      (nLow === mLow ||
        (nLow.length >= 10 && mLow.includes(nLow)) ||
        (mLow.length >= 10 && nLow.includes(mLow)));

    if (exactSpecificMatch && familiarity !== 'never_met') {
      proximity = 'same_scene';
      evidence = `Cùng địa điểm cụ thể: ${npcLocation}`;
    } else {
      const npcCity = extractCityToken(npcLocation);
      const mcCity = extractCityToken(mcLocation);
      if (npcCity && mcCity && npcCity === mcCity) {
        proximity = 'same_city_different_place';
        evidence = `Cùng thành phố (${mcCity}) nhưng khác địa điểm: Main ở "${mcLocation}", ${name} ở "${npcLocation}".`;
      } else {
        proximity = 'different_location';
        evidence = `Khác nơi: Main ở "${mcLocation}", ${name} ở "${npcLocation}".`;
      }
    }
  } else if (npcLocation || mcLocation) {
    proximity = 'different_location';
    evidence = npcLocation
      ? `${name} đang ở "${npcLocation}" (không có bằng chứng đang ở cạnh Main).`
      : `Main đang ở "${mcLocation}" (chưa có bằng chứng ${name} đang ở cùng địa điểm).`;
  } else {
    proximity = 'unknown';
  }

  const familiarityLabel =
    familiarity === 'never_met'
      ? 'Chưa từng gặp / Chưa quen biết'
      : familiarity === 'acquainted'
        ? 'Đã biết qua / Chưa thân'
        : 'Đã gặp & Quen biết';

  const proximityLabel =
    proximity === 'same_scene'
      ? 'Đang ở cùng địa điểm cụ thể với Main'
      : proximity === 'same_city_different_place'
        ? 'Cùng thành phố nhưng KHÁC địa điểm (KHÔNG ở gần nhau)'
        : proximity === 'different_location'
          ? 'KHÔNG ở cùng nơi / Đang ở xa nhau'
          : 'KHÔNG ở cùng cảnh (đang liên lạc từ xa qua điện thoại)';

  const directiveParts: string[] = [];
  if (proximity === 'same_scene') {
    directiveParts.push(
      `VỊ TRÍ HIỆN TẠI: "${name}" thực sự đang ở cùng địa điểm cụ thể với "${mc.name}" ở cảnh mới nhất (${evidence || npcLocation || 'cùng không gian'}).`,
    );
  } else {
    directiveParts.push(
      `VỊ TRÍ HIỆN TẠI: "${name}" KHÔNG ở cạnh hay ở cùng phòng/cùng địa điểm với "${mc.name}" (${proximityLabel}${evidence ? ` — ${evidence}` : ''}). TUYỆT ĐỐI CẤM viết như thể hai người đang ngồi cạnh nhau, ở chung phòng, nhìn thấy nhau trực tiếp hay vừa đi chung với nhau!`,
    );
  }

  if (familiarity === 'never_met') {
    directiveParts.push(
      `MỨC ĐỘ QUEN BIẾT: CHƯA TỪNG GẶP MẶT / CHƯA QUEN BIẾT. Trong cốt truyện đến hiện tại, "${name}" và "${mc.name}" CHƯA gặp nhau trực tiếp và CHƯA thân thiết. BẮT BUỘC giữ khoảng cách tự nhiên của người chưa quen / người nổi tiếng nhận tin nhắn lạ từ xa (lịch sự, ngắn gọn, hơi ngạc nhiên hoặc dè chừng chuyên nghiệp — CẤM tỏ ra thân mật như bạn cũ hay bịa ra kỷ niệm từng gặp nhau!).`,
    );
  } else if (familiarity === 'acquainted') {
    directiveParts.push(
      `MỨC ĐỘ QUEN BIẾT: ĐÃ BIẾT QUA / CHƯA THÂN. Hai người mới biết sơ qua (qua mạng, ngành giải trí hoặc ít lần tương tác), hãy giữ giọng điệu xã giao tự nhiên, tôn trọng ranh giới, KHÔNG tự nhận là thân thiết quá mức.`,
    );
  } else {
    directiveParts.push(
      `MỨC ĐỘ QUEN BIẾT: ĐÃ GẶP / QUEN BIẾT (${contact.relation || 'đã tương tác trực tiếp trong mạch truyện'}). Phản hồi tự nhiên đúng mức độ thân thiết thực tế trong save.`,
    );
  }

  return {
    familiarity,
    familiarityLabel,
    proximity,
    proximityLabel,
    mcLocation,
    npcLocation,
    evidence,
    promptDirective: directiveParts.join('\n'),
  };
}

export interface ShowbizContactOnlineStatus {
  isOnline: boolean;
  isBusyShowbiz: boolean;
  label: string;
  detail: string;
  clockText: string;
  storyCondition: ShowbizContactStoryCondition;
}

/**
 * Xác định trạng thái 'Đang online' và tình trạng thực tế trong mạch truyện
 * dựa trực tiếp vào thời gian trong `state.memory.storyClock` (giờ, phút, ngày) kết hợp
 * trạng thái hiện tại của NPC trong `state.memory.characterStates` và diễn biến truyện gần nhất.
 */
export function resolveShowbizContactOnlineStatus(
  contact: Pick<
    ShowbizPhoneContact,
    'id' | 'name' | 'role' | 'relation' | 'bio' | 'handle' | 'verified' | 'followers' | 'memoryNotes'
  >,
  state: ArkState,
  lastMessageTs?: number,
): ShowbizContactOnlineStatus {
  const clock = state.memory?.storyClock;
  const fallbackNow = new Date();
  const hasStoryClock =
    Boolean(clock) &&
    typeof clock?.hour === 'number' &&
    Number.isFinite(clock.hour);

  const hour = hasStoryClock
    ? ((Math.floor(clock!.hour) % 24) + 24) % 24
    : fallbackNow.getHours();
  const minute = hasStoryClock
    ? ((Math.floor(clock!.minute || 0) % 60) + 60) % 60
    : fallbackNow.getMinutes();
  const day = hasStoryClock ? Math.max(1, Math.floor(clock!.day || 1)) : fallbackNow.getDate();
  const month = hasStoryClock
    ? Math.max(1, Math.floor(clock!.month || 1))
    : fallbackNow.getMonth() + 1;

  const clockText = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  const minutesOfDay = hour * 60 + minute;

  const storyCondition = resolveShowbizContactStoryCondition(contact, state);

  const contactKey = normalizeCharacterKey(contact.name);
  const matchedCharState = (state.memory?.characterStates || []).find(
    (cs) => normalizeCharacterKey(cs.name) === contactKey,
  );
  const charStateText = matchedCharState
    ? `${matchedCharState.status || ''} ${matchedCharState.location || ''} ${matchedCharState.mood || ''}`
    : '';

  const roleBioText = `${contact.role || ''} ${contact.bio || ''} ${(contact.memoryNotes || []).slice(-2).join(' ')} ${charStateText}`;

  // Nếu NPC đang đi cùng / ở ngay cạnh Main trong mạch truyện hiện tại -> TUYỆT ĐỐI không báo "Bận quay/lịch trình"
  if (storyCondition.kind === 'with_mc') {
    return {
      isOnline: true,
      isBusyShowbiz: false,
      label: 'Đang đi cùng bạn',
      detail: `Đang đồng hành cùng bạn trong mạch truyện hiện tại (${clockText})`,
      clockText,
      storyCondition,
    };
  }

  // Ưu tiên tuyệt đối tình trạng bất khả kháng từ mạch truyện chính (nhập viện/chấn thương nặng, mất liên lạc)
  if (
    storyCondition.kind === 'hospitalized_or_injured' ||
    storyCondition.kind === 'unreachable'
  ) {
    return {
      isOnline: false,
      isBusyShowbiz: true,
      label: storyCondition.badgeLabel,
      detail: `${storyCondition.detail} (${clockText})`,
      clockText,
      storyCondition,
    };
  }

  // Nếu đang bận quay/biểu diễn/họp kín trong mạch truyện mà không có dấu hiệu đang cầm máy -> không hiển thị online rảnh rỗi
  if (
    storyCondition.kind === 'busy_schedule' &&
    !(charStateText && SHOWBIZ_EXPLICIT_ONLINE_STATE_RE.test(charStateText))
  ) {
    return {
      isOnline: false,
      isBusyShowbiz: true,
      label: storyCondition.badgeLabel,
      detail: `${storyCondition.detail} (${clockText})`,
      clockText,
      storyCondition,
    };
  }

  // Loại trừ tài khoản thuần tu tiên / kiếm hiệp hoặc tài khoản thường/page ẩn danh không thuộc lịch trình showbiz
  if (
    SHOWBIZ_CULTIVATION_OR_WUXIA_ROLE_RE.test(roleBioText) &&
    !SHOWBIZ_BUSY_SCHEDULE_ROLE_RE.test(contact.role || '')
  ) {
    return {
      isOnline: false,
      isBusyShowbiz: false,
      label: storyCondition.badgeLabel,
      detail: storyCondition.detail,
      clockText,
      storyCondition,
    };
  }

  const isRealCeleb = Boolean(
    lookupKnownCelebrityProfile(contact.name) ||
      lookupRealWorldCelebrityFollowers(contact.name),
  );
  const isBusyShowbiz =
    isRealCeleb ||
    SHOWBIZ_BUSY_SCHEDULE_ROLE_RE.test(roleBioText) ||
    SHOWBIZ_BUSY_ACTIVITY_CUE_RE.test(roleBioText) ||
    Boolean(contact.verified && (contact.followers || 0) >= 50_000);

  if (!isBusyShowbiz) {
    return {
      isOnline: false,
      isBusyShowbiz: false,
      label: storyCondition.badgeLabel,
      detail: storyCondition.detail,
      clockText,
      storyCondition,
    };
  }

  // Nếu trạng thái trong story ghi rõ đang ngủ / tắt máy / mất liên lạc -> offline
  if (charStateText && SHOWBIZ_EXPLICIT_OFFLINE_STATE_RE.test(charStateText)) {
    return {
      isOnline: false,
      isBusyShowbiz: true,
      label: storyCondition.badgeLabel,
      detail: storyCondition.detail || `Đang nghỉ ngơi (${clockText})`,
      clockText,
      storyCondition,
    };
  }

  // Nếu trạng thái trong story ghi rõ đang cầm máy / nghỉ giải lao / livestream -> online ngay
  if (charStateText && SHOWBIZ_EXPLICIT_ONLINE_STATE_RE.test(charStateText)) {
    return {
      isOnline: true,
      isBusyShowbiz: true,
      label: 'Đang online',
      detail: storyCondition.detail
        ? `Đang online · ${storyCondition.detail} (${clockText})`
        : `Đang online · Hoạt động showbiz (${clockText})`,
      clockText,
      storyCondition,
    };
  }

  // Nếu vừa nhắn tin DM trong 10 phút gần đây -> online
  if (typeof lastMessageTs === 'number' && Date.now() - lastMessageTs <= 10 * 60 * 1000) {
    return {
      isOnline: true,
      isBusyShowbiz: true,
      label: 'Đang online',
      detail: storyCondition.detail
        ? `Đang online · ${storyCondition.detail} (${clockText})`
        : `Đang online · Vừa hoạt động (${clockText})`,
      clockText,
      storyCondition,
    };
  }

  // Xác định khung giờ hoạt động showbiz theo storyClock + độ lệch ổn định riêng của từng NPC
  const seed = hashStableString(contactKey || contact.id || contact.name);
  const slotIndex = Math.floor(minutesOfDay / 45);
  const slotHash = hashStableString(`${contactKey}:${month}:${day}:${slotIndex}`);
  const offsetMin = (seed % 5) * 15 - 30; // -30..+30 phút lệch nhịp từng NPC
  const shiftedMinutes = (minutesOfDay + offsetMin + 1440) % 1440;

  let inActiveWindow = false;
  let availabilityRate = 70; // % cơ hội đang rảnh cầm máy giữa lịch trình trong khung giờ đó

  if (SHOWBIZ_NIGHT_OWL_ROLE_RE.test(roleBioText)) {
    // DJ / Rapper / Producer / Đạo diễn / Paparazzi: hoạt động mạnh từ chiều đến khuya (13:00–02:30)
    inActiveWindow = shiftedMinutes >= 13 * 60 || shiftedMinutes <= 2 * 60 + 30;
    availabilityRate = 76;
  } else if (SHOWBIZ_INDUSTRY_OFFICE_ROLE_RE.test(roleBioText)) {
    // Quản lý / CEO / Truyền thông / Phóng viên: trực máy dày từ 08:00–23:30
    inActiveWindow = shiftedMinutes >= 8 * 60 && shiftedMinutes <= 23 * 60 + 30;
    availabilityRate = 82;
  } else {
    // Idol / Ca sĩ / Diễn viên / Người mẫu / Minh tinh:
    // Sáng chuẩn bị lịch (07:30–11:30), trưa nghỉ giữa set (12:00–15:30), tối chạy show/MXH (17:30–00:45)
    const morningPrep = shiftedMinutes >= 7 * 60 + 30 && shiftedMinutes <= 11 * 60 + 30;
    const middayBreak = shiftedMinutes >= 12 * 60 && shiftedMinutes <= 15 * 60 + 30;
    const eveningPeak = shiftedMinutes >= 17 * 60 + 30 || shiftedMinutes <= 45;
    inActiveWindow = morningPrep || middayBreak || eveningPeak;
    availabilityRate = eveningPeak ? 80 : 68;
  }

  // Giữa đêm khuya (02:30–06:30): đa số nghỉ ngơi, chỉ vài NPC lịch quay đêm bất chợt online
  const isDeepNight = shiftedMinutes > 2 * 60 + 30 && shiftedMinutes < 6 * 60 + 30;
  const isOnline = isDeepNight
    ? slotHash % 100 < 12
    : inActiveWindow && slotHash % 100 < availabilityRate;

  return {
    isOnline,
    isBusyShowbiz: true,
    label: isOnline ? 'Đang online' : storyCondition.badgeLabel,
    detail: isOnline
      ? storyCondition.detail
        ? `Đang online · ${storyCondition.detail} (${clockText})`
        : `Đang online · Lịch trình showbiz (${clockText})`
      : storyCondition.detail || `Đang bận lịch trình (${clockText})`,
    clockText,
    storyCondition,
  };
}

interface MajorShowbizEventCandidate {
  id: string;
  text: string;
  label: string;
  createdAt: number;
}

function collectMajorEventCandidatesFromSave(
  state: ArkState,
  phone: ShowbizPhoneState,
): MajorShowbizEventCandidate[] {
  const events: MajorShowbizEventCandidate[] = [];
  const now = Date.now();

  // 1. Bài đăng MXH gần nhất (drama/scandal hoặc chiến thắng/viral lớn)
  for (const post of (phone.posts || []).slice(0, 24)) {
    const text = [
      post.authorName,
      post.content,
      post.locationTag,
      ...(post.hashtags || []),
    ]
      .filter(Boolean)
      .join(' ');
    if (
      SHOWBIZ_MAJOR_POSITIVE_EVENT_RE.test(text) ||
      SHOWBIZ_MAJOR_NEGATIVE_EVENT_RE.test(text)
    ) {
      events.push({
        id: `post_${post.id}`,
        text,
        label: (post.content || post.locationTag || 'Bài đăng MXH')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 72),
        createdAt: post.createdAt || now,
      });
    }
  }

  // 2. Trí nhớ dài hạn của save (sự kiện quan trọng đã chốt)
  for (const entry of (state.memory?.entries || []).slice(-18)) {
    const text = [
      entry.title,
      entry.content,
      ...(entry.entities || []),
    ]
      .filter(Boolean)
      .join(' ');
    if (
      SHOWBIZ_MAJOR_POSITIVE_EVENT_RE.test(text) ||
      SHOWBIZ_MAJOR_NEGATIVE_EVENT_RE.test(text)
    ) {
      events.push({
        id: `mem_${entry.id}`,
        text,
        label: (entry.title || entry.content || 'Sự kiện cốt truyện')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 72),
        createdAt: entry.updatedAt || now,
      });
    }
  }

  // 3. Các lượt truyện gần nhất trong save
  const turns = state.turns || [];
  const startIdx = Math.max(0, turns.length - 10);
  for (let i = startIdx; i < turns.length; i++) {
    const t = turns[i];
    const text = stripStoryPlanningAndMeta(t.assistant || '');
    if (!text) continue;
    if (
      SHOWBIZ_MAJOR_POSITIVE_EVENT_RE.test(text) ||
      SHOWBIZ_MAJOR_NEGATIVE_EVENT_RE.test(text)
    ) {
      const firstLine =
        text
          .split(/\n+/)
          .map((l) => l.trim())
          .find((l) => l.length >= 16) || 'Diễn biến lớn trong truyện';
      events.push({
        id: `turn_${i}_${hashStableString(text.slice(0, 120)) % 99991}`,
        text,
        label: firstLine.slice(0, 72),
        createdAt: now,
      });
    }
  }

  return events;
}

function extractCharacterEventScope(
  fullText: string,
  contactName: string,
): string {
  const sentences = fullText
    .split(/(?<=[.!?\n;])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (sentences.length <= 1) return fullText;
  const matched = sentences.filter((s) =>
    textMentionsCharacterName(s, contactName),
  );
  if (matched.length > 0) {
    return matched.join(' ');
  }
  return fullText;
}

function evaluateMajorEventFollowerShift(
  contactName: string,
  currentFollowers: number,
  event: MajorShowbizEventCandidate,
): { delta: number; reason: string } | null {
  if (!textMentionsCharacterName(event.text, contactName)) return null;

  const scopedText = extractCharacterEventScope(event.text, contactName);
  const posMatches = scopedText.match(
    new RegExp(SHOWBIZ_MAJOR_POSITIVE_EVENT_RE.source, 'gi'),
  );
  const negMatches = scopedText.match(
    new RegExp(SHOWBIZ_MAJOR_NEGATIVE_EVENT_RE.source, 'gi'),
  );
  const posCount = posMatches?.length || 0;
  const negCount = negMatches?.length || 0;
  if (posCount === 0 && negCount === 0) return null;

  // Khi có scandal/tẩy chay/bê bối rõ rệt, tác động tiêu cực thắng thế trừ khi tin tích cực áp đảo
  const isNegative = negCount > 0 && negCount >= posCount;
  const intensity = Math.min(3, Math.max(posCount, negCount));
  const seed = hashStableString(`${event.id}:${normalizeCharacterKey(contactName)}`);
  const jitter = 0.75 + ((seed % 50) / 100); // 0.75 .. 1.24

  const baseRate = isNegative
    ? 0.0085 * intensity * jitter
    : 0.0095 * intensity * jitter;
  const clampedRate = Math.min(0.042, Math.max(0.004, baseRate));

  const rawDelta = Math.round(currentFollowers * clampedRate);
  const minAbs = currentFollowers >= 1_000_000 ? 18_000 : 3_500;
  const maxAbs = isNegative ? 4_200_000 : 4_800_000;
  let absDelta = Math.min(maxAbs, Math.max(minAbs, rawDelta));

  // Làm tròn đẹp mắt theo quy mô follower
  if (absDelta >= 1_000_000) {
    absDelta = Math.round(absDelta / 10_000) * 10_000;
  } else if (absDelta >= 100_000) {
    absDelta = Math.round(absDelta / 1_000) * 1_000;
  } else if (absDelta >= 10_000) {
    absDelta = Math.round(absDelta / 500) * 500;
  } else {
    absDelta = Math.round(absDelta / 100) * 100;
  }

  const delta = isNegative ? -absDelta : absDelta;
  const scopedLabel = scopedText.replace(/\s+/g, ' ').trim().slice(0, 72) || event.label;
  const reason = isNegative
    ? `Giảm do sự kiện/tranh cãi: ${scopedLabel}`
    : `Tăng mạnh nhờ sự kiện nổi bật: ${scopedLabel}`;

  return { delta, reason };
}

/**
 * Đồng bộ tự động Bluecheck + số follower thực tế + biến động tăng/giảm theo sự kiện lớn
 * cho toàn bộ danh bạ và bài đăng MXH trong save hiện tại (idempotent, không cộng/trừ lặp).
 */
export function reconcileShowbizPhoneReputation(
  state: ArkState,
  phone: ShowbizPhoneState,
): { nextPhone: ShowbizPhoneState; changed: boolean } {
  const portraits = state.portraitBank?.portraits || [];
  const portraitByKey = new Map<string, CharacterPortrait>();
  for (const p of portraits) {
    const k = normalizeCharacterKey(p.name);
    if (k && !portraitByKey.has(k)) {
      portraitByKey.set(k, p);
    }
  }

  const majorEvents = collectMajorEventCandidatesFromSave(state, phone);
  let changed = false;

  const nextContacts: ShowbizPhoneContact[] = phone.contacts.map((c) => {
    const key = normalizeCharacterKey(c.name);
    const matchedPortrait = key ? portraitByKey.get(key) || null : null;
    const knownCeleb = lookupKnownCelebrityProfile(c.name);
    const effectiveRole = c.role?.trim() || knownCeleb?.role || matchedPortrait?.role || '';
    const nextVerified = resolveShowbizBluecheck({
      name: c.name,
      role: effectiveRole,
      bio: c.bio,
      handle: c.handle,
      inPortraitBank: Boolean(matchedPortrait),
      portrait: matchedPortrait,
    });

    const baseline = resolveBaselineFollowersForContact({
      name: c.name,
      role: effectiveRole,
      bio: c.bio,
      verified: nextVerified,
      inPortraitBank: Boolean(matchedPortrait),
    });

    let followers =
      typeof c.followers === 'number' && Number.isFinite(c.followers) && c.followers > 0
        ? c.followers
        : baseline;

    // Nếu tài khoản thường/page vô danh bị tắt bluecheck và chưa từng có sự kiện riêng thì không giữ follower ngôi sao ảo
    if (!nextVerified && !lookupRealWorldCelebrityFollowers(c.name)) {
      followers = undefined;
    }

    let followerDelta = c.followerDelta;
    let followerEventReason = c.followerEventReason;
    let followerUpdatedAt = c.followerUpdatedAt;
    const appliedIds = new Set(c.appliedFollowerEventIds || []);
    let eventsAppliedHere = false;

    if (typeof followers === 'number' && followers > 0 && majorEvents.length > 0) {
      for (const ev of majorEvents) {
        if (appliedIds.has(ev.id)) continue;
        const shift = evaluateMajorEventFollowerShift(c.name, followers, ev);
        if (!shift) continue;
        followers = Math.max(1_000, followers + shift.delta);
        followerDelta = shift.delta;
        followerEventReason = shift.reason;
        followerUpdatedAt = ev.createdAt || Date.now();
        appliedIds.add(ev.id);
        eventsAppliedHere = true;
      }
    }

    const nextAppliedArr = appliedIds.size
      ? Array.from(appliedIds).slice(-30)
      : undefined;

    const didContactChange =
      Boolean(c.verified) !== nextVerified ||
      (c.role || '') !== effectiveRole ||
      c.followers !== followers ||
      c.followerDelta !== followerDelta ||
      c.followerEventReason !== followerEventReason ||
      eventsAppliedHere;

    if (!didContactChange) return c;
    changed = true;
    return {
      ...c,
      role: effectiveRole,
      verified: nextVerified,
      ...(typeof followers === 'number' ? { followers } : { followers: undefined }),
      ...(typeof followerDelta === 'number' && followerDelta !== 0
        ? { followerDelta }
        : { followerDelta: undefined }),
      ...(followerEventReason
        ? { followerEventReason }
        : { followerEventReason: undefined }),
      ...(followerUpdatedAt
        ? { followerUpdatedAt }
        : { followerUpdatedAt: undefined }),
      ...(nextAppliedArr
        ? { appliedFollowerEventIds: nextAppliedArr }
        : {}),
    };
  });

  const contactByKey = new Map<string, ShowbizPhoneContact>();
  const contactById = new Map<string, ShowbizPhoneContact>();
  for (const c of nextContacts) {
    contactById.set(c.id, c);
    const k = normalizeCharacterKey(c.name);
    if (k && !contactByKey.has(k)) contactByKey.set(k, c);
  }

  const nextPosts: ShowbizPhonePost[] = phone.posts.map((post) => {
    const matchedContact =
      contactById.get(post.authorId) ||
      contactByKey.get(normalizeCharacterKey(post.authorName)) ||
      null;
    const matchedPortrait =
      portraitByKey.get(normalizeCharacterKey(post.authorName)) || null;

    const nextVerified = post.isMc
      ? resolveShowbizBluecheck({
          name: post.authorName,
          role: post.authorRole,
          handle: post.authorHandle,
          authorType: post.authorType,
          isMc: true,
          inPortraitBank: Boolean(matchedPortrait),
          portrait: matchedPortrait,
        })
      : matchedContact
        ? Boolean(matchedContact.verified)
        : resolveShowbizBluecheck({
            name: post.authorName,
            role: post.authorRole,
            handle: post.authorHandle,
            authorType: post.authorType,
            inPortraitBank: Boolean(matchedPortrait),
            portrait: matchedPortrait,
          });

    const realAuthor = lookupRealWorldCelebrityFollowers(post.authorName);
    const nextAuthorFollowers =
      matchedContact?.followers ??
      realAuthor?.followers ??
      (nextVerified ? post.authorFollowers : undefined);
    const nextAuthorDelta = matchedContact?.followerDelta ?? post.authorFollowerDelta;

    const didPostChange =
      Boolean(post.verified) !== nextVerified ||
      post.authorFollowers !== nextAuthorFollowers ||
      post.authorFollowerDelta !== nextAuthorDelta;

    if (!didPostChange) return post;
    changed = true;
    return {
      ...post,
      verified: nextVerified,
      ...(typeof nextAuthorFollowers === 'number' && nextAuthorFollowers > 0
        ? { authorFollowers: nextAuthorFollowers }
        : { authorFollowers: undefined }),
      ...(typeof nextAuthorDelta === 'number' && nextAuthorDelta !== 0
        ? { authorFollowerDelta: nextAuthorDelta }
        : { authorFollowerDelta: undefined }),
    };
  });

  if (!changed) {
    return { nextPhone: phone, changed: false };
  }

  return {
    nextPhone: {
      ...phone,
      contacts: nextContacts,
      posts: nextPosts,
    },
    changed: true,
  };
}

/**
 * Đồng bộ danh bạ Điện thoại Showbiz CHỈ từ save hiện tại đang mở
 * (thư viện ảnh save hiện tại, trạng thái NPC & ký ức trong memory save hiện tại,
 * Đồng hành thực sự gắn với save hiện tại nếu có, và các lượt truyện gần nhất của save hiện tại).
 * Tuyệt đối không đọc NPC từ các save/Đồng hành khác và không làm mất tên nhân vật hợp lệ như "Jennie Kim".
 */
export function syncShowbizContactsFromCurrentSave(
  state: ArkState,
  existingPhone?: ShowbizPhoneState | null,
): {
  nextPhone: ShowbizPhoneState;
  addedCount: number;
  removedJunkCount: number;
} {
  const basePhone = existingPhone || createDefaultShowbizPhoneState();
  const mcProfile = getShowbizMcProfile(state);
  const storyComp = getStoryBoundCompanionFromState(state);
  const now = Date.now();
  const threadCountById = buildThreadCountByContactId(basePhone.dmThreads);

  const extraWorkTitleKeys = buildShowbizWorkTitleKeys(basePhone);
  const protectedMainKeys = buildShowbizProtectedMainKeys(state);
  const blockedKeySet = buildBlockedShowbizKeySet(basePhone.blockedShowbizNames);

  // Tập danh sách nhân vật đã xác nhận trong save hiện tại để sanitizeCharacterName không đánh rớt nghệ danh/tên ngoại
  // Tuyệt đối không đăng ký tên rác, đồ vật/xe/công ty, hay tên đã nằm trong blockedShowbizNames vào allowedRosterKeys
  const allowedRosterKeys = new Set<string>();
  const registerRosterName = (raw?: string | null) => {
    const clean = String(raw || '').trim();
    if (!clean || isShortCodeOrBracketedJunkName(clean)) return;
    if (isBlockedShowbizContact(clean, undefined, blockedKeySet)) return;
    if (isNonHumanShowbizEntityName(clean)) return;
    if (isShowbizStrictNonRealPersonName(clean, { extraWorkTitleKeys })) return;
    if (isNonPersonCultivationOrWorldTerm(clean)) return;
    if (isNonPersonBrandObjectSongOrMetaName(clean)) return;
    const strictKey = normalizeStrictDedupKey(clean);
    if (
      !strictKey ||
      SHOWBIZ_DM_EXPLICIT_BLOCKED_KEYS.has(strictKey) ||
      SHOWBIZ_DM_EXPLICIT_BLOCKED_HANDLES.has(strictKey.replace(/\s+/g, ''))
    ) {
      return;
    }
    if (!lookupKnownCelebrityProfile(clean) && isHardBlacklistedJunkCharacterName(clean)) {
      return;
    }
    const key = normalizeCharacterKey(clean);
    if (key && key.length >= 2) {
      allowedRosterKeys.add(key);
    }
  };
  for (const p of state.portraitBank?.portraits || []) registerRosterName(p.name);
  for (const npc of storyComp?.npcs || []) registerRosterName(npc.name);
  for (const cs of state.memory?.characterStates || []) registerRosterName(cs.name);

  const candidates: Array<{
    name: string;
    role?: string;
    bio?: string;
    relation?: string;
    avatarData?: string;
  }> = [];

  const pushVerifiedCandidate = (cand: {
    name: string;
    role?: string;
    bio?: string;
    relation?: string;
    avatarData?: string;
  }) => {
    const trimmed = String(cand.name || '').trim();
    if (!trimmed) return;
    if (isBlockedShowbizContact(trimmed, undefined, blockedKeySet)) return;
    if (isNonHumanShowbizEntityName(trimmed)) return;
    if (!mcProfile.isGenericFallback && isContactNameMc(trimmed, mcProfile.realName)) {
      return;
    }
    candidates.push({ ...cand, name: trimmed });
  };

  // 1. Từ thư viện ảnh nhân vật CỦA SAVE HIỆN TẠI (loại trừ đúng thẻ Main đang cầm điện thoại theo realName)
  for (const p of state.portraitBank?.portraits || []) {
    if (mcProfile.isGenericFallback && p.isMc && !isPortraitDemotedToNonMain(p)) {
      continue;
    }
    pushVerifiedCandidate({
      name: p.name,
      role: p.role || '',
      bio: [p.personality, p.signature, p.appearance]
        .filter(Boolean)
        .join(' · ')
        .slice(0, 220),
      relation: p.relationships || '',
      avatarData: p.imageData || p.referenceImageData || '',
    });
  }

  // 2. Từ danh sách NPC trong Đồng hành ĐANG GẮN với save hiện tại (nếu có)
  for (const npc of storyComp?.npcs || []) {
    pushVerifiedCandidate({
      name: npc.name,
      role: npc.role || '',
      bio: [npc.personality, npc.desc, npc.agenda]
        .filter(Boolean)
        .join(' · ')
        .slice(0, 220),
      relation: npc.relationships || '',
    });
  }

  // 3. Từ memory.characterStates của save hiện tại (chỉ nhân vật người thật, không quét memory.entries.entities tự do)
  for (const cs of state.memory?.characterStates || []) {
    if (mcProfile.isGenericFallback && cs.isMc) continue;
    pushVerifiedCandidate({
      name: cs.name,
      bio: [cs.status, cs.mood, cs.location]
        .filter(Boolean)
        .join(' · ')
        .slice(0, 220),
    });
  }

  // 4. Từ hệ sinh thái Showbiz đang hoạt động trong save (Quản lý đại diện & Nghệ sĩ hợp tác/feat)
  if (basePhone.economy?.managerProfile?.name) {
    pushVerifiedCandidate({
      name: basePhone.economy.managerProfile.name,
      role: basePhone.economy.managerProfile.roleTitle || 'Quản lý đại diện',
      relation: 'Quản lý',
    });
  }
  for (const ctr of basePhone.economy?.contracts || []) {
    if (ctr.partnerType === 'artist_collab' && ctr.partnerName) {
      pushVerifiedCandidate({
        name: ctr.partnerName,
        role: ctr.categoryLabel || 'Nghệ sĩ hợp tác',
        relation: 'Đối tác âm nhạc',
      });
    }
  }

  // 5. Quét THÔNG MINH các lượt truyện gần nhất THUỘC SAVE HIỆN TẠI:
  // TUYỆT ĐỐI KHÔNG dùng Regex quét bừa mọi cụm từ viết hoa (tránh bốc xe hơi "Lexus LX", đồ vật/thuốc, phòng thu "Wav LAB", cảm thán "Tề Thiên Đại Thánh").
  // Chỉ lấy: (a) nghệ sĩ thật đã xác minh trong từ điển Celebrity, (b) người có vai trò Showbiz rõ ràng (ca sĩ/rapper/idol/producer/quản lý...),
  // hoặc (c) ngữ cảnh lưu SĐT / nhắn tin trực tiếp đã qua kiểm duyệt non-human & blocklist.
  const recentTurns = (state.turns || []).slice(-24);
  if (recentTurns.length > 0) {
    const recentCombinedBlocks: string[] = [];
    for (const t of recentTurns) {
      const assistantClean = stripStoryPlanningAndMeta(t.assistant || '');
      const userClean = String(t.user || '').trim();
      const combined = [userClean, assistantClean].filter(Boolean).join('\n');
      if (combined) {
        recentCombinedBlocks.push(combined);
      }
    }

    const combinedText = recentCombinedBlocks.join('\n\n');
    if (combinedText.trim()) {
      // (a) Nghệ sĩ / người nổi tiếng thật xuất hiện trong mạch truyện
      const celebHits = findKnownCelebritiesInText(combinedText);
      for (const hit of celebHits) {
        const celebProfile = lookupKnownCelebrityProfile(hit.canonicalName);
        pushVerifiedCandidate({
          name: hit.canonicalName,
          role: celebProfile?.role || '',
        });
      }

      // (b) Thực thể con người gắn rõ danh xưng Showbiz (ca sĩ, rapper, idol, producer, quản lý...)
      SHOWBIZ_HUMAN_ROLE_MENTION_RE.lastIndex = 0;
      let roleMatch: RegExpExecArray | null;
      while ((roleMatch = SHOWBIZ_HUMAN_ROLE_MENTION_RE.exec(combinedText)) !== null) {
        const mentioned = (roleMatch[1] || '').trim();
        if (mentioned) {
          pushVerifiedCandidate({ name: mentioned });
        }
      }

      // (c) Tên người đi kèm ngữ cảnh lưu SĐT / nhắn tin / gọi điện
      SHOWBIZ_PHONE_MENTION_RE.lastIndex = 0;
      let phoneMatch: RegExpExecArray | null;
      while ((phoneMatch = SHOWBIZ_PHONE_MENTION_RE.exec(combinedText)) !== null) {
        const mentioned = (phoneMatch[1] || '').trim();
        if (mentioned) {
          pushVerifiedCandidate({ name: mentioned });
        }
      }
    }
  }

  // Gom các khóa tên đầy đủ từ cả danh bạ cũ lẫn ứng viên mới để diệt tên rút gọn đuôi
  const allFullKeys = new Set<string>();
  const mcKey = normalizeCharacterKey(mcProfile.realName);
  if (mcKey) allFullKeys.add(mcKey);
  for (const raw of [
    ...basePhone.contacts.map((c) => c.name),
    ...candidates.map((c) => c.name),
  ]) {
    if (isShortCodeOrBracketedJunkName(raw)) continue;
    const clean = normalizeShowbizContactName(
      raw,
      allowedRosterKeys,
      extraWorkTitleKeys,
    );
    if (!clean || isNonPersonCultivationOrWorldTerm(clean)) continue;
    const key = normalizeCharacterKey(clean);
    if (key && key.split(' ').length >= 2) {
      allFullKeys.add(key);
    }
  }

  // Trước tiên lọc sạch rác & blocklist khỏi danh bạ hiện có (bảo toàn nghệ danh & tên 2 từ hợp lệ, luôn loại trừ realName của Main)
  const cleanedExisting = cleanJunkShowbizContacts(
    basePhone.contacts,
    mcProfile.realName,
    {
      allowedRosterKeys,
      threadCountById,
      extraWorkTitleKeys,
      blockedKeys: blockedKeySet,
    },
  );
  const merged: ShowbizPhoneContact[] = [...cleanedExisting.contacts];
  let addedCount = 0;

  for (const cand of candidates) {
    if (
      isJunkShowbizContactName(
        cand.name,
        allFullKeys,
        mcProfile.realName,
        allowedRosterKeys,
        undefined,
        extraWorkTitleKeys,
        blockedKeySet,
      )
    ) {
      continue;
    }
    const cleanName =
      normalizeShowbizContactName(
        cand.name,
        allowedRosterKeys,
        extraWorkTitleKeys,
      ) || cand.name.trim();
    if (isBlockedShowbizContact(cleanName, undefined, blockedKeySet)) {
      continue;
    }
    const key = normalizeCharacterKey(cleanName);
    if (!key) continue;

    const matchIdx = merged.findIndex((c) => {
      const cKey = normalizeCharacterKey(c.name);
      return (
        cKey === key ||
        areIdentityKeysShadowMatch(new Set([cKey]), new Set([key]))
      );
    });

    if (matchIdx >= 0) {
      const prev = merged[matchIdx];
      const prevWords = normalizeCharacterKey(prev.name).split(' ').filter(Boolean).length;
      const candWords = key.split(' ').filter(Boolean).length;
      const upgradedName = candWords > prevWords ? cleanName : prev.name;
      merged[matchIdx] = {
        ...prev,
        name: upgradedName,
        handle:
          candWords > prevWords
            ? makeShowbizHandle(upgradedName, matchIdx + 1)
            : prev.handle,
        role: prev.role || cand.role || '',
        bio: prev.bio || cand.bio || '',
        relation: prev.relation || cand.relation || '',
        avatarData: prev.avatarData || cand.avatarData || '',
      };
    } else {
      const celebProfile = lookupKnownCelebrityProfile(cleanName);
      const effectiveRole = cand.role || celebProfile?.role || '';
      const matchedPortrait = (state.portraitBank?.portraits || []).find((p) => {
        const pk = normalizeCharacterKey(p.name);
        return pk === key;
      });
      const isVerified = resolveShowbizBluecheck({
        name: cleanName,
        role: effectiveRole,
        bio: cand.bio,
        inPortraitBank: Boolean(matchedPortrait),
        portrait: matchedPortrait,
      });
      const baselineFollowers = resolveBaselineFollowersForContact({
        name: cleanName,
        role: effectiveRole,
        bio: cand.bio,
        verified: isVerified,
        inPortraitBank: Boolean(matchedPortrait),
      });
      merged.push({
        id: `sb_c_${key.replace(/\s+/g, '_')}_${now}_${merged.length}`,
        name: cleanName,
        handle: makeShowbizHandle(cleanName, merged.length + 1),
        role: effectiveRole,
        bio: cand.bio || '',
        relation: cand.relation || '',
        avatarData: cand.avatarData || '',
        source: 'save_npc',
        verified: isVerified,
        ...(typeof baselineFollowers === 'number'
          ? { followers: baselineFollowers }
          : {}),
        addedAt: now,
      });
      addedCount++;
    }
  }

  // Lọc lại một lượt cuối để bảo đảm nhất quán tuyệt đối (cả danh bạ lẫn bài đăng/bình luận Insta)
  const finalClean = cleanJunkShowbizContacts(merged, mcProfile.realName, {
    allowedRosterKeys,
    threadCountById,
    extraWorkTitleKeys,
    blockedKeys: blockedKeySet,
  });
  const combinedMergedIdMap: Record<string, string> = {
    ...cleanedExisting.mergedIdMap,
    ...finalClean.mergedIdMap,
  };
  const remappedPhone = remapShowbizPhoneContactIds(
    basePhone,
    finalClean.contacts,
    combinedMergedIdMap,
  );
  const cleanedPosts = cleanJunkShowbizPosts(remappedPhone.posts, {
    protectedMainKeys,
    extraWorkTitleKeys,
  });
  if (cleanedPosts.removedPostsCount > 0 || cleanedPosts.removedCommentsCount > 0) {
    remappedPhone.posts = cleanedPosts.posts;
  }

  // Tự động đồng bộ bluecheck, số follower thật ngoài đời & biến động theo sự kiện lớn
  const reconciled = reconcileShowbizPhoneReputation(state, {
    ...remappedPhone,
    ...(basePhone.blockedShowbizNames
      ? { blockedShowbizNames: basePhone.blockedShowbizNames }
      : {}),
    ...(basePhone.assistantChatHistory
      ? { assistantChatHistory: basePhone.assistantChatHistory }
      : {}),
    lastSyncedAt: now,
  });

  return {
    nextPhone: reconciled.nextPhone,
    addedCount,
    removedJunkCount: cleanedExisting.removedCount + finalClean.removedCount,
  };
}

export interface ShowbizPromptContextOptions {
  focusContacts?: ShowbizPhoneContact[];
  mode?: 'dm' | 'group' | 'social';
}

function textMentionsCharacterName(text: string, characterName: string): boolean {
  const cleanName = sanitizeCharacterName(characterName || '');
  if (!cleanName || !text) return false;
  const hay = normalizeCharacterKey(text);
  const needle = normalizeCharacterKey(cleanName);
  if (!hay || !needle) return false;
  if (hay.includes(needle)) return true;
  // Hỗ trợ tên tiếng Anh hoặc tên riêng 1 từ (VD: "Kendall", "Kim") khi ghép họ đầy đủ ("Kendall Jenner")
  const tokens = needle.split(' ').filter((t) => t.length >= 3);
  if (tokens.length >= 2) {
    const first = tokens[0];
    if (first.length >= 3 && new RegExp(`(?:^|\\s)${first}(?:\\s|$)`).test(hay)) {
      return true;
    }
  }
  return false;
}

function buildContactRealRelationBrief(
  state: ArkState,
  mc: ShowbizMcProfile,
  contact: ShowbizPhoneContact,
): string {
  const portraits = state.portraitBank?.portraits || [];
  const storyComp = getStoryBoundCompanionFromState(state);
  const charStates = state.memory?.characterStates || [];
  const memoryEntries = state.memory?.entries || [];

  const matchedPortrait = portraits.find((p) =>
    isContactNameMc(p.name, contact.name),
  );
  const mcPortrait = !mc.isGenericFallback
    ? portraits.find(
        (p) => !isPortraitDemotedToNonMain(p) && isContactNameMc(p.name, mc.realName),
      )
    : undefined;
  const matchedCompNpc = (storyComp?.npcs || []).find((n) =>
    isContactNameMc(n.name, contact.name),
  );
  const matchedState = charStates.find((cs) =>
    isContactNameMc(cs.name, contact.name),
  );

  // Kiểm tra quan hệ thủ công giữa thẻ Main và thẻ NPC (nếu có trong Sơ đồ quan hệ)
  let manualEdgeNote = '';
  if (mcPortrait && matchedPortrait) {
    const overrides = state.portraitBank?.relationshipOverrides || [];
    const edge = overrides.find(
      (e) =>
        e.status === 'manual' &&
        ((e.sourceId === mcPortrait.id && e.targetId === matchedPortrait.id) ||
          (e.sourceId === matchedPortrait.id && e.targetId === mcPortrait.id)),
    );
    if (edge) {
      manualEdgeNote = [edge.label, edge.note].filter(Boolean).join(' — ');
    }
  }

  const relationParts = Array.from(
    new Set(
      [
        manualEdgeNote,
        contact.relation,
        matchedPortrait?.relationships,
        matchedCompNpc?.relationships,
      ]
        .map((s) => String(s || '').trim())
        .filter(Boolean),
    ),
  );

  const roleText = (
    contact.role ||
    matchedPortrait?.role ||
    matchedCompNpc?.role ||
    ''
  ).trim();

  const bioParts = Array.from(
    new Set(
      [
        contact.bio,
        matchedPortrait?.personality,
        matchedPortrait?.signature,
        matchedCompNpc?.personality,
      ]
        .map((s) => String(s || '').trim())
        .filter(Boolean),
    ),
  );

  const stateParts = [
    matchedState?.location || matchedPortrait?.currentLocation
      ? `vị trí: ${(matchedState?.location || matchedPortrait?.currentLocation || '').trim()}`
      : '',
    matchedState?.mood ? `tâm trạng: ${matchedState.mood.trim()}` : '',
    matchedState?.status ? `trạng thái: ${matchedState.status.trim()}` : '',
  ].filter(Boolean);

  // Lọc tối đa 5 ký ức thực sự nhắc tới NPC này từ bộ nhớ dài hạn
  const relevantMemories = memoryEntries
    .filter((m) => {
      const entityMatch = (m.entities || []).some((e) =>
        isContactNameMc(e, contact.name),
      );
      if (entityMatch) return true;
      const joined = `${m.title || ''} ${m.content || ''} ${(m.keywords || []).join(' ')}`;
      return textMentionsCharacterName(joined, contact.name);
    })
    .sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    })
    .slice(0, 5)
    .map((m) => `${m.title ? `${m.title}: ` : ''}${m.content}`.trim().slice(0, 210));

  // Ghi chú trí nhớ đã lưu trực tiếp từ DM / Chat nhóm cho NPC này
  const contactMemoryNotes = (contact.memoryNotes || [])
    .map((note) => String(note || '').trim())
    .filter(Boolean)
    .slice(-5);

  const storyCond = resolveShowbizContactStoryCondition(contact, state);
  const lines = [
    `• ${contact.name}${roleText ? ` (${roleText})` : ''}:`,
    relationParts.length
      ? `  - Quan hệ thực tế với ${mc.name}: ${relationParts.join(' | ').slice(0, 280)}`
      : `  - Quan hệ thực tế với ${mc.name}: (chưa có ghi chú riêng ngoài diễn biến đã xảy ra giữa ${mc.name} và ${contact.name}; không tự gán quan hệ của NPC khác).`,
    bioParts.length
      ? `  - Tính cách / Hồ sơ: ${bioParts.join(' · ').slice(0, 260)}`
      : '',
    stateParts.length
      ? `  - Tình trạng hiện tại trong truyện: ${stateParts.join(', ')}`
      : '',
    storyCond.kind !== 'normal'
      ? `  - CẢNH BÁO TÌNH TRẠNG THỰC TẾ TRONG TRUYỆN [${storyCond.badgeLabel}]: ${storyCond.detail}`
      : '',
    contactMemoryNotes.length
      ? `  - Ký ức DM / Chat nhóm đã lưu của ${contact.name}:\n${contactMemoryNotes.map((n) => `    * ${n}`).join('\n')}`
      : '',
    relevantMemories.length
      ? `  - Ký ức dài hạn liên quan ${contact.name}:\n${relevantMemories.map((m) => `    * ${m}`).join('\n')}`
      : '',
  ].filter(Boolean);

  return lines.join('\n');
}

function collectBystanderNpcNames(
  state: ArkState,
  mc: ShowbizMcProfile,
  focusContacts: ShowbizPhoneContact[],
): string[] {
  const excludedNames = [
    mc.realName,
    mc.name,
    ...focusContacts.map((c) => c.name),
  ].filter(Boolean);
  const seenKeys = new Set<string>();
  const bystanders: string[] = [];

  const pushIfBystander = (rawName?: string) => {
    const clean = sanitizeCharacterName(rawName || '');
    if (!clean || isGenericMcPlaceholderName(clean)) return;
    if (isShortCodeOrBracketedJunkName(clean)) return;
    if (isNonPersonCultivationOrWorldTerm(clean)) return;
    if (excludedNames.some((ex) => isContactNameMc(clean, ex))) return;
    const key = normalizeCharacterKey(clean);
    if (!key || seenKeys.has(key)) return;
    seenKeys.add(key);
    bystanders.push(clean);
  };

  for (const p of state.portraitBank?.portraits || []) {
    pushIfBystander(p.name);
  }
  for (const c of state.showbizPhone?.contacts || []) {
    pushIfBystander(c.name);
  }
  for (const cs of state.memory?.characterStates || []) {
    pushIfBystander(cs.name);
  }

  return bystanders.slice(0, 8);
}

export function buildCompactStoryContextForPhone(
  state: ArkState,
  options?: ShowbizPromptContextOptions,
): string {
  const storyComp = getStoryBoundCompanionFromState(state);
  const mc = getShowbizMcProfile(state);
  const focusContacts = options?.focusContacts || [];
  const mode = options?.mode || 'dm';

  const rawWorldName = (
    storyComp?.name ||
    state.world?.name ||
    'Đô thị & Giải trí hiện đại'
  ).trim();
  const worldName =
    sanitizeModernShowbizContextText(rawWorldName, 120) ||
    'Đô thị & Giải trí hiện đại';
  const worldDesc = sanitizeModernShowbizContextText(
    storyComp?.worldSetting ||
      state.world?.setting ||
      state.world?.atmosphere ||
      '',
    280,
  );

  const rolling = sanitizeModernShowbizContextText(
    state.memory?.rollingSummary?.content || '',
    480,
  );

  // Tách lọc lượt truyện liên quan tới NPC đang tương tác (tránh lượt truyện chỉ có NPC phụ khác làm nhiễu danh tính MC)
  // Đồng thời lọc sạch chi tiết tu tiên / kiếm hiệp / Kho đồ Phong Vật Chí khỏi ngữ cảnh Điện thoại Showbiz
  const allRecentTurns = (state.turns || []).slice(-8);
  const focusTurns: string[] = [];
  if (focusContacts.length > 0) {
    for (let i = allRecentTurns.length - 1; i >= 0 && focusTurns.length < 2; i--) {
      const t = allRecentTurns[i];
      const cleanedAssistant = sanitizeModernShowbizContextText(
        stripStoryPlanningAndMeta(t.assistant || '')
          .replace(/\s+/g, ' ')
          .trim(),
      );
      const combined = `${t.user || ''} ${cleanedAssistant}`;
      const mentionsFocus = focusContacts.some((fc) =>
        textMentionsCharacterName(combined, fc.name),
      );
      if (mentionsFocus && cleanedAssistant) {
        focusTurns.unshift(
          `[Diễn biến có nhắc tới đối phương]: ${cleanedAssistant.slice(0, 380)}`,
        );
      }
    }
  }

  const latestTurn = allRecentTurns[allRecentTurns.length - 1];
  const latestTurnSnippet = latestTurn
    ? sanitizeModernShowbizContextText(
        stripStoryPlanningAndMeta(latestTurn.assistant || '')
          .replace(/\s+/g, ' ')
          .trim(),
        320,
      )
    : '';

  const focusBriefBlock =
    focusContacts.length > 0
      ? focusContacts
          .slice(0, 6)
          .map((fc) =>
            sanitizeModernShowbizContextText(
              buildContactRealRelationBrief(state, mc, fc),
            ),
          )
          .filter(Boolean)
          .join('\n')
      : '';

  const bystanderNames = collectBystanderNpcNames(state, mc, focusContacts);
  const cleanMcRole = sanitizeModernShowbizContextText(mc.role || '', 120);
  const cleanMcBio = sanitizeModernShowbizContextText(mc.bio || '', 200);

  const ownerLockLines = [
    `[KHÓA DANH TÍNH CHỦ ĐIỆN THOẠI — BẮT BUỘC TUYỆT ĐỐI]`,
    `- Tài khoản đang cầm máy trên Điện thoại Showbiz: ${mc.name} (${mc.handle})${mc.pronoun ? ` (xưng hô: ${mc.pronoun})` : ''}${cleanMcRole ? ` — ${cleanMcRole}` : ''}`,
    cleanMcBio ? `- Hồ sơ chủ điện thoại (${mc.name}): ${cleanMcBio}` : '',
    mc.hasCustomSocialIdentity
      ? `- QUY TẮC ẨN DANH / NGHỆ DANH MXH BẮT BUỘC: Tài khoản trên Điện thoại Showbiz đang sử dụng tên hiển thị "${mc.name}" và tag "${mc.handle}". Trong mọi bài đăng, bình luận, trả lời bình luận (kể cả khi đi bình luận dạo trên bài của NPC/người khác), tin nhắn DM và chat nhóm, PHẢI gọi/nhắc tới tài khoản này bằng "${mc.name}" hoặc "${mc.handle}". TUYỆT ĐỐI KHÔNG tự ý để lộ tên thật "${mc.realName}" hay tag mặc định "${mc.defaultHandle}" trên màn hình điện thoại.`
      : '',
    `- QUY TẮC CỨNG: Mọi tin nhắn / bài đăng / bình luận từ phía người chơi trong Điện thoại Showbiz ĐỀU thuộc về tài khoản "${mc.name}" (${mc.handle}). TUYỆT ĐỐI KHÔNG lấy nhầm bất kỳ NPC phụ nào khác làm người nhắn tin, không gọi nhầm "${mc.name}" bằng tên người khác, và chỉ sử dụng đúng mối quan hệ thực tế giữa các nhân vật với chủ máy.`,
    bystanderNames.length > 0 && mode === 'dm'
      ? `- Lưu ý phân tách nhân vật: Các nhân vật khác trong save (${bystanderNames.join(', ')}) KHÔNG phải chủ điện thoại "${mc.name}" và KHÔNG tham gia đoạn nhắn tin riêng này; tuyệt đối không nhầm họ với "${mc.name}" và không tự bịa họ quen biết đối phương nếu hồ sơ/truyện không có.`
      : bystanderNames.length > 0
        ? `- Lưu ý phân tách nhân vật: Các NPC khác trong save (${bystanderNames.join(', ')}) là nhân vật độc lập, KHÔNG phải chủ điện thoại "${mc.name}".`
        : '',
    `[TÁCH BẠCH NGỮ CẢNH HIỆN ĐẠI / SHOWBIZ — BẮT BUỘC]`,
    `- "Điện thoại Showbiz" vận hành 100% trong không gian đời sống hiện đại, giải trí, nghệ sĩ, công việc, lịch trình, thời trang, truyền thông và mạng xã hội đương đại.`,
    `- TUYỆT ĐỐI KHÔNG trộn yếu tố tu tiên, kiếm hiệp, huyền huyễn, cảnh giới, linh khí, đan dược, pháp bảo, độ kiếp, tông môn, giang hồ hay Kho đồ Phong Vật Chí vào tin nhắn DM, Chat nhóm, bài đăng MXH hay bình luận.`,
    `[ĐỒNG BỘ CHẶT CHẼ VỚI MẠCH TRUYỆN CHÍNH — BẮT BUỘC TUÂN THỦ NHÂN QUẢ]`,
    `- Mọi tin nhắn DM, chat nhóm, bài đăng/bình luận MXH và tin nhắn đến PHẢI bám chặt tình trạng sức khỏe, chấn thương, nhập viện, vị trí, lịch trình, thái độ và biến cố thực tế gần nhất của từng nhân vật trong mạch truyện chính.`,
    `- Nếu một nhân vật vừa bị thương nặng, nhập viện/cấp cứu, bất tỉnh, mất liên lạc, tắt máy hoặc ở tình huống bất khả kháng trong truyện: TUYỆT ĐỐI KHÔNG giả vờ như họ vẫn rảnh rỗi nhắn tin hay đăng bài bình thường — phải phản ánh đúng thực tế (không rep được/chưa xem, rep trễ, hoặc chỉ có người khác hợp lý như quản lý/trợ lý/người nhà cầm máy trả lời thay).`,
    `- Khi có biến cố lớn trong truyện (chấn thương, nhập viện, tách nhóm, rạn nứt/đổi thái độ, khủng hoảng), nội dung và sắc thái tin nhắn liên quan tới nhân vật đó trên điện thoại PHẢI thay đổi tương ứng theo đúng nhân quả.`,
  ].filter(Boolean);

  // Thu thập nhanh các nhân vật đang có tình trạng đặc biệt trong truyện (nhập viện, mất liên lạc, bận lịch, biến cố)
  const conditionAuditPool: Array<Pick<ShowbizPhoneContact, 'name' | 'role' | 'relation'>> = [
    ...focusContacts,
    ...(state.showbizPhone?.contacts || []).slice(0, 12),
    ...(state.memory?.characterStates || []).slice(0, 10).map((cs) => ({
      name: cs.name,
      role: '',
      relation: '',
    })),
  ];
  const seenCondKeys = new Set<string>();
  const activeConditionAlerts: string[] = [];
  for (const cand of conditionAuditPool) {
    const k = normalizeCharacterKey(cand.name);
    if (!k || seenCondKeys.has(k)) continue;
    seenCondKeys.add(k);
    const cond = resolveShowbizContactStoryCondition(cand, state);
    if (cond.kind !== 'normal') {
      activeConditionAlerts.push(
        `- ${cand.name} [${cond.badgeLabel}]: ${cond.detail}`,
      );
    }
    if (activeConditionAlerts.length >= 6) break;
  }

  return [
    ownerLockLines.join('\n'),
    `\nBối cảnh hiện đại: ${worldName}${worldDesc ? ` — ${worldDesc}` : ''}`,
    activeConditionAlerts.length > 0
      ? `\n[TÌNH TRẠNG & BIẾN CỐ ĐANG DIỄN RA TRONG MẠCH TRUYỆN CHÍNH (PHẢI ĐỒNG BỘ)]:\n${activeConditionAlerts.join('\n')}`
      : '',
    focusBriefBlock
      ? `\n[QUAN HỆ & NGỮ CẢNH THỰC TẾ CỦA ĐỐI PHƯƠNG VỚI ${mc.name}]:\n${focusBriefBlock}`
      : '',
    rolling
      ? `\nTóm tắt bối cảnh chung của save (chỉ tham khảo mạch truyện hiện đại, KHÔNG thay đổi chủ điện thoại "${mc.name}"): ${rolling}`
      : '',
    focusTurns.length > 0
      ? `\nTình tiết gần đây liên quan trực tiếp:\n${focusTurns.join('\n')}`
      : latestTurnSnippet
        ? `\nBối cảnh thời điểm gần nhất trong save (chỉ tham khảo bối cảnh/thời điểm hiện đại, KHÔNG đồng nhất nhân vật phụ trong đoạn này với chủ điện thoại "${mc.name}"):\n${latestTurnSnippet}`
        : '',
  ]
    .filter(Boolean)
    .join('\n');
}

function stripThinkingAndNoiseBlocks(raw: string): string {
  let text = String(raw || '').trim();
  if (!text) return '';
  text = text
    .replace(/<(?:thinking|thought|reasoning|analysis|internal)[^>]*>[\s\S]*?<\/(?:thinking|thought|reasoning|analysis|internal)>/gi, '')
    .replace(/<(?:thinking|thought|reasoning|analysis|internal)[^>]*>[\s\S]*$/gi, '')
    .replace(/^\s*```(?:json|javascript|js)?\s*$/gim, (m) => m)
    .trim();
  return text;
}

function repairLooseJsonString(input: string): string {
  let s = String(input || '').trim();
  if (!s) return s;
  // Remove single-line JS comments outside strings where safe
  s = s.replace(/^\s*\/\/[^\n]*$/gm, '');
  // Replace smart quotes around keys/values only if standard quotes fail later
  // Remove trailing commas before } or ]
  s = s.replace(/,\s*([}\]])/g, '$1');
  // Remove control chars inside JSON that break JSON.parse
  s = s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ' ');
  return s.trim();
}

function closeTruncatedJson(input: string): string {
  let s = repairLooseJsonString(input);
  if (!s) return s;
  let inString = false;
  let escaped = false;
  const stack: string[] = [];
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
    } else if (ch === '{') {
      stack.push('}');
    } else if (ch === '[') {
      stack.push(']');
    } else if ((ch === '}' || ch === ']') && stack.length > 0) {
      if (stack[stack.length - 1] === ch) {
        stack.pop();
      }
    }
  }
  if (inString) {
    s += '"';
  }
  s = s.replace(/,\s*$/, '');
  while (stack.length > 0) {
    s += stack.pop();
  }
  return s.replace(/,\s*([}\]])/g, '$1');
}

function extractBalancedJsonBlocks(text: string): string[] {
  const results: string[] = [];
  for (let i = 0; i < text.length; i++) {
    const startChar = text[i];
    if (startChar !== '{' && startChar !== '[') continue;
    const endChar = startChar === '{' ? '}' : ']';
    let depth = 0;
    let inString = false;
    let escaped = false;
    for (let j = i; j < text.length; j++) {
      const ch = text[j];
      if (inString) {
        if (escaped) escaped = false;
        else if (ch === '\\') escaped = true;
        else if (ch === '"') inString = false;
        continue;
      }
      if (ch === '"') {
        inString = true;
      } else if (ch === startChar) {
        depth++;
      } else if (ch === endChar) {
        depth--;
        if (depth === 0) {
          results.push(text.slice(i, j + 1));
          i = j;
          break;
        }
      }
    }
    if (results.length >= 4) break;
  }
  return results;
}

/**
 * Parser JSON chịu lỗi cao dành cho các custom model (kể cả reasoning/thinking model,
 * output bọc prose, fence ```json, dấu phẩy thừa hoặc JSON bị cắt cụt).
 */
export function parseShowbizJsonSafe<T>(raw: string, logTag = 'Parse'): T | null {
  const cleaned = stripThinkingAndNoiseBlocks(raw);
  if (!cleaned) {
    console.warn(`[ShowbizPhone:${logTag}] Empty response after stripping thinking tags.`);
    return null;
  }

  const candidates: string[] = [];
  const fenceRegex = /```(?:json|javascript|js)?\s*([\s\S]*?)```/gi;
  let match: RegExpExecArray | null;
  while ((match = fenceRegex.exec(cleaned)) !== null) {
    if (match[1]?.trim()) candidates.push(match[1].trim());
  }
  candidates.push(cleaned);

  for (const block of extractBalancedJsonBlocks(cleaned)) {
    candidates.push(block);
  }

  const firstObj = cleaned.indexOf('{');
  const lastObj = cleaned.lastIndexOf('}');
  if (firstObj >= 0 && lastObj > firstObj) {
    candidates.push(cleaned.slice(firstObj, lastObj + 1));
  } else if (firstObj >= 0) {
    candidates.push(cleaned.slice(firstObj));
  }

  const firstArr = cleaned.indexOf('[');
  const lastArr = cleaned.lastIndexOf(']');
  if (firstArr >= 0 && lastArr > firstArr) {
    candidates.push(cleaned.slice(firstArr, lastArr + 1));
  } else if (firstArr >= 0) {
    candidates.push(cleaned.slice(firstArr));
  }

  const tried = new Set<string>();
  for (const cand of candidates) {
    const trimmed = cand.trim();
    if (!trimmed || tried.has(trimmed)) continue;
    tried.add(trimmed);

    try {
      return JSON.parse(trimmed) as T;
    } catch {
      // try repaired
    }

    const repaired = repairLooseJsonString(trimmed);
    if (repaired && !tried.has(`rep:${repaired}`)) {
      tried.add(`rep:${repaired}`);
      try {
        return JSON.parse(repaired) as T;
      } catch {
        // try truncated close
      }
    }

    const closed = closeTruncatedJson(trimmed);
    if (closed && !tried.has(`cls:${closed}`)) {
      tried.add(`cls:${closed}`);
      try {
        const parsed = JSON.parse(closed) as T;
        console.warn(
          `[ShowbizPhone:${logTag}] Recovered truncated/loose JSON successfully (len=${cleaned.length}).`,
        );
        return parsed;
      } catch {
        // continue
      }
    }
  }

  console.warn(
    `[ShowbizPhone:${logTag}] Could not parse JSON (len=${cleaned.length}). Snippet:`,
    cleaned.slice(0, 220),
  );
  return null;
}

const VALID_ACCOUNT_TYPES = new Set<ShowbizAccountType>([
  'artist',
  'celebrity',
  'gossip',
  'media',
  'paparazzi',
  'fanpage',
  'brand',
  'user',
  'npc',
]);

const VALID_COMMENT_GROUPS = new Set<ShowbizCommentGroup>([
  'fan',
  'netizen',
  'media',
  'paparazzi',
  'brand',
  'npc',
  'mc',
]);

function normalizeAccountType(
  raw: unknown,
  fallback: ShowbizAccountType = 'npc',
  authorName = '',
  authorRole = '',
): ShowbizAccountType {
  const val = String(raw || '').trim().toLowerCase() as ShowbizAccountType;
  if (VALID_ACCOUNT_TYPES.has(val)) return val;
  const combined = `${authorName} ${authorRole}`.toLowerCase();
  if (/paparazzi|săn\s*ảnh|chụp\s*lén|dispatch/i.test(combined)) return 'paparazzi';
  if (/tin\s*đồn|hóng\s*biến|dưa|gossip|bóc\s*phốt|blog\s*giải\s*trí/i.test(combined))
    return 'gossip';
  if (/báo|tạp\s*chí|truyền\s*thông|news|entertainment|daily|elle|vogue|sina|sohu/i.test(combined))
    return 'media';
  if (/fanpage|fandom|fc\b|hội\s*fan|trạm\s*tỷ/i.test(combined)) return 'fanpage';
  if (/brand|nhãn\s*hàng|thương\s*hiệu|official|maison|studio|chanel|dior|gucci|prada|ysl|louis/i.test(combined))
    return 'brand';
  if (/idol|ca\s*sĩ|diễn\s*viên|nghệ\s*sĩ|rapper|người\s*mẫu|thực\s*tập\s*sinh/i.test(combined))
    return 'artist';
  if (/minh\s*tinh|ngôi\s*sao|thượng\s*lưu|tài\s*phiệt|celebrity/i.test(combined))
    return 'celebrity';
  return fallback;
}

function normalizeCommentGroup(
  raw: unknown,
  matchedContact: boolean,
  authorName = '',
): ShowbizCommentGroup {
  const val = String(raw || '').trim().toLowerCase() as ShowbizCommentGroup;
  if (VALID_COMMENT_GROUPS.has(val)) return val;
  if (matchedContact) return 'npc';
  const low = authorName.toLowerCase();
  if (/paparazzi|dispatch|săn\s*ảnh|ống\s*kính/i.test(low)) return 'paparazzi';
  if (/báo|news|daily|tạp\s*chí|tin\s*nhanh|hóng\s*biến|gossip|truyền\s*thông|dưa/i.test(low))
    return 'media';
  if (/official|brand|nhãn\s*hàng|maison|chanel|dior|gucci|prada|studio|vn|korea|global/i.test(low))
    return 'brand';
  if (/fan|fc\b|fandom|stan|trạm|bias|team/i.test(low)) return 'fan';
  return 'netizen';
}

export function getShowbizAccountTypeLabel(type?: ShowbizAccountType): string {
  switch (type) {
    case 'artist':
      return 'Nghệ sĩ';
    case 'celebrity':
      return 'Ngôi sao';
    case 'gossip':
      return 'Page hóng biến';
    case 'media':
      return 'Báo giải trí';
    case 'paparazzi':
      return 'Paparazzi';
    case 'fanpage':
      return 'Fanpage';
    case 'brand':
      return 'Nhãn hàng';
    case 'user':
      return 'Cá nhân';
    case 'npc':
    default:
      return 'NPC';
  }
}

export function getShowbizCommentGroupLabel(group?: ShowbizCommentGroup): string {
  switch (group) {
    case 'fan':
      return 'Fan';
    case 'netizen':
      return 'Cư dân mạng';
    case 'media':
      return 'Trang tin';
    case 'paparazzi':
      return 'Paparazzi';
    case 'brand':
      return 'Nhãn hàng';
    case 'npc':
      return 'NPC';
    case 'mc':
      return 'Main';
    default:
      return 'Cư dân mạng';
  }
}

function defaultBadgeForCommentGroup(group: ShowbizCommentGroup): string {
  return getShowbizCommentGroupLabel(group);
}

function detectNotableStoryEvents(state: ArkState, mcName: string): {
  hasNotableEvent: boolean;
  mcPubliclyInvolved: boolean;
  recentSummary: string;
} {
  const recentTurns = (state.turns || []).slice(-4);
  if (!recentTurns.length) {
    return { hasNotableEvent: false, mcPubliclyInvolved: false, recentSummary: '' };
  }
  const snippets = recentTurns
    .map((t) =>
      stripStoryPlanningAndMeta(t.assistant || '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 360),
    )
    .filter(Boolean);
  const combined = snippets.join('\n');
  if (combined.length < 80) {
    return { hasNotableEvent: false, mcPubliclyInvolved: false, recentSummary: combined };
  }

  const publicEventRe =
    /(?:scandal|bê\s*bối|họp\s*báo|thảm\s*đỏ|trao\s*giải|concert|biểu\s*diễn|ra\s*mắt|comeback|debut|lên\s*hot\s*search|trending|bị\s*chụp\s*lén|paparazzi|công\s*bố|tuyên\s*bố|tin\s*đồn|lộ\s*ảnh|đêm\s*tiệc|gala|fashion\s*week|sự\s*kiện\s*lớn|khai\s*máy|đóng\s*máy|công\s*chiếu|tranh\s*cãi|bóc\s*phốt|đăng\s*bài|livestream|tài\s*trợ|đại\s*sứ)/i;
  const hasNotableEvent = publicEventRe.test(combined);
  const latestText = snippets[snippets.length - 1] || '';
  const mcPubliclyInvolved =
    hasNotableEvent &&
    Boolean(mcName) &&
    textMentionsCharacterName(latestText, mcName) &&
    /(?:lên\s*hot\s*search|trending|bị\s*chụp\s*lén|họp\s*báo|thảm\s*đỏ|đăng\s*bài|bị\s*réo\s*tên|scandal|tin\s*đồn)/i.test(
      latestText,
    );

  return {
    hasNotableEvent,
    mcPubliclyInvolved,
    recentSummary: snippets.slice(-2).join('\n'),
  };
}

const SHOWBIZ_DM_DEDUP_WINDOW_MS = 5000;
const showbizDmInFlightKeys = new Set<string>();
const showbizDmRecentSuccessAt = new Map<string, number>();

const SHOWBIZ_DM_VI_DIACRITIC_RE =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

const SHOWBIZ_DM_VI_ASCII_HINT_RE =
  /\b(?:chao|cam on|khong|duoc|minh|nha|nhe|nhung|cung|choi|hat|nhac|hop tac|hen|toi nay|ngay mai|anh oi|em oi|ban oi|vay|nhe|luon|lam|qua|roi|chua|dang)\b/i;

const SHOWBIZ_DM_EN_HINT_RE =
  /\b(?:hi|hey|hello|yo|what'?s|how|are|you|we|can|could|would|should|let'?s|collab|track|demo|beat|song|album|love|thanks|thank|please|check|out|meet|studio|work|with|me|my|your|this|that|bro|man|sis|wanna|gonna|really|great|good|night|morning|soon|tonight|tomorrow|amazing|awesome|fire|drop|release|feature|feat|schedule|busy|call|text|miss|hope|hear|back)\b/i;

const SHOWBIZ_INTL_CONTACT_HINT_RE =
  /(?:billboard|grammy|spotify global|us-?uk|hollywood|k-?pop|j-?pop|c-?pop|rapper mỹ|ca sĩ mỹ|nghệ sĩ quốc tế|siêu sao quốc tế|ngôi sao quốc tế|global|american|british|korean|japanese|french|latin|seoul|los angeles|new york|london|paris|tokyo|yg\b|hybe\b|sm ent|jyp\b|roc nation|interscope|republic records|atlantic records|def jam|columbia records|universal music|warner|sony music|blackpink|bts\b|twice\b|aespa|newjeans|stray kids|seventeen|bigbang|exo\b|nct\b)/i;

const SHOWBIZ_VN_CONTACT_HINT_RE =
  /(?:v-?pop|vbiz|việt nam|vietnam|sài gòn|saigon|hà nội|hanoi|tp\.?\s*hcm|rap việt|underground việt)/i;

function normalizeShowbizDmDedupText(text: string): string {
  return String(text || '')
    .normalize('NFC')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function detectShowbizDmUserLanguage(
  userMessage: string,
  history: ShowbizPhoneMessage[],
): 'vi' | 'en' | 'mixed' {
  const sample = String(userMessage || '').trim();
  const hasViDiacritic = SHOWBIZ_DM_VI_DIACRITIC_RE.test(sample);
  const enMatches = sample.match(new RegExp(SHOWBIZ_DM_EN_HINT_RE.source, 'gi')) || [];
  const hasEnStrong = enMatches.length >= 2 || (enMatches.length >= 1 && !hasViDiacritic);
  const hasViAscii = SHOWBIZ_DM_VI_ASCII_HINT_RE.test(sample);

  if (hasViDiacritic && enMatches.length >= 3) {
    return 'mixed';
  }
  if (hasViDiacritic || hasViAscii) {
    return 'vi';
  }
  if (hasEnStrong) {
    return 'en';
  }

  // Tin nhắn quá ngắn hoặc trung tính ("ok", "🔥", "...") -> tham chiếu tin gần nhất của Main
  for (let i = history.length - 1; i >= 0; i--) {
    const m = history[i];
    if (!m.isMc || !m.text) continue;
    if (SHOWBIZ_DM_VI_DIACRITIC_RE.test(m.text)) return 'vi';
    if (SHOWBIZ_DM_EN_HINT_RE.test(m.text)) return 'en';
  }
  return 'vi';
}

function isLikelyInternationalShowbizContact(
  contact: ShowbizPhoneContact,
  state: ArkState,
): boolean {
  const name = String(contact.name || '').trim();
  const known = lookupKnownCelebrityProfile(name);
  const meta = `${name} ${contact.role || ''} ${contact.bio || ''} ${known?.role || ''}`;

  if (SHOWBIZ_DM_VI_DIACRITIC_RE.test(name) || SHOWBIZ_VN_CONTACT_HINT_RE.test(meta)) {
    return false;
  }
  if (SHOWBIZ_INTL_CONTACT_HINT_RE.test(meta)) {
    return true;
  }
  if (known || lookupRealWorldCelebrityFollowers(name)) {
    return true;
  }
  const activeRegion = resolveShowbizRegion(state, state.showbizPhone);
  if (activeRegion && activeRegion !== 'vpop_vietnam') {
    return true;
  }
  return false;
}

function decodeJsonEscapedFragment(raw: string): string {
  return raw
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '')
    .replace(/\\t/g, ' ')
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, '\\');
}

function sanitizeShowbizDmReplyText(raw: string, contactName: string): string {
  let text = stripThinkingAndNoiseBlocks(raw);
  if (!text) return '';

  // Gỡ các thẻ XML/meta bọc ngoài nhưng TUYỆT ĐỐI giữ nguyên câu thoại tiếng Anh & bản dịch tiếng Việt trong ngoặc
  text = text
    .replace(
      /<(?:mvu_state|lk_choices|wave_mind|wave_parallel|parallel_world|parallel-world|story_image_prompts|image_prompts|plan|outline|scratchpad|meta|system|ooc)[^>]*>[\s\S]*?(?:<\/(?:mvu_state|lk_choices|wave_mind|wave_parallel|parallel_world|parallel-world|story_image_prompts|image_prompts|plan|outline|scratchpad|meta|system|ooc)>|$)/gi,
      '',
    )
    .replace(
      /<\/?(?:thinking|thought|reasoning|analysis|internal|plan|outline|meta|system|ooc|scratchpad|response|story|narrative|draft|cot)[^>]*>/gi,
      '',
    )
    .replace(/^```(?:json|text|markdown)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  // Nếu còn thẻ đóng mồ côi dạng `</thinking>` ở giữa, lấy phần nội dung sau nó
  const orphanCloseIdx = text.search(
    /<\/(?:thinking|thought|reasoning|analysis|internal)>/i,
  );
  if (orphanCloseIdx >= 0) {
    const afterTag = text
      .slice(orphanCloseIdx)
      .replace(/^<\/(?:thinking|thought|reasoning|analysis|internal)>\s*/i, '')
      .trim();
    if (afterTag) text = afterTag;
  }

  // Gỡ tiền tố tên nhân vật đầu tin nhắn ("Lisa: ..." -> "...")
  if (contactName) {
    text = text.replace(
      new RegExp(
        `^${contactName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*[:：-]\\s*`,
        'i',
      ),
      '',
    );
  }

  // Chỉ gỡ cặp dấu ngoặc kép bọc trọn toàn bộ chuỗi (không cắt ngoặc kép nội bộ hay ngoặc dịch nghĩa)
  if (
    (text.startsWith('"') && text.endsWith('"') && text.indexOf('"', 1) === text.length - 1) ||
    (text.startsWith('“') && text.endsWith('”') && text.indexOf('”', 1) === text.length - 1)
  ) {
    text = text.slice(1, -1).trim();
  }

  return text
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function looksLikeRawBrokenDmJson(text: string): boolean {
  const t = text.trim();
  if (!t) return false;
  if (
    t.startsWith('{') &&
    /(?:"replyMode"|"deliveryNote"|"proxySenderName"|"text"|"reply"|"message")/i.test(t)
  ) {
    return true;
  }
  return false;
}

function extractShowbizDmPayloadFromRaw(
  rawResponse: string,
  contact: ShowbizPhoneContact,
  storyCondition: ShowbizContactStoryCondition,
): {
  cleanedReply: string;
  replyMode: ShowbizDmDeliveryMode;
  deliveryNote: string;
  proxySenderName: string;
  needsRetry: boolean;
} {
  const rawCleaned = stripThinkingAndNoiseBlocks(rawResponse);
  if (!rawCleaned) {
    return {
      cleanedReply: '',
      replyMode: 'normal',
      deliveryNote: '',
      proxySenderName: '',
      needsRetry: true,
    };
  }

  const parsedObj = parseShowbizJsonSafe<{
    replyMode?: string;
    deliveryNote?: string;
    proxySenderName?: string;
    reply?: string;
    text?: string;
    message?: string;
    content?: string;
  }>(rawCleaned, 'DM-Reply');

  let replyMode: ShowbizDmDeliveryMode = 'normal';
  let deliveryNote = '';
  let proxySenderName = '';
  let candidateText = '';
  let needsRetry = false;

  if (parsedObj && typeof parsedObj === 'object' && !Array.isArray(parsedObj)) {
    const rawMode = String(parsedObj.replyMode || '').trim().toLowerCase();
    if (
      rawMode === 'normal' ||
      rawMode === 'delayed' ||
      rawMode === 'no_reply' ||
      rawMode === 'proxy_reply'
    ) {
      replyMode = rawMode;
    }
    if (typeof parsedObj.deliveryNote === 'string') {
      deliveryNote = parsedObj.deliveryNote.trim().slice(0, 140);
    }
    if (typeof parsedObj.proxySenderName === 'string') {
      proxySenderName = parsedObj.proxySenderName.trim().slice(0, 80);
    }
    const unwrapped =
      parsedObj.text ||
      parsedObj.reply ||
      parsedObj.message ||
      parsedObj.content;
    if (typeof unwrapped === 'string' && unwrapped.trim()) {
      candidateText = unwrapped.trim();
    } else if (replyMode !== 'no_reply') {
      needsRetry = true;
    }
  } else {
    // Fallback cho trường hợp JSON bị cắt cụt hoặc lỗi ngoặc kép bên trong tiếng Việt
    if (looksLikeRawBrokenDmJson(rawCleaned)) {
      const recoveredMatch =
        /"(?:text|reply|message|content)"\s*:\s*"((?:[^"\\]|\\.)+)(?:"|$)/i.exec(
          rawCleaned,
        );
      const recoveredModeMatch =
        /"replyMode"\s*:\s*"(normal|delayed|no_reply|proxy_reply)"/i.exec(rawCleaned);
      const recoveredNoteMatch =
        /"deliveryNote"\s*:\s*"((?:[^"\\]|\\.)*)"/i.exec(rawCleaned);
      const recoveredProxyMatch =
        /"proxySenderName"\s*:\s*"((?:[^"\\]|\\.)*)"/i.exec(rawCleaned);

      if (recoveredModeMatch?.[1]) {
        replyMode = recoveredModeMatch[1].toLowerCase() as ShowbizDmDeliveryMode;
      }
      if (recoveredNoteMatch?.[1]) {
        deliveryNote = decodeJsonEscapedFragment(recoveredNoteMatch[1]).trim().slice(0, 140);
      }
      if (recoveredProxyMatch?.[1]) {
        proxySenderName = decodeJsonEscapedFragment(recoveredProxyMatch[1]).trim().slice(0, 80);
      }
      if (recoveredMatch?.[1]) {
        candidateText = decodeJsonEscapedFragment(recoveredMatch[1]).trim();
      } else {
        needsRetry = true;
      }
    } else {
      // Model trả thẳng plain text (không bọc JSON) -> dùng trực tiếp nhưng giữ đồng bộ tình trạng truyện
      candidateText = rawCleaned;
      if (storyCondition.cannotReplyDirectly) {
        replyMode = 'no_reply';
      } else if (storyCondition.delayedReply) {
        replyMode = 'delayed';
      }
    }
  }

  // Hàng rào an toàn: nếu nhân vật đang cấp cứu/hôn mê/mất liên lạc rõ ràng mà model vẫn lỡ trả "normal"
  if (storyCondition.cannotReplyDirectly && replyMode === 'normal') {
    if (proxySenderName) {
      replyMode = 'proxy_reply';
    } else {
      replyMode = 'no_reply';
      deliveryNote =
        deliveryNote ||
        (storyCondition.kind === 'hospitalized_or_injured'
          ? `Đã gửi · Chưa xem (${storyCondition.badgeLabel})`
          : `Đã gửi · Không thể liên lạc (${storyCondition.badgeLabel})`);
      candidateText =
        storyCondition.kind === 'hospitalized_or_injured'
          ? `Tin nhắn đã được gửi tới máy của ${contact.name}, nhưng chưa có dấu hiệu đã đọc — ${contact.name} hiện đang trong tình trạng ${storyCondition.badgeLabel.toLowerCase()} theo diễn biến truyện.`
          : `Tin nhắn chưa thể kết nối tới ${contact.name} (${storyCondition.badgeLabel.toLowerCase()} theo mạch truyện hiện tại).`;
      needsRetry = false;
    }
  }

  if (replyMode === 'delayed' && !deliveryNote) {
    deliveryNote = storyCondition.badgeLabel
      ? `Phản hồi trễ · ${storyCondition.badgeLabel}`
      : 'Phản hồi trễ';
  }
  if (replyMode === 'no_reply' && !deliveryNote) {
    deliveryNote = storyCondition.badgeLabel
      ? `Đã gửi · Chưa xem (${storyCondition.badgeLabel})`
      : 'Đã gửi · Chưa có phản hồi';
    if (!candidateText) {
      candidateText = `Tin nhắn đã được gửi tới ${contact.name}, nhưng hiện chưa có phản hồi.`;
    }
  }
  if (replyMode === 'proxy_reply') {
    if (!proxySenderName) {
      proxySenderName = 'Người cầm máy hộ';
    }
    if (!deliveryNote) {
      deliveryNote = `${proxySenderName} trả lời thay`;
    }
  }

  const cleanedReply = sanitizeShowbizDmReplyText(candidateText, contact.name);
  if (!cleanedReply || looksLikeRawBrokenDmJson(cleanedReply)) {
    return {
      cleanedReply: '',
      replyMode,
      deliveryNote,
      proxySenderName,
      needsRetry: true,
    };
  }

  return {
    cleanedReply,
    replyMode,
    deliveryNote,
    proxySenderName,
    needsRetry,
  };
}

export async function sendShowbizDmWithAi(
  state: ArkState,
  contact: ShowbizPhoneContact,
  history: ShowbizPhoneMessage[],
  userMessage: string,
): Promise<{
  ok: boolean;
  reply?: string;
  replyMode?: ShowbizDmDeliveryMode;
  deliveryNote?: string;
  proxySenderName?: string;
  storyCondition?: ShowbizContactStoryCondition;
  modelUsed?: string;
  error?: string;
}> {
  const trimmedUserMessage = String(userMessage || '').trim();
  const storyCondition = resolveShowbizContactStoryCondition(contact, state);
  if (!trimmedUserMessage) {
    return {
      ok: false,
      storyCondition,
      error: 'Nội dung tin nhắn đang trống.',
    };
  }

  const normalizedMsgKey = normalizeShowbizDmDedupText(trimmedUserMessage);
  const dedupKey = `${String(contact.id || contact.name || '').trim()}::${normalizedMsgKey}`;
  const nowTs = Date.now();

  // Dọn khóa quá hạn để tránh phình bộ nhớ
  for (const [k, ts] of showbizDmRecentSuccessAt.entries()) {
    if (nowTs - ts > 30_000) {
      showbizDmRecentSuccessAt.delete(k);
    }
  }

  // Chống gửi trùng lặp 2 lần cùng một tin nhắn (đang gửi song song hoặc bấm đúp trong thời gian ngắn)
  if (showbizDmInFlightKeys.has(dedupKey)) {
    return {
      ok: false,
      storyCondition,
      error: 'Tin nhắn này đang được gửi, vui lòng chờ phản hồi.',
    };
  }
  const lastSuccessTs = showbizDmRecentSuccessAt.get(dedupKey);
  if (
    typeof lastSuccessTs === 'number' &&
    nowTs - lastSuccessTs < SHOWBIZ_DM_DEDUP_WINDOW_MS
  ) {
    return {
      ok: false,
      storyCondition,
      error: 'Tin nhắn giống hệt vừa được gửi, đã bỏ qua lượt gửi trùng lặp.',
    };
  }

  showbizDmInFlightKeys.add(dedupKey);
  try {
    const effectiveState = buildShowbizPhoneEffectiveState(state);
    const mc = getShowbizMcProfile(state);
    const storyContext = buildCompactStoryContextForPhone(state, {
      focusContacts: [contact],
      mode: 'dm',
    });

    // Loại bỏ bản sao tin nhắn vừa gửi ở cuối `history` (UI đã append sẵn `mcMsg` vào `nextHistory`)
    // và gộp các tin nhắn MC trùng lặp liên tiếp để AI không bị nhận 2 lần cùng một câu.
    const priorHistory = [...history];
    while (priorHistory.length > 0) {
      const tail = priorHistory[priorHistory.length - 1];
      if (
        tail.isMc &&
        !tail.isSystemNotice &&
        normalizeShowbizDmDedupText(tail.text) === normalizedMsgKey
      ) {
        priorHistory.pop();
      } else {
        break;
      }
    }

    const dedupedHistory: ShowbizPhoneMessage[] = [];
    for (const m of priorHistory.slice(-14)) {
      const prev = dedupedHistory[dedupedHistory.length - 1];
      if (
        prev &&
        prev.isMc &&
        m.isMc &&
        !prev.isSystemNotice &&
        !m.isSystemNotice &&
        normalizeShowbizDmDedupText(prev.text) === normalizeShowbizDmDedupText(m.text)
      ) {
        continue;
      }
      dedupedHistory.push(m);
    }

    const formatHistoryLines = (list: ShowbizPhoneMessage[]): string =>
      list
        .map((m) => {
          if (m.isSystemNotice) {
            return `[Trạng thái hệ thống]: ${m.deliveryNote ? `${m.deliveryNote} — ` : ''}${m.text}`;
          }
          const speaker = m.isMc
            ? mc.name
            : m.deliveryMode === 'proxy_reply' && m.proxySenderName
              ? `${m.proxySenderName} (dùng máy ${contact.name})`
              : contact.name;
          return `${speaker}: ${m.text}${m.liked ? ' [♥ đã thả tim]' : ''}`;
        })
        .join('\n');

    const recentMsgs = formatHistoryLines(dedupedHistory);
    const userLang = detectShowbizDmUserLanguage(trimmedUserMessage, dedupedHistory);
    const isIntlContact = isLikelyInternationalShowbizContact(contact, state);

    const languageRuleBlock = isIntlContact
      ? userLang === 'en'
        ? `- NGÔN NGỮ DM SONG NGỮ: "${contact.name}" là nghệ sĩ/nhân vật quốc tế và người chơi đang nhắn bằng tiếng Anh. Hãy trả lời tự nhiên bằng tiếng Anh đúng phong cách nghệ sĩ quốc tế (ngắn gọn 1–4 câu, đời thường).`
        : `- NGÔN NGỮ DM SONG NGỮ: Người chơi có thể nhắn bằng tiếng Việt hoặc tiếng Anh đều hợp lệ và PHẢI được phản hồi đầy đủ. Vì "${contact.name}" là nghệ sĩ/nhân vật quốc tế còn người chơi nhắn tiếng Việt, bạn có thể chọn 1 trong 2 cách tự nhiên nhất theo ngữ cảnh: (a) trả lời bằng tiếng Anh tự nhiên KÈM dịch nghĩa tiếng Việt ngắn gọn trong ngoặc đơn ngay sau đó — VD: "Sounds fire, send me the demo tonight! (Nghe cháy đấy, tối nay gửi bản demo cho tôi nhé!)", HOẶC (b) trả lời thẳng bằng tiếng Việt tự nhiên nếu mạch truyện cho thấy hai người đang nói chuyện tiếng Việt.`
      : userLang === 'en'
        ? `- NGÔN NGỮ DM SONG NGỮ: Người chơi đang nhắn bằng tiếng Anh — hãy hiểu chính xác và trả lời hoàn toàn tự nhiên (có thể đáp lại bằng tiếng Anh tự nhiên hoặc tiếng Việt pha tiếng Anh đúng tính cách "${contact.name}").`
        : `- NGÔN NGỮ DM: Người chơi đang nhắn bằng tiếng Việt — hãy phản hồi tự nhiên, mượt mà bằng tiếng Việt đúng tính cách "${contact.name}" (có thể pha chút tiếng Anh chuyên ngành showbiz/âm nhạc nếu hợp nhân vật).`;

    const familiarityAndProximity = resolveShowbizContactFamiliarityAndProximity(
      contact,
      state,
    );

    const conditionRuleBlock =
      storyCondition.kind === 'with_mc'
        ? `- BỐI CẢNH ĐỒNG HÀNH TRỰC TIẾP: Hiện tại "${contact.name}" đang ĐI CÙNG / Ở NGAY CẠNH "${mc.name}" trong lượt truyện mới nhất (${storyCondition.evidenceSnippet || 'đang ở cùng một không gian cụ thể'}). BẮT BUỘC chọn "replyMode": "normal" (phản hồi tức thì, TUYỆT ĐỐI KHÔNG nói đang bận quay/lịch trình ở nơi khác!) và thể hiện rõ nhận thức rằng hai người đang ở ngay bên nhau.`
        : storyCondition.kind === 'hospitalized_or_injured' &&
            storyCondition.cannotReplyDirectly
          ? `- CẢNH BÁO TÌNH TRẠNG THỰC TẾ CẤP BÁCH CỦA "${contact.name}": ${storyCondition.detail}. TUYỆT ĐỐI KHÔNG để "${contact.name}" tự cầm máy trả lời bình thường như đang khỏe mạnh rảnh rỗi! BẮT BUỘC chọn 1 trong 2 phương án hợp logic nhất: (a) "replyMode": "no_reply" (tin nhắn đã gửi nhưng chưa xem/không thể trả lời vì đang cấp cứu/hôn mê/chấn thương nặng) HOẶC (b) "replyMode": "proxy_reply" (quản lý, trợ lý, người nhà hoặc nhân viên y tế hợp bối cảnh cầm máy nhắn ngắn gọn báo tình hình thay).`
          : storyCondition.kind === 'unreachable'
            ? `- CẢNH BÁO MẤT LIÊN LẠC CỦA "${contact.name}": ${storyCondition.detail}. TUYỆT ĐỐI KHÔNG giả vờ "${contact.name}" tự nhắn lại ngay! Hãy chọn "replyMode": "no_reply" (đã gửi nhưng chưa nhận/chưa xem vì tắt máy/mất liên lạc/trên máy bay...) trừ khi ngữ cảnh truyện ghi rõ có người cầm máy giúp ("proxy_reply").`
            : storyCondition.kind === 'hospitalized_or_injured'
              ? `- TÌNH TRẠNG SỨC KHỎE TRONG TRUYỆN CỦA "${contact.name}": ${storyCondition.detail}. Phải phản ánh đúng việc đang bị thương/nghỉ ở viện: chọn "delayed" (trả lời ngắn, yếu hoặc trễ), "no_reply" (đang nghỉ chưa cầm máy) hoặc "proxy_reply" (người chăm sóc/quản lý trả lời thay).`
              : storyCondition.kind === 'busy_schedule'
                ? `- LỊCH TRÌNH TRONG TRUYỆN CỦA "${contact.name}": ${storyCondition.detail}. Hãy chọn "delayed" (nhắn vội/ngắn giữa giờ nghỉ quay/họp kèm ghi chú trễ) HOẶC "no_reply" nếu cảnh truyện cho thấy họ không thể chạm điện thoại lúc này.`
                : storyCondition.kind === 'crisis_or_tension'
                  ? `- BIẾN CỐ / THAY ĐỔI QUAN HỆ TRONG TRUYỆN CỦA "${contact.name}": ${storyCondition.detail}. Phản hồi PHẢI đổi thái độ/sắc thái cho khớp tuyệt đối với biến cố đó (lạnh nhạt, dè chừng, căng thẳng, tổn thương, giữ khoảng cách hoặc im lặng chưa rep nếu hợp lý) — cấm tỏ ra vô tư như chưa từng có chuyện gì xảy ra.`
                  : `- Nếu diễn biến truyện gần nhất cho thấy "${contact.name}" vừa gặp chấn thương nặng, nhập viện, tắt máy, bận quay không cầm máy được hay đang chiến tranh lạnh: BẮT BUỘC chọn đúng "replyMode" ("no_reply", "proxy_reply" hoặc "delayed") thay vì ép họ nhắn bình thường.`;

    const systemPrompt = [
      `Bạn đang mô phỏng phản hồi tin nhắn riêng (DM) qua Điện thoại Showbiz khi CHỦ ĐIỆN THOẠI "${mc.name}" (${mc.handle}) nhắn cho "${contact.name}".`,
      'Quy tắc bắt buộc:',
      `- Người đang nhắn tin tới CHẮC CHẮN là tài khoản "${mc.name}" (${mc.handle}). Tuyệt đối KHÔNG gọi nhầm "${mc.name}" thành tên bất kỳ NPC phụ hay nhân vật nào khác trong save.`,
      mc.hasCustomSocialIdentity
        ? `- Chủ máy đang dùng tên hiển thị MXH/nghệ danh "${mc.name}" (${mc.handle}); hãy gọi theo "${mc.name}" và KHÔNG tự ý để lộ tên thật "${mc.realName}" hay tag mặc định "${mc.defaultHandle}" trên khung chat.`
        : '',
      `- Chỉ dùng đúng mối quan hệ, ký ức (kể cả ký ức DM/Chat nhóm đã lưu) và ngữ cảnh thực tế giữa "${contact.name}" và "${mc.name}".`,
      '- KIỂM CHỨNG VỊ TRÍ & MỨC ĐỘ QUEN BIẾT THỰC TẾ (TUYỆT ĐỐI KHÔNG ĐƯỢC VI PHẠM):',
      familiarityAndProximity.promptDirective,
      languageRuleBlock,
      '- ĐỒNG BỘ TUYỆT ĐỐI VỚI TÌNH TRẠNG THỰC TẾ TRONG TRUYỆN:',
      conditionRuleBlock,
      '- Trả lời đúng tính cách, giọng điệu đời thường/showbiz hiện đại của save này. TUYỆT ĐỐI KHÔNG lồng ghép yếu tố tu tiên, kiếm hiệp, cảnh giới, linh khí hay Kho đồ Phong Vật Chí.',
      '- Viết tự nhiên như tin nhắn điện thoại thực tế (ngắn gọn 1–4 câu, có thể ngắt dòng tự nhiên, không viết văn trần thuật ngôi thứ ba, không dùng thẻ XML/meta).',
      '- Suy nghĩ thật gọn (không phân tích dài dòng) và xuất thẳng DUY NHẤT 1 JSON hợp lệ (thoát dấu ngoặc kép \\" nếu có trong text) theo mẫu:',
      '{"replyMode":"normal|delayed|no_reply|proxy_reply","deliveryNote":"Nhãn ngắn trạng thái gửi/nhận (để trống nếu normal)","proxySenderName":"Tên hoặc vai trò người cầm máy trả lời thay nếu replyMode=proxy_reply, ngược lại để trống","text":"Nội dung tin nhắn trả lời (bắt buộc không để trống)"}',
    ]
      .filter(Boolean)
      .join('\n');

    const promptText = [
      storyContext,
      `\nThông tin nhanh cuộc trò chuyện riêng (DM):`,
      `- Chủ điện thoại / Người gửi: ${mc.name} (${mc.handle})${mc.role ? ` · ${mc.role}` : ''}`,
      `- Đối phương nhận tin: ${contact.name}${contact.role ? ` (${contact.role})` : ''}`,
      `- Vị trí / Khoảng cách hiện tại: ${familiarityAndProximity.proximityLabel}`,
      `- Mức độ quen biết thực tế: ${familiarityAndProximity.familiarityLabel}`,
      storyCondition.kind !== 'normal'
        ? `- TÌNH TRẠNG HIỆN TẠI TRONG TRUYỆN CỦA ${contact.name}: [${storyCondition.badgeLabel}] ${storyCondition.detail}`
        : '',
      recentMsgs
        ? `\nLịch sử tin nhắn trước đó giữa ${mc.name} và ${contact.name}:\n${recentMsgs}`
        : '',
      `\nTin nhắn mới nhất từ ${mc.name} (${mc.handle}): ${trimmedUserMessage}`,
      `\nHãy phản hồi tự nhiên, tuân thủ tuyệt đối vị trí & mức độ quen biết thực tế ở trên, và xuất duy nhất JSON hợp lệ:`,
    ]
      .filter(Boolean)
      .join('\n');

    // Lượt 1: tăng maxOutputTokens lên 3200 để tránh model thinking/tiếng Việt bị cạn token gây rỗng
    const firstRes = await callAiJsonOrTextDetailed(effectiveState, promptText, {
      systemPrompt,
      taskSlot: 'showbizPhone',
      timeoutMs: 48000,
      maxTokens: 3200,
      logPrefix: '[ShowbizPhone:DM]',
    });

    let lastModelUsed = firstRes.modelUsed;
    let lastError = firstRes.errorMessage;
    let extracted =
      firstRes.ok && firstRes.text
        ? extractShowbizDmPayloadFromRaw(firstRes.text, contact, storyCondition)
        : null;

    // Tự động retry đúng 1 lần nếu response rỗng, lỗi mạng/empty hoặc lỗi JSON không bóc được text
    const shouldAutoRetry =
      firstRes.errorKind !== 'no_proxy' &&
      firstRes.errorKind !== 'aborted' &&
      (!firstRes.ok || !firstRes.text || !extracted || extracted.needsRetry || !extracted.cleanedReply);

    if (shouldAutoRetry) {
      console.warn(
        `[ShowbizPhone:DM] Lượt 1 trả về rỗng hoặc lỗi JSON (${firstRes.errorMessage || 'empty/parse'}) -> tự động thử lại 1 lần với maxTokens=4096.`,
      );
      const compactHistory = formatHistoryLines(dedupedHistory.slice(-6));
      const retrySystemPrompt = [
        `Nhập vai "${contact.name}"${contact.role ? ` (${contact.role})` : ''} nhắn tin DM trả lời "${mc.name}" (${mc.handle}) trong bối cảnh showbiz hiện đại.`,
        languageRuleBlock,
        conditionRuleBlock,
        '- Viết ngắn gọn 1–3 câu tự nhiên như tin nhắn thật, không văn tả cảnh, không suy luận dài dòng.',
        '- Trả về DUY NHẤT JSON hợp lệ: {"replyMode":"normal|delayed|no_reply|proxy_reply","deliveryNote":"","proxySenderName":"","text":"Nội dung tin nhắn trả lời"}',
      ].join('\n');

      const retryPromptText = [
        storyCondition.kind !== 'normal'
          ? `Tình trạng hiện tại của ${contact.name}: [${storyCondition.badgeLabel}] ${storyCondition.detail}`
          : '',
        compactHistory ? `Tin nhắn gần nhất trước đó:\n${compactHistory}` : '',
        `Tin nhắn mới từ ${mc.name}: ${trimmedUserMessage}`,
        `Xuất ngay JSON phản hồi của ${contact.name}:`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const retryRes = await callAiJsonOrTextDetailed(
        effectiveState,
        retryPromptText,
        {
          systemPrompt: retrySystemPrompt,
          taskSlot: 'showbizPhone',
          timeoutMs: 48000,
          maxTokens: 4096,
          logPrefix: '[ShowbizPhone:DM:Retry]',
        },
      );

      lastModelUsed = retryRes.modelUsed || lastModelUsed;
      if (retryRes.errorMessage) {
        lastError = retryRes.errorMessage;
      }
      if (retryRes.ok && retryRes.text) {
        extracted = extractShowbizDmPayloadFromRaw(
          retryRes.text,
          contact,
          storyCondition,
        );
      }
    }

    if (!extracted || !extracted.cleanedReply) {
      return {
        ok: false,
        storyCondition,
        modelUsed: lastModelUsed,
        error: lastError || 'Phản hồi DM trả về rỗng sau khi đã tự động thử lại.',
      };
    }

    showbizDmRecentSuccessAt.set(dedupKey, Date.now());
    return {
      ok: true,
      reply: extracted.cleanedReply,
      replyMode: extracted.replyMode,
      deliveryNote: extracted.deliveryNote || undefined,
      proxySenderName: extracted.proxySenderName || undefined,
      storyCondition,
      modelUsed: lastModelUsed,
    };
  } finally {
    showbizDmInFlightKeys.delete(dedupKey);
  }
}

export async function sendShowbizGroupMessageWithAi(
  state: ArkState,
  group: ShowbizPhoneGroup,
  members: ShowbizPhoneContact[],
  userMessage?: string,
): Promise<{
  ok: boolean;
  replies?: Array<{ contactId: string; senderName: string; text: string }>;
  modelUsed?: string;
  error?: string;
}> {
  if (!members.length) {
    return {
      ok: false,
      error: 'Nhóm chưa có thành viên NPC nào. Hãy thêm thành viên trước.',
    };
  }

  const effectiveState = buildShowbizPhoneEffectiveState(state);
  const mc = getShowbizMcProfile(state);
  const storyContext = buildCompactStoryContextForPhone(state, {
    focusContacts: members,
    mode: 'group',
  });

  const memberBrief = members
    .map((m) => {
      const cond = resolveShowbizContactStoryCondition(m, state);
      const condTag =
        cond.kind !== 'normal'
          ? ` · [TÌNH TRẠNG TRONG TRUYỆN: ${cond.badgeLabel}${cond.cannotReplyDirectly ? ' — KHÔNG THỂ TỰ NHẮN LÚC NÀY' : ''}]`
          : '';
      return `- [id=${m.id}] ${m.name}${m.role ? ` (${m.role})` : ''}${m.relation ? ` · Quan hệ với ${mc.name}: ${m.relation}` : ''}${condTag}${m.bio ? ` · ${m.bio}` : ''}${m.memoryNotes?.length ? ` · Trí nhớ gần đây: ${m.memoryNotes.slice(-2).join(' | ')}` : ''}`;
    })
    .join('\n');

  const recentMsgs = group.messages
    .slice(-16)
    .map(
      (m) =>
        `${m.isMc ? mc.name : m.senderName}: ${m.text}${m.liked ? ' [♥ đã thả tim]' : ''}`,
    )
    .join('\n');

  const systemPrompt = [
    `Bạn mô phỏng phòng Chat Nhóm "${group.name}" trên Điện thoại Showbiz của tài khoản "${mc.name}" (${mc.handle}).`,
    `Mọi tin nhắn từ phía người chơi trong nhóm ĐỀU do tài khoản "${mc.name}" (${mc.handle}) gửi. Tuyệt đối không gọi nhầm "${mc.name}" bằng tên NPC phụ khác và chỉ dùng đúng quan hệ thực tế + trí nhớ đã lưu của từng thành viên với chủ máy.`,
    mc.hasCustomSocialIdentity
      ? `Chủ máy đang dùng tên hiển thị "${mc.name}" (${mc.handle}); hãy gọi theo "${mc.name}" / "${mc.handle}" và KHÔNG để lộ tên thật "${mc.realName}" hay tag mặc định "${mc.defaultHandle}" trong nhóm chat.`
      : '',
    'ĐỒNG BỘ TÌNH TRẠNG THỰC TẾ TRONG TRUYỆN: Thành viên nào đang bị thương nặng, nhập viện/cấp cứu, hôn mê hoặc mất liên lạc TUYỆT ĐỐI KHÔNG tự vào nhóm nhắn đùa bình thường; các thành viên còn lại trong nhóm có thể lo lắng hỏi thăm, cập nhật tin từ bệnh viện/quản lý hoặc phản ứng đúng với biến cố/rạn nứt đang diễn ra.',
    'Hãy chọn 1 đến 3 thành viên phù hợp nhất (đang có khả năng cầm máy hợp logic) trong danh sách thành viên để lần lượt trả lời đúng tính cách, có tương tác qua lại tự nhiên như nhóm chat đoàn phim/đồng nghiệp/bạn bè hiện đại.',
    'TÁCH BẠCH NGỮ CẢNH: Giữ 100% không khí đời thường & showbiz hiện đại; TUYỆT ĐỐI KHÔNG nhắc tới tu tiên, kiếm hiệp, cảnh giới, linh khí hay Kho đồ Phong Vật Chí.',
    'Trả về DUY NHẤT JSON hợp lệ theo định dạng:',
    '{"replies":[{"memberId":"...","senderName":"...","text":"..."}]}',
    'Mỗi tin nhắn ngắn gọn 1–3 câu tiếng Việt tự nhiên, đúng tính cách, không dùng văn miêu tả ngôi thứ 3.',
  ]
    .filter(Boolean)
    .join('\n');

  const promptText = [
    storyContext,
    `\nTên nhóm: ${group.name}${group.topic ? ` · Chủ đề: ${group.topic}` : ''}`,
    `Tài khoản chủ điện thoại trong nhóm: ${mc.name} (${mc.handle})`,
    `Danh sách thành viên NPC trong nhóm:\n${memberBrief}`,
    recentMsgs ? `\nTin nhắn gần đây trong nhóm:\n${recentMsgs}` : '',
    userMessage?.trim()
      ? `\n${mc.name} (${mc.handle}) vừa nhắn vào nhóm: "${userMessage.trim()}"`
      : `\nHãy để 2–3 thành viên tự nhiên trao đổi chuyện công việc, lịch trình, hậu trường hoặc tin giải trí trong nhóm (không bắt buộc xoay quanh ${mc.name} trừ khi tự nhiên với ngữ cảnh).`,
  ]
    .filter(Boolean)
    .join('\n');

  const res = await callAiJsonOrTextDetailed(effectiveState, promptText, {
    systemPrompt,
    taskSlot: 'showbizPhone',
    timeoutMs: 50000,
    maxTokens: 1600,
    logPrefix: '[ShowbizPhone:Group]',
  });

  if (!res.ok || !res.text) {
    return {
      ok: false,
      modelUsed: res.modelUsed,
      error: res.errorMessage || 'Không nhận được phản hồi chat nhóm từ AI.',
    };
  }

  const parsed = parseShowbizJsonSafe<{
    replies?: Array<{ memberId?: string; senderName?: string; text?: string }>;
  }>(res.text, 'Group');

  const rawReplies = Array.isArray(parsed?.replies)
    ? parsed.replies
    : Array.isArray(parsed)
      ? (parsed as Array<{ memberId?: string; senderName?: string; text?: string }>)
      : [];

  const matchedReplies: Array<{
    contactId: string;
    senderName: string;
    text: string;
  }> = [];

  for (const item of rawReplies.slice(0, 3)) {
    const text = String(item?.text || '').trim();
    if (!text) continue;
    const byId = members.find((m) => m.id === item.memberId);
    const byName =
      byId ||
      members.find(
        (m) =>
          normalizeCharacterKey(m.name) ===
          normalizeCharacterKey(item.senderName || ''),
      ) ||
      members[matchedReplies.length % members.length];

    matchedReplies.push({
      contactId: byName.id,
      senderName: byName.name,
      text,
    });
  }

  if (!matchedReplies.length) {
    // Fallback phân tích từng dòng "Tên: nội dung" nếu custom model trả plain text
    const cleanPlain = stripStoryPlanningAndMeta(
      stripThinkingAndNoiseBlocks(res.text),
    ).trim();
    const lines = cleanPlain
      .split(/\r?\n+/)
      .map((l) => l.replace(/^[-*•\d.)\s]+/, '').trim())
      .filter((l) => l.length >= 3);

    for (const line of lines.slice(0, 3)) {
      const m = line.match(/^([^:：]{2,36})\s*[:：]\s*(.+)$/);
      if (m) {
        const speakerName = m[1].trim();
        const msgText = m[2].trim();
        if (!msgText) continue;
        const foundMember =
          members.find(
            (mem) =>
              normalizeCharacterKey(mem.name) ===
                normalizeCharacterKey(speakerName) ||
              textMentionsCharacterName(speakerName, mem.name),
          ) || members[matchedReplies.length % members.length];
        matchedReplies.push({
          contactId: foundMember.id,
          senderName: foundMember.name,
          text: msgText.slice(0, 360),
        });
      }
    }

    if (!matchedReplies.length && cleanPlain) {
      matchedReplies.push({
        contactId: members[0].id,
        senderName: members[0].name,
        text: cleanPlain.slice(0, 380),
      });
    }
  }

  if (!matchedReplies.length) {
    return {
      ok: false,
      modelUsed: res.modelUsed,
      error: 'Phản hồi chat nhóm trả về rỗng.',
    };
  }

  return {
    ok: true,
    replies: matchedReplies,
    modelUsed: res.modelUsed,
  };
}

interface RawFeedPostPayload {
  authorId?: string;
  authorName?: string;
  authorHandle?: string;
  authorRole?: string;
  authorType?: string;
  verified?: boolean;
  isDrama?: boolean;
  content?: string;
  locationTag?: string;
  hashtags?: string[];
  likes?: number;
  shares?: number;
  comments?: Array<{
    authorId?: string;
    authorName?: string;
    authorHandle?: string;
    authorGroup?: string;
    authorBadge?: string;
    text?: string;
    likes?: number;
  }>;
}

const SHOWBIZ_DRAMA_KEYWORD_RE =
  /(?:drama|scandal|bê\s*bối|bóc\s*phốt|\bphốt\b|tin\s*đồn|hóng\s*biến|paparazzi|săn\s*ảnh|lộ\s*ảnh|lộ\s*tin\s*nhắn|hẹn\s*hò\s*bí\s*mật|bị\s*bắt\s*gặp|khẩu\s*chiến|đấu\s*tố|tố\s*cáo|trà\s*xanh|cắm\s*sừng|đại\s*chiến|tẩy\s*chay|nghi\s*vấn|rạn\s*nứt|chèn\s*ép|cạch\s*mặt|tranh\s*cãi\s*nảy\s*lửa|anti-?fan|gossip|dispatch|rumor)/i;

/**
 * Nhận diện bài đăng thuộc nhóm drama/scandal/tin đồn/paparazzi để phục vụ bộ lọc "Ẩn/Hiện drama".
 * Luôn giữ nguyên bài đăng do chính MC đăng (trả về false).
 */
export function isShowbizDramaPost(
  post: Pick<
    ShowbizPhonePost,
    | 'isMc'
    | 'isDrama'
    | 'authorType'
    | 'authorName'
    | 'authorRole'
    | 'content'
    | 'locationTag'
    | 'hashtags'
  >,
): boolean {
  if (post.isMc) return false;
  if (typeof post.isDrama === 'boolean') return post.isDrama;
  if (post.authorType === 'gossip' || post.authorType === 'paparazzi') {
    return true;
  }
  const combined = [
    post.authorName,
    post.authorRole,
    post.locationTag,
    post.content,
    ...(post.hashtags || []),
  ]
    .filter(Boolean)
    .join(' ');
  return SHOWBIZ_DRAMA_KEYWORD_RE.test(combined);
}

function buildFallbackFeedPostFromPlainText(
  plainText: string,
  sampleContacts: ShowbizPhoneContact[],
  hideDrama = false,
): ShowbizPhonePost[] {
  const clean = stripStoryPlanningAndMeta(
    stripThinkingAndNoiseBlocks(plainText),
  ).trim();
  const now = Date.now();
  const firstContact = sampleContacts[0];
  const content =
    clean.length >= 20
      ? clean.slice(0, 520)
      : hideDrama
        ? 'Lịch trình tuần lễ thời trang và chuỗi dự án phim/âm nhạc tháng này đang được các ê-kíp gấp rút hoàn thiện, nhiều nghệ sĩ chia sẻ hậu trường tập luyện đầy hứng khởi.'
        : 'Hậu trường tuần lễ thời trang & lịch comeback tháng này đang nóng ran khắp các diễn đàn giải trí, nhiều nguồn tin hé lộ sắp có màn kết hợp bất ngờ giữa hai ngôi sao hạng A.';

  return [
    {
      id: `sb_post_${now}_fb0`,
      authorId: firstContact ? firstContact.id : `media_showbiz_${now}`,
      authorName: firstContact ? firstContact.name : 'Trạm Tin Showbiz 24h',
      authorHandle: firstContact ? firstContact.handle : '@showbiz24h_hot',
      authorRole: firstContact ? firstContact.role || 'Nghệ sĩ' : 'Trang tin giải trí',
      authorType: firstContact ? 'npc' : 'media',
      verified: firstContact
        ? resolveShowbizBluecheck({
            name: firstContact.name,
            role: firstContact.role || 'Nghệ sĩ',
            bio: firstContact.bio,
            handle: firstContact.handle,
          })
        : false,
      ...(typeof firstContact?.followers === 'number' &&
      firstContact.followers > 0
        ? {
            authorFollowers: firstContact.followers,
            ...(firstContact.followerDelta
              ? { authorFollowerDelta: firstContact.followerDelta }
              : {}),
          }
        : {}),
      authorAvatarData: firstContact?.avatarData || '',
      isMc: false,
      isDrama: hideDrama ? false : SHOWBIZ_DRAMA_KEYWORD_RE.test(content),
      content,
      locationTag: hideDrama ? 'Hậu trường & Lịch trình' : 'Giải trí & Showbiz',
      hashtags: hideDrama
        ? ['#HauTruong', '#LichTrinh', '#GiaiTri']
        : ['#ShowbizHot', '#HauTruong', '#TinNong'],
      likes: 648,
      shares: 124,
      likedByMc: false,
      sharedByMc: false,
      comments: [
        {
          id: `sb_cm_${now}_fb0`,
          authorId: `netizen_${now}_0`,
          authorName: hideDrama ? 'Nhịp Sống Giải Trí' : 'Mọt Hóng Showbiz',
          authorGroup: 'netizen',
          authorBadge: 'Cư dân mạng',
          text: hideDrama
            ? 'Không khí làm việc đợt này chuyên nghiệp quá, hóng sản phẩm chính thức ra mắt!'
            : 'Vụ này tối nay lại lên hot search cho xem, hóng chính chủ lên tiếng.',
          likes: 42,
          createdAt: now - 30000,
        },
        {
          id: `sb_cm_${now}_fb1`,
          authorId: `media_${now}_1`,
          authorName: hideDrama ? 'Tạp Chí Văn Hóa' : 'Ống Kính Giải Trí',
          authorGroup: hideDrama ? 'media' : 'paparazzi',
          authorBadge: hideDrama ? 'Trang tin' : 'Paparazzi',
          text: hideDrama
            ? 'Ê-kíp cho biết bộ ảnh hậu trường chính thức sẽ được phát hành vào cuối tuần này.'
            : 'Nghe bảo hậu trường còn có loạt ảnh chưa công bố, để xem mai bên nào ra bài trước.',
          likes: 29,
          createdAt: now - 15000,
        },
      ],
      createdAt: now,
    },
  ];
}

export async function generateShowbizNpcPostsWithAi(
  state: ArkState,
  contacts: ShowbizPhoneContact[],
  existingPosts: ShowbizPhonePost[],
  options?: { hideDrama?: boolean },
): Promise<{
  ok: boolean;
  posts?: ShowbizPhonePost[];
  modelUsed?: string;
  error?: string;
}> {
  const hideDrama = Boolean(options?.hideDrama);
  const effectiveState = buildShowbizPhoneEffectiveState(state);
  const mc = getShowbizMcProfile(state);
  const sampleContacts = contacts.slice(0, 12);
  const storyContext = buildCompactStoryContextForPhone(state, {
    focusContacts: sampleContacts.slice(0, 6),
    mode: 'social',
  });
  const storyEventCheck = detectNotableStoryEvents(state, mc.realName);

  const contactLines = sampleContacts.length
    ? sampleContacts
        .map(
          (c) =>
            `- [id=${c.id}] ${c.name} (${c.handle})${c.role ? ` · ${c.role}` : ''}${c.relation ? ` · Quan hệ với ${mc.name}: ${c.relation}` : ''}${c.bio ? ` · ${c.bio}` : ''}`,
        )
        .join('\n')
    : '- (Danh bạ NPC hiện trống — hãy dùng các tài khoản nghệ sĩ/ngôi sao nổi tiếng ngoài đời thật, báo giải trí, fanpage và nhãn hàng phù hợp bối cảnh thế giới).';

  const recentPostSnippets = existingPosts
    .slice(0, 5)
    .map(
      (p) =>
        `- ${p.isMc ? mc.name : p.authorName} [${p.authorType || 'npc'}]: ${(p.content || '(ảnh)').slice(0, 95)}`,
    )
    .join('\n');

  const activeRegion = resolveShowbizRegion(state, state.showbizPhone);
  const regionMeta = getShowbizRegionMeta(activeRegion);

  const systemPrompt = [
    `Bạn vận hành bảng tin Mạng Xã Hội (MXH / Instagram / X giới giải trí) thuần đời sống hiện đại & showbiz tại khu vực "${regionMeta.label}" (${regionMeta.shortLabel}).`,
    `BỐI CẢNH ĐỊA LÝ BẮT BUỘC: Mọi nghệ sĩ, streamer, nhãn hàng, tòa soạn (${regionMeta.mediaOutlets.join(', ')}) và địa điểm (${regionMeta.hubs.join(', ')}) PHẢI bám đúng thị trường "${regionMeta.label}".${activeRegion !== 'vpop_vietnam' ? ` TUYỆT ĐỐI KHÔNG chèn nghệ sĩ, streamer hay báo lá cải địa phương Việt Nam (như Sơn Tùng, HIEUTHUHAI, Đen Vâu, Kenh14...) vào bảng tin của thị trường "${regionMeta.shortLabel}"!` : ''}`,
    `TÁCH BẠCH NGỮ CẢNH HIỆN ĐẠI: Mọi bài đăng, hashtag, địa điểm và bình luận phải 100% thuộc đời thường/showbiz/giải trí đương đại; TUYỆT ĐỐI KHÔNG lẫn yếu tố tu tiên, kiếm hiệp, cảnh giới, linh khí, tông môn hay Kho đồ Phong Vật Chí.`,
    `NGUYÊN TẮC CỐT LÕI VỀ CHỦ ĐIỆN THOẠI ("${mc.name}" / ${mc.handle}):`,
    `- "${mc.name}" (${mc.handle}) mặc định chỉ là người lướt bảng tin đọc tin giải trí và cập nhật đời sống.`,
    mc.hasCustomSocialIdentity
      ? `- Nếu có nhắc tới tài khoản MXH của chủ điện thoại trong bối cảnh phù hợp, PHẢI dùng đúng tên hiển thị "${mc.name}" và tag "${mc.handle}", TUYỆT ĐỐI KHÔNG để lộ tên thật "${mc.realName}" hay tag mặc định "${mc.defaultHandle}".`
      : '',
    `- TUYỆT ĐỐI KHÔNG ép các bài đăng, tin đồn, scandal hay drama xoay quanh "${mc.name}"! Chỉ nhắc tới "${mc.name}" nếu diễn biến truyện gần nhất thực sự có sự kiện công khai lớn trực tiếp liên quan đến họ. Trong mọi trường hợp bình thường, toàn bộ bài đăng phải xoay quanh đời sống showbiz/creator/xã hội rộng lớn của thị trường "${regionMeta.shortLabel}" và các nhân vật khác.`,
    `NGUYÊN TẮC NỘI DUNG & ĐA DẠNG TÀI KHOẢN:`,
    `- ĐỒNG BỘ TÌNH TRẠNG & BIẾN CỐ MẠCH TRUYỆN: Nếu một NPC đang bị thương nặng, nhập viện/cấp cứu hoặc mất liên lạc trong mạch truyện chính thì TUYỆT ĐỐI KHÔNG để chính NPC đó tự đăng bài selfie hay bình luận đùa giỡn bình thường; thay vào đó, nếu nhắc tới họ thì chỉ xuất hiện qua thông báo công ty/quản lý, báo giải trí đưa tin, fan lo lắng hoặc đồng nghiệp gửi lời chúc bình an đúng logic nhân quả.`,
    `- Tạo 3 bài đăng mới phong phú, có độ chân thực cao như mạng xã hội thật (đa dạng ca sĩ, diễn viên, streamer, producer, nhãn hàng, tòa soạn đúng khu vực ${regionMeta.shortLabel}).`,
    hideDrama
      ? `- CHẾ ĐỘ ĐANG ẨN DRAMA (hideDrama=true): Người dùng đã chủ động TẮT tin drama/scandal. Hãy chỉ tạo các bài đăng thuần tin cốt truyện, công việc, lịch trình quay phim/comeback, hậu trường nghệ thuật, thời trang, chiến dịch thương hiệu hoặc đời sống thường nhật gần gũi của nghệ sĩ/NPC. TUYỆT ĐỐI KHÔNG tạo tin đồn thất thiệt, bóc phốt, khẩu chiến, paparazzi săn ảnh đời tư hay scandal. Đặt "isDrama": false cho cả 3 bài và không dùng authorType "gossip" hay "paparazzi".`
      : storyEventCheck.hasNotableEvent
        ? `- Mạch truyện hiện tại đang có sự kiện/diễn biến đáng chú ý: hãy dành tối đa 1 bài bám sát dư luận/hậu trường liên quan sự kiện đó, và 2 bài còn lại mở rộng ra hệ sinh thái showbiz rộng lớn của khu vực ${regionMeta.shortLabel} (nghệ sĩ/streamer nổi tiếng ngoài đời thật kể cả không xuất hiện trong cảnh, tin nóng ngành giải trí, lịch comeback/sự kiện, chiến dịch nhãn hàng). Đánh dấu chính xác "isDrama": true cho bài có yếu tố tin đồn/scandal/khẩu chiến/paparazzi và "isDrama": false cho bài tin thường/lịch trình/đời sống.`
        : `- Mạch truyện hiện tại chưa có sự kiện công khai nổi bật: hãy tự động xây dựng bảng tin showbiz/giải trí sống động của thị trường ${regionMeta.shortLabel}: kết hợp hài hòa giữa bài tin thường/lịch comeback/streamer/thời trang/đời sống ("isDrama": false) và bài tin đồn/drama hậu trường/tranh cãi ("isDrama": true).`,
    hideDrama
      ? `- Đa dạng hóa loại tài khoản đăng bài ("authorType"): ưu tiên "artist", "celebrity", "npc", "user", "media", "fanpage", "brand".`
      : `- Đa dạng hóa loại tài khoản đăng bài ("authorType"): kết hợp giữa tài khoản cá nhân ("artist", "celebrity", "npc", "user") VÀ tài khoản hệ sinh thái ("gossip" page tin đồn/hóng biến, "media" báo giải trí, "paparazzi" săn ảnh, "fanpage", "brand" nhãn hàng/thương hiệu).`,
    `- Mỗi bài đăng BẮT BUỘC có chỉ số thực tế "likes" (từ vài chục đến vài chục nghìn tùy độ hot), "shares" (lượt chia sẻ), trường boolean "isDrama", và 3–5 bình luận đa nguồn ("comments") với trường "authorGroup" thuộc: "fan", "netizen", "media", ${hideDrama ? '"brand", hoặc "npc"' : '"paparazzi", "brand", hoặc "npc"'} (có giọng điệu đặc trưng riêng từng nhóm).`,
    'Trả về DUY NHẤT JSON hợp lệ (không bọc markdown thừa nếu không cần):',
    '{"posts":[{"authorId":"id_npc_neu_co_hoac_chuoi_tu_tao","authorName":"Tên tài khoản","authorHandle":"@handle","authorRole":"Vai trò / Mô tả ngắn","authorType":"artist|celebrity|gossip|media|paparazzi|fanpage|brand|user|npc","verified":true,"isDrama":false,"content":"Nội dung bài đăng tự nhiên bằng tiếng Việt...","locationTag":"Địa điểm / Chuyên mục","hashtags":["#Tag1","#Tag2"],"likes":1840,"shares":312,"comments":[{"authorId":"...","authorName":"Tên người bình luận","authorGroup":"fan|netizen|media|paparazzi|brand|npc","authorBadge":"Nhãn ngắn","text":"Nội dung bình luận tự nhiên","likes":24}]}]}',
  ]
    .filter(Boolean)
    .join('\n');

  const promptText = [
    storyContext,
    `\nDanh sách NPC quen biết trong save (chỉ dùng cho bài hoặc bình luận khi hợp ngữ cảnh, KHÔNG bắt buộc mọi bài đều là NPC trong danh sách):\n${contactLines}`,
    storyEventCheck.recentSummary
      ? `\nTóm tắt diễn biến truyện gần nhất (tham khảo xem có sự kiện công khai nào không; nhớ: ${storyEventCheck.mcPubliclyInvolved ? `có sự kiện liên quan tới ${mc.name}` : `KHÔNG ép bài xoay quanh ${mc.name}`}):\n${storyEventCheck.recentSummary}`
      : '',
    recentPostSnippets
      ? `\nCác bài đăng đã có gần đây (tránh lặp chủ đề):\n${recentPostSnippets}`
      : '',
    hideDrama
      ? '\nHãy tạo 3 bài đăng MXH mới chân thực, tập trung tin cốt truyện, công việc, lịch trình và đời sống nghệ sĩ/NPC (KHÔNG drama/scandal/bóc phốt) bằng tiếng Việt.'
      : '\nHãy tạo 3 bài đăng MXH mới thật sống động, đa dạng loại tài khoản và bình luận đa nguồn bằng tiếng Việt.',
  ]
    .filter(Boolean)
    .join('\n');

  const res = await callAiJsonOrTextDetailed(effectiveState, promptText, {
    systemPrompt,
    taskSlot: 'showbizPhone',
    timeoutMs: 55000,
    maxTokens: 2400,
    logPrefix: '[ShowbizPhone:Feed]',
  });

  if (!res.ok || !res.text) {
    return {
      ok: false,
      modelUsed: res.modelUsed,
      error: res.errorMessage || 'Không thể tải bài đăng mới từ AI.',
    };
  }

  const parsed = parseShowbizJsonSafe<{
    posts?: RawFeedPostPayload[];
  }>(res.text, 'Feed');

  const rawPosts: RawFeedPostPayload[] = Array.isArray(parsed?.posts)
    ? parsed.posts
    : Array.isArray(parsed)
      ? (parsed as unknown as RawFeedPostPayload[])
      : [];

  const now = Date.now();
  const created: ShowbizPhonePost[] = [];
  const protectedMainKeys = buildShowbizProtectedMainKeys(state);
  const extraWorkTitleKeys = buildShowbizWorkTitleKeys(state.showbizPhone);

  for (let i = 0; i < rawPosts.length; i++) {
    const item = rawPosts[i];
    const content = String(item?.content || '').trim();
    if (!content) continue;

    const matchedContact =
      sampleContacts.find((c) => item.authorId && c.id === item.authorId) ||
      sampleContacts.find(
        (c) =>
          item.authorName &&
          normalizeCharacterKey(c.name) ===
            normalizeCharacterKey(item.authorName),
      );

    // Chặn trường hợp AI vô tình giả danh MC (cả tên MXH lẫn tên thật Main) làm tác giả bài feed
    const rawAuthorName = (matchedContact?.name || item.authorName || '').trim();
    const isAccidentallyMc =
      rawAuthorName &&
      !mc.isGenericFallback &&
      (isContactNameMc(rawAuthorName, mc.name) ||
        isContactNameMc(rawAuthorName, mc.realName));

    const resolvedName = isAccidentallyMc
      ? `Trạm Tin Giải Trí #${i + 1}`
      : rawAuthorName || `Tài khoản Showbiz ${i + 1}`;
    const resolvedRole = isAccidentallyMc
      ? 'Trang tin giải trí'
      : String(matchedContact?.role || item.authorRole || '').trim();
    const authorType = normalizeAccountType(
      item.authorType,
      matchedContact && !isAccidentallyMc ? 'npc' : 'media',
      resolvedName,
      resolvedRole,
    );
    const resolvedHandle =
      (!isAccidentallyMc && matchedContact?.handle) ||
      (String(item.authorHandle || '').trim().startsWith('@')
        ? String(item.authorHandle || '').trim()
        : makeShowbizHandle(resolvedName, i + 1));

    // Chặn tác giả bài đăng là tên rác (thứ ngày, sân vận động, anime/hư cấu, từ khóa kỹ thuật, tên bài nhạc)
    if (
      !isAccidentallyMc &&
      isJunkShowbizSocialAuthor(resolvedName, resolvedHandle, {
        isMc: false,
        protectedMainKeys,
        extraWorkTitleKeys,
        allowMediaOrFanAccount: SHOWBIZ_MEDIA_OR_FAN_POST_TYPES.has(authorType),
      })
    ) {
      continue;
    }

    const comments: ShowbizPhoneComment[] = [];
    for (let j = 0; j < (item.comments || []).length; j++) {
      const cm = item.comments![j];
      const text = String(cm?.text || '').trim();
      if (!text) continue;
      const cmContact =
        sampleContacts.find((c) => cm.authorId && c.id === cm.authorId) ||
        sampleContacts.find(
          (c) =>
            cm.authorName &&
            normalizeCharacterKey(c.name) ===
              normalizeCharacterKey(cm.authorName),
        );
      const cmNameRaw = (cmContact?.name || cm.authorName || '').trim();
      if (
        cmNameRaw &&
        !mc.isGenericFallback &&
        (isContactNameMc(cmNameRaw, mc.name) ||
          isContactNameMc(cmNameRaw, mc.realName))
      ) {
        // Không tự bịa bình luận của MC
        continue;
      }
      const authorGroup = normalizeCommentGroup(
        cm.authorGroup,
        Boolean(cmContact),
        cmNameRaw,
      );
      const cmHandle = cmContact?.handle || cm.authorHandle || undefined;
      const safeCmName = cmNameRaw || 'Cư dân mạng';
      if (
        isJunkShowbizSocialAuthor(safeCmName, cmHandle, {
          isMc: false,
          protectedMainKeys,
          extraWorkTitleKeys,
          allowMediaOrFanAccount:
            SHOWBIZ_MEDIA_OR_FAN_COMMENT_GROUPS.has(authorGroup),
        })
      ) {
        continue;
      }
      comments.push({
        id: `sb_cm_${now}_${i}_${j}`,
        authorId: cmContact?.id || `${authorGroup}_${now}_${i}_${j}`,
        authorName: safeCmName,
        authorHandle: cmHandle,
        authorGroup,
        authorBadge:
          String(cm.authorBadge || '').trim() ||
          defaultBadgeForCommentGroup(authorGroup),
        text,
        likes:
          typeof cm.likes === 'number' && Number.isFinite(cm.likes)
            ? Math.max(0, Math.round(cm.likes))
            : Math.max(2, 12 + j * 9),
        createdAt: now - (rawPosts.length - i) * 60000 + j * 10000,
      });
    }

    const baseLikes =
      typeof item.likes === 'number' && Number.isFinite(item.likes)
        ? Math.max(1, Math.round(item.likes))
        : authorType === 'media' || authorType === 'gossip' || authorType === 'celebrity'
          ? 1240 + i * 480
          : 185 + i * 74;

    const baseShares =
      typeof item.shares === 'number' && Number.isFinite(item.shares)
        ? Math.max(0, Math.round(item.shares))
        : Math.max(4, Math.round(baseLikes * 0.16));

    const hashtags = Array.isArray(item.hashtags)
      ? item.hashtags
          .map((h) => String(h || '').trim())
          .filter(Boolean)
          .map((h) => (h.startsWith('#') ? h : `#${h}`))
          .slice(0, 5)
      : [];
    const locationTag = String(item.locationTag || '').trim();

    const inferredDrama =
      typeof item.isDrama === 'boolean'
        ? item.isDrama
        : isShowbizDramaPost({
            isMc: false,
            authorType,
            authorName: resolvedName,
            authorRole: resolvedRole,
            content,
            locationTag,
            hashtags,
          });

    const resolvedPostVerified =
      !isAccidentallyMc && matchedContact
        ? resolveShowbizBluecheck({
            name: matchedContact.name,
            role: matchedContact.role || resolvedRole,
            bio: matchedContact.bio,
            handle: matchedContact.handle,
            authorType,
          })
        : resolveShowbizBluecheck({
            name: resolvedName,
            role: resolvedRole,
            handle: resolvedHandle,
            authorType,
          });
    const realAuthorMeta = lookupRealWorldCelebrityFollowers(resolvedName);
    const resolvedPostFollowers =
      (!isAccidentallyMc ? matchedContact?.followers : undefined) ??
      realAuthorMeta?.followers;
    const resolvedPostFollowerDelta = !isAccidentallyMc
      ? matchedContact?.followerDelta
      : undefined;

    created.push({
      id: `sb_post_${now}_${i}`,
      authorId:
        !isAccidentallyMc && matchedContact
          ? matchedContact.id
          : `sb_ext_${authorType}_${now}_${i}`,
      authorName: resolvedName,
      authorHandle: resolvedHandle,
      authorRole: resolvedRole || getShowbizAccountTypeLabel(authorType),
      authorType,
      verified: resolvedPostVerified,
      ...(typeof resolvedPostFollowers === 'number' && resolvedPostFollowers > 0
        ? { authorFollowers: resolvedPostFollowers }
        : {}),
      ...(typeof resolvedPostFollowerDelta === 'number' &&
      resolvedPostFollowerDelta !== 0
        ? { authorFollowerDelta: resolvedPostFollowerDelta }
        : {}),
      authorAvatarData: !isAccidentallyMc ? matchedContact?.avatarData || '' : '',
      isMc: false,
      isDrama: hideDrama ? false : inferredDrama,
      content,
      locationTag,
      hashtags,
      likes: baseLikes,
      shares: baseShares,
      likedByMc: false,
      sharedByMc: false,
      comments,
      createdAt: now - i * 90000,
      ...(() => {
        const st = getStoryClockStamp(state.memory?.storyClock);
        return {
          storyClockMinutes: Math.max(0, st.clockMinutes - i * 25),
          storyDateLabel: st.dateLabel,
          storyDayKey: st.dayKey,
        };
      })(),
    });
  }

  if (!created.length) {
    console.warn(
      '[ShowbizPhone:Feed] Falling back to plain-text post synthesis after non-JSON model output.',
    );
    const fallbackPosts = buildFallbackFeedPostFromPlainText(
      res.text,
      sampleContacts,
      hideDrama,
    );
    return {
      ok: true,
      posts: fallbackPosts,
      modelUsed: res.modelUsed,
    };
  }

  return {
    ok: true,
    posts: created,
    modelUsed: res.modelUsed,
  };
}

export interface ShowbizReactionOptions {
  mode?: 'initial' | 'comment_reply' | 'refresh_interactions';
  includeImage?: boolean;
}

function normalizePhoneCommentTextKey(text?: string): string {
  return String(text || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[.!?…~]+$/g, '')
    .trim();
}

function normalizePhoneCommentAuthorKey(cm: Pick<ShowbizPhoneComment, 'authorName' | 'authorHandle' | 'authorId' | 'isMc'>): string {
  if (cm.isMc) return 'mc';
  const handle = String(cm.authorHandle || '')
    .trim()
    .toLowerCase()
    .replace(/^@+/, '');
  if (handle) return `@${handle}`;
  const nameKey = normalizeCharacterKey(cm.authorName || '');
  return nameKey || String(cm.authorName || cm.authorId || '').trim().toLowerCase();
}

/**
 * Chống trùng bình luận trên bài MXH (bảo toàn bình luận của Main/Wavy, loại bỏ trùng tác giả/nội dung
 * và gom các rep trả lời trực tiếp ngay dưới bình luận tương ứng).
 */
export function dedupeShowbizPhoneComments(
  comments: ShowbizPhoneComment[] | undefined,
  maxTotal = 45,
): ShowbizPhoneComment[] {
  const list = Array.isArray(comments) ? comments : [];
  if (list.length === 0) return [];

  const seenIds = new Set<string>();
  const seenMcTexts = new Set<string>();
  const seenTexts = new Set<string>();
  const seenAuthorText = new Set<string>();
  const authorGeneralCount = new Map<string, number>();
  const authorReplyTargetSeen = new Set<string>();

  const unique: ShowbizPhoneComment[] = [];
  for (const cm of list) {
    if (!cm || !cm.text?.trim()) continue;
    const normText = normalizePhoneCommentTextKey(cm.text);
    if (!normText) continue;
    if (cm.id && seenIds.has(cm.id)) continue;

    if (cm.isMc) {
      if (seenMcTexts.has(normText)) continue;
      if (cm.id) seenIds.add(cm.id);
      seenMcTexts.add(normText);
      seenTexts.add(normText);
      unique.push(cm);
      continue;
    }

    const authorKey = normalizePhoneCommentAuthorKey(cm);
    const authorTextKey = `${authorKey}::${normText}`;
    if (seenTexts.has(normText) || seenAuthorText.has(authorTextKey)) continue;

    if (cm.replyToCommentId) {
      const repTargetKey = `${authorKey}::rep::${cm.replyToCommentId}`;
      if (authorReplyTargetSeen.has(repTargetKey)) continue;
      authorReplyTargetSeen.add(repTargetKey);
    } else {
      const prevCount = authorGeneralCount.get(authorKey) || 0;
      if (prevCount >= 1) continue;
      authorGeneralCount.set(authorKey, prevCount + 1);
    }

    if (cm.id) seenIds.add(cm.id);
    seenTexts.add(normText);
    seenAuthorText.add(authorTextKey);
    unique.push(cm);
  }

  // Group direct replies cleanly immediately after their target parent comment
  const parentIds = new Set(unique.filter((c) => !c.replyToCommentId).map((c) => c.id));
  const repliesByParent = new Map<string, ShowbizPhoneComment[]>();
  const topLevel: ShowbizPhoneComment[] = [];
  for (const cm of unique) {
    if (cm.replyToCommentId && parentIds.has(cm.replyToCommentId)) {
      const arr = repliesByParent.get(cm.replyToCommentId) || [];
      arr.push(cm);
      repliesByParent.set(cm.replyToCommentId, arr);
    } else {
      topLevel.push(cm);
    }
  }

  const ordered: ShowbizPhoneComment[] = [];
  // Keep MC comments + their direct replies near the top so they are never clipped or buried on busy posts
  const mcTop = topLevel.filter((c) => c.isMc);
  const otherTop = topLevel.filter((c) => !c.isMc);
  for (const cm of [...mcTop, ...otherTop]) {
    ordered.push(cm);
    const childReplies = repliesByParent.get(cm.id);
    if (childReplies?.length) {
      ordered.push(...childReplies);
    }
  }

  return ordered.slice(0, maxTotal);
}

function buildFallbackReactionsForPost(
  post: ShowbizPhonePost,
  sampleContacts: ShowbizPhoneContact[],
  hasImage: boolean,
  mc?: { name: string; handle: string },
  existingMcComments?: ShowbizPhoneComment[],
): {
  comments: ShowbizPhoneComment[];
  likeDelta: number;
  shareDelta: number;
} {
  const now = Date.now();
  const firstNpc = sampleContacts[0];
  const comments: ShowbizPhoneComment[] = [];

  // If the player (Wavy) has commented on this post, ALWAYS generate direct replies to their latest comment first!
  const targetMcComment =
    existingMcComments && existingMcComments.length > 0
      ? existingMcComments[existingMcComments.length - 1]
      : undefined;
  if (targetMcComment && mc) {
    const shortQuote =
      targetMcComment.text.trim().length > 68
        ? `${targetMcComment.text.trim().slice(0, 65)}...`
        : targetMcComment.text.trim();
    const mcHandle = mc.handle || makeShowbizHandle(mc.name);
    comments.push(
      {
        id: `sb_cm_${now}_fb_mcrep_0`,
        authorId: `fan_mcrep_${now}_0`,
        authorName: 'Cú Đêm Hóng Biến',
        authorHandle: '@cudem_showbiz',
        authorGroup: 'netizen',
        authorBadge: 'Cư dân mạng',
        text: `${mcHandle} nói câu "${shortQuote}" trúng ý ghê luôn, đọc xong phải vào rep liền!`,
        likes: 44,
        createdAt: now,
        replyToCommentId: targetMcComment.id,
        replyToAuthorName: mc.name,
        replyToHandle: mcHandle,
      },
      {
        id: `sb_cm_${now}_fb_mcrep_1`,
        authorId:
          firstNpc && !isContactNameMc(firstNpc.name, mc.name)
            ? firstNpc.id
            : `fan_mcrep_${now}_1`,
        authorName:
          firstNpc && !isContactNameMc(firstNpc.name, mc.name)
            ? firstNpc.name
            : 'Trạm Fan Đêm Khuya',
        authorHandle:
          firstNpc && !isContactNameMc(firstNpc.name, mc.name)
            ? firstNpc.handle
            : '@tramfan_khuya',
        authorGroup:
          firstNpc && !isContactNameMc(firstNpc.name, mc.name) ? 'npc' : 'fan',
        authorBadge:
          firstNpc && !isContactNameMc(firstNpc.name, mc.name)
            ? firstNpc.role || 'NPC'
            : 'Fan',
        text: `Trả lời ${mcHandle}: ${mc.name} nhận xét "${shortQuote}" nghe chuẩn chỉnh phết đấy 👀`,
        likes: 31,
        createdAt: now + 900,
        replyToCommentId: targetMcComment.id,
        replyToAuthorName: mc.name,
        replyToHandle: mcHandle,
      },
    );
  }

  comments.push(
    {
      id: `sb_cm_${now}_fb_fan`,
      authorId: `fan_${now}_0`,
      authorName: 'Pop Radar VN',
      authorHandle: '@popradar_vn',
      authorGroup: 'fan',
      authorBadge: 'Fan',
      text: hasImage
        ? 'Trời ơi tấm ảnh này quá đỉnh luôn, khí chất đúng kiểu chụp tạp chí!'
        : 'Đọc bài này mà tụi mình phải vào thả tim gấp, giữ vững phong độ nha!',
      likes: 38,
      createdAt: now + 1500,
    },
    {
      id: `sb_cm_${now}_fb_media`,
      authorId: `media_${now}_1`,
      authorName: 'Tin Nhanh Giải Trí',
      authorHandle: '@tinnhanh_giaitri',
      authorGroup: 'media',
      authorBadge: 'Trang tin',
      text: hasImage
        ? 'Khung hình vừa đăng đang được cộng đồng mạng chia sẻ lại rất nhanh trên các hội nhóm.'
        : 'Bài đăng vừa lên đã kéo lượng thảo luận tăng vọt trên bảng tin tối nay.',
      likes: 21,
      createdAt: now + 2200,
    },
  );
  if (
    !targetMcComment &&
    firstNpc &&
    !isContactNameMc(firstNpc.name, post.authorName)
  ) {
    comments.push({
      id: `sb_cm_${now}_fb_npc`,
      authorId: firstNpc.id,
      authorName: firstNpc.name,
      authorHandle: firstNpc.handle,
      authorGroup: 'npc',
      authorBadge: firstNpc.role || 'NPC',
      text: hasImage
        ? 'Góc chụp này trông tự nhiên phết đấy, hôm nào rảnh chia sẻ bí quyết đi.'
        : 'Vừa lướt thấy bài này hiện ngay đầu bảng tin, náo nhiệt quá nhỉ.',
      likes: 15,
      createdAt: now + 2800,
    });
  }
  return {
    comments: dedupeShowbizPhoneComments(comments, 12),
    likeDelta: hasImage ? 146 : 64,
    shareDelta: hasImage ? 28 : 11,
  };
}

export async function requestShowbizPostReactionsWithAi(
  state: ArkState,
  post: ShowbizPhonePost,
  contacts: ShowbizPhoneContact[],
  mcComment?: string,
  options?: ShowbizReactionOptions,
): Promise<{
  ok: boolean;
  comments?: ShowbizPhoneComment[];
  likeDelta?: number;
  shareDelta?: number;
  replaceNpcComments?: boolean;
  modelUsed?: string;
  error?: string;
}> {
  const effectiveState = buildShowbizPhoneEffectiveState(state);
  const mc = getShowbizMcProfile(state);
  const mode = options?.mode || (mcComment?.trim() ? 'comment_reply' : 'initial');
  const hasImage = Boolean(options?.includeImage !== false && post.imageData);
  const sampleContacts = contacts.slice(0, 12);
  const postAuthorContact = !post.isMc
    ? sampleContacts.find(
        (c) => c.id === post.authorId || isContactNameMc(c.name, post.authorName),
      )
    : undefined;
  const focusForContext = postAuthorContact
    ? [
        postAuthorContact,
        ...sampleContacts
          .filter((c) => c.id !== postAuthorContact.id)
          .slice(0, 4),
      ]
    : sampleContacts.slice(0, 6);

  const storyContext = buildCompactStoryContextForPhone(state, {
    focusContacts: focusForContext,
    mode: 'social',
  });

  const resolvedPostAuthorName = post.isMc ? mc.name : post.authorName;
  const resolvedPostAuthorHandle = post.isMc ? mc.handle : post.authorHandle;

  const contactLines = sampleContacts.length
    ? sampleContacts
        .map(
          (c) =>
            `- [id=${c.id}] ${c.name} (${c.handle})${c.role ? ` · ${c.role}` : ''}${c.relation ? ` · Quan hệ với ${mc.name}: ${c.relation}` : ''}`,
        )
        .join('\n')
    : '- (Chưa có danh bạ NPC — tạo phản ứng tự nhiên từ fan, cư dân mạng, trang tin/paparazzi và nhãn hàng phù hợp bối cảnh)';

  const existingMcComments = (post.comments || []).filter(
    (c) => c.isMc && Boolean(c.text?.trim()),
  );
  const latestMcCommentObj =
    existingMcComments.length > 0
      ? existingMcComments[existingMcComments.length - 1]
      : undefined;
  const effectiveMcCommentText =
    mcComment?.trim() || latestMcCommentObj?.text?.trim() || '';

  const existingCommentLines = (post.comments || [])
    .slice(-10)
    .map(
      (c) =>
        `- [id=${c.id}] ${c.isMc ? `${mc.name} (${mc.handle}) [BÌNH LUẬN CỦA NGƯỜI CHƠI]` : `${c.authorName}${c.authorHandle ? ` (${c.authorHandle})` : ''}`}: ${c.text}`,
    )
    .join('\n');

  const isRefreshMode = mode === 'refresh_interactions';
  const hasMcCommentOnPost = Boolean(effectiveMcCommentText);
  const mcIsRelevant = Boolean(post.isMc || hasMcCommentOnPost);

  const structuredImageMetaText = (() => {
    const m = post.imageMeta;
    const parts: string[] = [];
    if (m?.objectType?.trim()) parts.push(`Loại vật thể/chủ đề: ${m.objectType.trim()}`);
    if (m?.colors?.trim()) parts.push(`Màu sắc: ${m.colors.trim()}`);
    if (m?.styleOrMaterial?.trim()) parts.push(`Kiểu dáng/Chất liệu: ${m.styleOrMaterial.trim()}`);
    if (m?.keyDetails?.trim()) parts.push(`Chi tiết nổi bật: ${m.keyDetails.trim()}`);
    const cap = m?.caption?.trim() || post.imageCaption?.trim();
    if (cap) parts.push(`Ghi chú ảnh: ${cap}`);
    if (m?.imageRef?.trim()) parts.push(`Tên tệp/Ref: ${m.imageRef.trim()}`);
    return parts.join(' | ');
  })();

  const systemPrompt = [
    `Bạn mô phỏng tương tác Mạng Xã Hội (lượt thích, lượt chia sẻ và bình luận đa nguồn) trên Điện thoại Showbiz hiện đại.`,
    `- TÁCH BẠCH NGỮ CẢNH: Giữ 100% văn phong mạng xã hội/showbiz hiện đại; TUYỆT ĐỐI KHÔNG nhắc tu tiên, kiếm hiệp, cảnh giới, linh khí hay Kho đồ Phong Vật Chí.`,
    `- ĐỒNG BỘ TÌNH TRẠNG THỰC TẾ TRONG TRUYỆN: Phản ứng/bình luận PHẢI khớp với tình trạng và biến cố thực tế trong save (NPC đang nhập viện/chấn thương nặng/mất liên lạc KHÔNG tự vào bình luận rảnh rỗi; nếu có biến cố lớn hoặc rạn nứt quan hệ thì sắc thái bình luận phải phản ánh đúng nhân quả đó).`,
    mcIsRelevant
      ? `- Tài khoản người chơi đang trực tiếp tham gia bài viết này có tên hiển thị "${mc.name}" và tag "${mc.handle}".${mc.hasCustomSocialIdentity ? ` Khi nhắc hoặc trả lời bình luận của tài khoản này (kể cả khi họ bình luận dạo trên bài của NPC/người khác), BẮT BUỘC gọi bằng "${mc.name}" hoặc "${mc.handle}", TUYỆT ĐỐI KHÔNG để lộ tên thật "${mc.realName}" hay tag mặc định "${mc.defaultHandle}".` : ''}`
      : `- Lưu ý QUAN TRỌNG: Đây là bài đăng của "${resolvedPostAuthorName}", KHÔNG phải bài của "${mc.name}" (${mc.handle}). "${mc.name}" chỉ đang lướt xem hóng biến, TUYỆT ĐỐI KHÔNG tự ý lôi "${mc.name}"${mc.hasCustomSocialIdentity ? ` hay "${mc.realName}"` : ''} vào bình luận nếu nội dung bài không nhắc tới.`,
    hasMcCommentOnPost && isRefreshMode
      ? `- CHẾ ĐỘ LÀM MỚI BÌNH LUẬN (Reload BL) KHI NGƯỜI CHƠI ĐÃ BÌNH LUẬN: BẮT BUỘC có ÍT NHẤT 2–3 bình luận trong mảng là PHẢN HỒI TRỰC TIẾP (đặt "replyToMc": true) trả lời thẳng vào nội dung mà "${mc.name}" (${mc.handle}) đã bình luận (nhắc đúng ý/câu chữ, trêu đùa, hỏi lại hoặc đồng tình/phản biện sát nội dung đó), kèm thêm 2–3 bình luận mới chung về bài viết từ các tài khoản KHÁC NHAU.`
      : isRefreshMode
        ? `- Chế độ LÀM MỚI TƯƠNG TÁC (Refresh): Tạo bộ tương tác mới phong phú gồm 4–6 bình luận đa nguồn từ nhiều nhóm tài khoản khác nhau: fan/cư dân mạng ("fan", "netizen"), trang tin/paparazzi ("media", "paparazzi"), nhãn hàng ("brand", nếu phù hợp nội dung/ảnh), và NPC quen biết ("npc", nếu hợp ngữ cảnh). Phân tầng rõ giọng điệu từng nhóm.`
        : `- Tạo 3–5 bình luận đa nguồn tự nhiên từ nhiều nhóm tài khoản ("fan", "netizen", "media", "paparazzi", "brand", "npc"), giữ giọng điệu đặc trưng cho từng nhóm.`,
    `- CHỐNG TRÙNG TUYỆT ĐỐI: MỖI tài khoản (authorName/authorHandle) chỉ được xuất hiện TỐI ĐA 1 lần; KHÔNG lặp lại hay viết gần giống bất kỳ bình luận nào đã có trên bài.`,
    hasImage || structuredImageMetaText
      ? `- Bài đăng CÓ KÈM HÌNH ẢNH THỰC TẾ${structuredImageMetaText ? ` (${structuredImageMetaText})` : ''}. BẮT BUỘC nhận xét cụ thể, đúng chi tiết vật thể, màu sắc, kiểu dáng, chất liệu và điểm nhấn của ảnh (KHÔNG trả lời chung chung hời hợt kiểu "mỗi chiếc giày" hay bỏ qua chi tiết sản phẩm/trang phục), kết hợp với nội dung chữ để viết bình luận tự nhiên và ước lượng likeDelta/shareDelta tương xứng!`
      : '',
    'Trả về DUY NHẤT JSON hợp lệ:',
    '{"likeDelta":180,"shareDelta":34,"comments":[{"authorId":"id_npc_hoac_chuoi_tu_tao","authorName":"Tên tài khoản","authorHandle":"@handle","authorGroup":"fan|netizen|media|paparazzi|brand|npc","authorBadge":"Fan|Cư dân mạng|Trang tin|Paparazzi|Nhãn hàng|NPC","replyToMc":false,"text":"Nội dung bình luận tự nhiên bằng tiếng Việt","likes":26}]}',
  ]
    .filter(Boolean)
    .join('\n');

  const mcCommentsListBlock = existingMcComments
    .slice(-3)
    .map((c) => `- [id=${c.id}] ${mc.name} (${mc.handle}): "${c.text.trim()}"`)
    .join('\n');

  const promptText = [
    storyContext,
    `\nDanh sách NPC quen biết có thể tham gia bình luận khi phù hợp:\n${contactLines}`,
    `\nThông tin bài đăng:`,
    `- Tác giả: ${resolvedPostAuthorName} (${resolvedPostAuthorHandle})${post.authorType ? ` [${getShowbizAccountTypeLabel(post.authorType)}]` : ''}`,
    post.locationTag ? `- Địa điểm/Chuyên mục: ${post.locationTag}` : '',
    `- Nội dung chữ: ${post.content?.trim() ? `"${post.content.trim()}"` : '(Bài đăng chỉ có ảnh sống ảo, không kèm nhiều chữ)'}`,
    post.hashtags?.length ? `- Hashtags: ${post.hashtags.join(' ')}` : '',
    hasImage || structuredImageMetaText
      ? `- Ảnh đính kèm & Metadata chi tiết: ${hasImage ? '[ĐÃ ĐÍNH KÈM ẢNH] ' : ''}${structuredImageMetaText || post.imageCaption || 'Có hình ảnh minh họa'}`
      : '',
    `- Tương tác hiện tại: ${post.likes} lượt thích · ${post.shares || 0} lượt chia sẻ · ${post.comments.length} bình luận`,
    existingCommentLines
      ? `\nBình luận hiện có (KHÔNG ĐƯỢC LẶP LẠI CÂU CHỮ HOẶC TÀI KHOẢN ĐÃ BÌNH LUẬN Y HỆT):\n${existingCommentLines}`
      : '',
    mcComment?.trim()
      ? `\nTài khoản "${mc.name}" (${mc.handle}) vừa bình luận: "${mcComment.trim()}"\nHãy tạo 2–3 phản hồi trực tiếp (replyToMc: true) trả lời thẳng nội dung bình luận của ${mc.name} (${mc.handle}) cùng likeDelta & shareDelta.${mc.hasCustomSocialIdentity ? ` Nhắc lại: tuyệt đối chỉ gọi "${mc.name}" hoặc "${mc.handle}", không để lộ "${mc.realName}" hay "${mc.defaultHandle}".` : ''}`
      : isRefreshMode && hasMcCommentOnPost
        ? `\nNGƯỜI CHƠI "${mc.name}" (${mc.handle}) ĐÃ BÌNH LUẬN TRÊN BÀI NÀY:\n${mcCommentsListBlock}\nHãy làm mới tương tác gồm:\n1) 2–3 phản hồi TRỰC TIẾP (đặt "replyToMc": true) trả lời thẳng vào nội dung mà ${mc.name} (${mc.handle}) đã bình luận (bám sát câu "${effectiveMcCommentText}"), KHÔNG nói chung chung về bài.\n2) 2–3 bình luận mới đa nguồn khác về bài viết (đặt "replyToMc": false), mỗi tài khoản hoàn toàn khác nhau và KHÔNG trùng bình luận cũ.`
        : isRefreshMode
          ? `\nHãy làm mới toàn diện tương tác (likeDelta, shareDelta và 4–6 bình luận đa nguồn từ fan/cư dân mạng, trang tin/paparazzi, nhãn hàng và NPC quen biết) bám sát cả nội dung bài viết lẫn bức ảnh đính kèm, mỗi tài khoản chỉ bình luận 1 lần và không lặp câu cũ.`
          : `\n${post.isMc ? `${mc.name} (${mc.handle})` : resolvedPostAuthorName} vừa đăng bài viết này. Hãy tạo 3–5 bình luận đa nguồn tự nhiên và ước lượng likeDelta, shareDelta.`,
  ]
    .filter(Boolean)
    .join('\n');

  const res = await callAiJsonOrTextDetailed(effectiveState, promptText, {
    systemPrompt,
    taskSlot: 'showbizPhone',
    timeoutMs: 55000,
    maxTokens: 1800,
    imageDataUrls: hasImage && post.imageData ? [post.imageData] : undefined,
    requireVisionImages: false,
    logPrefix: `[ShowbizPhone:React:${mode}]`,
  });

  if (!res.ok || !res.text) {
    console.warn(
      `[ShowbizPhone:React:${mode}] AI call failed or returned empty:`,
      res.errorMessage,
    );
    if (isRefreshMode || (mode === 'comment_reply' && hasMcCommentOnPost)) {
      const fb = buildFallbackReactionsForPost(
        post,
        sampleContacts,
        hasImage,
        { name: mc.name, handle: mc.handle },
        existingMcComments,
      );
      const filteredFbComments =
        mode === 'comment_reply'
          ? fb.comments.filter((c) => Boolean(c.replyToCommentId))
          : fb.comments;
      return {
        ok: true,
        comments: filteredFbComments.length > 0 ? filteredFbComments : fb.comments,
        likeDelta: fb.likeDelta,
        shareDelta: fb.shareDelta,
        replaceNpcComments: isRefreshMode,
        modelUsed: res.modelUsed,
      };
    }
    return {
      ok: false,
      modelUsed: res.modelUsed,
      error: res.errorMessage || 'Không nhận được phản ứng MXH từ AI.',
    };
  }

  const parsed = parseShowbizJsonSafe<{
    likeDelta?: number;
    shareDelta?: number;
    likes?: number;
    shares?: number;
    comments?: Array<{
      authorId?: string;
      authorName?: string;
      authorHandle?: string;
      authorGroup?: string;
      authorBadge?: string;
      replyToMc?: boolean;
      replyToCommentId?: string;
      text?: string;
      likes?: number;
    }>;
  }>(res.text, `React:${mode}`);

  const rawComments = Array.isArray(parsed?.comments)
    ? parsed.comments
    : Array.isArray(parsed)
      ? (parsed as Array<{
          authorId?: string;
          authorName?: string;
          authorHandle?: string;
          authorGroup?: string;
          authorBadge?: string;
          replyToMc?: boolean;
          replyToCommentId?: string;
          text?: string;
          likes?: number;
        }>)
      : [];

  const now = Date.now();
  const comments: ShowbizPhoneComment[] = [];
  const protectedMainKeys = buildShowbizProtectedMainKeys(state);
  const extraWorkTitleKeys = buildShowbizWorkTitleKeys(state.showbizPhone);
  const existingTextSet = new Set(
    (post.comments || [])
      .map((c) => normalizePhoneCommentTextKey(c.text))
      .filter(Boolean),
  );
  const batchSeenAuthors = new Set<string>();
  const batchSeenTexts = new Set<string>();
  const mcCommentIds = new Set(existingMcComments.map((c) => c.id));
  const mcHandleLower = (mc.handle || '').toLowerCase();
  const mcNameLower = (mc.name || '').toLowerCase();

  for (let i = 0; i < rawComments.length; i++) {
    const cm = rawComments[i];
    const text = String(cm?.text || '').trim();
    if (!text) continue;
    const normText = normalizePhoneCommentTextKey(text);
    if (!normText || batchSeenTexts.has(normText) || existingTextSet.has(normText)) {
      continue;
    }
    const matched =
      sampleContacts.find((c) => cm.authorId && c.id === cm.authorId) ||
      sampleContacts.find(
        (c) =>
          cm.authorName &&
          normalizeCharacterKey(c.name) ===
            normalizeCharacterKey(cm.authorName),
      );
    const nameRaw = (matched?.name || cm.authorName || '').trim();
    if (
      nameRaw &&
      !mc.isGenericFallback &&
      (isContactNameMc(nameRaw, mc.name) ||
        isContactNameMc(nameRaw, mc.realName))
    ) {
      continue;
    }
    const authorGroup = normalizeCommentGroup(
      cm.authorGroup,
      Boolean(matched),
      nameRaw,
    );
    const cmHandle = matched?.handle || cm.authorHandle || undefined;
    const safeName = nameRaw || 'Cư dân mạng';
    const isKnownPostOrCelebAuthor = Boolean(
      matched ||
        normalizeCharacterKey(safeName) === normalizeCharacterKey(post.authorName) ||
        (state.showbizPhone?.celebrityRelationships || []).some(
          (r) =>
            normalizeCharacterKey(r.artistName) === normalizeCharacterKey(safeName) ||
            (r.partnerName &&
              normalizeCharacterKey(r.partnerName) === normalizeCharacterKey(safeName)),
        ),
    );
    if (
      !isKnownPostOrCelebAuthor &&
      isJunkShowbizSocialAuthor(safeName, cmHandle, {
        isMc: false,
        protectedMainKeys,
        extraWorkTitleKeys,
        allowMediaOrFanAccount:
          SHOWBIZ_MEDIA_OR_FAN_COMMENT_GROUPS.has(authorGroup) ||
          cm.replyToMc === true ||
          mode === 'comment_reply',
      })
    ) {
      continue;
    }
    const authorKey = normalizePhoneCommentAuthorKey({
      authorId: matched?.id || '',
      authorName: safeName,
      authorHandle: cmHandle,
      isMc: false,
    });
    if (batchSeenAuthors.has(authorKey)) continue;
    batchSeenAuthors.add(authorKey);
    batchSeenTexts.add(normText);

    const textLower = text.toLowerCase();
    const mentionsMc = Boolean(
      hasMcCommentOnPost &&
        ((mcHandleLower && textLower.includes(mcHandleLower)) ||
          (mcNameLower.length >= 2 && textLower.includes(mcNameLower))),
    );
    const isDirectReplyToMc = Boolean(
      hasMcCommentOnPost &&
        (mode === 'comment_reply' ||
          cm.replyToMc === true ||
          (cm.replyToCommentId && mcCommentIds.has(cm.replyToCommentId)) ||
          mentionsMc),
    );
    const targetReplyId =
      cm.replyToCommentId && mcCommentIds.has(cm.replyToCommentId)
        ? cm.replyToCommentId
        : latestMcCommentObj?.id;

    comments.push({
      id: `sb_cm_${now}_${i}_${Math.random().toString(36).slice(2, 5)}`,
      authorId: matched?.id || `${authorGroup}_${now}_${i}`,
      authorName: safeName,
      authorHandle: cmHandle,
      authorGroup,
      authorBadge:
        String(cm.authorBadge || '').trim() ||
        defaultBadgeForCommentGroup(authorGroup),
      text,
      likes:
        typeof cm.likes === 'number' && Number.isFinite(cm.likes)
          ? Math.max(0, Math.round(cm.likes))
          : Math.max(1, 10 + i * 7),
      createdAt: now + i * 1000,
      ...(isDirectReplyToMc && targetReplyId
        ? {
            replyToCommentId: targetReplyId,
            replyToAuthorName: mc.name,
            replyToHandle: mc.handle,
          }
        : {}),
    });
  }

  // Guarantee at least 1 direct reply to MC if MC has commented on the post and AI forgot to tag/reply
  if (
    hasMcCommentOnPost &&
    latestMcCommentObj &&
    comments.length > 0 &&
    !comments.some((c) => Boolean(c.replyToCommentId))
  ) {
    const fbDirect = buildFallbackReactionsForPost(
      post,
      sampleContacts,
      hasImage,
      { name: mc.name, handle: mc.handle },
      existingMcComments,
    ).comments.filter((c) => Boolean(c.replyToCommentId));
    for (const rep of fbDirect.slice(0, 2)) {
      const aKey = normalizePhoneCommentAuthorKey(rep);
      const tKey = normalizePhoneCommentTextKey(rep.text);
      if (!batchSeenAuthors.has(aKey) && !batchSeenTexts.has(tKey) && !existingTextSet.has(tKey)) {
        batchSeenAuthors.add(aKey);
        batchSeenTexts.add(tKey);
        comments.unshift(rep);
      }
    }
  }

  if (!comments.length) {
    // Fallback phân tích văn bản dạng "Tên: bình luận" nếu model trả text thường
    const plain = stripStoryPlanningAndMeta(
      stripThinkingAndNoiseBlocks(res.text),
    ).trim();
    const lines = plain
      .split(/\r?\n+/)
      .map((l) => l.replace(/^[-*•\d.)\s]+/, '').trim())
      .filter((l) => l.length >= 4);
    for (let i = 0; i < Math.min(lines.length, 4); i++) {
      const m = lines[i].match(/^([^:：]{2,36})\s*[:：]\s*(.+)$/);
      if (m) {
        const speaker = m[1].trim();
        const body = m[2].trim();
        if (!body) continue;
        const tKey = normalizePhoneCommentTextKey(body);
        if (!tKey || batchSeenTexts.has(tKey) || existingTextSet.has(tKey)) continue;
        const matched = sampleContacts.find(
          (c) =>
            normalizeCharacterKey(c.name) === normalizeCharacterKey(speaker),
        );
        const group = normalizeCommentGroup(undefined, Boolean(matched), speaker);
        const resolvedSpeaker = matched?.name || speaker;
        if (
          isJunkShowbizSocialAuthor(resolvedSpeaker, matched?.handle, {
            isMc: false,
            protectedMainKeys,
            extraWorkTitleKeys,
            allowMediaOrFanAccount:
              SHOWBIZ_MEDIA_OR_FAN_COMMENT_GROUPS.has(group),
          })
        ) {
          continue;
        }
        const aKey = normalizePhoneCommentAuthorKey({
          authorId: matched?.id || '',
          authorName: resolvedSpeaker,
          authorHandle: matched?.handle,
          isMc: false,
        });
        if (batchSeenAuthors.has(aKey)) continue;
        batchSeenAuthors.add(aKey);
        batchSeenTexts.add(tKey);
        comments.push({
          id: `sb_cm_${now}_ln_${i}`,
          authorId: matched?.id || `${group}_${now}_${i}`,
          authorName: resolvedSpeaker,
          authorHandle: matched?.handle,
          authorGroup: group,
          authorBadge: defaultBadgeForCommentGroup(group),
          text: body.slice(0, 280),
          likes: 8 + i * 5,
          createdAt: now + i * 1000,
          ...(hasMcCommentOnPost && latestMcCommentObj && i < 2
            ? {
                replyToCommentId: latestMcCommentObj.id,
                replyToAuthorName: mc.name,
                replyToHandle: mc.handle,
              }
            : {}),
        });
      }
    }
    if (!comments.length && plain.length >= 8) {
      const firstContact = sampleContacts[0];
      comments.push({
        id: `sb_cm_${now}_plain`,
        authorId: firstContact?.id || `netizen_${now}`,
        authorName: firstContact?.name || 'Cư dân mạng',
        authorHandle: firstContact?.handle,
        authorGroup: firstContact ? 'npc' : 'netizen',
        authorBadge: firstContact ? firstContact.role || 'NPC' : 'Cư dân mạng',
        text: plain.slice(0, 260),
        likes: 14,
        createdAt: now,
        ...(hasMcCommentOnPost && latestMcCommentObj
          ? {
              replyToCommentId: latestMcCommentObj.id,
              replyToAuthorName: mc.name,
              replyToHandle: mc.handle,
            }
          : {}),
      });
    }
  }

  if (!comments.length) {
    console.warn(
      `[ShowbizPhone:React:${mode}] Using deterministic contextual fallback comments.`,
    );
    const fb = buildFallbackReactionsForPost(
      post,
      sampleContacts,
      hasImage,
      { name: mc.name, handle: mc.handle },
      existingMcComments,
    );
    return {
      ok: true,
      comments: fb.comments,
      likeDelta: fb.likeDelta,
      shareDelta: fb.shareDelta,
      replaceNpcComments: isRefreshMode,
      modelUsed: res.modelUsed,
    };
  }

  const rawLikeDelta =
    typeof parsed?.likeDelta === 'number' && Number.isFinite(parsed.likeDelta)
      ? parsed.likeDelta
      : typeof parsed?.likes === 'number' && Number.isFinite(parsed.likes)
        ? Math.max(0, parsed.likes - post.likes)
        : hasImage
          ? 128
          : 42;
  const likeDelta = Math.max(0, Math.min(99999, Math.round(rawLikeDelta)));

  const rawShareDelta =
    typeof parsed?.shareDelta === 'number' && Number.isFinite(parsed.shareDelta)
      ? parsed.shareDelta
      : typeof parsed?.shares === 'number' && Number.isFinite(parsed.shares)
        ? Math.max(0, parsed.shares - (post.shares || 0))
        : Math.max(2, Math.round(likeDelta * 0.18));
  const shareDelta = Math.max(0, Math.min(99999, Math.round(rawShareDelta)));

  return {
    ok: true,
    comments: dedupeShowbizPhoneComments(comments, 20),
    likeDelta,
    shareDelta,
    replaceNpcComments: isRefreshMode,
    modelUsed: res.modelUsed,
  };
}

export async function testShowbizPhoneAiConnection(state: ArkState): Promise<{
  ok: boolean;
  modelUsed?: string;
  elapsedMs?: number;
  message: string;
}> {
  const effectiveState = buildShowbizPhoneEffectiveState(state);
  const runtime = resolveShowbizPhoneRuntimeSummary(state.config);
  if (!runtime.isReady) {
    return {
      ok: false,
      message:
        'Chưa có Endpoint Proxy nào (cả cấu hình riêng lẫn cấu hình chung đều đang trống).',
    };
  }
  const res = await callAiJsonOrTextDetailed(
    effectiveState,
    'Trả lời đúng 2 từ: "Sẵn sàng".',
    {
      taskSlot: 'showbizPhone',
      timeoutMs: 25000,
      maxTokens: 64,
      logPrefix: '[ShowbizPhone:Test]',
    },
  );
  if (!res.ok) {
    return {
      ok: false,
      modelUsed: res.modelUsed,
      elapsedMs: res.elapsedMs,
      message: res.errorMessage || 'Kết nối thất bại.',
    };
  }
  return {
    ok: true,
    modelUsed: res.modelUsed || runtime.effectiveModel,
    elapsedMs: res.elapsedMs,
    message: `Kết nối thành công (${res.modelUsed || runtime.effectiveModel}, ${res.elapsedMs}ms).`,
  };
}

/**
 * Định dạng bài đăng MXH + ảnh đính kèm + các phản ứng đa nguồn thành tình tiết/ngữ cảnh
 * có cấu trúc rõ ràng để đưa sang màn Truyện chính.
 */
export function formatShowbizPostForStoryBridge(
  post: ShowbizPhonePost,
  mcName?: string,
  options?: { handle?: string; realName?: string },
): string {
  const resolvedSocialName = mcName?.trim() || 'Tôi';
  const resolvedHandle = options?.handle?.trim() || '';
  const resolvedStoryMc = options?.realName?.trim() || resolvedSocialName;
  const socialIdentityLabel = resolvedHandle
    ? `${resolvedSocialName} (${resolvedHandle})`
    : resolvedSocialName;
  const accountLabel = post.isMc
    ? 'Tài khoản MXH của Main'
    : getShowbizAccountTypeLabel(post.authorType);
  const who = post.isMc
    ? socialIdentityLabel
    : `${post.authorName}${post.authorHandle ? ` (${post.authorHandle})` : ''} [${accountLabel}${post.authorRole && post.authorRole !== accountLabel ? ` · ${post.authorRole}` : ''}]`;
  const hashtags = (post.hashtags || []).join(' ');
  const shareCount = post.shares || 0;
  const topComments = (post.comments || [])
    .slice(-4)
    .map((c) => {
      const groupTag = c.isMc
        ? 'Main'
        : c.authorBadge || getShowbizCommentGroupLabel(c.authorGroup);
      return `  - ${c.isMc ? socialIdentityLabel : c.authorName} [${groupTag}]: "${c.text}"`;
    })
    .join('\n');

  const metaParts: string[] = [];
  if (post.imageMeta?.objectType?.trim()) metaParts.push(`Loại: ${post.imageMeta.objectType.trim()}`);
  if (post.imageMeta?.colors?.trim()) metaParts.push(`Màu sắc: ${post.imageMeta.colors.trim()}`);
  if (post.imageMeta?.styleOrMaterial?.trim()) metaParts.push(`Kiểu dáng/Chất liệu: ${post.imageMeta.styleOrMaterial.trim()}`);
  if (post.imageMeta?.keyDetails?.trim()) metaParts.push(`Chi tiết nổi bật: ${post.imageMeta.keyDetails.trim()}`);
  const imgCaptionFinal = post.imageMeta?.caption?.trim() || post.imageCaption?.trim();
  if (imgCaptionFinal) metaParts.push(`Ghi chú: ${imgCaptionFinal}`);
  if (post.imageMeta?.imageRef?.trim()) metaParts.push(`Ảnh: ${post.imageMeta.imageRef.trim()}`);
  const metaSummary = metaParts.join(' | ');

  const lines = [
    `[SỰ KIỆN / TIN TỨC TỪ ĐIỆN THOẠI SHOWBIZ · MXH]`,
    `- Tài khoản đăng: ${who}${post.locationTag ? ` · Địa điểm/Mục: ${post.locationTag}` : ''}`,
    `- Tương tác hiện tại: ${post.likes} lượt thích · ${shareCount} lượt chia sẻ · ${post.comments.length} bình luận`,
    `- Nội dung bài đăng: "${post.content?.trim() || '(Bài đăng ảnh)'}"${hashtags ? ` ${hashtags}` : ''}`,
    post.imageData || metaSummary
      ? `- Ảnh đính kèm & Chi tiết hình ảnh (NPC & người kể PHẢI nhận diện chính xác chi tiết này, không nói chung chung): ${metaSummary || 'Có kèm hình ảnh đăng tải'}.`
      : '',
    topComments ? `- Dư luận & bình luận nổi bật:\n${topComments}` : '',
    post.isMc
      ? `→ Ngữ cảnh cốt truyện: ${resolvedStoryMc}${resolvedSocialName !== resolvedStoryMc ? ` (tài khoản MXH ${socialIdentityLabel})` : ''} vừa nhìn lại bài đăng của chính mình và các phản ứng bên dưới. Hãy tiếp nối cảnh truyện hiện tại một cách tự nhiên dựa trên bài đăng và dư luận này (không ép người ngồi gần tự ý ngó trộm màn hình điện thoại nếu ${resolvedStoryMc} chưa đưa xem hoặc chủ động nhắc tới).`
      : `→ Ngữ cảnh cốt truyện: ${resolvedStoryMc}${resolvedSocialName !== resolvedStoryMc ? ` (tài khoản MXH ${socialIdentityLabel})` : ''} đang lướt điện thoại thì đọc được tin tức/bài đăng này từ bên ngoài. Hãy đưa thông tin/tin đồn/sự kiện này vào mạch truyện tiếp theo một cách tự nhiên (giữ vị thế ${resolvedStoryMc} là người đọc tin/hóng biến trừ khi ${resolvedStoryMc} chủ động can dự, và không ép NPC xung quanh lập tức soi màn hình hay chen ngang hỏi han nếu chưa có lý do hợp lý).`,
  ].filter(Boolean);

  return lines.join('\n');
}

const MEMORY_TRIGGER_KEYWORDS_RE =
  /(?:hẹn|lịch\s*trình|bí\s*mật|hợp\s*đồng|scandal|bê\s*bối|tin\s*đồn|hứa|cam\s*kết|xin\s*lỗi|giận|ghen|thích|yêu|chia\s*tay|địa\s*chỉ|gặp\s*nhau|đến\s*đón|ký\s*kết|vai\s*diễn|kịch\s*bản|tiền|nợ|giúp|cảm\s*ơn|sự\s*kiện|gala|thảm\s*đỏ|quay\s*phim|bị\s*chụp|paparazzi|công\s*ty|quản\s*lý|đạo\s*diễn)/i;

/**
 * Quyết định có nên tự động trích xuất & lưu trí nhớ NPC sau lượt chat DM / Chat nhóm hay không.
 */
export function shouldAutoSaveShowbizMemory(
  messages: ShowbizPhoneMessage[],
  lastSavedAt?: number,
): boolean {
  if (!messages.length) return false;
  const newMessages = lastSavedAt
    ? messages.filter((m) => (m.createdAt || 0) > lastSavedAt)
    : messages;
  if (newMessages.length < 2) return false;
  if (newMessages.length >= 4) return true;
  const latestPairText = newMessages
    .slice(-2)
    .map((m) => m.text)
    .join(' ');
  return MEMORY_TRIGGER_KEYWORDS_RE.test(latestPairText);
}

export interface ShowbizMemoryExtractionResult {
  ok: boolean;
  savedCount: number;
  memoryEntry?: Omit<MemoryEntry, 'id' | 'pinned' | 'updatedAt'>;
  npcNotes: Array<{
    contactId: string;
    npcName: string;
    note: string;
    relationHint?: string;
  }>;
  usedFallback?: boolean;
  error?: string;
}

type ShowbizMemoryConversationTarget =
  | {
      kind: 'dm';
      contact: ShowbizPhoneContact;
      messages: ShowbizPhoneMessage[];
    }
  | {
      kind: 'group';
      group: ShowbizPhoneGroup;
      members: ShowbizPhoneContact[];
      messages: ShowbizPhoneMessage[];
    };

function buildLocalFallbackShowbizMemory(
  state: ArkState,
  mc: ShowbizMcProfile,
  target: ShowbizMemoryConversationTarget,
): ShowbizMemoryExtractionResult {
  const recent = target.messages.slice(-8);
  const transcriptSnippet = recent
    .slice(-4)
    .map((m) => `${m.isMc ? mc.name : m.senderName}: ${m.text.slice(0, 80)}`)
    .join(' | ')
    .slice(0, 230);

  const turnIndex = Math.max(0, (state.turns || []).length - 1);

  if (target.kind === 'dm') {
    const title = `DM với ${target.contact.name}`;
    const content = `Trao đổi qua Điện thoại Showbiz giữa ${mc.name} và ${target.contact.name}: ${transcriptSnippet}`;
    return {
      ok: true,
      savedCount: 1,
      usedFallback: true,
      memoryEntry: {
        title,
        content: content.slice(0, 260),
        category: 'relationship',
        importance: 2,
        turnIndex,
        entities: Array.from(new Set([mc.realName, mc.name, target.contact.name].filter(Boolean))),
        keywords: ['dm', 'dien thoai', target.contact.name],
        source: 'local',
      },
      npcNotes: [
        {
          contactId: target.contact.id,
          npcName: target.contact.name,
          note: `Đã nhắn DM với ${mc.name}: ${transcriptSnippet.slice(0, 150)}`,
        },
      ],
    };
  }

  const memberNames = target.members.map((m) => m.name);
  const title = `Chat nhóm "${target.group.name}"`;
  const content = `Diễn biến trong nhóm ${target.group.name} (${[mc.name, ...memberNames].slice(0, 4).join(', ')}): ${transcriptSnippet}`;
  return {
    ok: true,
    savedCount: target.members.length || 1,
    usedFallback: true,
    memoryEntry: {
      title: title.slice(0, 88),
      content: content.slice(0, 260),
      category: 'event',
      importance: 2,
      turnIndex,
      entities: Array.from(new Set([mc.realName, mc.name, ...memberNames].filter(Boolean))).slice(0, 6),
      keywords: ['chat nhom', 'dien thoai', target.group.name],
      source: 'local',
    },
    npcNotes: target.members.slice(0, 4).map((m) => ({
      contactId: m.id,
      npcName: m.name,
      note: `[Nhóm ${target.group.name}] ${transcriptSnippet.slice(0, 140)}`,
    })),
  };
}

/**
 * Trích xuất tóm tắt sự kiện, thông tin quan trọng, thái độ/quan hệ từ đoạn DM hoặc Chat nhóm
 * để lưu vào Trí nhớ dài hạn của save và ghi chú ký ức riêng của từng NPC.
 */
export async function summarizeShowbizConversationForMemoryWithAi(
  state: ArkState,
  target: ShowbizMemoryConversationTarget,
  options?: { isAuto?: boolean },
): Promise<ShowbizMemoryExtractionResult> {
  const recentMessages = target.messages.slice(-16);
  if (!recentMessages.length) {
    return {
      ok: false,
      savedCount: 0,
      npcNotes: [],
      error: 'Chưa có tin nhắn nào để lưu vào trí nhớ NPC.',
    };
  }

  const mc = getShowbizMcProfile(state);
  const runtime = resolveShowbizPhoneRuntimeSummary(state.config);
  if (!runtime.isReady) {
    return buildLocalFallbackShowbizMemory(state, mc, target);
  }

  const effectiveState = buildShowbizPhoneEffectiveState(state);
  const participants =
    target.kind === 'dm' ? [target.contact] : target.members;

  const participantList = participants
    .map(
      (p) =>
        `- [id=${p.id}] ${p.name}${p.role ? ` (${p.role})` : ''}${p.relation ? ` · Quan hệ hiện tại với ${mc.name}: ${p.relation}` : ''}`,
    )
    .join('\n');

  const transcript = recentMessages
    .map(
      (m) =>
        `${m.isMc ? `${mc.name} (Main)` : m.senderName}: ${m.text}${m.liked ? ' [♥ đã thả tim]' : ''}`,
    )
    .join('\n');

  const systemPrompt = [
    `Bạn là hệ thống tổng hợp Trí nhớ Dài hạn cho NPC từ cuộc trò chuyện trên Điện thoại Showbiz của nhân vật chính "${mc.name}".`,
    'Hãy đọc kỹ đoạn chat và rút ra:',
    '1. Tóm tắt ngắn gọn, súc tích những thông tin quan trọng cần nhớ: sự kiện/lịch hẹn, bí mật/lời hứa, thay đổi thái độ hoặc tiến triển mối quan hệ.',
    '2. Ghi chú trí nhớ riêng cho từng NPC tham gia để trong các lần DM, Chat nhóm hoặc cảnh truyện sau họ nhớ rõ đã nói gì với nhau.',
    'Trả về DUY NHẤT JSON hợp lệ:',
    '{"shouldSave":true,"title":"Tiêu đề ngắn gọn dưới 75 ký tự","content":"Tóm tắt rõ ràng 1–2 câu dưới 240 ký tự","category":"event|relationship|promise|detail|timeline","importance":2,"entities":["Tên1","Tên2"],"npcNotes":[{"contactId":"id_npc","npcName":"Tên NPC","note":"Điều NPC này cần nhớ dưới 160 ký tự","relationHint":"Thái độ/quan hệ cập nhật nếu có"}]}',
  ].join('\n');

  const promptText = [
    target.kind === 'dm'
      ? `Loại hội thoại: Nhắn tin riêng (DM) giữa ${mc.name} và ${target.contact.name}`
      : `Loại hội thoại: Chat nhóm "${target.group.name}"${target.group.topic ? ` (Chủ đề: ${target.group.topic})` : ''}`,
    `Danh sách NPC tham gia:\n${participantList}`,
    `\nNội dung cuộc trò chuyện gần nhất:\n${transcript}`,
    options?.isAuto
      ? '\nNếu đoạn chat chỉ là câu xã giao quá ngắn không có thông tin gì đáng nhớ, có thể đặt "shouldSave": false; ngược lại đặt "shouldSave": true.'
      : '\nNgười dùng chủ động bấm Lưu trí nhớ — hãy đặt "shouldSave": true và tóm tắt trọn vẹn các ý quan trọng nhất.',
  ].join('\n');

  const res = await callAiJsonOrTextDetailed(effectiveState, promptText, {
    systemPrompt,
    taskSlot: 'showbizPhone',
    timeoutMs: 45000,
    maxTokens: 1400,
    logPrefix: '[ShowbizPhone:Memory]',
  });

  if (!res.ok || !res.text) {
    console.warn(
      '[ShowbizPhone:Memory] AI memory summarization failed, using local fallback:',
      res.errorMessage,
    );
    return buildLocalFallbackShowbizMemory(state, mc, target);
  }

  const parsed = parseShowbizJsonSafe<{
    shouldSave?: boolean;
    title?: string;
    content?: string;
    category?: string;
    importance?: number;
    entities?: string[];
    npcNotes?: Array<{
      contactId?: string;
      npcName?: string;
      note?: string;
      relationHint?: string;
    }>;
  }>(res.text, 'Memory');

  if (!parsed || !String(parsed.content || '').trim()) {
    return buildLocalFallbackShowbizMemory(state, mc, target);
  }

  if (options?.isAuto && parsed.shouldSave === false) {
    return {
      ok: true,
      savedCount: 0,
      npcNotes: [],
    };
  }

  const validCategories = new Set<MemoryEntryCategory>([
    'event',
    'relationship',
    'promise',
    'timeline',
    'detail',
  ]);
  const category: MemoryEntryCategory = validCategories.has(
    parsed.category as MemoryEntryCategory,
  )
    ? (parsed.category as MemoryEntryCategory)
    : target.kind === 'dm'
      ? 'relationship'
      : 'event';

  const importance: MemoryImportance =
    parsed.importance === 1 || parsed.importance === 2 || parsed.importance === 3
      ? parsed.importance
      : 2;

  const entities = Array.from(
    new Set(
      [
        mc.realName,
        mc.name,
        ...participants.map((p) => p.name),
        ...(Array.isArray(parsed.entities) ? parsed.entities : []),
      ]
        .map((e) => String(e || '').trim())
        .filter(Boolean),
    ),
  ).slice(0, 6);

  const npcNotes: ShowbizMemoryExtractionResult['npcNotes'] = [];
  for (const rawNote of parsed.npcNotes || []) {
    const noteText = String(rawNote?.note || '').trim().slice(0, 180);
    if (!noteText) continue;
    const matched =
      participants.find((p) => rawNote.contactId && p.id === rawNote.contactId) ||
      participants.find(
        (p) =>
          rawNote.npcName &&
          normalizeCharacterKey(p.name) ===
            normalizeCharacterKey(rawNote.npcName),
      );
    if (!matched) continue;
    npcNotes.push({
      contactId: matched.id,
      npcName: matched.name,
      note: noteText,
      relationHint: String(rawNote.relationHint || '').trim().slice(0, 90) || undefined,
    });
  }

  if (!npcNotes.length && participants.length > 0) {
    const summaryNote = String(parsed.content || '').trim().slice(0, 160);
    for (const p of participants.slice(0, 3)) {
      npcNotes.push({
        contactId: p.id,
        npcName: p.name,
        note: summaryNote,
      });
    }
  }

  const fallbackTitle =
    target.kind === 'dm'
      ? `DM với ${target.contact.name}`
      : `Chat nhóm ${target.group.name}`;

  const memoryEntry: Omit<MemoryEntry, 'id' | 'pinned' | 'updatedAt'> = {
    title: (String(parsed.title || '').trim() || fallbackTitle).slice(0, 88),
    content: String(parsed.content || '').trim().slice(0, 260),
    category,
    importance,
    turnIndex: Math.max(0, (state.turns || []).length - 1),
    entities,
    keywords: [
      target.kind === 'dm' ? 'dm' : 'chat nhom',
      'dien thoai showbiz',
      ...participants.slice(0, 3).map((p) => p.name),
    ],
    source: 'ai',
  };

  return {
    ok: true,
    savedCount: Math.max(1, npcNotes.length),
    memoryEntry,
    npcNotes,
  };
}

export type ShowbizIncomingFocus =
  | 'all'
  | 'friend'
  | 'npc'
  | 'groups'
  | 'fan_page';

export interface ShowbizIncomingDmDraft {
  source: 'friend' | 'npc' | 'fan' | 'stranger' | 'page';
  contactId?: string;
  senderName: string;
  senderHandle?: string;
  senderRole?: string;
  senderRelation?: string;
  text: string;
}

export interface ShowbizIncomingGroupDraft {
  source: 'friend_group' | 'family_group';
  groupId?: string;
  groupName: string;
  groupTopic?: string;
  messages: Array<{
    senderId?: string;
    senderName: string;
    text: string;
  }>;
}

export interface ShowbizIncomingBatchResult {
  ok: boolean;
  dmItems: ShowbizIncomingDmDraft[];
  groupItems: ShowbizIncomingGroupDraft[];
  modelUsed?: string;
  error?: string;
}

export interface ShowbizIncomingAppliedSummaryItem {
  targetType: 'dm' | 'group';
  targetId: string;
  targetName: string;
  senderName: string;
  source: ShowbizIncomingSource;
  preview: string;
}

export function getShowbizIncomingSourceLabel(
  source?: ShowbizIncomingSource,
): string {
  switch (source) {
    case 'friend':
      return 'Bạn rủ đi chơi';
    case 'npc':
      return 'NPC chủ động nhắn';
    case 'friend_group':
      return 'Nhóm bạn bè';
    case 'family_group':
      return 'Nhóm gia đình';
    case 'fan':
      return 'Tin từ Fan';
    case 'stranger':
      return 'Người lạ nhắn';
    case 'page':
      return 'Page / Đối tác';
    default:
      return 'Tin nhắn đến';
  }
}

export function getShowbizContactChannelLabel(
  channel?: ShowbizContactChannel,
): string {
  switch (channel) {
    case 'fan':
      return 'Fan';
    case 'stranger':
      return 'Người lạ';
    case 'page':
      return 'Page';
    default:
      return '';
  }
}

/**
 * Tạo loạt tin nhắn đến (Incoming Messages) chủ động gửi tới điện thoại của Main
 * dựa theo thời gian `storyClock` và bối cảnh hiện đại / showbiz trong save (chỉ gọi AI khi người dùng chủ động bấm).
 */
export async function generateShowbizIncomingMessagesWithAi(
  state: ArkState,
  phone: ShowbizPhoneState,
  options?: { focus?: ShowbizIncomingFocus },
): Promise<ShowbizIncomingBatchResult> {
  const focus: ShowbizIncomingFocus = options?.focus || 'all';
  const effectiveState = buildShowbizPhoneEffectiveState(state);
  const mc = getShowbizMcProfile(state);
  const contacts = (phone.contacts || []).slice(0, 14);
  const groups = (phone.groups || []).slice(0, 8);

  const storyContext = buildCompactStoryContextForPhone(state, {
    focusContacts: contacts.slice(0, 8),
    mode: 'dm',
  });

  const clock = state.memory?.storyClock;
  const hasClock =
    Boolean(clock) && typeof clock?.hour === 'number' && Number.isFinite(clock.hour);
  const clockHour = hasClock
    ? ((Math.floor(clock!.hour) % 24) + 24) % 24
    : new Date().getHours();
  const clockMinute = hasClock
    ? ((Math.floor(clock!.minute || 0) % 60) + 60) % 60
    : new Date().getMinutes();
  const clockTimeStr = `${String(clockHour).padStart(2, '0')}:${String(clockMinute).padStart(2, '0')}`;
  const timeOfDayHint =
    clockHour >= 5 && clockHour < 11
      ? 'buổi sáng (cà phê sáng, lịch trình đầu ngày, rủ ăn sáng)'
      : clockHour >= 11 && clockHour < 14
        ? 'buổi trưa (rủ ăn trưa, nghỉ giữa buổi quay/tập)'
        : clockHour >= 14 && clockHour < 18
          ? 'buổi chiều (hẹn chiều, hậu trường, chuẩn bị sự kiện tối)'
          : clockHour >= 18 && clockHour < 23
            ? 'buổi tối (rủ đi ăn tối, cafe/bar chill, tụ tập hội bạn, hóng showbiz tối)'
            : 'đêm khuya (nhắn hỏi thăm khuya, sau giờ diễn/studio, tâm sự ngắn)';

  const contactBrief = contacts.length
    ? contacts
        .map((c) => {
          const lastMsg = (phone.dmThreads?.[c.id] || []).slice(-1)[0];
          const recentNote = lastMsg
            ? ` · Tin gần nhất: "${lastMsg.text.slice(0, 65)}"`
            : '';
          const cond = resolveShowbizContactStoryCondition(c, state);
          const condTag =
            cond.kind !== 'normal'
              ? ` · [TÌNH TRẠNG TRONG TRUYỆN: ${cond.badgeLabel}${cond.cannotReplyDirectly ? ' — KHÔNG THỂ TỰ NHẮN RẢNH RỖI' : ''}]`
              : '';
          return `- [id=${c.id}] ${c.name} (${c.handle})${c.role ? ` · ${c.role}` : ''}${c.relation ? ` · Quan hệ: ${c.relation}` : ''}${condTag}${recentNote}`;
        })
        .join('\n')
    : '- (Danh bạ hiện chưa có nhiều NPC — có thể tự tạo bạn thân, đồng nghiệp showbiz hoặc fan/page hợp bối cảnh hiện đại)';

  const groupBrief = groups.length
    ? groups
        .map((g) => {
          const lastMsg = g.messages[g.messages.length - 1];
          return `- [groupId=${g.id}] "${g.name}"${g.topic ? ` (${g.topic})` : ''}${lastMsg ? ` · Tin gần nhất: ${lastMsg.senderName}: "${lastMsg.text.slice(0, 60)}"` : ''}`;
        })
        .join('\n')
    : '- (Chưa có nhóm chat nào — có thể tự tạo 1 nhóm "Hội Bạn Thân" hoặc "Nhóm Gia Đình" tự nhiên khi cần)';

  const focusDirective =
    focus === 'friend'
      ? 'Tập trung tạo 2 tin nhắn DM từ BẠN BÈ rủ đi chơi, ăn uống, cà phê, tụ tập hoặc hẹn gặp khớp với khung giờ hiện tại (source="friend"). Không cần tạo nhóm.'
      : focus === 'npc'
        ? 'Tập trung tạo 2–3 tin nhắn DM từ các NPC trong save chủ động nhắn tới (hỏi thăm, công việc, showbiz, tin hậu trường/drama, nhắc chuyện dang dở; source="npc").'
        : focus === 'groups'
          ? 'Tập trung tạo tin nhắn sôi nổi trong 1–2 NHÓM CHAT: nhóm bạn bè chung (source="friend_group") và/hoặc nhóm gia đình (source="family_group"), mỗi nhóm 2 tin nhắn tự nhiên qua lại.'
          : focus === 'fan_page'
            ? 'Tập trung tạo 2–3 tin nhắn đến từ FAN hâm mộ (source="fan"), NGƯỜI LẠ (source="stranger") và/hoặc PAGE/NHÃN HÀNG/TRANG TIN (source="page") gửi vào hộp thư của tài khoản.'
            : 'Tạo một đợt tin nhắn đến đa dạng, sống động gồm 2–3 tin nhắn DM (kết hợp hợp lý giữa bạn bè rủ đi chơi "friend", NPC chủ động nhắn "npc", và 1 tin từ "fan"/"stranger"/"page") VÀ 1 nhóm chat ("friend_group" hoặc "family_group" với 2 tin nhắn ngắn tự nhiên).';

  const systemPrompt = [
    `Bạn mô phỏng hệ thống TIN NHẮN ĐẾN CHỦ ĐỘNG (Incoming Messages) trên Điện thoại Showbiz của tài khoản "${mc.name}" (${mc.handle}).`,
    'NGUYÊN TẮC BẮT BUỘC:',
    `- Thời điểm hiện tại trong truyện: ${clockTimeStr} — ${timeOfDayHint}. Nội dung tin nhắn phải hợp lý tự nhiên với khung giờ này.`,
    mc.hasCustomSocialIdentity
      ? `- TÀI KHOẢN MXH TÙY CHỈNH: Người cầm máy đang dùng tên hiển thị "${mc.name}" và tag "${mc.handle}". Mọi tin nhắn từ bạn bè, NPC, nhóm, fan, người lạ hay page PHẢI xưng hô/nhắc tới "${mc.name}" (hoặc "${mc.handle}"), TUYỆT ĐỐI KHÔNG tự ý để lộ tên thật "${mc.realName}" hay tag mặc định "${mc.defaultHandle}".`
      : `- Mọi tin nhắn đều gửi tới chủ máy "${mc.name}" (${mc.handle}). Tuyệt đối không đóng giả "${mc.name}" tự nhắn.`,
    '- ĐỒNG BỘ CHẶT CHẼ VỚI MẠCH TRUYỆN CHÍNH: TUYỆT ĐỐI KHÔNG để NPC đang bị thương nặng, nhập viện/cấp cứu, hôn mê hoặc mất liên lạc trong truyện tự nhiên nhắn tin rủ đi chơi hay tám chuyện bình thường! Nếu truyện vừa có biến cố lớn (nhập viện, chấn thương, tách nhóm, rạn nứt quan hệ, khủng hoảng), tin nhắn đến từ quản lý/bạn bè/nhóm/fan/page PHẢI phản ánh đúng diễn biến và nhân quả đó (VD: báo tin tình hình ở viện, hỏi thăm lo lắng, cập nhật lịch trình bị dời, đổi giọng điệu theo quan hệ mới).',
    '- TÁCH BẠCH NGỮ CẢNH: 100% đời thường, hiện đại, giải trí showbiz, lịch trình, tụ tập bạn bè, gia đình, fan/page. TUYỆT ĐỐI KHÔNG nhắc tu tiên, kiếm hiệp, cảnh giới, linh khí hay Kho đồ Phong Vật Chí.',
    '- Với NPC có sẵn trong danh sách liên hệ, hãy ưu tiên dùng đúng "contactId" và "senderName" của họ (chỉ chọn các NPC đang đủ điều kiện cầm máy hợp logic).',
    '- Với tin từ "fan", "stranger" hoặc "page", hãy đặt tên tài khoản và @handle tự nhiên, đời thật (ví dụ fanclub, tài khoản fan cứng, brand PR, tạp chí, nhiếp ảnh gia, người qua đường...).',
    '- Viết tin nhắn điện thoại ngắn gọn, tự nhiên 1–3 câu tiếng Việt, không dùng văn trần thuật ngôi thứ ba, không bịa nhân vật tu tiên.',
    `- Yêu cầu phạm vi đợt này: ${focusDirective}`,
    'Trả về DUY NHẤT JSON hợp lệ theo định dạng:',
    '{"dmItems":[{"source":"friend|npc|fan|stranger|page","contactId":"id_neu_la_npc_co_san_hoac_de_trong","senderName":"Tên người gửi","senderHandle":"@handle","senderRole":"Vai trò ngắn","senderRelation":"Quan hệ ngắn","text":"Nội dung tin nhắn gửi tới..."}],"groupItems":[{"source":"friend_group|family_group","groupId":"id_nhom_co_san_neu_khop","groupName":"Tên nhóm","groupTopic":"Chủ đề ngắn","messages":[{"senderId":"id_npc_neu_co","senderName":"Tên thành viên","text":"Nội dung tin nhắn trong nhóm..."}]}]}',
  ].join('\n');

  const promptText = [
    storyContext,
    `\nThời gian hiện tại (storyClock): ${clockTimeStr} (${timeOfDayHint})`,
    `\nDanh bạ NPC hiện có trong save:\n${contactBrief}`,
    `\nCác nhóm chat hiện có:\n${groupBrief}`,
    `\nHãy tạo đợt tin nhắn đến tự nhiên cho tài khoản "${mc.name}" (${mc.handle}) theo đúng phạm vi yêu cầu.`,
  ].join('\n');

  const res = await callAiJsonOrTextDetailed(effectiveState, promptText, {
    systemPrompt,
    taskSlot: 'showbizPhone',
    timeoutMs: 52000,
    maxTokens: 1900,
    logPrefix: `[ShowbizPhone:Incoming:${focus}]`,
  });

  if (!res.ok || !res.text) {
    return {
      ok: false,
      dmItems: [],
      groupItems: [],
      modelUsed: res.modelUsed,
      error: res.errorMessage || 'Không thể kiểm tra tin nhắn đến từ AI.',
    };
  }

  const parsed = parseShowbizJsonSafe<{
    dmItems?: Array<{
      source?: string;
      contactId?: string;
      senderName?: string;
      senderHandle?: string;
      senderRole?: string;
      senderRelation?: string;
      text?: string;
    }>;
    groupItems?: Array<{
      source?: string;
      groupId?: string;
      groupName?: string;
      groupTopic?: string;
      messages?: Array<{
        senderId?: string;
        senderName?: string;
        text?: string;
      }>;
    }>;
  }>(res.text, 'Incoming');

  const VALID_DM_SOURCES = new Set(['friend', 'npc', 'fan', 'stranger', 'page']);
  const dmItems: ShowbizIncomingDmDraft[] = [];
  for (const raw of Array.isArray(parsed?.dmItems) ? parsed.dmItems : []) {
    const text = stripStoryPlanningAndMeta(String(raw?.text || '')).trim();
    const senderName = sanitizeShowbizDisplayName(raw?.senderName);
    if (!text || !senderName) continue;
    if (
      !mc.isGenericFallback &&
      (isContactNameMc(senderName, mc.name) ||
        isContactNameMc(senderName, mc.realName))
    ) {
      continue;
    }
    if (isNonPersonCultivationOrWorldTerm(senderName)) continue;
    const cleanText = sanitizeModernShowbizContextText(text, 420);
    if (!cleanText) continue;
    const rawSrc = String(raw?.source || '').trim().toLowerCase();
    const source = (
      VALID_DM_SOURCES.has(rawSrc) ? rawSrc : 'npc'
    ) as ShowbizIncomingDmDraft['source'];
    const handleClean =
      sanitizeShowbizCustomHandle(raw?.senderHandle) ||
      makeShowbizHandle(senderName, dmItems.length + 1);

    dmItems.push({
      source,
      contactId: String(raw?.contactId || '').trim() || undefined,
      senderName,
      senderHandle: handleClean,
      senderRole: sanitizeShowbizDisplayName(raw?.senderRole).slice(0, 60) || undefined,
      senderRelation:
        sanitizeShowbizDisplayName(raw?.senderRelation).slice(0, 60) || undefined,
      text: cleanText,
    });
  }

  const groupItems: ShowbizIncomingGroupDraft[] = [];
  for (const rawG of Array.isArray(parsed?.groupItems) ? parsed.groupItems : []) {
    const groupName = sanitizeShowbizDisplayName(rawG?.groupName);
    if (!groupName) continue;
    const rawSrc = String(rawG?.source || '').trim().toLowerCase();
    const source: ShowbizIncomingGroupDraft['source'] =
      rawSrc === 'family_group' ? 'family_group' : 'friend_group';
    const messages: ShowbizIncomingGroupDraft['messages'] = [];
    for (const m of Array.isArray(rawG?.messages) ? rawG.messages : []) {
      const mName = sanitizeShowbizDisplayName(m?.senderName);
      const mText = sanitizeModernShowbizContextText(
        stripStoryPlanningAndMeta(String(m?.text || '')).trim(),
        360,
      );
      if (!mName || !mText) continue;
      if (
        !mc.isGenericFallback &&
        (isContactNameMc(mName, mc.name) || isContactNameMc(mName, mc.realName))
      ) {
        continue;
      }
      messages.push({
        senderId: String(m?.senderId || '').trim() || undefined,
        senderName: mName,
        text: mText,
      });
    }
    if (!messages.length) continue;
    groupItems.push({
      source,
      groupId: String(rawG?.groupId || '').trim() || undefined,
      groupName,
      groupTopic: sanitizeShowbizDisplayName(rawG?.groupTopic).slice(0, 80) || undefined,
      messages: messages.slice(0, 3),
    });
  }

  if (!dmItems.length && !groupItems.length) {
    return {
      ok: false,
      dmItems: [],
      groupItems: [],
      modelUsed: res.modelUsed,
      error: 'Không trích xuất được tin nhắn đến hợp lệ từ phản hồi AI.',
    };
  }

  return {
    ok: true,
    dmItems: dmItems.slice(0, 4),
    groupItems: groupItems.slice(0, 2),
    modelUsed: res.modelUsed,
  };
}

/**
 * Hợp nhất loạt tin nhắn đến (DM & Nhóm) vào ShowbizPhoneState bền vững theo save,
 * cập nhật bộ đếm chưa đọc (unreadCount), phân luồng Người quen / Người lạ-Page và giữ nguyên bluecheck/follower.
 */
export function applyShowbizIncomingBatchToPhone(
  state: ArkState,
  prevPhone: ShowbizPhoneState,
  batch: Pick<ShowbizIncomingBatchResult, 'dmItems' | 'groupItems'>,
): {
  nextPhone: ShowbizPhoneState;
  addedDmCount: number;
  addedGroupMsgCount: number;
  summaryItems: ShowbizIncomingAppliedSummaryItem[];
} {
  const now = Date.now();
  const nextContacts = [...(prevPhone.contacts || [])];
  const nextDmThreads: Record<string, ShowbizPhoneMessage[]> = {
    ...(prevPhone.dmThreads || {}),
  };
  const nextGroups = [...(prevPhone.groups || [])];
  const summaryItems: ShowbizIncomingAppliedSummaryItem[] = [];
  let addedDmCount = 0;
  let addedGroupMsgCount = 0;

  const portraits = state.portraitBank?.portraits || [];

  // 1. Apply incoming DM items
  batch.dmItems.forEach((item, idx) => {
    const senderKey = normalizeCharacterKey(item.senderName);
    let contactIdx = -1;
    if (item.contactId) {
      contactIdx = nextContacts.findIndex((c) => c.id === item.contactId);
    }
    if (contactIdx < 0 && senderKey) {
      contactIdx = nextContacts.findIndex(
        (c) => normalizeCharacterKey(c.name) === senderKey,
      );
    }

    const msgTs = now + idx * 450;
    const isExternalSource =
      item.source === 'fan' ||
      item.source === 'stranger' ||
      item.source === 'page';

    let targetContact: ShowbizPhoneContact;
    if (contactIdx >= 0) {
      const existing = nextContacts[contactIdx];
      targetContact = {
        ...existing,
        lastActiveAt: msgTs,
        unreadCount: Math.min(99, (existing.unreadCount || 0) + 1),
      };
      nextContacts[contactIdx] = targetContact;
    } else {
      const matchedPortrait = portraits.find(
        (p) => normalizeCharacterKey(p.name) === senderKey,
      );
      const channel: ShowbizContactChannel =
        item.source === 'fan' ||
        item.source === 'stranger' ||
        item.source === 'page'
          ? item.source
          : 'known';
      const defaultRole =
        item.senderRole ||
        (item.source === 'fan'
          ? 'Fan hâm mộ'
          : item.source === 'page'
            ? 'Page / Đối tác truyền thông'
            : item.source === 'stranger'
              ? 'Người lạ'
              : item.source === 'friend'
                ? 'Bạn bè'
                : 'Liên hệ showbiz');
      const verified =
        channel === 'fan' || channel === 'stranger'
          ? false
          : resolveShowbizBluecheck({
              name: item.senderName,
              role: defaultRole,
              inPortraitBank: Boolean(matchedPortrait),
              portrait: matchedPortrait,
            });
      const baselineFollowers =
        channel === 'fan' || channel === 'stranger'
          ? undefined
          : resolveBaselineFollowersForContact({
              name: item.senderName,
              role: defaultRole,
              verified,
              inPortraitBank: Boolean(matchedPortrait),
            });

      targetContact = {
        id: `sb_in_${senderKey.replace(/\s+/g, '_') || 'sender'}_${msgTs}_${idx}`,
        name: item.senderName,
        handle:
          item.senderHandle || makeShowbizHandle(item.senderName, nextContacts.length + 1),
        role: defaultRole,
        relation:
          item.senderRelation ||
          (item.source === 'friend' ? 'Bạn bè' : ''),
        avatarData:
          matchedPortrait?.imageData || matchedPortrait?.referenceImageData || '',
        source: isExternalSource ? 'manual' : 'save_npc',
        contactChannel: channel,
        unreadCount: 1,
        verified,
        ...(typeof baselineFollowers === 'number'
          ? { followers: baselineFollowers }
          : {}),
        addedAt: msgTs,
        lastActiveAt: msgTs,
      };
      nextContacts.unshift(targetContact);
    }

    const incomingStamp = getStoryClockStamp(state.memory?.storyClock);
    const incomingMsg: ShowbizPhoneMessage = {
      id: `dm_in_${msgTs}_${idx}`,
      senderId: targetContact.id,
      senderName: targetContact.name,
      text: item.text,
      createdAt: msgTs,
      storyClockMinutes: incomingStamp.clockMinutes,
      storyDateLabel: incomingStamp.dateLabel,
      isMc: false,
      incomingSource: item.source,
    };
    const prevThread = nextDmThreads[targetContact.id] || [];
    nextDmThreads[targetContact.id] = [...prevThread, incomingMsg].slice(-120);
    addedDmCount += 1;

    summaryItems.push({
      targetType: 'dm',
      targetId: targetContact.id,
      targetName: targetContact.name,
      senderName: targetContact.name,
      source: item.source,
      preview: item.text,
    });
  });

  // 2. Apply incoming Group items (friend group / family group)
  batch.groupItems.forEach((gItem, gIdx) => {
    const desiredCategory: ShowbizGroupCategory =
      gItem.source === 'family_group' ? 'family' : 'friends';
    const gKey = normalizeCharacterKey(gItem.groupName);

    let groupIdx = -1;
    if (gItem.groupId) {
      groupIdx = nextGroups.findIndex((g) => g.id === gItem.groupId);
    }
    if (groupIdx < 0 && gKey) {
      groupIdx = nextGroups.findIndex(
        (g) => normalizeCharacterKey(g.name) === gKey,
      );
    }
    if (groupIdx < 0) {
      groupIdx = nextGroups.findIndex(
        (g) => g.groupCategory === desiredCategory,
      );
    }

    const baseTs = now + 2000 + gIdx * 1000;
    const incomingGrpStamp = getStoryClockStamp(state.memory?.storyClock);
    const newMsgs: ShowbizPhoneMessage[] = gItem.messages.map((m, mIdx) => {
      const matchedMember =
        (m.senderId && nextContacts.find((c) => c.id === m.senderId)) ||
        nextContacts.find(
          (c) => normalizeCharacterKey(c.name) === normalizeCharacterKey(m.senderName),
        );
      return {
        id: `grp_in_${baseTs}_${mIdx}`,
        senderId: matchedMember?.id || `grp_mem_${baseTs}_${mIdx}`,
        senderName: matchedMember?.name || m.senderName,
        text: m.text,
        createdAt: baseTs + mIdx * 450,
        storyClockMinutes: incomingGrpStamp.clockMinutes,
        storyDateLabel: incomingGrpStamp.dateLabel,
        isMc: false,
        incomingSource: gItem.source,
      };
    });

    if (!newMsgs.length) return;
    addedGroupMsgCount += newMsgs.length;

    let targetGroup: ShowbizPhoneGroup;
    if (groupIdx >= 0) {
      const existing = nextGroups[groupIdx];
      const addedMemberIds = newMsgs
        .map((m) => m.senderId)
        .filter((id) => nextContacts.some((c) => c.id === id));
      targetGroup = {
        ...existing,
        memberIds: Array.from(new Set([...existing.memberIds, ...addedMemberIds])),
        messages: [...existing.messages, ...newMsgs].slice(-140),
        updatedAt: baseTs + newMsgs.length * 450,
        groupCategory: existing.groupCategory || desiredCategory,
        unreadCount: Math.min(99, (existing.unreadCount || 0) + newMsgs.length),
      };
      nextGroups[groupIdx] = targetGroup;
    } else {
      const linkedMemberIds = Array.from(
        new Set(
          newMsgs
            .map((m) => m.senderId)
            .filter((id) => nextContacts.some((c) => c.id === id)),
        ),
      );
      const fallbackMemberIds = linkedMemberIds.length
        ? linkedMemberIds
        : nextContacts
            .filter(
              (c) =>
                !c.contactChannel || c.contactChannel === 'known',
            )
            .slice(0, 3)
            .map((c) => c.id);

      targetGroup = {
        id: `sb_grp_in_${baseTs}_${gIdx}`,
        name: gItem.groupName,
        topic:
          gItem.groupTopic ||
          (desiredCategory === 'family'
            ? 'Nhóm gia đình'
            : 'Hội bạn bè tụ tập & hẹn đi chơi'),
        memberIds: fallbackMemberIds,
        messages: newMsgs,
        createdAt: baseTs,
        updatedAt: baseTs + newMsgs.length * 450,
        groupCategory: desiredCategory,
        unreadCount: newMsgs.length,
      };
      nextGroups.unshift(targetGroup);
    }

    const lastGroupMsg = newMsgs[newMsgs.length - 1];
    summaryItems.push({
      targetType: 'group',
      targetId: targetGroup.id,
      targetName: targetGroup.name,
      senderName: lastGroupMsg.senderName,
      source: gItem.source,
      preview: lastGroupMsg.text,
    });
  });

  const nextPhone: ShowbizPhoneState = {
    ...prevPhone,
    contacts: nextContacts,
    dmThreads: nextDmThreads,
    groups: nextGroups,
    lastIncomingCheckedAt: now,
  };

  return {
    nextPhone,
    addedDmCount,
    addedGroupMsgCount,
    summaryItems,
  };
}

function stableSuperstarHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

const KNOWN_GROUP_OR_PAGE_KEYS = new Set([
  'bts', 'blackpink', 'twice', 'aespa', 'newjeans', 'ive', 'stray kids', 'seventeen',
  'le sserafim', 'itzy', 'red velvet', 'exo', 'bigbang', 'txt', 'enhypen', 'nct',
  'babymonster', 'illit', 'g idle', 'coldplay', 'imagine dragons', 'maroon 5',
  'daft punk', 'linkin park', 'yoasobi', 'one ok rock', 'ngot', 'ca hoi hoang',
  'da lab', 'chillies', 'bui truong linh', 'space speakers', 'spacespeakers',
]);

/**
 * Tự động đồng bộ toàn bộ nghệ sĩ / ca sĩ / rapper / producer đang góp mặt trên các BXH
 * (Billboard, BXH Khu vực/Melon, Spotify Global/Regional/Viral, YouTube Top 100)
 * vào danh mục "Người lạ/Page" trong DM ngay từ đầu save (trừ Main & các tên đã xóa/chặn),
 * không bao giờ ghi đè danh bạ "Người quen" hiện có.
 */
export function syncChartSuperstarsIntoShowbizPhone(
  state: ArkState,
  phone: ShowbizPhoneState,
  economy?: ShowbizEconomyState,
): { nextContacts: ShowbizPhoneContact[]; addedCount: number } {
  const mc = getShowbizMcProfile(state);
  const mcKeys = new Set(
    [mc.name, mc.realName]
      .map((n) => normalizeCharacterKey(n))
      .filter(Boolean),
  );
  const blockedKeys = buildBlockedShowbizKeySet(phone.blockedShowbizNames);
  const existingContacts = [...(phone.contacts || [])];
  const existingNameKeys = new Set(
    existingContacts.map((c) => normalizeCharacterKey(c.name)).filter(Boolean),
  );
  const existingHandles = new Set(
    existingContacts.map((c) => (c.handle || '').trim().toLowerCase()).filter(Boolean),
  );

  interface ChartCandidate {
    name: string;
    role: string;
    followers: number;
    handle?: string;
    avatarData?: string;
  }

  const candidates: ChartCandidate[] = [];
  const seenCandidateKeys = new Set<string>();

  const pushCandidate = (
    rawName: string,
    role: string,
    fallbackFollowers: number,
    handle?: string,
    avatarData?: string,
  ) => {
    const primary = rawName
      .split(/\s*(?:&|feat\.?|ft\.?|x|,)\s*/i)[0]
      ?.trim();
    if (!primary || primary.length < 2 || primary.length > 52) return;
    const key = normalizeCharacterKey(primary);
    if (!key || mcKeys.has(key) || blockedKeys.has(key) || seenCandidateKeys.has(key)) {
      return;
    }
    if (
      isJunkShowbizContactName(
        primary,
        new Set(),
        mc.name,
        undefined,
        handle,
        undefined,
        blockedKeys,
      )
    ) {
      return;
    }
    seenCandidateKeys.add(key);

    const realFol = lookupRealWorldCelebrityFollowers(primary)?.followers;
    candidates.push({
      name: primary,
      role,
      followers: Math.max(120_000, realFol || fallbackFollowers),
      handle,
      avatarData,
    });
  };

  // 1. Billboard & Regional/Melon Top Charts
  for (const entry of (economy?.billboard || []).slice(0, 25)) {
    if (!entry?.artist || entry.isStoryArtist) continue;
    pushCandidate(
      entry.artist,
      `Nghệ sĩ Billboard #${entry.rank}`,
      Math.max(1_800_000, (105 - entry.rank) * 260_000),
    );
  }
  for (const entry of (economy?.melon || []).slice(0, 25)) {
    if (!entry?.artist || entry.isStoryArtist) continue;
    pushCandidate(
      entry.artist,
      `Nghệ sĩ Top BXH #${entry.rank}`,
      Math.max(450_000, (105 - entry.rank) * 95_000),
    );
  }

  // 2. Spotify Global / Regional / Viral Charts
  for (const entry of (phone.spotifyCharts?.global_100 || []).slice(0, 22)) {
    if (!entry?.artist || entry.isMcTrack) continue;
    pushCandidate(
      entry.artist,
      `Siêu sao Spotify Global #${entry.rank}`,
      Math.max(2_200_000, entry.monthlyListeners || (105 - entry.rank) * 240_000),
    );
  }
  for (const entry of (phone.spotifyCharts?.regional_100 || []).slice(0, 20)) {
    if (!entry?.artist || entry.isMcTrack) continue;
    pushCandidate(
      entry.artist,
      `Nghệ sĩ Spotify Khu vực #${entry.rank}`,
      Math.max(380_000, entry.monthlyListeners || (105 - entry.rank) * 85_000),
    );
  }
  for (const entry of (phone.spotifyCharts?.viral_50 || []).slice(0, 12)) {
    if (!entry?.artist || entry.isMcTrack) continue;
    pushCandidate(
      entry.artist,
      `Nghệ sĩ Viral 50 #${entry.rank}`,
      Math.max(250_000, entry.monthlyListeners || (60 - entry.rank) * 55_000),
    );
  }

  // 3. YouTube Sub Top 100 Artists
  for (const ch of (phone.youtubeSubLeaderboard || []).slice(0, 16)) {
    if (!ch?.name || ch.isMain) continue;
    if (ch.creatorType && ch.creatorType !== 'artist' && ch.creatorType !== 'npc') continue;
    pushCandidate(
      ch.name,
      `Nghệ sĩ YouTube Top #${ch.rank}`,
      Math.max(400_000, ch.instaFollowers || ch.subscribers || 650_000),
      ch.handle,
      ch.avatarData,
    );
  }

  const now = Date.now();
  let addedCount = 0;

  for (let i = 0; i < candidates.length && addedCount < 48; i += 1) {
    const cand = candidates[i];
    const key = normalizeCharacterKey(cand.name);
    if (existingNameKeys.has(key)) continue;

    let handle = cand.handle?.trim() || makeShowbizHandle(cand.name);
    if (existingHandles.has(handle.toLowerCase())) {
      handle = makeShowbizHandle(cand.name, i + 2);
    }
    const isGroupOrPage =
      KNOWN_GROUP_OR_PAGE_KEYS.has(key) ||
      /(?:band|group|official|records|ent\.?|music|tv|studio)/i.test(cand.name);
    const portraitMatch = (state.portraitBank?.portraits || []).find(
      (p) => normalizeCharacterKey(p.name) === key,
    );

    const newContact: ShowbizPhoneContact = {
      id: `sb_chart_${key.replace(/[^a-z0-9]+/g, '_').slice(0, 28)}_${stableSuperstarHash(key) % 9999}`,
      name: cand.name,
      handle,
      role: cand.role,
      bio: `${cand.name} — ${cand.role}. Hộp thư công việc / kết nối nghệ sĩ qua quản lý hoặc DM trực tiếp.`,
      ...(cand.avatarData || portraitMatch?.imageData
        ? { avatarData: cand.avatarData || portraitMatch?.imageData }
        : {}),
      relation: 'Nghệ sĩ BXH (chưa quen biết)',
      source: 'save_npc',
      contactChannel: isGroupOrPage ? 'page' : 'stranger',
      verified: true,
      followers: cand.followers,
      addedAt: now - (candidates.length - i) * 1000,
    };

    existingContacts.push(newContact);
    existingNameKeys.add(key);
    existingHandles.add(handle.toLowerCase());
    addedCount += 1;
  }

  return {
    nextContacts: existingContacts,
    addedCount,
  };
}

export interface SuperstarDmOutcome {
  action: 'ai_direct' | 'seen_only' | 'manager_proxy';
  proxySenderName?: string;
  deliveryNote?: string;
  proxyText?: string;
}

/**
 * Cơ chế phản hồi DM thực tế theo vị thế / độ nổi tiếng giữa Main và Siêu sao hạng A / Toàn cầu:
 * - Nếu Main đã nổi tiếng (tầm Star/Superstar, sở hữu công ty/hit Top 40) hoặc đã quen biết (`known` / từng nhắn qua lại thân thiện):
 *   Siêu sao phản hồi trực tiếp qua AI.
 * - Nếu Main còn vô danh / indie mới nổi nhắn tin xã giao cho Siêu sao hạng A (>= 5M follower ở nhóm Người lạ/Page):
 *   Có thể chỉ "Đã xem" (Seen) không rep, hoặc Quản lý / Trợ lý PR nhắn trả lời thay, hoặc tỷ lệ nhỏ phản hồi trực tiếp nếu nội dung cực kỳ ấn tượng về nhạc/demo/collab.
 */
export function evaluateSuperstarDmResponseOutcome(
  state: ArkState,
  phone: ShowbizPhoneState,
  economy: ShowbizEconomyState | undefined,
  contact: ShowbizPhoneContact,
  history: ShowbizPhoneMessage[],
  userMessage: string,
): SuperstarDmOutcome {
  // Đã là Người quen / NPC trong truyện -> luôn để AI phản hồi tự nhiên theo tình trạng truyện
  if (contact.contactChannel === 'known') {
    return { action: 'ai_direct' };
  }

  // Đã từng có ít nhất 2 tin nhắn phản hồi trực tiếp (không phải proxy/system) từ đối phương -> đã mở kết nối
  const priorDirectReplies = history.filter(
    (m) =>
      !m.isMc &&
      !m.isSystemNotice &&
      m.deliveryMode !== 'proxy_reply' &&
      m.deliveryMode !== 'no_reply',
  ).length;
  if (priorDirectReplies >= 2) {
    return { action: 'ai_direct' };
  }

  const followers =
    contact.followers ||
    lookupRealWorldCelebrityFollowers(contact.name)?.followers ||
    0;
  const isAListOrGlobalSuperstar =
    followers >= 5_000_000 ||
    (Boolean(contact.verified) &&
      /(?:billboard|spotify global|siêu sao|top bxh #[1-9]\b|top bxh #1\d\b)/i.test(
        contact.role || '',
      ));

  if (!isAListOrGlobalSuperstar) {
    return { action: 'ai_direct' };
  }

  // Đánh giá độ nổi tiếng hiện tại của Main
  const mcFollowers = phone.creatorStats?.instaFollowers || 0;
  const mcSpotify = phone.creatorStats?.spotifyMonthlyListeners || 0;
  const mcOnTopChart =
    Boolean(
      (economy?.billboard || []).some(
        (e) => isChartEntryOwnedByMain(e, state, phone) && e.rank <= 40,
      ),
    ) ||
    Boolean(
      (economy?.melon || []).some(
        (e) => isChartEntryOwnedByMain(e, state, phone) && e.rank <= 25,
      ),
    );
  const mcIsHighFame =
    mcFollowers >= 350_000 ||
    mcSpotify >= 500_000 ||
    mcOnTopChart ||
    Boolean(economy?.companyFounded && mcFollowers >= 120_000);

  if (mcIsHighFame) {
    return { action: 'ai_direct' };
  }

  // Kiểm tra sức hút thực tế của tin nhắn Main (gửi demo, beat, collab chuyên nghiệp, booking có tổ chức...)
  const lowerMsg = userMessage.toLowerCase();
  const hasCompellingMusicHook =
    /(?:demo|beat|collab|feat|ft\.|track|single|album|producer|mix|master|studio|hợp tác|gửi nhạc|bản thu|sáng tác|hợp đồng|management|label|booking|work)/i.test(
      lowerMsg,
    ) && userMessage.trim().length >= 36;

  const roll =
    stableSuperstarHash(
      `${contact.id}|${userMessage.trim()}|${history.length}|${Math.floor(Date.now() / 60000)}`,
    ) % 100;

  const isIntlSuperstar = isLikelyInternationalShowbizContact(contact, state);
  const userLang = detectShowbizDmUserLanguage(userMessage, history);
  const useEnProxy = isIntlSuperstar && userLang === 'en';

  if (hasCompellingMusicHook) {
    // Nội dung có demo / đề xuất âm nhạc nghiêm túc: 40% rep trực tiếp, 40% quản lý/PR tiếp nhận, 20% Đã xem
    if (roll < 40) return { action: 'ai_direct' };
    if (roll < 80) {
      return {
        action: 'manager_proxy',
        proxySenderName: useEnProxy
          ? `${contact.name} Management / PR`
          : `Quản lý / PR của ${contact.name}`,
        deliveryNote: 'Quản lý / Trợ lý PR tiếp nhận hộp thư',
        proxyText: useEnProxy
          ? `Hi there, this is ${contact.name}'s management team. Thanks for reaching out about the music project — ${contact.name}'s schedule is packed right now, so please drop your demo link and artist profile here for our A&R team to review.`
          : `Chào bạn, đây là bộ phận quản lý của ${contact.name}. Chúng tôi đã nhận được lời nhắn và thông tin dự án âm nhạc từ bạn. Hiện lịch trình của ${contact.name} đang khá dày, bạn vui lòng gửi link demo/hồ sơ nghệ sĩ cụ thể tại đây để ekip rà soát và phản hồi nếu phù hợp định hướng sắp tới nhé.`,
      };
    }
    return { action: 'seen_only' };
  }

  // Tin nhắn xã giao/thông thường từ nghệ sĩ còn chưa có tên tuổi tới Siêu sao hạng A:
  // 55% chỉ "Đã xem" (Seen), 32% Trợ lý/Quản lý rep lịch sự, 13% may mắn được chính chủ rep ngắn
  if (roll < 55) {
    return { action: 'seen_only' };
  }
  if (roll < 87) {
    return {
      action: 'manager_proxy',
      proxySenderName: useEnProxy
        ? `PR Assistant · ${contact.name} Team`
        : `Trợ lý PR · ${contact.name} Team`,
      deliveryNote: 'Hộp thư do ekip quản lý kiểm duyệt',
      proxyText: useEnProxy
        ? `Hey! Thanks for messaging ${contact.name}. Due to the high volume of DMs, ${contact.name} can't read every message personally. For business, bookings, or music inquiries, please leave the details here so our team can forward them.`
        : `Xin chào! Cảm ơn bạn đã nhắn tin cho ${contact.name}. Do lượng tin nhắn chờ mỗi ngày rất lớn nên ${contact.name} chưa thể trực tiếp đọc hết. Nếu liên quan đến công việc, booking hoặc hợp tác âm nhạc, vui lòng để lại thông tin chi tiết để đội ngũ quản lý chuyển tiếp nhé.`,
    };
  }
  return { action: 'ai_direct' };
}

/**
 * Xác định nghiêm ngặt một mục BXH âm nhạc có thực sự thuộc sở hữu của Nhân vật chính (Main) hay không.
 * Tách bạch tuyệt đối bài của Main với các nghệ sĩ khác trong save (như Justin Bieber, Travis Scott...).
 */
export function isChartEntryOwnedByMain(
  entry: ShowbizMusicChartEntry | undefined | null,
  state: ArkState,
  phone: ShowbizPhoneState,
): boolean {
  if (!entry) return false;
  if (entry.isMcTrack === true) return true;
  if (entry.contactId || entry.id.includes('_story_npc_')) return false;

  const mcReleases = Array.isArray(phone.musicReleases) ? phone.musicReleases : [];
  if (entry.releaseId && mcReleases.some((r) => r.id === entry.releaseId)) {
    return true;
  }

  const mc = getShowbizMcProfile(state);
  const mcKeys = new Set(
    [mc.name, mc.realName, phone.customDisplayName, state.player?.name]
      .map((s) => normalizeCharacterKey(s || ''))
      .filter((k) => k.length >= 2),
  );
  if (mcKeys.size === 0) return false;

  const artistFullKey = normalizeCharacterKey(entry.artist || '');
  if (artistFullKey && mcKeys.has(artistFullKey)) return true;

  const artistParts = (entry.artist || '')
    .split(/\s*(?:&|feat\.?|ft\.?|x|,|\+)\s*/i)
    .map((part) => normalizeCharacterKey(part))
    .filter((k) => k.length >= 2);
  return artistParts.some((tok) => mcKeys.has(tok));
}



