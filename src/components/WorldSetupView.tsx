import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Compass,
  Dices,
  Download,
  Edit3,
  FilePlus2,
  ImagePlus,
  Loader2,
  Play,
  Plus,
  RotateCcw,
  ScrollText,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  UserX,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import type {
  ApocalypseCharacterProfile,
  ApocalypseSubMode,
  ArkState,
  BeastTamerProfile,
  CharacterPersonalAssets,
  CharacterStartingStats,
  CyberpunkProfile,
  DifferentLifeProfile,
  DouluoEraId,
  DramaLevel,
  HuangTianHouThuProfile,
  EidolonVrmmoProfile,
  EidolonClassCategory,
  KairoStudioProfile,
  KhacBietVanTuongProfile,
  RealWorldSimProfile,
  SandboxGodProfile,
  ShowbizRegionId,
  HunterJjkWorldProfile,
  TycoonCashbackProfile,
  TycoonProfile,
  ViewName,
  WebnovelProfile,
  WorldGenreId,
  WorldLaunchMode,
  WorldLorebookEntry,
  WorldSetupNpcDraft,
  WorldSetupPayload,
  XianxiaVrmmoProfile,
  XianxiaVrmmoStarterWeaponId,
} from '../types/ark';
import {
  generateWorldSetupWithAi,
  WORLD_SETUP_IDEA_MAX_CHARS,
} from '../utils/api';
import {
  buildCharacterPresetFile,
  createEmptyPersonalAssets,
  downloadCharacterPresetFile,
  normalizeCharacterHandle,
  normalizePersonalAssets,
  parseAndValidateCharacterPresetJson,
  storeImportedCharacterAvatar,
} from '../utils/characterPreset';
import { prepareChatImageFile } from '../utils/chatImageUpload';
import {
  daysInMonth,
  formatStoryClock,
  normalizeStoryClock,
} from '../utils/storyClock';
import {
  applySlowCultivationRuleToWorldRules,
  DRAMA_LEVEL_OPTIONS,
  getWorldGenrePreset,
  isSlowCultivationDefaultGenre,
  resolveSlowCultivationEnabled,
  SLOW_CULTIVATION_RULE_PRESET,
  stripSlowCultivationRuleFromText,
  WORLD_GENRE_PRESETS,
} from '../utils/worldPresets';
import {
  CULTIVATION_SYSTEM_META,
  detectCultivationSystemKind,
} from '../utils/cultivation';
import {
  extractMediaKey,
  getMediaBlob,
  isMediaRef,
} from '../utils/mediaMemoryManager';
import { CharacterNameBadge } from './CharacterNameBadge';
import { CharacterPersonalAssetsEditor } from './CharacterPersonalAssetsEditor';
import { CharacterRegionAndStatsEditor } from './CharacterRegionAndStatsEditor';
import { LorebookManagerSection } from './LorebookManagerSection';
import { ResolvedAvatarImage } from './ResolvedAvatarImage';
import { ApocalypseCharacterForm } from './ApocalypseCharacterForm';
import { CyberpunkSetupForm } from './CyberpunkSetupForm';
import {
  buildCyberpunkNoirOpeningScenario,
  DEFAULT_CYBERPUNK_PROFILE,
  getCyberpunkBuiltInLorebookEntries,
  mergeWithCyberpunkBuiltInLorebook,
  stripCyberpunkBuiltInLorebook,
} from '../data/cyberpunkBuiltInLorebook';
import {
  getOnePieceBuiltInLorebookEntries,
  mergeWithOnePieceBuiltInLorebook,
  ONE_PIECE_BUILTIN_LOREBOOK_META,
  stripOnePieceBuiltInLorebook,
} from '../data/onePieceBuiltInLorebook';
import {
  getTuTienBuiltInLorebookEntries,
  mergeWithTuTienBuiltInLorebook,
  stripTuTienBuiltInLorebook,
  TU_TIEN_BUILTIN_LOREBOOK_META,
} from '../data/tuTienBuiltInLorebook';
import {
  getPokemonBuiltInLorebookEntries,
  mergeWithPokemonBuiltInLorebook,
  stripPokemonBuiltInLorebook,
} from '../data/pokemonBuiltInLorebook';
import {
  getHkTriadBuiltInLorebookEntries,
  HK_TRIAD_BUILTIN_LOREBOOK_META,
  mergeWithHkTriadBuiltInLorebook,
  stripHkTriadBuiltInLorebook,
} from '../data/hkTriadBuiltInLorebook';
import {
  ESPORTS_BUILTIN_LOREBOOK_META,
  getEsportsBuiltInLorebookEntries,
  mergeWithEsportsBuiltInLorebook,
  stripEsportsBuiltInLorebook,
} from '../data/esportsBuiltInLorebook';
import {
  COURT_INTRIGUE_BUILTIN_LOREBOOK_META,
  getCourtIntrigueBuiltInLorebookEntries,
  mergeWithCourtIntrigueBuiltInLorebook,
  stripCourtIntrigueBuiltInLorebook,
} from '../data/courtIntrigueBuiltInLorebook';
import {
  DONG_KINH_BUILTIN_LOREBOOK_META,
  getDongKinhBuiltInLorebookEntries,
  mergeWithDongKinhBuiltInLorebook,
  stripDongKinhBuiltInLorebook,
} from '../data/dongKinhBuiltInLorebook';
import {
  getHunterJujutsuBuiltInLorebookEntries,
  mergeWithHunterJujutsuBuiltInLorebook,
  stripHunterJujutsuBuiltInLorebook,
} from '../data/hunterJujutsuBuiltInLorebook';
import {
  getJjkTimelinePreset,
  normalizeHunterJjkWorldProfile,
  resolveHunterJjkProfile,
  saveHunterJjkProfileCache,
} from '../utils/jjkCombatOracle';
import { HunterJjkSetupPanel } from './HunterJjkSetupPanel';
import {
  getShowbizBuiltInLorebookEntries,
  mergeWithShowbizBuiltInLorebook,
  SHOWBIZ_BUILTIN_LOREBOOK_META,
  stripShowbizBuiltInLorebook,
} from '../data/showbizBuiltInLorebook';
import {
  FOOTBALL_BUILTIN_LOREBOOK_META,
  getFootballBuiltInLorebookEntries,
  mergeWithFootballBuiltInLorebook,
  stripFootballBuiltInLorebook,
} from '../data/footballBuiltInLorebook';
import {
  DEFAULT_APOCALYPSE_PROFILE,
  DEFAULT_APOCALYPSE_SUB_MODE,
  getApocalypseBuiltInLorebookEntries,
  mergeWithApocalypseBuiltInLorebook,
  stripApocalypseBuiltInLorebook,
} from '../data/apocalypseBuiltInLorebook';
import {
  DEFAULT_DOULUO_ERA,
  DOULUO_BUILTIN_LOREBOOK_META,
  DOULUO_ERAS,
  getDouluoBuiltInLorebookEntries,
  mergeWithDouluoBuiltInLorebook,
  stripDouluoBuiltInLorebook,
} from '../data/douluoBuiltInLorebook';
import {
  DEFAULT_KHAC_BIET_VAN_TUONG_PROFILE,
  getKhacBietPacePreset,
  getKhacBietRegionPreset,
  getKhacBietStagePreset,
  getKhacBietVanTuongBuiltInLorebookEntries,
  KHAC_BIET_VAN_TUONG_BUILTIN_ENTRY_PREFIX,
  KHAC_BIET_VAN_TUONG_BUILTIN_LOREBOOK_META,
  KHAC_BIET_VAN_TUONG_PACES,
  KHAC_BIET_VAN_TUONG_REGIONS,
  KHAC_BIET_VAN_TUONG_STAGES,
  mapKhacBietToLegacyDifferentLifeProfile,
  mergeWithKhacBietVanTuongBuiltInLorebook,
  normalizeKhacBietVanTuongProfile,
  stripKhacBietVanTuongBuiltInLorebook,
} from '../data/khacBietVanTuongLorebook';
import {
  DEFAULT_WEBNOVEL_PROFILE,
  getWebnovelBuiltInLorebookEntries,
  mergeWithWebnovelBuiltInLorebook,
  normalizeWebnovelProfile,
  stripWebnovelBuiltInLorebook,
  WEBNOVEL_BUILTIN_ENTRY_PREFIX,
} from '../data/webnovelBuiltInLorebook';
import {
  DEFAULT_TYCOON_PROFILE,
  getTycoonBuiltInLorebookEntries,
  getTycoonOriginPreset,
  mergeWithTycoonBuiltInLorebook,
  normalizeTycoonProfile,
  stripTycoonBuiltInLorebook,
  TYCOON_BUILTIN_ENTRY_PREFIX,
  TYCOON_CITY_OPTIONS,
  TYCOON_MODE_OPTIONS,
  TYCOON_ORIGIN_PRESETS,
  TYCOON_YEAR_PRESETS,
} from '../data/tycoonBuiltInLorebook';
import {
  buildTycoonCashbackGoldenFingerRule,
  buildTycoonCashbackMcBackstory,
  buildTycoonCashbackOpeningScenario,
  buildTycoonCashbackWorldRules,
  buildTycoonCashbackWorldSetting,
  DEFAULT_TYCOON_CASHBACK_PROFILE,
  getTycoonCashbackBuiltInLorebookEntries,
  getTycoonCashbackDramaMeta,
  getTycoonCashbackModeMeta,
  isDefaultTycoonCashbackOpeningText,
  mergeWithTycoonCashbackBuiltInLorebook,
  normalizeTycoonCashbackProfile,
  resolveTycoonCashbackDramaLevel,
  stripTycoonCashbackBuiltInLorebook,
  TYCOON_CASHBACK_BUILTIN_ENTRY_PREFIX,
  TYCOON_CASHBACK_BUILTIN_LOREBOOK_META,
  TYCOON_CASHBACK_CITY_OPTIONS,
  TYCOON_CASHBACK_DRAMA_OPTIONS,
  TYCOON_CASHBACK_MODE_OPTIONS,
} from '../data/tycoonCashbackBuiltInLorebook';
import {
  DEFAULT_SANDBOX_GOD_PROFILE,
  getSandboxCreatorBuiltInLorebookEntries,
  getSandboxGodStagePreset,
  mergeWithSandboxCreatorBuiltInLorebook,
  normalizeSandboxGodProfile,
  SANDBOX_GOD_BUILTIN_ENTRY_PREFIX,
  SANDBOX_GOD_DEFAULT_ASSETS_NOTE,
  SANDBOX_GOD_DEFAULT_CASH_RMB,
  SANDBOX_GOD_STAGE_PRESETS,
  SANDBOX_GOD_TIME_SPEED_OPTIONS,
  stripSandboxCreatorBuiltInLorebook,
} from '../data/sandboxCreatorBuiltInLorebook';
import {
  BEAST_TAMER_BEAST_IDENTITIES,
  BEAST_TAMER_BLOODLINES,
  BEAST_TAMER_BUILTIN_ENTRY_PREFIX,
  BEAST_TAMER_BUILTIN_LOREBOOK_META,
  BEAST_TAMER_ELEMENTS,
  BEAST_TAMER_HUMAN_PROFESSIONS,
  BEAST_TAMER_LOCATION_GROUPS,
  BEAST_TAMER_ROLE_OPTIONS,
  BEAST_TAMER_TALENTS,
  DEFAULT_BEAST_TAMER_PROFILE,
  getBeastTamerBuiltInLorebookEntries,
  mergeWithBeastTamerBuiltInLorebook,
  normalizeBeastTamerProfile,
  rollBeastTamerProfile,
  stripBeastTamerBuiltInLorebook,
} from '../data/beastTamerBuiltInLorebook';
import {
  DEFAULT_REAL_WORLD_SIM_PROFILE,
  REAL_WORLD_SIM_BUILTIN_ENTRY_PREFIX,
  REAL_WORLD_SIM_BUILTIN_LOREBOOK_META,
  REAL_WORLD_SIM_LIFE_STATUS_OPTIONS,
  REAL_WORLD_SIM_LOCATION_PRESETS,
  REAL_WORLD_SIM_WRITING_STYLES,
  getRealWorldSimBuiltInLorebookEntries,
  getRealWorldSimWritingStylePreset,
  inferRealWorldSimCurrencyUnit,
  mergeWithRealWorldSimBuiltInLorebook,
  normalizeRealWorldSimProfile,
  rollRealWorldSimContradictionPalette,
  stripRealWorldSimBuiltInLorebook,
} from '../data/realWorldSimBuiltInLorebook';
import {
  DEFAULT_HUANG_TIAN_HOU_THU_PROFILE,
  HUANG_TIAN_HOU_THU_BUILTIN_ENTRY_PREFIX,
  HUANG_TIAN_HOU_THU_BUILTIN_LOREBOOK_META,
  HUANG_TIAN_HOU_THU_ORIGINS,
  HUANG_TIAN_HOU_THU_RACES,
  HUANG_TIAN_HOU_THU_SYSTEMS,
  HUANG_TIAN_HOU_THU_THEMES,
  getHuangTianHouThuBuiltInLorebookEntries,
  getHuangTianHouThuSystemPreset,
  mergeWithHuangTianHouThuBuiltInLorebook,
  normalizeHuangTianHouThuProfile,
  stripHuangTianHouThuBuiltInLorebook,
} from '../data/huangTianHouThuLorebook';
import {
  EIDOLON_36_HIDDEN_CLASSES,
  EIDOLON_VRMMO_BUILTIN_ID_PREFIX,
  EIDOLON_VRMMO_BUILTIN_LOREBOOK_META,
  getEidolonHiddenClassById,
  getEidolonVrmmoBuiltInLorebookEntries,
  mergeWithEidolonVrmmoBuiltInLorebook,
  resolveEidolonClassTierForLevel,
  resolveTierNameFromEvolutionPath,
  stripEidolonVrmmoBuiltInLorebook,
} from '../data/eidolonVrmmoBuiltInLorebook';
import {
  buildEidolonEquipmentForLevel,
  clampEidolonStarterVillageNumber,
  clampEidolonStartingLevel,
  computeEidolonStartingGoldForLevel,
  computeEidolonStartingHiddenStats,
  DEFAULT_EIDOLON_VRMMO_PROFILE,
  EIDOLON_52_CLASSES,
  EIDOLON_8_REGIONS,
  EIDOLON_REAL_COUNTRIES,
  EIDOLON_REAL_PROFESSIONS,
  formatEidolonStarterVillageName,
  getEidolonClassById,
  getEidolonRegionById,
  normalizeEidolonVrmmoProfile,
  parseEidolonCustomSkillsInput,
  randomEidolonStarterVillageNumber,
  resolveEidolonVrmmoProfile,
  saveEidolonVrmmoProfileCache,
} from '../utils/eidolonVrmmoMvuHelper';
import {
  XIANXIA_VRMMO_BUILTIN_LOREBOOK_META,
  XIANXIA_VRMMO_GRAND_REGIONS,
  XIANXIA_VRMMO_REALMS,
  XIANXIA_VRMMO_REGIONS,
  XIANXIA_VRMMO_SPAWN_CATEGORY_LABELS,
  XIANXIA_VRMMO_STARTER_WEAPONS,
  XianxiaVrmmoSpawnCategory,
  getXianxiaVrmmoBuiltInLorebookEntries,
  getXianxiaVrmmoWeaponById,
  mergeWithXianxiaVrmmoBuiltInLorebook,
  resolveXianxiaVrmmoStartLocation,
  stripXianxiaVrmmoBuiltInLorebook,
} from '../data/xianxiaVrmmoBuiltInLorebook';
import {
  XIANXIA_VRMMO_DAO_EMBRYOS,
  XIANXIA_VRMMO_PHYSIQUES,
  XIANXIA_VRMMO_ROOT_BONES,
  XIANXIA_VRMMO_SPIRIT_ROOTS,
  normalizeXianxiaVrmmoProfile,
  resolveXianxiaVrmmoProfile,
  saveXianxiaVrmmoProfileCache,
} from '../utils/xianxiaVrmmoHelper';
import { extractInheritedHistoryFromSaveJson } from '../utils/storage';
import {
  DEFAULT_KAIRO_STUDIO_PROFILE,
  getKairoStudioScaleOption,
  getKairoStudioTrackOption,
  getKairoStudioBuiltInLorebookEntries,
  KAIRO_STUDIO_BUILTIN_ID_PREFIX,
  KAIRO_STUDIO_BUILTIN_LOREBOOK_META,
  KAIRO_STUDIO_HQ_PRESETS,
  KAIRO_STUDIO_SCALE_OPTIONS,
  KAIRO_STUDIO_TRACK_OPTIONS,
  mergeWithKairoStudioBuiltInLorebook,
  normalizeKairoStudioProfile,
  stripKairoStudioBuiltInLorebook,
} from '../data/kairoStudioBuiltInLorebook';
import {
  formatKairoUsd,
  resolveKairoStudioProfile,
  saveKairoStudioProfileCache,
} from '../utils/kairoStudioMvuHelper';
import { WebnovelSetupForm } from './WebnovelSetupForm';
import {
  createDefaultPokemonStarterProfile,
  PokemonLobbyCreatorPanel,
} from './PokemonLobbyCreatorPanel';
import { clampPokemonLevel } from '../data/pokemonCatalog';
import type { PokemonStarterProfile } from '../types/ark';

type AccordionKey = 'clock' | 'rules' | 'mc' | 'npcs' | 'lorebook' | 'opening';

interface WorldSetupViewProps {
  state: ArkState;
  hasProxyConfigured: boolean;
  onStartConfiguredWorld: (payload: WorldSetupPayload) => void;
  onStartBlankSession: () => void;
  onTriggerImportCharacterCard?: () => void;
  onSyncGenreProseStyle?: (ctx: {
    genre: WorldGenreId;
    enableMartialSystem?: boolean;
    worldName?: string;
    setting?: string;
    rules?: string;
    silent?: boolean;
  }) => void;
  onNavigate: (view: ViewName) => void;
  onNotify: (msg: string, type?: 'info' | 'err') => void;
  onAppendProxyLog: (line: string) => void;
}

const TIME_PRESETS = [
  { label: 'Sáng', hour: 8, minute: 0 },
  { label: 'Trưa', hour: 12, minute: 0 },
  { label: 'Chiều', hour: 15, minute: 30 },
  { label: 'Tối', hour: 20, minute: 0 },
  { label: 'Đêm', hour: 23, minute: 0 },
];

