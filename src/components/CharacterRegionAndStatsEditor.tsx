import React from 'react';
import { Globe2, Music2, Sparkles, TrendingUp, X } from 'lucide-react';
import type {
  CharacterStartingStats,
  ShowbizFameTierId,
  ShowbizRegionId,
} from '../types/ark';
import {
  SHOWBIZ_REGION_OPTIONS,
  STARTING_FAME_PRESETS,
  getShowbizRegionMeta,
  getStartingFamePreset,
} from '../utils/showbizRegionEngine';
import { formatCompactCountDot } from '../utils/currencyFormat';
import { CurrencyInput } from './CurrencyInput';

interface CharacterRegionAndStatsEditorProps {
  region?: ShowbizRegionId;
  onChangeRegion: (next?: ShowbizRegionId) => void;
  startingStats?: CharacterStartingStats;
  onChangeStartingStats: (next?: CharacterStartingStats) => void;
  compact?: boolean;
}

export const CharacterRegionAndStatsEditor: React.FC<
  CharacterRegionAndStatsEditorProps
> = React.memo(
  ({
    region,
    onChangeRegion,
    startingStats,
    onChangeStartingStats,
    compact = false,
  }) => {
    const activeTier: ShowbizFameTierId = startingStats?.fameTier || 'auto';
    const selectedRegionMeta = region ? getShowbizRegionMeta(region) : null;
    const isCelebrityOrArtistTier =
      activeTier === 'superstar' ||
      activeTier === 'star' ||
      activeTier === 'established';
    const showStartingTrackInput =
      activeTier !== 'unknown' || Boolean(startingStats?.startingTrackTitle);

    const handleSelectTier = (tier: ShowbizFameTierId) => {
      const preservedTrack = startingStats?.startingTrackTitle?.trim()
        ? startingStats.startingTrackTitle
        : undefined;
      if (tier === 'auto') {
        onChangeStartingStats(
          preservedTrack
            ? { fameTier: 'auto', startingTrackTitle: preservedTrack }
            : undefined,
        );
        return;
      }
      const preset = getStartingFamePreset(tier);
      onChangeStartingStats({
        fameTier: tier,
        instaFollowers: preset.instaFollowers,
        youtubeSubscribers: preset.youtubeSubscribers,
        spotifyMonthlyListeners: preset.spotifyMonthlyListeners,
        ...(preservedTrack && tier !== 'unknown'
          ? { startingTrackTitle: preservedTrack }
          : {}),
      });
    };

    const updateManualField = (
      field: 'instaFollowers' | 'youtubeSubscribers' | 'spotifyMonthlyListeners',
      val: number,
    ) => {
      const next: CharacterStartingStats = {
        ...(startingStats || {}),
        fameTier: activeTier === 'auto' ? 'rookie' : activeTier,
        [field]: val > 0 ? Math.round(val) : undefined,
      };
      onChangeStartingStats(next);
    };

    const updateStartingTrackTitle = (raw: string) => {
      const sliced = raw.slice(0, 120);
      const hasText = sliced.trim().length > 0;
      const base: CharacterStartingStats = { ...(startingStats || {}) };
      if (hasText) {
        base.startingTrackTitle = sliced;
      } else {
        delete base.startingTrackTitle;
      }
      const hasAnyValue = Boolean(
        (base.fameTier && base.fameTier !== 'auto') ||
          base.instaFollowers ||
          base.youtubeSubscribers ||
          base.spotifyMonthlyListeners ||
          base.startingTrackTitle,
      );
      onChangeStartingStats(hasAnyValue ? base : undefined);
    };

    return (
      <div
        className={`space-y-3 rounded-xl border border-white/[0.09] bg-[#0e1625]/75 ${
          compact ? 'p-2.5' : 'p-3'
        }`}
      >
        {/* Region / Geographic Market Environment */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-100">
              <Globe2 className="h-3.5 w-3.5 text-sky-300" />
              <span>Khu vực / Môi trường thị trường</span>
            </label>
            <span className="text-[10.5px] text-slate-400">
              BXH 1–100, kênh &amp; tin tức bám đúng khu vực
            </span>
          </div>
          <select
            value={region || ''}
            onChange={(e) =>
              onChangeRegion(
                e.target.value
                  ? (e.target.value as ShowbizRegionId)
                  : undefined,
              )
            }
            className="min-h-[38px] w-full rounded-lg border border-white/[0.09] bg-[#0b1220] px-2.5 text-xs text-slate-100 focus:border-sky-400/70 focus:outline-none"
          >
            <option value="">
              Tự nhận diện theo bối cảnh thế giới &amp; hồ sơ nhân vật
            </option>
            {SHOWBIZ_REGION_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
          {selectedRegionMeta && (
            <p className="text-[10.5px] leading-relaxed text-sky-200/85">
              {selectedRegionMeta.description} (Mốc vào Top 100 YouTube:{' '}
              <span className="font-semibold tabular-nums">
                {formatCompactCountDot(selectedRegionMeta.youtubeTop100CutoffSubs)}{' '}
                sub
              </span>
              )
            </p>
          )}
        </div>

        {/* Starting Fame / Follow / Sub / Spotify Monthly Listeners */}
        <div className="space-y-2 border-t border-white/[0.07] pt-2.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-100">
              <TrendingUp className="h-3.5 w-3.5 text-amber-300" />
              <span>Chỉ số khởi đầu (Fame · Follow · Sub · Spotify)</span>
            </div>
            <span className="inline-flex items-center gap-1 text-[10.5px] text-slate-400">
              <Sparkles className="h-3 w-3 text-amber-300/80" />
              <span>Chọn preset hoặc nhập tay</span>
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {STARTING_FAME_PRESETS.map((preset) => {
              const selected = activeTier === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectTier(preset.id)}
                  className={`flex min-h-[42px] flex-col items-start justify-center rounded-lg px-2 py-1.5 text-left ring-1 ring-inset transition-colors ${
                    selected
                      ? 'bg-amber-500/20 text-amber-50 ring-amber-400/50'
                      : 'bg-white/[0.04] text-slate-300 ring-white/[0.07] hover:bg-white/[0.08]'
                  }`}
                >
                  <span className="line-clamp-1 text-[11px] font-semibold leading-tight">
                    {preset.label}
                  </span>
                  <span className="mt-0.5 line-clamp-1 text-[9.5px] text-slate-400 tabular-nums">
                    {preset.id === 'auto'
                      ? 'Theo bối cảnh'
                      : `IG ${formatCompactCountDot(preset.instaFollowers)} · YT ${formatCompactCountDot(preset.youtubeSubscribers)}`}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[10.5px] font-medium text-slate-300">
                Follow Instagram khởi đầu
              </label>
              <CurrencyInput
                value={startingStats?.instaFollowers ?? 0}
                onChangeValue={(v) => updateManualField('instaFollowers', v)}
                allowDecimal={false}
                placeholder="VD: 24.500 (để trống = tự động)"
                className="min-h-[34px] w-full rounded-lg border border-white/[0.09] bg-[#0b1220] px-2.5 text-xs text-slate-100 tabular-nums placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10.5px] font-medium text-slate-300">
                Sub YouTube khởi đầu
              </label>
              <CurrencyInput
                value={startingStats?.youtubeSubscribers ?? 0}
                onChangeValue={(v) => updateManualField('youtubeSubscribers', v)}
                allowDecimal={false}
                placeholder="VD: 18.400 (để trống = tự động)"
                className="min-h-[34px] w-full rounded-lg border border-white/[0.09] bg-[#0b1220] px-2.5 text-xs text-slate-100 tabular-nums placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10.5px] font-medium text-slate-300">
                Spotify Monthly Listeners
              </label>
              <CurrencyInput
                value={startingStats?.spotifyMonthlyListeners ?? 0}
                onChangeValue={(v) =>
                  updateManualField('spotifyMonthlyListeners', v)
                }
                allowDecimal={false}
                placeholder="VD: 42.600 (để trống = tự động)"
                className="min-h-[34px] w-full rounded-lg border border-white/[0.09] bg-[#0b1220] px-2.5 text-xs text-slate-100 tabular-nums placeholder:text-slate-500 focus:border-emerald-400/70 focus:outline-none"
              />
            </div>
          </div>

          {showStartingTrackInput && (
            <div
              className={`rounded-lg border px-2.5 py-2 ${
                isCelebrityOrArtistTier
                  ? 'border-emerald-400/25 bg-emerald-500/[0.06]'
                  : 'border-white/[0.07] bg-[#0b1220]/70'
              }`}
            >
              <div className="mb-1 flex flex-wrap items-center justify-between gap-1">
                <label className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-slate-200">
                  <Music2 className="h-3.5 w-3.5 text-emerald-300" />
                  <span>
                    Bài hát khởi đầu gắn kèm Follow (tùy chọn cho Siêu sao / Nghệ sĩ)
                  </span>
                </label>
                <span className="text-[10px] text-slate-400">
                  1 bài riêng · Có thể để trống
                </span>
              </div>
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={startingStats?.startingTrackTitle ?? ''}
                  onChange={(e) => updateStartingTrackTitle(e.target.value)}
                  maxLength={120}
                  placeholder="Tự dán / nhập trực tiếp 1 tên bài hát của nhân vật chính (để trống nếu chưa có)..."
                  className="min-h-[34px] w-full rounded-lg border border-white/[0.09] bg-[#090f1d] pl-2.5 pr-8 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/70 focus:outline-none"
                />
                {startingStats?.startingTrackTitle && (
                  <button
                    type="button"
                    onClick={() => updateStartingTrackTitle('')}
                    title="Xóa bài hát khởi đầu"
                    className="absolute right-1.5 inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-white/[0.08] hover:text-slate-100"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <p className="mt-1 text-[10px] text-slate-400">
                Dán tự do 1 tác phẩm của nhân vật chính ngay từ lúc tạo game — hệ thống chỉ ghi nhận đúng bài bạn nhập, tuyệt đối không tự gán nhầm bài của nghệ sĩ khác.
              </p>
            </div>
          )}

          <p className="text-[10px] text-slate-400">
            Không ưu tiên slot BXH: nhân vật chỉ xuất hiện trong BXH Top 100 khi lượng Sub / Monthly Listeners / Stream thực tế vượt qua mốc #100 của thị trường.
          </p>
        </div>
      </div>
    );
  },
);

CharacterRegionAndStatsEditor.displayName = 'CharacterRegionAndStatsEditor';
