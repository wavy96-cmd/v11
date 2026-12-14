import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Image as ImageIcon,
  Link2,
  Loader2,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useResolvedMediaUrl } from '../hooks/useResolvedMediaUrl';
import {
  BUILT_IN_DEFAULT_WALLPAPER_SVG,
  MAX_LOBBY_OVERLAY_OPACITY,
  MIN_LOBBY_OVERLAY_OPACITY,
  THEMED_LOBBY_WALLPAPERS,
  getCachedIdbWallpaperUrl,
  isIdbWallpaperRef,
  normalizeWallpaperImageUrl,
  resolveIdbWallpaperUrl,
  resolveSlotSource,
  subscribeIdbWallpaperCache,
  type LobbyWallpaperPreset,
  type LobbyWallpaperSettings,
  type LobbyWallpaperSlotId,
} from '../utils/lobbyWallpaper';

function useWallpaperPreviewSrc(
  source: string,
  keyHint: string,
  enabled: boolean,
): string {
  const isIdbWp = isIdbWallpaperRef(source);
  const [idbUrl, setIdbUrl] = useState<string>(() =>
    enabled && isIdbWp ? getCachedIdbWallpaperUrl(source) : '',
  );

  useEffect(() => {
    if (!enabled || !isIdbWp) {
      setIdbUrl('');
      return;
    }
    let cancelled = false;
    const syncCached = () => {
      const cached = getCachedIdbWallpaperUrl(source);
      if (!cancelled && cached) {
        setIdbUrl(cached);
      }
    };
    syncCached();
    const unsub = subscribeIdbWallpaperCache(syncCached);
    if (!getCachedIdbWallpaperUrl(source)) {
      void resolveIdbWallpaperUrl(source).then((url) => {
        if (!cancelled) setIdbUrl(url);
      });
    }
    return () => {
      cancelled = true;
      unsub();
    };
  }, [source, isIdbWp, enabled]);

  const { resolvedUrl } = useResolvedMediaUrl(source, {
    keyHint,
    pageIndex: null,
    kind: 'bg',
    enabled: Boolean(enabled && source && !isIdbWp),
  });

  if (!enabled || !source) return '';
  if (isIdbWp) return idbUrl;
  return resolvedUrl;
}

interface LobbyWallpaperModalProps {
  open: boolean;
  settings: LobbyWallpaperSettings;
  activeSlotId: LobbyWallpaperSlotId;
  legacyLobbyBgDataUrl?: string;
  isUploadingSlot: LobbyWallpaperSlotId | null;
  uploadError?: string | null;
  onClose: () => void;
  onSelectSlot: (slotId: LobbyWallpaperSlotId) => void;
  onUploadForSlot: (slotId: LobbyWallpaperSlotId, file: File) => void;
  onApplyImageUrl: (url: string) => void;
  onResetSlot: (slotId: LobbyWallpaperSlotId) => void;
  onResetAllToDefault: () => void;
  onChangeOverlayOpacity: (opacity: number) => void;
}

interface PresetThumbnailCardProps {
  preset: LobbyWallpaperPreset;
  source: string;
  isActive: boolean;
  hasCustomOverride: boolean;
  isUploading: boolean;
  onSelect: () => void;
  onTriggerUpload: () => void;
  onResetCustom: () => void;
}

