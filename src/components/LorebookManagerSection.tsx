import { useMemo, useRef, useState } from 'react';
import {
  BookMarked,
  Check,
  Download,
  Edit3,
  Pin,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { WorldLorebookEntry } from '../types/ark';
import {
  downloadSillyTavernLorebookJson,
  formatKeywordsInput,
  parseKeywordsInput,
  parseSillyTavernLorebookJson,
} from '../utils/lorebook';

interface LorebookManagerSectionProps {
  entries: WorldLorebookEntry[];
  onChange: (nextEntries: WorldLorebookEntry[]) => void;
  worldName?: string;
  embedded?: boolean;
  onNotify?: (msg: string, type?: 'info' | 'err') => void;
}

export function LorebookManagerSection({
  entries,
  onChange,
  worldName,
  embedded = false,
  onNotify,
}: LorebookManagerSectionProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nameDraft, setNameDraft] = useState('');
  const [keywordsDraft, setKeywordsDraft] = useState('');
  const [secondaryKeywordsDraft, setSecondaryKeywordsDraft] = useState('');
  const [contentDraft, setContentDraft] = useState('');
  const [enabledDraft, setEnabledDraft] = useState(true);
  const [constantDraft, setConstantDraft] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    text: string;
    isErr?: boolean;
  } | null>(null);

  const safeEntries = Array.isArray(entries) ? entries : [];

  const stats = useMemo(() => {
    let enabledCount = 0;
    let constantCount = 0;
    for (const e of safeEntries) {
      if (e.enabled) enabledCount += 1;
      if (e.enabled && e.constant) constantCount += 1;
    }
    return {
      total: safeEntries.length,
      enabled: enabledCount,
      constant: constantCount,
    };
  }, [safeEntries]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return safeEntries;
    return safeEntries.filter((entry) => {
      if (entry.name.toLowerCase().includes(q)) return true;
      if (entry.content.toLowerCase().includes(q)) return true;
      return (entry.keywords || []).some((k) => k.toLowerCase().includes(q));
    });
  }, [safeEntries, searchQuery]);

  const emitNotice = (text: string, isErr = false) => {
    setNotice({ text, isErr });
    onNotify?.(text, isErr ? 'err' : 'info');
  };

  const resetDraft = () => {
    setEditingId(null);
    setNameDraft('');
    setKeywordsDraft('');
    setSecondaryKeywordsDraft('');
    setContentDraft('');
    setEnabledDraft(true);
    setConstantDraft(false);
  };

  const openCreateComposer = () => {
    resetDraft();
    setComposerOpen(true);
  };

  const openEditComposer = (entry: WorldLorebookEntry) => {
    setEditingId(entry.id);
    setNameDraft(entry.name || '');
    setKeywordsDraft(formatKeywordsInput(entry.keywords || []));
    setSecondaryKeywordsDraft(
      formatKeywordsInput(entry.secondaryKeywords || []),
    );
    setContentDraft(entry.content || '');
    setEnabledDraft(entry.enabled);
    setConstantDraft(entry.constant);
    setComposerOpen(true);
  };

  const handleSaveEntry = () => {
    const cleanContent = contentDraft.trim();
    const parsedKeys = parseKeywordsInput(keywordsDraft);
    const parsedSecondaryKeys = parseKeywordsInput(secondaryKeywordsDraft);
    const cleanName =
      nameDraft.trim() ||
      parsedKeys[0] ||
      parsedSecondaryKeys[0] ||
      `Mục Lorebook #${safeEntries.length + 1}`;

    if (!cleanContent) {
      emitNotice('Vui lòng nhập nội dung mô tả cho mục Lorebook.', true);
      return;
    }
    if (!constantDraft && parsedKeys.length === 0 && parsedSecondaryKeys.length === 0) {
      emitNotice(
        'Hãy nhập ít nhất 1 từ khóa kích hoạt (hoặc bật "Luôn kích hoạt").',
        true,
      );
      return;
    }

    const now = Date.now();
    if (editingId) {
      const updated = safeEntries.map((item) =>
        item.id === editingId
          ? {
              ...item,
              name: cleanName,
              keywords: parsedKeys,
              ...(parsedSecondaryKeys.length > 0
                ? { secondaryKeywords: parsedSecondaryKeys }
                : { secondaryKeywords: undefined }),
              content: cleanContent,
              enabled: enabledDraft,
              constant: constantDraft,
              updatedAt: now,
            }
          : item,
      );
      onChange(updated);
      emitNotice(`Đã cập nhật mục "${cleanName}".`);
    } else {
      const created: WorldLorebookEntry = {
        id: `lb_${now}_${Math.random().toString(36).slice(2, 6)}`,
        name: cleanName,
        keywords: parsedKeys,
        content: cleanContent,
        enabled: enabledDraft,
        constant: constantDraft,
        updatedAt: now,
      };
      onChange([created, ...safeEntries]);
      emitNotice(`Đã thêm mục "${cleanName}" vào Lorebook.`);
    }

    resetDraft();
    setComposerOpen(false);
  };

  const handleToggleEnabled = (id: string) => {
    onChange(
      safeEntries.map((item) =>
        item.id === id
          ? { ...item, enabled: !item.enabled, updatedAt: Date.now() }
          : item,
      ),
    );
  };

  const handleToggleConstant = (id: string) => {
    onChange(
      safeEntries.map((item) =>
        item.id === id
          ? { ...item, constant: !item.constant, updatedAt: Date.now() }
          : item,
      ),
    );
  };

  const handleDeleteEntry = (entry: WorldLorebookEntry) => {
    onChange(safeEntries.filter((item) => item.id !== entry.id));
    if (editingId === entry.id) {
      resetDraft();
      setComposerOpen(false);
    }
    if (expandedId === entry.id) {
      setExpandedId(null);
    }
    emitNotice(`Đã xóa mục "${entry.name}".`);
  };

  const handleImportJsonFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const rawText = await file.text();
      const parsed = parseSillyTavernLorebookJson(rawText);
      if (!parsed.ok) {
        emitNotice(
          parsed.error || 'Không thể đọc file Lorebook JSON này.',
          true,
        );
        return;
      }

      // Merge cleanly: avoid exact duplicates by normalized name + content
      const existingFingerprints = new Set(
        safeEntries.map(
          (item) =>
            `${item.name.trim().toLowerCase()}::${item.content.trim().toLowerCase()}`,
        ),
      );
      const uniqueNew = parsed.entries.filter((item) => {
        const fp = `${item.name.trim().toLowerCase()}::${item.content.trim().toLowerCase()}`;
        if (existingFingerprints.has(fp)) return false;
        existingFingerprints.add(fp);
        return true;
      });

      if (uniqueNew.length === 0) {
        emitNotice(
          `Toàn bộ ${parsed.entries.length} mục trong file đã tồn tại trong Lorebook hiện tại.`,
        );
        return;
      }

      onChange([...safeEntries, ...uniqueNew]);
      const sourceLabel = parsed.bookName ? ` "${parsed.bookName}"` : '';
      emitNotice(
        `Đã nhập ${uniqueNew.length} mục từ SillyTavern Lorebook${sourceLabel}${
          parsed.skippedCount > 0
            ? ` (bỏ qua ${parsed.skippedCount} mục trống)`
            : ''
        }.`,
      );
    } catch {
      emitNotice('Đọc file JSON thất bại. Vui lòng thử lại.', true);
    }
  };

  const handleExportJson = () => {
    if (safeEntries.length === 0) {
      emitNotice('Chưa có mục Lorebook nào để xuất.', true);
      return;
    }
    downloadSillyTavernLorebookJson(safeEntries, worldName);
    emitNotice(
      `Đã xuất ${safeEntries.length} mục Lorebook (chuẩn SillyTavern .json).`,
    );
  };

  const wrapperClass = embedded
    ? 'space-y-3'
    : 'rounded-2xl bg-[#162032]/88 p-4 sm:p-5 ring-1 ring-white/[0.08] shadow-[0_12px_32px_-16px_rgba(2,8,23,0.68)] backdrop-blur-md space-y-3.5';

  return (
    <div className={wrapperClass}>
      {/* Header & Actions */}
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="min-w-0">
          {!embedded && (
            <div className="flex items-center gap-2">
              <BookMarked className="h-4 w-4 shrink-0 text-sky-300" />
              <h2 className="text-base font-bold tracking-tight text-slate-50">
                Lorebook · Từ điển Thế giới
              </h2>
            </div>
          )}
          <p className={`${embedded ? '' : 'mt-0.5'} text-xs text-slate-400`}>
            Tự động quét 3 trang gần nhất &amp; câu nhập hiện tại để chèn đúng
            mục khớp từ khóa. Tương thích trực tiếp JSON SillyTavern.
          </p>
          <div className="mt-1 text-[11px] text-slate-400 tabular-nums">
            <span className="font-medium text-slate-200">
              {stats.total} mục
            </span>
            <span className="mx-1.5" aria-hidden="true">
              ·
            </span>
            <span className="text-emerald-300">{stats.enabled} đang bật</span>
            {stats.constant > 0 ? (
              <>
                <span className="mx-1.5" aria-hidden="true">
                  ·
                </span>
                <span className="text-amber-300">
                  {stats.constant} luôn kích hoạt
                </span>
              </>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={(e) => void handleImportJsonFile(e)}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-white/[0.06] px-3 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.09] transition-colors hover:bg-white/[0.11] hover:text-white whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5 text-sky-300" />
            <span>Nhập Lorebook (.json)</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            disabled={safeEntries.length === 0}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-white/[0.06] px-3 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.09] transition-colors hover:bg-white/[0.11] hover:text-white disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5 text-emerald-300" />
            <span>Xuất Lorebook (.json)</span>
          </button>
          <button
            type="button"
            onClick={openCreateComposer}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-sky-500/18 px-3 text-xs font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/35 transition-colors hover:bg-sky-500/28 whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5 text-sky-300" />
            <span>Thêm mục</span>
          </button>
        </div>
      </div>

      {/* Inline Feedback Notice */}
      {notice && (
        <div
          className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs ring-1 ring-inset ${
            notice.isErr
              ? 'bg-rose-500/12 text-rose-200 ring-rose-400/30'
              : 'bg-emerald-500/12 text-emerald-200 ring-emerald-400/30'
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Đóng thông báo"
            className="rounded-lg p-1 opacity-75 hover:bg-white/[0.08] hover:opacity-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Add / Edit Form */}
      {composerOpen && (
        <div className="space-y-3 rounded-2xl border border-sky-400/25 bg-[#0d1627]/95 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-sky-100">
              {editingId ? 'Chỉnh sửa mục Lorebook' : 'Tạo mục Lorebook mới'}
            </span>
            <button
              type="button"
              onClick={() => {
                resetDraft();
                setComposerOpen(false);
              }}
              aria-label="Đóng biểu mẫu Lorebook"
              className="rounded-lg p-1 text-slate-400 hover:bg-white/[0.08] hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Tên mục
              </label>
              <input
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                placeholder="VD: Thanh Vân Tông, Luật Huyết Khế..."
                className="min-h-[38px] w-full rounded-xl border border-white/[0.09] bg-[#0a1120] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Từ khóa kích hoạt{' '}
                <span className="font-normal text-slate-400">
                  (ngăn cách bởi dấu phẩy)
                </span>
              </label>
              <input
                type="text"
                value={keywordsDraft}
                onChange={(e) => setKeywordsDraft(e.target.value)}
                placeholder={
                  constantDraft
                    ? 'Không bắt buộc khi đang bật Luôn kích hoạt'
                    : 'VD: Thanh Vân, Tông chủ, Lôi Kiếm'
                }
                className="min-h-[38px] w-full rounded-xl border border-white/[0.09] bg-[#0a1120] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
              />
            </div>
          </div>

          {secondaryKeywordsDraft.trim().length > 0 && (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Từ khóa phụ (Card){' '}
                <span className="font-normal text-slate-400">
                  (ngăn cách bởi dấu phẩy)
                </span>
              </label>
              <input
                type="text"
                value={secondaryKeywordsDraft}
                onChange={(e) => setSecondaryKeywordsDraft(e.target.value)}
                placeholder="Từ khóa phụ từ Character Card..."
                className="min-h-[38px] w-full rounded-xl border border-white/[0.09] bg-[#0a1120] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Nội dung mô tả (chèn vào System Prompt khi kích hoạt)
            </label>
            <textarea
              rows={4}
              value={contentDraft}
              onChange={(e) => setContentDraft(e.target.value)}
              placeholder="Mô tả địa danh, môn phái, quy tắc, lịch sử, bí mật hoặc vật phẩm mà AI cần bám sát khi từ khóa xuất hiện..."
              className="w-full rounded-xl border border-white/[0.09] bg-[#0a1120] px-3 py-2 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex min-h-[36px] cursor-pointer items-center gap-2 text-xs text-slate-200">
                <input
                  type="checkbox"
                  checked={enabledDraft}
                  onChange={(e) => setEnabledDraft(e.target.checked)}
                  className="h-4 w-4 rounded border-white/20 bg-[#0a1120] accent-emerald-400"
                />
                <span>Bật mục này</span>
              </label>

              <label className="flex min-h-[36px] cursor-pointer items-center gap-2 text-xs text-slate-200">
                <input
                  type="checkbox"
                  checked={constantDraft}
                  onChange={(e) => setConstantDraft(e.target.checked)}
                  className="h-4 w-4 rounded border-white/20 bg-[#0a1120] accent-amber-400"
                />
                <span>Luôn kích hoạt (mọi lượt)</span>
              </label>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  resetDraft();
                  setComposerOpen(false);
                }}
                className="min-h-[36px] rounded-xl bg-white/[0.06] px-3 text-xs font-medium text-slate-300 ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.11]"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleSaveEntry}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-gradient-to-b from-sky-500 to-blue-600 px-3.5 text-xs font-semibold text-white hover:from-sky-400 hover:to-blue-500"
              >
                <Check className="h-3.5 w-3.5" />
                <span>{editingId ? 'Cập nhật' : 'Lưu mục'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search bar when list grows */}
      {safeEntries.length >= 4 && (
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo tên mục, từ khóa hoặc nội dung..."
            className="min-h-[38px] w-full rounded-xl border border-white/[0.08] bg-[#0e1625]/85 pl-9 pr-8 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Entries List */}
      {safeEntries.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/[0.10] bg-[#0e1625]/55 px-4 py-5 text-center text-xs text-slate-400">
          Chưa có mục Lorebook nào cho thế giới này. Bấm{' '}
          <span className="font-semibold text-slate-200">Thêm mục</span> hoặc{' '}
          <span className="font-semibold text-slate-200">
            Nhập Lorebook (.json)
          </span>{' '}
          từ SillyTavern để bắt đầu.
        </div>
      ) : filteredEntries.length === 0 ? (
        <div className="rounded-xl border border-white/[0.07] bg-[#0e1625]/55 px-4 py-4 text-center text-xs text-slate-400">
          Không có mục Lorebook nào khớp với &ldquo;{searchQuery}&rdquo;.
        </div>
      ) : (
        <div className="divide-y divide-white/[0.07] overflow-hidden rounded-xl border border-white/[0.08] bg-[#0e1625]/70">
          {filteredEntries.map((entry) => {
            const isExpanded = expandedId === entry.id;
            const keywordsLabel = formatKeywordsInput(entry.keywords || []);
            return (
              <div
                key={entry.id}
                className={`px-3.5 py-3 transition-colors ${
                  entry.enabled ? '' : 'opacity-55'
                }`}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedId(isExpanded ? null : entry.id)
                    }
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="text-xs font-semibold text-slate-100">
                        {entry.name}
                      </span>
                      <span
                        className={`text-[11px] font-medium ${
                          !entry.enabled
                            ? 'text-slate-500'
                            : entry.constant
                              ? 'text-amber-300'
                              : 'text-sky-300'
                        }`}
                      >
                        {!entry.enabled
                          ? 'Đang tắt'
                          : entry.constant
                            ? 'Luôn kích hoạt'
                            : 'Theo từ khóa'}
                      </span>
                    </div>

                    {keywordsLabel ? (
                      <div className="mt-0.5 truncate text-[11px] text-slate-400">
                        Từ khóa:{' '}
                        <span className="text-slate-300">{keywordsLabel}</span>
                      </div>
                    ) : !entry.constant ? (
                      <div className="mt-0.5 text-[11px] text-amber-300/80">
                        Chưa đặt từ khóa kích hoạt
                      </div>
                    ) : null}

                    {Array.isArray(entry.secondaryKeywords) &&
                      entry.secondaryKeywords.length > 0 && (
                        <div className="mt-0.5 truncate text-[11px] text-slate-400">
                          Từ khóa phụ:{' '}
                          <span className="text-sky-200/80">
                            {formatKeywordsInput(entry.secondaryKeywords)}
                          </span>
                          {entry.selective && (
                            <span className="ml-1.5 text-amber-300/85">
                              (Lọc kết hợp)
                            </span>
                          )}
                        </div>
                      )}

                    <p
                      className={`mt-1 text-xs leading-relaxed text-slate-300/90 ${
                        isExpanded ? 'whitespace-pre-wrap' : 'line-clamp-2'
                      }`}
                    >
                      {entry.content}
                    </p>
                  </button>

                  {/* Row Controls */}
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleToggleEnabled(entry.id)}
                      role="switch"
                      aria-checked={entry.enabled}
                      title={entry.enabled ? 'Đang bật — bấm để tắt' : 'Đang tắt — bấm để bật'}
                      className={`inline-flex min-h-[32px] items-center rounded-lg px-2 text-[11px] font-semibold ring-1 ring-inset transition-colors ${
                        entry.enabled
                          ? 'bg-emerald-500/15 text-emerald-200 ring-emerald-400/35 hover:bg-emerald-500/25'
                          : 'bg-white/[0.05] text-slate-400 ring-white/[0.08] hover:bg-white/[0.10] hover:text-slate-200'
                      }`}
                    >
                      {entry.enabled ? 'Bật' : 'Tắt'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleConstant(entry.id)}
                      title={
                        entry.constant
                          ? 'Đang đặt Luôn kích hoạt — bấm để chuyển sang Theo từ khóa'
                          : 'Bấm để đặt Luôn kích hoạt'
                      }
                      aria-label="Bật tắt luôn kích hoạt"
                      className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                        entry.constant
                          ? 'bg-amber-500/18 text-amber-300 ring-1 ring-inset ring-amber-400/35'
                          : 'text-slate-400 hover:bg-white/[0.08] hover:text-slate-200'
                      }`}
                    >
                      <Pin className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditComposer(entry)}
                      title="Sửa mục Lorebook"
                      aria-label={`Sửa ${entry.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/[0.08] hover:text-white"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteEntry(entry)}
                      title="Xóa mục Lorebook"
                      aria-label={`Xóa ${entry.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-500/15 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
