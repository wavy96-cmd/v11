import React, { useMemo } from 'react';
import { BookMarked, Dices, Scale, ShieldAlert, Sliders, Sparkles } from 'lucide-react';
import type { HunterJjkSixStats, HunterJjkWorldProfile, MvuHunterRank } from '../types/ark';
import { HUNTER_JUJUTSU_BUILTIN_LOREBOOK_META } from '../data/hunterJujutsuBuiltInLorebook';
import {
  auditCausalBalance,
  estimateJjkThreatLevel,
  getJjkRankBudget,
  getJjkRankStartingYen,
  getJjkStatTierLabel,
  getJjkTimelinePreset,
  isZeroCeHeavenlyRestriction,
  JJK_FACTION_OPTIONS,
  JJK_POWER_CHIPS,
  JJK_RANDOM_TECHNIQUES,
  JJK_RANK_BUDGETS,
  JJK_SIX_STAT_META,
  JJK_TIMELINE_PRESETS,
  JJK_VOW_CHIPS,
} from '../utils/jjkCombatOracle';

interface HunterJjkSetupPanelProps {
  profile: HunterJjkWorldProfile;
  onChange: (next: HunterJjkWorldProfile) => void;
  onSyncClockDate?: (year: number, month: number, day: number, eraLabel: string) => void;
  onOpenLorebook: () => void;
}