function PresetThumbnailCard({
  preset,
  source,
  isActive,
  hasCustomOverride,
  isUploading,
  onSelect,
  onTriggerUpload,
  onResetCustom,
}: PresetThumbnailCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const resolvedUrl = useWallpaperPreviewSrc(
    source,
    `lobby_wp_thumb:${preset.id}`,
    Boolean(source),
  );

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedUrl, source]);

  const safeSrc =
    !imgFailed &&
    resolvedUrl &&
    !resolvedUrl.startsWith('idb-media://') &&
    !isIdbWallpaperRef(resolvedUrl)
      ? resolvedUrl
      : BUILT_IN_DEFAULT_WALLPAPER_SVG;

  return (
    <div
      className={`group flex flex-col overflow-hidden rounded-2xl border transition-all ${
        isActive
          ? 'border-cyan-300/80 bg-slate-900/75 shadow-[0_0_24px_-6px_rgba(34,211,238,0.45)] ring-1 ring-cyan-300/40'
          : 'border-white/15 bg-slate-950/60 hover:border-amber-200/40'
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        className="relative aspect-[9/16] w-full cursor-pointer overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 touch-manipulation"
      >
        <img
          src={safeSrc}
          alt={preset.label}
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-[center_22%] transition-transform duration-300 group-hover:scale-[1.03]"
          style={{ objectPosition: 'center 22%' }}
        />

        {/* Dark top/bottom scrim for crisp preview captions */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/60 via-transparent to-slate-950/88"
        />

        {/* Top-left tag */}
        <div className="absolute left-2 top-2 flex items-center gap-1">
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide backdrop-blur-sm ${
              hasCustomOverride
                ? 'border border-amber-300/45 bg-amber-950/75 text-amber-200'
                : 'border border-white/15 bg-slate-950/65 text-slate-200'
            }`}
          >
            {hasCustomOverride ? 'Ảnh riêng' : preset.badgeText || preset.label}
          </span>
        </div>

        {/* Top-right active indicator */}
        {isActive && (
          <span className="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-full border border-cyan-200/70 bg-cyan-400/90 text-slate-950 shadow-[0_0_12px_rgba(34,211,238,0.8)]">
            <Check className="h-3.5 w-3.5 stroke-[2.75]" />
          </span>
        )}

        {/* Bottom title & subtitle */}
        <div className="absolute inset-x-0 bottom-0 p-2.5">
          <p className="truncate text-[13px] font-semibold text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
            {preset.label}
          </p>
          <p className="truncate text-[10.5px] text-amber-100/80">
            {preset.subtitle}
          </p>
        </div>

        {isUploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/75">
            <Loader2 className="h-6 w-6 animate-spin text-cyan-300" />
          </div>
        )}
      </button>

      {/* Per-slot action footer */}
      <div className="flex items-center gap-1.5 border-t border-white/10 bg-slate-950/80 p-1.5">
        <button
          type="button"
          disabled={isUploading}
          onClick={onTriggerUpload}
          className="inline-flex min-h-[38px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.06] px-2 text-[11px] font-medium text-slate-100 transition-colors hover:border-cyan-300/45 hover:bg-cyan-500/15 active:scale-[0.98] disabled:opacity-50 touch-manipulation"
        >
          <Upload className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
          <span className="truncate">Đổi ảnh</span>
        </button>

        {hasCustomOverride && (
          <button
            type="button"
            disabled={isUploading}
            onClick={onResetCustom}
            title={`Khôi phục ảnh gốc ${preset.label}`}
            aria-label={`Khôi phục ảnh gốc ${preset.label}`}
            className="inline-flex min-h-[38px] min-w-[38px] shrink-0 cursor-pointer items-center justify-center rounded-xl border border-amber-300/30 bg-amber-500/12 text-amber-200 transition-colors hover:bg-amber-500/22 active:scale-[0.98] disabled:opacity-50 touch-manipulation"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

export function LobbyWallpaperModal({
  open,
  settings,
  activeSlotId,
  legacyLobbyBgDataUrl,
  isUploadingSlot,
  uploadError,
  onClose,
  onSelectSlot,
  onUploadForSlot,
  onApplyImageUrl,
  onResetSlot,
  onResetAllToDefault,
  onChangeOverlayOpacity,
}: LobbyWallpaperModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadTargetSlot, setUploadTargetSlot] =
    useState<LobbyWallpaperSlotId>('custom');
  const [urlInput, setUrlInput] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [customThumbFailed, setCustomThumbFailed] = useState(false);

  const customSource = resolveSlotSource(
    settings,
    'custom',
    legacyLobbyBgDataUrl,
  );
  const resolvedCustomUrl = useWallpaperPreviewSrc(
    customSource,
    'lobby_wp_thumb:custom',
    Boolean(open && customSource),
  );

  useEffect(() => {
    setCustomThumbFailed(false);
  }, [resolvedCustomUrl, customSource]);

  useEffect(() => {
    if (!open) return;
    setLocalError(null);
    if (
      customSource &&
      (customSource.startsWith('http://') || customSource.startsWith('https://'))
    ) {
      setUrlInput(customSource);
    } else {
      setUrlInput('');
    }
  }, [open, customSource]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const triggerUploadFor = (slotId: LobbyWallpaperSlotId) => {
    setLocalError(null);
    setUploadTargetSlot(slotId);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    setLocalError(null);
    onUploadForSlot(uploadTargetSlot, file);
  };

  const handleApplyUrlClick = (): boolean => {
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setLocalError('Vui lòng dán đường dẫn URL ảnh nền (https://...).');
      return false;
    }
    try {
      const normalizedUrl = normalizeWallpaperImageUrl(trimmed);
      setLocalError(null);
      onApplyImageUrl(normalizedUrl);
      return true;
    } catch (err) {
      setLocalError(
        err instanceof Error ? err.message : 'Đường dẫn URL ảnh không hợp lệ.',
      );
      return false;
    }
  };

  const handleSaveAndClose = () => {
    const trimmed = urlInput.trim();
    if (trimmed && trimmed !== customSource) {
      const applied = handleApplyUrlClick();
      if (!applied) return;
    }
    onClose();
  };

  const displayedError = localError || uploadError;
  const safeCustomThumbUrl =
    !customThumbFailed &&
    resolvedCustomUrl &&
    !resolvedCustomUrl.startsWith('idb-media://') &&
    !isIdbWallpaperRef(resolvedCustomUrl)
      ? resolvedCustomUrl
      : '';

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] flex items-end justify-center bg-slate-950/75 ark-lobby-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lobby-wallpaper-modal-title"
      onClick={(ev) => {
        if (ev.target === ev.currentTarget) onClose();
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      <div className="ark-lobby-blur-xl flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-white/15 bg-slate-950/92 shadow-[0_28px_70px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.16)] sm:rounded-3xl">
        {/* Top Luminous Hairline & Mobile Drag Handle */}
        <div
          aria-hidden="true"
          className="h-px w-full bg-gradient-to-r from-transparent via-cyan-300/50 to-transparent"
        />
        <div className="pt-2.5 sm:hidden" aria-hidden="true">
          <div className="mx-auto h-1.5 w-11 rounded-full bg-white/25" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5 sm:py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
              <h2
                id="lobby-wallpaper-modal-title"
                className="truncate text-base font-semibold text-white sm:text-lg"
              >
                Ảnh nền Sảnh &amp; Lớp phủ
              </h2>
            </div>
            <p className="mt-0.5 truncate text-xs text-slate-400">
              Tải ảnh từ máy, dán link URL hoặc chọn bộ ảnh nền mặc định
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng quản lý ảnh nền"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-slate-200 transition-colors hover:border-cyan-300/50 hover:text-white active:scale-[0.96] touch-manipulation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain p-4 sm:p-5">
          {displayedError && (
            <div className="rounded-2xl border border-rose-400/40 bg-rose-950/60 px-3.5 py-2.5 text-xs text-rose-100">
              {displayedError}
            </div>
          )}

          {/* Custom Upload + Direct URL Input Card */}
          <div className="space-y-3.5 rounded-2xl border border-amber-200/20 bg-slate-900/65 p-3.5 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                {safeCustomThumbUrl ? (
                  <button
                    type="button"
                    onClick={() => onSelectSlot('custom')}
                    className={`relative h-14 w-9 shrink-0 cursor-pointer overflow-hidden rounded-lg border transition-all ${
                      activeSlotId === 'custom'
                        ? 'border-cyan-300 ring-2 ring-cyan-300/40'
                        : 'border-white/20 hover:border-amber-200/50'
                    }`}
                    title="Chọn ảnh tùy chỉnh này"
                  >
                    <img
                      src={safeCustomThumbUrl}
                      alt="Ảnh nền tùy chỉnh"
                      onError={() => setCustomThumbFailed(true)}
                      className="h-full w-full object-cover object-[center_22%]"
                      style={{ objectPosition: 'center 22%' }}
                    />
                  </button>
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-amber-200">
                    <ImageIcon className="h-5 w-5" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-white sm:text-sm">
                    Tải ảnh từ thiết bị hoặc dán URL
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Tự nén tối đa 1280px &amp; lưu bền vững bằng IndexedDB
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={isUploadingSlot === 'custom'}
                onClick={() => triggerUploadFor('custom')}
                className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-cyan-300/45 bg-cyan-500/15 px-3.5 text-xs font-semibold text-cyan-100 transition-colors hover:bg-cyan-500/25 active:scale-[0.98] disabled:opacity-50 sm:w-auto touch-manipulation"
              >
                {isUploadingSlot === 'custom' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                <span>Tải ảnh từ máy</span>
              </button>
            </div>

            {/* Paste Image URL Row */}
            <div className="flex flex-col gap-2 border-t border-white/10 pt-3 sm:flex-row">
              <div className="relative flex-1">
                <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="url"
                  value={urlInput}
                  onChange={(ev) => {
                    setUrlInput(ev.target.value);
                    if (localError) setLocalError(null);
                  }}
                  onKeyDown={(ev) => {
                    if (ev.key === 'Enter') {
                      ev.preventDefault();
                      handleApplyUrlClick();
                    }
                  }}
                  placeholder="Dán đường dẫn URL ảnh nền (https://...)"
                  className="min-h-[42px] w-full rounded-xl border border-white/15 bg-slate-950/75 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-300/60 focus:outline-none focus:ring-1 focus:ring-cyan-300/40"
                />
              </div>
              <button
                type="button"
                onClick={handleApplyUrlClick}
                className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-amber-300/40 bg-amber-500/15 px-4 text-xs font-semibold text-amber-100 transition-colors hover:bg-amber-500/25 active:scale-[0.98] touch-manipulation"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Áp dụng URL</span>
              </button>
            </div>
          </div>

          {/* Overlay Darkness Slider (0% - 80%) */}
          <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-3.5 sm:p-4">
            <div className="mb-2.5 flex items-center justify-between gap-3">
              <label
                htmlFor="lobby-overlay-opacity-range"
                className="flex items-center gap-2 text-xs font-semibold text-slate-100 sm:text-sm"
              >
                <SlidersHorizontal className="h-4 w-4 shrink-0 text-cyan-300" />
                <span>Độ tối lớp phủ nền</span>
              </label>
              <span className="rounded-full border border-cyan-300/35 bg-cyan-950/60 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-cyan-200">
                {settings.overlayOpacity}%
              </span>
            </div>
            <input
              id="lobby-overlay-opacity-range"
              type="range"
              min={MIN_LOBBY_OVERLAY_OPACITY}
              max={MAX_LOBBY_OVERLAY_OPACITY}
              step={2}
              value={settings.overlayOpacity}
              onChange={(ev) =>
                onChangeOverlayOpacity(Number(ev.target.value))
              }
              className="ark-lobby-range w-full cursor-pointer touch-manipulation"
            />
            <div className="mt-1.5 flex justify-between text-[10.5px] text-slate-400 tabular-nums">
              <span>0% (Sáng rõ)</span>
              <span>45% (Cân bằng)</span>
              <span>80% (Tối sâu)</span>
            </div>
          </div>

          {/* Built-in & Themed Wallpaper Presets Grid */}
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-200/90">
                Bộ ảnh nền có sẵn
              </h3>
              <span className="text-[11px] text-slate-400">
                Chạm để áp dụng ngay
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {THEMED_LOBBY_WALLPAPERS.map((preset) => {
                const slotSource = resolveSlotSource(settings, preset.id);
                const hasCustomOverride = Boolean(
                  settings.customSlots[preset.id],
                );
                return (
                  <PresetThumbnailCard
                    key={preset.id}
                    preset={preset}
                    source={slotSource}
                    isActive={activeSlotId === preset.id}
                    hasCustomOverride={hasCustomOverride}
                    isUploading={isUploadingSlot === preset.id}
                    onSelect={() => {
                      setLocalError(null);
                      onSelectSlot(preset.id);
                    }}
                    onTriggerUpload={() => triggerUploadFor(preset.id)}
                    onResetCustom={() => onResetSlot(preset.id)}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Sticky Footer: Reset to Default + Save / Apply */}
        <div
          className="flex flex-col gap-2 border-t border-white/10 bg-slate-950/92 px-4 pt-3 sm:flex-row sm:items-center sm:px-5"
          style={{ paddingBottom: 'max(0.875rem, var(--safe-b))' }}
        >
          <button
            type="button"
            onClick={() => {
              setLocalError(null);
              setUrlInput('');
              onResetAllToDefault();
            }}
            className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-rose-300/35 bg-rose-950/45 px-4 text-xs font-semibold text-rose-200 transition-colors hover:bg-rose-900/55 active:scale-[0.98] sm:w-auto touch-manipulation"
          >
            <Trash2 className="h-4 w-4 shrink-0" />
            <span>Xóa / Khôi phục mặc định</span>
          </button>

          <button
            type="button"
            onClick={handleSaveAndClose}
            className="ark-luxury-cta flex min-h-[46px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-cyan-300/55 px-5 text-sm font-semibold text-white transition-all active:scale-[0.98] touch-manipulation"
          >
            <Check className="h-4 w-4 shrink-0" />
            <span>Lưu / Áp dụng</span>
          </button>
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(modalContent, document.body);
  }
  return modalContent;
}
