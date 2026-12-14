import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, RefreshCw, UserCheck, X } from 'lucide-react';
import type { DirectMcSwitchInput } from '../utils/mcRename';

interface SwitchMainCharacterModalProps {
  open: boolean;
  currentName: string;
  currentRole: string;
  currentAppearance: string;
  currentPronoun: string;
  previousNames?: string[];
  hasActiveSlot?: boolean;
  onConfirm: (input: DirectMcSwitchInput) => void;
  onClose: () => void;
}

export function SwitchMainCharacterModal({
  open,
  currentName,
  currentRole,
  currentAppearance,
  currentPronoun,
  previousNames = [],
  hasActiveSlot = false,
  onConfirm,
  onClose,
}: SwitchMainCharacterModalProps) {
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newAppearance, setNewAppearance] = useState('');
  const [newPronoun, setNewPronoun] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!open) return;
    setNewName('');
    setNewRole(currentRole || '');
    setNewAppearance(currentAppearance || '');
    setNewPronoun(currentPronoun || '');
    setErrorMsg('');
  }, [open, currentRole, currentAppearance, currentPronoun]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const trimmedCurrent = (currentName || '').trim();
  const trimmedNew = newName.trim();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmedNew) {
      setErrorMsg('Vui lòng nhập Tên nhân vật chính mới.');
      return;
    }
    if (trimmedNew.length < 2) {
      setErrorMsg('Tên nhân vật chính mới nên có ít nhất 2 ký tự.');
      return;
    }
    setErrorMsg('');
    onConfirm({
      newName: trimmedNew,
      newRole: newRole.trim(),
      newAppearance: newAppearance.trim(),
      newPronoun: newPronoun.trim() || currentPronoun || '',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060b14]/82 p-3 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="switch-mc-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl bg-[#131d2f] p-4 sm:p-5 text-slate-100 ring-1 ring-white/[0.12] shadow-[0_24px_64px_-16px_rgba(2,6,23,0.9)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/18 text-amber-300 ring-1 ring-inset ring-amber-400/35">
              <UserCheck className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <h2
                id="switch-mc-title"
                className="text-sm sm:text-base font-bold tracking-tight text-white"
              >
                Đổi Nhân Vật Chính ({'{{user}}'}) Trong Save
              </h2>
              <p className="text-[11.5px] text-slate-400">
                Đổi trực tiếp bất cứ lúc nào, không cần tồn tại trong danh sách NPC cũ.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] text-slate-300 transition-colors hover:bg-white/[0.12] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Before -> After Summary Bar */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2 rounded-xl bg-[#0b1322]/90 px-3 py-2.5 text-xs ring-1 ring-inset ring-white/[0.07]">
          <span className="text-slate-400">Hiện tại:</span>
          <span className="font-semibold text-rose-200">
            {trimmedCurrent || 'Chưa đặt tên'}
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
          <span className="text-slate-400">Mới:</span>
          <span className="font-bold text-emerald-300">
            {trimmedNew || 'Nhập tên mới bên dưới'}
          </span>
          {previousNames.length > 0 && (
            <span className="ml-auto text-[10.5px] text-slate-500">
              Đã khóa tên cũ: {previousNames.join(', ')}
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {/* New Name */}
          <div>
            <label
              htmlFor="switch-mc-new-name"
              className="mb-1.5 block text-xs font-semibold text-slate-200"
            >
              Tên nhân vật chính mới <span className="text-rose-400">*</span>
            </label>
            <input
              id="switch-mc-new-name"
              type="text"
              autoFocus
              value={newName}
              onChange={(e) => {
                setNewName(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Ví dụ: Wavy"
              className="w-full rounded-xl bg-[#0b1322] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.10] focus:outline-none focus:ring-2 focus:ring-amber-400/60"
            />
          </div>

          {/* Role & Pronoun */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="sm:col-span-2">
              <label
                htmlFor="switch-mc-new-role"
                className="mb-1.5 block text-xs font-semibold text-slate-200"
              >
                Vai trò / Danh hiệu mới
              </label>
              <input
                id="switch-mc-new-role"
                type="text"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                placeholder="Ví dụ: Rapper / Nhà sáng lập · Kiếm khách..."
                className="w-full rounded-xl bg-[#0b1322] px-3.5 py-2 text-xs sm:text-sm text-white placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.10] focus:outline-none focus:ring-2 focus:ring-sky-400/55"
              />
            </div>
            <div>
              <label
                htmlFor="switch-mc-new-pronoun"
                className="mb-1.5 block text-xs font-semibold text-slate-200"
              >
                Xưng hô
              </label>
              <input
                id="switch-mc-new-pronoun"
                type="text"
                value={newPronoun}
                onChange={(e) => setNewPronoun(e.target.value)}
                placeholder="anh / tôi / hắn..."
                className="w-full rounded-xl bg-[#0b1322] px-3 py-2 text-xs sm:text-sm text-white placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.10] focus:outline-none focus:ring-2 focus:ring-sky-400/55"
              />
            </div>
          </div>

          {/* New Appearance */}
          <div>
            <label
              htmlFor="switch-mc-new-appearance"
              className="mb-1.5 block text-xs font-semibold text-slate-200"
            >
              Mô tả ngoại hình mới
            </label>
            <textarea
              id="switch-mc-new-appearance"
              rows={3}
              value={newAppearance}
              onChange={(e) => setNewAppearance(e.target.value)}
              placeholder="Mô tả khuôn mặt, kiểu tóc, vóc dáng, phong cách ăn mặc đặc trưng của nhân vật chính mới..."
              className="w-full resize-y rounded-xl bg-[#0b1322] px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed text-white placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.10] focus:outline-none focus:ring-2 focus:ring-sky-400/55"
            />
          </div>

          {/* Auto-sync Checklist Info */}
          <div className="rounded-xl bg-sky-500/[0.08] px-3 py-2.5 text-[11.5px] leading-relaxed text-slate-300 ring-1 ring-inset ring-sky-400/20">
            <div className="mb-1 flex items-center gap-1.5 font-semibold text-sky-200">
              <RefreshCw className="h-3.5 w-3.5 shrink-0" />
              <span>Tự động đồng bộ toàn diện sau khi xác nhận:</span>
            </div>
            <ul className="space-y-0.5 pl-4 text-slate-300/90 list-disc">
              <li>
                Thay thế toàn bộ tên cũ
                {trimmedCurrent ? ` ("${trimmedCurrent}")` : ''} trong Điện thoại
                Showbiz / Flagship, dữ liệu MVU, Bộ nhớ dài hạn (Summary /
                Memory) và Quy tắc riêng.
              </li>
              <li>
                Khóa chỉ thị ưu tiên cao trong System Prompt để AI tuyệt đối
                không gọi nhầm tên cũ nữa.
              </li>
              <li>
                Lưu ngay vào Auto-Save{hasActiveSlot ? ' và Slot hiện tại' : ''}.
              </li>
            </ul>
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-rose-500/15 px-3 py-2 text-xs font-medium text-rose-200 ring-1 ring-inset ring-rose-400/35">
              {errorMsg}
            </div>
          )}

          {/* Footer Buttons */}
          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[38px] items-center justify-center rounded-xl bg-white/[0.06] px-4 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.10] transition-colors hover:bg-white/[0.12]"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={!trimmedNew}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 text-xs font-bold text-slate-950 shadow-sm transition-all hover:bg-amber-400 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Xác nhận đổi nhân vật chính</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
