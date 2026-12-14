import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ClipboardPaste,
  Loader2,
  Save,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import type {
  ArkState,
  ShowbizLabCategory,
  ShowbizProductTier,
} from '../types/ark';
import {
  DEFAULT_LAB_MAX_UNITS_CAP,
  LAB_CATEGORIES_ORDER,
  LAB_CATEGORY_META,
  PRODUCT_TIERS_ORDER,
  PRODUCT_TIER_META,
  computeProductFinancials,
  parseLabIdeaText,
  refineParsedLabItemsWithAi,
  type LabFootwearOption,
  type LabProductFormDraft,
  type ParsedLabProductCandidate,
  type SmartSplitParseResult,
} from '../utils/showbizLabParser';
import { formatUsd } from '../utils/showbizEconomy';

interface ShowbizLabSmartSplitModalProps {
  open: boolean;
  state: ArkState;
  mode: 'venture_commit' | 'new_bst_draft';
  ventureName?: string;
  accountBalanceUsd?: number;
  remainingUnits?: number;
  maxUnitsCap?: number;
  hasMxhPublisher?: boolean;
  footwearOptions?: LabFootwearOption[];
  onClose: () => void;
  onSaveAll: (payload: {
    drafts: LabProductFormDraft[];
    dropConceptNote: string;
    detectedDropName?: string;
    autoExpandCaps: boolean;
    bridgeToStory: boolean;
    publishToMxh: boolean;
  }) => boolean;
  onSaveSingle?: (payload: {
    draft: LabProductFormDraft;
    dropConceptNote: string;
    autoExpandCaps: boolean;
    bridgeToStory: boolean;
    publishToMxh: boolean;
  }) => boolean;
  onShowBanner?: (text: string, type?: 'info' | 'err') => void;
}