export const HunterJjkSetupPanel: React.FC<HunterJjkSetupPanelProps> = ({
  profile,
  onChange,
  onSyncClockDate,
  onOpenLorebook,
}) => {
  const timeline = useMemo(
    () => getJjkTimelinePreset(profile.timelineId),
    [profile.timelineId],
  );
  const rankBudget = useMemo(
    () => getJjkRankBudget(profile.rank),
    [profile.rank],
  );
  const totalUsed = useMemo(
    () =>
      profile.sixStats.ceTotal +
      profile.sixStats.ceOutput +
      profile.sixStats.ceControl +
      profile.sixStats.physical +
      profile.sixStats.intellect +
      profile.sixStats.spirit,
    [profile.sixStats],
  );
  const remaining = rankBudget - totalUsed;
  const zeroCe = useMemo(
    () => isZeroCeHeavenlyRestriction(profile.sixStats),
    [profile.sixStats],
  );
  const tlEstimate = useMemo(
    () => estimateJjkThreatLevel(profile.sixStats, zeroCe ? 0 : 35),
    [profile.sixStats, zeroCe],
  );
  const causalAudit = useMemo(
    () =>
      auditCausalBalance({
        techniqueName: profile.techniqueName,
        techniqueEffect: profile.techniqueEffect,
        techniqueVowText: profile.techniqueVowText,
        powerChips: profile.powerChips,
        vowChips: profile.vowChips,
        sixStats: profile.sixStats,
        rank: profile.rank,
      }),
    [profile],
  );

  const syncDateToClock = (dateStr: string, arcTitle: string) => {
    if (!onSyncClockDate) return;
    const match = dateStr.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (!match) return;
    const y = Number(match[1]);
    const m = Number(match[2]);
    const d = Number(match[3]);
    if (y >= 1900 && y <= 2100 && m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      onSyncClockDate(y, m, d, arcTitle);
    }
  };

  const handleSelectTimeline = (id: HunterJjkWorldProfile['timelineId']) => {
    const preset = getJjkTimelinePreset(id);
    const nextDate = id === 'custom' ? profile.startDate : preset.startDate;
    onChange({
      ...profile,
      timelineId: id,
      timelineLabel: preset.label,
      startDate: nextDate,
    });
    syncDateToClock(nextDate, preset.arcTitle);
  };

  const handleDateChange = (val: string) => {
    onChange({ ...profile, startDate: val });
    syncDateToClock(val, timeline.arcTitle);
  };

  const handleSelectRank = (rank: MvuHunterRank) => {
    const budget = getJjkRankBudget(rank);
    const base = Math.floor(budget / 6);
    const rem = budget - base * 6;
    const nextStats: HunterJjkSixStats = zeroCe
      ? {
          ceTotal: 0,
          ceOutput: 0,
          ceControl: 0,
          physical: Math.min(220, Math.round(budget * 0.48)),
          intellect: Math.min(220, Math.round(budget * 0.26)),
          spirit: Math.min(220, Math.max(0, budget - Math.round(budget * 0.48) - Math.round(budget * 0.26))),
        }
      : {
          ceTotal: base + (rem > 0 ? 1 : 0),
          ceOutput: base + (rem > 1 ? 1 : 0),
          ceControl: base + (rem > 2 ? 1 : 0),
          physical: base + (rem > 3 ? 1 : 0),
          intellect: base + (rem > 4 ? 1 : 0),
          spirit: base,
        };
    onChange({
      ...profile,
      rank,
      sixStats: nextStats,
      startingYen: getJjkRankStartingYen(rank),
    });
  };

  const handleDistributeEvenly = () => {
    const base = Math.floor(rankBudget / 6);
    const rem = rankBudget - base * 6;
    onChange({
      ...profile,
      sixStats: {
        ceTotal: Math.min(220, base + (rem > 0 ? 1 : 0)),
        ceOutput: Math.min(220, base + (rem > 1 ? 1 : 0)),
        ceControl: Math.min(220, base + (rem > 2 ? 1 : 0)),
        physical: Math.min(220, base + (rem > 3 ? 1 : 0)),
        intellect: Math.min(220, base + (rem > 4 ? 1 : 0)),
        spirit: Math.min(220, base),
      },
    });
  };

  const handleZeroCePreset = () => {
    const phys = Math.min(220, Math.max(105, Math.round(rankBudget * 0.5)));
    const intel = Math.min(220, Math.round((rankBudget - phys) * 0.5));
    const spirit = Math.min(220, Math.max(0, rankBudget - phys - intel));
    const hrTech = JJK_RANDOM_TECHNIQUES[JJK_RANDOM_TECHNIQUES.length - 1];
    onChange({
      ...profile,
      sixStats: {
        ceTotal: 0,
        ceOutput: 0,
        ceControl: 0,
        physical: phys,
        intellect: intel,
        spirit,
      },
      techniqueName: hrTech.name,
      techniqueEffect: hrTech.effect,
      techniqueVowText: hrTech.vowText,
      powerChips: [...hrTech.powerChips],
      vowChips: [...hrTech.vowChips],
      startingWeapon: 'Trường Côn Chú Cụ Cấp 1',
    });
  };

  const handleStatChange = (key: keyof HunterJjkSixStats, raw: number) => {
    const clamped = Math.max(0, Math.min(220, Math.round(raw || 0)));
    onChange({
      ...profile,
      sixStats: {
        ...profile.sixStats,
        [key]: clamped,
      },
    });
  };

  const handleToggleChip = (listKey: 'powerChips' | 'vowChips', chipId: string) => {
    const current = profile[listKey] || [];
    const exists = current.includes(chipId);
    const nextList = exists
      ? current.filter((c) => c !== chipId)
      : [...current, chipId];
    onChange({ ...profile, [listKey]: nextList });
  };

  const handleRandomTechnique = () => {
    const pool = zeroCe
      ? [JJK_RANDOM_TECHNIQUES[JJK_RANDOM_TECHNIQUES.length - 1]]
      : JJK_RANDOM_TECHNIQUES.slice(0, -1);
    const currentIdx = pool.findIndex((t) => t.name === profile.techniqueName);
    const next = pool[(currentIdx + 1 + Math.floor(Math.random() * Math.max(1, pool.length - 1))) % pool.length] || pool[0];
    onChange({
      ...profile,
      techniqueName: next.name,
      techniqueEffect: next.effect,
      techniqueVowText: next.vowText,
      powerChips: [...next.powerChips],
      vowChips: [...next.vowChips],
    });
  };

  return (
    <div className="mt-3 space-y-4 rounded-xl border border-violet-500/30 bg-[#100e20]/95 p-4 text-xs text-slate-200">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-violet-200">
            Bộ Khởi Tạo Cân Bằng Nhân Quả · Chú Ảnh Hồi Hưởng v3.5
          </div>
          <div className="mt-0.5 text-[11px] leading-relaxed text-slate-400">
            Tích hợp Lorebook Thuần Việt ({HUNTER_JUJUTSU_BUILTIN_LOREBOOK_META.entryCount} mục: 25 nhân vật nguyên tác MBTI &amp; Bát Duy Jung, 5 kịch bản mốc thời gian, thuật lý chú thuật) · Bộ Phán Quyết Chiến Đấu ASV.
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenLorebook}
          className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border border-violet-400/35 bg-violet-500/15 px-3 text-[11px] font-medium text-violet-100 transition-colors hover:bg-violet-500/25 whitespace-nowrap"
        >
          <BookMarked className="h-3.5 w-3.5" />
          <span>Xem Lorebook</span>
        </button>
      </div>

      {/* 1. Mốc Thời Gian / Chương Truyện */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-slate-100">1. Mốc Thời Gian &amp; Chương Truyện</span>
          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <label htmlFor="jjk-start-date">Ngày khởi điểm:</label>
            <input
              id="jjk-start-date"
              type="date"
              value={profile.startDate}
              onChange={(e) => handleDateChange(e.target.value)}
              className="rounded-md border border-white/15 bg-slate-950/80 px-2 py-1 text-[11px] font-mono tabular-nums text-cyan-200 focus:border-cyan-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {JJK_TIMELINE_PRESETS.map((item) => {
            const active = profile.timelineId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTimeline(item.id)}
                className={`rounded-lg border px-2.5 py-2 text-left text-[11px] font-medium transition-colors ${
                  active
                    ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-100'
                    : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white'
                }`}
              >
                <div className="truncate font-semibold">{item.shortLabel}</div>
                <div className="mt-0.5 truncate text-[10px] text-slate-400">
                  {item.startDate}
                </div>
              </button>
            );
          })}
        </div>
        <div className="text-[11px] leading-relaxed text-slate-400">
          {timeline.summary}
        </div>
      </div>

      {/* 2. Phe Phái & Cấp Bậc Khởi Đầu */}
      <div className="grid grid-cols-1 gap-3 border-t border-white/10 pt-3 md:grid-cols-2">
        <div className="space-y-1.5">
          <div className="font-semibold text-slate-100">2. Phe Phái Khởi Đầu</div>
          <div className="grid grid-cols-2 gap-1.5">
            {JJK_FACTION_OPTIONS.map((fac) => {
              const active = profile.faction === fac;
              return (
                <button
                  key={fac}
                  type="button"
                  onClick={() => onChange({ ...profile, faction: fac })}
                  className={`rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-medium transition-colors truncate ${
                    active
                      ? 'border-violet-400/60 bg-violet-500/20 text-violet-100'
                      : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25'
                  }`}
                >
                  {fac}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-slate-100">3. Cấp Bậc &amp; Ngân Sách Điểm</span>
            <span className="font-mono text-[11px] tabular-nums text-cyan-300">
              Ngân sách: {rankBudget}đ · ¥{(profile.startingYen ?? getJjkRankStartingYen(profile.rank)).toLocaleString('en-US')}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {JJK_RANK_BUDGETS.map((opt) => {
              const active = profile.rank === opt.rank;
              return (
                <button
                  key={opt.rank}
                  type="button"
                  onClick={() => handleSelectRank(opt.rank)}
                  className={`rounded-lg border px-2 py-1.5 text-left text-[11px] transition-colors ${
                    active
                      ? 'border-violet-400/65 bg-violet-500/22 text-white'
                      : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25'
                  }`}
                >
                  <div className="truncate font-semibold">{opt.rank}</div>
                  <div className="font-mono text-[10px] tabular-nums text-slate-400">
                    {opt.budget}đ
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Bảng Phân Bổ 6 Chỉ Số Chú Thuật (ASV) */}
      <div className="space-y-2.5 border-t border-white/10 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-semibold text-slate-100">
            <Sliders className="h-3.5 w-3.5 text-cyan-300" />
            <span>4. Bảng Phân Bổ 6 Chỉ Số Chú Thuật (ASV)</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleDistributeEvenly}
              className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition-colors hover:bg-white/10 whitespace-nowrap"
            >
              Chia đều ({rankBudget}đ)
            </button>
            <button
              type="button"
              onClick={handleZeroCePreset}
              className="rounded-md border border-amber-400/35 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-200 transition-colors hover:bg-amber-500/20 whitespace-nowrap"
            >
              Mẫu Thiên Dữ 0 CL
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
          <div className="font-mono tabular-nums">
            Đã phân bổ:{' '}
            <span className={remaining < 0 ? 'font-semibold text-rose-300' : 'font-semibold text-cyan-200'}>
              {totalUsed} / {rankBudget}
            </span>
            <span className="mx-1.5 text-slate-500">·</span>
            <span>
              {remaining >= 0 ? `Còn dư ${remaining}đ` : `Vượt ngân sách ${Math.abs(remaining)}đ`}
            </span>
          </div>
          <div className="font-mono tabular-nums text-violet-200">
            Ước lượng: {tlEstimate.label}
          </div>
        </div>

        {zeroCe && (
          <div className="rounded-lg border border-amber-400/40 bg-amber-500/10 px-3 py-2 text-[11px] leading-relaxed text-amber-100">
            <strong>Đã kích hoạt Thiên Dữ Chú Phược (0 Chú Lực):</strong> Miễn dịch khóa tất trúng Lãnh Địa thường &amp; xuyên kết giới, nhục thể vượt chuẩn; không sử dụng Sinh Đắc Thuật Thức và bắt buộc dựa vào Chú Cụ để diệt Chú Linh.
          </div>
        )}

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {JJK_SIX_STAT_META.map((meta) => {
            const val = profile.sixStats[meta.key];
            return (
              <div
                key={meta.key}
                className="rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-100">{meta.label}</span>
                  <input
                    type="number"
                    min={0}
                    max={220}
                    value={val}
                    onChange={(e) => handleStatChange(meta.key, Number(e.target.value))}
                    className="w-16 rounded border border-white/15 bg-slate-900 px-1.5 py-0.5 text-right font-mono text-xs tabular-nums text-cyan-200 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={220}
                  value={val}
                  onChange={(e) => handleStatChange(meta.key, Number(e.target.value))}
                  className="mt-1.5 h-1.5 w-full cursor-pointer accent-violet-400"
                />
                <div className="mt-1 flex items-center justify-between gap-2 text-[10px] text-slate-400">
                  <span className="truncate">{getJjkStatTierLabel(val)}</span>
                  <span className="shrink-0 text-slate-500">0–220</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Cân Bằng Nhân Quả Thuật Thức */}
      <div className="space-y-2.5 border-t border-white/10 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-semibold text-slate-100">
            <Scale className="h-3.5 w-3.5 text-violet-300" />
            <span>5. Cân Bằng Nhân Quả Sinh Đắc Thuật Thức</span>
          </div>
          <button
            type="button"
            onClick={handleRandomTechnique}
            className="inline-flex items-center gap-1.5 rounded-md border border-violet-400/35 bg-violet-500/15 px-2.5 py-1 text-[11px] font-medium text-violet-100 transition-colors hover:bg-violet-500/25 whitespace-nowrap"
          >
            <Dices className="h-3.5 w-3.5" />
            <span>Ngẫu nhiên thuật thức</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] text-slate-400">
              Tên Sinh Đắc Thuật Thức
            </label>
            <input
              type="text"
              value={profile.techniqueName}
              onChange={(e) =>
                onChange({ ...profile, techniqueName: e.target.value })
              }
              placeholder="VD: Tàn Hưởng Kính Ấn"
              className="w-full rounded-lg border border-white/15 bg-slate-950/80 px-2.5 py-1.5 text-xs text-white focus:border-violet-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-slate-400">
              Chú cụ / Vũ khí khởi đầu (chỉ 1 món cầm tay)
            </label>
            <input
              type="text"
              value={profile.startingWeapon || ''}
              onChange={(e) =>
                onChange({ ...profile, startingWeapon: e.target.value })
              }
              placeholder="VD: Đoản Đao Chú Cụ Cấp 2"
              className="w-full rounded-lg border border-white/15 bg-slate-950/80 px-2.5 py-1.5 text-xs text-white focus:border-violet-400 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] text-slate-400">
            Hiệu ứng cốt lõi của thuật thức
          </label>
          <textarea
            rows={2}
            value={profile.techniqueEffect}
            onChange={(e) =>
              onChange({ ...profile, techniqueEffect: e.target.value })
            }
            placeholder="Mô tả cơ chế vận hành thuật thức trong thực chiến..."
            className="w-full rounded-lg border border-white/15 bg-slate-950/80 px-2.5 py-1.5 text-xs text-white focus:border-violet-400 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-[11px] text-slate-400">
            Ràng buộc / Khế ước cưỡng chế &amp; nhược điểm
          </label>
          <textarea
            rows={2}
            value={profile.techniqueVowText}
            onChange={(e) =>
              onChange({ ...profile, techniqueVowText: e.target.value })
            }
            placeholder="VD: Bắt buộc chạm trực tiếp; tối đa 3 mục tiêu; không vượt cấp tất sát..."
            className="w-full rounded-lg border border-white/15 bg-slate-950/80 px-2.5 py-1.5 text-xs text-white focus:border-violet-400 focus:outline-none"
          />
        </div>

        {/* Đặc tính sức mạnh */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-medium text-cyan-200">
            Đặc tính sức mạnh (chọn các yếu tố thuật thức sở hữu)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {JJK_POWER_CHIPS.map((chip) => {
              const active = profile.powerChips.includes(chip.id);
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => handleToggleChip('powerChips', chip.id)}
                  className={`rounded-md border px-2 py-1 text-[11px] transition-colors ${
                    active
                      ? 'border-cyan-400/65 bg-cyan-500/20 text-cyan-100'
                      : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Ràng buộc / Khế ước cưỡng chế */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-medium text-violet-200">
            Ràng buộc / Khế ước cưỡng chế (đối trọng nhân quả)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {JJK_VOW_CHIPS.map((chip) => {
              const active = profile.vowChips.includes(chip.id);
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => handleToggleChip('vowChips', chip.id)}
                  className={`rounded-md border px-2 py-1 text-[11px] transition-colors ${
                    active
                      ? 'border-violet-400/65 bg-violet-500/22 text-violet-100'
                      : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Kết quả kiểm định Cán Cân Nhân Quả */}
        <div
          className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-[11px] leading-relaxed ${
            causalAudit.status === 'overpowered'
              ? 'border-amber-400/45 bg-amber-500/10 text-amber-100'
              : causalAudit.status === 'strict'
                ? 'border-cyan-400/40 bg-cyan-500/10 text-cyan-100'
                : 'border-emerald-400/35 bg-emerald-500/10 text-emerald-100'
          }`}
        >
          {causalAudit.status === 'overpowered' ? (
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          ) : (
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
          )}
          <div className="min-w-0">
            <div className="font-semibold">{causalAudit.summary}</div>
            {causalAudit.hasCheatKeywords && (
              <div className="mt-0.5 text-[10px] text-amber-200/90">
                Phát hiện từ khóa vượt chuẩn ({causalAudit.cheatHits.join(', ')}). Bạn vẫn có thể khai cuộc ngay — quy luật thế giới sẽ tự thêm 1–2 ràng buộc cân bằng ở Lượt 1.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
