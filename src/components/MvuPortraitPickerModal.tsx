import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Camera,
  Check,
  Image as ImageIcon,
  Link2,
  Loader2,
  Trash2,
  Upload,
  UserRound,
  X,
} from 'lucide-react';
import {
  compressPortraitFileToDataUrl,
  validateDirectPortraitUrl,
  type MvuSessionImageOption,
} from '../utils/portraitImageCompress';
import { ResolvedAvatarImage } from './ResolvedAvatarImage';

interface MvuPortraitPickerModalProps {
  open: boolean;
  variant:
    | 'one_piece'
    | 'wuxia'
    | 'wuxia_chronicle'
    | 'xianxia_jade'
    | 'showbiz_magazine'
    | 'pokemon_rotom';
  mcName: string;
  currentPortrait?: string;
  lobbyAvatarData?: string;
  sessionGallery?: MvuSessionImageOption[];
  onClose: () => void;
  onSelectPortrait: (nextPortrait: string | null) => void;
}

export function MvuPortraitPickerModal({
  open,
  variant,
  mcName,
  currentPortrait,
  lobbyAvatarData,
  sessionGallery = [],
  onClose,
  onSelectPortrait,
}: MvuPortraitPickerModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [urlInput, setUrlInput] = useState('');
  const [isCompressing, setIsCompressing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  const isOnePiece = variant === 'one_piece';
  const isParchment = variant === 'one_piece' || variant === 'wuxia_chronicle';
  const isWuxiaChronicle = variant === 'wuxia_chronicle';
  const isXianxiaJade = variant === 'xianxia_jade';
  const isShowbizMag = variant === 'showbiz_magazine';
  const isPokemonRotom = variant === 'pokemon_rotom';
  const hasLobbyAvatar = Boolean(lobbyAvatarData?.trim());
  const hasCurrentPortrait = Boolean(currentPortrait?.trim());

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorMsg(null);
    setIsCompressing(true);
    try {
      const compressedDataUrl = await compressPortraitFileToDataUrl(file, 320, 380);
      onSelectPortrait(compressedDataUrl);
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Không thể xử lý ảnh vừa chọn.',
      );
    } finally {
      setIsCompressing(false);
    }
  };

  const handleApplyUrl = () => {
    setErrorMsg(null);
    const check = validateDirectPortraitUrl(urlInput);
    if (!check.ok || !check.url) {
      setErrorMsg(check.error || 'Đường dẫn ảnh không hợp lệ.');
      return;
    }
    onSelectPortrait(check.url);
    setUrlInput('');
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-end justify-center bg-black/75 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Gắn ảnh chân dung nhân vật chính"
      onClick={onClose}
    >
      <div
        className={`flex max-h-[88dvh] w-full max-w-md flex-col overflow-hidden shadow-2xl ${
          isPokemonRotom
            ? 'rounded-t-2xl border-2 border-[#38bdf8] bg-[#0f172a] text-slate-100 sm:rounded-xl'
            : isShowbizMag
              ? 'border border-[#d4af37]/75 bg-[#0b0b0e] text-[#f4f4f5]'
              : isXianxiaJade
                ? 'rounded-t-2xl border-2 border-[#d4af37]/80 bg-[#0d1f1d] text-[#eef5f0] sm:rounded-xl'
                : isWuxiaChronicle
                  ? 'rounded-t-2xl border-2 border-[#b8860b] bg-[#f4ecdc] text-[#1c1915] sm:rounded-xl'
                  : isOnePiece
                    ? 'rounded-t-2xl border-2 border-[#1c1915] bg-[#f3ead3] text-[#1c1915] sm:rounded-xl'
                    : 'rounded-t-3xl border border-white/[0.12] bg-[#12161f] text-slate-100 sm:rounded-2xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className={`flex items-center justify-between gap-3 px-4 py-3 ${
            isPokemonRotom
              ? 'border-b border-[#18181b] bg-[#dc2626] text-white'
              : isShowbizMag
                ? 'border-b border-[#27272a] bg-[#141419]'
                : isXianxiaJade
                  ? 'border-b border-[#d4af37]/45 bg-[#0a1816]'
                  : isWuxiaChronicle
                    ? 'border-b-2 border-[#b8860b] bg-[#e6d7b8]'
                    : isOnePiece
                      ? 'border-b-2 border-[#1c1915] bg-[#e6d8b5]'
                      : 'border-b border-white/[0.08] bg-white/[0.03]'
          }`}
        >
          <div className="flex min-w-0 items-center gap-2">
            <Camera
              className={`h-4 w-4 shrink-0 ${
                isPokemonRotom
                  ? 'text-white'
                  : isShowbizMag
                    ? 'text-[#d4af37]'
                    : isXianxiaJade
                      ? 'text-[#2dd4bf]'
                      : isParchment
                        ? 'text-[#b51d1d]'
                        : 'text-emerald-300'
              }`}
            />
            <div className="min-w-0">
              <h3
                className={
                  isPokemonRotom
                    ? 'truncate text-sm font-extrabold uppercase tracking-wide text-white'
                    : isShowbizMag
                      ? "truncate font-['Cinzel','Playfair_Display',Georgia,serif] text-sm font-bold uppercase tracking-[0.14em] text-[#f3d98b]"
                      : isXianxiaJade
                        ? "truncate font-['Cinzel','Playfair_Display',Georgia,serif] text-sm font-extrabold uppercase tracking-wider text-[#f3d98b]"
                        : isParchment
                          ? "truncate font-['Cinzel','Playfair_Display',Georgia,serif] text-sm font-extrabold uppercase tracking-wider text-[#1c1915]"
                          : 'truncate text-sm font-bold text-white'
                }
              >
                {isPokemonRotom
                  ? 'ẢNH THẺ HUẤN LUYỆN VIÊN'
                  : isShowbizMag
                    ? 'ẢNH BÌA CHÂN DUNG NGHỆ SĨ'
                    : isOnePiece
                      ? 'CHÂN DUNG LỆNH TRUY NÃ'
                      : isWuxiaChronicle
                        ? 'CHÂN DUNG HIỆP KHÁCH'
                        : isXianxiaJade
                        ? 'CHÂN DUNG TU SĨ'
                        : 'Ảnh Chân Dung Nhân Vật Chính'}
              </h3>
              <p
                className={
                  isShowbizMag
                    ? 'truncate text-[10.5px] text-[#a1a1aa]'
                    : isXianxiaJade
                      ? "truncate font-['Courier_Prime','JetBrains_Mono',monospace] text-[10.5px] text-[#9ec2b7]"
                      : isParchment
                        ? "truncate font-['Courier_Prime','JetBrains_Mono',monospace] text-[10.5px] text-[#554631]"
                        : 'truncate text-[11px] text-slate-400'
                }
              >
                {mcName} · Lưu bền vững vào MVU &amp; Save Slot
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng chọn ảnh chân dung"
            className={`flex h-8 w-8 shrink-0 items-center justify-center transition-colors ${
              isShowbizMag
                ? 'border border-[#27272a] bg-[#0b0b0e] text-[#a1a1aa] hover:border-[#d4af37] hover:text-white'
                : isXianxiaJade
                  ? 'border border-[#d4af37]/60 bg-[#132a27] text-[#f3d98b] hover:border-[#2dd4bf] hover:text-white'
                  : isWuxiaChronicle
                    ? 'border border-[#b8860b] bg-[#fbf6ea] text-[#1c1915] hover:border-[#b51d1d] hover:bg-[#b51d1d] hover:text-[#fbf6ea]'
                    : isOnePiece
                      ? 'border border-[#1c1915] bg-[#f3ead3] text-[#1c1915] hover:bg-[#1c1915] hover:text-[#f3ead3]'
                      : 'rounded-lg text-slate-400 hover:bg-white/[0.08] hover:text-white'
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
          {/* Current preview + Quick Upload */}
          <div className="flex items-center gap-3.5">
            <div
              className={`relative h-24 w-20 shrink-0 overflow-hidden ${
                isXianxiaJade
                  ? 'border-2 border-[#d4af37]/80 bg-[#0a1715] p-0.5'
                  : isWuxiaChronicle
                    ? 'border-2 border-[#b8860b] bg-[#e6d7b8] p-0.5'
                    : isOnePiece
                      ? 'border-2 border-[#1c1915] bg-[#d8c79d] p-0.5'
                      : 'rounded-xl border border-white/[0.15] bg-slate-900'
              }`}
            >
              {hasCurrentPortrait ? (
                <ResolvedAvatarImage
                  src={currentPortrait!}
                  alt={mcName}
                  keyHint={`picker-preview-${mcName}`}
                  className={`h-full w-full object-cover ${
                    isOnePiece
                      ? 'sepia-[0.22] contrast-[1.06]'
                      : isWuxiaChronicle
                        ? 'sepia-[0.10] contrast-[1.04]'
                        : isXianxiaJade
                          ? ''
                          : 'rounded-[10px]'
                  }`}
                />
              ) : (
                <div
                  className={`flex h-full w-full flex-col items-center justify-center text-center ${
                    isXianxiaJade
                      ? 'bg-[#112623] text-[#8eb2a7]'
                      : isParchment
                        ? 'bg-[#dfd0b0] text-[#4a3d2a]'
                        : 'text-slate-500'
                  }`}
                >
                  <UserRound className="h-7 w-7 opacity-70" />
                  <span className="mt-1 text-[9px] font-semibold uppercase">
                    Trống
                  </span>
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
              <button
                type="button"
                disabled={isCompressing}
                onClick={() => fileInputRef.current?.click()}
                className={`flex w-full items-center justify-center gap-2 px-3 py-2.5 text-xs font-bold transition-colors disabled:opacity-60 ${
                  isShowbizMag
                    ? 'border border-[#d4af37] bg-[#1a1712] uppercase tracking-wider text-[#f3d98b] hover:bg-[#d4af37] hover:text-[#0b0b0e]'
                    : isXianxiaJade
                      ? 'border border-[#2dd4bf]/70 bg-[#153631] text-[#99f6e4] hover:border-[#d4af37] hover:bg-[#1c4640] hover:text-white'
                      : isWuxiaChronicle
                        ? "border-2 border-[#1c1915] bg-[#1c1915] font-['Courier_Prime','JetBrains_Mono',monospace] uppercase tracking-wider text-[#f4ecdc] hover:border-[#b51d1d] hover:bg-[#b51d1d]"
                        : isOnePiece
                          ? "border-2 border-[#1c1915] bg-[#1c1915] font-['Courier_Prime','JetBrains_Mono',monospace] uppercase tracking-wider text-[#f3ead3] hover:bg-[#1c5a8a]"
                          : 'rounded-xl bg-emerald-500/20 text-emerald-100 ring-1 ring-inset ring-emerald-400/45 hover:bg-emerald-500/30'
                }`}
              >
                {isCompressing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Đang nén gọn ảnh (~320×380)...</span>
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" />
                    <span>Tải ảnh lên từ máy / thư viện</span>
                  </>
                )}
              </button>
              <p
                className={
                  isParchment
                    ? "font-['Courier_Prime','JetBrains_Mono',monospace] text-[10.5px] leading-snug text-[#554631]"
                    : 'text-[11px] leading-snug text-slate-400'
                }
              >
                Tự động cắt gọn ~320×380px dạng Base64 siêu nhẹ để lưu bền vững trên iOS &amp; Save Slot.
              </p>
            </div>
          </div>

          {errorMsg && (
            <div
              className={`px-3 py-2 text-xs font-medium ${
                isParchment
                  ? 'border border-[#b51d1d] bg-[#b51d1d]/12 text-[#a81c1c]'
                  : 'rounded-xl border border-rose-500/40 bg-rose-950/50 text-rose-200'
              }`}
            >
              {errorMsg}
            </div>
          )}

          {/* Paste direct Image URL */}
          <div
            className={`space-y-2 p-3 ${
              isShowbizMag
                ? 'border border-[#27272a] bg-[#141419]'
                : isXianxiaJade
                  ? 'border border-[#d4af37]/40 bg-[#112623]'
                  : isWuxiaChronicle
                    ? 'border border-[#b8860b]/65 bg-[#fbf6ea]'
                    : isOnePiece
                      ? 'border border-[#1c1915] bg-[#e6d8b5]/65'
                      : 'rounded-xl border border-white/[0.08] bg-white/[0.03]'
            }`}
          >
            <label
              htmlFor="mvu-portrait-url-input"
              className={`flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${
                isShowbizMag
                  ? 'text-[#d4af37]'
                  : isXianxiaJade
                    ? 'text-[#f3d98b]'
                    : isParchment
                      ? "font-['Courier_Prime','JetBrains_Mono',monospace] text-[#3a3022]"
                      : 'text-slate-300'
              }`}
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>Dán link URL ảnh trực tiếp</span>
            </label>
            <div className="flex gap-2">
              <input
                id="mvu-portrait-url-input"
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleApplyUrl();
                  }
                }}
                placeholder="https://example.com/chan-dung.jpg"
                className={`min-w-0 flex-1 px-2.5 py-2 text-xs outline-none ${
                  isShowbizMag
                    ? 'border border-[#27272a] bg-[#0b0b0e] text-[#f4f4f5] placeholder:text-[#71717a] focus:border-[#d4af37]'
                    : isXianxiaJade
                      ? 'border border-[#d4af37]/45 bg-[#0a1816] text-[#eef5f0] placeholder:text-[#7a998f] focus:border-[#2dd4bf]'
                      : isWuxiaChronicle
                        ? "border border-[#b8860b]/70 bg-[#f4ecdc] font-['Courier_Prime','JetBrains_Mono',monospace] text-[#1c1915] placeholder:text-[#7c6d53] focus:border-[#b51d1d]"
                        : isOnePiece
                          ? "border border-[#1c1915] bg-[#f3ead3] font-['Courier_Prime','JetBrains_Mono',monospace] text-[#1c1915] placeholder:text-[#7c6d53] focus:border-[#1c5a8a]"
                          : 'rounded-lg border border-white/[0.12] bg-black/35 text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/60'
                }`}
              />
              <button
                type="button"
                onClick={handleApplyUrl}
                className={`shrink-0 px-3 py-2 text-xs font-bold transition-colors ${
                  isShowbizMag
                    ? 'border border-[#d4af37] bg-[#d4af37] text-[#0b0b0e] hover:bg-[#f3d98b]'
                    : isXianxiaJade
                      ? 'border border-[#d4af37]/75 bg-[#d4af37]/20 text-[#fde68a] hover:bg-[#d4af37] hover:text-[#0a1816]'
                      : isWuxiaChronicle
                        ? "border border-[#b51d1d] bg-[#b51d1d] font-['Courier_Prime','JetBrains_Mono',monospace] uppercase text-[#fbf6ea] hover:bg-[#1c1915] hover:border-[#1c1915]"
                        : isOnePiece
                          ? "border border-[#1c1915] bg-[#1c5a8a] font-['Courier_Prime','JetBrains_Mono',monospace] uppercase text-[#f3ead3] hover:bg-[#1c1915]"
                          : 'rounded-lg bg-sky-500/20 text-sky-100 ring-1 ring-inset ring-sky-400/45 hover:bg-sky-500/30'
                }`}
              >
                Áp dụng
              </button>
            </div>
          </div>

          {/* Use Lobby MC Avatar */}
          <div
            className={`p-3 ${
              isWuxiaChronicle
                ? 'border border-[#b8860b]/60 bg-[#fbf6ea]/85'
                : isOnePiece
                  ? 'border border-[#1c1915] bg-[#e6d8b5]/45'
                  : 'rounded-xl border border-white/[0.08] bg-white/[0.03]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                {hasLobbyAvatar ? (
                  <div
                    className={`h-10 w-10 shrink-0 overflow-hidden ${
                      isWuxiaChronicle
                        ? 'border border-[#b8860b] bg-[#e6d7b8]'
                        : isOnePiece
                          ? 'border border-[#1c1915] bg-[#d8c79d]'
                          : 'rounded-lg border border-white/[0.15]'
                    }`}
                  >
                    <ResolvedAvatarImage
                      src={lobbyAvatarData!}
                      alt="Avatar Sảnh"
                      keyHint={`lobby-avatar-${mcName}`}
                      className={`h-full w-full object-cover ${
                        isOnePiece
                          ? 'sepia-[0.22] contrast-[1.06]'
                          : isWuxiaChronicle
                            ? 'sepia-[0.10] contrast-[1.04]'
                            : ''
                      }`}
                    />
                  </div>
                ) : (
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center ${
                      isParchment
                        ? 'border border-dashed border-[#8f7958] text-[#554631]'
                        : 'rounded-lg border border-dashed border-white/[0.15] text-slate-500'
                    }`}
                  >
                    <UserRound className="h-4 w-4" />
                  </div>
                )}
                <div className="min-w-0">
                  <div
                    className={`text-xs font-bold ${
                      isParchment ? 'text-[#1c1915]' : 'text-slate-100'
                    }`}
                  >
                    Avatar nhân vật chính (Sảnh)
                  </div>
                  <div
                    className={`truncate text-[11px] ${
                      isParchment
                        ? "font-['Courier_Prime','JetBrains_Mono',monospace] text-[#554631]"
                        : 'text-slate-400'
                    }`}
                  >
                    {hasLobbyAvatar
                      ? 'Dùng lại ảnh đại diện đã thiết lập ở Sảnh'
                      : 'Chưa gắn ảnh Avatar ở Sảnh khởi tạo'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={!hasLobbyAvatar}
                onClick={() => {
                  if (!lobbyAvatarData?.trim()) return;
                  onSelectPortrait(lobbyAvatarData.trim());
                  onClose();
                }}
                className={`shrink-0 px-2.5 py-1.5 text-[11px] font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                  isWuxiaChronicle
                    ? "border border-[#b8860b] bg-[#f4ecdc] font-['Courier_Prime','JetBrains_Mono',monospace] uppercase text-[#1c1915] hover:border-[#1c1915] hover:bg-[#1c1915] hover:text-[#f4ecdc]"
                    : isOnePiece
                      ? "border border-[#1c1915] bg-[#f3ead3] font-['Courier_Prime','JetBrains_Mono',monospace] uppercase text-[#1c1915] hover:bg-[#1c1915] hover:text-[#f3ead3]"
                      : 'rounded-lg bg-white/[0.08] text-slate-100 hover:bg-white/[0.16]'
                }`}
              >
                Chọn
              </button>
            </div>
          </div>

          {/* Session Gallery Picker */}
          {sessionGallery.length > 0 && (
            <div className="space-y-2">
              <div
                className={`flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${
                  isParchment
                    ? "font-['Courier_Prime','JetBrains_Mono',monospace] text-[#3a3022]"
                    : 'text-slate-300'
                }`}
              >
                <ImageIcon className="h-3.5 w-3.5" />
                <span>Thư viện ảnh trong phiên chơi ({sessionGallery.length})</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {sessionGallery.map((imgOpt) => {
                  const isSelected =
                    Boolean(currentPortrait) && currentPortrait === imgOpt.src;
                  return (
                    <button
                      key={imgOpt.id}
                      type="button"
                      onClick={() => {
                        onSelectPortrait(imgOpt.src);
                        onClose();
                      }}
                      className={`group relative overflow-hidden text-left transition-all ${
                        isParchment
                          ? `border-2 bg-[#efe4cc] p-1 ${
                              isSelected
                                ? 'border-[#b51d1d] ring-2 ring-[#b51d1d]/30'
                                : isWuxiaChronicle
                                  ? 'border-[#b8860b]/70 hover:border-[#b51d1d]'
                                  : 'border-[#1c1915]/70 hover:border-[#1c5a8a]'
                            }`
                          : `rounded-xl border bg-white/[0.03] p-1 ${
                              isSelected
                                ? 'border-emerald-400 ring-2 ring-emerald-400/30'
                                : 'border-white/[0.1] hover:border-white/[0.3]'
                            }`
                      }`}
                    >
                      <div className="relative aspect-[4/5] w-full overflow-hidden">
                        <ResolvedAvatarImage
                          src={imgOpt.src}
                          alt={imgOpt.label}
                          keyHint={`gallery-opt-${imgOpt.id}`}
                          className={`h-full w-full object-cover transition-transform duration-200 group-hover:scale-105 ${
                            isOnePiece
                              ? 'sepia-[0.22] contrast-[1.06]'
                              : isWuxiaChronicle
                                ? 'sepia-[0.10] contrast-[1.04]'
                                : 'rounded-lg'
                          }`}
                        />
                        {isSelected && (
                          <span
                            className={`absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full ${
                              isParchment
                                ? 'bg-[#b51d1d] text-[#fbf6ea]'
                                : 'bg-emerald-500 text-slate-950'
                            }`}
                          >
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <div
                        className={`mt-1 truncate px-0.5 text-[10px] font-semibold ${
                          isParchment
                            ? "font-['Courier_Prime','JetBrains_Mono',monospace] text-[#1c1915]"
                            : 'text-slate-200'
                        }`}
                      >
                        {imgOpt.label}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Clear Portrait Option */}
          {hasCurrentPortrait && (
            <div
              className={`border-t pt-3 ${
                isWuxiaChronicle
                  ? 'border-[#b8860b]/40'
                  : isOnePiece
                    ? 'border-[#1c1915]/30'
                    : 'border-white/[0.08]'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  onSelectPortrait(null);
                  onClose();
                }}
                className={`flex w-full items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold transition-colors ${
                  isParchment
                    ? "border border-[#b51d1d] bg-transparent font-['Courier_Prime','JetBrains_Mono',monospace] uppercase text-[#b51d1d] hover:bg-[#b51d1d] hover:text-[#fbf6ea]"
                    : 'rounded-xl border border-rose-500/35 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20'
                }`}
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Gỡ ảnh chân dung khỏi khung</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
