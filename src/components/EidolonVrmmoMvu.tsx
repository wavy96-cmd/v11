import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Backpack,
  Check,
  Clock,
  Coins,
  Compass,
  Flame,
  Gamepad2,
  Globe,
  Heart,
  Lock,
  LogIn,
  LogOut,
  MapPin,
  Pencil,
  ScrollText,
  Shield,
  Sparkles,
  Swords,
  Users,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import type { MvuEidolonVrmmoMeta, MvuSnapshot } from '../types/ark';
import {
  EIDOLON_EQUIPMENT_SLOT_META,
  computeEidolonLockoutState,
  countEquippedEidolonSlots,
  createDefaultEidolonVrmmoMeta,
  dedupeRepeatedText,
  deduplicateEidolonPartyRelations,
  formatEidolonHudRegionLine,
  formatEidolonRealWorldContextTag,
  isEmptyEidolonEquipmentSlot,
  sanitizeEidolonEquipmentState,
  sanitizeEidolonVrmmoMeta,
} from '../utils/eidolonVrmmoMvuHelper';
import {
  sanitizeXianxiaVrmmoMeta,
  syncXianxiaVrmmoSnapshotFromMeta,
} from '../utils/xianxiaVrmmoHelper';
import { ResolvedAvatarImage } from './ResolvedAvatarImage';

interface EidolonVrmmoMvuProps {
  snapshot: MvuSnapshot | null;
  mcName: string;
  mcAvatarData?: string;
  storyDateLabel?: string;
  currentPageIndex: number;
  sourcePageIndex: number | null;
  isLiveStream?: boolean;
  onClose: () => void;
  onInjectAction?: (text: string) => void;
  onUpdateSnapshot?: (nextSnapshot: MvuSnapshot, notice?: string) => void;
}

type EidolonTabId = 'character' | 'gear' | 'reallife';

const TIER_ORDER = ['Bậc 1', 'Bậc 2', 'Bậc 3', 'Bậc 4'] as const;

const RANK_COLOR: Record<string, string> = {
  'Sơ cấp': 'text-slate-300 border-slate-500/40 bg-slate-500/15',
  'Trung cấp': 'text-sky-200 border-sky-400/40 bg-sky-500/15',
  'Cao cấp': 'text-amber-200 border-amber-400/40 bg-amber-500/15',
  'Bậc thầy': 'text-emerald-200 border-emerald-400/50 bg-emerald-500/20',
};

const QUEST_RANK_STYLE: Record<string, string> = {
  S: 'border-rose-400/60 bg-rose-500/20 text-rose-200',
  A: 'border-amber-400/60 bg-amber-500/20 text-amber-200',
  B: 'border-violet-400/50 bg-violet-500/20 text-violet-200',
  C: 'border-sky-400/50 bg-sky-500/15 text-sky-200',
  D: 'border-teal-400/40 bg-teal-500/15 text-teal-200',
  E: 'border-slate-400/40 bg-slate-500/15 text-slate-200',
  F: 'border-slate-500/40 bg-slate-600/20 text-slate-300',
};

const QUALITY_BADGE_STYLE: Record<string, string> = {
  'Thần Thoại': 'border-rose-400/60 bg-rose-500/20 text-rose-200',
  'Truyền Thuyết': 'border-amber-400/60 bg-amber-500/20 text-amber-200',
  'Sử Thi': 'border-violet-400/55 bg-violet-500/20 text-violet-200',
  'Hiếm': 'border-sky-400/50 bg-sky-500/15 text-sky-200',
  'Tốt': 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200',
  'Khá': 'border-teal-400/45 bg-teal-500/15 text-teal-200',
  'Thường': 'border-slate-400/35 bg-slate-500/15 text-slate-200',
  'Cổ Bảo': 'border-rose-400/60 bg-rose-500/20 text-rose-200',
  'Pháp Bảo': 'border-amber-400/60 bg-amber-500/20 text-amber-200',
  'Cực Phẩm Linh Khí': 'border-violet-400/55 bg-violet-500/20 text-violet-200',
  'Thượng Phẩm Linh Khí': 'border-sky-400/50 bg-sky-500/15 text-sky-200',
  'Trung Phẩm Linh Khí': 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200',
  'Hạ Phẩm Linh Khí': 'border-teal-400/45 bg-teal-500/15 text-teal-200',
  'Phàm Phẩm': 'border-slate-400/35 bg-slate-500/15 text-slate-200',
};