export const ShowbizLabSmartSplitModal: React.FC<ShowbizLabSmartSplitModalProps> = React.memo(
  ({
    open,
    state,
    mode,
    ventureName,
    accountBalanceUsd,
    remainingUnits,
    maxUnitsCap = DEFAULT_LAB_MAX_UNITS_CAP,
    hasMxhPublisher = false,
    footwearOptions = [],
    onClose,
    onSaveAll,
    onSaveSingle,
    onShowBanner,
  }) => {
    const [rawText, setRawText] = useState('');
    const [result, setResult] = useState<SmartSplitParseResult | null>(null);
    const [refiningAi, setRefiningAi] = useState(false);
    const [autoExpandCaps, setAutoExpandCaps] = useState(true);
    const [bridgeToStory, setBridgeToStory] = useState(false);
    const [publishToMxh, setPublishToMxh] = useState(false);

    const selectedItems = useMemo(
      () => (result?.items || []).filter((c) => c.selected),
      [result],
    );

    const summary = useMemo(() => {
      const totalUnits = selectedItems.reduce(
        (s, c) => s + Math.max(0, Math.round(c.draft.batchQty || 0)),
        0,
      );
      const totalCapitalUsd = Number(
        selectedItems
          .reduce((s, c) => s + computeProductFinancials(c.draft).totalCapitalUsd, 0)
          .toFixed(2),
      );
      return { count: selectedItems.length, totalUnits, totalCapitalUsd };
    }, [selectedItems]);

    if (!open) return null;

    const handleLocalParse = () => {
      if (!rawText.trim()) {
        onShowBanner?.('Hãy dán đoạn ý tưởng sản phẩm trước khi tách.', 'err');
        return;
      }
      const parsed = parseLabIdeaText(rawText, {
        defaultMaxUnitsCap: maxUnitsCap,
        footwearOptions,
      });
      setResult(parsed);
      if (parsed.items.length > 0) {
        onShowBanner?.(
          `Đã tách tức thì ${parsed.items.length} sản phẩm. Bạn có thể kiểm tra, sửa nhanh rồi lưu vào Wavys LAB.`,
          'info',
        );
      } else {
        onShowBanner?.(
          parsed.warnings[0] || 'Chưa tách được sản phẩm nào từ đoạn văn bản.',
          'err',
        );
      }
    };

    const handleAiRefine = async () => {
      if (!rawText.trim() || refiningAi) return;
      const base =
        result ||
        parseLabIdeaText(rawText, {
          defaultMaxUnitsCap: maxUnitsCap,
          footwearOptions,
        });
      setRefiningAi(true);
      try {
        const refined = await refineParsedLabItemsWithAi(
          state,
          rawText,
          base,
          footwearOptions,
        );
        setResult(refined);
        onShowBanner?.(
          refined.source === 'ai'
            ? `AI đã tinh chỉnh ${refined.items.length} sản phẩm từ ý tưởng của bạn.`
            : 'Proxy AI chưa phản hồi — đang giữ kết quả tách cục bộ chuẩn.',
          refined.source === 'ai' ? 'info' : 'err',
        );
      } finally {
        setRefiningAi(false);
      }
    };

    const updateCandidate = (
      tempId: string,
      updater: (cur: ParsedLabProductCandidate) => ParsedLabProductCandidate,
    ) => {
      setResult((prev) =>
        prev
          ? {
              ...prev,
              items: prev.items.map((c) => (c.tempId === tempId ? updater(c) : c)),
            }
          : prev,
      );
    };

    const updateCandidateDraft = (
      tempId: string,
      patch: Partial<LabProductFormDraft>,
    ) => {
      updateCandidate(tempId, (cur) => ({
        ...cur,
        ...(typeof patch.unitPriceUsd === 'number' ? { priceEstimatedFromSet: false } : {}),
        draft: { ...cur.draft, ...patch },
      }));
    };

    const removeCandidate = (tempId: string) => {
      setResult((prev) =>
        prev ? { ...prev, items: prev.items.filter((c) => c.tempId !== tempId) } : prev,
      );
    };

    const handleCommitSingle = (cand: ParsedLabProductCandidate) => {
      if (!onSaveSingle) return;
      const ok = onSaveSingle({
        draft: cand.draft,
        dropConceptNote: result?.dropConceptNote || '',
        autoExpandCaps,
        bridgeToStory,
        publishToMxh,
      });
      if (ok) {
        removeCandidate(cand.tempId);
      }
    };

    const handleCommitAll = () => {
      if (selectedItems.length === 0) {
        onShowBanner?.('Hãy chọn ít nhất 1 sản phẩm để lưu.', 'err');
        return;
      }
      const ok = onSaveAll({
        drafts: selectedItems.map((c) => c.draft),
        dropConceptNote: result?.dropConceptNote || '',
        detectedDropName: result?.detectedDropName,
        autoExpandCaps,
        bridgeToStory,
        publishToMxh,
      });
      if (ok) {
        setRawText('');
        setResult(null);
        onClose();
      }
    };

    const overBalance =
      mode === 'venture_commit' &&
      typeof accountBalanceUsd === 'number' &&
      summary.totalCapitalUsd > accountBalanceUsd + 0.01;
    const overUnitsWithoutExpand =
      mode === 'venture_commit' &&
      !autoExpandCaps &&
      typeof remainingUnits === 'number' &&
      summary.totalUnits > remainingUnits;

    return (
      <div className="fixed inset-0 z-[10040] flex items-center justify-center bg-black/80 p-2 sm:p-4">
        <div className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-sky-400/30 bg-[#09101f] shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0d1629] px-3.5 py-2.5">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-sky-100">
                <ClipboardPaste className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                <span className="truncate">
                  Dán ý tưởng & Tự chia sản phẩm{ventureName ? ` · ${ventureName}` : ''}
                </span>
              </div>
              <p className="text-[10.5px] text-slate-400">
                Dán outline dài (Sản phẩm 1:, 2., —, $, chất liệu, phối màu...) để tách thành danh sách mẫu.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng bộ tách ý tưởng"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.07] text-slate-200 hover:bg-white/[0.14]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
            {/* Raw text input area */}
            <div className="space-y-1.5">
              <textarea
                rows={result && result.items.length > 0 ? 4 : 7}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder={
                  'Dán ý tưởng BST vào đây...\nVD:\nBST Wabyss 01 — Cảm hứng biển đêm, phối đồng bộ với giày Wabyss 01.\nSản phẩm 1: Wabyss Storm Parka — Áo khoác / Parka (Limited)\n- Phom dáng: Oversized parka\n- Chất liệu: Nylon 3 lớp chống nước + lót lụa kỹ thuật\n- Phối màu: Đen Obsidian / Xám Bạc\n- Giá: $340 · SL: 200 sp\nSản phẩm 2: Abyss Signet Ring — Nhẫn (Limited)\n- Chất liệu: Bạc 925 phủ patina cổ\n- Kích thước/khắc: Size 7-10, khắc WABYSS-01 001-150\n- Giá: $185'
                }
                className="w-full rounded-xl bg-[#0e172a] px-2.5 py-2 text-[11.5px] leading-relaxed text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
              />
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleLocalParse}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-sky-500/26 px-3 text-[11px] font-bold text-sky-100 ring-1 ring-inset ring-sky-400/45 hover:bg-sky-500/36"
                  >
                    <Wand2 className="h-3.5 w-3.5 shrink-0" />
                    <span>Tự tách & tạo danh sách</span>
                  </button>
                  <button
                    type="button"
                    disabled={refiningAi || !rawText.trim()}
                    onClick={() => void handleAiRefine()}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-amber-500/18 px-2.5 text-[11px] font-semibold text-amber-200 ring-1 ring-inset ring-amber-400/35 hover:bg-amber-500/28 disabled:opacity-45"
                  >
                    {refiningAi ? (
                      <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>Tinh chỉnh bằng AI</span>
                  </button>
                </div>
                {rawText && (
                  <button
                    type="button"
                    onClick={() => {
                      setRawText('');
                      setResult(null);
                    }}
                    className="rounded-lg px-2 py-1 text-[10.5px] text-slate-400 hover:text-slate-200"
                  >
                    Xóa trắng
                  </button>
                )}
              </div>
            </div>

            {/* Warnings */}
            {result && result.warnings.length > 0 && (
              <div className="space-y-0.5 rounded-xl border border-amber-400/30 bg-amber-500/10 px-2.5 py-2 text-[10.5px] text-amber-100">
                {result.warnings.map((w, i) => (
                  <div key={i} className="flex items-start gap-1.5">
                    <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-amber-300" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Extracted Drop Concept Note */}
            {result && (result.dropConceptNote || result.items.length > 0) && (
              <div className="rounded-xl bg-[#0d1628] p-2 ring-1 ring-white/[0.07]">
                <label className="block">
                  <span className="mb-1 block text-[10px] font-bold text-slate-300">
                    Ghi chú BST / Bối cảnh chung (tự tách khỏi phần dẫn nhập)
                  </span>
                  <textarea
                    rows={2}
                    value={result.dropConceptNote}
                    onChange={(e) =>
                      setResult((prev) =>
                        prev ? { ...prev, dropConceptNote: e.target.value } : prev,
                      )
                    }
                    placeholder="Ghi chú ý tưởng chung của drop / gợi ý phối set..."
                    className="w-full resize-none rounded-lg bg-[#121c30] px-2 py-1.5 text-[10.5px] text-slate-200 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.07] focus:outline-none"
                  />
                </label>
              </div>
            )}

            {/* Parsed Candidates List */}
            {result && result.items.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-200">
                  <span>
                    Danh sách đã tách ({selectedItems.length}/{result.items.length} mẫu được chọn)
                  </span>
                  <span className="text-[10px] font-normal text-slate-400">
                    {result.source === 'ai' ? 'Đã tinh chỉnh AI' : 'Tách cục bộ tức thì'}
                  </span>
                </div>

                {result.items.map((cand, idx) => {
                  const d = cand.draft;
                  const fin = computeProductFinancials(d);
                  const isJewelry = d.labCategory === 'jewelry';
                  return (
                    <div
                      key={cand.tempId}
                      className={`space-y-2 rounded-xl p-2.5 ring-1 transition ${
                        cand.selected
                          ? 'bg-[#101a2f] ring-sky-400/30'
                          : 'bg-[#0c1322] opacity-60 ring-white/[0.06]'
                      }`}
                    >
                      {/* Card Header */}
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={cand.selected}
                          onChange={(e) =>
                            updateCandidate(cand.tempId, (cur) => ({
                              ...cur,
                              selected: e.target.checked,
                            }))
                          }
                          className="h-3.5 w-3.5 shrink-0 rounded accent-sky-400"
                        />
                        <span className="text-[10px] font-bold text-slate-400">#{idx + 1}</span>
                        <input
                          type="text"
                          value={d.name}
                          onChange={(e) =>
                            updateCandidateDraft(cand.tempId, { name: e.target.value })
                          }
                          placeholder="Tên mẫu sản phẩm"
                          className="min-h-[30px] min-w-0 flex-1 rounded-lg bg-[#142038] px-2 text-[11.5px] font-bold text-slate-100 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-sky-400/50"
                        />
                        {onSaveSingle && (
                          <button
                            type="button"
                            onClick={() => handleCommitSingle(cand)}
                            className="inline-flex min-h-[28px] shrink-0 items-center gap-1 rounded-lg bg-emerald-500/20 px-2 text-[10px] font-bold text-emerald-200 ring-1 ring-emerald-400/35 hover:bg-emerald-500/30"
                          >
                            <Check className="h-3 w-3" />
                            <span>Lưu mẫu</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeCandidate(cand.tempId)}
                          aria-label="Xóa mẫu khỏi danh sách tách"
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/[0.05] text-slate-400 hover:bg-rose-500/20 hover:text-rose-200"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>

                      {/* Category & Tier selectors */}
                      <div className="grid grid-cols-2 gap-1.5">
                        <select
                          value={d.labCategory}
                          onChange={(e) => {
                            const nextCat = e.target.value as ShowbizLabCategory;
                            updateCandidateDraft(cand.tempId, {
                              labCategory: nextCat,
                              ...(nextCat === 'jewelry'
                                ? {
                                    silhouetteFit: '',
                                    structureOrLinkedPair: '',
                                    linkedFootwearId: '',
                                    linkedFootwearName: '',
                                  }
                                : nextCat === 'footwear'
                                  ? {
                                      sizeOrEngraving: '',
                                      linkedFootwearId: '',
                                      linkedFootwearName: '',
                                    }
                                  : { sizeOrEngraving: '' }),
                            });
                          }}
                          className="min-h-[30px] rounded-lg bg-[#142038] px-2 text-[10.5px] font-semibold text-sky-200 ring-1 ring-inset ring-white/[0.08] focus:outline-none"
                        >
                          {LAB_CATEGORIES_ORDER.map((cat) => (
                            <option key={cat} value={cat}>
                              {LAB_CATEGORY_META[cat].label} ({LAB_CATEGORY_META[cat].viLabel})
                            </option>
                          ))}
                        </select>
                        <select
                          value={d.tier}
                          onChange={(e) =>
                            updateCandidateDraft(cand.tempId, {
                              tier: e.target.value as ShowbizProductTier,
                            })
                          }
                          className="min-h-[30px] rounded-lg bg-[#142038] px-2 text-[10.5px] font-semibold text-amber-200 ring-1 ring-inset ring-white/[0.08] focus:outline-none"
                        >
                          {PRODUCT_TIERS_ORDER.map((t) => (
                            <option key={t} value={t}>
                              {PRODUCT_TIER_META[t].label}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Category-specific fields */}
                      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        <input
                          type="text"
                          value={d.itemTypeLabel}
                          onChange={(e) =>
                            updateCandidateDraft(cand.tempId, { itemTypeLabel: e.target.value })
                          }
                          placeholder={
                            isJewelry
                              ? 'Loại trang sức (Nhẫn, Dây chuyền...)'
                              : d.labCategory === 'apparel'
                                ? 'Loại món (Parka, Áo thun, Quần...)'
                                : 'Loại giày (Sneaker, Boots...)'
                          }
                          className="min-h-[28px] rounded-lg bg-[#142038] px-2 text-[10.5px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.07] focus:outline-none"
                        />
                        {!isJewelry && (
                          <input
                            type="text"
                            value={d.silhouetteFit}
                            onChange={(e) =>
                              updateCandidateDraft(cand.tempId, {
                                silhouetteFit: e.target.value,
                              })
                            }
                            placeholder="Phom dáng (Oversized, Boxy crop...)"
                            className="min-h-[28px] rounded-lg bg-[#142038] px-2 text-[10.5px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.07] focus:outline-none"
                          />
                        )}
                        <input
                          type="text"
                          value={d.material}
                          onChange={(e) =>
                            updateCandidateDraft(cand.tempId, { material: e.target.value })
                          }
                          placeholder={
                            isJewelry
                              ? 'Chất liệu / hoàn thiện (Bạc 925, 18K, Rhodium...)'
                              : 'Chất liệu vải / bề mặt'
                          }
                          className="min-h-[28px] rounded-lg bg-[#142038] px-2 text-[10.5px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.07] focus:outline-none"
                        />
                        <input
                          type="text"
                          value={d.colorPattern}
                          onChange={(e) =>
                            updateCandidateDraft(cand.tempId, { colorPattern: e.target.value })
                          }
                          placeholder="Phối màu (hỗ trợ nhiều phối màu)"
                          className="min-h-[28px] rounded-lg bg-[#142038] px-2 text-[10.5px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.07] focus:outline-none"
                        />
                        <input
                          type="text"
                          value={isJewelry ? d.sizeOrEngraving : d.structureOrLinkedPair}
                          onChange={(e) =>
                            updateCandidateDraft(
                              cand.tempId,
                              isJewelry
                                ? { sizeOrEngraving: e.target.value }
                                : { structureOrLinkedPair: e.target.value },
                            )
                          }
                          placeholder={
                            isJewelry
                              ? 'Kích thước / chi tiết khắc (size, dài, khắc series)'
                              : 'Chi tiết cấu trúc & phối/giày liên kết'
                          }
                          className="min-h-[28px] rounded-lg bg-[#142038] px-2 text-[10.5px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.07] focus:outline-none sm:col-span-2"
                        />
                        {d.labCategory === 'apparel' && (
                          <select
                            value={d.linkedFootwearId || ''}
                            onChange={(e) => {
                              const pickedId = e.target.value;
                              const picked = footwearOptions.find((f) => f.id === pickedId);
                              updateCandidateDraft(cand.tempId, {
                                linkedFootwearId: picked?.id || '',
                                linkedFootwearName: picked?.name || '',
                              });
                            }}
                            className="min-h-[28px] rounded-lg bg-[#142038] px-2 text-[10.5px] font-semibold text-violet-200 ring-1 ring-inset ring-violet-400/25 focus:outline-none sm:col-span-2"
                          >
                            <option value="">
                              {footwearOptions.length > 0
                                ? '-- Liên kết giày Footwear trong BST / Wavys LAB (tùy chọn) --'
                                : '-- Chưa có mẫu giày Footwear nào để liên kết --'}
                            </option>
                            {footwearOptions.some((f) => f.isCurrentVenture) && (
                              <optgroup label="Giày trong BST hiện tại">
                                {footwearOptions
                                  .filter((f) => f.isCurrentVenture)
                                  .map((f) => (
                                    <option key={f.id} value={f.id}>
                                      {f.name}
                                      {f.colorPattern ? ` (${f.colorPattern})` : ''}
                                    </option>
                                  ))}
                              </optgroup>
                            )}
                            {footwearOptions.some((f) => !f.isCurrentVenture) && (
                              <optgroup label="Giày ở các BST khác (Wavys LAB)">
                                {footwearOptions
                                  .filter((f) => !f.isCurrentVenture)
                                  .map((f) => (
                                    <option key={f.id} value={f.id}>
                                      {f.name} · {f.ventureName}
                                    </option>
                                  ))}
                              </optgroup>
                            )}
                          </select>
                        )}
                      </div>

                      {/* Numbers grid */}
                      <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
                        <label className="flex flex-col rounded-lg bg-[#0c1425] px-2 py-1 ring-1 ring-white/[0.07]">
                          <span className="text-[8.5px] text-slate-400">Vốn SX ($)</span>
                          <input
                            type="number"
                            min={0}
                            value={d.unitCostUsd}
                            onChange={(e) =>
                              updateCandidateDraft(cand.tempId, {
                                unitCostUsd: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-full bg-transparent text-[11px] font-bold text-amber-200 tabular-nums focus:outline-none"
                          />
                        </label>
                        <label className="flex flex-col rounded-lg bg-[#0c1425] px-2 py-1 ring-1 ring-white/[0.07]">
                          <span className="text-[8.5px] text-slate-400">
                            Bán lẻ ($){cand.priceEstimatedFromSet ? ' *' : ''}
                          </span>
                          <input
                            type="number"
                            min={1}
                            value={d.unitPriceUsd}
                            onChange={(e) =>
                              updateCandidateDraft(cand.tempId, {
                                unitPriceUsd: Math.max(1, Number(e.target.value) || 0),
                              })
                            }
                            className="w-full bg-transparent text-[11px] font-bold text-emerald-300 tabular-nums focus:outline-none"
                          />
                        </label>
                        <label className="flex flex-col rounded-lg bg-[#0c1425] px-2 py-1 ring-1 ring-white/[0.07]">
                          <span className="text-[8.5px] text-slate-400">SL lô (sp)</span>
                          <input
                            type="number"
                            min={1}
                            value={d.batchQty}
                            onChange={(e) =>
                              updateCandidateDraft(cand.tempId, {
                                batchQty: Math.max(1, Math.round(Number(e.target.value) || 0)),
                              })
                            }
                            className="w-full bg-transparent text-[11px] font-bold text-sky-200 tabular-nums focus:outline-none"
                          />
                        </label>
                        <label className="flex flex-col rounded-lg bg-[#0c1425] px-2 py-1 ring-1 ring-white/[0.07]">
                          <span className="text-[8.5px] text-slate-400">MKT ($)</span>
                          <input
                            type="number"
                            min={0}
                            value={d.marketingCostUsd}
                            onChange={(e) =>
                              updateCandidateDraft(cand.tempId, {
                                marketingCostUsd: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-full bg-transparent text-[11px] font-bold text-slate-100 tabular-nums focus:outline-none"
                          />
                        </label>
                        <label className="col-span-2 flex flex-col rounded-lg bg-[#0c1425] px-2 py-1 ring-1 ring-white/[0.07] sm:col-span-1">
                          <span className="text-[8.5px] text-slate-400">Vận hành ($)</span>
                          <input
                            type="number"
                            min={0}
                            value={d.operatingCostPerCycleUsd}
                            onChange={(e) =>
                              updateCandidateDraft(cand.tempId, {
                                operatingCostPerCycleUsd: Math.max(
                                  0,
                                  Number(e.target.value) || 0,
                                ),
                              })
                            }
                            className="w-full bg-transparent text-[11px] font-bold text-slate-100 tabular-nums focus:outline-none"
                          />
                        </label>
                      </div>

                      {/* Real-time read-only strip */}
                      <div className="flex flex-wrap items-center justify-between gap-1.5 text-[9.5px] tabular-nums text-slate-400">
                        <span
                          className={
                            fin.grossMarginPct < 40 ? 'text-amber-300' : 'text-emerald-300'
                          }
                        >
                          Biên lãi: <strong>{fin.grossMarginPct}%</strong>
                          {(d.marketingCostUsd > 0 || d.operatingCostPerCycleUsd > 0) &&
                            ` (ròng ${fin.netMarginPct}%)`}
                        </span>
                        {cand.priceEstimatedFromSet && (
                          <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[9px] text-amber-200">
                            Ước lượng từ giá set
                          </span>
                        )}
                        <span className="text-slate-200">
                          Tổng vốn SX: <strong>{formatUsd(fin.totalCapitalUsd)}</strong>
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sticky Footer */}
          {result && result.items.length > 0 && (
            <div className="space-y-2 border-t border-white/[0.08] bg-[#0d1629] px-3 py-2.5">
              <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10.5px] tabular-nums">
                <span className="text-slate-300">
                  Chọn <strong>{summary.count}</strong> mẫu ·{' '}
                  <strong className="text-sky-200">
                    {summary.totalUnits.toLocaleString('en-US')} sp
                  </strong>
                </span>
                <span className={overBalance ? 'font-bold text-rose-300' : 'text-amber-200'}>
                  Tổng vốn SX: <strong>{formatUsd(summary.totalCapitalUsd)}</strong>
                  {mode === 'venture_commit' && typeof accountBalanceUsd === 'number' && (
                    <span className="text-slate-400">
                      {' '}
                      / TK {formatUsd(accountBalanceUsd, { compact: true })}
                    </span>
                  )}
                </span>
              </div>

              {mode === 'venture_commit' && (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-300">
                  <label className="inline-flex cursor-pointer items-center gap-1">
                    <input
                      type="checkbox"
                      checked={autoExpandCaps}
                      onChange={(e) => setAutoExpandCaps(e.target.checked)}
                      className="h-3.5 w-3.5 rounded accent-sky-400"
                    />
                    <span>Tự mở rộng trần mẫu/sp nếu cần</span>
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1">
                    <input
                      type="checkbox"
                      checked={bridgeToStory}
                      onChange={(e) => setBridgeToStory(e.target.checked)}
                      className="h-3.5 w-3.5 rounded accent-emerald-400"
                    />
                    <span>Đưa vào truyện</span>
                  </label>
                  {hasMxhPublisher && (
                    <label className="inline-flex cursor-pointer items-center gap-1">
                      <input
                        type="checkbox"
                        checked={publishToMxh}
                        onChange={(e) => setPublishToMxh(e.target.checked)}
                        className="h-3.5 w-3.5 rounded accent-sky-400"
                      />
                      <span>Đăng MXH</span>
                    </label>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2 pb-[var(--safe-b)]">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[40px] rounded-xl bg-white/[0.05] px-3.5 text-xs font-semibold text-slate-300 hover:text-slate-100"
                >
                  Đóng
                </button>
                <button
                  type="button"
                  disabled={summary.count === 0 || overBalance || overUnitsWithoutExpand}
                  onClick={handleCommitAll}
                  className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-500/28 px-4 text-xs font-bold text-emerald-50 ring-1 ring-emerald-400/50 hover:bg-emerald-500/38 disabled:cursor-not-allowed disabled:opacity-45 sm:flex-none"
                >
                  <Save className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">
                    {mode === 'venture_commit'
                      ? `Lưu tất cả vào Wavys LAB (${summary.count})`
                      : `Đưa ${summary.count} mẫu vào form BST`}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  },
);
ShowbizLabSmartSplitModal.displayName = 'ShowbizLabSmartSplitModal';
