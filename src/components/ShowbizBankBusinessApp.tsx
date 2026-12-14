import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Award,
  Briefcase,
  Building2,
  Camera,
  Car,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  ClipboardPaste,
  Clock,
  CreditCard,
  Disc3,
  FileAudio,
  FileSignature,
  Globe,
  Home,
  ImagePlus,
  Landmark,
  Link2,
  Loader2,
  Lock,
  Mic,
  Package,
  Pencil,
  Plus,
  Radio,
  ReceiptText,
  RefreshCw,
  Rocket,
  Save,
  Scale,
  Share2,
  Shirt,
  ShoppingBag,
  Sliders,
  Sparkles,
  Store,
  Trash2,
  TrendingDown,
  TrendingUp,
  Unlock,
  Upload,
  Wallet,
  Wand2,
  Wrench,
  X,
} from 'lucide-react';
import {
  resolveMusicGenreProfile,
  SHOWBIZ_MUSIC_GENRES,
} from '../utils/showbizMusicGenres';
import { advanceFlagshipBranchesByStoryClock } from '../utils/showbizFlagshipEngine';
import type {
  ArkState,
  PersonalGarageVehicle,
  PersonalRealEstateItem,
  PersonalStudioEquipmentItem,
  PersonalStudioEquipmentSlotType,
  ShowbizBankAccountMode,
  ShowbizBusinessCategory,
  ShowbizBusinessVenture,
  ShowbizEconomyState,
  ShowbizFashionProductType,
  ShowbizLabCategory,
  ShowbizPhonePost,
  ShowbizPhoneState,
  ShowbizProductTier,
  ShowbizStudioWavFile,
  ShowbizVentureProductItem,
  ShowbizVisualImageMeta,
} from '../types/ark';
import {
  SHOWBIZ_BUSINESS_TEMPLATES,
  SHOWBIZ_FASHION_LINE_LABELS,
  SHOWBIZ_FASHION_SUBSTYLE_PRESETS,
  SHOWBIZ_GARAGE_MARKET,
  SHOWBIZ_REAL_ESTATE_MARKET,
  SHOWBIZ_STUDIO_EQUIPMENT_MARKET,
  addBatchProductItemsToShowbizVenture,
  addPersonalEquipmentItem,
  addProductItemToShowbizVenture,
  advanceShowbizVenturesByStoryClock,
  buyShowbizGarageVehicle,
  buyShowbizRealEstate,
  buyShowbizStudioEquipment,
  computeInitialBrandSharePriceUsd,
  computeShowbizNetWorthSummary,
  computeShowbizStudioMetrics,
  computeVentureFinancialSnapshot,
  computeWavQualityFromStages,
  createShowbizStudioWavFile,
  deleteShowbizStudioWavFile,
  estimateFashionVentureWithAi,
  exitShowbizBusinessVenture,
  formatStudioDurationLabel,
  formatUsd,
  formatVisualImageMetaSummary,
  formatVndApprox,
  foundMainShowbizCompany,
  getBusinessCategoryLabel,
  getVentureReleaseSummary,
  inferStudioGearMetadata,
  isVentureItemSalesLocked,
  launchShowbizBusinessVenture,
  makeCompanyTicker,
  recordShowbizBankTransaction,
  releaseVentureProducts,
  removePersonalEquipmentItem,
  removeProductItemFromShowbizVenture,
  renameShowbizStudio,
  resolveVentureItemReleaseStatus,
  sellShowbizGarageVehicle,
  sellShowbizRealEstate,
  sellShowbizStudioEquipment,
  setVentureItemsSalesLockBulk,
  settleShowbizBusinessCycle,
  toggleStudioEquipmentEquipped,
  toggleVentureItemSalesLock,
  transferBetweenShowbizAccounts,
  updateProductItemInShowbizVenture,
  updateShowbizAssetImage,
  updateShowbizBusinessVenture,
  updateShowbizStudioWavFile,
  type VentureItemLockGroup,
} from '../utils/showbizEconomy';
import {
  DEFAULT_FASHION_MAX_SLOTS,
  DEFAULT_FASHION_MAX_UNITS_CAP,
  buildBatchReleaseStoryPrompt,
  buildSingleProductStoryPrompt,
  evaluateLabProductDesign,
  getVentureCapacityInfo,
  refineLabAppraisalWithAi,
} from '../utils/showbizFashionStudio';
import {
  LAB_CATEGORIES_ORDER,
  LAB_CATEGORY_META,
  PRODUCT_TIERS_ORDER,
  PRODUCT_TIER_META,
  buildVentureProductItemFromLabDraft,
  collectAvailableLabFootwearOptions,
  computeProductFinancials,
  createCleanLabDraft,
  createLabDraftFromItem,
  inferLabCategoryFromItem,
  mapLabCategoryToProductType,
  resolveLinkedFootwearDisplayName,
  type LabProductFormDraft,
} from '../utils/showbizLabParser';
import {
  VEHICLE_TYPE_OPTIONS,
  getVehicleTypeLabel,
} from '../utils/characterPreset';
import { compressMusicCoverBundle } from '../utils/showbizMediaEngine';
import { getShowbizMcProfile } from '../utils/showbizPhone';
import { getStoryClockStamp } from '../utils/storyClock';
import { useHorizontalDragScroll } from '../utils/useHorizontalDragScroll';
import { CurrencyInput } from './CurrencyInput';
import { ShowbizLabSmartSplitModal } from './ShowbizLabSmartSplitModal';
import {
  ShowbizVentureFashionStudio,
  type VentureStudioTab,
} from './ShowbizVentureFashionStudio';
import { ShowbizWardrobeAndShopView } from './ShowbizWardrobeAndShopView';
import {
  REAL_FASHION_HOUSES,
  getFlagshipStoreSummary,
  makeMcOwnHouseId,
  resolveFashionHouseTarget,
} from '../utils/showbizWardrobeShop';