export function EidolonVrmmoMvu({
  snapshot,
  mcName,
  mcAvatarData,
  storyDateLabel,
  currentPageIndex,
  sourcePageIndex,
  isLiveStream,
  onClose,
  onInjectAction,
  onUpdateSnapshot,
}: EidolonVrmmoMvuProps) {
  const [activeTab, setActiveTab] = useState<EidolonTabId>('character');
  const [isHeaderExpanded, setIsHeaderExpanded] = useState(false);
  const [liveTickSec, setLiveTickSec] = useState(0);
  const [isEditingTraits, setIsEditingTraits] = useState(false);
  const [traitDraft, setTraitDraft] = useState({
    spiritRoot: '',
    daoEmbryo: '',
    physique: '',
    rootBone: '',
  });
  const [traitSavedNotice, setTraitSavedNotice] = useState<string | null>(null);

  const meta: MvuEidolonVrmmoMeta = useMemo(() => {
    if (snapshot?.eidolonVrmmo) {
      if (snapshot.eidolonVrmmo.modeVariant === 'xianxia_vrmmo') {
        return sanitizeXianxiaVrmmoMeta(snapshot.eidolonVrmmo);
      }
      return sanitizeEidolonVrmmoMeta(snapshot.eidolonVrmmo);
    }
    return createDefaultEidolonVrmmoMeta(undefined, mcName);
  }, [snapshot?.eidolonVrmmo, mcName]);

  const isXianxia = meta.modeVariant === 'xianxia_vrmmo';
  const realmDisplay = isXianxia
    ? [meta.cultivationRealm || 'Luyện Khí', meta.cultivationSubStage || 'Tầng 1']
        .filter(Boolean)
        .join(' · ')
    : `Lv.${meta.level}`;
  const realmProgressPct = Math.max(
    0,
    Math.min(100, Math.round(meta.realmProgress ?? 0)),
  );

  const normalizedEquipment = useMemo(
    () => sanitizeEidolonEquipmentState(meta.equipment),
    [meta.equipment],
  );
  const equippedSlotCount = useMemo(
    () => countEquippedEidolonSlots(normalizedEquipment),
    [normalizedEquipment],
  );

  // Live 1-second timer for active 24h death lockout countdown
  const initialLockCheck = useMemo(
    () => computeEidolonLockoutState(meta.realDatetime, meta.accountLockoutUntil, 0),
    [meta.realDatetime, meta.accountLockoutUntil],
  );

  useEffect(() => {
    setLiveTickSec(0);
    if (!initialLockCheck.isLocked) return;
    const timer = window.setInterval(() => {
      setLiveTickSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [initialLockCheck.isLocked, meta.realDatetime, meta.accountLockoutUntil]);

  const lockoutState = useMemo(
    () =>
      computeEidolonLockoutState(
        meta.realDatetime,
        meta.accountLockoutUntil,
        liveTickSec,
      ),
    [meta.realDatetime, meta.accountLockoutUntil, liveTickSec],
  );

  const evolutionSteps = useMemo(() => {
    const parts = (meta.evolutionPath || '')
      .split(/\s*(?:→|->|>)\s*/)
      .map((p) => p.trim())
      .filter(Boolean);
    return parts.length > 0 ? parts : [meta.currentClass];
  }, [meta.evolutionPath, meta.currentClass]);

  const activeTierIdx = Math.max(0, TIER_ORDER.indexOf(meta.classTier));
  const hpPct = Math.max(
    0,
    Math.min(100, Math.round((meta.survival.hp / Math.max(1, meta.survival.hpMax)) * 100)),
  );
  const mpPct = Math.max(
    0,
    Math.min(100, Math.round((meta.survival.mp / Math.max(1, meta.survival.mpMax)) * 100)),
  );
  const expPct = Math.max(
    0,
    Math.min(100, Math.round((meta.exp / Math.max(1, meta.expMax)) * 100)),
  );

  const handleToggleDive = () => {
    if (!onInjectAction) return;
    if (!meta.isLoggedIn && lockoutState.isLocked) return;
    if (isXianxia) {
      if (meta.isLoggedIn) {
        const realTag = formatEidolonRealWorldContextTag(meta);
        onInjectAction(
          `Tôi tìm nơi ẩn nấp hoặc động phủ an toàn rồi kích hoạt trạng thái tự động Bế Quan tu luyện trước khi tạm ngắt kết nối thần thức rời khỏi Thái Sơ Linh Giới, trở về đúng vị trí đời thực hiện tại (${realTag}).`,
        );
      } else {
        const targetSpot =
          [meta.region, meta.subLocation].filter(Boolean).join(' · ') ||
          'Vân Hoang Đại Lục';
        const realmDisplay =
          meta.cultivationRealm || meta.currentClass || 'Luyện Khí · Tầng 1';
        const realmPct = Math.max(
          0,
          Math.min(100, Math.round(meta.realmProgress ?? meta.exp ?? 5)),
        );
        const sectDisplay =
          meta.sectStatus || meta.guildName || 'Tán Tu Tự Do (Chưa gia nhập Tông Môn)';
        onInjectAction(
          `Tôi kích hoạt thiết bị Thần Thức kết nối trở lại Thái Sơ Linh Giới dưới đạo hiệu ${meta.ign} tại ${targetSpot}, kiểm tra thời gian bế quan offline và đồng bộ tu vi nhận được. [Mốc hiện tại trước khi đồng bộ: Cảnh giới ${realmDisplay} (${realmPct}%) · Tông môn: ${sectDisplay} — CHỈ cộng dồn tu vi/thuần thục mới vào nền hiện tại, giữ nguyên hoặc tăng, tuyệt đối không tính lại từ 0 hay hạ cấp].`,
        );
      }
      onClose();
      return;
    }
    if (meta.isLoggedIn) {
      const realTag = formatEidolonRealWorldContextTag(meta);
      onInjectAction(
        `Tôi kiểm tra khu vực an toàn xung quanh rồi đăng xuất khỏi EIDOLON: Royal Road, tháo thiết bị Neural Dive Gear trở về đúng vị trí đời thực hiện tại (${realTag}).`,
      );
    } else {
      const targetSpot =
        !meta.hasGraduatedStarterVillage && meta.level < 10
          ? meta.starterVillage || 'Làng Tân Thủ'
          : meta.region || 'Lục địa Versailles';
      onInjectAction(
        `Tôi đeo thiết bị Neural Dive Gear và đăng nhập lại vào EIDOLON: Royal Road dưới danh tính ${meta.ign} tại ${targetSpot}.`,
      );
    }
    onClose();
  };

  const handleRmtExchange = () => {
    if (!onInjectAction) return;
    if (isXianxia) {
      onInjectAction(
        `Tôi tìm đường ghé Phường Thị gần nhất để dò hỏi lịch mở Đấu Giá Hội định kỳ, giá thu mua linh thảo/linh khoáng và chuẩn bị kiểm tra tài nguyên (${meta.spiritStones || meta.gold}) mang theo.`,
      );
      onClose();
      return;
    }
    onInjectAction(
      `Tôi mở Sàn Giao Dịch RMT Hợp Pháp để kiểm tra tỷ giá quy đổi tài sản game (${meta.gold}) sang tiền mặt đời thực.`,
    );
    onClose();
  };

  const dedupedRelationships = useMemo(
    () => deduplicateEidolonPartyRelations(meta.partyAndRelationships),
    [meta.partyAndRelationships],
  );
  const partyList = dedupedRelationships.filter(
    (r) => r.kind === 'Tổ đội / Lính đánh thuê',
  );
  const npcList = dedupedRelationships.filter((r) => r.kind === 'NPC Versailles');
  const realContacts = dedupedRelationships.filter(
    (r) => r.kind === 'Quan hệ Đời thực',
  );

  const isProdOrArt = meta.classCategory === 'Sản Xuất & Nghệ Thuật';

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-2 sm:p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-sky-400/25 bg-[#0b101b] text-slate-100 shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Atmospheric Header (Collapsible — defaults to compact 1-row on open) */}
        <div
          className={`border-b border-white/10 bg-gradient-to-r from-[#0e172a] via-[#111c33] to-[#0d1424] px-3.5 sm:px-5 ${
            isHeaderExpanded ? 'py-3.5' : 'py-2.5'
          }`}
        >
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
              <div
                className={`relative shrink-0 overflow-hidden rounded-xl border border-sky-400/35 bg-slate-900 shadow-inner ${
                  isHeaderExpanded ? 'h-12 w-12 sm:h-14 sm:w-14' : 'h-9 w-9 sm:h-10 sm:w-10'
                }`}
              >
                {mcAvatarData ? (
                  <ResolvedAvatarImage
                    src={mcAvatarData}
                    alt={meta.ign || mcName}
                    keyHint="eidolon-vrmmo-avatar"
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-sky-500/15 text-sky-300">
                    <Gamepad2 className={isHeaderExpanded ? 'h-6 w-6' : 'h-4 w-4'} />
                  </div>
                )}
                <span
                  className={`absolute bottom-0.5 right-0.5 rounded-full ring-2 ring-[#0b101b] ${
                    isHeaderExpanded ? 'h-2.5 w-2.5' : 'h-2 w-2'
                  } ${
                    meta.isLoggedIn
                      ? 'bg-emerald-400'
                      : lockoutState.isLocked
                        ? 'bg-rose-500'
                        : 'bg-amber-400'
                  }`}
                />
              </div>

              {!isHeaderExpanded ? (
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                    <h2 className="text-xs font-bold tracking-tight text-white sm:text-sm whitespace-normal break-words leading-snug">
                      {meta.ign}{' '}
                      <span className="text-slate-500">·</span>{' '}
                      <span className="font-mono text-sky-300">{realmDisplay}</span>{' '}
                      <span className="text-slate-500">·</span>{' '}
                      <span className="font-medium text-sky-200">
                        {isXianxia
                          ? meta.sectStatus || 'Tán Tu Tự Do'
                          : meta.currentClass}
                      </span>
                    </h2>
                    <span
                      className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        meta.isLoggedIn
                          ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                          : 'border-amber-400/40 bg-amber-500/15 text-amber-200'
                      }`}
                    >
                      {meta.isLoggedIn
                        ? isXianxia
                          ? 'Linh Giới'
                          : 'Online'
                        : 'Đời Thực 2026'}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold tracking-tight text-white sm:text-base whitespace-normal break-words">
                      {meta.ign}{' '}
                      <span className="font-mono text-xs font-semibold text-sky-300">
                        {realmDisplay}
                      </span>
                    </h2>
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        meta.isLoggedIn
                          ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                          : 'border-amber-400/40 bg-amber-500/15 text-amber-200'
                      }`}
                    >
                      {meta.isLoggedIn
                        ? isXianxia
                          ? 'Thái Sơ Linh Giới'
                          : 'Online · Royal Road'
                        : 'Đời Thực 2026'}
                    </span>
                    {!isXianxia && meta.isHiddenClass && (
                      <span className="rounded-md border border-violet-400/45 bg-violet-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-200">
                        Nghề Ẩn
                      </span>
                    )}
                    {isXianxia ? (
                      <span className="rounded-md border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                        {meta.sectStatus || 'Tán Tu Tự Do · Chưa vào Tông Môn'}
                      </span>
                    ) : !meta.hasGraduatedStarterVillage && meta.level < 10 ? (
                      <span className="rounded-md border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                        {meta.starterVillage || 'Làng Tân Thủ'} · Chưa xuất làng (Lv.{meta.level}/10)
                      </span>
                    ) : (
                      <span className="rounded-md border border-sky-400/35 bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-200">
                        Đã xuất làng · Đại Lục
                      </span>
                    )}
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-slate-300">
                    <span className="font-medium text-sky-200 whitespace-normal break-words">
                      {isXianxia
                        ? `${meta.spiritRoot || 'Tam Linh Căn'} · ${meta.spiritStones || meta.gold}`
                        : `${meta.currentClass} (${meta.classTier})`}
                    </span>
                    <span className="text-slate-500">·</span>
                    <span className="text-slate-400 whitespace-normal break-words leading-snug">
                      Đời thực:{' '}
                      {mcName && mcName.trim().length > 1
                        ? `${mcName} (${formatEidolonRealWorldContextTag(meta)})`
                        : formatEidolonRealWorldContextTag(meta)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsHeaderExpanded((prev) => !prev)}
                aria-expanded={isHeaderExpanded}
                className="rounded-lg border border-sky-400/30 bg-sky-500/10 px-2 py-1.5 text-[11px] font-semibold text-sky-200 transition hover:border-sky-400/50 hover:bg-sky-500/20 hover:text-white"
              >
                {isHeaderExpanded ? 'Thu gọn ▴' : 'Chi tiết ▾'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-400 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
                aria-label={
                  isXianxia
                    ? 'Đóng bảng Thái Sơ Linh Giới'
                    : 'Đóng bảng EIDOLON: Royal Road'
                }
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {isHeaderExpanded && (
            <>
              {/* Dual Clock & Location Cards (Full-Wrap, Zero Truncation) */}
              <div className="mt-3 grid grid-cols-1 gap-2 text-[11px] sm:grid-cols-2">
                <div className="flex items-start gap-2 rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-slate-300">
                  <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                  <div className="min-w-0 flex-1 whitespace-normal break-words leading-relaxed">
                    <span className="font-semibold text-amber-200/90">Đời thực: </span>
                    <span className="font-mono font-medium text-slate-100">
                      {meta.realDatetime}
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-2 rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-slate-300">
                  <Compass className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-300" />
                  <div className="min-w-0 flex-1 whitespace-normal break-words leading-relaxed">
                    <span className="font-semibold text-sky-200/90">
                      {isXianxia ? 'Linh Giới (1 ngày = 1 năm): ' : 'Versailles (x3): '}
                    </span>
                    <span className="font-medium text-sky-100">{meta.inGameTime}</span>
                  </div>
                </div>
                <div className="flex items-start gap-2 rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-slate-300 sm:col-span-2">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" />
                  <div className="min-w-0 flex-1 whitespace-normal break-words leading-relaxed">
                    <span className="font-semibold text-emerald-200/90">
                      {isXianxia ? 'Địa vực Linh Giới: ' : 'Địa khu: '}
                    </span>
                    <span className="font-medium text-emerald-100">
                      {isXianxia
                        ? [meta.region, meta.subLocation].filter(Boolean).join(' · ') ||
                          'Vân Hoang Đại Lục'
                        : formatEidolonHudRegionLine(meta)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Starter Village Lv.10 Graduation Progress Banner (Royal Road only) */}
              {!isXianxia && !meta.hasGraduatedStarterVillage && meta.level < 10 && (
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3 py-1.5 text-[11px] text-emerald-100">
                  <span className="min-w-0 flex-1 whitespace-normal break-words leading-relaxed">
                    <strong>Cột mốc Xuất Làng Lv.10:</strong> Đang rèn luyện tại{' '}
                    <span className="font-mono text-emerald-200">
                      {meta.starterVillage || 'Làng Tân Thủ'}
                    </span>{' '}
                    — Đạt Lv.10 &amp; vượt khảo hạch Trưởng Làng để mở cổng tới{' '}
                    <span className="text-sky-200">{meta.region || 'Đại Lục'}</span>.
                  </span>
                  <span className="shrink-0 font-mono text-[10px] font-bold text-emerald-200">
                    Lv.{meta.level}/10
                  </span>
                </div>
              )}
            </>
          )}

          {/* Lockout 24h Warning Banner if Active */}
          {lockoutState.isLocked && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/45 bg-rose-500/15 px-3 py-2 text-xs text-rose-100">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 shrink-0 text-rose-300" />
                <span>
                  <strong>
                    {isXianxia
                      ? 'Thần thức bị khóa 24h do tử vong trong Linh Giới:'
                      : 'Tài khoản bị khóa 24h do tử vong trong game:'}
                  </strong>{' '}
                  {lockoutState.untilText}
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-rose-200 tabular-nums">
                Còn {lockoutState.countdownLabel}
              </span>
            </div>
          )}

          {/* 3 Mobile-Friendly Tabs */}
          <div className={`${isHeaderExpanded ? 'mt-3' : 'mt-2'} grid grid-cols-3 gap-1.5 rounded-xl bg-black/40 p-1`}>
            <button
              type="button"
              onClick={() => setActiveTab('character')}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition ${
                activeTab === 'character'
                  ? 'bg-sky-500/25 text-sky-100 shadow-sm ring-1 ring-sky-400/40'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              <Swords className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                {isXianxia ? 'Đạo Thân & Công Pháp' : 'Nhân Vật & Kỹ Năng'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('gear')}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition ${
                activeTab === 'gear'
                  ? 'bg-amber-500/20 text-amber-100 shadow-sm ring-1 ring-amber-400/40'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              <Backpack className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                {isXianxia
                  ? `Pháp Bảo (${equippedSlotCount}) & Túi`
                  : `Trang Bị (${equippedSlotCount}) & Kho`}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('reallife')}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition ${
                activeTab === 'reallife'
                  ? 'bg-emerald-500/20 text-emerald-100 shadow-sm ring-1 ring-emerald-400/40'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              <Globe className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                {isXianxia ? 'Đời Thực & Phường Thị' : 'Đời Thực & RMT'}
              </span>
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5 space-y-4">
          {/* ================= TAB 1: NHÂN VẬT & KỸ NĂNG ================= */}
          {activeTab === 'character' && (
            <>
              {/* Survival & Level EXP */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-[#121928] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <Heart className="h-3.5 w-3.5 text-rose-400" />
                      {isXianxia
                        ? 'Khí Huyết & Linh Lực (100% Giác Quan)'
                        : 'Sinh Tồn & Thể Trạng (100% Giác Quan)'}
                    </span>
                    <span className="font-mono text-[11px] text-sky-300 tabular-nums">
                      {isXianxia
                        ? `Tiến độ cảnh giới ${realmProgressPct}%`
                        : `EXP ${meta.exp}/${meta.expMax} (${expPct}%)`}
                    </span>
                  </div>

                  {/* HP / Khí huyết */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-rose-200 font-medium">
                        {isXianxia ? 'Khí huyết (Sinh lực)' : 'HP (Sinh lực)'}
                      </span>
                      <span className="font-mono text-rose-100 tabular-nums">
                        {meta.survival.hp} / {meta.survival.hpMax}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-black/50">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-rose-600 to-rose-400 transition-all"
                        style={{ width: `${hpPct}%` }}
                      />
                    </div>
                  </div>

                  {/* MP / Linh lực */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-sky-200 font-medium">
                        {isXianxia ? 'Linh lực (Chân nguyên)' : 'MP (Ma lực)'}
                      </span>
                      <span className="font-mono text-sky-100 tabular-nums">
                        {meta.survival.mp} / {meta.survival.mpMax}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-black/50">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-sky-600 to-cyan-400 transition-all"
                        style={{ width: `${mpPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Stamina / Hunger / Fatigue (/ Dao Heart for Xianxia) */}
                  <div className={`grid gap-2 pt-1 ${isXianxia ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'}`}>
                    <div className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5">
                      <div className="text-[10px] text-slate-400">Thể lực</div>
                      <div className="font-mono text-xs font-bold text-emerald-300 tabular-nums">
                        {meta.survival.stamina}%
                      </div>
                    </div>
                    <div className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5">
                      <div className="text-[10px] text-slate-400">Độ no</div>
                      <div className="font-mono text-xs font-bold text-amber-300 tabular-nums">
                        {meta.survival.hunger}%
                      </div>
                    </div>
                    <div className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5">
                      <div className="text-[10px] text-slate-400">Mệt mỏi</div>
                      <div className="font-mono text-xs font-bold text-slate-200 tabular-nums">
                        {meta.survival.fatigue}%
                      </div>
                    </div>
                    {isXianxia && (
                      <div className="rounded-lg border border-violet-400/25 bg-violet-500/10 px-2.5 py-1.5">
                        <div className="text-[10px] text-violet-200/80">Đạo tâm</div>
                        <div className="font-mono text-xs font-bold text-violet-200 tabular-nums">
                          {meta.daoHeart ?? 72}/100
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Base Stats & Hidden Stats */}
                <div className="rounded-xl border border-white/10 bg-[#121928] p-3.5 space-y-3">
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                      <span className="flex items-center gap-1.5">
                        <Zap className="h-3.5 w-3.5 text-sky-400" />
                        {isXianxia ? 'Chỉ Số Cơ Bản (Nén Chống Lạm Phát)' : 'Chỉ Số Cơ Bản'}
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5 text-center">
                      {(isXianxia
                        ? ([
                            ['Căn cốt', meta.baseStats.STR, 'text-rose-200'],
                            ['Thân pháp', meta.baseStats.AGI, 'text-emerald-200'],
                            ['Thể phách', meta.baseStats.VIT, 'text-amber-200'],
                            ['Thần thức', meta.baseStats.INT, 'text-sky-200'],
                            ['Ngộ tính', meta.baseStats.WIS, 'text-violet-200'],
                          ] as const)
                        : ([
                            ['STR', meta.baseStats.STR, 'text-rose-200'],
                            ['AGI', meta.baseStats.AGI, 'text-emerald-200'],
                            ['VIT', meta.baseStats.VIT, 'text-amber-200'],
                            ['INT', meta.baseStats.INT, 'text-sky-200'],
                            ['WIS', meta.baseStats.WIS, 'text-violet-200'],
                          ] as const)
                      ).map(([label, val, color]) => (
                        <div
                          key={label}
                          className="rounded-lg border border-white/10 bg-black/35 px-1 py-2"
                        >
                          <div className="truncate text-[10px] font-semibold text-slate-400">
                            {label}
                          </div>
                          <div className={`mt-0.5 font-mono text-sm font-bold tabular-nums ${color}`}>
                            {val}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-200/90">
                      <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                      {isXianxia
                        ? 'Chỉ Số Ẩn (Tác Động Kỳ Ngộ & Cơ Duyên)'
                        : 'Chỉ Số Ẩn (Mở Khóa Qua Hành Động)'}
                    </div>
                    <div className="grid grid-cols-5 gap-1.5 text-center">
                      {(isXianxia
                        ? ([
                            ['Danh vọng', meta.hiddenStats.Fame],
                            ['Nghệ', meta.hiddenStats.Art],
                            ['Uy vọng', meta.hiddenStats.Leadership],
                            ['Cơ duyên', meta.hiddenStats.Luck],
                            ['Sức bền', meta.hiddenStats.Endurance],
                          ] as const)
                        : ([
                            ['Fame', meta.hiddenStats.Fame],
                            ['Art', meta.hiddenStats.Art],
                            ['Lead', meta.hiddenStats.Leadership],
                            ['Luck', meta.hiddenStats.Luck],
                            ['Endur', meta.hiddenStats.Endurance],
                          ] as const)
                      ).map(([label, val]) => (
                        <div
                          key={label}
                          className="rounded-lg border border-amber-400/20 bg-amber-500/[0.06] px-1 py-2"
                        >
                          <div className="truncate text-[10px] font-medium text-amber-200/80">
                            {label}
                          </div>
                          <div className="mt-0.5 font-mono text-sm font-bold text-amber-100 tabular-nums">
                            {val}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Cultivation Status & World Cycle (Xianxia) OR 4-Tier Class Evolution Ladder (Royal Road) */}
              {isXianxia ? (
                <div className="rounded-xl border border-emerald-400/25 bg-[#121928] p-3.5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-200">
                      <Shield className="h-3.5 w-3.5 text-emerald-400" />
                      Đạo Đồ, Căn Cơ & Chu Kỳ Linh Giới
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {onUpdateSnapshot && snapshot && !isLiveStream && (
                        <button
                          type="button"
                          onClick={() => {
                            if (isEditingTraits) {
                              setIsEditingTraits(false);
                              return;
                            }
                            setTraitDraft({
                              spiritRoot: meta.spiritRoot || '',
                              daoEmbryo: meta.daoEmbryo || '',
                              physique: meta.physique || '',
                              rootBone: meta.rootBone || '',
                            });
                            setTraitSavedNotice(null);
                            setIsEditingTraits(true);
                          }}
                          className="inline-flex items-center gap-1 rounded-md border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-200 hover:bg-emerald-500/20"
                        >
                          <Pencil className="h-3 w-3" />
                          {isEditingTraits ? 'Hủy chỉnh' : 'Chỉnh tay Tứ Căn Cơ'}
                        </button>
                      )}
                      <span className="text-[11px] text-slate-300">
                        Linh thạch:{' '}
                        <strong className="font-mono text-amber-200">
                          {meta.spiritStones || meta.gold}
                        </strong>
                      </span>
                    </div>
                  </div>

                  {/* Realm progress bar */}
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold text-sky-200">
                        {realmDisplay}{' '}
                        <span className="font-normal text-slate-400">
                          · {meta.sectStatus || 'Tán Tu Tự Do'}
                        </span>
                      </span>
                      <span className="font-mono text-emerald-200 tabular-nums">
                        {realmProgressPct}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-black/50">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-sky-400 transition-all"
                        style={{ width: `${Math.max(2, realmProgressPct)}%` }}
                      />
                    </div>
                  </div>

                  {traitSavedNotice && (
                    <div className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] text-emerald-200">
                      {traitSavedNotice}
                    </div>
                  )}

                  {isEditingTraits ? (
                    <div className="space-y-2.5 rounded-lg border border-emerald-400/30 bg-black/35 p-3 text-[11px]">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                        Cập nhật &amp; Khóa Bất Biến Tứ Căn Cơ
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <label className="space-y-1">
                          <span className="block text-[10px] text-emerald-300/85">Linh Căn</span>
                          <input
                            type="text"
                            value={traitDraft.spiritRoot}
                            onChange={(e) =>
                              setTraitDraft((prev) => ({ ...prev, spiritRoot: e.target.value }))
                            }
                            className="w-full rounded-md border border-white/15 bg-[#0c121e] px-2 py-1.5 text-xs text-slate-100 focus:border-emerald-400/60 focus:outline-none"
                            placeholder="VD: Hỗn Độn Ngũ Hành Linh Căn"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="block text-[10px] text-violet-300/85">Đạo Thai</span>
                          <input
                            type="text"
                            value={traitDraft.daoEmbryo}
                            onChange={(e) =>
                              setTraitDraft((prev) => ({ ...prev, daoEmbryo: e.target.value }))
                            }
                            className="w-full rounded-md border border-white/15 bg-[#0c121e] px-2 py-1.5 text-xs text-slate-100 focus:border-violet-400/60 focus:outline-none"
                            placeholder="VD: Thái Sơ Kiếm Thai"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="block text-[10px] text-sky-300/85">Thể Chất</span>
                          <input
                            type="text"
                            value={traitDraft.physique}
                            onChange={(e) =>
                              setTraitDraft((prev) => ({ ...prev, physique: e.target.value }))
                            }
                            className="w-full rounded-md border border-white/15 bg-[#0c121e] px-2 py-1.5 text-xs text-slate-100 focus:border-sky-400/60 focus:outline-none"
                            placeholder="VD: Tiên Thiên Đạo Thể"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="block text-[10px] text-amber-300/85">Căn Cốt</span>
                          <input
                            type="text"
                            value={traitDraft.rootBone}
                            onChange={(e) =>
                              setTraitDraft((prev) => ({ ...prev, rootBone: e.target.value }))
                            }
                            className="w-full rounded-md border border-white/15 bg-[#0c121e] px-2 py-1.5 text-xs text-slate-100 focus:border-amber-400/60 focus:outline-none"
                            placeholder="VD: Chí Tôn Tiên Cốt"
                          />
                        </label>
                      </div>
                      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setIsEditingTraits(false)}
                          className="rounded-md border border-white/15 px-2.5 py-1 text-[11px] text-slate-300 hover:bg-white/5"
                        >
                          Hủy
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!onUpdateSnapshot || !snapshot) return;
                            const nextMeta: MvuEidolonVrmmoMeta = {
                              ...meta,
                              spiritRoot: traitDraft.spiritRoot.trim() || meta.spiritRoot,
                              daoEmbryo: traitDraft.daoEmbryo.trim() || meta.daoEmbryo,
                              physique: traitDraft.physique.trim() || meta.physique,
                              rootBone: traitDraft.rootBone.trim() || meta.rootBone,
                              traitsManualEditAt: Date.now(),
                            };
                            const nextSnap = syncXianxiaVrmmoSnapshotFromMeta(
                              nextMeta,
                              snapshot,
                              mcName,
                            );
                            onUpdateSnapshot(
                              nextSnap,
                              'Đã cập nhật & khóa bất biến Tứ Căn Cơ mới.',
                            );
                            setIsEditingTraits(false);
                            setTraitSavedNotice('Đã khóa Tứ Căn Cơ mới cho các trang sau.');
                          }}
                          className="inline-flex items-center gap-1 rounded-md bg-emerald-500/85 px-2.5 py-1 text-[11px] font-semibold text-slate-950 hover:bg-emerald-400"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Lưu &amp; Khóa Bất Biến
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-2 text-[11px] sm:grid-cols-2">
                      <div className="rounded-lg border border-emerald-400/20 bg-emerald-500/[0.05] px-2.5 py-2">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300/85">
                          Linh Căn · Dẫn Khí &amp; Thuộc Tính
                        </div>
                        <div className="mt-0.5 text-slate-100 whitespace-normal break-words">
                          {meta.spiritRoot || 'Chưa xác định'}
                        </div>
                      </div>

                      <div className="rounded-lg border border-violet-400/20 bg-violet-500/[0.05] px-2.5 py-2">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-violet-300/85">
                          Đạo Thai · Đại Đạo &amp; Kháng Tâm Ma
                        </div>
                        <div className="mt-0.5 text-slate-100 whitespace-normal break-words">
                          {meta.daoEmbryo || 'Chưa xác định'}
                        </div>
                      </div>

                      <div className="rounded-lg border border-sky-400/20 bg-sky-500/[0.05] px-2.5 py-2">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-300/85">
                          Thể Chất · Nhục Thân &amp; Chống Chịu
                        </div>
                        <div className="mt-0.5 text-slate-100 whitespace-normal break-words">
                          {meta.physique || 'Chưa xác định'}
                        </div>
                      </div>

                      <div className="rounded-lg border border-amber-400/20 bg-amber-500/[0.05] px-2.5 py-2">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-amber-300/85">
                          Căn Cốt · Kinh Mạch &amp; Đột Phá
                        </div>
                        <div className="mt-0.5 text-slate-100 whitespace-normal break-words">
                          {meta.rootBone || 'Chưa xác định'}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-2 text-[11px] sm:grid-cols-2">
                    <div className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-2">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Tình Trạng Căn Cơ
                      </div>
                      <div className="mt-0.5 text-emerald-200/90 whitespace-normal break-words">
                        {meta.foundationStatus || 'Căn cơ ổn định'}
                      </div>
                    </div>

                    <div className="rounded-lg border border-amber-400/20 bg-amber-500/[0.06] px-2.5 py-2">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-amber-200/80">
                        Đấu Giá Hội Định Kỳ &amp; Tài Nguyên
                      </div>
                      <div className="mt-0.5 text-amber-100 whitespace-normal break-words">
                        {meta.auctionCountdown || 'Phường Thị định kỳ mở Đấu Giá Hội'}
                      </div>
                      {meta.resourceCycleNote && (
                        <div className="mt-0.5 text-slate-300 whitespace-normal break-words">
                          {meta.resourceCycleNote}
                        </div>
                      )}
                    </div>
                  </div>

                  {meta.offlineSeclusionNote && (
                    <div className="rounded-lg border border-sky-400/25 bg-sky-500/[0.07] px-3 py-2 text-[11px] text-sky-100 whitespace-normal break-words">
                      <strong>Bế quan tự động (Offline → Online):</strong> {meta.offlineSeclusionNote}
                      {meta.seclusionLocationNote ? ` · Nơi bế quan: ${meta.seclusionLocationNote}` : ''}
                    </div>
                  )}

                  {meta.activeEncounter && (
                    <div className="rounded-lg border border-violet-400/35 bg-violet-500/10 px-3 py-2 text-[11px] text-violet-100 whitespace-normal break-words">
                      <strong>Kỳ ngộ đang mở:</strong> {meta.activeEncounter}
                    </div>
                  )}

                  {meta.deathPenaltyNote && (
                    <div className="flex items-start gap-2 rounded-lg border border-rose-400/35 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-100">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-300" />
                      <span className="whitespace-normal break-words">
                        <strong>Di chứng tử vong:</strong> {meta.deathPenaltyNote}
                      </span>
                    </div>
                  )}

                  {meta.inGameAppearance && (
                    <div className="rounded-lg border border-white/5 bg-black/25 px-3 py-2 text-[11px] text-slate-300">
                      <span className="font-semibold text-slate-200">
                        Ngoại hình trong Thái Sơ Linh Giới ({meta.inGameGender}):{' '}
                      </span>
                      {meta.inGameAppearance}
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-xl border border-white/10 bg-[#121928] p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-200">
                      <Shield className="h-3.5 w-3.5 text-sky-400" />
                      Lộ Trình Tiến Hóa Nghề (4 Bậc · {meta.classCategory})
                    </div>
                    <span className="text-[11px] text-slate-400">
                      Danh vọng: <strong className="text-slate-200">{meta.notorietyStatus}</strong>
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {TIER_ORDER.map((tier, idx) => {
                      const isCurrent = idx === activeTierIdx;
                      const isPassed = idx < activeTierIdx;
                      const stepLabel = evolutionSteps[idx] || tier;
                      const lvRange =
                        idx === 0
                          ? 'Lv.1–29'
                          : idx === 1
                            ? 'Lv.30–59'
                            : idx === 2
                              ? 'Lv.60–89'
                              : 'Lv.90+';
                      return (
                        <div
                          key={tier}
                          className={`rounded-lg border p-2.5 transition ${
                            isCurrent
                              ? 'border-sky-400/60 bg-sky-500/15 text-sky-50'
                              : isPassed
                                ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-100'
                                : 'border-white/10 bg-black/30 text-slate-400'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[10px] font-bold uppercase">
                            <span>{tier}</span>
                            <span className="font-mono opacity-80">{lvRange}</span>
                          </div>
                          <div className="mt-1 text-xs font-semibold leading-snug">
                            {stepLabel}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {isProdOrArt && (
                    <div className="flex items-start gap-2 rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-100">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                      <span>
                        <strong>Luật Cân Bằng Sản Xuất & Nghệ Thuật:</strong> Máu/phòng thủ thấp
                        hơn lớp chiến đấu; tác phẩm chế tác chỉ tạo buff hỗ trợ tạm thời vài giờ.
                        Cần lập Tổ đội (Party) hoặc thuê lính đánh thuê khi ra vùng nguy hiểm.
                      </span>
                    </div>
                  )}

                  {meta.inGameAppearance && (
                    <div className="rounded-lg border border-white/5 bg-black/25 px-3 py-2 text-[11px] text-slate-300">
                      <span className="font-semibold text-slate-200">
                        Ngoại hình trong Royal Road ({meta.inGameGender}):{' '}
                      </span>
                      {meta.inGameAppearance}
                    </div>
                  )}
                </div>
              )}

              {/* Skill Mastery */}
              <div className="rounded-xl border border-white/10 bg-[#121928] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-200">
                    <Wrench className="h-3.5 w-3.5 text-emerald-400" />
                    {isXianxia
                      ? 'Công Pháp, Pháp Thuật & Thuần Thục'
                      : 'Độ Thành Thạo Kỹ Năng (Skill Mastery)'}
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {isXianxia
                      ? 'Khổ tu và thực chiến để thăng bậc Sơ → Trung → Cao → Bậc thầy'
                      : 'Luyện tập lặp lại để thăng bậc Sơ → Trung → Cao → Bậc thầy'}
                  </span>
                </div>

                {meta.skills.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-white/10 py-5 text-center text-xs text-slate-400">
                    Chưa ghi nhận kỹ năng nào.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {meta.skills.map((sk, idx) => (
                      <div
                        key={`${sk.name}_${idx}`}
                        className="rounded-lg border border-white/10 bg-black/30 p-2.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-bold text-slate-100">
                            {sk.name}
                          </span>
                          <span
                            className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-bold ${
                              RANK_COLOR[sk.rank] || RANK_COLOR['Sơ cấp']
                            }`}
                          >
                            {sk.rank} · {sk.progress}%
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-400 transition-all"
                            style={{ width: `${Math.max(2, Math.min(100, sk.progress))}%` }}
                          />
                        </div>
                        {sk.note && (
                          <div className="text-[11px] text-slate-400">{sk.note}</div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* ================= TAB 2: TRANG BỊ, CHẾ TÁC & KHO ================= */}
          {activeTab === 'gear' && (
            <>
              {/* 6 Structured Equipment Slots */}
              <div className="rounded-xl border border-white/10 bg-[#121928] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-200">
                    <Flame className="h-3.5 w-3.5 text-amber-400" />
                    {isXianxia
                      ? 'Pháp Bảo & Trang Phục Đang Dùng (6 Ô Độc Lập)'
                      : 'Trang Bị Đang Mặc (6 Ô Độc Lập)'}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="rounded border border-amber-400/35 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                      Đang mặc: {equippedSlotCount}/6 ô
                    </span>
                    {normalizedEquipment.quality && (
                      <span className="rounded border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                        Phẩm cao nhất: {normalizedEquipment.quality}
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {EIDOLON_EQUIPMENT_SLOT_META.map((slotMeta) => {
                    const slot = normalizedEquipment[slotMeta.key];
                    const empty = isEmptyEidolonEquipmentSlot(slot);
                    const qualityBadgeClass =
                      QUALITY_BADGE_STYLE[slot.quality || 'Thường'] ||
                      QUALITY_BADGE_STYLE['Thường'];
                    return (
                      <div
                        key={slotMeta.key}
                        className={`rounded-lg border p-2.5 space-y-1.5 ${
                          empty
                            ? 'border-dashed border-white/10 bg-black/20 opacity-75'
                            : 'border-white/12 bg-black/35'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              {slotMeta.label}
                            </div>
                          </div>
                          {empty ? (
                            <span className="shrink-0 rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                              Trống
                            </span>
                          ) : (
                            <span
                              className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-semibold ${qualityBadgeClass}`}
                            >
                              [{slot.quality || 'Thường'}]
                            </span>
                          )}
                        </div>

                        {empty ? (
                          <div className="text-xs italic text-slate-500 whitespace-normal break-words">
                            Trống — Chưa trang bị ({slotMeta.subLabel})
                          </div>
                        ) : (
                          <>
                            <div className="text-xs font-bold text-slate-100 leading-snug whitespace-normal break-words">
                              {slot.name}
                            </div>
                            <div className="space-y-0.5 text-[11px] leading-snug">
                              <div className="text-sky-200/90 whitespace-normal break-words">
                                <span className="text-slate-400">Chỉ số / Hiệu ứng: </span>
                                {slot.statsOrEffect || 'Chưa ghi nhận'}
                              </div>
                              <div className="text-amber-200/85 whitespace-normal break-words">
                                <span className="text-slate-400">Độ bền / Trạng thái: </span>
                                {slot.durabilityOrStatus || 'Độ bền: 100/100'}
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Inventory: Materials, Crafted Artworks & Blueprints */}
              <div className="rounded-xl border border-white/10 bg-[#121928] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-200">
                    <Backpack className="h-3.5 w-3.5 text-sky-400" />
                    {isXianxia
                      ? `Túi Trữ Vật · Linh Thảo, Linh Khoáng & Đan Phù (${meta.inventory.length})`
                      : `Kho Đồ, Nguyên Liệu & Tác Phẩm Chế Tác (${meta.inventory.length})`}
                  </div>
                </div>

                {meta.inventory.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-white/10 py-5 text-center text-xs text-slate-400">
                    Túi đồ hiện đang trống.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {meta.inventory.map((item, idx) => {
                      const showQtyBadge =
                        item.quantity > 1 || !/^\d+\s+/.test(item.name);
                      const invQualityClass = item.quality
                        ? QUALITY_BADGE_STYLE[item.quality] ||
                          QUALITY_BADGE_STYLE['Thường']
                        : '';
                      return (
                        <div
                          key={`${item.name}_${idx}`}
                          className="rounded-lg border border-white/10 bg-black/30 p-2.5 space-y-1"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1 text-xs font-bold text-slate-100 leading-snug whitespace-normal break-words">
                              {item.name}
                              {showQtyBadge && (
                                <span className="ml-1 font-mono text-[11px] font-normal text-sky-300">
                                  ×{item.quantity}
                                </span>
                              )}
                            </div>
                            <span className="shrink-0 rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-300">
                              {item.category}
                            </span>
                          </div>
                          {(item.quality || item.estimatedGold) && (
                            <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-400">
                              {item.quality && (
                                <span
                                  className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${invQualityClass}`}
                                >
                                  Phẩm: {item.quality}
                                </span>
                              )}
                              {item.estimatedGold && (
                                <span className="text-amber-300 whitespace-normal break-words">
                                  Giá: {item.estimatedGold}
                                </span>
                              )}
                            </div>
                          )}
                          {item.effect && (
                            <div className="text-[11px] text-slate-300 leading-snug whitespace-normal break-words">
                              {item.effect}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Quests (Rank F - S) */}
              <div className="rounded-xl border border-white/10 bg-[#121928] p-3.5 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet-200">
                  <ScrollText className="h-3.5 w-3.5 text-violet-400" />
                  {isXianxia
                    ? 'Kỳ Ngộ, Ủy Thác Phường Thị & Khảo Hạch Tông Môn'
                    : 'Nhiệm Vụ & Ủy Thác Ẩn (Hạng F–S)'}
                </div>

                {meta.quests.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-white/10 py-5 text-center text-xs text-slate-400">
                    {isXianxia
                      ? 'Chưa ghi nhận ủy thác hay khảo hạch nào. Hãy thăm dò đại lục, ghé Phường Thị hoặc lần theo cơ duyên!'
                      : 'Chưa nhận nhiệm vụ nào. Hãy tự trò chuyện với NPC hoặc thăm dò địa khu!'}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {meta.quests.map((q, idx) => (
                      <div
                        key={`${q.title}_${idx}`}
                        className="rounded-lg border border-white/10 bg-black/30 p-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex min-w-0 flex-1 items-start gap-2">
                            <span
                              className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                                QUEST_RANK_STYLE[q.rank] || QUEST_RANK_STYLE.F
                              }`}
                            >
                              Hạng {q.rank}
                            </span>
                            <span className="min-w-0 flex-1 text-xs font-bold text-slate-100 leading-snug whitespace-normal break-words">
                              {q.title}
                            </span>
                          </div>
                          <span className="shrink-0 text-[10px] font-semibold text-sky-300">
                            {q.status}
                          </span>
                        </div>
                        {q.summary && (
                          <p className="mt-1 text-[11px] text-slate-300 leading-snug whitespace-normal break-words">
                            {q.summary}
                          </p>
                        )}
                        {q.reward && (
                          <div className="mt-1 text-[11px] text-amber-200/90 leading-snug whitespace-normal break-words">
                            Thưởng dự kiến: {q.reward}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* ================= TAB 3: ĐỜI THỰC, RMT & NHÂN MẠCH ================= */}
          {activeTab === 'reallife' && (
            <>
              {/* Quick Toggle: Login Royal Road / Logout to Real World (with 24h Lockout Guard) */}
              <div className="rounded-xl border border-sky-400/30 bg-gradient-to-br from-[#101c30] to-[#0d1424] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-sky-200">
                      {isXianxia
                        ? 'Kết Nối Thần Thức (Đời Thực ↔ Thái Sơ Linh Giới)'
                        : 'Kết Nối Neural Dive Gear (2 Tầng Thế Giới)'}
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-300">
                      {lockoutState.isLocked
                        ? isXianxia
                          ? `Thần thức đang chịu di chứng tử vong 24 giờ thực (${lockoutState.untilText}). Không thể quay lại Thái Sơ Linh Giới cho đến khi hết đếm ngược.`
                          : `Tài khoản đang chịu phạt tử vong 24 giờ thực (${lockoutState.untilText}). Không thể đăng nhập Royal Road cho đến khi hết đếm ngược.`
                        : meta.isLoggedIn
                          ? isXianxia
                            ? 'Đang ở bên trong Thái Sơ Linh Giới (1 ngày thực = 1 năm Linh Giới). Khi thoát ra, hóa thân tự động Bế Quan tại động phủ/nơi an toàn và giữ nguyên vị trí đời thực bên dưới.'
                            : 'Đang kết nối bên trong Lục địa Versailles (1 giờ thực = 3 giờ game). Khi thoát game sẽ giữ nguyên vị trí đời thực & bạn đồng hành bên dưới.'
                          : isXianxia
                            ? 'Đang ở Đời Thực 2026 (Hóa thân trong giới tự động Bế Quan tích lũy tu vi). Khi kết nối lại sẽ tự đối chiếu thời gian offline và đồng bộ tu vi.'
                            : 'Đang ở Đời Thực 2026. Tài khoản sẵn sàng kết nối thiết bị lặn thần kinh vào EIDOLON: Royal Road.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={(!meta.isLoggedIn && lockoutState.isLocked) || !onInjectAction}
                    onClick={handleToggleDive}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition ${
                      !meta.isLoggedIn && lockoutState.isLocked
                        ? 'cursor-not-allowed border-rose-500/45 bg-rose-500/15 text-rose-200 opacity-85'
                        : meta.isLoggedIn
                          ? 'border-amber-400/50 bg-amber-500/20 text-amber-100 hover:bg-amber-500/30'
                          : 'border-emerald-400/55 bg-emerald-500/20 text-emerald-100 hover:bg-emerald-500/30'
                    }`}
                  >
                    {!meta.isLoggedIn && lockoutState.isLocked ? (
                      <>
                        <Lock className="h-4 w-4" />
                        <span className="font-mono tabular-nums">
                          Bị khóa 24h · {lockoutState.countdownLabel}
                        </span>
                      </>
                    ) : meta.isLoggedIn ? (
                      <>
                        <LogOut className="h-4 w-4" />
                        <span>
                          {isXianxia ? 'Thoát Linh Giới về Đời Thực' : 'Thoát game về Đời Thực'}
                        </span>
                      </>
                    ) : (
                      <>
                        <LogIn className="h-4 w-4" />
                        <span>
                          {isXianxia ? 'Vào Thái Sơ Linh Giới' : 'Đăng nhập Royal Road'}
                        </span>
                      </>
                    )}
                  </button>
                </div>

                {/* Locked Real-World Location & Companions Card */}
                <div className="grid grid-cols-1 gap-2 rounded-lg border border-white/10 bg-black/30 p-2.5 text-[11px] sm:grid-cols-2">
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Vị trí Đời Thực (Khóa khi Log Out)
                      </div>
                      <div className="mt-0.5 font-medium text-amber-100 whitespace-normal break-words leading-snug">
                        {meta.realWorldLocation ||
                          [meta.realCity, meta.realCountry].filter(Boolean).join(', ') ||
                          'Chưa xác định'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Users className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" />
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Bạn Đồng Hành Ngoài Đời
                      </div>
                      <div className="mt-0.5 font-medium text-emerald-100 whitespace-normal break-words leading-snug">
                        {meta.realWorldCompanions || 'Chưa xác định'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Real-Life Finance & RMT Economy */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-[#121928] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-200">
                      <Coins className="h-3.5 w-3.5 text-emerald-400" />
                      {isXianxia
                        ? 'Tài Chính Đời Thực & Linh Thạch / Đấu Giá'
                        : 'Tài Chính Đời Thực & Sàn RMT'}
                    </span>
                    {onInjectAction && (
                      <button
                        type="button"
                        onClick={handleRmtExchange}
                        className="rounded-lg border border-amber-400/35 bg-amber-500/10 px-2 py-1 text-[10px] font-semibold text-amber-200 transition hover:bg-amber-500/20"
                      >
                        {isXianxia ? 'Ghé Phường Thị / Đấu Giá' : 'Mở Sàn RMT'}
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div className="rounded-lg border border-emerald-400/25 bg-emerald-500/[0.07] p-2.5">
                      <div className="text-[10px] uppercase tracking-wider text-emerald-200/80">
                        Tiền mặt đời thực
                      </div>
                      <div className="mt-0.5 font-mono text-sm font-bold text-emerald-100">
                        {meta.cashBalance}
                      </div>
                    </div>
                    <div className="rounded-lg border border-amber-400/25 bg-amber-500/[0.07] p-2.5">
                      <div className="text-[10px] uppercase tracking-wider text-amber-200/80">
                        {isXianxia ? 'Linh thạch & Tài nguyên' : 'Tài sản Royal Road'}
                      </div>
                      <div className="mt-0.5 font-mono text-sm font-bold text-amber-100">
                        {isXianxia ? meta.spiritStones || meta.gold : meta.gold}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border border-white/5 bg-black/25 px-2.5 py-2 text-[11px] text-slate-300 space-y-1">
                    <div>
                      {isXianxia
                        ? meta.auctionCountdown || meta.rmtRateNote
                        : meta.rmtRateNote}
                    </div>
                    {isXianxia && (
                      <div className="border-t border-white/5 pt-1 text-[10.5px] text-amber-200/85">
                        Quy đổi sàn: 1.000 Hạ = 1 Trung (10 USD) · 1.000 Trung = 1 Thượng (10.000 USD) · Sàn chỉ nhận Trung Phẩm tối thiểu 10 Trung (= 100 USD)/lần; Hạ Phẩm dùng tiêu hao nội bộ.
                      </div>
                    )}
                  </div>
                </div>

                {/* Real-Life Identity & Assets */}
                <div className="rounded-xl border border-white/10 bg-[#121928] p-3.5 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-300">
                    <Globe className="h-3.5 w-3.5 text-sky-400" />
                    Hồ Sơ Đời Thực (2026)
                  </div>
                  <div className="space-y-1 text-xs text-slate-300">
                    <div className="whitespace-normal break-words">
                      <span className="text-slate-400">Khu vực: </span>
                      <strong className="text-slate-100">
                        {meta.realWorldLocation ||
                          [meta.realCity, meta.realCountry].filter(Boolean).join(', ') ||
                          'Chưa xác định'}
                      </strong>
                    </div>
                    <div className="whitespace-normal break-words">
                      <span className="text-slate-400">Nghề nghiệp: </span>
                      <span className="text-slate-100">
                        {meta.realProfession || 'Chưa xác định'}
                      </span>
                    </div>
                    <div className="whitespace-normal break-words">
                      <span className="text-slate-400">
                        {isXianxia ? 'Thân phận / Tông Môn: ' : 'Công hội trong game: '}
                      </span>
                      <span className="text-sky-200">
                        {isXianxia ? meta.sectStatus || meta.guildName : meta.guildName}
                      </span>
                    </div>
                  </div>
                  {meta.realAssets.length > 0 && (
                    <div className="pt-1">
                      <div className="text-[10px] uppercase tracking-wider text-slate-400">
                        Tài sản thực tế sở hữu
                      </div>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {meta.realAssets.map((a, idx) => (
                          <span
                            key={`${a}_${idx}`}
                            className="rounded-md border border-white/10 bg-black/35 px-2 py-0.5 text-[11px] text-slate-200"
                          >
                            {a}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Party, NPC Affinity & Real-Life Relationships */}
              <div className="rounded-xl border border-white/10 bg-[#121928] p-3.5 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-200">
                  <Users className="h-3.5 w-3.5 text-sky-400" />
                  {isXianxia
                    ? 'Đồng Đạo, Nhân Vật Bản Địa Linh Giới & Nhân Mạch Đời Thực'
                    : 'Tổ Đội, NPC Versailles (Affinity) & Nhân Mạch Đời Thực'}
                </div>

                {dedupedRelationships.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-white/10 py-5 text-center text-xs text-slate-400">
                    {isXianxia
                      ? 'Chưa có đồng đạo, tiền bối hay nhân mạch thân cận nào được ghi nhận.'
                      : 'Chưa có thành viên tổ đội, NPC thân cận hay nhân mạch nổi bật nào được ghi nhận.'}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {(isXianxia
                      ? ([
                          ['Đồng đạo / Đội thám hiểm', partyList, 'text-emerald-200'],
                          [
                            'Nhân vật bản địa Linh Giới (Sống động · Tử vong vĩnh viễn)',
                            npcList,
                            'text-amber-200',
                          ],
                          ['Quan hệ Đời thực (2026)', realContacts, 'text-sky-200'],
                        ] as const)
                      : ([
                          ['Tổ đội / Lính đánh thuê', partyList, 'text-emerald-200'],
                          [
                            'NPC Versailles (Có trí tuệ sống · Tử vong vĩnh viễn)',
                            npcList,
                            'text-amber-200',
                          ],
                          ['Quan hệ Đời thực (2026)', realContacts, 'text-sky-200'],
                        ] as const)
                    )
                      .filter(([, arr]) => arr.length > 0)
                      .map(([heading, arr, headingColor]) => (
                        <div key={heading} className="space-y-1.5">
                          <div className={`text-[11px] font-semibold ${headingColor}`}>
                            {heading} ({arr.length})
                          </div>
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {arr.map((rel, idx) => {
                              const cleanRole = dedupeRepeatedText(rel.role || '');
                              const cleanStatus = dedupeRepeatedText(rel.status || '');
                              const cleanNote = dedupeRepeatedText(rel.note || '');
                              const normRole = cleanRole.toLowerCase();
                              const normStatus = cleanStatus.toLowerCase();
                              const normNote = cleanNote.toLowerCase();
                              const showStatus =
                                Boolean(cleanStatus) &&
                                normStatus !== normRole &&
                                !normRole.includes(normStatus);
                              const showNote =
                                Boolean(cleanNote) &&
                                normNote !== normRole &&
                                normNote !== normStatus &&
                                !normStatus.includes(normNote);
                              const statusLine = [
                                showStatus ? cleanStatus : '',
                                showNote ? cleanNote : '',
                              ]
                                .filter(Boolean)
                                .join(' · ');

                              return (
                                <div
                                  key={`${rel.name}_${idx}`}
                                  className="rounded-lg border border-white/10 bg-black/30 p-2.5 space-y-1"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <span className="min-w-0 flex-1 text-xs font-bold text-slate-100 leading-snug whitespace-normal break-words">
                                      {rel.name}
                                    </span>
                                    <span className="shrink-0 font-mono text-[11px] font-semibold text-amber-200 tabular-nums">
                                      Affinity {rel.affinity}
                                    </span>
                                  </div>
                                  {cleanRole && (
                                    <div className="text-[11px] font-medium text-sky-200/90 leading-snug whitespace-normal break-words">
                                      {cleanRole}
                                    </div>
                                  )}
                                  {statusLine && (
                                    <div className="text-[11px] text-slate-400 leading-snug whitespace-normal break-words">
                                      {statusLine}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#080c15] px-4 py-2.5 text-[11px] text-slate-400 sm:px-5">
          <span className="truncate">
            {meta.recentLog ||
              (isXianxia
                ? 'Đồng bộ 1-1 với <mvu_state> & HUD Thái Sơ Linh Giới · Tu Tiên VRMMO.'
                : 'Đồng bộ 1-1 với <mvu_state> & HUD EIDOLON: Royal Road.')}
          </span>
          <span className="shrink-0 font-mono text-[10px] text-slate-500">
            {isLiveStream
              ? 'Đang đồng bộ trực tiếp'
              : `Trang ${currentPageIndex + 1}${sourcePageIndex !== null ? ` (nguồn #${sourcePageIndex + 1})` : ''}`}
          </span>
        </div>
      </div>
    </div>
  );
}
