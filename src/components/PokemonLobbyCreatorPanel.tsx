import { useMemo, useState } from 'react';
import { BookMarked, Compass, Shuffle, Sparkles } from 'lucide-react';
import type { PokemonStarterProfile } from '../types/ark';
import {
  clampPokemonDexId,
  clampPokemonLevel,
  computePokemonPowerRank,
  estimateDefaultPokemonStats,
  FEATURED_POKEMON_STARTERS,
  formatDexNumber,
  getPokemonSpriteUrl,
  POKEMON_AGE_STAGE_OPTIONS,
  POKEMON_AURA_TALENT_OPTIONS,
  POKEMON_CAREER_PATH_OPTIONS,
  POKEMON_FAMILY_BACKGROUND_OPTIONS,
  POKEMON_GRAND_REGIONS,
  resolvePokemonMovesForLevel,
  resolvePokemonSpeciesMeta,
  resolvePokemonTypeStyle,
} from '../data/pokemonCatalog';
import { POKEMON_BUILTIN_LOREBOOK_META } from '../data/pokemonBuiltInLorebook';

interface PokemonLobbyCreatorPanelProps {
  profile: PokemonStarterProfile;
  onChange: (next: PokemonStarterProfile) => void;
  onOpenLorebook: () => void;
}

export function createDefaultPokemonStarterProfile(): PokemonStarterProfile {
  const defaultRegion = POKEMON_GRAND_REGIONS[0];
  return {
    regionId: defaultRegion.id,
    regionName: defaultRegion.name,
    startingCity: defaultRegion.cities[0],
    ageStage: POKEMON_AGE_STAGE_OPTIONS[2],
    familyBackground: POKEMON_FAMILY_BACKGROUND_OPTIONS[0],
    careerPath: POKEMON_CAREER_PATH_OPTIONS[0],
    auraTalent: POKEMON_AURA_TALENT_OPTIONS[0],
    starterSpecies: 'Pikachu',
    starterDexId: 25,
    starterGender: '♂',
    starterNickname: '',
    starterShiny: false,
    starterLevel: 5,
  };
}

export function buildRandomPokemonStarterProfile(): PokemonStarterProfile {
  const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
  const region = pick(POKEMON_GRAND_REGIONS);
  const starter = pick(FEATURED_POKEMON_STARTERS);
  const gender: '♂' | '♀' = Math.random() < 0.5 ? '♂' : '♀';
  const hasAura = Math.random() < 0.35;
  const auraTalent = hasAura
    ? pick(POKEMON_AURA_TALENT_OPTIONS.slice(1))
    : POKEMON_AURA_TALENT_OPTIONS[0];
  return {
    regionId: region.id,
    regionName: region.name,
    startingCity: pick(region.cities),
    ageStage: pick(POKEMON_AGE_STAGE_OPTIONS),
    familyBackground: pick(POKEMON_FAMILY_BACKGROUND_OPTIONS),
    careerPath: pick(POKEMON_CAREER_PATH_OPTIONS),
    auraTalent,
    starterSpecies: starter.name,
    starterDexId: starter.dexId,
    starterGender: gender,
    starterNickname: '',
    starterShiny: Math.random() < 0.06,
    starterLevel: 5,
  };
}