export function WorldSetupView({
  state,
  hasProxyConfigured,
  onStartConfiguredWorld,
  onStartBlankSession,
  onTriggerImportCharacterCard,
  onSyncGenreProseStyle,
  onNavigate,
  onNotify,
  onAppendProxyLog,
}: WorldSetupViewProps) {
  const initialGenre: WorldGenreId = state.world?.genre || 'slice_of_life';
  const initialPreset = getWorldGenrePreset(initialGenre);
  const didInitialStyleSyncRef = useRef(false);

  // Quick AI idea state (supports full detailed world prompts up to 12,000 chars)
  const [ideaInput, setIdeaInput] = useState('');
  const [ideaExpanded, setIdeaExpanded] = useState(false);
  const [isGeneratingWorld, setIsGeneratingWorld] = useState(false);
  const [aiStatusNote, setAiStatusNote] = useState<{
    text: string;
    isErr?: boolean;
  } | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const generatingWorldLockRef = useRef(false);

  // Core world fields
  const [genre, setGenre] = useState<WorldGenreId>(initialGenre);
  const [enableMartialSystem, setEnableMartialSystem] = useState(false);
  const [worldName, setWorldName] = useState('');
  const [setting, setSetting] = useState('');

  useEffect(() => {
    if (didInitialStyleSyncRef.current) return;
    didInitialStyleSyncRef.current = true;
    onSyncGenreProseStyle?.({
      genre: initialGenre,
      enableMartialSystem:
        initialGenre === 'ancient' &&
        state.memory?.cultivation?.systemKind === 'wuxia',
      silent: true,
    });
  }, [initialGenre, onSyncGenreProseStyle, state.memory?.cultivation?.systemKind]);

  // Clock fields
  const [clockYear, setClockYear] = useState(initialPreset.defaultClock.year);
  const [clockMonth, setClockMonth] = useState(initialPreset.defaultClock.month);
  const [clockDay, setClockDay] = useState(initialPreset.defaultClock.day);
  const [clockHour, setClockHour] = useState(initialPreset.defaultClock.hour);
  const [clockMinute, setClockMinute] = useState(
    initialPreset.defaultClock.minute,
  );
  const [eraLabel, setEraLabel] = useState(initialPreset.defaultClock.eraLabel);
  const [clockAutoAdvance, setClockAutoAdvance] = useState(true);
  const [clockTouched, setClockTouched] = useState(false);

  // Rules & atmosphere fields
  const [dramaLevel, setDramaLevel] = useState<DramaLevel>(
    initialPreset.defaultDramaLevel,
  );
  const [atmosphere, setAtmosphere] = useState('');
  const [rules, setRules] = useState('');
  const [slowCultivation, setSlowCultivation] = useState<boolean>(() =>
    state.world?.genre === initialGenre
      ? resolveSlowCultivationEnabled(state.world)
      : isSlowCultivationDefaultGenre(initialGenre),
  );
  const [slowCultivationPreviewOpen, setSlowCultivationPreviewOpen] =
    useState(false);

  // MC fields
  const isInitialShowbiz = initialGenre === 'showbiz';
  const [mcAbsentAtStart, setMcAbsentAtStart] = useState(false);
  const [mcName, setMcName] = useState(state.player?.name || '');
  const [mcPronoun, setMcPronoun] = useState(state.player?.pronoun || '');
  const [mcGender, setMcGender] = useState(state.player?.gender || '');
  const [mcAge, setMcAge] = useState(state.player?.age || '');
  const [mcHandle, setMcHandle] = useState(
    isInitialShowbiz ? state.player?.handle || '' : '',
  );
  const [mcRole, setMcRole] = useState(state.player?.role || '');
  const [mcDescription, setMcDescription] = useState(
    state.player?.description || '',
  );
  const [mcPersonalRules, setMcPersonalRules] = useState(
    state.player?.personalRules || '',
  );
  const [mcBackstory, setMcBackstory] = useState(state.player?.backstory || '');
  const [mcInitialRelationships, setMcInitialRelationships] = useState(
    state.player?.initialRelationships || '',
  );
  const [mcAvatarData, setMcAvatarData] = useState(
    state.player?.avatarData || '',
  );
  const [mcRegion, setMcRegion] = useState<ShowbizRegionId | undefined>(
    isInitialShowbiz ? state.player?.region || state.world?.region : undefined,
  );
  const [mcStartingStats, setMcStartingStats] = useState<
    CharacterStartingStats | undefined
  >(isInitialShowbiz ? state.player?.startingStats : undefined);
  const [mcAssets, setMcAssets] = useState<CharacterPersonalAssets>(() =>
    isInitialShowbiz
      ? normalizePersonalAssets(state.player?.assets)
      : createEmptyPersonalAssets(0),
  );
  const [hasExplicitShowbizPreset, setHasExplicitShowbizPreset] =
    useState(false);
  const [charPresetNotice, setCharPresetNotice] = useState<{
    text: string;
    isErr?: boolean;
  } | null>(null);
  const [isHandlingCharPreset, setIsHandlingCharPreset] = useState(false);
  const charPresetFileInputRef = useRef<HTMLInputElement | null>(null);
  const mcAvatarFileInputRef = useRef<HTMLInputElement | null>(null);
  const mcAvatarPickedInSessionRef = useRef(false);
  const mcPersonalRulesTouchedRef = useRef(false);
  const mcBackstoryTouchedRef = useRef(false);
  const mcRelationsTouchedRef = useRef(false);

  // Starting NPCs
  const [npcs, setNpcs] = useState<WorldSetupNpcDraft[]>([]);
  const [syncPortraitsAndStates, setSyncPortraitsAndStates] = useState(true);
  const [npcComposerOpen, setNpcComposerOpen] = useState(false);
  const [editingNpcId, setEditingNpcId] = useState<string | null>(null);
  const [npcNameDraft, setNpcNameDraft] = useState('');
  const [npcRoleDraft, setNpcRoleDraft] = useState('');
  const [npcRelationshipDraft, setNpcRelationshipDraft] = useState('');
  const [npcPersonalityDraft, setNpcPersonalityDraft] = useState('');
  const [npcAppearanceDraft, setNpcAppearanceDraft] = useState('');
  const [npcLocationDraft, setNpcLocationDraft] = useState('');
  const [npcMoodDraft, setNpcMoodDraft] = useState('');
  const [npcSecretDraft, setNpcSecretDraft] = useState('');

  // Dedicated Pokémon Starter Character Creator Profile
  const [pokemonStarter, setPokemonStarter] = useState<PokemonStarterProfile>(
    () => state.world?.pokemonStarter || createDefaultPokemonStarterProfile(),
  );

  // Dedicated Apocalypse v3.1.3 Character Creation Profile (Băng Phong Toàn Cầu)
  const [apocalypseSubMode] = useState<ApocalypseSubMode>(
    () => state.world?.apocalypseSubMode || DEFAULT_APOCALYPSE_SUB_MODE,
  );
  const [apocalypseProfile, setApocalypseProfile] =
    useState<ApocalypseCharacterProfile>(() =>
      state.world?.apocalypseProfile
        ? { ...DEFAULT_APOCALYPSE_PROFILE, ...state.world.apocalypseProfile }
        : { ...DEFAULT_APOCALYPSE_PROFILE },
    );

  // Dedicated Douluo Dalu 3-Era Selector (defaults to Đấu 1 · Đấu La Đại Lục)
  const [douluoEra, setDouluoEra] = useState<DouluoEraId>(
    () => state.world?.douluoEra || DEFAULT_DOULUO_ERA,
  );

  // Dedicated Đời Sống · Cuộc Đời Khác Biệt × Nhân Sinh Vạn Tượng Profile
  const [khacBietVanTuongProfile, setKhacBietVanTuongProfile] =
    useState<KhacBietVanTuongProfile>(() => {
      if (state.world?.khacBietVanTuongProfile) {
        return normalizeKhacBietVanTuongProfile(state.world.khacBietVanTuongProfile);
      }
      const legacy = state.world?.differentLifeProfile;
      if (legacy) {
        return normalizeKhacBietVanTuongProfile({
          startingStage:
            legacy.lifeStage === 'Cấp ba'
              ? 'high_school'
              : legacy.lifeStage === 'Công sở'
                ? 'office_career'
                : legacy.lifeStage === 'Giải trí nội địa' ||
                    legacy.lifeStage === 'Giải trí Hàn'
                  ? 'freelance_startup'
                  : 'university_postgrad',
          regionContext:
            legacy.lifeStage === 'Giải trí Hàn' ||
            legacy.koreanHighSchoolMode === 'seoul' ||
            legacy.koreanHighSchoolMode === 'art_school'
              ? 'korea'
              : 'domestic',
          eraYear: legacy.startYear || 2026,
          country: legacy.nationality || 'Việt Nam',
          city: legacy.hometown || 'Hà Nội',
          familyBg: legacy.familyEconomy || '',
          identityOrOccupation: legacy.majorOrRole || legacy.schoolOrCompany || '',
          worldMod: legacy.customNote || '',
        });
      }
      return normalizeKhacBietVanTuongProfile(DEFAULT_KHAC_BIET_VAN_TUONG_PROFILE);
    });

  // Dedicated Cyberpunk 2099 Cyber-ID Profile
  const [cyberpunkProfile, setCyberpunkProfile] = useState<CyberpunkProfile>(
    () =>
      state.world?.cyberpunkProfile
        ? {
            ...DEFAULT_CYBERPUNK_PROFILE,
            ...state.world.cyberpunkProfile,
          }
        : { ...DEFAULT_CYBERPUNK_PROFILE },
  );

  // Dedicated Khởi Điểm 1.3 (Văn Học Mạng) Author Profile
  const [webnovelProfile, setWebnovelProfile] = useState<WebnovelProfile>(() =>
    normalizeWebnovelProfile(state.world?.webnovelProfile),
  );

  // Dedicated Thương Trường · Đế Chế Tài Chính & Công Nghệ Profile
  const [tycoonProfile, setTycoonProfile] = useState<TycoonProfile>(() =>
    normalizeTycoonProfile(state.world?.tycoonProfile),
  );

  // Dedicated Thần Hào · Hệ Thống Hoàn Tiền Cẩu Huyết Profile
  const [tycoonCashbackProfile, setTycoonCashbackProfile] =
    useState<TycoonCashbackProfile>(() =>
      normalizeTycoonCashbackProfile(state.world?.tycoonCashbackProfile),
    );

  // Dedicated Chăn Nuôi Toàn Nhân Loại · Sa Bàn Sáng Thế Profile
  const [sandboxGodProfile, setSandboxGodProfile] = useState<SandboxGodProfile>(
    () => normalizeSandboxGodProfile(state.world?.sandboxGodProfile),
  );

  // Dedicated Ngự Thú Sư · Ngự Thú Đại Lục Profile
  const [beastTamerProfile, setBeastTamerProfile] = useState<BeastTamerProfile>(
    () => normalizeBeastTamerProfile(state.world?.beastTamerProfile),
  );

  // Dedicated Trình Mô Phỏng Thế Giới Thực (Real World Sim) Profile
  const [realWorldSimProfile, setRealWorldSimProfile] =
    useState<RealWorldSimProfile>(() =>
      normalizeRealWorldSimProfile(state.world?.realWorldSimProfile),
    );

  // Dedicated Hoàng Thiên Hậu Thổ · Lục Kỷ Tu Chân Profile
  const [huangTianHouThuProfile, setHuangTianHouThuProfile] =
    useState<HuangTianHouThuProfile>(() =>
      normalizeHuangTianHouThuProfile(state.world?.huangTianHouThuProfile),
    );

  // Dedicated EIDOLON: Royal Road · Thế Giới Thực & VRMMO Profile
  const [eidolonVrmmoProfile, setEidolonVrmmoProfile] =
    useState<EidolonVrmmoProfile>(() =>
      normalizeEidolonVrmmoProfile(resolveEidolonVrmmoProfile(state.world)),
    );
  const [eidolonClassTab, setEidolonClassTab] =
    useState<EidolonClassCategory | 'Nghề Ẩn'>(() =>
      eidolonVrmmoProfile.startTimeline === 'six_months' &&
      eidolonVrmmoProfile.selectedHiddenClassId
        ? 'Nghề Ẩn'
        : 'Chiến Đấu',
    );
  const [eidolonHiddenSearch, setEidolonHiddenSearch] = useState('');
  const eidolonInheritSaveInputRef = useRef<HTMLInputElement | null>(null);

  // Dedicated Thái Sơ Linh Giới · Tu Tiên VRMMO Profile
  const [xianxiaVrmmoProfile, setXianxiaVrmmoProfile] =
    useState<XianxiaVrmmoProfile>(() =>
      normalizeXianxiaVrmmoProfile(resolveXianxiaVrmmoProfile(state.world)),
    );
  const [xianxiaSpawnTab, setXianxiaSpawnTab] =
    useState<XianxiaVrmmoSpawnCategory>(
      () =>
        resolveXianxiaVrmmoStartLocation(
          xianxiaVrmmoProfile.starterRegionId,
          xianxiaVrmmoProfile.starterRegionName,
        ).spawnCategory,
    );

  // Dedicated Kairo Studio · Đế Chế Sáng Tạo & Quản Lý Profile
  const [kairoStudioProfile, setKairoStudioProfile] =
    useState<KairoStudioProfile>(() =>
      normalizeKairoStudioProfile(resolveKairoStudioProfile(state.world)),
    );

  // Dedicated Chú Ảnh Hồi Hưởng v3.5 (hunter_jujutsu) Profile
  const [hunterJjkProfile, setHunterJjkProfile] =
    useState<HunterJjkWorldProfile>(() =>
      normalizeHunterJjkWorldProfile(resolveHunterJjkProfile(state.world)),
    );

  // World Lorebook entries (keyword-activated / SillyTavern compatible)
  const [lorebookEntries, setLorebookEntries] = useState<WorldLorebookEntry[]>(
    () =>
      initialGenre === 'one_piece'
        ? getOnePieceBuiltInLorebookEntries()
        : initialGenre === 'xianxia'
          ? getTuTienBuiltInLorebookEntries()
          : initialGenre === 'pokemon'
            ? getPokemonBuiltInLorebookEntries()
            : initialGenre === 'hong_kong'
              ? getHkTriadBuiltInLorebookEntries()
              : initialGenre === 'esports'
                ? getEsportsBuiltInLorebookEntries()
                : initialGenre === 'court_intrigue'
                  ? getCourtIntrigueBuiltInLorebookEntries()
                  : initialGenre === 'dong_kinh'
                    ? getDongKinhBuiltInLorebookEntries()
                    : initialGenre === 'hunter_jujutsu'
                      ? getHunterJujutsuBuiltInLorebookEntries()
                      : initialGenre === 'showbiz'
                        ? getShowbizBuiltInLorebookEntries()
                        : initialGenre === 'football'
                          ? getFootballBuiltInLorebookEntries()
                          : initialGenre === 'webnovel'
                            ? getWebnovelBuiltInLorebookEntries(
                                state.world?.webnovelProfile ||
                                  DEFAULT_WEBNOVEL_PROFILE,
                              )
                              : initialGenre === 'tycoon'
                                ? getTycoonBuiltInLorebookEntries(
                                    state.world?.tycoonProfile ||
                                      DEFAULT_TYCOON_PROFILE,
                                  )
                                : initialGenre === 'tycoon_cashback'
                                  ? getTycoonCashbackBuiltInLorebookEntries(
                                      state.world?.tycoonCashbackProfile ||
                                        DEFAULT_TYCOON_CASHBACK_PROFILE,
                                    )
                                : initialGenre === 'sandbox_god'
                                  ? getSandboxCreatorBuiltInLorebookEntries()
                                  : initialGenre === 'beast_tamer'
                                    ? getBeastTamerBuiltInLorebookEntries()
                                    : initialGenre === 'real_world_sim'
                                      ? getRealWorldSimBuiltInLorebookEntries()
                                      : initialGenre === 'huang_tian_hou_thu'
                                        ? getHuangTianHouThuBuiltInLorebookEntries()
                                        : initialGenre === 'eidolon_vrmmo'
                                          ? getEidolonVrmmoBuiltInLorebookEntries()
                                          : initialGenre === 'xianxia_vrmmo'
                                            ? getXianxiaVrmmoBuiltInLorebookEntries()
                                            : initialGenre === 'kairo_studio'
                                              ? getKairoStudioBuiltInLorebookEntries()
                                            : initialGenre === 'apocalypse'
                                  ? getApocalypseBuiltInLorebookEntries()
                                  : initialGenre === 'xuanhuan'
                                    ? getDouluoBuiltInLorebookEntries()
                                    : initialGenre === 'different_life'
                                      ? getKhacBietVanTuongBuiltInLorebookEntries()
                                      : initialGenre === 'scifi'
                                        ? getCyberpunkBuiltInLorebookEntries()
                                        : [],
  );

  useEffect(() => {
    if (genre !== 'webnovel') return;
    setLorebookEntries((prev) =>
      mergeWithWebnovelBuiltInLorebook(prev, webnovelProfile),
    );
  }, [genre, webnovelProfile]);

  useEffect(() => {
    if (genre !== 'tycoon') return;
    setLorebookEntries((prev) =>
      mergeWithTycoonBuiltInLorebook(prev, { mode: tycoonProfile.mode }),
    );
  }, [genre, tycoonProfile.mode]);

  useEffect(() => {
    if (genre !== 'tycoon_cashback') return;
    setLorebookEntries((prev) =>
      mergeWithTycoonCashbackBuiltInLorebook(prev, tycoonCashbackProfile),
    );
  }, [genre, tycoonCashbackProfile]);

  // Opening scenario & launch mode
  const [openingScenario, setOpeningScenario] = useState('');
  const [launchMode, setLaunchMode] = useState<WorldLaunchMode>(
    hasProxyConfigured ? 'ai_opening' : 'direct_chat',
  );

  // Accordion open state (keep compact on mobile; user expands what they need)
  const [openSections, setOpenSections] = useState<Record<AccordionKey, boolean>>(
    {
      clock: false,
      rules: false,
      mc: false,
      npcs: false,
      lorebook: false,
      opening: true,
    },
  );

  useEffect(() => {
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, []);

  // Auto-clean broken/orphaned idb-media:// avatar refs so they never trigger image load errors
  useEffect(() => {
    const trimmed = mcAvatarData.trim();
    if (!trimmed || !isMediaRef(trimmed)) return;
    let cancelled = false;
    void getMediaBlob(extractMediaKey(trimmed))
      .then((blob) => {
        if (!cancelled && !blob) {
          setMcAvatarData('');
          mcAvatarPickedInSessionRef.current = false;
        }
      })
      .catch(() => {
        if (!cancelled) {
          setMcAvatarData('');
          mcAvatarPickedInSessionRef.current = false;
        }
      });
    return () => {
      cancelled = true;
    };
  }, [mcAvatarData]);

  const currentPreset = useMemo(() => getWorldGenrePreset(genre), [genre]);

  const previewClock = useMemo(() => {
    const normalized = normalizeStoryClock({
      enabled: true,
      autoAdvance: clockAutoAdvance,
      initialized: true,
      year: clockYear,
      month: clockMonth,
      day: clockDay,
      hour: clockHour,
      minute: clockMinute,
      eraLabel,
    });
    return formatStoryClock(normalized);
  }, [
    clockAutoAdvance,
    clockDay,
    clockHour,
    clockMinute,
    clockMonth,
    clockYear,
    eraLabel,
  ]);

  const toggleSection = (key: AccordionKey) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isShowbizGenre = genre === 'showbiz';

  const clearShowbizMcFields = () => {
    setMcHandle('');
    setMcRegion(undefined);
    setMcStartingStats(undefined);
    setMcAssets(createEmptyPersonalAssets(0));
    setHasExplicitShowbizPreset(false);
  };

  const clearStaleCharacterFieldsOnContextSwitch = (opts?: {
    forceClearAvatar?: boolean;
  }) => {
    const carriedRules = (state.player?.personalRules || '').trim();
    if (
      !mcPersonalRulesTouchedRef.current &&
      carriedRules &&
      mcPersonalRules.trim() === carriedRules
    ) {
      setMcPersonalRules('');
    }
    if (
      opts?.forceClearAvatar ||
      !mcAvatarPickedInSessionRef.current ||
      isMediaRef(mcAvatarData.trim())
    ) {
      setMcAvatarData('');
      mcAvatarPickedInSessionRef.current = false;
    }
    const carriedBackstory = (state.player?.backstory || '').trim();
    if (
      !mcBackstoryTouchedRef.current &&
      carriedBackstory &&
      mcBackstory.trim() === carriedBackstory
    ) {
      setMcBackstory('');
    }
    const carriedRelations = (state.player?.initialRelationships || '').trim();
    if (
      !mcRelationsTouchedRef.current &&
      carriedRelations &&
      mcInitialRelationships.trim() === carriedRelations
    ) {
      setMcInitialRelationships('');
    }
  };

  const applyTycoonCashbackProfileChange = (
    updater: (prev: TycoonCashbackProfile) => TycoonCashbackProfile,
  ) => {
    setTycoonCashbackProfile((prev) => {
      const next = normalizeTycoonCashbackProfile(updater(prev));
      setDramaLevel(resolveTycoonCashbackDramaLevel(next.dramaMode));
      setEraLabel(`Thứ Ba · Năm 2026 · ${next.city}`);
      setSetting(buildTycoonCashbackWorldSetting(next));
      setRules(buildTycoonCashbackWorldRules(next));
      if (isDefaultTycoonCashbackOpeningText(openingScenario)) {
        setOpeningScenario(buildTycoonCashbackOpeningScenario(next));
      }
      if (!mcPersonalRulesTouchedRef.current) {
        setMcPersonalRules(buildTycoonCashbackGoldenFingerRule(next));
      }
      if (!mcBackstoryTouchedRef.current) {
        setMcBackstory(buildTycoonCashbackMcBackstory(next));
      }
      return next;
    });
  };

  const handleSelectGenre = (nextGenre: WorldGenreId) => {
    const genreChanged = nextGenre !== genre;
    const nextMartial = nextGenre === 'ancient' ? enableMartialSystem : false;
    setGenre(nextGenre);
    setSlowCultivation(isSlowCultivationDefaultGenre(nextGenre));
    if (nextGenre !== 'ancient') {
      setEnableMartialSystem(false);
    }
    if (nextGenre !== 'showbiz') {
      clearShowbizMcFields();
    }
    onSyncGenreProseStyle?.({
      genre: nextGenre,
      enableMartialSystem: nextMartial,
    });
    const stripOtherBuiltIns = (entries: WorldLorebookEntry[]) =>
      stripTycoonCashbackBuiltInLorebook(
        stripKairoStudioBuiltInLorebook(
          stripXianxiaVrmmoBuiltInLorebook(
            stripEidolonVrmmoBuiltInLorebook(
              stripHuangTianHouThuBuiltInLorebook(
                stripRealWorldSimBuiltInLorebook(
                  stripBeastTamerBuiltInLorebook(
                    stripSandboxCreatorBuiltInLorebook(
                      stripTycoonBuiltInLorebook(
                        stripWebnovelBuiltInLorebook(
                          stripFootballBuiltInLorebook(
                            stripCyberpunkBuiltInLorebook(
                              stripKhacBietVanTuongBuiltInLorebook(
                                stripDongKinhBuiltInLorebook(
                                  stripDouluoBuiltInLorebook(
                                    stripApocalypseBuiltInLorebook(
                                      stripShowbizBuiltInLorebook(
                                        stripHunterJujutsuBuiltInLorebook(
                                          stripCourtIntrigueBuiltInLorebook(
                                            stripEsportsBuiltInLorebook(
                                              stripHkTriadBuiltInLorebook(
                                                stripPokemonBuiltInLorebook(
                                                  stripTuTienBuiltInLorebook(
                                                    stripOnePieceBuiltInLorebook(entries),
                                                  ),
                                                ),
                                              ),
                                            ),
                                          ),
                                        ),
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      );
    if (nextGenre === 'one_piece') {
      setLorebookEntries((prev) =>
        mergeWithOnePieceBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'xianxia') {
      setLorebookEntries((prev) =>
        mergeWithTuTienBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'pokemon') {
      setLorebookEntries((prev) =>
        mergeWithPokemonBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'hong_kong') {
      setLorebookEntries((prev) =>
        mergeWithHkTriadBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'esports') {
      setLorebookEntries((prev) =>
        mergeWithEsportsBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'court_intrigue') {
      setLorebookEntries((prev) =>
        mergeWithCourtIntrigueBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'dong_kinh') {
      setLorebookEntries((prev) =>
        mergeWithDongKinhBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'hunter_jujutsu') {
      setLorebookEntries((prev) =>
        mergeWithHunterJujutsuBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'showbiz') {
      setLorebookEntries((prev) =>
        mergeWithShowbizBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'football') {
      setLorebookEntries((prev) =>
        mergeWithFootballBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'webnovel') {
      setLorebookEntries((prev) =>
        mergeWithWebnovelBuiltInLorebook(
          stripOtherBuiltIns(prev),
          webnovelProfile,
        ),
      );
    } else if (nextGenre === 'tycoon') {
      setLorebookEntries((prev) =>
        mergeWithTycoonBuiltInLorebook(stripOtherBuiltIns(prev), tycoonProfile),
      );
    } else if (nextGenre === 'tycoon_cashback') {
      setLorebookEntries((prev) =>
        mergeWithTycoonCashbackBuiltInLorebook(
          stripOtherBuiltIns(prev),
          tycoonCashbackProfile,
        ),
      );
    } else if (nextGenre === 'sandbox_god') {
      setLorebookEntries((prev) =>
        mergeWithSandboxCreatorBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'beast_tamer') {
      setLorebookEntries((prev) =>
        mergeWithBeastTamerBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'real_world_sim') {
      setLorebookEntries((prev) =>
        mergeWithRealWorldSimBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'huang_tian_hou_thu') {
      setLorebookEntries((prev) =>
        mergeWithHuangTianHouThuBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'eidolon_vrmmo') {
      setLorebookEntries((prev) =>
        mergeWithEidolonVrmmoBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'xianxia_vrmmo') {
      setLorebookEntries((prev) =>
        mergeWithXianxiaVrmmoBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'kairo_studio') {
      setLorebookEntries((prev) =>
        mergeWithKairoStudioBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'apocalypse') {
      setLorebookEntries((prev) =>
        mergeWithApocalypseBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'xuanhuan') {
      setLorebookEntries((prev) =>
        mergeWithDouluoBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'different_life') {
      setLorebookEntries((prev) =>
        mergeWithKhacBietVanTuongBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'scifi') {
      setLorebookEntries((prev) =>
        mergeWithCyberpunkBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else {
      setLorebookEntries((prev) => stripOtherBuiltIns(prev));
    }

    // Always overwrite old-save MC fields & opening scenario with the selected Preset's defaults
    const preset = getWorldGenrePreset(nextGenre);
    const tpl = preset.starterTemplate;
    setMcName(tpl.mc.name);
    setMcPronoun(tpl.mc.pronoun);
    setMcRole(tpl.mc.role);
    setMcDescription(tpl.mc.description);
    setMcAbsentAtStart(tpl.mc.absentAtStart);
    setMcGender(nextGenre === 'tycoon_cashback' ? 'Nam' : '');
    setMcAge(nextGenre === 'tycoon_cashback' ? '20' : '');
    setMcPersonalRules(
      nextGenre === 'tycoon_cashback'
        ? buildTycoonCashbackGoldenFingerRule(tycoonCashbackProfile)
        : '',
    );
    setMcBackstory(
      nextGenre === 'tycoon_cashback'
        ? buildTycoonCashbackMcBackstory(tycoonCashbackProfile)
        : '',
    );
    setMcInitialRelationships('');
    setMcAvatarData('');
    mcAvatarPickedInSessionRef.current = false;
    mcPersonalRulesTouchedRef.current = false;
    mcBackstoryTouchedRef.current = false;
    mcRelationsTouchedRef.current = false;

    setOpeningScenario(
      nextGenre === 'tycoon_cashback'
        ? buildTycoonCashbackOpeningScenario(tycoonCashbackProfile)
        : tpl.openingScenario,
    );

    if (nextGenre === 'tycoon_cashback') {
      setWorldName(tpl.worldName);
      setSetting(buildTycoonCashbackWorldSetting(tycoonCashbackProfile));
      setRules(buildTycoonCashbackWorldRules(tycoonCashbackProfile));
      setAtmosphere(tpl.atmosphere);
      setNpcs([]);
    } else if (genreChanged) {
      setWorldName('');
      setSetting('');
      setRules('');
      setAtmosphere('');
      setNpcs([]);
    }

    setClockYear(preset.defaultClock.year);
    setClockMonth(preset.defaultClock.month);
    setClockDay(preset.defaultClock.day);
    setClockHour(preset.defaultClock.hour);
    setClockMinute(preset.defaultClock.minute);
    setEraLabel(
      nextGenre === 'tycoon_cashback'
        ? `Thứ Ba · Năm 2026 · ${tycoonCashbackProfile.city}`
        : preset.defaultClock.eraLabel,
    );
    setClockTouched(false);
    setDramaLevel(
      nextGenre === 'tycoon_cashback'
        ? resolveTycoonCashbackDramaLevel(tycoonCashbackProfile.dramaMode)
        : preset.defaultDramaLevel,
    );
  };

  const updateClockNumber = (
    field: 'day' | 'month' | 'year' | 'hour' | 'minute',
    rawVal: string,
  ) => {
    const parsed = parseInt(rawVal, 10);
    if (Number.isNaN(parsed)) return;
    setClockTouched(true);
    let y = clockYear;
    let mo = clockMonth;
    let d = clockDay;
    let h = clockHour;
    let min = clockMinute;
    if (field === 'year') y = Math.min(99999, Math.max(1, parsed));
    if (field === 'month') mo = Math.min(12, Math.max(1, parsed));
    if (field === 'day') d = parsed;
    if (field === 'hour') h = Math.min(23, Math.max(0, parsed));
    if (field === 'minute') min = Math.min(59, Math.max(0, parsed));
    const maxD = daysInMonth(y, mo);
    d = Math.min(maxD, Math.max(1, d));
    setClockYear(y);
    setClockMonth(mo);
    setClockDay(d);
    setClockHour(h);
    setClockMinute(min);
  };

  const handleApplyStarterTemplate = () => {
    const tpl = currentPreset.starterTemplate;
    setWorldName(tpl.worldName);
    setSetting(
      genre === 'tycoon_cashback'
        ? buildTycoonCashbackWorldSetting(tycoonCashbackProfile)
        : tpl.setting,
    );
    setRules(
      genre === 'tycoon_cashback'
        ? buildTycoonCashbackWorldRules(tycoonCashbackProfile)
        : tpl.rules,
    );
    setAtmosphere(tpl.atmosphere);
    setDramaLevel(
      genre === 'tycoon_cashback'
        ? resolveTycoonCashbackDramaLevel(tycoonCashbackProfile.dramaMode)
        : tpl.dramaLevel,
    );
    setClockYear(currentPreset.defaultClock.year);
    setClockMonth(currentPreset.defaultClock.month);
    setClockDay(currentPreset.defaultClock.day);
    setClockHour(currentPreset.defaultClock.hour);
    setClockMinute(currentPreset.defaultClock.minute);
    setEraLabel(
      genre === 'tycoon_cashback'
        ? `Thứ Ba · Năm 2026 · ${tycoonCashbackProfile.city}`
        : currentPreset.defaultClock.eraLabel,
    );
    setClockTouched(true);
    setMcName(tpl.mc.name);
    setMcPronoun(tpl.mc.pronoun);
    setMcRole(tpl.mc.role);
    setMcDescription(tpl.mc.description);
    setMcAbsentAtStart(tpl.mc.absentAtStart);
    if (genre === 'tycoon_cashback') {
      setMcGender('Nam');
      setMcAge('20');
      setMcPersonalRules(
        buildTycoonCashbackGoldenFingerRule(tycoonCashbackProfile),
      );
      setMcBackstory(buildTycoonCashbackMcBackstory(tycoonCashbackProfile));
      setMcInitialRelationships('');
      setMcAvatarData('');
      mcAvatarPickedInSessionRef.current = false;
      mcPersonalRulesTouchedRef.current = false;
      mcBackstoryTouchedRef.current = false;
      mcRelationsTouchedRef.current = false;
    } else {
      clearStaleCharacterFieldsOnContextSwitch({ forceClearAvatar: true });
    }
    if (genre !== 'showbiz') {
      clearShowbizMcFields();
    }
    const nowTs = Date.now();
    setNpcs(
      tpl.npcs.map((n, i) => ({
        ...n,
        id: `tpl_npc_${nowTs}_${i}`,
      })),
    );
    setOpeningScenario(
      genre === 'tycoon_cashback'
        ? buildTycoonCashbackOpeningScenario(tycoonCashbackProfile)
        : tpl.openingScenario,
    );
    setOpenSections((prev) => ({ ...prev, npcs: true, opening: true }));
    setAiStatusNote({
      text: `Đã điền mẫu gợi ý cho thể loại ${currentPreset.label}. Bạn có thể chỉnh sửa lại trước khi bắt đầu.`,
    });
  };

  const handleAiGenerateWorld = async (overrideIdea?: string) => {
    if (generatingWorldLockRef.current) return;
    const enabledLorebookCount = lorebookEntries.filter(
      (e) => e && e.enabled !== false && Boolean(e.content?.trim()),
    ).length;
    const rawQuery = (overrideIdea ?? ideaInput).trim();
    const query =
      rawQuery ||
      (enabledLorebookCount > 0
        ? 'Dựng thế giới hoàn chỉnh bám sát toàn bộ Từ điển Thế giới (Lorebook) đã nạp.'
        : '');
    if (!query) {
      setAiStatusNote({
        text: 'Hãy nhập ý tưởng ngắn (hoặc nạp Lorebook đang bật) trước khi bấm AI dựng thế giới.',
        isErr: true,
      });
      return;
    }

    generatingWorldLockRef.current = true;
    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;
    setIsGeneratingWorld(true);
    setAiStatusNote(null);

    try {
      const res = await generateWorldSetupWithAi({
        state,
        idea: query,
        preferredGenre: genre,
        ...(genre === 'apocalypse' ? { apocalypseSubMode } : {}),
        ...(genre === 'xuanhuan' ? { douluoEra } : {}),
        lorebookEntries,
        signal: controller.signal,
        onLog: onAppendProxyLog,
      });

      if (abortRef.current === controller) {
        abortRef.current = null;
      }

      if (!res.ok || !res.data) {
        setAiStatusNote({
          text: res.error || 'Không thể dựng thế giới bằng AI lúc này.',
          isErr: true,
        });
        return;
      }

      const d = res.data;
      setGenre(d.genre);
      if (d.genre !== genre) {
        setSlowCultivation(isSlowCultivationDefaultGenre(d.genre));
      }
      if (d.genre !== 'showbiz') {
        clearShowbizMcFields();
      }
      onSyncGenreProseStyle?.({
        genre: d.genre,
        worldName: d.worldName,
        setting: d.setting,
        rules: d.rules,
      });
      clearStaleCharacterFieldsOnContextSwitch({ forceClearAvatar: true });
      setWorldName(d.worldName);
      setSetting(d.setting);
      setRules(stripSlowCultivationRuleFromText(d.rules));
      setAtmosphere(d.atmosphere);
      setDramaLevel(d.dramaLevel);
      setClockYear(d.startClock.year);
      setClockMonth(d.startClock.month);
      setClockDay(d.startClock.day);
      setClockHour(d.startClock.hour);
      setClockMinute(d.startClock.minute);
      setEraLabel(d.startClock.eraLabel);
      setClockTouched(true);
      setMcName(d.mc.name);
      setMcPronoun(d.mc.pronoun);
      setMcRole(d.mc.role);
      setMcDescription(d.mc.description);
      setMcAbsentAtStart(d.mc.absentAtStart);
      setNpcs(d.npcs);
      setOpeningScenario(d.openingScenario);
      setOpenSections((prev) => ({
        ...prev,
        clock: Boolean(d.startClock.eraLabel),
        rules: Boolean(d.rules || d.atmosphere),
        mc: Boolean(d.mc.name || d.mc.role || d.mc.description),
        npcs: d.npcs.length > 0,
        opening: true,
      }));

      const matchedGenre = getWorldGenrePreset(d.genre);
      const lorebookTag =
        enabledLorebookCount > 0
          ? ` (bám sát ${enabledLorebookCount} mục Lorebook)`
          : '';
      setAiStatusNote({
        text: `AI đã dựng xong "${d.worldName}" (${matchedGenre.label})${lorebookTag} với ${d.npcs.length} NPC khởi đầu. Kiểm tra hoặc chỉnh sửa bên dưới rồi bấm "Bắt đầu truyện".`,
      });
    } finally {
      generatingWorldLockRef.current = false;
      setIsGeneratingWorld(false);
    }
  };

  const handleCancelAiGenerate = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    generatingWorldLockRef.current = false;
    setIsGeneratingWorld(false);
    setAiStatusNote({ text: 'Đã dừng yêu cầu AI dựng thế giới.' });
  };

  const resetNpcDraft = () => {
    setEditingNpcId(null);
    setNpcNameDraft('');
    setNpcRoleDraft('');
    setNpcRelationshipDraft('');
    setNpcPersonalityDraft('');
    setNpcAppearanceDraft('');
    setNpcLocationDraft('');
    setNpcMoodDraft('');
    setNpcSecretDraft('');
  };

  const handleSaveNpcDraft = () => {
    const cleanName = npcNameDraft.trim();
    if (!cleanName) {
      onNotify('Hãy nhập tên nhân vật / NPC.', 'err');
      return;
    }
    const entry: WorldSetupNpcDraft = {
      id: editingNpcId || `setup_npc_${Date.now()}`,
      name: cleanName,
      role: npcRoleDraft.trim() || 'NPC',
      ...(npcRelationshipDraft.trim()
        ? { relationshipToMc: npcRelationshipDraft.trim() }
        : {}),
      personality: npcPersonalityDraft.trim(),
      appearance: npcAppearanceDraft.trim(),
      initialLocation: npcLocationDraft.trim(),
      initialMood: npcMoodDraft.trim(),
      ...(npcSecretDraft.trim()
        ? { privateSecret: npcSecretDraft.trim() }
        : {}),
    };
    if (editingNpcId) {
      setNpcs((prev) => prev.map((n) => (n.id === editingNpcId ? entry : n)));
    } else {
      setNpcs((prev) => [...prev, entry]);
    }
    resetNpcDraft();
    setNpcComposerOpen(false);
  };

  const handleEditNpc = (npc: WorldSetupNpcDraft) => {
    setEditingNpcId(npc.id);
    setNpcNameDraft(npc.name);
    setNpcRoleDraft(npc.role);
    setNpcRelationshipDraft(npc.relationshipToMc || '');
    setNpcPersonalityDraft(npc.personality);
    setNpcAppearanceDraft(npc.appearance);
    setNpcLocationDraft(npc.initialLocation || '');
    setNpcMoodDraft(npc.initialMood || '');
    setNpcSecretDraft(npc.privateSecret || '');
    setNpcComposerOpen(true);
  };

  const handleRemoveNpc = (id: string) => {
    setNpcs((prev) => prev.filter((n) => n.id !== id));
    if (editingNpcId === id) {
      resetNpcDraft();
      setNpcComposerOpen(false);
    }
  };

  const handleResetForm = () => {
    const preset = getWorldGenrePreset(genre);
    setIdeaInput('');
    setWorldName('');
    setSetting('');
    setRules('');
    setAtmosphere('');
    setDramaLevel(preset.defaultDramaLevel);
    setSlowCultivation(isSlowCultivationDefaultGenre(genre));
    setClockYear(preset.defaultClock.year);
    setClockMonth(preset.defaultClock.month);
    setClockDay(preset.defaultClock.day);
    setClockHour(preset.defaultClock.hour);
    setClockMinute(preset.defaultClock.minute);
    setEraLabel(preset.defaultClock.eraLabel);
    setClockTouched(false);
    setMcAbsentAtStart(false);
    setMcName('');
    setMcPronoun('');
    setMcGender('');
    setMcAge('');
    setMcHandle('');
    setMcRole('');
    setMcDescription('');
    setMcPersonalRules('');
    setMcBackstory('');
    setMcInitialRelationships('');
    mcPersonalRulesTouchedRef.current = false;
    mcBackstoryTouchedRef.current = false;
    mcRelationsTouchedRef.current = false;
    setMcAvatarData('');
    mcAvatarPickedInSessionRef.current = false;
    setMcRegion(undefined);
    setMcStartingStats(undefined);
    setMcAssets(createEmptyPersonalAssets(0));
    setHasExplicitShowbizPreset(false);
    setCharPresetNotice(null);
    setNpcs([]);
    resetNpcDraft();
    setNpcComposerOpen(false);
    setApocalypseProfile({ ...DEFAULT_APOCALYPSE_PROFILE });
    setDouluoEra(DEFAULT_DOULUO_ERA);
    setTycoonProfile({ ...DEFAULT_TYCOON_PROFILE });
    setTycoonCashbackProfile({ ...DEFAULT_TYCOON_CASHBACK_PROFILE });
    setSandboxGodProfile({ ...DEFAULT_SANDBOX_GOD_PROFILE });
    setBeastTamerProfile({ ...DEFAULT_BEAST_TAMER_PROFILE });
    setRealWorldSimProfile(normalizeRealWorldSimProfile(DEFAULT_REAL_WORLD_SIM_PROFILE));
    setHuangTianHouThuProfile(
      normalizeHuangTianHouThuProfile(DEFAULT_HUANG_TIAN_HOU_THU_PROFILE),
    );
    setEidolonVrmmoProfile(
      normalizeEidolonVrmmoProfile(DEFAULT_EIDOLON_VRMMO_PROFILE),
    );
    setXianxiaVrmmoProfile(normalizeXianxiaVrmmoProfile());
    setKairoStudioProfile(
      normalizeKairoStudioProfile(DEFAULT_KAIRO_STUDIO_PROFILE),
    );
    setKhacBietVanTuongProfile(
      normalizeKhacBietVanTuongProfile(DEFAULT_KHAC_BIET_VAN_TUONG_PROFILE),
    );
    setLorebookEntries(
      genre === 'tycoon'
        ? getTycoonBuiltInLorebookEntries(DEFAULT_TYCOON_PROFILE)
        : genre === 'tycoon_cashback'
          ? getTycoonCashbackBuiltInLorebookEntries(
              DEFAULT_TYCOON_CASHBACK_PROFILE,
            )
          : genre === 'sandbox_god'
            ? getSandboxCreatorBuiltInLorebookEntries()
            : genre === 'beast_tamer'
              ? getBeastTamerBuiltInLorebookEntries()
              : genre === 'real_world_sim'
                ? getRealWorldSimBuiltInLorebookEntries()
                : genre === 'huang_tian_hou_thu'
                  ? getHuangTianHouThuBuiltInLorebookEntries()
                  : genre === 'eidolon_vrmmo'
                    ? getEidolonVrmmoBuiltInLorebookEntries()
                    : genre === 'xianxia_vrmmo'
                      ? getXianxiaVrmmoBuiltInLorebookEntries()
                      : genre === 'kairo_studio'
                        ? getKairoStudioBuiltInLorebookEntries()
                        : genre === 'different_life'
                          ? getKhacBietVanTuongBuiltInLorebookEntries()
                          : [],
    );
    setOpeningScenario('');
    setAiStatusNote(null);
  };

  const handleExportCharacterPreset = async () => {
    if (isHandlingCharPreset) return;
    if (!mcName.trim() && !mcAbsentAtStart) {
      const msg = 'Nhập tên nhân vật chính trước khi tải file nhân vật.';
      setCharPresetNotice({ text: msg, isErr: true });
      onNotify(msg, 'err');
      return;
    }
    setIsHandlingCharPreset(true);
    setCharPresetNotice(null);
    try {
      const includeShowbizForExport =
        isShowbizGenre || hasExplicitShowbizPreset;
      const preset = await buildCharacterPresetFile({
        name: mcName,
        pronoun: mcPronoun,
        gender: mcGender,
        age: mcAge,
        handle: includeShowbizForExport ? mcHandle : '',
        role: mcRole,
        description: mcDescription,
        personalRules: mcPersonalRules,
        backstory: mcBackstory,
        initialRelationships: mcInitialRelationships,
        absentAtStart: mcAbsentAtStart,
        avatarData: mcAvatarData,
        region: includeShowbizForExport ? mcRegion : undefined,
        startingStats: includeShowbizForExport ? mcStartingStats : undefined,
        assets: includeShowbizForExport
          ? mcAssets
          : createEmptyPersonalAssets(0),
        startingNpcs: npcs,
        worldName,
        genre,
        genreLabel: currentPreset.label,
      });
      const filename = downloadCharacterPresetFile(preset);
      const msg = `Đã tải file nhân vật "${filename}".`;
      setCharPresetNotice({ text: msg });
      onNotify(msg, 'info');
    } catch {
      const msg = 'Không thể xuất file nhân vật. Vui lòng thử lại.';
      setCharPresetNotice({ text: msg, isErr: true });
      onNotify(msg, 'err');
    } finally {
      setIsHandlingCharPreset(false);
    }
  };

  const handleImportCharacterPresetFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsHandlingCharPreset(true);
    setCharPresetNotice(null);
    try {
      const text = await file.text();
      const parsed = parseAndValidateCharacterPresetJson(text);
      if (!parsed.ok) {
        setCharPresetNotice({ text: parsed.error, isErr: true });
        onNotify(parsed.error, 'err');
        return;
      }
      const { character, startingNpcs } = parsed.preset;
      const safeAvatar = character.avatarData
        ? await storeImportedCharacterAvatar(
            character.avatarData,
            character.name || 'mc',
          )
        : '';

      const importedAssets = normalizePersonalAssets(character.assets);
      const importedHasShowbizData = Boolean(
        parsed.preset.meta?.genre === 'showbiz' ||
          character.handle?.trim() ||
          character.region ||
          character.startingStats ||
          importedAssets.cashUsd > 0 ||
          importedAssets.realEstate.length > 0 ||
          importedAssets.garage.length > 0 ||
          importedAssets.equipmentCatalog.length > 0 ||
          importedAssets.netWorthUsd ||
          importedAssets.assetNotes,
      );

      setMcAbsentAtStart(Boolean(character.absentAtStart));
      setMcName(character.name || '');
      setMcPronoun(character.pronoun || '');
      setMcGender(character.gender || '');
      setMcAge(character.age || '');
      setMcHandle(character.handle || '');
      setMcRole(character.role || '');
      setMcDescription(character.description || '');
      setMcPersonalRules(character.personalRules || '');
      setMcBackstory(character.backstory || '');
      setMcInitialRelationships(character.initialRelationships || '');
      mcPersonalRulesTouchedRef.current = Boolean(character.personalRules?.trim());
      mcBackstoryTouchedRef.current = Boolean(character.backstory?.trim());
      mcRelationsTouchedRef.current = Boolean(character.initialRelationships?.trim());
      setMcAvatarData(safeAvatar || '');
      mcAvatarPickedInSessionRef.current = Boolean(safeAvatar);
      setMcRegion(character.region || parsed.preset.meta?.region);
      setMcStartingStats(character.startingStats);
      setMcAssets(importedAssets);
      setHasExplicitShowbizPreset(importedHasShowbizData);
      if (Array.isArray(startingNpcs) && startingNpcs.length > 0) {
        setNpcs(startingNpcs);
      }
      setOpenSections((prev) => ({ ...prev, mc: true }));

      const assetBits: string[] = [];
      if (character.assets.realEstate.length > 0) {
        assetBits.push(`${character.assets.realEstate.length} BĐS`);
      }
      if (character.assets.garage.length > 0) {
        assetBits.push(`${character.assets.garage.length} xe`);
      }
      if (startingNpcs && startingNpcs.length > 0) {
        assetBits.push(`${startingNpcs.length} NPC`);
      }
      const msg = `Đã nạp hồ sơ "${character.name || 'Nhân vật'}"${assetBits.length ? ` (${assetBits.join(' · ')})` : ''}.`;
      setCharPresetNotice({ text: msg });
      onNotify(msg, 'info');
    } catch {
      const msg = 'Không thể đọc file nhân vật. Kiểm tra lại định dạng .json.';
      setCharPresetNotice({ text: msg, isErr: true });
      onNotify(msg, 'err');
    } finally {
      setIsHandlingCharPreset(false);
    }
  };

  const handlePickMcAvatarFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const prepared = await prepareChatImageFile(file, {
        maxDimension: 512,
        quality: 0.82,
      });
      const stored = await storeImportedCharacterAvatar(
        prepared.dataUrl,
        mcName || 'mc',
      );
      if (stored) {
        setMcAvatarData(stored);
        mcAvatarPickedInSessionRef.current = true;
        onNotify('Đã cập nhật ảnh đại diện nhân vật chính.', 'info');
      }
    } catch {
      onNotify('Không thể xử lý ảnh đại diện. Hãy chọn ảnh JPG/PNG/WebP hợp lệ.', 'err');
    }
  };

  const handleSubmitWorld = () => {
    const cleanWorldName =
      worldName.trim() ||
      ideaInput.trim().slice(0, 48) ||
      `Thế giới ${currentPreset.label}`;
    const includeShowbizData = isShowbizGenre || hasExplicitShowbizPreset;
    const cleanHandle = includeShowbizData
      ? normalizeCharacterHandle(mcHandle)
      : '';
    const normalizedAssets = includeShowbizData
      ? normalizePersonalAssets(mcAssets)
      : createEmptyPersonalAssets(0);
    const hasAssets =
      includeShowbizData &&
      (normalizedAssets.cashUsd > 0 ||
        normalizedAssets.realEstate.length > 0 ||
        normalizedAssets.garage.length > 0 ||
        normalizedAssets.equipmentCatalog.length > 0 ||
        Boolean(normalizedAssets.netWorthUsd) ||
        Boolean(normalizedAssets.assetNotes));

    const normalizedPokemonStarter =
      genre === 'pokemon'
        ? {
            ...pokemonStarter,
            starterLevel: clampPokemonLevel(pokemonStarter.starterLevel, 5),
          }
        : undefined;
    const starterLv = normalizedPokemonStarter?.starterLevel ?? 5;

    const pokemonAutoSetting =
      genre === 'pokemon' && !setting.trim()
        ? `Đại lục Liên Minh thống nhất (5 Đại Khu Hành Chính, mở khóa Gen 1–9). Xuất phát tại ${pokemonStarter.startingCity} thuộc ${pokemonStarter.regionName}.`
        : setting.trim();
    const pokemonAutoRole =
      genre === 'pokemon' && !mcRole.trim()
        ? `${pokemonStarter.careerPath} · ${pokemonStarter.ageStage}`
        : mcRole.trim();
    const pokemonAutoBackstory =
      genre === 'pokemon' && !mcBackstory.trim()
        ? [
            `Xuất thân: ${pokemonStarter.familyBackground}.`,
            `Giai đoạn: ${pokemonStarter.ageStage}.`,
            pokemonStarter.auraTalent && !/^không\s*có/i.test(pokemonStarter.auraTalent)
              ? `Thiên phú Aura: ${pokemonStarter.auraTalent}.`
              : '',
            `Pokémon đồng hành đầu tiên: ${pokemonStarter.starterSpecies} (Lv. ${starterLv}, ${pokemonStarter.starterGender}${pokemonStarter.starterNickname ? `, biệt danh "${pokemonStarter.starterNickname}"` : ''}${pokemonStarter.starterShiny ? ', Shiny' : ''}).`,
          ]
            .filter(Boolean)
            .join(' ')
        : mcBackstory.trim();
    const pokemonAutoOpening =
      genre === 'pokemon' && !openingScenario.trim()
        ? `Buổi sáng nắng trong tại ${pokemonStarter.startingCity} (${pokemonStarter.regionName}). ${mcName.trim() || 'Bạn'} (${pokemonStarter.ageStage}, xuất thân ${pokemonStarter.familyBackground}, định hướng ${pokemonStarter.careerPath}) kiểm tra chiếc Máy Pokédex Rotom vừa đồng bộ Thẻ Liên Đoàn, bên cạnh là cộng sự ${pokemonStarter.starterNickname ? `${pokemonStarter.starterNickname} (${pokemonStarter.starterSpecies})` : pokemonStarter.starterSpecies} ở cấp độ Lv. ${starterLv} ${starterLv >= 30 ? 'dày dạn kinh nghiệm chiến đấu, phong thái tự tin sẵn sàng cho các thử thách lớn' : starterLv >= 16 ? 'đã qua rèn luyện thực chiến vững vàng' : 'đang hào hứng chờ bước vào hành trình mới'}.`
        : openingScenario.trim();

    // Never allow default sub-form placeholders to overwrite explicit user inputs in MC fields
    const pickUserOverDefault = (
      subValue: string,
      defaultValue: string,
      mcValue: string,
    ): string => {
      const s = subValue.trim();
      const d = defaultValue.trim();
      const m = mcValue.trim();
      if (s && s !== d) return s;
      if (m) return m;
      return s || d;
    };

    const parsedMcAgeNum = Number(mcAge.trim().replace(/[^\d]/g, ''));
    const normalizedApocalypseProfile: ApocalypseCharacterProfile | undefined =
      genre === 'apocalypse'
        ? {
            ...apocalypseProfile,
            name: pickUserOverDefault(
              apocalypseProfile.name,
              DEFAULT_APOCALYPSE_PROFILE.name,
              mcName,
            ),
            gender:
              apocalypseProfile.gender !== DEFAULT_APOCALYPSE_PROFILE.gender
                ? apocalypseProfile.gender
                : mcGender.trim() === 'Nữ' || mcGender.trim() === 'Nam' || mcGender.trim() === 'Khác'
                  ? (mcGender.trim() as ApocalypseCharacterProfile['gender'])
                  : apocalypseProfile.gender,
            age:
              apocalypseProfile.age !== DEFAULT_APOCALYPSE_PROFILE.age
                ? apocalypseProfile.age
                : Number.isFinite(parsedMcAgeNum) && parsedMcAgeNum >= 10 && parsedMcAgeNum <= 99
                  ? parsedMcAgeNum
                  : apocalypseProfile.age,
            occupation: pickUserOverDefault(
              apocalypseProfile.occupation,
              DEFAULT_APOCALYPSE_PROFILE.occupation,
              mcRole,
            ),
            goldenFinger:
              apocalypseProfile.familyTier === 'top'
                ? 'Không'
                : apocalypseProfile.goldenFinger,
            snowpiercerDlc:
              apocalypseProfile.entryId === 3 || apocalypseProfile.entryId === 4,
          }
        : undefined;

    const normalizedKhacBietVanTuongProfile: KhacBietVanTuongProfile | undefined =
      genre === 'different_life'
        ? normalizeKhacBietVanTuongProfile({
            ...khacBietVanTuongProfile,
            eraYear: clockTouched ? clockYear : khacBietVanTuongProfile.eraYear,
            identityOrOccupation:
              khacBietVanTuongProfile.identityOrOccupation.trim() || mcRole.trim(),
            openingScene:
              khacBietVanTuongProfile.openingScene.trim() || openingScenario.trim(),
          })
        : undefined;

    const normalizedDifferentLifeProfile: DifferentLifeProfile | undefined =
      genre === 'different_life' && normalizedKhacBietVanTuongProfile
        ? mapKhacBietToLegacyDifferentLifeProfile(
            normalizedKhacBietVanTuongProfile,
            mcName.trim() || 'Nhân vật chính',
            mcGender.trim() === 'Nữ' ? 'Nữ' : 'Nam',
          )
        : undefined;

    const normalizedCyberpunkProfile: CyberpunkProfile | undefined =
      genre === 'scifi'
        ? {
            ...cyberpunkProfile,
            alias: pickUserOverDefault(
              cyberpunkProfile.alias,
              DEFAULT_CYBERPUNK_PROFILE.alias,
              mcName,
            ),
            gender:
              cyberpunkProfile.gender !== DEFAULT_CYBERPUNK_PROFILE.gender
                ? cyberpunkProfile.gender
                : mcGender.trim() === 'Nữ' || mcGender.trim() === 'Nam' || mcGender.trim() === 'Phi nhị nguyên'
                  ? (mcGender.trim() as CyberpunkProfile['gender'])
                  : cyberpunkProfile.gender,
          }
        : undefined;

    const normalizedWebnovelProfile: WebnovelProfile | undefined =
      genre === 'webnovel'
        ? normalizeWebnovelProfile({
            ...webnovelProfile,
            penName: pickUserOverDefault(
              webnovelProfile.penName,
              DEFAULT_WEBNOVEL_PROFILE.penName,
              mcName,
            ),
            gender:
              webnovelProfile.gender !== DEFAULT_WEBNOVEL_PROFILE.gender
                ? webnovelProfile.gender
                : mcGender.trim() || webnovelProfile.gender,
            age:
              webnovelProfile.age !== DEFAULT_WEBNOVEL_PROFILE.age
                ? webnovelProfile.age
                : Number.isFinite(parsedMcAgeNum) &&
                    parsedMcAgeNum >= 12 &&
                    parsedMcAgeNum <= 80
                  ? parsedMcAgeNum
                  : webnovelProfile.age,
          })
        : undefined;

    const normalizedTycoonProfile: TycoonProfile | undefined =
      genre === 'tycoon'
        ? normalizeTycoonProfile({
            ...tycoonProfile,
            startYear: clockTouched ? clockYear : tycoonProfile.startYear,
          })
        : undefined;

    const normalizedTycoonCashbackProfile: TycoonCashbackProfile | undefined =
      genre === 'tycoon_cashback'
        ? normalizeTycoonCashbackProfile(tycoonCashbackProfile)
        : undefined;

    const normalizedSandboxGodProfile: SandboxGodProfile | undefined =
      genre === 'sandbox_god'
        ? normalizeSandboxGodProfile(sandboxGodProfile)
        : undefined;

    const normalizedBeastTamerProfile: BeastTamerProfile | undefined =
      genre === 'beast_tamer'
        ? normalizeBeastTamerProfile(beastTamerProfile)
        : undefined;

    const normalizedRealWorldSimProfile: RealWorldSimProfile | undefined =
      genre === 'real_world_sim'
        ? normalizeRealWorldSimProfile(realWorldSimProfile)
        : undefined;

    const normalizedHuangTianHouThuProfile: HuangTianHouThuProfile | undefined =
      genre === 'huang_tian_hou_thu'
        ? normalizeHuangTianHouThuProfile({
            ...huangTianHouThuProfile,
            name: mcName.trim() || huangTianHouThuProfile.name,
            gender: mcGender.trim() || huangTianHouThuProfile.gender,
          })
        : undefined;

    const normalizedHunterJjkProfile: HunterJjkWorldProfile | undefined =
      genre === 'hunter_jujutsu'
        ? normalizeHunterJjkWorldProfile(hunterJjkProfile)
        : undefined;
    if (normalizedHunterJjkProfile) {
      saveHunterJjkProfileCache(cleanWorldName, normalizedHunterJjkProfile);
    }

    const normalizedEidolonVrmmoProfile: EidolonVrmmoProfile | undefined =
      genre === 'eidolon_vrmmo'
        ? normalizeEidolonVrmmoProfile(eidolonVrmmoProfile)
        : undefined;
    if (normalizedEidolonVrmmoProfile) {
      saveEidolonVrmmoProfileCache(cleanWorldName, normalizedEidolonVrmmoProfile);
    }

    const normalizedXianxiaVrmmoProfile: XianxiaVrmmoProfile | undefined =
      genre === 'xianxia_vrmmo'
        ? normalizeXianxiaVrmmoProfile(xianxiaVrmmoProfile)
        : undefined;
    if (normalizedXianxiaVrmmoProfile) {
      saveXianxiaVrmmoProfileCache(cleanWorldName, normalizedXianxiaVrmmoProfile);
    }

    const normalizedKairoStudioProfile: KairoStudioProfile | undefined =
      genre === 'kairo_studio'
        ? normalizeKairoStudioProfile(kairoStudioProfile)
        : undefined;
    if (normalizedKairoStudioProfile) {
      saveKairoStudioProfileCache(cleanWorldName, normalizedKairoStudioProfile);
    }

    const effectiveMcName =
      genre === 'different_life' && normalizedKhacBietVanTuongProfile
        ? mcName.trim()
        : genre === 'webnovel' && normalizedWebnovelProfile
          ? normalizedWebnovelProfile.penName
          : genre === 'scifi' && normalizedCyberpunkProfile
            ? normalizedCyberpunkProfile.alias
            : genre === 'apocalypse' && normalizedApocalypseProfile
              ? normalizedApocalypseProfile.name
              : genre === 'huang_tian_hou_thu' && normalizedHuangTianHouThuProfile
                ? mcName.trim() || normalizedHuangTianHouThuProfile.name
                : mcName.trim();
    const effectiveMcGender =
      mcGender.trim() ||
      (genre === 'webnovel' && normalizedWebnovelProfile
        ? normalizedWebnovelProfile.gender
        : genre === 'scifi' && normalizedCyberpunkProfile
          ? normalizedCyberpunkProfile.gender
          : genre === 'apocalypse' && normalizedApocalypseProfile
            ? normalizedApocalypseProfile.gender
            : genre === 'huang_tian_hou_thu' && normalizedHuangTianHouThuProfile
              ? normalizedHuangTianHouThuProfile.gender
              : '');
    const effectiveMcAge =
      mcAge.trim() ||
      (genre === 'webnovel' && normalizedWebnovelProfile
        ? String(normalizedWebnovelProfile.age)
        : genre === 'apocalypse' && normalizedApocalypseProfile
          ? String(normalizedApocalypseProfile.age)
          : '');
    const effectiveMcRole =
      genre === 'different_life' && normalizedKhacBietVanTuongProfile
        ? mcRole.trim() ||
          normalizedKhacBietVanTuongProfile.identityOrOccupation ||
          getKhacBietStagePreset(normalizedKhacBietVanTuongProfile.startingStage).label
        : genre === 'webnovel' && normalizedWebnovelProfile
          ? `Tác giả ${normalizedWebnovelProfile.platform} · ${normalizedWebnovelProfile.novelGenre}`
          : genre === 'tycoon' && normalizedTycoonProfile
            ? mcRole.trim() ||
              `${normalizedTycoonProfile.identityTitle || 'Founder'} · ${normalizedTycoonProfile.companyName || ''}`
            : genre === 'tycoon_cashback' && normalizedTycoonCashbackProfile
              ? mcRole.trim() ||
                `Nam sinh viên năm 2 đại học trọng điểm (${normalizedTycoonCashbackProfile.city}) · Chủ nhân Hệ Thống Thần Hào Thuần Tiền`
            : genre === 'sandbox_god' && normalizedSandboxGodProfile
              ? mcRole.trim() ||
                `Chủ Nhân Trùng Sào · ${getSandboxGodStagePreset(normalizedSandboxGodProfile.stageId).label}`
              : genre === 'beast_tamer' && normalizedBeastTamerProfile
                ? mcRole.trim() ||
                  `${normalizedBeastTamerProfile.tamerRole === 'beast' ? 'Dị Thú Bản Thể' : 'Ngự Thú Sư'} · ${normalizedBeastTamerProfile.profession}`
                : genre === 'real_world_sim' && normalizedRealWorldSimProfile
                  ? mcRole.trim() ||
                    `${normalizedRealWorldSimProfile.profession} (${normalizedRealWorldSimProfile.lifeStatus})`
                  : genre === 'huang_tian_hou_thu' && normalizedHuangTianHouThuProfile
                    ? mcRole.trim() ||
                      `${normalizedHuangTianHouThuProfile.origin} · Phàm nhân (DC: 0)`
                    : genre === 'hunter_jujutsu' && normalizedHunterJjkProfile
                      ? mcRole.trim() ||
                        `Chú Thuật Sư ${normalizedHunterJjkProfile.rank} · ${normalizedHunterJjkProfile.faction}`
                      : genre === 'eidolon_vrmmo' && normalizedEidolonVrmmoProfile
                        ? mcRole.trim() ||
                          (() => {
                            const isSixM =
                              normalizedEidolonVrmmoProfile.startTimeline === 'six_months';
                            const lv = isSixM
                              ? clampEidolonStartingLevel(
                                  normalizedEidolonVrmmoProfile.startingLevel,
                                  'six_months',
                                )
                              : 1;
                            const chosenClass =
                              (isSixM &&
                                normalizedEidolonVrmmoProfile.selectedHiddenClassName) ||
                              normalizedEidolonVrmmoProfile.starterClassName;
                            return `${normalizedEidolonVrmmoProfile.realProfession} · IGN: ${normalizedEidolonVrmmoProfile.ign} (Lv.${lv} · ${chosenClass})`;
                          })()
                        : genre === 'xianxia_vrmmo' && normalizedXianxiaVrmmoProfile
                          ? mcRole.trim() ||
                            (() => {
                              const tier =
                                XIANXIA_VRMMO_REALMS.find(
                                  (r) => r.id === normalizedXianxiaVrmmoProfile.startingRealmId,
                                ) || XIANXIA_VRMMO_REALMS[0];
                              return `Tán Tu Tự Do · Đạo hiệu: ${normalizedXianxiaVrmmoProfile.daoName} (${tier.realm} ${tier.subStage})`;
                            })()
                          : genre === 'kairo_studio' && normalizedKairoStudioProfile
                          ? mcRole.trim() ||
                            `Sáng lập viên & Giám đốc sáng tạo · ${normalizedKairoStudioProfile.studioName}`
                          : genre === 'scifi' && normalizedCyberpunkProfile
                ? mcRole.trim()
                  ? `${mcRole.trim()} · ${normalizedCyberpunkProfile.originLabel} (${normalizedCyberpunkProfile.districtTier})`
                  : `${normalizedCyberpunkProfile.originLabel} · ${normalizedCyberpunkProfile.districtTier}`
                : genre === 'apocalypse' && normalizedApocalypseProfile
                  ? normalizedApocalypseProfile.occupation
                  : pokemonAutoRole;
    const subFormMetaDesc =
      genre === 'different_life' && normalizedKhacBietVanTuongProfile
        ? `Khu vực: ${getKhacBietRegionPreset(normalizedKhacBietVanTuongProfile.regionContext).label} (${normalizedKhacBietVanTuongProfile.city}, ${normalizedKhacBietVanTuongProfile.country} · ${normalizedKhacBietVanTuongProfile.eraYear}) · Giai đoạn: ${getKhacBietStagePreset(normalizedKhacBietVanTuongProfile.startingStage).label} · Nhịp sống: ${getKhacBietPacePreset(normalizedKhacBietVanTuongProfile.lifePace).label}${normalizedKhacBietVanTuongProfile.familyBg ? ` · Gia đình: ${normalizedKhacBietVanTuongProfile.familyBg}` : ''} · Chế độ: ${normalizedKhacBietVanTuongProfile.worldMod || 'Thuần hiện thực 100%'}`
        : genre === 'webnovel' && normalizedWebnovelProfile
          ? `Họ tên thật: ${normalizedWebnovelProfile.fullName} · Nền tảng: ${normalizedWebnovelProfile.platform} · Tiểu thuyết: 《${normalizedWebnovelProfile.novelTitle}》 · ${normalizedWebnovelProfile.appearance}`
          : genre === 'tycoon' && normalizedTycoonProfile
            ? `Chế độ: ${normalizedTycoonProfile.mode === 'system' ? 'Hệ Thống Dắt Mối' : 'Thực Chiến'} · Xuất thân: ${normalizedTycoonProfile.originLabel} · Chiến trường: ${normalizedTycoonProfile.city} (${normalizedTycoonProfile.startYear}) · Tổ chức: ${normalizedTycoonProfile.companyName}`
            : genre === 'tycoon_cashback' && normalizedTycoonCashbackProfile
              ? `Thành phố: ${normalizedTycoonCashbackProfile.city} (2026) · Hệ thống thuần tiền 100%: ${getTycoonCashbackModeMeta(normalizedTycoonCashbackProfile.systemMode).label} · Mức độ cẩu huyết: ${getTycoonCashbackDramaMeta(normalizedTycoonCashbackProfile.dramaMode).label}`
            : genre === 'sandbox_god' && normalizedSandboxGodProfile
              ? `Giai đoạn: ${getSandboxGodStagePreset(normalizedSandboxGodProfile.stageId).label} · Đại Sa Bàn: ${normalizedSandboxGodProfile.sandboxName} (Gia tốc ${normalizedSandboxGodProfile.timeSpeed}) · Vốn thực tế: ¥${normalizedSandboxGodProfile.startingCashRmb.toLocaleString('en-US')} tệ · Tài sản: ${normalizedSandboxGodProfile.realAssetsNote}`
              : genre === 'beast_tamer' && normalizedBeastTamerProfile
                ? `Vai trò: ${normalizedBeastTamerProfile.tamerRole === 'beast' ? `Dị Thú Bản Thể (${normalizedBeastTamerProfile.beastContractStatus === 'contracted' ? `Khế ước · ${normalizedBeastTamerProfile.masterName || 'Chủ nhân'}` : 'Hoang dã tự do'})` : 'Ngự Thú Sư'} · Đổ bộ: ${normalizedBeastTamerProfile.locationName} (${normalizedBeastTamerProfile.locationZone}) · Hệ ${normalizedBeastTamerProfile.spiritAffinity} · Thiên phú: ${normalizedBeastTamerProfile.talent} · Huyết mạch: ${normalizedBeastTamerProfile.bloodline}`
                : genre === 'real_world_sim' && normalizedRealWorldSimProfile
                  ? `Văn phong: ${getRealWorldSimWritingStylePreset(normalizedRealWorldSimProfile.writingStyle).label} · Địa điểm: ${[normalizedRealWorldSimProfile.district, normalizedRealWorldSimProfile.city, normalizedRealWorldSimProfile.country].filter(Boolean).join(', ')} (${normalizedRealWorldSimProfile.eraYear}) · Bảng màu: ${normalizedRealWorldSimProfile.palette.mainColor} / ${normalizedRealWorldSimProfile.palette.subColor} / ${normalizedRealWorldSimProfile.palette.shadowColor} · Quy tắc: ${normalizedRealWorldSimProfile.worldMod || 'Thuần hiện thực 100%'}`
                  : genre === 'huang_tian_hou_thu' && normalizedHuangTianHouThuProfile
                    ? `Hệ thống: ${normalizedHuangTianHouThuProfile.systemName} · Chủng tộc: ${normalizedHuangTianHouThuProfile.race} · Xuất thân: ${normalizedHuangTianHouThuProfile.origin} · Căn cơ: ${normalizedHuangTianHouThuProfile.foundation} · Chấp niệm: ${normalizedHuangTianHouThuProfile.obsession}`
                    : genre === 'hunter_jujutsu' && normalizedHunterJjkProfile
                      ? `Mốc: ${normalizedHunterJjkProfile.timelineLabel} · Phe: ${normalizedHunterJjkProfile.faction} (${normalizedHunterJjkProfile.rank}) · Thuật thức: ${normalizedHunterJjkProfile.techniqueName} · Ràng buộc: ${normalizedHunterJjkProfile.techniqueVowText}`
                      : genre === 'eidolon_vrmmo' && normalizedEidolonVrmmoProfile
                        ? (() => {
                            const isSixM =
                              normalizedEidolonVrmmoProfile.startTimeline === 'six_months';
                            const lv = isSixM
                              ? clampEidolonStartingLevel(
                                  normalizedEidolonVrmmoProfile.startingLevel,
                                  'six_months',
                                )
                              : 1;
                            const tierLabel = resolveEidolonClassTierForLevel(lv);
                            const hc = isSixM
                              ? getEidolonHiddenClassById(
                                  normalizedEidolonVrmmoProfile.selectedHiddenClassId,
                                )
                              : undefined;
                            const classSummary = hc
                              ? `Nghề Ẩn (${tierLabel}): ${hc.name}`
                              : `Nghề ${tierLabel}: ${normalizedEidolonVrmmoProfile.starterClassName} [${normalizedEidolonVrmmoProfile.starterClassCategory}]`;
                            const locSummary =
                              isSixM && lv >= 10
                                ? `Xuất phát trực tiếp: ${normalizedEidolonVrmmoProfile.starterRegionName}`
                                : `Xuất phát (Lv.1–9): ${normalizedEidolonVrmmoProfile.starterVillageName} → Đích đến Lv.10: ${normalizedEidolonVrmmoProfile.starterRegionName}`;
                            const guildNote =
                              isSixM && normalizedEidolonVrmmoProfile.guildName
                                ? ` · Công hội: ${normalizedEidolonVrmmoProfile.guildName}${normalizedEidolonVrmmoProfile.guildScale ? ` (${normalizedEidolonVrmmoProfile.guildScale})` : ''}`
                                : '';
                            const parsedSkillsPreview = parseEidolonCustomSkillsInput(
                              normalizedEidolonVrmmoProfile.customStarterSkills,
                            );
                            const customSkillNote =
                              parsedSkillsPreview.length > 0
                                ? ` · Kỹ năng khởi đầu/kế thừa: ${parsedSkillsPreview.map((s) => `${s.name} [${s.rank}]`).join(', ')}`
                                : '';
                            const inheritNote =
                              normalizedEidolonVrmmoProfile.inheritedSaveSummary
                                ? ' · Kế thừa lịch sử từ file save trước'
                                : '';
                            return `Mốc: ${isSixM ? '+6 Tháng Sau Mở Server (Thánh Chiến)' : 'Mở Server (Ngày 1)'} · Đời thực 2026: ${normalizedEidolonVrmmoProfile.realCity}, ${normalizedEidolonVrmmoProfile.realCountry} · Tiền mặt: ${normalizedEidolonVrmmoProfile.startingCash} · Royal Road IGN: ${normalizedEidolonVrmmoProfile.ign} (${normalizedEidolonVrmmoProfile.inGameGender}) · Lv.${lv} · ${classSummary}${customSkillNote}${guildNote} · ${locSummary} · Ngoại hình game: ${normalizedEidolonVrmmoProfile.inGameAppearance}${inheritNote}`;
                          })()
                        : genre === 'xianxia_vrmmo' && normalizedXianxiaVrmmoProfile
                          ? (() => {
                              const tier =
                                XIANXIA_VRMMO_REALMS.find(
                                  (r) => r.id === normalizedXianxiaVrmmoProfile.startingRealmId,
                                ) || XIANXIA_VRMMO_REALMS[0];
                              const loc = resolveXianxiaVrmmoStartLocation(
                                normalizedXianxiaVrmmoProfile.starterRegionId,
                                normalizedXianxiaVrmmoProfile.starterRegionName,
                              );
                              const weapon = getXianxiaVrmmoWeaponById(
                                normalizedXianxiaVrmmoProfile.starterWeaponId,
                              );
                              return `Thái Sơ Linh Giới · Đạo hiệu: ${normalizedXianxiaVrmmoProfile.daoName} (${normalizedXianxiaVrmmoProfile.inGameGender}) · Cảnh giới: ${tier.realm} ${tier.subStage} (Chỉ số nén ${tier.statMin}–${tier.statCap}) · Linh căn: ${normalizedXianxiaVrmmoProfile.spiritRoot} · Đạo thai: ${normalizedXianxiaVrmmoProfile.daoEmbryo} · Thể chất: ${normalizedXianxiaVrmmoProfile.physique} · Căn cốt: ${normalizedXianxiaVrmmoProfile.rootBone} · Tán Tu chưa vào Tông Môn · Khởi đầu: Dẫn Khí Quyết [Phàm Giai · Đại Trà], ${weapon.name} [Phàm Phẩm], Thanh Bố Đạo Bào [Phàm Phẩm] · Đại Vực & Điểm xuất phát: ${loc.grandRegion.name} · ${loc.spotName} (${loc.spawnCategoryLabel} — ${loc.subLocation}) · Đời thực 2026: ${normalizedXianxiaVrmmoProfile.realCity}, ${normalizedXianxiaVrmmoProfile.realCountry}`;
                            })()
                          : genre === 'kairo_studio' && normalizedKairoStudioProfile
                          ? `Studio: ${normalizedKairoStudioProfile.studioName} · Lĩnh vực: ${normalizedKairoStudioProfile.trackLabel} · Trụ sở: ${normalizedKairoStudioProfile.headquarters} · Quy mô khởi điểm: ${normalizedKairoStudioProfile.scaleLabel} (Quỹ: ${formatKairoUsd(normalizedKairoStudioProfile.startingFundsUsd)})`
                          : genre === 'scifi' && normalizedCyberpunkProfile
                ? `${normalizedCyberpunkProfile.gender} · Xuất thân: ${normalizedCyberpunkProfile.originLabel} · Tầng: ${normalizedCyberpunkProfile.districtTier} · Cấy ghép khởi đầu: ${normalizedCyberpunkProfile.starterCyberwareName} · ${normalizedCyberpunkProfile.appearance}`
                : genre === 'apocalypse' && normalizedApocalypseProfile
                  ? `${normalizedApocalypseProfile.gender}, ${normalizedApocalypseProfile.age} tuổi · Gia cảnh: ${normalizedApocalypseProfile.familyLabel} · Lối vào: ${normalizedApocalypseProfile.entryName} · Bàn Tay Vàng: ${normalizedApocalypseProfile.goldenFinger}`
                  : '';
    const effectiveMcDesc =
      mcDescription.trim() && subFormMetaDesc
        ? `${mcDescription.trim()} | ${subFormMetaDesc}`
        : mcDescription.trim() || subFormMetaDesc;

    const resolvedXianxiaStart =
      genre === 'xianxia_vrmmo' && normalizedXianxiaVrmmoProfile
        ? resolveXianxiaVrmmoStartLocation(
            normalizedXianxiaVrmmoProfile.starterRegionId,
            normalizedXianxiaVrmmoProfile.starterRegionName,
          )
        : undefined;

    const xianxiaAutoSetting =
      genre === 'xianxia_vrmmo' && !setting.trim() && resolvedXianxiaStart
        ? `Phàm Giới Thái Sơ Linh Giới bao gồm Ngũ Đại Vực (Đông Hoang, Trung Châu, Tây Mạc, Nam Cương, Bắc Nguyên) và Vô Tận Hải Vực với hàng trăm ngàn vùng địa lý lớn nhỏ, hàng trăm thành trì, hàng trăm phường thị lớn nhỏ, hàng chục tiên thành, hàng trăm tông môn và hàng chục đạo thống. Xuất phát tại ${resolvedXianxiaStart.spotName} (${resolvedXianxiaStart.spawnCategoryLabel} thuộc ${resolvedXianxiaStart.grandRegion.name} — ${resolvedXianxiaStart.subLocation}).`
        : pokemonAutoSetting;

    const xianxiaAutoOpening =
      genre === 'xianxia_vrmmo' &&
      !openingScenario.trim() &&
      resolvedXianxiaStart &&
      normalizedXianxiaVrmmoProfile
        ? normalizedXianxiaVrmmoProfile.startLoggedIn
          ? `Thái Sơ Lịch · Năm 1 · Tháng 1 · Ngày 1. Với thân phận Tán Tu Tự Do mang đạo hiệu ${normalizedXianxiaVrmmoProfile.daoName}, bạn mở mắt đặt chân tại ${resolvedXianxiaStart.spotName} (${resolvedXianxiaStart.spawnCategoryLabel} thuộc ${resolvedXianxiaStart.grandRegion.name} · ${resolvedXianxiaStart.subLocation}). Xung quanh là hơi thở chân thực của Phàm Giới mênh mông — xa gần có tán tu, thương khách và tu sĩ bản địa từ nhiều vùng đất khác nhau đang âm thầm dò xét lẫn nhau giữa nhịp thời gian 1 ngày thực bằng 1 năm Linh Giới.`
          : `Đời thực năm 2026 tại ${normalizedXianxiaVrmmoProfile.realCity}, ${normalizedXianxiaVrmmoProfile.realCountry}. Bạn kiểm tra Thiết bị Thần Thức Liên Kết trước khi nhập thần thức vào ${resolvedXianxiaStart.spotName} (${resolvedXianxiaStart.spawnCategoryLabel} thuộc ${resolvedXianxiaStart.grandRegion.name}) với thân phận Tán Tu mang đạo hiệu ${normalizedXianxiaVrmmoProfile.daoName}.`
        : pokemonAutoOpening;

    const effectiveOpeningScenario =
      genre === 'tycoon_cashback' &&
      normalizedTycoonCashbackProfile &&
      !openingScenario.trim()
        ? buildTycoonCashbackOpeningScenario(normalizedTycoonCashbackProfile)
        : genre === 'scifi' &&
      normalizedCyberpunkProfile &&
      !openingScenario.trim()
        ? buildCyberpunkNoirOpeningScenario(normalizedCyberpunkProfile)
        : genre === 'real_world_sim' &&
            normalizedRealWorldSimProfile &&
            !openingScenario.trim() &&
            normalizedRealWorldSimProfile.openingScene
          ? normalizedRealWorldSimProfile.openingScene
          : genre === 'different_life' &&
              normalizedKhacBietVanTuongProfile &&
              !openingScenario.trim() &&
              normalizedKhacBietVanTuongProfile.openingScene
            ? normalizedKhacBietVanTuongProfile.openingScene
            : genre === 'hunter_jujutsu' &&
                normalizedHunterJjkProfile &&
                !openingScenario.trim()
              ? getJjkTimelinePreset(normalizedHunterJjkProfile.timelineId)
                  .openingHint
              : xianxiaAutoOpening;

    const effectiveClockYear =
      genre === 'different_life' && normalizedKhacBietVanTuongProfile
        ? normalizedKhacBietVanTuongProfile.eraYear
        : genre === 'tycoon' && normalizedTycoonProfile
          ? normalizedTycoonProfile.startYear
          : genre === 'real_world_sim' && normalizedRealWorldSimProfile
            ? normalizedRealWorldSimProfile.eraYear
            : clockYear;
    const effectiveClockMonth = clockMonth;
    const effectiveClockDay = clockDay;

    const effectiveSetting =
      genre === 'tycoon_cashback' &&
      normalizedTycoonCashbackProfile &&
      !xianxiaAutoSetting
        ? buildTycoonCashbackWorldSetting(normalizedTycoonCashbackProfile)
        : xianxiaAutoSetting;

    const effectiveRulesRaw =
      genre === 'tycoon_cashback' &&
      normalizedTycoonCashbackProfile &&
      !rules.trim()
        ? buildTycoonCashbackWorldRules(normalizedTycoonCashbackProfile)
        : rules.trim();

    const effectiveMcPersonalRules =
      mcPersonalRules.trim() ||
      (genre === 'tycoon_cashback' && normalizedTycoonCashbackProfile
        ? buildTycoonCashbackGoldenFingerRule(normalizedTycoonCashbackProfile)
        : '');

    const effectiveMcBackstory =
      pokemonAutoBackstory ||
      (genre === 'tycoon_cashback' && normalizedTycoonCashbackProfile
        ? buildTycoonCashbackMcBackstory(normalizedTycoonCashbackProfile)
        : '');

    const payload: WorldSetupPayload = {
      worldName: cleanWorldName,
      genre,
      genreLabel: currentPreset.label,
      ...(includeShowbizData && mcRegion ? { region: mcRegion } : {}),
      setting: effectiveSetting,
      rules: applySlowCultivationRuleToWorldRules(
        effectiveRulesRaw,
        slowCultivation,
        genre,
      ),
      atmosphere: atmosphere.trim(),
      dramaLevel,
      startClock: {
        year: effectiveClockYear,
        month: effectiveClockMonth,
        day: effectiveClockDay,
        hour: clockHour,
        minute: clockMinute,
        eraLabel: eraLabel.trim(),
        autoAdvance: clockAutoAdvance,
      },
      mc: {
        name: effectiveMcName,
        pronoun: mcPronoun.trim(),
        ...(effectiveMcGender ? { gender: effectiveMcGender } : {}),
        ...(effectiveMcAge ? { age: effectiveMcAge } : {}),
        ...(cleanHandle ? { handle: cleanHandle } : {}),
        role: effectiveMcRole,
        description: effectiveMcDesc,
        ...(effectiveMcPersonalRules
          ? { personalRules: effectiveMcPersonalRules }
          : {}),
        ...(effectiveMcBackstory ? { backstory: effectiveMcBackstory } : {}),
        ...(mcInitialRelationships.trim()
          ? { initialRelationships: mcInitialRelationships.trim() }
          : {}),
        ...(mcAvatarData.trim() ? { avatarData: mcAvatarData.trim() } : {}),
        ...(includeShowbizData && mcRegion ? { region: mcRegion } : {}),
        ...(includeShowbizData && mcStartingStats
          ? { startingStats: mcStartingStats }
          : {}),
        ...(hasAssets ? { assets: normalizedAssets } : {}),
        absentAtStart: mcAbsentAtStart,
      },
      npcs,
      syncPortraitsAndStates,
      openingScenario: effectiveOpeningScenario,
      launchMode,
      ...(genre === 'ancient' && enableMartialSystem
        ? { enableMartialSystem: true }
        : {}),
      slowCultivation,
      ...(lorebookEntries.length > 0 ? { lorebook: lorebookEntries } : {}),
      ...(normalizedPokemonStarter ? { pokemonStarter: normalizedPokemonStarter } : {}),
      ...(genre === 'apocalypse' ? { apocalypseSubMode } : {}),
      ...(normalizedApocalypseProfile
        ? { apocalypseProfile: normalizedApocalypseProfile }
        : {}),
      ...(normalizedDifferentLifeProfile
        ? { differentLifeProfile: normalizedDifferentLifeProfile }
        : {}),
      ...(normalizedKhacBietVanTuongProfile
        ? { khacBietVanTuongProfile: normalizedKhacBietVanTuongProfile }
        : {}),
      ...(normalizedCyberpunkProfile
        ? { cyberpunkProfile: normalizedCyberpunkProfile }
        : {}),
      ...(normalizedWebnovelProfile
        ? { webnovelProfile: normalizedWebnovelProfile }
        : {}),
      ...(normalizedTycoonProfile
        ? { tycoonProfile: normalizedTycoonProfile }
        : {}),
      ...(normalizedTycoonCashbackProfile
        ? { tycoonCashbackProfile: normalizedTycoonCashbackProfile }
        : {}),
      ...(normalizedSandboxGodProfile
        ? { sandboxGodProfile: normalizedSandboxGodProfile }
        : {}),
      ...(normalizedBeastTamerProfile
        ? { beastTamerProfile: normalizedBeastTamerProfile }
        : {}),
      ...(normalizedRealWorldSimProfile
        ? { realWorldSimProfile: normalizedRealWorldSimProfile }
        : {}),
      ...(normalizedHuangTianHouThuProfile
        ? { huangTianHouThuProfile: normalizedHuangTianHouThuProfile }
        : {}),
      ...(normalizedEidolonVrmmoProfile
        ? { eidolonVrmmoProfile: normalizedEidolonVrmmoProfile }
        : {}),
      ...(normalizedXianxiaVrmmoProfile
        ? { xianxiaVrmmoProfile: normalizedXianxiaVrmmoProfile }
        : {}),
      ...(normalizedKairoStudioProfile
        ? { kairoStudioProfile: normalizedKairoStudioProfile }
        : {}),
      ...(normalizedHunterJjkProfile
        ? { hunterJjkProfile: normalizedHunterJjkProfile }
        : {}),
      ...(genre === 'xuanhuan' ? { douluoEra } : {}),
    };

    onStartConfiguredWorld(payload);
  };

  const detectedCultivationKind = useMemo(
    () =>
      detectCultivationSystemKind({
        genre,
        genreLabel: currentPreset.label,
        worldName,
        setting,
        rules,
        mcRole,
        mcDesc: mcDescription,
        openingScenario,
        enableMartialSystem: genre === 'ancient' ? enableMartialSystem : false,
      }),
    [
      currentPreset.label,
      enableMartialSystem,
      genre,
      mcDescription,
      mcRole,
      openingScenario,
      rules,
      setting,
      worldName,
    ],
  );

  const dramaSummaryLabel =
    DRAMA_LEVEL_OPTIONS.find((d) => d.id === dramaLevel)?.label || 'Cân bằng';

  const mcSummaryText = mcAbsentAtStart
    ? 'Không có mặt từ đầu · Tập trung dàn NPC'
    : mcName.trim()
      ? `${mcName.trim()}${mcRole.trim() ? ` · ${mcRole.trim()}` : ''}`
      : 'Để trống (AI tự linh hoạt)';

  const npcSummaryText =
    npcs.length > 0
      ? `${npcs.length} nhân vật${syncPortraitsAndStates ? ' · Đồng bộ Ảnh & Trạng thái' : ''}`
      : 'Chưa thêm · AI tự giới thiệu theo diễn biến';

  const lorebookSummaryText =
    lorebookEntries.length > 0
      ? `${lorebookEntries.length} mục · ${lorebookEntries.filter((e) => e.enabled).length} đang bật`
      : 'Tùy chọn · Hỗ trợ nhập JSON Lorebook SillyTavern';

  const openingSummaryText =
    launchMode === 'ai_opening'
      ? openingScenario.trim()
        ? 'AI viết mở màn từ tình huống đã nhập'
        : 'AI tự viết cảnh mở màn từ bối cảnh'
      : 'Vào thẳng trang truyện (tự nhập lượt đầu)';

  return (
    <section className="mx-auto max-w-3xl space-y-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('lobby')}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white/[0.055] px-3 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] transition-all hover:bg-white/[0.10] hover:text-white active:scale-[0.98] whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4 text-slate-300" />
            <span>Sảnh</span>
          </button>
          <div>
            <h1 className="text-base font-bold tracking-tight text-slate-50 sm:text-lg">
              Khởi tạo thế giới mới
            </h1>
            <p className="text-xs text-slate-400">
              Dựng bối cảnh, mốc thời gian, nhân vật và tình huống mở màn
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onTriggerImportCharacterCard && (
            <button
              type="button"
              onClick={onTriggerImportCharacterCard}
              title="Nhập Character Card SillyTavern (.png hoặc .json V2/V3)"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-amber-500/15 px-3 text-xs font-semibold text-amber-200 ring-1 ring-inset ring-amber-400/35 transition-all hover:bg-amber-500/25 hover:text-amber-100 active:scale-[0.98] whitespace-nowrap"
            >
              <Upload className="h-3.5 w-3.5 text-amber-300" />
              <span>Import Card SillyTavern (.png / .json)</span>
            </button>
          )}
          <button
            type="button"
            onClick={onStartBlankSession}
            title="Mở ngay trang truyện trống mà không điền biểu mẫu"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-white/[0.055] px-3 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] transition-all hover:bg-white/[0.10] hover:text-white active:scale-[0.98] whitespace-nowrap"
          >
            <FilePlus2 className="h-3.5 w-3.5 text-sky-300" />
            <span>Vào trang trống</span>
          </button>
        </div>
      </div>

      {/* Block 1: AI Worldbuilder (Short idea or Full detailed world prompt up to 12,000 chars) */}
      <div className="rounded-2xl bg-[#162032]/88 p-4 sm:p-5 ring-1 ring-white/[0.08] shadow-[0_12px_32px_-16px_rgba(2,8,23,0.68)] backdrop-blur-md">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Wand2 className="h-4 w-4 shrink-0 text-sky-300" />
            <h2 className="text-sm font-bold text-slate-50">
              AI dựng nhanh từ ý tưởng / thiết lập chi tiết
            </h2>
          </div>
          {!hasProxyConfigured && (
            <button
              type="button"
              onClick={() => onNavigate('config')}
              className="text-xs font-semibold text-amber-300 underline decoration-amber-400/40 underline-offset-2 hover:text-amber-200 whitespace-nowrap"
            >
              Chưa cài Proxy
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          <div className="relative">
            <textarea
              value={ideaInput}
              maxLength={WORLD_SETUP_IDEA_MAX_CHARS}
              rows={ideaExpanded ? 11 : 4}
              onChange={(e) =>
                setIdeaInput(e.target.value.slice(0, WORLD_SETUP_IDEA_MAX_CHARS))
              }
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !isGeneratingWorld) {
                  e.preventDefault();
                  void handleAiGenerateWorld();
                }
              }}
              placeholder='Nhập ý tưởng ngắn hoặc dán trọn bộ thiết lập thế giới (nhiều dòng thời gian, bản đồ địa lý, môn phái, cảnh giới, luật chơi, xuất thân MC...). Kéo góc dưới để giãn khung.'
              className={`w-full resize-y rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3.5 py-2.5 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20 ${
                ideaExpanded ? 'min-h-[240px]' : 'min-h-[108px]'
              }`}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`tabular-nums font-medium ${
                  ideaInput.length >= WORLD_SETUP_IDEA_MAX_CHARS - 200
                    ? 'text-amber-300'
                    : 'text-slate-400'
                }`}
              >
                {ideaInput.length.toLocaleString('vi-VN')} /{' '}
                {WORLD_SETUP_IDEA_MAX_CHARS.toLocaleString('vi-VN')} ký tự
              </span>
              <button
                type="button"
                onClick={() => setIdeaExpanded((v) => !v)}
                className="inline-flex min-h-[26px] items-center gap-1 rounded-lg bg-white/[0.05] px-2 text-[11px] font-medium text-slate-300 ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.1] hover:text-white"
              >
                {ideaExpanded ? (
                  <>
                    <ChevronUp className="h-3 w-3" />
                    <span>Thu gọn khung</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3 w-3" />
                    <span>Mở rộng khung</span>
                  </>
                )}
              </button>
              {ideaInput.length > 0 && !isGeneratingWorld && (
                <button
                  type="button"
                  onClick={() => setIdeaInput('')}
                  className="inline-flex min-h-[26px] items-center gap-1 rounded-lg bg-white/[0.04] px-2 text-[11px] text-slate-400 hover:bg-white/[0.09] hover:text-slate-200"
                >
                  <X className="h-3 w-3" />
                  <span>Xóa</span>
                </button>
              )}
            </div>

            <div className="flex w-full items-center gap-2 sm:w-auto">
              {isGeneratingWorld ? (
                <button
                  type="button"
                  onClick={handleCancelAiGenerate}
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl bg-rose-500/16 px-4 text-xs font-semibold text-rose-200 ring-1 ring-inset ring-rose-400/32 transition-all hover:bg-rose-500/24 sm:flex-none whitespace-nowrap"
                >
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Đang dựng · Hủy</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleAiGenerateWorld()}
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-b from-sky-500 to-blue-600 px-4 text-xs font-semibold text-white shadow-[0_8px_20px_-6px_rgba(14,165,233,0.45)] transition-all hover:from-sky-400 hover:to-blue-500 active:scale-[0.985] sm:flex-none whitespace-nowrap"
                >
                  <Sparkles className="h-3.5 w-3.5 text-sky-100" />
                  <span>AI dựng thế giới</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleApplyStarterTemplate}
                disabled={isGeneratingWorld}
                className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-white/[0.055] px-3.5 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] transition-all hover:bg-white/[0.10] hover:text-white active:scale-[0.98] disabled:opacity-50 whitespace-nowrap"
              >
                Điền mẫu
              </button>
            </div>
          </div>
        </div>

        {/* Clickable quick idea suggestions */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-slate-400 mr-0.5">Gợi ý:</span>
          {currentPreset.quickIdeas.map((idea) => (
            <button
              key={idea}
              type="button"
              onClick={() => setIdeaInput(idea)}
              className="rounded-lg bg-white/[0.045] px-2.5 py-1 text-[11px] text-slate-300 ring-1 ring-inset ring-white/[0.07] transition-colors hover:bg-sky-500/14 hover:text-sky-100 hover:ring-sky-400/30"
            >
              {idea}
            </button>
          ))}
        </div>

        {aiStatusNote && (
          <div
            className={`mt-3 flex items-start justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs ring-1 ring-inset ${
              aiStatusNote.isErr
                ? 'bg-rose-500/12 text-rose-100 ring-rose-400/30'
                : 'bg-emerald-500/12 text-emerald-100 ring-emerald-400/28'
            }`}
          >
            <span className="leading-relaxed">{aiStatusNote.text}</span>
            <button
              type="button"
              onClick={() => setAiStatusNote(null)}
              aria-label="Đóng thông báo"
              className="shrink-0 rounded-lg p-0.5 hover:bg-white/10"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Block 2: Core World Information (always visible) */}
      <div className="space-y-4 rounded-2xl bg-[#162032]/88 p-4 sm:p-5 ring-1 ring-white/[0.08] shadow-[0_12px_32px_-16px_rgba(2,8,23,0.68)] backdrop-blur-md">
        <div>
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-sm font-bold text-slate-50">
              <Compass className="h-4 w-4 text-sky-300" />
              <span>Kiểu thế giới / Thể loại</span>
            </label>
            <span className="text-[11px] text-slate-400">
              {currentPreset.shortDesc}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {WORLD_GENRE_PRESETS.map((item) => {
              const active = item.id === genre;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectGenre(item.id)}
                  className={`flex min-h-[56px] flex-col items-start justify-center rounded-xl px-3 py-2 text-left ring-1 ring-inset transition-all active:scale-[0.985] ${
                    active
                      ? 'bg-sky-500/18 text-sky-50 ring-sky-400/50 shadow-[0_6px_16px_-8px_rgba(14,165,233,0.45)]'
                      : 'bg-white/[0.04] text-slate-200 ring-white/[0.07] hover:bg-white/[0.08]'
                  }`}
                >
                  <span className="text-xs font-semibold leading-snug">
                    {item.label}
                  </span>
                  <span
                    className={`mt-0.5 line-clamp-1 text-[11px] ${
                      active ? 'text-sky-200/90' : 'text-slate-400'
                    }`}
                  >
                    {item.shortDesc}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Automatic Cultivation / Martial Arts notice ONLY for Tiên Hiệp, Huyền Huyễn, or Cổ đại (Kiếm Hiệp) */}
          {(detectedCultivationKind || genre === 'ancient') && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#0e1625]/75 px-3.5 py-2.5 text-xs ring-1 ring-inset ring-white/[0.07]">
              <div className="min-w-0">
                {detectedCultivationKind ? (
                  <>
                    <div className="font-semibold text-amber-200">
                      Tự khởi tạo Hồ sơ{' '}
                      {CULTIVATION_SYSTEM_META[detectedCultivationKind].label}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400">
                      Gồm Cảnh giới,{' '}
                      {
                        CULTIVATION_SYSTEM_META[detectedCultivationKind]
                          .techniqueSectionLabel
                      }{' '}
                      &amp;{' '}
                      {CULTIVATION_SYSTEM_META[detectedCultivationKind].bagName}{' '}
                      tự tăng theo đồng hồ truyện.
                    </div>
                  </>
                ) : (
                  <>
                    <div className="font-semibold text-slate-200">
                      Bối cảnh Cổ đại — Tùy chọn Võ học Kiếm Hiệp
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400">
                      Bật nếu muốn tự tạo Cảnh giới nội công, Kiếm pháp &amp;
                      Hành trang giang hồ.
                    </div>
                  </>
                )}
              </div>

              {genre === 'ancient' && (
                <button
                  type="button"
                  role="switch"
                  aria-checked={
                    enableMartialSystem || detectedCultivationKind === 'wuxia'
                  }
                  onClick={() => {
                    const nextMartial = !enableMartialSystem;
                    setEnableMartialSystem(nextMartial);
                    onSyncGenreProseStyle?.({
                      genre: 'ancient',
                      enableMartialSystem: nextMartial,
                    });
                  }}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-semibold ring-1 ring-inset transition-colors whitespace-nowrap shrink-0 ${
                    enableMartialSystem || detectedCultivationKind === 'wuxia'
                      ? 'bg-amber-500/16 text-amber-100 ring-amber-400/35'
                      : 'bg-white/[0.05] text-slate-300 ring-white/[0.09] hover:bg-white/[0.09]'
                  }`}
                >
                  <span>
                    Kiếm Hiệp:{' '}
                    {enableMartialSystem || detectedCultivationKind === 'wuxia'
                      ? 'Bật'
                      : 'Tắt'}
                  </span>
                </button>
              )}
            </div>
          )}

          {/* Smart Auto-Toggle Status Bar for Slow Cultivation Rule Preset */}
          {(isSlowCultivationDefaultGenre(genre) || slowCultivation) && (
            <div
              className={`mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs ring-1 ring-inset transition-colors ${
                slowCultivation
                  ? 'bg-[#0c1d1c]/85 ring-emerald-400/35'
                  : 'bg-[#0e1625]/75 ring-white/[0.08]'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div
                  className={`font-semibold ${
                    slowCultivation ? 'text-emerald-200' : 'text-slate-300'
                  }`}
                >
                  Preset Luật lệ: {SLOW_CULTIVATION_RULE_PRESET.label} ·{' '}
                  {slowCultivation ? 'Đang bật' : 'Đang tắt'}
                </div>
                <div className="mt-0.5 text-[11px] leading-relaxed text-slate-300/85">
                  {slowCultivation
                    ? 'Ưu tiên tĩnh tu, tích lũy, khảo cứu công pháp & đời thường tu sĩ; không tự sinh khiêu khích, cướp đoạt hay xung đột vô cớ.'
                    : 'Đã tắt thủ công — thế giới tu chân sẽ chạy theo mức kịch tính bạn chọn mà không khóa nhịp tĩnh tu.'}
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={slowCultivation}
                onClick={() => setSlowCultivation((prev) => !prev)}
                className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg px-3 text-[11px] font-semibold ring-1 ring-inset transition-colors whitespace-nowrap ${
                  slowCultivation
                    ? 'bg-emerald-500/20 text-emerald-100 ring-emerald-400/45 hover:bg-emerald-500/30'
                    : 'bg-white/[0.05] text-slate-300 ring-white/[0.12] hover:bg-white/[0.1]'
                }`}
              >
                <span>{slowCultivation ? 'Tĩnh Tu: Bật' : 'Tĩnh Tu: Tắt'}</span>
              </button>
            </div>
          )}

          {/* Built-in Tu Tiên / Huyền Huyễn Lorebook + Ngọc Giản Tu Chân MVU notice */}
          {genre === 'xianxia' && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#0d1f1d]/90 px-3.5 py-2.5 text-xs ring-1 ring-inset ring-teal-400/35">
              <div className="min-w-0">
                <div className="font-semibold text-teal-200">
                  Đã nhúng sẵn Từ điển Tu Tiên / Huyền Huyễn ({TU_TIEN_BUILTIN_LOREBOOK_META.entryCount} mục) &amp; MVU Ngọc Giản Tu Chân
                </div>
                <div className="mt-0.5 text-[11px] leading-relaxed text-slate-300/90">
                  Tự kích hoạt Cửu Đại Cảnh Giới Phàm → Tiên Đế, Linh Căn, Thể Chất, Dị Hỏa, Thọ Nguyên, Thiên Cơ Bảng, 16 Linh Khí Bí Thuật &amp; Hệ Thống Xuyên Không. Bạn vẫn có thể nạp thêm file JSON Lorebook ngoài bên dưới.
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setOpenSections((prev) => ({ ...prev, lorebook: true }))
                }
                className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-teal-500/18 px-2.5 text-[11px] font-semibold text-teal-100 ring-1 ring-inset ring-teal-400/40 transition-colors hover:bg-teal-500/28 whitespace-nowrap"
              >
                <BookMarked className="h-3.5 w-3.5" />
                <span>Xem Lorebook</span>
              </button>
            </div>
          )}

          {/* Built-in One Piece Lorebook + World Economic Journal MVU notice */}
          {genre === 'one_piece' && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#0e1625]/80 px-3.5 py-2.5 text-xs ring-1 ring-inset ring-sky-400/28">
              <div className="min-w-0">
                <div className="font-semibold text-sky-200">
                  Đã nhúng sẵn Lorebook One Piece ({ONE_PIECE_BUILTIN_LOREBOOK_META.entryCount} mục) &amp; MVU Thời Báo Kinh Tế Thế Giới
                </div>
                <div className="mt-0.5 text-[11px] leading-relaxed text-slate-400">
                  Tự kích hoạt đầy đủ Từ điển Đại Hải Trình (Trái Ác Quỷ, Haki, Tứ Hoàng, Đảo &amp; Nhân vật) theo từ khóa. Bạn vẫn có thể nhập thêm file Lorebook JSON riêng ở mục bên dưới.
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setOpenSections((prev) => ({ ...prev, lorebook: true }))
                }
                className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-sky-500/16 px-2.5 text-[11px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/35 transition-colors hover:bg-sky-500/25 whitespace-nowrap"
              >
                <BookMarked className="h-3.5 w-3.5" />
                <span>Xem Lorebook</span>
              </button>
            </div>
          )}

          {/* Built-in HK Triad 80-90 Lorebook + Hong Kong Triad MVU notice */}
          {genre === 'hong_kong' && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#1a1118]/85 px-3.5 py-2.5 text-xs ring-1 ring-inset ring-rose-400/30">
              <div className="min-w-0">
                <div className="font-semibold text-rose-200">
                  Đã nhúng sẵn Lorebook Giang Hồ Hồng Kông 80–90 ({HK_TRIAD_BUILTIN_LOREBOOK_META.entryCount} mục) &amp; MVU Cổ Hoặc Tử
                </div>
                <div className="mt-0.5 text-[11px] leading-relaxed text-slate-300/90">
                  Tự kích hoạt Hội Tam Hoàng (Tân Nghĩa An, 14K, Hòa Thắng Hòa, Thủy Phòng, Đại Quyển Bang), địa bàn HK–Ma Cao, vũ khí, xe cộ &amp; dàn mỹ nhân thập niên 80–90. Bạn vẫn có thể nhập thêm file JSON Lorebook riêng ở mục bên dưới.
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setOpenSections((prev) => ({ ...prev, lorebook: true }))
                }
                className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-rose-500/18 px-2.5 text-[11px] font-semibold text-rose-100 ring-1 ring-inset ring-rose-400/35 transition-colors hover:bg-rose-500/28 whitespace-nowrap"
              >
                <BookMarked className="h-3.5 w-3.5" />
                <span>Xem Lorebook</span>
              </button>
            </div>
          )}

          {/* Built-in LoL Esports 2026 Lorebook (Player & Head Coach) notice */}
          {genre === 'esports' && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#0c1629]/90 px-3.5 py-2.5 text-xs ring-1 ring-inset ring-sky-400/30">
              <div className="min-w-0">
                <div className="font-semibold text-sky-200">
                  Đã nhúng sẵn Lorebook LoL Esports 2026 ({ESPORTS_BUILTIN_LOREBOOK_META.entryCount} mục) · Tuyển Thủ &amp; Head Coach
                </div>
                <div className="mt-0.5 text-[11px] leading-relaxed text-slate-300/90">
                  Tự kích hoạt đầy đủ mùa giải 2026: LCK, LPL, LEC, LCP/VCS, LCS, CBLOL, Fearless Draft, First Stand · MSI 2026 (HLE) · CKTG 2026 (BLG), cùng bảng MVU 5v5 có ảnh tướng LMHT. Bạn vẫn có thể nhập thêm file JSON Lorebook riêng bên dưới.
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setOpenSections((prev) => ({ ...prev, lorebook: true }))
                }
                className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-sky-500/18 px-2.5 text-[11px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/35 transition-colors hover:bg-sky-500/28 whitespace-nowrap"
              >
                <BookMarked className="h-3.5 w-3.5" />
                <span>Xem Lorebook</span>
              </button>
            </div>
          )}

          {/* Built-in Court Intrigue & Beauty Board Lorebook notice */}
          {genre === 'court_intrigue' && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#1c1311]/90 px-3.5 py-2.5 text-xs ring-1 ring-inset ring-amber-400/30">
              <div className="min-w-0">
                <div className="font-semibold text-amber-200">
                  Đã nhúng sẵn Lorebook Quyền Mưu &amp; Mỹ Nhân Bảng ({COURT_INTRIGUE_BUILTIN_LOREBOOK_META.entryCount} mục) &amp; MVU Cung Đấu
                </div>
                <div className="mt-0.5 text-[11px] leading-relaxed text-stone-300/90">
                  Tự kích hoạt 4 nhóm Mỹ Nhân Bảng (Mẫu Nghi, Khuynh Quốc, Thanh Lan, Dị Vực Tài Nữ), thang phẩm hàm – tước vị, sản nghiệp &amp; mưu lược cổ phong thanh nhã. Bạn vẫn có thể nhập thêm file JSON Lorebook riêng bên dưới.
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setOpenSections((prev) => ({ ...prev, lorebook: true }))
                }
                className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-amber-500/18 px-2.5 text-[11px] font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/35 transition-colors hover:bg-amber-500/28 whitespace-nowrap"
              >
                <BookMarked className="h-3.5 w-3.5" />
                <span>Xem Lorebook</span>
              </button>
            </div>
          )}

          {/* Built-in Đông Kinh Mộng Hoa Lục (Bắc Tống 1124) Lorebook & Sổ Hành Tung notice */}
          {genre === 'dong_kinh' && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#221712]/90 px-3.5 py-2.5 text-xs ring-1 ring-inset ring-[#b79b5c]/45">
              <div className="min-w-0">
                <div className="font-semibold text-[#f3d9a4]">
                  Đã nhúng sẵn Lorebook Đông Kinh Mộng Hoa Lục ({DONG_KINH_BUILTIN_LOREBOOK_META.entryCount} mục) · Cảnh mở màn cầu Kim Lương &amp; Sổ Hành Tung
                </div>
                <div className="mt-0.5 text-[11px] leading-relaxed text-stone-300/90">
                  Khởi tạo trực tiếp vào sáng sớm canh năm ngày 15 tháng Hai năm Tuyên Hòa thứ sáu (1124) cùng Yến Nhi, Mạnh Nguyên Lão, 2.400 văn tiền mặt và bảng MVU 7 nhóm biến cổ phong. Bạn vẫn có thể nhập thêm file JSON Lorebook riêng bên dưới.
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setOpenSections((prev) => ({ ...prev, lorebook: true }))
                }
                className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-[#9e2b25]/25 px-2.5 text-[11px] font-semibold text-[#fbe9c8] ring-1 ring-inset ring-[#b79b5c]/45 transition-colors hover:bg-[#9e2b25]/40 whitespace-nowrap"
              >
                <BookMarked className="h-3.5 w-3.5" />
                <span>Xem Lorebook</span>
              </button>
            </div>
          )}

          {/* Built-in Hunter & Urban Jujutsu v3.5 Causal Balance Creator */}
          {genre === 'hunter_jujutsu' && (
            <HunterJjkSetupPanel
              profile={hunterJjkProfile}
              onChange={setHunterJjkProfile}
              onSyncClockDate={(y, m, d, era) => {
                setClockYear(y);
                setClockMonth(m);
                setClockDay(d);
                setEraLabel(era);
              }}
              onOpenLorebook={() =>
                setOpenSections((prev) => ({ ...prev, lorebook: true }))
              }
            />
          )}

          {/* Built-in Showbiz & Real Stars Lorebook notice */}
          {genre === 'showbiz' && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#1b1224]/90 px-3.5 py-2.5 text-xs ring-1 ring-inset ring-fuchsia-400/35">
              <div className="min-w-0">
                <div className="font-semibold text-fuchsia-200">
                  Đã nhúng sẵn Lorebook Showbiz &amp; Creator Đời Thật ({SHOWBIZ_BUILTIN_LOREBOOK_META.entryCount} mục) &amp; MVU Showbiz
                </div>
                <div className="mt-0.5 text-[11px] leading-relaxed text-slate-300/90">
                  Tự kích hoạt quy tắc dùng 100% sao đời thật (US-UK, K-Pop, C-Biz, V-Pop/Rap Việt, Streamer/TikToker, Tiểu Hồng Thư, NBA/F1/Bóng đá), BXH Billboard/Melon/QQ, Fashion Week &amp; quy trình Drop Brand Streetwear. Bạn vẫn có thể nhập thêm file JSON Lorebook riêng bên dưới.
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setOpenSections((prev) => ({ ...prev, lorebook: true }))
                }
                className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-fuchsia-500/18 px-2.5 text-[11px] font-semibold text-fuchsia-100 ring-1 ring-inset ring-fuchsia-400/40 transition-colors hover:bg-fuchsia-500/28 whitespace-nowrap"
              >
                <BookMarked className="h-3.5 w-3.5" />
                <span>Xem Lorebook</span>
              </button>
            </div>
          )}

          {/* Built-in EA SPORTS FC 26 World Football Lorebook notice */}
          {genre === 'football' && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#0c1d18]/90 px-3.5 py-2.5 text-xs ring-1 ring-inset ring-emerald-400/35">
              <div className="min-w-0">
                <div className="font-semibold text-emerald-200">
                  Đã nhúng sẵn Lorebook EA SPORTS FC 26 ({FOOTBALL_BUILTIN_LOREBOOK_META.entryCount} mục) &amp; Bảng HUD Cầu Thủ
                </div>
                <div className="mt-0.5 text-[11px] leading-relaxed text-slate-300/90">
                  Tự kích hoạt đầy đủ 18 mục thế giới bóng đá đời thật 2026: Premier League, La Liga, Champions League, World Cup 48 đội, FIFA Days, Fabrizio Romano, Nike/Adidas, hệ thống OVR/XP/Sharpness, PlayStyles+, FC IQ Roles &amp; khóa 100% chế tên giả.
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setOpenSections((prev) => ({ ...prev, lorebook: true }))
                }
                className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-emerald-500/18 px-2.5 text-[11px] font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-400/40 transition-colors hover:bg-emerald-500/28 whitespace-nowrap"
              >
                <BookMarked className="h-3.5 w-3.5" />
                <span>Xem Lorebook</span>
              </button>
            </div>
          )}

          {/* Built-in Theo Đuổi Ước Mơ Tại Khởi Điểm 1.3 (Văn Học Mạng) Setup Form */}
          {genre === 'webnovel' && (
            <WebnovelSetupForm
              profile={webnovelProfile}
              activeLoreCount={
                lorebookEntries.filter(
                  (e) =>
                    e.id.startsWith(WEBNOVEL_BUILTIN_ENTRY_PREFIX) && e.enabled,
                ).length
              }
              onChange={(next) => {
                setWebnovelProfile(next);
                if (next.penName.trim() || next.fullName.trim()) {
                  setMcName(next.penName.trim() || next.fullName.trim());
                }
                setMcRole(`Tác giả ${next.platform} · ${next.novelGenre}`);
                setMcGender(next.gender);
                setMcAge(String(next.age));
              }}
              onOpenLorebook={() =>
                setOpenSections((prev) => ({ ...prev, lorebook: true }))
              }
            />
          )}

          {/* Built-in Thương Trường · Đế Chế Tài Chính & Công Nghệ Setup Form */}
          {genre === 'tycoon' && (
            <div className="mt-3 space-y-3 rounded-2xl border border-amber-400/30 bg-[#0d1524]/95 p-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-amber-200">
                    Cấu Hình Khởi Nghiệp · Thương Trường &amp; Đế Chế Tài Chính
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {
                      lorebookEntries.filter(
                        (e) =>
                          e.id.startsWith(TYCOON_BUILTIN_ENTRY_PREFIX) && e.enabled,
                      ).length
                    }
                    /10 mục Lorebook đang bật{' '}
                    {tycoonProfile.mode === 'system'
                      ? '(Đã mở UID 3: Hệ Thống Dắt Mối)'
                      : '(Chế độ Thực Chiến · Tắt UID 3)'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setOpenSections((prev) => ({ ...prev, lorebook: true }))
                  }
                  className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-amber-500/18 px-2.5 text-[11px] font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/40 transition-colors hover:bg-amber-500/28 whitespace-nowrap"
                >
                  <BookMarked className="h-3.5 w-3.5" />
                  <span>Xem Lorebook</span>
                </button>
              </div>

              {/* 2 Independent Play Modes */}
              <div>
                <div className="mb-1.5 text-[11px] font-semibold text-slate-300">
                  1. Chọn Chế Độ Chơi
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {TYCOON_MODE_OPTIONS.map((opt) => {
                    const active = tycoonProfile.mode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setTycoonProfile((prev) => ({ ...prev, mode: opt.id }))
                        }
                        className={`flex flex-col items-start rounded-xl p-2.5 text-left ring-1 ring-inset transition-all ${
                          active
                            ? opt.id === 'system'
                              ? 'bg-amber-500/18 text-amber-100 ring-amber-400/60'
                              : 'bg-emerald-500/18 text-emerald-100 ring-emerald-400/60'
                            : 'bg-white/[0.03] text-slate-300 ring-white/[0.08] hover:bg-white/[0.06]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="font-bold">{opt.label}</span>
                          <span className="rounded bg-black/30 px-1.5 py-0.5 text-[10px] font-semibold">
                            {opt.badge}
                          </span>
                        </div>
                        <span className="mt-1 text-[11px] leading-relaxed opacity-85">
                          {opt.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4 Starting Origins */}
              <div>
                <div className="mb-1.5 text-[11px] font-semibold text-slate-300">
                  2. Xuất Thân &amp; Vốn Khởi Đầu
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {TYCOON_ORIGIN_PRESETS.map((origin) => {
                    const active = tycoonProfile.originId === origin.id;
                    return (
                      <button
                        key={origin.id}
                        type="button"
                        onClick={() => {
                          const preset = getTycoonOriginPreset(origin.id);
                          setTycoonProfile((prev) => ({
                            ...prev,
                            originId: preset.id,
                            originLabel: preset.label,
                            companyName: preset.defaultCompanyName,
                            identityTitle: preset.defaultIdentityTitle,
                          }));
                          setMcRole(
                            `${preset.defaultIdentityTitle} · ${preset.defaultCompanyName}`,
                          );
                        }}
                        className={`flex flex-col items-start rounded-xl p-2.5 text-left ring-1 ring-inset transition-all ${
                          active
                            ? 'bg-sky-500/18 text-sky-100 ring-sky-400/55'
                            : 'bg-white/[0.03] text-slate-300 ring-white/[0.08] hover:bg-white/[0.06]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="font-semibold">{origin.label}</span>
                          <span className="shrink-0 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-200">
                            {origin.badge}
                          </span>
                        </div>
                        <span className="mt-1 text-[11px] leading-relaxed text-slate-400">
                          {origin.shortDesc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* City, Year, Company & Identity */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                    3. Chiến Trường Khởi Đầu
                  </label>
                  <select
                    value={tycoonProfile.city}
                    onChange={(e) =>
                      setTycoonProfile((prev) => ({
                        ...prev,
                        city: e.target.value,
                      }))
                    }
                    className="min-h-[38px] w-full rounded-xl border border-white/[0.1] bg-[#0b111e] px-3 text-xs text-slate-100 focus:border-amber-400/70 focus:outline-none"
                  >
                    {TYCOON_CITY_OPTIONS.map((cityName) => (
                      <option key={cityName} value={cityName}>
                        {cityName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                    4. Năm Khởi Đầu (Sóng Vàng Công Nghệ)
                  </label>
                  <div className="flex items-center gap-1.5">
                    <div className="flex flex-wrap gap-1">
                      {TYCOON_YEAR_PRESETS.map((yr) => {
                        const active = tycoonProfile.startYear === yr;
                        return (
                          <button
                            key={yr}
                            type="button"
                            onClick={() => {
                              setTycoonProfile((prev) => ({
                                ...prev,
                                startYear: yr,
                              }));
                              setClockYear(yr);
                              setClockTouched(true);
                            }}
                            className={`min-h-[36px] rounded-lg px-2.5 text-[11px] font-bold ring-1 ring-inset tabular-nums ${
                              active
                                ? 'bg-amber-500/22 text-amber-100 ring-amber-400/55'
                                : 'bg-white/[0.04] text-slate-300 ring-white/[0.08] hover:bg-white/[0.08]'
                            }`}
                          >
                            {yr}
                          </button>
                        );
                      })}
                    </div>
                    <input
                      type="number"
                      min={1980}
                      max={2050}
                      value={tycoonProfile.startYear}
                      onChange={(e) => {
                        const parsed = parseInt(e.target.value, 10);
                        if (!Number.isFinite(parsed)) return;
                        const clamped = Math.min(2050, Math.max(1980, parsed));
                        setTycoonProfile((prev) => ({
                          ...prev,
                          startYear: clamped,
                        }));
                        setClockYear(clamped);
                        setClockTouched(true);
                      }}
                      className="min-h-[36px] w-20 rounded-lg border border-white/[0.1] bg-[#0b111e] px-2 text-center text-xs font-semibold text-slate-100 tabular-nums focus:border-amber-400/70 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                    Tên Công ty / Quỹ riêng
                  </label>
                  <input
                    type="text"
                    value={tycoonProfile.companyName || ''}
                    onChange={(e) =>
                      setTycoonProfile((prev) => ({
                        ...prev,
                        companyName: e.target.value,
                      }))
                    }
                    placeholder="VD: Aetheris Labs / Apex Capital..."
                    className="min-h-[38px] w-full rounded-xl border border-white/[0.1] bg-[#0b111e] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                    Chức danh ban đầu
                  </label>
                  <input
                    type="text"
                    value={tycoonProfile.identityTitle || ''}
                    onChange={(e) =>
                      setTycoonProfile((prev) => ({
                        ...prev,
                        identityTitle: e.target.value,
                      }))
                    }
                    placeholder="VD: Founder & CEO / Managing Partner..."
                    className="min-h-[38px] w-full rounded-xl border border-white/[0.1] bg-[#0b111e] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Built-in Thần Hào · Hệ Thống Hoàn Tiền Cẩu Huyết Setup Panel */}
          {genre === 'tycoon_cashback' && (
            <div className="mt-3 space-y-3 rounded-2xl border border-amber-400/35 bg-[#121622]/95 p-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-amber-200">
                    Cấu Hình Nhanh · Thần Hào Hoàn Tiền Cẩu Huyết (Trung Quốc 2026)
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {
                      lorebookEntries.filter(
                        (e) =>
                          e.id.startsWith(TYCOON_CASHBACK_BUILTIN_ENTRY_PREFIX) &&
                          e.enabled,
                      ).length
                    }
                    /{TYCOON_CASHBACK_BUILTIN_LOREBOOK_META.entryCount} mục Lorebook
                    đang bật · Kế thừa Showbiz, Văn Học Mạng, Thế Giới Thực &amp; Thương Trường (Thuần tiền 100%)
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setOpenSections((prev) => ({ ...prev, lorebook: true }))
                  }
                  className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-amber-500/18 px-2.5 text-[11px] font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/40 transition-colors hover:bg-amber-500/28 whitespace-nowrap"
                >
                  <BookMarked className="h-3.5 w-3.5" />
                  <span>
                    Xem {TYCOON_CASHBACK_BUILTIN_LOREBOOK_META.entryCount} mục Lorebook
                  </span>
                </button>
              </div>

              {/* 1. Thành phố khởi đầu (chip chọn nhanh) */}
              <div>
                <div className="mb-1.5 text-[11px] font-semibold text-slate-300">
                  1. Thành phố khởi đầu
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {TYCOON_CASHBACK_CITY_OPTIONS.map((cityOpt) => {
                    const active = tycoonCashbackProfile.city === cityOpt.name;
                    return (
                      <button
                        key={cityOpt.name}
                        type="button"
                        onClick={() =>
                          applyTycoonCashbackProfileChange((prev) => ({
                            ...prev,
                            city: cityOpt.name,
                          }))
                        }
                        className={`min-h-[32px] rounded-lg px-2.5 text-[11px] font-semibold ring-1 ring-inset transition-all ${
                          active
                            ? 'bg-amber-500/22 text-amber-100 ring-amber-400/60'
                            : 'bg-white/[0.04] text-slate-300 ring-white/[0.08] hover:bg-white/[0.08] hover:text-white'
                        }`}
                      >
                        {cityOpt.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Chế độ Hệ Thống Thuần Tiền */}
              <div>
                <div className="mb-1.5 text-[11px] font-semibold text-slate-300">
                  2. Chế độ Hệ Thống Thuần Tiền (chọn 1)
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {TYCOON_CASHBACK_MODE_OPTIONS.map((modeOpt) => {
                    const active =
                      tycoonCashbackProfile.systemMode === modeOpt.id;
                    return (
                      <button
                        key={modeOpt.id}
                        type="button"
                        onClick={() =>
                          applyTycoonCashbackProfileChange((prev) => ({
                            ...prev,
                            systemMode: modeOpt.id,
                          }))
                        }
                        className={`flex flex-col items-start rounded-xl p-2.5 text-left ring-1 ring-inset transition-all ${
                          active
                            ? 'bg-amber-500/18 text-amber-100 ring-amber-400/60'
                            : 'bg-white/[0.03] text-slate-300 ring-white/[0.08] hover:bg-white/[0.06]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-1.5">
                          <span className="font-bold leading-snug">
                            {modeOpt.label}
                          </span>
                          <span className="shrink-0 rounded bg-black/30 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200">
                            {modeOpt.badge}
                          </span>
                        </div>
                        <span className="mt-1 text-[11px] leading-relaxed opacity-85">
                          {modeOpt.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Mức độ Cẩu Huyết & Drama */}
              <div>
                <div className="mb-1.5 text-[11px] font-semibold text-slate-300">
                  3. Mức độ Cẩu Huyết &amp; Drama
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {TYCOON_CASHBACK_DRAMA_OPTIONS.map((dramaOpt) => {
                    const active =
                      tycoonCashbackProfile.dramaMode === dramaOpt.id;
                    return (
                      <button
                        key={dramaOpt.id}
                        type="button"
                        onClick={() =>
                          applyTycoonCashbackProfileChange((prev) => ({
                            ...prev,
                            dramaMode: dramaOpt.id,
                          }))
                        }
                        className={`flex flex-col items-start rounded-xl p-2.5 text-left ring-1 ring-inset transition-all ${
                          active
                            ? dramaOpt.id === 'heavy_dogblood'
                              ? 'bg-rose-500/18 text-rose-100 ring-rose-400/60'
                              : 'bg-emerald-500/18 text-emerald-100 ring-emerald-400/60'
                            : 'bg-white/[0.03] text-slate-300 ring-white/[0.08] hover:bg-white/[0.06]'
                        }`}
                      >
                        <span className="font-bold leading-snug">
                          {dramaOpt.label}
                        </span>
                        <span className="mt-1 text-[11px] leading-relaxed opacity-85">
                          {dramaOpt.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Built-in Chăn Nuôi Toàn Nhân Loại · Sa Bàn Sáng Thế Setup Form */}
          {genre === 'sandbox_god' && (
            <div className="mt-3 space-y-3 rounded-2xl border border-emerald-400/30 bg-[#081512]/95 p-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-emerald-200">
                    Cấu Hình Sáng Thế Sa Bàn &amp; Trùng Sào Phó Não
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {
                      lorebookEntries.filter(
                        (e) =>
                          e.id.startsWith(SANDBOX_GOD_BUILTIN_ENTRY_PREFIX) &&
                          e.enabled,
                      ).length
                    }
                    /7 mục Lorebook đang bật (Giới hạn 5 Slot Gene · Thang Cấp 1–12)
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setOpenSections((prev) => ({ ...prev, lorebook: true }))
                  }
                  className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-emerald-500/18 px-2.5 text-[11px] font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-400/40 transition-colors hover:bg-emerald-500/28 whitespace-nowrap"
                >
                  <BookMarked className="h-3.5 w-3.5" />
                  <span>Xem Lorebook</span>
                </button>
              </div>

              {/* 3 Starting Stages */}
              <div>
                <div className="mb-1.5 text-[11px] font-semibold text-slate-300">
                  1. Chọn Giai Đoạn Khởi Đầu
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {SANDBOX_GOD_STAGE_PRESETS.map((stage) => {
                    const active = sandboxGodProfile.stageId === stage.id;
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() =>
                          setSandboxGodProfile((prev) => ({
                            ...prev,
                            stageId: stage.id,
                          }))
                        }
                        className={`flex flex-col items-start rounded-xl p-2.5 text-left ring-1 ring-inset transition-all ${
                          active
                            ? 'bg-emerald-500/18 text-emerald-100 ring-emerald-400/60'
                            : 'bg-white/[0.03] text-slate-300 ring-white/[0.08] hover:bg-white/[0.06]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="font-bold">{stage.label}</span>
                          <span className="rounded bg-black/30 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-200">
                            {stage.badge}
                          </span>
                        </div>
                        <span className="mt-1 text-[11px] leading-relaxed opacity-85">
                          {stage.shortDesc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3 Time Acceleration Modes */}
              <div>
                <div className="mb-1.5 text-[11px] font-semibold text-slate-300">
                  2. Chế Độ Gia Tốc Thời Gian Sa Bàn
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {SANDBOX_GOD_TIME_SPEED_OPTIONS.map((opt) => {
                    const active = sandboxGodProfile.timeSpeed === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setSandboxGodProfile((prev) => ({
                            ...prev,
                            timeSpeed: opt.id,
                          }))
                        }
                        className={`flex flex-col items-start rounded-xl p-2.5 text-left ring-1 ring-inset transition-all ${
                          active
                            ? 'bg-cyan-500/18 text-cyan-100 ring-cyan-400/55'
                            : 'bg-white/[0.03] text-slate-300 ring-white/[0.08] hover:bg-white/[0.06]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-1.5">
                          <span className="font-bold">{opt.shortBadge}</span>
                          <span className="text-[10px] opacity-80">
                            {opt.id}
                          </span>
                        </div>
                        <span className="mt-1 text-[11px] leading-snug text-slate-400">
                          {opt.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sandbox Name & Real-life Capital */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                    3. Tên Đại Sa Bàn
                  </label>
                  <input
                    type="text"
                    value={sandboxGodProfile.sandboxName}
                    onChange={(e) =>
                      setSandboxGodProfile((prev) => ({
                        ...prev,
                        sandboxName: e.target.value,
                      }))
                    }
                    placeholder="VD: Đại Sa Bàn Khởi Nguyên"
                    className="min-h-[38px] w-full rounded-xl border border-white/[0.1] bg-[#07110e] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/70 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                    4. Tiền mặt thực tế ban đầu (¥ tệ)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={sandboxGodProfile.startingCashRmb}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      setSandboxGodProfile((prev) => ({
                        ...prev,
                        startingCashRmb: Number.isFinite(val)
                          ? Math.max(0, val)
                          : SANDBOX_GOD_DEFAULT_CASH_RMB,
                      }));
                    }}
                    className="min-h-[38px] w-full rounded-xl border border-white/[0.1] bg-[#07110e] px-3 text-xs text-slate-100 tabular-nums focus:border-emerald-400/70 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                  5. Bất động sản &amp; Tài sản thực tế (Đồng Thành)
                </label>
                <input
                  type="text"
                  value={sandboxGodProfile.realAssetsNote}
                  onChange={(e) =>
                    setSandboxGodProfile((prev) => ({
                      ...prev,
                      realAssetsNote: e.target.value,
                    }))
                  }
                  placeholder={SANDBOX_GOD_DEFAULT_ASSETS_NOTE}
                  className="min-h-[38px] w-full rounded-xl border border-white/[0.1] bg-[#07110e] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/70 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Built-in Ngự Thú Sư · Ngự Thú Đại Lục Setup Form */}
          {genre === 'beast_tamer' && (
            <div className="mt-3 space-y-3 rounded-2xl border border-cyan-400/30 bg-[#07121a]/95 p-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-cyan-200">
                    Cấu Hình Ngự Thú Đại Lục &amp; Hệ Thống Minh Kính
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {
                      lorebookEntries.filter(
                        (e) =>
                          e.id.startsWith(BEAST_TAMER_BUILTIN_ENTRY_PREFIX) &&
                          e.enabled,
                      ).length
                    }
                    /{BEAST_TAMER_BUILTIN_LOREBOOK_META.entryCount} mục Lorebook đang bật (Kỷ Nguyên Sinh Tồn · Năm 30001)
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setBeastTamerProfile((prev) => rollBeastTamerProfile(prev))
                    }
                    className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-amber-500/20 px-2.5 text-[11px] font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/45 transition-colors hover:bg-amber-500/30 whitespace-nowrap"
                  >
                    <Dices className="h-3.5 w-3.5" />
                    <span>Roll ngẫu nhiên</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenSections((prev) => ({ ...prev, lorebook: true }))
                    }
                    className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-cyan-500/18 px-2.5 text-[11px] font-semibold text-cyan-100 ring-1 ring-inset ring-cyan-400/40 transition-colors hover:bg-cyan-500/28 whitespace-nowrap"
                  >
                    <BookMarked className="h-3.5 w-3.5" />
                    <span>Xem Lorebook</span>
                  </button>
                </div>
              </div>

              {/* 1. Body Role (Tamer vs Beast) */}
              <div>
                <div className="mb-1.5 text-[11px] font-semibold text-slate-300">
                  1. Chọn Vai Trò Thể Xác
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {BEAST_TAMER_ROLE_OPTIONS.map((opt) => {
                    const active = beastTamerProfile.tamerRole === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setBeastTamerProfile((prev) => {
                            const nextProf =
                              opt.id === 'beast'
                                ? BEAST_TAMER_BEAST_IDENTITIES.includes(prev.profession)
                                  ? prev.profession
                                  : BEAST_TAMER_BEAST_IDENTITIES[0]
                                : BEAST_TAMER_HUMAN_PROFESSIONS.includes(prev.profession)
                                  ? prev.profession
                                  : BEAST_TAMER_HUMAN_PROFESSIONS[0];
                            const nextTalent =
                              opt.id === 'beast'
                                ? prev.talent.startsWith('Tự Thân Minh Giám')
                                  ? prev.talent
                                  : `Tự Thân Minh Giám · ${BEAST_TAMER_TALENTS[0]}`
                                : prev.talent.replace(/^Tự Thân Minh Giám\s*·\s*/i, '') ||
                                  BEAST_TAMER_TALENTS[0];
                            return {
                              ...prev,
                              tamerRole: opt.id,
                              profession: nextProf,
                              talent: nextTalent,
                            };
                          })
                        }
                        className={`flex flex-col items-start rounded-xl p-2.5 text-left ring-1 ring-inset transition-all ${
                          active
                            ? opt.id === 'beast'
                              ? 'bg-fuchsia-500/18 text-fuchsia-100 ring-fuchsia-400/60'
                              : 'bg-cyan-500/18 text-cyan-100 ring-cyan-400/60'
                            : 'bg-white/[0.03] text-slate-300 ring-white/[0.08] hover:bg-white/[0.06]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="font-bold">{opt.label}</span>
                          <span className="rounded bg-black/30 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-200">
                            {opt.badge}
                          </span>
                        </div>
                        <span className="mt-1 text-[11px] leading-relaxed opacity-85">
                          {opt.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Extra Contract Status when playing Beast role */}
              {beastTamerProfile.tamerRole === 'beast' && (
                <div className="rounded-xl border border-fuchsia-400/25 bg-fuchsia-500/[0.07] p-2.5 space-y-2">
                  <div className="text-[11px] font-semibold text-fuchsia-200">
                    Trạng Thái Khế Ước Bản Thể Dị Thú
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() =>
                        setBeastTamerProfile((prev) => ({
                          ...prev,
                          beastContractStatus: 'wild',
                        }))
                      }
                      className={`rounded-lg px-2.5 py-2 text-left text-[11px] ring-1 ring-inset transition-all ${
                        beastTamerProfile.beastContractStatus === 'wild'
                          ? 'bg-fuchsia-500/25 font-bold text-white ring-fuchsia-400/60'
                          : 'bg-black/25 text-slate-300 ring-white/[0.08] hover:bg-white/[0.05]'
                      }`}
                    >
                      Hoang Dã tự do (Tự săn mồi tiến hóa)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setBeastTamerProfile((prev) => ({
                          ...prev,
                          beastContractStatus: 'contracted',
                        }))
                      }
                      className={`rounded-lg px-2.5 py-2 text-left text-[11px] ring-1 ring-inset transition-all ${
                        beastTamerProfile.beastContractStatus === 'contracted'
                          ? 'bg-fuchsia-500/25 font-bold text-white ring-fuchsia-400/60'
                          : 'bg-black/25 text-slate-300 ring-white/[0.08] hover:bg-white/[0.05]'
                      }`}
                    >
                      Đã ký khế ước (Có Chủ nhân)
                    </button>
                  </div>

                  {beastTamerProfile.beastContractStatus === 'contracted' && (
                    <div>
                      <label className="mb-1 block text-[11px] text-fuchsia-200/90">
                        Tên Chủ Nhân Khế Ước (tùy chọn)
                      </label>
                      <input
                        type="text"
                        value={beastTamerProfile.masterName || ''}
                        onChange={(e) =>
                          setBeastTamerProfile((prev) => ({
                            ...prev,
                            masterName: e.target.value,
                          }))
                        }
                        placeholder="VD: Tiểu thư nhà Von Draco / Học viên Tinh Thần..."
                        className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#09121a] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-fuchsia-400/70 focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* 2. Landing Location */}
              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-slate-300">
                  2. Địa Điểm Đổ Bộ Khởi Đầu
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {BEAST_TAMER_LOCATION_GROUPS.map((grp) => {
                    const active = beastTamerProfile.locationZone === grp.zone;
                    return (
                      <button
                        key={grp.zone}
                        type="button"
                        onClick={() =>
                          setBeastTamerProfile((prev) => ({
                            ...prev,
                            locationZone: grp.zone,
                            locationName: grp.locations.includes(prev.locationName)
                              ? prev.locationName
                              : grp.locations[0],
                          }))
                        }
                        className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ring-1 ring-inset transition-all ${
                          active
                            ? 'bg-cyan-500/22 text-cyan-100 ring-cyan-400/55'
                            : 'bg-white/[0.03] text-slate-400 ring-white/[0.08] hover:bg-white/[0.06] hover:text-slate-200'
                        }`}
                      >
                        {grp.zone}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(
                    BEAST_TAMER_LOCATION_GROUPS.find(
                      (g) => g.zone === beastTamerProfile.locationZone,
                    ) || BEAST_TAMER_LOCATION_GROUPS[0]
                  ).locations.map((loc) => {
                    const active = beastTamerProfile.locationName === loc;
                    return (
                      <button
                        key={loc}
                        type="button"
                        onClick={() =>
                          setBeastTamerProfile((prev) => ({
                            ...prev,
                            locationName: loc,
                          }))
                        }
                        className={`rounded-lg px-2.5 py-1.5 text-[11px] ring-1 ring-inset transition-all ${
                          active
                            ? 'bg-emerald-500/20 font-semibold text-emerald-100 ring-emerald-400/50'
                            : 'bg-black/25 text-slate-300 ring-white/[0.08] hover:bg-white/[0.05]'
                        }`}
                      >
                        {loc}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Profession, Element, Talent & Bloodline */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                    3. Thân phận khởi đầu
                  </label>
                  <select
                    value={
                      (beastTamerProfile.tamerRole === 'beast'
                        ? BEAST_TAMER_BEAST_IDENTITIES
                        : BEAST_TAMER_HUMAN_PROFESSIONS
                      ).includes(beastTamerProfile.profession)
                        ? beastTamerProfile.profession
                        : '__custom__'
                    }
                    onChange={(e) => {
                      if (e.target.value !== '__custom__') {
                        setBeastTamerProfile((prev) => ({
                          ...prev,
                          profession: e.target.value,
                        }));
                      }
                    }}
                    className="mb-1.5 min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#081520] px-2.5 text-xs text-slate-100 focus:border-cyan-400/70 focus:outline-none"
                  >
                    {(beastTamerProfile.tamerRole === 'beast'
                      ? BEAST_TAMER_BEAST_IDENTITIES
                      : BEAST_TAMER_HUMAN_PROFESSIONS
                    ).map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                    <option value="__custom__">Tùy chỉnh bên dưới...</option>
                  </select>
                  <input
                    type="text"
                    value={beastTamerProfile.profession}
                    onChange={(e) =>
                      setBeastTamerProfile((prev) => ({
                        ...prev,
                        profession: e.target.value,
                      }))
                    }
                    placeholder="Nhập thân phận khởi đầu..."
                    className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#081520] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/70 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                    4. Hệ Hồn Hỏa / Nguyên Tố (17 Hệ)
                  </label>
                  <select
                    value={beastTamerProfile.spiritAffinity}
                    onChange={(e) =>
                      setBeastTamerProfile((prev) => ({
                        ...prev,
                        spiritAffinity: e.target.value,
                      }))
                    }
                    className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#081520] px-2.5 text-xs text-slate-100 focus:border-cyan-400/70 focus:outline-none"
                  >
                    {BEAST_TAMER_ELEMENTS.map((el) => (
                      <option key={el} value={el}>
                        Hệ {el}
                      </option>
                    ))}
                  </select>

                  <label className="mb-1 mt-2 block text-[11px] font-semibold text-slate-300">
                    5. Huyết mạch mẫu nhanh (Cổ Long / Phượng Hoàng / Sói...)
                  </label>
                  <select
                    value={
                      BEAST_TAMER_BLOODLINES.some(
                        (b) => b.bloodline === beastTamerProfile.bloodline,
                      )
                        ? beastTamerProfile.bloodline
                        : '__custom__'
                    }
                    onChange={(e) => {
                      const found = BEAST_TAMER_BLOODLINES.find(
                        (b) => b.bloodline === e.target.value,
                      );
                      if (found) {
                        setBeastTamerProfile((prev) => ({
                          ...prev,
                          bloodline: found.bloodline,
                          starterPetSpecies: found.species,
                          starterPetName: found.defaultPetName,
                        }));
                      }
                    }}
                    className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#081520] px-2.5 text-xs text-slate-100 focus:border-cyan-400/70 focus:outline-none"
                  >
                    {BEAST_TAMER_BLOODLINES.map((b) => (
                      <option key={b.bloodline} value={b.bloodline}>
                        {b.species} · {b.bloodline}
                      </option>
                    ))}
                    <option value="__custom__">Huyết mạch tùy chỉnh...</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                  6. Thiên Phú Linh Hồn
                </label>
                <input
                  type="text"
                  value={beastTamerProfile.talent}
                  onChange={(e) =>
                    setBeastTamerProfile((prev) => ({
                      ...prev,
                      talent: e.target.value,
                    }))
                  }
                  placeholder="VD: Lò Ấp Linh Hồn / Bàn Tay Thân Thiện..."
                  className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#081520] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/70 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {beastTamerProfile.tamerRole === 'tamer' && (
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                      Tên Sủng thú khởi đầu
                    </label>
                    <input
                      type="text"
                      value={beastTamerProfile.starterPetName || ''}
                      onChange={(e) =>
                        setBeastTamerProfile((prev) => ({
                          ...prev,
                          starterPetName: e.target.value,
                        }))
                      }
                      placeholder="VD: Thanh Lân"
                      className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#081520] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/70 focus:outline-none"
                    />
                  </div>
                )}

                <div
                  className={
                    beastTamerProfile.tamerRole === 'beast'
                      ? 'sm:col-span-2'
                      : ''
                  }
                >
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                    {beastTamerProfile.tamerRole === 'beast'
                      ? 'Chủng tộc Dị Thú Bản Thể'
                      : 'Chủng tộc Sủng thú'}
                  </label>
                  <input
                    type="text"
                    value={beastTamerProfile.starterPetSpecies || ''}
                    onChange={(e) =>
                      setBeastTamerProfile((prev) => ({
                        ...prev,
                        starterPetSpecies: e.target.value,
                      }))
                    }
                    placeholder="VD: Thủy Long Ấu Thú"
                    className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#081520] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/70 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                    Huyết mạch chi tiết
                  </label>
                  <input
                    type="text"
                    value={beastTamerProfile.bloodline}
                    onChange={(e) =>
                      setBeastTamerProfile((prev) => ({
                        ...prev,
                        bloodline: e.target.value,
                      }))
                    }
                    placeholder="VD: Cổ Long Tàn Huyết"
                    className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#081520] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/70 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Built-in Trình Mô Phỏng Thế Giới Thực (Real World Sim) Setup Panel */}
          {genre === 'real_world_sim' && (
            <div className="mt-3 space-y-4 rounded-2xl border border-sky-400/25 bg-sky-950/20 p-3.5 sm:p-4">
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-200">
                    <span>🌐 Cấu Hình Trình Mô Phỏng Thế Giới Thực</span>
                    <span className="rounded-md border border-sky-400/30 bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-sky-200">
                      {
                        lorebookEntries.filter((e) =>
                          e.id.startsWith(REAL_WORLD_SIM_BUILTIN_ENTRY_PREFIX),
                        ).length
                      }
                      /{REAL_WORLD_SIM_BUILTIN_LOREBOOK_META.totalEntries} mục Từ điển Đời Thật
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Chọn 1 trong 9 gói văn phong tự sự, bối cảnh địa điểm &amp; niên đại thực tế, Bảng Màu Tâm Lý 3 tầng và quy tắc ranh giới hiện thực.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setOpenSections((prev) => ({ ...prev, lorebook: true }))
                  }
                  className="inline-flex min-h-[32px] items-center gap-1.5 rounded-xl border border-sky-400/30 bg-sky-500/15 px-2.5 text-[11px] font-semibold text-sky-100 hover:bg-sky-500/25"
                >
                  <BookMarked className="h-3.5 w-3.5" />
                  Xem 9 mục Lorebook
                </button>
              </div>

              {/* 1. Gói Văn Phong Tự Sự (9 phong cách chuẩn) */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-sky-200">
                    1. Gói Văn Phong Tự Sự (Chọn 1 trong 9)
                  </label>
                  <span className="text-[11px] text-sky-300">
                    Đang chọn:{' '}
                    {
                      getRealWorldSimWritingStylePreset(
                        realWorldSimProfile.writingStyle,
                      ).label
                    }
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                  {REAL_WORLD_SIM_WRITING_STYLES.map((style) => {
                    const active = realWorldSimProfile.writingStyle === style.id;
                    return (
                      <button
                        key={style.id}
                        type="button"
                        onClick={() =>
                          setRealWorldSimProfile((prev) => ({
                            ...prev,
                            writingStyle: style.id,
                          }))
                        }
                        className={`rounded-xl border px-2.5 py-2 text-left transition ${
                          active
                            ? 'border-sky-400/70 bg-sky-500/20 text-white'
                            : 'border-white/[0.08] bg-[#0a131f] text-slate-300 hover:border-white/20'
                        }`}
                      >
                        <div className="text-xs font-bold leading-snug">
                          {style.label}
                        </div>
                        <div className="mt-0.5 text-[10px] leading-snug text-slate-400">
                          {style.shortDesc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Bối cảnh Niên đại & Địa điểm thực tế */}
              <div className="space-y-2.5 border-t border-white/[0.08] pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-sky-200">
                    2. Bối Cảnh Niên Đại, Địa Điểm &amp; Cuộc Sống
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {REAL_WORLD_SIM_LOCATION_PRESETS.map((loc) => {
                      const active =
                        realWorldSimProfile.city === loc.city &&
                        realWorldSimProfile.country === loc.country;
                      return (
                        <button
                          key={`${loc.country}_${loc.city}`}
                          type="button"
                          onClick={() =>
                            setRealWorldSimProfile((prev) => ({
                              ...prev,
                              country: loc.country,
                              city: loc.city,
                              district: loc.district,
                              currencyUnit: loc.currencyUnit,
                            }))
                          }
                          className={`rounded-lg border px-2 py-0.5 text-[10px] font-semibold transition ${
                            active
                              ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-100'
                              : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {loc.city}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                      Quốc gia
                    </label>
                    <input
                      type="text"
                      value={realWorldSimProfile.country}
                      onChange={(e) => {
                        const country = e.target.value;
                        setRealWorldSimProfile((prev) => ({
                          ...prev,
                          country,
                          currencyUnit: inferRealWorldSimCurrencyUnit(
                            country,
                            prev.city,
                          ),
                        }));
                      }}
                      placeholder="VD: Việt Nam, Hàn Quốc..."
                      className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#09121e] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/70 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                      Thành phố
                    </label>
                    <input
                      type="text"
                      value={realWorldSimProfile.city}
                      onChange={(e) => {
                        const city = e.target.value;
                        setRealWorldSimProfile((prev) => ({
                          ...prev,
                          city,
                          currencyUnit: inferRealWorldSimCurrencyUnit(
                            prev.country,
                            city,
                          ),
                        }));
                      }}
                      placeholder="VD: TP. Hồ Chí Minh, Seoul..."
                      className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#09121e] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/70 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                      Quận / Khu vực
                    </label>
                    <input
                      type="text"
                      value={realWorldSimProfile.district || ''}
                      onChange={(e) =>
                        setRealWorldSimProfile((prev) => ({
                          ...prev,
                          district: e.target.value,
                        }))
                      }
                      placeholder="VD: Quận Bình Thạnh, Mapo-gu..."
                      className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#09121e] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/70 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                      Niên đại (Năm)
                    </label>
                    <input
                      type="number"
                      min={1900}
                      max={2150}
                      value={realWorldSimProfile.eraYear}
                      onChange={(e) => {
                        const y = Number(e.target.value) || 2026;
                        setRealWorldSimProfile((prev) => ({
                          ...prev,
                          eraYear: y,
                        }));
                        setClockYear(y);
                      }}
                      placeholder="2026"
                      className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#09121e] px-3 text-xs tabular-nums text-slate-100 focus:border-sky-400/70 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                      Tình trạng cuộc sống
                    </label>
                    <select
                      value={realWorldSimProfile.lifeStatus}
                      onChange={(e) => {
                        const nextStatus = e.target.value;
                        const opt = REAL_WORLD_SIM_LIFE_STATUS_OPTIONS.find(
                          (o) => o.label === nextStatus,
                        );
                        setRealWorldSimProfile((prev) => ({
                          ...prev,
                          lifeStatus: nextStatus,
                          profession: opt ? opt.defaultProfession : prev.profession,
                          housing: opt ? opt.defaultHousing : prev.housing,
                        }));
                      }}
                      className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#09121e] px-3 text-xs text-slate-100 focus:border-sky-400/70 focus:outline-none"
                    >
                      {REAL_WORLD_SIM_LIFE_STATUS_OPTIONS.map((opt) => (
                        <option key={opt.label} value={opt.label}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                      Nghề nghiệp / Vai trò cụ thể
                    </label>
                    <input
                      type="text"
                      value={realWorldSimProfile.profession}
                      onChange={(e) =>
                        setRealWorldSimProfile((prev) => ({
                          ...prev,
                          profession: e.target.value,
                        }))
                      }
                      placeholder="VD: Chuyên viên sản phẩm, Sinh viên năm 3, Freelancer..."
                      className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#09121e] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/70 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                    Khung cảnh mở đầu
                  </label>
                  <textarea
                    rows={2}
                    value={realWorldSimProfile.openingScene || ''}
                    onChange={(e) =>
                      setRealWorldSimProfile((prev) => ({
                        ...prev,
                        openingScene: e.target.value,
                      }))
                    }
                    placeholder="VD: Sáng thứ Hai trong căn hộ thuê nhỏ, ly cà phê pha vội và thông báo lịch họp đầu tuần..."
                    className="w-full rounded-xl border border-white/[0.1] bg-[#09121e] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/70 focus:outline-none"
                  />
                </div>
              </div>

              {/* 3. Bảng Màu Tâm Lý Nhân Vật Chính & Quy tắc Ranh giới */}
              <div className="space-y-2.5 border-t border-white/[0.08] pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-indigo-200">
                    3. Bảng Màu Tâm Lý Nhân Vật Chính (3 Tầng)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setRealWorldSimProfile((prev) => ({
                        ...prev,
                        palette: rollRealWorldSimContradictionPalette(
                          prev.palette.mainColor,
                        ),
                      }))
                    }
                    className="inline-flex min-h-[30px] items-center gap-1.5 rounded-xl border border-indigo-400/40 bg-indigo-500/20 px-2.5 text-[11px] font-semibold text-indigo-100 hover:bg-indigo-500/30"
                  >
                    <Dices className="h-3.5 w-3.5" />
                    Random có mâu thuẫn nội tại
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-sky-300">
                      Màu chính (Thường ngày)
                    </label>
                    <input
                      type="text"
                      value={realWorldSimProfile.palette.mainColor}
                      onChange={(e) =>
                        setRealWorldSimProfile((prev) => ({
                          ...prev,
                          palette: { ...prev.palette, mainColor: e.target.value },
                        }))
                      }
                      placeholder="VD: Trầm tĩnh · Lịch thiệp"
                      className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#09121e] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-indigo-400/70 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-violet-300">
                      Màu phụ (Ẩn giấu)
                    </label>
                    <input
                      type="text"
                      value={realWorldSimProfile.palette.subColor}
                      onChange={(e) =>
                        setRealWorldSimProfile((prev) => ({
                          ...prev,
                          palette: { ...prev.palette, subColor: e.target.value },
                        }))
                      }
                      placeholder="VD: Đa nghi phòng vệ"
                      className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#09121e] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-indigo-400/70 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-rose-300">
                      Màu bóng tối (Dưới áp lực cực độ)
                    </label>
                    <input
                      type="text"
                      value={realWorldSimProfile.palette.shadowColor}
                      onChange={(e) =>
                        setRealWorldSimProfile((prev) => ({
                          ...prev,
                          palette: {
                            ...prev.palette,
                            shadowColor: e.target.value,
                          },
                        }))
                      }
                      placeholder="VD: Lạnh lùng cắt đứt · Thu thập bằng chứng"
                      className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#09121e] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-indigo-400/70 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-emerald-300">
                      Dục vọng cốt lõi
                    </label>
                    <input
                      type="text"
                      value={realWorldSimProfile.palette.desire}
                      onChange={(e) =>
                        setRealWorldSimProfile((prev) => ({
                          ...prev,
                          palette: { ...prev.palette, desire: e.target.value },
                        }))
                      }
                      placeholder="VD: Làm chủ cuộc đời & được công nhận"
                      className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#09121e] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-indigo-400/70 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-amber-300">
                      Nỗi sợ cốt lõi
                    </label>
                    <input
                      type="text"
                      value={realWorldSimProfile.palette.fear}
                      onChange={(e) =>
                        setRealWorldSimProfile((prev) => ({
                          ...prev,
                          palette: { ...prev.palette, fear: e.target.value },
                        }))
                      }
                      placeholder="VD: Bị phản bội hoặc mất kiểm soát tương lai"
                      className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#09121e] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-indigo-400/70 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* 4. Siêu nhiên / Bàn tay vàng & Công tắc R18 */}
              <div className="grid grid-cols-1 gap-3 border-t border-white/[0.08] pt-3 sm:grid-cols-[1fr_auto] sm:items-end">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-amber-200">
                    Thiết lập Siêu nhiên / Bàn tay vàng (Tùy chọn — Để trống = Thuần hiện thực 100%)
                  </label>
                  <input
                    type="text"
                    value={realWorldSimProfile.worldMod || ''}
                    onChange={(e) =>
                      setRealWorldSimProfile((prev) => ({
                        ...prev,
                        worldMod: e.target.value,
                      }))
                    }
                    placeholder="Để trống để chơi thuần hiện thực 100%, hoặc nhập năng lực đặc biệt (có hiệu lực là có trách nhiệm)..."
                    className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#09121e] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.1] bg-[#09121e] px-3 py-2 sm:min-h-[36px]">
                  <span className="text-xs font-semibold text-slate-200">
                    Chế độ R18
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={realWorldSimProfile.r18Enabled}
                    onClick={() =>
                      setRealWorldSimProfile((prev) => ({
                        ...prev,
                        r18Enabled: !prev.r18Enabled,
                      }))
                    }
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                      realWorldSimProfile.r18Enabled
                        ? 'border-rose-400/60 bg-rose-500/25 text-rose-100'
                        : 'border-white/10 bg-white/[0.05] text-slate-400'
                    }`}
                  >
                    {realWorldSimProfile.r18Enabled ? 'BẬT' : 'TẮT'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Built-in Hoàng Thiên Hậu Thổ · Lục Kỷ Tu Chân (Vũ Trụ Nhĩ Căn) Setup Panel */}
          {genre === 'huang_tian_hou_thu' && (
            <div className="mt-3 rounded-xl border border-amber-400/30 bg-[#17181c]/85 p-3.5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-200">
                    Hoàng Thiên Hậu Thổ · Lục Kỷ Tu Chân (Vũ Trụ Nhĩ Căn)
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Chọn 1 trong 6 bộ tu hành Nhĩ Căn, thiết lập căn cơ & chấp niệm, và chọn phong cách cổ phong cho Thiên Cơ Ngọc Giản.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setOpenSections((prev) => ({ ...prev, lorebook: true }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/20 transition"
                >
                  <BookMarked className="h-3.5 w-3.5" />
                  Xem {HUANG_TIAN_HOU_THU_BUILTIN_LOREBOOK_META.entryCount} mục Thiên Thư (
                  {
                    lorebookEntries.filter((e) =>
                      e.id.startsWith(HUANG_TIAN_HOU_THU_BUILTIN_ENTRY_PREFIX),
                    ).length
                  }
                  )
                </button>
              </div>

              {/* 1. Hệ thống tu hành (6 bộ Nhĩ Căn) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-200/90">
                    1. Hệ Thống Tu Hành (6 Bộ Nhĩ Căn)
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Đang chọn:{' '}
                    <strong className="text-amber-100">
                      {getHuangTianHouThuSystemPreset(huangTianHouThuProfile.systemId).name}
                    </strong>
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {HUANG_TIAN_HOU_THU_SYSTEMS.map((sys) => {
                    const active = huangTianHouThuProfile.systemId === sys.id;
                    return (
                      <button
                        key={sys.id}
                        type="button"
                        onClick={() => {
                          setHuangTianHouThuProfile((prev) => ({
                            ...prev,
                            systemId: sys.id,
                            systemName: sys.name,
                          }));
                          setEraLabel(sys.defaultTime);
                        }}
                        className={`rounded-xl border p-2.5 text-left transition ${
                          active
                            ? 'border-amber-300/70 bg-amber-500/15 text-amber-50 shadow-sm'
                            : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-amber-300/35'
                        }`}
                      >
                        <div className="text-xs font-bold">{sys.name}</div>
                        <div className="mt-0.5 text-[10px] text-slate-400 line-clamp-2">
                          {sys.tagline}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <div className="rounded-lg border border-white/10 bg-black/25 px-3 py-2 text-[11px] text-slate-300">
                  <span className="font-semibold text-amber-200">Thang cảnh giới: </span>
                  {getHuangTianHouThuSystemPreset(huangTianHouThuProfile.systemId).realmLadder}
                </div>
              </div>

              {/* 2. Xuất thân & Căn cơ */}
              <div className="space-y-2.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-200/90">
                  2. Xuất Thân, Căn Cơ & Chấp Niệm Cốt Lõi
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  <label className="space-y-1">
                    <span className="block text-[11px] text-slate-400">Đạo hiệu / Họ tên</span>
                    <input
                      type="text"
                      value={huangTianHouThuProfile.name}
                      onChange={(e) => {
                        const val = e.target.value;
                        setHuangTianHouThuProfile((prev) => ({ ...prev, name: val }));
                        setMcName(val);
                      }}
                      placeholder="VD: Hứa Thanh Huyền"
                      className="w-full rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/50 focus:outline-none"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="block text-[11px] text-slate-400">Giới tính</span>
                    <select
                      value={huangTianHouThuProfile.gender}
                      onChange={(e) => {
                        const val = e.target.value;
                        setHuangTianHouThuProfile((prev) => ({ ...prev, gender: val }));
                        setMcGender(val);
                      }}
                      className="w-full rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100 focus:border-amber-400/50 focus:outline-none"
                    >
                      <option value="Nam">Nam</option>
                      <option value="Nữ">Nữ</option>
                      <option value="Khác">Khác</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="block text-[11px] text-slate-400">Chủng tộc</span>
                    <select
                      value={
                        HUANG_TIAN_HOU_THU_RACES.includes(huangTianHouThuProfile.race)
                          ? huangTianHouThuProfile.race
                          : 'Nhân tộc'
                      }
                      onChange={(e) =>
                        setHuangTianHouThuProfile((prev) => ({
                          ...prev,
                          race: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100 focus:border-amber-400/50 focus:outline-none"
                    >
                      {HUANG_TIAN_HOU_THU_RACES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="block text-[11px] text-slate-400">Xuất thân</span>
                    <select
                      value={
                        HUANG_TIAN_HOU_THU_ORIGINS.includes(huangTianHouThuProfile.origin)
                          ? huangTianHouThuProfile.origin
                          : 'Tán tu'
                      }
                      onChange={(e) =>
                        setHuangTianHouThuProfile((prev) => ({
                          ...prev,
                          origin: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100 focus:border-amber-400/50 focus:outline-none"
                    >
                      {HUANG_TIAN_HOU_THU_ORIGINS.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <label className="space-y-1">
                    <span className="block text-[11px] text-slate-400">Căn cơ ban đầu</span>
                    <input
                      type="text"
                      value={huangTianHouThuProfile.foundation}
                      onChange={(e) =>
                        setHuangTianHouThuProfile((prev) => ({
                          ...prev,
                          foundation: e.target.value,
                        }))
                      }
                      placeholder="VD: Phàm cốt kiên nghị, từng nếm dị chất mà chưa tuyệt mạch"
                      className="w-full rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/50 focus:outline-none"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="block text-[11px] text-slate-400">Chấp niệm cốt lõi</span>
                    <input
                      type="text"
                      value={huangTianHouThuProfile.obsession}
                      onChange={(e) =>
                        setHuangTianHouThuProfile((prev) => ({
                          ...prev,
                          obsession: e.target.value,
                        }))
                      }
                      placeholder="VD: Sống sót giữa thiên địa tàn khốc, tự tay nắm vận mệnh mình"
                      className="w-full rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/50 focus:outline-none"
                    />
                  </label>
                </div>
              </div>

              {/* 3. Chủ đề giao diện cổ phong (5 styles) */}
              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-200/90">
                  3. Chủ Đề Giao Diện Cổ Phong (5 Phong Cách)
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
                  {HUANG_TIAN_HOU_THU_THEMES.map((t) => {
                    const active = huangTianHouThuProfile.theme === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() =>
                          setHuangTianHouThuProfile((prev) => ({
                            ...prev,
                            theme: t.id,
                          }))
                        }
                        className={`flex flex-col gap-1 rounded-xl border p-2 text-left transition ${
                          active
                            ? 'border-amber-300/75 bg-amber-500/15 text-amber-50'
                            : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-amber-300/35'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span
                            className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/25"
                            style={{ backgroundColor: t.swatchBg }}
                          />
                          <span
                            className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/25"
                            style={{ backgroundColor: t.swatchAccent }}
                          />
                          <span className="truncate text-[11px] font-bold">{t.name}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 line-clamp-1">
                          {t.subtitle}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Built-in EIDOLON: Royal Road · Thế Giới Thực & VRMMO (2-Layer Setup Panel) */}
          {genre === 'eidolon_vrmmo' && (() => {
            const isSixMonths = eidolonVrmmoProfile.startTimeline === 'six_months';
            const startLevel = isSixMonths
              ? clampEidolonStartingLevel(eidolonVrmmoProfile.startingLevel, 'six_months')
              : 1;
            const currentTierLabel = resolveEidolonClassTierForLevel(startLevel);
            const activeClass = getEidolonClassById(eidolonVrmmoProfile.starterClassId);
            const activeHiddenClass = isSixMonths
              ? getEidolonHiddenClassById(eidolonVrmmoProfile.selectedHiddenClassId)
              : undefined;
            const activeRegion = getEidolonRegionById(eidolonVrmmoProfile.starterRegionId);
            const directRegionStart = isSixMonths && startLevel >= 10;
            const classesInTab = EIDOLON_52_CLASSES.filter(
              (c) => c.category === eidolonClassTab,
            );
            const hiddenQuery = eidolonHiddenSearch.trim().toLowerCase();
            const filteredHiddenClasses = hiddenQuery
              ? EIDOLON_36_HIDDEN_CLASSES.filter(
                  (hc) =>
                    hc.name.toLowerCase().includes(hiddenQuery) ||
                    hc.baseOrigin.toLowerCase().includes(hiddenQuery) ||
                    hc.ability.toLowerCase().includes(hiddenQuery) ||
                    String(hc.number) === hiddenQuery,
                )
              : EIDOLON_36_HIDDEN_CLASSES;
            const resolvedClassTitle = activeHiddenClass
              ? resolveTierNameFromEvolutionPath(
                  activeHiddenClass.evolutionPath,
                  startLevel,
                ) || activeHiddenClass.name
              : resolveTierNameFromEvolutionPath(
                  activeClass.evolutionPath,
                  startLevel,
                ) || activeClass.name;

            const handleRollRandomClass = () => {
              if (isSixMonths && eidolonClassTab === 'Nghề Ẩn') {
                const pick =
                  EIDOLON_36_HIDDEN_CLASSES[
                    Math.floor(Math.random() * EIDOLON_36_HIDDEN_CLASSES.length)
                  ];
                if (!pick) return;
                setEidolonVrmmoProfile((prev) => ({
                  ...prev,
                  selectedHiddenClassId: pick.id,
                  selectedHiddenClassName: pick.name,
                  starterClassCategory: pick.category,
                }));
                onNotify(`Ngẫu nhiên trúng Nghề Ẩn #${pick.number}: ${pick.name}`, 'info');
                return;
              }
              const pick =
                EIDOLON_52_CLASSES[
                  Math.floor(Math.random() * EIDOLON_52_CLASSES.length)
                ];
              if (!pick) return;
              setEidolonClassTab(pick.category);
              setEidolonVrmmoProfile((prev) => ({
                ...prev,
                starterClassId: pick.id,
                starterClassName: pick.name,
                starterClassCategory: pick.category,
                selectedHiddenClassId: '',
                selectedHiddenClassName: '',
              }));
              onNotify(`Ngẫu nhiên trúng nghề: ${pick.name} (${pick.category})`, 'info');
            };

            const handleImportInheritedSaveFile = async (
              e: React.ChangeEvent<HTMLInputElement>,
            ) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (!file) return;
              try {
                const rawText = await file.text();
                const extracted = extractInheritedHistoryFromSaveJson(rawText, file.name);
                if (!extracted.ok) {
                  onNotify(
                    extracted.error || 'Không trích xuất được lịch sử từ file save JSON.',
                    'err',
                  );
                  return;
                }
                const data = extracted.data;
                if (!data.summaryText) {
                  onNotify('File save JSON không có dữ liệu lịch sử để kế thừa.', 'err');
                  return;
                }
                const hints = data.mcHints;
                if (hints?.name && !mcName.trim()) {
                  setMcName(hints.name);
                }
                if (hints?.gender && !mcGender.trim()) {
                  setMcGender(hints.gender);
                }
                if (hints?.age && !mcAge.trim()) {
                  setMcAge(hints.age);
                }
                setEidolonVrmmoProfile((prev) => ({
                  ...prev,
                  inheritedSaveSummary: data.summaryText,
                  inheritedSaveSourceName: data.sourceName,
                  inheritedSaveRelations: data.relations,
                  ign:
                    prev.ign === DEFAULT_EIDOLON_VRMMO_PROFILE.ign && hints?.ign
                      ? hints.ign
                      : prev.ign,
                  realCountry:
                    prev.realCountry === DEFAULT_EIDOLON_VRMMO_PROFILE.realCountry &&
                    hints?.realCountry
                      ? hints.realCountry
                      : prev.realCountry,
                  realCity:
                    prev.realCity === DEFAULT_EIDOLON_VRMMO_PROFILE.realCity &&
                    hints?.realCity
                      ? hints.realCity
                      : prev.realCity,
                  realProfession:
                    prev.realProfession === DEFAULT_EIDOLON_VRMMO_PROFILE.realProfession &&
                    hints?.realProfession
                      ? hints.realProfession
                      : prev.realProfession,
                  startingCash:
                    prev.startingCash === DEFAULT_EIDOLON_VRMMO_PROFILE.startingCash &&
                    hints?.startingCash
                      ? hints.startingCash
                      : prev.startingCash,
                  inGameGender: hints?.inGameGender || prev.inGameGender,
                  inGameAppearance:
                    prev.inGameAppearance ===
                      DEFAULT_EIDOLON_VRMMO_PROFILE.inGameAppearance &&
                    hints?.inGameAppearance
                      ? hints.inGameAppearance
                      : prev.inGameAppearance,
                }));
                onNotify(
                  `Đã kế thừa lịch sử từ "${data.sourceName}" (${data.turnCount} trang, ${data.relations.length} nhân vật chính).`,
                  'info',
                );
              } catch {
                onNotify('Không thể đọc file save JSON đã chọn.', 'err');
              }
            };

            return (
              <div className="mt-3 rounded-xl border border-sky-400/30 bg-[#0d1422]/90 p-3.5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-sky-200">
                      EIDOLON: Royal Road · Thiết Lập 2 Tầng (Đời Thực 2026 ↔ Lục Địa Versailles)
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      AI Versailles · 100% giác quan chân thực · 1 giờ thực = 3 giờ game · Chết khóa acc 24h · 52 Nghề chuẩn 4 bậc & 36 Nghề ẩn gốc.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenSections((prev) => ({ ...prev, lorebook: true }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/35 bg-sky-500/10 px-2.5 py-1 text-[11px] font-semibold text-sky-200 hover:bg-sky-500/20 transition"
                  >
                    <BookMarked className="h-3.5 w-3.5" />
                    Xem {EIDOLON_VRMMO_BUILTIN_LOREBOOK_META.entryCount} mục Từ Điển (
                    {
                      lorebookEntries.filter((e) =>
                        e.id.startsWith(EIDOLON_VRMMO_BUILTIN_ID_PREFIX),
                      ).length
                    }
                    )
                  </button>
                </div>

                {/* MỐC THỜI GIAN KHỞI ĐẦU: NGÀY 1 vs +6 THÁNG */}
                <div className="rounded-xl border border-indigo-400/25 bg-indigo-950/20 p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-200">
                      <CalendarClock className="h-3.5 w-3.5" />
                      Mốc Thời Gian Khởi Đầu Server
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {isSixMonths
                        ? 'Đã mở khóa: Tự chọn Lv · Chọn thẳng 36 Nghề Ẩn · Chọn thẳng Lãnh địa'
                        : 'Mặc định: Tân thủ Lv.1 · Làng Tân Thủ #0001–#1000'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEidolonVrmmoProfile((prev) => ({
                          ...prev,
                          startTimeline: 'day_1',
                          startingLevel: 1,
                          selectedHiddenClassId: '',
                          selectedHiddenClassName: '',
                          guildName: '',
                          guildScale: '',
                        }));
                        if (eidolonClassTab === 'Nghề Ẩn') {
                          setEidolonClassTab('Chiến Đấu');
                        }
                      }}
                      className={`rounded-xl border p-2.5 text-left transition ${
                        !isSixMonths
                          ? 'border-sky-300/75 bg-sky-500/15 text-sky-50'
                          : 'border-white/10 bg-black/25 text-slate-300 hover:border-sky-400/35'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold">Mở Server (Ngày 1)</span>
                        <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold">
                          Mặc định · Lv.1
                        </span>
                      </div>
                      <p className="mt-1 text-[10.5px] leading-relaxed text-slate-400">
                        Khởi đầu đúng ngày khai mở Royal Road (15/06/2026) tại Làng Tân Thủ #0001–#1000, tự cày từ Lv.1 và săn kỳ ngộ mở 36 Nghề Ẩn.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEidolonVrmmoProfile((prev) => ({
                          ...prev,
                          startTimeline: 'six_months',
                          startingLevel:
                            prev.startingLevel && prev.startingLevel >= 20
                              ? prev.startingLevel
                              : 35,
                        }));
                      }}
                      className={`rounded-xl border p-2.5 text-left transition ${
                        isSixMonths
                          ? 'border-violet-300/80 bg-violet-500/20 text-violet-50'
                          : 'border-white/10 bg-black/25 text-slate-300 hover:border-violet-400/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-bold">
                          <Sparkles className="h-3.5 w-3.5 text-violet-300" />
                          +6 Tháng Sau Mở Server
                        </span>
                        <span className="rounded bg-violet-500/30 px-1.5 py-0.5 text-[10px] font-semibold text-violet-100">
                          Thánh Chiến · Tự chọn Lv
                        </span>
                      </div>
                      <p className="mt-1 text-[10.5px] leading-relaxed text-slate-300/90">
                        Thời kỳ Thánh Chiến (12/2026): Công hội vài nghìn người, Tập đoàn giải trí mở sân khấu giao lưu fan. Tự chọn Lv, 1 trong 36 Nghề Ẩn & Lãnh địa xuất phát.
                      </p>
                    </button>
                  </div>
                </div>

                {/* KẾ THỪA LỊCH SỬ TỪ FILE SAVE CŨ (TẠO LẠI / CHUYỂN CHẾ ĐỘ) */}
                <div className="rounded-xl border border-amber-400/25 bg-amber-950/15 p-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-200">
                        <ScrollText className="h-3.5 w-3.5" />
                        Kế Thừa Lịch Sử Từ File Save Cũ (Tùy chọn)
                      </span>
                      <p className="mt-0.5 text-[10.5px] text-slate-400">
                        Tải file save JSON cũ để rút gọn mốc sự kiện, nhân vật & bối cảnh hiện tại sang mốc mới (tự bỏ ảnh base64/log thừa).
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input
                        ref={eidolonInheritSaveInputRef}
                        type="file"
                        accept=".json,application/json"
                        onChange={handleImportInheritedSaveFile}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => eidolonInheritSaveInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/45 bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-amber-100 hover:bg-amber-500/25 transition"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        Nạp File Save JSON (.json)
                      </button>
                      {eidolonVrmmoProfile.inheritedSaveSummary && (
                        <button
                          type="button"
                          onClick={() =>
                            setEidolonVrmmoProfile((prev) => ({
                              ...prev,
                              inheritedSaveSummary: '',
                              inheritedSaveSourceName: '',
                              inheritedSaveRelations: [],
                            }))
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-400/35 bg-rose-500/10 px-2 py-1.5 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/20 transition"
                          title="Xóa lịch sử kế thừa"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Xóa
                        </button>
                      )}
                    </div>
                  </div>

                  {eidolonVrmmoProfile.inheritedSaveSummary && (
                    <div className="space-y-1.5 pt-1">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-amber-100/90">
                        <span>
                          Nguồn:{' '}
                          <strong>
                            {eidolonVrmmoProfile.inheritedSaveSourceName || 'File save cũ'}
                          </strong>
                          {eidolonVrmmoProfile.inheritedSaveRelations &&
                          eidolonVrmmoProfile.inheritedSaveRelations.length > 0
                            ? ` · ${eidolonVrmmoProfile.inheritedSaveRelations.length} mối quan hệ cốt lõi`
                            : ''}
                        </span>
                        <span className="text-slate-400">
                          Sẽ ghim vào Ký ức & Prompt khởi đầu
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        value={eidolonVrmmoProfile.inheritedSaveSummary}
                        onChange={(e) =>
                          setEidolonVrmmoProfile((prev) => ({
                            ...prev,
                            inheritedSaveSummary: e.target.value,
                          }))
                        }
                        className="w-full rounded-lg border border-amber-300/25 bg-black/40 px-2.5 py-1.5 text-[11px] leading-relaxed text-slate-200 focus:border-amber-300/60 focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                {/* TẦNG 1: HỒ SƠ ĐỜI THỰC (2026) */}
                <div className="rounded-xl border border-emerald-400/20 bg-emerald-950/15 p-3 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-200">
                      Tầng 1 · Hồ Sơ Đời Thực (2026)
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {EIDOLON_REAL_COUNTRIES.map((c) => {
                        const active = eidolonVrmmoProfile.realCountry === c.country;
                        return (
                          <button
                            key={c.country}
                            type="button"
                            onClick={() =>
                              setEidolonVrmmoProfile((prev) => ({
                                ...prev,
                                realCountry: c.country,
                                realCity: c.defaultCity,
                                startingCash: c.defaultCash,
                              }))
                            }
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold transition ${
                              active
                                ? 'border-emerald-300/60 bg-emerald-500/20 text-emerald-100'
                                : 'border-white/10 bg-black/25 text-slate-400 hover:border-emerald-400/30 hover:text-slate-200'
                            }`}
                          >
                            {c.country}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <label className="space-y-1">
                      <span className="block text-[11px] text-slate-400">Quốc gia</span>
                      <input
                        type="text"
                        value={eidolonVrmmoProfile.realCountry}
                        onChange={(e) =>
                          setEidolonVrmmoProfile((prev) => ({
                            ...prev,
                            realCountry: e.target.value,
                          }))
                        }
                        placeholder="VD: Việt Nam / Hàn Quốc / Hoa Kỳ"
                        className="w-full rounded-lg border border-white/10 bg-black/35 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/50 focus:outline-none"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="block text-[11px] text-slate-400">Thành phố</span>
                      <input
                        type="text"
                        value={eidolonVrmmoProfile.realCity}
                        onChange={(e) =>
                          setEidolonVrmmoProfile((prev) => ({
                            ...prev,
                            realCity: e.target.value,
                          }))
                        }
                        placeholder="VD: TP. Hồ Chí Minh / Seoul / Los Angeles"
                        className="w-full rounded-lg border border-white/10 bg-black/35 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/50 focus:outline-none"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="block text-[11px] text-slate-400">
                        Nghề nghiệp / Tình trạng thực tế
                      </span>
                      <select
                        value={
                          EIDOLON_REAL_PROFESSIONS.includes(eidolonVrmmoProfile.realProfession)
                            ? eidolonVrmmoProfile.realProfession
                            : '__custom__'
                        }
                        onChange={(e) => {
                          if (e.target.value !== '__custom__') {
                            setEidolonVrmmoProfile((prev) => ({
                              ...prev,
                              realProfession: e.target.value,
                            }));
                          }
                        }}
                        className="w-full rounded-lg border border-white/10 bg-black/45 px-2.5 py-1.5 text-xs text-slate-100 focus:border-emerald-400/50 focus:outline-none"
                      >
                        {EIDOLON_REAL_PROFESSIONS.map((prof) => (
                          <option key={prof} value={prof} className="bg-[#0d1422]">
                            {prof}
                          </option>
                        ))}
                        <option value="__custom__" className="bg-[#0d1422]">
                          Tự nhập bên dưới...
                        </option>
                      </select>
                      <input
                        type="text"
                        value={eidolonVrmmoProfile.realProfession}
                        onChange={(e) =>
                          setEidolonVrmmoProfile((prev) => ({
                            ...prev,
                            realProfession: e.target.value,
                          }))
                        }
                        placeholder="VD: Sinh viên / Tuyển thủ Esports / Idol ẩn danh / Cày thuê RMT..."
                        className="mt-1 w-full rounded-lg border border-white/10 bg-black/35 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/50 focus:outline-none"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="block text-[11px] text-slate-400">
                        Tiền mặt khởi đầu ngoài đời (VNĐ / USD / KRW...)
                      </span>
                      <input
                        type="text"
                        value={eidolonVrmmoProfile.startingCash}
                        onChange={(e) =>
                          setEidolonVrmmoProfile((prev) => ({
                            ...prev,
                            startingCash: e.target.value,
                          }))
                        }
                        placeholder="VD: 12.500.000 VNĐ / 2.400 USD / 1.800.000 KRW"
                        className="w-full rounded-lg border border-white/10 bg-black/35 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/50 focus:outline-none"
                      />
                    </label>
                  </div>
                </div>

                {/* TẦNG 2: NHÂN VẬT TRONG GAME ROYAL ROAD (LỤC ĐỊA VERSAILLES) */}
                <div className="rounded-xl border border-sky-400/20 bg-sky-950/15 p-3 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-sky-200">
                      Tầng 2 · Nhân Vật Trong Game Royal Road (Lục Địa Versailles)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setEidolonVrmmoProfile((prev) => ({
                          ...prev,
                          startLoggedIn: !prev.startLoggedIn,
                        }))
                      }
                      className={`rounded-md border px-2.5 py-1 text-[10px] font-bold transition ${
                        eidolonVrmmoProfile.startLoggedIn
                          ? 'border-sky-300/55 bg-sky-500/20 text-sky-100'
                          : 'border-amber-300/50 bg-amber-500/15 text-amber-100'
                      }`}
                    >
                      Mở màn: {eidolonVrmmoProfile.startLoggedIn ? 'Đang Online Trong Game' : 'Ở Ngoài Đời Thực 2026'}
                    </button>
                  </div>

                  {/* CẤP ĐỘ KHỞI ĐẦU KHI CHỌN MỐC +6 THÁNG */}
                  {isSixMonths && (
                    <div className="rounded-xl border border-violet-400/30 bg-violet-950/25 p-2.5 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-violet-200">
                            Cấp Độ Khởi Đầu (Lv)
                          </span>
                          <div className="flex items-center gap-1 rounded-lg border border-violet-300/40 bg-black/45 px-2 py-1">
                            <span className="text-[11px] font-semibold text-violet-300">Lv.</span>
                            <input
                              type="number"
                              min={1}
                              max={100}
                              value={startLevel}
                              onChange={(e) => {
                                const nextLv = clampEidolonStartingLevel(
                                  e.target.value,
                                  'six_months',
                                );
                                setEidolonVrmmoProfile((prev) => ({
                                  ...prev,
                                  startingLevel: nextLv,
                                }));
                              }}
                              className="w-12 bg-transparent font-mono text-xs font-bold text-violet-100 outline-none"
                              aria-label="Cấp độ khởi đầu nhân vật từ 1 đến 100"
                            />
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-1">
                          {[20, 35, 50, 65, 75].map((presetLv) => (
                            <button
                              key={presetLv}
                              type="button"
                              onClick={() =>
                                setEidolonVrmmoProfile((prev) => ({
                                  ...prev,
                                  startingLevel: presetLv,
                                }))
                              }
                              className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold transition ${
                                startLevel === presetLv
                                  ? 'border-violet-300/75 bg-violet-500/30 text-violet-50'
                                  : 'border-white/10 bg-black/30 text-slate-300 hover:border-violet-400/40'
                              }`}
                            >
                              Lv.{presetLv}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-slate-300">
                        <span>
                          Đồng bộ tự động:{' '}
                          <strong className="text-violet-200">{currentTierLabel}</strong> · EXP Max:{' '}
                          <span className="font-mono text-sky-200">
                            {(startLevel * 100).toLocaleString('en-US')}
                          </span>{' '}
                          · Tài sản game:{' '}
                          <span className="font-semibold text-amber-200">
                            {
                              computeEidolonStartingGoldForLevel({
                                level: startLevel,
                                isSixMonths: true,
                                overrideText: openingScenario,
                              }).gold
                            }
                          </span>
                        </span>
                        <span className="text-emerald-200/90">
                          {directRegionStart
                            ? 'Lv.10+ · Vào thẳng Lãnh địa đã chọn (bỏ qua Làng Tân Thủ)'
                            : 'Lv.1–9 · Xuất phát tại Làng Tân Thủ'}
                        </span>
                      </div>
                      {(() => {
                        const syncedHs = computeEidolonStartingHiddenStats({
                          level: startLevel,
                          isSixMonths: true,
                          isProductionOrArt: activeHiddenClass
                            ? activeHiddenClass.isProductionOrArt
                            : activeClass.isProductionOrArt,
                          classCategory: activeHiddenClass
                            ? activeHiddenClass.category
                            : activeClass.category,
                          isHiddenClass: Boolean(activeHiddenClass),
                          guildName: eidolonVrmmoProfile.guildName,
                          guildScale: eidolonVrmmoProfile.guildScale,
                          realProfession: eidolonVrmmoProfile.realProfession,
                          overrideText: openingScenario,
                        });
                        const hs = syncedHs.hiddenStats;
                        return (
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-violet-400/20 bg-black/25 px-2.5 py-1.5 text-[10.5px] text-slate-300">
                            <span>
                              Chỉ số ẩn khởi đầu:{' '}
                              <span className="font-mono text-amber-200">
                                Fame {hs.Fame.toLocaleString('en-US')}
                              </span>{' '}
                              ·{' '}
                              <span className="font-mono text-fuchsia-200">
                                Art {hs.Art}
                              </span>{' '}
                              ·{' '}
                              <span className="font-mono text-sky-200">
                                Lead {hs.Leadership}
                              </span>{' '}
                              ·{' '}
                              <span className="font-mono text-emerald-200">
                                Luck {hs.Luck}
                              </span>
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {syncedHs.overriddenKeys.length > 0
                                ? `Ưu tiên khai báo: ${syncedHs.overriddenKeys.join(', ')}`
                                : 'Tự cân bằng theo Lv, nghề & quy mô công hội'}
                            </span>
                          </div>
                        );
                      })()}

                      {/* CÔNG HỘI & QUY MÔ TÙY CHỌN Ở MỐC +6 THÁNG */}
                      <div className="mt-2 border-t border-violet-400/20 pt-2.5 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-200">
                            <Users className="h-3.5 w-3.5" />
                            Công Hội & Quy Mô (Tùy chọn · Để trống nếu chơi độc lập)
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {eidolonVrmmoProfile.guildName?.trim()
                              ? `Trực thuộc: ${eidolonVrmmoProfile.guildName.trim()}`
                              : 'Đang để trống (Độc lập / Tự do)'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <label className="space-y-1">
                            <span className="block text-[10.5px] text-slate-400">
                              Tên Công Hội (tùy chọn)
                            </span>
                            <input
                              type="text"
                              value={eidolonVrmmoProfile.guildName || ''}
                              onChange={(e) =>
                                setEidolonVrmmoProfile((prev) => ({
                                  ...prev,
                                  guildName: e.target.value,
                                }))
                              }
                              placeholder="VD: Chiến Hồn Liên Minh / Bạch Ngân Thánh Đoàn..."
                              className="w-full rounded-lg border border-white/10 bg-black/40 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/50 focus:outline-none"
                            />
                          </label>
                          <label className="space-y-1">
                            <span className="block text-[10.5px] text-slate-400">
                              Quy Mô, Phân Đoàn & Trụ Sở Đóng Quân (tùy chọn)
                            </span>
                            <input
                              type="text"
                              value={eidolonVrmmoProfile.guildScale || ''}
                              onChange={(e) =>
                                setEidolonVrmmoProfile((prev) => ({
                                  ...prev,
                                  guildScale: e.target.value,
                                }))
                              }
                              placeholder="VD: ~2.500 thành viên · chiến đấu/hậu cần/thương đội · trụ sở Lumina"
                              className="w-full rounded-lg border border-white/10 bg-black/40 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/50 focus:outline-none"
                            />
                          </label>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] text-slate-400">Gợi ý quy mô:</span>
                          {[
                            '~400 thành viên · Công hội tầm trung (tác chiến & hậu cần)',
                            '~2.500 thành viên · Đại Công Hội (phân đoàn chiến đấu, hậu cần & thương đội)',
                            '~5.500 thành viên · Liên Minh Thánh Chiến (sở hữu lãnh địa & trụ sở riêng)',
                          ].map((presetScale) => (
                            <button
                              key={presetScale}
                              type="button"
                              onClick={() =>
                                setEidolonVrmmoProfile((prev) => ({
                                  ...prev,
                                  guildScale: presetScale,
                                }))
                              }
                              className={`rounded-md border px-2 py-0.5 text-[10px] transition ${
                                eidolonVrmmoProfile.guildScale === presetScale
                                  ? 'border-amber-300/70 bg-amber-500/20 text-amber-100'
                                  : 'border-white/10 bg-black/30 text-slate-400 hover:border-amber-400/35 hover:text-slate-200'
                              }`}
                            >
                              {presetScale.split('·')[0].trim()}
                            </button>
                          ))}
                          {(eidolonVrmmoProfile.guildName || eidolonVrmmoProfile.guildScale) && (
                            <button
                              type="button"
                              onClick={() =>
                                setEidolonVrmmoProfile((prev) => ({
                                  ...prev,
                                  guildName: '',
                                  guildScale: '',
                                }))
                              }
                              className="rounded-md border border-white/10 bg-black/30 px-2 py-0.5 text-[10px] text-slate-400 hover:border-rose-400/40 hover:text-rose-200"
                            >
                              Để trống (Độc lập)
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* IGN, Gender & Active Class Summary */}
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    <label className="space-y-1">
                      <span className="block text-[11px] text-slate-400">
                        Biệt danh trong game (IGN)
                      </span>
                      <input
                        type="text"
                        value={eidolonVrmmoProfile.ign}
                        onChange={(e) =>
                          setEidolonVrmmoProfile((prev) => ({
                            ...prev,
                            ign: e.target.value,
                          }))
                        }
                        placeholder="VD: Kaelen / Weed / ShadowSilk"
                        className="w-full rounded-lg border border-white/10 bg-black/35 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/50 focus:outline-none"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="block text-[11px] text-slate-400">
                        Giới tính nhân vật game (tự do đổi khác đời thực)
                      </span>
                      <select
                        value={eidolonVrmmoProfile.inGameGender}
                        onChange={(e) =>
                          setEidolonVrmmoProfile((prev) => ({
                            ...prev,
                            inGameGender: e.target.value,
                          }))
                        }
                        className="w-full rounded-lg border border-white/10 bg-black/45 px-2.5 py-1.5 text-xs text-slate-100 focus:border-sky-400/50 focus:outline-none"
                      >
                        <option value="Nam" className="bg-[#0d1422]">Nam</option>
                        <option value="Nữ" className="bg-[#0d1422]">Nữ</option>
                        <option value="Phi nhị nguyên / Trung tính" className="bg-[#0d1422]">
                          Phi nhị nguyên / Trung tính
                        </option>
                      </select>
                    </label>
                    <div
                      className={`rounded-lg border px-2.5 py-1.5 flex flex-col justify-center ${
                        activeHiddenClass
                          ? 'border-violet-400/40 bg-violet-950/30'
                          : 'border-white/10 bg-black/30'
                      }`}
                    >
                      <span className="text-[10px] text-slate-400">
                        {activeHiddenClass
                          ? `Nghề Ẩn đang chọn (Lv.${startLevel} · ${currentTierLabel})`
                          : `Nghề đang chọn (Lv.${startLevel} · ${currentTierLabel})`}
                      </span>
                      <span
                        className={`truncate text-xs font-bold ${
                          activeHiddenClass ? 'text-violet-200' : 'text-sky-200'
                        }`}
                      >
                        {resolvedClassTitle}
                      </span>
                    </div>
                  </div>

                  <label className="block space-y-1">
                    <span className="block text-[11px] text-slate-400">
                      Ngoại hình & giọng nói nhân vật trong game (có thể tùy biến khác hẳn ngoài đời)
                    </span>
                    <textarea
                      rows={2}
                      value={eidolonVrmmoProfile.inGameAppearance}
                      onChange={(e) =>
                        setEidolonVrmmoProfile((prev) => ({
                          ...prev,
                          inGameAppearance: e.target.value,
                        }))
                      }
                      placeholder="VD: Mái tóc bạc buộc đuôi ngựa, đôi mắt xám lạnh, chiều cao 1m80 khác hẳn dáng vóc thư sinh ngoài đời..."
                      className="w-full rounded-lg border border-white/10 bg-black/35 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/50 focus:outline-none"
                    />
                  </label>

                  {/* Chọn Nghề Nghiệp (52 Nghề Chuẩn + 36 Nghề Ẩn khi ở mốc +6 Tháng) */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-200/90">
                        {isSixMonths
                          ? `Chọn Nghề (${currentTierLabel} · 52 Nghề Chuẩn hoặc 36 Nghề Ẩn Gốc)`
                          : 'Chọn Nghề Khởi Đầu (Bậc 1 · 52 Nghề Chuẩn)'}
                      </span>
                      <button
                        type="button"
                        onClick={handleRollRandomClass}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-violet-400/40 bg-violet-500/15 px-2.5 py-1 text-[11px] font-semibold text-violet-100 hover:bg-violet-500/25 transition"
                      >
                        <Dices className="h-3.5 w-3.5" />
                        {isSixMonths && eidolonClassTab === 'Nghề Ẩn'
                          ? 'Random trong 36 Nghề Ẩn'
                          : 'Random trong 52 nghề'}
                      </button>
                    </div>

                    {/* Category Tabs */}
                    <div
                      className={`grid gap-1.5 ${
                        isSixMonths ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'
                      }`}
                    >
                      {(
                        [
                          ['Chiến Đấu', 'Chiến Đấu (34)'],
                          ['Hỗ Trợ', 'Hỗ Trợ (6)'],
                          ['Sản Xuất & Nghệ Thuật', 'Sản Xuất & NT (12)'],
                          ...(isSixMonths
                            ? ([['Nghề Ẩn', 'Nghề Ẩn (36)']] as const)
                            : []),
                        ] as const
                      ).map(([cat, label]) => {
                        const active = eidolonClassTab === cat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setEidolonClassTab(cat)}
                            className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition ${
                              active
                                ? cat === 'Nghề Ẩn'
                                  ? 'border-violet-300/75 bg-violet-500/25 text-violet-50'
                                  : cat === 'Sản Xuất & Nghệ Thuật'
                                    ? 'border-amber-400/60 bg-amber-500/20 text-amber-100'
                                    : 'border-sky-400/60 bg-sky-500/20 text-sky-100'
                                : 'border-white/10 bg-black/30 text-slate-400 hover:border-white/20 hover:text-slate-200'
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Class Grid: 36 Hidden Classes (only at +6 Months) OR 52 Standard Classes */}
                    {isSixMonths && eidolonClassTab === 'Nghề Ẩn' ? (
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={eidolonHiddenSearch}
                            onChange={(e) => setEidolonHiddenSearch(e.target.value)}
                            placeholder="Tìm nhanh trong 36 Nghề Ẩn (VD: Huyết Tộc, Thợ Rèn, Nguyệt Quang, Kiếm Thánh...)"
                            className="w-full rounded-lg border border-violet-400/25 bg-black/40 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-violet-400/60 focus:outline-none"
                          />
                          {eidolonHiddenSearch && (
                            <button
                              type="button"
                              onClick={() => setEidolonHiddenSearch('')}
                              className="rounded-lg border border-white/10 bg-black/35 p-1.5 text-slate-400 hover:text-slate-100"
                              aria-label="Xóa từ khóa tìm nghề ẩn"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                        <div className="grid max-h-56 grid-cols-1 gap-1.5 overflow-y-auto rounded-lg border border-violet-400/25 bg-black/35 p-2 sm:grid-cols-2">
                          {filteredHiddenClasses.map((hc) => {
                            const selected =
                              eidolonVrmmoProfile.selectedHiddenClassId === hc.id;
                            return (
                              <button
                                key={hc.id}
                                type="button"
                                onClick={() =>
                                  setEidolonVrmmoProfile((prev) => ({
                                    ...prev,
                                    selectedHiddenClassId: hc.id,
                                    selectedHiddenClassName: hc.name,
                                    starterClassCategory: hc.category,
                                  }))
                                }
                                className={`rounded-lg border px-2.5 py-2 text-left transition ${
                                  selected
                                    ? 'border-violet-300/80 bg-violet-500/25 text-violet-50'
                                    : 'border-white/10 bg-white/[0.02] text-slate-300 hover:border-violet-400/40'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span className="truncate text-[11px] font-bold">
                                    #{hc.number} {hc.name}
                                  </span>
                                  <span className="shrink-0 rounded bg-white/10 px-1 py-0.5 text-[9px] text-violet-200">
                                    {hc.category}
                                  </span>
                                </div>
                                <div className="mt-0.5 truncate text-[10px] text-slate-400">
                                  Gốc: {hc.baseOrigin}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="grid max-h-52 grid-cols-1 gap-1.5 overflow-y-auto rounded-lg border border-white/10 bg-black/30 p-2 sm:grid-cols-2 lg:grid-cols-3">
                        {classesInTab.map((cls) => {
                          const selected =
                            !activeHiddenClass &&
                            eidolonVrmmoProfile.starterClassId === cls.id;
                          return (
                            <button
                              key={cls.id}
                              type="button"
                              onClick={() =>
                                setEidolonVrmmoProfile((prev) => ({
                                  ...prev,
                                  starterClassId: cls.id,
                                  starterClassName: cls.name,
                                  starterClassCategory: cls.category,
                                  selectedHiddenClassId: '',
                                  selectedHiddenClassName: '',
                                }))
                              }
                              className={`rounded-lg border px-2.5 py-2 text-left transition ${
                                selected
                                  ? cls.isProductionOrArt
                                    ? 'border-amber-300/75 bg-amber-500/20 text-amber-50'
                                    : 'border-sky-300/75 bg-sky-500/20 text-sky-50'
                                  : 'border-white/10 bg-white/[0.02] text-slate-300 hover:border-sky-400/35'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="truncate text-[11px] font-bold">
                                  #{cls.number} {cls.name}
                                </span>
                              </div>
                              <div className="mt-0.5 truncate text-[10px] text-slate-400">
                                {cls.subGroup} · HP {cls.hpMax} / MP {cls.mpMax}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Selected Class Evolution Preview + Balance Notes */}
                    {activeHiddenClass ? (
                      <div className="rounded-lg border border-violet-400/35 bg-violet-950/25 px-3 py-2.5 text-[11px] text-slate-200 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <span className="font-bold text-violet-200">
                            Nghề Ẩn #{activeHiddenClass.number}: {activeHiddenClass.name}
                          </span>
                          <span className="rounded bg-violet-500/25 px-1.5 py-0.5 text-[10px] font-semibold text-violet-100">
                            Lv.{startLevel} · {currentTierLabel} ({resolvedClassTitle})
                          </span>
                        </div>
                        <div>
                          <span className="font-semibold text-sky-200">Lộ trình 4 bậc: </span>
                          {activeHiddenClass.evolutionPath}
                        </div>
                        <div className="text-[10.5px] text-slate-300">
                          <span className="font-semibold text-emerald-200">Cơ chế lõi: </span>
                          {activeHiddenClass.ability}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Kỹ năng khởi đầu: {activeHiddenClass.starterSkills.join(' · ')}
                        </div>
                        <div className="rounded border border-rose-400/35 bg-rose-500/10 px-2.5 py-1.5 text-[10.5px] leading-relaxed text-rose-100">
                          <strong>Nhược điểm cân bằng bắt buộc (Cấm God-Mode): </strong>
                          {activeHiddenClass.drawback}. Vẫn chịu đầy đủ khóa tài khoản 24 giờ thực khi tử vong, phạt EXP/độ bền và kỷ luật tài nguyên chống lạm phát.
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-lg border border-white/10 bg-black/35 px-3 py-2 text-[11px] text-slate-300 space-y-1">
                        <div>
                          <span className="font-semibold text-sky-200">
                            Lộ trình 4 bậc ({currentTierLabel}: {resolvedClassTitle}):{' '}
                          </span>
                          {activeClass.evolutionPath}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Kỹ năng khởi đầu: {activeClass.starterSkills.join(' · ')} · Trang bị: {activeClass.starterWeapon}
                        </div>
                        {activeClass.isProductionOrArt && (
                          <div className="mt-1 rounded border border-amber-400/35 bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-100">
                            <strong>Lưu ý cân bằng Nhóm Sản Xuất & Nghệ Thuật:</strong> Máu và phòng thủ thấp hơn hẳn lớp chiến đấu, không có kỹ năng chiến đấu mạnh; tác phẩm/món ăn chỉ buff tạm thời vài giờ, chuyên chế tác/nghệ thuật/kinh tế RMT và bắt buộc cần Party hoặc lính đánh thuê khi ra vùng nguy hiểm.
                          </div>
                        )}
                        <div className="text-[10px] text-violet-200/90">
                          {isSixMonths
                            ? '* Ở mốc +6 Tháng, bạn có thể giữ Nghề chuẩn ở bậc tương ứng hoặc chuyển sang tab "Nghề Ẩn (36)" để chọn trực tiếp 1 trong 36 Nghề Ẩn gốc.'
                            : '* Ở mốc Ngày 1, 36 Nghề Ẩn gốc không chọn sẵn ở đây — chỉ mở khóa qua chuỗi nhiệm vụ bí mật & kỳ ngộ đặc thù tại từng Địa khu trong game.'}
                        </div>
                      </div>
                    )}

                    {/* XEM TRƯỚC BỘ TRANG BỊ TỰ ĐỘNG TƯƠNG XỨNG LV Ở MỐC +6 THÁNG */}
                    {directRegionStart && (() => {
                      const previewGear = buildEidolonEquipmentForLevel({
                        cls: activeClass,
                        hiddenCls: activeHiddenClass,
                        level: startLevel,
                        isSixMonths,
                        region: activeRegion,
                      });
                      const previewSlots = [
                        ['Vũ khí chính', previewGear.mainHand],
                        ['Vũ khí phụ', previewGear.offHand],
                        ['Giáp / Trang phục', previewGear.armor],
                        ['Áo choàng', previewGear.cloak],
                        ['Phụ kiện', previewGear.accessory],
                        ['Tọa kỵ / Thuyền', previewGear.mount],
                      ] as const;
                      return (
                        <div className="rounded-lg border border-sky-400/25 bg-sky-950/20 px-3 py-2.5 space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <span className="text-[11px] font-bold text-sky-200">
                              Bộ Trang Bị Khởi Đầu Tự Động (Cân bằng theo Lv.{startLevel})
                            </span>
                            <span className="text-[10px] text-slate-400">
                              Đồng bộ sẵn vào HUD & &lt;mvu_state&gt; · Không phá cân bằng
                            </span>
                          </div>
                          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                            {previewSlots.map(([slotLabel, item]) => {
                              const isEmpty = !item || item.isEmpty || item.name === 'Trống';
                              return (
                                <div
                                  key={slotLabel}
                                  className="rounded-md border border-white/10 bg-black/30 px-2 py-1.5 text-[10.5px]"
                                >
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="font-semibold text-slate-300">
                                      {slotLabel}:{' '}
                                      <span className={isEmpty ? 'text-slate-500' : 'text-sky-100'}>
                                        {isEmpty ? 'Trống' : item.name}
                                      </span>
                                    </span>
                                    {!isEmpty && item.quality && (
                                      <span
                                        className={`shrink-0 rounded px-1 py-0.5 text-[9.5px] font-bold ${
                                          item.quality === 'Sử Thi'
                                            ? 'bg-violet-500/25 text-violet-200'
                                            : item.quality === 'Hiếm'
                                              ? 'bg-sky-500/25 text-sky-200'
                                              : 'bg-emerald-500/20 text-emerald-200'
                                        }`}
                                      >
                                        [{item.quality}]
                                      </span>
                                    )}
                                  </div>
                                  {!isEmpty && (
                                    <div className="mt-0.5 text-[10px] text-slate-400">
                                      {item.statsOrEffect} · {item.durabilityOrStatus}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}

                    {/* KỸ NĂNG KHỞI ĐẦU / KỸ NĂNG KẾ THỪA (TÙY CHỌN · NGÀY 1 & +6 THÁNG) */}
                    {(() => {
                      const defaultPreviewRank =
                        startLevel >= 70 ? 'Cao cấp' : startLevel >= 30 ? 'Trung cấp' : 'Sơ cấp';
                      const parsedCustomSkills = parseEidolonCustomSkillsInput(
                        eidolonVrmmoProfile.customStarterSkills,
                        defaultPreviewRank,
                        startLevel >= 70 ? 45 : startLevel >= 30 ? 35 : 5,
                        activeHiddenClass ? activeHiddenClass.category : activeClass.category,
                      );
                      return (
                        <div className="rounded-lg border border-emerald-400/25 bg-emerald-950/15 px-3 py-2.5 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-200">
                                <Wand2 className="h-3.5 w-3.5" />
                                Kỹ Năng Khởi Đầu / Kế Thừa Từ Save Cũ (Tùy chọn)
                              </span>
                              <p className="mt-0.5 text-[10px] text-slate-400">
                                Hỗ trợ cả Ngày 1 & +6 Tháng. Để trống nếu chỉ dùng kỹ năng mặc định của nghề; nhập thêm sẽ được đồng bộ chung vào HUD, Prompt & &lt;mvu_state&gt;.
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5">
                              {parsedCustomSkills.length > 0 && (
                                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-100">
                                  +{parsedCustomSkills.length} kỹ năng
                                </span>
                              )}
                              {eidolonVrmmoProfile.customStarterSkills && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEidolonVrmmoProfile((prev) => ({
                                      ...prev,
                                      customStarterSkills: '',
                                    }))
                                  }
                                  className="rounded-md border border-white/10 bg-black/30 px-2 py-0.5 text-[10px] text-slate-400 hover:border-rose-400/40 hover:text-rose-200"
                                >
                                  Xóa
                                </button>
                              )}
                            </div>
                          </div>

                          <textarea
                            rows={3}
                            value={eidolonVrmmoProfile.customStarterSkills || ''}
                            onChange={(e) =>
                              setEidolonVrmmoProfile((prev) => ({
                                ...prev,
                                customStarterSkills: e.target.value,
                              }))
                            }
                            placeholder={
                              'Mỗi dòng 1 kỹ năng (tên, bậc Mastery hoặc mô tả ngắn — để trống nếu dùng mặc định). VD:\nHuyết Ảnh Bộ [Trung cấp 45%] - Lướt ngắn trong bóng tối, hao thể lực\nGiám Định Dã Ngoại (Sơ cấp) - Xem nhanh độ bền & chất liệu vật phẩm'
                            }
                            className="w-full rounded-lg border border-white/10 bg-black/35 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/50 focus:outline-none"
                          />

                          {parsedCustomSkills.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {parsedCustomSkills.map((sk) => (
                                <span
                                  key={sk.name}
                                  className="rounded-md border border-emerald-400/30 bg-black/35 px-2 py-0.5 text-[10px] text-emerald-100"
                                >
                                  {sk.name}{' '}
                                  <span className="text-slate-400">
                                    [{sk.rank} · {sk.progress}%]
                                  </span>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>

                  {/* Chọn Lãnh Địa / Địa Khu Đại Lục (1 trong 8 Địa khu) */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-200/90">
                        <Compass className="h-3.5 w-3.5" />
                        {directRegionStart
                          ? 'Chọn Lãnh Địa / Địa Khu Xuất Phát Ngay (8 Địa Khu Lục Địa Versailles)'
                          : 'Chọn Địa Khu Đại Lục Đích Đến (8 Địa Khu Lục Địa Versailles)'}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {directRegionStart ? 'Xuất phát ngay tại: ' : 'Đích đến sau Lv.10: '}
                        <strong className="text-sky-100">{activeRegion.shortName}</strong> (
                        {activeRegion.levelRange})
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                      {EIDOLON_8_REGIONS.map((reg, idx) => {
                        const active = eidolonVrmmoProfile.starterRegionId === reg.id;
                        return (
                          <button
                            key={reg.id}
                            type="button"
                            onClick={() =>
                              setEidolonVrmmoProfile((prev) => ({
                                ...prev,
                                starterRegionId: reg.id,
                                starterRegionName: reg.name,
                              }))
                            }
                            className={`rounded-xl border p-2.5 text-left transition ${
                              active
                                ? 'border-sky-300/75 bg-sky-500/15 text-sky-50 shadow-sm'
                                : 'border-white/10 bg-white/[0.02] text-slate-300 hover:border-sky-400/35'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[10px] font-bold uppercase text-sky-300">
                                #{idx + 1} · {reg.levelRange}
                              </span>
                            </div>
                            <div className="mt-0.5 text-xs font-bold leading-snug">
                              {reg.shortName}
                            </div>
                            <div className="mt-0.5 text-[10px] text-slate-400 line-clamp-2">
                              {reg.summary}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Làng Tân Thủ (#0001 - #1000) cho Ngày 1 / Lv.1-9 HOẶC Tóm tắt Xuất phát thẳng Lãnh Địa cho +6 Tháng Lv.10+ */}
                  {directRegionStart ? (
                    <div className="space-y-2 rounded-xl border border-violet-400/25 bg-violet-500/[0.07] p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-violet-200">
                          Xuất Phát Thẳng Tại Lãnh Địa ({activeRegion.shortName} · Lv.{startLevel})
                        </span>
                        <span className="rounded bg-violet-500/25 px-2 py-0.5 text-[10px] font-semibold text-violet-100">
                          Bỏ qua Làng Tân Thủ
                        </span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-300/90">
                        Ở mốc <strong className="text-violet-200">+6 Tháng Sau Mở Server</strong>, nhân vật đã vượt mốc tân thủ và bắt đầu trực tiếp tại{' '}
                        <strong className="text-sky-200">{activeRegion.name}</strong>. Các Công Hội lớn đã phát triển tới quy mô{' '}
                        <strong className="text-amber-200">vài nghìn thành viên thật</strong> (kèm chi phí duy trì lãnh địa & kỷ luật 1 người 1 tài khoản chống lạm phát), đồng thời các{' '}
                        <strong className="text-emerald-200">Tập đoàn Giải trí & Truyền thông</strong> đã mở sân khấu sự kiện No-PK để nghệ sĩ, idol, rapper và tuyển thủ giao lưu với fan an toàn ngay trong EIDOLON.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5 rounded-xl border border-emerald-400/25 bg-emerald-500/[0.05] p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-200">
                            Làng Tân Thủ Xuất Phát (Làng #0001 – Làng #1000 · Lv.1–Lv.9)
                          </span>
                          <div className="mt-0.5 text-[11px] text-slate-300">
                            Đang chọn:{' '}
                            <strong className="font-mono text-emerald-100">
                              {formatEidolonStarterVillageName(eidolonVrmmoProfile.starterVillageNumber)}
                            </strong>{' '}
                            <span className="text-slate-400">
                              → Đích đến Lv.10: {activeRegion.shortName}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <div className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5">
                            <span className="text-[11px] font-semibold text-slate-400">Làng #</span>
                            <input
                              type="number"
                              min={1}
                              max={1000}
                              value={eidolonVrmmoProfile.starterVillageNumber}
                              onChange={(e) => {
                                const num = clampEidolonStarterVillageNumber(
                                  e.target.value,
                                  1,
                                );
                                setEidolonVrmmoProfile((prev) => ({
                                  ...prev,
                                  starterVillageNumber: num,
                                  starterVillageName: formatEidolonStarterVillageName(num),
                                }));
                              }}
                              className="w-16 bg-transparent font-mono text-xs font-bold text-emerald-100 outline-none"
                              aria-label="Số Làng Tân Thủ từ 1 đến 1000"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const num = randomEidolonStarterVillageNumber();
                              setEidolonVrmmoProfile((prev) => ({
                                ...prev,
                                starterVillageNumber: num,
                                starterVillageName: formatEidolonStarterVillageName(num),
                              }));
                            }}
                            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-emerald-400/45 bg-emerald-500/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-100 transition hover:bg-emerald-500/30"
                          >
                            <span>🎲 Random Làng (1–1000)</span>
                          </button>
                        </div>
                      </div>

                      <p className="text-[11px] leading-relaxed text-slate-300/90">
                        Để tránh quá tải hàng chục triệu người chơi ngày mở server, siêu AI Versailles phân bổ tân thủ{' '}
                        <strong className="text-emerald-200">Lv.1–Lv.9</strong> vào 1.000 Làng Tân Thủ vùng biên giới. Chỉ khi đạt{' '}
                        <strong className="text-emerald-200">Lv.10</strong> và vượt qua khảo hạch của{' '}
                        <strong className="text-emerald-200">Trưởng Làng</strong> mới được mở cổng dịch chuyển bước vào Địa khu Đại Lục đã chọn (
                        <span className="text-sky-200">{activeRegion.shortName}</span>).
                      </p>

                      <div className="rounded-lg border border-violet-400/25 bg-violet-500/10 px-2.5 py-1.5 text-[10.5px] leading-relaxed text-violet-100/90">
                        <strong>Điều khoản Công Bằng & Ẩn Danh của NPH:</strong> 1 người 1 tài khoản sinh trắc học; nghệ sĩ, idol & tuyển thủ có thể tham gia sự kiện giao lưu fan tại khu No-PK do Tập đoàn Giải trí thuê tổ chức, nhưng khi phiêu lưu thực chiến vẫn bình đẳng hoàn toàn, cấm cày hộ/thao túng kinh tế hay lạm phát tài nguyên.
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* Built-in Thái Sơ Linh Giới · Tu Tiên VRMMO Setup Panel */}
          {genre === 'xianxia_vrmmo' && (() => {
            const activeStart = resolveXianxiaVrmmoStartLocation(
              xianxiaVrmmoProfile.starterRegionId,
              xianxiaVrmmoProfile.starterRegionName,
            );
            const activeGrand = activeStart.grandRegion;
            const activeWeapon = getXianxiaVrmmoWeaponById(
              xianxiaVrmmoProfile.starterWeaponId,
            );
            const activeRealm =
              XIANXIA_VRMMO_REALMS.find(
                (r) => r.id === xianxiaVrmmoProfile.startingRealmId,
              ) || XIANXIA_VRMMO_REALMS[0];

            return (
              <div className="mt-3 rounded-xl border border-emerald-400/35 bg-[#0e171f]/95 p-3.5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-emerald-200">
                      Thái Sơ Linh Giới · Tu Tiên VRMMO (Lorebook {XIANXIA_VRMMO_BUILTIN_LOREBOOK_META.entryCount} mục)
                    </div>
                    <div className="mt-0.5 text-[11px] leading-relaxed text-slate-300/90">
                      1 ngày thực = 1 năm Linh Giới (365 ngày · Khóa tử vong 24h thực · Hao tổn thọ nguyên) · Trắc thí Linh Căn năm đầu · Giết người đoạt bảo ngẫu nhiên &amp; sát tâm biến đổi · Lore Showbiz luôn bật · Nén chỉ số &amp; Tứ Đại Căn Cơ · Linh Thạch 1.000:1 · Nhập vai tu tiên 100%.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenSections((prev) => ({ ...prev, lorebook: true }))
                    }
                    className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-emerald-500/20 px-2.5 text-[11px] font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-400/45 transition-colors hover:bg-emerald-500/30 whitespace-nowrap"
                  >
                    <BookMarked className="h-3.5 w-3.5" />
                    <span>Xem Lorebook</span>
                  </button>
                </div>

                {/* Section 1: Đạo Thân & Tán Tu Khởi Đầu */}
                <div className="rounded-xl border border-white/[0.08] bg-black/25 p-3 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                      1. Đạo Thân, Linh Căn &amp; Bộ Khởi Đầu Tán Tu
                    </span>
                    <span className="text-[10.5px] font-mono text-sky-200">
                      Chỉ số nén: {activeRealm.statMin}–{activeRealm.statCap} · Khí huyết {activeRealm.hpMax} · Linh lực {activeRealm.mpMax}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-slate-300">
                        Đạo hiệu trong Linh Giới
                      </label>
                      <input
                        type="text"
                        value={xianxiaVrmmoProfile.daoName}
                        onChange={(e) =>
                          setXianxiaVrmmoProfile((prev) => ({
                            ...prev,
                            daoName: e.target.value,
                          }))
                        }
                        placeholder="VD: Thanh Phong, Mặc Trần..."
                        className="min-h-[36px] w-full rounded-lg border border-white/10 bg-[#0b121c] px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/70 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-slate-300">
                        Giới tính
                      </label>
                      <select
                        value={xianxiaVrmmoProfile.inGameGender}
                        onChange={(e) =>
                          setXianxiaVrmmoProfile((prev) => ({
                            ...prev,
                            inGameGender: e.target.value,
                          }))
                        }
                        className="min-h-[36px] w-full rounded-lg border border-white/10 bg-[#0b121c] px-2.5 py-1.5 text-xs text-slate-100 focus:border-emerald-400/70 focus:outline-none"
                      >
                        <option value="Nam">Nam</option>
                        <option value="Nữ">Nữ</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-slate-300">
                        Cảnh giới khởi đầu
                      </label>
                      <select
                        value={xianxiaVrmmoProfile.startingRealmId}
                        onChange={(e) =>
                          setXianxiaVrmmoProfile((prev) => ({
                            ...prev,
                            startingRealmId: e.target.value,
                          }))
                        }
                        className="min-h-[36px] w-full rounded-lg border border-white/10 bg-[#0b121c] px-2.5 py-1.5 text-xs text-slate-100 focus:border-emerald-400/70 focus:outline-none"
                      >
                        {XIANXIA_VRMMO_REALMS.slice(0, 5).map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.realm} · {r.subStage} (Trần {r.statCap})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-slate-300">
                      Ngoại hình &amp; Khí chất trong Linh Giới
                    </label>
                    <input
                      type="text"
                      value={xianxiaVrmmoProfile.inGameAppearance}
                      onChange={(e) =>
                        setXianxiaVrmmoProfile((prev) => ({
                          ...prev,
                          inGameAppearance: e.target.value,
                        }))
                      }
                      placeholder="VD: Áo vải xanh đơn giản, búi tóc gỗ, thần sắc điềm tĩnh..."
                      className="min-h-[36px] w-full rounded-lg border border-white/10 bg-[#0b121c] px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/70 focus:outline-none"
                    />
                  </div>

                  {/* Tứ Đại Căn Cơ Tu Hành: Linh Căn · Đạo Thai · Thể Chất · Căn Cốt */}
                  <div className="rounded-lg border border-emerald-400/20 bg-emerald-500/[0.04] p-2.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="text-[11px] font-bold text-emerald-200">
                        Tứ Đại Căn Cơ Tu Hành (Chọn mẫu hoặc tự mô tả · Để trống tự khởi tạo theo cảnh giới)
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Giữ chặt trần nén chỉ số chống lạm phát
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {(
                        [
                          {
                            key: 'spiritRoot',
                            label: 'Linh Căn',
                            hint: 'Dẫn khí, tương thích công pháp/dược/trận & cơ duyên (nâng cấp qua Thiên Tài Địa Bảo)',
                            presets: XIANXIA_VRMMO_SPIRIT_ROOTS,
                            placeholder: 'VD: Tam Linh Căn (Mộc · Thủy · Thổ)...',
                            value: xianxiaVrmmoProfile.spiritRoot || '',
                          },
                          {
                            key: 'daoEmbryo',
                            label: 'Đạo Thai',
                            hint: 'Cộng hưởng đại đạo, thần thông, kháng tâm ma/thiên kiếp & biến hóa lớn',
                            presets: XIANXIA_VRMMO_DAO_EMBRYOS,
                            placeholder: 'VD: Phàm Thai Ngộ Đạo, Thanh Minh Linh Thai...',
                            value: xianxiaVrmmoProfile.daoEmbryo || '',
                          },
                          {
                            key: 'physique',
                            label: 'Thể Chất',
                            hint: 'Nhục thân, sức bền, kháng chướng khí/độc/thương tích & chịu tải pháp bảo',
                            presets: XIANXIA_VRMMO_PHYSIQUES,
                            placeholder: 'VD: Phàm Thân Kiên Cố, Sơn Dã Tẩy Luyện Thể...',
                            value: xianxiaVrmmoProfile.physique || '',
                          },
                          {
                            key: 'rootBone',
                            label: 'Căn Cốt',
                            hint: 'Độ vững kinh mạch/đan điền, an toàn đột phá & giảm tổn hại khi tử vong',
                            presets: XIANXIA_VRMMO_ROOT_BONES,
                            placeholder: 'VD: Trung Chính Kinh Mạch, Kiên Hậu Đan Điền...',
                            value: xianxiaVrmmoProfile.rootBone || '',
                          },
                        ] as const
                      ).map((trait) => {
                        const matchedPreset = trait.presets.includes(trait.value)
                          ? trait.value
                          : '__custom__';
                        return (
                          <div
                            key={trait.key}
                            className="rounded-lg border border-white/10 bg-[#0a121c] p-2 space-y-1.5"
                          >
                            <div>
                              <label className="block text-[11px] font-semibold text-emerald-200">
                                {trait.label}
                              </label>
                              <div className="text-[10px] leading-snug text-slate-400">
                                {trait.hint}
                              </div>
                            </div>
                            <select
                              value={matchedPreset}
                              onChange={(e) => {
                                const val = e.target.value;
                                if (val === '__custom__') return;
                                setXianxiaVrmmoProfile((prev) => ({
                                  ...prev,
                                  [trait.key]: val,
                                }));
                              }}
                              className="min-h-[32px] w-full rounded-md border border-white/10 bg-[#070d15] px-2 py-1 text-[11px] text-slate-200 focus:border-emerald-400/70 focus:outline-none"
                            >
                              {trait.presets.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                              <option value="__custom__">
                                — Tự mô tả tùy chỉnh bên dưới —
                              </option>
                            </select>
                            <input
                              type="text"
                              value={trait.value}
                              onChange={(e) =>
                                setXianxiaVrmmoProfile((prev) => ({
                                  ...prev,
                                  [trait.key]: e.target.value,
                                }))
                              }
                              placeholder={trait.placeholder}
                              className="min-h-[32px] w-full rounded-md border border-white/10 bg-[#0d1624] px-2 py-1 text-[11px] text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/70 focus:outline-none"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Starter Weapon Selector (1 basic weapon + Dẫn Khí Quyết + Thanh Bố Đạo Bào) */}
                  <div>
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1 text-[11px]">
                      <span className="font-medium text-slate-300">
                        Chọn 1 Vũ Khí Khởi Đầu [Phàm Phẩm]
                      </span>
                      <span className="text-[10.5px] text-emerald-200/90">
                        Mặc định kèm: Dẫn Khí Quyết [Đại Trà] + Thanh Bố Đạo Bào [Phàm Phẩm]
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                      {XIANXIA_VRMMO_STARTER_WEAPONS.map((w) => {
                        const active = xianxiaVrmmoProfile.starterWeaponId === w.id;
                        return (
                          <button
                            key={w.id}
                            type="button"
                            onClick={() =>
                              setXianxiaVrmmoProfile((prev) => ({
                                ...prev,
                                starterWeaponId: w.id as XianxiaVrmmoStarterWeaponId,
                              }))
                            }
                            className={`rounded-lg border px-2.5 py-2 text-left transition ${
                              active
                                ? 'border-emerald-400/65 bg-emerald-500/18 text-emerald-50'
                                : 'border-white/10 bg-[#0c1420] text-slate-300 hover:border-white/25'
                            }`}
                          >
                            <div className="text-[11.5px] font-bold leading-snug">
                              {w.name}
                            </div>
                            <div className="mt-0.5 text-[10px] text-slate-400 leading-snug">
                              {w.combatStyle}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    <div className="mt-1.5 rounded-lg border border-white/5 bg-black/30 px-2.5 py-1.5 text-[10.5px] text-slate-300">
                      <strong className="text-emerald-200">{activeWeapon.name}:</strong>{' '}
                      {activeWeapon.statsOrEffect}
                    </div>
                  </div>

                  {/* Path Preference: Free Rogue Cultivator vs Sect Trial Goal */}
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() =>
                        setXianxiaVrmmoProfile((prev) => ({
                          ...prev,
                          pathPreference: 'tan_tu',
                        }))
                      }
                      className={`rounded-lg border px-3 py-2 text-left transition ${
                        xianxiaVrmmoProfile.pathPreference === 'tan_tu'
                          ? 'border-emerald-400/65 bg-emerald-500/15 text-emerald-50'
                          : 'border-white/10 bg-[#0c1420] text-slate-300 hover:border-white/25'
                      }`}
                    >
                      <div className="text-xs font-bold">
                        Tán Tu Tự Do (Mặc định)
                      </div>
                      <div className="mt-0.5 text-[10.5px] text-slate-400 leading-snug">
                        Chưa thuộc Tông Môn nào; tự do thám hiểm, săn tài nguyên, kiếm kỳ ngộ và giao dịch tại Phường Thị / Đấu Giá Hội.
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setXianxiaVrmmoProfile((prev) => ({
                          ...prev,
                          pathPreference: 'huong_tong_mon',
                        }))
                      }
                      className={`rounded-lg border px-3 py-2 text-left transition ${
                        xianxiaVrmmoProfile.pathPreference === 'huong_tong_mon'
                          ? 'border-sky-400/65 bg-sky-500/15 text-sky-50'
                          : 'border-white/10 bg-[#0c1420] text-slate-300 hover:border-white/25'
                      }`}
                    >
                      <div className="text-xs font-bold">
                        Khởi Đầu Tán Tu → Nhắm Khảo Hạch Tông Môn
                      </div>
                      <div className="mt-0.5 text-[10.5px] text-slate-400 leading-snug">
                        Vẫn xuất phát ngoài Tông Môn, đặt mục tiêu rèn căn cơ, tích lũy cống hiến hoặc vượt khảo hạch/tiến cử để bái nhập Tiên Môn.
                      </div>
                    </button>
                  </div>
                </div>

                {/* Section 2: Ngũ Đại Vực / Vô Tận Hải Vực & Điểm Xuất Phát */}
                <div className="rounded-xl border border-white/[0.08] bg-black/25 p-3 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                      2. Ngũ Đại Vực / Vô Tận Hải Vực &amp; Điểm Xuất Phát Phàm Giới
                    </span>
                    <span className="text-[10.5px] text-slate-400">
                      Hàng trăm ngàn địa vực · Trăm thành trì/phường thị · Chục tiên thành
                    </span>
                  </div>

                  {/* Quick-pick legacy 6 starter regions for compact mobile selection */}
                  <div className="space-y-1.5">
                    <div className="text-[10.5px] font-semibold text-emerald-200/90">
                      Gợi ý nhanh (6 vùng tự nhiên khởi đầu có sẵn):
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                      {XIANXIA_VRMMO_REGIONS.map((reg) => {
                        const active = xianxiaVrmmoProfile.starterRegionId === reg.id;
                        return (
                          <button
                            key={reg.id}
                            type="button"
                            onClick={() => {
                              setXianxiaSpawnTab('wild');
                              setXianxiaVrmmoProfile((prev) => ({
                                ...prev,
                                starterRegionId: reg.id,
                                starterRegionName: reg.name,
                              }));
                            }}
                            className={`rounded-lg border px-2 py-1.5 text-left transition ${
                              active
                                ? 'border-emerald-400/70 bg-emerald-500/15 text-emerald-50'
                                : 'border-white/10 bg-[#0c1420] text-slate-300 hover:border-white/25'
                            }`}
                          >
                            <div className="truncate text-[11px] font-bold">
                              {reg.shortName}
                            </div>
                            <div className="mt-0.5 flex items-center justify-between gap-1 text-[9.5px] text-slate-400">
                              <span className="truncate">{reg.realmRange}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 2A: Ngũ Đại Vực + Vô Tận Hải Vực */}
                  <div className="space-y-1.5 pt-1 border-t border-white/[0.06]">
                    <div className="text-[10.5px] font-semibold text-sky-200/90">
                      Chọn khu vực lớn (Ngũ Đại Vực hoặc Vô Tận Hải Vực):
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                      {XIANXIA_VRMMO_GRAND_REGIONS.map((grand) => {
                        const active = activeGrand.id === grand.id;
                        return (
                          <button
                            key={grand.id}
                            type="button"
                            onClick={() => {
                              const matchedSpot =
                                grand.spots.find((s) => s.category === xianxiaSpawnTab) ||
                                grand.spots[0];
                              setXianxiaSpawnTab(matchedSpot.category);
                              setXianxiaVrmmoProfile((prev) => ({
                                ...prev,
                                starterRegionId: `${grand.id}::${matchedSpot.id}`,
                                starterRegionName: `${grand.name} · ${matchedSpot.name}`,
                              }));
                            }}
                            className={`rounded-lg border px-2.5 py-2 text-left transition ${
                              active
                                ? 'border-sky-400/70 bg-sky-500/15 text-sky-50'
                                : 'border-white/10 bg-[#0c1420] text-slate-300 hover:border-white/25'
                            }`}
                          >
                            <div className="text-xs font-bold">{grand.name}</div>
                            <div className="mt-0.5 text-[10px] text-slate-400 leading-snug line-clamp-2">
                              {grand.climateTag}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 2B: Starting Point Category & Spot inside selected Đại Vực */}
                  <div className="space-y-2 pt-1 border-t border-white/[0.06]">
                    <div className="text-[10.5px] font-semibold text-amber-200/90">
                      Điểm xuất phát trong <span className="text-white">{activeGrand.name}</span>:
                    </div>

                    <div className="grid grid-cols-3 gap-1.5">
                      {(['village', 'city_market', 'wild'] as XianxiaVrmmoSpawnCategory[]).map(
                        (cat) => {
                          const isTabActive = xianxiaSpawnTab === cat;
                          const label =
                            cat === 'city_market'
                              ? activeGrand.id === 'vo_tan_hai_vuc'
                                ? 'Hải Cảng / Phường Thị'
                                : 'Thành Trì / Phường Thị'
                              : XIANXIA_VRMMO_SPAWN_CATEGORY_LABELS[cat];
                          return (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => {
                                setXianxiaSpawnTab(cat);
                                const matchedSpot =
                                  activeGrand.spots.find((s) => s.category === cat) ||
                                  activeGrand.spots[0];
                                setXianxiaVrmmoProfile((prev) => ({
                                  ...prev,
                                  starterRegionId: `${activeGrand.id}::${matchedSpot.id}`,
                                  starterRegionName: `${activeGrand.name} · ${matchedSpot.name}`,
                                }));
                              }}
                              className={`rounded-lg border px-2 py-1.5 text-center text-[10.5px] font-semibold leading-tight transition ${
                                isTabActive
                                  ? 'border-amber-400/65 bg-amber-500/15 text-amber-100'
                                  : 'border-white/10 bg-[#0c1420] text-slate-300 hover:border-white/25'
                              }`}
                            >
                              {label}
                            </button>
                          );
                        },
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-1.5">
                      {activeGrand.spots
                        .filter((s) => s.category === xianxiaSpawnTab)
                        .map((spot) => {
                          const active =
                            !activeStart.isCustomSpot &&
                            !activeStart.isQuickPickWild &&
                            xianxiaVrmmoProfile.starterRegionId ===
                              `${activeGrand.id}::${spot.id}`;
                          return (
                            <button
                              key={spot.id}
                              type="button"
                              onClick={() =>
                                setXianxiaVrmmoProfile((prev) => ({
                                  ...prev,
                                  starterRegionId: `${activeGrand.id}::${spot.id}`,
                                  starterRegionName: `${activeGrand.name} · ${spot.name}`,
                                }))
                              }
                              className={`rounded-lg border px-2.5 py-2 text-left transition ${
                                active
                                  ? 'border-sky-400/65 bg-sky-500/15 text-sky-50'
                                  : 'border-white/10 bg-[#0c1420] text-slate-300 hover:border-white/25'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="text-xs font-bold">{spot.name}</span>
                                <span className="shrink-0 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[9.5px] text-emerald-200">
                                  {spot.realmRange}
                                </span>
                              </div>
                              <div className="mt-1 text-[10.5px] text-slate-400 leading-snug">
                                {spot.summary}
                              </div>
                            </button>
                          );
                        })}
                    </div>

                    <div>
                      <label className="mb-1 block text-[10.5px] text-slate-300">
                        Hoặc tự nhập tên {(xianxiaSpawnTab === 'city_market' && activeGrand.id === 'vo_tan_hai_vuc' ? 'hải cảng / phường thị' : XIANXIA_VRMMO_SPAWN_CATEGORY_LABELS[xianxiaSpawnTab]).toLowerCase()} tùy ý trong {activeGrand.name} (để trống nếu dùng điểm gợi ý trên):
                      </label>
                      <input
                        type="text"
                        value={
                          activeStart.isCustomSpot
                            ? xianxiaVrmmoProfile.starterRegionName.replace(
                                new RegExp(`^${activeGrand.name}\\s*[·\\-]\\s*`, 'i'),
                                '',
                              )
                            : ''
                        }
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val.trim()) {
                            setXianxiaVrmmoProfile((prev) => ({
                              ...prev,
                              starterRegionId: `${activeGrand.id}::custom::${xianxiaSpawnTab}`,
                              starterRegionName: `${activeGrand.name} · ${val}`,
                            }));
                          } else {
                            const fallbackSpot =
                              activeGrand.spots.find((s) => s.category === xianxiaSpawnTab) ||
                              activeGrand.spots[0];
                            setXianxiaVrmmoProfile((prev) => ({
                              ...prev,
                              starterRegionId: `${activeGrand.id}::${fallbackSpot.id}`,
                              starterRegionName: `${activeGrand.name} · ${fallbackSpot.name}`,
                            }));
                          }
                        }}
                        placeholder={`VD: ${
                          xianxiaSpawnTab === 'village'
                            ? 'Lạc Thủy Thôn, Cổ Dương Trấn...'
                            : xianxiaSpawnTab === 'city_market'
                              ? 'Vân Tiêu Thành, Lạc Tinh Phường Thị...'
                              : 'Hắc Phong Lĩnh, Vạn Xà Cốc...'
                        }`}
                        className="w-full rounded-lg border border-white/15 bg-[#0c1420] px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Synchronized Region & Scale Summary */}
                  <div className="rounded-lg border border-sky-400/25 bg-sky-500/[0.07] p-2.5 text-[11px] space-y-1 text-slate-200">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span>
                        <strong className="text-white">Điểm mở màn:</strong>{' '}
                        {activeStart.regionDisplayName} ({activeStart.spawnCategoryLabel})
                      </span>
                      <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[9.5px] text-emerald-200">
                        {activeStart.realmRange}
                      </span>
                    </div>
                    <div>
                      <strong className="text-sky-200">Vị trí cụ thể:</strong>{' '}
                      {activeStart.subLocation}
                    </div>
                    <div>
                      <strong className="text-emerald-200">Quy mô {activeGrand.name}:</strong>{' '}
                      {activeGrand.scaleNote}
                    </div>
                    <div>
                      <strong className="text-cyan-200">Tài nguyên &amp; Chu kỳ:</strong>{' '}
                      {activeStart.naturalResources} · {activeStart.ecologyCycle}
                    </div>
                    <div>
                      <strong className="text-amber-200">Phường Thị / Tiên Thành:</strong>{' '}
                      {activeStart.marketHub}
                    </div>
                    <div>
                      <strong className="text-violet-200">Tông Môn / Đạo Thống:</strong>{' '}
                      {activeStart.nearbySectGate}
                    </div>
                  </div>
                </div>

                {/* Section 3: Real World 2026 Layer & Launch Toggle */}
                <div className="rounded-xl border border-white/[0.08] bg-black/25 p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      3. Tầng Đời Thực (2026) &amp; Trạng Thái Mở Màn
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setXianxiaVrmmoProfile((prev) => ({
                            ...prev,
                            startLoggedIn: true,
                          }))
                        }
                        className={`rounded-md border px-2 py-1 text-[10.5px] font-semibold transition ${
                          xianxiaVrmmoProfile.startLoggedIn
                            ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-100'
                            : 'border-white/10 bg-black/30 text-slate-400'
                        }`}
                      >
                        Mở màn trong Linh Giới
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setXianxiaVrmmoProfile((prev) => ({
                            ...prev,
                            startLoggedIn: false,
                          }))
                        }
                        className={`rounded-md border px-2 py-1 text-[10.5px] font-semibold transition ${
                          !xianxiaVrmmoProfile.startLoggedIn
                            ? 'border-amber-400/60 bg-amber-500/20 text-amber-100'
                            : 'border-white/10 bg-black/30 text-slate-400'
                        }`}
                      >
                        Mở màn ở Đời Thực 2026
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-[10.5px] text-slate-400">
                        Quốc gia (Đời thực)
                      </label>
                      <select
                        value={xianxiaVrmmoProfile.realCountry}
                        onChange={(e) => {
                          const found = EIDOLON_REAL_COUNTRIES.find(
                            (c) => c.country === e.target.value,
                          );
                          setXianxiaVrmmoProfile((prev) => ({
                            ...prev,
                            realCountry: e.target.value,
                            realCity: found?.defaultCity || prev.realCity,
                            startingCash: found?.defaultCash || prev.startingCash,
                          }));
                        }}
                        className="min-h-[34px] w-full rounded-lg border border-white/10 bg-[#0b121c] px-2.5 py-1 text-xs text-slate-100 focus:border-amber-400/70 focus:outline-none"
                      >
                        {EIDOLON_REAL_COUNTRIES.map((c) => (
                          <option key={c.country} value={c.country}>
                            {c.country}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[10.5px] text-slate-400">
                        Thành phố
                      </label>
                      <input
                        type="text"
                        value={xianxiaVrmmoProfile.realCity}
                        onChange={(e) =>
                          setXianxiaVrmmoProfile((prev) => ({
                            ...prev,
                            realCity: e.target.value,
                          }))
                        }
                        className="min-h-[34px] w-full rounded-lg border border-white/10 bg-[#0b121c] px-2.5 py-1 text-xs text-slate-100 focus:border-amber-400/70 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10.5px] text-slate-400">
                        Nghề nghiệp ngoài đời
                      </label>
                      <input
                        type="text"
                        value={xianxiaVrmmoProfile.realProfession}
                        onChange={(e) =>
                          setXianxiaVrmmoProfile((prev) => ({
                            ...prev,
                            realProfession: e.target.value,
                          }))
                        }
                        placeholder="VD: Sinh viên, Lập trình viên, Nghệ sĩ..."
                        className="min-h-[34px] w-full rounded-lg border border-white/10 bg-[#0b121c] px-2.5 py-1 text-xs text-slate-100 focus:border-amber-400/70 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="rounded-lg border border-amber-400/25 bg-amber-500/[0.06] px-2.5 py-1.5 text-[10.5px] leading-relaxed text-amber-100/90">
                      <strong>Quy đổi Linh Thạch &amp; Sàn chống lạm phát:</strong> 1.000 Hạ Phẩm = 1 Trung Phẩm (10 USD) · 1.000 Trung Phẩm = 1 Thượng Phẩm (10.000 USD). Sàn chỉ nhận Trung Phẩm từ <strong>10 Trung Phẩm (= 100 USD)</strong> trở lên; Hạ Phẩm dùng tiêu hao nội bộ. Nhóm đông thuê cày ồ ạt chịu đủ rủi ro thực tế (khó tụ họp, cạn nguồn cục bộ, dễ bị phục kích tranh đoạt ngoài sàn).
                    </div>
                    <div className="rounded-lg border border-emerald-400/20 bg-emerald-500/[0.06] px-2.5 py-1.5 text-[10.5px] leading-relaxed text-emerald-100/90">
                      <strong>Hán Việt hóa, Đồng hành tự nhiên &amp; Lore mở rộng:</strong> Ưu tiên 100% tên/đạo hiệu Hán Việt chuẩn tu tiên (tên gốc như Kim Jennie tự chuyển thành <em>Kim Trân Ni</em> nhưng giữ đúng tính cách &amp; quan hệ); không tự bịa bạn cũ lúc mở màn; tương thích mượt chất liệu <em>Phàm Nhân Tu Tiên</em> (bí cảnh, cổ trận, đan/khí đạo) cùng nhân vật từ Lore Showbiz.
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Built-in Kairo Studio · Đế Chế Sáng Tạo & Quản Lý Setup Panel */}
          {genre === 'kairo_studio' && (() => {
            const activeTrack = getKairoStudioTrackOption(kairoStudioProfile.trackId);
            const activeScale = getKairoStudioScaleOption(kairoStudioProfile.scaleId);

            return (
              <div className="mt-3 rounded-xl border border-amber-400/35 bg-[#121622]/95 p-3.5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-200">
                      Kairo Studio · Thiết Lập Khởi Nghiệp Sáng Tạo & Quản Lý (2026)
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Vòng lặp Kairosoft 4 giai đoạn · 4 chỉ số tác phẩm · Chấm điểm 40 (≥32 Hall of Fame) · Nghiên cứu cảm hứng thực tế · Nâng cấp máy móc · Quản lý Thể lực & Aura nhân sự.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenSections((prev) => ({ ...prev, lorebook: true }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/20 transition"
                  >
                    <BookMarked className="h-3.5 w-3.5" />
                    Xem {KAIRO_STUDIO_BUILTIN_LOREBOOK_META.entryCount} mục Từ Điển (
                    {
                      lorebookEntries.filter((e) =>
                        e.id.startsWith(KAIRO_STUDIO_BUILTIN_ID_PREFIX),
                      ).length
                    }
                    )
                  </button>
                </div>

                {/* 1. Tên Studio / Công ty khởi nghiệp */}
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-amber-200">
                    1. Tên Studio / Công ty khởi nghiệp
                  </label>
                  <input
                    type="text"
                    value={kairoStudioProfile.studioName}
                    onChange={(e) =>
                      setKairoStudioProfile((prev) => ({
                        ...prev,
                        studioName: e.target.value,
                      }))
                    }
                    placeholder="VD: Wavy Works, Kairo Pixel Studio, Sakura Frame..."
                    className="w-full rounded-lg border border-slate-700/80 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none"
                  />
                </div>

                {/* 2. Lĩnh vực khởi đầu */}
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-sky-200">
                    2. Lĩnh vực khởi đầu (4 nhánh Kairosoft)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {KAIRO_STUDIO_TRACK_OPTIONS.map((track) => {
                      const active = kairoStudioProfile.trackId === track.id;
                      return (
                        <button
                          key={track.id}
                          type="button"
                          onClick={() =>
                            setKairoStudioProfile((prev) => ({
                              ...prev,
                              trackId: track.id,
                              trackLabel: track.label,
                            }))
                          }
                          className={`rounded-xl border p-2.5 text-left transition ${
                            active
                              ? 'border-amber-400/70 bg-amber-500/15 text-amber-100 shadow-sm'
                              : 'border-slate-700/70 bg-slate-900/65 text-slate-300 hover:border-slate-600 hover:bg-slate-800/70'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold">{track.label}</span>
                            {active && (
                              <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                                Đang chọn
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                            {track.tagline}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Trụ sở khởi nghiệp */}
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-200">
                    3. Trụ sở khởi nghiệp (Bối cảnh hiện đại 2026)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {KAIRO_STUDIO_HQ_PRESETS.map((hq) => {
                      const active = kairoStudioProfile.headquarters === hq.label;
                      return (
                        <button
                          key={hq.id}
                          type="button"
                          onClick={() =>
                            setKairoStudioProfile((prev) => ({
                              ...prev,
                              headquarters: hq.label,
                            }))
                          }
                          className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                            active
                              ? 'border-emerald-400/65 bg-emerald-500/20 text-emerald-100'
                              : 'border-slate-700/80 bg-slate-900/70 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          {hq.label}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    value={kairoStudioProfile.headquarters}
                    onChange={(e) =>
                      setKairoStudioProfile((prev) => ({
                        ...prev,
                        headquarters: e.target.value,
                      }))
                    }
                    placeholder="Hoặc tự nhập thành phố/trụ sở bất kỳ (VD: TP. Hồ Chí Minh, London, Osaka...)"
                    className="w-full rounded-lg border border-slate-700/80 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/60 focus:outline-none"
                  />
                </div>

                {/* 4. Quy mô khởi điểm */}
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-violet-200">
                    4. Quy mô khởi điểm & Quỹ vốn ban đầu
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {KAIRO_STUDIO_SCALE_OPTIONS.map((scale) => {
                      const active = kairoStudioProfile.scaleId === scale.id;
                      return (
                        <button
                          key={scale.id}
                          type="button"
                          onClick={() =>
                            setKairoStudioProfile((prev) => ({
                              ...prev,
                              scaleId: scale.id,
                              scaleLabel: scale.label,
                              startingFundsUsd: scale.startingFundsUsd,
                              startingStaffCount: scale.startingStaffCount,
                            }))
                          }
                          className={`rounded-xl border p-2.5 text-left transition ${
                            active
                              ? 'border-violet-400/70 bg-violet-500/20 text-violet-100'
                              : 'border-slate-700/70 bg-slate-900/65 text-slate-300 hover:border-slate-600'
                          }`}
                        >
                          <div className="text-xs font-bold leading-snug">
                            {scale.shortLabel}
                          </div>
                          <div className="mt-1 text-[10.5px] text-slate-400">
                            {scale.hqScaleLabel} · Thuê ~{formatKairoUsd(scale.monthlyRentUsd)}/tháng
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-lg border border-amber-400/25 bg-amber-950/20 px-3 py-2 text-[11px] leading-relaxed text-amber-100/90">
                  <strong>Tóm tắt khởi tạo:</strong>{' '}
                  <span className="text-white font-semibold">{kairoStudioProfile.studioName || 'Kairo Pixel Studio'}</span>{' '}
                  ({activeTrack.shortLabel}) tại{' '}
                  <span className="text-emerald-200">{kairoStudioProfile.headquarters}</span> ·{' '}
                  {activeScale.hqScaleLabel} · Quỹ ban đầu{' '}
                  <span className="text-emerald-300 font-bold">
                    {formatKairoUsd(activeScale.startingFundsUsd)}
                  </span>.
                </div>
              </div>
            );
          })()}

          {/* Built-in Đời Sống · Cuộc Đời Khác Biệt × Nhân Sinh Vạn Tượng Setup Panel */}
          {genre === 'different_life' && (
            <div className="mt-3 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-400/25 bg-[#10181b]/95 px-3.5 py-2.5 text-xs">
                <div className="min-w-0">
                  <div className="font-semibold text-emerald-200">
                    Đời Sống · Cuộc Đời Khác Biệt × Nhân Sinh Vạn Tượng (
                    {lorebookEntries.filter((e) =>
                      e.id.startsWith(KHAC_BIET_VAN_TUONG_BUILTIN_ENTRY_PREFIX),
                    ).length || KHAC_BIET_VAN_TUONG_BUILTIN_LOREBOOK_META.entryCount}{' '}
                    mục Lorebook nhúng)
                  </div>
                  <div className="mt-0.5 text-[11px] leading-relaxed text-slate-300/90">
                    4 mục cốt lõi tiết kiệm token + 3 mục chuyên sâu kích hoạt theo ngữ cảnh. Cho phép bỏ trống hoặc bấm bắt đầu ngay để vào thẳng cảnh đời thường tự nhiên, chuyển giai đoạn theo dòng thời gian thực.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setOpenSections((prev) => ({ ...prev, lorebook: true }))
                  }
                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-3 text-[11px] font-semibold text-emerald-100 transition-colors hover:bg-emerald-500/25 whitespace-nowrap"
                >
                  <BookMarked className="h-3.5 w-3.5" />
                  <span>Xem 7 mục Lorebook</span>
                </button>
              </div>

              <div className="space-y-4 rounded-xl border border-white/[0.08] bg-[#11151d]/95 p-3.5 sm:p-4">
                {/* 1. Starting Stage */}
                <div>
                  <div className="mb-2 flex flex-wrap items-baseline justify-between gap-1">
                    <span className="text-xs font-semibold text-slate-100">
                      1. Điểm xuất phát &amp; Giai đoạn đời
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Tự động chuyển giai đoạn tiếp theo khi đủ thời gian &amp; điều kiện thực
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {KHAC_BIET_VAN_TUONG_STAGES.map((st) => {
                      const selected = khacBietVanTuongProfile.startingStage === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => {
                            setKhacBietVanTuongProfile((prev) => ({
                              ...prev,
                              startingStage: st.id,
                            }));
                            if (!mcRole.trim() && st.id !== 'random') {
                              setMcRole(st.defaultIdentity);
                            }
                          }}
                          className={`flex min-h-[54px] flex-col items-start justify-center rounded-lg border px-2.5 py-2 text-left transition-colors ${
                            selected
                              ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-100'
                              : 'border-white/[0.08] bg-[#171c26] text-slate-300 hover:border-white/20 hover:text-white'
                          }`}
                        >
                          <span className="text-xs font-semibold leading-snug">
                            {st.shortLabel}
                          </span>
                          <span className="mt-0.5 text-[10px] text-slate-400 tabular-nums">
                            {st.ageRange}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-400">
                    {getKhacBietStagePreset(khacBietVanTuongProfile.startingStage).desc}
                  </p>
                </div>

                {/* 2. Region, Era & Location */}
                <div className="border-t border-white/[0.06] pt-3.5">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-100">
                      2. Bối cảnh Khu vực, Niên đại &amp; Địa điểm
                    </span>
                    <div className="inline-flex rounded-lg border border-white/[0.08] bg-[#0e1218] p-0.5">
                      {KHAC_BIET_VAN_TUONG_REGIONS.map((reg) => {
                        const active = khacBietVanTuongProfile.regionContext === reg.id;
                        return (
                          <button
                            key={reg.id}
                            type="button"
                            onClick={() =>
                              setKhacBietVanTuongProfile((prev) => ({
                                ...prev,
                                regionContext: reg.id,
                                country: reg.defaultCountry,
                                city: reg.defaultCity,
                              }))
                            }
                            className={`min-h-[32px] rounded-md px-3 text-[11px] font-semibold transition-colors ${
                              active
                                ? 'bg-emerald-500/25 text-emerald-100'
                                : 'text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            {reg.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    <label className="block">
                      <span className="mb-1 block text-[11px] text-slate-400">
                        Niên đại (Năm)
                      </span>
                      <input
                        type="number"
                        min={1950}
                        max={2040}
                        value={khacBietVanTuongProfile.eraYear}
                        onChange={(e) => {
                          const yr = Number(e.target.value) || 2026;
                          setKhacBietVanTuongProfile((prev) => ({
                            ...prev,
                            eraYear: yr,
                          }));
                          setClockYear(yr);
                        }}
                        className="w-full rounded-lg border border-white/[0.1] bg-[#0e1218] px-3 py-2 text-xs text-white tabular-nums focus:border-emerald-400/50 focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[11px] text-slate-400">
                        Quốc gia
                      </span>
                      <input
                        type="text"
                        value={khacBietVanTuongProfile.country}
                        onChange={(e) =>
                          setKhacBietVanTuongProfile((prev) => ({
                            ...prev,
                            country: e.target.value,
                          }))
                        }
                        placeholder="VD: Việt Nam / Hàn Quốc / Nhật Bản..."
                        className="w-full rounded-lg border border-white/[0.1] bg-[#0e1218] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-emerald-400/50 focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[11px] text-slate-400">
                        Thành phố
                      </span>
                      <input
                        type="text"
                        value={khacBietVanTuongProfile.city}
                        onChange={(e) =>
                          setKhacBietVanTuongProfile((prev) => ({
                            ...prev,
                            city: e.target.value,
                          }))
                        }
                        placeholder="VD: Hà Nội / TP.HCM / Seoul / Tokyo..."
                        className="w-full rounded-lg border border-white/[0.1] bg-[#0e1218] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-emerald-400/50 focus:outline-none"
                      />
                    </label>
                  </div>

                  <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block text-[11px] text-slate-400">
                        Hoàn cảnh gia đình (tùy chọn)
                      </span>
                      <input
                        type="text"
                        value={khacBietVanTuongProfile.familyBg}
                        onChange={(e) =>
                          setKhacBietVanTuongProfile((prev) => ({
                            ...prev,
                            familyBg: e.target.value,
                          }))
                        }
                        placeholder="Để trống nếu muốn AI tự bổ sung bình thường"
                        className="w-full rounded-lg border border-white/[0.1] bg-[#0e1218] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-emerald-400/50 focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[11px] text-slate-400">
                        Thân phận / Ngành học / Nghề nghiệp (tùy chọn)
                      </span>
                      <input
                        type="text"
                        value={khacBietVanTuongProfile.identityOrOccupation}
                        onChange={(e) => {
                          setKhacBietVanTuongProfile((prev) => ({
                            ...prev,
                            identityOrOccupation: e.target.value,
                          }));
                          setMcRole(e.target.value);
                        }}
                        placeholder="VD: Sinh viên thiết kế / Thực tập sinh / Nhân viên IT..."
                        className="w-full rounded-lg border border-white/[0.1] bg-[#0e1218] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-emerald-400/50 focus:outline-none"
                      />
                    </label>
                  </div>

                  <label className="mt-2.5 block">
                    <span className="mb-1 block text-[11px] text-slate-400">
                      Khung cảnh mở đầu ưu tiên (tùy chọn — để trống để tự vào thẳng cảnh đời thường)
                    </span>
                    <input
                      type="text"
                      value={khacBietVanTuongProfile.openingScene}
                      onChange={(e) =>
                        setKhacBietVanTuongProfile((prev) => ({
                          ...prev,
                          openingScene: e.target.value,
                        }))
                      }
                      placeholder="VD: Sáng thứ Hai mưa nhẹ ở quán phở góc phố / Chiều dọn đồ vào ký túc xá..."
                      className="w-full rounded-lg border border-white/[0.1] bg-[#0e1218] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-emerald-400/50 focus:outline-none"
                    />
                  </label>
                </div>

                {/* 3. Life Pace & World Mod */}
                <div className="border-t border-white/[0.06] pt-3.5">
                  <div className="mb-2 text-xs font-semibold text-slate-100">
                    3. Nhịp sống &amp; Mức độ biến cố
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {KHAC_BIET_VAN_TUONG_PACES.map((pace) => {
                      const active = khacBietVanTuongProfile.lifePace === pace.id;
                      return (
                        <button
                          key={pace.id}
                          type="button"
                          onClick={() =>
                            setKhacBietVanTuongProfile((prev) => ({
                              ...prev,
                              lifePace: pace.id,
                            }))
                          }
                          className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
                            active
                              ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-100'
                              : 'border-white/[0.08] bg-[#171c26] text-slate-300 hover:border-white/20 hover:text-white'
                          }`}
                        >
                          <div className="text-xs font-semibold">{pace.label}</div>
                          <div className="mt-0.5 text-[11px] leading-snug text-slate-400">
                            {pace.shortDesc}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <label className="mt-3 block">
                    <span className="mb-1 block text-[11px] text-slate-400">
                      Thiết lập bổ sung / Bàn tay vàng (để trống = Thuần hiện thực 100%)
                    </span>
                    <input
                      type="text"
                      value={khacBietVanTuongProfile.worldMod}
                      onChange={(e) =>
                        setKhacBietVanTuongProfile((prev) => ({
                          ...prev,
                          worldMod: e.target.value,
                        }))
                      }
                      placeholder="Để trống để sống thuần hiện thực, hoặc ghi ngắn quy tắc/ưu thế riêng..."
                      className="w-full rounded-lg border border-white/[0.1] bg-[#0e1218] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-emerald-400/50 focus:outline-none"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Built-in Cyberpunk 2099 Cyber-ID Setup Form */}
          {genre === 'scifi' && (
            <CyberpunkSetupForm
              profile={cyberpunkProfile}
              onChange={(next) => {
                setCyberpunkProfile(next);
                if (next.alias.trim()) setMcName(next.alias);
                setMcRole(`${next.originLabel} · ${next.districtTier}`);
              }}
              onApplyNoirOpening={(openingText) => {
                setOpeningScenario(openingText);
                setOpenSections((prev) => ({ ...prev, opening: true }));
              }}
              onOpenLorebook={() =>
                setOpenSections((prev) => ({ ...prev, lorebook: true }))
              }
            />
          )}

          {/* Built-in Apocalypse v3.1.3 Băng Phong Toàn Cầu Character Creation Form */}
          {genre === 'apocalypse' && (
            <ApocalypseCharacterForm
              profile={apocalypseProfile}
              onChange={(next) => {
                setApocalypseProfile(next);
                if (next.name.trim()) setMcName(next.name);
                if (next.occupation.trim()) setMcRole(next.occupation);
              }}
              onOpenLorebook={() =>
                setOpenSections((prev) => ({ ...prev, lorebook: true }))
              }
            />
          )}

          {/* Built-in Douluo Dalu 3-Era Lorebook notice + 3-Era Quick Selector */}
          {genre === 'xuanhuan' && (
            <div className="mt-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#11172a]/92 px-3.5 py-2.5 text-xs ring-1 ring-inset ring-amber-400/35">
                <div className="min-w-0">
                  <div className="font-semibold text-amber-200">
                    Đã nhúng sẵn Lorebook Vũ Trụ Đấu La 3 Phần ({DOULUO_BUILTIN_LOREBOOK_META.entryCount} mục) &amp; MVU Hồn Sư Chuẩn Mira
                  </div>
                  <div className="mt-0.5 text-[11px] leading-relaxed text-slate-300/90">
                    Tự kích hoạt thang Hồn Lực 1–150+, Võ Hồn (đơn/song sinh/cực hạn), Hồn Hoàn (Trắng → Đỏ vân vàng → Cam Kim → Thần Kim), Hồn Cốt 6 vị trí + Ngoại Phụ, Đấu Khải 1–4 chữ, Cơ Giáp 5 màu, Thần Vị/Cửu Khảo &amp; Hiệu ứng Hồ Điệp. Bạn vẫn có thể nhập thêm file JSON Lorebook riêng bên dưới.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setOpenSections((prev) => ({ ...prev, lorebook: true }))
                  }
                  className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-amber-500/18 px-2.5 text-[11px] font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/40 transition-colors hover:bg-amber-500/28 whitespace-nowrap"
                >
                  <BookMarked className="h-3.5 w-3.5" />
                  <span>Xem Lorebook</span>
                </button>
              </div>

              <div className="rounded-xl bg-[#0e1424]/92 p-3 ring-1 ring-inset ring-white/[0.08]">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-200/90">
                    Chọn Phần Thời Đại Đấu La Đại Lục (3 Thời Đại)
                  </div>
                  <span className="text-[11px] text-slate-400">
                    Tự động đồng bộ vào Prompt AI &amp; Bảng MVU Đấu La
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {DOULUO_ERAS.map((era) => {
                    const isActive = douluoEra === era.id;
                    const accentClass =
                      era.id === 'douluo_1'
                        ? isActive
                          ? 'bg-amber-500/18 ring-amber-400/65 text-amber-100 shadow-[0_0_18px_-6px_rgba(251,191,36,0.45)]'
                          : 'bg-white/[0.025] ring-white/[0.08] text-slate-200 hover:bg-white/[0.05] hover:ring-amber-400/35'
                        : era.id === 'douluo_2'
                          ? isActive
                            ? 'bg-sky-500/18 ring-sky-400/65 text-sky-100 shadow-[0_0_18px_-6px_rgba(56,189,248,0.45)]'
                            : 'bg-white/[0.025] ring-white/[0.08] text-slate-200 hover:bg-white/[0.05] hover:ring-sky-400/35'
                          : isActive
                            ? 'bg-purple-500/18 ring-purple-400/65 text-purple-100 shadow-[0_0_18px_-6px_rgba(192,132,252,0.45)]'
                            : 'bg-white/[0.025] ring-white/[0.08] text-slate-200 hover:bg-white/[0.05] hover:ring-purple-400/35';
                    const badgeClass =
                      era.id === 'douluo_1'
                        ? 'bg-amber-500/20 text-amber-200 ring-amber-400/35'
                        : era.id === 'douluo_2'
                          ? 'bg-sky-500/20 text-sky-200 ring-sky-400/35'
                          : 'bg-purple-500/20 text-purple-200 ring-purple-400/35';
                    return (
                      <button
                        key={era.id}
                        type="button"
                        onClick={() => {
                          setDouluoEra(era.id);
                          if (!clockTouched) {
                            setEraLabel(era.defaultEraDate);
                          }
                        }}
                        className={`flex flex-col items-start rounded-xl p-2.5 text-left ring-1 ring-inset transition-all ${accentClass}`}
                      >
                        <div className="flex w-full items-center justify-between gap-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider opacity-85">
                            {era.shortLabel}
                          </span>
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${badgeClass}`}
                          >
                            {isActive ? 'Đang chọn' : era.badge}
                          </span>
                        </div>
                        <div className="mt-1.5 text-xs font-bold leading-snug">
                          {era.title}
                        </div>
                        <div className="mt-1 text-[11px] leading-relaxed text-slate-300/85">
                          {era.subtitle}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Dedicated Pokémon World Starter Character Creator Panel */}
          {genre === 'pokemon' && (
            <PokemonLobbyCreatorPanel
              profile={pokemonStarter}
              onChange={setPokemonStarter}
              onOpenLorebook={() =>
                setOpenSections((prev) => ({ ...prev, lorebook: true }))
              }
            />
          )}
        </div>

        <div className="space-y-3 border-t border-white/[0.07] pt-4">
          <div>
            <label
              htmlFor="world-setup-name"
              className="mb-1.5 block text-xs font-semibold text-slate-300"
            >
              Tên thế giới / Tên phiên chơi
            </label>
            <input
              id="world-setup-name"
              type="text"
              value={worldName}
              onChange={(e) => setWorldName(e.target.value)}
              placeholder={currentPreset.placeholders.worldName}
              className="min-h-[44px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
            />
          </div>

          <div>
            <label
              htmlFor="world-setup-setting"
              className="mb-1.5 block text-xs font-semibold text-slate-300"
            >
              Bối cảnh chính
            </label>
            <textarea
              id="world-setup-setting"
              rows={setting.length > 350 ? 6 : 3}
              value={setting}
              onChange={(e) => setSetting(e.target.value)}
              placeholder={currentPreset.placeholders.setting}
              className="w-full resize-y rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3.5 py-2.5 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
            />
          </div>
        </div>
      </div>

      {/* Block 3: Collapsible Detailed Accordions (single clean surface, hairline dividers) */}
      <div className="divide-y divide-white/[0.07] overflow-hidden rounded-2xl bg-[#162032]/88 ring-1 ring-white/[0.08] shadow-[0_12px_32px_-16px_rgba(2,8,23,0.68)] backdrop-blur-md">
        {/* Accordion 1: Starting Timeline & Clock */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('clock')}
            aria-expanded={openSections.clock}
            className="flex min-h-[58px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.035]"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <CalendarClock className="h-4 w-4 shrink-0 text-amber-300" />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-50">
                  Mốc thời gian khởi đầu
                </div>
                <div className="truncate text-xs text-slate-400 tabular-nums">
                  {previewClock.eraLabel
                    ? `${previewClock.eraLabel} · ${previewClock.timeStr}`
                    : `${previewClock.timeStr} · ${previewClock.weekday}, ${previewClock.dateStr} · ${previewClock.period}`}
                </div>
              </div>
            </div>
            {openSections.clock ? (
              <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
            )}
          </button>

          {openSections.clock && (
            <div className="space-y-3 border-t border-white/[0.06] bg-[#111b2c]/70 px-4 py-4">
              <p className="text-xs text-slate-400">{currentPreset.timeHint}</p>

              {/* Era / Ancient / Custom Calendar Label */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  {currentPreset.usesEraLabel
                    ? 'Niên đại / Lịch bối cảnh / Giờ canh'
                    : 'Nhãn mốc thời điểm (tùy chọn)'}
                </label>
                <input
                  type="text"
                  value={eraLabel}
                  onChange={(e) => {
                    setEraLabel(e.target.value);
                    setClockTouched(true);
                  }}
                  placeholder={currentPreset.placeholders.eraLabel}
                  className="min-h-[40px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/75 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                />
              </div>

              {/* Numeric Calendar & Time inputs */}
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">
                    Ngày
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={31}
                    value={clockDay}
                    onChange={(e) => updateClockNumber('day', e.target.value)}
                    className="min-h-[40px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-2.5 py-1.5 text-sm text-slate-100 tabular-nums focus:border-amber-400/75 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">
                    Tháng
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={clockMonth}
                    onChange={(e) => updateClockNumber('month', e.target.value)}
                    className="min-h-[40px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-2.5 py-1.5 text-sm text-slate-100 tabular-nums focus:border-amber-400/75 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">
                    Năm
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={99999}
                    value={clockYear}
                    onChange={(e) => updateClockNumber('year', e.target.value)}
                    className="min-h-[40px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-2.5 py-1.5 text-sm text-slate-100 tabular-nums focus:border-amber-400/75 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">
                    Giờ (0–23)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={23}
                    value={clockHour}
                    onChange={(e) => updateClockNumber('hour', e.target.value)}
                    className="min-h-[40px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-2.5 py-1.5 text-sm text-slate-100 tabular-nums focus:border-amber-400/75 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">
                    Phút
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={59}
                    value={clockMinute}
                    onChange={(e) =>
                      updateClockNumber('minute', e.target.value)
                    }
                    className="min-h-[40px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-2.5 py-1.5 text-sm text-slate-100 tabular-nums focus:border-amber-400/75 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                  />
                </div>
              </div>

              {/* Quick time-of-day buttons */}
              <div className="flex flex-wrap items-center gap-1.5">
                {TIME_PRESETS.map((tp) => {
                  const active =
                    clockHour === tp.hour && clockMinute === tp.minute;
                  return (
                    <button
                      key={tp.label}
                      type="button"
                      onClick={() => {
                        setClockHour(tp.hour);
                        setClockMinute(tp.minute);
                        setClockTouched(true);
                      }}
                      className={`min-h-[34px] rounded-xl px-2.5 text-xs font-medium tabular-nums ring-1 ring-inset transition-colors ${
                        active
                          ? 'bg-amber-500/18 text-amber-200 ring-amber-400/38'
                          : 'bg-white/[0.045] text-slate-300 ring-white/[0.07] hover:bg-white/[0.09]'
                      }`}
                    >
                      {tp.label} {String(tp.hour).padStart(2, '0')}:
                      {String(tp.minute).padStart(2, '0')}
                    </button>
                  );
                })}
              </div>

              <label className="flex min-h-[38px] cursor-pointer items-center gap-2.5 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={clockAutoAdvance}
                  onChange={(e) => setClockAutoAdvance(e.target.checked)}
                  className="h-4 w-4 rounded border-white/20 bg-[#0e1625] accent-amber-400"
                />
                <span>
                  Tự động cộng thời gian trôi liên tục sau mỗi lượt truyện (đồng
                  bộ cùng Đồng hồ truyện)
                </span>
              </label>
            </div>
          )}
        </div>

        {/* Accordion 2: World Rules & Atmosphere */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('rules')}
            aria-expanded={openSections.rules}
            className="flex min-h-[58px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.035]"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <ScrollText className="h-4 w-4 shrink-0 text-sky-300" />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-50">
                  Luật lệ &amp; Không khí thế giới
                </div>
                <div className="truncate text-xs text-slate-400">
                  Kịch tính: {dramaSummaryLabel}
                  {slowCultivation ? ' · Tu Tiên Chậm Rãi: Đang bật' : ''}
                  {atmosphere.trim() ? ` · ${atmosphere.trim()}` : ''}
                </div>
              </div>
            </div>
            {openSections.rules ? (
              <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
            )}
          </button>

          {openSections.rules && (
            <div className="space-y-3 border-t border-white/[0.06] bg-[#111b2c]/70 px-4 py-4">
              {/* Slow Cultivation World Rule Preset Toggle Card */}
              <div
                className={`rounded-xl p-3 ring-1 ring-inset transition-colors ${
                  slowCultivation
                    ? 'bg-emerald-950/35 ring-emerald-400/35'
                    : 'bg-[#0e1625]/85 ring-white/[0.08]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2.5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-xs font-semibold ${
                          slowCultivation
                            ? 'text-emerald-200'
                            : 'text-slate-200'
                        }`}
                      >
                        {SLOW_CULTIVATION_RULE_PRESET.label}
                      </span>
                      <span
                        className={`text-[11px] font-medium ${
                          slowCultivation
                            ? 'text-emerald-300/90'
                            : 'text-slate-400'
                        }`}
                      >
                        ({slowCultivation ? 'Đang bật' : 'Đang tắt'})
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-300/85">
                      {SLOW_CULTIVATION_RULE_PRESET.shortDesc} Tự động bật cho
                      các thế giới tu chân và tự tắt khi đổi sang thể loại khác.
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={slowCultivation}
                    onClick={() => setSlowCultivation((prev) => !prev)}
                    className={`inline-flex min-h-[38px] shrink-0 items-center justify-center rounded-lg px-3 text-xs font-semibold ring-1 ring-inset transition-colors whitespace-nowrap ${
                      slowCultivation
                        ? 'bg-emerald-500/20 text-emerald-100 ring-emerald-400/45 hover:bg-emerald-500/30'
                        : 'bg-white/[0.05] text-slate-300 ring-white/[0.12] hover:bg-white/[0.1]'
                    }`}
                  >
                    {slowCultivation ? 'Đang bật' : 'Đang tắt'}
                  </button>
                </div>

                <div className="mt-2 flex items-center justify-between border-t border-white/[0.06] pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      setSlowCultivationPreviewOpen((prev) => !prev)
                    }
                    className="inline-flex min-h-[28px] items-center gap-1 text-[11px] font-medium text-sky-300/90 transition-colors hover:text-sky-200"
                  >
                    <span>
                      {slowCultivationPreviewOpen
                        ? 'Ẩn nội dung quy tắc'
                        : 'Xem 4 nguyên tắc tĩnh tu'}
                    </span>
                    {slowCultivationPreviewOpen ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <span className="text-[11px] text-slate-400">
                    {isSlowCultivationDefaultGenre(genre)
                      ? 'Mặc định bật theo thể loại tu chân'
                      : 'Tùy chọn bật/tắt thủ công'}
                  </span>
                </div>

                {slowCultivationPreviewOpen && (
                  <ul className="mt-2 space-y-1.5 rounded-lg bg-[#0a111d]/80 p-2.5 text-[11px] leading-relaxed text-slate-300 ring-1 ring-inset ring-white/[0.06]">
                    {SLOW_CULTIVATION_RULE_PRESET.rulesList.map(
                      (ruleText, idx) => (
                        <li key={idx} className="flex gap-1.5">
                          <span className="shrink-0 text-emerald-300/80">-</span>
                          <span>{ruleText}</span>
                        </li>
                      ),
                    )}
                  </ul>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Mức độ kịch tính &amp; nhịp kể
                </label>
                <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#0e1625]/85 p-1 ring-1 ring-inset ring-white/[0.06]">
                  {DRAMA_LEVEL_OPTIONS.map((opt) => {
                    const active = dramaLevel === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDramaLevel(opt.id)}
                        className={`min-h-[38px] rounded-lg px-2 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
                          active
                            ? 'bg-sky-500/20 text-sky-100 ring-1 ring-inset ring-sky-400/40'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  {
                    DRAMA_LEVEL_OPTIONS.find((d) => d.id === dramaLevel)?.hint
                  }
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Không khí &amp; tông màu chủ đạo
                </label>
                <input
                  type="text"
                  value={atmosphere}
                  onChange={(e) => setAtmosphere(e.target.value)}
                  placeholder={currentPreset.placeholders.atmosphere}
                  className="min-h-[40px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Luật lệ, chuẩn mực &amp; giới hạn thế giới
                </label>
                <textarea
                  rows={rules.length > 350 ? 6 : 3}
                  value={rules}
                  onChange={(e) => setRules(e.target.value)}
                  placeholder={currentPreset.placeholders.rules}
                  className="w-full resize-y rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                />
              </div>
            </div>
          )}
        </div>

        {/* Accordion 3: Main Character */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('mc')}
            aria-expanded={openSections.mc}
            className="flex min-h-[58px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.035]"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              {mcAbsentAtStart ? (
                <UserX className="h-4 w-4 shrink-0 text-amber-300" />
              ) : (
                <UserCheck className="h-4 w-4 shrink-0 text-blue-300" />
              )}
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-50">
                  Nhân vật chính
                </div>
                <div className="truncate text-xs text-slate-400">
                  {mcSummaryText}
                </div>
              </div>
            </div>
            {openSections.mc ? (
              <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
            )}
          </button>

          {openSections.mc && (
            <div className="space-y-3 border-t border-white/[0.06] bg-[#111b2c]/70 px-4 py-4">
              {/* Character Preset File Export / Import Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-400/20 bg-sky-950/20 px-3 py-2.5">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-sky-200">
                    File hồ sơ Nhân vật riêng (.json)
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Lưu hoặc nạp nhanh hồ sơ NV, quy tắc riêng, tài sản BĐS/Garage &amp; ảnh đại diện.
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <input
                    ref={charPresetFileInputRef}
                    type="file"
                    accept=".json,application/json"
                    onChange={(e) => void handleImportCharacterPresetFile(e)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={isHandlingCharPreset}
                    onClick={() => void handleExportCharacterPreset()}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-sky-500/20 px-3 text-[11.5px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/40 transition-colors hover:bg-sky-500/30 disabled:opacity-50"
                  >
                    <Download className="h-3.5 w-3.5 shrink-0" />
                    <span>Lưu / Tải file nhân vật</span>
                  </button>
                  <button
                    type="button"
                    disabled={isHandlingCharPreset}
                    onClick={() => charPresetFileInputRef.current?.click()}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-emerald-500/20 px-3 text-[11.5px] font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-400/40 transition-colors hover:bg-emerald-500/30 disabled:opacity-50"
                  >
                    <Upload className="h-3.5 w-3.5 shrink-0" />
                    <span>Nạp file nhân vật</span>
                  </button>
                </div>
              </div>

              {charPresetNotice && (
                <div
                  className={`rounded-xl px-3 py-2 text-xs font-medium ring-1 ring-inset ${
                    charPresetNotice.isErr
                      ? 'bg-rose-500/12 text-rose-200 ring-rose-400/35'
                      : 'bg-emerald-500/12 text-emerald-200 ring-emerald-400/35'
                  }`}
                >
                  {charPresetNotice.text}
                </div>
              )}

              {/* Absent at start toggle */}
              <label
                className={`flex min-h-[48px] cursor-pointer items-start gap-3 rounded-xl px-3.5 py-2.5 ring-1 ring-inset transition-colors ${
                  mcAbsentAtStart
                    ? 'bg-amber-500/12 text-amber-100 ring-amber-400/35'
                    : 'bg-white/[0.04] text-slate-200 ring-white/[0.07] hover:bg-white/[0.07]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={mcAbsentAtStart}
                  onChange={(e) => setMcAbsentAtStart(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-white/20 bg-[#0e1625] accent-amber-400"
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold">
                    Không có mặt / Không tham gia ngay từ đầu
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    Bật nếu bạn muốn tập trung vào dàn NPC và bối cảnh trước — AI
                    sẽ không tự ý đưa nhân vật chính vào cảnh cho đến khi bạn chủ
                    động xuất hiện.
                  </div>
                </div>
              </label>

              <div
                className={`space-y-3 transition-opacity ${
                  mcAbsentAtStart ? 'opacity-60' : 'opacity-100'
                }`}
              >
                <div
                  className={`grid grid-cols-1 gap-2.5 ${
                    isShowbizGenre ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
                  }`}
                >
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      Tên nhân vật chính
                    </label>
                    <input
                      type="text"
                      value={mcName}
                      onChange={(e) => setMcName(e.target.value)}
                      placeholder="Để trống nếu muốn AI tự chọn"
                      className="min-h-[40px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      Xưng hô
                    </label>
                    <input
                      type="text"
                      value={mcPronoun}
                      onChange={(e) => setMcPronoun(e.target.value)}
                      placeholder="VD: tôi, anh, cô, ta..."
                      className="min-h-[40px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                    />
                  </div>
                  {isShowbizGenre && (
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-300">
                        @Tag / Handle MXH
                      </label>
                      <input
                        type="text"
                        value={mcHandle}
                        onChange={(e) => setMcHandle(e.target.value)}
                        placeholder="VD: @tranthien.official"
                        className="min-h-[40px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      Giới tính (tùy chọn)
                    </label>
                    <input
                      type="text"
                      value={mcGender}
                      onChange={(e) => setMcGender(e.target.value)}
                      placeholder="VD: Nam, Nữ, Phi nhị nguyên..."
                      className="min-h-[40px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      Tuổi (tùy chọn)
                    </label>
                    <input
                      type="text"
                      value={mcAge}
                      onChange={(e) => setMcAge(e.target.value)}
                      placeholder="VD: 22, 25 tuổi..."
                      className="min-h-[40px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Vai trò / Vị trí ban đầu
                  </label>
                  <input
                    type="text"
                    value={mcRole}
                    onChange={(e) => setMcRole(e.target.value)}
                    placeholder={currentPreset.placeholders.mcRole}
                    className="min-h-[40px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Mô tả ngắn (ngoại hình, thần thái, khí chất &amp; tính cách)
                  </label>
                  <textarea
                    rows={2}
                    value={mcDescription}
                    onChange={(e) => setMcDescription(e.target.value)}
                    placeholder={currentPreset.placeholders.mcDesc}
                    className="w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Quy tắc riêng / Ngôn ngữ nhân vật (Bắt buộc AI tuân thủ mọi lượt)
                  </label>
                  <textarea
                    rows={2}
                    value={mcPersonalRules}
                    onChange={(e) => {
                      mcPersonalRulesTouchedRef.current = true;
                      setMcPersonalRules(e.target.value);
                    }}
                    placeholder={
                      isShowbizGenre
                        ? 'VD: Nhạc 100% tiếng Anh kể cả khi nhập lyric tiếng Việt; giao tiếp tiếng Anh với nghệ sĩ quốc tế; giữ phong thái điềm tĩnh...'
                        : 'VD: Giữ phong thái điềm tĩnh, ít nói, trọng chữ tín; quy tắc ngôn ngữ tiếng Anh hoặc cách xưng hô riêng...'
                    }
                    className="w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Lịch sử cuộc đời &amp; Tiểu sử tiền truyện (Tiền đề bất biến)
                  </label>
                  <textarea
                    rows={4}
                    value={mcBackstory}
                    onChange={(e) => {
                      mcBackstoryTouchedRef.current = true;
                      setMcBackstory(e.target.value);
                    }}
                    placeholder="VD: Xuất thân, dấu mốc sự nghiệp trước khi bắt đầu truyện, quá khứ từng trải, biến cố định hình tính cách, studio / công ty / cơ ngơi đang nắm giữ..."
                    className="w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Mối quan hệ ban đầu của nhân vật chính (Mỗi dòng 1 người: Tên · Quan hệ · Thái độ)
                  </label>
                  <textarea
                    rows={3}
                    value={mcInitialRelationships}
                    onChange={(e) => {
                      mcRelationsTouchedRef.current = true;
                      setMcInitialRelationships(e.target.value);
                    }}
                    placeholder={'VD:\nMinh Khôi - Quản lý ruột & bạn từ thời đại học - Tin cậy tuyệt đối (85/100)\nKhánh Vy - Người yêu cũ / Ca sĩ hạng A - Lạnh nhạt nhưng còn vướng bận (-15/100)'}
                    className="w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                  />
                </div>

                {/* Avatar Picker */}
                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-white/[0.08] bg-[#0e1625]/70 p-2.5">
                  <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-slate-800/80 flex items-center justify-center">
                    {mcAvatarData ? (
                      <ResolvedAvatarImage
                        src={mcAvatarData}
                        keyHint={`mc_setup_${mcName || 'main'}`}
                        alt={mcName || 'Avatar'}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <UserCheck className="h-5 w-5 text-slate-500" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <input
                      type="text"
                      value={
                        mcAvatarData.startsWith('data:') ||
                        mcAvatarData.startsWith('media:') ||
                        mcAvatarData.startsWith('blob:') ||
                        isMediaRef(mcAvatarData)
                          ? ''
                          : mcAvatarData
                      }
                      onChange={(e) => {
                        setMcAvatarData(e.target.value);
                        mcAvatarPickedInSessionRef.current = Boolean(
                          e.target.value.trim(),
                        );
                      }}
                      placeholder={
                        mcAvatarData.startsWith('data:') ||
                        mcAvatarData.startsWith('media:') ||
                        mcAvatarData.startsWith('blob:') ||
                        isMediaRef(mcAvatarData)
                          ? 'Đã chọn ảnh đại diện cục bộ (hoặc dán URL https:// mới)'
                          : 'Dán URL ảnh đại diện (https://...) hoặc chọn ảnh từ máy'
                      }
                      className="w-full rounded-lg border border-white/[0.09] bg-[#0b1220] px-2.5 py-1.5 text-[11.5px] text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      ref={mcAvatarFileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => void handlePickMcAvatarFile(e)}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => mcAvatarFileInputRef.current?.click()}
                      className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-white/[0.07] px-2.5 text-[11px] font-semibold text-slate-200 hover:bg-white/[0.12]"
                    >
                      <ImagePlus className="h-3.5 w-3.5" />
                      <span>Chọn ảnh</span>
                    </button>
                    {mcAvatarData && (
                      <button
                        type="button"
                        onClick={() => {
                          setMcAvatarData('');
                          mcAvatarPickedInSessionRef.current = false;
                        }}
                        className="inline-flex min-h-[32px] items-center rounded-lg bg-rose-500/15 px-2 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/25"
                        title="Xóa ảnh đại diện"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Showbiz-only editors: Region/Market (BXH 1-100), Starting Fame/Follow/Sub/Spotify, Starting Track & USD Assets/Garage */}
                {isShowbizGenre && (
                  <>
                    <CharacterRegionAndStatsEditor
                      region={mcRegion}
                      onChangeRegion={setMcRegion}
                      startingStats={mcStartingStats}
                      onChangeStartingStats={setMcStartingStats}
                    />

                    <CharacterPersonalAssetsEditor
                      value={mcAssets}
                      onChange={setMcAssets}
                    />
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Accordion 4: Starting NPC Cast */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('npcs')}
            aria-expanded={openSections.npcs}
            className="flex min-h-[58px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.035]"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <Users className="h-4 w-4 shrink-0 text-emerald-300" />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-50">
                  Dàn nhân vật / NPC khởi đầu
                </div>
                <div className="truncate text-xs text-slate-400">
                  {npcSummaryText}
                </div>
              </div>
            </div>
            {openSections.npcs ? (
              <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
            )}
          </button>

          {openSections.npcs && (
            <div className="space-y-3 border-t border-white/[0.06] bg-[#111b2c]/70 px-4 py-4">
              {/* NPC list */}
              {npcs.length > 0 ? (
                <div className="divide-y divide-white/[0.07] rounded-xl bg-[#162032]/90 ring-1 ring-inset ring-white/[0.07]">
                  {npcs.map((npc) => (
                    <div
                      key={npc.id}
                      className="flex items-start justify-between gap-2.5 px-3.5 py-3"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <CharacterNameBadge name={npc.name} variant="list" />
                          {npc.role && (
                            <span className="text-xs text-slate-400">
                              {npc.role}
                            </span>
                          )}
                        </div>
                        {npc.relationshipToMc && (
                          <p className="text-xs leading-relaxed text-sky-200">
                            <span className="text-slate-400">Quan hệ với Main: </span>
                            {npc.relationshipToMc}
                          </p>
                        )}
                        {npc.personality && (
                          <p className="text-xs leading-relaxed text-slate-200">
                            <span className="text-slate-400">Tính cách: </span>
                            {npc.personality}
                          </p>
                        )}
                        {npc.appearance && (
                          <p className="text-xs leading-relaxed text-slate-200">
                            <span className="text-slate-400">Ngoại hình: </span>
                            {npc.appearance}
                          </p>
                        )}
                        {(npc.initialLocation || npc.initialMood || npc.privateSecret) && (
                          <p className="text-[11px] text-slate-400">
                            {[
                              npc.initialLocation
                                ? `Vị trí hiện tại: ${npc.initialLocation}`
                                : '',
                              npc.initialMood
                                ? `Tâm trạng: ${npc.initialMood}`
                                : '',
                              npc.privateSecret
                                ? `Bí mật riêng: ${npc.privateSecret}`
                                : '',
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleEditNpc(npc)}
                          aria-label={`Sửa ${npc.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/[0.08] hover:text-sky-300"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveNpc(npc.id)}
                          aria-label={`Xóa ${npc.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-500/16 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  Chưa có NPC khởi đầu. Bạn có thể thêm nhanh bên dưới hoặc dùng
                  nút &quot;AI dựng thế giới&quot; ở trên.
                </p>
              )}

              {/* Quick Add / Edit NPC Composer */}
              {npcComposerOpen ? (
                <div className="space-y-2.5 rounded-xl bg-[#162032]/90 p-3.5 ring-1 ring-inset ring-white/[0.08]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-sky-200">
                      {editingNpcId ? 'Chỉnh sửa NPC' : 'Thêm NPC khởi đầu'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        resetNpcDraft();
                        setNpcComposerOpen(false);
                      }}
                      className="rounded-lg p-1 text-slate-400 hover:bg-white/[0.08] hover:text-slate-200"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={npcNameDraft}
                      onChange={(e) => setNpcNameDraft(e.target.value)}
                      placeholder="Tên nhân vật *"
                      className="min-h-[38px] rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                    />
                    <input
                      type="text"
                      value={npcRoleDraft}
                      onChange={(e) => setNpcRoleDraft(e.target.value)}
                      placeholder="Vai trò / Nghề nghiệp"
                      className="min-h-[38px] rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                    />
                  </div>
                  <input
                    type="text"
                    value={npcRelationshipDraft}
                    onChange={(e) => setNpcRelationshipDraft(e.target.value)}
                    placeholder="Mối quan hệ & thái độ ban đầu với Main (VD: Bạn thân · Thân thiết 80/100, Đối thủ cũ · Cảnh giác)"
                    className="min-h-[38px] w-full rounded-xl border border-sky-400/20 bg-[#0e1625]/85 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                  />
                  <input
                    type="text"
                    value={npcPersonalityDraft}
                    onChange={(e) => setNpcPersonalityDraft(e.target.value)}
                    placeholder="Tính cách & khí chất ngắn gọn"
                    className="min-h-[38px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                  />
                  <input
                    type="text"
                    value={npcAppearanceDraft}
                    onChange={(e) => setNpcAppearanceDraft(e.target.value)}
                    placeholder="Ngoại hình & trang phục (dùng để tạo ảnh chân dung)"
                    className="min-h-[38px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                  />
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={npcLocationDraft}
                      onChange={(e) => setNpcLocationDraft(e.target.value)}
                      placeholder="Vị trí hiện tại (VD: Tửu quán Thập Lý Pha)"
                      className="min-h-[38px] rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                    />
                    <input
                      type="text"
                      value={npcMoodDraft}
                      onChange={(e) => setNpcMoodDraft(e.target.value)}
                      placeholder="Tâm trạng ban đầu (tùy chọn)"
                      className="min-h-[38px] rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                    />
                  </div>
                  <input
                    type="text"
                    value={npcSecretDraft}
                    onChange={(e) => setNpcSecretDraft(e.target.value)}
                    placeholder="Bí mật riêng của NPC (chỉ mình họ biết, cấm NPC khác tự đoán)..."
                    className="min-h-[38px] w-full rounded-xl border border-amber-400/20 bg-[#0e1625]/85 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                  />

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        resetNpcDraft();
                        setNpcComposerOpen(false);
                      }}
                      className="min-h-[36px] rounded-xl bg-white/[0.055] px-3 text-xs font-medium text-slate-300 ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.10]"
                    >
                      Hủy
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveNpcDraft}
                      className="min-h-[36px] rounded-xl bg-gradient-to-b from-sky-500 to-blue-600 px-3.5 text-xs font-semibold text-white hover:from-sky-400 hover:to-blue-500"
                    >
                      {editingNpcId ? 'Cập nhật' : 'Lưu NPC'}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    resetNpcDraft();
                    setNpcComposerOpen(true);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white/[0.055] px-3.5 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] transition-all hover:bg-white/[0.10] hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5 text-sky-300" />
                  <span>Thêm NPC khởi đầu</span>
                </button>
              )}

              <label className="flex min-h-[38px] cursor-pointer items-center gap-2.5 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={syncPortraitsAndStates}
                  onChange={(e) => setSyncPortraitsAndStates(e.target.checked)}
                  className="h-4 w-4 rounded border-white/20 bg-[#0e1625] accent-emerald-400"
                />
                <span>
                  Đồng bộ ngay sang Hồ sơ nhân vật, Trạng thái &amp; Thư viện Ảnh
                  NV
                </span>
              </label>
            </div>
          )}
        </div>

        {/* Accordion 4b: World Lorebook (SillyTavern JSON compatible) */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('lorebook')}
            aria-expanded={openSections.lorebook}
            className="flex min-h-[58px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.035]"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <BookMarked className="h-4 w-4 shrink-0 text-sky-300" />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-50">
                  Lorebook · Từ điển Thế giới
                </div>
                <div className="truncate text-xs text-slate-400">
                  {lorebookSummaryText}
                </div>
              </div>
            </div>
            {openSections.lorebook ? (
              <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
            )}
          </button>

          {openSections.lorebook && (
            <div className="border-t border-white/[0.06] bg-[#111b2c]/70 px-4 py-4">
              <LorebookManagerSection
                entries={lorebookEntries}
                onChange={setLorebookEntries}
                worldName={worldName}
                embedded
                onNotify={onNotify}
              />
            </div>
          )}
        </div>

        {/* Accordion 5: Opening Scenario & Launch Mode */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('opening')}
            aria-expanded={openSections.opening}
            className="flex min-h-[58px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.035]"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <BookOpen className="h-4 w-4 shrink-0 text-violet-300" />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-50">
                  Tình huống mở đầu &amp; Lượt gọi đầu tiên
                </div>
                <div className="truncate text-xs text-slate-400">
                  {openingSummaryText}
                </div>
              </div>
            </div>
            {openSections.opening ? (
              <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
            )}
          </button>

          {openSections.opening && (
            <div className="space-y-3 border-t border-white/[0.06] bg-[#111b2c]/70 px-4 py-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Tình huống mở màn / Lượt gọi đầu tiên (tùy chọn)
                </label>
                <textarea
                  rows={3}
                  value={openingScenario}
                  onChange={(e) => setOpeningScenario(e.target.value)}
                  placeholder={currentPreset.placeholders.openingScenario}
                  className="w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Cách mở màn khi bấm &quot;Bắt đầu truyện&quot;
                </label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setLaunchMode('ai_opening')}
                    className={`flex min-h-[54px] flex-col items-start justify-center rounded-xl px-3.5 py-2.5 text-left ring-1 ring-inset transition-all ${
                      launchMode === 'ai_opening'
                        ? 'bg-sky-500/18 text-sky-50 ring-sky-400/45'
                        : 'bg-white/[0.04] text-slate-300 ring-white/[0.07] hover:bg-white/[0.08]'
                    }`}
                  >
                    <span className="text-xs font-semibold">
                      AI tự viết cảnh mở màn
                    </span>
                    <span className="mt-0.5 text-[11px] text-slate-400">
                      Tạo ngay Trang 1 và gọi AI dẫn nhập bối cảnh
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLaunchMode('direct_chat')}
                    className={`flex min-h-[54px] flex-col items-start justify-center rounded-xl px-3.5 py-2.5 text-left ring-1 ring-inset transition-all ${
                      launchMode === 'direct_chat'
                        ? 'bg-sky-500/18 text-sky-50 ring-sky-400/45'
                        : 'bg-white/[0.04] text-slate-300 ring-white/[0.07] hover:bg-white/[0.08]'
                    }`}
                  >
                    <span className="text-xs font-semibold">
                      Vào thẳng trang truyện
                    </span>
                    <span className="mt-0.5 text-[11px] text-slate-400">
                      Lưu đầy đủ thế giới &amp; chờ bạn tự nhập lượt đầu
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="space-y-2.5 pb-2 pt-1">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={handleSubmitWorld}
            disabled={isGeneratingWorld}
            className="inline-flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-sky-500 to-blue-600 px-5 text-sm font-bold text-white shadow-[0_12px_28px_-8px_rgba(14,165,233,0.52)] transition-all hover:from-sky-400 hover:to-blue-500 active:scale-[0.985] disabled:opacity-50"
          >
            <Play className="h-4 w-4 fill-white text-white" />
            <span>Bắt đầu truyện</span>
          </button>

          <button
            type="button"
            onClick={handleResetForm}
            disabled={isGeneratingWorld}
            className="inline-flex min-h-[50px] items-center justify-center gap-1.5 rounded-2xl bg-white/[0.055] px-4 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] transition-all hover:bg-white/[0.10] hover:text-white active:scale-[0.985] disabled:opacity-50 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Đặt lại biểu mẫu</span>
          </button>
        </div>

        <p className="text-center text-[11px] text-slate-400">
          Phiên truyện cũ sẽ tự động lưu vào Checkpoint — bạn luôn có thể Hoàn
          tác trong mục Dữ liệu.
        </p>
      </div>
    </section>
  );
}
