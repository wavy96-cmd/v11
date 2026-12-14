import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  FileJson,
  Filter,
  FolderDown,
  FolderUp,
  Layers,
  PackageCheck,
  Pencil,
  Plus,
  Power,
  RotateCcw,
  RotateCw,
  Save,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import type {
  PresetGroupId,
  PresetModule,
  SillyTavernPresetPack,
  SillyTavernPromptRole,
  StoryImageConfig,
  TawaPreset,
} from '../types/ark';
import {
  buildUserPresetExportBundle,
  isEmbeddedCustomPresetId,
  mergeImportedPresetBundle,
  parseUserPresetImportBundle,
} from '../utils/embeddedPresets';
import {
  buildPlacementFlagsForScope,
  clearArkPnpBackupBeforeSt,
  clearExecutedTavernHelperScriptFlag,
  compileSillyTavernRegex,
  countActiveSillyTavernPrompts,
  countContentSillyTavernPrompts,
  disableNonEssentialArkModules,
  enableUiParallelInLkPrismPack,
  ensureKinhGioiDefaultRegexRules,
  estimateActivePackTokens,
  estimateTextTokens,
  executeTavernHelperScriptNow,
  exportSillyTavernPresetPackToJson,
  exportSillyTavernRegexRulesToJson,
  extractEmbeddedSillyTavernRegexRules,
  extractTavernHelperScriptsFromParsed,
  getActiveSillyTavernPreset,
  hasLkPrismMeta,
  hydrateTavernHelperStorage,
  isKinhGioiPresetPack,
  mergeSillyTavernRegexRules,
  mergeTavernHelperScripts,
  parseSillyTavernPresetJson,
  parseSillyTavernRegexJson,
  readArkPnpBackupBeforeSt,
  readStoredSillyTavernRegexRules,
  readStoredTavernHelperScripts,
  restoreArkModulesFromBackup,
  saveArkPnpBackupBeforeSt,
  saveTavernHelperScripts,
  subscribeSillyTavernRegexRules,
  subscribeTavernHelperScripts,
  writeStoredSillyTavernRegexRules,
  type SillyTavernRegexRule,
  type SillyTavernRegexScope,
  type TavernHelperScriptItem,
} from '../utils/sillyTavernPreset';
import { KinhGioiStudioModal } from './KinhGioiStudioModal';
import {
  AGE_ANCHOR_PRESETS,
  createBaseBuiltinModules,
  DEFAULT_PREFILL,
  detectAgeAnchorMode,
  detectMindPresentationMode,
  detectNarrativePovMode,
  MIND_PRESENTATION_PRESETS,
  NARRATIVE_POV_PRESETS,
  type AgeAnchorMode,
  type MindPresentationMode,
  type NarrativePovMode,
} from '../utils/storage';

interface PresetViewProps {
  tawaPreset: TawaPreset;
  storyImageConfig?: StoryImageConfig;
  onUpdateStoryImageConfig?: (
    patchOrUpdater:
      | Partial<StoryImageConfig>
      | ((prev: StoryImageConfig) => Partial<StoryImageConfig>),
  ) => void;
  onNotify?: (msg: string, type?: 'info' | 'err') => void;
  onSavePreset: (
    modules: PresetModule[],
    prefill: string,
    options?: {
      silent?: boolean;
      message?: string;
      exclusiveStyleMode?: boolean;
      deletedEmbeddedIds?: string[];
      prefillEnabled?: boolean;
      sillyTavernPresets?: SillyTavernPresetPack[];
      activeSillyTavernPresetId?: string | null;
    },
  ) => void;
  onResetDefault: () => void;
}

type FilterTabId = 'all' | PresetGroupId;

interface PresetGroupMeta {
  id: PresetGroupId;
  label: string;
  shortLabel: string;
  description: string;
}

const PRESET_GROUPS: PresetGroupMeta[] = [
  {
    id: 'style',
    label: 'Văn phong thể loại',
    shortLabel: 'Văn phong',
    description:
      'Văn phong chuyên biệt theo bối cảnh: Hiện đại, Pokémon, One Piece, Tiên hiệp, Võ hiệp, Tận thế và Cổ trang.',
  },
  {
    id: 'personal',
    label: 'Đồ riêng (Cá nhân)',
    shortLabel: 'Đồ riêng',
    description:
      'Slot cá nhân để tự đặt tên, viết chỉ dẫn riêng và bật/tắt độc lập kèm văn phong.',
  },
  {
    id: 'perspective',
    label: 'Góc nhìn & Xưng hô',
    shortLabel: 'Góc nhìn',
    description: 'Kiểm soát ngôi kể, điểm quan sát và xưng hô nhất quán.',
  },
  {
    id: 'intimacy',
    label: 'Thân mật & Vật lý cơ thể',
    shortLabel: 'Thân mật & Vật lý',
    description:
      'Nhịp tiếp xúc, ngôn từ trực diện, phong cách thân mật và vật lý tư thế.',
  },
  {
    id: 'appearance',
    label: 'Ngoại hình & Trang phục',
    shortLabel: 'Ngoại hình',
    description:
      'Miêu tả ngũ quan, dáng vóc, trang phục và lớp trang điểm nhân vật nữ.',
  },
  {
    id: 'core',
    label: 'Cốt lõi & Khác',
    shortLabel: 'Cốt lõi & Khác',
    description:
      'Động cơ mở rộng diễn biến, lịch sử hội thoại và mô-đun tùy chỉnh.',
  },
];

const BUILTIN_PROTECTED_IDS = new Set([
  'm1',
  'm3',
  'm4',
  'm_style_pokemon',
  'm_style_one_piece',
  'm_style_modern',
  'm_style_xianxia',
  'm_style_wuxia',
  'm_style_apocalypse',
  'm_style_ancient',
  'm_style_nsfw_sensual',
  'm_style_nsfw_asmr',
  'm_style_custom_author',
  'm_personal_slot_1',
  'm_personal_slot_2',
  'm_personal_slot_3',
  'm_grounded_intimacy',
  'm_narrative_person',
  'm_mind_presentation',
  'm_direct_terms',
  'm_wild_conquest_intimacy',
  'm_grooming_and_dress',
  'm_appearance_and_posture',
  'm_varied_portrait',
  'm_age_anchor',
  'm_body_focus_stockings',
  'm_body_focus_chest',
  'm_body_focus_hip',
  'm_body_focus_legs',
  'm_body_focus_feet',
  'm_body_physics',
  'm_lyric_4bar_performance',
  'm_world_narrator_principles',
  'm_main_switch_autonomous_npc',
  'm_character_motivation',
  'm_realistic_consequences',
  'm_information_boundary',
  'm_parallel_world',
  'm_modern_dialogue_style',
  'm_cultivation_hierarchy_rankings',
  'm_wuxia_nine_yin_gm',
]);

function isPersonalSlotModule(mod: PresetModule): boolean {
  if (mod.isPersonalSlot) return true;
  return /^m_personal_slot_\d+$/i.test(mod.id || '');
}

function isCustomDeletableModule(mod: PresetModule): boolean {
  if (isPersonalSlotModule(mod)) return false;
  if (mod.isCustom) return true;
  if ((mod.id || '').startsWith('m_custom_')) return true;
  const trimmed = (mod.content || '').trim();
  if (trimmed === 'Chat History' || trimmed === '</chathistory>') return false;
  return Boolean(mod.id && !BUILTIN_PROTECTED_IDS.has(mod.id));
}

function classifyPresetGroup(mod: PresetModule): PresetGroupId {
  if (
    mod.group === 'style' ||
    mod.group === 'personal' ||
    mod.group === 'perspective' ||
    mod.group === 'intimacy' ||
    mod.group === 'appearance' ||
    mod.group === 'core'
  ) {
    return mod.group;
  }

  const id = (mod.id || '').toLowerCase();
  const name = (mod.name || '').toLowerCase();
  const content = (mod.content || '').toLowerCase();

  if (
    id.startsWith('m_style_') ||
    /<genre_style_[a-z0-9_]+>/i.test(content) ||
    /^văn phong\s*:/i.test(name)
  ) {
    return 'style';
  }

  if (isPersonalSlotModule(mod) || /^đồ riêng\b/i.test(name)) {
    return 'personal';
  }

  if (
    id === 'm1' ||
    id === 'm_narrative_person' ||
    id === 'm_mind_presentation' ||
    /narrative\s*person|ngôi thứ|góc nhìn thượng đế|tiếng lòng|nhập vai\s*&\s*xưng hô/i.test(
      name,
    ) ||
    /<(narrative_person|mind_presentation)>/i.test(content)
  ) {
    return 'perspective';
  }

  if (
    id === 'm_grounded_intimacy' ||
    id === 'm_direct_terms' ||
    id === 'm_wild_conquest_intimacy' ||
    id === 'm_body_physics' ||
    /grounded\s*intimacy|direct\s*terms|từ ngữ trực diện|chinh phục hoang dã|thân mật|body\s*physics|vật lý cơ thể/i.test(
      name,
    ) ||
    /<(grounded_intimacy|direct_terms|intimacy_tone|body_physics)>/i.test(
      content,
    )
  ) {
    return 'intimacy';
  }

  if (
    id === 'm_grooming_and_dress' ||
    id === 'm_appearance_and_posture' ||
    id === 'm_varied_portrait' ||
    id === 'm_age_anchor' ||
    id.startsWith('m_body_focus_') ||
    /trang phục\s*&\s*trang điểm|appearance\s*&\s*posture|ngũ quan|miêu tả không dán nhãn|varied\s*portrait|neo tuổi tác|trọng tâm\s*:|ái vật tất chân|chiêm ngưỡng/i.test(
      name,
    ) ||
    /<(grooming_and_dress|appearance_and_posture|varied_portrait|age_anchor|body_focus)>/i.test(
      content,
    )
  ) {
    return 'appearance';
  }

  return 'core';
}

