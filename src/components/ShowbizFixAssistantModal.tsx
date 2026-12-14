import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bot,
  CheckCircle2,
  ClipboardList,
  DatabaseZap,
  FilterX,
  Globe2,
  MessageSquareText,
  Newspaper,
  RefreshCw,
  RotateCcw,
  SearchCheck,
  Send,
  ShieldCheck,
  Sliders,
  Sparkles,
  Trash2,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import type {
  ArkState,
  ShowbizContractPartnerTier,
  ShowbizContractPartnerType,
  ShowbizContractStatus,
  ShowbizFixChatMessage,
  ShowbizMusicChartEntry,
  ShowbizNewsArticle,
  ShowbizPhoneContact,
  ShowbizPhoneState,
  ShowbizRegionId,
} from '../types/ark';
import {
  callAiJsonOrTextDetailed,
  DEFAULT_PROXY_MODEL,
  stripStoryPlanningAndMeta,
} from '../utils/api';
import { normalizeCharacterKey } from '../utils/characterUtils';
import {
  formatCompactCountDot,
  formatUsdStandard,
} from '../utils/currencyFormat';
import {
  buildManagerAvailabilityReport,
  createCustomShowbizContract,
  getContractStatusLabel,
} from '../utils/showbizContracts';
import {
  computeShowbizStudioMetrics,
  ensureShowbizEconomyState,
  refreshShowbizChartsAndMarket,
  renameShowbizStudio,
  syncCharacterAssetsIntoEconomy,
  toggleStudioEquipmentEquipped,
  updateShowbizStudioWavFile,
} from '../utils/showbizEconomy';
import {
  evaluateMainShowbizFame,
  mergePreservedMcCommentsIntoTrendingVideos,
  refreshShowbizNewsWithAi,
  refreshShowbizTrendingWithAi,
  syncYoutubeSubLeaderboard,
} from '../utils/showbizMediaEngine';
import {
  addEntriesToBlockedShowbizNames,
  buildBlockedShowbizKeySet,
  buildShowbizPhoneEffectiveState,
  buildShowbizProtectedMainKeys,
  buildShowbizWorkTitleKeys,
  cleanJunkShowbizContacts,
  cleanJunkShowbizPosts,
  getShowbizMcProfile,
  isBlockedShowbizContact,
  parseShowbizJsonSafe,
  remapShowbizPhoneContactIds,
  resolveShowbizPhoneRuntimeSummary,
  syncShowbizContactsFromCurrentSave,
} from '../utils/showbizPhone';
import {
  buildRegionSpotifyCharts,
  getShowbizRegionMeta,
  isForeignCreatorForRegion,
  resolveShowbizRegion,
  runShowbizDiagnostics,
  SHOWBIZ_REGION_OPTIONS,
  STARTING_FAME_PRESETS,
  type ShowbizDiagnosticItem,
} from '../utils/showbizRegionEngine';
import {
  createAssistantUndoSnapshot,
  restoreAssistantUndoSnapshot,
  syncShowbizEcosystemFull,
} from '../utils/showbizSyncEngine';
import { normalizeShowbizPhoneState } from '../utils/storage';
import { CurrencyInput } from './CurrencyInput';

interface ShowbizFixAssistantModalProps {
  open: boolean;
  onClose: () => void;
  state: ArkState;
  phone: ShowbizPhoneState;
  onUpdatePhone: (
    updater: (prev: ShowbizPhoneState) => ShowbizPhoneState,
  ) => void;
  onApplyRootState?: (
    updater: (prev: ArkState) => ArkState,
    reason?: string,
  ) => void;
  onShowBanner?: (text: string, type?: 'info' | 'err') => void;
}

type AssistantOperationMode = 'diagnose' | 'apply';

type QuickMaintenanceId =
  | 'resync_charts_100'
  | 'filter_foreign_artists'
  | 'reset_world_news'
  | 'fix_skewed_data';

type FixActionId = ShowbizDiagnosticItem['id'] | QuickMaintenanceId | 'all';

type StructuredFixAction =
  | { type: 'DELETE_CONTACTS'; names: string[] }
  | { type: 'ADD_TO_BLOCKLIST'; names: string[] }
  | { type: 'CLEAN_NON_ARTISTS' }
  | { type: 'SYNC_ACTIVE_ARTISTS' }
  | { type: 'SYNC_BILLBOARD_ECOSYSTEM'; refreshCharts?: boolean }
  | {
      type: 'SET_CREATOR_STATS';
      instaFollowers?: number;
      youtubeSubscribers?: number;
      spotifyMonthlyListeners?: number;
    }
  | {
      type: 'SET_FINANCE';
      personalBalanceUsd?: number;
      companyBalanceUsd?: number;
      deltaPersonalUsd?: number;
      note?: string;
      repairPurchaseSigns?: boolean;
    }
  | {
      type: 'UPDATE_RELEASE';
      titleQuery: string;
      billboardRank?: number;
      spotifyStreams?: number;
      viewsCount?: number;
      royaltyEarnedUsd?: number;
      lyrics?: string;
      audioQualityScore?: number;
      autoSyncEcosystem?: boolean;
    }
  | {
      type: 'UPDATE_CONTRACT';
      partnerQuery: string;
      status?: ShowbizContractStatus;
      totalValueUsd?: number;
      progressPct?: number;
    }
  | {
      type: 'ADD_CONTRACT_OFFER';
      partnerName: string;
      partnerType?: ShowbizContractPartnerType;
      partnerTier?: ShowbizContractPartnerTier;
      roleTitle: string;
      totalValueUsd: number;
      termsSummary?: string;
      signImmediately?: boolean;
    }
  | { type: 'REFRESH_MANAGER_REPORT' }
  | {
      type: 'UPDATE_STUDIO';
      studioName?: string;
      equipAllOwned?: boolean;
      toggleGearQuery?: string;
      wavTitleQuery?: string;
      lyrics?: string;
      mixStatus?: 'raw' | 'mixed';
      masterStatus?: 'unmastered' | 'mastered';
      arrangementStatus?: 'draft' | 'arranged';
      audioQualityScore?: number;
    }
  | {
      type: 'PATCH_NEWS_SOCIAL';
      addNewsHeadline?: string;
      addNewsBody?: string;
      addNewsOutlet?: string;
      deleteNewsQuery?: string;
      deletePostQuery?: string;
    }
  | {
      type: 'UPSERT_NPC_CONTACT';
      name: string;
      role?: string;
      handle?: string;
      followers?: number;
    };

interface ApplyFixResult {
  region: ShowbizRegionId;
  regionLabel: string;
  summaryLabel: string;
  executedActions: FixActionId[];
  executedStructuredActions: StructuredFixAction['type'][];
  diffs: string[];
  managerReportText?: string;
  snapshotCreated: boolean;
  contactsBefore: number;
  contactsAfter: number;
  deletedContactNames: string[];
  addedBlockedNames: string[];
  cleanedNonArtistsCount: number;
  syncedAddedArtistsCount: number;
  removedContacts: number;
  removedPosts: number;
  youtubeCount: number;
  billboardCount: number;
  regionalCount: number;
  spotifyGlobalCount: number;
  spotifyRegionalCount: number;
  spotifyViralCount: number;
  newsCount: number;
  personalBalanceUsd: number;
  resolvedWarnings: ShowbizDiagnosticItem[];
  remainingIssues: ShowbizDiagnosticItem[];
}

interface AiFixPlanPayload {
  mode?: 'repair' | 'diagnose_only' | 'out_of_scope' | string;
  actions?: string[];
  structuredActions?: Array<Record<string, unknown>>;
  targetRegion?: string | null;
  identified?: string;
  reply?: string;
  nextStep?: string;
}

const VALID_FIX_ACTION_SET = new Set<FixActionId>([
  'all',
  'resync_charts_100',
  'filter_foreign_artists',
  'reset_world_news',
  'fix_skewed_data',
  'region_mismatch',
  'chart_privilege_or_size',
  'spotify_missing',
  'currency_assets',
  'junk_data',
  'news_balance',
]);

const VALID_REGION_SET = new Set<ShowbizRegionId>(
  SHOWBIZ_REGION_OPTIONS.map((o) => o.id),
);

const VALID_CONTRACT_STATUS_SET = new Set<ShowbizContractStatus>([
  'offer',
  'negotiating',
  'active',
  'completed',
  'declined',
  'cancelled',
]);

const FIX_CHAT_QUICK_PROMPTS = [
  'Đồng bộ Billboard, Spotify, YouTube, Báo chí & Doanh thu 1 lượt',
  'Cập nhật & xuất báo cáo lịch trống gửi Quản lý',
  'Lắp hết thiết bị đã mua vào Phòng thu Studio & sửa sao kê mua đồ',
  'Lọc sạch tên rác & đồ vật trong danh bạ',
  'Sửa hết các cảnh báo chấm than vàng giúp mình',
  'Hoàn tác lần sửa gần nhất của trợ lý',
];

function buildWelcomeFixMessage(
  regionShort: string,
  issueCount: number,
  contactsCount: number,
  blockedCount: number,
): ShowbizFixChatMessage {
  return {
    id: 'fix_welcome',
    role: 'assistant',
    text:
      issueCount > 0
        ? `Xin chào! Trợ lý có 2 chế độ: Chẩn đoán (phân tích, đề xuất) và Can thiệp trực tiếp (sửa thẳng vào state/save: Showbiz, Billboard, Spotify/YouTube, Ngân hàng/Royalty, MXH, Báo chí, NPC, Hợp đồng, Báo cáo Quản lý, Phòng thu Studio & Lyric — luôn tạo snapshot Hoàn tác kèm báo cáo Cũ → Mới). Hiện bối cảnh ${regionShort} có ${contactsCount} liên hệ, ${blockedCount} tên chặn, ${issueCount} cảnh báo.`
        : `Xin chào! Bối cảnh ${regionShort} đang ổn định (${contactsCount} liên hệ, ${blockedCount} tên chặn, 0 cảnh báo). Ở chế độ Can thiệp trực tiếp, bạn có thể ra lệnh chỉnh số liệu Showbiz, đồng bộ Billboard → Doanh thu, cập nhật hợp đồng/báo cáo quản lý, sửa phòng thu/lyric hoặc nhắn "Hoàn tác" bất cứ lúc nào.`,
    badges: [
      regionShort,
      `${contactsCount} liên hệ`,
      `${issueCount} cảnh báo`,
    ],
    createdAt: Date.now(),
  };
}

