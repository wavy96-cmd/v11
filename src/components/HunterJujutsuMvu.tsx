import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Briefcase,
  CheckCircle2,
  Circle,
  Clock,
  Crosshair,
  Flame,
  GitBranch,
  MapPin,
  Scale,
  Shield,
  Sparkles,
  Swords,
  Users,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import type { MvuHunterMeta, MvuSnapshot } from '../types/ark';
import { ResolvedAvatarImage } from './ResolvedAvatarImage';
import {
  computeJjkCombatOracle,
  getCanonDivergenceStage,
  getJjkStatTierLabel,
  JJK_SIX_STAT_META,
} from '../utils/jjkCombatOracle';

interface HunterJujutsuMvuProps {
  snapshot: MvuSnapshot | null;
  mcName: string;
  mcAvatarData?: string;
  storyDateLabel?: string;
  currentPageIndex: number;
  sourcePageIndex?: number | null;
  isLiveStream?: boolean;
  onClose: () => void;
  onInjectAction?: (text: string) => void;
}

type JjkMvuTab = 'technique' | 'bonds' | 'quests' | 'combat' | 'timeline';
type ChecklistStatus = 'Đang diễn ra' | 'Hoàn thành' | 'Vô hiệu';

const CHECKLIST_STORAGE_KEY = 'ark_lite_jjk_4act_checklist_v35';

function parseChecklistItem(raw: string): {
  status: ChecklistStatus;
  text: string;
} {
  const trimmed = raw.trim();
  if (/^\[hoàn thành\]/i.test(trimmed)) {
    return {
      status: 'Hoàn thành',
      text: trimmed.replace(/^\[hoàn thành\]\s*/i, ''),
    };
  }
  if (/^\[vô hiệu\]/i.test(trimmed)) {
    return {
      status: 'Vô hiệu',
      text: trimmed.replace(/^\[vô hiệu\]\s*/i, ''),
    };
  }
  return {
    status: 'Đang diễn ra',
    text: trimmed.replace(/^\[(đang diễn ra|chờ triển khai)\]\s*/i, ''),
  };
}

function nextChecklistStatus(curr: ChecklistStatus): ChecklistStatus {
  if (curr === 'Đang diễn ra') return 'Hoàn thành';
  if (curr === 'Hoàn thành') return 'Vô hiệu';
  return 'Đang diễn ra';
}

function loadChecklistOverrides(): Record<string, ChecklistStatus> {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return {};
    const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, ChecklistStatus>) : {};
  } catch {
    return {};
  }
}

function saveChecklistOverrides(map: Record<string, ChecklistStatus>): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