function getPresetSummary(mod: PresetModule): string {
  const id = (mod.id || '').toLowerCase();
  const name = (mod.name || '').toLowerCase();
  const content = (mod.content || '').trim();

  if (id === 'm_style_pokemon' || /<genre_style_pokemon>/i.test(content)) {
    return 'Phiêu lưu & Đời thường chuẩn Light Novel/Anime Pokémon, sinh thái sống động, giữ nguyên tên gốc tiếng Anh Pokémon & chiêu thức.';
  }
  if (id === 'm_style_one_piece' || /<genre_style_one_piece>/i.test(content)) {
    return 'Phiêu lưu Đại Hải Trình phóng khoáng, sử thi biển cả, Trái Ác Quỷ, Haki, băng nhóm & tiền truy nã.';
  }
  if (id === 'm_style_modern' || /<genre_style_modern>/i.test(content)) {
    return 'Tự nhiên, đời thường, sắc nét theo bối cảnh đô thị hiện đại, nhịp kể linh hoạt.';
  }
  if (id === 'm_style_xianxia' || /<genre_style_xianxia>/i.test(content)) {
    return 'Huyền ảo, linh khí/cảnh giới/tu luyện, ngôn từ cổ điển trang nhã mà cuốn hút.';
  }
  if (
    id === 'm_cultivation_hierarchy_rankings' ||
    /<cultivation_hierarchy_rankings>/i.test(content)
  ) {
    return 'Hệ thống cảnh giới tu tiên chuẩn xác, tách bạch cảnh giới vs chiến lực thực chiến, Bảng Thiên–Địa–Nhân & Bảng Thiên Kiêu.';
  }
  if (id === 'm_style_wuxia' || /<genre_style_wuxia>/i.test(content)) {
    return 'Giang hồ, chiêu thức/khí kình, ân oán nghĩa khí, tiết tấu dứt khoát đậm chất võ lâm.';
  }
  if (
    id === 'm_style_apocalypse' ||
    /<genre_style_apocalypse>/i.test(content)
  ) {
    return 'Sinh tồn khốc liệt, căng thẳng, chú trọng khan hiếm tài nguyên và hiểm họa thực tế.';
  }
  if (id === 'm_style_ancient' || /<genre_style_ancient>/i.test(content)) {
    return 'Cung đình/xưa cũ, lễ nghi, phục sức, không gian và xưng hô cổ trang chuẩn mực.';
  }
  if (id === 'm_style_nsfw_sensual') {
    return 'Nồng diễm diễm tình: giác quan dày đặc, phân tách rõ kho từ nữ/giả gái và nam giới, tránh lạm dụng số 3.';
  }
  if (id === 'm_style_nsfw_asmr') {
    return 'Cực hạn giác quan · Đắm chìm bên tai: nhấn âm thanh/nhịp thở đúng đoạn tương tác sát tai, giữ thoại thường tự nhiên.';
  }
  if (id === 'm_style_custom_author') {
    return 'Ô văn phong tự định — mở để dán trực tiếp bút pháp riêng của bạn và bật thay cho các văn phong khác.';
  }
  if (isPersonalSlotModule(mod)) {
    const cleaned = String(content ?? '')
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    return cleaned
      ? cleaned.slice(0, 88)
      : 'Chưa nhập nội dung — chạm để đặt tên và viết chỉ dẫn văn phong cá nhân.';
  }

  if (id === 'm1' || /nhập vai\s*&\s*xưng hô/i.test(name)) {
    return 'Kể chuyện tiếng Việt mạch lạc, tự nhiên và giữ nhất quán xưng hô.';
  }
  if (
    id === 'm_grounded_intimacy' ||
    /<grounded_intimacy>/i.test(content)
  ) {
    return 'Phản ứng tiếp xúc đúng ngữ cảnh & quan hệ, chống động dục tùy tiện.';
  }
  if (
    id === 'm_narrative_person' ||
    /<narrative_person>/i.test(content)
  ) {
    const povMode = detectNarrativePovMode(mod);
    if (povMode) {
      return NARRATIVE_POV_PRESETS[povMode].summary;
    }
    return 'Kiểm soát ngôi kể (Thượng Đế / Ngôi 2 "bạn" / Ngôi 3 / Ngôi 1 "tôi") và chuyển góc nhìn mượt.';
  }
  if (
    id === 'm_mind_presentation' ||
    /<mind_presentation>/i.test(content)
  ) {
    const mindMode = detectMindPresentationMode(mod);
    if (mindMode) {
      return MIND_PRESENTATION_PRESETS[mindMode].summary;
    }
    return 'Hiển thị tiếng lòng nhân vật (Làm đẹp <wave_mind> thu gọn hoặc Hòa vào chính văn in nghiêng).';
  }
  if (id === 'm_direct_terms' || /<direct_terms>/i.test(content)) {
    return 'Dùng từ ngữ trực diện đúng bối cảnh, tránh ẩn dụ vòng vo.';
  }
  if (
    id === 'm_wild_conquest_intimacy' ||
    /<intimacy_tone>/i.test(content)
  ) {
    return 'Phong cách thân mật bất đối xứng, giữ kháng cự và hàng rào cứng cho User.';
  }
  if (
    id === 'm_grooming_and_dress' ||
    /<grooming_and_dress>/i.test(content)
  ) {
    return 'Trang phục, trang điểm và sự chỉn chu của nhân vật nữ hợp hoàn cảnh.';
  }
  if (
    id === 'm_appearance_and_posture' ||
    /<appearance_and_posture>/i.test(content)
  ) {
    return 'Miêu tả ngũ quan & thể thái nhân vật nữ gắn với động tác, thần thái.';
  }
  if (id === 'm_varied_portrait' || /<varied_portrait>/i.test(content)) {
    return 'Tránh dán nhãn/báo lặp thông số cơ thể và thói quen cũ; tả vóc dáng gián tiếp qua hành động, thoại & biểu cảm gọn.';
  }
  if (id === 'm_age_anchor' || /<age_anchor>/i.test(content)) {
    const ageMode = detectAgeAnchorMode(mod);
    if (ageMode) {
      return AGE_ANCHOR_PRESETS[ageMode].summary;
    }
    return 'Neo hình mạo & chất cảm cơ thể nữ (Thông thường / Thiếu nữ / Thục nữ 30+).';
  }
  if (id === 'm_body_focus_stockings') {
    return 'Trọng tâm tất chân & lớp bao bọc đôi chân (nữ), hòa vào động tác và thái độ nhân vật.';
  }
  if (id === 'm_body_focus_chest') {
    return 'Trọng tâm miêu tả vòng ngực nữ gắn với động tác, bối cảnh và chừng mực, không chiếm kín cả đoạn.';
  }
  if (id === 'm_body_focus_hip') {
    return 'Trọng tâm miêu tả vòng mông nữ theo cử động, trang phục và tương tác hiện trường.';
  }
  if (id === 'm_body_focus_legs') {
    return 'Trọng tâm miêu tả đôi chân nữ gắn với tư thế, chất cảm và hồi đáp của nhân vật.';
  }
  if (id === 'm_body_focus_feet') {
    return 'Trọng tâm miêu tả bàn chân nữ nối liền với tư thế toàn thân và thái độ nhân vật.';
  }
  if (id === 'm_body_physics' || /<body_physics>/i.test(content)) {
    return 'Sắp xếp tay chân, trọng lượng, chiều cao và chuyển tiếp tư thế hợp vật lý.';
  }
  if (
    id === 'm_lyric_4bar_performance' ||
    /<lyric_4bar_performance>/i.test(content)
  ) {
    return 'Tiếp nhận lyric theo từng nhịp 4 bar, giữ nguyên văn 100% ca từ (không cắt/sửa/che lọc), chỉ diễn phản ứng NPC.';
  }
  if (
    id === 'm_world_narrator_principles' ||
    /<world_narrator_principles>/i.test(content)
  ) {
    return 'Nguyên tắc 70/30, nhân vật độc lập không gồng/lặp, sương mù thông tin, kết lượt tự nhiên không hỏi ý kiến.';
  }
  if (
    id === 'm_main_switch_autonomous_npc' ||
    /<main_switch_autonomous_npc>/i.test(content)
  ) {
    return 'Khi đổi Main, nhân vật cũ tự vận hành như NPC độc lập (không đứng hình/im ru), góc nhìn bám đúng nhân vật mới.';
  }
  if (
    id === 'm_wuxia_nine_yin_gm' ||
    /<wuxia_nine_yin_gm>/i.test(content)
  ) {
    return 'Quản trò thế giới mở Kiếm hiệp Cửu Âm Chân Kinh: giang hồ chân thực, chiêu thức nội công và biến cố đa tuyến.';
  }
  if (
    id === 'm_character_motivation' ||
    /<character_motivation>/i.test(content)
  ) {
    return 'Động cơ & phản ứng riêng theo trải nghiệm từng nhân vật, giữ quyền tự chủ quyết định then chốt của User.';
  }
  if (
    id === 'm_realistic_consequences' ||
    /<realistic_consequences>/i.test(content)
  ) {
    return 'Hậu quả đời thường khi vô duyên/thiếu chừng mực, cấm bịa màn lật kèo ảo tưởng hay bẻ gãy quan hệ gượng gạo.';
  }
  if (
    id === 'm_information_boundary' ||
    /<information_boundary>/i.test(content)
  ) {
    return 'Tách biệt góc nhìn người đọc với nhận thức nhân vật: cấm linh cảm/nghi ngờ vô cớ và tuân thủ giới hạn khi bị giam giữ/cách ly.';
  }
  if (id === 'm_parallel_world' || /<parallel_world>/i.test(content)) {
    return 'Xuất bảng "Thế giới song song" (<wave_parallel>) thu gọn ở cuối lượt cho diễn biến ngoài sân khấu đồng thời gian.';
  }
  if (
    id === 'm_modern_dialogue_style' ||
    /<modern_dialogue_style>/i.test(content)
  ) {
    return 'Văn phong đối thoại giới trẻ hiện đại (15–25% trend), sắc thái nghệ sĩ/idol, phân tách chat nhóm vs thoại trực tiếp và an toàn NPC.';
  }
  if (content === 'Chat History') {
    return 'Điểm chèn lịch sử hội thoại các lượt gần nhất vào chuỗi gửi Proxy.';
  }
  if (content === '</chathistory>') {
    return 'Đóng khung lịch sử hội thoại trước lượt nhập mới của người chơi.';
  }

  const singleLine = String(content ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  return singleLine ? singleLine.slice(0, 88) : 'Mô-đun tùy chỉnh.';
}

export function PresetView({
  tawaPreset,
  storyImageConfig,
  onUpdateStoryImageConfig,
  onNotify,
  onSavePreset,
  onResetDefault,
}: PresetViewProps) {
  const [modules, setModules] = useState<PresetModule[]>(
    Array.isArray(tawaPreset?.modules) ? tawaPreset.modules : [],
  );
  const [prefill, setPrefill] = useState(tawaPreset?.prefill || '');
  const [exclusiveStyleMode, setExclusiveStyleMode] = useState<boolean>(
    tawaPreset?.exclusiveStyleMode ?? true,
  );
  const [activeTab, setActiveTab] = useState<FilterTabId>('all');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [collapsedGroups, setCollapsedGroups] = useState<
    Record<PresetGroupId, boolean>
  >({
    style: false,
    personal: false,
    perspective: false,
    intimacy: false,
    appearance: false,
    core: false,
  });
  const [prefillOpen, setPrefillOpen] = useState(false);

  // Remix Preset Sync & Embed Panel State
  const [syncPanelOpen, setSyncPanelOpen] = useState(false);
  const [copiedBundleJson, setCopiedBundleJson] = useState('');
  const [justCopied, setJustCopied] = useState(false);
  const copyResetTimerRef = useRef<number | null>(null);
  const [pasteImportOpen, setPasteImportOpen] = useState(false);
  const [pasteImportText, setPasteImportText] = useState('');
  const presetFileInputRef = useRef<HTMLInputElement>(null);

  // SillyTavern Chat Completion Preset Packs State
  const [stPacks, setStPacks] = useState<SillyTavernPresetPack[]>(
    Array.isArray(tawaPreset?.sillyTavernPresets)
      ? tawaPreset.sillyTavernPresets
      : [],
  );
  const [activeStPackId, setActiveStPackId] = useState<string | null>(
    tawaPreset?.activeSillyTavernPresetId ?? null,
  );
  const [expandedStPackId, setExpandedStPackId] = useState<string | null>(
    tawaPreset?.activeSillyTavernPresetId ?? null,
  );
  const [stSearchQuery, setStSearchQuery] = useState('');
  const [stFilterMode, setStFilterMode] = useState<
    'all' | 'enabled' | 'disabled' | 'long'
  >('all');
  const [expandedStPromptKey, setExpandedStPromptKey] = useState<string | null>(
    null,
  );
  const [stPromptDraft, setStPromptDraft] = useState<{
    name: string;
    role: SillyTavernPromptRole;
    content: string;
  } | null>(null);
  const [renamingStPackId, setRenamingStPackId] = useState<string | null>(null);
  const [renamingStPackName, setRenamingStPackName] = useState('');
  const [confirmDeleteStPackId, setConfirmDeleteStPackId] = useState<
    string | null
  >(null);
  const [stPasteOpen, setStPasteOpen] = useState(false);
  const [stPasteText, setStPasteText] = useState('');
  const [kgStudioPackId, setKgStudioPackId] = useState<string | null>(null);

  // SillyTavern Regex Rules State (stored in localStorage + live-synced to display & prompt pipeline)
  const [stRegexRules, setStRegexRules] = useState<SillyTavernRegexRule[]>(() =>
    readStoredSillyTavernRegexRules(),
  );
  const stRegexFileInputRef = useRef<HTMLInputElement>(null);
  const [stRegexPasteOpen, setStRegexPasteOpen] = useState(false);
  const [stRegexPasteText, setStRegexPasteText] = useState('');
  const [stRegexAddOpen, setStRegexAddOpen] = useState(false);
  const [stRegexConfirmClearAll, setStRegexConfirmClearAll] = useState(false);
  const [editingStRegexId, setEditingStRegexId] = useState<string | null>(null);
  const [stRegexDraft, setStRegexDraft] = useState<{
    scriptName: string;
    findRegex: string;
    replaceString: string;
    trimStringsText: string;
    scope: SillyTavernRegexScope;
    enabled: boolean;
  }>({
    scriptName: '',
    findRegex: '',
    replaceString: '',
    trimStringsText: '',
    scope: 'display',
    enabled: true,
  });

  // Tavern Helper Scripts (`type: "script"`) State
  const [tavernScripts, setTavernScripts] = useState<TavernHelperScriptItem[]>(
    () => readStoredTavernHelperScripts(),
  );
  const thScriptFileInputRef = useRef<HTMLInputElement>(null);
  const [thScriptPasteOpen, setThScriptPasteOpen] = useState(false);
  const [thScriptPasteText, setThScriptPasteText] = useState('');
  const [thScriptConfirmClearAll, setThScriptConfirmClearAll] = useState(false);

  // Create New Preset Modal State
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftGroup, setDraftGroup] = useState<PresetGroupId>('personal');
  const [draftContent, setDraftContent] = useState('');
  const [draftEnabled, setDraftEnabled] = useState(true);
  const [draftError, setDraftError] = useState('');
  const draftNameInputRef = useRef<HTMLInputElement>(null);

  const baseBuiltinModules = useMemo(() => createBaseBuiltinModules(), []);

  const exportSnapshot = useMemo(
    () =>
      buildUserPresetExportBundle(
        {
          ...tawaPreset,
          modules,
          prefill,
          exclusiveStyleMode,
        },
        storyImageConfig,
        baseBuiltinModules,
        DEFAULT_PREFILL,
      ),
    [
      tawaPreset,
      modules,
      prefill,
      exclusiveStyleMode,
      storyImageConfig,
      baseBuiltinModules,
    ],
  );

  useEffect(() => {
    setModules(Array.isArray(tawaPreset?.modules) ? tawaPreset.modules : []);
    setPrefill(tawaPreset?.prefill || '');
    setExclusiveStyleMode(tawaPreset?.exclusiveStyleMode ?? true);
    setStPacks(
      Array.isArray(tawaPreset?.sillyTavernPresets)
        ? tawaPreset.sillyTavernPresets
        : [],
    );
    setActiveStPackId(tawaPreset?.activeSillyTavernPresetId ?? null);
  }, [tawaPreset]);

  const activeStSummary = useMemo(
    () =>
      getActiveSillyTavernPreset({
        sillyTavernPresets: stPacks,
        activeSillyTavernPresetId: activeStPackId,
      }),
    [stPacks, activeStPackId],
  );

  const kgStudioPack = useMemo(
    () =>
      kgStudioPackId
        ? stPacks.find((p) => p.id === kgStudioPackId) ?? null
        : null,
    [kgStudioPackId, stPacks],
  );

  useEffect(() => {
    return subscribeSillyTavernRegexRules(() => {
      setStRegexRules(readStoredSillyTavernRegexRules());
    });
  }, []);

  const onNotifyRef = useRef(onNotify);
  onNotifyRef.current = onNotify;

  useEffect(() => {
    let cancelled = false;
    const unsubscribe = subscribeTavernHelperScripts(() => {
      setTavernScripts(readStoredTavernHelperScripts());
    });
    void hydrateTavernHelperStorage().then((res) => {
      if (cancelled) return;
      setTavernScripts(res.scripts);
      if (!res.ok && res.error) {
        onNotifyRef.current?.(res.error, 'err');
      }
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  useEffect(
    () => () => {
      if (copyResetTimerRef.current !== null) {
        window.clearTimeout(copyResetTimerRef.current);
      }
    },
    [],
  );

  useEffect(() => {
    if (!createModalOpen) return;
    const timer = window.setTimeout(() => {
      draftNameInputRef.current?.focus();
    }, 50);
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setCreateModalOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [createModalOpen]);

  const hasUnsavedEdits = useMemo(() => {
    const savedModules = Array.isArray(tawaPreset?.modules)
      ? tawaPreset.modules
      : [];
    if ((prefill || '') !== (tawaPreset?.prefill || '')) return true;
    if (exclusiveStyleMode !== (tawaPreset?.exclusiveStyleMode ?? true)) {
      return true;
    }
    if (modules.length !== savedModules.length) return true;
    for (let i = 0; i < modules.length; i++) {
      const a = modules[i];
      const b = savedModules[i];
      if (
        !b ||
        a.id !== b.id ||
        a.name !== b.name ||
        a.content !== b.content ||
        a.enabled !== b.enabled ||
        a.group !== b.group
      ) {
        return true;
      }
    }
    return false;
  }, [modules, prefill, exclusiveStyleMode, tawaPreset]);

  const enabledCount = useMemo(
    () => modules.filter((m) => m.enabled).length,
    [modules],
  );

  const groupedEntries = useMemo(() => {
    const map: Record<
      PresetGroupId,
      Array<{ mod: PresetModule; globalIdx: number }>
    > = {
      style: [],
      personal: [],
      perspective: [],
      intimacy: [],
      appearance: [],
      core: [],
    };
    modules.forEach((mod, globalIdx) => {
      const group = classifyPresetGroup(mod);
      map[group].push({ mod, globalIdx });
    });
    return map;
  }, [modules]);

  const activeStyleEntries = useMemo(
    () => groupedEntries.style.filter((entry) => entry.mod.enabled),
    [groupedEntries],
  );

  const visibleGroups = useMemo(() => {
    if (activeTab === 'all') {
      return PRESET_GROUPS.filter((g) => groupedEntries[g.id].length > 0);
    }
    return PRESET_GROUPS.filter(
      (g) => g.id === activeTab && groupedEntries[g.id].length > 0,
    );
  }, [activeTab, groupedEntries]);

  const openCreateModal = (presetGroup?: PresetGroupId) => {
    setDraftName('');
    setDraftGroup(
      presetGroup || (activeTab === 'all' ? 'personal' : activeTab),
    );
    setDraftContent('');
    setDraftEnabled(true);
    setDraftError('');
    setCreateModalOpen(true);
  };

  const handleCreatePreset = () => {
    const cleanName = draftName.trim();
    const cleanContent = draftContent.trim();
    if (!cleanName) {
      setDraftError('Vui lòng nhập tên mô-đun Preset.');
      draftNameInputRef.current?.focus();
      return;
    }
    if (!cleanContent) {
      setDraftError('Vui lòng nhập nội dung chỉ dẫn cho mô-đun Preset.');
      return;
    }

    const newMod: PresetModule = {
      id: `m_custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      enabled: draftEnabled,
      content: cleanContent,
      group: draftGroup,
      isCustom: true,
    };

    const nextModules = modules.map((m) =>
      draftEnabled &&
      draftGroup === 'style' &&
      exclusiveStyleMode &&
      classifyPresetGroup(m) === 'style'
        ? { ...m, enabled: false }
        : m,
    );
    const insertIdx = nextModules.findIndex(
      (m) =>
        m.content.trim() === 'Chat History' ||
        m.content.trim() === '</chathistory>',
    );
    if (insertIdx >= 0) {
      nextModules.splice(insertIdx, 0, newMod);
    } else {
      nextModules.push(newMod);
    }

    setModules(nextModules);
    setCollapsedGroups((prev) => ({ ...prev, [draftGroup]: false }));
    if (activeTab !== 'all' && activeTab !== draftGroup) {
      setActiveTab(draftGroup);
    }
    setCreateModalOpen(false);
    setDraftError('');
    onSavePreset(nextModules, prefill, {
      message: `Đã thêm Preset "${cleanName}".`,
      exclusiveStyleMode,
    });
  };

  const applyQuickPresetImmediate = (
    globalIdx: number,
    spec: {
      moduleName: string;
      content: string;
      group: PresetGroupId;
      message: string;
    },
  ) => {
    const nextModules = modules.map((m, idx) =>
      idx === globalIdx
        ? {
            ...m,
            name: spec.moduleName,
            content: spec.content,
            enabled: true,
            group: spec.group,
          }
        : m,
    );
    setModules(nextModules);
    onSavePreset(nextModules, prefill, {
      message: spec.message,
      exclusiveStyleMode,
    });
  };

  const handleToggleExclusiveStyleMode = () => {
    const nextExclusive = !exclusiveStyleMode;
    let nextModules = modules;
    let keptStyleName = '';
    let disabledOthersCount = 0;

    if (nextExclusive) {
      let keptFirst = false;
      nextModules = modules.map((m) => {
        if (classifyPresetGroup(m) !== 'style' || !m.enabled) return m;
        if (!keptFirst) {
          keptFirst = true;
          keptStyleName = m.name || 'thể loại đầu tiên';
          return m;
        }
        disabledOthersCount += 1;
        return { ...m, enabled: false };
      });
    }

    setExclusiveStyleMode(nextExclusive);
    setModules(nextModules);
    onSavePreset(nextModules, prefill, {
      exclusiveStyleMode: nextExclusive,
      message: nextExclusive
        ? disabledOthersCount > 0
          ? `Đã bật chế độ chọn 1 văn phong (giữ "${keptStyleName}", tắt ${disabledOthersCount} thể loại còn lại).`
          : 'Đã bật chế độ chỉ chọn 1 văn phong thể loại để tránh xung đột.'
        : 'Đã cho phép bật đồng thời nhiều văn phong thể loại.',
    });
  };

  const toggleModuleImmediate = (globalIdx: number) => {
    const target = modules[globalIdx];
    if (!target) return;
    const willEnable = !target.enabled;
    const targetGroup = classifyPresetGroup(target);
    const shouldEnforceExclusiveStyle =
      willEnable && targetGroup === 'style' && exclusiveStyleMode;

    const nextModules = modules.map((m, i) => {
      if (i === globalIdx) return { ...m, enabled: willEnable };
      if (shouldEnforceExclusiveStyle && classifyPresetGroup(m) === 'style') {
        return { ...m, enabled: false };
      }
      return m;
    });

    if (
      willEnable &&
      isPersonalSlotModule(target) &&
      !(target.content || '').trim()
    ) {
      const rowKey = target.id || `mod_${globalIdx}`;
      setExpandedIds((prev) => ({ ...prev, [rowKey]: true }));
    }

    setModules(nextModules);
    onSavePreset(nextModules, prefill, { silent: true, exclusiveStyleMode });
  };

  const moveModuleImmediate = (globalIdx: number, dir: -1 | 1) => {
    const target = globalIdx + dir;
    if (target < 0 || target >= modules.length) return;
    const nextModules = [...modules];
    const tmp = nextModules[target];
    nextModules[target] = nextModules[globalIdx];
    nextModules[globalIdx] = tmp;
    setModules(nextModules);
    onSavePreset(nextModules, prefill, { silent: true, exclusiveStyleMode });
  };

  const updateModuleField = (
    globalIdx: number,
    patch: Partial<Pick<PresetModule, 'name' | 'content' | 'group'>>,
  ) => {
    setModules((prev) =>
      prev.map((m, i) => (i === globalIdx ? { ...m, ...patch } : m)),
    );
  };

  const clearPersonalSlotContent = (globalIdx: number) => {
    const target = modules[globalIdx];
    if (!target || !isPersonalSlotModule(target)) return;
    const nextModules = modules.map((m, i) =>
      i === globalIdx ? { ...m, content: '', enabled: false } : m,
    );
    setModules(nextModules);
    onSavePreset(nextModules, prefill, {
      message: `Đã xóa trắng nội dung "${target.name || 'Đồ riêng'}".`,
      exclusiveStyleMode,
    });
  };

  const updateModuleGroupImmediate = (
    globalIdx: number,
    nextGroup: PresetGroupId,
  ) => {
    const nextModules = modules.map((m, i) =>
      i === globalIdx ? { ...m, group: nextGroup } : m,
    );
    setModules(nextModules);
    setCollapsedGroups((prev) => ({ ...prev, [nextGroup]: false }));
    onSavePreset(nextModules, prefill, { silent: true, exclusiveStyleMode });
  };

  const handleDeleteCustomModule = (globalIdx: number) => {
    const target = modules[globalIdx];
    if (!target || !isCustomDeletableModule(target)) return;
    const nextModules = modules.filter((_, i) => i !== globalIdx);
    const prevDeleted = Array.isArray(tawaPreset.deletedEmbeddedIds)
      ? tawaPreset.deletedEmbeddedIds
      : [];
    const nextDeleted =
      (target.isEmbeddedDefault || isEmbeddedCustomPresetId(target.id)) &&
      !prevDeleted.includes(target.id)
        ? [...prevDeleted, target.id]
        : prevDeleted;

    setModules(nextModules);
    setConfirmDeleteId(null);
    onSavePreset(nextModules, prefill, {
      message: `Đã xóa Preset "${target.name || 'tùy chỉnh'}".`,
      exclusiveStyleMode,
      deletedEmbeddedIds: nextDeleted,
    });
  };

  const handleCopyPresetBundleForEmbed = async () => {
    const jsonText = JSON.stringify(exportSnapshot.bundle, null, 2);
    setCopiedBundleJson(jsonText);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(jsonText);
        setJustCopied(true);
        if (copyResetTimerRef.current !== null) {
          window.clearTimeout(copyResetTimerRef.current);
        }
        copyResetTimerRef.current = window.setTimeout(() => {
          setJustCopied(false);
          copyResetTimerRef.current = null;
        }, 2400);
        onNotify?.(
          exportSnapshot.summary.totalCapturedItems > 0
            ? `Đã sao chép ${exportSnapshot.summary.totalCapturedItems} mục Preset tùy chỉnh — dán vào khung chat để nhúng mặc định cho bản Remix.`
            : 'Đã sao chép gói cấu hình Preset hiện tại.',
        );
        return;
      }
    } catch {
      // Fallback to inline textarea below
    }
    onNotify?.(
      'Đã tạo mã Preset JSON ở ô bên dưới — chạm vào ô để chọn tất cả và sao chép.',
    );
  };

  const handleExportPresetBundleFile = () => {
    const jsonText = JSON.stringify(exportSnapshot.bundle, null, 2);
    const blob = new Blob([jsonText], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    a.href = url;
    a.download = `ARK_presets_${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    onNotify?.(
      `Đã xuất tệp bộ Preset (${exportSnapshot.summary.totalCapturedItems} mục tùy chỉnh).`,
    );
  };

  const persistStPacks = (
    nextPacks: SillyTavernPresetPack[],
    nextActiveId: string | null,
    options?: {
      silent?: boolean;
      message?: string;
      modulesOverride?: PresetModule[];
    },
  ) => {
    const nextModulesToSave = options?.modulesOverride ?? modules;
    if (options?.modulesOverride) {
      setModules(options.modulesOverride);
    }
    setStPacks(nextPacks);
    setActiveStPackId(nextActiveId);
    onSavePreset(nextModulesToSave, prefill, {
      exclusiveStyleMode,
      sillyTavernPresets: nextPacks,
      activeSillyTavernPresetId: nextActiveId,
      silent: options?.silent,
      message: options?.message,
    });
  };

  const handleDisableAllLegacyArkModules = () => {
    const { nextModules, disabledCount } = disableNonEssentialArkModules(modules);
    if (disabledCount === 0) {
      onNotify?.(
        'Tất cả mô-đun P&P Ark cũ đã tắt (chỉ giữ lại 03. Chat History & 04. Đóng thẻ </chathistory>).',
      );
      return;
    }
    setModules(nextModules);
    onSavePreset(nextModules, prefill, {
      exclusiveStyleMode,
      message: `Đã tắt ${disabledCount} mô-đun P&P Ark cũ (giữ lại #47 Chat History & #48 Đóng thẻ </chathistory>).`,
    });
  };

  const handleToggleActivateStPack = (packId: string) => {
    const target = stPacks.find((p) => p.id === packId);
    if (!target) return;
    const isCurrentlyActive = activeStPackId === packId;
    const nextActiveId = isCurrentlyActive ? null : packId;
    const activeItems = countActiveSillyTavernPrompts(target);

    if (isCurrentlyActive) {
      const restored = restoreArkModulesFromBackup(modules);
      clearArkPnpBackupBeforeSt();
      persistStPacks(stPacks, nextActiveId, {
        modulesOverride: restored.hadBackup ? restored.nextModules : undefined,
        message: restored.hadBackup
          ? `Đã tắt Preset SillyTavern "${target.name}" và khôi phục lại ${restored.restoredCount} mô-đun P&P Ark trước đó.`
          : `Đã tắt Preset SillyTavern "${target.name}". Quay về chuỗi Ark Lite mặc định.`,
      });
      return;
    }

    // Backing up current Ark P&P state only when transitioning from Ark Lite -> SillyTavern
    if (!activeStPackId && !readArkPnpBackupBeforeSt()) {
      saveArkPnpBackupBeforeSt(modules);
    }
    const parallelAuto = enableUiParallelInLkPrismPack(target);
    const updatedPacks = parallelAuto.enabledNow
      ? stPacks.map((p) => (p.id === packId ? parallelAuto.pack : p))
      : stPacks;
    const finalActiveItems = countActiveSillyTavernPrompts(parallelAuto.pack);
    const cleaned = disableNonEssentialArkModules(modules);
    const extraParts: string[] = [];
    if (cleaned.disabledCount > 0) {
      extraParts.push(`tự tắt ${cleaned.disabledCount} mô-đun P&P Ark cũ`);
    }
    if (parallelAuto.enabledNow) {
      extraParts.push('tự bật Thẻ Tuyến Ngầm Song Song (ui_parallel_enabled)');
    }
    persistStPacks(updatedPacks, nextActiveId, {
      modulesOverride: cleaned.nextModules,
      message:
        extraParts.length > 0
          ? `Đã kích hoạt Preset "${target.name}" (${finalActiveItems} mục đang bật · ${extraParts.join(' · ')}).`
          : `Đã kích hoạt Preset "${target.name}" (${finalActiveItems} mục đang bật).`,
    });
  };

  const handleToggleStPromptEnabled = (packId: string, identifier: string) => {
    const nextPacks = stPacks.map((pack) => {
      if (pack.id !== packId) return pack;
      return {
        ...pack,
        prompts: pack.prompts.map((item) =>
          item.identifier === identifier && !item.isMarker
            ? { ...item, enabled: !item.enabled }
            : item,
        ),
      };
    });
    persistStPacks(nextPacks, activeStPackId, { silent: true });
  };

  const handleBulkToggleStPrompts = (
    packId: string,
    mode: 'enable_all' | 'disable_all' | 'disable_long',
  ) => {
    const target = stPacks.find((p) => p.id === packId);
    if (!target) return;
    let affected = 0;
    const nextPacks = stPacks.map((pack) => {
      if (pack.id !== packId) return pack;
      return {
        ...pack,
        prompts: pack.prompts.map((item) => {
          if (item.isMarker || !item.content.trim()) return item;
          if (mode === 'enable_all') {
            if (!item.enabled) affected += 1;
            return { ...item, enabled: true };
          }
          if (mode === 'disable_all') {
            if (item.enabled) affected += 1;
            return { ...item, enabled: false };
          }
          if (item.enabled && item.content.trim().length > 1500) {
            affected += 1;
            return { ...item, enabled: false };
          }
          return item;
        }),
      };
    });
    const label =
      mode === 'enable_all'
        ? `Đã bật toàn bộ mục nội dung trong "${target.name}".`
        : mode === 'disable_all'
          ? `Đã tắt toàn bộ mục trong "${target.name}".`
          : affected > 0
            ? `Đã tắt ${affected} mục dài (>1.500 ký tự) trong "${target.name}" để tiết kiệm token.`
            : `Không có mục nào đang bật vượt 1.500 ký tự trong "${target.name}".`;
    persistStPacks(nextPacks, activeStPackId, { message: label });
  };

  const handleOpenStPromptEditor = (
    packId: string,
    identifier: string,
    item: { name: string; role: SillyTavernPromptRole; content: string },
  ) => {
    const key = `${packId}::${identifier}`;
    if (expandedStPromptKey === key) {
      setExpandedStPromptKey(null);
      setStPromptDraft(null);
      return;
    }
    setExpandedStPromptKey(key);
    setStPromptDraft({
      name: item.name,
      role: item.role,
      content: item.content,
    });
  };

  const handleSaveStPromptDraft = (packId: string, identifier: string) => {
    if (!stPromptDraft) return;
    const cleanName = stPromptDraft.name.trim() || 'Mục Prompt';
    const nextPacks = stPacks.map((pack) => {
      if (pack.id !== packId) return pack;
      return {
        ...pack,
        prompts: pack.prompts.map((item) =>
          item.identifier === identifier
            ? {
                ...item,
                name: cleanName.slice(0, 140),
                role: stPromptDraft.role,
                content: stPromptDraft.content,
              }
            : item,
        ),
      };
    });
    persistStPacks(nextPacks, activeStPackId, {
      message: `Đã lưu thay đổi mục "${cleanName}".`,
    });
    setExpandedStPromptKey(null);
    setStPromptDraft(null);
  };

  const handleSaveStPackRename = (packId: string) => {
    const trimmed = renamingStPackName.trim();
    if (!trimmed) {
      setRenamingStPackId(null);
      return;
    }
    const nextPacks = stPacks.map((pack) =>
      pack.id === packId ? { ...pack, name: trimmed.slice(0, 96) } : pack,
    );
    persistStPacks(nextPacks, activeStPackId, {
      message: `Đã đổi tên Preset thành "${trimmed.slice(0, 96)}".`,
    });
    setRenamingStPackId(null);
    setRenamingStPackName('');
  };

  const handleDeleteStPack = (packId: string) => {
    const target = stPacks.find((p) => p.id === packId);
    const nextPacks = stPacks.filter((p) => p.id !== packId);
    const wasActive = activeStPackId === packId;
    const nextActiveId = wasActive ? null : activeStPackId;
    if (expandedStPackId === packId) {
      setExpandedStPackId(null);
    }
    setConfirmDeleteStPackId(null);
    if (wasActive) {
      const restored = restoreArkModulesFromBackup(modules);
      clearArkPnpBackupBeforeSt();
      persistStPacks(nextPacks, nextActiveId, {
        modulesOverride: restored.hadBackup ? restored.nextModules : undefined,
        message: restored.hadBackup
          ? `Đã xóa Preset SillyTavern "${target?.name || 'Preset'}" và khôi phục lại các mô-đun P&P Ark trước đó.`
          : `Đã xóa Preset SillyTavern "${target?.name || 'Preset'}".`,
      });
      return;
    }
    persistStPacks(nextPacks, nextActiveId, {
      message: `Đã xóa Preset SillyTavern "${target?.name || 'Preset'}".`,
    });
  };

  const handleExportStPackJson = (pack: SillyTavernPresetPack) => {
    const jsonText = exportSillyTavernPresetPackToJson(pack);
    const blob = new Blob([jsonText], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName =
      pack.name
        .replace(/[^a-zA-Z0-9\u00C0-\u1EF9_-]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 48) || 'SillyTavern_Preset';
    a.href = url;
    a.download = `${safeName}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    onNotify?.(`Đã xuất tệp Preset SillyTavern "${pack.name}".`);
  };

  const applyImportedPresetJsonText = (rawText: string, fileName?: string) => {
    // 1. Tự động nhận diện SillyTavern Chat Completion Preset JSON (TAWA / Kính Giới / ST)
    const stParsed = parseSillyTavernPresetJson(rawText, fileName);
    if (stParsed.ok) {
      const parallelAuto = enableUiParallelInLkPrismPack(stParsed.pack);
      const incomingPack = parallelAuto.pack;
      const existingSameIdx = stPacks.findIndex(
        (p) =>
          p.name.trim().toLowerCase() === incomingPack.name.trim().toLowerCase(),
      );
      let nextPacks: SillyTavernPresetPack[];
      let finalPackId = incomingPack.id;
      if (existingSameIdx >= 0) {
        const preservedId = stPacks[existingSameIdx].id;
        finalPackId = preservedId;
        const replacedPack: SillyTavernPresetPack = {
          ...incomingPack,
          id: preservedId,
        };
        nextPacks = stPacks.map((p, i) =>
          i === existingSameIdx ? replacedPack : p,
        );
      } else {
        nextPacks = [incomingPack, ...stPacks];
      }

      // Tự động trích xuất thêm extensions.regex_scripts & bổ sung 2 rule Kính Giới an toàn nếu là Preset Kính Giới
      let embeddedRegexCount = 0;
      try {
        const rawObj = JSON.parse(rawText);
        let embeddedRules = extractEmbeddedSillyTavernRegexRules(rawObj);
        if (isKinhGioiPresetPack(incomingPack)) {
          const ensured = ensureKinhGioiDefaultRegexRules(embeddedRules);
          embeddedRules = ensured.nextRules;
        }
        if (embeddedRules.length > 0) {
          const mergedRegex = mergeSillyTavernRegexRules(
            stRegexRules,
            embeddedRules,
          );
          const savedRegex = writeStoredSillyTavernRegexRules(
            mergedRegex.nextRules,
          );
          setStRegexRules(savedRegex);
          embeddedRegexCount =
            mergedRegex.addedCount + mergedRegex.updatedCount;
        }
      } catch {
        // Ignore embedded regex extraction errors
      }

      const activeCount = countActiveSillyTavernPrompts(incomingPack);
      const totalCount = countContentSillyTavernPrompts(incomingPack);
      if (!activeStPackId && !readArkPnpBackupBeforeSt()) {
        saveArkPnpBackupBeforeSt(modules);
      }
      const cleaned = disableNonEssentialArkModules(modules);
      setExpandedStPackId(finalPackId);
      setStSearchQuery('');
      setStFilterMode('all');
      persistStPacks(nextPacks, finalPackId, {
        modulesOverride: cleaned.nextModules,
        message: `Đã nạp & kích hoạt Preset SillyTavern "${incomingPack.name}" (${activeCount}/${totalCount} mục đang bật${embeddedRegexCount > 0 ? ` · +${embeddedRegexCount} rule Regex đi kèm` : ''}${cleaned.disabledCount > 0 ? ` · đã tự tắt ${cleaned.disabledCount} mô-đun P&P Ark cũ` : ''}).`,
      });
      return true;
    }

    // 1b. Tự động nhận diện nếu người dùng nạp tệp Script (Tavern Helper) hoặc Regex SillyTavern vào ô Import Preset
    if (importScriptsAndRegexFromText(rawText, fileName, { silentOnNoMatch: true })) {
      return true;
    }

    // 2. Fallback: Gói Preset JSON riêng của Ark Lite hoặc file Backup Ark
    const parsed = parseUserPresetImportBundle(
      rawText,
      baseBuiltinModules,
      DEFAULT_PREFILL,
    );
    if (!parsed.ok) {
      onNotify?.(parsed.error, 'err');
      return false;
    }

    const merged = mergeImportedPresetBundle(
      modules,
      storyImageConfig,
      parsed.bundle,
    );

    const importedIds = new Set(parsed.bundle.customModules.map((m) => m.id));
    const prevDeleted = Array.isArray(tawaPreset.deletedEmbeddedIds)
      ? tawaPreset.deletedEmbeddedIds
      : [];
    const nextDeleted = prevDeleted.filter((id) => !importedIds.has(id));

    const nextPrefill = parsed.bundle.presetSettings.prefill || prefill;
    const nextExclusive =
      typeof parsed.bundle.presetSettings.exclusiveStyleMode === 'boolean'
        ? parsed.bundle.presetSettings.exclusiveStyleMode
        : exclusiveStyleMode;

    setModules(merged.nextModules);
    setPrefill(nextPrefill);
    setExclusiveStyleMode(nextExclusive);

    const details: string[] = [];
    if (merged.addedCustomCount > 0) {
      details.push(`+${merged.addedCustomCount} Preset tùy chỉnh`);
    }
    if (merged.updatedPersonalCount > 0) {
      details.push(`${merged.updatedPersonalCount} Đồ riêng`);
    }
    if (merged.updatedBuiltinCount > 0) {
      details.push(`${merged.updatedBuiltinCount} mô-đun chỉnh sửa`);
    }
    if (merged.addedImageStyleCount > 0) {
      details.push(`+${merged.addedImageStyleCount} kiểu vẽ ảnh`);
    }
    if (merged.updatedPromptTemplate) {
      details.push('mẫu Prompt sinh ảnh');
    }

    onSavePreset(merged.nextModules, nextPrefill, {
      exclusiveStyleMode: nextExclusive,
      deletedEmbeddedIds: nextDeleted,
      prefillEnabled: parsed.bundle.presetSettings.prefillEnabled,
      message:
        details.length > 0
          ? `Đã nạp bộ Preset: ${details.join(', ')}.`
          : 'Tất cả Preset trong gói đã có sẵn trên phiên này (không bị trùng lặp).',
    });

    if (merged.nextStoryImagePatch && onUpdateStoryImageConfig) {
      onUpdateStoryImageConfig((prev) => {
        const importedStyleIds = new Set(
          parsed.bundle.customImageStyles.map((s) => s.id),
        );
        const nextDeletedStyles = (prev.deletedEmbeddedStyleIds || []).filter(
          (id) => !importedStyleIds.has(id),
        );
        return {
          ...merged.nextStoryImagePatch,
          deletedEmbeddedStyleIds: nextDeletedStyles,
        };
      });
    }

    return true;
  };

  const handleImportPresetFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      applyImportedPresetJsonText(text, file.name);
    };
    reader.onerror = () => {
      onNotify?.('Không thể đọc tệp JSON đã chọn.', 'err');
    };
    reader.readAsText(file, 'utf-8');
  };

  // --- SillyTavern Regex Handlers ---
  const persistStRegexRules = (
    nextRules: SillyTavernRegexRule[],
    message?: string,
  ) => {
    const saved = writeStoredSillyTavernRegexRules(nextRules);
    setStRegexRules(saved);
    if (message) {
      onNotify?.(message);
    }
  };

  const importScriptsAndRegexFromText = (
    rawText: string,
    fileName?: string,
    options?: { silentOnNoMatch?: boolean },
  ): boolean => {
    const trimmed = String(rawText || '').trim();
    if (!trimmed) {
      if (!options?.silentOnNoMatch) {
        onNotify?.('Nội dung JSON đang trống.', 'err');
      }
      return false;
    }

    let parsedObj: unknown;
    try {
      parsedObj = JSON.parse(trimmed);
    } catch {
      if (!options?.silentOnNoMatch) {
        onNotify?.('Dữ liệu không phải định dạng JSON hợp lệ.', 'err');
      }
      return false;
    }

    const foundScripts = extractTavernHelperScriptsFromParsed(
      parsedObj,
      fileName,
    );
    const parsedRegex = parseSillyTavernRegexJson(rawText);

    if (foundScripts.length === 0 && !parsedRegex.ok) {
      if (!options?.silentOnNoMatch) {
        onNotify?.(parsedRegex.error, 'err');
      }
      return false;
    }

    const summaryParts: string[] = [];
    const errorNames: string[] = [];

    if (foundScripts.length > 0) {
      const currentScripts = readStoredTavernHelperScripts();
      const mergedScripts = mergeTavernHelperScripts(
        currentScripts,
        foundScripts,
      );
      // Persist to IndexedDB BEFORE executing imported JS so large (~4-5 MB)
      // scripts are safely saved even if execution throws an error.
      const initialSavePromise = saveTavernHelperScripts(
        mergedScripts.nextScripts,
      );
      setTavernScripts(readStoredTavernHelperScripts());

      const runTargets = [
        ...mergedScripts.addedScripts,
        ...mergedScripts.updatedScripts,
      ];
      const runtimeErrors = new Map<string, string>();
      for (const scriptItem of runTargets) {
        if (!scriptItem.enabled) continue;
        try {
          const execRes = executeTavernHelperScriptNow(scriptItem, {
            force: true,
          });
          if (!execRes.ok && execRes.error) {
            runtimeErrors.set(scriptItem.id, execRes.error);
            errorNames.push(`${scriptItem.name} (${execRes.error})`);
          }
        } catch (err) {
          const errMsg = err instanceof Error ? err.message : String(err);
          runtimeErrors.set(scriptItem.id, errMsg);
          errorNames.push(`${scriptItem.name} (${errMsg})`);
        }
      }

      const finalSavePromise =
        runtimeErrors.size > 0
          ? saveTavernHelperScripts(
              mergedScripts.nextScripts.map((s) =>
                runtimeErrors.has(s.id)
                  ? { ...s, lastError: runtimeErrors.get(s.id) }
                  : s,
              ),
            )
          : initialSavePromise;

      setTavernScripts(readStoredTavernHelperScripts());
      void finalSavePromise.then((saveRes) => {
        if (!saveRes.ok && saveRes.error) {
          onNotifyRef.current?.(saveRes.error, 'err');
        }
      });

      summaryParts.push(
        `${foundScripts.length} Tavern Helper Script (+${mergedScripts.addedScripts.length} mới${mergedScripts.updatedScripts.length > 0 ? `, cập nhật ${mergedScripts.updatedScripts.length}` : ''})`,
      );
    }

    let warnSuffix = '';
    if (parsedRegex.ok && parsedRegex.rules.length > 0) {
      const mergedRegex = mergeSillyTavernRegexRules(
        stRegexRules,
        parsedRegex.rules,
      );
      const savedRegex = writeStoredSillyTavernRegexRules(mergedRegex.nextRules);
      setStRegexRules(savedRegex);
      if (parsedRegex.invalidWarnings.length > 0) {
        warnSuffix = ` Cảnh báo: ${parsedRegex.invalidWarnings.length} rule không tương thích JS sẽ tự bỏ qua.`;
      }
      summaryParts.push(
        `${parsedRegex.rules.length} rule Regex (+${mergedRegex.addedCount} mới${mergedRegex.updatedCount > 0 ? `, cập nhật ${mergedRegex.updatedCount}` : ''})`,
      );
    }

    const errSuffix =
      errorNames.length > 0
        ? ` Lỗi chạy script: ${errorNames.join('; ')}.`
        : '';
    onNotify?.(
      `Đã nạp ${summaryParts.join(' & ')}.${warnSuffix}${errSuffix}`,
      errorNames.length > 0 ? 'err' : 'info',
    );
    return true;
  };

  const applyImportedStRegexJsonText = (
    rawText: string,
    fileName?: string,
  ): boolean => {
    return importScriptsAndRegexFromText(rawText, fileName);
  };

  const handleImportStRegexFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      applyImportedStRegexJsonText(text, file.name);
    };
    reader.onerror = () => {
      onNotify?.('Không thể đọc tệp JSON Regex / Script đã chọn.', 'err');
    };
    reader.readAsText(file, 'utf-8');
  };

  // --- Tavern Helper Scripts Handlers ---
  const handleImportThScriptFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      importScriptsAndRegexFromText(text, file.name);
    };
    reader.onerror = () => {
      onNotify?.('Không thể đọc tệp Script JSON đã chọn.', 'err');
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleToggleTavernScriptEnabled = async (scriptId: string) => {
    const currentScripts = readStoredTavernHelperScripts();
    const target = currentScripts.find((s) => s.id === scriptId);
    if (!target) return;
    const willEnable = !target.enabled;

    if (!willEnable) {
      clearExecutedTavernHelperScriptFlag(scriptId);
      const next = currentScripts.map((s) =>
        s.id === scriptId ? { ...s, enabled: false } : s,
      );
      const saveRes = await saveTavernHelperScripts(next);
      setTavernScripts(saveRes.scripts);
      if (!saveRes.ok) {
        onNotify?.(
          saveRes.error ||
            'Không thể lưu trạng thái tắt script vào IndexedDB.',
          'err',
        );
        return;
      }
      onNotify?.(
        `Đã tắt script "${target.name}". Tải lại trang để gỡ hoàn toàn hook hoặc icon đang chạy.`,
      );
      return;
    }

    const updatedTarget: TavernHelperScriptItem = {
      ...target,
      enabled: true,
      lastError: undefined,
    };
    let execRes: { ok: boolean; skipped?: boolean; error?: string };
    try {
      execRes = executeTavernHelperScriptNow(updatedTarget, {
        force: true,
      });
    } catch (err) {
      execRes = {
        ok: false,
        error: err instanceof Error ? err.message : String(err),
      };
    }
    const next = currentScripts.map((s) =>
      s.id === scriptId
        ? {
            ...updatedTarget,
            ...(execRes.error ? { lastError: execRes.error } : {}),
          }
        : s,
    );
    const saveRes = await saveTavernHelperScripts(next);
    setTavernScripts(saveRes.scripts);
    if (!saveRes.ok) {
      onNotify?.(
        saveRes.error ||
          'Không thể lưu trạng thái bật script vào IndexedDB.',
        'err',
      );
      return;
    }
    if (execRes.ok) {
      onNotify?.(`Đã bật và chạy script "${target.name}" trên cửa sổ chính.`);
    } else {
      onNotify?.(
        `Đã bật script "${target.name}" nhưng gặp lỗi: ${execRes.error || 'Lỗi JS'}`,
        'err',
      );
    }
  };

  const handleRerunTavernScript = async (scriptId: string) => {
    const currentScripts = readStoredTavernHelperScripts();
    const target = currentScripts.find((s) => s.id === scriptId);
    if (!target) return;
    let execRes: { ok: boolean; skipped?: boolean; error?: string };
    try {
      execRes = executeTavernHelperScriptNow(target, { force: true });
    } catch (err) {
      execRes = {
        ok: false,
        error: err instanceof Error ? err.message : String(err),
      };
    }
    const next = currentScripts.map((s) =>
      s.id === scriptId
        ? {
            ...s,
            lastError: execRes.ok ? undefined : execRes.error,
          }
        : s,
    );
    const saveRes = await saveTavernHelperScripts(next);
    setTavernScripts(saveRes.scripts);
    if (!saveRes.ok) {
      onNotify?.(
        saveRes.error ||
          'Không thể lưu kết quả chạy lại script vào IndexedDB.',
        'err',
      );
      return;
    }
    if (execRes.ok) {
      onNotify?.(`Đã chạy lại script "${target.name}".`);
    } else {
      onNotify?.(
        `Script "${target.name}" gặp lỗi: ${execRes.error || 'Lỗi JS'}`,
        'err',
      );
    }
  };

  const handleDeleteTavernScript = async (scriptId: string) => {
    const currentScripts = readStoredTavernHelperScripts();
    const target = currentScripts.find((s) => s.id === scriptId);
    clearExecutedTavernHelperScriptFlag(scriptId);
    const next = currentScripts.filter((s) => s.id !== scriptId);
    const saveRes = await saveTavernHelperScripts(next);
    setTavernScripts(saveRes.scripts);
    if (!saveRes.ok) {
      onNotify?.(
        saveRes.error || 'Không thể cập nhật IndexedDB sau khi xóa script.',
        'err',
      );
      return;
    }
    onNotify?.(`Đã xóa script "${target?.name || 'Script'}".`);
  };

  const handleClearAllTavernScripts = async () => {
    const currentScripts = readStoredTavernHelperScripts();
    currentScripts.forEach((s) => clearExecutedTavernHelperScriptFlag(s.id));
    setThScriptConfirmClearAll(false);
    const saveRes = await saveTavernHelperScripts([]);
    setTavernScripts(saveRes.scripts);
    if (!saveRes.ok) {
      onNotify?.(
        saveRes.error || 'Không thể xóa danh sách script trong IndexedDB.',
        'err',
      );
      return;
    }
    onNotify?.(
      'Đã xóa toàn bộ Tavern Helper Script. Tải lại trang để dọn sạch các widget nổi cũ.',
    );
  };

  const handleToggleStRegexEnabled = (ruleId: string) => {
    const next = stRegexRules.map((r) =>
      r.id === ruleId ? { ...r, enabled: !r.enabled } : r,
    );
    persistStRegexRules(next);
  };

  const handleOpenAddStRegex = () => {
    setEditingStRegexId(null);
    setStRegexPasteOpen(false);
    setStRegexConfirmClearAll(false);
    setStRegexDraft({
      scriptName: '',
      findRegex: '',
      replaceString: '',
      trimStringsText: '',
      scope: 'display',
      enabled: true,
    });
    setStRegexAddOpen((v) => !v);
  };

  const handleOpenEditStRegex = (rule: SillyTavernRegexRule) => {
    if (editingStRegexId === rule.id) {
      setEditingStRegexId(null);
      return;
    }
    setStRegexAddOpen(false);
    setStRegexPasteOpen(false);
    setEditingStRegexId(rule.id);
    setStRegexDraft({
      scriptName: rule.scriptName,
      findRegex: rule.findRegex,
      replaceString: rule.replaceString,
      trimStringsText: (rule.trimStrings || []).join('\n'),
      scope: rule.scope,
      enabled: rule.enabled,
    });
  };

  const handleSaveStRegexDraft = (targetId: string | null) => {
    const cleanName = stRegexDraft.scriptName.trim();
    const rawFind = stRegexDraft.findRegex;
    if (!cleanName) {
      onNotify?.('Vui lòng nhập tên rule Regex (scriptName).', 'err');
      return;
    }
    if (!rawFind.trim()) {
      onNotify?.('Vui lòng nhập biểu thức findRegex.', 'err');
      return;
    }

    const compiled = compileSillyTavernRegex(rawFind);
    const trimStrings = stRegexDraft.trimStringsText
      .split(/\r?\n/)
      .filter((line) => line.length > 0);
    const scopeFlags = buildPlacementFlagsForScope(stRegexDraft.scope);

    if (targetId) {
      const next = stRegexRules.map((r) =>
        r.id === targetId
          ? {
              ...r,
              scriptName: cleanName.slice(0, 120),
              findRegex: rawFind,
              replaceString: stRegexDraft.replaceString,
              trimStrings,
              enabled: stRegexDraft.enabled,
              scope: stRegexDraft.scope,
              placement: scopeFlags.placement,
              markdownOnly: scopeFlags.markdownOnly,
              promptOnly: scopeFlags.promptOnly,
            }
          : r,
      );
      setEditingStRegexId(null);
      persistStRegexRules(
        next,
        compiled.regex
          ? `Đã lưu rule Regex "${cleanName}".`
          : `Đã lưu rule "${cleanName}" (cảnh báo: Regex không hợp lệ trong JS — sẽ tự bỏ qua khi chạy).`,
      );
      return;
    }

    const newRule: SillyTavernRegexRule = {
      id: `st_regex_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      scriptName: cleanName.slice(0, 120),
      findRegex: rawFind,
      replaceString: stRegexDraft.replaceString,
      trimStrings,
      enabled: stRegexDraft.enabled,
      scope: stRegexDraft.scope,
      placement: scopeFlags.placement,
      markdownOnly: scopeFlags.markdownOnly,
      promptOnly: scopeFlags.promptOnly,
      importedAt: new Date().toISOString(),
    };
    setStRegexAddOpen(false);
    persistStRegexRules(
      [...stRegexRules, newRule],
      compiled.regex
        ? `Đã thêm rule Regex "${cleanName}".`
        : `Đã thêm rule "${cleanName}" (cảnh báo: Regex không hợp lệ trong JS — sẽ tự bỏ qua khi chạy).`,
    );
  };

  const handleDeleteStRegexRule = (ruleId: string) => {
    const target = stRegexRules.find((r) => r.id === ruleId);
    const next = stRegexRules.filter((r) => r.id !== ruleId);
    if (editingStRegexId === ruleId) setEditingStRegexId(null);
    persistStRegexRules(
      next,
      `Đã xóa rule Regex "${target?.scriptName || 'rule'}".`,
    );
  };

  const handleClearAllStRegexRules = () => {
    setStRegexConfirmClearAll(false);
    setEditingStRegexId(null);
    persistStRegexRules([], 'Đã xóa toàn bộ rule Regex SillyTavern.');
  };

  const handleExportStRegexRules = () => {
    if (stRegexRules.length === 0) return;
    const jsonText = exportSillyTavernRegexRulesToJson(stRegexRules);
    const blob = new Blob([jsonText], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `SillyTavern_Regex_${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    onNotify?.(`Đã xuất ${stRegexRules.length} rule Regex SillyTavern (.json).`);
  };

  const stRegexStats = useMemo(() => {
    let enabled = 0;
    let display = 0;
    let prompt = 0;
    let invalid = 0;
    for (const r of stRegexRules) {
      const check = compileSillyTavernRegex(r.findRegex);
      if (!check.regex) invalid += 1;
      if (r.enabled) {
        enabled += 1;
        if (r.scope === 'display' || r.scope === 'both') display += 1;
        if (r.scope === 'prompt' || r.scope === 'both') prompt += 1;
      }
    }
    return { total: stRegexRules.length, enabled, display, prompt, invalid };
  }, [stRegexRules]);

  const toggleExpandModule = (key: string) => {
    setConfirmDeleteId(null);
    setExpandedIds((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleGroupCollapse = (groupId: PresetGroupId) => {
    setCollapsedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  return (
    <section className="space-y-4">
      {/* Shared Hidden File Input (hỗ trợ cả SillyTavern Preset JSON và Ark Lite Preset JSON) */}
      <input
        ref={presetFileInputRef}
        type="file"
        accept="application/json,.json"
        onChange={handleImportPresetFile}
        className="hidden"
      />
      {/* Dedicated Hidden File Input cho Regex SillyTavern (.json) */}
      <input
        ref={stRegexFileInputRef}
        type="file"
        accept="application/json,.json"
        onChange={handleImportStRegexFile}
        className="hidden"
      />
      {/* Dedicated Hidden File Input cho Tavern Helper Scripts (.json) */}
      <input
        ref={thScriptFileInputRef}
        type="file"
        accept="application/json,.json"
        onChange={handleImportThScriptFile}
        className="hidden"
      />

      {/* Header & Category Filter Bar */}
      <div className="ark-panel-surface rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base font-bold tracking-tight text-slate-50">
              P&amp;P Preset
            </h2>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400 tabular-nums">
              <span>
                Đang bật{' '}
                <strong className="font-semibold text-slate-200">
                  {enabledCount}/{modules.length}
                </strong>{' '}
                mô-đun Ark
              </span>
              {activeStSummary.pack && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-emerald-300">
                    Preset: {activeStSummary.pack.name} ·{' '}
                    {activeStSummary.activeCount} mục đang bật
                  </span>
                </>
              )}
            </p>
          </div>
          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center shrink-0">
            <button
              type="button"
              onClick={() => presetFileInputRef.current?.click()}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-emerald-500/18 px-3 text-xs font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-400/38 transition-all hover:bg-emerald-500/26 active:scale-[0.985] whitespace-nowrap shrink-0"
            >
              <FolderUp className="h-3.5 w-3.5 shrink-0" />
              <span>Import tệp JSON</span>
            </button>
            <button
              type="button"
              onClick={() => openCreateModal()}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-sky-500/18 px-3 text-xs font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/38 transition-all hover:bg-sky-500/26 active:scale-[0.985] whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5 shrink-0" />
              <span>Thêm Preset</span>
            </button>
            <button
              type="button"
              onClick={() => setSyncPanelOpen((v) => !v)}
              aria-expanded={syncPanelOpen}
              className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                syncPanelOpen
                  ? 'bg-emerald-500/20 text-emerald-100 ring-1 ring-inset ring-emerald-400/40'
                  : 'bg-white/[0.055] text-slate-200 ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.11] hover:text-white'
              }`}
            >
              <PackageCheck className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Đồng bộ Remix</span>
              {exportSnapshot.summary.totalCapturedItems > 0 && (
                <span className="shrink-0 text-[11px] text-emerald-300 tabular-nums">
                  ({exportSnapshot.summary.totalCapturedItems})
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={handleDisableAllLegacyArkModules}
              title="Tắt toàn bộ mô-đun P&P Ark lẻ tẻ, chỉ giữ lại 03. Chat History & 04. Đóng thẻ </chathistory>"
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-amber-500/14 px-3 text-xs font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/32 transition-colors hover:bg-amber-500/24 hover:text-white active:scale-[0.985] whitespace-nowrap shrink-0"
            >
              <Power className="h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span>Tắt hết P&amp;P cũ</span>
            </button>
            <button
              type="button"
              onClick={() => {
                clearArkPnpBackupBeforeSt();
                onResetDefault();
              }}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-white/[0.055] px-3 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] transition-colors hover:bg-white/[0.11] hover:text-white whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" />
              <span>Mặc định</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onSavePreset(modules, prefill, { exclusiveStyleMode })
              }
              className={`col-span-2 sm:col-span-1 inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-all active:scale-[0.985] whitespace-nowrap shrink-0 ${
                hasUnsavedEdits
                  ? 'ark-btn-azure text-white'
                  : 'bg-white/[0.08] text-slate-100 ring-1 ring-inset ring-white/[0.1] hover:bg-white/[0.13]'
              }`}
            >
              <Save className="h-3.5 w-3.5 shrink-0" />
              <span>{hasUnsavedEdits ? 'Lưu thay đổi' : 'Lưu Preset'}</span>
            </button>
          </div>
        </div>

        {/* Remix Preset Sync, Export/Import & Embed Helper Panel */}
        {syncPanelOpen && (
          <div className="mt-3.5 rounded-xl bg-[#0e1726]/90 p-3.5 ring-1 ring-emerald-400/22 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-xs font-bold text-emerald-200">
                  Đồng bộ &amp; Nhúng Preset tự thêm cho bản Remix
                </h3>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                  Gom toàn bộ Preset bạn tự viết (Văn phong, Đồ riêng, mô-đun tùy chỉnh, kiểu vẽ ảnh &amp; mẫu Prompt sinh ảnh) để chuyển nhanh sang tài khoản Remix mới hoặc sao chép dán vào khung chat để nhúng cứng vào mã nguồn mặc định.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSyncPanelOpen(false)}
                aria-label="Đóng bảng đồng bộ Remix"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.08] hover:text-slate-100 shrink-0"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-300 tabular-nums">
              <span>
                Văn phong tự thêm:{' '}
                <strong className="text-sky-200">
                  {exportSnapshot.summary.customStyleCount}
                </strong>
              </span>
              <span>
                Đồ riêng đã ghi:{' '}
                <strong className="text-emerald-200">
                  {exportSnapshot.summary.filledPersonalSlotCount +
                    exportSnapshot.summary.customPersonalCount}
                </strong>
              </span>
              <span>
                Mô-đun khác:{' '}
                <strong className="text-slate-100">
                  {exportSnapshot.summary.customOtherCount +
                    exportSnapshot.summary.modifiedBuiltinCount}
                </strong>
              </span>
              <span>
                Kiểu vẽ ảnh tùy chỉnh:{' '}
                <strong className="text-amber-200">
                  {exportSnapshot.summary.customImageStyleCount}
                </strong>
              </span>
              {exportSnapshot.summary.hasCustomPromptTemplate && (
                <span className="text-emerald-300 font-medium">
                  · Có mẫu Prompt sinh ảnh riêng
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleCopyPresetBundleForEmbed()}
                className="inline-flex min-h-[40px] sm:min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-emerald-500/22 px-3.5 text-xs font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-400/40 transition-colors hover:bg-emerald-500/30 whitespace-nowrap"
              >
                {justCopied ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                ) : (
                  <Copy className="h-3.5 w-3.5 shrink-0" />
                )}
                <span>
                  {justCopied
                    ? 'Đã sao chép mã Preset'
                    : 'Sao chép mã Preset (nhúng mặc định)'}
                </span>
              </button>
              <button
                type="button"
                onClick={handleExportPresetBundleFile}
                className="inline-flex min-h-[40px] sm:min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-sky-500/18 px-3 text-xs font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/35 transition-colors hover:bg-sky-500/26 whitespace-nowrap"
              >
                <FolderDown className="h-3.5 w-3.5 shrink-0" />
                <span>Xuất bộ Preset (.json)</span>
              </button>
              <button
                type="button"
                onClick={() => presetFileInputRef.current?.click()}
                className="inline-flex min-h-[40px] sm:min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-white/[0.06] px-3 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.1] transition-colors hover:bg-white/[0.12] whitespace-nowrap"
              >
                <FolderUp className="h-3.5 w-3.5 shrink-0" />
                <span>Nạp bộ Preset (.json)</span>
              </button>
              <button
                type="button"
                onClick={() => setPasteImportOpen((v) => !v)}
                className="inline-flex min-h-[40px] sm:min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-white/[0.04] px-3 text-xs font-medium text-slate-300 ring-1 ring-inset ring-white/[0.08] transition-colors hover:bg-white/[0.09] whitespace-nowrap"
              >
                <span>{pasteImportOpen ? 'Ẩn ô dán JSON' : 'Dán JSON nạp nhanh'}</span>
              </button>
            </div>

            {copiedBundleJson && (
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-emerald-200/90">
                    Mã Preset JSON (dán vào khung chat AI Studio để nhúng cố định vào mặc định):
                  </span>
                  <button
                    type="button"
                    onClick={() => setCopiedBundleJson('')}
                    className="text-[11px] text-slate-400 hover:text-slate-200"
                  >
                    Ẩn
                  </button>
                </div>
                <textarea
                  readOnly
                  value={copiedBundleJson}
                  onFocus={(e) => e.currentTarget.select()}
                  rows={5}
                  className="w-full rounded-xl bg-[#09101d] p-2.5 font-mono text-[11px] text-slate-200 ring-1 ring-white/[0.09] focus:outline-none focus:ring-emerald-400/45"
                />
              </div>
            )}

            {pasteImportOpen && (
              <div className="space-y-2 pt-1">
                <textarea
                  value={pasteImportText}
                  onChange={(e) => setPasteImportText(e.target.value)}
                  placeholder="Dán nội dung tệp ARK_presets_*.json hoặc mã Preset JSON vào đây..."
                  rows={4}
                  className="w-full rounded-xl bg-[#09101d] p-2.5 font-mono text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-white/[0.1] focus:outline-none focus:ring-sky-400/45"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPasteImportText('');
                      setPasteImportOpen(false);
                    }}
                    className="min-h-[34px] rounded-lg bg-white/[0.06] px-3 text-xs font-medium text-slate-300 hover:bg-white/[0.1]"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!pasteImportText.trim()) {
                        onNotify?.('Hãy dán mã Preset JSON trước khi nạp.', 'err');
                        return;
                      }
                      if (applyImportedPresetJsonText(pasteImportText)) {
                        setPasteImportText('');
                        setPasteImportOpen(false);
                      }
                    }}
                    className="min-h-[34px] rounded-lg bg-sky-500/25 px-3.5 text-xs font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/40 hover:bg-sky-500/35"
                  >
                    Nạp ngay (giữ Preset cũ)
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Interactive Category Tabs */}
        <div
          role="tablist"
          aria-label="Lọc nhóm P&P Preset"
          className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'all'}
            onClick={() => setActiveTab('all')}
            className={`min-h-[38px] rounded-xl px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
              activeTab === 'all'
                ? 'bg-sky-500/20 text-sky-200 ring-1 ring-inset ring-sky-400/35'
                : 'bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-slate-200'
            }`}
          >
            Tất cả ({modules.length})
          </button>
          {PRESET_GROUPS.map((group) => {
            const list = groupedEntries[group.id];
            if (!list.length) return null;
            const activeInGroup = list.filter((x) => x.mod.enabled).length;
            const isSelected = activeTab === group.id;
            return (
              <button
                key={group.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(group.id)}
                className={`min-h-[38px] rounded-xl px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  isSelected
                    ? 'bg-sky-500/20 text-sky-200 ring-1 ring-inset ring-sky-400/35'
                    : 'bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-slate-200'
                }`}
              >
                {group.shortLabel} ({activeInGroup}/{list.length})
              </button>
            );
          })}
        </div>
      </div>

      {/* SillyTavern Chat Completion Preset Manager (TAWA / Kính Giới / ST JSON) */}
      <div className="rounded-2xl bg-[#131d2f]/90 ring-1 ring-emerald-400/20 shadow-[0_10px_28px_-18px_rgba(2,8,23,0.75)] overflow-hidden">
        <div className="p-4 sm:p-5 space-y-3.5">
          {/* Section Header + Status Badge */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/16 text-emerald-300 ring-1 ring-inset ring-emerald-400/30">
                  <FileJson className="h-3.5 w-3.5" />
                </span>
                <h3 className="text-sm font-bold tracking-tight text-slate-50">
                  Preset SillyTavern (TAWA · Kính Giới · JSON)
                </h3>
              </div>
              <p className="text-xs leading-relaxed text-slate-400">
                Nạp trực tiếp file Chat Completion Preset (.json) của SillyTavern. Tự động giữ đúng thứ tự <code className="text-slate-300">prompt_order</code>, thay thế <code className="text-emerald-300/90">{'{{user}}'}</code> / <code className="text-emerald-300/90">{'{{char}}'}</code> và không xung đột với Lorebook hay bảng trạng thái MVU.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => presetFileInputRef.current?.click()}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-emerald-500/20 px-3 text-xs font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-400/40 transition-colors hover:bg-emerald-500/28 active:scale-[0.985] whitespace-nowrap"
              >
                <FolderUp className="h-3.5 w-3.5 shrink-0" />
                <span>Import tệp JSON</span>
              </button>
              <button
                type="button"
                onClick={() => setStPasteOpen((v) => !v)}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-white/[0.055] px-3 text-xs font-medium text-slate-200 ring-1 ring-inset ring-white/[0.09] transition-colors hover:bg-white/[0.11] whitespace-nowrap"
              >
                <span>{stPasteOpen ? 'Ẩn ô dán' : 'Dán JSON'}</span>
              </button>
            </div>
          </div>

          {/* Active Preset Status Bar */}
          <div
            className={`flex flex-wrap items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs ring-1 ring-inset ${
              activeStSummary.pack
                ? 'bg-emerald-500/12 text-emerald-100 ring-emerald-400/35'
                : 'bg-white/[0.03] text-slate-300 ring-white/[0.07]'
            }`}
          >
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
              <Layers
                className={`h-3.5 w-3.5 shrink-0 ${
                  activeStSummary.pack ? 'text-emerald-300' : 'text-slate-400'
                }`}
              />
              {activeStSummary.pack ? (
                <span className="font-semibold text-emerald-100 break-words">
                  Preset: {activeStSummary.pack.name} ·{' '}
                  <span className="tabular-nums text-emerald-300">
                    {activeStSummary.activeCount} mục đang bật
                  </span>{' '}
                  <span className="font-normal text-emerald-200/80 tabular-nums">
                    (~{estimateActivePackTokens(activeStSummary.pack).toLocaleString('vi-VN')} token)
                  </span>
                </span>
              ) : (
                <span className="text-slate-400">
                  {stPacks.length > 0
                    ? `Đã nạp ${stPacks.length} bộ Preset SillyTavern (chưa bật bộ nào · đang chạy chuỗi Ark Lite mặc định).`
                    : 'Chưa nạp tệp Preset SillyTavern nào · Đang dùng chuỗi Ark Lite mặc định.'}
                </span>
              )}
            </div>
            {activeStSummary.pack && (
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                {hasLkPrismMeta(activeStSummary.pack) && (
                  <button
                    type="button"
                    onClick={() => setKgStudioPackId(activeStSummary.pack!.id)}
                    className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-sky-500/22 px-2.5 text-[11px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/45 hover:bg-sky-500/32 transition-colors whitespace-nowrap"
                  >
                    <span aria-hidden="true">🪞</span>
                    <span>Phòng Chiếu</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleToggleActivateStPack(activeStSummary.pack!.id)}
                  className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg bg-white/[0.08] px-2.5 text-[11px] font-semibold text-slate-200 hover:bg-rose-500/25 hover:text-rose-100 transition-colors whitespace-nowrap"
                >
                  <Power className="h-3 w-3 shrink-0" />
                  <span>Tắt Preset này</span>
                </button>
              </div>
            )}
          </div>

          {/* Quick Paste SillyTavern JSON */}
          {stPasteOpen && (
            <div className="space-y-2 rounded-xl bg-[#0a1220]/90 p-3 ring-1 ring-white/[0.08]">
              <textarea
                value={stPasteText}
                onChange={(e) => setStPasteText(e.target.value)}
                placeholder="Dán trực tiếp nội dung file Preset JSON của SillyTavern (TAWA / Kính Giới / Chat Completion Preset) vào đây..."
                rows={4}
                className="w-full rounded-xl bg-[#070d18] p-2.5 font-mono text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-white/[0.1] focus:outline-none focus:ring-emerald-400/45"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setStPasteText('');
                    setStPasteOpen(false);
                  }}
                  className="min-h-[34px] rounded-lg bg-white/[0.06] px-3 text-xs font-medium text-slate-300 hover:bg-white/[0.1]"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!stPasteText.trim()) {
                      onNotify?.('Hãy dán nội dung JSON trước khi nạp.', 'err');
                      return;
                    }
                    if (applyImportedPresetJsonText(stPasteText)) {
                      setStPasteText('');
                      setStPasteOpen(false);
                    }
                  }}
                  className="min-h-[34px] rounded-lg bg-emerald-500/25 px-3.5 text-xs font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-400/40 hover:bg-emerald-500/35"
                >
                  Phân tích &amp; Nạp Preset
                </button>
              </div>
            </div>
          )}

          {/* Imported SillyTavern Preset Packs List */}
          {stPacks.length > 0 && (
            <div className="space-y-2.5">
              {stPacks.map((pack) => {
                const isPackActive = activeStPackId === pack.id;
                const isPackExpanded = expandedStPackId === pack.id;
                const packActiveCount = countActiveSillyTavernPrompts(pack);
                const packTotalCount = countContentSillyTavernPrompts(pack);
                const packTokens = estimateActivePackTokens(pack);
                const isRenaming = renamingStPackId === pack.id;
                const isConfirmDelete = confirmDeleteStPackId === pack.id;

                const normalizedQuery = stSearchQuery.trim().toLowerCase();
                const visibleItems = isPackExpanded
                  ? pack.prompts
                      .map((item, idx) => ({ item, idx }))
                      .filter(({ item }) => {
                        if (stFilterMode === 'enabled') {
                          if (!item.enabled || item.isMarker) return false;
                        } else if (stFilterMode === 'disabled') {
                          if (item.enabled || item.isMarker || !item.content.trim()) {
                            return false;
                          }
                        } else if (stFilterMode === 'long') {
                          if (item.isMarker || item.content.trim().length <= 1000) {
                            return false;
                          }
                        }
                        if (!normalizedQuery) return true;
                        return (
                          item.name.toLowerCase().includes(normalizedQuery) ||
                          item.identifier.toLowerCase().includes(normalizedQuery) ||
                          item.content.toLowerCase().includes(normalizedQuery)
                        );
                      })
                  : [];

                return (
                  <div
                    key={pack.id}
                    className={`rounded-xl ring-1 transition-colors overflow-hidden ${
                      isPackActive
                        ? 'bg-[#102234]/85 ring-emerald-400/40'
                        : 'bg-[#0e1727]/80 ring-white/[0.08]'
                    }`}
                  >
                    {/* Pack Summary Row */}
                    <div className="p-3 sm:p-3.5 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          {isRenaming ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={renamingStPackName}
                                onChange={(e) => setRenamingStPackName(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleSaveStPackRename(pack.id);
                                  if (e.key === 'Escape') setRenamingStPackId(null);
                                }}
                                autoFocus
                                className="min-h-[34px] w-full max-w-xs rounded-lg bg-[#09101d] px-2.5 text-xs text-slate-100 ring-1 ring-emerald-400/50 focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveStPackRename(pack.id)}
                                className="min-h-[34px] rounded-lg bg-emerald-500/25 px-2.5 text-xs font-semibold text-emerald-100"
                              >
                                Lưu
                              </button>
                              <button
                                type="button"
                                onClick={() => setRenamingStPackId(null)}
                                className="min-h-[34px] rounded-lg bg-white/[0.06] px-2 text-xs text-slate-300"
                              >
                                Hủy
                              </button>
                            </div>
                          ) : (
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs sm:text-sm font-bold text-slate-100 break-words">
                                {pack.name}
                              </span>
                              <span
                                className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                                  isPackActive
                                    ? 'bg-emerald-500/20 text-emerald-200'
                                    : 'bg-white/[0.06] text-slate-300'
                                }`}
                              >
                                {packActiveCount}/{packTotalCount} bật
                              </span>
                              <span className="text-[11px] text-slate-400 tabular-nums">
                                ~{packTokens.toLocaleString('vi-VN')} tok
                              </span>
                            </div>
                          )}
                          {pack.sourceFileName && !isRenaming && (
                            <p className="mt-0.5 text-[11px] text-slate-500 truncate">
                              Tệp: {pack.sourceFileName}
                            </p>
                          )}
                        </div>

                        {/* Pack Action Controls */}
                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          {hasLkPrismMeta(pack) && (
                            <button
                              type="button"
                              onClick={() => setKgStudioPackId(pack.id)}
                              className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg bg-sky-500/20 px-3 text-xs font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/45 transition-all hover:bg-sky-500/30 active:scale-[0.98] whitespace-nowrap"
                            >
                              <span aria-hidden="true">🪞</span>
                              <span>Phòng Chiếu</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleToggleActivateStPack(pack.id)}
                            className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-all active:scale-[0.98] whitespace-nowrap ${
                              isPackActive
                                ? 'bg-emerald-500/28 text-emerald-100 ring-1 ring-inset ring-emerald-400/50 hover:bg-emerald-500/35'
                                : 'bg-white/[0.07] text-slate-200 ring-1 ring-inset ring-white/[0.1] hover:bg-emerald-500/20 hover:text-emerald-100'
                            }`}
                          >
                            <Power className="h-3.5 w-3.5 shrink-0" />
                            <span>{isPackActive ? 'Đang kích hoạt' : 'Kích hoạt'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setExpandedStPackId(isPackExpanded ? null : pack.id);
                              setExpandedStPromptKey(null);
                              setStPromptDraft(null);
                              setStSearchQuery('');
                              setStFilterMode('all');
                            }}
                            aria-expanded={isPackExpanded}
                            className={`inline-flex min-h-[36px] items-center justify-center gap-1 rounded-lg px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                              isPackExpanded
                                ? 'bg-sky-500/22 text-sky-100 ring-1 ring-inset ring-sky-400/40'
                                : 'bg-white/[0.05] text-slate-300 ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.1]'
                            }`}
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
                            <span>Chi tiết</span>
                            {isPackExpanded ? (
                              <ChevronUp className="h-3.5 w-3.5 shrink-0" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                            )}
                          </button>

                          <button
                            type="button"
                            title="Đổi tên bộ Preset"
                            onClick={() => {
                              setRenamingStPackId(pack.id);
                              setRenamingStPackName(pack.name);
                              setConfirmDeleteStPackId(null);
                            }}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.04] text-slate-300 ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.1] hover:text-white"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            title="Xuất tệp SillyTavern JSON"
                            onClick={() => handleExportStPackJson(pack)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.04] text-slate-300 ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.1] hover:text-white"
                          >
                            <FolderDown className="h-3.5 w-3.5" />
                          </button>

                          {isConfirmDelete ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleDeleteStPack(pack.id)}
                                className="min-h-[36px] rounded-lg bg-rose-500/28 px-2.5 text-xs font-semibold text-rose-100 ring-1 ring-inset ring-rose-400/45"
                              >
                                Xác nhận xóa
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteStPackId(null)}
                                className="min-h-[36px] rounded-lg bg-white/[0.06] px-2 text-xs text-slate-300"
                              >
                                Hủy
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              title="Xóa bộ Preset này"
                              onClick={() => setConfirmDeleteStPackId(pack.id)}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.04] text-slate-400 ring-1 ring-inset ring-white/[0.08] hover:bg-rose-500/20 hover:text-rose-200"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Expanded Per-Item Prompt Toggle & Editor */}
                    {isPackExpanded && (
                      <div className="border-t border-white/[0.08] bg-[#0a1220]/75 p-3 sm:p-4 space-y-3">
                        {/* Search + Filter + Quick Token Savers */}
                        <div className="space-y-2">
                          <div className="relative">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                            <input
                              type="text"
                              value={stSearchQuery}
                              onChange={(e) => setStSearchQuery(e.target.value)}
                              placeholder="Tìm mục prompt theo tên, identifier hoặc nội dung..."
                              className="min-h-[38px] w-full rounded-xl bg-[#0d1729] pl-8 pr-8 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-white/[0.09] focus:outline-none focus:ring-sky-400/45"
                            />
                            {stSearchQuery && (
                              <button
                                type="button"
                                onClick={() => setStSearchQuery('')}
                                aria-label="Xóa từ khóa tìm kiếm"
                                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-200"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {(
                                [
                                  { id: 'all', label: `Tất cả (${pack.prompts.length})` },
                                  { id: 'enabled', label: `Đang bật (${packActiveCount})` },
                                  {
                                    id: 'disabled',
                                    label: `Đang tắt (${Math.max(0, packTotalCount - packActiveCount)})`,
                                  },
                                  { id: 'long', label: 'Dài >1k ký tự' },
                                ] as const
                              ).map((f) => (
                                <button
                                  key={f.id}
                                  type="button"
                                  onClick={() => setStFilterMode(f.id)}
                                  className={`min-h-[32px] rounded-lg px-2.5 text-[11px] font-semibold transition-colors tabular-nums ${
                                    stFilterMode === f.id
                                      ? 'bg-sky-500/22 text-sky-100 ring-1 ring-inset ring-sky-400/40'
                                      : 'bg-white/[0.045] text-slate-400 hover:bg-white/[0.09] hover:text-slate-200'
                                  }`}
                                >
                                  {f.label}
                                </button>
                              ))}
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  handleBulkToggleStPrompts(pack.id, 'disable_long')
                                }
                                className="min-h-[32px] rounded-lg bg-amber-500/14 px-2.5 text-[11px] font-semibold text-amber-200 ring-1 ring-inset ring-amber-400/30 hover:bg-amber-500/22"
                              >
                                Tắt mục dài (&gt;1.5k)
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleBulkToggleStPrompts(pack.id, 'enable_all')
                                }
                                className="min-h-[32px] rounded-lg bg-white/[0.05] px-2.5 text-[11px] font-medium text-slate-300 hover:bg-white/[0.1]"
                              >
                                Bật hết
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleBulkToggleStPrompts(pack.id, 'disable_all')
                                }
                                className="min-h-[32px] rounded-lg bg-white/[0.05] px-2.5 text-[11px] font-medium text-slate-300 hover:bg-white/[0.1]"
                              >
                                Tắt hết
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Prompt Items List */}
                        {visibleItems.length === 0 ? (
                          <p className="py-4 text-center text-xs text-slate-500">
                            Không có mục prompt nào khớp bộ lọc hiện tại.
                          </p>
                        ) : (
                          <div className="max-h-[460px] space-y-1.5 overflow-y-auto pr-0.5">
                            {visibleItems.map(({ item, idx }) => {
                              const promptKey = `${pack.id}::${item.identifier}`;
                              const isPromptExpanded =
                                expandedStPromptKey === promptKey;
                              const isEmptyMarker =
                                Boolean(item.isMarker) && !item.content.trim();
                              const itemLen = item.content.trim().length;
                              const itemTokens = estimateTextTokens(item.content);

                              if (isEmptyMarker) {
                                return (
                                  <div
                                    key={promptKey}
                                    className="flex items-center gap-2 rounded-lg bg-white/[0.025] px-3 py-1.5 text-[11px] text-slate-500"
                                  >
                                    <span className="font-mono text-[10px] text-slate-600 tabular-nums">
                                      #{idx + 1}
                                    </span>
                                    <span className="truncate font-medium text-slate-400">
                                      — {item.name} —
                                    </span>
                                  </div>
                                );
                              }

                              const roleBadgeClass =
                                item.role === 'user'
                                  ? 'bg-sky-500/18 text-sky-200 ring-sky-400/30'
                                  : item.role === 'assistant'
                                    ? 'bg-amber-500/18 text-amber-200 ring-amber-400/30'
                                    : 'bg-slate-500/20 text-slate-300 ring-white/10';
                              const roleShort =
                                item.role === 'user'
                                  ? 'USER'
                                  : item.role === 'assistant'
                                    ? 'AST'
                                    : 'SYS';

                              return (
                                <div
                                  key={promptKey}
                                  className={`rounded-xl ring-1 transition-colors ${
                                    item.enabled
                                      ? 'bg-[#121e32]/90 ring-white/[0.1]'
                                      : 'bg-[#0b1322]/70 ring-white/[0.05] opacity-75'
                                  }`}
                                >
                                  <div className="flex items-center gap-2 px-3 py-2">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleOpenStPromptEditor(
                                          pack.id,
                                          item.identifier,
                                          item,
                                        )
                                      }
                                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                                    >
                                      <span className="w-6 shrink-0 font-mono text-[10px] text-slate-500 tabular-nums">
                                        #{idx + 1}
                                      </span>
                                      <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                          <span
                                            className={`truncate text-xs font-semibold ${
                                              item.enabled
                                                ? 'text-slate-100'
                                                : 'text-slate-400'
                                            }`}
                                          >
                                            {item.name}
                                          </span>
                                          <span
                                            className={`rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wide ring-1 ring-inset ${roleBadgeClass}`}
                                          >
                                            {roleShort}
                                          </span>
                                          <span
                                            className={`text-[10px] tabular-nums ${
                                              itemLen > 1500
                                                ? 'font-semibold text-amber-300'
                                                : 'text-slate-500'
                                            }`}
                                          >
                                            ~{itemTokens.toLocaleString('vi-VN')} tok
                                          </span>
                                        </div>
                                        {!isPromptExpanded && item.content.trim() && (
                                          <p className="mt-0.5 truncate text-[11px] text-slate-500">
                                            {item.content
                                              .replace(/\s+/g, ' ')
                                              .trim()
                                              .slice(0, 96)}
                                          </p>
                                        )}
                                      </div>
                                    </button>

                                    {/* Per-item Enable/Disable Switch */}
                                    <button
                                      type="button"
                                      role="switch"
                                      aria-checked={item.enabled}
                                      aria-label={`${item.enabled ? 'Tắt' : 'Bật'} mục ${item.name}`}
                                      onClick={() =>
                                        handleToggleStPromptEnabled(
                                          pack.id,
                                          item.identifier,
                                        )
                                      }
                                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                                        item.enabled
                                          ? 'bg-emerald-500/80'
                                          : 'bg-slate-700/90'
                                      }`}
                                    >
                                      <span
                                        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                                          item.enabled
                                            ? 'translate-x-6'
                                            : 'translate-x-1'
                                        }`}
                                      />
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleOpenStPromptEditor(
                                          pack.id,
                                          item.identifier,
                                          item,
                                        )
                                      }
                                      aria-label={`Xem hoặc sửa nội dung ${item.name}`}
                                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.07] hover:text-slate-100"
                                    >
                                      {isPromptExpanded ? (
                                        <ChevronUp className="h-4 w-4" />
                                      ) : (
                                        <ChevronDown className="h-4 w-4" />
                                      )}
                                    </button>
                                  </div>

                                  {/* Inline Content Viewer / Editor */}
                                  {isPromptExpanded && stPromptDraft && (
                                    <div className="border-t border-white/[0.07] bg-[#08101d]/90 p-3 space-y-2.5">
                                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_140px]">
                                        <div>
                                          <label className="mb-1 block text-[11px] font-medium text-slate-400">
                                            Tên mục
                                          </label>
                                          <input
                                            type="text"
                                            value={stPromptDraft.name}
                                            onChange={(e) =>
                                              setStPromptDraft((prev) =>
                                                prev
                                                  ? { ...prev, name: e.target.value }
                                                  : prev,
                                              )
                                            }
                                            className="min-h-[36px] w-full rounded-lg bg-[#0d1729] px-2.5 text-xs text-slate-100 ring-1 ring-white/[0.1] focus:outline-none focus:ring-sky-400/45"
                                          />
                                        </div>
                                        <div>
                                          <label className="mb-1 block text-[11px] font-medium text-slate-400">
                                            Vai trò (Role)
                                          </label>
                                          <select
                                            value={stPromptDraft.role}
                                            onChange={(e) =>
                                              setStPromptDraft((prev) =>
                                                prev
                                                  ? {
                                                      ...prev,
                                                      role: e.target
                                                        .value as SillyTavernPromptRole,
                                                    }
                                                  : prev,
                                              )
                                            }
                                            className="min-h-[36px] w-full rounded-lg bg-[#0d1729] px-2.5 text-xs text-slate-100 ring-1 ring-white/[0.1] focus:outline-none focus:ring-sky-400/45"
                                          >
                                            <option value="system">system</option>
                                            <option value="user">user</option>
                                            <option value="assistant">assistant</option>
                                          </select>
                                        </div>
                                      </div>

                                      <div>
                                        <div className="mb-1 flex items-center justify-between gap-2 text-[11px] text-slate-400">
                                          <span>
                                            Nội dung Prompt (tự thay{' '}
                                            <code className="text-emerald-300">{'{{user}}'}</code>{' '}
                                            &amp;{' '}
                                            <code className="text-emerald-300">{'{{char}}'}</code>)
                                          </span>
                                          <span className="tabular-nums text-slate-500">
                                            {stPromptDraft.content.length.toLocaleString('vi-VN')} ký tự · ~
                                            {estimateTextTokens(
                                              stPromptDraft.content,
                                            ).toLocaleString('vi-VN')}{' '}
                                            tok
                                          </span>
                                        </div>
                                        <textarea
                                          value={stPromptDraft.content}
                                          onChange={(e) =>
                                            setStPromptDraft((prev) =>
                                              prev
                                                ? { ...prev, content: e.target.value }
                                                : prev,
                                            )
                                          }
                                          rows={7}
                                          className="w-full rounded-xl bg-[#0d1729] p-2.5 font-mono text-[11px] leading-relaxed text-slate-100 ring-1 ring-white/[0.1] focus:outline-none focus:ring-sky-400/45"
                                        />
                                      </div>

                                      <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="font-mono text-[10px] text-slate-500 truncate max-w-[200px]">
                                          id: {item.identifier}
                                        </span>
                                        <div className="flex items-center gap-2">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setExpandedStPromptKey(null);
                                              setStPromptDraft(null);
                                            }}
                                            className="min-h-[34px] rounded-lg bg-white/[0.06] px-3 text-xs font-medium text-slate-300 hover:bg-white/[0.1]"
                                          >
                                            Đóng
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleSaveStPromptDraft(
                                                pack.id,
                                                item.identifier,
                                              )
                                            }
                                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-emerald-500/25 px-3 text-xs font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-400/40 hover:bg-emerald-500/35"
                                          >
                                            <Save className="h-3.5 w-3.5" />
                                            <span>Lưu mục này</span>
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* SillyTavern Regex Manager (Bộ lọc & Biến đổi thẻ) */}
      <div className="rounded-2xl bg-[#131d2f]/90 ring-1 ring-sky-400/20 shadow-[0_10px_28px_-18px_rgba(2,8,23,0.75)] overflow-hidden">
        <div className="p-4 sm:p-5 space-y-3.5">
          {/* Section Header + Quick Action Buttons */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-500/16 text-sky-300 ring-1 ring-inset ring-sky-400/30">
                  <Filter className="h-3.5 w-3.5" />
                </span>
                <h3 className="text-sm font-bold tracking-tight text-slate-50">
                  Regex SillyTavern (Bộ lọc &amp; Biến đổi thẻ)
                </h3>
              </div>
              <p className="text-xs leading-relaxed text-slate-400">
                Nạp file Regex JSON, mảng nhiều rule, <code className="text-slate-300">extensions.regex_scripts</code> hoặc file <strong className="font-medium text-slate-200">Script JSON (Tavern Helper / Kính Giới)</strong>. Hỗ trợ <code className="text-sky-300/90">/pattern/flags</code>, <code className="text-sky-300/90">$1</code>, <code className="text-sky-300/90">{'{{match}}'}</code> và tự bật 2 rule lọc Kính Giới an toàn.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => stRegexFileInputRef.current?.click()}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-sky-500/20 px-3 text-xs font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/40 transition-colors hover:bg-sky-500/28 active:scale-[0.985] whitespace-nowrap"
              >
                <FolderUp className="h-3.5 w-3.5 shrink-0" />
                <span>Import tệp JSON</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setStRegexPasteOpen((v) => !v);
                  setStRegexAddOpen(false);
                  setStRegexConfirmClearAll(false);
                }}
                className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-medium ring-1 ring-inset transition-colors whitespace-nowrap ${
                  stRegexPasteOpen
                    ? 'bg-sky-500/22 text-sky-100 ring-sky-400/40'
                    : 'bg-white/[0.055] text-slate-200 ring-white/[0.09] hover:bg-white/[0.11]'
                }`}
              >
                <span>{stRegexPasteOpen ? 'Ẩn ô dán' : 'Dán JSON'}</span>
              </button>
              <button
                type="button"
                onClick={handleOpenAddStRegex}
                className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold ring-1 ring-inset transition-colors whitespace-nowrap ${
                  stRegexAddOpen
                    ? 'bg-emerald-500/22 text-emerald-100 ring-emerald-400/40'
                    : 'bg-white/[0.055] text-slate-200 ring-white/[0.09] hover:bg-white/[0.11]'
                }`}
              >
                <Plus className="h-3.5 w-3.5 shrink-0" />
                <span>Thêm rule</span>
              </button>
              {stRegexRules.length > 0 && (
                <button
                  type="button"
                  title="Xuất danh sách Regex (.json)"
                  onClick={handleExportStRegexRules}
                  className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-xl bg-white/[0.045] text-slate-300 ring-1 ring-inset ring-white/[0.08] transition-colors hover:bg-white/[0.1] hover:text-white"
                >
                  <FolderDown className="h-3.5 w-3.5" />
                </button>
              )}
              {stRegexRules.length > 0 &&
                (stRegexConfirmClearAll ? (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleClearAllStRegexRules}
                      className="min-h-[38px] rounded-xl bg-rose-500/28 px-3 text-xs font-semibold text-rose-100 ring-1 ring-inset ring-rose-400/45 hover:bg-rose-500/38 whitespace-nowrap"
                    >
                      Xác nhận xóa hết
                    </button>
                    <button
                      type="button"
                      onClick={() => setStRegexConfirmClearAll(false)}
                      className="min-h-[38px] rounded-xl bg-white/[0.06] px-2.5 text-xs text-slate-300 hover:bg-white/[0.1]"
                    >
                      Hủy
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setStRegexConfirmClearAll(true)}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-white/[0.045] px-3 text-xs font-medium text-slate-300 ring-1 ring-inset ring-white/[0.08] transition-colors hover:bg-rose-500/20 hover:text-rose-100 hover:ring-rose-400/35 whitespace-nowrap"
                  >
                    <Trash2 className="h-3.5 w-3.5 shrink-0" />
                    <span>Xóa tất cả</span>
                  </button>
                ))}
            </div>
          </div>

          {/* Regex Status Bar */}
          <div
            className={`flex flex-wrap items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs ring-1 ring-inset ${
              stRegexStats.enabled > 0
                ? 'bg-sky-500/10 text-sky-100 ring-sky-400/30'
                : 'bg-white/[0.03] text-slate-400 ring-white/[0.07]'
            }`}
          >
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0 tabular-nums">
              {stRegexStats.total > 0 ? (
                <>
                  <span className="font-semibold text-slate-100">
                    Đang bật {stRegexStats.enabled}/{stRegexStats.total} rule Regex
                  </span>
                  <span className="text-slate-500" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-sky-200/90">
                    {stRegexStats.display} Hiển thị
                  </span>
                  <span className="text-slate-500" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-amber-200/90">
                    {stRegexStats.prompt} Gửi AI
                  </span>
                </>
              ) : (
                <span>
                  Chưa nạp rule Regex SillyTavern nào · Bấm Import tệp JSON, Dán JSON hoặc + Thêm rule để bắt đầu.
                </span>
              )}
            </div>
            {stRegexStats.invalid > 0 && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/18 px-2 py-0.5 text-[11px] font-semibold text-amber-200 ring-1 ring-inset ring-amber-400/35">
                <AlertTriangle className="h-3 w-3 shrink-0" />
                <span>{stRegexStats.invalid} rule lỗi cú pháp JS (tự bỏ qua)</span>
              </span>
            )}
          </div>

          {/* Paste SillyTavern Regex JSON Panel */}
          {stRegexPasteOpen && (
            <div className="space-y-2 rounded-xl bg-[#0a1220]/90 p-3 ring-1 ring-white/[0.08]">
              <textarea
                value={stRegexPasteText}
                onChange={(e) => setStRegexPasteText(e.target.value)}
                placeholder='Dán Regex JSON, mảng rule, extensions.regex_scripts, hoặc tệp Script JSON (Tavern Helper / Kính Giới) vào đây...'
                rows={4}
                className="w-full rounded-xl bg-[#070d18] p-2.5 font-mono text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-white/[0.1] focus:outline-none focus:ring-sky-400/45"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setStRegexPasteText('');
                    setStRegexPasteOpen(false);
                  }}
                  className="min-h-[34px] rounded-lg bg-white/[0.06] px-3 text-xs font-medium text-slate-300 hover:bg-white/[0.1]"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!stRegexPasteText.trim()) {
                      onNotify?.('Hãy dán mã JSON Regex trước khi nạp.', 'err');
                      return;
                    }
                    if (applyImportedStRegexJsonText(stRegexPasteText)) {
                      setStRegexPasteText('');
                      setStRegexPasteOpen(false);
                    }
                  }}
                  className="min-h-[34px] rounded-lg bg-sky-500/25 px-3.5 text-xs font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/40 hover:bg-sky-500/35"
                >
                  Phân tích &amp; Nạp Regex
                </button>
              </div>
            </div>
          )}

          {/* Manual Add New Rule Form */}
          {stRegexAddOpen && (
            <div className="space-y-2.5 rounded-xl bg-[#0a1220]/95 p-3.5 ring-1 ring-emerald-400/30">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-emerald-200">
                  Thêm rule Regex SillyTavern mới
                </span>
                <button
                  type="button"
                  onClick={() => setStRegexAddOpen(false)}
                  aria-label="Đóng khung thêm rule"
                  className="rounded p-1 text-slate-400 hover:bg-white/[0.08] hover:text-slate-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_160px]">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-400">
                    Tên rule (scriptName)
                  </label>
                  <input
                    type="text"
                    value={stRegexDraft.scriptName}
                    onChange={(e) =>
                      setStRegexDraft((prev) => ({
                        ...prev,
                        scriptName: e.target.value,
                      }))
                    }
                    placeholder="VD: Ẩn thẻ <lk_mind>..."
                    className="min-h-[36px] w-full rounded-lg bg-[#0d1729] px-2.5 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-white/[0.1] focus:outline-none focus:ring-sky-400/45"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-400">
                    Phạm vi áp dụng
                  </label>
                  <select
                    value={stRegexDraft.scope}
                    onChange={(e) =>
                      setStRegexDraft((prev) => ({
                        ...prev,
                        scope: e.target.value as SillyTavernRegexScope,
                      }))
                    }
                    className="min-h-[36px] w-full rounded-lg bg-[#0d1729] px-2.5 text-xs text-slate-100 ring-1 ring-white/[0.1] focus:outline-none focus:ring-sky-400/45"
                  >
                    <option value="display">Hiển thị (placement [2])</option>
                    <option value="prompt">Gửi AI (placement [1])</option>
                    <option value="both">Cả hai (placement [1, 2])</option>
                  </select>
                </div>
              </div>
              <div>
                <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
                  <label className="font-medium text-slate-400">
                    Biểu thức tìm kiếm (findRegex)
                  </label>
                  {stRegexDraft.findRegex.trim() &&
                    (() => {
                      const check = compileSillyTavernRegex(
                        stRegexDraft.findRegex,
                      );
                      return check.regex ? (
                        <span className="text-emerald-300">
                          Hợp lệ (/{check.normalizedFlags || ''})
                        </span>
                      ) : (
                        <span className="text-amber-300">
                          ⚠ {check.error}
                        </span>
                      );
                    })()}
                </div>
                <input
                  type="text"
                  value={stRegexDraft.findRegex}
                  onChange={(e) =>
                    setStRegexDraft((prev) => ({
                      ...prev,
                      findRegex: e.target.value,
                    }))
                  }
                  placeholder="/<lk_mind>[\s\S]*?<\/lk_mind>/gi"
                  className="min-h-[36px] w-full rounded-lg bg-[#0d1729] px-2.5 font-mono text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-white/[0.1] focus:outline-none focus:ring-sky-400/45"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-400">
                  Chuỗi thay thế (replaceString — để trống để xóa/ẩn, hỗ trợ $1, $2, {'{{match}}'})
                </label>
                <textarea
                  value={stRegexDraft.replaceString}
                  onChange={(e) =>
                    setStRegexDraft((prev) => ({
                      ...prev,
                      replaceString: e.target.value,
                    }))
                  }
                  rows={2}
                  placeholder="Để trống để ẩn hoàn toàn đoạn khớp, hoặc nhập chuỗi thay thế..."
                  className="w-full rounded-lg bg-[#0d1729] p-2.5 font-mono text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-white/[0.1] focus:outline-none focus:ring-sky-400/45"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-400">
                  trimStrings (tùy chọn — mỗi chuỗi cần cắt bỏ trên 1 dòng)
                </label>
                <textarea
                  value={stRegexDraft.trimStringsText}
                  onChange={(e) =>
                    setStRegexDraft((prev) => ({
                      ...prev,
                      trimStringsText: e.target.value,
                    }))
                  }
                  rows={2}
                  placeholder="<lk_mind>&#10;</lk_mind>"
                  className="w-full rounded-lg bg-[#0d1729] p-2 font-mono text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-white/[0.1] focus:outline-none focus:ring-sky-400/45"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => setStRegexAddOpen(false)}
                  className="min-h-[34px] rounded-lg bg-white/[0.06] px-3 text-xs font-medium text-slate-300 hover:bg-white/[0.1]"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveStRegexDraft(null)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-emerald-500/25 px-3.5 text-xs font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-400/40 hover:bg-emerald-500/35"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Lưu rule mới</span>
                </button>
              </div>
            </div>
          )}

          {/* Imported / Created Regex Rules List */}
          {stRegexRules.length > 0 && (
            <div className="max-h-[440px] space-y-2 overflow-y-auto pr-0.5">
              {stRegexRules.map((rule) => {
                const isEditing = editingStRegexId === rule.id;
                const compiled = compileSillyTavernRegex(rule.findRegex);
                const isInvalidRegex = !compiled.regex;
                const scopeMeta =
                  rule.scope === 'prompt'
                    ? {
                        label: 'Gửi AI',
                        cls: 'bg-amber-500/18 text-amber-200 ring-amber-400/30',
                      }
                    : rule.scope === 'both'
                      ? {
                          label: 'Cả hai',
                          cls: 'bg-emerald-500/18 text-emerald-200 ring-emerald-400/30',
                        }
                      : {
                          label: 'Hiển thị',
                          cls: 'bg-sky-500/18 text-sky-200 ring-sky-400/30',
                        };

                return (
                  <div
                    key={rule.id}
                    className={`rounded-xl ring-1 transition-colors overflow-hidden ${
                      isInvalidRegex
                        ? 'bg-[#1a1824]/85 ring-amber-400/35'
                        : rule.enabled
                          ? 'bg-[#101c30]/90 ring-white/[0.1]'
                          : 'bg-[#0b1322]/75 ring-white/[0.06] opacity-75'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 px-3 py-2.5">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`truncate text-xs font-semibold ${
                              rule.enabled ? 'text-slate-100' : 'text-slate-400'
                            }`}
                          >
                            {rule.scriptName}
                          </span>
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${scopeMeta.cls}`}
                          >
                            {scopeMeta.label}
                          </span>
                          {isInvalidRegex && (
                            <span
                              title={compiled.error}
                              className="inline-flex items-center gap-1 rounded-md bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200 ring-1 ring-inset ring-amber-400/35"
                            >
                              <AlertTriangle className="h-2.5 w-2.5 shrink-0" />
                              <span>Lỗi JS · Bỏ qua</span>
                            </span>
                          )}
                        </div>
                        {!isEditing && (
                          <p className="mt-1 truncate font-mono text-[11px] text-slate-400">
                            {rule.findRegex || '(trống)'}
                            <span className="mx-1.5 text-slate-600">→</span>
                            <span className="text-slate-500">
                              {rule.replaceString
                                ? rule.replaceString
                                    .replace(/\s+/g, ' ')
                                    .slice(0, 64)
                                : '(ẩn / xóa bỏ)'}
                            </span>
                          </p>
                        )}
                      </div>

                      {/* Enable / Disable Toggle */}
                      <button
                        type="button"
                        role="switch"
                        aria-checked={rule.enabled}
                        aria-label={`${rule.enabled ? 'Tắt' : 'Bật'} rule ${rule.scriptName}`}
                        onClick={() => handleToggleStRegexEnabled(rule.id)}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                          rule.enabled ? 'bg-sky-500/85' : 'bg-slate-700/90'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                            rule.enabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>

                      {/* Edit Button */}
                      <button
                        type="button"
                        title="Sửa rule Regex"
                        onClick={() => handleOpenEditStRegex(rule)}
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset transition-colors ${
                          isEditing
                            ? 'bg-sky-500/22 text-sky-100 ring-sky-400/40'
                            : 'bg-white/[0.04] text-slate-300 ring-white/[0.08] hover:bg-white/[0.1] hover:text-white'
                        }`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>

                      {/* Delete Button */}
                      <button
                        type="button"
                        title="Xóa rule Regex"
                        onClick={() => handleDeleteStRegexRule(rule.id)}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] text-slate-400 ring-1 ring-inset ring-white/[0.08] transition-colors hover:bg-rose-500/20 hover:text-rose-200"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Inline Rule Editor */}
                    {isEditing && (
                      <div className="border-t border-white/[0.07] bg-[#08101d]/90 p-3 space-y-2.5">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_160px]">
                          <div>
                            <label className="mb-1 block text-[11px] font-medium text-slate-400">
                              Tên rule (scriptName)
                            </label>
                            <input
                              type="text"
                              value={stRegexDraft.scriptName}
                              onChange={(e) =>
                                setStRegexDraft((prev) => ({
                                  ...prev,
                                  scriptName: e.target.value,
                                }))
                              }
                              className="min-h-[36px] w-full rounded-lg bg-[#0d1729] px-2.5 text-xs text-slate-100 ring-1 ring-white/[0.1] focus:outline-none focus:ring-sky-400/45"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[11px] font-medium text-slate-400">
                              Phạm vi áp dụng
                            </label>
                            <select
                              value={stRegexDraft.scope}
                              onChange={(e) =>
                                setStRegexDraft((prev) => ({
                                  ...prev,
                                  scope: e.target.value as SillyTavernRegexScope,
                                }))
                              }
                              className="min-h-[36px] w-full rounded-lg bg-[#0d1729] px-2.5 text-xs text-slate-100 ring-1 ring-white/[0.1] focus:outline-none focus:ring-sky-400/45"
                            >
                              <option value="display">Hiển thị (placement [2])</option>
                              <option value="prompt">Gửi AI (placement [1])</option>
                              <option value="both">Cả hai (placement [1, 2])</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
                            <label className="font-medium text-slate-400">
                              findRegex
                            </label>
                            {stRegexDraft.findRegex.trim() &&
                              (() => {
                                const check = compileSillyTavernRegex(
                                  stRegexDraft.findRegex,
                                );
                                return check.regex ? (
                                  <span className="text-emerald-300">
                                    Hợp lệ (/{check.normalizedFlags || ''})
                                  </span>
                                ) : (
                                  <span className="text-amber-300">
                                    ⚠ {check.error}
                                  </span>
                                );
                              })()}
                          </div>
                          <input
                            type="text"
                            value={stRegexDraft.findRegex}
                            onChange={(e) =>
                              setStRegexDraft((prev) => ({
                                ...prev,
                                findRegex: e.target.value,
                              }))
                            }
                            className="min-h-[36px] w-full rounded-lg bg-[#0d1729] px-2.5 font-mono text-[11px] text-slate-100 ring-1 ring-white/[0.1] focus:outline-none focus:ring-sky-400/45"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] font-medium text-slate-400">
                            replaceString (hỗ trợ $1, $2, {'{{match}}'} — để trống để xóa/ẩn)
                          </label>
                          <textarea
                            value={stRegexDraft.replaceString}
                            onChange={(e) =>
                              setStRegexDraft((prev) => ({
                                ...prev,
                                replaceString: e.target.value,
                              }))
                            }
                            rows={3}
                            className="w-full rounded-lg bg-[#0d1729] p-2.5 font-mono text-[11px] leading-relaxed text-slate-100 ring-1 ring-white/[0.1] focus:outline-none focus:ring-sky-400/45"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] font-medium text-slate-400">
                            trimStrings (mỗi chuỗi cần cắt bỏ trên 1 dòng)
                          </label>
                          <textarea
                            value={stRegexDraft.trimStringsText}
                            onChange={(e) =>
                              setStRegexDraft((prev) => ({
                                ...prev,
                                trimStringsText: e.target.value,
                              }))
                            }
                            rows={2}
                            className="w-full rounded-lg bg-[#0d1729] p-2 font-mono text-[11px] text-slate-100 ring-1 ring-white/[0.1] focus:outline-none focus:ring-sky-400/45"
                          />
                        </div>

                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingStRegexId(null)}
                            className="min-h-[34px] rounded-lg bg-white/[0.06] px-3 text-xs font-medium text-slate-300 hover:bg-white/[0.1]"
                          >
                            Đóng
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveStRegexDraft(rule.id)}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-sky-500/25 px-3 text-xs font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/40 hover:bg-sky-500/35"
                          >
                            <Save className="h-3.5 w-3.5" />
                            <span>Lưu thay đổi</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Tavern Helper Scripts Manager (type: "script" · Tiện ích JS & Icon Kéo Thả) */}
      <div className="rounded-2xl bg-[#131d2f]/90 ring-1 ring-violet-400/22 shadow-[0_10px_28px_-18px_rgba(2,8,23,0.75)] overflow-hidden">
        <div className="p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-500/18 text-violet-300 ring-1 ring-inset ring-violet-400/32">
                  <Code2 className="h-3.5 w-3.5" />
                </span>
                <h3 className="text-sm font-bold tracking-tight text-slate-50">
                  Tavern Helper Scripts (Tiện ích JS &amp; Widget nổi)
                </h3>
              </div>
              <p className="text-xs leading-relaxed text-slate-400">
                Nạp tệp Script JSON (<code className="text-violet-300/90">type: "script"</code> như Ánh Sáng Luke) để chạy trực tiếp trên cửa sổ chính cùng lớp tương thích <code className="text-slate-300">SillyTavern</code> / <code className="text-slate-300">TavernHelper</code>. Mọi icon / nút nổi của script đều hỗ trợ <strong className="font-medium text-slate-200">kéo thả tự do</strong> trên màn hình.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => thScriptFileInputRef.current?.click()}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-violet-500/20 px-3 text-xs font-semibold text-violet-100 ring-1 ring-inset ring-violet-400/40 transition-colors hover:bg-violet-500/28 active:scale-[0.985] whitespace-nowrap"
              >
                <FolderUp className="h-3.5 w-3.5 shrink-0" />
                <span>Import Script JSON</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setThScriptPasteOpen((v) => !v);
                  setThScriptConfirmClearAll(false);
                }}
                className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-medium ring-1 ring-inset transition-colors whitespace-nowrap ${
                  thScriptPasteOpen
                    ? 'bg-violet-500/22 text-violet-100 ring-violet-400/40'
                    : 'bg-white/[0.055] text-slate-200 ring-white/[0.09] hover:bg-white/[0.11]'
                }`}
              >
                <span>{thScriptPasteOpen ? 'Ẩn ô dán' : 'Dán JSON'}</span>
              </button>
              {tavernScripts.length > 0 &&
                (thScriptConfirmClearAll ? (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleClearAllTavernScripts}
                      className="min-h-[38px] rounded-xl bg-rose-500/28 px-3 text-xs font-semibold text-rose-100 ring-1 ring-inset ring-rose-400/45 hover:bg-rose-500/38 whitespace-nowrap"
                    >
                      Xác nhận xóa hết
                    </button>
                    <button
                      type="button"
                      onClick={() => setThScriptConfirmClearAll(false)}
                      className="min-h-[38px] rounded-xl bg-white/[0.06] px-2.5 text-xs text-slate-300 hover:bg-white/[0.1]"
                    >
                      Hủy
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setThScriptConfirmClearAll(true)}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-white/[0.045] px-3 text-xs font-medium text-slate-300 ring-1 ring-inset ring-white/[0.08] transition-colors hover:bg-rose-500/20 hover:text-rose-100 hover:ring-rose-400/35 whitespace-nowrap"
                  >
                    <Trash2 className="h-3.5 w-3.5 shrink-0" />
                    <span>Xóa tất cả</span>
                  </button>
                ))}
            </div>
          </div>

          {/* Scripts Status Bar */}
          <div
            className={`flex flex-wrap items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs ring-1 ring-inset ${
              tavernScripts.some((s) => s.enabled)
                ? 'bg-violet-500/10 text-violet-100 ring-violet-400/30'
                : 'bg-white/[0.03] text-slate-400 ring-white/[0.07]'
            }`}
          >
            <span className="tabular-nums">
              {tavernScripts.length > 0 ? (
                <>
                  <strong className="font-semibold text-slate-100">
                    Đang bật {tavernScripts.filter((s) => s.enabled).length}/{tavernScripts.length} Tavern Helper Script
                  </strong>
                  <span className="mx-2 text-slate-500" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-violet-200/90">
                    Tự chạy khi tải lại trang · Giữ &amp; kéo để di chuyển nút nổi
                  </span>
                </>
              ) : (
                'Chưa nạp Tavern Helper Script (type: "script") nào · Bấm Import Script JSON hoặc Dán JSON để cài đặt.'
              )}
            </span>
          </div>

          {/* Paste Tavern Helper Script JSON Panel */}
          {thScriptPasteOpen && (
            <div className="space-y-2 rounded-xl bg-[#0a1220]/90 p-3 ring-1 ring-white/[0.08]">
              <textarea
                value={thScriptPasteText}
                onChange={(e) => setThScriptPasteText(e.target.value)}
                placeholder='Dán nội dung JSON chứa "type": "script" và "content": "..." (hoặc mảng scripts) vào đây...'
                rows={4}
                className="w-full rounded-xl bg-[#070d18] p-2.5 font-mono text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-white/[0.1] focus:outline-none focus:ring-violet-400/45"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setThScriptPasteText('');
                    setThScriptPasteOpen(false);
                  }}
                  className="min-h-[34px] rounded-lg bg-white/[0.06] px-3 text-xs font-medium text-slate-300 hover:bg-white/[0.1]"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!thScriptPasteText.trim()) {
                      onNotify?.('Hãy dán mã JSON Script trước khi nạp.', 'err');
                      return;
                    }
                    if (importScriptsAndRegexFromText(thScriptPasteText)) {
                      setThScriptPasteText('');
                      setThScriptPasteOpen(false);
                    }
                  }}
                  className="min-h-[34px] rounded-lg bg-violet-500/25 px-3.5 text-xs font-semibold text-violet-100 ring-1 ring-inset ring-violet-400/40 hover:bg-violet-500/35"
                >
                  Nạp &amp; Chạy Script
                </button>
              </div>
            </div>
          )}

          {/* Tavern Helper Scripts List */}
          {tavernScripts.length > 0 && (
            <div className="space-y-2">
              {tavernScripts.map((script) => {
                const sizeKb = Math.max(
                  0.1,
                  Math.round((script.content.length / 1024) * 10) / 10,
                );
                return (
                  <div
                    key={script.id}
                    className={`rounded-xl ring-1 transition-colors ${
                      script.lastError
                        ? 'bg-[#1a1824]/85 ring-amber-400/35'
                        : script.enabled
                          ? 'bg-[#101c30]/90 ring-white/[0.1]'
                          : 'bg-[#0b1322]/75 ring-white/[0.06] opacity-75'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 px-3 py-2.5">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`truncate text-xs font-semibold ${
                              script.enabled ? 'text-slate-100' : 'text-slate-400'
                            }`}
                          >
                            {script.name}
                          </span>
                          <span className="rounded-md bg-violet-500/18 px-1.5 py-0.5 text-[10px] font-semibold text-violet-200 ring-1 ring-inset ring-violet-400/30">
                            {script.type || 'script'}
                          </span>
                          <span className="text-[10px] text-slate-500 tabular-nums">
                            {sizeKb} KB
                          </span>
                          {script.lastError && (
                            <span
                              title={script.lastError}
                              className="inline-flex items-center gap-1 rounded-md bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200 ring-1 ring-inset ring-amber-400/35"
                            >
                              <AlertTriangle className="h-2.5 w-2.5 shrink-0" />
                              <span>Lỗi JS</span>
                            </span>
                          )}
                        </div>
                        {(script.info || script.lastError) && (
                          <p
                            className={`mt-1 truncate text-[11px] ${
                              script.lastError
                                ? 'text-amber-200/90'
                                : 'text-slate-400'
                            }`}
                          >
                            {script.lastError || script.info}
                          </p>
                        )}
                      </div>

                      {/* Enable / Disable Switch */}
                      <button
                        type="button"
                        role="switch"
                        aria-checked={script.enabled}
                        aria-label={`${script.enabled ? 'Tắt' : 'Bật'} script ${script.name}`}
                        onClick={() => handleToggleTavernScriptEnabled(script.id)}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                          script.enabled ? 'bg-violet-500/85' : 'bg-slate-700/90'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                            script.enabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>

                      {/* Re-run Button */}
                      {script.enabled && (
                        <button
                          type="button"
                          title="Chạy lại script này ngay"
                          onClick={() => handleRerunTavernScript(script.id)}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] text-slate-300 ring-1 ring-inset ring-white/[0.08] transition-colors hover:bg-violet-500/20 hover:text-violet-100"
                        >
                          <RotateCw className="h-3.5 w-3.5" />
                        </button>
                      )}

                      {/* Delete Button */}
                      <button
                        type="button"
                        title="Xóa script"
                        onClick={() => handleDeleteTavernScript(script.id)}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] text-slate-400 ring-1 ring-inset ring-white/[0.08] transition-colors hover:bg-rose-500/20 hover:text-rose-200"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Categorized Compact Preset Groups */}
      <div className="space-y-3.5">
        {visibleGroups.map((group) => {
          const items = groupedEntries[group.id];
          const groupEnabled = items.filter((x) => x.mod.enabled).length;
          const isGroupCollapsed =
            activeTab === 'all' && Boolean(collapsedGroups[group.id]);

          return (
            <div
              key={group.id}
              className="rounded-2xl bg-[#162032]/84 ring-1 ring-white/[0.08] shadow-[0_10px_28px_-18px_rgba(2,8,23,0.65)] overflow-hidden"
            >
              {/* Group Header */}
              <button
                type="button"
                onClick={() => {
                  if (activeTab === 'all') toggleGroupCollapse(group.id);
                }}
                aria-expanded={!isGroupCollapsed}
                className={`flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors ${
                  activeTab === 'all'
                    ? 'hover:bg-white/[0.03] cursor-pointer'
                    : 'cursor-default'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <h3 className="text-sm font-bold tracking-tight text-slate-100">
                      {group.label}
                    </h3>
                    <span className="text-xs text-slate-400 tabular-nums">
                      {groupEnabled}/{items.length} đang bật
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-400/90">
                    {group.description}
                  </p>
                </div>
                {activeTab === 'all' && (
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 shrink-0">
                    {isGroupCollapsed ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronUp className="h-4 w-4" />
                    )}
                  </span>
                )}
              </button>

              {/* Sub-bar for Genre Style anti-conflict toggle */}
              {!isGroupCollapsed && group.id === 'style' && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] bg-[#10192a]/70 px-4 py-2.5">
                  <div className="min-w-0 text-xs">
                    {activeStyleEntries.length === 0 ? (
                      <span className="text-slate-400">
                        Chưa bật văn phong thể loại nào
                      </span>
                    ) : activeStyleEntries.length === 1 ? (
                      <span className="text-sky-200 font-medium">
                        Đang áp dụng:{' '}
                        <strong className="font-semibold text-sky-100">
                          {String(activeStyleEntries[0]?.mod?.name ?? '').replace(
                            /^Văn phong:\s*/i,
                            '',
                          )}
                        </strong>
                      </span>
                    ) : (
                      <span className="text-amber-300 font-medium">
                        Đang bật {activeStyleEntries.length} thể loại cùng lúc
                        (lưu ý tránh xung đột văn phong)
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={exclusiveStyleMode}
                    aria-label="Chỉ bật 1 văn phong thể loại để tránh xung đột"
                    onClick={handleToggleExclusiveStyleMode}
                    className={`inline-flex min-h-[34px] items-center gap-2 rounded-lg px-2.5 text-[11px] font-semibold ring-1 ring-inset transition-colors whitespace-nowrap shrink-0 ${
                      exclusiveStyleMode
                        ? 'bg-sky-500/15 text-sky-200 ring-sky-400/35 hover:bg-sky-500/22'
                        : 'bg-white/[0.045] text-slate-400 ring-white/[0.09] hover:bg-white/[0.08] hover:text-slate-200'
                    }`}
                  >
                    <span>Chỉ bật 1 thể loại</span>
                    <span
                      aria-hidden="true"
                      className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                        exclusiveStyleMode
                          ? 'bg-sky-500/85'
                          : 'bg-slate-600/80'
                      }`}
                    >
                      <span
                        className={`inline-block h-3 w-3 rounded-full bg-white shadow-sm transition-transform duration-150 ${
                          exclusiveStyleMode
                            ? 'translate-x-[14px]'
                            : 'translate-x-[2px]'
                        }`}
                      />
                    </span>
                  </button>
                </div>
              )}

              {/* Sub-bar for Đồ riêng personal slots */}
              {!isGroupCollapsed && group.id === 'personal' && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] bg-[#10192a]/70 px-4 py-2.5">
                  <span className="text-xs text-slate-400">
                    Bật kèm văn phong thể loại mà không bị xung đột; chạm slot để đổi tên &amp; viết chỉ dẫn.
                  </span>
                  <button
                    type="button"
                    onClick={() => openCreateModal('personal')}
                    className="inline-flex min-h-[38px] sm:min-h-[34px] items-center gap-1.5 rounded-lg bg-sky-500/15 px-2.5 text-[11px] font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/30 transition-colors hover:bg-sky-500/25 whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5 shrink-0" />
                    <span>Thêm slot</span>
                  </button>
                </div>
              )}

              {/* Preset Rows inside Group */}
              {!isGroupCollapsed && (
                <div className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
                  {items.map(({ mod, globalIdx }) => {
                    const rowKey = mod.id || `mod_${globalIdx}`;
                    const isExpanded = Boolean(expandedIds[rowKey]);
                    const isDeletable = isCustomDeletableModule(mod);
                    const isPersonalSlot = isPersonalSlotModule(mod);
                    const isContentEmpty = !(mod.content || '').trim();
                    const summary = getPresetSummary(mod);
                    const currentGroup = classifyPresetGroup(mod);

                    return (
                      <div
                        key={rowKey}
                        className={`px-4 py-3 transition-colors ${
                          mod.enabled ? 'bg-transparent' : 'bg-[#0f1726]/45'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          {/* Clickable title + metadata to expand/collapse editor */}
                          <button
                            type="button"
                            onClick={() => toggleExpandModule(rowKey)}
                            aria-expanded={isExpanded}
                            className="min-w-0 flex-1 py-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60 rounded-lg"
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-sm font-semibold leading-snug truncate ${
                                  mod.enabled
                                    ? 'text-slate-100'
                                    : 'text-slate-400'
                                }`}
                              >
                                {mod.name || `Mô-đun ${globalIdx + 1}`}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-slate-400 truncate tabular-nums">
                              #{globalIdx + 1}
                              {isPersonalSlot
                                ? isContentEmpty
                                  ? mod.enabled
                                    ? ' · Đồ riêng (trống — chưa tiêm Proxy)'
                                    : ' · Đồ riêng (trống)'
                                  : ' · Đồ riêng'
                                : isDeletable
                                  ? ' · Tùy chỉnh'
                                  : ''}{' '}
                              · {summary}
                            </p>
                          </button>

                          {/* Right Controls: Independent Toggle Switch + Expand Editor */}
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              role="switch"
                              aria-checked={mod.enabled}
                              aria-label={`${mod.enabled ? 'Tắt' : 'Bật'} ${mod.name || 'mô-đun'}`}
                              onClick={() => toggleModuleImmediate(globalIdx)}
                              className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3 text-xs font-semibold ring-1 ring-inset transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 ${
                                mod.enabled
                                  ? 'bg-emerald-500/15 text-emerald-200 ring-emerald-400/35 hover:bg-emerald-500/22'
                                  : 'bg-white/[0.045] text-slate-400 ring-white/[0.09] hover:bg-white/[0.08] hover:text-slate-200'
                              }`}
                            >
                              <span>{mod.enabled ? 'Bật' : 'Tắt'}</span>
                              <span
                                aria-hidden="true"
                                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                                  mod.enabled
                                    ? 'bg-emerald-500/80'
                                    : 'bg-slate-600/80'
                                }`}
                              >
                                <span
                                  className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform duration-150 ${
                                    mod.enabled
                                      ? 'translate-x-[18px]'
                                      : 'translate-x-[3px]'
                                  }`}
                                />
                              </span>
                            </button>

                            <button
                              type="button"
                              aria-label={
                                isExpanded
                                  ? 'Thu gọn nội dung'
                                  : 'Mở sửa nội dung và thứ tự'
                              }
                              aria-expanded={isExpanded}
                              onClick={() => toggleExpandModule(rowKey)}
                              className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.045] text-slate-300 ring-1 ring-inset ring-white/[0.08] transition-colors hover:bg-white/[0.1] hover:text-white shrink-0"
                            >
                              {isExpanded ? (
                                <ChevronUp className="h-4 w-4" />
                              ) : (
                                <ChevronDown className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Quick 1-tap mode switchers (POV, Mind Presentation, Age Anchor) */}
                        {(() => {
                          const quickSwitcher =
                            mod.id === 'm_narrative_person' ||
                            /<narrative_person>/i.test(mod.content || '')
                              ? {
                                  label: 'Đổi nhanh góc nhìn:',
                                  activeCls:
                                    'bg-sky-500/20 text-sky-200 ring-sky-400/45',
                                  activeKey: detectNarrativePovMode(mod),
                                  options: (
                                    [
                                      'omniscient',
                                      'second',
                                      'third',
                                      'first',
                                    ] as NarrativePovMode[]
                                  ).map((mode) => ({
                                    key: mode,
                                    shortLabel:
                                      NARRATIVE_POV_PRESETS[mode].shortLabel,
                                    onSelect: () => {
                                      const p = NARRATIVE_POV_PRESETS[mode];
                                      applyQuickPresetImmediate(globalIdx, {
                                        moduleName: p.moduleName,
                                        content: p.content,
                                        group: 'perspective',
                                        message: `Đã chuyển ngôi kể sang ${p.label}.`,
                                      });
                                    },
                                  })),
                                }
                              : mod.id === 'm_mind_presentation' ||
                                  /<mind_presentation>/i.test(mod.content || '')
                                ? {
                                    label: 'Kiểu tiếng lòng:',
                                    activeCls:
                                      'bg-violet-500/20 text-violet-200 ring-violet-400/45',
                                    activeKey: detectMindPresentationMode(mod),
                                    options: (
                                      [
                                        'decorated',
                                        'inline',
                                      ] as MindPresentationMode[]
                                    ).map((mode) => ({
                                      key: mode,
                                      shortLabel:
                                        MIND_PRESENTATION_PRESETS[mode]
                                          .shortLabel,
                                      onSelect: () => {
                                        const p =
                                          MIND_PRESENTATION_PRESETS[mode];
                                        applyQuickPresetImmediate(globalIdx, {
                                          moduleName: p.moduleName,
                                          content: p.content,
                                          group: 'perspective',
                                          message: `Đã chuyển chế độ tiếng lòng sang ${p.label}.`,
                                        });
                                      },
                                    })),
                                  }
                                : mod.id === 'm_age_anchor' ||
                                    /<age_anchor>/i.test(mod.content || '')
                                  ? {
                                      label: 'Neo tuổi tác (Nữ):',
                                      activeCls:
                                        'bg-rose-500/20 text-rose-200 ring-rose-400/45',
                                      activeKey: detectAgeAnchorMode(mod),
                                      options: (
                                        [
                                          'regular',
                                          'young_adult',
                                          'mature',
                                        ] as AgeAnchorMode[]
                                      ).map((mode) => ({
                                        key: mode,
                                        shortLabel:
                                          AGE_ANCHOR_PRESETS[mode].shortLabel,
                                        onSelect: () => {
                                          const p = AGE_ANCHOR_PRESETS[mode];
                                          applyQuickPresetImmediate(globalIdx, {
                                            moduleName: p.moduleName,
                                            content: p.content,
                                            group: 'appearance',
                                            message: `Đã chuyển neo tuổi tác sang ${p.label}.`,
                                          });
                                        },
                                      })),
                                    }
                                  : null;

                          if (!quickSwitcher) return null;
                          return (
                            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                              <span className="text-[11px] font-medium text-slate-400 mr-1">
                                {quickSwitcher.label}
                              </span>
                              {quickSwitcher.options.map((opt) => (
                                <button
                                  key={opt.key}
                                  type="button"
                                  onClick={opt.onSelect}
                                  className={`inline-flex min-h-[34px] items-center rounded-lg px-2.5 text-[11px] font-semibold ring-1 ring-inset transition-colors whitespace-nowrap ${
                                    quickSwitcher.activeKey === opt.key
                                      ? quickSwitcher.activeCls
                                      : 'bg-white/[0.04] text-slate-300 ring-white/[0.08] hover:bg-white/[0.09] hover:text-white'
                                  }`}
                                >
                                  {opt.shortLabel}
                                </button>
                              ))}
                            </div>
                          );
                        })()}

                        {/* Collapsible Inline Editor & Order Controls */}
                        {isExpanded && (
                          <div className="mt-3 space-y-3 border-t border-white/[0.06] pt-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs text-slate-400 tabular-nums">
                                Thứ tự tiêm Proxy: #{globalIdx + 1} /{' '}
                                {modules.length}
                                {' · '}
                                {mod.enabled ? 'Đang kích hoạt' : 'Đang tạm tắt'}
                              </span>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  aria-label="Đưa lên trong chuỗi Proxy"
                                  disabled={globalIdx === 0}
                                  onClick={() =>
                                    moveModuleImmediate(globalIdx, -1)
                                  }
                                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-white/[0.055] px-2.5 text-xs font-medium text-slate-200 ring-1 ring-inset ring-white/[0.08] transition-colors hover:bg-white/[0.11] disabled:opacity-35 whitespace-nowrap"
                                >
                                  <ArrowUp className="h-3.5 w-3.5" />
                                  <span>Lên</span>
                                </button>
                                <button
                                  type="button"
                                  aria-label="Đưa xuống trong chuỗi Proxy"
                                  disabled={globalIdx === modules.length - 1}
                                  onClick={() =>
                                    moveModuleImmediate(globalIdx, 1)
                                  }
                                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-white/[0.055] px-2.5 text-xs font-medium text-slate-200 ring-1 ring-inset ring-white/[0.08] transition-colors hover:bg-white/[0.11] disabled:opacity-35 whitespace-nowrap"
                                >
                                  <ArrowDown className="h-3.5 w-3.5" />
                                  <span>Xuống</span>
                                </button>
                                {isPersonalSlot && !isContentEmpty && (
                                  <button
                                    type="button"
                                    aria-label="Xóa trắng nội dung slot cá nhân"
                                    onClick={() =>
                                      clearPersonalSlotContent(globalIdx)
                                    }
                                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-white/[0.055] px-2.5 text-xs font-medium text-slate-300 ring-1 ring-inset ring-white/[0.08] transition-colors hover:bg-white/[0.11] hover:text-white whitespace-nowrap"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    <span>Xóa trắng</span>
                                  </button>
                                )}
                                {isDeletable &&
                                  (confirmDeleteId === rowKey ? (
                                    <div className="inline-flex items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleDeleteCustomModule(globalIdx)
                                        }
                                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-rose-500/22 px-2.5 text-xs font-semibold text-rose-100 ring-1 ring-inset ring-rose-400/40 transition-colors hover:bg-rose-500/32 whitespace-nowrap"
                                      >
                                        <span>Xác nhận xóa</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteId(null)}
                                        className="inline-flex min-h-[36px] items-center rounded-lg bg-white/[0.055] px-2.5 text-xs font-medium text-slate-300 ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.1] whitespace-nowrap"
                                      >
                                        Hủy
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      aria-label="Xóa mô-đun tùy chỉnh"
                                      onClick={() => setConfirmDeleteId(rowKey)}
                                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-rose-500/12 px-2.5 text-xs font-medium text-rose-200 ring-1 ring-inset ring-rose-400/25 transition-colors hover:bg-rose-500/22 whitespace-nowrap"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                      <span>Xóa</span>
                                    </button>
                                  ))}
                                <button
                                  type="button"
                                  onClick={() =>
                                    onSavePreset(modules, prefill, {
                                      exclusiveStyleMode,
                                    })
                                  }
                                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-sky-500/20 px-3 text-xs font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/35 transition-colors hover:bg-sky-500/30 whitespace-nowrap"
                                >
                                  <Save className="h-3.5 w-3.5" />
                                  <span>Lưu</span>
                                </button>
                              </div>
                            </div>

                            {isPersonalSlot && (
                              <div>
                                <label className="mb-1 block text-xs font-medium text-slate-300">
                                  Tên slot cá nhân
                                </label>
                                <input
                                  type="text"
                                  value={mod.name || ''}
                                  onChange={(e) =>
                                    updateModuleField(globalIdx, {
                                      name: e.target.value,
                                    })
                                  }
                                  placeholder="Ví dụ: Đồ riêng — Gu tả tâm lý sắc lạnh..."
                                  className="w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/90 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                                />
                              </div>
                            )}

                            {isDeletable && (
                              <div className="grid gap-2.5 sm:grid-cols-2">
                                <div>
                                  <label className="mb-1 block text-xs font-medium text-slate-300">
                                    Tên mô-đun
                                  </label>
                                  <input
                                    type="text"
                                    value={mod.name || ''}
                                    onChange={(e) =>
                                      updateModuleField(globalIdx, {
                                        name: e.target.value,
                                      })
                                    }
                                    className="w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/90 px-3 py-2 text-xs text-slate-100 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                                  />
                                </div>
                                <div>
                                  <label className="mb-1 block text-xs font-medium text-slate-300">
                                    Nhóm phân loại
                                  </label>
                                  <select
                                    value={currentGroup}
                                    onChange={(e) =>
                                      updateModuleGroupImmediate(
                                        globalIdx,
                                        e.target.value as PresetGroupId,
                                      )
                                    }
                                    className="w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/90 px-3 py-2 text-xs text-slate-100 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                                  >
                                    {PRESET_GROUPS.map((g) => (
                                      <option key={g.id} value={g.id}>
                                        {g.label}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                            )}

                            <textarea
                              value={mod.content || ''}
                              onChange={(e) =>
                                updateModuleField(globalIdx, {
                                  content: e.target.value,
                                })
                              }
                              placeholder={
                                isPersonalSlot
                                  ? 'Nhập chỉ dẫn văn phong, gu miêu tả, cách xưng hô hoặc quy tắc riêng của bạn. Khi bật slot này, nội dung sẽ tự động tiêm vào Proxy cùng các Preset đang bật...'
                                  : 'Nhập nội dung chỉ dẫn của mô-đun Preset...'
                              }
                              rows={(mod.content || '').length > 500 ? 7 : 4}
                              className="w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/90 px-3.5 py-2.5 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Collapsible Prefill Section */}
      <div className="rounded-2xl bg-[#162032]/84 ring-1 ring-white/[0.08] overflow-hidden">
        <button
          type="button"
          onClick={() => setPrefillOpen((prev) => !prev)}
          aria-expanded={prefillOpen}
          className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-white/[0.03]"
        >
          <div className="min-w-0">
            <h3 className="text-sm font-bold tracking-tight text-slate-100">
              Prefill khởi động (Assistant)
            </h3>
            <p className="mt-0.5 text-xs text-slate-400 truncate">
              {tawaPreset.prefillEnabled
                ? 'Đang bật trong Cấu hình'
                : 'Đang tắt'}{' '}
              · {prefill || 'Trống'}
            </p>
          </div>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 shrink-0">
            {prefillOpen ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </span>
        </button>

        {prefillOpen && (
          <div className="space-y-2.5 border-t border-white/[0.06] px-4 py-3.5">
            <textarea
              value={prefill}
              onChange={(e) => setPrefill(e.target.value)}
              rows={2}
              className="w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/90 px-3.5 py-2.5 font-mono text-xs text-slate-100 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  onSavePreset(modules, prefill, { exclusiveStyleMode })
                }
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-sky-500/20 px-3.5 text-xs font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/35 transition-colors hover:bg-sky-500/30 whitespace-nowrap"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Lưu Prefill</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create New Preset Modal */}
      {createModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Tạo mô-đun Preset mới"
          onClick={() => setCreateModalOpen(false)}
          className="fixed inset-0 z-[120] flex items-end justify-center bg-[#070c16]/78 sm:items-center sm:p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-[#162135]/98 ring-1 ring-white/[0.12] shadow-[0_24px_60px_-14px_rgba(2,6,23,0.9)] sm:rounded-3xl"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-4">
              <div className="min-w-0">
                <h3 className="text-sm font-bold tracking-tight text-slate-50">
                  Thêm mô-đun Preset mới
                </h3>
                <p className="mt-0.5 text-xs text-slate-400">
                  Chèn trước Chat History và tự lưu vào ARK_LITE_AI_STUDIO_V1.
                </p>
              </div>
              <button
                type="button"
                aria-label="Đóng khung tạo Preset"
                onClick={() => setCreateModalOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.06] text-slate-300 transition-colors hover:bg-white/[0.12] hover:text-white shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="space-y-4 overflow-y-auto px-5 py-4">
              <div>
                <label
                  htmlFor="new-preset-name"
                  className="mb-1.5 block text-xs font-semibold text-slate-200"
                >
                  Tên mô-đun
                </label>
                <input
                  id="new-preset-name"
                  ref={draftNameInputRef}
                  type="text"
                  value={draftName}
                  onChange={(e) => {
                    setDraftName(e.target.value);
                    if (draftError) setDraftError('');
                  }}
                  placeholder="Ví dụ: Nhịp đối thoại tự nhiên, Quy tắc chiến đấu..."
                  className="w-full rounded-xl border border-white/[0.10] bg-[#0e1625]/92 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                />
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-semibold text-slate-200">
                  Nhóm phân loại
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {PRESET_GROUPS.map((group) => {
                    const selected = draftGroup === group.id;
                    return (
                      <button
                        key={group.id}
                        type="button"
                        onClick={() => setDraftGroup(group.id)}
                        className={`min-h-[40px] rounded-xl px-3 py-2 text-left text-xs font-semibold ring-1 ring-inset transition-colors ${
                          selected
                            ? 'bg-sky-500/20 text-sky-100 ring-sky-400/45'
                            : 'bg-white/[0.04] text-slate-300 ring-white/[0.08] hover:bg-white/[0.08] hover:text-white'
                        }`}
                      >
                        {group.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="new-preset-content"
                  className="mb-1.5 block text-xs font-semibold text-slate-200"
                >
                  Nội dung Preset
                </label>
                <textarea
                  id="new-preset-content"
                  value={draftContent}
                  onChange={(e) => {
                    setDraftContent(e.target.value);
                    if (draftError) setDraftError('');
                  }}
                  rows={6}
                  placeholder="Nhập chỉ dẫn hệ thống sẽ tiêm vào ngữ cảnh Proxy khi mô-đun này được bật..."
                  className="w-full rounded-xl border border-white/[0.10] bg-[#0e1625]/92 px-3.5 py-2.5 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                />
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl bg-[#10192a]/85 px-3.5 py-3 ring-1 ring-inset ring-white/[0.07]">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-100">
                    Kích hoạt ngay khi tạo
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {draftEnabled
                      ? 'Sẽ tiêm vào ngữ cảnh Proxy ngay lập tức.'
                      : 'Lưu ở trạng thái tắt, bật lại bất cứ lúc nào.'}
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={draftEnabled}
                  aria-label="Kích hoạt ngay khi tạo Preset"
                  onClick={() => setDraftEnabled((v) => !v)}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3 text-xs font-semibold ring-1 ring-inset transition-colors whitespace-nowrap shrink-0 ${
                    draftEnabled
                      ? 'bg-emerald-500/16 text-emerald-200 ring-emerald-400/35'
                      : 'bg-white/[0.05] text-slate-400 ring-white/[0.09]'
                  }`}
                >
                  <span>{draftEnabled ? 'Bật' : 'Tắt'}</span>
                  <span
                    aria-hidden="true"
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                      draftEnabled ? 'bg-emerald-500/80' : 'bg-slate-600/80'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform duration-150 ${
                        draftEnabled ? 'translate-x-[18px]' : 'translate-x-[3px]'
                      }`}
                    />
                  </span>
                </button>
              </div>

              {draftError && (
                <p
                  role="alert"
                  className="text-xs font-medium text-rose-300"
                >
                  {draftError}
                </p>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-2 border-t border-white/[0.08] px-5 py-3.5">
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="inline-flex min-h-[40px] items-center rounded-xl bg-white/[0.055] px-4 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] transition-colors hover:bg-white/[0.11] whitespace-nowrap"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleCreatePreset}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-gradient-to-b from-sky-500 to-blue-600 px-4 text-xs font-semibold text-white shadow-[0_8px_18px_-6px_rgba(14,165,233,0.48)] transition-all hover:from-sky-400 hover:to-blue-500 active:scale-[0.985] whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Lưu Preset mới</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {kgStudioPack && hasLkPrismMeta(kgStudioPack) && (
        <KinhGioiStudioModal
          open={true}
          onClose={() => setKgStudioPackId(null)}
          pack={kgStudioPack}
          onUpdatePack={(updater) => {
            const nextPacks = stPacks.map((p) =>
              p.id === kgStudioPack.id ? updater(p) : p,
            );
            persistStPacks(nextPacks, activeStPackId, { silent: true });
          }}
          onNotify={onNotify}
        />
      )}
    </section>
  );
}
