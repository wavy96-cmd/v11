import React from 'react';
import {
  AlertTriangle,
  BookMarked,
  Compass,
  Home,
  Lock,
  ShieldAlert,
  Snowflake,
  Sparkles,
  TrainFront,
  User,
} from 'lucide-react';
import type {
  ApocalypseCharacterProfile,
  ApocalypseEntryId,
  ApocalypseFamilyTierId,
  ApocalypseGoldenFingerId,
} from '../types/ark';
import {
  APOCALYPSE_BUILTIN_LOREBOOK_META,
  APOCALYPSE_ENTRIES,
  APOCALYPSE_FAMILY_TIERS,
  APOCALYPSE_GOLDEN_FINGERS,
  computeApocalypseGapNote,
  getApocalypseShelterSuggestions,
  type ApocalypseFamilyIdentityCard,
} from '../data/apocalypseBuiltInLorebook';

interface ApocalypseCharacterFormProps {
  profile: ApocalypseCharacterProfile;
  onChange: (next: ApocalypseCharacterProfile) => void;
  onOpenLorebook: () => void;
}

const TIER_ACCENT: Record<
  ApocalypseFamilyTierId,
  {
    activeTab: string;
    activeCard: string;
    badge: string;
  }
> = {
  top: {
    activeTab:
      'bg-amber-500/20 text-amber-100 ring-amber-400/60 shadow-[0_0_16px_-6px_rgba(251,191,36,0.5)]',
    activeCard: 'bg-amber-500/14 ring-amber-400/65 text-amber-50',
    badge: 'bg-amber-500/20 text-amber-200 ring-amber-400/40',
  },
  wealthy: {
    activeTab:
      'bg-sky-500/20 text-sky-100 ring-sky-400/60 shadow-[0_0_16px_-6px_rgba(56,189,248,0.45)]',
    activeCard: 'bg-sky-500/14 ring-sky-400/65 text-sky-50',
    badge: 'bg-sky-500/20 text-sky-200 ring-sky-400/40',
  },
  middle: {
    activeTab:
      'bg-cyan-500/20 text-cyan-100 ring-cyan-400/60 shadow-[0_0_16px_-6px_rgba(34,211,238,0.45)]',
    activeCard: 'bg-cyan-500/14 ring-cyan-400/65 text-cyan-50',
    badge: 'bg-cyan-500/20 text-cyan-200 ring-cyan-400/40',
  },
  bottom: {
    activeTab:
      'bg-rose-500/20 text-rose-100 ring-rose-400/60 shadow-[0_0_16px_-6px_rgba(251,113,133,0.45)]',
    activeCard: 'bg-rose-500/14 ring-rose-400/65 text-rose-50',
    badge: 'bg-rose-500/20 text-rose-200 ring-rose-400/40',
  },
};

