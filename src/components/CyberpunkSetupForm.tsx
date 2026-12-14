import {
  BookMarked,
  Cpu,
  MapPin,
  RefreshCw,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import type {
  CyberpunkDistrictTier,
  CyberpunkOriginId,
  CyberpunkProfile,
  CyberpunkStarterCyberwareId,
} from '../types/ark';
import {
  buildCyberpunkNoirOpeningScenario,
  computeCyberpunkStartingHumanity,
  CYBERPUNK_BUILTIN_LOREBOOK_META,
  CYBERPUNK_DISTRICTS,
  CYBERPUNK_ORIGINS,
  CYBERPUNK_STARTER_CYBERWARE,
  getCyberpunkOriginMeta,
  getCyberpunkStarterCyberwareMeta,
} from '../data/cyberpunkBuiltInLorebook';
import { formatCyberpunkCredits } from '../utils/cyberpunkMvuHelper';

interface CyberpunkSetupFormProps {
  profile: CyberpunkProfile;
  onChange: (next: CyberpunkProfile) => void;
  onApplyNoirOpening: (openingText: string) => void;
  onOpenLorebook: () => void;
}

export function CyberpunkSetupForm({
  profile,
  onChange,
  onApplyNoirOpening,
  onOpenLorebook,
}: CyberpunkSetupFormProps) {
  const patch = (partial: Partial<CyberpunkProfile>) => {
    onChange({ ...profile, ...partial });
  };

  const handleSelectOrigin = (originId: CyberpunkOriginId) => {
    const meta = getCyberpunkOriginMeta(originId);
    const nextHumanity = computeCyberpunkStartingHumanity(
      originId,
      profile.starterCyberwareId,
    );
    const next: CyberpunkProfile = {
      ...profile,
      originId: meta.id,
      originLabel: meta.label,
      districtTier: meta.recommendedTier,
      startingCredits: meta.startingCredits,
      startingStreetCred: meta.startingStreetCred,
      startingHumanity: nextHumanity,
    };
    onChange(next);
  };

  const handleSelectDistrict = (districtTier: CyberpunkDistrictTier) => {
    patch({ districtTier });
  };

  const handleSelectCyberware = (cyberwareId: CyberpunkStarterCyberwareId) => {
    const cw = getCyberpunkStarterCyberwareMeta(cyberwareId);
    const nextHumanity = computeCyberpunkStartingHumanity(
      profile.originId,
      cyberwareId,
    );
    patch({
      starterCyberwareId: cw.id,
      starterCyberwareName: cw.name,
      startingHumanity: nextHumanity,
    });
  };

  const selectedCw = getCyberpunkStarterCyberwareMeta(profile.starterCyberwareId);
  const openingPreview = buildCyberpunkNoirOpeningScenario(profile);

  return (
    <div className="mt-3 rounded-xl bg-[#070c16]/95 ring-1 ring-inset ring-cyan-400/25 overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-gradient-to-r from-cyan-500/12 via-fuchsia-500/6 to-transparent px-4 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-100">
            <Cpu className="h-4 w-4 shrink-0 text-cyan-300" />
            <span>Hồ Sơ Cyber-ID · Tân Cửu Long 2099</span>
          </div>
          <div className="mt-0.5 text-[11px] text-slate-300/85">
            Đã nạp {CYBERPUNK_BUILTIN_LOREBOOK_META.entryCount} mục Lorebook Cyberpunk 2099 &amp; Thiết Bị Đầu Cuối Neural-Link
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenLorebook}
          className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-cyan-500/15 px-3 text-[11px] font-semibold text-cyan-100 ring-1 ring-inset ring-cyan-400/35 transition-colors hover:bg-cyan-500/25 whitespace-nowrap"
        >
          <BookMarked className="h-3.5 w-3.5" />
          <span>Xem 10 mục Lorebook</span>
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* Identity row */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="text-[11px] font-medium text-slate-300">
              Biệt danh đường phố (Alias)
            </span>
            <input
              type="text"
              value={profile.alias}
              onChange={(e) => patch({ alias: e.target.value })}
              placeholder="VD: V / Kaito / Ghost"
              className="mt-1 w-full rounded-lg bg-[#0b1220] px-3 py-2 text-xs text-slate-100 ring-1 ring-inset ring-white/[0.12] focus:outline-none focus:ring-cyan-400"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-medium text-slate-300">
              Tên thật (tùy chọn)
            </span>
            <input
              type="text"
              value={profile.realName || ''}
              onChange={(e) => patch({ realName: e.target.value })}
              placeholder="VD: Trần Khải"
              className="mt-1 w-full rounded-lg bg-[#0b1220] px-3 py-2 text-xs text-slate-100 ring-1 ring-inset ring-white/[0.12] focus:outline-none focus:ring-cyan-400"
            />
          </label>
          <div>
            <span className="text-[11px] font-medium text-slate-300">
              Giới tính
            </span>
            <div className="mt-1 grid grid-cols-2 gap-1.5">
              {(['Nam', 'Nữ'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => patch({ gender: g })}
                  className={`rounded-lg py-2 text-xs font-medium ring-1 ring-inset transition-colors ${
                    profile.gender === g
                      ? 'bg-cyan-500/20 text-cyan-100 ring-cyan-400/50'
                      : 'bg-[#0b1220] text-slate-400 ring-white/[0.1] hover:text-slate-200'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 1. Origins (4 options) */}
        <div>
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-200">
            <UserCheck className="h-3.5 w-3.5 text-cyan-300" />
            <span>1. Chọn Xuất thân (4 tuyến)</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {CYBERPUNK_ORIGINS.map((orig) => {
              const selected = profile.originId === orig.id;
              return (
                <button
                  key={orig.id}
                  type="button"
                  onClick={() => handleSelectOrigin(orig.id)}
                  className={`rounded-xl p-3 text-left ring-1 ring-inset transition-colors ${
                    selected
                      ? 'bg-cyan-500/14 ring-cyan-400/55 text-white'
                      : 'bg-[#0b1220] ring-white/[0.08] text-slate-200 hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold">{orig.label}</span>
                    <span className="text-[11px] font-mono text-cyan-300 tabular-nums shrink-0">
                      {formatCyberpunkCredits(orig.startingCredits)}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {orig.tagline}
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300/90">
                    {orig.summary}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. District Tier (3 tiers) */}
        <div>
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-200">
            <MapPin className="h-3.5 w-3.5 text-cyan-300" />
            <span>2. Tầng cư trú tại Tân Cửu Long</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {CYBERPUNK_DISTRICTS.map((dist) => {
              const selected = profile.districtTier === dist.id;
              return (
                <button
                  key={dist.id}
                  type="button"
                  onClick={() => handleSelectDistrict(dist.id)}
                  className={`rounded-xl p-3 text-left ring-1 ring-inset transition-colors ${
                    selected
                      ? 'bg-cyan-500/14 ring-cyan-400/55 text-white'
                      : 'bg-[#0b1220] ring-white/[0.08] text-slate-200 hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="text-xs font-semibold">{dist.id}</div>
                  <div className="mt-0.5 text-[10px] font-mono text-cyan-300/90 tabular-nums">
                    {dist.altitude}
                  </div>
                  <p className="mt-1.5 text-[11px] leading-snug text-slate-400">
                    {dist.summary}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Starter Cyberware (4 implants) */}
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200">
              <Cpu className="h-3.5 w-3.5 text-cyan-300" />
              <span>3. Chọn 1 Thiết bị cấy ghép khởi đầu</span>
            </span>
            <span className="text-[11px] font-mono text-slate-400 tabular-nums">
              Tải {selectedCw.load}% · Nhân Tính còn {profile.startingHumanity}%
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {CYBERPUNK_STARTER_CYBERWARE.map((cw) => {
              const selected = profile.starterCyberwareId === cw.id;
              return (
                <button
                  key={cw.id}
                  type="button"
                  onClick={() => handleSelectCyberware(cw.id)}
                  className={`rounded-xl p-3 text-left ring-1 ring-inset transition-colors ${
                    selected
                      ? 'bg-fuchsia-500/14 ring-fuchsia-400/55 text-white'
                      : 'bg-[#0b1220] ring-white/[0.08] text-slate-200 hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold">{cw.name}</span>
                    <span className="text-[10px] font-mono text-fuchsia-300 tabular-nums shrink-0">
                      Khe {cw.slotLabel} · Tải {cw.load}%
                    </span>
                  </div>
                  <div className="mt-0.5 text-[10px] text-slate-400">
                    {cw.tier} · Nhân Tính {cw.humanityDelta}%
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-300/90">
                    {cw.summary}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Appearance */}
        <label className="block">
          <span className="text-[11px] font-medium text-slate-300">
            Ngoại hình &amp; Dấu ấn Cyberware
          </span>
          <input
            type="text"
            value={profile.appearance}
            onChange={(e) => patch({ appearance: e.target.value })}
            className="mt-1 w-full rounded-lg bg-[#0b1220] px-3 py-2 text-xs text-slate-100 ring-1 ring-inset ring-white/[0.12] focus:outline-none focus:ring-cyan-400"
          />
        </label>

        {/* Summary KPI Strip + Auto Cyber-Noir Opening Preview */}
        <div className="rounded-xl bg-[#0b1220] p-3.5 ring-1 ring-inset ring-white/[0.08] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300 tabular-nums">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="font-semibold text-cyan-200">
                {profile.alias.trim() || 'V'}
              </span>
              <span className="text-slate-600">·</span>
              <span>{profile.districtTier}</span>
              <span className="text-slate-600">·</span>
              <span className="font-mono text-emerald-300">
                {formatCyberpunkCredits(profile.startingCredits)}
              </span>
              <span className="text-slate-600">·</span>
              <span>Uy tín {profile.startingStreetCred}</span>
              <span className="text-slate-600">·</span>
              <span
                className={
                  profile.startingHumanity < 30
                    ? 'font-semibold text-rose-300'
                    : 'text-sky-200'
                }
              >
                Nhân Tính {profile.startingHumanity}%
              </span>
            </div>
            <button
              type="button"
              onClick={() => onApplyNoirOpening(openingPreview)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.06] px-2.5 py-1.5 text-[11px] font-medium text-cyan-100 ring-1 ring-inset ring-cyan-400/30 transition-colors hover:bg-cyan-500/20 whitespace-nowrap"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Điền cảnh mở màn Cyber-Noir</span>
            </button>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-400">
            {openingPreview}
          </p>
          <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-300/80" />
            <span>
              Ngưỡng Loạn Thần Cyber: nếu Nhân Tính tụt dưới 30% trong quá trình chơi sẽ xuất hiện ảo giác và mất kiểm soát.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
