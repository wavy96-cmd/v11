import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ClipboardCheck,
  ClipboardPaste,
  Lightbulb,
  Loader2,
  Lock,
  Plus,
  Rocket,
  RotateCcw,
  Save,
  ShieldAlert,
  Sparkles,
  Store,
  Wand2,
  X,
} from 'lucide-react';
import type {
  ArkState,
  ShowbizBusinessVenture,
  ShowbizLabCategory,
  ShowbizPhoneState,
  ShowbizProductTier,
  ShowbizVentureProductItem,
} from '../types/ark';
import {
  DEFAULT_FASHION_MAX_UNITS_CAP,
  QUICK_FASHION_FILTER_GROUPS,
  SHOWBIZ_QUICK_FASHION_PRESETS,
  evaluateLabProductDesign,
  getVentureCapacityInfo,
  refineLabAppraisalWithAi,
  type ExpertEvaluationResult,
  type QuickFashionPreset,
} from '../utils/showbizFashionStudio';
import { SHOWBIZ_FASHION_LINE_LABELS, formatUsd } from '../utils/showbizEconomy';
import {
  LAB_CATEGORIES_ORDER,
  LAB_CATEGORY_META,
  PRODUCT_TIERS_ORDER,
  PRODUCT_TIER_META,
  buildVentureProductItemFromLabDraft,
  collectAvailableLabFootwearOptions,
  computeItemTotalCapitalUsd,
  computeProductFinancials,
  createCleanLabDraft,
  createLabDraftFromItem,
  inferLabCategoryFromItem,
  type LabProductFormDraft,
} from '../utils/showbizLabParser';
import { compressMusicCoverBundle } from '../utils/showbizMediaEngine';
import {
  REAL_FASHION_HOUSES,
  makeMcOwnHouseId,
} from '../utils/showbizWardrobeShop';
import { ShowbizLabSmartSplitModal } from './ShowbizLabSmartSplitModal';

export type VentureStudioTab = 'quick' | 'custom';

interface ShowbizVentureFashionStudioProps {
  state: ArkState;
  phone: ShowbizPhoneState;
  venture: ShowbizBusinessVenture;
  allVentures?: ShowbizBusinessVenture[];
  mcName: string;
  companyName: string;
  accountBalanceUsd: number;
  storyDateLabel: string;
  initialTab: VentureStudioTab;
  editingItem?: ShowbizVentureProductItem | null;
  hasMxhPublisher: boolean;
  onChangeCoverImage: () => void;
  onClearEditingItem?: () => void;
  onClose: () => void;
  onCommitItem: (params: {
    item: ShowbizVentureProductItem;
    bridgeToStory: boolean;
    publishToMxh: boolean;
    overrideMaxTotalUnitsCap?: number;
    autoExpandSlots?: boolean;
    dropConceptNote?: string;
  }) => boolean;
  onCommitBatchItems?: (params: {
    items: ShowbizVentureProductItem[];
    bridgeToStory: boolean;
    publishToMxh: boolean;
    overrideMaxTotalUnitsCap?: number;
    autoExpandSlots?: boolean;
    dropConceptNote?: string;
  }) => boolean;
  onUpdateExistingItem?: (params: {
    itemId: string;
    item: ShowbizVentureProductItem;
    overrideMaxTotalUnitsCap?: number;
    bridgeToStory?: boolean;
    publishToMxh?: boolean;
  }) => boolean;
  onOpenFlagshipShop?: (houseId: string) => void;
  onShowBanner?: (text: string, type?: 'info' | 'err') => void;
}

const GRADE_STYLE: Record<'S' | 'A' | 'B' | 'C' | 'D', string> = {
  S: 'bg-emerald-500/25 text-emerald-200 ring-emerald-400/50',
  A: 'bg-sky-500/22 text-sky-200 ring-sky-400/45',
  B: 'bg-indigo-500/22 text-indigo-200 ring-indigo-400/40',
  C: 'bg-amber-500/22 text-amber-200 ring-amber-400/45',
  D: 'bg-rose-500/22 text-rose-200 ring-rose-400/45',
};

function resolveInitialCategory(venture: ShowbizBusinessVenture): ShowbizLabCategory {
  if (venture.fashionLine === 'shoes') return 'footwear';
  if (venture.fashionLine === 'accessories') return 'jewelry';
  if (venture.fashionLine === 'tops' || venture.fashionLine === 'bottoms_set') return 'apparel';
  return 'footwear';
}