export const ApocalypseCharacterForm: React.FC<ApocalypseCharacterFormProps> = ({
  profile,
  onChange,
  onOpenLorebook,
}) => {
  const activeTierGroup =
    APOCALYPSE_FAMILY_TIERS.find((t) => t.id === profile.familyTier) ||
    APOCALYPSE_FAMILY_TIERS[2];
  const isTopTier = profile.familyTier === 'top';
  const shelterSuggestions = getApocalypseShelterSuggestions(profile.familyTier);
  const autoGapNote = computeApocalypseGapNote(
    profile.familyTier,
    profile.entryId,
  );
  const effectiveGoldenFinger: ApocalypseGoldenFingerId = isTopTier
    ? 'Không'
    : profile.goldenFinger;

  const updateProfile = (patch: Partial<ApocalypseCharacterProfile>) => {
    const merged: ApocalypseCharacterProfile = {
      ...profile,
      ...patch,
    };
    if (merged.familyTier === 'top') {
      merged.goldenFinger = 'Không';
    }
    merged.snowpiercerDlc = merged.entryId === 3 || merged.entryId === 4;
    merged.gapNote = computeApocalypseGapNote(
      merged.familyTier,
      merged.entryId,
    );
    onChange(merged);
  };

  const handleSelectTier = (tierId: ApocalypseFamilyTierId) => {
    const group =
      APOCALYPSE_FAMILY_TIERS.find((t) => t.id === tierId) ||
      APOCALYPSE_FAMILY_TIERS[2];
    const firstCard = group.cards[0];
    updateProfile({
      familyTier: tierId,
      familyLabel: firstCard.label,
      shelterDefault: firstCard.defaultShelter,
      startingSuppliesNote: firstCard.startingSupplies,
      startingManpowerNote: firstCard.startingManpower,
      ...(tierId === 'top' ? { goldenFinger: 'Không' } : {}),
    });
  };

  const handleSelectFamilyCard = (card: ApocalypseFamilyIdentityCard) => {
    updateProfile({
      familyTier: card.tier,
      familyLabel: card.label,
      shelterDefault: card.defaultShelter,
      startingSuppliesNote: card.startingSupplies,
      startingManpowerNote: card.startingManpower,
      ...(card.tier === 'top' ? { goldenFinger: 'Không' } : {}),
    });
  };

  const handleSelectEntry = (entryId: ApocalypseEntryId) => {
    const meta =
      APOCALYPSE_ENTRIES.find((e) => e.id === entryId) || APOCALYPSE_ENTRIES[0];
    updateProfile({
      entryId,
      entryName: meta.name,
      snowpiercerDlc: Boolean(meta.isSnowpiercerDlc),
    });
  };

  const handleSelectGoldenFinger = (gfId: ApocalypseGoldenFingerId) => {
    if (isTopTier && gfId !== 'Không') return;
    updateProfile({ goldenFinger: gfId });
  };

  return (
    <div className="mt-3 space-y-3">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl bg-gradient-to-r from-[#0e1b2a]/95 via-[#102235]/95 to-[#162130]/95 px-3.5 py-3 text-xs ring-1 ring-inset ring-cyan-400/35">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-bold text-cyan-100">
              <Snowflake className="h-3.5 w-3.5 text-cyan-300" />
              Băng Phong Toàn Cầu v3.1.3 · Hồ Sơ Khởi Tạo Nhân Vật
            </span>
            <span className="rounded-md bg-cyan-500/18 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-200 ring-1 ring-inset ring-cyan-400/35">
              {APOCALYPSE_BUILTIN_LOREBOOK_META.entryCount} mục Lorebook · 7 Tab MVU
            </span>
          </div>
          <div className="mt-1 text-[11px] leading-relaxed text-slate-300/90">
            Mốc 01/03/2026 08:00 · Thời Kỳ Cảnh Báo (Còn 30 ngày trước kỷ băng hà -40°C~-80°C). Chọn Gia Cảnh, Nơi Ẩn Náu, Lối Vào &amp; Bàn Tay Vàng để đồng bộ trực tiếp vào Mở Màn và Bảng MVU.
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenLorebook}
          className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-cyan-500/18 px-2.5 text-[11px] font-semibold text-cyan-100 ring-1 ring-inset ring-cyan-400/40 transition-colors hover:bg-cyan-500/28 whitespace-nowrap"
        >
          <BookMarked className="h-3.5 w-3.5" />
          <span>Xem Lorebook</span>
        </button>
      </div>

      {/* Main Form Container */}
      <div className="space-y-4 rounded-xl bg-[#0c131d]/92 p-3.5 ring-1 ring-inset ring-cyan-400/20">
        {/* 1. Hồ Sơ Cơ Bản */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-200/95">
            <User className="h-3.5 w-3.5 text-cyan-300" />
            <span>1. Hồ Sơ Người Sống Sót</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
            <label className="sm:col-span-4 flex flex-col gap-1">
              <span className="text-[11px] text-slate-400">Họ Tên</span>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => updateProfile({ name: e.target.value })}
                placeholder="VD: Lâm Thần"
                className="w-full rounded-lg bg-slate-900/90 px-2.5 py-2 text-xs text-slate-100 ring-1 ring-inset ring-white/10 placeholder:text-slate-500 focus:outline-none focus:ring-cyan-400/60"
              />
            </label>
            <div className="sm:col-span-3 flex flex-col gap-1">
              <span className="text-[11px] text-slate-400">Giới Tính</span>
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-900/90 p-0.5 ring-1 ring-inset ring-white/10">
                {(['Nam', 'Nữ'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => updateProfile({ gender: g })}
                    className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                      profile.gender === g
                        ? 'bg-cyan-500/25 text-cyan-100 ring-1 ring-inset ring-cyan-400/50'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
            <label className="sm:col-span-2 flex flex-col gap-1">
              <span className="text-[11px] text-slate-400">Tuổi (16–80)</span>
              <input
                type="number"
                min={16}
                max={80}
                value={profile.age}
                onChange={(e) =>
                  updateProfile({
                    age: Math.max(
                      16,
                      Math.min(80, Number(e.target.value) || 25),
                    ),
                  })
                }
                className="w-full rounded-lg bg-slate-900/90 px-2.5 py-2 text-xs tabular-nums text-slate-100 ring-1 ring-inset ring-white/10 focus:outline-none focus:ring-cyan-400/60"
              />
            </label>
            <label className="sm:col-span-3 flex flex-col gap-1">
              <span className="text-[11px] text-slate-400">Nghề nghiệp trước tận thế</span>
              <input
                type="text"
                value={profile.occupation}
                onChange={(e) => updateProfile({ occupation: e.target.value })}
                placeholder="VD: Kỹ sư điện lực"
                className="w-full rounded-lg bg-slate-900/90 px-2.5 py-2 text-xs text-slate-100 ring-1 ring-inset ring-white/10 placeholder:text-slate-500 focus:outline-none focus:ring-cyan-400/60"
              />
            </label>
          </div>
        </div>

        {/* 2. Gia Cảnh 4 Tầng (12 Thân Phận) */}
        <div className="space-y-2.5 border-t border-white/[0.07] pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-200/95">
              <ShieldAlert className="h-3.5 w-3.5 text-cyan-300" />
              <span>2. Gia Cảnh 4 Tầng (12 Thân Phận)</span>
            </div>
            <span className="text-[11px] text-slate-400">
              Tầng Đỉnh bắt buộc khóa Bàn Tay Vàng = Không
            </span>
          </div>

          {/* 4 Tier Tabs */}
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {APOCALYPSE_FAMILY_TIERS.map((tier) => {
              const active = profile.familyTier === tier.id;
              const style = TIER_ACCENT[tier.id];
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => handleSelectTier(tier.id)}
                  className={`flex flex-col items-start rounded-lg px-2.5 py-2 text-left ring-1 ring-inset transition-all ${
                    active
                      ? style.activeTab
                      : 'bg-white/[0.025] text-slate-300 ring-white/[0.08] hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span className="text-xs font-bold">{tier.label}</span>
                    {tier.locksGoldenFinger && (
                      <Lock className="h-3 w-3 shrink-0 text-amber-300" />
                    )}
                  </div>
                  <span className="mt-0.5 text-[10px] opacity-80">
                    {tier.badge} · {tier.cards.length} thân phận
                  </span>
                </button>
              );
            })}
          </div>

          {/* Tier Cards */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {activeTierGroup.cards.map((card) => {
              const isSelected =
                profile.familyTier === card.tier &&
                profile.familyLabel === card.label;
              const style = TIER_ACCENT[card.tier];
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => handleSelectFamilyCard(card)}
                  className={`flex flex-col items-start rounded-xl p-2.5 text-left ring-1 ring-inset transition-all ${
                    isSelected
                      ? style.activeCard
                      : 'bg-slate-900/60 text-slate-200 ring-white/[0.08] hover:bg-slate-900/90 hover:ring-white/20'
                  }`}
                >
                  <div className="flex w-full items-start justify-between gap-2">
                    <span className="text-xs font-bold leading-snug">
                      {card.label}
                    </span>
                    {isSelected && (
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${style.badge}`}
                      >
                        Đang chọn
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-300/90">
                    Nơi ở mặc định:{' '}
                    <span className="font-medium text-slate-100">
                      {card.defaultShelter}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1.5 text-[10px] text-slate-400">
                    <span>Vật tư: {card.startingSupplies}</span>
                    <span>·</span>
                    <span>Nhân lực: {card.startingManpower}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                    {card.note}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Nơi Ẩn Náu Tùy Chỉnh */}
        <div className="space-y-2 border-t border-white/[0.07] pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-200/95">
              <Home className="h-3.5 w-3.5 text-cyan-300" />
              <span>3. Nơi Ẩn Náu Tùy Chỉnh</span>
            </div>
            <span className="text-[11px] text-slate-400">
              Để trống = dùng mặc định ({profile.shelterDefault})
            </span>
          </div>
          <input
            type="text"
            value={profile.shelterCustom || ''}
            onChange={(e) => updateProfile({ shelterCustom: e.target.value })}
            placeholder={`Mặc định: ${profile.shelterDefault}`}
            className="w-full rounded-lg bg-slate-900/90 px-3 py-2 text-xs text-slate-100 ring-1 ring-inset ring-white/10 placeholder:text-slate-500 focus:outline-none focus:ring-cyan-400/60"
          />
          <div className="flex flex-wrap gap-1.5">
            {shelterSuggestions.map((sug) => {
              const active = (profile.shelterCustom || '').trim() === sug;
              return (
                <button
                  key={sug}
                  type="button"
                  onClick={() =>
                    updateProfile({ shelterCustom: active ? '' : sug })
                  }
                  className={`rounded-md px-2 py-1 text-[11px] ring-1 ring-inset transition-colors ${
                    active
                      ? 'bg-cyan-500/22 text-cyan-100 ring-cyan-400/50'
                      : 'bg-white/[0.03] text-slate-300 ring-white/[0.08] hover:bg-white/[0.07]'
                  }`}
                >
                  {sug}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. 5 Lối Vào Tận Thế */}
        <div className="space-y-2 border-t border-white/[0.07] pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-200/95">
              <Compass className="h-3.5 w-3.5 text-cyan-300" />
              <span>4. 5 Lối Vào Tận Thế</span>
            </div>
            {(profile.entryId === 3 || profile.entryId === 4) && (
              <span className="inline-flex items-center gap-1 rounded-md bg-sky-500/20 px-2 py-0.5 text-[10px] font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/40">
                <TrainFront className="h-3 w-3" />
                Snowpiercer DLC đã kích hoạt
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {APOCALYPSE_ENTRIES.map((entry) => {
              const isSelected = profile.entryId === entry.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => handleSelectEntry(entry.id)}
                  className={`flex flex-col items-start rounded-xl p-2.5 text-left ring-1 ring-inset transition-all ${
                    isSelected
                      ? entry.isSnowpiercerDlc
                        ? 'bg-sky-500/18 text-sky-50 ring-sky-400/65'
                        : 'bg-cyan-500/16 text-cyan-50 ring-cyan-400/65'
                      : 'bg-slate-900/60 text-slate-200 ring-white/[0.08] hover:bg-slate-900/90'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Lối vào {entry.id}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${
                        entry.isSnowpiercerDlc
                          ? 'bg-sky-500/20 text-sky-200 ring-sky-400/40'
                          : 'bg-white/[0.06] text-slate-300 ring-white/10'
                      }`}
                    >
                      {entry.tag}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-bold leading-snug">
                    {entry.name}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                    {entry.summary}
                  </p>
                </button>
              );
            })}
          </div>

          {autoGapNote && (
            <div className="flex items-start gap-2 rounded-lg bg-amber-500/12 px-3 py-2 text-[11px] leading-relaxed text-amber-100 ring-1 ring-inset ring-amber-400/35">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span>{autoGapNote}</span>
            </div>
          )}
        </div>

        {/* 5. 5 Bàn Tay Vàng Cấp S + Không */}
        <div className="space-y-2 border-t border-white/[0.07] pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-200/95">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>5. Bàn Tay Vàng (5 Năng Lực Cấp S + Phàm Nhân)</span>
            </div>
            <span className="text-[11px] text-slate-400">
              {isTopTier
                ? 'Đã khóa do chọn Gia Cảnh Tầng Đỉnh'
                : 'Khởi đầu Lv.1 · Nâng cấp tối đa Lv.10'}
            </span>
          </div>

          {isTopTier && (
            <div className="flex items-start gap-2 rounded-lg bg-amber-500/14 px-3 py-2 text-[11px] leading-relaxed text-amber-100 ring-1 ring-inset ring-amber-400/45">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span>
                <strong>Khóa loại trừ lẫn nhau:</strong> Khi chọn{' '}
                <strong>Gia Cảnh Tầng Đỉnh</strong>, toàn bộ 5 Bàn Tay Vàng cấp
                S bị khóa và bắt buộc khởi đầu ở chế độ{' '}
                <strong>Không (Phàm Nhân)</strong>. Chuyển sang Giàu Có / Trung
                Lưu / Tầng Đáy để mở khóa Bàn Tay Vàng.
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {APOCALYPSE_GOLDEN_FINGERS.map((gf) => {
              const locked = isTopTier && gf.id !== 'Không';
              const isSelected = effectiveGoldenFinger === gf.id;
              return (
                <button
                  key={gf.id}
                  type="button"
                  disabled={locked}
                  onClick={() => handleSelectGoldenFinger(gf.id)}
                  className={`flex flex-col items-start rounded-xl p-2.5 text-left ring-1 ring-inset transition-all ${
                    locked
                      ? 'cursor-not-allowed bg-slate-950/60 text-slate-500 ring-white/[0.05] opacity-55'
                      : isSelected
                        ? gf.id === 'Không'
                          ? 'bg-slate-700/40 text-slate-50 ring-slate-300/60'
                          : 'bg-amber-500/16 text-amber-50 ring-amber-400/65 shadow-[0_0_16px_-6px_rgba(251,191,36,0.4)]'
                        : 'bg-slate-900/60 text-slate-200 ring-white/[0.08] hover:bg-slate-900/90 hover:ring-amber-400/30'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1.5">
                    <span className="text-xs font-bold leading-snug">
                      {gf.id === 'Không' ? 'Không (Khởi đầu phàm nhân)' : gf.id}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${
                        locked
                          ? 'bg-slate-800 text-slate-500 ring-white/10'
                          : gf.rank === 'Cấp S'
                            ? 'bg-amber-500/20 text-amber-200 ring-amber-400/40'
                            : 'bg-slate-700/60 text-slate-200 ring-slate-400/30'
                      }`}
                    >
                      {locked && <Lock className="h-2.5 w-2.5" />}
                      {locked ? 'Bị khóa' : gf.rank}
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] font-medium text-cyan-200/85">
                    {gf.tagline}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                    {gf.summary}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 6. Tóm Tắt Khởi Đầu */}
        <div className="rounded-xl bg-[#080f18]/90 px-3.5 py-2.5 text-[11px] ring-1 ring-inset ring-cyan-400/25">
          <div className="font-bold uppercase tracking-wider text-cyan-300/90">
            Tóm Tắt Khởi Đầu Băng Phong Toàn Cầu
          </div>
          <div className="mt-1.5 grid grid-cols-1 gap-x-4 gap-y-1 text-slate-300 sm:grid-cols-2">
            <div>
              <span className="text-slate-500">Nhân vật: </span>
              <span className="font-semibold text-slate-100">
                {profile.name.trim() || 'Lâm Thần'} ({profile.gender},{' '}
                {profile.age} tuổi · {profile.occupation.trim() || 'Tự do'})
              </span>
            </div>
            <div>
              <span className="text-slate-500">Gia cảnh: </span>
              <span className="font-semibold text-slate-100">
                [{activeTierGroup.label}] {profile.familyLabel}
              </span>
            </div>
            <div>
              <span className="text-slate-500">Nơi ẩn náu: </span>
              <span className="font-semibold text-slate-100">
                {profile.shelterCustom?.trim() || profile.shelterDefault}
              </span>
            </div>
            <div>
              <span className="text-slate-500">Lối vào: </span>
              <span className="font-semibold text-slate-100">
                {profile.entryName}
              </span>
            </div>
            <div>
              <span className="text-slate-500">Bàn Tay Vàng: </span>
              <span className="font-semibold text-amber-200">
                {effectiveGoldenFinger === 'Không'
                  ? 'Không (Phàm nhân)'
                  : `${effectiveGoldenFinger} (Cấp S · Lv.1)`}
              </span>
            </div>
            <div>
              <span className="text-slate-500">Khởi điểm: </span>
              <span className="font-semibold text-cyan-200">
                01/03/2026 08:00 · Còn 30 ngày
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