function toSafeFiniteNumber(val: unknown): number | undefined {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string' && val.trim()) {
    const cleaned = val.replace(/[$,\s]/g, '');
    const parsed = Number(cleaned);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

function parseStructuredActionsFromPayload(
  rawList: AiFixPlanPayload['structuredActions'],
): StructuredFixAction[] {
  if (!Array.isArray(rawList)) return [];
  const out: StructuredFixAction[] = [];
  for (const item of rawList) {
    if (!item || typeof item !== 'object') continue;
    const kind = String(item.type || '').trim().toUpperCase();
    const rawNames = Array.isArray(item.names)
      ? item.names
          .map((n) => String(n || '').trim())
          .filter((n) => n.length >= 2)
          .slice(0, 40)
      : [];
    if (kind === 'DELETE_CONTACTS' && rawNames.length > 0) {
      out.push({ type: 'DELETE_CONTACTS', names: rawNames });
    } else if (kind === 'ADD_TO_BLOCKLIST' && rawNames.length > 0) {
      out.push({ type: 'ADD_TO_BLOCKLIST', names: rawNames });
    } else if (kind === 'CLEAN_NON_ARTISTS') {
      out.push({ type: 'CLEAN_NON_ARTISTS' });
    } else if (kind === 'SYNC_ACTIVE_ARTISTS') {
      out.push({ type: 'SYNC_ACTIVE_ARTISTS' });
    } else if (kind === 'SYNC_BILLBOARD_ECOSYSTEM') {
      out.push({
        type: 'SYNC_BILLBOARD_ECOSYSTEM',
        refreshCharts: Boolean(item.refreshCharts),
      });
    } else if (kind === 'SET_CREATOR_STATS') {
      const instaFollowers = toSafeFiniteNumber(item.instaFollowers);
      const youtubeSubscribers = toSafeFiniteNumber(item.youtubeSubscribers);
      const spotifyMonthlyListeners = toSafeFiniteNumber(
        item.spotifyMonthlyListeners,
      );
      if (
        instaFollowers !== undefined ||
        youtubeSubscribers !== undefined ||
        spotifyMonthlyListeners !== undefined
      ) {
        out.push({
          type: 'SET_CREATOR_STATS',
          instaFollowers,
          youtubeSubscribers,
          spotifyMonthlyListeners,
        });
      }
    } else if (kind === 'SET_FINANCE') {
      const personalBalanceUsd = toSafeFiniteNumber(item.personalBalanceUsd);
      const companyBalanceUsd = toSafeFiniteNumber(item.companyBalanceUsd);
      const deltaPersonalUsd = toSafeFiniteNumber(item.deltaPersonalUsd);
      const repairPurchaseSigns = Boolean(item.repairPurchaseSigns);
      if (
        personalBalanceUsd !== undefined ||
        companyBalanceUsd !== undefined ||
        deltaPersonalUsd !== undefined ||
        repairPurchaseSigns
      ) {
        out.push({
          type: 'SET_FINANCE',
          personalBalanceUsd,
          companyBalanceUsd,
          deltaPersonalUsd,
          note: typeof item.note === 'string' ? item.note.trim().slice(0, 140) : undefined,
          repairPurchaseSigns,
        });
      }
    } else if (kind === 'UPDATE_RELEASE') {
      const titleQuery = String(item.titleQuery || item.title || '').trim();
      if (titleQuery) {
        out.push({
          type: 'UPDATE_RELEASE',
          titleQuery,
          billboardRank: toSafeFiniteNumber(item.billboardRank),
          spotifyStreams: toSafeFiniteNumber(item.spotifyStreams),
          viewsCount: toSafeFiniteNumber(item.viewsCount),
          royaltyEarnedUsd: toSafeFiniteNumber(item.royaltyEarnedUsd),
          lyrics: typeof item.lyrics === 'string' ? item.lyrics : undefined,
          audioQualityScore: toSafeFiniteNumber(item.audioQualityScore),
          autoSyncEcosystem:
            item.autoSyncEcosystem === undefined
              ? true
              : Boolean(item.autoSyncEcosystem),
        });
      }
    } else if (kind === 'UPDATE_CONTRACT') {
      const partnerQuery = String(
        item.partnerQuery || item.partnerName || item.title || '',
      ).trim();
      const rawStatus = String(item.status || '').trim().toLowerCase() as ShowbizContractStatus;
      const status = VALID_CONTRACT_STATUS_SET.has(rawStatus)
        ? rawStatus
        : undefined;
      const totalValueUsd = toSafeFiniteNumber(item.totalValueUsd);
      const progressPct = toSafeFiniteNumber(item.progressPct);
      if (
        partnerQuery &&
        (status || totalValueUsd !== undefined || progressPct !== undefined)
      ) {
        out.push({
          type: 'UPDATE_CONTRACT',
          partnerQuery,
          status,
          totalValueUsd,
          progressPct,
        });
      }
    } else if (kind === 'ADD_CONTRACT_OFFER') {
      const partnerName = String(item.partnerName || '').trim();
      const roleTitle = String(item.roleTitle || 'Hợp tác âm nhạc / Đại diện').trim();
      const totalValueUsd = toSafeFiniteNumber(item.totalValueUsd) ?? 35_000;
      if (partnerName) {
        out.push({
          type: 'ADD_CONTRACT_OFFER',
          partnerName,
          partnerType: (item.partnerType as ShowbizContractPartnerType) || 'artist_collab',
          partnerTier: (item.partnerTier as ShowbizContractPartnerTier) || 'mid_tier',
          roleTitle,
          totalValueUsd,
          termsSummary:
            typeof item.termsSummary === 'string' ? item.termsSummary : undefined,
          signImmediately: Boolean(item.signImmediately),
        });
      }
    } else if (kind === 'REFRESH_MANAGER_REPORT') {
      out.push({ type: 'REFRESH_MANAGER_REPORT' });
    } else if (kind === 'UPDATE_STUDIO') {
      out.push({
        type: 'UPDATE_STUDIO',
        studioName:
          typeof item.studioName === 'string' ? item.studioName.trim() : undefined,
        equipAllOwned: Boolean(item.equipAllOwned),
        toggleGearQuery:
          typeof item.toggleGearQuery === 'string'
            ? item.toggleGearQuery.trim()
            : undefined,
        wavTitleQuery:
          typeof item.wavTitleQuery === 'string'
            ? item.wavTitleQuery.trim()
            : undefined,
        lyrics: typeof item.lyrics === 'string' ? item.lyrics : undefined,
        mixStatus:
          item.mixStatus === 'raw' || item.mixStatus === 'mixed'
            ? item.mixStatus
            : undefined,
        masterStatus:
          item.masterStatus === 'unmastered' || item.masterStatus === 'mastered'
            ? item.masterStatus
            : undefined,
        arrangementStatus:
          item.arrangementStatus === 'draft' ||
          item.arrangementStatus === 'arranged'
            ? item.arrangementStatus
            : item.arrangementStatus === 'full_production'
              ? 'arranged'
              : undefined,
        audioQualityScore: toSafeFiniteNumber(item.audioQualityScore),
      });
    } else if (kind === 'PATCH_NEWS_SOCIAL') {
      out.push({
        type: 'PATCH_NEWS_SOCIAL',
        addNewsHeadline:
          typeof item.addNewsHeadline === 'string'
            ? item.addNewsHeadline.trim()
            : undefined,
        addNewsBody:
          typeof item.addNewsBody === 'string' ? item.addNewsBody.trim() : undefined,
        addNewsOutlet:
          typeof item.addNewsOutlet === 'string'
            ? item.addNewsOutlet.trim()
            : undefined,
        deleteNewsQuery:
          typeof item.deleteNewsQuery === 'string'
            ? item.deleteNewsQuery.trim()
            : undefined,
        deletePostQuery:
          typeof item.deletePostQuery === 'string'
            ? item.deletePostQuery.trim()
            : undefined,
      });
    } else if (kind === 'UPSERT_NPC_CONTACT') {
      const name = String(item.name || '').trim();
      if (name.length >= 2) {
        out.push({
          type: 'UPSERT_NPC_CONTACT',
          name,
          role: typeof item.role === 'string' ? item.role.trim() : undefined,
          handle: typeof item.handle === 'string' ? item.handle.trim() : undefined,
          followers: toSafeFiniteNumber(item.followers),
        });
      }
    }
  }
  return out;
}

function matchContactByTargetName(
  contact: ShowbizPhoneContact,
  targetName: string,
): boolean {
  const cleanTarget = String(targetName || '').trim();
  if (!cleanTarget) return false;
  const tLower = cleanTarget.toLowerCase();
  const cNameLower = (contact.name || '').trim().toLowerCase();
  const cHandleLower = (contact.handle || '').trim().toLowerCase();
  if (cNameLower === tLower || cHandleLower === tLower) return true;
  const tKey = normalizeCharacterKey(cleanTarget.replace(/^@+/, ''));
  const cKey = normalizeCharacterKey(contact.name || '');
  const hKey = normalizeCharacterKey((contact.handle || '').replace(/^@+/, ''));
  if (tKey && (cKey === tKey || hKey === tKey)) return true;
  if (tKey.length >= 3 && (cKey.includes(tKey) || tKey.includes(cKey) && cKey.length >= 3)) {
    return true;
  }
  return false;
}

function extractExplicitNamesFromCommand(
  text: string,
  existingContacts: ShowbizPhoneContact[],
): string[] {
  const found: string[] = [];
  const seen = new Set<string>();
  const pushName = (val: string) => {
    const clean = val.trim().replace(/^["'“”‘’`]+|["'“”‘’`]+$/g, '').trim();
    if (!clean || clean.length < 2 || clean.length > 60) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    found.push(clean);
  };

  const lowerText = text.toLowerCase();
  const normText = normalizeCharacterKey(text);
  // 1. Khớp trực tiếp tên/handle đang tồn tại trong danh bạ
  for (const c of existingContacts) {
    const cn = (c.name || '').trim();
    const ch = (c.handle || '').trim();
    const cnNorm = normalizeCharacterKey(cn);
    if (cn.length >= 2 && (lowerText.includes(cn.toLowerCase()) || (cnNorm.length >= 3 && normText.includes(cnNorm)))) {
      pushName(cn);
      continue;
    }
    if (ch.length >= 3 && lowerText.includes(ch.toLowerCase())) {
      pushName(cn || ch);
    }
  }

  // 2. Bắt chuỗi trong dấu ngoặc kép "..." hoặc '...'
  const quoteRe = /["“”'‘’]([^"“”'‘’]{2,56})["“”'‘’]/g;
  let qm: RegExpExecArray | null;
  while ((qm = quoteRe.exec(text)) !== null) {
    pushName(qm[1] || '');
  }

  // 3. Nếu chưa khớp, thử tách cụm sau động từ xóa/chặn (VD: "xóa Lexus LX, Wav LAB khỏi danh bạ")
  if (found.length === 0) {
    const cmdMatch = text.match(
      /(?:xóa|xoá|gỡ|bỏ|chặn|block|delete|remove)\s+(?:liên\s+hệ\s+|tên\s+)?(.+?)(?:\s+(?:khỏi|ra\s+khỏi|trong|giúp|dùm|nhé|nha|đi)|$)/i,
    );
    if (cmdMatch?.[1]) {
      const segs = cmdMatch[1]
        .split(/[,;/\n]+|\s+(?:và|với|&)\s+/i)
        .map((s) => s.trim())
        .filter((s) => s.length >= 2 && !/^(tên\s+rác|đồ\s+vật|rác|hết|tất\s+cả|toàn\s+bộ|danh\s+bạ|nghệ\s+sĩ\s+ngoại\s+lai)$/i.test(s));
      for (const s of segs) pushName(s);
    }
  }

  return found;
}

function resolveFixAssistantSecondaryRuntime(state: ArkState): {
  effectiveState: ArkState;
  model: string;
  isReady: boolean;
} {
  const effectiveState = buildShowbizPhoneEffectiveState(state);
  const runtime = resolveShowbizPhoneRuntimeSummary(state.config);
  const cfg = state.config;
  const flashOrSecondaryModel = (
    cfg?.showbizPhoneConfig?.model ||
    cfg?.taskModels?.showbizPhone ||
    cfg?.taskModels?.utility ||
    cfg?.taskModels?.suggestions ||
    runtime.effectiveModel ||
    cfg?.model ||
    DEFAULT_PROXY_MODEL
  ).trim();
  const isReady = Boolean(effectiveState.config.proxyUrl?.trim());
  return {
    effectiveState: {
      ...effectiveState,
      config: {
        ...effectiveState.config,
        model: flashOrSecondaryModel,
        taskModels: {
          ...(effectiveState.config.taskModels || {}),
          showbizPhone: flashOrSecondaryModel,
        },
      },
    },
    model: flashOrSecondaryModel,
    isReady,
  };
}

function stripModelThinking(raw: string): string {
  return String(raw || '')
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/<thought>[\s\S]*?<\/thought>/gi, '')
    .trim();
}

function detectExplicitRegionSwitch(raw: string): ShowbizRegionId | null {
  const s = raw.toLowerCase();
  const wantsSwitch =
    /(chuyển|đổi|đặt|set|sang|về vùng|về khu vực|dùng vùng|bối cảnh)/i.test(s);
  if (!wantsSwitch) return null;
  if (/(hàn quốc|han quoc|k-?pop|seoul|melon)/i.test(s)) return 'kpop_korea';
  if (/(việt nam|viet nam|v-?pop|hà nội|sài gòn|tp\.?hcm)/i.test(s))
    return 'vpop_vietnam';
  if (/(nhật bản|nhat ban|j-?pop|tokyo|oricon)/i.test(s)) return 'jpop_japan';
  if (/(bờ đông|east coast|new york|nyc|atlanta)/i.test(s))
    return 'us_east_global';
  if (/(bờ tây|west coast|los angeles|california|\bla\b|hollywood)/i.test(s))
    return 'us_west_global';
  if (/(anh quốc|uk|london|châu âu|europe)/i.test(s)) return 'uk_europe';
  if (/(quốc tế|global|toàn cầu|us-global)/i.test(s))
    return 'global_international';
  return null;
}

function parseCompactAmountToken(raw: string): number | undefined {
  const m = raw.trim().match(/^(\d+(?:[.,]\d+)?)\s*([kmb]|triệu|trieu|nghìn|nghin|tỷ|ty)?$/i);
  if (!m) return undefined;
  const num = Number(m[1].replace(/,/g, '.'));
  if (!Number.isFinite(num)) return undefined;
  const unit = (m[2] || '').toLowerCase();
  if (unit === 'k' || unit === 'nghìn' || unit === 'nghin') return Math.round(num * 1_000);
  if (unit === 'm' || unit === 'triệu' || unit === 'trieu') return Math.round(num * 1_000_000);
  if (unit === 'b' || unit === 'tỷ' || unit === 'ty') return Math.round(num * 1_000_000_000);
  return Math.round(num);
}

function inferFixActionsFromUserText(
  text: string,
  liveDiags: ShowbizDiagnosticItem[],
  existingContacts: ShowbizPhoneContact[],
): {
  actions: FixActionId[];
  structuredActions: StructuredFixAction[];
  labels: string[];
  explicitRegion: ShowbizRegionId | null;
  isStatusOnly: boolean;
  isUndoRequest: boolean;
  forceDirectApply: boolean;
  wantsRepair: boolean;
  mentionsMelon: boolean;
} {
  const lower = text.toLowerCase();
  const explicitRegion = detectExplicitRegionSwitch(text);
  const isUndoRequest =
    /(hoàn\s+tác|undo|quay\s+lại\s+lần\s+sửa|khôi\s+phục\s+trước\s+khi\s+sửa|hủy\s+lần\s+sửa)/i.test(
      lower,
    );
  const forceDirectApply =
    /(áp\s+dụng\s+trực\s+tiếp|can\s+thiệp\s+trực\s+tiếp|sửa\s+ngay|sửa\s+thẳng|chỉnh\s+trực\s+tiếp|thực\s+thi\s+ngay)/i.test(
      lower,
    );
  const mentionsBillboardSync =
    /(billboard|royalty|bản\s+quyền|991|kẹt\s+doanh\s+thu|đồng\s+bộ\s+1\s+lượt|đồng\s+bộ\s+showbiz|lọt\s+top\s+100|thăng\s+hạng)/i.test(
      lower,
    );
  const mentionsManagerReport =
    /(báo\s+lại\s+quản\s+lý|báo\s+cáo\s+quản\s+lý|lịch\s+trống|báo\s+lịch|tổng\s+hợp\s+hợp\s+đồng)/i.test(
      lower,
    );
  const mentionsStudioRepair =
    /(phòng\s+thu|studio|lắp\s+thiết\s+bị|lắp\s+mic|cộng\s+ngược\s+tiền|sao\s+kê\s+mua\s+đồ|mua\s+đồ\s+studio)/i.test(
      lower,
    );
  const mentionsYellowWarn =
    /(chấm than|cảnh báo|vàng|chưa đủ 100|0\/100|20\/100|30\/100|thiếu vị trí|bù đủ|lấp đủ|sửa hết|fix hết|xử lý hết|toàn bộ|tất cả)/i.test(
      lower,
    );
  const mentionsCurrency =
    /(tiền|dấu chấm|dấu phẩy|số dư|nan|tài sản|garage|bđs|bất động sản|ngân hàng|catalog|lệch số|định dạng tiền)/i.test(
      lower,
    );
  const mentionsForeign =
    /(ngoại lai|lạc vùng|nghệ sĩ việt|lạc hệ|nhiễu)/i.test(lower);
  const mentionsCleanJunkContacts =
    /(lọc\s+sạch|lọc\s+tên\s+rác|tên\s+rác|đồ\s+vật|tên\s+xe|không\s+phải\s+người|dọn\s+danh\s+bạ|dọn\s+rác|rác\s+trong\s+danh\s+bạ|tên\s+lạ)/i.test(
      lower,
    );
  const mentionsSyncArtists =
    /(đồng\s+bộ\s+lại\s+(?:danh\s+bạ|nghệ\s+sĩ|npc)|đồng\s+bộ\s+nghệ\s+sĩ|sync\s+nghệ\s+sĩ|cập\s+nhật\s+nghệ\s+sĩ\s+từ\s+truyện|quét\s+lại\s+nghệ\s+sĩ)/i.test(
      lower,
    );
  const mentionsDeleteContactVerb =
    /(xóa|xoá|gỡ|bỏ|delete|remove)/i.test(lower) &&
    !/(lịch\s+sử\s+chat|bài\s+báo|tin\s+tức|bài\s+đăng|hợp\s+đồng)/i.test(lower);
  const mentionsBlockVerb =
    /(chặn|block|cấm\s+thêm\s+lại|không\s+cho\s+hiện\s+lại)/i.test(lower);
  const mentionsMelon = /(melon|k-?pop|hàn quốc|han quoc)/i.test(lower);
  const mentionsSpotify = /(spotify|viral 50|global 100|0\/100)/i.test(lower);
  const mentionsCharts =
    /(bxh|chart|top 100|top 50|melon|billboard|spotify|youtube|nhét main|ưu tiên|hạng ảo|triệu sub|sub|bảng xếp hạng|thiếu bài|lệch vùng|chưa đủ 100|20\/100|30\/100)/i.test(
      lower,
    );
  const mentionsNews =
    /(tin tức|báo chí|trending|xoay quanh main|thế giới|news|video hot)/i.test(
      lower,
    );
  const explicitFixVerb =
    /(sửa|fix|vá|khởi tạo|bù đủ|lấp đủ|đồng bộ|làm sạch|lọc|dọn|xóa|xoá|chặn|block|tái thiết lập|reset|chỉnh|đặt|set|cập nhật|xử lý|ký|hủy|từ chối|lắp|xuất\s+báo\s+cáo|áp\s+dụng)/i.test(
      lower,
    );
  const asksExplainOnly =
    /(giải thích|tại sao|vì sao|là gì|xem lại trạng thái|kiểm tra|chẩn đoán|ổn chưa|còn lỗi gì)/i.test(
      lower,
    ) && !explicitFixVerb && !forceDirectApply;

  const structuredActions: StructuredFixAction[] = [];
  const actions: FixActionId[] = [];
  const labels: string[] = [];

  if (mentionsBillboardSync) {
    structuredActions.push({
      type: 'SYNC_BILLBOARD_ECOSYSTEM',
      refreshCharts: true,
    });
    labels.push(
      'Đồng bộ toàn hệ sinh thái Billboard → Distro, Spotify, YouTube, Báo chí, MXH & Ngân hàng',
    );
  }

  if (mentionsManagerReport) {
    structuredActions.push({ type: 'REFRESH_MANAGER_REPORT' });
    labels.push('Cập nhật & xuất báo cáo lịch trống gửi Quản lý từ state');
  }

  if (mentionsStudioRepair) {
    const wantsEquipAll = /(lắp\s+hết|lắp\s+toàn\s+bộ|trang\s+bị\s+hết|lắp\s+thiết\s+bị|lắp\s+mic)/i.test(lower);
    const wantsTxRepair = /(cộng\s+ngược|sao\s+kê|mua\s+đồ|tiền)/i.test(lower);
    if (wantsEquipAll) {
      structuredActions.push({ type: 'UPDATE_STUDIO', equipAllOwned: true });
      labels.push('Lắp toàn bộ thiết bị đã sở hữu vào Phòng thu Studio');
    }
    if (wantsTxRepair) {
      structuredActions.push({ type: 'SET_FINANCE', repairPurchaseSigns: true });
      labels.push('Sửa dấu giao dịch mua đồ Studio/BĐS/Xe bị ghi dương');
    }
  }

  // Bắt lệnh đặt số dư cá nhân trực tiếp (VD: "đặt số dư cá nhân 500000" hoặc "set tiền mặt 250k")
  const balMatch = text.match(
    /(?:đặt|chỉnh|set|sửa)\s+(?:số\s+dư(?:\s+cá\s+nhân)?|tiền\s+mặt|tk\s+cá\s+nhân|ngân\s+hàng)\s*(?:thành|=|về|là)?\s*\$?([\d.,]+\s*(?:[kmb]|triệu|trieu|nghìn|nghin|tỷ|ty)?)/i,
  );
  if (balMatch?.[1]) {
    const amt = parseCompactAmountToken(balMatch[1]);
    if (amt !== undefined && amt >= 0) {
      structuredActions.push({
        type: 'SET_FINANCE',
        personalBalanceUsd: amt,
        note: 'Điều chỉnh trực tiếp bởi Trợ lý sửa lỗi',
      });
      labels.push(`Đặt số dư cá nhân thành ${formatUsdStandard(amt)}`);
    }
  }

  // Bắt lệnh cập nhật trạng thái hợp đồng trực tiếp (VD: "ký hợp đồng Nike", "từ chối hợp đồng Dior", "hủy hợp đồng Gucci")
  const contractCmd = text.match(
    /(ký|chấp\s+nhận|kích\s+hoạt|từ\s+chối|hủy|huỷ|hoàn\s+thành)\s+(?:hợp\s+đồng|lời\s+mời|kèo)\s+["“”']?([^"“”'\n,.]{2,48})["“”']?/i,
  );
  if (contractCmd?.[1] && contractCmd?.[2]) {
    const verb = contractCmd[1].toLowerCase();
    const targetPartner = contractCmd[2].trim();
    const nextStatus: ShowbizContractStatus = /(từ\s+chối)/i.test(verb)
      ? 'declined'
      : /(hủy|huỷ)/i.test(verb)
        ? 'cancelled'
        : /(hoàn\s+thành)/i.test(verb)
          ? 'completed'
          : 'active';
    structuredActions.push({
      type: 'UPDATE_CONTRACT',
      partnerQuery: targetPartner,
      status: nextStatus,
    });
    labels.push(
      `Cập nhật hợp đồng "${targetPartner}" → ${getContractStatusLabel(nextStatus)}`,
    );
  }

  if (mentionsDeleteContactVerb || mentionsBlockVerb) {
    const targetNames = extractExplicitNamesFromCommand(text, existingContacts);
    if (targetNames.length > 0) {
      if (mentionsDeleteContactVerb) {
        structuredActions.push({ type: 'DELETE_CONTACTS', names: targetNames });
        labels.push(`Xóa & chặn khỏi danh bạ: ${targetNames.join(', ')}`);
      } else {
        structuredActions.push({ type: 'ADD_TO_BLOCKLIST', names: targetNames });
        labels.push(`Thêm vào danh sách chặn: ${targetNames.join(', ')}`);
      }
    }
  }
  if (mentionsCleanJunkContacts) {
    structuredActions.push({ type: 'CLEAN_NON_ARTISTS' });
    labels.push('Lọc sạch tên rác / đồ vật / xe / thực thể không phải nghệ sĩ');
  }
  if (mentionsSyncArtists) {
    structuredActions.push({ type: 'SYNC_ACTIVE_ARTISTS' });
    labels.push('Đồng bộ lại nghệ sĩ & nhân vật Showbiz thật từ truyện');
  }

  const isStatusOnly =
    asksExplainOnly &&
    structuredActions.length === 0 &&
    !explicitRegion &&
    !mentionsYellowWarn &&
    !mentionsCurrency &&
    !mentionsForeign &&
    !mentionsCharts &&
    !mentionsNews;

  if (explicitRegion) {
    labels.push(
      `Đổi khu vực mặc định sang ${getShowbizRegionMeta(explicitRegion).shortLabel}`,
    );
    actions.push('all');
  }
  if (mentionsYellowWarn) {
    const activeWarnIds = liveDiags
      .filter((d) => d.severity !== 'ok')
      .map((d) => d.id);
    labels.push(
      activeWarnIds.length > 0
        ? `Xử lý ${activeWarnIds.length} cảnh báo chấm than vàng/đỏ đang hiển thị`
        : 'Đồng bộ lại toàn bộ dữ liệu & BXH 1–100',
    );
    actions.push(activeWarnIds.length > 0 ? 'all' : 'resync_charts_100');
    actions.push('resync_charts_100', 'spotify_missing');
  }
  if (mentionsCharts && !mentionsBillboardSync) {
    labels.push(
      mentionsMelon
        ? 'BXH 1–100 & nguồn chart Melon · Hàn Quốc / chống ưu tiên Main'
        : 'BXH 1–100 (YouTube / Billboard / Khu vực / Spotify) & chống nhét Main',
    );
    actions.push('resync_charts_100', 'spotify_missing');
  }
  if (mentionsSpotify) {
    actions.push('spotify_missing');
  }
  if (mentionsForeign) {
    labels.push('Nghệ sĩ / kênh / bài đăng ngoại lai lệch khu vực');
    actions.push('filter_foreign_artists');
  }
  if (mentionsCurrency && !balMatch) {
    labels.push('Định dạng tiền tệ, số dư âm/NaN & đồng bộ tài sản cá nhân');
    actions.push('fix_skewed_data');
  }
  if (mentionsNews && !mentionsBillboardSync) {
    labels.push('Tin tức Showbiz & Trending quá xoay quanh Main');
    actions.push('reset_world_news');
  }

  const wantsRepair =
    !isStatusOnly &&
    (forceDirectApply ||
      explicitFixVerb ||
      actions.length > 0 ||
      structuredActions.length > 0);

  return {
    actions: Array.from(new Set(actions)),
    structuredActions,
    labels,
    explicitRegion,
    isStatusOnly,
    isUndoRequest,
    forceDirectApply,
    wantsRepair,
    mentionsMelon,
  };
}

export const ShowbizFixAssistantModal: React.FC<ShowbizFixAssistantModalProps> =
  React.memo(({ open, onClose, state, phone, onUpdatePhone, onApplyRootState, onShowBanner }) => {
    const [tab, setTab] = useState<'diagnostics' | 'calibrate'>('diagnostics');
    const [assistantMode, setAssistantMode] =
      useState<AssistantOperationMode>('apply');
    const [busyAction, setBusyAction] = useState<string | null>(null);
    const [chatInput, setChatInput] = useState('');
    const [chatBusy, setChatBusy] = useState(false);
    const chatScrollRef = useRef<HTMLDivElement | null>(null);

    const activeRegion = useMemo(
      () => (open ? resolveShowbizRegion(state, phone) : phone.activeRegion || 'us_west_global'),
      [open, state, phone],
    );
    const fame = useMemo(
      () =>
        open
          ? evaluateMainShowbizFame(state, phone)
          : {
              tierId: 'rookie' as const,
              tierLabel: 'Rookie',
              instaFollowers: phone.creatorStats?.instaFollowers || 0,
              youtubeSubscribers: phone.creatorStats?.youtubeSubscribers || 0,
              spotifyMonthlyListeners: phone.creatorStats?.spotifyMonthlyListeners || 0,
              initialViewsRange: [500, 2000] as [number, number],
              refreshViewsRange: [200, 1200] as [number, number],
              likeRate: 0.08,
              shareRate: 0.02,
              canEnterTopTrending: false,
              maxMainTrendingRank: 99,
              canEnterYoutubeTop100: false,
              canEnterBillboardTop100: false,
              regionLabel: '',
              reasons: [] as string[],
            },
      [open, state, phone],
    );
    const diagnostics = useMemo(
      () => (open ? runShowbizDiagnostics(state, phone) : []),
      [open, state, phone],
    );

    const [selectedRegion, setSelectedRegion] =
      useState<ShowbizRegionId>(activeRegion);
    const [instaDraft, setInstaDraft] = useState<number>(fame.instaFollowers);
    const [ytDraft, setYtDraft] = useState<number>(fame.youtubeSubscribers);
    const [spDraft, setSpDraft] = useState<number>(
      fame.spotifyMonthlyListeners,
    );

    const issueCount = useMemo(
      () => diagnostics.filter((d) => d.severity !== 'ok').length,
      [diagnostics],
    );

    const regionShortLabel = useMemo(
      () => getShowbizRegionMeta(activeRegion).shortLabel,
      [activeRegion],
    );

    const welcomeMessage = useMemo(
      () =>
        buildWelcomeFixMessage(
          regionShortLabel,
          issueCount,
          phone.contacts?.length || 0,
          phone.blockedShowbizNames?.length || 0,
        ),
      [
        regionShortLabel,
        issueCount,
        phone.contacts?.length,
        phone.blockedShowbizNames?.length,
      ],
    );

    const persistedHistory = phone.assistantChatHistory;
    const chatMessages: ShowbizFixChatMessage[] = useMemo(() => {
      if (Array.isArray(persistedHistory) && persistedHistory.length > 0) {
        return persistedHistory;
      }
      return [welcomeMessage];
    }, [persistedHistory, welcomeMessage]);

    const appendPersistedChatMessages = (
      newMessages: ShowbizFixChatMessage[],
    ) => {
      if (newMessages.length === 0) return;
      onUpdatePhone((prev) => {
        const base =
          Array.isArray(prev.assistantChatHistory) &&
          prev.assistantChatHistory.length > 0
            ? prev.assistantChatHistory
            : [welcomeMessage];
        return {
          ...prev,
          assistantChatHistory: [...base, ...newMessages].slice(-50),
        };
      });
    };

    const handleClearChatHistory = () => {
      onUpdatePhone((prev) => ({
        ...prev,
        assistantChatHistory: [],
      }));
      onShowBanner?.('Đã xóa lịch sử chat Trợ lý sửa lỗi Showbiz.', 'info');
    };

    const handleUndoLastAssistantFix = (silentChat?: boolean) => {
      const snap = phone.assistantUndoSnapshot;
      if (!snap) {
        onShowBanner?.(
          'Chưa có snapshot nào để hoàn tác (trợ lý chưa can thiệp trực tiếp lần nào).',
          'err',
        );
        return false;
      }
      let restoredLabel = snap.label;
      let revertedDiffs = snap.diffs || [];
      if (onApplyRootState) {
        onApplyRootState((prevRoot) => {
          const prevPhone = prevRoot.showbizPhone || phone;
          const res = restoreAssistantUndoSnapshot(prevPhone);
          if (!res.ok) return prevRoot;
          restoredLabel = res.snapshotLabel;
          revertedDiffs = res.restoredDiffs;
          const nextPhone = normalizeShowbizPhoneState(res.restoredPhone);
          const rootPatch = res.restoredRootPatch;
          return {
            ...prevRoot,
            ...(rootPatch?.player ? { player: rootPatch.player } : {}),
            ...(rootPatch?.world ? { world: rootPatch.world } : {}),
            ...(rootPatch?.memory
              ? {
                  memory: {
                    ...prevRoot.memory,
                    ...rootPatch.memory,
                  },
                }
              : {}),
            showbizPhone: nextPhone,
          };
        }, 'fix_assistant_undo');
      } else {
        onUpdatePhone((prev) => {
          const res = restoreAssistantUndoSnapshot(prev);
          if (!res.ok) return prev;
          restoredLabel = res.snapshotLabel;
          revertedDiffs = res.restoredDiffs;
          return normalizeShowbizPhoneState(res.restoredPhone);
        });
      }
      if (!silentChat) {
        appendPersistedChatMessages([
          {
            id: `a_undo_${Date.now()}`,
            role: 'assistant',
            text: [
              `• Đã hoàn tác thành công lần can thiệp: "${restoredLabel}".`,
              revertedDiffs.length > 0
                ? `• Các thay đổi đã khôi phục về trước khi sửa:\n${revertedDiffs
                    .slice(0, 8)
                    .map((d) => `  - ${d}`)
                    .join('\n')}`
                : '• Toàn bộ dữ liệu Showbiz Phone (ngân hàng, BXH, danh bạ, hợp đồng, phòng thu, tin tức) đã trở về trạng thái ngay trước lần sửa gần nhất.',
            ].join('\n'),
            badges: ['Hoàn tác thành công', 'Đã khôi phục snapshot'],
            createdAt: Date.now(),
          },
        ]);
      }
      onShowBanner?.(
        `Đã hoàn tác lần sửa của trợ lý ("${restoredLabel}").`,
        'info',
      );
      return true;
    };

    const secondaryRuntime = useMemo(
      () => resolveFixAssistantSecondaryRuntime(state),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [
        state.config.proxyUrl,
        state.config.proxyKey,
        state.config.model,
        state.config.apiProtocol,
        state.config.useServerProxy,
        state.config.taskModels,
        state.config.showbizPhoneConfig,
      ],
    );

    useEffect(() => {
      setSelectedRegion(activeRegion);
    }, [activeRegion]);

    useEffect(() => {
      if (!open) return;
      const el = chatScrollRef.current;
      if (el) {
        el.scrollTop = el.scrollHeight;
      }
    }, [chatMessages, open, tab]);

    if (!open) return null;

    const applyFixActions = async (
      rawActionIds: FixActionId[],
      targetRegionOverride?: ShowbizRegionId,
      options?: {
        silentBanner?: boolean;
        busyKey?: string;
        structuredActions?: StructuredFixAction[];
      },
    ): Promise<ApplyFixResult | null> => {
      if (busyAction) return null;
      const actionIds = Array.from(
        new Set(
          rawActionIds.filter((a): a is FixActionId =>
            VALID_FIX_ACTION_SET.has(a),
          ),
        ),
      );
      const structuredActions = options?.structuredActions || [];
      if (actionIds.length === 0 && structuredActions.length === 0) return null;

      const hasAction = (...ids: FixActionId[]) =>
        ids.some((candidate) => actionIds.includes(candidate));
      const busyKey =
        options?.busyKey || actionIds[0] || structuredActions[0]?.type || 'fix';

      setBusyAction(busyKey);
      try {
        const mc = getShowbizMcProfile(state);
        const region = targetRegionOverride || activeRegion;
        const regionLabel = getShowbizRegionMeta(region).shortLabel;
        const protectedMainKeys = buildShowbizProtectedMainKeys(state);
        const extraWorkTitleKeys = buildShowbizWorkTitleKeys(phone);

        const beforeDiagnostics = runShowbizDiagnostics(state, phone);
        const beforeIssueMap = new Map(
          beforeDiagnostics
            .filter((d) => d.severity !== 'ok')
            .map((d) => [d.id, d]),
        );

        let rebuiltNews = phone.newsArticles;
        let rebuiltTrending = phone.trendingVideos;

        const needsNewsRebuild = hasAction(
          'all',
          'news_balance',
          'region_mismatch',
          'reset_world_news',
          'filter_foreign_artists',
        );

        if (needsNewsRebuild) {
          // Chạy chế độ cục bộ tức thì (không đụng state.turns, không tạo độ trễ AI)
          const offlineState: ArkState = {
            ...state,
            config: {
              ...state.config,
              proxyKey: '',
              proxyUrl: '',
              showbizPhoneConfig: undefined,
            },
          };
          const phoneForRegion: ShowbizPhoneState = {
            ...phone,
            activeRegion: region,
          };
          const [newsRes, trRes] = await Promise.all([
            refreshShowbizNewsWithAi(offlineState, phoneForRegion),
            refreshShowbizTrendingWithAi(offlineState, phoneForRegion),
          ]);
          rebuiltNews = newsRes.articles;
          rebuiltTrending = trRes.items;
        }

        const now = Date.now();

        const computePatchedPhone = (prev: ShowbizPhoneState) => {
          let next: ShowbizPhoneState = {
            ...prev,
            activeRegion: region,
          };
          const contactsBefore = (prev.contacts || []).length;
          let removedContacts = 0;
          let removedPosts = 0;
          const deletedContactNames: string[] = [];
          const addedBlockedNames: string[] = [];
          let cleanedNonArtistsCount = 0;
          let syncedAddedArtistsCount = 0;
          const executedStructuredActions: StructuredFixAction['type'][] = [];
          const diffs: string[] = [];
          let managerReportText: string | undefined;
          let summaryLabel = `Đã áp dụng bản vá ngoài mạch truyện (${regionLabel}).`;

          // 0. Thực thi các hành động có cấu trúc trực tiếp trên toàn bộ state Showbiz
          for (const sAct of structuredActions) {
            if (sAct.type === 'DELETE_CONTACTS' || sAct.type === 'ADD_TO_BLOCKLIST') {
              executedStructuredActions.push(sAct.type);
              const beforeLen = (next.contacts || []).length;
              const targetNames = sAct.names || [];
              const matchedContacts = (next.contacts || []).filter((c) =>
                targetNames.some((tName) => matchContactByTargetName(c, tName)),
              );
              const matchedIdSet = new Set(matchedContacts.map((c) => c.id));
              const entriesToBlock: string[] = [...targetNames];
              for (const mcItem of matchedContacts) {
                deletedContactNames.push(mcItem.name);
                entriesToBlock.push(mcItem.name);
                if (mcItem.handle) entriesToBlock.push(mcItem.handle);
              }
              const nextBlocked = addEntriesToBlockedShowbizNames(
                next.blockedShowbizNames,
                entriesToBlock,
              );
              for (const tn of targetNames) {
                if (!addedBlockedNames.includes(tn)) addedBlockedNames.push(tn);
              }
              const nextDm = { ...(next.dmThreads || {}) };
              for (const id of matchedIdSet) {
                delete nextDm[id];
              }
              const nextGroups = (next.groups || []).map((g) => ({
                ...g,
                memberIds: g.memberIds.filter((id) => !matchedIdSet.has(id)),
              }));
              const blockedKeySetNow = buildBlockedShowbizKeySet(nextBlocked);
              const remainingContacts = (next.contacts || []).filter(
                (c) =>
                  !matchedIdSet.has(c.id) &&
                  !isBlockedShowbizContact(c.name, c.handle, blockedKeySetNow),
              );
              removedContacts += Math.max(
                0,
                (next.contacts || []).length - remainingContacts.length,
              );
              next = {
                ...next,
                contacts: remainingContacts,
                dmThreads: nextDm,
                groups: nextGroups,
                blockedShowbizNames: nextBlocked,
              };
              diffs.push(
                `Danh bạ: ${beforeLen} → ${remainingContacts.length} liên hệ (xóa/chặn: ${targetNames.slice(0, 5).join(', ')})`,
              );
            } else if (sAct.type === 'CLEAN_NON_ARTISTS') {
              executedStructuredActions.push('CLEAN_NON_ARTISTS');
              const blockedSetNow = buildBlockedShowbizKeySet(
                next.blockedShowbizNames,
              );
              const beforeC = (next.contacts || []).length;
              const beforeP = (next.posts || []).length;
              const cleanC = cleanJunkShowbizContacts(
                next.contacts || [],
                mc.realName,
                {
                  extraWorkTitleKeys,
                  blockedKeys: blockedSetNow,
                },
              );
              const remapped = remapShowbizPhoneContactIds(
                next,
                cleanC.contacts,
                cleanC.mergedIdMap,
              );
              const cleanP = cleanJunkShowbizPosts(remapped.posts || [], {
                protectedMainKeys,
                extraWorkTitleKeys,
              });
              const removedNow = Math.max(0, beforeC - cleanC.contacts.length);
              cleanedNonArtistsCount += removedNow;
              removedContacts += removedNow;
              removedPosts += Math.max(0, beforeP - cleanP.posts.length);
              for (const rName of cleanC.removedNames) {
                if (!deletedContactNames.includes(rName)) {
                  deletedContactNames.push(rName);
                }
              }
              next = {
                ...remapped,
                posts: cleanP.posts,
                ...(cleanC.removedNames.length > 0
                  ? {
                      blockedShowbizNames: addEntriesToBlockedShowbizNames(
                        remapped.blockedShowbizNames,
                        cleanC.removedNames,
                      ),
                    }
                  : {}),
              };
              if (removedNow > 0 || beforeP !== cleanP.posts.length) {
                diffs.push(
                  `Lọc rác: Danh bạ ${beforeC} → ${cleanC.contacts.length} · MXH ${beforeP} → ${cleanP.posts.length}`,
                );
              }
            } else if (sAct.type === 'SYNC_ACTIVE_ARTISTS') {
              executedStructuredActions.push('SYNC_ACTIVE_ARTISTS');
              const beforeC = (next.contacts || []).length;
              const synced = syncShowbizContactsFromCurrentSave(state, next);
              syncedAddedArtistsCount += synced.addedCount;
              cleanedNonArtistsCount += synced.removedJunkCount;
              removedContacts += synced.removedJunkCount;
              next = {
                ...synced.nextPhone,
                blockedShowbizNames:
                  next.blockedShowbizNames ?? synced.nextPhone.blockedShowbizNames,
                assistantChatHistory:
                  prev.assistantChatHistory ?? next.assistantChatHistory,
              };
              diffs.push(
                `Đồng bộ NPC nghệ sĩ: ${beforeC} → ${next.contacts.length} liên hệ (+${synced.addedCount} mới)`,
              );
            } else if (sAct.type === 'SYNC_BILLBOARD_ECOSYSTEM') {
              executedStructuredActions.push('SYNC_BILLBOARD_ECOSYSTEM');
              const syncRes = syncShowbizEcosystemFull(state, next, {
                refreshCharts: Boolean(sAct.refreshCharts),
                reason: 'assistant_direct_sync',
              });
              next = syncRes.nextPhone;
              if (syncRes.changes.length > 0) {
                for (const c of syncRes.changes.slice(0, 6)) {
                  diffs.push(c);
                }
              } else {
                diffs.push(
                  `Đồng bộ hệ sinh thái Billboard → Distro/Spotify/YT/News/Bank: ${syncRes.summary}`,
                );
              }
            } else if (sAct.type === 'SET_CREATOR_STATS') {
              executedStructuredActions.push('SET_CREATOR_STATS');
              const prevS = next.creatorStats || {
                instaFollowers: fame.instaFollowers,
                youtubeSubscribers: fame.youtubeSubscribers,
                spotifyMonthlyListeners: fame.spotifyMonthlyListeners,
                lastSyncedAt: now,
              };
              const nextIg =
                sAct.instaFollowers !== undefined
                  ? Math.max(0, Math.round(sAct.instaFollowers))
                  : prevS.instaFollowers;
              const nextYt =
                sAct.youtubeSubscribers !== undefined
                  ? Math.max(0, Math.round(sAct.youtubeSubscribers))
                  : prevS.youtubeSubscribers;
              const nextSp =
                sAct.spotifyMonthlyListeners !== undefined
                  ? Math.max(0, Math.round(sAct.spotifyMonthlyListeners))
                  : prevS.spotifyMonthlyListeners || 0;
              if (nextIg !== prevS.instaFollowers) {
                diffs.push(
                  `Instagram: ${formatCompactCountDot(prevS.instaFollowers)} → ${formatCompactCountDot(nextIg)}`,
                );
              }
              if (nextYt !== prevS.youtubeSubscribers) {
                diffs.push(
                  `YouTube Subs: ${formatCompactCountDot(prevS.youtubeSubscribers)} → ${formatCompactCountDot(nextYt)}`,
                );
              }
              if (nextSp !== (prevS.spotifyMonthlyListeners || 0)) {
                diffs.push(
                  `Spotify Listeners: ${formatCompactCountDot(prevS.spotifyMonthlyListeners || 0)} → ${formatCompactCountDot(nextSp)}`,
                );
              }
              next = {
                ...next,
                manualStatsOverride: {
                  instaFollowers: nextIg,
                  youtubeSubscribers: nextYt,
                  spotifyMonthlyListeners: nextSp,
                },
                creatorStats: {
                  ...prevS,
                  instaFollowers: nextIg,
                  youtubeSubscribers: nextYt,
                  spotifyMonthlyListeners: nextSp,
                  lastSyncedAt: now,
                },
              };
            } else if (sAct.type === 'SET_FINANCE') {
              executedStructuredActions.push('SET_FINANCE');
              const econ = ensureShowbizEconomyState(state, next);
              let nextPersonal = econ.personalBalanceUsd;
              let nextCompany = econ.companyBalanceUsd;
              let nextTxs = [...(econ.transactions || [])];

              if (sAct.repairPurchaseSigns) {
                let fixedSignCount = 0;
                nextTxs = nextTxs.map((tx) => {
                  const isSpendType =
                    tx.type === 'expense' ||
                    tx.type === 'business_invest' ||
                    tx.type === 'trade_buy';
                  if (
                    isSpendType &&
                    tx.amountUsd > 0 &&
                    /^mua\s+/i.test((tx.title || '').trim())
                  ) {
                    fixedSignCount += 1;
                    return { ...tx, amountUsd: -Math.abs(tx.amountUsd) };
                  }
                  return tx;
                });
                if (fixedSignCount > 0) {
                  diffs.push(
                    `Sao kê mua đồ Studio/Tài sản: đã sửa ${fixedSignCount} giao dịch bị ghi dấu dương (+) → dấu trừ (-)`,
                  );
                } else {
                  diffs.push(
                    'Sao kê mua đồ Studio/Tài sản: đã kiểm tra, toàn bộ giao dịch ghi dấu trừ chuẩn.',
                  );
                }
              }

              if (sAct.personalBalanceUsd !== undefined) {
                const prevBal = nextPersonal;
                nextPersonal = Math.max(0, Number(sAct.personalBalanceUsd.toFixed(2)));
                diffs.push(
                  `TK Cá nhân: ${formatUsdStandard(prevBal)} → ${formatUsdStandard(nextPersonal)}`,
                );
                const diffAmt = Number((nextPersonal - prevBal).toFixed(2));
                if (Math.abs(diffAmt) >= 1) {
                  nextTxs = [
                    {
                      id: `sb_tx_fix_${now}_${Math.random().toString(36).slice(2, 5)}`,
                      account: 'personal' as const,
                      type: (diffAmt >= 0 ? 'income' : 'expense') as 'income' | 'expense',
                      title: sAct.note || 'Điều chỉnh số dư trực tiếp (Trợ lý sửa lỗi)',
                      amountUsd: diffAmt,
                      note: `Cũ: ${formatUsdStandard(prevBal)} → Mới: ${formatUsdStandard(nextPersonal)}`,
                      createdAt: now,
                    },
                    ...nextTxs,
                  ].slice(0, 120);
                }
              } else if (sAct.deltaPersonalUsd !== undefined && sAct.deltaPersonalUsd !== 0) {
                const prevBal = nextPersonal;
                nextPersonal = Math.max(
                  0,
                  Number((prevBal + sAct.deltaPersonalUsd).toFixed(2)),
                );
                diffs.push(
                  `TK Cá nhân: ${formatUsdStandard(prevBal)} → ${formatUsdStandard(nextPersonal)} (${sAct.deltaPersonalUsd > 0 ? '+' : ''}${formatUsdStandard(sAct.deltaPersonalUsd)})`,
                );
                nextTxs = [
                  {
                    id: `sb_tx_fix_${now}_${Math.random().toString(36).slice(2, 5)}`,
                    account: 'personal' as const,
                    type: (sAct.deltaPersonalUsd >= 0 ? 'income' : 'expense') as 'income' | 'expense',
                    title: sAct.note || 'Điều chỉnh số dư trực tiếp (Trợ lý sửa lỗi)',
                    amountUsd: sAct.deltaPersonalUsd,
                    createdAt: now,
                  },
                  ...nextTxs,
                ].slice(0, 120);
              }

              if (sAct.companyBalanceUsd !== undefined) {
                const prevComp = nextCompany;
                nextCompany = Math.max(0, Number(sAct.companyBalanceUsd.toFixed(2)));
                diffs.push(
                  `TK Công ty: ${formatUsdStandard(prevComp)} → ${formatUsdStandard(nextCompany)}`,
                );
              }

              next = {
                ...next,
                economy: {
                  ...econ,
                  personalBalanceUsd: nextPersonal,
                  companyBalanceUsd: nextCompany,
                  transactions: nextTxs,
                },
              };
            } else if (sAct.type === 'UPDATE_RELEASE') {
              executedStructuredActions.push('UPDATE_RELEASE');
              const qNorm = normalizeCharacterKey(sAct.titleQuery);
              const releases = [...(next.musicReleases || [])];
              const targetIdx = releases.findIndex((r) => {
                const rk = normalizeCharacterKey(r.title);
                return (
                  rk === qNorm ||
                  rk.includes(qNorm) ||
                  qNorm.includes(rk) ||
                  r.title.toLowerCase().includes(sAct.titleQuery.toLowerCase())
                );
              });
              if (targetIdx >= 0) {
                const oldRel = releases[targetIdx];
                const nextRel = { ...oldRel };
                if (sAct.billboardRank !== undefined) {
                  const safeRank = Math.max(1, Math.min(100, Math.round(sAct.billboardRank)));
                  diffs.push(
                    `Billboard "${oldRel.title}": ${oldRel.billboardCurrentRank ? `#${oldRel.billboardCurrentRank}` : 'Chưa xếp hạng'} → #${safeRank}`,
                  );
                  nextRel.billboardCurrentRank = safeRank;
                  nextRel.billboardPeakRank = oldRel.billboardPeakRank
                    ? Math.min(oldRel.billboardPeakRank, safeRank)
                    : safeRank;
                  // Cập nhật trực tiếp vị trí trên BXH Billboard Hot 100
                  const econ = ensureShowbizEconomyState(state, next);
                  const bb = [...(econ.billboard || [])];
                  const existingBbIdx = bb.findIndex(
                    (e) =>
                      !e.contactId &&
                      !e.id.includes('_story_npc_') &&
                      (e.releaseId === oldRel.id ||
                        (normalizeCharacterKey(e.title) ===
                          normalizeCharacterKey(oldRel.title) &&
                          (e.isMcTrack ||
                            normalizeCharacterKey(e.artist) ===
                              normalizeCharacterKey(mc.name)))),
                  );
                  const entry: ShowbizMusicChartEntry = existingBbIdx >= 0
                    ? {
                        ...bb[existingBbIdx],
                        prevRank: bb[existingBbIdx].rank,
                        rank: safeRank,
                        peakRank: Math.min(bb[existingBbIdx].peakRank, safeRank),
                        isStoryArtist: true,
                        isMcTrack: true,
                        releaseId: oldRel.id,
                      }
                    : {
                        id: `bb_fix_${oldRel.id}_${now}`,
                        board: 'billboard',
                        rank: safeRank,
                        prevRank: Math.min(100, safeRank + 8),
                        peakRank: safeRank,
                        weeksOnChart: 1,
                        title: oldRel.title,
                        artist: mc.name,
                        streamsLabel: `${formatCompactCountDot(Math.max(500_000, oldRel.spotifyStreams || 0))} streams`,
                        trendScore: Math.max(55, 102 - safeRank),
                        isStoryArtist: true,
                        isMcTrack: true,
                        releaseId: oldRel.id,
                      };
                  const withoutOld = bb.filter((_, idx) => idx !== existingBbIdx);
                  withoutOld.splice(Math.min(safeRank - 1, withoutOld.length), 0, entry);
                  const reindexed = withoutOld.slice(0, 100).map((item, idx) => ({
                    ...item,
                    rank: idx + 1,
                    peakRank: Math.min(item.peakRank || idx + 1, idx + 1),
                  }));
                  next = {
                    ...next,
                    economy: {
                      ...econ,
                      billboard: reindexed,
                    },
                  };
                }
                if (sAct.spotifyStreams !== undefined) {
                  const v = Math.max(0, Math.round(sAct.spotifyStreams));
                  diffs.push(
                    `Spotify "${oldRel.title}": ${formatCompactCountDot(oldRel.spotifyStreams || 0)} → ${formatCompactCountDot(v)}`,
                  );
                  nextRel.spotifyStreams = v;
                }
                if (sAct.viewsCount !== undefined) {
                  const v = Math.max(0, Math.round(sAct.viewsCount));
                  diffs.push(
                    `YouTube "${oldRel.title}": ${formatCompactCountDot(oldRel.viewsCount || 0)} → ${formatCompactCountDot(v)}`,
                  );
                  nextRel.viewsCount = v;
                }
                if (sAct.royaltyEarnedUsd !== undefined) {
                  const v = Math.max(0, Number(sAct.royaltyEarnedUsd.toFixed(2)));
                  diffs.push(
                    `Royalty "${oldRel.title}": ${formatUsdStandard(oldRel.royaltyEarnedUsd || 0)} → ${formatUsdStandard(v)}`,
                  );
                  nextRel.royaltyEarnedUsd = v;
                }
                if (sAct.audioQualityScore !== undefined) {
                  const v = Math.max(1, Math.min(100, Math.round(sAct.audioQualityScore)));
                  diffs.push(
                    `Chất lượng âm thanh "${oldRel.title}": ${oldRel.audioQualityScore ?? 70} → ${v}/100`,
                  );
                  nextRel.audioQualityScore = v;
                }
                if (sAct.lyrics !== undefined) {
                  const oldLines = (oldRel.lyrics || '').split('\n').filter((l) => l.trim()).length;
                  const newLines = sAct.lyrics.split('\n').filter((l) => l.trim()).length;
                  diffs.push(
                    `Lyric "${oldRel.title}": ${oldLines} dòng → ${newLines} dòng`,
                  );
                  nextRel.lyrics = sAct.lyrics;
                }
                releases[targetIdx] = nextRel;
                next = { ...next, musicReleases: releases };
                if (sAct.autoSyncEcosystem !== false) {
                  const ecoSync = syncShowbizEcosystemFull(state, next, {
                    refreshCharts: false,
                    reason: 'assistant_release_sync',
                  });
                  next = ecoSync.nextPhone;
                  if (ecoSync.deltaRoyaltyUsd >= 1) {
                    diffs.push(
                      `Giải ngân bản quyền tự động: +${formatUsdStandard(ecoSync.deltaRoyaltyUsd)} vào TK Cá nhân`,
                    );
                  }
                }
              } else {
                diffs.push(
                  `Không tìm thấy bài hát khớp "${sAct.titleQuery}" trong kho phát hành.`,
                );
              }
            } else if (sAct.type === 'UPDATE_CONTRACT') {
              executedStructuredActions.push('UPDATE_CONTRACT');
              const econ = ensureShowbizEconomyState(state, next);
              const qNorm = normalizeCharacterKey(sAct.partnerQuery);
              const contracts = [...(econ.contracts || [])];
              const idx = contracts.findIndex((c) => {
                const pk = normalizeCharacterKey(c.partnerName);
                const rk = normalizeCharacterKey(c.roleTitle);
                return (
                  pk.includes(qNorm) ||
                  qNorm.includes(pk) ||
                  rk.includes(qNorm) ||
                  c.partnerName.toLowerCase().includes(sAct.partnerQuery.toLowerCase())
                );
              });
              if (idx >= 0) {
                const oldC = contracts[idx];
                const updatedC = { ...oldC };
                if (sAct.status && sAct.status !== oldC.status) {
                  diffs.push(
                    `Hợp đồng "${oldC.partnerName}": ${getContractStatusLabel(oldC.status)} → ${getContractStatusLabel(sAct.status)}`,
                  );
                  updatedC.status = sAct.status;
                  if (sAct.status === 'active' && !updatedC.signedAt) {
                    updatedC.signedAt = now;
                  }
                  if (sAct.status === 'completed') {
                    updatedC.progressPct = 100;
                    updatedC.completedAt = now;
                  }
                }
                if (sAct.totalValueUsd !== undefined) {
                  const val = Math.max(0, Math.round(sAct.totalValueUsd));
                  diffs.push(
                    `Giá trị HĐ "${oldC.partnerName}": ${formatUsdStandard(oldC.totalValueUsd)} → ${formatUsdStandard(val)}`,
                  );
                  updatedC.totalValueUsd = val;
                }
                if (sAct.progressPct !== undefined) {
                  const pct = Math.max(0, Math.min(100, Math.round(sAct.progressPct)));
                  diffs.push(
                    `Tiến độ HĐ "${oldC.partnerName}": ${oldC.progressPct}% → ${pct}%`,
                  );
                  updatedC.progressPct = pct;
                }
                contracts[idx] = updatedC;
                const nextEcon = { ...econ, contracts };
                next = { ...next, economy: nextEcon };
                managerReportText = buildManagerAvailabilityReport(
                  state,
                  next,
                  nextEcon,
                ).text;
              } else {
                diffs.push(
                  `Không tìm thấy hợp đồng/lời mời khớp "${sAct.partnerQuery}".`,
                );
              }
            } else if (sAct.type === 'ADD_CONTRACT_OFFER') {
              executedStructuredActions.push('ADD_CONTRACT_OFFER');
              const econ = ensureShowbizEconomyState(state, next);
              const created = createCustomShowbizContract(state, next, econ, {
                partnerName: sAct.partnerName,
                partnerType: sAct.partnerType || 'artist_collab',
                partnerTier: sAct.partnerTier || 'mid_tier',
                roleTitle: sAct.roleTitle,
                totalValueUsd: Math.max(1000, Math.round(sAct.totalValueUsd)),
                termsSummary: sAct.termsSummary,
                signImmediately: Boolean(sAct.signImmediately),
                account: econ.companyFounded ? 'company' : 'personal',
              });
              if (created.ok) {
                next = {
                  ...next,
                  economy: created.nextEconomy,
                  ...(created.nextCreatorStats
                    ? { creatorStats: created.nextCreatorStats }
                    : {}),
                };
                diffs.push(
                  `Thêm hợp đồng mới: "${created.contract.partnerName}" (${created.contract.roleTitle}) · ${formatUsdStandard(created.contract.totalValueUsd)} · Trạng thái: ${getContractStatusLabel(created.contract.status)}`,
                );
                managerReportText = buildManagerAvailabilityReport(
                  state,
                  next,
                  created.nextEconomy,
                ).text;
              }
            } else if (sAct.type === 'REFRESH_MANAGER_REPORT') {
              executedStructuredActions.push('REFRESH_MANAGER_REPORT');
              const econ = ensureShowbizEconomyState(state, next);
              const report = buildManagerAvailabilityReport(state, next, econ);
              managerReportText = report.text;
              diffs.push(
                `Báo cáo lịch trống Quản lý (${report.managerName}): ${report.busyMusicCount} dự án nhạc đang vướng · ${report.freeSlotsLabel}`,
              );
            } else if (sAct.type === 'UPDATE_STUDIO') {
              executedStructuredActions.push('UPDATE_STUDIO');
              let econ = ensureShowbizEconomyState(state, next);
              const beforeMetrics = computeShowbizStudioMetrics(econ);
              if (sAct.studioName) {
                const oldName = econ.studioName || 'Phòng thu riêng';
                econ = renameShowbizStudio(econ, sAct.studioName);
                diffs.push(`Tên Phòng thu: "${oldName}" → "${sAct.studioName}"`);
              }
              if (sAct.equipAllOwned) {
                const updatedList = (econ.equipmentCatalog || []).map((item) => ({
                  ...item,
                  equippedInStudio: true,
                }));
                econ = { ...econ, equipmentCatalog: updatedList };
                const afterMetrics = computeShowbizStudioMetrics(econ);
                diffs.push(
                  `Phòng thu Studio: ${beforeMetrics.equippedCount} → ${afterMetrics.equippedCount} thiết bị đã lắp · Điểm âm thanh ${beforeMetrics.audioQualityScore} → ${afterMetrics.audioQualityScore}/100 · Giá trị ${formatUsdStandard(beforeMetrics.studioValueUsd)} → ${formatUsdStandard(afterMetrics.studioValueUsd)}`,
                );
              } else if (sAct.toggleGearQuery) {
                const qLow = sAct.toggleGearQuery.toLowerCase();
                const foundGear = (econ.equipmentCatalog || []).find((g) =>
                  g.name.toLowerCase().includes(qLow),
                );
                if (foundGear) {
                  const wasEquipped = foundGear.equippedInStudio !== false;
                  econ = toggleStudioEquipmentEquipped(econ, foundGear.id);
                  diffs.push(
                    `Thiết bị "${foundGear.name}": ${!wasEquipped ? 'Trong kho → Đã lắp vào Studio' : 'Đã lắp → Cất về kho'}`,
                  );
                }
              }
              if (sAct.wavTitleQuery) {
                const qLow = sAct.wavTitleQuery.toLowerCase();
                const wav = (econ.studioWavFiles || []).find((w) =>
                  w.title.toLowerCase().includes(qLow) ||
                  w.fileName.toLowerCase().includes(qLow),
                );
                if (wav) {
                  econ = updateShowbizStudioWavFile(econ, wav.id, {
                    ...(sAct.lyrics !== undefined ? { lyrics: sAct.lyrics } : {}),
                    ...(sAct.mixStatus ? { mixStatus: sAct.mixStatus } : {}),
                    ...(sAct.masterStatus ? { masterStatus: sAct.masterStatus } : {}),
                    ...(sAct.arrangementStatus
                      ? { arrangementStatus: sAct.arrangementStatus }
                      : {}),
                  });
                  const updatedWav = (econ.studioWavFiles || []).find(
                    (w) => w.id === wav.id,
                  );
                  if (updatedWav) {
                    diffs.push(
                      `File .wav "${wav.title}": Chất lượng ${wav.audioQualityScore} → ${updatedWav.audioQualityScore}/100 · Mix: ${updatedWav.mixStatus} · Master: ${updatedWav.masterStatus}`,
                    );
                  }
                }
              }
              next = { ...next, economy: econ };
            } else if (sAct.type === 'PATCH_NEWS_SOCIAL') {
              executedStructuredActions.push('PATCH_NEWS_SOCIAL');
              let articles = [...(next.newsArticles || [])];
              let posts = [...(next.posts || [])];
              if (sAct.deleteNewsQuery) {
                const qLow = sAct.deleteNewsQuery.toLowerCase();
                const beforeN = articles.length;
                articles = articles.filter(
                  (a) =>
                    !a.headline.toLowerCase().includes(qLow) &&
                    !a.subheadline.toLowerCase().includes(qLow),
                );
                diffs.push(
                  `Báo chí (xóa theo "${sAct.deleteNewsQuery}"): ${beforeN} → ${articles.length} bài`,
                );
              }
              if (sAct.deletePostQuery) {
                const qLow = sAct.deletePostQuery.toLowerCase();
                const beforeP = posts.length;
                posts = posts.filter(
                  (p) =>
                    !p.content.toLowerCase().includes(qLow) &&
                    !p.authorName.toLowerCase().includes(qLow),
                );
                removedPosts += Math.max(0, beforeP - posts.length);
                diffs.push(
                  `Bài đăng MXH (xóa theo "${sAct.deletePostQuery}"): ${beforeP} → ${posts.length} bài`,
                );
              }
              if (sAct.addNewsHeadline) {
                const newArt: ShowbizNewsArticle = {
                  id: `sb_news_fix_${now}_${Math.random().toString(36).slice(2, 5)}`,
                  headline: sAct.addNewsHeadline,
                  subheadline:
                    sAct.addNewsBody?.slice(0, 140) ||
                    `Cập nhật nóng xoay quanh ${mc.name} trên mặt báo giải trí.`,
                  category: 'music',
                  sourceOutlet: sAct.addNewsOutlet || 'Showbiz Daily',
                  publishedLabel: 'Vừa cập nhật',
                  readMinutes: 2,
                  bodyParagraphs: [
                    sAct.addNewsBody || sAct.addNewsHeadline,
                  ],
                  relatedCharacters: [mc.name],
                  viewsCount: 28_000,
                  isBreaking: true,
                  createdAt: now,
                };
                articles = [newArt, ...articles].slice(0, 40);
                diffs.push(`Báo chí: thêm tin mới "${newArt.headline}"`);
              }
              next = { ...next, newsArticles: articles, posts };
            } else if (sAct.type === 'UPSERT_NPC_CONTACT') {
              executedStructuredActions.push('UPSERT_NPC_CONTACT');
              const contacts = [...(next.contacts || [])];
              const existingIdx = contacts.findIndex((c) =>
                matchContactByTargetName(c, sAct.name),
              );
              if (existingIdx >= 0) {
                const oldC = contacts[existingIdx];
                contacts[existingIdx] = {
                  ...oldC,
                  ...(sAct.role ? { role: sAct.role } : {}),
                  ...(sAct.handle ? { handle: sAct.handle } : {}),
                  ...(sAct.followers !== undefined
                    ? { followers: Math.max(0, Math.round(sAct.followers)) }
                    : {}),
                };
                diffs.push(
                  `NPC "${oldC.name}": cập nhật thông tin (${sAct.role || oldC.role}${sAct.followers !== undefined ? ` · ${formatCompactCountDot(sAct.followers)} followers` : ''})`,
                );
              } else {
                const handleClean =
                  sAct.handle ||
                  `@${sAct.name
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '_')
                    .replace(/^_|_$/g, '') || 'artist'}`;
                contacts.unshift({
                  id: `sb_npc_fix_${now}_${Math.random().toString(36).slice(2, 5)}`,
                  name: sAct.name,
                  handle: handleClean,
                  role: sAct.role || 'Nghệ sĩ / Đối tác Showbiz',
                  verified: true,
                  followers: sAct.followers ?? 85_000,
                  bio: sAct.role || 'Nhân vật Showbiz được bổ sung trực tiếp.',
                  source: 'manual',
                  addedAt: now,
                });
                diffs.push(
                  `NPC mới: thêm "${sAct.name}" (${sAct.role || 'Nghệ sĩ'}) vào danh bạ`,
                );
              }
              next = { ...next, contacts };
            }
          }

          // 1. Dọn rác danh bạ, bài đăng & nghệ sĩ ngoại lai
          if (
            hasAction(
              'all',
              'junk_data',
              'filter_foreign_artists',
              'fix_skewed_data',
              'region_mismatch',
            )
          ) {
            const beforeC = (next.contacts || []).length;
            const beforeP = (next.posts || []).length;
            const cleanC = cleanJunkShowbizContacts(
              next.contacts || [],
              mc.realName,
              {
                extraWorkTitleKeys,
                blockedKeys: buildBlockedShowbizKeySet(next.blockedShowbizNames),
              },
            );
            const cleanP = cleanJunkShowbizPosts(next.posts || [], {
              protectedMainKeys,
              extraWorkTitleKeys,
            });
            const shouldFilterForeign = hasAction(
              'filter_foreign_artists',
              'region_mismatch',
              'all',
            );
            const filteredContacts = shouldFilterForeign
              ? cleanC.contacts.filter(
                  (c) =>
                    !isForeignCreatorForRegion(
                      `${c.name} ${c.handle || ''} ${c.role || ''}`,
                      region,
                    ),
                )
              : cleanC.contacts;
            const filteredPosts = shouldFilterForeign
              ? cleanP.posts.filter(
                  (p) =>
                    p.isMc ||
                    !isForeignCreatorForRegion(
                      `${p.authorName} ${p.authorHandle || ''} ${p.content.slice(0, 140)}`,
                      region,
                    ),
                )
              : cleanP.posts;
            removedContacts += Math.max(0, beforeC - filteredContacts.length);
            removedPosts += Math.max(0, beforeP - filteredPosts.length);
            next = {
              ...next,
              contacts: filteredContacts,
              posts: filteredPosts,
            };
          }

          // 2. Sửa dữ liệu bị lệch (tiền tệ, chỉ số âm/NaN, tài sản cá nhân, tracklist release)
          if (hasAction('all', 'currency_assets', 'fix_skewed_data')) {
            let econ = ensureShowbizEconomyState(state, next);
            econ = {
              ...econ,
              personalBalanceUsd: Number.isFinite(econ.personalBalanceUsd)
                ? Math.max(0, Math.round(econ.personalBalanceUsd))
                : 50_000,
              companyBalanceUsd: Number.isFinite(econ.companyBalanceUsd)
                ? Math.max(0, Math.round(econ.companyBalanceUsd))
                : 0,
            };
            if (state.player?.assets) {
              econ = syncCharacterAssetsIntoEconomy(econ, state.player.assets, {
                syncCash: false,
                replaceLists: false,
              });
            }
            const repairedReleases = (next.musicReleases || []).map((rel) => ({
              ...rel,
              viewsCount: Number.isFinite(rel.viewsCount)
                ? Math.max(0, Math.round(rel.viewsCount))
                : 0,
              likesCount: Number.isFinite(rel.likesCount)
                ? Math.max(0, Math.round(rel.likesCount))
                : 0,
              sharesCount: Number.isFinite(rel.sharesCount)
                ? Math.max(0, Math.round(rel.sharesCount))
                : 0,
              spotifyStreams:
                typeof rel.spotifyStreams === 'number' &&
                Number.isFinite(rel.spotifyStreams)
                  ? Math.max(0, Math.round(rel.spotifyStreams))
                  : rel.spotifyStreams,
              spotifyDailyStreams:
                typeof rel.spotifyDailyStreams === 'number' &&
                Number.isFinite(rel.spotifyDailyStreams)
                  ? Math.max(0, Math.round(rel.spotifyDailyStreams))
                  : rel.spotifyDailyStreams,
              royaltyEarnedUsd:
                typeof rel.royaltyEarnedUsd === 'number' &&
                Number.isFinite(rel.royaltyEarnedUsd)
                  ? Math.max(0, Math.round(rel.royaltyEarnedUsd))
                  : rel.royaltyEarnedUsd,
            }));
            const safeStats = next.creatorStats
              ? {
                  ...next.creatorStats,
                  instaFollowers: Number.isFinite(
                    next.creatorStats.instaFollowers,
                  )
                    ? Math.max(0, Math.round(next.creatorStats.instaFollowers))
                    : 0,
                  youtubeSubscribers: Number.isFinite(
                    next.creatorStats.youtubeSubscribers,
                  )
                    ? Math.max(
                        0,
                        Math.round(next.creatorStats.youtubeSubscribers),
                      )
                    : 0,
                  spotifyMonthlyListeners: Number.isFinite(
                    next.creatorStats.spotifyMonthlyListeners ?? 0,
                  )
                    ? Math.max(
                        0,
                        Math.round(
                          next.creatorStats.spotifyMonthlyListeners ?? 0,
                        ),
                      )
                    : 0,
                  activeRegion: region,
                  lastSyncedAt: now,
                }
              : next.creatorStats;
            next = {
              ...next,
              economy: econ,
              musicReleases: repairedReleases,
              creatorStats: safeStats,
            };
          }

          // 3. Đồng bộ hóa lại BXH 1–100 (YouTube + Billboard/Regional 1–100, chống ưu tiên Main, đúng khu vực)
          if (
            hasAction(
              'all',
              'region_mismatch',
              'chart_privilege_or_size',
              'resync_charts_100',
              'filter_foreign_artists',
              'fix_skewed_data',
            )
          ) {
            const ytSynced = syncYoutubeSubLeaderboard(state, next, {
              forceRebuildRegion: true,
            });
            const chartsRebuilt = refreshShowbizChartsAndMarket(
              state,
              {
                ...next,
                creatorStats: ytSynced.creatorStats,
                youtubeSubLeaderboard: ytSynced.leaderboard,
              },
              'charts',
            );
            next = {
              ...next,
              creatorStats: ytSynced.creatorStats,
              youtubeSubLeaderboard: ytSynced.leaderboard,
              lastYoutubeBoardUpdatedAt: ytSynced.updatedAt,
              economy: chartsRebuilt,
            };
          }

          // 4. Khởi tạo & bù đủ Spotify Global 100 + Regional 100 + Viral 50 + Genre 100
          if (
            hasAction(
              'all',
              'spotify_missing',
              'region_mismatch',
              'chart_privilege_or_size',
              'resync_charts_100',
              'filter_foreign_artists',
              'fix_skewed_data',
            )
          ) {
            next = {
              ...next,
              spotifyCharts: buildRegionSpotifyCharts(state, next),
              lastSpotifyUpdatedAt: now,
            };
          }

          // 5. Tái thiết lập tin tức thế giới & Trending theo đúng khu vực
          if (needsNewsRebuild) {
            const mergedRebuildTrending = mergePreservedMcCommentsIntoTrendingVideos(
              next.trendingVideos,
              rebuiltTrending || [],
              next.youtubeMcCommentsByVideoKey,
            );
            next = {
              ...next,
              newsArticles: rebuiltNews,
              lastNewsUpdatedAt: now,
              trendingVideos: mergedRebuildTrending.mergedVideos,
              youtubeMcCommentsByVideoKey: mergedRebuildTrending.nextArchive,
              lastTrendingUpdatedAt: now,
            };
          }

          const contactsAfter = (next.contacts || []).length;
          if (executedStructuredActions.length > 0 && actionIds.length === 0) {
            const parts: string[] = [];
            if (deletedContactNames.length > 0) {
              parts.push(`xóa & chặn ${deletedContactNames.length} liên hệ (${deletedContactNames.slice(0, 5).join(', ')})`);
            } else if (addedBlockedNames.length > 0) {
              parts.push(`chặn ${addedBlockedNames.length} tên`);
            }
            if (cleanedNonArtistsCount > 0) {
              parts.push(`dọn ${cleanedNonArtistsCount} mục rác`);
            }
            if (syncedAddedArtistsCount > 0) {
              parts.push(`đồng bộ thêm ${syncedAddedArtistsCount} nghệ sĩ thật`);
            }
            if (diffs.length > 0 && parts.length === 0) {
              summaryLabel = `Can thiệp trực tiếp xong (${diffs.length} thay đổi đã lưu vào state).`;
            } else {
              summaryLabel =
                parts.length > 0
                  ? `Cập nhật Showbiz trực tiếp: ${parts.join(', ')} (${contactsBefore} → ${contactsAfter} liên hệ).`
                  : `Đã kiểm tra & cập nhật trạng thái Showbiz (${contactsAfter} liên hệ hợp lệ).`;
            }
          } else if (actionIds.length === 1 && executedStructuredActions.length === 0) {
            const only = actionIds[0];
            if (only === 'resync_charts_100' || only === 'chart_privilege_or_size') {
              summaryLabel = `Đã đồng bộ hóa & bù đủ BXH 1–100 (${regionLabel}) không ưu tiên slot ảo.`;
            } else if (only === 'spotify_missing') {
              summaryLabel = `Đã khởi tạo đủ Spotify Global 100, Khu vực 100 & Viral 50 (${regionLabel}).`;
            } else if (only === 'filter_foreign_artists' || only === 'region_mismatch') {
              summaryLabel = `Đã lọc bỏ nghệ sĩ/kênh/tin ngoại lai khỏi khu vực ${regionLabel}.`;
            } else if (only === 'reset_world_news' || only === 'news_balance') {
              summaryLabel = `Đã tái thiết lập tin tức thế giới & Trending theo bối cảnh ${regionLabel}.`;
            } else if (only === 'fix_skewed_data' || only === 'currency_assets') {
              summaryLabel = `Đã sửa dữ liệu bị lệch (số dư, tài sản, chỉ số & danh bạ) trong save.`;
            } else if (only === 'all') {
              summaryLabel = `Đã tự động sửa & đồng bộ toàn bộ Showbiz Phone (${regionLabel}).`;
            }
          } else {
            summaryLabel = `Đã thực thi ${actionIds.length + executedStructuredActions.length} thao tác can thiệp trực tiếp (${regionLabel}).`;
          }

          // Nếu chỉ chạy REFRESH_MANAGER_REPORT đơn lẻ (read-only), không ghi đè undo snapshot cũ
          const onlyReadOnlyReport =
            actionIds.length === 0 &&
            executedStructuredActions.length === 1 &&
            executedStructuredActions[0] === 'REFRESH_MANAGER_REPORT';
          const snapshotCreated = !onlyReadOnlyReport;
          const undoSnap = snapshotCreated
            ? createAssistantUndoSnapshot(
                prev,
                summaryLabel,
                diffs.length > 0 ? diffs.slice(0, 12) : [summaryLabel],
                state,
              )
            : prev.assistantUndoSnapshot;

          const finalPhone: ShowbizPhoneState = {
            ...next,
            assistantChatHistory: prev.assistantChatHistory,
            ...(undoSnap ? { assistantUndoSnapshot: undoSnap } : {}),
            lastMaintenanceRepairAt: now,
            lastMaintenanceSummary: summaryLabel,
          };

          return {
            finalPhone,
            contactsBefore,
            contactsAfter,
            deletedContactNames,
            addedBlockedNames,
            cleanedNonArtistsCount,
            syncedAddedArtistsCount,
            executedStructuredActions,
            diffs,
            managerReportText,
            snapshotCreated,
            removedContacts,
            removedPosts,
            summaryLabel,
          };
        };

        // Gọi trực tiếp onApplyRootState (ưu tiên ghi thẳng vào ArkState gốc + đồng bộ tiền mặt Player + flush persistence ngay)
        let committedMeta: ReturnType<typeof computePatchedPhone> | null = null;
        let committedPhone: ShowbizPhoneState | null = null;

        if (onApplyRootState) {
          onApplyRootState((prevRoot) => {
            const prevPhone = prevRoot.showbizPhone || phone;
            const computed = computePatchedPhone(prevPhone);
            const normalized = normalizeShowbizPhoneState(computed.finalPhone);
            committedMeta = computed;
            committedPhone = normalized;

            // Đồng bộ ngược số dư cá nhân từ Fix Assistant vào state gốc player.assets.cashUsd nếu có chỉnh tài chính
            const didFinanceEdit = computed.executedStructuredActions.includes('SET_FINANCE');
            const nextPersonalUsd = normalized.economy?.personalBalanceUsd;
            const nextPlayer =
              didFinanceEdit &&
              typeof nextPersonalUsd === 'number' &&
              Number.isFinite(nextPersonalUsd)
                ? {
                    ...prevRoot.player,
                    assets: {
                      ...(prevRoot.player.assets || {
                        cashUsd: 0,
                        realEstate: [],
                        garage: [],
                        equipmentCatalog: [],
                      }),
                      cashUsd: nextPersonalUsd,
                    },
                  }
                : prevRoot.player;

            return {
              ...prevRoot,
              player: nextPlayer,
              showbizPhone: normalized,
            };
          }, 'fix_assistant_direct');
        } else {
          onUpdatePhone((prev) => {
            const computed = computePatchedPhone(prev);
            const normalized = normalizeShowbizPhoneState(computed.finalPhone);
            committedMeta = computed;
            committedPhone = normalized;
            return normalized;
          });
        }

        // Dự phòng nếu môi trường gọi updater bất đồng bộ: chạy qua đúng normalizeShowbizPhoneState
        if (!committedMeta || !committedPhone) {
          const computed = computePatchedPhone(phone);
          committedMeta = computed;
          committedPhone = normalizeShowbizPhoneState(computed.finalPhone);
        }

        const verifiedPhone: ShowbizPhoneState = committedPhone;
        const verifiedMeta: ReturnType<typeof computePatchedPhone> = committedMeta;

        const postDiags = runShowbizDiagnostics(
          { ...state, showbizPhone: verifiedPhone },
          verifiedPhone,
        );
        const remainingIssues = postDiags.filter((d) => d.severity !== 'ok');
        const remainingIdSet = new Set(remainingIssues.map((d) => d.id));
        const resolvedWarnings = Array.from(beforeIssueMap.values()).filter(
          (item) => !remainingIdSet.has(item.id),
        );

        const youtubeCount = verifiedPhone.youtubeSubLeaderboard?.length || 0;
        const billboardCount = verifiedPhone.economy?.billboard?.length || 0;
        const regionalCount = verifiedPhone.economy?.melon?.length || 0;
        const spotifyGlobalCount =
          verifiedPhone.spotifyCharts?.global_100?.length || 0;
        const spotifyRegionalCount =
          verifiedPhone.spotifyCharts?.regional_100?.length || 0;
        const spotifyViralCount =
          verifiedPhone.spotifyCharts?.viral_50?.length || 0;

        if (!options?.silentBanner) {
          onShowBanner?.(
            `${verifiedMeta.summaryLabel} (Danh bạ ${verifiedPhone.contacts.length} · YT ${youtubeCount}/100 · BB ${billboardCount}/100 · Còn ${remainingIssues.length} cảnh báo.)`,
            remainingIssues.length === 0 ? 'info' : 'err',
          );
        }

        return {
          region,
          regionLabel,
          summaryLabel: verifiedMeta.summaryLabel,
          executedActions: actionIds,
          executedStructuredActions: verifiedMeta.executedStructuredActions,
          diffs: verifiedMeta.diffs,
          managerReportText: verifiedMeta.managerReportText,
          snapshotCreated: verifiedMeta.snapshotCreated,
          contactsBefore: verifiedMeta.contactsBefore,
          contactsAfter: verifiedPhone.contacts.length,
          deletedContactNames: verifiedMeta.deletedContactNames,
          addedBlockedNames: verifiedMeta.addedBlockedNames,
          cleanedNonArtistsCount: verifiedMeta.cleanedNonArtistsCount,
          syncedAddedArtistsCount: verifiedMeta.syncedAddedArtistsCount,
          removedContacts: verifiedMeta.removedContacts,
          removedPosts: verifiedMeta.removedPosts,
          youtubeCount,
          billboardCount,
          regionalCount,
          spotifyGlobalCount,
          spotifyRegionalCount,
          spotifyViralCount,
          newsCount: verifiedPhone.newsArticles?.length || 0,
          personalBalanceUsd: verifiedPhone.economy?.personalBalanceUsd ?? 0,
          resolvedWarnings,
          remainingIssues,
        };
      } finally {
        setBusyAction(null);
      }
    };

    const applyFixById = (
      id: FixActionId,
      targetRegionOverride?: ShowbizRegionId,
      options?: { silentBanner?: boolean },
    ) => applyFixActions([id], targetRegionOverride, options);

    const runLocalRuleFallback = async (
      text: string,
      fallbackReasonBadge?: string,
    ) => {
      const liveDiags = runShowbizDiagnostics(state, phone);
      const inferred = inferFixActionsFromUserText(
        text,
        liveDiags,
        phone.contacts || [],
      );

      if (inferred.isUndoRequest) {
        handleUndoLastAssistantFix();
        return;
      }

      const shouldDiagnoseOnly =
        inferred.isStatusOnly ||
        (assistantMode === 'diagnose' && !inferred.forceDirectApply);

      if (shouldDiagnoseOnly) {
        const liveIssues = liveDiags.filter((d) => d.severity !== 'ok');
        const regionMeta = getShowbizRegionMeta(activeRegion);
        const econ = ensureShowbizEconomyState(state, phone);
        const studioMetrics = computeShowbizStudioMetrics(econ);
        const managerRep = buildManagerAvailabilityReport(state, phone, econ);
        const proposed =
          inferred.labels.length > 0
            ? `• Đề xuất can thiệp trực tiếp: ${inferred.labels.join(' · ')}.\n  → Bật chế độ "Can thiệp trực tiếp" hoặc thêm cụm "áp dụng trực tiếp" để mình thực thi ngay vào state (có tự lưu snapshot Hoàn tác).`
            : '• Đề xuất: Chưa cần can thiệp vì chưa có lệnh chỉnh sửa cụ thể.';
        const replyLines = [
          `• [Chế độ Chẩn đoán] Rà soát toàn diện Showbiz Phone (${regionMeta.shortLabel}):`,
          liveIssues.length > 0
            ? `• Cảnh báo hiện có (${liveIssues.length}):\n${liveIssues.map((i) => `  - ${i.title}: ${i.detail}`).join('\n')}`
            : '• Hệ thống chuẩn đoán: 0 cảnh báo lỗi.',
          `• Dữ liệu thực tế: Số dư ${formatUsdStandard(econ.personalBalanceUsd)} · Phòng thu ${studioMetrics.equippedCount}/${studioMetrics.equippedItems.length + studioMetrics.unequippedItems.length} thiết bị (${studioMetrics.audioQualityScore}/100 âm thanh, ${(econ.studioWavFiles || []).length} file .wav) · Hợp đồng nhạc đang vướng: ${managerRep.busyMusicCount} (${managerRep.freeSlotsLabel}) · Danh bạ ${phone.contacts?.length || 0}.`,
          proposed,
        ];
        appendPersistedChatMessages([
          {
            id: `a_${Date.now()}`,
            role: 'assistant',
            text: replyLines.join('\n'),
            badges: [
              ...(fallbackReasonBadge ? [fallbackReasonBadge] : []),
              'Chế độ chẩn đoán',
              regionMeta.shortLabel,
            ],
            createdAt: Date.now(),
          },
        ]);
        return;
      }

      const actionsToRun: FixActionId[] =
        inferred.actions.length > 0
          ? inferred.actions
          : inferred.structuredActions.length > 0
            ? []
            : ['all'];
      const detectedLabels =
        inferred.labels.length > 0
          ? inferred.labels
          : ['Đồng bộ toàn diện dữ liệu Showbiz Phone đang bị lệch/thiếu'];

      const result = await applyFixActions(
        actionsToRun,
        inferred.explicitRegion || undefined,
        {
          silentBanner: true,
          busyKey: 'chat_rule',
          structuredActions: inferred.structuredActions,
        },
      );
      if (!result) return;

      const diffBlock =
        result.diffs.length > 0
          ? `• Thay đổi trực tiếp (Cũ → Mới):\n${result.diffs
              .slice(0, 10)
              .map((d) => `  - ${d}`)
              .join('\n')}`
          : `• Đã thực thi: ${result.summaryLabel}`;
      const statusLine = `Khu vực ${result.regionLabel} · TK Cá nhân ${formatUsdStandard(result.personalBalanceUsd)} · Danh bạ ${result.contactsBefore} → ${result.contactsAfter} · YT ${result.youtubeCount}/100 · BB ${result.billboardCount}/100 · Còn ${result.remainingIssues.length} cảnh báo.`;
      const snapshotNotice = result.snapshotCreated
        ? '• An toàn: Đã tạo snapshot trước khi sửa — có thể bấm "Hoàn tác lần sửa của trợ lý" hoặc nhắn "Hoàn tác" bất cứ lúc nào.'
        : '';
      const managerBlock = result.managerReportText
        ? `\n📋 BÁO LẠI QUẢN LÝ (đã cập nhật từ state):\n${result.managerReportText}`
        : '';

      appendPersistedChatMessages([
        {
          id: `a_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          role: 'assistant',
          text: [
            `• Đã nhận diện: ${detectedLabels.join(' + ')}.`,
            diffBlock,
            `• Trạng thái thực tế sau lưu: ${statusLine}`,
            snapshotNotice,
            managerBlock,
          ]
            .filter(Boolean)
            .join('\n'),
          badges: [
            ...(fallbackReasonBadge ? [fallbackReasonBadge] : []),
            'Can thiệp trực tiếp',
            ...(result.snapshotCreated ? ['Có snapshot Hoàn tác'] : []),
          ],
          createdAt: Date.now(),
        },
      ]);
      onShowBanner?.(
        result.summaryLabel,
        result.remainingIssues.length === 0 ? 'info' : 'err',
      );
    };

    const handleSendFixChat = async (overrideText?: string) => {
      const text = (overrideText ?? chatInput).trim();
      if (!text || chatBusy || Boolean(busyAction)) return;

      const userMsg: ShowbizFixChatMessage = {
        id: `u_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        role: 'user',
        text,
        createdAt: Date.now(),
      };
      const recentHistoryForAi = [...chatMessages.slice(-8), userMsg];
      appendPersistedChatMessages([userMsg]);
      if (!overrideText) setChatInput('');
      setChatBusy(true);

      try {
        const liveDiags = runShowbizDiagnostics(state, phone);
        const preInferred = inferFixActionsFromUserText(
          text,
          liveDiags,
          phone.contacts || [],
        );

        // Xử lý lệnh Hoàn tác ngay lập tức không cần gọi mạng
        if (preInferred.isUndoRequest) {
          handleUndoLastAssistantFix();
          return;
        }

        // Nếu chưa cấu hình proxy/endpoint AI thì chạy thẳng bộ rule cục bộ mượt mà
        if (!secondaryRuntime.isReady) {
          await runLocalRuleFallback(text, 'Cục bộ');
          return;
        }

        const regionMeta = getShowbizRegionMeta(activeRegion);
        const econ = ensureShowbizEconomyState(state, phone);
        const studioMetrics = computeShowbizStudioMetrics(econ);
        const managerRep = buildManagerAvailabilityReport(state, phone, econ);
        const contactsListing =
          (phone.contacts || []).length > 0
            ? (phone.contacts || [])
                .slice(0, 50)
                .map(
                  (c) =>
                    `- ${c.name} (${c.handle || '@unknown'}${c.role ? ` · ${c.role}` : ''})`,
                )
                .join('\n')
            : '(Danh bạ hiện đang trống)';
        const releasesListing =
          (phone.musicReleases || []).length > 0
            ? (phone.musicReleases || [])
                .slice(0, 15)
                .map(
                  (r) =>
                    `- "${r.title}" · BB: ${r.billboardCurrentRank ? `#${r.billboardCurrentRank}` : 'Chưa xếp'} · Spotify: ${formatCompactCountDot(r.spotifyStreams || 0)} · YT: ${formatCompactCountDot(r.viewsCount || 0)} · Royalty: ${formatUsdStandard(r.royaltyEarnedUsd || 0)} · Âm thanh: ${r.audioQualityScore ?? '-'} · Lyric: ${(r.lyrics || '').split('\n').filter((l) => l.trim()).length} dòng`,
                )
                .join('\n')
            : '(Chưa có bài phát hành)';
        const contractsListing =
          (econ.contracts || []).length > 0
            ? (econ.contracts || [])
                .slice(0, 15)
                .map(
                  (c) =>
                    `- ${c.partnerName} (${c.roleTitle}) · Trạng thái: ${c.status} · Giá trị: ${formatUsdStandard(c.totalValueUsd)} · Tiến độ: ${c.progressPct}%`,
                )
                .join('\n')
            : '(Chưa có hợp đồng)';
        const studioWavListing =
          (econ.studioWavFiles || []).length > 0
            ? (econ.studioWavFiles || [])
                .slice(0, 10)
                .map(
                  (w) =>
                    `- ${w.fileName} ("${w.title}") · Mix: ${w.mixStatus} · Master: ${w.masterStatus} · Chất lượng: ${w.audioQualityScore}/100 · Released: ${w.releasedToDistro ? 'Có' : 'Chưa'}`,
                )
                .join('\n')
            : '(Chưa có file .wav)';
        const recentStoryTurns = (state.turns || [])
          .slice(-4)
          .map((t, idx) => {
            const u = String(t.user || '').trim().slice(0, 160);
            const a = stripStoryPlanningAndMeta(t.assistant || '')
              .replace(/\s+/g, ' ')
              .trim()
              .slice(0, 320);
            return `[Lượt gần #${idx + 1}] Người chơi: ${u || '(tiếp diễn)'}\nDiễn biến: ${a}`;
          })
          .join('\n');

        const snapshotLines = [
          `CHẾ ĐỘ ĐANG CHỌN TRÊN UI: ${assistantMode === 'diagnose' ? 'CHẨN ĐOÁN (chỉ phân tích & đề xuất, KHÔNG sửa state trừ khi người chơi viết rõ "áp dụng trực tiếp")' : 'CAN THIỆP TRỰC TIẾP (được toàn quyền sửa state ngay khi người chơi yêu cầu)'}`,
          `Khu vực hiện tại: ${activeRegion} (${regionMeta.label})`,
          `- Ngân hàng: TK Cá nhân ${formatUsdStandard(econ.personalBalanceUsd)} · TK Công ty ${formatUsdStandard(econ.companyBalanceUsd)} · BĐS ${econ.realEstate?.length || 0} · Garage ${econ.garage?.length || 0} xe`,
          `- Chỉ số Main: IG ${formatCompactCountDot(fame.instaFollowers)} · YT ${formatCompactCountDot(fame.youtubeSubscribers)} · Spotify ${formatCompactCountDot(fame.spotifyMonthlyListeners)}/tháng`,
          `- Phòng thu Studio ("${econ.studioName || 'Phòng thu riêng'}"): ${studioMetrics.equippedCount}/${studioMetrics.equippedItems.length + studioMetrics.unequippedItems.length} thiết bị đã lắp · Giá trị ${formatUsdStandard(studioMetrics.studioValueUsd)} · Âm thanh ${studioMetrics.audioQualityScore}/100`,
          `- Lịch Quản lý (${managerRep.managerName}): ${managerRep.busyMusicCount} dự án nhạc đang vướng · ${managerRep.freeSlotsLabel}`,
          '',
          `BÀI HÁT ĐÃ PHÁT HÀNH (${phone.musicReleases?.length || 0}):`,
          releasesListing,
          '',
          `HỢP ĐỒNG & LỜI MỜI (${econ.contracts?.length || 0}):`,
          contractsListing,
          '',
          `FILE .WAV TRONG PHÒNG THU (${econ.studioWavFiles?.length || 0}):`,
          studioWavListing,
          '',
          `DANH BẠ SHOWBIZ (${phone.contacts?.length || 0} mục):`,
          contactsListing,
          '',
          `CẢNH BÁO HỆ THỐNG HIỆN TẠI:`,
          ...liveDiags.map(
            (d) => `- [${d.id}] (${d.severity.toUpperCase()}) ${d.title}: ${d.detail}`,
          ),
          ...(recentStoryTurns
            ? ['', '=== LƯỢT TRUYỆN GẦN NHẤT ===', recentStoryTurns]
            : []),
        ].join('\n');

        const historyStr = recentHistoryForAi
          .map((m) => `${m.role === 'user' ? 'Người chơi' : 'Trợ lý'}: ${m.text}`)
          .join('\n');

        const systemPrompt = [
          'Bạn là Trợ lý sửa lỗi toàn quyền can thiệp state (out-of-band) của Showbiz Phone trong Ark Lite.',
          'Bạn có 2 chế độ: (1) diagnose_only (chẩn đoán & đề xuất) khi người chơi chỉ hỏi/kiểm tra hoặc UI đang ở chế độ Chẩn đoán; (2) repair (can thiệp trực tiếp vào state/save) khi người chơi yêu cầu sửa/chỉnh/đặt/đồng bộ/ký/hủy/cập nhật.',
          'TUYỆT ĐỐI KHÔNG nói "đã sửa xong" mà để rỗng cả "structuredActions" lẫn "actions". TUYỆT ĐỐI KHÔNG sửa mạch truyện (turns).',
          '',
          'CÁC LỆNH CAN THIỆP TRỰC TIẾP TRONG "structuredActions":',
          '- { "type": "SYNC_BILLBOARD_ECOSYSTEM", "refreshCharts": true }: Đồng bộ toàn bộ Billboard -> Distro, Spotify, YouTube, Báo chí, MXH & giải ngân Royalty vào Ngân hàng (sửa lỗi kẹt doanh thu $991).',
          '- { "type": "SET_CREATOR_STATS", "instaFollowers": 1500000, "youtubeSubscribers": 900000, "spotifyMonthlyListeners": 2500000 }',
          '- { "type": "SET_FINANCE", "personalBalanceUsd": 500000, "companyBalanceUsd": 200000, "deltaPersonalUsd": 50000, "repairPurchaseSigns": true, "note": "Lý do" }',
          '- { "type": "UPDATE_RELEASE", "titleQuery": "Tên bài", "billboardRank": 12, "spotifyStreams": 15000000, "viewsCount": 10000000, "royaltyEarnedUsd": 65000, "lyrics": "...", "audioQualityScore": 92, "autoSyncEcosystem": true }',
          '- { "type": "UPDATE_CONTRACT", "partnerQuery": "Tên đối tác", "status": "offer|negotiating|active|completed|declined|cancelled", "totalValueUsd": 120000, "progressPct": 100 } (tự cập nhật lại báo cáo Quản lý).',
          '- { "type": "ADD_CONTRACT_OFFER", "partnerName": "Tên", "partnerType": "artist_collab|brand|fashion|record_label", "partnerTier": "mid_tier|top_tier|global_icon", "roleTitle": "Vai trò", "totalValueUsd": 80000, "signImmediately": false }',
          '- { "type": "REFRESH_MANAGER_REPORT" }: Xuất báo cáo lịch trống & hợp đồng đang vướng mới nhất gửi Quản lý.',
          '- { "type": "UPDATE_STUDIO", "studioName": "Tên mới", "equipAllOwned": true, "toggleGearQuery": "Neumann", "wavTitleQuery": "Tên bài", "mixStatus": "mixed", "masterStatus": "mastered", "arrangementStatus": "full_production", "lyrics": "..." }',
          '- { "type": "PATCH_NEWS_SOCIAL", "addNewsHeadline": "...", "addNewsBody": "...", "addNewsOutlet": "...", "deleteNewsQuery": "...", "deletePostQuery": "..." }',
          '- { "type": "UPSERT_NPC_CONTACT", "name": "Tên NPC", "role": "Vai trò", "handle": "@handle", "followers": 500000 }',
          '- { "type": "DELETE_CONTACTS", "names": ["..."] } | { "type": "ADD_TO_BLOCKLIST", "names": ["..."] } | { "type": "CLEAN_NON_ARTISTS" } | { "type": "SYNC_ACTIVE_ARTISTS" }',
          '',
          'Hành động bảo trì nhanh trong "actions": "resync_charts_100", "spotify_missing", "filter_foreign_artists", "reset_world_news", "fix_skewed_data", "all".',
          'Trả về DUY NHẤT 1 JSON object hợp lệ (không markdown):',
          '{ "mode": "repair" | "diagnose_only" | "out_of_scope", "structuredActions": [], "actions": [], "targetRegion": null, "identified": "...", "reply": "Tối đa 2 câu tiếng Việt rõ ràng", "nextStep": "" }',
        ].join('\n');

        const userPrompt = [
          '=== SNAPSHOT TRẠNG THÁI SHOWBIZ PHONE & TRUYỆN ===',
          snapshotLines,
          '',
          '=== HỘI THOẠI GẦN ĐÂY ===',
          historyStr,
          '',
          'Phân tích yêu cầu mới nhất của Người chơi và trả về JSON:',
        ].join('\n');

        const aiRes = await callAiJsonOrTextDetailed(
          secondaryRuntime.effectiveState,
          userPrompt,
          {
            systemPrompt,
            taskSlot: 'showbizPhone',
            modelOverride: secondaryRuntime.model,
            timeoutMs: 24000,
            maxTokens: 900,
            logPrefix: '[ShowbizFixChat]',
          },
        );

        if (!aiRes.ok || !aiRes.text) {
          await runLocalRuleFallback(text, 'Dự phòng cục bộ');
          return;
        }

        const cleanedText = stripModelThinking(aiRes.text);
        const parsed = parseShowbizJsonSafe<AiFixPlanPayload>(
          cleanedText,
          'ShowbizFixChat',
        );
        if (!parsed || typeof parsed !== 'object') {
          await runLocalRuleFallback(text, 'Dự phòng cục bộ');
          return;
        }

        let mode = String(parsed.mode || 'repair').toLowerCase();
        const safeActions = Array.isArray(parsed.actions)
          ? parsed.actions
              .map((a) => String(a || '').trim() as FixActionId)
              .filter((a): a is FixActionId => VALID_FIX_ACTION_SET.has(a))
          : [];
        const aiStructuredActions = parseStructuredActionsFromPayload(
          parsed.structuredActions,
        );
        const mergedStructuredActions: StructuredFixAction[] = [
          ...aiStructuredActions,
          ...preInferred.structuredActions.filter(
            (infAct) =>
              !aiStructuredActions.some((aiAct) => aiAct.type === infAct.type),
          ),
        ];

        const rawTargetRegion =
          typeof parsed.targetRegion === 'string'
            ? (parsed.targetRegion.trim() as ShowbizRegionId)
            : null;
        const safeTargetRegion =
          rawTargetRegion && VALID_REGION_SET.has(rawTargetRegion)
            ? rawTargetRegion
            : preInferred.explicitRegion || undefined;
        const modelShortTag = `AI · ${(aiRes.modelUsed || secondaryRuntime.model).split('/').pop() || 'Flash'}`;

        // Tôn trọng chế độ Chẩn đoán trên UI trừ khi người dùng viết rõ "áp dụng trực tiếp"
        if (assistantMode === 'diagnose' && !preInferred.forceDirectApply) {
          mode = 'diagnose_only';
        } else {
          const replyClaimsMutated =
            typeof parsed.reply === 'string' &&
            /(đã sửa|đã xóa|đã xoá|đã chặn|đã đồng bộ|đã bù đủ|đã khởi tạo|đã vá|đã xử lý|đã cập nhật|đã lọc|đã dọn|đã đặt|đã chỉnh|hoàn tất)/i.test(
              parsed.reply,
            );
          if (
            mode !== 'out_of_scope' &&
            (preInferred.wantsRepair ||
              replyClaimsMutated ||
              safeActions.length > 0 ||
              mergedStructuredActions.length > 0)
          ) {
            mode = 'repair';
          }
        }

        // Chế độ chỉ chẩn đoán
        if (mode === 'diagnose_only' || mode === 'out_of_scope') {
          const liveIssues = liveDiags.filter((d) => d.severity !== 'ok');
          const proposedHints = [
            ...mergedStructuredActions.map((a) => a.type),
            ...safeActions,
          ];
          const parts = [
            parsed.identified ? `• Đã nhận diện: ${parsed.identified}` : '',
            parsed.reply ? `• Chẩn đoán: ${parsed.reply}` : '',
            proposedHints.length > 0
              ? `• Hành động đề xuất (${proposedHints.join(', ')}): Chuyển sang "Can thiệp trực tiếp" hoặc nhắn kèm "áp dụng trực tiếp" để thực thi ngay vào state.`
              : '',
            `• Số liệu hiện tại: TK Cá nhân ${formatUsdStandard(econ.personalBalanceUsd)} · Danh bạ ${phone.contacts?.length || 0} · BB ${econ.billboard?.length || 0}/100 · ${liveIssues.length} cảnh báo.`,
            parsed.nextStep ? `• Gợi ý tiếp theo: ${parsed.nextStep}` : '',
          ].filter(Boolean);
          appendPersistedChatMessages([
            {
              id: `a_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              role: 'assistant',
              text:
                parts.join('\n') ||
                'Mình đã hoàn tất chẩn đoán. Bạn có thể chuyển sang "Can thiệp trực tiếp" để áp dụng sửa ngay vào state.',
              badges: [
                modelShortTag,
                mode === 'out_of_scope' ? 'Ngoài phạm vi state' : 'Chế độ chẩn đoán',
                `${liveIssues.length} cảnh báo`,
              ],
              createdAt: Date.now(),
            },
          ]);
          return;
        }

        // Chế độ can thiệp trực tiếp vào state
        const mergedActions = Array.from(
          new Set<FixActionId>([...safeActions, ...preInferred.actions]),
        );
        const actionsToExecute: FixActionId[] =
          mergedActions.length > 0
            ? mergedActions
            : mergedStructuredActions.length > 0
              ? []
              : ['all'];

        const result = await applyFixActions(
          actionsToExecute,
          safeTargetRegion,
          {
            silentBanner: true,
            busyKey: 'chat_ai',
            structuredActions: mergedStructuredActions,
          },
        );
        if (!result) {
          await runLocalRuleFallback(text, 'Dự phòng cục bộ');
          return;
        }

        const diffLines =
          result.diffs.length > 0
            ? `• Thay đổi trực tiếp (Cũ → Mới):\n${result.diffs
                .slice(0, 12)
                .map((d) => `  - ${d}`)
                .join('\n')}`
            : `• Đã thực thi vào state: ${result.summaryLabel}`;
        const statusLine = `Khu vực ${result.regionLabel} · TK Cá nhân ${formatUsdStandard(result.personalBalanceUsd)} · Danh bạ ${result.contactsBefore} → ${result.contactsAfter} · YT ${result.youtubeCount}/100 · BB ${result.billboardCount}/100 · Còn ${result.remainingIssues.length} cảnh báo.`;
        const snapshotNotice = result.snapshotCreated
          ? '• Snapshot Hoàn tác: Đã lưu tự động trước khi sửa (bấm "Hoàn tác lần sửa của trợ lý" nếu muốn khôi phục).'
          : '';
        const managerBlock = result.managerReportText
          ? `\n📋 BÁO LẠI QUẢN LÝ (đã làm mới từ state):\n${result.managerReportText}`
          : '';

        const finalLines = [
          parsed.identified ? `• Đã nhận diện: ${parsed.identified}` : '',
          parsed.reply ? `• Trợ lý: ${parsed.reply}` : '',
          diffLines,
          `• Trạng thái thực tế sau lưu: ${statusLine}`,
          snapshotNotice,
          parsed.nextStep ? `• Gợi ý: ${parsed.nextStep}` : '',
          managerBlock,
        ].filter(Boolean);

        appendPersistedChatMessages([
          {
            id: `a_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            role: 'assistant',
            text: finalLines.join('\n'),
            badges: [
              modelShortTag,
              'Can thiệp trực tiếp',
              ...(result.snapshotCreated ? ['Có snapshot Hoàn tác'] : []),
              result.remainingIssues.length === 0
                ? '0 cảnh báo'
                : `Còn ${result.remainingIssues.length} cảnh báo`,
            ],
            createdAt: Date.now(),
          },
        ]);
        onShowBanner?.(
          result.summaryLabel,
          result.remainingIssues.length === 0 ? 'info' : 'err',
        );
      } catch {
        // Fallback an toàn nếu model phụ lỗi mạng/quota/JSON để tuyệt đối không văng modal
        await runLocalRuleFallback(text, 'Dự phòng cục bộ');
      } finally {
        setChatBusy(false);
      }
    };

    const handleApplyCalibration = () => {
      const nextRegion = selectedRegion;
      const safeInsta = Math.max(0, Math.round(instaDraft || 0));
      const safeYt = Math.max(0, Math.round(ytDraft || 0));
      const safeSp = Math.max(0, Math.round(spDraft || 0));

      onUpdatePhone((prev) => {
        const prevStats = prev.creatorStats;
        const calDiffs = [
          `Khu vực: ${prev.activeRegion || activeRegion} → ${nextRegion}`,
          `Instagram: ${formatCompactCountDot(prevStats?.instaFollowers ?? fame.instaFollowers)} → ${formatCompactCountDot(safeInsta)}`,
          `YouTube: ${formatCompactCountDot(prevStats?.youtubeSubscribers ?? fame.youtubeSubscribers)} → ${formatCompactCountDot(safeYt)}`,
          `Spotify Listeners: ${formatCompactCountDot(prevStats?.spotifyMonthlyListeners ?? fame.spotifyMonthlyListeners)} → ${formatCompactCountDot(safeSp)}`,
        ];
        const snap = createAssistantUndoSnapshot(
          prev,
          `Hiệu chỉnh Fame & Khu vực (${getShowbizRegionMeta(nextRegion).shortLabel})`,
          calDiffs,
        );
        const patched: ShowbizPhoneState = {
          ...prev,
          activeRegion: nextRegion,
          assistantUndoSnapshot: snap,
          manualStatsOverride: {
            instaFollowers: safeInsta,
            youtubeSubscribers: safeYt,
            spotifyMonthlyListeners: safeSp,
            ...(prev.manualStatsOverride?.startingTrackTitle
              ? { startingTrackTitle: prev.manualStatsOverride.startingTrackTitle }
              : {}),
          },
          creatorStats: {
            ...(prev.creatorStats || {
              instaFollowers: safeInsta,
              youtubeSubscribers: safeYt,
              lastSyncedAt: Date.now(),
            }),
            instaFollowers: safeInsta,
            youtubeSubscribers: safeYt,
            spotifyMonthlyListeners: safeSp,
            activeRegion: nextRegion,
            lastSyncedAt: Date.now(),
          },
        };
        const ytSynced = syncYoutubeSubLeaderboard(state, patched, {
          forceRebuildRegion: true,
        });
        const withYt: ShowbizPhoneState = {
          ...patched,
          creatorStats: ytSynced.creatorStats,
          youtubeSubLeaderboard: ytSynced.leaderboard,
          lastYoutubeBoardUpdatedAt: ytSynced.updatedAt,
        };
        return {
          ...withYt,
          spotifyCharts: buildRegionSpotifyCharts(state, withYt),
          lastSpotifyUpdatedAt: Date.now(),
          economy: refreshShowbizChartsAndMarket(state, withYt, 'charts'),
        };
      });

      onShowBanner?.(
        `Đã hiệu chỉnh khu vực ${getShowbizRegionMeta(nextRegion).shortLabel} · IG ${formatCompactCountDot(safeInsta)} · YT ${formatCompactCountDot(safeYt)} · Spotify ${formatCompactCountDot(safeSp)} (đã lưu snapshot hoàn tác).`,
        'info',
      );
    };

    return (
      <div
        className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-2 sm:items-center sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Trợ lý sửa lỗi trong game"
      >
        <div className="flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-white/[0.12] bg-[#0c1324] text-slate-100 shadow-2xl">
          {/* Modal Header */}
          <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] bg-[#101829] px-4 py-3">
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/35">
                <Wrench className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold text-white">
                  Trợ lý sửa lỗi · Showbiz Phone
                </h3>
                <p className="truncate text-[10.5px] text-slate-400">
                  Chat mô tả lỗi &amp; vá trạng thái ngoài mạch truyện
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-slate-300 hover:bg-white/[0.12] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Sub-Tabs */}
          <div className="grid grid-cols-2 gap-1 border-b border-white/[0.06] bg-[#090f1d] p-2">
            <button
              type="button"
              onClick={() => setTab('diagnostics')}
              className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-colors ${
                tab === 'diagnostics'
                  ? 'bg-amber-500/22 text-amber-100 ring-1 ring-amber-400/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Quét &amp; Sửa lỗi ({issueCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('calibrate')}
              className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-colors ${
                tab === 'calibrate'
                  ? 'bg-sky-500/22 text-sky-100 ring-1 ring-sky-400/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sliders className="h-3.5 w-3.5" />
              <span>Hiệu chỉnh nhanh</span>
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5">
            {tab === 'diagnostics' ? (
              <>
                {/* Thanh chọn chế độ Chẩn đoán vs Can thiệp trực tiếp + Nút Hoàn tác Snapshot */}
                <div className="space-y-2 rounded-2xl border border-indigo-400/25 bg-[#101829] p-3">
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setAssistantMode('diagnose')}
                      className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl px-2.5 text-[11px] font-bold ring-1 ring-inset transition-colors ${
                        assistantMode === 'diagnose'
                          ? 'bg-sky-500/25 text-sky-100 ring-sky-400/50'
                          : 'bg-white/[0.04] text-slate-400 ring-white/[0.08] hover:text-slate-200'
                      }`}
                    >
                      <SearchCheck className="h-3.5 w-3.5 shrink-0" />
                      <span>Chế độ chẩn đoán</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAssistantMode('apply')}
                      className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl px-2.5 text-[11px] font-bold ring-1 ring-inset transition-colors ${
                        assistantMode === 'apply'
                          ? 'bg-amber-500/25 text-amber-100 ring-amber-400/55'
                          : 'bg-white/[0.04] text-slate-400 ring-white/[0.08] hover:text-slate-200'
                      }`}
                    >
                      <Zap className="h-3.5 w-3.5 shrink-0" />
                      <span>Can thiệp trực tiếp</span>
                    </button>
                  </div>
                  <p className="text-[10.5px] leading-relaxed text-slate-400">
                    {assistantMode === 'diagnose'
                      ? 'Đang ở chế độ Chẩn đoán: Trợ lý chỉ phân tích, báo lỗi & đề xuất phương án (không tự đổi state).'
                      : 'Đang ở chế độ Can thiệp trực tiếp: Thực thi thẳng lên state/save (Showbiz, BXH, Doanh thu, MXH, Báo chí, NPC, Hợp đồng, Studio/Lyric), tự tạo snapshot Hoàn tác & báo rõ Cũ → Mới.'}
                  </p>

                  {phone.assistantUndoSnapshot && (
                    <div className="rounded-xl border border-rose-400/30 bg-rose-500/[0.08] p-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="truncate text-[11px] font-bold text-rose-100">
                            Snapshot trước lần sửa gần nhất
                          </div>
                          <div className="truncate text-[10px] text-rose-200/80">
                            {phone.assistantUndoSnapshot.label}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={Boolean(busyAction) || chatBusy}
                          onClick={() => handleUndoLastAssistantFix()}
                          className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg bg-rose-500/30 px-2.5 text-[11px] font-bold text-rose-50 ring-1 ring-inset ring-rose-400/50 hover:bg-rose-500/45 disabled:opacity-50 whitespace-nowrap"
                        >
                          <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                          <span>Hoàn tác lần sửa của trợ lý</span>
                        </button>
                      </div>
                      {phone.assistantUndoSnapshot.diffs &&
                        phone.assistantUndoSnapshot.diffs.length > 0 && (
                          <div className="mt-1.5 space-y-0.5 text-[10px] text-rose-100/85">
                            {phone.assistantUndoSnapshot.diffs
                              .slice(0, 3)
                              .map((diffLine, idx) => (
                                <div key={`undo_d_${idx}`} className="truncate">
                                  • {diffLine}
                                </div>
                              ))}
                          </div>
                        )}
                    </div>
                  )}
                </div>

                {/* 6 Tùy chọn Làm sạch & Can thiệp nhanh — lưu bền vững, có snapshot hoàn tác */}
                <div className="space-y-2 rounded-2xl border border-amber-400/20 bg-[#101829] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white">
                        Làm sạch &amp; Sửa lỗi Showbiz nhanh
                      </div>
                      <div className="mt-0.5 text-[10.5px] text-slate-400">
                        Khu vực:{' '}
                        <strong className="text-sky-200">
                          {getShowbizRegionMeta(activeRegion).shortLabel}
                        </strong>{' '}
                        · Lưu vào save, có snapshot hoàn tác
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={Boolean(busyAction) || chatBusy}
                      onClick={() => void applyFixById('all')}
                      className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-xl bg-amber-500/25 px-2.5 text-[11px] font-bold text-amber-100 ring-1 ring-inset ring-amber-400/45 hover:bg-amber-500/35 disabled:opacity-50 whitespace-nowrap"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>
                        {busyAction === 'all' ? 'Đang sửa...' : 'Sửa tất cả'}
                      </span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      disabled={Boolean(busyAction) || chatBusy}
                      onClick={() =>
                        void applyFixActions([], undefined, {
                          busyKey: 'sync_bb_eco',
                          structuredActions: [
                            { type: 'SYNC_BILLBOARD_ECOSYSTEM', refreshCharts: true },
                          ],
                        })
                      }
                      className="flex min-h-[54px] flex-col items-start justify-center rounded-xl bg-emerald-500/16 px-2.5 py-2 text-left text-emerald-100 ring-1 ring-inset ring-emerald-400/35 transition-colors hover:bg-emerald-500/26 disabled:opacity-50"
                    >
                      <div className="flex w-full items-center gap-1.5">
                        {busyAction === 'sync_bb_eco' ? (
                          <RefreshCw className="h-3.5 w-3.5 shrink-0 animate-spin" />
                        ) : (
                          <Zap className="h-3.5 w-3.5 shrink-0" />
                        )}
                        <span className="text-[11px] font-bold leading-tight">
                          Đồng bộ Billboard → Bank
                        </span>
                      </div>
                      <span className="mt-0.5 line-clamp-1 text-[9.5px] text-slate-300/85">
                        Distro · Spotify · YT · Báo · Royalty
                      </span>
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(busyAction) || chatBusy}
                      onClick={() =>
                        void handleSendFixChat(
                          'Cập nhật & xuất báo cáo lịch trống gửi Quản lý',
                        )
                      }
                      className="flex min-h-[54px] flex-col items-start justify-center rounded-xl bg-indigo-500/16 px-2.5 py-2 text-left text-indigo-100 ring-1 ring-inset ring-indigo-400/35 transition-colors hover:bg-indigo-500/26 disabled:opacity-50"
                    >
                      <div className="flex w-full items-center gap-1.5">
                        <ClipboardList className="h-3.5 w-3.5 shrink-0" />
                        <span className="text-[11px] font-bold leading-tight">
                          Xuất báo cáo Quản lý
                        </span>
                      </div>
                      <span className="mt-0.5 line-clamp-1 text-[9.5px] text-slate-300/85">
                        HĐ đang vướng &amp; lịch còn trống
                      </span>
                    </button>
                    {(
                      [
                        {
                          id: 'resync_charts_100' as const,
                          label: 'Đồng bộ hóa lại BXH 1-100',
                          desc: 'YouTube · Spotify · Billboard · Melon',
                          icon: BarChart3,
                          accent:
                            'bg-sky-500/14 text-sky-100 ring-sky-400/30 hover:bg-sky-500/24',
                        },
                        {
                          id: 'filter_foreign_artists' as const,
                          label: 'Lọc bỏ nghệ sĩ ngoại lai',
                          desc: 'Xóa kênh/tin lệch khu vực',
                          icon: FilterX,
                          accent:
                            'bg-rose-500/14 text-rose-100 ring-rose-400/30 hover:bg-rose-500/24',
                        },
                        {
                          id: 'reset_world_news' as const,
                          label: 'Tái thiết lập tin tức thế giới',
                          desc: 'Báo chí & Trending cân bằng',
                          icon: Newspaper,
                          accent:
                            'bg-emerald-500/14 text-emerald-100 ring-emerald-400/30 hover:bg-emerald-500/24',
                        },
                        {
                          id: 'fix_skewed_data' as const,
                          label: 'Sửa dữ liệu bị lệch',
                          desc: 'Tiền tệ · Tài sản · Chỉ số · Rác',
                          icon: DatabaseZap,
                          accent:
                            'bg-amber-500/14 text-amber-100 ring-amber-400/30 hover:bg-amber-500/24',
                        },
                      ] as const
                    ).map((act) => {
                      const Icon = act.icon;
                      const isRunning = busyAction === act.id;
                      return (
                        <button
                          key={act.id}
                          type="button"
                          disabled={Boolean(busyAction) || chatBusy}
                          onClick={() => void applyFixById(act.id)}
                          className={`flex min-h-[54px] flex-col items-start justify-center rounded-xl px-2.5 py-2 text-left ring-1 ring-inset transition-colors disabled:opacity-50 ${act.accent}`}
                        >
                          <div className="flex w-full items-center gap-1.5">
                            {isRunning ? (
                              <RefreshCw className="h-3.5 w-3.5 shrink-0 animate-spin" />
                            ) : (
                              <Icon className="h-3.5 w-3.5 shrink-0" />
                            )}
                            <span className="text-[11px] font-bold leading-tight">
                              {act.label}
                            </span>
                          </div>
                          <span className="mt-0.5 line-clamp-1 text-[9.5px] text-slate-300/85">
                            {act.desc}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {phone.lastMaintenanceSummary && (
                    <div className="flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-2.5 py-1.5 text-[10.5px] text-emerald-200 ring-1 ring-emerald-400/20">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                      <span className="truncate">
                        {phone.lastMaintenanceSummary}
                      </span>
                    </div>
                  )}
                </div>

                {/* Khung chat tương tác trực tiếp mô tả lỗi (lưu vĩnh viễn + thực thi trực tiếp vào state) */}
                <div className="space-y-2 rounded-2xl border border-sky-400/25 bg-[#101829] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-1.5 text-xs font-bold text-sky-100">
                      <MessageSquareText className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                      <span className="truncate">Trợ lý AI sửa lỗi trực tiếp</span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span
                        title={
                          secondaryRuntime.isReady
                            ? `Dùng model phụ: ${secondaryRuntime.model}`
                            : 'Chưa cấu hình Proxy URL — dùng bộ tự sửa cục bộ'
                        }
                        className="max-w-[130px] truncate text-[10px] font-semibold text-sky-200/90"
                      >
                        {secondaryRuntime.isReady
                          ? secondaryRuntime.model.split('/').pop()
                          : 'Tự sửa cục bộ'}
                      </span>
                      {(phone.assistantChatHistory?.length || 0) > 0 && (
                        <button
                          type="button"
                          disabled={chatBusy || Boolean(busyAction)}
                          onClick={handleClearChatHistory}
                          title="Xóa lịch sử chat"
                          className="inline-flex min-h-[28px] shrink-0 items-center gap-1 rounded-lg bg-white/[0.06] px-2 text-[10px] font-semibold text-slate-300 ring-1 ring-inset ring-white/[0.09] hover:bg-rose-500/20 hover:text-rose-200 disabled:opacity-45 whitespace-nowrap"
                        >
                          <Trash2 className="h-3 w-3 shrink-0" />
                          <span>Xóa lịch sử chat</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Lịch sử chat ngắn gọn */}
                  <div
                    ref={chatScrollRef}
                    className="max-h-[195px] space-y-2 overflow-y-auto rounded-xl border border-white/[0.06] bg-[#080d1a] p-2.5"
                  >
                    {chatMessages.map((msg) => {
                      const isUser = msg.role === 'user';
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${
                            isUser ? 'items-end' : 'items-start'
                          }`}
                        >
                          <div
                            className={`max-w-[92%] rounded-2xl px-2.5 py-2 text-[11px] leading-relaxed whitespace-pre-line ${
                              isUser
                                ? 'rounded-br-md bg-sky-500/25 text-sky-50 ring-1 ring-sky-400/35'
                                : 'rounded-bl-md bg-white/[0.06] text-slate-200 ring-1 ring-white/[0.08]'
                            }`}
                          >
                            {!isUser && (
                              <div className="mb-1 flex items-center gap-1 text-[10px] font-bold text-amber-300">
                                <Bot className="h-3 w-3 shrink-0" />
                                <span>Trợ lý sửa lỗi</span>
                              </div>
                            )}
                            <div>{msg.text}</div>
                            {msg.badges && msg.badges.length > 0 && (
                              <div className="mt-1.5 flex flex-wrap gap-1">
                                {msg.badges.map((b, idx) => (
                                  <span
                                    key={`${msg.id}_b_${idx}`}
                                    className="rounded-md bg-white/[0.07] px-1.5 py-0.5 text-[9.5px] font-semibold text-slate-200"
                                  >
                                    {b}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    {chatBusy && (
                      <div className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.06] px-2.5 py-1.5 text-[10.5px] text-amber-200">
                        <RefreshCw className="h-3 w-3 animate-spin" />
                        <span>Đang chẩn đoán &amp; áp dụng bản sửa...</span>
                      </div>
                    )}
                  </div>

                  {/* Gợi ý mô tả lỗi nhanh 1 chạm */}
                  <div className="no-scrollbar flex items-center gap-1 overflow-x-auto pb-0.5">
                    {FIX_CHAT_QUICK_PROMPTS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        disabled={chatBusy || Boolean(busyAction)}
                        onClick={() => void handleSendFixChat(chip)}
                        className="shrink-0 rounded-lg bg-white/[0.06] px-2 py-1 text-[10px] font-medium text-slate-300 ring-1 ring-inset ring-white/[0.09] transition-colors hover:bg-sky-500/20 hover:text-sky-100 disabled:opacity-50"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>

                  {/* Ô nhập & nút Gửi */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void handleSendFixChat();
                    }}
                    className="flex items-center gap-1.5"
                  >
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      disabled={chatBusy || Boolean(busyAction)}
                      placeholder="VD: Xóa Lexus LX, Wav LAB · lọc tên rác · đồng bộ nghệ sĩ..."
                      className="min-h-[38px] min-w-0 flex-1 rounded-xl bg-[#090f1d] px-3 text-[11.5px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50 disabled:opacity-60"
                    />
                    <button
                      type="submit"
                      disabled={
                        !chatInput.trim() || chatBusy || Boolean(busyAction)
                      }
                      className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1 rounded-xl bg-sky-500 px-3 text-[11.5px] font-bold text-slate-950 transition-colors hover:bg-sky-400 disabled:opacity-45"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>Gửi</span>
                    </button>
                  </form>
                </div>

                {/* Danh sách thẻ chẩn đoán hiện có */}
                <div className="space-y-2">
                  {diagnostics.map((item) => {
                    const isOk = item.severity === 'ok';
                    const isErr = item.severity === 'error';
                    return (
                      <div
                        key={item.id}
                        className={`rounded-2xl border p-3 ${
                          isOk
                            ? 'border-emerald-400/20 bg-emerald-500/[0.06]'
                            : isErr
                              ? 'border-rose-400/30 bg-rose-500/[0.08]'
                              : 'border-amber-400/25 bg-amber-500/[0.07]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 items-start gap-2">
                            {isOk ? (
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                            ) : (
                              <AlertTriangle
                                className={`mt-0.5 h-4 w-4 shrink-0 ${
                                  isErr ? 'text-rose-400' : 'text-amber-300'
                                }`}
                              />
                            )}
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-white">
                                {item.title}
                              </div>
                              <p className="mt-0.5 text-[11px] leading-relaxed text-slate-300">
                                {item.detail}
                              </p>
                            </div>
                          </div>
                          {item.canAutoFix && (
                            <button
                              type="button"
                              disabled={Boolean(busyAction) || chatBusy}
                              onClick={() => void applyFixById(item.id)}
                              className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg bg-white/[0.09] px-2.5 text-[11px] font-semibold text-white ring-1 ring-white/[0.14] hover:bg-white/[0.16] disabled:opacity-50 whitespace-nowrap"
                            >
                              <RefreshCw
                                className={`h-3 w-3 ${
                                  busyAction === item.id ? 'animate-spin' : ''
                                }`}
                              />
                              <span>Sửa</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="space-y-3">
                {/* Region Picker */}
                <div className="space-y-1.5 rounded-2xl border border-white/[0.08] bg-[#101829] p-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-sky-200">
                    <Globe2 className="h-3.5 w-3.5" />
                    <span>Đổi khu vực / thị trường địa lý</span>
                  </div>
                  <select
                    value={selectedRegion}
                    onChange={(e) =>
                      setSelectedRegion(e.target.value as ShowbizRegionId)
                    }
                    className="min-h-[40px] w-full rounded-xl bg-[#090f1d] px-3 text-xs font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
                  >
                    {SHOWBIZ_REGION_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <p className="text-[10.5px] text-slate-400">
                    Đổi khu vực sẽ tự xây dựng lại BXH YouTube 1–100, Spotify 1–100 và BXH khu vực cho khớp bối cảnh mới.
                  </p>
                </div>

                {/* Fame Preset Quick Fill */}
                <div className="space-y-2 rounded-2xl border border-white/[0.08] bg-[#101829] p-3">
                  <div className="text-xs font-bold text-slate-100">
                    Hiệu chỉnh Fame · Follow · Sub · Spotify Listeners
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {STARTING_FAME_PRESETS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setInstaDraft(p.instaFollowers);
                          setYtDraft(p.youtubeSubscribers);
                          setSpDraft(p.spotifyMonthlyListeners);
                        }}
                        className="rounded-lg bg-white/[0.06] px-2 py-1 text-[10.5px] font-semibold text-slate-200 ring-1 ring-white/[0.1] hover:bg-sky-500/20 hover:text-sky-100"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-2 pt-1">
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold text-slate-300">
                        Instagram Followers
                      </span>
                      <CurrencyInput
                        value={instaDraft}
                        onChangeValue={setInstaDraft}
                        allowDecimal={false}
                        zeroAsEmpty={false}
                        className="min-h-[38px] w-full rounded-xl bg-[#090f1d] px-3 text-xs font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold text-slate-300">
                        YouTube Subscribers
                      </span>
                      <CurrencyInput
                        value={ytDraft}
                        onChangeValue={setYtDraft}
                        allowDecimal={false}
                        zeroAsEmpty={false}
                        className="min-h-[38px] w-full rounded-xl bg-[#090f1d] px-3 text-xs font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold text-slate-300">
                        Spotify Monthly Listeners
                      </span>
                      <CurrencyInput
                        value={spDraft}
                        onChangeValue={setSpDraft}
                        allowDecimal={false}
                        zeroAsEmpty={false}
                        className="min-h-[38px] w-full rounded-xl bg-[#090f1d] px-3 text-xs font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
                      />
                    </label>
                  </div>

                  <button
                    type="button"
                    onClick={handleApplyCalibration}
                    className="mt-1 flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-sky-500/25 px-4 text-xs font-bold text-sky-50 ring-1 ring-inset ring-sky-400/45 hover:bg-sky-500/35"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Áp dụng hiệu chỉnh &amp; Đồng bộ BXH 1–100</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  });
ShowbizFixAssistantModal.displayName = 'ShowbizFixAssistantModal';