export const ShowbizVentureFashionStudio: React.FC<ShowbizVentureFashionStudioProps> = React.memo(
  ({
    state,
    phone,
    venture,
    allVentures,
    mcName,
    companyName,
    accountBalanceUsd,
    storyDateLabel,
    initialTab,
    editingItem = null,
    hasMxhPublisher,
    onChangeCoverImage,
    onClearEditingItem,
    onClose,
    onCommitItem,
    onCommitBatchItems,
    onUpdateExistingItem,
    onOpenFlagshipShop,
    onShowBanner,
  }) => {
    const capacity = useMemo(() => getVentureCapacityInfo(venture), [venture]);
    const footwearOptions = useMemo(
      () =>
        collectAvailableLabFootwearOptions({
          ventures: allVentures && allVentures.length > 0 ? allVentures : [venture],
          currentVentureId: venture.id,
          currentVentureName: venture.name,
        }),
      [allVentures, venture],
    );
    const [activeTab, setActiveTab] = useState<VentureStudioTab>(
      editingItem ? 'custom' : initialTab,
    );
    const ownHouseName = useMemo(
      () => (companyName?.trim() || 'Wavy Atelier').trim(),
      [companyName],
    );
    const ownHouseId = useMemo(
      () => makeMcOwnHouseId(ownHouseName),
      [ownHouseName],
    );
    const [selectedHouseId, setSelectedHouseId] = useState<string>(
      editingItem?.fashionHouseId || venture.fashionHouseId || ownHouseId,
    );
    const selectedHouseName = useMemo(() => {
      if (selectedHouseId === ownHouseId) return ownHouseName;
      if (
        venture.fashionHouseId &&
        selectedHouseId === venture.fashionHouseId &&
        venture.fashionHouseName
      ) {
        return venture.fashionHouseName;
      }
      const found = REAL_FASHION_HOUSES.find((h) => h.id === selectedHouseId);
      return found ? found.name : ownHouseName;
    }, [
      ownHouseId,
      ownHouseName,
      selectedHouseId,
      venture.fashionHouseId,
      venture.fashionHouseName,
    ]);

    // Tab 1: Quick fashion catalog states
    const [quickGroup, setQuickGroup] = useState<'all' | QuickFashionPreset['categoryGroup']>('all');
    const [quickQtyById, setQuickQtyById] = useState<Record<string, number>>({});
    const [quickBridgeToStory, setQuickBridgeToStory] = useState(false);

    // Tab 2: Wavys LAB 3-category direct-entry form + appraisal states
    const [customStep, setCustomStep] = useState<'edit' | 'review'>('edit');
    const [smartSplitOpen, setSmartSplitOpen] = useState(false);
    const [draft, setDraft] = useState<LabProductFormDraft>(() =>
      editingItem
        ? createLabDraftFromItem(editingItem, capacity.maxUnits || DEFAULT_FASHION_MAX_UNITS_CAP)
        : createCleanLabDraft(resolveInitialCategory(venture), {
            projectMaxUnitsCap: capacity.maxUnits || DEFAULT_FASHION_MAX_UNITS_CAP,
            remainingUnits: capacity.remainingUnits,
          }),
    );
    const [customBridgeToStory, setCustomBridgeToStory] = useState(false);
    const [customPublishToMxh, setCustomPublishToMxh] = useState(false);
    const [customReleaseStatus, setCustomReleaseStatus] = useState<'unreleased' | 'released'>(() =>
      editingItem && editingItem.releaseStatus === 'released' ? 'released' : 'unreleased',
    );
    const [evaluation, setEvaluation] = useState<ExpertEvaluationResult | null>(null);
    const [refiningAiAppraisal, setRefiningAiAppraisal] = useState(false);
    const customImgInputRef = useRef<HTMLInputElement | null>(null);

    // Sync form cleanly when switching editingItem externally
    useEffect(() => {
      if (editingItem) {
        setActiveTab('custom');
        setDraft(
          createLabDraftFromItem(
            editingItem,
            capacity.maxUnits || DEFAULT_FASHION_MAX_UNITS_CAP,
          ),
        );
        setSelectedHouseId(editingItem.fashionHouseId || venture.fashionHouseId || ownHouseId);
        setCustomReleaseStatus(
          editingItem.releaseStatus === 'released' ? 'released' : 'unreleased',
        );
        setEvaluation(null);
        setCustomStep('edit');
        setCustomBridgeToStory(false);
      }
    }, [editingItem, capacity.maxUnits, venture.fashionHouseId, ownHouseId]);

    const filteredPresets = useMemo(() => {
      if (quickGroup === 'all') return SHOWBIZ_QUICK_FASHION_PRESETS;
      return SHOWBIZ_QUICK_FASHION_PRESETS.filter((p) => p.categoryGroup === quickGroup);
    }, [quickGroup]);

    const getPresetQty = (preset: QuickFashionPreset): number => {
      const override = quickQtyById[preset.id];
      if (typeof override === 'number' && Number.isFinite(override) && override >= 1) {
        return Math.round(override);
      }
      if (capacity.remainingUnits <= 0) return preset.defaultBatchQty;
      return Math.min(preset.defaultBatchQty, capacity.remainingUnits);
    };

    const handleQuickAdd = (preset: QuickFashionPreset) => {
      if (capacity.isHardCapped) {
        onShowBanner?.(
          `Dự án "${venture.name}" đã chạm giới hạn (${capacity.usedSlots}/${capacity.maxSlots} mẫu · ${capacity.usedUnits.toLocaleString('en-US')}/${capacity.maxUnits.toLocaleString('en-US')} sp).`,
          'err',
        );
        return;
      }
      const qty = getPresetQty(preset);
      if (qty > capacity.remainingUnits) {
        onShowBanner?.(
          `Số lượng ${qty.toLocaleString('en-US')} sp vượt giới hạn còn trống (${capacity.remainingUnits.toLocaleString('en-US')} sp) của dự án.`,
          'err',
        );
        return;
      }
      const prodCost = Number((preset.unitCostUsd * qty).toFixed(2));
      if (prodCost > accountBalanceUsd + 0.01) {
        onShowBanner?.(
          `Tài khoản ${venture.account === 'company' ? 'Công ty' : 'Cá nhân'} không đủ vốn SX (${formatUsd(prodCost)}).`,
          'err',
        );
        return;
      }

      const brandTag = mcName.trim() || 'Wavy';
      const existingNames = new Set((venture.items || []).map((x) => x.name.toLowerCase()));
      const baseName = `${brandTag} ${preset.name}`;
      const finalName = existingNames.has(baseName.toLowerCase())
        ? `${baseName} #${(venture.items?.length || 0) + 1}`
        : baseName;

      const inferredCat = inferLabCategoryFromItem({
        productType: preset.productType,
        subStyle: preset.subStyle,
        name: preset.name,
        material: preset.material,
      });

      const newItem: ShowbizVentureProductItem = {
        id: `vitem_q_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: finalName.slice(0, 90),
        productType: preset.productType,
        labCategory: inferredCat,
        tier: /limited|vip|100-piece|collector/i.test(preset.editionTag) ? 'limited' : 'gr',
        subStyle: preset.subStyle,
        itemTypeLabel: preset.silhouetteLabel,
        unitPriceUsd: preset.unitPriceUsd,
        unitCostUsd: preset.unitCostUsd,
        batchQty: qty,
        soldQty: 0,
        releaseStatus: 'unreleased',
        origin: 'quick_catalog',
        material: preset.material,
        colorPattern: preset.colorPattern,
        styleVibe: preset.styleVibe,
        conceptNote: preset.conceptNote,
        fashionHouseId: selectedHouseId,
        fashionHouseName: selectedHouseName,
        imageMeta: {
          objectType: `${SHOWBIZ_FASHION_LINE_LABELS[preset.productType]} (${preset.silhouetteLabel})`,
          colors: preset.colorPattern,
          styleOrMaterial: `${preset.material} · ${preset.styleVibe}`,
          keyDetails: preset.keyDetails,
          caption: preset.conceptNote,
        },
      };

      onCommitItem({
        item: newItem,
        bridgeToStory: quickBridgeToStory,
        publishToMxh: false,
      });
    };

    // Absolute clean reset when clicking "Tạo mẫu mới" or switching category
    const handleResetForNewSample = (targetCategory: ShowbizLabCategory) => {
      if (editingItem) onClearEditingItem?.();
      setDraft(
        createCleanLabDraft(targetCategory, {
          projectMaxUnitsCap:
            draft.projectMaxUnitsCap || capacity.maxUnits || DEFAULT_FASHION_MAX_UNITS_CAP,
          remainingUnits: capacity.remainingUnits,
        }),
      );
      setCustomReleaseStatus('unreleased');
      setEvaluation(null);
      setCustomStep('edit');
    };

    const handleSwitchCategory = (nextCat: ShowbizLabCategory) => {
      if (nextCat === draft.labCategory && !editingItem) return;
      handleResetForNewSample(nextCat);
    };

    const updateDraft = (patch: Partial<LabProductFormDraft>) => {
      setDraft((prev) => ({ ...prev, ...patch }));
      if (evaluation) setEvaluation(null);
    };

    const handlePickCustomImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      try {
        const bundle = await compressMusicCoverBundle(file);
        updateDraft({
          imageData: bundle.coverAvatarData || '',
          thumbData: bundle.coverThumbData || '',
        });
        onShowBanner?.('Đã gắn ảnh bản vẽ / mẫu sản phẩm.', 'info');
      } catch (err) {
        onShowBanner?.(err instanceof Error ? err.message : 'Không tải được ảnh mẫu.', 'err');
      }
    };

    const financials = useMemo(() => computeProductFinancials(draft), [draft]);
    const prevEditingCapital = editingItem ? computeItemTotalCapitalUsd(editingItem) : 0;
    const cashDeltaNeeded = editingItem
      ? Number((financials.totalCapitalUsd - prevEditingCapital).toFixed(2))
      : financials.totalCapitalUsd;

    const otherUsedUnits = Math.max(
      0,
      capacity.usedUnits - (editingItem ? Math.max(0, Math.round(editingItem.batchQty || 0)) : 0),
    );
    const effectiveMaxUnits = Math.max(
      otherUsedUnits,
      Math.round(draft.projectMaxUnitsCap || capacity.maxUnits || DEFAULT_FASHION_MAX_UNITS_CAP),
    );
    const effectiveRemainingUnits = Math.max(0, effectiveMaxUnits - otherUsedUnits);
    const afterUnits = otherUsedUnits + Math.max(0, Math.round(draft.batchQty || 0));
    const customExceedsCap =
      (!editingItem && capacity.isSlotsFull) || afterUnits > effectiveMaxUnits;
    const customExceedsBalance = cashDeltaNeeded > accountBalanceUsd + 0.01;

    const handleRequestAppraisal = () => {
      if (!draft.name.trim()) {
        onShowBanner?.('Hãy nhập tên mẫu trước khi Thẩm định.', 'err');
        return;
      }
      const res = evaluateLabProductDesign({
        state,
        phone,
        venture,
        accountBalanceUsd,
        mcName,
        draft,
        editingItem,
      });
      setEvaluation(res);
      setCustomStep('review');
    };

    const handleAiDeepAppraisal = async () => {
      if (!draft.name.trim() || refiningAiAppraisal) return;
      const base =
        evaluation ||
        evaluateLabProductDesign({
          state,
          phone,
          venture,
          accountBalanceUsd,
          mcName,
          draft,
          editingItem,
        });
      setRefiningAiAppraisal(true);
      try {
        const refined = await refineLabAppraisalWithAi(
          {
            state,
            phone,
            venture,
            accountBalanceUsd,
            mcName,
            draft,
            editingItem,
          },
          base,
        );
        setEvaluation(refined);
        onShowBanner?.(
          refined.source === 'ai'
            ? `AI đã hoàn tất thẩm định chuyên sâu cho "${draft.name.trim()}".`
            : 'Proxy AI chưa phản hồi — đang giữ bản thẩm định cục bộ sát ngữ cảnh.',
          refined.source === 'ai' ? 'info' : 'err',
        );
      } finally {
        setRefiningAiAppraisal(false);
      }
    };

    const handleSaveLabItem = (
      mode: 'save_unreleased' | 'save_and_release' | 'save_edit' = 'save_unreleased',
    ) => {
      if (!draft.name.trim()) {
        onShowBanner?.('Hãy nhập tên mẫu sản phẩm.', 'err');
        return;
      }

      const targetReleaseStatus: 'unreleased' | 'released' =
        mode === 'save_unreleased'
          ? 'unreleased'
          : mode === 'save_and_release'
            ? 'released'
            : customReleaseStatus;

      const resolvedExpertReview = evaluation?.review || editingItem?.expertReview;
      const expandedMaxUnits = Math.max(effectiveMaxUnits, afterUnits);

      const builtItem = buildVentureProductItemFromLabDraft(draft, {
        id: editingItem?.id,
        soldQty: targetReleaseStatus === 'released' ? editingItem?.soldQty || 0 : 0,
        origin: editingItem?.origin || 'custom_design',
        releaseStatus: targetReleaseStatus,
        salesLocked: editingItem?.salesLocked,
        storyDateLabel:
          targetReleaseStatus === 'released'
            ? editingItem?.releasedStoryDate || storyDateLabel
            : undefined,
        fashionHouseId: selectedHouseId,
        fashionHouseName: selectedHouseName,
        ...(resolvedExpertReview ? { expertReview: resolvedExpertReview } : {}),
      });

      if (editingItem && onUpdateExistingItem) {
        const ok = onUpdateExistingItem({
          itemId: editingItem.id,
          item: builtItem,
          overrideMaxTotalUnitsCap: expandedMaxUnits,
          bridgeToStory: customBridgeToStory,
          publishToMxh: customPublishToMxh,
        });
        if (ok) {
          onClearEditingItem?.();
          setDraft(
            createCleanLabDraft(draft.labCategory, {
              projectMaxUnitsCap: expandedMaxUnits,
              remainingUnits: Math.max(0, expandedMaxUnits - afterUnits),
            }),
          );
          setCustomReleaseStatus('unreleased');
          setEvaluation(null);
          setCustomStep('edit');
        }
        return;
      }

      const ok = onCommitItem({
        item: builtItem,
        bridgeToStory: customBridgeToStory,
        publishToMxh: customPublishToMxh,
        overrideMaxTotalUnitsCap: expandedMaxUnits,
        autoExpandSlots: true,
      });
      if (ok) {
        setDraft(
          createCleanLabDraft(draft.labCategory, {
            projectMaxUnitsCap: expandedMaxUnits,
            remainingUnits: Math.max(0, expandedMaxUnits - afterUnits),
          }),
        );
        setCustomReleaseStatus('unreleased');
        setEvaluation(null);
        setCustomStep('edit');
      }
    };

    const handleSmartSplitSaveSingle = (payload: {
      draft: LabProductFormDraft;
      dropConceptNote: string;
      autoExpandCaps: boolean;
      bridgeToStory: boolean;
      publishToMxh: boolean;
    }): boolean => {
      const builtItem = buildVentureProductItemFromLabDraft(payload.draft, {
        origin: 'custom_design',
        releaseStatus: 'unreleased',
        soldQty: 0,
        fashionHouseId: selectedHouseId,
        fashionHouseName: selectedHouseName,
      });
      return onCommitItem({
        item: builtItem,
        bridgeToStory: payload.bridgeToStory,
        publishToMxh: payload.publishToMxh,
        overrideMaxTotalUnitsCap: Math.max(
          effectiveMaxUnits,
          capacity.usedUnits + builtItem.batchQty,
          payload.draft.projectMaxUnitsCap || DEFAULT_FASHION_MAX_UNITS_CAP,
        ),
        autoExpandSlots: true,
        dropConceptNote: payload.dropConceptNote,
      });
    };

    const handleSmartSplitSaveAll = (payload: {
      drafts: LabProductFormDraft[];
      dropConceptNote: string;
      autoExpandCaps: boolean;
      bridgeToStory: boolean;
      publishToMxh: boolean;
    }): boolean => {
      const builtItems = payload.drafts.map((d) =>
        buildVentureProductItemFromLabDraft(d, {
          origin: 'custom_design',
          releaseStatus: 'unreleased',
          soldQty: 0,
          fashionHouseId: selectedHouseId,
          fashionHouseName: selectedHouseName,
        }),
      );

      if (onCommitBatchItems) {
        return onCommitBatchItems({
          items: builtItems,
          bridgeToStory: payload.bridgeToStory,
          publishToMxh: payload.publishToMxh,
          overrideMaxTotalUnitsCap: effectiveMaxUnits,
          autoExpandSlots: payload.autoExpandCaps,
          dropConceptNote: payload.dropConceptNote,
        });
      }

      // Fallback single commit loop
      let allOk = true;
      for (const item of builtItems) {
        const ok = onCommitItem({
          item,
          bridgeToStory: payload.bridgeToStory,
          publishToMxh: payload.publishToMxh,
          overrideMaxTotalUnitsCap: effectiveMaxUnits,
          autoExpandSlots: payload.autoExpandCaps,
          dropConceptNote: payload.dropConceptNote,
        });
        if (!ok) {
          allOk = false;
          break;
        }
      }
      return allOk;
    };

    const isJewelry = draft.labCategory === 'jewelry';
    const isApparel = draft.labCategory === 'apparel';

    return (
      <div className="space-y-2.5 rounded-xl border border-sky-400/30 bg-[#09101f] p-2.5">
        <input
          ref={customImgInputRef}
          type="file"
          accept="image/*"
          onChange={handlePickCustomImage}
          className="hidden"
        />

        <ShowbizLabSmartSplitModal
          open={smartSplitOpen}
          state={state}
          mode="venture_commit"
          ventureName={venture.name}
          accountBalanceUsd={accountBalanceUsd}
          remainingUnits={effectiveRemainingUnits}
          maxUnitsCap={effectiveMaxUnits}
          hasMxhPublisher={hasMxhPublisher}
          footwearOptions={footwearOptions}
          onClose={() => setSmartSplitOpen(false)}
          onSaveAll={handleSmartSplitSaveAll}
          onSaveSingle={handleSmartSplitSaveSingle}
          onShowBanner={onShowBanner}
        />

        {/* Studio Top Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-sky-100">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span className="truncate">
                {editingItem
                  ? `Sửa mẫu · ${editingItem.name}`
                  : `Wavys LAB Studio · ${venture.name}`}
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-slate-400 tabular-nums">
              <span>
                Mẫu:{' '}
                <strong
                  className={
                    capacity.isSlotsFull ? 'text-rose-300' : 'text-slate-200'
                  }
                >
                  {capacity.usedSlots}/{capacity.maxSlots}
                </strong>
              </span>
              <span>·</span>
              <span>
                Sản lượng:{' '}
                <strong
                  className={
                    capacity.isUnitsFull ? 'text-rose-300' : 'text-emerald-300'
                  }
                >
                  {capacity.usedUnits.toLocaleString('en-US')}/
                  {effectiveMaxUnits.toLocaleString('en-US')}
                </strong>
              </span>
              <span>·</span>
              <span>
                TK {venture.account === 'company' ? 'Công ty' : 'Cá nhân'}:{' '}
                <strong className="text-sky-200">{formatUsd(accountBalanceUsd)}</strong>
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={onChangeCoverImage}
              className="rounded-lg bg-white/[0.06] px-2 py-1 text-[10px] font-semibold text-sky-200 ring-1 ring-white/10 hover:bg-white/[0.12]"
            >
              Ảnh bìa
            </button>
            <button
              type="button"
              onClick={() => {
                onClearEditingItem?.();
                onClose();
              }}
              aria-label="Đóng studio sản phẩm"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/[0.06] text-slate-300 hover:bg-white/[0.14]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Linked Fashion House Storefront Selector & Flagship Jump */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#0d1628] px-2.5 py-1.5 ring-1 ring-white/[0.07]">
          <span className="truncate text-[10px] font-semibold text-slate-300">
            Cửa hàng Flagship niêm yết
          </span>
          <div className="flex min-w-0 items-center gap-1.5">
            <select
              value={selectedHouseId}
              onChange={(e) => setSelectedHouseId(e.target.value)}
              className="min-h-[28px] max-w-[185px] rounded-lg bg-[#131d31] px-2 text-[10.5px] font-semibold text-emerald-200 ring-1 ring-inset ring-emerald-400/30 focus:outline-none"
            >
              <option value={ownHouseId}>{ownHouseName} (Flagship Main)</option>
              {venture.fashionHouseId &&
                venture.fashionHouseId !== ownHouseId &&
                !REAL_FASHION_HOUSES.some((h) => h.id === venture.fashionHouseId) && (
                  <option value={venture.fashionHouseId}>
                    {venture.fashionHouseName || venture.name}
                  </option>
                )}
              <optgroup label="Collab với 36 Nhà mốt thực tế">
                {REAL_FASHION_HOUSES.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.originCountry})
                  </option>
                ))}
              </optgroup>
            </select>
            {onOpenFlagshipShop && (
              <button
                type="button"
                onClick={() => onOpenFlagshipShop(selectedHouseId)}
                className="inline-flex min-h-[28px] shrink-0 items-center gap-1 rounded-lg bg-emerald-500/20 px-2 text-[10px] font-bold text-emerald-100 ring-1 ring-inset ring-emerald-400/40 transition hover:bg-emerald-500/32"
              >
                <Store className="h-3 w-3 shrink-0" />
                <span>Mở Flagship</span>
              </button>
            )}
          </div>
        </div>

        {/* 2-Tab Switcher (hidden when editing an existing item) */}
        {!editingItem && (
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#0d1629] p-1 ring-1 ring-white/[0.07]">
            <button
              type="button"
              onClick={() => setActiveTab('custom')}
              className={`inline-flex min-h-[30px] items-center justify-center gap-1.5 rounded-lg px-2 text-[11px] font-bold transition ${
                activeTab === 'custom'
                  ? 'bg-amber-500/24 text-amber-100 ring-1 ring-amber-400/45'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Wand2 className="h-3.5 w-3.5 shrink-0" />
              <span>Tự thiết kế (Wavys LAB)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('quick')}
              className={`inline-flex min-h-[30px] items-center justify-center gap-1.5 rounded-lg px-2 text-[11px] font-bold transition ${
                activeTab === 'quick'
                  ? 'bg-sky-500/25 text-sky-100 ring-1 ring-sky-400/45'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Plus className="h-3.5 w-3.5 shrink-0" />
              <span>Mẫu nhanh có sẵn</span>
            </button>
          </div>
        )}

        {/* ================= TAB 1: QUICK FASHION CATALOG ================= */}
        {activeTab === 'quick' && !editingItem && (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex flex-wrap gap-1">
                {QUICK_FASHION_FILTER_GROUPS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setQuickGroup(g.id)}
                    className={`rounded-lg px-2 py-1 text-[10px] font-semibold transition ${
                      quickGroup === g.id
                        ? 'bg-sky-500/25 text-sky-100 ring-1 ring-sky-400/40'
                        : 'bg-[#121d33] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-[10px] text-slate-300">
                <input
                  type="checkbox"
                  checked={quickBridgeToStory}
                  onChange={(e) => setQuickBridgeToStory(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-600 bg-slate-900 accent-emerald-400"
                />
                <span>Đưa vào truyện</span>
              </label>
            </div>

            <div className="grid max-h-[320px] grid-cols-1 gap-2 overflow-y-auto pr-0.5 sm:grid-cols-2">
              {filteredPresets.map((preset) => {
                const qty = getPresetQty(preset);
                const prodCost = Number((preset.unitCostUsd * qty).toFixed(2));
                const marginPct = Math.round(
                  ((preset.unitPriceUsd - preset.unitCostUsd) / preset.unitPriceUsd) * 100,
                );
                const overUnitCap = qty > capacity.remainingUnits;
                const overBalance = prodCost > accountBalanceUsd + 0.01;
                const blocked = capacity.isHardCapped || overUnitCap || overBalance;

                return (
                  <div
                    key={preset.id}
                    className="flex flex-col justify-between gap-2 rounded-xl bg-[#101a2e] p-2.5 ring-1 ring-white/[0.08]"
                  >
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-1.5">
                        <div className="min-w-0">
                          <div className="truncate text-[11.5px] font-bold text-slate-100">
                            {preset.name}
                          </div>
                          <div className="text-[10px] text-sky-300">
                            {preset.silhouetteLabel} · {preset.editionTag}
                          </div>
                        </div>
                        <span className="shrink-0 rounded-md bg-emerald-500/18 px-1.5 py-0.5 text-[10.5px] font-bold text-emerald-200 tabular-nums">
                          {formatUsd(preset.unitPriceUsd)}
                        </span>
                      </div>
                      <div className="text-[10px] leading-snug text-slate-300/90">
                        {preset.material} · {preset.colorPattern}
                      </div>
                      <div className="flex items-center gap-2 text-[10px] tabular-nums text-slate-400">
                        <span>Vốn {formatUsd(preset.unitCostUsd)}/sp</span>
                        <span>·</span>
                        <span className="text-emerald-300">Biên {marginPct}%</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-1.5 border-t border-white/[0.06] pt-2">
                      <label className="flex items-center gap-1 rounded-lg bg-[#0a1120] px-2 py-1 ring-1 ring-white/[0.08]">
                        <span className="text-[9.5px] text-slate-400">SL</span>
                        <input
                          type="number"
                          min={1}
                          max={Math.max(1, capacity.remainingUnits || preset.defaultBatchQty)}
                          value={qty}
                          disabled={capacity.isHardCapped}
                          onChange={(e) => {
                            const val = Math.max(1, Math.round(Number(e.target.value) || 1));
                            setQuickQtyById((prev) => ({ ...prev, [preset.id]: val }));
                          }}
                          className="w-12 bg-transparent text-right text-[11px] font-bold text-sky-200 tabular-nums focus:outline-none disabled:opacity-50"
                        />
                      </label>

                      <button
                        type="button"
                        disabled={blocked}
                        onClick={() => handleQuickAdd(preset)}
                        className={`inline-flex min-h-[30px] flex-1 items-center justify-center gap-1 rounded-lg px-2 text-[10.5px] font-bold transition tabular-nums ${
                          blocked
                            ? 'cursor-not-allowed bg-slate-800/80 text-slate-400 ring-1 ring-white/[0.06]'
                            : 'bg-sky-500/24 text-sky-100 ring-1 ring-sky-400/40 hover:bg-sky-500/35'
                        }`}
                      >
                        {capacity.isHardCapped ? (
                          <>
                            <Lock className="h-3 w-3 shrink-0" />
                            <span>Chạm giới hạn</span>
                          </>
                        ) : overUnitCap ? (
                          <span>Vượt trần</span>
                        ) : overBalance ? (
                          <span>Thiếu vốn</span>
                        ) : (
                          <>
                            <Plus className="h-3 w-3 shrink-0" />
                            <span>Thêm ({formatUsd(prodCost, { compact: true })})</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= TAB 2: WAVYS LAB 3-CATEGORY DIRECT FORM ================= */}
        {activeTab === 'custom' && (
          <div className="space-y-2.5">
            {/* Top Utility Row: 3 Categories + Reset New + Smart Split Drawer */}
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="grid flex-1 grid-cols-3 gap-1 rounded-xl bg-[#0d1629] p-1 ring-1 ring-white/[0.07]">
                {LAB_CATEGORIES_ORDER.map((cat) => {
                  const active = draft.labCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleSwitchCategory(cat)}
                      className={`min-h-[30px] rounded-lg px-1.5 text-[10.5px] font-bold transition ${
                        active
                          ? LAB_CATEGORY_META[cat].badgeCls + ' ring-1'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {LAB_CATEGORY_META[cat].label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleResetForNewSample(draft.labCategory)}
                  title="Reset sạch toàn bộ ô nhập để tạo mẫu mới"
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-white/[0.06] px-2 text-[10.5px] font-semibold text-slate-200 ring-1 ring-white/[0.08] hover:bg-white/[0.12]"
                >
                  <RotateCcw className="h-3 w-3 shrink-0" />
                  <span>Tạo mẫu mới</span>
                </button>
                {!editingItem && (
                  <button
                    type="button"
                    onClick={() => setSmartSplitOpen(true)}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-sky-500/22 px-2.5 text-[10.5px] font-bold text-sky-100 ring-1 ring-sky-400/40 hover:bg-sky-500/32"
                  >
                    <ClipboardPaste className="h-3 w-3 shrink-0" />
                    <span>Dán ý tưởng</span>
                  </button>
                )}
              </div>
            </div>

            {customStep === 'edit' ? (
              <div className="space-y-2">
                {/* Row 1: Image + Name + Tier */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => customImgInputRef.current?.click()}
                    title="Gắn ảnh mẫu sản phẩm"
                    className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#131d31] ring-1 ring-white/15 hover:ring-amber-400/50"
                  >
                    {draft.imageData ? (
                      <img
                        src={draft.imageData}
                        alt="Ảnh mẫu"
                        className="h-full w-full object-cover object-[50%_20%]"
                      />
                    ) : (
                      <Camera className="h-4 w-4 text-slate-400" />
                    )}
                  </button>
                  <input
                    type="text"
                    value={draft.name}
                    onChange={(e) => updateDraft({ name: e.target.value })}
                    placeholder={
                      isJewelry
                        ? `Tên mẫu (VD: Wabyss 01 Signet Ring)`
                        : isApparel
                          ? `Tên mẫu (VD: Wabyss 01 Storm Parka)`
                          : `Tên mẫu (VD: Wabyss 01 Runner)`
                    }
                    className="min-h-[36px] min-w-0 flex-1 rounded-lg bg-[#131d31] px-2.5 text-[12px] font-semibold text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.09] focus:outline-none focus:ring-amber-400/50"
                  />
                </div>

                {/* Tier selector (compact 3-way) */}
                <div className="grid grid-cols-3 gap-1">
                  {PRODUCT_TIERS_ORDER.map((t) => {
                    const active = draft.tier === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => updateDraft({ tier: t as ShowbizProductTier })}
                        className={`min-h-[28px] rounded-lg px-1.5 text-[10px] font-bold transition ${
                          active
                            ? PRODUCT_TIER_META[t].badgeCls + ' ring-1'
                            : 'bg-[#101a2e] text-slate-400 ring-1 ring-white/[0.06] hover:text-slate-200'
                        }`}
                      >
                        {PRODUCT_TIER_META[t].label}
                      </button>
                    );
                  })}
                </div>

                {/* Dynamic Category-Specific Fields (Clean Direct Text Inputs, No Chip Clutter) */}
                {isJewelry ? (
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-0.5 block text-[9.5px] font-semibold text-slate-400">
                        Loại trang sức
                      </span>
                      <input
                        type="text"
                        value={draft.itemTypeLabel}
                        onChange={(e) => updateDraft({ itemTypeLabel: e.target.value })}
                        placeholder="Nhẫn, Dây chuyền, Vòng tay, Khuyên tai, Grillz/Charm..."
                        className="min-h-[34px] w-full rounded-lg bg-[#131d31] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-amber-400/45"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-0.5 block text-[9.5px] font-semibold text-slate-400">
                        Chất liệu / hoàn thiện
                      </span>
                      <input
                        type="text"
                        value={draft.material}
                        onChange={(e) => updateDraft({ material: e.target.value })}
                        placeholder="Bạc 925, Vàng 18K, Rhodium, Patina cổ, Đá/men..."
                        className="min-h-[34px] w-full rounded-lg bg-[#131d31] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-amber-400/45"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-0.5 block text-[9.5px] font-semibold text-slate-400">
                        Phối màu / Tông hoàn thiện
                      </span>
                      <input
                        type="text"
                        value={draft.colorPattern}
                        onChange={(e) => updateDraft({ colorPattern: e.target.value })}
                        placeholder="VD: Bạc đánh xước / Đen men cổ / Vàng Champagne"
                        className="min-h-[34px] w-full rounded-lg bg-[#131d31] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-amber-400/45"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-0.5 block text-[9.5px] font-semibold text-slate-400">
                        Kích thước / chi tiết khắc
                      </span>
                      <input
                        type="text"
                        value={draft.sizeOrEngraving}
                        onChange={(e) => updateDraft({ sizeOrEngraving: e.target.value })}
                        placeholder="Size/chiều dài/trọng lượng, nội dung khắc, số series/mã BST"
                        className="min-h-[34px] w-full rounded-lg bg-[#131d31] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-amber-400/45"
                      />
                    </label>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-0.5 block text-[9.5px] font-semibold text-slate-400">
                        {isApparel ? 'Loại món' : 'Loại giày'}
                      </span>
                      <input
                        type="text"
                        value={draft.itemTypeLabel}
                        onChange={(e) => updateDraft({ itemTypeLabel: e.target.value })}
                        placeholder={
                          isApparel
                            ? 'Áo khoác / Parka, Áo thun, Quần, Hoodie...'
                            : 'Sneaker Low-Top, Chunky Runner, Boots, Loafer...'
                        }
                        className="min-h-[34px] w-full rounded-lg bg-[#131d31] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-sky-400/45"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-0.5 block text-[9.5px] font-semibold text-slate-400">
                        Phom dáng
                      </span>
                      <input
                        type="text"
                        value={draft.silhouetteFit}
                        onChange={(e) => updateDraft({ silhouetteFit: e.target.value })}
                        placeholder={
                          isApparel
                            ? 'Oversized parka, Boxy crop + long-line hem, Relaxed straight leg...'
                            : 'Chunky sole, Slim tapered toe, High-top padded collar...'
                        }
                        className="min-h-[34px] w-full rounded-lg bg-[#131d31] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-sky-400/45"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-0.5 block text-[9.5px] font-semibold text-slate-400">
                        {isApparel ? 'Chất liệu vải' : 'Chất liệu thân & đế'}
                      </span>
                      <input
                        type="text"
                        value={draft.material}
                        onChange={(e) => updateDraft({ material: e.target.value })}
                        placeholder={
                          isApparel
                            ? 'Nylon 3 lớp chống nước + lót lụa kỹ thuật, Cotton 520gsm...'
                            : 'Da lộn Ý + lưới kỹ thuật + đế Vibram / Carbon...'
                        }
                        className="min-h-[34px] w-full rounded-lg bg-[#131d31] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-sky-400/45"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-0.5 block text-[9.5px] font-semibold text-slate-400">
                        Phối màu
                      </span>
                      <input
                        type="text"
                        value={draft.colorPattern}
                        onChange={(e) => updateDraft({ colorPattern: e.target.value })}
                        placeholder="Ghi 1 hoặc nhiều phối màu (VD: Đen Obsidian / Xám Bạc / Kem)"
                        className="min-h-[34px] w-full rounded-lg bg-[#131d31] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-sky-400/45"
                      />
                    </label>
                    <label className="block sm:col-span-2">
                      <span className="mb-0.5 block text-[9.5px] font-semibold text-slate-400">
                        {isApparel
                          ? 'Chi tiết cấu trúc & phối/giày liên kết'
                          : 'Chi tiết cấu trúc & điểm nhấn đế/mũi'}
                      </span>
                      <input
                        type="text"
                        value={draft.structureOrLinkedPair}
                        onChange={(e) => updateDraft({ structureOrLinkedPair: e.target.value })}
                        placeholder={
                          isApparel
                            ? 'Chi tiết cắt/may/xẻ/khóa/tag + ghi chú set phối...'
                            : 'Đế răng cưa 2 lớp, dây phản quang, dập chìm logo gót...'
                        }
                        className="min-h-[34px] w-full rounded-lg bg-[#131d31] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-sky-400/45"
                      />
                    </label>
                    {isApparel && (
                      <label className="block sm:col-span-2">
                        <span className="mb-0.5 block text-[9.5px] font-semibold text-violet-300">
                          Giày Footwear liên kết (BST / Wavys LAB)
                        </span>
                        <select
                          value={
                            draft.linkedFootwearId &&
                            footwearOptions.some((f) => f.id === draft.linkedFootwearId)
                              ? draft.linkedFootwearId
                              : draft.linkedFootwearName
                                ? `__legacy__:${draft.linkedFootwearName}`
                                : ''
                          }
                          onChange={(e) => {
                            const val = e.target.value;
                            if (!val) {
                              updateDraft({ linkedFootwearId: '', linkedFootwearName: '' });
                              return;
                            }
                            if (val.startsWith('__legacy__:')) return;
                            const picked = footwearOptions.find((f) => f.id === val);
                            updateDraft({
                              linkedFootwearId: picked?.id || '',
                              linkedFootwearName: picked?.name || '',
                            });
                          }}
                          className="min-h-[34px] w-full rounded-lg bg-[#131d31] px-2.5 text-[11px] font-semibold text-violet-100 ring-1 ring-inset ring-violet-400/30 focus:outline-none focus:ring-violet-400/60"
                        >
                          <option value="">
                            {footwearOptions.length > 0
                              ? '-- Chọn mẫu giày Footwear để phối cùng --'
                              : '-- Chưa có mẫu giày Footwear nào trong Wavys LAB --'}
                          </option>
                          {draft.linkedFootwearName &&
                            !footwearOptions.some((f) => f.id === draft.linkedFootwearId) && (
                              <option value={`__legacy__:${draft.linkedFootwearName}`}>
                                {draft.linkedFootwearName} (đã liên kết)
                              </option>
                            )}
                          {footwearOptions.some((f) => f.isCurrentVenture) && (
                            <optgroup label={`Giày trong BST ${venture.name}`}>
                              {footwearOptions
                                .filter((f) => f.isCurrentVenture)
                                .map((f) => (
                                  <option key={f.id} value={f.id}>
                                    {f.name}
                                    {f.colorPattern ? ` · ${f.colorPattern}` : ''}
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
                                    {f.name} ({f.ventureName})
                                  </option>
                                ))}
                            </optgroup>
                          )}
                        </select>
                      </label>
                    )}
                  </div>
                )}

                {/* Shared Numeric Grid (Compact 2-col on mobile, 3-col on tablet+) */}
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                  <label className="flex flex-col rounded-lg bg-[#131d31] px-2 py-1.5 ring-1 ring-white/[0.09]">
                    <span className="text-[9px] text-slate-400">Giá vốn SX ($)</span>
                    <input
                      type="number"
                      min={0}
                      value={draft.unitCostUsd}
                      onChange={(e) =>
                        updateDraft({ unitCostUsd: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="mt-0.5 w-full bg-transparent text-[11.5px] font-bold text-amber-200 tabular-nums focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col rounded-lg bg-[#131d31] px-2 py-1.5 ring-1 ring-white/[0.09]">
                    <span className="text-[9px] text-slate-400">Giá bán lẻ ($)</span>
                    <input
                      type="number"
                      min={1}
                      value={draft.unitPriceUsd}
                      onChange={(e) =>
                        updateDraft({ unitPriceUsd: Math.max(1, Number(e.target.value) || 0) })
                      }
                      className="mt-0.5 w-full bg-transparent text-[11.5px] font-bold text-emerald-300 tabular-nums focus:outline-none"
                    />
                  </label>
                  <label
                    className={`flex flex-col rounded-lg bg-[#131d31] px-2 py-1.5 ring-1 ${
                      customExceedsCap ? 'ring-rose-400/60' : 'ring-white/[0.09]'
                    }`}
                  >
                    <span className="text-[9px] text-slate-400">
                      SL lô (sp){editingItem && editingItem.soldQty > 0 ? ` ≥${editingItem.soldQty}` : ''}
                    </span>
                    <input
                      type="number"
                      min={Math.max(1, editingItem?.soldQty || 1)}
                      value={draft.batchQty}
                      onChange={(e) =>
                        updateDraft({
                          batchQty: Math.max(1, Math.round(Number(e.target.value) || 0)),
                        })
                      }
                      className={`mt-0.5 w-full bg-transparent text-[11.5px] font-bold tabular-nums focus:outline-none ${
                        customExceedsCap ? 'text-rose-300' : 'text-sky-200'
                      }`}
                    />
                  </label>
                  <label className="flex flex-col rounded-lg bg-[#131d31] px-2 py-1.5 ring-1 ring-white/[0.09]">
                    <span className="text-[9px] text-slate-400">Ngân sách Marketing ($)</span>
                    <input
                      type="number"
                      min={0}
                      value={draft.marketingCostUsd}
                      onChange={(e) =>
                        updateDraft({
                          marketingCostUsd: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="mt-0.5 w-full bg-transparent text-[11.5px] font-bold text-slate-100 tabular-nums focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col rounded-lg bg-[#131d31] px-2 py-1.5 ring-1 ring-white/[0.09]">
                    <span className="text-[9px] text-slate-400">Chi phí vận hành / kỳ ($)</span>
                    <input
                      type="number"
                      min={0}
                      value={draft.operatingCostPerCycleUsd}
                      onChange={(e) =>
                        updateDraft({
                          operatingCostPerCycleUsd: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="mt-0.5 w-full bg-transparent text-[11.5px] font-bold text-slate-100 tabular-nums focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col rounded-lg bg-[#131d31] px-2 py-1.5 ring-1 ring-white/[0.09]">
                    <span className="text-[9px] text-slate-400">Trần sản lượng / dự án (sp)</span>
                    <input
                      type="number"
                      min={Math.max(50, afterUnits)}
                      max={500000}
                      step={500}
                      value={draft.projectMaxUnitsCap}
                      onChange={(e) =>
                        updateDraft({
                          projectMaxUnitsCap: Math.max(
                            50,
                            Math.round(Number(e.target.value) || DEFAULT_FASHION_MAX_UNITS_CAP),
                          ),
                        })
                      }
                      className="mt-0.5 w-full bg-transparent text-[11.5px] font-bold text-sky-200 tabular-nums focus:outline-none"
                    />
                  </label>
                </div>

                {/* Read-only Real-time Calculation Strip */}
                <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-[#0d1628] px-2.5 py-2 text-[10.5px] tabular-nums ring-1 ring-white/[0.07]">
                  <div>
                    <div className="text-[9px] text-slate-400">Biên lãi dự kiến (%)</div>
                    <div
                      className={`font-extrabold ${
                        financials.grossMarginPct < 40 ? 'text-amber-300' : 'text-emerald-300'
                      }`}
                    >
                      {financials.grossMarginPct}%
                      {(draft.marketingCostUsd > 0 || draft.operatingCostPerCycleUsd > 0) && (
                        <span className="ml-1 text-[9.5px] font-semibold text-slate-400">
                          (ròng {financials.netMarginPct}%)
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[9px] text-slate-400">Tổng vốn SX ($)</div>
                    <div
                      className={`font-extrabold ${
                        customExceedsBalance ? 'text-rose-300' : 'text-amber-200'
                      }`}
                    >
                      {formatUsd(financials.totalCapitalUsd)}
                    </div>
                  </div>
                  <div className="col-span-2 flex flex-wrap items-center justify-between gap-1 border-t border-white/[0.05] pt-1 text-[9.5px] text-slate-400">
                    <span>
                      SX {formatUsd(financials.productionSubtotalUsd)} + MKT{' '}
                      {formatUsd(financials.marketingCostUsd)} + VH{' '}
                      {formatUsd(financials.operatingCostPerCycleUsd)}
                    </span>
                    <span className={customExceedsCap ? 'font-bold text-rose-300' : 'text-sky-200'}>
                      Dự án sau lưu: {afterUnits.toLocaleString('en-US')}/
                      {effectiveMaxUnits.toLocaleString('en-US')} sp
                    </span>
                  </div>
                </div>

                {/* Optional concise concept note */}
                <input
                  type="text"
                  value={draft.conceptNote}
                  onChange={(e) => updateDraft({ conceptNote: e.target.value })}
                  placeholder="Ghi chú ý tưởng / câu chuyện mẫu (tùy chọn)..."
                  className="min-h-[32px] w-full rounded-lg bg-[#131d31] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.07] focus:outline-none"
                />

                {/* Release status selector when editing an existing sample */}
                {editingItem && (
                  <div className="flex flex-wrap items-center justify-between gap-1.5 rounded-lg bg-[#0d1628] px-2.5 py-1.5 ring-1 ring-white/[0.07]">
                    <span className="text-[10px] font-semibold text-slate-300">
                      Trạng thái bán:
                    </span>
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        disabled={Boolean(editingItem && editingItem.soldQty > 0)}
                        onClick={() => setCustomReleaseStatus('unreleased')}
                        className={`min-h-[24px] rounded-md px-2 text-[10px] font-bold transition disabled:opacity-45 ${
                          customReleaseStatus === 'unreleased'
                            ? 'bg-amber-500/24 text-amber-100 ring-1 ring-amber-400/45'
                            : 'bg-white/[0.04] text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        Chờ ra mắt (0 bán)
                      </button>
                      <button
                        type="button"
                        onClick={() => setCustomReleaseStatus('released')}
                        className={`min-h-[24px] rounded-md px-2 text-[10px] font-bold transition ${
                          customReleaseStatus === 'released'
                            ? 'bg-emerald-500/24 text-emerald-100 ring-1 ring-emerald-400/45'
                            : 'bg-white/[0.04] text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        Mở bán ngay
                      </button>
                    </div>
                  </div>
                )}

                {/* Story & MXH toggles */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10.5px] text-slate-300">
                  <label className="inline-flex cursor-pointer items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={customBridgeToStory}
                      onChange={(e) => setCustomBridgeToStory(e.target.checked)}
                      className="h-3.5 w-3.5 rounded accent-emerald-400"
                    />
                    <span>Đưa vào mạch truyện khi lưu</span>
                  </label>
                  {hasMxhPublisher && (
                    <label className="inline-flex cursor-pointer items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={customPublishToMxh}
                        onChange={(e) => setCustomPublishToMxh(e.target.checked)}
                        className="h-3.5 w-3.5 rounded accent-sky-400"
                      />
                      <span>Đăng giới thiệu lên MXH</span>
                    </label>
                  )}
                </div>

                {/* Primary CTAs: Appraise (optional) | Save sample (unreleased, sold=0) | Save & Release */}
                <div className="flex flex-wrap items-center justify-end gap-1.5 border-t border-white/[0.07] pt-2">
                  <button
                    type="button"
                    onClick={handleRequestAppraisal}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-amber-500/20 px-3 text-[11px] font-bold text-amber-100 ring-1 ring-amber-400/40 hover:bg-amber-500/30"
                  >
                    <ClipboardCheck className="h-3.5 w-3.5 shrink-0" />
                    <span>Thẩm định</span>
                  </button>
                  {editingItem ? (
                    <button
                      type="button"
                      disabled={customExceedsBalance || !draft.name.trim()}
                      onClick={() => handleSaveLabItem('save_edit')}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-emerald-500/28 px-3.5 text-[11px] font-bold text-emerald-50 ring-1 ring-emerald-400/50 hover:bg-emerald-500/38 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <Save className="h-3.5 w-3.5 shrink-0" />
                      <span>Lưu thay đổi</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={customExceedsBalance || !draft.name.trim()}
                        onClick={() => handleSaveLabItem('save_unreleased')}
                        title="Lưu mẫu vào BST ở trạng thái chưa mở bán (sold = 0), không cần qua thẩm định"
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-sky-500/26 px-3.5 text-[11px] font-bold text-sky-50 ring-1 ring-sky-400/50 hover:bg-sky-500/36 disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <Save className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          Lưu mẫu ({formatUsd(financials.totalCapitalUsd, { compact: true })})
                        </span>
                      </button>
                      <button
                        type="button"
                        disabled={customExceedsBalance || !draft.name.trim()}
                        onClick={() => handleSaveLabItem('save_and_release')}
                        title="Lưu mẫu và mở bán ngay trong BST"
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-emerald-500/24 px-3 text-[11px] font-bold text-emerald-100 ring-1 ring-emerald-400/45 hover:bg-emerald-500/34 disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <Rocket className="h-3.5 w-3.5 shrink-0" />
                        <span>Lưu & Mở bán</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            ) : (
              /* ================= STEP 2: CONCISE APPRAISAL REPORT ================= */
              evaluation && (
                <div className="space-y-2">
                  <div className="rounded-xl bg-[#0f192d] p-2.5 ring-1 ring-white/[0.1]">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10.5px] font-extrabold ring-1 ring-inset ${
                            GRADE_STYLE[evaluation.review.grade]
                          }`}
                        >
                          <Award className="h-3 w-3 shrink-0" />
                          <span>Hạng {evaluation.review.grade}</span>
                        </span>
                        <span className="text-[12px] font-bold text-slate-50 tabular-nums">
                          {evaluation.review.overallScore}/100
                        </span>
                        {evaluation.source === 'ai' && (
                          <span className="rounded bg-violet-500/20 px-1.5 py-0.5 text-[9.5px] font-bold text-violet-200 ring-1 ring-violet-400/35">
                            AI
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={refiningAiAppraisal}
                        onClick={() => void handleAiDeepAppraisal()}
                        className="inline-flex min-h-[26px] items-center gap-1 rounded-lg bg-violet-500/18 px-2 text-[10px] font-semibold text-violet-100 ring-1 ring-violet-400/35 hover:bg-violet-500/28 disabled:opacity-50"
                      >
                        {refiningAiAppraisal ? (
                          <Loader2 className="h-3 w-3 animate-spin shrink-0" />
                        ) : (
                          <Wand2 className="h-3 w-3 shrink-0" />
                        )}
                        <span>
                          {refiningAiAppraisal
                            ? 'Đang phân tích...'
                            : evaluation.source === 'ai'
                              ? 'Thẩm định lại AI'
                              : 'Phân tích sâu AI'}
                        </span>
                      </button>
                    </div>

                    <div className="mt-1 text-[11px] font-bold text-emerald-200">
                      {evaluation.review.verdictLabel}
                    </div>
                    <p className="mt-0.5 text-[10.5px] leading-snug text-slate-300">
                      {evaluation.review.summary}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-x-2 gap-y-0.5 border-t border-white/[0.06] pt-1.5 text-[10px] text-slate-400 tabular-nums">
                      <span className="font-semibold text-slate-200">{draft.name}</span>
                      <span>·</span>
                      <span>{LAB_CATEGORY_META[draft.labCategory].label}</span>
                      <span>·</span>
                      <span>{PRODUCT_TIER_META[draft.tier].shortLabel}</span>
                      {draft.labCategory === 'apparel' && draft.linkedFootwearName && (
                        <>
                          <span>·</span>
                          <span className="text-violet-300">
                            Phối giày: {draft.linkedFootwearName}
                          </span>
                        </>
                      )}
                      <span>·</span>
                      <span className="text-emerald-300">Bán {formatUsd(draft.unitPriceUsd)}</span>
                      <span>·</span>
                      <span className="text-sky-200">Biên ròng {financials.netMarginPct}%</span>
                    </div>
                  </div>

                  {/* 3 concise reasons why this score/grade was given */}
                  <div className="space-y-1.5 rounded-xl bg-[#111c32] p-2.5 ring-1 ring-white/[0.08]">
                    <div className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                      Vì sao được chấm như vậy
                    </div>
                    <div className="space-y-1.5">
                      {evaluation.review.panelNotes.map((note) => (
                        <div
                          key={note.expertName}
                          className="border-t border-white/[0.05] pt-1.5 first:border-t-0 first:pt-0"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10.5px] font-bold text-slate-100">
                              {note.expertName}
                            </span>
                            <span
                              className={`shrink-0 text-[10px] font-bold tabular-nums ${
                                note.score >= 82
                                  ? 'text-emerald-300'
                                  : note.score >= 66
                                    ? 'text-sky-300'
                                    : 'text-amber-300'
                              }`}
                            >
                              {note.score}/100
                            </span>
                          </div>
                          <p className="mt-0.5 text-[10px] leading-snug text-slate-300/95">
                            {note.comment}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {evaluation.hardBlockers.length > 0 && (
                    <div className="space-y-1 rounded-lg border border-rose-400/40 bg-rose-500/12 p-2 text-[10.5px] text-rose-100">
                      <div className="flex items-center gap-1 font-bold text-rose-200">
                        <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                        <span>Điểm chặn cần xử lý</span>
                      </div>
                      <ul className="list-disc space-y-0.5 pl-4 text-[10px]">
                        {evaluation.hardBlockers.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {evaluation.review.risks.length > 0 && (
                    <div className="space-y-1 rounded-lg border border-amber-400/35 bg-amber-500/10 p-2 text-[10.5px] text-amber-100">
                      <div className="flex items-center gap-1 font-bold text-amber-200">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        <span>Điểm cần lưu ý / Rủi ro thực tế</span>
                      </div>
                      <ul className="list-disc space-y-0.5 pl-4 text-[10px]">
                        {evaluation.review.risks.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {evaluation.review.suggestions.length > 0 && (
                    <div className="flex items-start gap-1.5 rounded-lg border border-sky-400/25 bg-sky-500/10 p-2 text-[10px] text-sky-100">
                      <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-300" />
                      <div>
                        <span className="font-bold text-sky-200">Gợi ý điều chỉnh: </span>
                        <span>{evaluation.review.suggestions[0]}</span>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-2">
                    <button
                      type="button"
                      onClick={() => setCustomStep('edit')}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-white/[0.06] px-3 text-[11px] font-semibold text-slate-200 ring-1 ring-white/10 hover:bg-white/[0.12]"
                    >
                      <ChevronLeft className="h-3.5 w-3.5 shrink-0" />
                      <span>Quay lại sửa</span>
                    </button>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {editingItem ? (
                        <button
                          type="button"
                          disabled={customExceedsBalance || !draft.name.trim()}
                          onClick={() => handleSaveLabItem('save_edit')}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-emerald-500/28 px-3.5 text-[11.5px] font-bold text-emerald-50 ring-1 ring-emerald-400/50 hover:bg-emerald-500/38 disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <Save className="h-3.5 w-3.5 shrink-0" />
                          <span>Lưu thay đổi</span>
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            disabled={customExceedsBalance || !draft.name.trim()}
                            onClick={() => handleSaveLabItem('save_unreleased')}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-sky-500/26 px-3.5 text-[11.5px] font-bold text-sky-50 ring-1 ring-sky-400/50 hover:bg-sky-500/36 disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            <Save className="h-3.5 w-3.5 shrink-0" />
                            <span>
                              Lưu mẫu ({formatUsd(financials.totalCapitalUsd, { compact: true })})
                            </span>
                          </button>
                          <button
                            type="button"
                            disabled={customExceedsBalance || !draft.name.trim()}
                            onClick={() => handleSaveLabItem('save_and_release')}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-emerald-500/24 px-3 text-[11px] font-bold text-emerald-100 ring-1 ring-emerald-400/45 hover:bg-emerald-500/34 disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            <Rocket className="h-3.5 w-3.5 shrink-0" />
                            <span>Lưu & Mở bán</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {evaluation.canRelease && evaluation.review.risks.length === 0 && (
                    <div className="flex items-center gap-1 text-[10px] text-emerald-300/90">
                      <CheckCircle2 className="h-3 w-3 shrink-0" />
                      <span>Thông số hợp lý, sẵn sàng lưu vào BST.</span>
                    </div>
                  )}
                </div>
              )
            )}
          </div>
        )}
      </div>
    );
  },
);
ShowbizVentureFashionStudio.displayName = 'ShowbizVentureFashionStudio';