export const HunterJujutsuMvu: React.FC<HunterJujutsuMvuProps> = ({
  snapshot,
  mcName,
  mcAvatarData,
  storyDateLabel,
  currentPageIndex,
  sourcePageIndex,
  onClose,
  onInjectAction,
}) => {
  const [activeTab, setActiveTab] = useState<JjkMvuTab>('technique');
  const [checklistOverrides, setChecklistOverrides] = useState<
    Record<string, ChecklistStatus>
  >(() => loadChecklistOverrides());

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const hunter: MvuHunterMeta = useMemo(() => {
    if (snapshot?.hunter) return snapshot.hunter;
    return {
      associationName: 'Cao Chuyên Tokyo',
      faction: 'Cao Chuyên Tokyo',
      rank: 'Cấp 2',
      techniqueSystem: 'Sinh Đắc Thuật Thức',
      manaCurrent: snapshot?.vitals?.qi?.current ?? 700,
      manaMax: snapshot?.vitals?.qi?.max ?? 700,
      hpCurrent: snapshot?.vitals?.hp?.current ?? 700,
      hpMax: snapshot?.vitals?.hp?.max ?? 700,
      corruption: 5,
      corruptionLabel: 'Tinh thần ổn định · Thanh sạch',
    };
  }, [snapshot]);

  const oracle = useMemo(
    () => computeJjkCombatOracle(snapshot, { deterministicPreview: true }),
    [snapshot],
  );

  const displayName = snapshot?.destiny?.name || mcName || 'Chú Thuật Sư';
  const displayFaction =
    hunter.faction || hunter.associationName || snapshot?.destiny?.faction || 'Cao Chuyên Tokyo';
  const displayLocation =
    snapshot?.destiny?.location || 'Tokyo · Khu vực tác chiến';
  const displayDateTime =
    hunter.currentDateTime || hunter.storyDate || storyDateLabel || '2018.06.15 18:30';
  const displayArc =
    hunter.timelineArc || 'Bản Chính 2018 · Khởi Nguyên Chú Thai';
  const divergence = Math.max(0, Math.min(100, hunter.canonDivergence ?? 0));
  const divergenceStage = getCanonDivergenceStage(divergence);

  const hpMax = Math.max(1, hunter.hpMax ?? snapshot?.vitals?.hp?.max ?? 100);
  const hpCur = Math.max(
    0,
    Math.min(hpMax, hunter.hpCurrent ?? snapshot?.vitals?.hp?.current ?? hpMax),
  );
  const hpPct = Math.round((hpCur / hpMax) * 100);

  const ceMax = Math.max(0, hunter.manaMax ?? snapshot?.vitals?.qi?.max ?? 100);
  const ceCur = Math.max(
    0,
    Math.min(ceMax, hunter.manaCurrent ?? snapshot?.vitals?.qi?.current ?? ceMax),
  );
  const cePct = ceMax > 0 ? Math.round((ceCur / ceMax) * 100) : 0;

  const displayYen =
    hunter.yen !== undefined
      ? `¥${hunter.yen.toLocaleString('en-US')}`
      : hunter.cashLabel || snapshot?.vitals?.currency || '¥700,000';

  const sixStats = hunter.sixStats || {
    ceTotal: 70,
    ceOutput: 70,
    ceControl: 70,
    physical: 70,
    intellect: 70,
    spirit: 70,
  };
  const sixStatsTotal =
    sixStats.ceTotal +
    sixStats.ceOutput +
    sixStats.ceControl +
    sixStats.physical +
    sixStats.intellect +
    sixStats.spirit;

  const innateName =
    hunter.innateTechnique?.name || hunter.techniqueSystem || 'Sinh Đắc Thuật Thức';
  const innateMastery = hunter.innateTechnique?.mastery ?? 35;
  const extensionMoves =
    hunter.innateTechnique?.extensionMoves && hunter.innateTechnique.extensionMoves.length > 0
      ? hunter.innateTechnique.extensionMoves
      : hunter.signatureSkills || [];

  const bonds = hunter.bonds || [];
  const legacySquad = hunter.squad || [];
  const legacyRelations = snapshot?.relations || [];
  const missions = hunter.missions || [];
  const relics = hunter.relics || [];
  const combat = hunter.combat;
  const longArc = hunter.longArc;
  const worldEvents = hunter.worldEvents || [];
  const butterflyEffects = hunter.butterflyEffects || [];

  const handleToggleChecklist = (sectionKey: string, rawItem: string) => {
    const parsed = parseChecklistItem(rawItem);
    const key = `${sectionKey}:${parsed.text}`;
    const currentStatus = checklistOverrides[key] || parsed.status;
    const next = nextChecklistStatus(currentStatus);
    const updated = { ...checklistOverrides, [key]: next };
    setChecklistOverrides(updated);
    saveChecklistOverrides(updated);
  };

  const tabs: Array<{ id: JjkMvuTab; label: string; count?: number }> = [
    { id: 'technique', label: 'Thuật Thức & 6 Chỉ Số' },
    {
      id: 'bonds',
      label: 'Mạng Lưới Nhân Vật',
      count: bonds.length || legacySquad.length || legacyRelations.length,
    },
    { id: 'quests', label: 'Ủy Thác & Hành Trang', count: missions.length },
    { id: 'combat', label: 'Chiến Cuộc & Lãnh Địa' },
    { id: 'timeline', label: 'Thế Giới Tuyến & Cánh Bướm' },
  ];

  const pageLabel =
    sourcePageIndex !== null && sourcePageIndex !== undefined && sourcePageIndex >= 0
      ? `Trang ${sourcePageIndex + 1}`
      : `Trang ${currentPageIndex + 1}`;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-2 sm:p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Hồ sơ Chú Ảnh Hồi Hưởng"
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-violet-500/35 bg-[#0b0a17] text-slate-100 shadow-2xl"
      >
        {/* Top Compact HUD Bar */}
        <div className="border-b border-white/10 bg-[#121026] px-4 py-3.5 sm:px-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              {mcAvatarData ? (
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-violet-400/40 bg-slate-900">
                  <ResolvedAvatarImage
                    src={mcAvatarData}
                    keyHint="jjk-mc-avatar"
                    alt={displayName}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-violet-400/40 bg-violet-500/15 text-base font-bold text-violet-200">
                  {displayName.slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <h2 className="truncate text-base font-bold text-white sm:text-lg">
                    {displayName}
                  </h2>
                  <span className="text-xs font-semibold text-violet-300">
                    {hunter.rank}
                  </span>
                  <span className="text-slate-600" aria-hidden="true">·</span>
                  <span className="text-xs text-cyan-200">{displayFaction}</span>
                  <span className="text-slate-600" aria-hidden="true">·</span>
                  <span className="font-mono text-xs tabular-nums text-slate-400">
                    {pageLabel}
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums text-slate-300">
                    <Clock className="h-3 w-3 text-cyan-400" />
                    {displayDateTime}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-violet-400" />
                    {displayLocation}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{displayArc}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-cyan-300">
                    Cải biên nguyên tác {divergence}% ({divergenceStage.label})
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng bảng Chú Thuật"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Core Vitals & Active Status Strip */}
          <div className="mt-3 grid grid-cols-1 gap-2.5 border-t border-white/10 pt-3 sm:grid-cols-3">
            {/* CE Bar */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-300">
                  {oracle.isZeroCe ? 'Thiên Dữ Chú Phược (0 Chú Lực)' : hunter.manaLabel || 'Chú lực (CE)'}
                </span>
                <span className="font-mono tabular-nums text-cyan-200">
                  {oracle.isZeroCe ? '0 / 0' : `${ceCur} / ${ceMax} (${cePct}%)`}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all ${
                    oracle.isZeroCe
                      ? 'bg-amber-400'
                      : 'bg-gradient-to-r from-violet-500 to-cyan-400'
                  }`}
                  style={{ width: oracle.isZeroCe ? '100%' : `${cePct}%` }}
                />
              </div>
            </div>

            {/* HP Bar */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-300">Thể lực (HP)</span>
                <span className="font-mono tabular-nums text-emerald-200">
                  {hpCur} / {hpMax} ({hpPct}%)
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all ${
                    hpPct <= 25
                      ? 'bg-rose-500'
                      : hpPct <= 55
                        ? 'bg-amber-400'
                        : 'bg-emerald-400'
                  }`}
                  style={{ width: `${hpPct}%` }}
                />
              </div>
            </div>

            {/* Weapon, Yen & Combat Status */}
            <div className="flex flex-col justify-between text-[11px]">
              <div className="flex items-center justify-between gap-2 text-slate-300">
                <span className="truncate">
                  Trang bị: <strong className="text-white">{oracle.weapon.name}</strong>
                </span>
                <span className="shrink-0 font-mono font-semibold tabular-nums text-amber-200">
                  {displayYen}
                </span>
              </div>
              <div className="mt-0.5 flex items-center justify-between gap-2 text-[10px]">
                <span
                  className={
                    combat?.active
                      ? 'font-semibold text-rose-300'
                      : 'text-slate-400'
                  }
                >
                  {combat?.active
                    ? combat.domainClash
                      ? 'ĐANG GIAO CHIẾN · XUNG ĐỘT LÃNH ĐỊA'
                      : 'ĐANG GIAO CHIẾN'
                    : 'Trạng thái: Ngoài chiến đấu'}
                </span>
                <span className="font-mono tabular-nums text-violet-300">
                  Hắc Thiểm: {hunter.blackFlashCount ?? 0} lần
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 5-Tab Bar */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-white/10 bg-[#0e0c1e] px-3 py-2 sm:px-5">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-violet-500/25 text-white ring-1 ring-inset ring-violet-400/50'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
              >
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && tab.count > 0 && (
                  <span className="font-mono text-[10px] tabular-nums text-cyan-300">
                    ({tab.count})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Main Scrollable Viewport */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5">
          {/* TAB 1: THUẬT THỨC & 6 CHỈ SỐ */}
          {activeTab === 'technique' && (
            <div className="space-y-5">
              {/* 6 Chỉ Số + Live ASV Oracle */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="space-y-2.5 lg:col-span-7">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white">
                      6 Chỉ Số Chú Thuật (Tổng: <span className="font-mono tabular-nums text-cyan-300">{sixStatsTotal}</span>)
                    </h3>
                    <span className="text-[11px] text-slate-400">
                      Thang 0–220
                    </span>
                  </div>
                  <div className="space-y-2 rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
                    {JJK_SIX_STAT_META.map((meta) => {
                      const val = sixStats[meta.key];
                      const pct = Math.min(100, Math.round((val / 220) * 100));
                      return (
                        <div key={meta.key} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-200">
                              {meta.label}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] text-slate-400">
                                {getJjkStatTierLabel(val)}
                              </span>
                              <span className="w-9 text-right font-mono font-semibold tabular-nums text-cyan-200">
                                {val}
                              </span>
                            </div>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-slate-800/90">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Live ASV Combat Readiness */}
                <div className="space-y-2.5 lg:col-span-5">
                  <div className="flex items-center justify-between">
                    <h3 className="flex items-center gap-1.5 text-sm font-semibold text-white">
                      <Activity className="h-4 w-4 text-cyan-300" />
                      <span>Điểm Thực Chiến ASV (Chuẩn)</span>
                    </h3>
                    <span className="font-mono text-[11px] tabular-nums text-slate-400">
                      Hắc Thiểm {oracle.blackFlash.chance.toFixed(1)}%
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
                    <div>
                      <div className="text-[11px] text-slate-400">Thuật thức công thủ</div>
                      <div className="mt-0.5 font-mono text-xl font-bold tabular-nums text-violet-200">
                        {oracle.asvTechnique}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-400">Cận chiến thể thuật</div>
                      <div className="mt-0.5 font-mono text-xl font-bold tabular-nums text-cyan-200">
                        {oracle.asvMelee}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-400">Phản xạ né tránh</div>
                      <div className="mt-0.5 font-mono text-xl font-bold tabular-nums text-emerald-200">
                        {oracle.asvDodge}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-400">Kháng tinh thần / Lãnh địa</div>
                      <div className="mt-0.5 font-mono text-xl font-bold tabular-nums text-amber-200">
                        {oracle.asvSpirit}
                      </div>
                    </div>
                    <div className="col-span-2 border-t border-white/10 pt-2 text-[11px] text-slate-400">
                      Hệ số suy giảm hiện tại: Thể chất{' '}
                      <span className="font-mono text-slate-200">×{oracle.physMult.toFixed(2)}</span> · Chú lực{' '}
                      <span className="font-mono text-slate-200">×{oracle.ceMult.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sinh Đắc Thuật Thức & Năng Lực Nâng Cao */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="space-y-2.5 rounded-xl border border-violet-500/30 bg-violet-950/15 p-4 lg:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-violet-100">
                      <Sparkles className="h-4 w-4 text-violet-300" />
                      <span>Sinh Đắc Thuật Thức: {innateName}</span>
                    </div>
                    <span className="font-mono text-xs tabular-nums text-cyan-200">
                      Thuần thục {innateMastery}% · {hunter.innateTechnique?.stage || 'Sơ khai'}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-violet-400"
                      style={{ width: `${Math.max(0, Math.min(100, innateMastery))}%` }}
                    />
                  </div>
                  {hunter.innateTechnique?.description && (
                    <p className="text-xs leading-relaxed text-slate-200">
                      {hunter.innateTechnique.description}
                    </p>
                  )}
                  {hunter.innateTechnique?.restriction && (
                    <div className="text-xs leading-relaxed text-amber-200/90">
                      <strong className="text-amber-300">Ràng buộc đặc thù:</strong>{' '}
                      {hunter.innateTechnique.restriction}
                    </div>
                  )}
                  {extensionMoves.length > 0 && (
                    <div className="border-t border-white/10 pt-2.5">
                      <div className="text-[11px] font-medium text-slate-400">
                        Chiêu thức mở rộng &amp; vận dụng:
                      </div>
                      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-cyan-100">
                        {extensionMoves.map((move, i) => (
                          <span key={`${move}-${i}`}>
                            {i > 0 && <span className="mr-3 text-slate-600">·</span>}
                            {move}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2.5 rounded-xl border border-white/10 bg-white/[0.02] p-4 lg:col-span-5">
                  <h3 className="text-sm font-semibold text-white">
                    Cảnh Giới Thuật Lý &amp; Tâm Trạng
                  </h3>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-start justify-between gap-2 border-b border-white/5 pb-2">
                      <span className="text-slate-400">Phản Chuyển Thuật Thức</span>
                      <span className="text-right font-medium text-slate-100">
                        {hunter.reverseCursedTechnique || 'Chưa nắm vững'}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-2 border-b border-white/5 pb-2">
                      <span className="text-slate-400">Lãnh Địa / Kháng Lãnh Địa</span>
                      <span className="text-right font-medium text-violet-200">
                        {hunter.domainAbility || hunter.domainExpansion || 'Không'}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-2 border-b border-white/5 pb-2">
                      <span className="text-slate-400">Số lần tung Hắc Thiểm</span>
                      <span className="font-mono font-semibold tabular-nums text-cyan-200">
                        {hunter.blackFlashCount ?? 0} lần
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-slate-400">Thể trạng &amp; Tâm trí</span>
                      <span className="text-right text-slate-200">
                        {hunter.bodyStatus || snapshot?.destiny?.bodyStatus || 'Ổn định'} ·{' '}
                        {hunter.mentalStatus || hunter.corruptionLabel || 'Tỉnh táo'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Danh sách Ràng Buộc & Khóa Quy Tắc */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="space-y-2 rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-white">
                    <Scale className="h-4 w-4 text-violet-300" />
                    <span>Danh Sách Ràng Buộc &amp; Khế Ước</span>
                  </div>
                  {(hunter.bindingVows || []).length === 0 ? (
                    <p className="text-xs text-slate-400">
                      Chưa lập thêm Khế Ước / Ràng Buộc bổ sung ngoài quy tắc nền của thuật thức.
                    </p>
                  ) : (
                    <div className="divide-y divide-white/10">
                      {(hunter.bindingVows || []).map((vow, idx) => (
                        <div key={`${vow.name}-${idx}`} className="py-2 first:pt-0 last:pb-0">
                          <div className="text-xs font-semibold text-violet-200">
                            {vow.name}
                          </div>
                          <div className="mt-0.5 text-xs leading-relaxed text-slate-300">
                            {vow.effect}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-2 rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-white">
                    <Shield className="h-4 w-4 text-amber-300" />
                    <span>Khóa Quy Tắc Cứng Đang Hiệu Lực</span>
                  </div>
                  {oracle.hardLocks.length === 0 ? (
                    <p className="text-xs text-emerald-200">
                      Không có khóa hạn chế nghiêm trọng nào đang chặn hành động của bạn.
                    </p>
                  ) : (
                    <ul className="space-y-1.5 text-xs leading-relaxed text-slate-300">
                      {oracle.hardLocks.map((lock, idx) => (
                        <li key={idx} className="border-b border-white/5 pb-1.5 last:border-none last:pb-0">
                          {lock}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MẠNG LƯỚI NHÂN VẬT */}
          {activeTab === 'bonds' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-white">
                  <Users className="h-4 w-4 text-cyan-300" />
                  <span>Hồ Sơ Nhân Vật Chú Thuật Giới (MBTI · Bát Duy Jung · TL)</span>
                </h3>
                <span className="font-mono text-xs tabular-nums text-slate-400">
                  {bonds.length > 0
                    ? `${bonds.length} nhân vật`
                    : `${legacySquad.length || legacyRelations.length} hồ sơ`}
                </span>
              </div>

              {bonds.length > 0 ? (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {bonds.map((npc, idx) => {
                    const affPct = Math.round(((npc.affection + 100) / 200) * 100);
                    return (
                      <div
                        key={`${npc.name}-${idx}`}
                        className="space-y-2.5 rounded-xl border border-white/10 bg-white/[0.02] p-4"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-white">
                              {npc.name}
                            </div>
                            <div className="mt-0.5 text-[11px] text-slate-400">
                              {[
                                npc.role,
                                npc.gender,
                                npc.age ? `${npc.age} tuổi` : '',
                                npc.powerEval,
                              ]
                                .filter(Boolean)
                                .join(' · ')}
                            </div>
                          </div>
                          <div className="shrink-0 text-right font-mono text-[11px] tabular-nums">
                            {npc.threatLevel !== undefined && (
                              <div className="font-semibold text-rose-300">
                                TL {npc.threatLevel}
                              </div>
                            )}
                            {npc.mbti && (
                              <div className="text-cyan-300">
                                {npc.mbti}
                                {npc.jungFunctions ? ` · ${npc.jungFunctions}` : ''}
                              </div>
                            )}
                          </div>
                        </div>

                        {(npc.technique || npc.domain || npc.trumpCard) && (
                          <div className="space-y-1 border-t border-white/10 pt-2 text-xs text-slate-300">
                            {npc.technique && (
                              <div>
                                <span className="text-slate-400">Thuật thức:</span>{' '}
                                <span className="text-violet-200">{npc.technique}</span>
                              </div>
                            )}
                            {npc.domain && (
                              <div>
                                <span className="text-slate-400">Lãnh địa:</span>{' '}
                                <span>{npc.domain}</span>
                              </div>
                            )}
                            {npc.trumpCard && (
                              <div>
                                <span className="text-slate-400">Át chủ bài:</span>{' '}
                                <span>{npc.trumpCard}</span>
                              </div>
                            )}
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-2">
                          <div>
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-slate-400">Hảo cảm</span>
                              <span className="font-mono tabular-nums text-violet-200">
                                {npc.affection >= 0 ? `+${npc.affection}` : npc.affection}
                              </span>
                            </div>
                            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-800">
                              <div
                                className={`h-full rounded-full ${
                                  npc.affection < 0 ? 'bg-rose-400' : 'bg-violet-400'
                                }`}
                                style={{ width: `${affPct}%` }}
                              />
                            </div>
                          </div>
                          <div>
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-slate-400">Tín nhiệm</span>
                              <span className="font-mono tabular-nums text-cyan-200">
                                {npc.trust}%
                              </span>
                            </div>
                            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-800">
                              <div
                                className="h-full rounded-full bg-cyan-400"
                                style={{ width: `${npc.trust}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="text-[11px] leading-relaxed text-slate-400">
                          {npc.stage && (
                            <span className="font-medium text-slate-200">
                              {npc.stage}
                            </span>
                          )}
                          {npc.status && (
                            <span>
                              {npc.stage ? ' · ' : ''}
                              {npc.status}
                            </span>
                          )}
                          {npc.impression && (
                            <div className="mt-1 text-slate-300">
                              Ấn tượng: {npc.impression}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : legacySquad.length > 0 ? (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {legacySquad.map((mate, idx) => (
                    <div
                      key={`${mate.name}-${idx}`}
                      className="space-y-1.5 rounded-xl border border-white/10 bg-white/[0.02] p-4 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-white">
                          {mate.name}
                        </span>
                        <span className="font-mono tabular-nums text-cyan-300">
                          Tín nhiệm {mate.trust}%
                        </span>
                      </div>
                      <div className="text-slate-400">
                        {[mate.rank, mate.role, mate.ability].filter(Boolean).join(' · ')}
                      </div>
                      {mate.note && <div className="text-slate-300">{mate.note}</div>}
                    </div>
                  ))}
                </div>
              ) : legacyRelations.length > 0 ? (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {legacyRelations.map((rel, idx) => (
                    <div
                      key={`${rel.name}-${idx}`}
                      className="space-y-1 rounded-xl border border-white/10 bg-white/[0.02] p-4 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-white">
                          {rel.name}
                        </span>
                        <span className="text-cyan-300">{rel.attitude || 'Trung lập'}</span>
                      </div>
                      <div className="text-slate-400">
                        {[rel.kind, rel.realm, rel.location].filter(Boolean).join(' · ')}
                      </div>
                      {rel.statusNote && <div className="text-slate-300">{rel.statusNote}</div>}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-6 text-center text-xs text-slate-400">
                  Chưa ghi nhận nhân vật Chú Thuật Giới nào gặp gỡ trực tiếp. Khi tiếp xúc với học viên, giáo viên Cao Chuyên hoặc đối thủ, hồ sơ MBTI &amp; Bát Duy Jung sẽ tự động cập nhật tại đây.
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ỦY THÁC & HÀNH TRANG */}
          {activeTab === 'quests' && (
            <div className="space-y-5">
              {/* Economy Summary */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
                  <div className="text-[11px] text-slate-400">Quỹ Yên Nhật</div>
                  <div className="mt-1 font-mono text-base font-bold tabular-nums text-amber-200">
                    {displayYen}
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
                  <div className="text-[11px] text-slate-400">Danh vọng Chú Thuật Giới</div>
                  <div className="mt-1 font-mono text-base font-bold tabular-nums text-violet-200">
                    {hunter.reputation ?? 0}
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
                  <div className="text-[11px] text-slate-400">Ủy thác Cửa Sổ hoàn thành</div>
                  <div className="mt-1 font-mono text-base font-bold tabular-nums text-cyan-200">
                    {hunter.windowQuestsCompleted ?? 0}
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
                  <div className="text-[11px] text-slate-400">Vũ khí cầm tay (đơn lẻ)</div>
                  <div className="mt-1 truncate text-xs font-semibold text-white">
                    {oracle.weapon.name}
                  </div>
                  <div className="font-mono text-[10px] tabular-nums text-slate-400">
                    Cận chiến +{oracle.weapon.meleeBonus} · Né +{oracle.weapon.dodgeBonus}
                  </div>
                </div>
              </div>

              {/* Ủy thác từ Cửa Sổ */}
              <div className="space-y-2.5">
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-white">
                  <Briefcase className="h-4 w-4 text-violet-300" />
                  <span>Ủy Thác Từ "Cửa Sổ" &amp; Nhiệm Vụ Thanh Tẩy</span>
                </h3>
                {missions.length === 0 ? (
                  <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-xs text-slate-400">
                    Chưa có ủy thác đang hoạt động. Bạn có thể liên hệ Phụ Trợ Giám Đốc hoặc "Cửa Sổ" để nhận nhiệm vụ mới.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {missions.map((m, idx) => (
                      <div
                        key={`${m.title}-${idx}`}
                        className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-4"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-semibold text-white">
                              {m.title}
                            </span>
                            <span className="font-mono text-[11px] text-rose-300">
                              {m.dangerRank}
                            </span>
                            {m.importance && (
                              <span className="font-mono text-[11px] text-amber-300">
                                Độ ưu tiên {m.importance}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {[
                              m.kind,
                              m.location ? `Địa điểm: ${m.location}` : '',
                              m.target ? `Mục tiêu: ${m.target}` : '',
                              m.status ? `Tiến độ: ${m.status}` : '',
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </div>
                          {(m.reward || m.note) && (
                            <div className="text-xs text-slate-300">
                              {m.reward && (
                                <span className="font-medium text-amber-200">
                                  Thưởng: {m.reward}
                                </span>
                              )}
                              {m.note && (
                                <span className="ml-2 text-slate-400">
                                  — {m.note}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                        {onInjectAction && (
                          <button
                            type="button"
                            onClick={() => {
                              onInjectAction(
                                `Tôi lên đường thực hiện ủy thác "${m.title}"${m.location ? ` tại ${m.location}` : ''}, kiểm tra tàn uế trước khi dựng Màn Chắn.`,
                              );
                              onClose();
                            }}
                            className="shrink-0 rounded-lg border border-violet-400/40 bg-violet-500/15 px-3 py-1.5 text-[11px] font-medium text-violet-100 transition-colors hover:bg-violet-500/25 whitespace-nowrap"
                          >
                            Triển khai
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Kho Chú Cụ & Đạo Cụ */}
              <div className="space-y-2.5">
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-white">
                  <Zap className="h-4 w-4 text-cyan-300" />
                  <span>Túi Chú Cụ, Vũ Khí &amp; Đạo Cụ</span>
                </h3>
                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5 text-xs text-slate-300">
                  <div className="font-medium text-cyan-200">
                    Đánh giá vũ khí cầm tay hiện tại: {oracle.weapon.name} ({oracle.weapon.grade})
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {oracle.weapon.traitLabel}
                    {oracle.weapon.antiTechnique ? ' · Có hiệu lực hủy trừ thuật thức địch' : ''}
                    {oracle.weapon.soulCut ? ' · Có hiệu lực chém trực diện linh hồn' : ''}
                  </div>
                </div>

                {relics.length === 0 ? (
                  <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-xs text-slate-400">
                    Hành trang chưa có thêm Chú Cụ nào khác.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {relics.map((item, idx) => (
                      <div
                        key={`${item.name}-${idx}`}
                        className="space-y-1 rounded-xl border border-white/10 bg-white/[0.02] p-3.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-white">
                            {item.name}
                            {item.quantity && item.quantity > 1 ? ` ×${item.quantity}` : ''}
                          </span>
                          <span className="font-mono text-[11px] text-violet-300">
                            {item.equipped ? 'Đang cầm · ' : ''}
                            {item.grade || 'Chú cụ'}
                          </span>
                        </div>
                        <div className="text-[11px] leading-relaxed text-slate-300">
                          {item.effect}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {(hunter.assets || []).length > 0 && (
                  <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5 text-xs">
                    <div className="font-semibold text-slate-200">Tài sản &amp; Căn cứ sở hữu</div>
                    <div className="mt-1 text-slate-400">
                      {(hunter.assets || []).join(' · ')}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: CHIẾN CUỘC & LÃNH ĐỊA */}
          {activeTab === 'combat' && (
            <div className="space-y-5">
              {/* Combat Banner */}
              <div
                className={`rounded-xl border p-4 ${
                  combat?.active
                    ? 'border-rose-500/45 bg-rose-950/20'
                    : 'border-white/10 bg-white/[0.02]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Swords
                      className={`h-4 w-4 ${combat?.active ? 'text-rose-400' : 'text-slate-400'}`}
                    />
                    <span>
                      {combat?.active
                        ? 'CHIẾN CUỘC ĐANG DIỄN RA'
                        : 'Chưa vào trạng thái giao chiến trực diện'}
                    </span>
                  </div>
                  <div className="font-mono text-xs tabular-nums">
                    {combat?.domainClash ? (
                      <span className="font-semibold text-amber-300">
                        XUNG ĐỘT LÃNH ĐỊA — TẤT TRÚNG TRIỆT TIÊU
                      </span>
                    ) : (
                      <span className="text-slate-400">
                        Không có xung đột Lãnh Địa
                      </span>
                    )}
                  </div>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {combat?.briefing ||
                    'Khu vực hiện tại chưa phát sinh giao tranh trực tiếp. Bộ Phán Quyết ASV sẽ tự động tính toán xúc xắc 2d10 và so chiếu TL địch ngay khi nổ ra xung đột.'}
                </p>
              </div>

              {/* Active Expanded Domains */}
              <div className="space-y-2.5">
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-white">
                  <Flame className="h-4 w-4 text-violet-300" />
                  <span>Lãnh Địa Đang Triển Khai</span>
                </h3>
                {(combat?.expandedDomains || []).length === 0 ? (
                  <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-xs text-slate-400">
                    Chưa có Lãnh Địa nào được triển khai trên chiến trường.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {(combat?.expandedDomains || []).map((dom, idx) => (
                      <div
                        key={`${dom.name}-${idx}`}
                        className="space-y-1 rounded-xl border border-violet-500/35 bg-violet-950/20 p-3.5 text-xs"
                      >
                        <div className="font-semibold text-violet-100">
                          {dom.name}
                        </div>
                        {dom.caster && (
                          <div className="text-[11px] text-cyan-300">
                            Người triển khai: {dom.caster}
                          </div>
                        )}
                        {dom.effect && (
                          <div className="text-slate-300">{dom.effect}</div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Participating Units & Live Objective Matchup */}
              <div className="space-y-2.5">
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-white">
                  <Crosshair className="h-4 w-4 text-cyan-300" />
                  <span>Đơn Vị Tham Chiến &amp; Phán Quyết Tương Quan ASV</span>
                </h3>
                {(combat?.combatants || []).length === 0 ? (
                  <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-xs text-slate-400">
                    Chưa có đơn vị địch thủ hoặc đồng minh nào được khóa mục tiêu trên chiến trường. Điểm tấn công chuẩn cao nhất của bạn hiện đạt{' '}
                    <span className="font-mono font-semibold text-cyan-200">
                      {oracle.bestOffense}
                    </span>
                    .
                  </div>
                ) : (
                  <div className="space-y-2">
                    {(combat?.combatants || []).map((unit, idx) => {
                      const matchup = oracle.matchups.find(
                        (m) => m.name === unit.name,
                      );
                      return (
                        <div
                          key={`${unit.name}-${idx}`}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-semibold text-white">
                              {unit.name}
                              {unit.threatLevel !== undefined && (
                                <span className="ml-2 font-mono text-rose-300">
                                  TL {unit.threatLevel}
                                </span>
                              )}
                            </div>
                            <div className="mt-0.5 text-[11px] text-slate-400">
                              {[unit.faction, unit.status].filter(Boolean).join(' · ')}
                            </div>
                          </div>
                          {matchup && (
                            <div className="text-right font-mono text-[11px] tabular-nums">
                              <div className="text-slate-300">
                                ASV {oracle.bestOffense} vs Ngưỡng {matchup.threshold} ({matchup.margin >= 0 ? `+${matchup.margin}` : matchup.margin})
                              </div>
                              <div
                                className={
                                  matchup.margin >= 18
                                    ? 'font-semibold text-emerald-300'
                                    : matchup.margin <= -18
                                      ? 'font-semibold text-rose-300'
                                      : 'font-semibold text-amber-200'
                                }
                              >
                                {matchup.verdict}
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
          )}

          {/* TAB 5: THẾ GIỚI TUYẾN & CÁNH BƯỚM */}
          {activeTab === 'timeline' && (
            <div className="space-y-5">
              {/* Canon Divergence & Upcoming Major Event */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="space-y-2 rounded-xl border border-white/10 bg-white/[0.02] p-4 lg:col-span-7">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">
                      Độ Cải Biên Nguyên Tác ({divergenceStage.label})
                    </span>
                    <span className="font-mono text-sm font-bold tabular-nums text-cyan-300">
                      {divergence}%
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-violet-400 to-rose-400"
                      style={{ width: `${divergence}%` }}
                    />
                  </div>
                  <p className="text-[11px] leading-relaxed text-slate-400">
                    {divergenceStage.desc}
                  </p>
                  <div className="grid grid-cols-4 gap-1 pt-1 text-[10px] text-slate-500">
                    <span className={divergenceStage.tier === 1 ? 'font-semibold text-cyan-300' : ''}>
                      0–19% Gợn sóng
                    </span>
                    <span className={divergenceStage.tier === 2 ? 'font-semibold text-violet-300' : ''}>
                      20–49% Lệch cục bộ
                    </span>
                    <span className={divergenceStage.tier === 3 ? 'font-semibold text-amber-300' : ''}>
                      50–79% Trật ray
                    </span>
                    <span className={divergenceStage.tier === 4 ? 'font-semibold text-rose-300' : ''}>
                      80–100% Thế giới IF
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 rounded-xl border border-white/10 bg-white/[0.02] p-4 lg:col-span-5">
                  <div className="text-[11px] text-slate-400">Chương truyện hiện tại</div>
                  <div className="text-sm font-semibold text-white">{displayArc}</div>
                  {hunter.upcomingEvent && (
                    <div className="border-t border-white/10 pt-2 text-xs">
                      <div className="text-slate-400">Sự kiện lớn sắp tới:</div>
                      <div className="mt-0.5 font-medium text-amber-200">
                        {hunter.upcomingEvent.name}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] tabular-nums text-cyan-300">
                        Còn khoảng {hunter.upcomingEvent.countdownDays} ngày
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Trục Chính 4 Màn (Interactive Checklist) */}
              <div className="space-y-3 rounded-xl border border-violet-500/30 bg-violet-950/15 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-violet-100">
                    <GitBranch className="h-4 w-4 text-violet-300" />
                    <span>Trục Chính 4 Màn &amp; Theo Dõi Phục Bút</span>
                  </div>
                  <span className="text-[11px] text-cyan-200">
                    {longArc?.currentAct || 'Màn 1 · Khởi'}
                  </span>
                </div>
                {longArc?.mainAxis && (
                  <div className="text-xs leading-relaxed text-slate-200">
                    <strong className="text-slate-400">Trục chính:</strong> {longArc.mainAxis}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 pt-1 md:grid-cols-2">
                  {/* Nghị trình các phe ngầm */}
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold text-slate-300">
                      Nghị trình các phe ngầm (nhấn để đổi trạng thái)
                    </div>
                    {(longArc?.factionAgendas || []).length === 0 ? (
                      <div className="text-xs text-slate-400">
                        Chưa ghi nhận nghị trình ngầm cụ thể.
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {(longArc?.factionAgendas || []).map((rawItem, idx) => {
                          const parsed = parseChecklistItem(rawItem);
                          const status =
                            checklistOverrides[`agenda:${parsed.text}`] ||
                            parsed.status;
                          return (
                            <button
                              key={`agenda-${idx}`}
                              type="button"
                              onClick={() => handleToggleChecklist('agenda', rawItem)}
                              className="flex w-full items-start gap-2 rounded-lg border border-white/10 bg-slate-950/60 px-2.5 py-2 text-left text-xs transition-colors hover:border-violet-400/40"
                            >
                              {status === 'Hoàn thành' ? (
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                              ) : status === 'Vô hiệu' ? (
                                <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                              ) : (
                                <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
                              )}
                              <div className="min-w-0 flex-1">
                                <span
                                  className={
                                    status === 'Vô hiệu'
                                      ? 'text-slate-500 line-through'
                                      : status === 'Hoàn thành'
                                        ? 'text-emerald-200'
                                        : 'text-slate-200'
                                  }
                                >
                                  {parsed.text}
                                </span>
                                <span className="ml-2 text-[10px] text-slate-400">
                                  [{status}]
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Huyền niệm & Phục bút */}
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold text-slate-300">
                      Huyền niệm &amp; Phục bút (nhấn để đổi trạng thái)
                    </div>
                    {(longArc?.unresolvedHooks || []).length === 0 ? (
                      <div className="text-xs text-slate-400">
                        Chưa ghi nhận phục bút lớn nào.
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {(longArc?.unresolvedHooks || []).map((rawItem, idx) => {
                          const parsed = parseChecklistItem(rawItem);
                          const status =
                            checklistOverrides[`hook:${parsed.text}`] ||
                            parsed.status;
                          return (
                            <button
                              key={`hook-${idx}`}
                              type="button"
                              onClick={() => handleToggleChecklist('hook', rawItem)}
                              className="flex w-full items-start gap-2 rounded-lg border border-white/10 bg-slate-950/60 px-2.5 py-2 text-left text-xs transition-colors hover:border-violet-400/40"
                            >
                              {status === 'Hoàn thành' ? (
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                              ) : status === 'Vô hiệu' ? (
                                <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                              ) : (
                                <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                              )}
                              <div className="min-w-0 flex-1">
                                <span
                                  className={
                                    status === 'Vô hiệu'
                                      ? 'text-slate-500 line-through'
                                      : status === 'Hoàn thành'
                                        ? 'text-emerald-200'
                                        : 'text-slate-200'
                                  }
                                >
                                  {parsed.text}
                                </span>
                                <span className="ml-2 text-[10px] text-slate-400">
                                  [{status}]
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Sự kiện thế giới & Chuỗi nhân quả Cánh Bướm */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2 rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <h4 className="text-xs font-semibold text-white">
                    Sự Kiện Thế Giới Đang Diễn Ra
                  </h4>
                  {worldEvents.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      Chưa có sự kiện cấp toàn vùng mới được ghi nhận.
                    </p>
                  ) : (
                    <div className="divide-y divide-white/10">
                      {worldEvents.map((ev, idx) => (
                        <div key={`${ev.name}-${idx}`} className="py-2 first:pt-0 last:pb-0 text-xs">
                          <div className="font-semibold text-cyan-200">{ev.name}</div>
                          <div className="mt-0.5 leading-relaxed text-slate-300">
                            {ev.description}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-2 rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <h4 className="text-xs font-semibold text-white">
                    Chuỗi Nhân Quả Hiệu Ứng Cánh Bướm
                  </h4>
                  {butterflyEffects.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      Chưa phát sinh gợn sóng cánh bướm lớn nào trên dòng thời gian.
                    </p>
                  ) : (
                    <ol className="space-y-1.5 text-xs leading-relaxed text-slate-300">
                      {butterflyEffects.map((item, idx) => (
                        <li
                          key={idx}
                          className="border-b border-white/5 pb-1.5 last:border-none last:pb-0"
                        >
                          <span className="mr-1.5 font-mono text-violet-300">
                            {String(idx + 1).padStart(2, '0')}.
                          </span>
                          {item}
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
