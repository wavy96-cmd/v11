import { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Clock,
  Download,
  FolderOpen,
  Image as ImageIcon,
  Loader2,
  Play,
  Settings,
  X,
} from 'lucide-react';
import type { ViewName } from '../types/ark';
import type { AutoSaveStatus, StorageHealthInfo } from '../utils/storage';

interface LobbyViewProps {
  turnCount: number;
  slotCount?: number;
  cultivationSummary?: string;
  autoSaveStatus?: AutoSaveStatus;
  storageHealth?: StorageHealthInfo | null;
  turnsSinceLastBackup?: number;
  lastBackupAt?: number | null;
  isQuickBackingUp?: boolean;
  onStartNewStory: () => void;
  onNavigate: (view: ViewName) => void;
  onOpenWallpaperModal: () => void;
  onQuickBackup?: () => void;
}

function formatShortTime(ts: number | null | undefined): string {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function LobbyView({
  turnCount,
  slotCount = 0,
  cultivationSummary,
  autoSaveStatus,
  storageHealth,
  turnsSinceLastBackup = 0,
  isQuickBackingUp = false,
  onStartNewStory,
  onNavigate,
  onOpenWallpaperModal,
  onQuickBackup,
}: LobbyViewProps) {
  const [dismissedStorageWarn, setDismissedStorageWarn] = useState(false);

  const hasBackupableData = turnCount > 0 || slotCount > 0;
  const showStorageWarning =
    Boolean(storageHealth?.hasRestrictionWarning) && !dismissedStorageWarn;
  const savedTimeText = formatShortTime(autoSaveStatus?.lastSavedAt);

  return (
    <section
      className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-5xl flex-col justify-between overflow-x-hidden"
      style={{
        paddingTop: 'max(0.75rem, var(--safe-t))',
        paddingBottom: 'max(2rem, var(--safe-b))',
        paddingLeft: 'max(0.875rem, var(--safe-l))',
        paddingRight: 'max(0.875rem, var(--safe-r))',
      }}
    >
      {/* Top Bar: Frosted Glass Pills ("Ảnh nền" left + "Sao lưu" right) */}
      <header className="relative z-20 flex w-full shrink-0 items-center justify-between gap-2.5 pt-0.5">
        <button
          type="button"
          onClick={() => onOpenWallpaperModal()}
          title="Chọn ảnh nền mặc định, tải ảnh từ máy hoặc dán URL ảnh nền"
          className="ark-lobby-blur-md inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-slate-950/50 px-4 py-2 text-xs font-semibold text-slate-100 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.65)] transition-all hover:border-cyan-300/65 hover:bg-slate-900/65 hover:shadow-[0_0_18px_rgba(34,211,238,0.28)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 whitespace-nowrap touch-manipulation"
        >
          <ImageIcon className="h-4 w-4 shrink-0 text-cyan-300" />
          <span>Ảnh nền</span>
        </button>

        {hasBackupableData && onQuickBackup ? (
          <button
            type="button"
            disabled={isQuickBackingUp}
            onClick={onQuickBackup}
            title="Sao lưu nhanh toàn bộ phiên hiện tại ra file .json về máy"
            className={`ark-lobby-blur-md inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold shadow-[0_8px_24px_-8px_rgba(0,0,0,0.65)] transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 disabled:opacity-60 whitespace-nowrap touch-manipulation ${
              turnsSinceLastBackup >= 5
                ? 'border-amber-300/55 bg-amber-950/55 text-amber-100 hover:border-amber-200/80 hover:shadow-[0_0_18px_rgba(251,191,36,0.3)]'
                : 'border-white/15 bg-slate-950/45 text-slate-100 hover:border-cyan-300/60 hover:shadow-[0_0_18px_rgba(34,211,238,0.28)]'
            }`}
          >
            {isQuickBackingUp ? (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-cyan-300" />
            ) : (
              <Download className="h-4 w-4 shrink-0 text-emerald-300" />
            )}
            <span>Sao lưu</span>
            {turnsSinceLastBackup >= 5 && (
              <span className="rounded-full bg-amber-400/25 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-amber-100">
                +{turnsSinceLastBackup}
              </span>
            )}
          </button>
        ) : (
          <div aria-hidden="true" className="h-[44px]" />
        )}
      </header>

      {/* Lower-Half Hero Branding & Thumb-Zone Menu (keeps upper portrait face clearly visible) */}
      <div className="mt-auto flex w-full flex-col items-center justify-end gap-3.5 pt-[20dvh] pb-2 sm:gap-4 sm:pt-[22dvh]">
        <div className="flex w-full flex-col items-center text-center">
          <h1
            className="ark-luxury-gold-title font-serif text-[2.45rem] font-bold leading-[1.04] tracking-tight sm:text-[3.15rem]"
            style={{ textWrap: 'balance' }}
          >
            Ark Lite
          </h1>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-amber-200/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] sm:text-xs">
            MOBILE EDITION
          </p>

          {hasBackupableData && savedTimeText && (
            <div className="ark-lobby-blur-md mt-2.5 inline-flex min-h-[30px] items-center gap-2 rounded-full border border-white/15 bg-slate-950/60 px-3.5 py-1 text-[11.5px] font-medium text-slate-100 shadow-[0_8px_24px_-10px_rgba(0,0,0,0.75)] tabular-nums">
              <Clock className="h-3.5 w-3.5 shrink-0 text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.85)]" />
              <span>Auto-Save · {savedTimeText}</span>
            </div>
          )}

          {/* Optional Storage Restriction Notice */}
          {showStorageWarning && storageHealth && (
            <div className="ark-lobby-blur-md mt-2.5 w-full max-w-[440px] rounded-2xl border border-amber-300/35 bg-amber-950/75 px-3.5 py-2.5 text-left shadow-[0_12px_28px_-14px_rgba(2,6,20,0.8)]">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-xs font-semibold text-amber-100">
                    {storageHealth.warningTitle}
                  </p>
                  <p className="text-[11px] leading-relaxed text-amber-100/85">
                    {storageHealth.warningMessage}
                  </p>
                  {onQuickBackup && hasBackupableData && (
                    <div className="pt-1">
                      <button
                        type="button"
                        disabled={isQuickBackingUp}
                        onClick={onQuickBackup}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-amber-300/40 bg-amber-400/20 px-2.5 py-1 text-[11px] font-semibold text-amber-100 transition-colors hover:bg-amber-400/30 active:scale-[0.98] disabled:opacity-60 touch-manipulation"
                      >
                        {isQuickBackingUp ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Download className="h-3 w-3" />
                        )}
                        <span>Tải backup .json ngay</span>
                      </button>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  aria-label="Đóng cảnh báo lưu trữ"
                  onClick={() => setDismissedStorageWarn(true)}
                  className="shrink-0 rounded-lg p-1.5 text-amber-200/75 transition-colors hover:bg-white/10 hover:text-white touch-manipulation"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom / Thumb-Zone Main Glass Card */}
        <div className="mx-auto w-full max-w-[440px] sm:max-w-[480px]">
          <div className="ark-luxury-glass-card ark-lobby-blur-xl relative overflow-hidden rounded-3xl border border-white/15 p-3.5 sm:p-5">
          {/* Subtle Gold-Cyan Top Hairline Accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-amber-200/50 to-transparent"
          />

          <div className="flex flex-col gap-2.5 sm:gap-3">
            {/* Primary CTA: Khởi tạo */}
            <button
              type="button"
              onClick={onStartNewStory}
              className="ark-luxury-cta group flex min-h-[52px] w-full items-center justify-between gap-3 rounded-2xl border border-cyan-300/60 px-5 py-3 text-left text-[15px] font-semibold tracking-wide text-white transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 whitespace-nowrap touch-manipulation"
            >
              <span className="drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]">
                Khởi tạo
              </span>
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-300 via-teal-200 to-amber-300 shadow-[0_0_14px_rgba(34,211,238,0.55)] transition-transform group-hover:scale-105">
                <Play className="h-3.5 w-3.5 translate-x-[0.5px] fill-slate-950 text-slate-950" />
              </span>
            </button>

            {/* Đồng nhân */}
            <button
              type="button"
              onClick={() => onNavigate('companion')}
              className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/[0.08] px-5 py-2.5 text-left text-[14px] font-semibold tracking-wide text-slate-100 transition-all hover:border-white/30 hover:bg-white/[0.12] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200/70 whitespace-nowrap touch-manipulation"
            >
              <span>Đồng nhân</span>
              <BookOpen className="h-4 w-4 shrink-0 text-amber-200/90" />
            </button>

            {/* 2 Parallel Cards: Tiếp tục & Dữ liệu */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => onNavigate('chat')}
                className="flex min-h-[70px] min-w-0 items-center justify-between gap-2 rounded-2xl border border-amber-200/30 bg-slate-950/50 px-3.5 py-2.5 text-left transition-all hover:border-amber-200/60 hover:bg-slate-900/65 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200/75 touch-manipulation"
              >
                <div className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-semibold text-white">
                    Tiếp tục
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-amber-100/80 tabular-nums">
                    {turnCount} lượt
                  </span>
                  {cultivationSummary && (
                    <span className="mt-0.5 block truncate text-[10px] font-medium text-cyan-200/90">
                      {cultivationSummary}
                    </span>
                  )}
                </div>
                <Clock className="h-4 w-4 shrink-0 text-amber-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.45)]" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('data')}
                className="flex min-h-[70px] min-w-0 items-center justify-between gap-2 rounded-2xl border border-amber-200/30 bg-slate-950/50 px-3.5 py-2.5 text-left transition-all hover:border-amber-200/60 hover:bg-slate-900/65 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200/75 touch-manipulation"
              >
                <div className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-semibold text-white">
                    Dữ liệu
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-amber-100/80 tabular-nums">
                    {slotCount > 0 ? `${slotCount} slot · JSON` : 'Save / Nhập JSON'}
                  </span>
                </div>
                <FolderOpen className="h-4 w-4 shrink-0 text-amber-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.45)]" />
              </button>
            </div>

            {/* Sao lưu nhanh 1 chạm (.json) */}
            {hasBackupableData && onQuickBackup && (
              <button
                type="button"
                disabled={isQuickBackingUp}
                onClick={onQuickBackup}
                className={`flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border px-4 py-2.5 text-[13px] font-semibold tracking-wide transition-all active:scale-[0.98] disabled:opacity-60 whitespace-nowrap touch-manipulation ${
                  turnsSinceLastBackup >= 5
                    ? 'border-amber-300/55 bg-amber-950/55 text-amber-200 shadow-[0_0_20px_-8px_rgba(251,191,36,0.45)] hover:bg-amber-900/60'
                    : 'border-emerald-400/45 bg-emerald-950/55 text-emerald-200 shadow-[0_0_20px_-8px_rgba(16,185,129,0.42)] hover:border-emerald-300/65 hover:bg-emerald-900/60'
                }`}
              >
                {isQuickBackingUp ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                ) : (
                  <Download className="h-4 w-4 shrink-0 text-emerald-300" />
                )}
                <span>
                  {isQuickBackingUp
                    ? 'Đang đóng gói file backup...'
                    : 'Sao lưu nhanh 1 chạm (.json)'}
                </span>
              </button>
            )}

            {/* Cấu hình hệ thống */}
            <button
              type="button"
              onClick={() => onNavigate('config')}
              className="flex min-h-[46px] w-full items-center justify-between gap-3 rounded-2xl border border-white/15 bg-slate-950/60 px-5 py-2.5 text-left text-[13.5px] font-medium tracking-wide text-slate-200 transition-all hover:border-white/30 hover:bg-slate-900/75 hover:text-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 whitespace-nowrap touch-manipulation"
            >
              <span>Cấu hình hệ thống</span>
              <Settings className="h-4 w-4 shrink-0 text-slate-300" />
            </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