export function PokemonLobbyCreatorPanel({
  profile,
  onChange,
  onOpenLorebook,
}: PokemonLobbyCreatorPanelProps) {
  const [starterGenFilter, setStarterGenFilter] = useState<number>(0);
  const [spriteError, setSpriteError] = useState(false);
  const [levelDraft, setLevelDraft] = useState<string | null>(null);

  const selectedRegion = useMemo(
    () =>
      POKEMON_GRAND_REGIONS.find((r) => r.id === profile.regionId) ||
      POKEMON_GRAND_REGIONS[0],
    [profile.regionId],
  );

  const resolvedStarter = useMemo(
    () => resolvePokemonSpeciesMeta(profile.starterSpecies, profile.starterDexId),
    [profile.starterSpecies, profile.starterDexId],
  );

  const activeDexId = resolvedStarter.dexId || profile.starterDexId || 0;
  const starterLevel = useMemo(
    () => clampPokemonLevel(profile.starterLevel, 5),
    [profile.starterLevel],
  );
  const previewMoveset = useMemo(
    () =>
      resolvePokemonMovesForLevel({
        species: resolvedStarter.species || profile.starterSpecies,
        dexId: activeDexId,
        types: resolvedStarter.seed?.types,
        level: starterLevel,
        seed: resolvedStarter.seed,
      }),
    [resolvedStarter, profile.starterSpecies, activeDexId, starterLevel],
  );
  const previewPowerRank = useMemo(
    () =>
      computePokemonPowerRank(
        starterLevel,
        estimateDefaultPokemonStats(starterLevel, resolvedStarter.seed),
      ),
    [starterLevel, resolvedStarter.seed],
  );
  const spriteUrl = useMemo(
    () => getPokemonSpriteUrl(activeDexId, Boolean(profile.starterShiny)),
    [activeDexId, profile.starterShiny],
  );

  const handleStarterLevelInput = (raw: string) => {
    if (raw === '') {
      setLevelDraft('');
      return;
    }
    const digitsOnly = raw.replace(/[^0-9]/g, '');
    if (!digitsOnly) {
      setLevelDraft('');
      return;
    }
    const clamped = clampPokemonLevel(Number(digitsOnly), 5);
    setLevelDraft(String(clamped));
    onChange({ ...profile, starterLevel: clamped });
  };

  const handleStarterLevelBlur = () => {
    const finalLv = clampPokemonLevel(levelDraft ?? profile.starterLevel, 5);
    setLevelDraft(null);
    if (profile.starterLevel !== finalLv) {
      onChange({ ...profile, starterLevel: finalLv });
    }
  };

  const handleSelectQuickLevel = (lv: number) => {
    setLevelDraft(null);
    onChange({ ...profile, starterLevel: clampPokemonLevel(lv, 5) });
  };

  const visibleStarters = useMemo(() => {
    if (starterGenFilter === 0) return FEATURED_POKEMON_STARTERS;
    return FEATURED_POKEMON_STARTERS.filter((s) => s.gen === starterGenFilter);
  }, [starterGenFilter]);

  const handleSelectRegion = (regionId: string) => {
    const nextRegion =
      POKEMON_GRAND_REGIONS.find((r) => r.id === regionId) ||
      POKEMON_GRAND_REGIONS[0];
    const cityStillInRegion = nextRegion.cities.includes(profile.startingCity);
    onChange({
      ...profile,
      regionId: nextRegion.id,
      regionName: nextRegion.name,
      startingCity: cityStillInRegion
        ? profile.startingCity
        : nextRegion.cities[0],
    });
  };

  const handleStarterNameChange = (rawName: string) => {
    setSpriteError(false);
    const meta = resolvePokemonSpeciesMeta(rawName, 0);
    onChange({
      ...profile,
      starterSpecies: rawName,
      starterDexId: meta.dexId || profile.starterDexId,
    });
  };

  const handleStarterDexChange = (rawDex: string) => {
    setSpriteError(false);
    const parsed = clampPokemonDexId(rawDex);
    const meta = parsed ? resolvePokemonSpeciesMeta('', parsed) : null;
    onChange({
      ...profile,
      starterDexId: parsed,
      ...(meta?.seed && !profile.starterSpecies.trim()
        ? { starterSpecies: meta.seed.name }
        : {}),
    });
  };

  return (
    <div className="mt-3 overflow-hidden rounded-xl border border-[#38bdf8]/35 bg-[#0f172a] text-slate-100">
      {/* Rotom Red Tactical Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#18181b] bg-[#dc2626] px-3.5 py-2.5 text-white">
        <div className="flex min-w-0 items-center gap-2.5">
          {/* Geometric Poké-Lens Emblem */}
          <span
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-[#18181b] bg-[#38bdf8]"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-white" />
          </span>
          <div className="min-w-0">
            <div className="text-xs font-bold tracking-wide text-white">
              Hồ Sơ Khởi Đầu — Thế Giới Pokémon (Gen 1–9)
            </div>
            <div className="text-[11px] text-red-100">
              Đã tích hợp {POKEMON_BUILTIN_LOREBOOK_META.entryCount} mục Từ điển Đại Lục Liên Minh &amp; Máy Pokédex Rotom 2D
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setSpriteError(false);
              onChange(buildRandomPokemonStarterProfile());
            }}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/25 bg-[#18181b] px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#27272a] whitespace-nowrap"
          >
            <Shuffle className="h-3.5 w-3.5 text-[#38bdf8]" />
            <span>Ngẫu nhiên nhanh</span>
          </button>
          <button
            type="button"
            onClick={onOpenLorebook}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/30 bg-red-800/80 px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-red-900 whitespace-nowrap"
          >
            <BookMarked className="h-3.5 w-3.5" />
            <span>Lorebook</span>
          </button>
        </div>
      </div>

      {/* Body Fields */}
      <div className="space-y-4 p-3.5 sm:p-4">
        {/* 1. Đại Khu Liên Đoàn */}
        <div>
          <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#38bdf8]">
            <Compass className="h-3.5 w-3.5" />
            <span>1. Đại Khu Liên Đoàn (5 Đại Khu Hành Chính)</span>
          </label>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {POKEMON_GRAND_REGIONS.map((region) => {
              const active = region.id === selectedRegion.id;
              return (
                <button
                  key={region.id}
                  type="button"
                  onClick={() => handleSelectRegion(region.id)}
                  className={`flex flex-col rounded-lg border p-2.5 text-left transition-colors ${
                    active
                      ? 'border-[#38bdf8] bg-[#16253f] text-white'
                      : 'border-slate-700/80 bg-[#131d33] text-slate-300 hover:border-slate-500 hover:bg-[#182540]'
                  }`}
                >
                  <div className="text-xs font-bold leading-snug text-slate-50">
                    {region.name}
                  </div>
                  <div className="mt-0.5 text-[11px] leading-relaxed text-slate-400">
                    {region.desc}
                  </div>
                  <div className="mt-1 text-[10px] font-medium text-[#38bdf8]/90">
                    {region.academyHint}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Thành Phố / Thị Trấn Xuất Phát */}
        <div className="border-t border-slate-800 pt-3.5">
          <label
            htmlFor="pokemon-start-city"
            className="mb-1.5 block text-xs font-semibold text-[#38bdf8]"
          >
            2. Thành Phố / Thị Trấn Xuất Phát ({selectedRegion.shortName})
          </label>
          <div className="mb-2 flex flex-wrap gap-1.5">
            {selectedRegion.cities.map((city) => {
              const active =
                profile.startingCity.trim().toLowerCase() === city.toLowerCase();
              return (
                <button
                  key={city}
                  type="button"
                  onClick={() => onChange({ ...profile, startingCity: city })}
                  className={`min-h-[32px] rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'border-[#38bdf8] bg-[#0ea5e9]/20 text-sky-100'
                      : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {city}
                </button>
              );
            })}
          </div>
          <input
            id="pokemon-start-city"
            type="text"
            value={profile.startingCity}
            onChange={(e) =>
              onChange({ ...profile, startingCity: e.target.value })
            }
            placeholder="Chọn thành phố gợi ý ở trên hoặc tự nhập địa danh bất kỳ..."
            className="min-h-[40px] w-full rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
          />
        </div>

        {/* 3. Độ Tuổi & Giai Đoạn + 4. Gia Thế */}
        <div className="grid grid-cols-1 gap-4 border-t border-slate-800 pt-3.5 lg:grid-cols-2">
          <div>
            <label
              htmlFor="pokemon-age-stage"
              className="mb-1.5 block text-xs font-semibold text-[#38bdf8]"
            >
              3. Độ Tuổi &amp; Giai Đoạn Hiện Tại
            </label>
            <div className="mb-2 flex flex-col gap-1.5">
              {POKEMON_AGE_STAGE_OPTIONS.map((opt) => {
                const active = profile.ageStage === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => onChange({ ...profile, ageStage: opt })}
                    className={`rounded-md border px-2.5 py-2 text-left text-[11px] leading-snug transition-colors ${
                      active
                        ? 'border-[#38bdf8] bg-[#0ea5e9]/20 font-semibold text-sky-100'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            <input
              id="pokemon-age-stage"
              type="text"
              value={profile.ageStage}
              onChange={(e) =>
                onChange({ ...profile, ageStage: e.target.value })
              }
              placeholder="Hoặc tự nhập độ tuổi & giai đoạn..."
              className="min-h-[38px] w-full rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="pokemon-family-bg"
              className="mb-1.5 block text-xs font-semibold text-[#38bdf8]"
            >
              4. Gia Thế &amp; Xuất Thân
            </label>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {POKEMON_FAMILY_BACKGROUND_OPTIONS.map((opt) => {
                const active = profile.familyBackground === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() =>
                      onChange({ ...profile, familyBackground: opt })
                    }
                    className={`min-h-[34px] rounded-md border px-2.5 py-1.5 text-left text-[11px] leading-snug transition-colors ${
                      active
                        ? 'border-[#38bdf8] bg-[#0ea5e9]/20 font-semibold text-sky-100'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            <input
              id="pokemon-family-bg"
              type="text"
              value={profile.familyBackground}
              onChange={(e) =>
                onChange({ ...profile, familyBackground: e.target.value })
              }
              placeholder="Hoặc tự nhập gia thế & xuất thân riêng..."
              className="min-h-[38px] w-full rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
            />
          </div>
        </div>

        {/* 5. Định Hướng & Nghề Nghiệp + Năng Lực Aura */}
        <div className="grid grid-cols-1 gap-4 border-t border-slate-800 pt-3.5 lg:grid-cols-2">
          <div>
            <label
              htmlFor="pokemon-career-path"
              className="mb-1.5 block text-xs font-semibold text-[#38bdf8]"
            >
              5. Định Hướng &amp; Nghề Nghiệp
            </label>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {POKEMON_CAREER_PATH_OPTIONS.map((opt) => {
                const active = profile.careerPath === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => onChange({ ...profile, careerPath: opt })}
                    className={`min-h-[34px] rounded-md border px-2.5 py-1.5 text-left text-[11px] leading-snug transition-colors ${
                      active
                        ? 'border-[#38bdf8] bg-[#0ea5e9]/20 font-semibold text-sky-100'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            <input
              id="pokemon-career-path"
              type="text"
              value={profile.careerPath}
              onChange={(e) =>
                onChange({ ...profile, careerPath: e.target.value })
              }
              placeholder="Hoặc tự nhập nghề nghiệp / mục tiêu..."
              className="min-h-[38px] w-full rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="pokemon-aura-talent"
              className="mb-1.5 block text-xs font-semibold text-[#38bdf8]"
            >
              Năng Lực Aura / Tâm Linh (Tùy chọn)
            </label>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {POKEMON_AURA_TALENT_OPTIONS.map((opt) => {
                const active = (profile.auraTalent || '') === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => onChange({ ...profile, auraTalent: opt })}
                    className={`min-h-[34px] rounded-md border px-2.5 py-1.5 text-left text-[11px] leading-snug transition-colors ${
                      active
                        ? 'border-[#38bdf8] bg-[#0ea5e9]/20 font-semibold text-sky-100'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            <input
              id="pokemon-aura-talent"
              type="text"
              value={profile.auraTalent || ''}
              onChange={(e) =>
                onChange({ ...profile, auraTalent: e.target.value })
              }
              placeholder="Hoặc tự nhập thiên phú Aura..."
              className="min-h-[38px] w-full rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
            />
          </div>
        </div>

        {/* 6. Pokémon Khởi Đầu (Gen 1-9 Free Pick + Sprite 2D Preview) */}
        <div className="border-t border-slate-800 pt-3.5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-semibold text-[#38bdf8]">
              6. Pokémon Khởi Đầu (Chọn gợi ý Gen 1–9 hoặc tự nhập bất kỳ loài nào)
            </label>
            <div className="flex flex-wrap items-center gap-1">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setStarterGenFilter(g)}
                  className={`min-h-[26px] rounded px-2 text-[10px] font-semibold transition-colors ${
                    starterGenFilter === g
                      ? 'bg-[#dc2626] text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {g === 0 ? 'Tất cả' : `Gen ${g}`}
                </button>
              ))}
            </div>
          </div>

          {/* Live Selected Starter 2D Preview + Custom Fields */}
          <div className="mb-3 grid grid-cols-1 gap-3 rounded-lg border border-[#38bdf8]/35 bg-[#0b1220] p-3 sm:grid-cols-[96px_1fr]">
            <div className="flex flex-col items-center justify-center rounded-lg border border-slate-700/80 bg-[#131d33] p-2">
              {spriteUrl && !spriteError ? (
                <img
                  src={spriteUrl}
                  alt={profile.starterSpecies || 'Pokémon khởi đầu'}
                  referrerPolicy="no-referrer"
                  onError={() => setSpriteError(true)}
                  className="h-20 w-20 object-contain [image-rendering:pixelated]"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center">
                  <div className="relative h-12 w-12 overflow-hidden rounded-full border-2 border-slate-600 bg-slate-900">
                    <div className="h-1/2 w-full bg-[#dc2626]" />
                    <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-slate-950" />
                    <div className="absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-slate-950 bg-white" />
                  </div>
                </div>
              )}
              <div className="mt-1 font-mono text-[10px] font-bold text-[#38bdf8] tabular-nums">
                {formatDexNumber(activeDexId)}
              </div>
            </div>

            <div className="space-y-2">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="pokemon-starter-species"
                    className="mb-1 block text-[11px] font-medium text-slate-400"
                  >
                    Tên loài Pokémon (Tiếng Anh, Gen 1–9)
                  </label>
                  <input
                    id="pokemon-starter-species"
                    type="text"
                    value={profile.starterSpecies}
                    onChange={(e) => handleStarterNameChange(e.target.value)}
                    placeholder="VD: Pikachu, Eevee, Riolu, Sprigatito, Zorua..."
                    className="min-h-[38px] w-full rounded-lg border border-slate-700 bg-[#131d33] px-3 py-1.5 text-xs font-semibold text-white placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="pokemon-starter-dexid"
                    className="mb-1 block text-[11px] font-medium text-slate-400"
                  >
                    Mã Dex (1–1025)
                  </label>
                  <input
                    id="pokemon-starter-dexid"
                    type="number"
                    min={1}
                    max={1025}
                    value={activeDexId || ''}
                    onChange={(e) => handleStarterDexChange(e.target.value)}
                    placeholder="25"
                    className="min-h-[38px] w-full rounded-lg border border-slate-700 bg-[#131d33] px-3 py-1.5 font-mono text-xs text-[#38bdf8] tabular-nums placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label
                    htmlFor="pokemon-starter-nickname"
                    className="mb-1 block text-[11px] font-medium text-slate-400"
                  >
                    Biệt danh (tùy chọn)
                  </label>
                  <input
                    id="pokemon-starter-nickname"
                    type="text"
                    value={profile.starterNickname || ''}
                    onChange={(e) =>
                      onChange({ ...profile, starterNickname: e.target.value })
                    }
                    placeholder="VD: Sparky, Kibo..."
                    className="min-h-[36px] w-full rounded-lg border border-slate-700 bg-[#131d33] px-2.5 py-1 text-xs text-slate-100 placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
                  />
                </div>

                <div>
                  <span className="mb-1 block text-[11px] font-medium text-slate-400">
                    Giới tính
                  </span>
                  <div className="grid grid-cols-3 gap-1">
                    {(['♂', '♀', '—'] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() =>
                          onChange({ ...profile, starterGender: g })
                        }
                        className={`min-h-[36px] rounded-md border text-xs font-bold transition-colors ${
                          profile.starterGender === g
                            ? g === '♂'
                              ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                              : g === '♀'
                                ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                                : 'border-slate-400 bg-slate-700 text-white'
                            : 'border-slate-700 bg-[#131d33] text-slate-400 hover:text-white'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="mb-1 block text-[11px] font-medium text-slate-400">
                    Biến thể màu
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSpriteError(false);
                      onChange({
                        ...profile,
                        starterShiny: !profile.starterShiny,
                      });
                    }}
                    className={`flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-md border px-2 text-xs font-semibold transition-colors ${
                      profile.starterShiny
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                        : 'border-slate-700 bg-[#131d33] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{profile.starterShiny ? 'Shiny (Hiếm)' : 'Thường'}</span>
                  </button>
                </div>

                <div>
                  <label
                    htmlFor="pokemon-starter-level"
                    className="mb-1 block text-[11px] font-medium text-slate-400"
                  >
                    Cấp độ (1–100)
                  </label>
                  <input
                    id="pokemon-starter-level"
                    type="number"
                    min={1}
                    max={100}
                    inputMode="numeric"
                    value={levelDraft !== null ? levelDraft : starterLevel}
                    onChange={(e) => handleStarterLevelInput(e.target.value)}
                    onBlur={handleStarterLevelBlur}
                    placeholder="5"
                    className="min-h-[36px] w-full rounded-lg border border-slate-700 bg-[#131d33] px-2.5 py-1 font-mono text-xs font-bold text-[#38bdf8] tabular-nums placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
                  />
                  <div className="mt-1 grid grid-cols-4 gap-1">
                    {[5, 15, 30, 50].map((lv) => {
                      const active = starterLevel === lv;
                      return (
                        <button
                          key={lv}
                          type="button"
                          onClick={() => handleSelectQuickLevel(lv)}
                          className={`min-h-[24px] rounded border px-1 font-mono text-[10px] font-semibold tabular-nums transition-colors ${
                            active
                              ? 'border-[#38bdf8] bg-[#0ea5e9]/20 text-sky-100'
                              : 'border-slate-700/80 bg-[#131d33] text-slate-400 hover:border-slate-500 hover:text-slate-200'
                          }`}
                        >
                          Lv.{lv}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5 text-[11px] text-slate-300">
                {resolvedStarter.seed &&
                  resolvedStarter.seed.types.map((t) => {
                    const st = resolvePokemonTypeStyle(t);
                    return (
                      <span
                        key={t}
                        style={{ backgroundColor: st.bg, color: st.text }}
                        className="rounded px-1.5 py-0.5 text-[10px] font-semibold"
                      >
                        {st.en} · {st.vi}
                      </span>
                    );
                  })}
                <span className="rounded border border-sky-500/40 bg-sky-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-sky-200 tabular-nums">
                  Lv.{starterLevel} · {previewPowerRank}
                </span>
                {resolvedStarter.seed && (
                  <>
                    <span className="text-slate-500">·</span>
                    <span className="text-slate-300">
                      Tiến hóa:{' '}
                      <strong className="text-sky-200">
                        {resolvedStarter.seed.evolutionHint}
                      </strong>
                    </span>
                  </>
                )}
                <span className="text-slate-500">·</span>
                <span className="text-slate-300">
                  Moveset:{' '}
                  <strong className="text-emerald-300">
                    {previewMoveset.join(' · ')}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          {/* Starter Quick Grid */}
          <div className="grid max-h-[210px] grid-cols-3 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-5 md:grid-cols-6">
            {visibleStarters.map((s) => {
              const active =
                activeDexId === s.dexId ||
                profile.starterSpecies.trim().toLowerCase() ===
                  s.name.toLowerCase();
              return (
                <button
                  key={s.dexId}
                  type="button"
                  onClick={() => {
                    setSpriteError(false);
                    onChange({
                      ...profile,
                      starterSpecies: s.name,
                      starterDexId: s.dexId,
                    });
                  }}
                  className={`flex flex-col items-center rounded-lg border p-1.5 text-center transition-colors ${
                    active
                      ? 'border-[#38bdf8] bg-[#16253f] text-white'
                      : 'border-slate-800 bg-[#131d33] text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <img
                    src={getPokemonSpriteUrl(s.dexId, false)}
                    alt={s.name}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-11 w-11 object-contain [image-rendering:pixelated]"
                  />
                  <span className="w-full truncate text-[11px] font-semibold leading-tight">
                    {s.name}
                  </span>
                  <span className="font-mono text-[9px] text-slate-400 tabular-nums">
                    {formatDexNumber(s.dexId)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