async function compressAssetThumbnail(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không đọc được ảnh.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Tệp không phải ảnh hợp lệ.'));
      img.onload = () => {
        const maxSide = 420;
        const ratio = Math.min(1, maxSide / Math.max(img.width || 1, img.height || 1));
        const w = Math.max(1, Math.round((img.width || maxSide) * ratio));
        const h = Math.max(1, Math.round((img.height || maxSide) * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Không khởi tạo được bộ nén ảnh.'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.62);
        resolve(dataUrl);
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

const AssetThumbSlot: React.FC<{
  kind: 'realestate' | 'garage' | 'equipment';
  title: string;
  imageData?: string;
  onPickImage: () => void;
  onRemoveImage: () => void;
  onZoom?: (url: string) => void;
}> = React.memo(({ kind, title, imageData, onPickImage, onRemoveImage, onZoom }) => {
  const FallbackIcon = kind === 'realestate' ? Home : kind === 'garage' ? Car : Disc3;
  const fallbackBg =
    kind === 'realestate'
      ? 'from-emerald-600/35 via-teal-700/25 to-slate-900 text-emerald-200 ring-emerald-400/25'
      : kind === 'garage'
        ? 'from-amber-600/35 via-orange-700/25 to-slate-900 text-amber-200 ring-amber-400/25'
        : 'from-sky-600/35 via-indigo-700/25 to-slate-900 text-sky-200 ring-sky-400/25';

  return (
    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl ring-1 ring-white/12 bg-[#0b1322]">
      {imageData ? (
        <>
          <button
            type="button"
            onClick={() => onZoom?.(imageData)}
            className="block h-full w-full"
            title={`Phóng to ảnh ${title}`}
          >
            <img
              src={imageData}
              alt={title}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-[50%_18%]"
            />
          </button>
          <button
            type="button"
            onClick={onRemoveImage}
            title="Xóa ảnh minh họa"
            className="absolute top-0.5 right-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-black/75 text-slate-200 hover:bg-rose-600 hover:text-white"
          >
            <X className="h-2.5 w-2.5" />
          </button>
          <button
            type="button"
            onClick={onPickImage}
            title="Đổi ảnh"
            className="absolute right-0.5 bottom-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-black/75 text-sky-200 hover:bg-sky-600 hover:text-white"
          >
            <Camera className="h-2.5 w-2.5" />
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={onPickImage}
          title={`Thêm ảnh minh họa nhẹ cho ${title}`}
          className={`flex h-full w-full flex-col items-center justify-center gap-0.5 bg-gradient-to-br ${fallbackBg} transition-opacity hover:opacity-90`}
        >
          <FallbackIcon className="h-4 w-4" />
          <span className="text-[8.5px] font-semibold opacity-85">+ Ảnh</span>
        </button>
      )}
    </div>
  );
});
AssetThumbSlot.displayName = 'AssetThumbSlot';

interface ShowbizBankBusinessAppProps {
  state: ArkState;
  phone: ShowbizPhoneState;
  economy: ShowbizEconomyState;
  onOpenContracts?: () => void;
  onOpenStocks?: () => void;
  onOpenFlagshipShop?: (houseId?: string) => void;
  onOpenDistributorWithWav?: (wavId: string) => void;
  onAdvanceStoryClock?: (minutes: number) => void;
  onOpenLightbox?: (url: string) => void;
  onUpdateEconomy: (
    updater: (prev: ShowbizEconomyState) => ShowbizEconomyState,
  ) => void;
  onBridgeToStory: (storyPrompt: string) => void;
  onPublishShowcasePost?: (post: ShowbizPhonePost) => Promise<void> | void;
  onShowBanner?: (text: string, type?: 'info' | 'err') => void;
}

function createDefaultFashionDraftItem(
  productType: ShowbizFashionProductType,
  idx: number,
  brandPrefix = 'Wavy',
): ShowbizVentureProductItem {
  const presets = SHOWBIZ_FASHION_SUBSTYLE_PRESETS[productType] || ['Limited'];
  const subStyle = presets[0] || 'Limited';
  const defaults: Record<
    ShowbizFashionProductType,
    { name: string; price: number; cost: number; qty: number }
  > = {
    shoes: {
      name: `${brandPrefix} ${subStyle} 0${idx + 1}`,
      price: 185,
      cost: 62,
      qty: 350,
    },
    tops: {
      name: `${brandPrefix} ${subStyle} 0${idx + 1}`,
      price: 115,
      cost: 36,
      qty: 450,
    },
    bottoms_set: {
      name: `${brandPrefix} ${subStyle} 0${idx + 1}`,
      price: 130,
      cost: 42,
      qty: 320,
    },
    accessories: {
      name: `${brandPrefix} ${subStyle} 0${idx + 1}`,
      price: 75,
      cost: 22,
      qty: 500,
    },
    custom: {
      name: `${brandPrefix} Limited Drop 0${idx + 1}`,
      price: 150,
      cost: 50,
      qty: 300,
    },
  };
  const d = defaults[productType];
  return {
    id: `draft_item_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
    name: d.name,
    productType,
    subStyle,
    unitPriceUsd: d.price,
    unitCostUsd: d.cost,
    batchQty: d.qty,
    soldQty: 0,
    imageMeta: {
      objectType: `${SHOWBIZ_FASHION_LINE_LABELS[productType]} (${subStyle})`,
    },
  };
}

const STUDIO_SLOT_LABELS: Record<PersonalStudioEquipmentSlotType, string> = {
  mic: 'Micro & Preamp',
  mixer: 'Bàn Mixer / Interface',
  acoustic: 'Cách âm & Loa kiểm âm',
  mastering: 'Hệ thống Mastering',
  instrument: 'Nhạc cụ & Synth',
  catalog: 'Master Catalog',
  other: 'Phụ kiện Studio',
};

type BankActionDrawer = 'none' | 'record' | 'transfer' | 'new_venture';
type BankInnerTab = 'ventures' | 'assets' | 'ledger';

export const ShowbizBankBusinessApp: React.FC<ShowbizBankBusinessAppProps> = React.memo(({
  state,
  phone,
  economy,
  onOpenContracts,
  onOpenStocks,
  onOpenFlagshipShop,
  onOpenDistributorWithWav,
  onAdvanceStoryClock,
  onOpenLightbox,
  onUpdateEconomy,
  onBridgeToStory,
  onPublishShowcasePost,
  onShowBanner,
}) => {
  const mc = useMemo(
    () => getShowbizMcProfile(state),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      state.player,
      state.companions,
      state.activeCompanionId,
      state.activeStoryCompanionId,
      state.portraitBank?.portraits,
      state.showbizPhone?.customDisplayName,
      state.showbizPhone?.customHandle,
    ],
  );
  const [accountMode, setAccountMode] =
    useState<ShowbizBankAccountMode>('personal');
  const [innerTab, setInnerTab] = useState<BankInnerTab>('ventures');
  const [drawer, setDrawer] = useState<BankActionDrawer>('none');
  const [ledgerFilter, setLedgerFilter] = useState<'all' | 'personal' | 'company'>('all');
  const [ledgerDirection, setLedgerDirection] = useState<'all' | 'in' | 'out'>('all');
  const [ledgerExpanded, setLedgerExpanded] = useState(false);

  // Company founding form (only shown when company is not yet founded)
  const companyFounded = Boolean(economy.companyFounded);
  const defaultCompanyMeta = useMemo(
    () => makeCompanyTicker(mc.name || mc.realName),
    [mc.name, mc.realName],
  );
  const [companyNameDraft, setCompanyNameDraft] = useState(
    economy.companyName || defaultCompanyMeta.companyName,
  );
  const [companyTickerDraft, setCompanyTickerDraft] = useState(
    economy.companyTicker || defaultCompanyMeta.ticker,
  );
  const [companySeedDraft, setCompanySeedDraft] = useState<number>(0);
  const estimatedIpoUsd = useMemo(
    () =>
      computeInitialBrandSharePriceUsd(
        state,
        phone,
        companyNameDraft || economy.companyName || defaultCompanyMeta.companyName,
      ),
    [state, phone, companyNameDraft, economy.companyName, defaultCompanyMeta.companyName],
  );

  // Record income/expense form
  const [txDir, setTxDir] = useState<'in' | 'out'>('in');
  const [txAmount, setTxAmount] = useState<number>(15000);
  const [txTitle, setTxTitle] = useState('');
  const [txNote, setTxNote] = useState('');

  // Internal transfer form
  const [transferAmount, setTransferAmount] = useState<number>(20000);

  // New business venture / Fashion BST multi-slot builder state
  const [templatesExpanded, setTemplatesExpanded] = useState(false);
  const [ventureCategory, setVentureCategory] =
    useState<ShowbizBusinessCategory>('fashion_brand');
  const [ventureName, setVentureName] = useState('');
  const [ventureCapital, setVentureCapital] = useState<number>(30000);
  const [ventureDropCode, setVentureDropCode] = useState('BST-01');
  const [ventureFashionLine, setVentureFashionLine] =
    useState<ShowbizFashionProductType>('shoes');
  const [ventureItems, setVentureItems] = useState<ShowbizVentureProductItem[]>(
    () => [createDefaultFashionDraftItem('shoes', 0, mc.name || 'Wavy')],
  );
  const [ventureMarketingUsd, setVentureMarketingUsd] = useState<number>(3500);
  const [ventureOperatingPerCycleUsd, setVentureOperatingPerCycleUsd] =
    useState<number>(650);
  const [ventureMaxSlots, setVentureMaxSlots] = useState<number>(DEFAULT_FASHION_MAX_SLOTS);
  const [ventureMaxUnitsCap, setVentureMaxUnitsCap] = useState<number>(
    DEFAULT_FASHION_MAX_UNITS_CAP,
  );
  const [ventureAiDemandScore, setVentureAiDemandScore] = useState<number | undefined>(undefined);
  const [ventureAiProjectionNote, setVentureAiProjectionNote] = useState('');
  const [ventureEstimating, setVentureEstimating] = useState(false);
  const [ventureCoverImageData, setVentureCoverImageData] = useState('');
  const [ventureCoverThumbData, setVentureCoverThumbData] = useState('');
  const [ventureMetaColors, setVentureMetaColors] = useState('');
  const [ventureMetaStyle, setVentureMetaStyle] = useState('');
  const [ventureMetaDetails, setVentureMetaDetails] = useState('');
  const [ventureDropConceptNote, setVentureDropConceptNote] = useState('');
  const [newBstSmartSplitOpen, setNewBstSmartSplitOpen] = useState(false);
  const [draftSavedTargetVentureId, setDraftSavedTargetVentureId] = useState<string | null>(null);
  const [savedDraftItemMap, setSavedDraftItemMap] = useState<
    Record<string, { ventureId: string; itemId: string }>
  >({});

  // Inline fashion product studio (Quick catalog + Custom design + Expert review) per active venture
  const [editingVentureId, setEditingVentureId] = useState<string | null>(null);
  const [editingStudioTab, setEditingStudioTab] = useState<VentureStudioTab>('custom');
  const [editingStudioItem, setEditingStudioItem] = useState<ShowbizVentureProductItem | null>(
    null,
  );
  const [expandedReviewItemId, setExpandedReviewItemId] = useState<string | null>(null);
  const [aiAppraisingItemId, setAiAppraisingItemId] = useState<string | null>(null);
  const [confirmDeleteItemId, setConfirmDeleteItemId] = useState<string | null>(null);
  const [confirmReleaseItemId, setConfirmReleaseItemId] = useState<string | null>(null);
  const [confirmReleaseAllVentureId, setConfirmReleaseAllVentureId] = useState<string | null>(null);
  const [releaseAllBridgeStory, setReleaseAllBridgeStory] = useState(true);
  const [releaseAllPublishMxh, setReleaseAllPublishMxh] = useState(true);
  const [releaseAllUnlockLocked, setReleaseAllUnlockLocked] = useState(false);
  const [lockGroupByVenture, setLockGroupByVenture] = useState<
    Record<string, VentureItemLockGroup>
  >({});

  const ventureCoverInputRef = useRef<HTMLInputElement | null>(null);
  const draftItemImgInputRef = useRef<HTMLInputElement | null>(null);
  const pendingDraftItemIdRef = useRef<string | null>(null);
  const existingItemImgInputRef = useRef<HTMLInputElement | null>(null);
  const pendingExistingUploadRef = useRef<
    { kind: 'venture_cover'; ventureId: string } | { kind: 'item_img'; ventureId: string; itemId: string } | null
  >(null);

  // Real Estate / Garage / Equipment / Wardrobe & Fashion Shop sub-views inside Assets tab
  const [assetSubView, setAssetSubView] = useState<'wardrobe' | 'realestate' | 'garage' | 'equipment'>('wardrobe');
  const [selectedShopHouseId, setSelectedShopHouseId] = useState<string | null>(null);
  const [ventureFashionHouseId, setVentureFashionHouseId] = useState<string>(() =>
    makeMcOwnHouseId(economy.companyName || 'Wavy Atelier'),
  );
  const [showReMarket, setShowReMarket] = useState(false);
  const [reRegionFilter, setReRegionFilter] = useState<
    'all' | 'us_la' | 'korea' | 'japan' | 'china' | 'europe' | 'other'
  >('all');
  const [rePriceFilter, setRePriceFilter] = useState<
    'all' | 'under_5m' | '5m_20m' | 'ultra_20m'
  >('all');
  const [activeReDealId, setActiveReDealId] = useState<string | null>(null);
  const [reDealMode, setReDealMode] = useState<'direct' | 'lawyer'>('lawyer');
  const [reLawyerName, setReLawyerName] = useState('Luật sư Daniel Kwon');
  const [reLawyerNote, setReLawyerNote] = useState(
    'Ủy quyền thẩm định pháp lý, đàm phán kín, thanh toán qua quỹ ủy thác & hoàn tất sang tên bảo mật danh tính',
  );
  const [reBridgeAfterBuy, setReBridgeAfterBuy] = useState(true);
  const reRegionFilterDrag = useHorizontalDragScroll();
  const [showCarMarket, setShowCarMarket] = useState(false);
  const [showStudioMarket, setShowStudioMarket] = useState(false);
  const [carMarketFilter, setCarMarketFilter] = useState<
    'all' | PersonalGarageVehicle['vehicleType']
  >('all');
  const carMarketFilterDrag = useHorizontalDragScroll();
  const [newEqName, setNewEqName] = useState('');
  const [newEqCat, setNewEqCat] =
    useState<PersonalStudioEquipmentItem['category']>('studio');
  const [newEqValue, setNewEqValue] = useState<number>(15000);
  const [newEqPurchaseReal, setNewEqPurchaseReal] = useState(true);

  // Interactive Studio Room & Recording (.wav) state
  const [studioRoomOpen, setStudioRoomOpen] = useState(true);
  const [editingStudioName, setEditingStudioName] = useState(false);
  const [studioNameDraft, setStudioNameDraft] = useState(
    economy.studioName || 'Phòng thu Studio riêng',
  );
  const [recordDrawerOpen, setRecordDrawerOpen] = useState(false);
  const [wavTitle, setWavTitle] = useState('');
  const [wavGenre, setWavGenre] = useState('Hip-Hop / R&B');
  const [wavLyrics, setWavLyrics] = useState('');
  const [wavDurationMinutes, setWavDurationMinutes] = useState<number>(180);
  const [wavDoArrange, setWavDoArrange] = useState(true);
  const [wavDoMix, setWavDoMix] = useState(true);
  const [wavDoMaster, setWavDoMaster] = useState(true);
  const [wavArrangementNote, setWavArrangementNote] = useState('');
  const [wavCoverAvatar, setWavCoverAvatar] = useState<string | undefined>(undefined);
  const [wavCoverThumb, setWavCoverThumb] = useState<string | undefined>(undefined);
  const [wavCoverDesc, setWavCoverDesc] = useState('');
  const [wavFeaturingArtist, setWavFeaturingArtist] = useState('');
  const [wavFeaturingRole, setWavFeaturingRole] = useState('');
  const [wavBridgeToStory, setWavBridgeToStory] = useState(true);
  const [expandedWavId, setExpandedWavId] = useState<string | null>(null);

  const wavCoverInputRef = useRef<HTMLInputElement | null>(null);
  const assetImageInputRef = useRef<HTMLInputElement | null>(null);
  const pendingImageTargetRef = useRef<{
    kind: 'realestate' | 'garage' | 'equipment';
    id: string;
  } | null>(null);

  const netWorth = useMemo(
    () => computeShowbizNetWorthSummary(economy),
    [economy],
  );
  const studioMetrics = useMemo(
    () => computeShowbizStudioMetrics(economy),
    [economy],
  );
  const studioWavFiles = economy.studioWavFiles || [];
  const previewWavQuality = useMemo(
    () =>
      computeWavQualityFromStages(
        studioMetrics.audioQualityScore,
        wavDoMix ? 'mixed' : 'raw',
        wavDoMaster ? 'mastered' : 'unmastered',
        wavDoArrange ? 'arranged' : 'draft',
      ),
    [studioMetrics.audioQualityScore, wavDoMix, wavDoMaster, wavDoArrange],
  );

  const activeContractsCount = useMemo(
    () =>
      (economy.contracts || []).filter((c) => c.status === 'active').length,
    [economy.contracts],
  );
  const pendingOffersCount = useMemo(
    () =>
      (economy.contracts || []).filter(
        (c) => c.status === 'offer' || c.status === 'negotiating',
      ).length,
    [economy.contracts],
  );

  const ownedWardrobe = economy.wardrobe || [];
  const ownedRealEstate = economy.realEstate || [];
  const ownedGarage = economy.garage || [];
  const ownedEquipment = economy.equipmentCatalog || [];
  const totalAssetItemCount =
    ownedWardrobe.length + ownedRealEstate.length + ownedGarage.length + ownedEquipment.length;

  const flagshipSummary = useMemo(
    () => getFlagshipStoreSummary(economy),
    [economy],
  );

  const handleOpenFashionHouseShop = (houseId?: string, houseName?: string) => {
    const resolved = resolveFashionHouseTarget(economy, houseId, houseName);
    if (onOpenFlagshipShop) {
      onOpenFlagshipShop(resolved.brandId);
      return;
    }
    setSelectedShopHouseId(resolved.brandId);
    setAssetSubView('wardrobe');
    setInnerTab('assets');
  };

  const activeBalance =
    accountMode === 'company'
      ? economy.companyBalanceUsd
      : economy.personalBalanceUsd;

  const selectedTemplate = useMemo(
    () =>
      SHOWBIZ_BUSINESS_TEMPLATES.find((t) => t.category === ventureCategory) ||
      SHOWBIZ_BUSINESS_TEMPLATES[0],
    [ventureCategory],
  );

  const visibleTransactions = useMemo(() => {
    return economy.transactions.filter((t) => {
      if (ledgerFilter !== 'all' && t.account !== ledgerFilter) return false;
      if (ledgerDirection === 'in' && t.amountUsd < 0) return false;
      if (ledgerDirection === 'out' && t.amountUsd >= 0) return false;
      return true;
    });
  }, [economy.transactions, ledgerFilter, ledgerDirection]);

  const displayedTransactions = ledgerExpanded
    ? visibleTransactions.slice(0, 40)
    : visibleTransactions.slice(0, 8);

  const handleSelectTemplate = (tpl: (typeof SHOWBIZ_BUSINESS_TEMPLATES)[number]) => {
    setVentureCategory(tpl.category);
    setVentureName(tpl.name);
    setVentureCapital(tpl.minCapitalUsd);
    setTemplatesExpanded(false);
  };

  const handleRecordTx = () => {
    const res = recordShowbizBankTransaction(economy, {
      account: accountMode,
      direction: txDir,
      amountUsd: txAmount,
      title: txTitle,
      note: txNote,
      type: txDir === 'in' ? 'income' : 'expense',
    });
    if (!res.ok) {
      onShowBanner?.(res.error, 'err');
      return;
    }
    onUpdateEconomy(() => res.nextEconomy);
    setTxTitle('');
    setTxNote('');
    setDrawer('none');
    onShowBanner?.('Đã ghi nhận giao dịch vào sổ ngân hàng.', 'info');
  };

  const handleFoundCompany = (bridgeAfter = false) => {
    const res = foundMainShowbizCompany(state, phone, economy, {
      companyName: companyNameDraft || defaultCompanyMeta.companyName,
      ticker: companyTickerDraft || defaultCompanyMeta.ticker,
      seedCapitalFromPersonalUsd: companySeedDraft > 0 ? companySeedDraft : 0,
      source: 'manual',
    });
    if (!res.ok) {
      onShowBanner?.(res.error, 'err');
      return;
    }
    onUpdateEconomy(() => res.nextEconomy);
    setCompanySeedDraft(0);
    onShowBanner?.(
      `Đã thành lập ${res.nextEconomy.companyName} và mở giao dịch ${res.stock.symbol} ở mức khởi điểm ${formatUsd(res.stock.priceUsd)}.`,
      'info',
    );
    if (bridgeAfter) {
      onBridgeToStory(
        `[Cập nhật từ Điện thoại Showbiz — Thành lập Công ty]\n${mc.name} chính thức thành lập công ty riêng mang tên "${res.nextEconomy.companyName}" (mã cổ phiếu thương hiệu ${res.stock.symbol}, giá mở sàn khởi điểm ${formatUsd(res.stock.priceUsd)}). Hãy đưa sự kiện lập công ty này vào diễn biến truyện một cách tự nhiên.`,
      );
    }
  };

  const handleTransfer = () => {
    if (!companyFounded) {
      onShowBanner?.(
        'Bạn chưa thành lập công ty. Hãy mở công ty trước khi chuyển vốn quỹ doanh nghiệp.',
        'err',
      );
      setAccountMode('company');
      setDrawer('none');
      return;
    }
    const res = transferBetweenShowbizAccounts(
      economy,
      accountMode,
      transferAmount,
    );
    if (!res.ok) {
      onShowBanner?.(res.error, 'err');
      return;
    }
    onUpdateEconomy(() => res.nextEconomy);
    setDrawer('none');
    onShowBanner?.(
      accountMode === 'personal'
        ? `Đã chuyển ${formatUsd(transferAmount)} sang quỹ ${economy.companyName}.`
        : `Đã rút ${formatUsd(transferAmount)} về Tài khoản cá nhân.`,
      'info',
    );
  };

  const isFashionBuilderMode = ventureCategory === 'fashion_brand';

  const newBstFootwearOptions = useMemo(
    () =>
      collectAvailableLabFootwearOptions({
        ventures: economy.ventures,
        currentVentureId: draftSavedTargetVentureId || undefined,
        currentVentureName: ventureName.trim() || 'BST đang tạo',
        extraDraftItems: ventureItems,
      }),
    [economy.ventures, draftSavedTargetVentureId, ventureName, ventureItems],
  );

  const draftBstSummary = useMemo(() => {
    const prodCost = ventureItems.reduce(
      (sum, it) => sum + Math.max(0, it.unitCostUsd) * Math.max(0, it.batchQty),
      0,
    );
    const itemMarketingCost = ventureItems.reduce(
      (sum, it) => sum + Math.max(0, it.marketingCostUsd || 0),
      0,
    );
    const itemOperatingCost = ventureItems.reduce(
      (sum, it) => sum + Math.max(0, it.operatingCostPerCycleUsd || 0),
      0,
    );
    const estRev = ventureItems.reduce(
      (sum, it) => sum + Math.max(0, it.unitPriceUsd) * Math.max(0, it.batchQty),
      0,
    );
    const totalBatch = ventureItems.reduce(
      (sum, it) => sum + Math.max(0, it.batchQty),
      0,
    );
    const totalMarketing = Math.max(0, ventureMarketingUsd) + itemMarketingCost;
    const totalOperating = Math.max(0, ventureOperatingPerCycleUsd) + itemOperatingCost;
    const totalUpfront = prodCost + totalMarketing + totalOperating;
    const estGrossProfit = estRev - totalUpfront;
    return {
      prodCost,
      totalMarketing,
      totalOperating,
      estRev,
      totalBatch,
      totalUpfront,
      estGrossProfit,
    };
  }, [ventureItems, ventureMarketingUsd, ventureOperatingPerCycleUsd]);

  const handleUpdateDraftItem = (
    itemId: string,
    patch: Partial<ShowbizVentureProductItem>,
  ) => {
    setVentureItems((prev) =>
      prev.map((it) => (it.id === itemId ? { ...it, ...patch } : it)),
    );
  };

  const handleAddDraftItem = (type?: ShowbizFashionProductType) => {
    const t = type || ventureFashionLine;
    const labCat: ShowbizLabCategory =
      t === 'shoes' ? 'footwear' : t === 'accessories' ? 'jewelry' : 'apparel';
    const cleanDraft = createCleanLabDraft(labCat, {
      projectMaxUnitsCap: ventureMaxUnitsCap || DEFAULT_FASHION_MAX_UNITS_CAP,
    });
    const newItem = buildVentureProductItemFromLabDraft(cleanDraft, {
      origin: 'manual',
    });
    setVentureItems((prev) => [...prev, newItem]);
  };

  const handleResetDraftItemCategory = (itemId: string, nextCat: ShowbizLabCategory) => {
    const cleanDraft = createCleanLabDraft(nextCat, {
      projectMaxUnitsCap: ventureMaxUnitsCap || DEFAULT_FASHION_MAX_UNITS_CAP,
    });
    const fresh = buildVentureProductItemFromLabDraft(cleanDraft, {
      id: itemId,
      origin: 'manual',
    });
    setVentureItems((prev) => prev.map((it) => (it.id === itemId ? fresh : it)));
  };

  const handleImportSmartSplitToNewBst = (payload: {
    drafts: LabProductFormDraft[];
    dropConceptNote: string;
    detectedDropName?: string;
    autoExpandCaps: boolean;
    bridgeToStory: boolean;
    publishToMxh: boolean;
  }): boolean => {
    const built = payload.drafts.map((d) =>
      buildVentureProductItemFromLabDraft(d, { origin: 'custom_design' }),
    );
    if (built.length === 0) return false;
    setVentureItems((prev) => {
      const nonEmptyPrev = prev.filter((it) => it.name.trim().length > 0 && !/^Wavy (Sneaker|Hoodie|Trousers|Cap|Limited) 01$/i.test(it.name.trim()));
      const merged = [...nonEmptyPrev, ...built].slice(0, 24);
      setVentureMaxSlots((cur) => Math.max(cur, merged.length));
      const totalUnits = merged.reduce((s, x) => s + Math.max(0, x.batchQty), 0);
      setVentureMaxUnitsCap((cur) => Math.max(cur, totalUnits));
      return merged;
    });
    if (payload.dropConceptNote.trim()) {
      setVentureDropConceptNote(payload.dropConceptNote.trim());
    }
    if (!ventureName.trim() && payload.detectedDropName) {
      setVentureName(payload.detectedDropName);
    }
    onShowBanner?.(
      `Đã đưa ${built.length} mẫu từ bộ tách ý tưởng vào form BST mới.`,
      'info',
    );
    return true;
  };

  const handleRemoveDraftItem = (itemId: string) => {
    setVentureItems((prev) => prev.filter((it) => it.id !== itemId));
    setSavedDraftItemMap((prev) => {
      if (!prev[itemId]) return prev;
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
  };

  /**
   * Lưu RIÊNG từng mẫu từ form Tạo BST mới vào BST ở trạng thái chưa mở bán (sold = 0),
   * tách hẳn khỏi nút "Mở bán BST" và không chặn hay ép qua đánh giá.
   */
  const handleSaveSingleDraftItemToBst = (it: ShowbizVentureProductItem): boolean => {
    const cleanName = (it.name || '').trim();
    if (!cleanName) {
      onShowBanner?.('Hãy nhập tên mẫu sản phẩm trước khi bấm Lưu mẫu.', 'err');
      return false;
    }
    const batchQty = Math.max(1, Math.round(Number(it.batchQty) || 0));
    const unitPriceUsd = Math.max(1, Number(it.unitPriceUsd) || 0);
    const labCat = inferLabCategoryFromItem(it);
    const resolvedTier: ShowbizProductTier =
      it.tier === 'limited' || it.tier === 'collab' ? it.tier : 'gr';
    const ownHouseId = makeMcOwnHouseId(economy.companyName || `${mc.name || 'Wavy'} Atelier`);
    const resolvedHouseId = ventureFashionHouseId || ownHouseId;
    const resolvedHouseName =
      resolvedHouseId === ownHouseId
        ? economy.companyName || `${mc.name || 'Wavy'} Atelier`
        : REAL_FASHION_HOUSES.find((h) => h.id === resolvedHouseId)?.name ||
          economy.companyName ||
          `${mc.name || 'Wavy'} Atelier`;

    const cleanItem: ShowbizVentureProductItem = {
      ...it,
      name: cleanName.slice(0, 90),
      labCategory: labCat,
      productType: mapLabCategoryToProductType(labCat, it.itemTypeLabel || it.subStyle, cleanName),
      tier: resolvedTier,
      styleVibe: PRODUCT_TIER_META[resolvedTier].label,
      batchQty,
      unitPriceUsd: Number(unitPriceUsd.toFixed(2)),
      unitCostUsd: Number(Math.max(0, Number(it.unitCostUsd) || 0).toFixed(2)),
      soldQty: 0,
      releaseStatus: 'unreleased',
      ...(labCat === 'apparel' && it.linkedFootwearId
        ? { linkedFootwearId: it.linkedFootwearId }
        : { linkedFootwearId: undefined }),
      ...(labCat === 'apparel' && it.linkedFootwearName
        ? { linkedFootwearName: it.linkedFootwearName }
        : { linkedFootwearName: undefined }),
      fashionHouseId: resolvedHouseId,
      fashionHouseName: resolvedHouseName,
    };

    // 1. If this draft card was already saved to an active BST, update it in place
    const savedRef = savedDraftItemMap[it.id];
    if (savedRef) {
      const targetV = economy.ventures.find(
        (v) => v.id === savedRef.ventureId && v.status !== 'exited',
      );
      if (targetV && (targetV.items || []).some((x) => x.id === savedRef.itemId)) {
        const curCap = getVentureCapacityInfo(targetV);
        const updRes = updateProductItemInShowbizVenture(
          economy,
          targetV.id,
          savedRef.itemId,
          cleanItem,
          {
            overrideMaxTotalUnitsCap: Math.max(
              curCap.maxUnits,
              curCap.usedUnits + batchQty,
              ventureMaxUnitsCap || DEFAULT_FASHION_MAX_UNITS_CAP,
            ),
          },
        );
        if (!updRes.ok) {
          onShowBanner?.(updRes.error, 'err');
          return false;
        }
        onUpdateEconomy(() => updRes.nextEconomy);
        onShowBanner?.(
          `Đã cập nhật mẫu "${updRes.savedItem.name}" (${PRODUCT_TIER_META[resolvedTier].shortLabel} · SL ${batchQty.toLocaleString('en-US')} · chưa mở bán) trong "${targetV.name}".`,
          'info',
        );
        return true;
      }
    }

    // 2. Find existing target BST (tracked draftTargetVentureId or matching active fashion BST name/code)
    const typedNameLow = ventureName.trim().toLowerCase();
    const typedCodeLow = ventureDropCode.trim().toLowerCase();
    const existingTarget =
      (draftSavedTargetVentureId
        ? economy.ventures.find(
            (v) => v.id === draftSavedTargetVentureId && v.status !== 'exited',
          )
        : undefined) ||
      (typedNameLow
        ? economy.ventures.find(
            (v) =>
              v.category === 'fashion_brand' &&
              v.status !== 'exited' &&
              (v.name.trim().toLowerCase() === typedNameLow ||
                (typedCodeLow && (v.dropCode || '').trim().toLowerCase() === typedCodeLow)),
          )
        : undefined);

    if (existingTarget) {
      const curCap = getVentureCapacityInfo(existingTarget);
      const addRes = addProductItemToShowbizVenture(economy, existingTarget.id, cleanItem, {
        autoExpandSlots: true,
        overrideMaxTotalUnitsCap: Math.max(
          curCap.maxUnits,
          curCap.usedUnits + batchQty,
          ventureMaxUnitsCap || DEFAULT_FASHION_MAX_UNITS_CAP,
        ),
        dropConceptNote: ventureDropConceptNote.trim() || undefined,
      });
      if (!addRes.ok) {
        onShowBanner?.(addRes.error, 'err');
        return false;
      }
      onUpdateEconomy(() => addRes.nextEconomy);
      setDraftSavedTargetVentureId(existingTarget.id);
      setSavedDraftItemMap((prev) => ({
        ...prev,
        [it.id]: { ventureId: existingTarget.id, itemId: addRes.addedItem.id },
      }));
      onShowBanner?.(
        `Đã lưu mẫu "${addRes.addedItem.name}" (${PRODUCT_TIER_META[resolvedTier].shortLabel} · 0/${batchQty.toLocaleString('en-US')} sp · chưa mở bán) vào BST "${existingTarget.name}".`,
        'info',
      );
      return true;
    }

    // 3. Create BST container with just this 1 unreleased sample (sold = 0)
    const stamp = getStoryClockStamp(state.memory?.storyClock);
    const tpl = SHOWBIZ_BUSINESS_TEMPLATES.find((t) => t.category === 'fashion_brand');
    const itemFin = computeProductFinancials(cleanItem);
    const launchRes = launchShowbizBusinessVenture(economy, {
      name:
        ventureName.trim() ||
        `${mc.name} ${SHOWBIZ_FASHION_LINE_LABELS[ventureFashionLine]} Drop`,
      category: 'fashion_brand',
      account: accountMode,
      capitalUsd: itemFin.totalCapitalUsd,
      monthlyYieldPct: tpl?.defaultYieldPct,
      riskLevel: tpl?.riskLevel,
      dropCode: ventureDropCode.trim() || undefined,
      dropConceptNote: ventureDropConceptNote.trim() || undefined,
      fashionLine: ventureFashionLine,
      fashionHouseId: resolvedHouseId,
      fashionHouseName: resolvedHouseName,
      items: [cleanItem],
      maxProductSlots: Math.max(ventureItems.length, Math.round(ventureMaxSlots || DEFAULT_FASHION_MAX_SLOTS)),
      maxTotalUnitsCap: Math.max(
        draftBstSummary.totalBatch || batchQty,
        Math.round(ventureMaxUnitsCap || DEFAULT_FASHION_MAX_UNITS_CAP),
      ),
      marketingCostUsd: 0,
      operatingCostPerCycleUsd: 0,
      coverImageData: ventureCoverImageData || cleanItem.imageData || undefined,
      coverThumbData: ventureCoverThumbData || cleanItem.thumbData || undefined,
      initialStoryDayKey: stamp.dayKey,
    });
    if (!launchRes.ok) {
      onShowBanner?.(launchRes.error, 'err');
      return false;
    }
    onUpdateEconomy(() => launchRes.nextEconomy);
    setDraftSavedTargetVentureId(launchRes.venture.id);
    const savedId = launchRes.venture.items?.[0]?.id || cleanItem.id;
    setSavedDraftItemMap((prev) => ({
      ...prev,
      [it.id]: { ventureId: launchRes.venture.id, itemId: savedId },
    }));
    onShowBanner?.(
      `Đã lưu mẫu "${cleanItem.name}" (${PRODUCT_TIER_META[resolvedTier].shortLabel} · 0/${batchQty.toLocaleString('en-US')} sp · chưa mở bán) vào BST "${launchRes.venture.name}".`,
      'info',
    );
    return true;
  };

  const handleSaveSingleSmartSplitToNewBst = (payload: {
    draft: LabProductFormDraft;
    dropConceptNote: string;
    autoExpandCaps: boolean;
    bridgeToStory: boolean;
    publishToMxh: boolean;
  }): boolean => {
    const built = buildVentureProductItemFromLabDraft(payload.draft, {
      origin: 'custom_design',
      releaseStatus: 'unreleased',
      soldQty: 0,
    });
    if (payload.dropConceptNote.trim() && !ventureDropConceptNote.trim()) {
      setVentureDropConceptNote(payload.dropConceptNote.trim());
    }
    return handleSaveSingleDraftItemToBst(built);
  };

  const handleVentureCoverFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const bundle = await compressMusicCoverBundle(file);
      setVentureCoverImageData(bundle.coverAvatarData || '');
      setVentureCoverThumbData(bundle.coverThumbData || '');
      onShowBanner?.('Đã tải ảnh bìa BST / Dự án.', 'info');
    } catch (err) {
      onShowBanner?.(
        err instanceof Error ? err.message : 'Không xử lý được ảnh.',
        'err',
      );
    }
  };

  const handleDraftItemImageFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    const itemId = pendingDraftItemIdRef.current;
    pendingDraftItemIdRef.current = null;
    if (!file || !itemId) return;
    try {
      const bundle = await compressMusicCoverBundle(file);
      handleUpdateDraftItem(itemId, {
        imageData: bundle.coverAvatarData || '',
        thumbData: bundle.coverThumbData || '',
      });
      onShowBanner?.('Đã gắn ảnh mẫu sản phẩm.', 'info');
    } catch (err) {
      onShowBanner?.(
        err instanceof Error ? err.message : 'Không xử lý được ảnh mẫu.',
        'err',
      );
    }
  };

  const handleExistingUploadFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    const target = pendingExistingUploadRef.current;
    pendingExistingUploadRef.current = null;
    if (!file || !target) return;
    try {
      const bundle = await compressMusicCoverBundle(file);
      if (target.kind === 'venture_cover') {
        onUpdateEconomy((prev) =>
          updateShowbizBusinessVenture(prev, target.ventureId, {
            coverImageData: bundle.coverAvatarData || '',
            coverThumbData: bundle.coverThumbData || '',
          }),
        );
        onShowBanner?.('Đã cập nhật ảnh đại diện dự án / BST.', 'info');
      } else if (target.kind === 'item_img') {
        onUpdateEconomy((prev) => {
          const v = prev.ventures.find((x) => x.id === target.ventureId);
          if (!v || !v.items) return prev;
          const nextItems = v.items.map((it) =>
            it.id === target.itemId
              ? {
                  ...it,
                  imageData: bundle.coverAvatarData || '',
                  thumbData: bundle.coverThumbData || '',
                }
              : it,
          );
          return updateShowbizBusinessVenture(prev, target.ventureId, {
            items: nextItems,
          });
        });
        onShowBanner?.('Đã cập nhật ảnh sản phẩm trong BST.', 'info');
      }
    } catch (err) {
      onShowBanner?.(
        err instanceof Error ? err.message : 'Không xử lý được ảnh.',
        'err',
      );
    }
  };

  const handleRunAiEstimate = async () => {
    if (ventureEstimating) return;
    setVentureEstimating(true);
    try {
      const itemsToEstimate =
        ventureItems.length > 0
          ? ventureItems
          : [createDefaultFashionDraftItem(ventureFashionLine, 0, mc.name || 'Wavy')];
      const est = await estimateFashionVentureWithAi(state, phone, {
        name: ventureName || `${mc.name} ${SHOWBIZ_FASHION_LINE_LABELS[ventureFashionLine]} Drop`,
        category: ventureCategory,
        fashionLine: ventureFashionLine,
        items: itemsToEstimate,
      });
      const byId = new Map(est.items.map((x) => [x.id, x]));
      setVentureItems(
        itemsToEstimate.map((it) => {
          const patch = byId.get(it.id);
          return patch
            ? {
                ...it,
                unitPriceUsd: patch.unitPriceUsd,
                unitCostUsd: patch.unitCostUsd,
                batchQty: patch.batchQty,
              }
            : it;
        }),
      );
      setVentureMarketingUsd(est.marketingCostUsd);
      setVentureOperatingPerCycleUsd(est.operatingCostPerCycleUsd);
      setVentureAiDemandScore(est.aiDemandScore);
      setVentureAiProjectionNote(est.projectionNote);
      onShowBanner?.(
        `${est.source === 'ai' ? 'AI' : 'Hệ thống'} đã ước tính giá bán, vốn SX & sức mua (${est.aiDemandScore}/100). Bạn vẫn có thể chỉnh tay mọi thông số trước khi mở bán.`,
        'info',
      );
    } finally {
      setVentureEstimating(false);
    }
  };

  const handleLaunchVenture = () => {
    const tpl = SHOWBIZ_BUSINESS_TEMPLATES.find(
      (t) => t.category === ventureCategory,
    );
    const stamp = getStoryClockStamp(state.memory?.storyClock);
    const validItems = isFashionBuilderMode
      ? ventureItems.filter((it) => it.name.trim().length > 0 && it.batchQty > 0 && it.unitPriceUsd > 0)
      : undefined;
    if (isFashionBuilderMode && (!validItems || validItems.length === 0)) {
      onShowBanner?.('Hãy thêm ít nhất 1 mẫu sản phẩm (giày/áo/phụ kiện) cho BST.', 'err');
      return;
    }
    const composedMeta: ShowbizVisualImageMeta | undefined =
      ventureMetaColors.trim() || ventureMetaStyle.trim() || ventureMetaDetails.trim()
        ? {
            objectType: isFashionBuilderMode
              ? `BST Thời trang — ${SHOWBIZ_FASHION_LINE_LABELS[ventureFashionLine]}`
              : getBusinessCategoryLabel(ventureCategory),
            ...(ventureMetaColors.trim() ? { colors: ventureMetaColors.trim() } : {}),
            ...(ventureMetaStyle.trim() ? { styleOrMaterial: ventureMetaStyle.trim() } : {}),
            ...(ventureMetaDetails.trim() ? { keyDetails: ventureMetaDetails.trim() } : {}),
          }
        : undefined;

    const ownHouseId = makeMcOwnHouseId(economy.companyName || `${mc.name || 'Wavy'} Atelier`);
    const resolvedLaunchHouseId = isFashionBuilderMode
      ? ventureFashionHouseId || ownHouseId
      : undefined;
    const resolvedLaunchHouseName = isFashionBuilderMode
      ? resolvedLaunchHouseId === ownHouseId
        ? economy.companyName || `${mc.name || 'Wavy'} Atelier`
        : REAL_FASHION_HOUSES.find((h) => h.id === resolvedLaunchHouseId)?.name ||
          economy.companyName ||
          `${mc.name || 'Wavy'} Atelier`
      : undefined;

    const existingDraftTarget =
      isFashionBuilderMode && draftSavedTargetVentureId
        ? economy.ventures.find(
            (v) => v.id === draftSavedTargetVentureId && v.status !== 'exited',
          )
        : undefined;

    if (existingDraftTarget && validItems) {
      const unsavedItems = validItems.filter((it) => !savedDraftItemMap[it.id]);
      let nextEco = economy;
      let targetVenture = existingDraftTarget;
      if (unsavedItems.length > 0) {
        const curCap = getVentureCapacityInfo(existingDraftTarget);
        const addBatchRes = addBatchProductItemsToShowbizVenture(
          economy,
          existingDraftTarget.id,
          unsavedItems.map((it) => ({ ...it, releaseStatus: 'unreleased', soldQty: 0 })),
          {
            autoExpandSlots: true,
            overrideMaxTotalUnitsCap: Math.max(
              curCap.maxUnits,
              curCap.usedUnits + unsavedItems.reduce((s, x) => s + x.batchQty, 0),
              Math.round(ventureMaxUnitsCap || DEFAULT_FASHION_MAX_UNITS_CAP),
            ),
            dropConceptNote: ventureDropConceptNote.trim() || undefined,
          },
        );
        if (!addBatchRes.ok) {
          onShowBanner?.(addBatchRes.error, 'err');
          return;
        }
        nextEco = addBatchRes.nextEconomy;
        targetVenture = addBatchRes.updatedVenture;
      }
      onUpdateEconomy(() => nextEco);
      setDraftSavedTargetVentureId(null);
      setSavedDraftItemMap({});
      setVentureName('');
      setVentureDropCode(`BST-0${nextEco.ventures.length + 1}`);
      setVentureDropConceptNote('');
      setVentureMaxSlots(DEFAULT_FASHION_MAX_SLOTS);
      setVentureMaxUnitsCap(DEFAULT_FASHION_MAX_UNITS_CAP);
      setVentureCoverImageData('');
      setVentureCoverThumbData('');
      setVentureMetaColors('');
      setVentureMetaStyle('');
      setVentureMetaDetails('');
      setVentureAiDemandScore(undefined);
      setVentureAiProjectionNote('');
      setVentureItems([createDefaultFashionDraftItem(ventureFashionLine, 0, mc.name || 'Wavy')]);
      setTemplatesExpanded(false);
      setDrawer('none');
      setInnerTab('ventures');
      onShowBanner?.(
        `Đã hoàn tất BST "${targetVenture.name}" (${(targetVenture.items || []).length} mẫu · chưa mở bán, bán = 0 tới khi bạn bấm Phát hành).`,
        'info',
      );
      return;
    }

    const res = launchShowbizBusinessVenture(economy, {
      name:
        ventureName.trim() ||
        (isFashionBuilderMode
          ? `${mc.name} ${SHOWBIZ_FASHION_LINE_LABELS[ventureFashionLine]} Drop`
          : tpl?.name || 'Dự án Showbiz mới'),
      category: ventureCategory,
      account: accountMode,
      capitalUsd: isFashionBuilderMode ? draftBstSummary.totalUpfront : ventureCapital,
      monthlyYieldPct: tpl?.defaultYieldPct,
      riskLevel: tpl?.riskLevel,
      dropCode: isFashionBuilderMode ? ventureDropCode.trim() || undefined : undefined,
      dropConceptNote: isFashionBuilderMode
        ? ventureDropConceptNote.trim() || undefined
        : undefined,
      fashionLine: isFashionBuilderMode ? ventureFashionLine : undefined,
      fashionHouseId: resolvedLaunchHouseId,
      fashionHouseName: resolvedLaunchHouseName,
      items: validItems,
      maxProductSlots: isFashionBuilderMode
        ? Math.max(validItems?.length || 1, Math.round(ventureMaxSlots || DEFAULT_FASHION_MAX_SLOTS))
        : undefined,
      maxTotalUnitsCap: isFashionBuilderMode
        ? Math.max(
            draftBstSummary.totalBatch || 100,
            Math.round(ventureMaxUnitsCap || DEFAULT_FASHION_MAX_UNITS_CAP),
          )
        : undefined,
      marketingCostUsd: isFashionBuilderMode ? ventureMarketingUsd : undefined,
      operatingCostPerCycleUsd: isFashionBuilderMode
        ? ventureOperatingPerCycleUsd
        : undefined,
      aiDemandScore: ventureAiDemandScore,
      aiProjectionNote: ventureAiProjectionNote || undefined,
      coverImageData: ventureCoverImageData || validItems?.[0]?.imageData || undefined,
      coverThumbData: ventureCoverThumbData || validItems?.[0]?.thumbData || undefined,
      imageMeta: composedMeta,
      initialStoryDayKey: stamp.dayKey,
    });
    if (!res.ok) {
      onShowBanner?.(res.error, 'err');
      return;
    }
    onUpdateEconomy(() => res.nextEconomy);
    setDraftSavedTargetVentureId(null);
    setSavedDraftItemMap({});
    setVentureName('');
    setVentureDropCode(`BST-0${economy.ventures.length + 2}`);
    setVentureDropConceptNote('');
    setVentureMaxSlots(DEFAULT_FASHION_MAX_SLOTS);
    setVentureMaxUnitsCap(DEFAULT_FASHION_MAX_UNITS_CAP);
    setVentureCoverImageData('');
    setVentureCoverThumbData('');
    setVentureMetaColors('');
    setVentureMetaStyle('');
    setVentureMetaDetails('');
    setVentureAiDemandScore(undefined);
    setVentureAiProjectionNote('');
    setVentureItems([createDefaultFashionDraftItem(ventureFashionLine, 0, mc.name || 'Wavy')]);
    setTemplatesExpanded(false);
    setDrawer('none');
    setInnerTab('ventures');
    onShowBanner?.(
      `Đã khởi chạy ${res.venture.dropCode ? `[${res.venture.dropCode}] ` : ''}"${res.venture.name}" (Giải ngân ${formatUsd(res.venture.investedUsd)})${res.venture.fashionHouseName ? ` · Tự động niêm yết tại Shop ${res.venture.fashionHouseName}` : ''}.`,
      'info',
    );
  };

  const handleSyncVenturesByClock = () => {
    const stamp = getStoryClockStamp(state.memory?.storyClock);
    const res = advanceShowbizVenturesByStoryClock(
      state,
      phone,
      economy,
      stamp.dayKey,
      stamp.dateLabel,
    );
    const flagshipRes = advanceFlagshipBranchesByStoryClock(res.nextEconomy, stamp.dayKey);
    const totalSettled = res.settledCount + flagshipRes.settledCount;
    if (totalSettled <= 0) {
      onShowBanner?.(
        `Tiến độ dự án & chi nhánh Flagship đã khớp với ngày truyện hiện tại (${stamp.dateLabel}). Chuyển sang ngày mới trong truyện hoặc bấm "Chốt kỳ thu tiền" / "Chốt tháng" để quyết toán.`,
        'info',
      );
      return;
    }
    const combinedNet = Number((res.totalNetUsd + flagshipRes.totalNetUsd).toFixed(2));
    const combinedNotes = [...res.summaryNotes, ...flagshipRes.summaryNotes];
    onUpdateEconomy(() => flagshipRes.nextEconomy);
    onShowBanner?.(
      `Đã đồng bộ ngày ${stamp.dateLabel}: ${res.settledCount} dự án${flagshipRes.settledCount > 0 ? ` · ${flagshipRes.settledCount} chi nhánh Flagship` : ''} · Ròng ${formatUsd(combinedNet, { signed: true })}${combinedNotes.length > 0 ? ` (${combinedNotes.slice(0, 2).join(' · ')})` : ''}.`,
      combinedNet >= 0 ? 'info' : 'err',
    );
  };

  const publishSingleItemShowcaseToMxh = (
    venture: ShowbizBusinessVenture,
    item: ShowbizVentureProductItem,
  ) => {
    if (!onPublishShowcasePost) {
      onShowBanner?.('Tính năng đăng MXH đang được kết nối.', 'err');
      return;
    }
    const now = Date.now();
    const stamp = getStoryClockStamp(state.memory?.storyClock);
    const imageData = item.imageData || venture.coverImageData || '';
    const imageThumb = item.thumbData || venture.coverThumbData || '';
    const cat = inferLabCategoryFromItem(item);
    const tierTag = item.tier ? ` · ${PRODUCT_TIER_META[item.tier].label}` : '';
    const linkedShoe = resolveLinkedFootwearDisplayName(item, economy.ventures);
    const isUnreleased = resolveVentureItemReleaseStatus(item) === 'unreleased';
    const designBits = [
      `${LAB_CATEGORY_META[cat].label}${tierTag}`,
      item.itemTypeLabel || item.subStyle ? `Loại: ${item.itemTypeLabel || item.subStyle}` : '',
      item.silhouetteFit ? `Phom: ${item.silhouetteFit}` : '',
      item.material ? `Chất liệu: ${item.material}` : '',
      item.colorPattern ? `Phối màu: ${item.colorPattern}` : '',
      linkedShoe ? `Phối giày Footwear: ${linkedShoe}` : '',
      item.structureOrLinkedPair ? `Chi tiết: ${item.structureOrLinkedPair}` : '',
      item.sizeOrEngraving ? `Kích thước / Khắc: ${item.sizeOrEngraving}` : '',
    ]
      .filter(Boolean)
      .join(' · ');
    const enrichedMeta: ShowbizVisualImageMeta | undefined = item.imageMeta
      ? {
          ...item.imageMeta,
          ...(linkedShoe &&
          !(item.imageMeta.keyDetails || '').toLowerCase().includes(linkedShoe.toLowerCase())
            ? {
                keyDetails: [item.imageMeta.keyDetails, `Phối giày: ${linkedShoe}`]
                  .filter(Boolean)
                  .join(' · '),
              }
            : {}),
        }
      : linkedShoe
        ? {
            objectType: `${LAB_CATEGORY_META[cat].label} · ${item.name}`,
            keyDetails: `Phối giày: ${linkedShoe}`,
          }
        : undefined;
    const metaCaption = formatVisualImageMetaSummary(enrichedMeta);
    const post: ShowbizPhonePost = {
      id: `sb_post_item_${now}_${Math.random().toString(36).slice(2, 5)}`,
      authorId: 'mc',
      authorName: mc.name,
      authorHandle: mc.handle,
      authorRole: mc.role,
      authorType: 'user',
      verified: true,
      authorAvatarData: mc.avatarData,
      isMc: true,
      content: [
        `${isUnreleased ? '👀 HÉ LỘ MẪU CHỜ RA MẮT' : '✨ RA MẮT MẪU'} WAVYS LAB — ${item.name.toUpperCase()} (${venture.name})`,
        designBits,
        item.conceptNote ? `“${item.conceptNote}”` : '',
        `Giá bán lẻ: ${formatUsd(item.unitPriceUsd)} · SL lô ${item.batchQty.toLocaleString('en-US')} sản phẩm${isUnreleased ? ' (chờ mở bán)' : ''}${item.expertReview ? ` · Thẩm định ${item.expertReview.overallScore}/100 (Hạng ${item.expertReview.grade})` : ''}.`,
      ]
        .filter(Boolean)
        .join('\n'),
      ...(imageData ? { imageData, imageUpdatedAt: now } : {}),
      ...(imageThumb ? { coverThumbData: imageThumb } : {}),
      ...(metaCaption ? { imageCaption: metaCaption } : {}),
      ...(enrichedMeta ? { imageMeta: enrichedMeta } : {}),
      locationTag: `${economy.companyName} Atelier`,
      hashtags: [
        venture.dropCode
          ? `#${venture.dropCode.replace(/[^a-zA-Z0-9]/g, '')}`
          : '#WavysLAB',
        `#${(mc.name || 'Wavy').replace(/\s+/g, '')}`,
        `#${LAB_CATEGORY_META[cat].label}`,
      ],
      likes: 1,
      shares: 0,
      likedByMc: true,
      sharedByMc: false,
      comments: [],
      createdAt: now,
      storyClockMinutes: stamp.clockMinutes,
      storyDateLabel: stamp.dateLabel,
      storyDayKey: stamp.dayKey,
    };
    void onPublishShowcasePost(post);
    onShowBanner?.(`Đã đăng giới thiệu "${item.name}" lên MXH.`, 'info');
  };

  const handleCommitStudioItem = (
    venture: ShowbizBusinessVenture,
    params: {
      item: ShowbizVentureProductItem;
      bridgeToStory: boolean;
      publishToMxh: boolean;
      overrideMaxTotalUnitsCap?: number;
      autoExpandSlots?: boolean;
      dropConceptNote?: string;
    },
  ): boolean => {
    const res = addProductItemToShowbizVenture(economy, venture.id, params.item, {
      overrideMaxTotalUnitsCap: params.overrideMaxTotalUnitsCap,
      autoExpandSlots: params.autoExpandSlots,
      dropConceptNote: params.dropConceptNote,
    });
    if (!res.ok) {
      onShowBanner?.(res.error, 'err');
      return false;
    }

    onUpdateEconomy(() => res.nextEconomy);
    const nextCap = getVentureCapacityInfo(res.updatedVenture);
    const item = res.addedItem;
    const reviewNote = item.expertReview
      ? ` · Thẩm định ${item.expertReview.overallScore}/100 (Hạng ${item.expertReview.grade})`
      : '';
    const shopHouseNote = item.fashionHouseName || res.updatedVenture.fashionHouseName || economy.companyName;
    onShowBanner?.(
      `Đã lưu "${item.name}" (${item.batchQty.toLocaleString('en-US')} sp · Tổng vốn SX -${formatUsd(res.productionCostUsd)}${reviewNote} · Shop ${shopHouseNote} · ${nextCap.usedSlots}/${nextCap.maxSlots} mẫu).`,
      'info',
    );

    if (params.publishToMxh && onPublishShowcasePost) {
      publishSingleItemShowcaseToMxh(res.updatedVenture, item);
    }

    if (params.bridgeToStory) {
      onBridgeToStory(
        buildSingleProductStoryPrompt({
          mcName: mc.name || 'Wavy',
          companyName: economy.companyName,
          venture: res.updatedVenture,
          item,
        }),
      );
    }

    return true;
  };

  const handleCommitStudioBatch = (
    venture: ShowbizBusinessVenture,
    params: {
      items: ShowbizVentureProductItem[];
      bridgeToStory: boolean;
      publishToMxh: boolean;
      overrideMaxTotalUnitsCap?: number;
      autoExpandSlots?: boolean;
      dropConceptNote?: string;
    },
  ): boolean => {
    const res = addBatchProductItemsToShowbizVenture(economy, venture.id, params.items, {
      overrideMaxTotalUnitsCap: params.overrideMaxTotalUnitsCap,
      autoExpandSlots: params.autoExpandSlots,
      dropConceptNote: params.dropConceptNote,
    });
    if (!res.ok) {
      onShowBanner?.(res.error, 'err');
      return false;
    }

    onUpdateEconomy(() => res.nextEconomy);
    const totalUnits = res.addedItems.reduce((s, it) => s + it.batchQty, 0);
    onShowBanner?.(
      `Đã lưu ${res.addedItems.length} mẫu mới (${totalUnits.toLocaleString('en-US')} sp · Tổng vốn SX -${formatUsd(res.totalCapitalUsd)}) vào "${res.updatedVenture.name}".`,
      'info',
    );

    if (params.publishToMxh && onPublishShowcasePost && res.addedItems[0]) {
      const now = Date.now();
      const stamp = getStoryClockStamp(state.memory?.storyClock);
      const listSummary = res.addedItems
        .map((it) => {
          const linkedShoe = resolveLinkedFootwearDisplayName(it, res.nextEconomy.ventures);
          const tierTag = it.tier ? ` [${PRODUCT_TIER_META[it.tier].shortLabel}]` : '';
          return `• ${it.name}${tierTag} (${formatUsd(it.unitPriceUsd)} · ${it.batchQty} sp${linkedShoe ? ` · Phối giày: ${linkedShoe}` : ''})`;
        })
        .join('\n');
      const post: ShowbizPhonePost = {
        id: `sb_post_batch_${now}`,
        authorId: 'mc',
        authorName: mc.name,
        authorHandle: mc.handle,
        authorRole: mc.role,
        authorType: 'user',
        verified: true,
        authorAvatarData: mc.avatarData,
        isMc: true,
        content: [
          `🔥 WAVYS LAB DROP — ${res.updatedVenture.name.toUpperCase()} (+${res.addedItems.length} mẫu mới)`,
          res.updatedVenture.dropConceptNote ? res.updatedVenture.dropConceptNote.slice(0, 180) : '',
          listSummary,
        ]
          .filter(Boolean)
          .join('\n'),
        ...(res.updatedVenture.coverImageData
          ? { imageData: res.updatedVenture.coverImageData, imageUpdatedAt: now }
          : {}),
        locationTag: `${economy.companyName} Atelier`,
        hashtags: [
          res.updatedVenture.dropCode
            ? `#${res.updatedVenture.dropCode.replace(/[^a-zA-Z0-9]/g, '')}`
            : '#WavysLAB',
          `#${(mc.name || 'Wavy').replace(/\s+/g, '')}`,
        ],
        likes: 1,
        shares: 0,
        likedByMc: true,
        sharedByMc: false,
        comments: [],
        createdAt: now,
        storyClockMinutes: stamp.clockMinutes,
        storyDateLabel: stamp.dateLabel,
        storyDayKey: stamp.dayKey,
      };
      void onPublishShowcasePost(post);
    }

    if (params.bridgeToStory) {
      const lines = res.addedItems
        .map((it) => {
          const linkedShoe = resolveLinkedFootwearDisplayName(it, res.nextEconomy.ventures);
          return `- ${it.name} (${LAB_CATEGORY_META[inferLabCategoryFromItem(it)].label}${it.tier ? ` · ${PRODUCT_TIER_META[it.tier].shortLabel}` : ''}): giá $${it.unitPriceUsd}, SL ${it.batchQty} sp${it.material ? `, chất liệu ${it.material}` : ''}${it.colorPattern ? `, màu ${it.colorPattern}` : ''}${linkedShoe ? `, phối giày ${linkedShoe}` : ''}`;
        })
        .join('\n');
      onBridgeToStory(
        `[Hé lộ Loạt Mẫu Mới Wavys LAB — ${res.updatedVenture.name}]\n${mc.name || 'Wavy'} vừa lưu ${res.addedItems.length} mẫu mới (${totalUnits.toLocaleString('en-US')} sp · Tổng vốn SX ${formatUsd(res.totalCapitalUsd)} · trạng thái chờ ra mắt) vào BST "${res.updatedVenture.name}":\n${lines}${res.updatedVenture.dropConceptNote ? `\nBối cảnh BST: ${res.updatedVenture.dropConceptNote}` : ''}\nHãy đưa thông tin này vào mạch truyện hiện tại một cách tự nhiên.`,
      );
    }

    return true;
  };

  const handleUpdateStudioItem = (
    venture: ShowbizBusinessVenture,
    params: {
      itemId: string;
      item: ShowbizVentureProductItem;
      overrideMaxTotalUnitsCap?: number;
      bridgeToStory?: boolean;
      publishToMxh?: boolean;
    },
  ): boolean => {
    const res = updateProductItemInShowbizVenture(
      economy,
      venture.id,
      params.itemId,
      params.item,
      { overrideMaxTotalUnitsCap: params.overrideMaxTotalUnitsCap },
    );
    if (!res.ok) {
      onShowBanner?.(res.error, 'err');
      return false;
    }
    onUpdateEconomy(() => res.nextEconomy);
    const deltaNote =
      Math.abs(res.capitalDeltaUsd) >= 0.01
        ? ` · Chênh lệch vốn ${res.capitalDeltaUsd > 0 ? '-' : '+'}${formatUsd(Math.abs(res.capitalDeltaUsd))}`
        : '';
    onShowBanner?.(
      `Đã cập nhật mẫu "${res.savedItem.name}"${deltaNote}.`,
      'info',
    );
    if (params.publishToMxh && onPublishShowcasePost) {
      publishSingleItemShowcaseToMxh(res.updatedVenture, res.savedItem);
    }
    if (params.bridgeToStory) {
      onBridgeToStory(
        buildSingleProductStoryPrompt({
          mcName: mc.name || 'Wavy',
          companyName: economy.companyName,
          venture: res.updatedVenture,
          item: res.savedItem,
        }),
      );
    }
    return true;
  };

  const handleRemoveSavedItem = (venture: ShowbizBusinessVenture, itemId: string) => {
    const res = removeProductItemFromShowbizVenture(economy, venture.id, itemId);
    if (!res.ok) {
      onShowBanner?.(res.error, 'err');
      return;
    }
    onUpdateEconomy(() => res.nextEconomy);
    setConfirmDeleteItemId(null);
    if (editingStudioItem?.id === itemId) setEditingStudioItem(null);
    onShowBanner?.(
      `Đã xóa mẫu "${res.removedItem.name}" khỏi ${venture.name}${res.refundUsd > 0 ? ` (hoàn ${formatUsd(res.refundUsd)})` : ''}.`,
      'info',
    );
  };

  const handleAppraiseSavedItem = (
    venture: ShowbizBusinessVenture,
    item: ShowbizVentureProductItem,
  ) => {
    const bal =
      venture.account === 'company' ? economy.companyBalanceUsd : economy.personalBalanceUsd;
    const cap = getVentureCapacityInfo(venture);
    const itemDraft = createLabDraftFromItem(item, cap.maxUnits);
    const res = evaluateLabProductDesign({
      state,
      phone,
      venture,
      accountBalanceUsd: bal,
      mcName: mc.name || 'Wavy',
      draft: itemDraft,
      editingItem: item,
    });
    onUpdateEconomy((prev) => {
      const targetV = (prev.ventures || []).find((v) => v.id === venture.id);
      if (!targetV || !Array.isArray(targetV.items)) return prev;
      const updatedItems = targetV.items.map((x) =>
        x.id === item.id ? { ...x, expertReview: res.review } : x,
      );
      return updateShowbizBusinessVenture(prev, venture.id, { items: updatedItems });
    });
    setExpandedReviewItemId(item.id);
    onShowBanner?.(
      `Thẩm định "${item.name}": ${res.review.overallScore}/100 (Hạng ${res.review.grade}) — ${res.review.verdictLabel}.`,
      'info',
    );
  };

  const handleAiAppraiseSavedItem = async (
    venture: ShowbizBusinessVenture,
    item: ShowbizVentureProductItem,
  ) => {
    if (aiAppraisingItemId) return;
    const bal =
      venture.account === 'company' ? economy.companyBalanceUsd : economy.personalBalanceUsd;
    const cap = getVentureCapacityInfo(venture);
    const itemDraft = createLabDraftFromItem(item, cap.maxUnits);
    const params = {
      state,
      phone,
      venture,
      accountBalanceUsd: bal,
      mcName: mc.name || 'Wavy',
      draft: itemDraft,
      editingItem: item,
    };
    const localRes = evaluateLabProductDesign(params);
    setAiAppraisingItemId(item.id);
    try {
      const refined = await refineLabAppraisalWithAi(params, localRes);
      onUpdateEconomy((prev) => {
        const targetV = (prev.ventures || []).find((v) => v.id === venture.id);
        if (!targetV || !Array.isArray(targetV.items)) return prev;
        const updatedItems = targetV.items.map((x) =>
          x.id === item.id ? { ...x, expertReview: refined.review } : x,
        );
        return updateShowbizBusinessVenture(prev, venture.id, { items: updatedItems });
      });
      setExpandedReviewItemId(item.id);
      onShowBanner?.(
        refined.source === 'ai'
          ? `AI đã thẩm định "${item.name}": ${refined.review.overallScore}/100 (Hạng ${refined.review.grade}).`
          : 'Proxy AI chưa phản hồi — đang giữ bản thẩm định cục bộ sát ngữ cảnh.',
        refined.source === 'ai' ? 'info' : 'err',
      );
    } finally {
      setAiAppraisingItemId(null);
    }
  };

  const LOCK_GROUP_LABELS: Record<VentureItemLockGroup, string> = {
    all: 'Tất cả mẫu',
    unreleased: 'Chưa mở bán',
    released: 'Đang mở bán',
    limited: 'Limited / Collab',
    sold_out: 'Đã sold-out',
    footwear: 'Footwear (Giày)',
    apparel: 'Apparel (Quần áo)',
    jewelry: 'Jewelry (Trang sức)',
  };

  const publishBatchReleaseShowcaseToMxh = (
    venture: ShowbizBusinessVenture,
    releasedItems: ShowbizVentureProductItem[],
  ) => {
    if (!onPublishShowcasePost || releasedItems.length === 0) return;
    const now = Date.now();
    const stamp = getStoryClockStamp(state.memory?.storyClock);
    const leadItem = releasedItems.find((it) => it.imageData) || releasedItems[0];
    const imageData = leadItem?.imageData || venture.coverImageData || '';
    const imageThumb = leadItem?.thumbData || venture.coverThumbData || '';
    const totalUnits = releasedItems.reduce((s, it) => s + it.batchQty, 0);
    const itemLines = releasedItems
      .slice(0, 6)
      .map((it) => {
        const cat = inferLabCategoryFromItem(it);
        const tierTag = it.tier ? ` [${PRODUCT_TIER_META[it.tier].shortLabel}]` : '';
        const linkedShoe = resolveLinkedFootwearDisplayName(it, economy.ventures);
        return `• ${it.name} (${LAB_CATEGORY_META[cat].label}${tierTag}) — ${formatUsd(it.unitPriceUsd)} · ${it.batchQty.toLocaleString('en-US')} sp${linkedShoe ? ` · Phối giày: ${linkedShoe}` : ''}`;
      })
      .join('\n');
    const combinedMeta: ShowbizVisualImageMeta = {
      objectType: `Phát hành BST ${venture.name} (${releasedItems.length} mẫu)`,
      colors: leadItem?.colorPattern || venture.imageMeta?.colors,
      styleOrMaterial: leadItem?.material || venture.imageMeta?.styleOrMaterial,
      keyDetails: releasedItems
        .slice(0, 4)
        .map((it) => `${it.name} (${formatUsd(it.unitPriceUsd)})`)
        .join(' · '),
      caption: `${venture.dropCode ? `[${venture.dropCode}] ` : ''}${venture.name} — Official Drop`,
    };
    const metaCaption = formatVisualImageMetaSummary(combinedMeta);
    const post: ShowbizPhonePost = {
      id: `sb_post_drop_release_${now}_${Math.random().toString(36).slice(2, 5)}`,
      authorId: 'mc',
      authorName: mc.name,
      authorHandle: mc.handle,
      authorRole: mc.role,
      authorType: 'user',
      verified: true,
      authorAvatarData: mc.avatarData,
      isMc: true,
      content: [
        `🚀 CHÍNH THỨC MỞ BÁN ${venture.dropCode ? `[${venture.dropCode}] ` : ''}${venture.name.toUpperCase()} — ${venture.fashionHouseName || economy.companyName}!`,
        itemLines,
        releasedItems.length > 6 ? `…và ${releasedItems.length - 6} mẫu khác trong đợt drop.` : '',
        `Tổng ${releasedItems.length} mẫu · ${totalUnits.toLocaleString('en-US')} sản phẩm chính thức lên kệ. Chốt đơn ngay trước khi sold-out!`,
      ]
        .filter(Boolean)
        .join('\n'),
      ...(imageData ? { imageData, imageUpdatedAt: now } : {}),
      ...(imageThumb ? { coverThumbData: imageThumb } : {}),
      ...(metaCaption ? { imageCaption: metaCaption } : {}),
      imageMeta: combinedMeta,
      locationTag: `${venture.fashionHouseName || economy.companyName} · Wavys LAB`,
      hashtags: [
        '#WavysLAB',
        `#${venture.name.replace(/[^a-zA-Z0-9\u00C0-\u1EF9]+/g, '').slice(0, 22) || 'NewDrop'}`,
        '#OfficialRelease',
      ],
      likes: 1,
      shares: 0,
      likedByMc: true,
      sharedByMc: false,
      comments: [],
      createdAt: now,
      storyDateLabel: stamp.dateLabel,
      storyClockMinutes: stamp.clockMinutes,
      storyDayKey: stamp.dayKey,
    };
    void onPublishShowcasePost(post);
  };

  const handleToggleItemLock = (
    venture: ShowbizBusinessVenture,
    item: ShowbizVentureProductItem,
  ) => {
    const res = toggleVentureItemSalesLock(economy, venture.id, item.id);
    if (!res.ok) {
      onShowBanner?.(res.error, 'err');
      return;
    }
    onUpdateEconomy(() => res.nextEconomy);
    onShowBanner?.(
      res.locked
        ? `Đã khóa cứng trạng thái bán của "${item.name}" (${item.soldQty}/${item.batchQty} sp) — chặn tự động bán khi nạp save / đồng bộ ngày.`
        : `Đã mở khóa trạng thái bán cho "${item.name}".`,
      'info',
    );
  };

  const handleBulkLockByGroup = (venture: ShowbizBusinessVenture, lock: boolean) => {
    const group: VentureItemLockGroup = lockGroupByVenture[venture.id] || 'all';
    const res = setVentureItemsSalesLockBulk(economy, venture.id, { lock, group });
    if (!res.ok) {
      onShowBanner?.(res.error, 'err');
      return;
    }
    onUpdateEconomy(() => res.nextEconomy);
    onShowBanner?.(
      `${lock ? 'Đã khóa' : 'Đã mở khóa'} ${res.affectedCount} mẫu thuộc nhóm "${LOCK_GROUP_LABELS[group]}" trong ${venture.name}.`,
      'info',
    );
  };

  const handleReleaseSingleItem = (
    venture: ShowbizBusinessVenture,
    item: ShowbizVentureProductItem,
  ) => {
    const stamp = getStoryClockStamp(state.memory?.storyClock);
    const res = releaseVentureProducts(economy, venture.id, {
      itemIds: [item.id],
      storyDateLabel: stamp.dateLabel,
      storyDayKey: stamp.dayKey,
      unlockLockedItems: true,
    });
    if (!res.ok) {
      onShowBanner?.(res.error, 'err');
      return;
    }
    onUpdateEconomy(() => res.nextEconomy);
    setConfirmReleaseItemId(null);
    onShowBanner?.(
      `Đã chính thức mở bán "${item.name}" (${item.batchQty.toLocaleString('en-US')} sp) trong ${venture.name}.`,
      'info',
    );
  };

  const handleConfirmReleaseAll = (venture: ShowbizBusinessVenture) => {
    const stamp = getStoryClockStamp(state.memory?.storyClock);
    const res = releaseVentureProducts(economy, venture.id, {
      storyDateLabel: stamp.dateLabel,
      storyDayKey: stamp.dayKey,
      unlockLockedItems: releaseAllUnlockLocked,
    });
    if (!res.ok) {
      onShowBanner?.(res.error, 'err');
      return;
    }
    onUpdateEconomy(() => res.nextEconomy);
    setConfirmReleaseAllVentureId(null);
    setReleaseAllUnlockLocked(false);

    if (releaseAllPublishMxh && onPublishShowcasePost) {
      publishBatchReleaseShowcaseToMxh(res.updatedVenture, res.releasedItems);
    }
    if (releaseAllBridgeStory) {
      onBridgeToStory(
        buildBatchReleaseStoryPrompt({
          mcName: mc.name || 'Wavy',
          companyName: economy.companyName,
          venture: res.updatedVenture,
          releasedItems: res.releasedItems,
          storyDateLabel: stamp.dateLabel,
        }),
      );
    }

    const syncNotes = [
      releaseAllBridgeStory ? 'đã đưa vào mạch truyện' : '',
      releaseAllPublishMxh && onPublishShowcasePost ? 'đã đăng MXH' : '',
      res.skippedLockedCount > 0 ? `giữ khóa ${res.skippedLockedCount} mẫu` : '',
    ]
      .filter(Boolean)
      .join(' · ');
    onShowBanner?.(
      `Đã phát hành ${res.releasedItems.length} mẫu thuộc ${venture.name}${syncNotes ? ` (${syncNotes})` : ''}.`,
      'info',
    );
  };

  const handleShowcaseVentureToMxh = (venture: ShowbizBusinessVenture) => {
    if (!onPublishShowcasePost) {
      onShowBanner?.('Tính năng đăng MXH đang được kết nối.', 'err');
      return;
    }
    const now = Date.now();
    const stamp = getStoryClockStamp(state.memory?.storyClock);
    const snap = computeVentureFinancialSnapshot(venture);
    const leadItem = venture.items?.find((it) => it.imageData) || venture.items?.[0];
    const imageData = venture.coverImageData || leadItem?.imageData || '';
    const imageThumb = venture.coverThumbData || leadItem?.thumbData || '';
    const itemLines = (venture.items || [])
      .slice(0, 6)
      .map((it) => {
        const metaText = formatVisualImageMetaSummary(it.imageMeta);
        const tierTag = it.tier ? ` [${PRODUCT_TIER_META[it.tier].shortLabel}]` : '';
        const linkedShoe = resolveLinkedFootwearDisplayName(it, economy.ventures);
        return `• ${it.name}${tierTag}${it.subStyle ? ` (${it.subStyle})` : ''} — ${formatUsd(it.unitPriceUsd)}${linkedShoe ? ` · Phối giày: ${linkedShoe}` : ''}${metaText ? ` [${metaText}]` : ''}`;
      })
      .join('\n');
    const combinedMeta: ShowbizVisualImageMeta = {
      objectType:
        venture.imageMeta?.objectType ||
        leadItem?.imageMeta?.objectType ||
        (venture.fashionLine
          ? `BST ${SHOWBIZ_FASHION_LINE_LABELS[venture.fashionLine]} — ${venture.name}`
          : venture.name),
      colors: venture.imageMeta?.colors || leadItem?.imageMeta?.colors,
      styleOrMaterial:
        venture.imageMeta?.styleOrMaterial || leadItem?.imageMeta?.styleOrMaterial,
      keyDetails: [
        venture.imageMeta?.keyDetails,
        leadItem?.imageMeta?.keyDetails,
        leadItem ? `${leadItem.name} (${formatUsd(leadItem.unitPriceUsd)})` : '',
      ]
        .filter(Boolean)
        .join(' · '),
      caption: `${venture.dropCode ? `[${venture.dropCode}] ` : ''}${venture.name}`,
    };
    const metaCaption = formatVisualImageMetaSummary(combinedMeta);
    const post: ShowbizPhonePost = {
      id: `sb_post_bst_${now}`,
      authorId: 'mc',
      authorName: mc.name,
      authorHandle: mc.handle,
      authorRole: mc.role,
      authorType: 'user',
      verified: true,
      authorAvatarData: mc.avatarData,
      isMc: true,
      content: [
        `🔥 CHÍNH THỨC RA MẮT ${venture.dropCode ? `[${venture.dropCode}] ` : ''}${venture.name.toUpperCase()} — ${economy.companyName}!`,
        itemLines || `Dự án ${getBusinessCategoryLabel(venture.category)} đã chính thức mở bán.`,
        snap.totalBatchQty > 0
          ? `Số lượng giới hạn ${snap.totalBatchQty.toLocaleString('en-US')} sản phẩm (đã chốt ${snap.totalSoldQty.toLocaleString('en-US')} đơn · ${snap.sellThroughPct}%). Anh em ấn tượng mẫu nào nhất?`
          : '',
      ]
        .filter(Boolean)
        .join('\n'),
      ...(imageData ? { imageData, imageUpdatedAt: now } : {}),
      ...(imageThumb ? { coverThumbData: imageThumb } : {}),
      ...(metaCaption ? { imageCaption: metaCaption } : {}),
      imageMeta: combinedMeta,
      locationTag: `${economy.companyName} Studio`,
      hashtags: [
        venture.dropCode ? `#${venture.dropCode.replace(/[^a-zA-Z0-9]/g, '')}` : '#NewDrop',
        `#${(mc.name || 'Wavy').replace(/\s+/g, '')}`,
        '#FashionDrop',
      ],
      likes: 1,
      shares: 0,
      likedByMc: true,
      sharedByMc: false,
      comments: [],
      createdAt: now,
      storyClockMinutes: stamp.clockMinutes,
      storyDateLabel: stamp.dateLabel,
      storyDayKey: stamp.dayKey,
    };
    void onPublishShowcasePost(post);
    onShowBanner?.(
      `Đã đăng bài giới thiệu "${venture.name}" kèm đầy đủ chi tiết thiết kế lên MXH — fan & NPC sẽ vào bình luận đúng mẫu sản phẩm!`,
      'info',
    );
  };

  const handleSettleVenture = (venture: ShowbizBusinessVenture) => {
    const res = settleShowbizBusinessCycle(state, phone, economy, venture.id);
    if (!res.ok) {
      onShowBanner?.(res.error, 'err');
      return;
    }
    onUpdateEconomy(() => res.nextEconomy);
    onShowBanner?.(
      `Chốt kỳ "${venture.name}": ${formatUsd(res.netUsd, { signed: true })} — ${res.impactNote}.`,
      res.netUsd >= 0 ? 'info' : 'err',
    );
  };

  const handleExitVenture = (venture: ShowbizBusinessVenture) => {
    const res = exitShowbizBusinessVenture(economy, venture.id);
    if (!res.ok) {
      onShowBanner?.(res.error, 'err');
      return;
    }
    onUpdateEconomy(() => res.nextEconomy);
    onShowBanner?.(
      `Đã thoái vốn "${venture.name}", thu hồi ${formatUsd(res.payoutUsd)} về tài khoản.`,
      'info',
    );
  };

  const handleBridgeVenture = (venture: ShowbizBusinessVenture) => {
    const snap = computeVentureFinancialSnapshot(venture);
    const cap = getVentureCapacityInfo(venture);
    const visualSummary = formatVisualImageMetaSummary(venture.imageMeta);
    const itemsDetail =
      venture.items && venture.items.length > 0
        ? `\nDanh sách mẫu sản phẩm (${cap.usedSlots}/${cap.maxSlots} mẫu · ${cap.usedUnits.toLocaleString('en-US')}/${cap.maxUnits.toLocaleString('en-US')} sp):\n${venture.items
            .map((it) => {
              const m = formatVisualImageMetaSummary(it.imageMeta);
              const originPrefix = it.origin === 'custom_design' ? '[Tự thiết kế] ' : '';
              const tierTag = it.tier ? ` [${PRODUCT_TIER_META[it.tier].shortLabel}]` : '';
              const linkedShoe = resolveLinkedFootwearDisplayName(it, economy.ventures);
              const isUnreleased = resolveVentureItemReleaseStatus(it) === 'unreleased';
              const reviewNote = it.expertReview
                ? ` · Chuyên gia thẩm định ${it.expertReview.overallScore}/100 (Hạng ${it.expertReview.grade})`
                : '';
              const matBits = [
                it.silhouetteFit ? `Phom: ${it.silhouetteFit}` : '',
                it.material,
                it.colorPattern,
                linkedShoe ? `Phối giày: ${linkedShoe}` : '',
                it.styleVibe,
              ]
                .filter(Boolean)
                .join(' / ');
              return `- ${originPrefix}${it.name}${tierTag} (${SHOWBIZ_FASHION_LINE_LABELS[it.productType]}${it.subStyle ? `/${it.subStyle}` : ''}) · Giá bán ${formatUsd(it.unitPriceUsd)} · ${isUnreleased ? `Chưa mở bán (0/${it.batchQty})` : `Đã bán ${it.soldQty}/${it.batchQty}`}${matBits ? ` · Thiết kế: ${matBits}` : m ? ` · Ngoại hình/chi tiết: ${m}` : ''}${reviewNote}`;
            })
            .join('\n')}`
        : '';
    onBridgeToStory(
      `[Cập nhật từ Điện thoại Showbiz — Công ty & Dự án ${venture.dropCode ? `[${venture.dropCode}]` : ''}]\nDự án/BST "${venture.name}" (${getBusinessCategoryLabel(venture.category)}${venture.fashionLine ? ` — ${SHOWBIZ_FASHION_LINE_LABELS[venture.fashionLine]}` : ''}) thuộc ${venture.account === 'company' ? economy.companyName : mc.name}.${visualSummary ? `\nNhận diện thiết kế tổng thể: ${visualSummary}.` : ''}${itemsDetail}\nTài chính hiện tại: Định giá ${formatUsd(venture.valuationUsd)}, Doanh thu thực tế ${formatUsd(snap.actualGrossRevenueUsd)}${snap.projectedGrossRevenueUsd > 0 ? ` / Dự kiến ${formatUsd(snap.projectedGrossRevenueUsd)}` : ''}, Lãi/lỗ ròng ${formatUsd(venture.totalProfitUsd, { signed: true })}${snap.totalBatchQty > 0 ? `, Tiến độ bán ${snap.totalSoldQty}/${snap.totalBatchQty} sp (${snap.sellThroughPct}%)` : ''}.${venture.lastStoryImpact ? `\nGhi nhận gần nhất: ${venture.lastStoryImpact}.` : ''}\nHãy đưa sản phẩm/BST này vào mạch truyện hiện tại và để NPC/fan nhận xét đúng tên mẫu, chất liệu, kiểu dáng, màu sắc, điểm chuyên gia và chi tiết thiết kế.`,
    );
  };

  const buildRealEstateStoryPrompt = (params: {
    name: string;
    propertyTypeLabel: string;
    location: string;
    country?: string;
    city?: string;
    priceUsd: number;
    monthlyIncomeUsd?: number;
    highlights?: string[];
    actionKind: 'bought_direct' | 'bought_lawyer' | 'delegate_negotiate' | 'owned_context' | 'owned_lawyer';
    lawyerName?: string;
    lawyerNote?: string;
  }) => {
    const countryLine = [params.city, params.country].filter(Boolean).join(', ') || params.location;
    const hlLine =
      params.highlights && params.highlights.length > 0
        ? `\n- Đặc điểm nổi bật: ${params.highlights.join(' · ')}`
        : '';
    const rentLine =
      params.monthlyIncomeUsd && params.monthlyIncomeUsd > 0
        ? ` · Dòng tiền cho thuê ~${formatUsd(params.monthlyIncomeUsd)}/tháng`
        : '';
    const counsel = (params.lawyerName || 'Luật sư đại diện').trim();
    const noteText =
      params.lawyerNote?.trim() ||
      'thẩm định pháp lý, đàm phán kín, ký quỹ thanh toán và hoàn tất thủ tục chuyển nhượng bảo mật';

    if (params.actionKind === 'bought_lawyer') {
      return `[Giao dịch BĐS qua Ủy quyền Luật sư — Điện thoại Showbiz]\n${mc.name} vừa gửi văn bản ủy quyền cho ${counsel} đại diện hoàn tất thương vụ mua bất động sản "${params.name}" (${params.propertyTypeLabel}).\n- Khu vực / Quốc gia: ${params.location} (${countryLine})\n- Mức giá chốt giao dịch: ${formatUsd(params.priceUsd)} (thanh toán từ ${accountMode === 'company' ? 'Quỹ công ty' : 'Tài khoản cá nhân'}${rentLine})${hlLine}\n- Nội dung ủy quyền luật sư: ${noteText}.\nHãy triển khai mạch truyện khớp với thương vụ mua BĐS kín đáo qua luật sư này (báo cáo tiến độ từ luật sư, ký giấy ủy quyền/chuyển khoản, bảo mật thông tin với truyền thông/paparazzi hoặc chuẩn bị bàn giao chìa khóa).`;
    }
    if (params.actionKind === 'bought_direct') {
      return `[Giao dịch Mua Bất động sản — Điện thoại Showbiz]\n${mc.name} vừa chính thức chốt mua bất động sản "${params.name}" (${params.propertyTypeLabel}).\n- Khu vực / Quốc gia: ${params.location} (${countryLine})\n- Mức giá giao dịch: ${formatUsd(params.priceUsd)} (${accountMode === 'company' ? 'Quỹ công ty' : 'Tài khoản cá nhân'}${rentLine})${hlLine}\nHãy đưa sự kiện sở hữu bất động sản này vào diễn biến hiện tại một cách tự nhiên (nhận bàn giao, tham quan tư dinh, phản ứng của ekip hoặc người thân quen).`;
    }
    if (params.actionKind === 'delegate_negotiate') {
      return `[Gửi Ủy quyền Luật sư Thẩm định & Đàm phán BĐS — Điện thoại Showbiz]\n${mc.name} vừa liên hệ và gửi ủy quyền cho ${counsel} tiến hành khảo sát, thẩm định pháp lý và đàm phán kín thương vụ mua "${params.name}" (${params.propertyTypeLabel}).\n- Khu vực / Quốc gia: ${params.location} (${countryLine})\n- Giá chào thị trường: ${formatUsd(params.priceUsd)}${hlLine}\n- Yêu cầu ủy quyền: ${noteText} (mua từ xa / giữ kín danh tính chủ sở hữu).\nHãy triển khai phản hồi của luật sư, quá trình đàm phán/kiểm tra hồ sơ pháp lý hoặc lịch xem nhà riêng tư phù hợp mạch truyện hiện tại.`;
    }
    if (params.actionKind === 'owned_lawyer') {
      return `[Ủy quyền Luật sư Xử lý Pháp lý / Quản lý BĐS — Điện thoại Showbiz]\n${mc.name} gửi yêu cầu ủy quyền cho ${counsel} đại diện xử lý thủ tục pháp lý, bảo mật thông tin sở hữu, quản lý vận hành hoặc làm việc với đối tác liên quan đến tư dinh "${params.name}" tại ${params.location} (${countryLine} · Định giá ${formatUsd(params.priceUsd)}).\n- Ghi chú ủy quyền: ${noteText}.\nHãy triển khai diễn biến xử lý ủy quyền này trong mạch truyện hiện tại.`;
    }
    return `[Cập nhật từ Showbiz Phone — Tài sản BĐS]\n${mc.name} đang sở hữu "${params.name}" (${params.propertyTypeLabel}) tại ${params.location} (${countryLine} · Định giá thị trường ${formatUsd(params.priceUsd)}${rentLine}). Hãy lồng ghép bối cảnh lưu trú, sinh hoạt hoặc tiếp khách liên quan đến bất động sản này vào mạch truyện hiện tại một cách tự nhiên.`;
  };

  const getPropertyTypeLabel = (type: PersonalRealEstateItem['propertyType']): string => {
    switch (type) {
      case 'villa':
        return 'Dinh thự / Biệt thự';
      case 'penthouse':
        return 'Penthouse';
      case 'studio_building':
        return 'Tòa nhà Studio';
      case 'commercial':
        return 'Thương mại / Flagship';
      case 'land':
        return 'Quỹ đất';
      default:
        return 'Căn hộ hạng sang';
    }
  };

  const handleBuyMarketRealEstate = (
    item: (typeof SHOWBIZ_REAL_ESTATE_MARKET)[number],
    options?: {
      mode?: 'direct' | 'lawyer';
      bridgeToStory?: boolean;
      lawyerName?: string;
      lawyerNote?: string;
    },
  ) => {
    const useLawyer = options?.mode === 'lawyer';
    const lawyerTitle = (options?.lawyerName || reLawyerName || 'Luật sư đại diện').trim();
    const combinedLawyerNote = useLawyer
      ? `${lawyerTitle}: ${(options?.lawyerNote || reLawyerNote).trim()}`
      : undefined;

    const res = buyShowbizRealEstate(
      economy,
      {
        name: item.name,
        propertyType: item.propertyType,
        location: item.location,
        country: item.country,
        city: item.city,
        regionTag: item.regionTag,
        priceUsd: item.marketPriceUsd,
        monthlyIncomeUsd: item.monthlyIncomeUsd,
        note: item.note,
        lawyerDelegated: useLawyer,
        lawyerNote: combinedLawyerNote,
      },
      accountMode,
    );
    if (!res.ok || !res.nextEconomy) {
      onShowBanner?.(res.error || 'Không thể mua BĐS.', 'err');
      return;
    }
    onUpdateEconomy(() => res.nextEconomy!);
    setActiveReDealId(null);
    setShowReMarket(false);
    onShowBanner?.(
      useLawyer
        ? `Đã ủy quyền ${lawyerTitle} chốt mua "${item.name}" (${formatUsd(item.marketPriceUsd)}).`
        : `Đã mua BĐS "${item.name}" (${formatUsd(item.marketPriceUsd)}).`,
      'info',
    );
    if (options?.bridgeToStory) {
      onBridgeToStory(
        buildRealEstateStoryPrompt({
          name: item.name,
          propertyTypeLabel: getPropertyTypeLabel(item.propertyType),
          location: item.location,
          country: item.country,
          city: item.city,
          priceUsd: item.marketPriceUsd,
          monthlyIncomeUsd: item.monthlyIncomeUsd,
          highlights: item.highlights,
          actionKind: useLawyer ? 'bought_lawyer' : 'bought_direct',
          lawyerName: lawyerTitle,
          lawyerNote: options?.lawyerNote || reLawyerNote,
        }),
      );
    }
  };

  const handleSellRealEstate = (prop: PersonalRealEstateItem) => {
    const res = sellShowbizRealEstate(economy, prop.id, accountMode);
    if (!res.ok || !res.nextEconomy) {
      onShowBanner?.(res.error || 'Không thể bán BĐS.', 'err');
      return;
    }
    onUpdateEconomy(() => res.nextEconomy!);
    onShowBanner?.(
      `Đã bán "${prop.name}", thu về ${formatUsd(res.proceedsUsd || 0)}.`,
      'info',
    );
  };

  const handleBuyMarketCar = (
    car: (typeof SHOWBIZ_GARAGE_MARKET)[number],
  ) => {
    const res = buyShowbizGarageVehicle(
      economy,
      {
        name: car.name,
        brand: car.brand,
        vehicleType: car.vehicleType,
        priceUsd: car.marketPriceUsd,
        color: car.color,
        note: car.note,
      },
      accountMode,
    );
    if (!res.ok || !res.nextEconomy) {
      onShowBanner?.(res.error || 'Không thể mua xe.', 'err');
      return;
    }
    onUpdateEconomy(() => res.nextEconomy!);
    setShowCarMarket(false);
    onShowBanner?.(
      `Đã đưa "${car.name}" vào Garage (${formatUsd(car.marketPriceUsd)}).`,
      'info',
    );
  };

  const handleSellCar = (car: PersonalGarageVehicle) => {
    const res = sellShowbizGarageVehicle(economy, car.id, accountMode);
    if (!res.ok || !res.nextEconomy) {
      onShowBanner?.(res.error || 'Không thể bán xe.', 'err');
      return;
    }
    onUpdateEconomy(() => res.nextEconomy!);
    onShowBanner?.(
      `Đã bán "${car.name}", thu về ${formatUsd(res.proceedsUsd || 0)} (giá thị trường).`,
      'info',
    );
  };

  const handleTriggerAssetPhoto = (
    kind: 'realestate' | 'garage' | 'equipment',
    id: string,
  ) => {
    pendingImageTargetRef.current = { kind, id };
    assetImageInputRef.current?.click();
  };

  const handleAssetPhotoFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    const target = pendingImageTargetRef.current;
    pendingImageTargetRef.current = null;
    if (!file || !target) return;
    try {
      const compressed = await compressAssetThumbnail(file);
      onUpdateEconomy((prev) =>
        updateShowbizAssetImage(prev, target.kind, target.id, compressed),
      );
      onShowBanner?.('Đã lưu ảnh minh họa siêu nhẹ cho tài sản.', 'info');
    } catch {
      onShowBanner?.('Không thể xử lý ảnh này. Hãy chọn tệp JPG/PNG hợp lệ.', 'err');
    }
  };

  const handleRemoveAssetPhoto = (
    kind: 'realestate' | 'garage' | 'equipment',
    id: string,
  ) => {
    onUpdateEconomy((prev) => updateShowbizAssetImage(prev, kind, id, undefined));
  };

  const handleBuyMarketStudio = (
    item: (typeof SHOWBIZ_STUDIO_EQUIPMENT_MARKET)[number],
  ) => {
    const res = buyShowbizStudioEquipment(
      economy,
      {
        name: item.name,
        category: item.category,
        priceUsd: item.marketPriceUsd,
        note: item.note,
        slotType: item.slotType,
        audioQualityBonus: item.audioQualityBonus,
        mixBonus: item.mixBonus,
        masterBonus: item.masterBonus,
        arrangementBonus: item.arrangementBonus,
        equippedInStudio: false,
      },
      accountMode,
    );
    if (!res.ok || !res.nextEconomy) {
      onShowBanner?.(res.error || 'Không đủ số dư để mua thiết bị/studio.', 'err');
      return;
    }
    onUpdateEconomy(() => res.nextEconomy!);
    setStudioRoomOpen(true);
    onShowBanner?.(
      `Đã mua "${item.name}" — trừ đúng ${formatUsd(item.marketPriceUsd)} (còn ${formatUsd(res.remainingBalanceUsd ?? 0)}). Mở Phòng thu Studio để bấm lắp đặt!`,
      'info',
    );
  };

  const handleToggleEquipStudioGear = (eq: PersonalStudioEquipmentItem) => {
    const meta = inferStudioGearMetadata(eq);
    const willEquip = !meta.isEquipped;
    onUpdateEconomy((prev) => toggleStudioEquipmentEquipped(prev, eq.id, willEquip));
    onShowBanner?.(
      willEquip
        ? `Đã lắp "${eq.name}" vào Phòng thu (+${formatUsd(eq.estimatedValueUsd)}, +${meta.audioQualityBonus} điểm âm thanh).`
        : `Đã tháo "${eq.name}" khỏi Phòng thu về kho thiết bị.`,
      'info',
    );
  };

  const handleSaveStudioName = () => {
    onUpdateEconomy((prev) => renameShowbizStudio(prev, studioNameDraft));
    setEditingStudioName(false);
    onShowBanner?.('Đã cập nhật tên Phòng thu Studio.', 'info');
  };

  const handlePickWavCover = async (file: File) => {
    const res = await compressMusicCoverBundle(file);
    if (!res.ok || !res.coverAvatarData) {
      onShowBanner?.(res.error || 'Không thể nén ảnh bìa bản thu.', 'err');
      return;
    }
    setWavCoverAvatar(res.coverAvatarData);
    setWavCoverThumb(res.coverThumbData || res.coverAvatarData);
    onShowBanner?.(
      `Đã gắn ảnh bìa bản thu + thumbnail nhẹ (~${res.approxKb || 14} KB).`,
      'info',
    );
  };

  const handleCreateStudioWav = () => {
    if (!wavTitle.trim()) {
      onShowBanner?.('Hãy nhập tên bản thu âm trước khi xuất file .wav.', 'err');
      return;
    }
    const clock = state.memory?.storyClock;
    const storyTimeLabel = clock
      ? `${String(clock.hour).padStart(2, '0')}:${String(clock.minute).padStart(2, '0')} · ${clock.day}/${clock.month}/${clock.year}`
      : undefined;
    const res = createShowbizStudioWavFile(economy, {
      title: wavTitle,
      genre: wavGenre,
      lyrics: wavLyrics,
      durationMinutes: wavDurationMinutes,
      storyTimeLabel,
      mixStatus: wavDoMix ? 'mixed' : 'raw',
      masterStatus: wavDoMaster ? 'mastered' : 'unmastered',
      arrangementStatus: wavDoArrange ? 'arranged' : 'draft',
      arrangementNote: wavArrangementNote,
      coverAvatarData: wavCoverAvatar,
      coverThumbData: wavCoverThumb,
      coverDescription: wavCoverDesc,
      featuringArtist: wavFeaturingArtist,
      featuringRole: wavFeaturingRole,
      bridgedToStory: wavBridgeToStory,
    });
    if (!res.ok) {
      onShowBanner?.(res.error, 'err');
      return;
    }
    onUpdateEconomy(() => res.nextEconomy);
    if (onAdvanceStoryClock && wavDurationMinutes > 0) {
      onAdvanceStoryClock(wavDurationMinutes);
    }
    const wav = res.wavFile;
    if (wavBridgeToStory) {
      const stagesDone = [
        'Thu âm vocal/nhạc cụ',
        wav.arrangementStatus === 'arranged' ? 'Phối khí hoàn chỉnh' : 'Dựng beat nháp',
        wav.mixStatus === 'mixed' ? 'Mix cân bằng âm sắc' : 'Chưa mix',
        wav.masterStatus === 'mastered' ? 'Master xuất chuẩn phát hành' : 'Chưa master',
      ].join(' → ');
      const gearText =
        wav.equippedGearNames && wav.equippedGearNames.length > 0
          ? wav.equippedGearNames.slice(0, 5).join(', ')
          : 'dàn thu cơ bản tại phòng thu';
      const featText = wav.featuringArtist
        ? ` (ft. ${wav.featuringArtist}${wav.featuringRole ? ` · ${wav.featuringRole}` : ''})`
        : '';
      const coverText = wav.coverDescription?.trim()
        ? `Ảnh bìa thật (giữ đúng, không bịa khác): ${wav.coverDescription.trim()}\n`
        : '';
      onBridgeToStory(
        `[Lượt Truyện Phòng Thu Studio — Thu âm · Mix · Master · Xuất ${wav.fileName}]\n` +
          `${mc.name} dành ${wav.durationLabel} trong "${wav.studioNameSnapshot || studioMetrics.studioName}" (trị giá ${formatUsd(wav.studioValueAtRecordUsd || studioMetrics.studioValueUsd)}, thiết bị đang lắp: ${gearText}) để thực hiện ca khúc "${wav.title}"${featText} (${wav.genre}).\n` +
          `Quy trình hoàn thiện: ${stagesDone}.${wav.arrangementNote ? ` Ghi chú phối khí: ${wav.arrangementNote}.` : ''}\n` +
          coverText +
          `Kết quả: Xuất thành công file ${wav.fileName} đạt chất lượng âm thanh ${wav.audioQualityScore}/100.\n` +
          (wav.lyrics?.trim()
            ? `TOÀN BỘ LỜI BÀI HÁT (FULL LYRICS):\n${wav.lyrics.trim()}\n`
            : '') +
          `Hãy viết 1 lượt truyện sống động miêu tả trọn vẹn quá trình thu âm, điều chỉnh vocal trên micro, phối khí, mix & master và cảm xúc khi nghe trọn file ${wav.fileName} hoàn chỉnh (không yêu cầu dán lại lyric, không ép 4 bar nghe thử).`,
      );
    }
    setWavTitle('');
    setWavLyrics('');
    setWavArrangementNote('');
    setWavCoverAvatar(undefined);
    setWavCoverThumb(undefined);
    setWavCoverDesc('');
    setWavFeaturingArtist('');
    setWavFeaturingRole('');
    setRecordDrawerOpen(false);
    setExpandedWavId(wav.id);
    onShowBanner?.(
      `Đã xuất file ${wav.fileName} (${wav.audioQualityScore}/100 điểm âm thanh · ${wav.durationLabel}) vào Phòng thu Studio.`,
      'info',
    );
  };

  const handleToggleWavStage = (
    wav: ShowbizStudioWavFile,
    stage: 'mix' | 'master' | 'arrange',
  ) => {
    onUpdateEconomy((prev) =>
      updateShowbizStudioWavFile(prev, wav.id, {
        ...(stage === 'mix'
          ? { mixStatus: wav.mixStatus === 'mixed' ? 'raw' : 'mixed' }
          : {}),
        ...(stage === 'master'
          ? {
              masterStatus:
                wav.masterStatus === 'mastered' ? 'unmastered' : 'mastered',
            }
          : {}),
        ...(stage === 'arrange'
          ? {
              arrangementStatus:
                wav.arrangementStatus === 'arranged' ? 'draft' : 'arranged',
            }
          : {}),
      }),
    );
  };

  const handleSellEquipment = (eq: PersonalStudioEquipmentItem) => {
    const res = sellShowbizStudioEquipment(economy, eq.id, accountMode);
    if (!res.ok || !res.nextEconomy) {
      onShowBanner?.(res.error || 'Không thể thanh lý mục này.', 'err');
      return;
    }
    onUpdateEconomy(() => res.nextEconomy!);
    onShowBanner?.(
      `Đã thanh lý "${eq.name}", thu về ${formatUsd(res.proceedsUsd || 0)} vào ${accountMode === 'company' ? 'Quỹ công ty' : 'TK Cá nhân'}.`,
      'info',
    );
  };

  const handleAddEquipment = () => {
    if (!newEqName.trim()) {
      onShowBanner?.('Nhập tên thiết bị, phòng thu hoặc catalog bản quyền.', 'err');
      return;
    }
    if (newEqPurchaseReal && newEqValue > 0) {
      const res = buyShowbizStudioEquipment(
        economy,
        {
          name: newEqName,
          category: newEqCat,
          priceUsd: newEqValue,
          equippedInStudio: false,
        },
        accountMode,
      );
      if (!res.ok || !res.nextEconomy) {
        onShowBanner?.(res.error || 'Số dư không đủ để mua mới.', 'err');
        return;
      }
      onUpdateEconomy(() => res.nextEconomy!);
      setNewEqName('');
      setNewEqValue(15000);
      setStudioRoomOpen(true);
      onShowBanner?.(
        `Đã mua "${newEqName.trim()}" — trừ đúng ${formatUsd(newEqValue)} (còn ${formatUsd(res.remainingBalanceUsd ?? 0)}).`,
        'info',
      );
      return;
    }
    onUpdateEconomy((prev) =>
      addPersonalEquipmentItem(prev, {
        name: newEqName,
        category: newEqCat,
        estimatedValueUsd: newEqValue || 0,
      }),
    );
    setNewEqName('');
    setNewEqValue(15000);
    onShowBanner?.('Đã ghi nhận tài sản Studio / Thiết bị có sẵn vào kho.', 'info');
  };

  return (
    <div className="space-y-2.5">
      <input
        ref={assetImageInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => void handleAssetPhotoFileChange(e)}
        className="hidden"
      />
      {/* Compact iOS Bank Card (Personal / Company Toggle + Net Worth Strip) */}
      <div
        className={`relative overflow-hidden rounded-2xl border p-3 shadow-md ${
          accountMode === 'company'
            ? 'border-amber-400/25 bg-gradient-to-br from-[#1f1b14] via-[#171923] to-[#0f172a]'
            : 'border-sky-400/25 bg-gradient-to-br from-[#0e1f3d] via-[#111c33] to-[#0b1220]'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex rounded-xl bg-black/35 p-0.5 ring-1 ring-inset ring-white/[0.08]">
            <button
              type="button"
              onClick={() => setAccountMode('personal')}
              className={`inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold transition-colors ${
                accountMode === 'personal'
                  ? 'bg-sky-500/28 text-sky-50 ring-1 ring-inset ring-sky-400/45'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Wallet className="h-3 w-3 shrink-0" />
              <span>Cá nhân</span>
            </button>
            <button
              type="button"
              onClick={() => setAccountMode('company')}
              className={`inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold transition-colors ${
                accountMode === 'company'
                  ? 'bg-amber-500/28 text-amber-50 ring-1 ring-inset ring-amber-400/45'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Building2 className="h-3 w-3 shrink-0" />
              <span>Công ty</span>
            </button>
          </div>

          <div className="flex items-center gap-1 text-[10.5px] font-medium text-slate-300 tabular-nums">
            <CreditCard className="h-3 w-3 text-slate-400" />
            <span>•••• {economy.bankCardLast4}</span>
          </div>
        </div>

        <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
          <div className="min-w-0">
            <div className="truncate text-[10.5px] font-medium text-slate-400">
              {accountMode === 'company'
                ? companyFounded
                  ? `Doanh nghiệp · ${economy.companyName}${economy.companyTicker ? ` (${economy.companyTicker})` : ''}`
                  : 'Doanh nghiệp · Chưa thành lập công ty'
                : `Tài khoản chính · ${mc.name}`}
            </div>
            <div className="text-xl font-bold tracking-tight text-white tabular-nums sm:text-2xl">
              {formatUsd(activeBalance)}
            </div>
          </div>
          <div className="text-[11px] font-medium text-slate-300/85 tabular-nums">
            ≈ {formatVndApprox(activeBalance)}
          </div>
        </div>

        {/* Compact Net Worth Breakdown */}
        <div className="mt-2.5 grid grid-cols-2 gap-x-2.5 gap-y-1.5 border-t border-white/[0.08] pt-2 sm:grid-cols-4">
          <div className="min-w-0">
            <div className="truncate text-[10px] text-slate-400">Tài sản ròng</div>
            <div className="truncate text-[11.5px] font-bold text-emerald-300 tabular-nums">
              {formatUsd(netWorth.totalNetWorthUsd, { compact: true })}
            </div>
          </div>
          <div className="min-w-0">
            <div className="truncate text-[10px] text-slate-400">BĐS · Garage</div>
            <div className="truncate text-[11.5px] font-bold text-violet-200 tabular-nums">
              {formatUsd(netWorth.personalAssetsValueUsd, { compact: true })}
            </div>
          </div>
          <div className="min-w-0">
            <div className="truncate text-[10px] text-slate-400">Cổ phiếu · Coin</div>
            <div className="truncate text-[11.5px] font-bold text-sky-200 tabular-nums">
              {formatUsd(netWorth.portfolioValueUsd, { compact: true })}
            </div>
          </div>
          <div className="min-w-0">
            <div className="truncate text-[10px] text-slate-400">Dự án KD</div>
            <div className="truncate text-[11.5px] font-bold text-amber-200 tabular-nums">
              {formatUsd(netWorth.businessEquityUsd, { compact: true })}
            </div>
          </div>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-2 text-[11px]">
          <button
            type="button"
            onClick={() => handleOpenFashionHouseShop(flagshipSummary.ownHouseId, flagshipSummary.ownHouseName)}
            className="inline-flex items-center gap-1.5 font-bold text-emerald-300 transition-colors hover:text-emerald-200"
          >
            <Store className="h-3.5 w-3.5 shrink-0" />
            <span className="tabular-nums">
              Cửa hàng Flagship
              {flagshipSummary.releasedCount > 0
                ? ` · ${flagshipSummary.releasedCount} mở bán`
                : flagshipSummary.totalItems > 0
                  ? ` · ${flagshipSummary.totalItems} mẫu`
                  : ''}
            </span>
          </button>
          <div className="flex flex-wrap items-center gap-3">
            {onOpenContracts && (
              <button
                type="button"
                onClick={onOpenContracts}
                className="inline-flex items-center gap-1.5 font-semibold text-sky-300 transition-colors hover:text-sky-200"
              >
                <FileSignature className="h-3.5 w-3.5 shrink-0" />
                <span className="tabular-nums">
                  Hợp đồng: {activeContractsCount}
                  {pendingOffersCount > 0 ? ` (+${pendingOffersCount})` : ''}
                </span>
              </button>
            )}
            {companyFounded && onOpenStocks && (
              <button
                type="button"
                onClick={onOpenStocks}
                className="inline-flex items-center gap-1 font-semibold text-amber-300 transition-colors hover:text-amber-200"
              >
                <TrendingUp className="h-3.5 w-3.5 shrink-0" />
                <span>Cổ phiếu {economy.companyTicker || 'thương hiệu'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Company Founding Panel when switching to Company mode before founding */}
      {accountMode === 'company' && !companyFounded && (
        <div className="space-y-2.5 rounded-2xl border border-amber-400/25 bg-[#11192a]/95 p-3">
          <div className="flex items-start gap-2">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-amber-200">
                Chưa thành lập công ty riêng
              </div>
              <p className="mt-0.5 text-[11px] leading-relaxed text-slate-300">
                Khi bạn thành lập công ty trong truyện (hoặc đăng ký ngay tại đây), tài khoản doanh nghiệp sẽ kích hoạt và mở niêm yết cổ phiếu thương hiệu ở mức khởi điểm thực tế{' '}
                <span className="font-bold text-emerald-300 tabular-nums">
                  {formatUsd(estimatedIpoUsd)}
                </span>
                .
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <input
              type="text"
              value={companyNameDraft}
              onChange={(e) => {
                const val = e.target.value;
                setCompanyNameDraft(val);
                if (!companyTickerDraft) {
                  setCompanyTickerDraft(makeCompanyTicker(val).ticker);
                }
              }}
              placeholder={`Tên công ty (VD: ${defaultCompanyMeta.companyName})`}
              className="min-h-[38px] w-full rounded-xl bg-[#090f1d] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-amber-400/50 sm:col-span-2"
            />
            <input
              type="text"
              value={companyTickerDraft}
              onChange={(e) =>
                setCompanyTickerDraft(
                  e.target.value
                    .toUpperCase()
                    .replace(/[^A-Z0-9]/g, '')
                    .slice(0, 6),
                )
              }
              placeholder={`Mã CK (VD: ${defaultCompanyMeta.ticker})`}
              className="min-h-[38px] w-full rounded-xl bg-[#090f1d] px-3 text-xs font-bold uppercase tracking-wide text-amber-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-amber-400/50"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="min-w-[160px] flex-1">
              <CurrencyInput
                value={companySeedDraft}
                onChangeValue={setCompanySeedDraft}
                placeholder="Góp vốn ban đầu từ Cá nhân (tùy chọn, USD)"
                className="min-h-[38px] w-full rounded-xl bg-[#090f1d] px-3 text-xs font-semibold text-slate-100 tabular-nums placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-amber-400/50"
              />
            </div>
            <button
              type="button"
              onClick={() => handleFoundCompany(false)}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-amber-500/24 px-3.5 text-xs font-bold text-amber-50 ring-1 ring-inset ring-amber-400/45 transition-colors hover:bg-amber-500/34 whitespace-nowrap"
            >
              <Building2 className="h-3.5 w-3.5 shrink-0" />
              <span>Thành lập công ty</span>
            </button>
            <button
              type="button"
              onClick={() => handleFoundCompany(true)}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-emerald-500/20 px-3 text-xs font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-400/35 transition-colors hover:bg-emerald-500/30 whitespace-nowrap"
            >
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
              <span>Lập &amp; đưa vào truyện</span>
            </button>
          </div>
        </div>
      )}

      {/* Compact Quick Banking Actions */}
      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => {
            setTemplatesExpanded(false);
            setDrawer((d) => (d === 'new_venture' ? 'none' : 'new_venture'));
          }}
          className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-semibold ring-1 ring-inset transition-colors ${
            drawer === 'new_venture'
              ? 'bg-emerald-500/24 text-emerald-100 ring-emerald-400/45'
              : 'bg-[#11192a] text-slate-200 ring-white/[0.08] hover:bg-[#17233a]'
          }`}
        >
          <Plus className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
          <span className="truncate">Mở dự án</span>
        </button>

        <button
          type="button"
          onClick={() => setDrawer((d) => (d === 'record' ? 'none' : 'record'))}
          className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-semibold ring-1 ring-inset transition-colors ${
            drawer === 'record'
              ? 'bg-sky-500/24 text-sky-100 ring-sky-400/45'
              : 'bg-[#11192a] text-slate-200 ring-white/[0.08] hover:bg-[#17233a]'
          }`}
        >
          <Landmark className="h-3.5 w-3.5 shrink-0 text-sky-300" />
          <span className="truncate">Thu / Chi</span>
        </button>

        <button
          type="button"
          onClick={() =>
            setDrawer((d) => (d === 'transfer' ? 'none' : 'transfer'))
          }
          className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-semibold ring-1 ring-inset transition-colors ${
            drawer === 'transfer'
              ? 'bg-amber-500/24 text-amber-100 ring-amber-400/45'
              : 'bg-[#11192a] text-slate-200 ring-white/[0.08] hover:bg-[#17233a]'
          }`}
        >
          <ArrowLeftRight className="h-3.5 w-3.5 shrink-0 text-amber-300" />
          <span className="truncate">Chuyển quỹ</span>
        </button>
      </div>

      {/* Hidden file inputs for BST / Venture / Product images */}
      <input
        ref={ventureCoverInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => void handleVentureCoverFile(e)}
      />
      <input
        ref={draftItemImgInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => void handleDraftItemImageFile(e)}
      />
      <input
        ref={existingItemImgInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => void handleExistingUploadFile(e)}
      />

      {/* Collapsible Drawer: Launch New Showbiz/Fashion BST Multi-Slot Project */}
      {drawer === 'new_venture' && (
        <div className="space-y-3 rounded-2xl border border-emerald-400/25 bg-[#0f1829] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-xs font-bold text-slate-100">
                Mở dự án / BST mới (quỹ {accountMode === 'company' ? 'Công ty' : 'Cá nhân'})
              </span>
              <div className="text-[10.5px] text-slate-400 tabular-nums">
                Loại: <span className="text-emerald-300">{selectedTemplate.categoryLabel}</span> · Đa slot đồng thời · Tự đồng bộ theo ngày truyện
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setTemplatesExpanded((v) => !v)}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 text-[11px] font-semibold text-emerald-200 ring-1 ring-inset ring-emerald-400/25 hover:bg-white/[0.1]"
              >
                <span>Gói mẫu ({SHOWBIZ_BUSINESS_TEMPLATES.length})</span>
                {templatesExpanded ? (
                  <ChevronUp className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setDrawer('none')}
                className="px-1.5 text-[11px] font-medium text-slate-400 hover:text-slate-200"
              >
                Đóng
              </button>
            </div>
          </div>

          {/* Compact category selector strip when full template cards are collapsed */}
          {!templatesExpanded ? (
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {SHOWBIZ_BUSINESS_TEMPLATES.map((tpl) => {
                const active = ventureCategory === tpl.category;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleSelectTemplate(tpl)}
                    className={`min-h-[32px] shrink-0 rounded-lg px-2.5 text-[11px] font-semibold ring-1 ring-inset transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-emerald-500/20 text-emerald-100 ring-emerald-400/45'
                        : 'bg-[#0a101e] text-slate-300 ring-white/[0.08] hover:bg-white/[0.05]'
                    }`}
                  >
                    {tpl.categoryLabel}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {SHOWBIZ_BUSINESS_TEMPLATES.map((tpl) => {
                const selected = ventureCategory === tpl.category;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleSelectTemplate(tpl)}
                    className={`rounded-xl p-2 text-left ring-1 ring-inset transition-colors ${
                      selected
                        ? 'bg-emerald-500/18 ring-emerald-400/45'
                        : 'bg-[#0a101e] ring-white/[0.07] hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[11.5px] font-bold text-slate-100">
                        {tpl.name}
                      </span>
                      <span className="shrink-0 text-[10px] font-semibold text-emerald-300 tabular-nums">
                        ~{tpl.defaultYieldPct}%
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-[10px] text-slate-400 tabular-nums">
                      Vốn {formatUsd(tpl.minCapitalUsd)} · {tpl.summary}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Core Name + Drop Code / Capital */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={ventureName}
              onChange={(e) => setVentureName(e.target.value)}
              placeholder={
                isFashionBuilderMode
                  ? 'Tên BST / Dự án (VD: Wavy Footwear Drop 01)'
                  : `Tên dự án (VD: ${selectedTemplate.name})`
              }
              className="min-h-[38px] w-full rounded-xl bg-[#0a101e] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-emerald-400/50"
            />
            {isFashionBuilderMode ? (
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  value={ventureDropCode}
                  onChange={(e) => setVentureDropCode(e.target.value)}
                  placeholder="Mã đợt (VD: BST-01)"
                  className="min-h-[38px] w-full rounded-xl bg-[#0a101e] px-2.5 text-xs font-semibold text-amber-200 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-emerald-400/50"
                />
                <select
                  value={ventureFashionLine}
                  onChange={(e) =>
                    setVentureFashionLine(e.target.value as ShowbizFashionProductType)
                  }
                  className="min-h-[38px] w-full rounded-xl bg-[#0a101e] px-2 text-xs font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-emerald-400/50"
                >
                  {(
                    Object.keys(SHOWBIZ_FASHION_LINE_LABELS) as ShowbizFashionProductType[]
                  ).map((k) => (
                    <option key={k} value={k}>
                      {SHOWBIZ_FASHION_LINE_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <CurrencyInput
                  value={ventureCapital}
                  onChangeValue={setVentureCapital}
                  placeholder="Vốn (VD: 30.000)"
                  className="min-h-[38px] min-w-0 flex-1 rounded-xl bg-[#0a101e] px-3 text-xs font-semibold text-slate-100 tabular-nums ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-emerald-400/50"
                />
                <button
                  type="button"
                  onClick={handleLaunchVenture}
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-emerald-500/28 px-3.5 text-xs font-bold text-emerald-50 ring-1 ring-inset ring-emerald-400/45 hover:bg-emerald-500/38 whitespace-nowrap"
                >
                  <Briefcase className="h-3.5 w-3.5 shrink-0" />
                  <span>Giải ngân</span>
                </button>
              </div>
            )}
          </div>

          {/* FASHION BST FULL BUILDER */}
          {isFashionBuilderMode && (
            <div className="space-y-2.5 border-t border-white/[0.07] pt-2.5">
              {/* BST Cover Image + Global Visual Metadata */}
              <div className="rounded-xl bg-[#0a101e] p-2.5 ring-1 ring-white/[0.08] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {ventureCoverImageData ? (
                      <img
                        src={ventureCoverImageData}
                        alt="Ảnh bìa BST"
                        onClick={() => onOpenLightbox?.(ventureCoverImageData)}
                        className="h-11 w-11 shrink-0 cursor-pointer rounded-lg object-cover object-[50%_20%] ring-1 ring-white/15"
                      />
                    ) : (
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-900 ring-1 ring-white/10 text-slate-500">
                        <Package className="h-4 w-4" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-slate-200 truncate">
                        Ảnh Lookbook / Bìa BST & Mô tả nhận diện
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">
                        Giúp NPC, fan MXH & cốt truyện nhận diện đúng màu sắc, kiểu dáng
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => ventureCoverInputRef.current?.click()}
                    className="inline-flex min-h-[30px] shrink-0 items-center gap-1 rounded-lg bg-sky-500/18 px-2.5 text-[10.5px] font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/30 hover:bg-sky-500/28 whitespace-nowrap"
                  >
                    <ImagePlus className="h-3 w-3 shrink-0" />
                    <span>{ventureCoverImageData ? 'Đổi ảnh' : 'Tải ảnh BST'}</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                  <input
                    type="text"
                    value={ventureMetaColors}
                    onChange={(e) => setVentureMetaColors(e.target.value)}
                    placeholder="Bảng màu (VD: Kem, Đỏ đô, Đen)"
                    className="min-h-[30px] rounded-lg bg-[#131d31] px-2 text-[11px] text-slate-200 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.07] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={ventureMetaStyle}
                    onChange={(e) => setVentureMetaStyle(e.target.value)}
                    placeholder="Phong cách/Chất liệu (VD: Da lộn, Streetwear)"
                    className="min-h-[30px] rounded-lg bg-[#131d31] px-2 text-[11px] text-slate-200 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.07] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={ventureMetaDetails}
                    onChange={(e) => setVentureMetaDetails(e.target.value)}
                    placeholder="Chi tiết đặc trưng (VD: Đế răng cưa, logo thêu)"
                    className="min-h-[30px] rounded-lg bg-[#131d31] px-2 text-[11px] text-slate-200 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.07] focus:outline-none"
                  />
                </div>
              </div>

              {/* Concrete Product Items List (Wavys LAB 3-category + Smart Split) */}
              <ShowbizLabSmartSplitModal
                open={newBstSmartSplitOpen}
                state={state}
                mode="new_bst_draft"
                ventureName={ventureName || 'BST Mới'}
                maxUnitsCap={ventureMaxUnitsCap}
                footwearOptions={newBstFootwearOptions}
                onClose={() => setNewBstSmartSplitOpen(false)}
                onSaveAll={handleImportSmartSplitToNewBst}
                onSaveSingle={handleSaveSingleSmartSplitToNewBst}
                onShowBanner={onShowBanner}
              />

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-slate-200">
                    Danh sách mẫu ({ventureItems.length} mẫu · {draftBstSummary.totalBatch.toLocaleString('en-US')} sp)
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setNewBstSmartSplitOpen(true)}
                      className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-sky-500/22 px-2.5 text-[10.5px] font-bold text-sky-100 ring-1 ring-inset ring-sky-400/40 hover:bg-sky-500/32 whitespace-nowrap"
                    >
                      <ClipboardPaste className="h-3 w-3 shrink-0" />
                      <span>Dán ý tưởng & Tự tách</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleRunAiEstimate()}
                      disabled={ventureEstimating}
                      className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-amber-500/20 px-2.5 text-[10.5px] font-bold text-amber-200 ring-1 ring-inset ring-amber-400/35 hover:bg-amber-500/30 disabled:opacity-50 whitespace-nowrap"
                    >
                      {ventureEstimating ? (
                        <Loader2 className="h-3 w-3 shrink-0 animate-spin" />
                      ) : (
                        <Sparkles className="h-3 w-3 shrink-0" />
                      )}
                      <span>AI ước tính</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddDraftItem()}
                      className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-white/[0.07] px-2.5 text-[10.5px] font-semibold text-emerald-200 ring-1 ring-inset ring-emerald-400/30 hover:bg-white/[0.12] whitespace-nowrap"
                    >
                      <Plus className="h-3 w-3 shrink-0" />
                      <span>Tạo mẫu mới</span>
                    </button>
                  </div>
                </div>

                {ventureDropConceptNote && (
                  <div className="rounded-xl bg-[#0a101e] p-2 ring-1 ring-sky-400/20">
                    <div className="mb-1 flex items-center justify-between text-[10px] font-bold text-sky-200">
                      <span>Ghi chú BST / Bối cảnh drop</span>
                      <button
                        type="button"
                        onClick={() => setVentureDropConceptNote('')}
                        className="text-slate-400 hover:text-slate-200"
                      >
                        Xóa
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={ventureDropConceptNote}
                      onChange={(e) => setVentureDropConceptNote(e.target.value)}
                      className="w-full resize-none rounded-lg bg-[#131d31] px-2 py-1 text-[10.5px] text-slate-200 ring-1 ring-white/[0.06] focus:outline-none"
                    />
                  </div>
                )}

                {ventureAiProjectionNote && (
                  <div className="rounded-xl bg-amber-500/10 px-2.5 py-2 text-[11px] leading-snug text-amber-100 ring-1 ring-inset ring-amber-400/25">
                    <span className="font-bold text-amber-300">
                      Ước tính thị trường ({ventureAiDemandScore ?? 72}/100):{' '}
                    </span>
                    {ventureAiProjectionNote}
                  </div>
                )}

                <div className="space-y-2">
                  {ventureItems.map((it, idx) => {
                    const labCat = inferLabCategoryFromItem(it);
                    const isJewelry = labCat === 'jewelry';
                    const isApparel = labCat === 'apparel';
                    const itemTier: ShowbizProductTier =
                      it.tier === 'limited' || it.tier === 'collab' ? it.tier : 'gr';
                    const itemFin = computeProductFinancials(it);

                    return (
                      <div
                        key={it.id}
                        className="space-y-2 rounded-xl bg-[#0a101e] p-2.5 ring-1 ring-white/[0.08]"
                      >
                        {/* Header: Photo + Name + Delete */}
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              pendingDraftItemIdRef.current = it.id;
                              draftItemImgInputRef.current?.click();
                            }}
                            title="Tải ảnh sản phẩm"
                            className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-900 ring-1 ring-white/15 hover:ring-sky-400/50"
                          >
                            {it.imageData ? (
                              <img
                                src={it.imageData}
                                alt={it.name}
                                className="h-full w-full object-cover object-[50%_20%]"
                              />
                            ) : (
                              <Camera className="h-3.5 w-3.5 text-slate-400" />
                            )}
                          </button>
                          <input
                            type="text"
                            value={it.name}
                            onChange={(e) =>
                              handleUpdateDraftItem(it.id, { name: e.target.value })
                            }
                            placeholder={`Tên mẫu #${idx + 1}`}
                            className="min-h-[34px] min-w-0 flex-1 rounded-lg bg-[#131d31] px-2.5 text-xs font-semibold text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none"
                          />
                          {ventureItems.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveDraftItem(it.id)}
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.05] text-slate-400 hover:bg-rose-500/20 hover:text-rose-200"
                              aria-label="Xóa mẫu"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>

                        {/* Category (resets item state cleanly on switch) + Tier */}
                        <div className="grid grid-cols-2 gap-1.5">
                          <select
                            value={labCat}
                            onChange={(e) =>
                              handleResetDraftItemCategory(
                                it.id,
                                e.target.value as ShowbizLabCategory,
                              )
                            }
                            className="min-h-[30px] rounded-lg bg-[#131d31] px-2 text-[11px] font-semibold text-sky-200 ring-1 ring-inset ring-white/[0.08] focus:outline-none"
                          >
                            {LAB_CATEGORIES_ORDER.map((c) => (
                              <option key={c} value={c}>
                                {LAB_CATEGORY_META[c].label} ({LAB_CATEGORY_META[c].viLabel})
                              </option>
                            ))}
                          </select>

                          <select
                            value={itemTier}
                            onChange={(e) => {
                              const nextTier = e.target.value as ShowbizProductTier;
                              handleUpdateDraftItem(it.id, {
                                tier: nextTier,
                                styleVibe: PRODUCT_TIER_META[nextTier].label,
                              });
                            }}
                            className="min-h-[30px] rounded-lg bg-[#131d31] px-2 text-[11px] font-semibold text-amber-200 ring-1 ring-inset ring-white/[0.08] focus:outline-none"
                          >
                            {PRODUCT_TIERS_ORDER.map((t) => (
                              <option key={t} value={t}>
                                {PRODUCT_TIER_META[t].label}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Category-specific direct fields */}
                        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                          <input
                            type="text"
                            value={it.itemTypeLabel ?? it.subStyle ?? ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              const nextType = mapLabCategoryToProductType(labCat, val, it.name);
                              handleUpdateDraftItem(it.id, {
                                itemTypeLabel: val,
                                subStyle: val,
                                productType: nextType,
                              });
                            }}
                            placeholder={
                              isJewelry
                                ? 'Loại trang sức (Nhẫn, Dây chuyền, Grillz...)'
                                : isApparel
                                  ? 'Loại món (Áo khoác / Parka, Áo thun, Quần...)'
                                  : 'Loại giày (Sneaker, Boots, Runner...)'
                            }
                            className="min-h-[30px] rounded-lg bg-[#131d31] px-2 text-[10.5px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.07] focus:outline-none"
                          />
                          {!isJewelry && (
                            <input
                              type="text"
                              value={it.silhouetteFit || ''}
                              onChange={(e) =>
                                handleUpdateDraftItem(it.id, { silhouetteFit: e.target.value })
                              }
                              placeholder="Phom dáng (Oversized parka, Boxy crop...)"
                              className="min-h-[30px] rounded-lg bg-[#131d31] px-2 text-[10.5px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.07] focus:outline-none"
                            />
                          )}
                          <input
                            type="text"
                            value={it.material || it.imageMeta?.styleOrMaterial || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              handleUpdateDraftItem(it.id, {
                                material: val,
                                imageMeta: { ...(it.imageMeta || {}), styleOrMaterial: val },
                              });
                            }}
                            placeholder={
                              isJewelry
                                ? 'Chất liệu / hoàn thiện (Bạc 925, 18K, Rhodium...)'
                                : isApparel
                                  ? 'Chất liệu vải (Nylon 3 lớp, lót lụa...)'
                                  : 'Chất liệu thân & đế giày'
                            }
                            className="min-h-[30px] rounded-lg bg-[#131d31] px-2 text-[10.5px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.07] focus:outline-none"
                          />
                          <input
                            type="text"
                            value={it.colorPattern || it.imageMeta?.colors || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              handleUpdateDraftItem(it.id, {
                                colorPattern: val,
                                imageMeta: { ...(it.imageMeta || {}), colors: val },
                              });
                            }}
                            placeholder="Phối màu (hỗ trợ nhiều phối màu)"
                            className="min-h-[30px] rounded-lg bg-[#131d31] px-2 text-[10.5px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.07] focus:outline-none"
                          />
                          <input
                            type="text"
                            value={
                              isJewelry
                                ? it.sizeOrEngraving || it.imageMeta?.keyDetails || ''
                                : it.structureOrLinkedPair || it.imageMeta?.keyDetails || ''
                            }
                            onChange={(e) => {
                              const val = e.target.value;
                              handleUpdateDraftItem(it.id, {
                                ...(isJewelry
                                  ? { sizeOrEngraving: val }
                                  : { structureOrLinkedPair: val }),
                                imageMeta: { ...(it.imageMeta || {}), keyDetails: val },
                              });
                            }}
                            placeholder={
                              isJewelry
                                ? 'Kích thước / chi tiết khắc (size, dài, khắc series/mã BST)'
                                : isApparel
                                  ? 'Chi tiết cấu trúc & ghi chú set phối'
                                  : 'Chi tiết cấu trúc đế/mũi/logo'
                            }
                            className="min-h-[30px] rounded-lg bg-[#131d31] px-2 text-[10.5px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.07] focus:outline-none sm:col-span-2"
                          />
                          {isApparel && (
                            <select
                              value={
                                it.linkedFootwearId &&
                                newBstFootwearOptions.some((f) => f.id === it.linkedFootwearId)
                                  ? it.linkedFootwearId
                                  : ''
                              }
                              onChange={(e) => {
                                const pickedId = e.target.value;
                                const picked = newBstFootwearOptions.find((f) => f.id === pickedId);
                                handleUpdateDraftItem(it.id, {
                                  linkedFootwearId: picked?.id || undefined,
                                  linkedFootwearName: picked?.name || undefined,
                                });
                              }}
                              className="min-h-[30px] rounded-lg bg-[#131d31] px-2 text-[10.5px] font-semibold text-violet-200 ring-1 ring-inset ring-violet-400/30 focus:outline-none sm:col-span-2"
                            >
                              <option value="">
                                {newBstFootwearOptions.length > 0
                                  ? '-- Liên kết giày Footwear trong BST / Wavys LAB (tùy chọn) --'
                                  : '-- Chưa có mẫu giày Footwear nào trong Wavys LAB --'}
                              </option>
                              {newBstFootwearOptions.some((f) => f.isCurrentVenture) && (
                                <optgroup label="Giày trong BST này">
                                  {newBstFootwearOptions
                                    .filter((f) => f.isCurrentVenture)
                                    .map((f) => (
                                      <option key={f.id} value={f.id}>
                                        {f.name}
                                        {f.colorPattern ? ` · ${f.colorPattern}` : ''}
                                      </option>
                                    ))}
                                </optgroup>
                              )}
                              {newBstFootwearOptions.some((f) => !f.isCurrentVenture) && (
                                <optgroup label="Giày ở các BST khác (Wavys LAB)">
                                  {newBstFootwearOptions
                                    .filter((f) => !f.isCurrentVenture)
                                    .map((f) => (
                                      <option key={f.id} value={f.id}>
                                        {f.name} ({f.ventureName})
                                      </option>
                                    ))}
                                </optgroup>
                              )}
                            </select>
                          )}
                        </div>

                        {/* Numbers row */}
                        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
                          <label className="flex flex-col rounded-lg bg-[#131d31] px-2 py-1 ring-1 ring-inset ring-white/[0.08]">
                            <span className="text-[8.5px] text-slate-400">Vốn SX ($)</span>
                            <input
                              type="number"
                              min={0}
                              value={it.unitCostUsd}
                              onChange={(e) =>
                                handleUpdateDraftItem(it.id, {
                                  unitCostUsd: Math.max(0, Number(e.target.value) || 0),
                                })
                              }
                              className="w-full bg-transparent text-[11px] font-bold text-amber-200 tabular-nums focus:outline-none"
                            />
                          </label>
                          <label className="flex flex-col rounded-lg bg-[#131d31] px-2 py-1 ring-1 ring-inset ring-white/[0.08]">
                            <span className="text-[8.5px] text-slate-400">Bán lẻ ($)</span>
                            <input
                              type="number"
                              min={1}
                              value={it.unitPriceUsd}
                              onChange={(e) =>
                                handleUpdateDraftItem(it.id, {
                                  unitPriceUsd: Math.max(1, Number(e.target.value) || 0),
                                })
                              }
                              className="w-full bg-transparent text-[11px] font-bold text-emerald-300 tabular-nums focus:outline-none"
                            />
                          </label>
                          <label className="flex flex-col rounded-lg bg-[#131d31] px-2 py-1 ring-1 ring-inset ring-white/[0.08]">
                            <span className="text-[8.5px] text-slate-400">SL lô (sp)</span>
                            <input
                              type="number"
                              min={1}
                              value={it.batchQty}
                              onChange={(e) =>
                                handleUpdateDraftItem(it.id, {
                                  batchQty: Math.max(1, Math.round(Number(e.target.value) || 0)),
                                })
                              }
                              className="w-full bg-transparent text-[11px] font-bold text-sky-200 tabular-nums focus:outline-none"
                            />
                          </label>
                          <label className="flex flex-col rounded-lg bg-[#131d31] px-2 py-1 ring-1 ring-inset ring-white/[0.08]">
                            <span className="text-[8.5px] text-slate-400">MKT ($)</span>
                            <input
                              type="number"
                              min={0}
                              value={it.marketingCostUsd || 0}
                              onChange={(e) =>
                                handleUpdateDraftItem(it.id, {
                                  marketingCostUsd: Math.max(0, Number(e.target.value) || 0),
                                })
                              }
                              className="w-full bg-transparent text-[11px] font-bold text-slate-100 tabular-nums focus:outline-none"
                            />
                          </label>
                          <label className="col-span-2 flex flex-col rounded-lg bg-[#131d31] px-2 py-1 ring-1 ring-inset ring-white/[0.08] sm:col-span-1">
                            <span className="text-[8.5px] text-slate-400">Vận hành ($)</span>
                            <input
                              type="number"
                              min={0}
                              value={it.operatingCostPerCycleUsd || 0}
                              onChange={(e) =>
                                handleUpdateDraftItem(it.id, {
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

                        <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-white/[0.06] pt-1.5 text-[9.5px] tabular-nums text-slate-400">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span
                              className={
                                itemFin.grossMarginPct < 40 ? 'text-amber-300' : 'text-emerald-300'
                              }
                            >
                              Biên lãi: <strong>{itemFin.grossMarginPct}%</strong>
                            </span>
                            <span className="text-slate-200">
                              Tổng vốn SX: <strong>{formatUsd(itemFin.totalCapitalUsd)}</strong>
                            </span>
                            {savedDraftItemMap[it.id] && (
                              <span className="rounded bg-amber-500/18 px-1.5 py-0.5 text-[9px] font-bold text-amber-200 ring-1 ring-amber-400/35">
                                Đã lưu · Chờ ra mắt (0 bán)
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleSaveSingleDraftItemToBst(it)}
                            title="Lưu riêng mẫu này vào BST ở trạng thái chưa mở bán (sold = 0)"
                            className={`inline-flex min-h-[28px] shrink-0 items-center gap-1 rounded-lg px-2.5 text-[10.5px] font-bold ring-1 transition ${
                              savedDraftItemMap[it.id]
                                ? 'bg-emerald-500/18 text-emerald-200 ring-emerald-400/35 hover:bg-emerald-500/28'
                                : 'bg-sky-500/24 text-sky-100 ring-sky-400/45 hover:bg-sky-500/34'
                            }`}
                          >
                            <Save className="h-3 w-3 shrink-0" />
                            <span>{savedDraftItemMap[it.id] ? 'Cập nhật mẫu' : 'Lưu mẫu'}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Marketing & Operating Costs + Project Edition Caps */}
              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col rounded-xl bg-[#0a101e] px-2.5 py-1.5 ring-1 ring-inset ring-white/[0.08]">
                  <span className="text-[10px] text-slate-400">Ngân sách Marketing ($)</span>
                  <CurrencyInput
                    value={ventureMarketingUsd}
                    onChangeValue={setVentureMarketingUsd}
                    className="mt-0.5 w-full bg-transparent text-xs font-bold text-slate-100 tabular-nums focus:outline-none"
                  />
                </label>
                <label className="flex flex-col rounded-xl bg-[#0a101e] px-2.5 py-1.5 ring-1 ring-inset ring-white/[0.08]">
                  <span className="text-[10px] text-slate-400">Chi phí vận hành / kỳ ($)</span>
                  <CurrencyInput
                    value={ventureOperatingPerCycleUsd}
                    onChangeValue={setVentureOperatingPerCycleUsd}
                    className="mt-0.5 w-full bg-transparent text-xs font-bold text-slate-100 tabular-nums focus:outline-none"
                  />
                </label>
                <label className="flex flex-col rounded-xl bg-[#0a101e] px-2.5 py-1.5 ring-1 ring-inset ring-white/[0.08]">
                  <span className="text-[10px] text-slate-400">Giới hạn số mẫu / dự án</span>
                  <input
                    type="number"
                    min={Math.max(1, ventureItems.length)}
                    max={24}
                    value={ventureMaxSlots}
                    onChange={(e) =>
                      setVentureMaxSlots(
                        Math.max(ventureItems.length, Math.min(24, Math.round(Number(e.target.value) || 8))),
                      )
                    }
                    className="mt-0.5 w-full bg-transparent text-xs font-bold text-amber-200 tabular-nums focus:outline-none"
                  />
                </label>
                <label className="flex flex-col rounded-xl bg-[#0a101e] px-2.5 py-1.5 ring-1 ring-inset ring-white/[0.08]">
                  <span className="text-[10px] text-slate-400">Trần sản lượng / dự án (sp)</span>
                  <input
                    type="number"
                    min={Math.max(50, draftBstSummary.totalBatch)}
                    max={500000}
                    step={500}
                    value={ventureMaxUnitsCap}
                    onChange={(e) =>
                      setVentureMaxUnitsCap(
                        Math.max(
                          draftBstSummary.totalBatch || 50,
                          Math.round(Number(e.target.value) || DEFAULT_FASHION_MAX_UNITS_CAP),
                        ),
                      )
                    }
                    className="mt-0.5 w-full bg-transparent text-xs font-bold text-sky-200 tabular-nums focus:outline-none"
                  />
                </label>
                <label className="col-span-2 flex flex-col rounded-xl bg-[#0a101e] px-2.5 py-1.5 ring-1 ring-inset ring-emerald-400/25">
                  <span className="text-[10px] text-emerald-300">
                    Nhà mốt / Cửa hàng phân phối (tự động niêm yết lên Shop khi mở bán)
                  </span>
                  <select
                    value={ventureFashionHouseId}
                    onChange={(e) => setVentureFashionHouseId(e.target.value)}
                    className="mt-0.5 w-full bg-transparent text-xs font-bold text-slate-100 focus:outline-none"
                  >
                    <option
                      value={makeMcOwnHouseId(economy.companyName?.trim() || 'Wavy Atelier')}
                      className="bg-[#0e1628]"
                    >
                      {economy.companyName?.trim() || 'Wavy Atelier'} (Cửa hàng Flagship của Main)
                    </option>
                    <optgroup label="Collab với 36 Nhà mốt thực tế" className="bg-[#0e1628]">
                      {REAL_FASHION_HOUSES.map((h) => (
                        <option key={h.id} value={h.id} className="bg-[#0e1628]">
                          {h.name} ({h.originCountry})
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-500/10 px-3 py-2 ring-1 ring-inset ring-emerald-400/25">
                <div className="space-y-0.5 text-[10.5px] tabular-nums">
                  <div className="text-slate-300">
                    Tổng vốn SX (SX + MKT + VH):{' '}
                    <span className="font-bold text-amber-200">
                      {formatUsd(draftBstSummary.totalUpfront)}
                    </span>
                  </div>
                  <div className="text-slate-400">
                    Doanh thu tối đa:{' '}
                    <span className="font-semibold text-emerald-300">
                      {formatUsd(draftBstSummary.estRev)}
                    </span>{' '}
                    · Lãi gộp ước tính:{' '}
                    <span
                      className={`font-semibold ${
                        draftBstSummary.estGrossProfit >= 0
                          ? 'text-emerald-300'
                          : 'text-rose-300'
                      }`}
                    >
                      {formatUsd(draftBstSummary.estGrossProfit, { signed: true })}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLaunchVenture}
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-emerald-500/28 px-4 text-xs font-bold text-emerald-50 ring-1 ring-inset ring-emerald-400/45 hover:bg-emerald-500/38 whitespace-nowrap"
                >
                  <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
                  <span>Mở bán BST</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Collapsible Drawer: Manual Income / Expense */}
      {drawer === 'record' && (
        <div className="space-y-2 rounded-2xl border border-sky-400/25 bg-[#0f1829] p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-100">
              Ghi nhận dòng tiền ({accountMode === 'company' ? 'Công ty' : 'Cá nhân'})
            </span>
            <div className="inline-flex rounded-lg bg-[#080d18] p-0.5 ring-1 ring-inset ring-white/[0.08]">
              <button
                type="button"
                onClick={() => setTxDir('in')}
                className={`min-h-[28px] rounded-md px-2 text-[11px] font-semibold ${
                  txDir === 'in'
                    ? 'bg-emerald-500/24 text-emerald-100'
                    : 'text-slate-400'
                }`}
              >
                Tiền vào (+)
              </button>
              <button
                type="button"
                onClick={() => setTxDir('out')}
                className={`min-h-[28px] rounded-md px-2 text-[11px] font-semibold ${
                  txDir === 'out'
                    ? 'bg-rose-500/24 text-rose-100'
                    : 'text-slate-400'
                }`}
              >
                Chi ra (-)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={txTitle}
              onChange={(e) => setTxTitle(e.target.value)}
              placeholder="Nội dung (VD: Ký đại sứ thương hiệu...)"
              className="min-h-[38px] w-full rounded-xl bg-[#0a101e] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
            />
            <CurrencyInput
              value={txAmount}
              onChangeValue={setTxAmount}
              placeholder="Số tiền USD (VD: 15.000)"
              className="min-h-[38px] w-full rounded-xl bg-[#0a101e] px-3 text-xs font-semibold text-slate-100 tabular-nums ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={txNote}
              onChange={(e) => setTxNote(e.target.value)}
              placeholder="Ghi chú thêm (tùy chọn)"
              className="min-h-[38px] min-w-0 flex-1 rounded-xl bg-[#0a101e] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
            />
            <button
              type="button"
              onClick={handleRecordTx}
              className="inline-flex min-h-[38px] shrink-0 items-center rounded-xl bg-sky-500/26 px-3.5 text-xs font-bold text-sky-50 ring-1 ring-inset ring-sky-400/45 hover:bg-sky-500/36"
            >
              Xác nhận
            </button>
          </div>
        </div>
      )}

      {/* Collapsible Drawer: Internal Transfer Personal <-> Company */}
      {drawer === 'transfer' && (
        <div className="space-y-2 rounded-2xl border border-amber-400/25 bg-[#0f1829] p-3">
          {!companyFounded ? (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
              <span>
                Chưa có quỹ công ty để chuyển tiền. Hãy thành lập công ty trước.
              </span>
              <button
                type="button"
                onClick={() => {
                  setAccountMode('company');
                  setDrawer('none');
                }}
                className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-xl bg-amber-500/22 px-3 text-[11.5px] font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/40"
              >
                <Building2 className="h-3.5 w-3.5 shrink-0" />
                <span>Mở công ty</span>
              </button>
            </div>
          ) : (
            <>
              <div className="text-xs font-bold text-slate-100">
                {accountMode === 'personal'
                  ? `Chuyển vốn từ Cá nhân → ${economy.companyName}`
                  : `Rút tiền từ ${economy.companyName} → Tài khoản Cá nhân`}
              </div>
              <div className="flex items-center gap-1.5">
                <CurrencyInput
                  value={transferAmount}
                  onChangeValue={setTransferAmount}
                  placeholder="Số tiền USD (VD: 20.000)"
                  className="min-h-[38px] min-w-0 flex-1 rounded-xl bg-[#0a101e] px-3 text-xs font-semibold text-slate-100 tabular-nums ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-amber-400/50"
                />
                <button
                  type="button"
                  onClick={handleTransfer}
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-amber-500/26 px-3.5 text-xs font-bold text-amber-50 ring-1 ring-inset ring-amber-400/45 hover:bg-amber-500/36"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" />
                  <span>Chuyển ngay</span>
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Inner Switch: Dự án / BĐS & Garage / Sao kê */}
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#090f1d] p-1 ring-1 ring-inset ring-white/[0.07]">
        <button
          type="button"
          onClick={() => setInnerTab('ventures')}
          className={`flex min-h-[38px] items-center justify-center gap-1 rounded-lg px-1.5 text-[11.5px] font-semibold transition-colors ${
            innerTab === 'ventures'
              ? 'bg-sky-500/22 text-sky-100 ring-1 ring-inset ring-sky-400/40'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Briefcase className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Dự án ({economy.ventures.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setInnerTab('assets')}
          className={`flex min-h-[38px] items-center justify-center gap-1 rounded-lg px-1.5 text-[11.5px] font-semibold transition-colors ${
            innerTab === 'assets'
              ? 'bg-violet-500/24 text-violet-100 ring-1 ring-inset ring-violet-400/45'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Shirt className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Tủ đồ·BĐS ({totalAssetItemCount})</span>
        </button>
        <button
          type="button"
          onClick={() => setInnerTab('ledger')}
          className={`flex min-h-[38px] items-center justify-center gap-1 rounded-lg px-1.5 text-[11.5px] font-semibold transition-colors ${
            innerTab === 'ledger'
              ? 'bg-sky-500/22 text-sky-100 ring-1 ring-inset ring-sky-400/40'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <ReceiptText className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Sao kê ({economy.transactions.length})</span>
        </button>
      </div>

      {/* PERSONAL ASSETS: TỦ ĐỒ & SHOP 36+ NHÀ MỐT, BĐS, GARAGE & STUDIO */}
      {innerTab === 'assets' && (
        <div className="space-y-2.5">
          {/* Sub-tabs */}
          <div className="grid grid-cols-4 gap-1 rounded-xl bg-[#0d1424] p-1 ring-1 ring-inset ring-white/[0.06]">
            <button
              type="button"
              onClick={() => setAssetSubView('wardrobe')}
              className={`flex min-h-[34px] items-center justify-center gap-1 rounded-lg px-1 text-[10.5px] font-semibold ${
                assetSubView === 'wardrobe'
                  ? 'bg-violet-500/24 text-violet-100 ring-1 ring-inset ring-violet-400/45'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Shirt className="h-3 w-3 shrink-0" />
              <span className="truncate">Tủ·Flagship</span>
            </button>
            <button
              type="button"
              onClick={() => setAssetSubView('realestate')}
              className={`flex min-h-[34px] items-center justify-center gap-1 rounded-lg px-1 text-[10.5px] font-semibold ${
                assetSubView === 'realestate'
                  ? 'bg-emerald-500/22 text-emerald-100 ring-1 ring-inset ring-emerald-400/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Home className="h-3 w-3 shrink-0" />
              <span className="truncate">BĐS ({ownedRealEstate.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setAssetSubView('garage')}
              className={`flex min-h-[34px] items-center justify-center gap-1 rounded-lg px-1 text-[10.5px] font-semibold ${
                assetSubView === 'garage'
                  ? 'bg-amber-500/22 text-amber-100 ring-1 ring-inset ring-amber-400/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Car className="h-3 w-3 shrink-0" />
              <span className="truncate">Xe ({ownedGarage.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setAssetSubView('equipment')}
              className={`flex min-h-[34px] items-center justify-center gap-1 rounded-lg px-1 text-[10.5px] font-semibold ${
                assetSubView === 'equipment'
                  ? 'bg-sky-500/22 text-sky-100 ring-1 ring-inset ring-sky-400/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Disc3 className="h-3 w-3 shrink-0" />
              <span className="truncate">Studio ({ownedEquipment.length})</span>
            </button>
          </div>

          {/* WARDROBE & 36+ FASHION HOUSES SHOP SECTION */}
          {assetSubView === 'wardrobe' && (
            <ShowbizWardrobeAndShopView
              state={state}
              phone={phone}
              economy={economy}
              mcName={mc.name || 'Wavy'}
              accountMode={accountMode}
              onChangeAccountMode={setAccountMode}
              initialSelectedHouseId={selectedShopHouseId}
              onClearInitialHouseId={() => setSelectedShopHouseId(null)}
              onOpenVenturesStudio={() => setInnerTab('ventures')}
              onUpdateEconomy={onUpdateEconomy}
              onOpenLightbox={onOpenLightbox}
              onBridgeToStory={onBridgeToStory}
              onPublishShowcasePost={onPublishShowcasePost}
              onShowBanner={onShowBanner}
            />
          )}

          {/* REAL ESTATE SECTION */}
          {assetSubView === 'realestate' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <div className="text-[11px] text-slate-300">
                  Tổng giá trị BĐS:{' '}
                  <span className="font-bold text-emerald-300 tabular-nums">
                    {formatUsd(netWorth.realEstateValueUsd)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowReMarket((v) => !v)}
                  className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 text-[11px] font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-400/40 hover:bg-emerald-500/30"
                >
                  <Plus className="h-3 w-3 shrink-0" />
                  <span>{showReMarket ? 'Đóng sàn BĐS' : 'Sàn BĐS thực tế'}</span>
                </button>
              </div>

              {showReMarket && (() => {
                const ownedNames = new Set(
                  ownedRealEstate.map((p) => p.name.trim().toLowerCase()),
                );
                const regionTabs: Array<{
                  id: 'all' | 'us_la' | 'korea' | 'japan' | 'china' | 'europe' | 'other';
                  label: string;
                }> = [
                  { id: 'all', label: 'Tất cả' },
                  { id: 'us_la', label: 'Los Angeles (LA)' },
                  { id: 'korea', label: 'Hàn Quốc' },
                  { id: 'japan', label: 'Nhật Bản' },
                  { id: 'china', label: 'Trung Quốc / HK' },
                  { id: 'europe', label: 'Châu Âu' },
                  { id: 'other', label: 'Nội địa' },
                ];
                const filteredMarket = SHOWBIZ_REAL_ESTATE_MARKET.filter((mkt) => {
                  if (reRegionFilter !== 'all' && mkt.regionTag !== reRegionFilter) {
                    return false;
                  }
                  if (rePriceFilter === 'under_5m' && mkt.marketPriceUsd >= 5_000_000) {
                    return false;
                  }
                  if (
                    rePriceFilter === '5m_20m' &&
                    (mkt.marketPriceUsd < 5_000_000 || mkt.marketPriceUsd >= 20_000_000)
                  ) {
                    return false;
                  }
                  if (rePriceFilter === 'ultra_20m' && mkt.marketPriceUsd < 20_000_000) {
                    return false;
                  }
                  return true;
                });

                return (
                  <div className="space-y-2.5 rounded-2xl border border-emerald-400/25 bg-[#0e1a27]/95 p-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-semibold text-emerald-200">
                      <span className="inline-flex items-center gap-1">
                        <Globe className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                        <span>
                          Sàn BĐS Quốc tế &amp; Siêu sang LA ({accountMode === 'company' ? 'Quỹ công ty' : 'TK Cá nhân'})
                        </span>
                      </span>
                      <span className="tabular-nums text-emerald-300">
                        Số dư: {formatUsd(activeBalance)}
                      </span>
                    </div>

                    {/* Region / Country Filter */}
                    <div
                      {...reRegionFilterDrag}
                      className="mobile-h-tabs items-center gap-1 pb-0.5"
                    >
                      {regionTabs.map((rt) => {
                        const count =
                          rt.id === 'all'
                            ? SHOWBIZ_REAL_ESTATE_MARKET.length
                            : SHOWBIZ_REAL_ESTATE_MARKET.filter((m) => m.regionTag === rt.id)
                                .length;
                        const active = reRegionFilter === rt.id;
                        return (
                          <button
                            key={rt.id}
                            type="button"
                            onClick={() => setReRegionFilter(rt.id)}
                            className={`shrink-0 rounded-lg px-2 py-1 text-[10.5px] font-semibold transition-colors whitespace-nowrap ${
                              active
                                ? 'bg-emerald-500/28 text-emerald-50 ring-1 ring-inset ring-emerald-400/50'
                                : 'bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                            }`}
                          >
                            {rt.label} ({count})
                          </button>
                        );
                      })}
                    </div>

                    {/* Price Segment Filter */}
                    <div className="flex flex-wrap items-center gap-1">
                      {(
                        [
                          ['all', 'Mọi tầm giá'],
                          ['ultra_20m', 'Siêu sang $20M+'],
                          ['5m_20m', 'Cao cấp $5M–$20M'],
                          ['under_5m', 'Dưới $5M'],
                        ] as const
                      ).map(([pId, pLabel]) => (
                        <button
                          key={pId}
                          type="button"
                          onClick={() => setRePriceFilter(pId)}
                          className={`rounded-lg px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                            rePriceFilter === pId
                              ? 'bg-amber-500/25 text-amber-100 ring-1 ring-inset ring-amber-400/45'
                              : 'bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-slate-200'
                          }`}
                        >
                          {pLabel}
                        </button>
                      ))}
                      <span className="ml-auto text-[10px] text-slate-400 tabular-nums">
                        {filteredMarket.length} tin rao
                      </span>
                    </div>

                    {/* Listings */}
                    {filteredMarket.length === 0 ? (
                      <div className="rounded-xl border border-white/[0.06] bg-black/25 p-3 text-center text-[11px] text-slate-400">
                        Không có BĐS nào khớp bộ lọc khu vực &amp; tầm giá hiện tại.
                      </div>
                    ) : (
                      <div className="max-h-[420px] space-y-2 overflow-y-auto pr-0.5">
                        {filteredMarket.map((mkt) => {
                          const isOwned = ownedNames.has(mkt.name.trim().toLowerCase());
                          const isDealOpen = activeReDealId === mkt.id;
                          const canAfford = activeBalance >= mkt.marketPriceUsd;
                          const isHighValueOrIntl =
                            mkt.marketPriceUsd >= 10_000_000 || mkt.regionTag !== 'other';

                          return (
                            <div
                              key={mkt.id}
                              className="space-y-2 rounded-xl border border-white/[0.08] bg-black/30 p-2.5"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0 flex-1 space-y-1">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-[12px] font-bold text-slate-50">
                                      {mkt.name}
                                    </span>
                                    <span className="rounded bg-white/[0.07] px-1.5 py-0.5 text-[9.5px] font-semibold text-slate-200">
                                      {getPropertyTypeLabel(mkt.propertyType)}
                                    </span>
                                    <span className="rounded bg-sky-500/18 px-1.5 py-0.5 text-[9.5px] font-semibold text-sky-200">
                                      {mkt.country}
                                    </span>
                                    {mkt.marketPriceUsd >= 15_000_000 && (
                                      <span className="rounded bg-amber-500/22 px-1.5 py-0.5 text-[9.5px] font-bold text-amber-200">
                                        Siêu sang
                                      </span>
                                    )}
                                    {isOwned && (
                                      <span className="rounded bg-emerald-500/24 px-1.5 py-0.5 text-[9.5px] font-bold text-emerald-200">
                                        Đã sở hữu
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[10.5px] text-slate-300">
                                    {mkt.location} · Cho thuê ~{formatUsd(mkt.monthlyIncomeUsd)}/tháng
                                  </div>
                                  {mkt.highlights.length > 0 && (
                                    <div className="flex flex-wrap gap-1 pt-0.5">
                                      {mkt.highlights.map((hl) => (
                                        <span
                                          key={hl}
                                          className="rounded bg-white/[0.04] px-1.5 py-0.5 text-[9.5px] text-slate-300 ring-1 ring-inset ring-white/[0.06]"
                                        >
                                          {hl}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                  <p className="text-[10.5px] leading-snug text-slate-400">
                                    {mkt.note}
                                  </p>
                                </div>
                                <div className="shrink-0 text-right">
                                  <div className="text-[12.5px] font-extrabold text-emerald-300 tabular-nums">
                                    {formatUsd(mkt.marketPriceUsd)}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (isDealOpen) {
                                        setActiveReDealId(null);
                                      } else {
                                        setActiveReDealId(mkt.id);
                                        setReDealMode(isHighValueOrIntl ? 'lawyer' : 'direct');
                                        setReBridgeAfterBuy(true);
                                      }
                                    }}
                                    className="mt-1.5 inline-flex items-center gap-1 rounded-lg bg-emerald-500/25 px-2.5 py-1.5 text-[10.5px] font-bold text-emerald-100 ring-1 ring-inset ring-emerald-400/40 hover:bg-emerald-500/35"
                                  >
                                    <span>{isDealOpen ? 'Đóng' : 'Giao dịch'}</span>
                                  </button>
                                </div>
                              </div>

                              {/* Transaction / Lawyer Delegation Drawer */}
                              {isDealOpen && (
                                <div className="space-y-2 rounded-xl border border-sky-400/25 bg-[#0b1424] p-2.5">
                                  <div className="grid grid-cols-2 gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => setReDealMode('direct')}
                                      className={`flex min-h-[34px] items-center justify-center gap-1 rounded-lg px-2 text-[10.5px] font-semibold transition-colors ${
                                        reDealMode === 'direct'
                                          ? 'bg-emerald-500/24 text-emerald-100 ring-1 ring-inset ring-emerald-400/45'
                                          : 'bg-white/[0.04] text-slate-400 hover:text-slate-200'
                                      }`}
                                    >
                                      <Home className="h-3 w-3 shrink-0" />
                                      <span>Mua trực tiếp</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setReDealMode('lawyer')}
                                      className={`flex min-h-[34px] items-center justify-center gap-1 rounded-lg px-2 text-[10.5px] font-semibold transition-colors ${
                                        reDealMode === 'lawyer'
                                          ? 'bg-amber-500/24 text-amber-100 ring-1 ring-inset ring-amber-400/45'
                                          : 'bg-white/[0.04] text-slate-400 hover:text-slate-200'
                                      }`}
                                    >
                                      <Scale className="h-3 w-3 shrink-0" />
                                      <span>Ủy quyền luật sư</span>
                                    </button>
                                  </div>

                                  {reDealMode === 'lawyer' && (
                                    <div className="space-y-1.5 rounded-lg bg-black/25 p-2 ring-1 ring-inset ring-amber-400/20">
                                      <div className="text-[10px] font-semibold text-amber-200">
                                        Luật sư đại diện thẩm định, đàm phán &amp; ký quỹ kín (bảo mật danh tính)
                                      </div>
                                      <input
                                        type="text"
                                        value={reLawyerName}
                                        onChange={(e) => setReLawyerName(e.target.value)}
                                        placeholder="Tên luật sư / văn phòng đại diện"
                                        className="min-h-[32px] w-full rounded-lg bg-[#0c1322] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-amber-400/50"
                                      />
                                      <input
                                        type="text"
                                        value={reLawyerNote}
                                        onChange={(e) => setReLawyerNote(e.target.value)}
                                        placeholder="Nội dung ủy quyền (thẩm định pháp lý, đàm phán, chuyển nhượng...)"
                                        className="min-h-[32px] w-full rounded-lg bg-[#0c1322] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-amber-400/50"
                                      />
                                    </div>
                                  )}

                                  <label className="flex cursor-pointer items-center gap-2 text-[10.5px] text-slate-300">
                                    <input
                                      type="checkbox"
                                      checked={reBridgeAfterBuy}
                                      onChange={(e) => setReBridgeAfterBuy(e.target.checked)}
                                      className="h-3.5 w-3.5 rounded border-white/20 bg-slate-900 accent-sky-400"
                                    />
                                    <span>
                                      Đưa chi tiết giao dịch này vào mạch truyện ngay sau khi chốt mua
                                    </span>
                                  </label>

                                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleBuyMarketRealEstate(mkt, {
                                          mode: reDealMode,
                                          bridgeToStory: reBridgeAfterBuy,
                                          lawyerName: reLawyerName,
                                          lawyerNote: reLawyerNote,
                                        })
                                      }
                                      disabled={!canAfford}
                                      className="inline-flex min-h-[34px] flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-500/28 px-2.5 text-[11px] font-bold text-emerald-50 ring-1 ring-inset ring-emerald-400/45 hover:bg-emerald-500/38 disabled:opacity-45"
                                    >
                                      <Check className="h-3.5 w-3.5 shrink-0" />
                                      <span>
                                        {canAfford
                                          ? reDealMode === 'lawyer'
                                            ? `Ủy quyền chốt mua (${formatUsd(mkt.marketPriceUsd, { compact: true })})`
                                            : `Chốt mua ngay (${formatUsd(mkt.marketPriceUsd, { compact: true })})`
                                          : `Thiếu ${formatUsd(mkt.marketPriceUsd - activeBalance, { compact: true })}`}
                                      </span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onBridgeToStory(
                                          buildRealEstateStoryPrompt({
                                            name: mkt.name,
                                            propertyTypeLabel: getPropertyTypeLabel(mkt.propertyType),
                                            location: mkt.location,
                                            country: mkt.country,
                                            city: mkt.city,
                                            priceUsd: mkt.marketPriceUsd,
                                            monthlyIncomeUsd: mkt.monthlyIncomeUsd,
                                            highlights: mkt.highlights,
                                            actionKind: 'delegate_negotiate',
                                            lawyerName: reLawyerName,
                                            lawyerNote: reLawyerNote,
                                          }),
                                        );
                                        setActiveReDealId(null);
                                      }}
                                      className="inline-flex min-h-[34px] items-center justify-center gap-1 rounded-lg bg-sky-500/20 px-2.5 text-[10.5px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/35 hover:bg-sky-500/30"
                                      title="Chưa trừ tiền ngay — đưa lệnh ủy quyền luật sư khảo sát & đàm phán vào truyện"
                                    >
                                      <Scale className="h-3.5 w-3.5 shrink-0" />
                                      <span>Gửi ủy quyền luật sư vào truyện</span>
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}

              {ownedRealEstate.length === 0 ? (
                <div className="rounded-2xl border border-white/[0.07] bg-[#101829]/95 p-4 text-center text-xs text-slate-400">
                  Chưa sở hữu BĐS nào. Nạp file nhân vật có sẵn BĐS hoặc mở “Sàn BĐS thực tế” để mua tư dinh LA siêu sang &amp; BĐS quốc tế.
                </div>
              ) : (
                ownedRealEstate.map((prop) => (
                  <div
                    key={prop.id}
                    className="space-y-1.5 rounded-2xl border border-white/[0.08] bg-[#101829]/95 p-2.5"
                  >
                    <div className="flex items-start gap-2.5">
                      <AssetThumbSlot
                        kind="realestate"
                        title={prop.name}
                        imageData={prop.imageData}
                        onPickImage={() => handleTriggerAssetPhoto('realestate', prop.id)}
                        onRemoveImage={() => handleRemoveAssetPhoto('realestate', prop.id)}
                        onZoom={onOpenLightbox}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="truncate text-[12px] font-bold text-slate-50">
                                {prop.name}
                              </span>
                              {prop.country && (
                                <span className="rounded bg-sky-500/18 px-1.5 py-0.5 text-[9.5px] font-semibold text-sky-200">
                                  {prop.country}
                                </span>
                              )}
                              {prop.lawyerDelegated && (
                                <span className="inline-flex items-center gap-0.5 rounded bg-amber-500/20 px-1.5 py-0.5 text-[9.5px] font-semibold text-amber-200">
                                  <Scale className="h-2.5 w-2.5 shrink-0" />
                                  <span>Ủy quyền luật sư</span>
                                </span>
                              )}
                            </div>
                            <div className="truncate text-[10.5px] text-slate-400">
                              {prop.location}
                              {prop.monthlyIncomeUsd
                                ? ` · Dòng tiền ${formatUsd(prop.monthlyIncomeUsd)}/tháng`
                                : ''}
                            </div>
                          </div>
                          <div className="shrink-0 text-right text-[12px] font-bold text-emerald-300 tabular-nums">
                            {formatUsd(prop.estimatedValueUsd)}
                          </div>
                        </div>
                        {prop.note && (
                          <p className="mt-1 text-[10.5px] text-slate-300/85">{prop.note}</p>
                        )}
                        {prop.lawyerNote && (
                          <p className="mt-0.5 text-[10px] text-amber-200/85">
                            ⚖️ {prop.lawyerNote}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-white/[0.06] pt-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onBridgeToStory(
                              buildRealEstateStoryPrompt({
                                name: prop.name,
                                propertyTypeLabel: getPropertyTypeLabel(prop.propertyType),
                                location: prop.location,
                                country: prop.country,
                                city: prop.city,
                                priceUsd: prop.estimatedValueUsd,
                                monthlyIncomeUsd: prop.monthlyIncomeUsd,
                                actionKind: 'owned_context',
                              }),
                            )
                          }
                          className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-white/[0.05] px-2 text-[10.5px] font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.1]"
                        >
                          <ArrowUpRight className="h-3 w-3 text-emerald-300" />
                          <span>Đưa vào truyện</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onBridgeToStory(
                              buildRealEstateStoryPrompt({
                                name: prop.name,
                                propertyTypeLabel: getPropertyTypeLabel(prop.propertyType),
                                location: prop.location,
                                country: prop.country,
                                city: prop.city,
                                priceUsd: prop.estimatedValueUsd,
                                monthlyIncomeUsd: prop.monthlyIncomeUsd,
                                actionKind: 'owned_lawyer',
                                lawyerName: reLawyerName,
                                lawyerNote: prop.lawyerNote || reLawyerNote,
                              }),
                            )
                          }
                          className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-amber-500/14 px-2 text-[10.5px] font-semibold text-amber-200 ring-1 ring-inset ring-amber-400/30 hover:bg-amber-500/24"
                        >
                          <Scale className="h-3 w-3 shrink-0" />
                          <span>Ủy quyền luật sư</span>
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSellRealEstate(prop)}
                        className="inline-flex min-h-[30px] items-center rounded-lg bg-rose-500/15 px-2.5 text-[10.5px] font-semibold text-rose-200 ring-1 ring-inset ring-rose-400/30 hover:bg-rose-500/25"
                      >
                        Bán lại
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* GARAGE SECTION */}
          {assetSubView === 'garage' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <div className="text-[11px] text-slate-300">
                  Tổng giá trị Garage:{' '}
                  <span className="font-bold text-amber-300 tabular-nums">
                    {formatUsd(netWorth.garageValueUsd)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCarMarket((v) => !v)}
                  className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-amber-500/20 px-2.5 text-[11px] font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/40 hover:bg-amber-500/30"
                >
                  <Plus className="h-3 w-3 shrink-0" />
                  <span>{showCarMarket ? 'Đóng Showroom' : 'Showroom xe'}</span>
                </button>
              </div>

              {showCarMarket && (
                <div className="space-y-2 rounded-2xl border border-amber-400/25 bg-[#1b1812]/95 p-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-semibold text-amber-200">
                    <span>Showroom xe thực tế</span>
                    <span className="tabular-nums text-amber-300">
                      Số dư: {formatUsd(activeBalance)}
                    </span>
                  </div>
                  <div
                    {...carMarketFilterDrag}
                    className="mobile-h-tabs items-center gap-1 pb-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => setCarMarketFilter('all')}
                      className={`shrink-0 rounded-lg px-2 py-1 text-[10.5px] font-semibold transition-colors whitespace-nowrap ${
                        carMarketFilter === 'all'
                          ? 'bg-amber-500/28 text-amber-50 ring-1 ring-inset ring-amber-400/50'
                          : 'bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                      }`}
                    >
                      Tất cả ({SHOWBIZ_GARAGE_MARKET.length})
                    </button>
                    {VEHICLE_TYPE_OPTIONS.filter(
                      (opt) =>
                        opt.value === 'luxury_coupe' ||
                        SHOWBIZ_GARAGE_MARKET.some((c) => c.vehicleType === opt.value),
                    ).map((opt) => {
                      const count = SHOWBIZ_GARAGE_MARKET.filter(
                        (c) => c.vehicleType === opt.value,
                      ).length;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setCarMarketFilter(opt.value)}
                          className={`shrink-0 rounded-lg px-2 py-1 text-[10.5px] font-semibold transition-colors whitespace-nowrap ${
                            carMarketFilter === opt.value
                              ? 'bg-amber-500/28 text-amber-50 ring-1 ring-inset ring-amber-400/50'
                              : 'bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                          }`}
                        >
                          {opt.label} ({count})
                        </button>
                      );
                    })}
                  </div>
                  {SHOWBIZ_GARAGE_MARKET.filter(
                    (car) =>
                      carMarketFilter === 'all' ||
                      car.vehicleType === carMarketFilter,
                  ).map((car) => (
                    <div
                      key={car.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-black/25 p-2"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[11.5px] font-bold text-slate-100">
                          {car.name}
                        </div>
                        <div className="truncate text-[10px] text-slate-400">
                          {getVehicleTypeLabel(car.vehicleType)} · {car.brand} · {car.color}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleBuyMarketCar(car)}
                        className="shrink-0 rounded-lg bg-amber-500/25 px-2.5 py-1.5 text-[10.5px] font-bold text-amber-100 ring-1 ring-inset ring-amber-400/40 hover:bg-amber-500/35 tabular-nums"
                      >
                        Mua {formatUsd(car.marketPriceUsd, { compact: true })}
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {ownedGarage.length === 0 ? (
                <div className="rounded-2xl border border-white/[0.07] bg-[#101829]/95 p-4 text-center text-xs text-slate-400">
                  Garage đang trống. Nạp file nhân vật có sẵn xe hoặc mở “Showroom xe” để mua.
                </div>
              ) : (
                ownedGarage.map((car) => (
                  <div
                    key={car.id}
                    className="space-y-1.5 rounded-2xl border border-white/[0.08] bg-[#101829]/95 p-2.5"
                  >
                    <div className="flex items-start gap-2.5">
                      <AssetThumbSlot
                        kind="garage"
                        title={car.name}
                        imageData={car.imageData}
                        onPickImage={() => handleTriggerAssetPhoto('garage', car.id)}
                        onRemoveImage={() => handleRemoveAssetPhoto('garage', car.id)}
                        onZoom={onOpenLightbox}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-[12px] font-bold text-slate-50">
                              {car.name}
                            </div>
                            <div className="truncate text-[10.5px] text-slate-400">
                              {getVehicleTypeLabel(car.vehicleType)} · {car.brand}
                              {car.color ? ` · ${car.color}` : ''}
                              {car.plateNumber ? ` · Biển ${car.plateNumber}` : ''}
                            </div>
                          </div>
                          <div className="shrink-0 text-right text-[12px] font-bold text-amber-300 tabular-nums">
                            {formatUsd(car.estimatedValueUsd)}
                          </div>
                        </div>
                        {car.note && (
                          <p className="mt-1 text-[10.5px] text-slate-300/85">{car.note}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-1.5 border-t border-white/[0.06] pt-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onBridgeToStory(
                            `[Cập nhật từ Showbiz Phone — Garage]\n${mc.name} lấy chiếc ${car.name}${car.color ? ` màu ${car.color}` : ''} từ garage riêng để di chuyển cho lịch trình tiếp theo. Hãy đưa chi tiết này vào mạch truyện tự nhiên.`,
                          )
                        }
                        className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-white/[0.05] px-2 text-[10.5px] font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.1]"
                      >
                        <ArrowUpRight className="h-3 w-3 text-amber-300" />
                        <span>Đưa vào truyện</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSellCar(car)}
                        className="inline-flex min-h-[30px] items-center rounded-lg bg-rose-500/15 px-2.5 text-[10.5px] font-semibold text-rose-200 ring-1 ring-inset ring-rose-400/30 hover:bg-rose-500/25"
                      >
                        Sang nhượng
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* STUDIO / EQUIPMENT / CATALOG SECTION */}
          {assetSubView === 'equipment' && (
            <div className="space-y-2.5">
              {/* Top Studio Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
                <div className="text-[11px] text-slate-300">
                  Giá trị Phòng thu đã lắp:{' '}
                  <span className="font-bold text-sky-300 tabular-nums">
                    {formatUsd(studioMetrics.studioValueUsd)}
                  </span>
                  <span className="ml-1.5 text-[10px] text-slate-400">
                    (Tổng kho {formatUsd(netWorth.equipmentValueUsd)})
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setStudioRoomOpen((v) => !v)}
                    className={`inline-flex min-h-[30px] items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold ring-1 ring-inset ${
                      studioRoomOpen
                        ? 'bg-indigo-500/28 text-indigo-100 ring-indigo-400/45'
                        : 'bg-white/[0.06] text-slate-200 ring-white/[0.12] hover:bg-white/[0.12]'
                    }`}
                  >
                    <Sliders className="h-3 w-3 shrink-0" />
                    <span>{studioRoomOpen ? 'Thu gọn Phòng thu' : 'Mở Phòng thu Studio'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowStudioMarket((v) => !v)}
                    className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-sky-500/22 px-2.5 text-[11px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/40 hover:bg-sky-500/32"
                  >
                    <ShoppingBag className="h-3 w-3 shrink-0" />
                    <span>{showStudioMarket ? 'Đóng cửa hàng' : 'Cửa hàng Studio'}</span>
                  </button>
                </div>
              </div>

              {/* INTERACTIVE STUDIO ROOM PANEL */}
              {studioRoomOpen && (
                <div className="space-y-2.5 rounded-2xl border border-indigo-400/30 bg-gradient-to-b from-[#131d36]/95 to-[#0c1324]/95 p-3 shadow-lg">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      {editingStudioName ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={studioNameDraft}
                            onChange={(e) => setStudioNameDraft(e.target.value)}
                            className="w-full rounded-lg border border-indigo-400/40 bg-black/40 px-2 py-1 text-xs font-bold text-white focus:outline-none"
                            placeholder="Tên phòng thu..."
                          />
                          <button
                            type="button"
                            onClick={handleSaveStudioName}
                            className="rounded-lg bg-emerald-500/25 px-2 py-1 text-[10.5px] font-bold text-emerald-100 ring-1 ring-inset ring-emerald-400/40"
                          >
                            Lưu
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Radio className="h-3.5 w-3.5 shrink-0 text-indigo-300" />
                          <span className="truncate text-[13px] font-extrabold text-white">
                            {studioMetrics.studioName}
                          </span>
                          <span className="rounded-md bg-indigo-500/25 px-1.5 py-0.5 text-[9.5px] font-bold text-indigo-200 ring-1 ring-inset ring-indigo-400/35">
                            {studioMetrics.tierLabel}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setStudioNameDraft(studioMetrics.studioName);
                              setEditingStudioName(true);
                            }}
                            className="text-[10px] text-slate-400 underline hover:text-sky-300"
                          >
                            Đổi tên
                          </button>
                        </div>
                      )}
                      <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10.5px] text-slate-300">
                        <span>
                          Định giá phòng thu:{' '}
                          <strong className="text-emerald-300 tabular-nums">
                            {formatUsd(studioMetrics.studioValueUsd)}
                          </strong>
                        </span>
                        <span>·</span>
                        <span>
                          Đang lắp:{' '}
                          <strong className="text-sky-200">
                            {studioMetrics.equippedCount} thiết bị ({studioMetrics.micCount} micro)
                          </strong>
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setRecordDrawerOpen((v) => !v)}
                      className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-500/90 to-fuchsia-500/90 px-3 text-[11.5px] font-extrabold text-white shadow-md shadow-rose-950/40 transition-transform active:scale-95"
                    >
                      <Mic className="h-3.5 w-3.5" />
                      <span>{recordDrawerOpen ? 'Đóng bảng Thu âm' : 'Thu âm'}</span>
                    </button>
                  </div>

                  {/* Stacked Quality & Technical Stats */}
                  <div className="grid grid-cols-5 gap-1.5 rounded-xl bg-black/30 p-2 ring-1 ring-inset ring-white/[0.06]">
                    {[
                      { label: 'Âm thanh', val: studioMetrics.audioQualityScore, color: 'text-emerald-300' },
                      { label: 'Vocal', val: studioMetrics.vocalClarityScore, color: 'text-sky-300' },
                      { label: 'Mix', val: studioMetrics.mixScore, color: 'text-indigo-300' },
                      { label: 'Master', val: studioMetrics.masterScore, color: 'text-fuchsia-300' },
                      { label: 'Phối khí', val: studioMetrics.arrangementScore, color: 'text-amber-300' },
                    ].map((st) => (
                      <div key={st.label} className="text-center">
                        <div className="text-[9.5px] text-slate-400">{st.label}</div>
                        <div className={`text-[13px] font-extrabold tabular-nums ${st.color}`}>
                          {st.val}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* RECORDING -> MIX -> MASTER -> .WAV DRAWER */}
                  {recordDrawerOpen && (
                    <div className="space-y-2 rounded-xl border border-rose-400/35 bg-[#150f24]/95 p-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-rose-200">
                          <Mic className="h-3.5 w-3.5 text-rose-400" />
                          <span>Thu âm → Phối khí → Mix → Master → Xuất .wav</span>
                        </div>
                        <span className="rounded-md bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-200 tabular-nums">
                          Dự kiến {previewWavQuality}/100 điểm
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                        <input
                          type="text"
                          value={wavTitle}
                          onChange={(e) => setWavTitle(e.target.value)}
                          placeholder="Tên bản thu / bài hát..."
                          className="sm:col-span-2 rounded-lg border border-white/10 bg-black/35 px-2.5 py-1.5 text-[11.5px] text-white placeholder-slate-500 focus:border-rose-400/50 focus:outline-none"
                        />
                        <input
                          type="text"
                          value={wavGenre}
                          onChange={(e) => setWavGenre(e.target.value)}
                          placeholder="Thể loại (Ballad, Rage, Trap, Cloudrap...)"
                          className="rounded-lg border border-white/10 bg-black/35 px-2.5 py-1.5 text-[11.5px] text-white placeholder-slate-500 focus:border-rose-400/50 focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {SHOWBIZ_MUSIC_GENRES.map((g) => (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => setWavGenre(g.label)}
                            className={`rounded-md px-1.5 py-0.5 text-[9.5px] font-semibold ring-1 ring-inset ${
                              wavGenre.toLowerCase() === g.label.toLowerCase()
                                ? 'bg-rose-500/25 text-rose-100 ring-rose-400/45'
                                : 'bg-white/[0.05] text-slate-300 ring-white/[0.08] hover:bg-white/[0.12]'
                            }`}
                          >
                            {g.shortLabel}
                          </button>
                        ))}
                      </div>
                      {(() => {
                        const gp = resolveMusicGenreProfile(wavGenre);
                        return (
                          <p className="text-[10px] leading-snug text-slate-400">
                            <span className="font-semibold text-rose-200">
                              {gp.label} ({gp.bpmRange}):
                            </span>{' '}
                            {gp.vibeSummary}
                          </p>
                        );
                      })()}

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 text-[10.5px] text-slate-300">
                          <Clock className="h-3 w-3 text-amber-300" />
                          Thời gian làm việc:
                        </span>
                        {[60, 120, 180, 240, 360].map((mins) => (
                          <button
                            key={mins}
                            type="button"
                            onClick={() => setWavDurationMinutes(mins)}
                            className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                              wavDurationMinutes === mins
                                ? 'bg-amber-500/25 text-amber-100 ring-1 ring-inset ring-amber-400/45'
                                : 'bg-white/[0.06] text-slate-300 hover:bg-white/[0.12]'
                            }`}
                          >
                            {formatStudioDurationLabel(mins)}
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[10.5px]">
                        <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white/[0.05] px-2 py-1 text-amber-200">
                          <input
                            type="checkbox"
                            checked={wavDoArrange}
                            onChange={(e) => setWavDoArrange(e.target.checked)}
                            className="h-3.5 w-3.5 rounded"
                          />
                          <span>Phối khí (+5)</span>
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white/[0.05] px-2 py-1 text-indigo-200">
                          <input
                            type="checkbox"
                            checked={wavDoMix}
                            onChange={(e) => setWavDoMix(e.target.checked)}
                            className="h-3.5 w-3.5 rounded"
                          />
                          <span>Mix (+6)</span>
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white/[0.05] px-2 py-1 text-fuchsia-200">
                          <input
                            type="checkbox"
                            checked={wavDoMaster}
                            onChange={(e) => setWavDoMaster(e.target.checked)}
                            className="h-3.5 w-3.5 rounded"
                          />
                          <span>Master (+7)</span>
                        </label>
                      </div>

                      <input
                        type="text"
                        value={wavArrangementNote}
                        onChange={(e) => setWavArrangementNote(e.target.value)}
                        placeholder="Ghi chú phối khí / beat / vocal layer (tùy chọn)..."
                        className="w-full rounded-lg border border-white/10 bg-black/35 px-2.5 py-1.5 text-[11px] text-slate-100 placeholder-slate-500 focus:border-rose-400/50 focus:outline-none"
                      />

                      {/* Featuring (ft.) & Cover Art Bundle */}
                      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        <input
                          type="text"
                          value={wavFeaturingArtist}
                          onChange={(e) => setWavFeaturingArtist(e.target.value)}
                          placeholder="Nghệ sĩ kết hợp ft. (tùy chọn, VD: Jennie, SZA...)"
                          className="w-full rounded-lg border border-white/10 bg-black/35 px-2.5 py-1.5 text-[11px] text-slate-100 placeholder-slate-500 focus:border-fuchsia-400/50 focus:outline-none"
                        />
                        <input
                          type="text"
                          value={wavFeaturingRole}
                          onChange={(e) => setWavFeaturingRole(e.target.value)}
                          placeholder="Vai trò ft. (VD: Verse 2, Hook, Producer...)"
                          className="w-full rounded-lg border border-white/10 bg-black/35 px-2.5 py-1.5 text-[11px] text-slate-100 placeholder-slate-500 focus:border-fuchsia-400/50 focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-white/[0.08] bg-black/30 p-2">
                        <input
                          ref={wavCoverInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            e.target.value = '';
                            if (f) void handlePickWavCover(f);
                          }}
                        />
                        {wavCoverThumb || wavCoverAvatar ? (
                          <img
                            src={wavCoverThumb || wavCoverAvatar}
                            alt="Ảnh bìa .wav"
                            className="aspect-square h-10 w-10 shrink-0 rounded-lg bg-slate-900 object-cover object-[50%_18%] ring-1 ring-white/15"
                          />
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/[0.05] text-slate-400">
                            <Camera className="h-4 w-4" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => wavCoverInputRef.current?.click()}
                              className="rounded-md bg-sky-500/22 px-2 py-0.5 text-[10px] font-semibold text-sky-100 hover:bg-sky-500/32"
                            >
                              {wavCoverAvatar ? 'Đổi ảnh bìa' : '+ Chọn ảnh bìa (.wav)'}
                            </button>
                            {wavCoverAvatar && (
                              <button
                                type="button"
                                onClick={() => {
                                  setWavCoverAvatar(undefined);
                                  setWavCoverThumb(undefined);
                                }}
                                className="rounded-md bg-rose-500/20 px-1.5 py-0.5 text-[10px] text-rose-200 hover:bg-rose-500/30"
                              >
                                Gỡ ảnh
                              </button>
                            )}
                          </div>
                          <input
                            type="text"
                            value={wavCoverDesc}
                            onChange={(e) => setWavCoverDesc(e.target.value)}
                            placeholder="Mô tả ngắn ảnh bìa thật (để cắt cảnh NPC mô tả đúng, không bịa)..."
                            className="w-full rounded-md border border-white/10 bg-black/40 px-2 py-1 text-[10.5px] text-slate-100 placeholder-slate-500 focus:border-sky-400/50 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[10.5px] text-slate-300">
                          <span>Lời bài hát đầy đủ (Full Lyrics — lưu trọn bài vào .wav)</span>
                          <span className="text-[10px] text-sky-300 tabular-nums">
                            {wavLyrics.trim()
                              ? `${wavLyrics.trim().split(/\r?\n/).filter((l) => l.trim()).length} dòng`
                              : 'Giữ nguyên toàn bộ Verse / Chorus / Bridge'}
                          </span>
                        </div>
                        <textarea
                          rows={4}
                          value={wavLyrics}
                          onChange={(e) => setWavLyrics(e.target.value)}
                          placeholder="Dán toàn bộ lời bài hát (Full Lyrics) vào đây — sẽ lưu nguyên vẹn sang Distro và khi cắt cảnh NPC nghe trọn bài..."
                          className="w-full rounded-lg border border-white/10 bg-black/40 px-2.5 py-2 text-[11.5px] leading-relaxed text-slate-100 placeholder-slate-500 focus:border-rose-400/50 focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 text-[10.5px] text-slate-200">
                          <input
                            type="checkbox"
                            checked={wavBridgeToStory}
                            onChange={(e) => setWavBridgeToStory(e.target.checked)}
                            className="h-3.5 w-3.5 rounded"
                          />
                          <span>Đưa vào truyện thành 1 lượt thu âm / mix / master / phối khí</span>
                        </label>
                        <button
                          type="button"
                          onClick={handleCreateStudioWav}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-emerald-500/28 px-3 text-[11px] font-extrabold text-emerald-100 ring-1 ring-inset ring-emerald-400/45 hover:bg-emerald-500/38"
                        >
                          <FileAudio className="h-3.5 w-3.5" />
                          <span>Hoàn tất &amp; Xuất file .wav</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* EQUIPPED SLOTS INSIDE STUDIO */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[10.5px] font-semibold text-indigo-200">
                      <span>Thiết bị đang trang bị trong Phòng thu ({studioMetrics.equippedItems.length})</span>
                      <span className="text-[10px] text-slate-400">Hỗ trợ nhiều micro &amp; dàn gear cùng lúc</span>
                    </div>
                    {studioMetrics.equippedItems.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-white/15 bg-black/20 p-2.5 text-center text-[11px] text-slate-400">
                        Phòng thu chưa lắp thiết bị nào. Bấm “Lắp vào Phòng thu” ở danh sách đồ đã mua bên dưới hoặc mua thêm từ Cửa hàng Studio.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-1.5">
                        {studioMetrics.equippedItems.map((eq) => (
                          <div
                            key={eq.id}
                            className="flex items-center justify-between gap-2 rounded-xl border border-emerald-400/25 bg-emerald-500/[0.07] px-2.5 py-2"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="rounded bg-indigo-500/30 px-1.5 py-0.5 text-[9.5px] font-bold text-indigo-100">
                                  {STUDIO_SLOT_LABELS[eq.resolvedSlot]}
                                </span>
                                <span className="truncate text-[11.5px] font-bold text-white">
                                  {eq.name}
                                </span>
                              </div>
                              <div className="mt-0.5 text-[10px] text-emerald-200/90 tabular-nums">
                                +{formatUsd(eq.estimatedValueUsd)} · Âm thanh +{eq.resolvedQuality} · Mix +{eq.resolvedMix} · Master +{eq.resolvedMaster} · Phối +{eq.resolvedArrangement}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleToggleEquipStudioGear(eq)}
                              className="shrink-0 rounded-lg bg-white/[0.08] px-2 py-1 text-[10px] font-semibold text-slate-200 hover:bg-rose-500/25 hover:text-rose-100"
                            >
                              Tháo ra
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* UNEQUIPPED OWNED GEAR READY TO INSTALL */}
                  {studioMetrics.unequippedItems.length > 0 && (
                    <div className="space-y-1.5 border-t border-white/[0.07] pt-2">
                      <div className="text-[10.5px] font-semibold text-amber-200">
                        Đồ đã mua chưa lắp vào Phòng thu ({studioMetrics.unequippedItems.length})
                      </div>
                      <div className="grid grid-cols-1 gap-1.5">
                        {studioMetrics.unequippedItems.map((eq) => (
                          <div
                            key={eq.id}
                            className="flex items-center justify-between gap-2 rounded-xl border border-amber-400/20 bg-amber-500/[0.06] px-2.5 py-1.5"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-[11px] font-bold text-slate-100">
                                {eq.name}
                              </div>
                              <div className="text-[10px] text-slate-400 tabular-nums">
                                {STUDIO_SLOT_LABELS[eq.resolvedSlot]} · {formatUsd(eq.estimatedValueUsd)} · +{eq.resolvedQuality} điểm âm thanh
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleToggleEquipStudioGear(eq)}
                              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-500/25 px-2.5 py-1 text-[10.5px] font-bold text-emerald-100 ring-1 ring-inset ring-emerald-400/40 hover:bg-emerald-500/35"
                            >
                              <Wrench className="h-3 w-3" />
                              <span>Lắp vào Phòng thu</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* STUDIO .WAV FILES ARCHIVE */}
                  <div className="space-y-1.5 border-t border-white/[0.08] pt-2">
                    <div className="flex items-center justify-between text-[10.5px] font-semibold text-sky-200">
                      <span className="inline-flex items-center gap-1">
                        <FileAudio className="h-3.5 w-3.5 text-sky-300" />
                        Kho file .wav Phòng thu ({studioWavFiles.length})
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Chọn trực tiếp tại Distro để phát hành
                      </span>
                    </div>

                    {studioWavFiles.length === 0 ? (
                      <div className="rounded-xl bg-black/25 px-3 py-2.5 text-center text-[10.5px] text-slate-400">
                        Chưa có file .wav nào. Bấm nút <strong className="text-rose-300">Thu âm</strong> ở trên để thu bài, dán lyric và xuất file .wav.
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {studioWavFiles.map((wav) => {
                          const isExp = expandedWavId === wav.id;
                          const lyricLineCount = (wav.lyrics || '')
                            .split(/\r?\n/)
                            .map((l) => l.trim())
                            .filter(Boolean).length;
                          const thumbSrc = wav.coverThumbData || wav.coverAvatarData;
                          return (
                            <div
                              key={wav.id}
                              className="space-y-1.5 rounded-xl border border-sky-400/22 bg-[#0b1324]/95 p-2.5"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex min-w-0 flex-1 items-start gap-2">
                                  {thumbSrc && (
                                    <img
                                      src={thumbSrc}
                                      alt={wav.title}
                                      loading="lazy"
                                      decoding="async"
                                      className="h-10 w-10 aspect-square shrink-0 rounded-lg object-cover object-[50%_18%] ring-1 ring-white/15"
                                    />
                                  )}
                                  <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="truncate text-[11.5px] font-extrabold text-white">
                                        {wav.fileName}
                                      </span>
                                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9.5px] font-bold text-emerald-200 tabular-nums">
                                        {wav.audioQualityScore}/100
                                      </span>
                                      {wav.featuringArtist && (
                                        <span className="rounded bg-fuchsia-500/22 px-1.5 py-0.5 text-[9.5px] font-bold text-fuchsia-100">
                                          ft. {wav.featuringArtist}
                                        </span>
                                      )}
                                      {wav.releasedToDistro && (
                                        <span className="rounded bg-sky-500/25 px-1.5 py-0.5 text-[9.5px] font-bold text-sky-100">
                                          Đã lên Distro
                                        </span>
                                      )}
                                    </div>
                                    <div className="mt-0.5 text-[10px] text-slate-400">
                                      “{wav.title}”
                                      {wav.featuringArtist
                                        ? ` (ft. ${wav.featuringArtist}${wav.featuringRole ? ` · ${wav.featuringRole}` : ''})`
                                        : ''}{' '}
                                      · {wav.genre} · {wav.durationLabel}
                                      {wav.storyTimeLabel ? ` · ${wav.storyTimeLabel}` : ''}
                                    </div>
                                    {wav.coverDescription && (
                                      <div className="mt-0.5 truncate text-[9.5px] text-sky-300/90">
                                        Ảnh bìa: {wav.coverDescription}
                                      </div>
                                    )}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setExpandedWavId(isExp ? null : wav.id)}
                                  className="shrink-0 rounded-lg bg-white/[0.06] px-2 py-1 text-[10px] text-slate-300 hover:bg-white/[0.12]"
                                >
                                  {isExp
                                    ? 'Ẩn lyric'
                                    : lyricLineCount > 0
                                      ? `Full lyric (${lyricLineCount} dòng)`
                                      : 'Xem lyric'}
                                </button>
                              </div>

                              {/* Interactive Mix / Master / Phối khí stage toggles */}
                              <div className="flex flex-wrap items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleToggleWavStage(wav, 'arrange')}
                                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                                    wav.arrangementStatus === 'arranged'
                                      ? 'bg-amber-500/22 text-amber-100 ring-1 ring-inset ring-amber-400/40'
                                      : 'bg-white/[0.05] text-slate-400'
                                  }`}
                                >
                                  {wav.arrangementStatus === 'arranged' && <Check className="h-2.5 w-2.5" />}
                                  <span>{wav.arrangementStatus === 'arranged' ? 'Đã phối khí' : 'Chưa phối khí'}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleWavStage(wav, 'mix')}
                                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                                    wav.mixStatus === 'mixed'
                                      ? 'bg-indigo-500/22 text-indigo-100 ring-1 ring-inset ring-indigo-400/40'
                                      : 'bg-white/[0.05] text-slate-400'
                                  }`}
                                >
                                  {wav.mixStatus === 'mixed' && <Check className="h-2.5 w-2.5" />}
                                  <span>{wav.mixStatus === 'mixed' ? 'Đã Mix' : 'Chưa Mix'}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleWavStage(wav, 'master')}
                                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                                    wav.masterStatus === 'mastered'
                                      ? 'bg-fuchsia-500/22 text-fuchsia-100 ring-1 ring-inset ring-fuchsia-400/40'
                                      : 'bg-white/[0.05] text-slate-400'
                                  }`}
                                >
                                  {wav.masterStatus === 'mastered' && <Check className="h-2.5 w-2.5" />}
                                  <span>{wav.masterStatus === 'mastered' ? 'Đã Master' : 'Chưa Master'}</span>
                                </button>
                              </div>

                              {isExp && (
                                <div className="max-h-60 overflow-y-auto rounded-lg bg-black/35 p-2.5 text-[10.5px] leading-relaxed text-slate-200">
                                  {wav.lyrics && wav.lyrics.trim() ? (
                                    <pre className="whitespace-pre-wrap font-sans text-[10.5px] leading-relaxed text-slate-200">
                                      {wav.lyrics.trim()}
                                    </pre>
                                  ) : (
                                    <div className="text-slate-400">Chưa nhập lyric cho bản thu này.</div>
                                  )}
                                </div>
                              )}

                              <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-white/[0.06] pt-1.5">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {onOpenDistributorWithWav && (
                                    <button
                                      type="button"
                                      onClick={() => onOpenDistributorWithWav(wav.id)}
                                      className="inline-flex min-h-[28px] items-center gap-1 rounded-lg bg-sky-500/25 px-2.5 text-[10.5px] font-bold text-sky-100 ring-1 ring-inset ring-sky-400/40 hover:bg-sky-500/35"
                                    >
                                      <Upload className="h-3 w-3" />
                                      <span>Gửi sang Distro</span>
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const fullLyric = (wav.lyrics || '').trim();
                                      const ftLine = wav.featuringArtist
                                        ? `\n- Hợp tác Featuring (ft.): ${wav.featuringArtist}${wav.featuringRole ? ` (${wav.featuringRole})` : ''}`
                                        : '';
                                      const coverLine = wav.coverDescription
                                        ? `\n- Ảnh bìa thật đã lưu: ${wav.coverDescription}`
                                        : wav.coverAvatarData || wav.coverThumbData
                                          ? '\n- Ảnh bìa: Đã đính kèm ảnh bìa chính thức (không tự bịa mô tả ảnh bìa khác).'
                                          : '';
                                      onBridgeToStory(
                                        `[Phòng thu Studio — Nghe trọn bài file ${wav.fileName}]\n${mc.name} mở file ${wav.fileName} ("${wav.title}" · ${wav.genre} · Chất lượng ${wav.audioQualityScore}/100 · Phối khí: ${wav.arrangementStatus === 'arranged' ? 'Đã phối' : 'Bản nháp'} / Mix: ${wav.mixStatus === 'mixed' ? 'Đã mix' : 'Thô'} / Master: ${wav.masterStatus === 'mastered' ? 'Đã master' : 'Chưa'}).${ftLine}${coverLine}\n${fullLyric ? `TOÀN BỘ LYRIC CHÍNH THỨC (NPC được nghe trọn vẹn từ đầu đến cuối — không cắt 4 bar, phản hồi tự nhiên theo cá tính riêng và đúng mối quan hệ trong truyện):\n${fullLyric}` : ''}`,
                                      );
                                    }}
                                    className="inline-flex min-h-[28px] items-center gap-1 rounded-lg bg-white/[0.06] px-2 text-[10px] font-semibold text-slate-200 hover:bg-white/[0.12]"
                                  >
                                    <ArrowUpRight className="h-3 w-3 text-sky-300" />
                                    <span>Đưa vào truyện</span>
                                  </button>
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateEconomy((prev) =>
                                      deleteShowbizStudioWavFile(prev, wav.id),
                                    )
                                  }
                                  className="rounded-lg p-1 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                                  title="Xóa file .wav"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {showStudioMarket && (
                <div className="space-y-1.5 rounded-2xl border border-sky-400/25 bg-[#0e172a]/95 p-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-semibold text-sky-200">
                    <span>
                      Cửa hàng Studio &amp; Thiết bị ({accountMode === 'company' ? 'Quỹ công ty' : 'TK Cá nhân'})
                    </span>
                    <span className="tabular-nums text-sky-300">
                      Số dư: {formatUsd(activeBalance)}
                    </span>
                  </div>
                  {SHOWBIZ_STUDIO_EQUIPMENT_MARKET.map((item) => {
                    const canAfford = activeBalance >= item.marketPriceUsd;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-black/25 p-2"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1">
                            <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[9px] font-bold text-sky-200">
                              {STUDIO_SLOT_LABELS[item.slotType]}
                            </span>
                            <span className="truncate text-[11.5px] font-bold text-slate-100">
                              {item.name}
                            </span>
                          </div>
                          <div className="mt-0.5 truncate text-[10px] text-emerald-300/90">
                            Âm thanh +{item.audioQualityBonus} · Mix +{item.mixBonus} · Master +{item.masterBonus} · Phối +{item.arrangementBonus}
                          </div>
                          <div className="truncate text-[10px] text-slate-400">
                            {item.note}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => handleBuyMarketStudio(item)}
                          className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[10.5px] font-bold ring-1 ring-inset tabular-nums ${
                            canAfford
                              ? 'bg-sky-500/25 text-sky-100 ring-sky-400/40 hover:bg-sky-500/35'
                              : 'cursor-not-allowed bg-white/[0.04] text-slate-500 ring-white/[0.08]'
                          }`}
                        >
                          Mua -{formatUsd(item.marketPriceUsd, { compact: true })}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="rounded-2xl border border-white/[0.08] bg-[#101829]/95 p-2.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-sky-200">
                    Mua tùy chỉnh hoặc ghi nhận Studio / Catalog
                  </span>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-[10.5px] text-slate-300">
                    <input
                      type="checkbox"
                      checked={newEqPurchaseReal}
                      onChange={(e) => setNewEqPurchaseReal(e.target.checked)}
                      className="h-3.5 w-3.5 rounded"
                    />
                    <span>Trừ tiền thật từ {accountMode === 'company' ? 'Quỹ Cty' : 'TK Cá nhân'}</span>
                  </label>
                </div>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                  <input
                    type="text"
                    value={newEqName}
                    onChange={(e) => setNewEqName(e.target.value)}
                    placeholder="VD: Phòng thu Wav LAB, Micro U87, Catalog Master..."
                    className="sm:col-span-2 rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-[11.5px] text-slate-100 placeholder-slate-500 focus:border-sky-400/50 focus:outline-none"
                  />
                  <select
                    value={newEqCat}
                    onChange={(e) =>
                      setNewEqCat(
                        e.target.value as PersonalStudioEquipmentItem['category'],
                      )
                    }
                    className="rounded-lg border border-white/10 bg-[#0b1322] px-2 py-1.5 text-[11px] text-slate-100 focus:border-sky-400/50 focus:outline-none"
                  >
                    <option value="studio">Studio</option>
                    <option value="equipment">Thiết bị / Micro</option>
                    <option value="catalog">Catalog nhạc</option>
                    <option value="instrument">Nhạc cụ</option>
                    <option value="rights">Bản quyền</option>
                    <option value="other">Khác</option>
                  </select>
                </div>
                <div className="flex items-center gap-1.5">
                  <CurrencyInput
                    value={newEqValue}
                    onChangeValue={setNewEqValue}
                    placeholder="Giá trị USD (VD: 15.000)"
                    className="flex-1 rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-[11.5px] text-slate-100 placeholder-slate-500 focus:border-sky-400/50 focus:outline-none tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={handleAddEquipment}
                    className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg bg-sky-500/24 px-3 text-[11px] font-bold text-sky-100 ring-1 ring-inset ring-sky-400/40 hover:bg-sky-500/35"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{newEqPurchaseReal ? 'Mua & Lưu' : 'Ghi nhận'}</span>
                  </button>
                </div>
              </div>

              {ownedEquipment.length === 0 ? (
                <div className="rounded-2xl border border-white/[0.07] bg-[#101829]/95 p-4 text-center text-xs text-slate-400">
                  Chưa có thiết bị / phòng thu / catalog nào được khai báo.
                </div>
              ) : (
                ownedEquipment.map((eq) => {
                  const meta = inferStudioGearMetadata(eq);
                  return (
                    <div
                      key={eq.id}
                      className="space-y-1.5 rounded-2xl border border-white/[0.08] bg-[#101829]/95 p-2.5"
                    >
                      <div className="flex items-start gap-2.5">
                        <AssetThumbSlot
                          kind="equipment"
                          title={eq.name}
                          imageData={eq.imageData}
                          onPickImage={() => handleTriggerAssetPhoto('equipment', eq.id)}
                          onRemoveImage={() => handleRemoveAssetPhoto('equipment', eq.id)}
                          onZoom={onOpenLightbox}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1">
                                <span className="truncate text-[12px] font-bold text-slate-100">
                                  {eq.name}
                                </span>
                                <span
                                  className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                                    meta.isEquipped
                                      ? 'bg-emerald-500/22 text-emerald-200'
                                      : 'bg-amber-500/18 text-amber-200'
                                  }`}
                                >
                                  {meta.isEquipped ? 'Đang lắp trong Studio' : 'Trong kho'}
                                </span>
                              </div>
                              <div className="text-[10.5px] text-slate-400">
                                {STUDIO_SLOT_LABELS[meta.slotType]} · Âm thanh +{meta.audioQualityBonus}
                                {eq.note ? ` · ${eq.note}` : ''}
                              </div>
                            </div>
                            <div className="shrink-0 text-right text-[12px] font-bold text-sky-300 tabular-nums">
                              {formatUsd(eq.estimatedValueUsd)}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-white/[0.06] pt-1.5">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleToggleEquipStudioGear(eq)}
                            className={`inline-flex min-h-[30px] items-center gap-1 rounded-lg px-2.5 text-[10.5px] font-semibold ring-1 ring-inset ${
                              meta.isEquipped
                                ? 'bg-indigo-500/20 text-indigo-100 ring-indigo-400/35 hover:bg-indigo-500/30'
                                : 'bg-emerald-500/22 text-emerald-100 ring-emerald-400/40 hover:bg-emerald-500/32'
                            }`}
                          >
                            <Wrench className="h-3 w-3" />
                            <span>{meta.isEquipped ? 'Tháo khỏi Studio' : 'Lắp vào Studio'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onBridgeToStory(
                                `[Cập nhật từ Showbiz Phone — Studio & Thiết bị]\n${mc.name} làm việc với "${eq.name}" (${STUDIO_SLOT_LABELS[meta.slotType]}, trị giá ${formatUsd(eq.estimatedValueUsd)}) trong phòng thu riêng. Hãy đưa chi tiết này vào mạch truyện hiện tại một cách tự nhiên.`,
                              )
                            }
                            className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-white/[0.05] px-2 text-[10.5px] font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.1]"
                          >
                            <ArrowUpRight className="h-3 w-3 text-sky-300" />
                            <span>Đưa vào truyện</span>
                          </button>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {eq.estimatedValueUsd > 0 && (
                            <button
                              type="button"
                              onClick={() => handleSellEquipment(eq)}
                              className="inline-flex min-h-[30px] items-center rounded-lg bg-emerald-500/15 px-2.5 text-[10.5px] font-semibold text-emerald-200 ring-1 ring-inset ring-emerald-400/30 hover:bg-emerald-500/25"
                            >
                              Thanh lý
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateEconomy((prev) =>
                                removePersonalEquipmentItem(prev, eq.id),
                              )
                            }
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                            title="Xóa khỏi danh sách"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      )}

      {/* MULTI-SLOT VENTURES & FASHION BST LIST */}
      {innerTab === 'ventures' && (
        <div id="ventures-list-container" className="space-y-2.5">
          {economy.ventures.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-[#0e1628] px-3 py-2">
              <div className="min-w-0 text-[11px] text-slate-300">
                <span className="font-bold text-emerald-300">
                  {economy.ventures.filter((v) => v.status === 'active').length} slot đang chạy
                </span>{' '}
                · Ngày truyện:{' '}
                <span className="font-semibold text-slate-100">
                  {getStoryClockStamp(state.memory?.storyClock).dateLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={handleSyncVenturesByClock}
                className="inline-flex min-h-[30px] shrink-0 items-center gap-1.5 rounded-lg bg-sky-500/18 px-2.5 text-[11px] font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/30 hover:bg-sky-500/28 whitespace-nowrap"
              >
                <RefreshCw className="h-3 w-3 shrink-0" />
                <span>Đồng bộ tiến độ theo ngày truyện</span>
              </button>
            </div>
          )}

          {economy.ventures.length === 0 ? (
            <div className="rounded-2xl border border-white/[0.07] bg-[#101829]/95 p-4 text-center text-xs text-slate-400">
              Chưa có dự án / BST nào. Bấm “Mở dự án” để tạo BST thời trang (Giày, Áo, Phụ kiện), dự án âm nhạc, studio hoặc sự kiện.
            </div>
          ) : (
            economy.ventures.map((v) => {
              const isExited = v.status === 'exited';
              const profitPos = v.totalProfitUsd >= 0;
              const snap = computeVentureFinancialSnapshot(v);
              const cap = getVentureCapacityInfo(v);
              const hasItems = Boolean(v.items && v.items.length > 0);
              const isEditingThis = editingVentureId === v.id;
              const ventureAccountBalance =
                v.account === 'company' ? economy.companyBalanceUsd : economy.personalBalanceUsd;
              const coverSrc =
                v.coverImageData ||
                v.coverThumbData ||
                v.items?.find((x) => x.imageData)?.imageData ||
                '';
              const visualSummary = formatVisualImageMetaSummary(v.imageMeta);

              return (
                <div
                  key={v.id}
                  className={`space-y-2.5 rounded-2xl border p-3 ${
                    isExited
                      ? 'border-white/[0.06] bg-[#0d1422]/80 opacity-75'
                      : 'border-white/[0.09] bg-[#101829]/95'
                  }`}
                >
                  {/* Header with optional Cover Thumbnail */}
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex min-w-0 flex-1 items-start gap-2.5">
                      {coverSrc ? (
                        <img
                          src={coverSrc}
                          alt={v.name}
                          onClick={() => onOpenLightbox?.(coverSrc)}
                          className="h-12 w-12 shrink-0 cursor-pointer rounded-xl object-cover object-[50%_20%] ring-1 ring-white/15"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            pendingExistingUploadRef.current = {
                              kind: 'venture_cover',
                              ventureId: v.id,
                            };
                            existingItemImgInputRef.current?.click();
                          }}
                          title="Gắn ảnh đại diện BST/Dự án"
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-slate-400 ring-1 ring-white/10 hover:text-sky-300"
                        >
                          <ImagePlus className="h-4 w-4" />
                        </button>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {v.dropCode && (
                            <span className="rounded bg-amber-500/18 px-1.5 py-0.5 text-[9.5px] font-bold text-amber-200 ring-1 ring-inset ring-amber-400/30">
                              {v.dropCode}
                            </span>
                          )}
                          <h4 className="truncate text-[12.5px] font-bold text-slate-50">
                            {v.name}
                          </h4>
                          <span className="text-[10px] font-medium text-sky-300">
                            {getBusinessCategoryLabel(v.category)}
                            {v.fashionLine
                              ? ` · ${SHOWBIZ_FASHION_LINE_LABELS[v.fashionLine]}`
                              : ''}
                          </span>
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[10.5px] text-slate-400 tabular-nums">
                          <span>{v.account === 'company' ? 'Công ty' : 'Cá nhân'}</span>
                          <span>·</span>
                          <span>Vốn {formatUsd(v.investedUsd, { compact: true })}</span>
                          <span>·</span>
                          <span>{v.cyclesSettled} kỳ</span>
                          {typeof v.aiDemandScore === 'number' && (
                            <>
                              <span>·</span>
                              <span className="text-amber-300">
                                Sức mua {v.aiDemandScore}/100
                              </span>
                            </>
                          )}
                        </div>
                        {visualSummary && (
                          <div className="mt-0.5 truncate text-[10px] text-sky-200/80">
                            Thiết kế: {visualSummary}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 text-right tabular-nums">
                      <div className="text-[12.5px] font-bold text-slate-50">
                        {formatUsd(v.valuationUsd)}
                      </div>
                      <div
                        className={`inline-flex items-center gap-0.5 text-[10.5px] font-semibold ${
                          profitPos ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {profitPos ? (
                          <TrendingUp className="h-3 w-3 shrink-0" />
                        ) : (
                          <TrendingDown className="h-3 w-3 shrink-0" />
                        )}
                        <span>
                          {formatUsd(v.totalProfitUsd, { signed: true })}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Project Product Catalog, Edition Cap Indicator & Items Table */}
                  {(hasItems || v.category === 'fashion_brand') && (
                    <div className="space-y-2 rounded-xl bg-[#0b1220] p-2.5 ring-1 ring-white/[0.06]">
                      {/* Edition Cap & Quick Studio Launch Row */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-2">
                        <div className="min-w-0 space-y-0.5 text-[10.5px] tabular-nums">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-bold text-slate-100">
                              Bảng mẫu sản phẩm ({cap.usedSlots}/{cap.maxSlots} mẫu)
                            </span>
                            <span
                              className={`rounded px-1.5 py-0.5 text-[9.5px] font-bold ring-1 ring-inset ${
                                cap.isHardCapped
                                  ? 'bg-rose-500/20 text-rose-200 ring-rose-400/40'
                                  : cap.isNearCap
                                    ? 'bg-amber-500/18 text-amber-200 ring-amber-400/35'
                                    : 'bg-emerald-500/15 text-emerald-200 ring-emerald-400/30'
                              }`}
                            >
                              {cap.isHardCapped
                                ? 'Đã chạm giới hạn'
                                : cap.isNearCap
                                  ? 'Sắp chạm trần'
                                  : `Còn ${cap.remainingUnits.toLocaleString('en-US')} sp`}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400">
                            Giới hạn dự án: {cap.usedUnits.toLocaleString('en-US')} /{' '}
                            {cap.maxUnits.toLocaleString('en-US')} sp ({cap.unitUsagePct}%)
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              handleOpenFashionHouseShop(
                                v.fashionHouseId || flagshipSummary.ownHouseId,
                                v.fashionHouseName || flagshipSummary.ownHouseName,
                              )
                            }
                            title={`Mở Cửa hàng Flagship (${v.fashionHouseName || flagshipSummary.ownHouseName})`}
                            className="inline-flex min-h-[28px] items-center gap-1 rounded-lg bg-emerald-500/20 px-2 text-[10.5px] font-bold text-emerald-100 ring-1 ring-inset ring-emerald-400/45 transition hover:bg-emerald-500/32"
                          >
                            <Store className="h-3 w-3 shrink-0" />
                            <span>Cửa hàng Flagship</span>
                          </button>
                          {!isExited && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  if (isEditingThis && editingStudioTab === 'quick' && !editingStudioItem) {
                                    setEditingVentureId(null);
                                    setEditingStudioItem(null);
                                  } else {
                                    setEditingVentureId(v.id);
                                    setEditingStudioTab('quick');
                                    setEditingStudioItem(null);
                                  }
                                }}
                                className={`inline-flex min-h-[28px] items-center gap-1 rounded-lg px-2 text-[10.5px] font-bold ring-1 ring-inset transition ${
                                  cap.isHardCapped
                                    ? 'bg-slate-800/80 text-slate-400 ring-white/10'
                                    : isEditingThis && editingStudioTab === 'quick'
                                      ? 'bg-sky-500/30 text-sky-50 ring-sky-400/50'
                                      : 'bg-sky-500/16 text-sky-200 ring-sky-400/30 hover:bg-sky-500/26'
                                }`}
                              >
                                {cap.isHardCapped ? (
                                  <Lock className="h-3 w-3 shrink-0" />
                                ) : (
                                  <Plus className="h-3 w-3 shrink-0" />
                                )}
                                <span>Mẫu nhanh</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (isEditingThis && editingStudioTab === 'custom' && !editingStudioItem) {
                                    setEditingVentureId(null);
                                    setEditingStudioItem(null);
                                  } else {
                                    setEditingVentureId(v.id);
                                    setEditingStudioTab('custom');
                                    setEditingStudioItem(null);
                                  }
                                }}
                                className={`inline-flex min-h-[28px] items-center gap-1 rounded-lg px-2 text-[10.5px] font-bold ring-1 ring-inset transition ${
                                  cap.isHardCapped
                                    ? 'bg-slate-800/80 text-slate-400 ring-white/10'
                                    : isEditingThis && editingStudioTab === 'custom'
                                      ? 'bg-amber-500/30 text-amber-50 ring-amber-400/55'
                                      : 'bg-amber-500/16 text-amber-200 ring-amber-400/35 hover:bg-amber-500/26'
                                }`}
                              >
                                <Wand2 className="h-3 w-3 shrink-0" />
                                <span>Tự thiết kế</span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Sell-Through Progress Bar & Financial KPI Strip */}
                      {hasItems ? (
                        <>
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] tabular-nums">
                              <span className="font-semibold text-slate-200">
                                Tiến độ tiêu thụ: {snap.totalSoldQty.toLocaleString('en-US')} /{' '}
                                {snap.totalBatchQty.toLocaleString('en-US')} sp ({snap.sellThroughPct}%)
                              </span>
                              <span className="font-semibold text-emerald-300">
                                DT thực tế: {formatUsd(snap.actualGrossRevenueUsd)} /{' '}
                                <span className="text-slate-400">
                                  {formatUsd(snap.projectedGrossRevenueUsd)}
                                </span>
                              </span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-sky-400 transition-all"
                                style={{ width: `${Math.min(100, snap.sellThroughPct)}%` }}
                              />
                            </div>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] text-slate-400 tabular-nums">
                              <span>SX: {formatUsd(snap.totalProductionCostUsd)}</span>
                              {(v.marketingCostUsd || 0) > 0 && (
                                <span>MKT: {formatUsd(v.marketingCostUsd || 0)}</span>
                              )}
                              <span>Vận hành lũy kế: {formatUsd(snap.totalOperatingCostUsd)}</span>
                              {v.lastSettledStoryDayKey && (
                                <span>Mốc ngày: {v.lastSettledStoryDayKey}</span>
                              )}
                            </div>
                          </div>

                          {v.dropConceptNote && (
                            <div className="mt-1.5 rounded-lg bg-[#0d1629] px-2 py-1.5 text-[10px] leading-snug text-slate-300 ring-1 ring-white/[0.06]">
                              <span className="font-bold text-sky-200">Bối cảnh BST: </span>
                              {v.dropConceptNote}
                            </div>
                          )}

                          {/* Release All & Group Lock / Unlock Control Bar */}
                          {!isExited && (() => {
                            const relSummary = getVentureReleaseSummary(v);
                            const selectedLockGroup: VentureItemLockGroup =
                              lockGroupByVenture[v.id] || 'all';
                            const lockedUnreleasedCount =
                              relSummary.unreleasedCount - relSummary.unreleasedUnlockedCount;
                            const isConfirmingReleaseAll = confirmReleaseAllVentureId === v.id;
                            const unreleasedPreview = (v.items || []).filter(
                              (x) => resolveVentureItemReleaseStatus(x) === 'unreleased',
                            );
                            const effectiveReleaseCount = releaseAllUnlockLocked
                              ? relSummary.unreleasedCount
                              : relSummary.unreleasedUnlockedCount;

                            return (
                              <div className="mt-1.5 space-y-1.5 rounded-lg bg-[#0d1629] p-2 ring-1 ring-white/[0.07]">
                                <div className="flex flex-wrap items-center justify-between gap-1.5">
                                  <div className="flex flex-wrap items-center gap-1.5 text-[9.5px] tabular-nums">
                                    {relSummary.unreleasedCount > 0 && (
                                      <span className="rounded bg-amber-500/18 px-1.5 py-0.5 font-bold text-amber-200 ring-1 ring-amber-400/35">
                                        Chờ ra mắt: {relSummary.unreleasedCount}
                                      </span>
                                    )}
                                    <span className="rounded bg-emerald-500/14 px-1.5 py-0.5 font-semibold text-emerald-200 ring-1 ring-emerald-400/25">
                                      Mở bán: {relSummary.releasedCount}
                                    </span>
                                    {relSummary.lockedCount > 0 && (
                                      <span className="inline-flex items-center gap-0.5 rounded bg-rose-500/18 px-1.5 py-0.5 font-bold text-rose-200 ring-1 ring-rose-400/35">
                                        <Lock className="h-2.5 w-2.5" />
                                        Khóa: {relSummary.lockedCount}
                                      </span>
                                    )}
                                  </div>

                                  <div className="flex flex-wrap items-center gap-1.5">
                                    {relSummary.unreleasedCount > 0 && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (isConfirmingReleaseAll) {
                                            setConfirmReleaseAllVentureId(null);
                                          } else {
                                            setConfirmReleaseAllVentureId(v.id);
                                            setReleaseAllUnlockLocked(
                                              relSummary.unreleasedUnlockedCount === 0 &&
                                                lockedUnreleasedCount > 0,
                                            );
                                          }
                                        }}
                                        className="inline-flex min-h-[26px] items-center gap-1 rounded-lg bg-emerald-500/24 px-2 text-[10px] font-bold text-emerald-100 ring-1 ring-inset ring-emerald-400/45 transition hover:bg-emerald-500/34"
                                      >
                                        <Rocket className="h-3 w-3 shrink-0" />
                                        <span>
                                          Phát hành toàn bộ ({relSummary.unreleasedCount})
                                        </span>
                                      </button>
                                    )}
                                    {relSummary.releasedCount > 0 && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleOpenFashionHouseShop(
                                            v.fashionHouseId || flagshipSummary.ownHouseId,
                                            v.fashionHouseName || flagshipSummary.ownHouseName,
                                          )
                                        }
                                        className="inline-flex min-h-[26px] items-center gap-1 rounded-lg bg-amber-500/18 px-2 text-[10px] font-bold text-amber-100 ring-1 ring-inset ring-amber-400/40 transition hover:bg-amber-500/28"
                                      >
                                        <Store className="h-3 w-3 shrink-0" />
                                        <span>Xem trên Flagship</span>
                                      </button>
                                    )}
                                  </div>
                                </div>

                                {/* Compact Group Lock / Unlock Strip */}
                                <div className="flex flex-wrap items-center gap-1.5 border-t border-white/[0.05] pt-1.5">
                                  <select
                                    value={selectedLockGroup}
                                    onChange={(e) =>
                                      setLockGroupByVenture((prev) => ({
                                        ...prev,
                                        [v.id]: e.target.value as VentureItemLockGroup,
                                      }))
                                    }
                                    aria-label="Chọn nhóm mẫu để khóa hoặc mở khóa"
                                    className="min-h-[26px] flex-1 rounded-md bg-[#131d31] px-2 text-[10px] font-semibold text-slate-200 ring-1 ring-white/[0.09] focus:outline-none sm:max-w-[170px]"
                                  >
                                    {(
                                      [
                                        'all',
                                        'unreleased',
                                        'limited',
                                        'released',
                                        'sold_out',
                                        'footwear',
                                        'apparel',
                                        'jewelry',
                                      ] as VentureItemLockGroup[]
                                    ).map((g) => (
                                      <option key={g} value={g} className="bg-[#0d1629]">
                                        Nhóm: {LOCK_GROUP_LABELS[g]}
                                      </option>
                                    ))}
                                  </select>
                                  <button
                                    type="button"
                                    onClick={() => handleBulkLockByGroup(v, true)}
                                    className="inline-flex min-h-[26px] items-center gap-1 rounded-md bg-rose-500/16 px-2 text-[10px] font-bold text-rose-200 ring-1 ring-rose-400/30 hover:bg-rose-500/26"
                                  >
                                    <Lock className="h-2.5 w-2.5 shrink-0" />
                                    <span>Khóa nhóm</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleBulkLockByGroup(v, false)}
                                    className="inline-flex min-h-[26px] items-center gap-1 rounded-md bg-sky-500/14 px-2 text-[10px] font-bold text-sky-200 ring-1 ring-sky-400/30 hover:bg-sky-500/24"
                                  >
                                    <Unlock className="h-2.5 w-2.5 shrink-0" />
                                    <span>Mở khóa nhóm</span>
                                  </button>
                                </div>

                                {/* Compact Mobile-Safe Confirmation Panel for "Phát hành toàn bộ" */}
                                {isConfirmingReleaseAll && (
                                  <div className="space-y-2 rounded-lg bg-[#081020] p-2.5 ring-1 ring-emerald-400/40">
                                    <div className="text-[10.5px] font-bold text-emerald-200">
                                      Xác nhận phát hành các mẫu chờ ra mắt trong {v.name}?
                                    </div>
                                    <div className="text-[9.5px] leading-snug text-slate-300">
                                      {unreleasedPreview
                                        .slice(0, 4)
                                        .map((x) => x.name)
                                        .join(', ')}
                                      {unreleasedPreview.length > 4
                                        ? ` và +${unreleasedPreview.length - 4} mẫu khác`
                                        : ''}
                                      . Sau khi phát hành, sản phẩm sẽ bắt đầu tính tiêu thụ theo ngày truyện.
                                    </div>
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-200">
                                      <label className="inline-flex cursor-pointer items-center gap-1.5">
                                        <input
                                          type="checkbox"
                                          checked={releaseAllBridgeStory}
                                          onChange={(e) =>
                                            setReleaseAllBridgeStory(e.target.checked)
                                          }
                                          className="h-3.5 w-3.5 rounded accent-emerald-400"
                                        />
                                        <span>Đồng bộ mạch truyện</span>
                                      </label>
                                      {onPublishShowcasePost && (
                                        <label className="inline-flex cursor-pointer items-center gap-1.5">
                                          <input
                                            type="checkbox"
                                            checked={releaseAllPublishMxh}
                                            onChange={(e) =>
                                              setReleaseAllPublishMxh(e.target.checked)
                                            }
                                            className="h-3.5 w-3.5 rounded accent-sky-400"
                                          />
                                          <span>Đăng thông báo MXH</span>
                                        </label>
                                      )}
                                      {lockedUnreleasedCount > 0 && (
                                        <label className="inline-flex cursor-pointer items-center gap-1.5 text-amber-200">
                                          <input
                                            type="checkbox"
                                            checked={releaseAllUnlockLocked}
                                            onChange={(e) =>
                                              setReleaseAllUnlockLocked(e.target.checked)
                                            }
                                            className="h-3.5 w-3.5 rounded accent-amber-400"
                                          />
                                          <span>
                                            Mở khóa luôn {lockedUnreleasedCount} mẫu đang khóa
                                          </span>
                                        </label>
                                      )}
                                    </div>
                                    <div className="flex items-center justify-end gap-1.5 pt-0.5">
                                      <button
                                        type="button"
                                        onClick={() => setConfirmReleaseAllVentureId(null)}
                                        className="min-h-[28px] rounded-lg bg-white/[0.06] px-2.5 text-[10px] font-semibold text-slate-300 hover:bg-white/[0.1]"
                                      >
                                        Hủy
                                      </button>
                                      <button
                                        type="button"
                                        disabled={effectiveReleaseCount <= 0}
                                        onClick={() => handleConfirmReleaseAll(v)}
                                        className="inline-flex min-h-[28px] items-center gap-1 rounded-lg bg-emerald-500/30 px-3 text-[10.5px] font-bold text-emerald-50 ring-1 ring-emerald-400/50 hover:bg-emerald-500/40 disabled:opacity-45"
                                      >
                                        <Rocket className="h-3 w-3 shrink-0" />
                                        <span>
                                          Xác nhận phát hành ({effectiveReleaseCount} mẫu)
                                        </span>
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })()}

                          {/* Concrete Product Items List */}
                          <div className="mt-1.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                            {v.items!.map((it) => {
                              const itPct =
                                it.batchQty > 0
                                  ? Math.min(100, Math.round((it.soldQty / it.batchQty) * 100))
                                  : 0;
                              const itMeta = formatVisualImageMetaSummary(it.imageMeta);
                              const isReviewExpanded = expandedReviewItemId === it.id;
                              const itCat = inferLabCategoryFromItem(it);
                              const itTier =
                                it.tier === 'limited' || it.tier === 'collab' || it.tier === 'gr'
                                  ? it.tier
                                  : null;
                              const itReleaseStatus = resolveVentureItemReleaseStatus(it);
                              const itIsUnreleased = itReleaseStatus === 'unreleased';
                              const itIsLocked = isVentureItemSalesLocked(it);
                              const itIsSoldOut = it.batchQty > 0 && it.soldQty >= it.batchQty;
                              const linkedShoeName = resolveLinkedFootwearDisplayName(
                                it,
                                economy.ventures,
                              );
                              const itSpecLine = [
                                it.silhouetteFit ? `Phom: ${it.silhouetteFit}` : '',
                                it.material || '',
                                it.colorPattern || '',
                                it.sizeOrEngraving || it.structureOrLinkedPair || '',
                              ]
                                .filter(Boolean)
                                .join(' · ');
                              const isConfirmingDelete = confirmDeleteItemId === it.id;
                              const isConfirmingRelease = confirmReleaseItemId === it.id;

                              return (
                                <div
                                  key={it.id}
                                  className={`space-y-1.5 rounded-lg p-2 ring-1 ${
                                    itIsLocked
                                      ? 'bg-[#171625] ring-rose-400/28'
                                      : itIsUnreleased
                                        ? 'bg-[#121a2d] ring-amber-400/22'
                                        : 'bg-[#121c30] ring-white/[0.07]'
                                  }`}
                                >
                                  <div className="flex items-start gap-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (it.imageData) {
                                          onOpenLightbox?.(it.imageData);
                                        } else {
                                          pendingExistingUploadRef.current = {
                                            kind: 'item_img',
                                            ventureId: v.id,
                                            itemId: it.id,
                                          };
                                          existingItemImgInputRef.current?.click();
                                        }
                                      }}
                                      title={it.imageData ? 'Xem ảnh sản phẩm' : 'Tải ảnh mẫu'}
                                      className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-900 ring-1 ring-white/10"
                                    >
                                      {it.imageData ? (
                                        <img
                                          src={it.imageData}
                                          alt={it.name}
                                          className="h-full w-full object-cover object-[50%_20%]"
                                        />
                                      ) : (
                                        <Camera className="h-3.5 w-3.5 text-slate-500" />
                                      )}
                                    </button>
                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-start justify-between gap-1">
                                        <span className="truncate text-[11px] font-bold text-slate-100">
                                          {it.name}
                                        </span>
                                        <span className="shrink-0 text-[10.5px] font-bold text-emerald-300 tabular-nums">
                                          {formatUsd(it.unitPriceUsd)}
                                        </span>
                                      </div>
                                      <div className="mt-0.5 flex flex-wrap items-center gap-1">
                                        <span
                                          className={`rounded px-1 py-0.5 text-[8.5px] font-bold ring-1 ${LAB_CATEGORY_META[itCat].badgeCls}`}
                                        >
                                          {LAB_CATEGORY_META[itCat].label}
                                        </span>
                                        {itTier && (
                                          <span
                                            className={`rounded px-1 py-0.5 text-[8.5px] font-bold ring-1 ${PRODUCT_TIER_META[itTier].badgeCls}`}
                                          >
                                            {PRODUCT_TIER_META[itTier].shortLabel}
                                          </span>
                                        )}
                                        {itIsUnreleased ? (
                                          <span className="rounded bg-amber-500/18 px-1 py-0.5 text-[8.5px] font-bold text-amber-200 ring-1 ring-amber-400/35">
                                            Chờ ra mắt
                                          </span>
                                        ) : itIsSoldOut ? (
                                          <span className="rounded bg-rose-500/20 px-1 py-0.5 text-[8.5px] font-bold text-rose-200 ring-1 ring-rose-400/40">
                                            Sold Out
                                          </span>
                                        ) : (
                                          <span className="rounded bg-emerald-500/15 px-1 py-0.5 text-[8.5px] font-bold text-emerald-200 ring-1 ring-emerald-400/30">
                                            Đang bán
                                          </span>
                                        )}
                                        {itIsLocked && (
                                          <span className="inline-flex items-center gap-0.5 rounded bg-rose-500/22 px-1 py-0.5 text-[8.5px] font-bold text-rose-100 ring-1 ring-rose-400/45">
                                            <Lock className="h-2 w-2 shrink-0" />
                                            Đã khóa
                                          </span>
                                        )}
                                        {it.expertReview && (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setExpandedReviewItemId((cur) =>
                                                cur === it.id ? null : it.id,
                                              )
                                            }
                                            className="inline-flex items-center gap-0.5 rounded bg-emerald-500/18 px-1.5 py-0.5 text-[8.5px] font-bold text-emerald-200 ring-1 ring-emerald-400/35 hover:bg-emerald-500/28"
                                          >
                                            <Award className="h-2.5 w-2.5 shrink-0" />
                                            <span>
                                              {it.expertReview.overallScore}đ · Hạng{' '}
                                              {it.expertReview.grade}
                                            </span>
                                          </button>
                                        )}
                                      </div>
                                      <div className="mt-0.5 text-[10px] text-slate-400 tabular-nums">
                                        {it.itemTypeLabel ||
                                          it.subStyle ||
                                          SHOWBIZ_FASHION_LINE_LABELS[it.productType]}{' '}
                                        · Vốn {formatUsd(it.unitCostUsd)} ·{' '}
                                        {itIsUnreleased ? (
                                          <span className="text-amber-200/90">
                                            Chưa mở bán (0/{it.batchQty})
                                          </span>
                                        ) : (
                                          <span>
                                            Bán {it.soldQty}/{it.batchQty} ({itPct}%)
                                          </span>
                                        )}
                                      </div>
                                      {linkedShoeName && (
                                        <div className="mt-0.5 inline-flex max-w-full items-center gap-1 rounded bg-violet-500/18 px-1.5 py-0.5 text-[9.5px] font-semibold text-violet-200 ring-1 ring-violet-400/30">
                                          <Link2 className="h-2.5 w-2.5 shrink-0 text-violet-300" />
                                          <span className="truncate">
                                            Phối giày: {linkedShoeName}
                                          </span>
                                        </div>
                                      )}
                                      {itSpecLine ? (
                                        <div className="mt-0.5 truncate text-[9.5px] text-sky-200/85">
                                          {itSpecLine}
                                        </div>
                                      ) : (
                                        itMeta && (
                                          <div className="mt-0.5 truncate text-[9.5px] text-sky-200/80">
                                            {itMeta}
                                          </div>
                                        )
                                      )}
                                    </div>
                                  </div>

                                  {/* Per-item Management Actions: Release / Lock / Appraise / Edit / Story / MXH / Delete */}
                                  {!isExited && (
                                    <div className="flex flex-wrap items-center justify-between gap-1 border-t border-white/[0.06] pt-1.5">
                                      <div className="flex flex-wrap items-center gap-1">
                                        {itIsUnreleased &&
                                          (isConfirmingRelease ? (
                                            <div className="inline-flex items-center gap-1">
                                              <button
                                                type="button"
                                                onClick={() => handleReleaseSingleItem(v, it)}
                                                className="rounded-md bg-emerald-500/30 px-1.5 py-0.5 text-[9.5px] font-bold text-emerald-50 ring-1 ring-emerald-400/50 hover:bg-emerald-500/40"
                                              >
                                                Xác nhận mở bán
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() => setConfirmReleaseItemId(null)}
                                                className="rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[9.5px] text-slate-300"
                                              >
                                                Hủy
                                              </button>
                                            </div>
                                          ) : (
                                            <button
                                              type="button"
                                              onClick={() => setConfirmReleaseItemId(it.id)}
                                              className="inline-flex items-center gap-0.5 rounded-md bg-emerald-500/20 px-1.5 py-0.5 text-[9.5px] font-bold text-emerald-100 ring-1 ring-emerald-400/40 hover:bg-emerald-500/30"
                                            >
                                              <Rocket className="h-2.5 w-2.5 shrink-0" />
                                              <span>Mở bán</span>
                                            </button>
                                          ))}
                                        <button
                                          type="button"
                                          onClick={() => handleToggleItemLock(v, it)}
                                          title={
                                            itIsLocked
                                              ? 'Mở khóa trạng thái bán cho mẫu này'
                                              : 'Khóa cứng trạng thái bán / sold-out (chặn tự động bán khi nạp save hoặc đồng bộ ngày)'
                                          }
                                          className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[9.5px] font-bold ring-1 transition ${
                                            itIsLocked
                                              ? 'bg-rose-500/24 text-rose-100 ring-rose-400/45 hover:bg-rose-500/34'
                                              : 'bg-white/[0.05] text-slate-300 ring-white/[0.1] hover:bg-rose-500/16 hover:text-rose-100'
                                          }`}
                                        >
                                          {itIsLocked ? (
                                            <>
                                              <Unlock className="h-2.5 w-2.5 shrink-0" />
                                              <span>Mở khóa</span>
                                            </>
                                          ) : (
                                            <>
                                              <Lock className="h-2.5 w-2.5 shrink-0" />
                                              <span>Khóa</span>
                                            </>
                                          )}
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleAppraiseSavedItem(v, it)}
                                          className="inline-flex items-center gap-0.5 rounded-md bg-amber-500/14 px-1.5 py-0.5 text-[9.5px] font-semibold text-amber-200 ring-1 ring-amber-400/25 hover:bg-amber-500/24"
                                        >
                                          <ClipboardCheck className="h-2.5 w-2.5 shrink-0" />
                                          <span>Thẩm định</span>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setEditingVentureId(v.id);
                                            setEditingStudioTab('custom');
                                            setEditingStudioItem(it);
                                          }}
                                          className="inline-flex items-center gap-0.5 rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[9.5px] font-semibold text-slate-200 ring-1 ring-white/[0.09] hover:bg-white/[0.12]"
                                        >
                                          <Pencil className="h-2.5 w-2.5 shrink-0" />
                                          <span>Sửa</span>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            onBridgeToStory(
                                              buildSingleProductStoryPrompt({
                                                mcName: mc.name || 'Wavy',
                                                companyName: economy.companyName,
                                                venture: v,
                                                item: it,
                                              }),
                                            )
                                          }
                                          className="inline-flex items-center gap-0.5 rounded-md bg-emerald-500/14 px-1.5 py-0.5 text-[9.5px] font-semibold text-emerald-200 ring-1 ring-emerald-400/25 hover:bg-emerald-500/24"
                                        >
                                          <ArrowUpRight className="h-2.5 w-2.5 shrink-0" />
                                          <span>Truyện</span>
                                        </button>
                                        {onPublishShowcasePost && (
                                          <button
                                            type="button"
                                            onClick={() => publishSingleItemShowcaseToMxh(v, it)}
                                            className="inline-flex items-center gap-0.5 rounded-md bg-sky-500/14 px-1.5 py-0.5 text-[9.5px] font-semibold text-sky-200 ring-1 ring-sky-400/25 hover:bg-sky-500/24"
                                          >
                                            <Share2 className="h-2.5 w-2.5 shrink-0" />
                                            <span>MXH</span>
                                          </button>
                                        )}
                                      </div>

                                      {isConfirmingDelete ? (
                                        <div className="flex items-center gap-1">
                                          <button
                                            type="button"
                                            onClick={() => handleRemoveSavedItem(v, it.id)}
                                            className="rounded-md bg-rose-500/30 px-1.5 py-0.5 text-[9.5px] font-bold text-rose-100 ring-1 ring-rose-400/50 hover:bg-rose-500/40"
                                          >
                                            Xác nhận xóa
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => setConfirmDeleteItemId(null)}
                                            className="rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[9.5px] text-slate-300"
                                          >
                                            Hủy
                                          </button>
                                        </div>
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={() => setConfirmDeleteItemId(it.id)}
                                          className="inline-flex items-center gap-0.5 rounded-md bg-white/[0.04] px-1.5 py-0.5 text-[9.5px] font-semibold text-slate-400 hover:bg-rose-500/18 hover:text-rose-200"
                                        >
                                          <Trash2 className="h-2.5 w-2.5 shrink-0" />
                                          <span>Xóa</span>
                                        </button>
                                      )}
                                    </div>
                                  )}

                                  {/* Expandable Saved Appraisal Verdict */}
                                  {isReviewExpanded && it.expertReview && (
                                    <div className="space-y-1.5 rounded-lg bg-[#0a1222] p-2 text-[9.5px] text-slate-300 ring-1 ring-emerald-400/25">
                                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                                        <div className="font-bold text-emerald-200">
                                          Hạng {it.expertReview.grade} · {it.expertReview.overallScore}/100 —{' '}
                                          {it.expertReview.verdictLabel}
                                        </div>
                                        {!isExited && (
                                          <button
                                            type="button"
                                            disabled={aiAppraisingItemId !== null}
                                            onClick={() => void handleAiAppraiseSavedItem(v, it)}
                                            className="inline-flex items-center gap-0.5 rounded bg-violet-500/18 px-1.5 py-0.5 text-[9px] font-semibold text-violet-200 ring-1 ring-violet-400/30 hover:bg-violet-500/28 disabled:opacity-50"
                                          >
                                            {aiAppraisingItemId === it.id ? (
                                              <Loader2 className="h-2.5 w-2.5 animate-spin shrink-0" />
                                            ) : (
                                              <Wand2 className="h-2.5 w-2.5 shrink-0" />
                                            )}
                                            <span>
                                              {aiAppraisingItemId === it.id ? 'Đang chấm...' : 'Phân tích AI'}
                                            </span>
                                          </button>
                                        )}
                                      </div>
                                      <p className="leading-snug text-slate-300/95">
                                        {it.expertReview.summary}
                                      </p>
                                      <div className="space-y-1 border-t border-white/[0.06] pt-1">
                                        {it.expertReview.panelNotes.map((pn) => (
                                          <div
                                            key={pn.expertName}
                                            className="text-[9.5px] leading-snug"
                                          >
                                            <span className="font-semibold text-sky-200">
                                              {pn.expertName} ({pn.score}đ):
                                            </span>{' '}
                                            {pn.comment}
                                          </div>
                                        ))}
                                      </div>
                                      {it.expertReview.risks && it.expertReview.risks.length > 0 && (
                                        <div className="rounded bg-amber-500/10 px-1.5 py-1 text-[9.5px] text-amber-200 ring-1 ring-amber-400/25">
                                          <span className="font-bold">Lưu ý: </span>
                                          {it.expertReview.risks.join(' · ')}
                                        </div>
                                      )}
                                      {it.expertReview.suggestions && it.expertReview.suggestions.length > 0 && (
                                        <div className="rounded bg-sky-500/10 px-1.5 py-1 text-[9.5px] text-sky-200 ring-1 ring-sky-400/25">
                                          <span className="font-bold">Gợi ý: </span>
                                          {it.expertReview.suggestions[0]}
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </>
                      ) : (
                        <div className="text-[10.5px] text-slate-400">
                          Chưa có mẫu sản phẩm nào trong bảng. Bấm <strong>Tự thiết kế</strong> hoặc{' '}
                          <strong>Thêm mẫu nhanh</strong> để thêm mẫu vào BST này.
                        </div>
                      )}
                    </div>
                  )}

                  {v.lastStoryImpact && (
                    <p className="text-[10.5px] leading-snug text-slate-300/90">
                      {v.lastStoryImpact}
                    </p>
                  )}

                  {/* Inline Wavys LAB Product Studio Drawer (Direct 3-Category + Smart Split + Appraisal + Edit) */}
                  {isEditingThis && !isExited && (
                    <ShowbizVentureFashionStudio
                      key={`${v.id}_${editingStudioTab}_${editingStudioItem?.id || 'new'}`}
                      state={state}
                      phone={phone}
                      venture={v}
                      allVentures={economy.ventures}
                      mcName={mc.name || 'Wavy'}
                      companyName={economy.companyName}
                      accountBalanceUsd={ventureAccountBalance}
                      storyDateLabel={getStoryClockStamp(state.memory?.storyClock).dateLabel}
                      initialTab={editingStudioTab}
                      editingItem={editingStudioItem}
                      hasMxhPublisher={Boolean(onPublishShowcasePost)}
                      onChangeCoverImage={() => {
                        pendingExistingUploadRef.current = {
                          kind: 'venture_cover',
                          ventureId: v.id,
                        };
                        existingItemImgInputRef.current?.click();
                      }}
                      onClearEditingItem={() => setEditingStudioItem(null)}
                      onClose={() => {
                        setEditingStudioItem(null);
                        setEditingVentureId(null);
                      }}
                      onCommitItem={(payload) => handleCommitStudioItem(v, payload)}
                      onCommitBatchItems={(payload) => handleCommitStudioBatch(v, payload)}
                      onUpdateExistingItem={(payload) => handleUpdateStudioItem(v, payload)}
                      onOpenFlagshipShop={(houseId) =>
                        handleOpenFashionHouseShop(
                          houseId,
                          v.fashionHouseName || flagshipSummary.ownHouseName,
                        )
                      }
                      onShowBanner={onShowBanner}
                    />
                  )}

                  {/* Venture Slot Action Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-white/[0.06] pt-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleBridgeVenture(v)}
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-xl bg-white/[0.05] px-2.5 text-[11px] font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.1]"
                      >
                        <ArrowUpRight className="h-3 w-3 shrink-0 text-emerald-300" />
                        <span>Đưa vào truyện</span>
                      </button>
                      {onPublishShowcasePost && (
                        <button
                          type="button"
                          onClick={() => handleShowcaseVentureToMxh(v)}
                          className="inline-flex min-h-[32px] items-center gap-1 rounded-xl bg-sky-500/16 px-2.5 text-[11px] font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/30 hover:bg-sky-500/26"
                        >
                          <Share2 className="h-3 w-3 shrink-0" />
                          <span>Đăng MXH</span>
                        </button>
                      )}
                      {!isExited && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              if (isEditingThis && editingStudioTab === 'quick' && !editingStudioItem) {
                                setEditingVentureId(null);
                                setEditingStudioItem(null);
                              } else {
                                setEditingVentureId(v.id);
                                setEditingStudioTab('quick');
                                setEditingStudioItem(null);
                              }
                            }}
                            className="inline-flex min-h-[32px] items-center gap-1 rounded-xl bg-white/[0.05] px-2.5 text-[11px] font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/25 hover:bg-sky-500/18"
                          >
                            <Plus className="h-3 w-3 shrink-0 text-sky-300" />
                            <span>Thêm mẫu nhanh</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (isEditingThis && editingStudioTab === 'custom' && !editingStudioItem) {
                                setEditingVentureId(null);
                                setEditingStudioItem(null);
                              } else {
                                setEditingVentureId(v.id);
                                setEditingStudioTab('custom');
                                setEditingStudioItem(null);
                              }
                            }}
                            className="inline-flex min-h-[32px] items-center gap-1 rounded-xl bg-amber-500/14 px-2.5 text-[11px] font-semibold text-amber-200 ring-1 ring-inset ring-amber-400/30 hover:bg-amber-500/24"
                          >
                            <Wand2 className="h-3 w-3 shrink-0 text-amber-300" />
                            <span>Tự thiết kế</span>
                          </button>
                        </>
                      )}
                    </div>

                    {!isExited ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleExitVenture(v)}
                          className="inline-flex min-h-[32px] items-center rounded-xl bg-white/[0.05] px-2.5 text-[11px] font-semibold text-slate-300 ring-1 ring-inset ring-white/[0.08] hover:bg-rose-500/20 hover:text-rose-100"
                        >
                          Thoái vốn
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSettleVenture(v)}
                          className="inline-flex min-h-[32px] items-center gap-1 rounded-xl bg-emerald-500/22 px-2.5 text-[11px] font-bold text-emerald-100 ring-1 ring-inset ring-emerald-400/40 hover:bg-emerald-500/32"
                        >
                          <Sparkles className="h-3 w-3 shrink-0" />
                          <span>Chốt kỳ thu tiền</span>
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] font-semibold text-slate-400">
                        Đã thoái vốn
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* COMPACT TRANSACTION LEDGER */}
      {innerTab === 'ledger' && (
        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101829]/95">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] px-3 py-2">
            <div className="inline-flex items-center gap-1">
              {(
                [
                  { id: 'all', label: 'Tất cả' },
                  { id: 'in', label: 'Thu (+)' },
                  { id: 'out', label: 'Chi (-)' },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setLedgerDirection(d.id)}
                  className={`min-h-[26px] rounded-lg px-2 text-[10.5px] font-semibold ${
                    ledgerDirection === d.id
                      ? d.id === 'in'
                        ? 'bg-emerald-500/22 text-emerald-100'
                        : d.id === 'out'
                          ? 'bg-rose-500/22 text-rose-100'
                          : 'bg-white/[0.1] text-slate-100'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
            <div className="inline-flex items-center gap-1">
              {(
                [
                  { id: 'all', label: 'Mọi TK' },
                  { id: 'personal', label: 'Cá nhân' },
                  { id: 'company', label: 'Công ty' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setLedgerFilter(f.id)}
                  className={`min-h-[26px] rounded-lg px-2 text-[10.5px] font-semibold ${
                    ledgerFilter === f.id
                      ? 'bg-sky-500/22 text-sky-100'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-white/[0.05]">
            {displayedTransactions.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">
                Chưa có giao dịch nào trong mục này.
              </div>
            ) : (
              displayedTransactions.map((tx) => {
                const isIn = tx.amountUsd >= 0;
                return (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between gap-2 px-3 py-2"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                      <div
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                          isIn
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-rose-500/15 text-rose-300'
                        }`}
                      >
                        {isIn ? (
                          <ArrowDownLeft className="h-3.5 w-3.5" />
                        ) : (
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[11.5px] font-semibold text-slate-100">
                          {tx.title}
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-slate-400">
                          <span className="shrink-0">
                            {tx.account === 'company' ? 'Công ty' : 'Cá nhân'}
                          </span>
                          {tx.note && (
                            <>
                              <span>·</span>
                              <span className="truncate">{tx.note}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div
                      className={`shrink-0 text-right text-[11.5px] font-bold tabular-nums ${
                        isIn ? 'text-emerald-400' : 'text-rose-300'
                      }`}
                    >
                      {formatUsd(tx.amountUsd, { signed: true })}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {visibleTransactions.length > 8 && (
            <button
              type="button"
              onClick={() => setLedgerExpanded((v) => !v)}
              className="flex min-h-[36px] w-full items-center justify-center gap-1 border-t border-white/[0.06] bg-white/[0.02] text-[11px] font-semibold text-sky-300 transition-colors hover:bg-white/[0.05]"
            >
              <span>
                {ledgerExpanded
                  ? 'Thu gọn sao kê'
                  : `Xem thêm ${Math.min(40, visibleTransactions.length) - 8} giao dịch`}
              </span>
              {ledgerExpanded ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
});
