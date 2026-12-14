import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Briefcase,
  Building2,
  Camera,
  Car,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Disc3,
  Flame,
  Gem,
  Globe2,
  Heart,
  Home,
  Image as ImageIcon,
  MapPin,
  Megaphone,
  Mic2,
  Search,
  Shirt,
  Sparkles,
  TrendingUp,
  Trophy,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import type {
  CharacterPortrait,
  CharacterStateSnapshot,
  CompanionNpc,
  MemoryEntry,
  MvuShowbizAssetCategory,
  MvuShowbizLookbookItem,
  MvuShowbizStarRegion,
  MvuSnapshot,
  PlayerInfo,
  ShowbizPhoneState,
  Turn,
} from '../types/ark';
import { getMvuAffinityMeta, getMvuVitalPercent } from '../utils/mvuState';
import {
  MVU_PORTRAIT_CLEARED_SENTINEL,
  resolveEffectiveMvuPortrait,
  type MvuSessionImageOption,
} from '../utils/portraitImageCompress';
import {
  classifyWabyssCategory,
  compressLookbookThumbnailFile,
  normalizeLookbookKey,
  resolveLookbookImageSrc,
  resolveShowbizDossier,
  sanitizeAndSyncShowbizMvuSnapshot,
  sanitizeShowbizLookbookItems,
  SHOWBIZ_STAR_REGION_TABS,
  WABYSS_SUB_TABS,
  type WabyssSubTabId,
} from '../utils/showbizLookbookCapture';
import { MvuPortraitPickerModal } from './MvuPortraitPickerModal';
import { ResolvedAvatarImage } from './ResolvedAvatarImage';

type ShowbizTabId =
  | 'career'
  | 'empire'
  | 'charts_stars'
  | 'fan'
  | 'friends'
  | 'family'
  | 'assets'
  | 'hot_search';

interface ShowbizMagazineMvuProps {
  onClose: () => void;
  mcName: string;
  mcAvatarData?: string;
  sessionGallery?: MvuSessionImageOption[];
  storyDateLabel?: string;
  snapshot: MvuSnapshot | null;
  player?: PlayerInfo;
  showbizPhone?: ShowbizPhoneState;
  portraits?: CharacterPortrait[];
  companionNpcs?: CompanionNpc[];
  characterStates?: CharacterStateSnapshot[];
  memoryEntries?: MemoryEntry[];
  turns?: Turn[];
  currentPageIndex: number;
  sourcePageIndex: number | null;
  isLiveStream?: boolean;
  onInjectAction: (actionText: string) => void;
  onUpdateSnapshot?: (nextSnapshot: MvuSnapshot, notice?: string) => void;
  onUpdatePortrait?: (nextPortrait: string | null) => void;
}

const ASSET_CATEGORY_META: Record<
  MvuShowbizAssetCategory,
  { label: string; shortLabel: string; subtitle: string; icon: typeof Home }
> = {
  real_estate: {
    label: 'Bất Động Sản',
    shortLabel: 'BĐS',
    subtitle: 'Biệt thự · Penthouse · Trụ sở & Studio',
    icon: Home,
  },
  vehicles: {
    label: 'Siêu Xe · Du Thuyền · Chuyên Cơ',
    shortLabel: 'Xe & Du Thuyền',
    subtitle: 'Bộ sưu tập phương tiện hạng sang',
    icon: Car,
  },
  equity: {
    label: 'Cổ Phần & Quỹ Đầu Tư',
    shortLabel: 'Cổ Phần',
    subtitle: 'Cổ phiếu niêm yết · Quỹ mạo hiểm · Bản quyền',
    icon: TrendingUp,
  },
  luxury: {
    label: 'Thời Trang & Đồng Hồ Xa Xỉ',
    shortLabel: 'Xa Xỉ',
    subtitle: 'Haute Horlogerie · Trang sức · Bộ sưu tập giới hạn',
    icon: Gem,
  },
};

const ASSET_CATEGORY_ORDER: MvuShowbizAssetCategory[] = [
  'real_estate',
  'vehicles',
  'equity',
  'luxury',
];

const REGION_DISPLAY_LABEL: Record<MvuShowbizStarRegion, string> = {
  us_uk: 'US-UK',
  korea: 'Hàn Quốc',
  china: 'Trung Quốc',
  japan: 'Nhật Bản',
  intl_vpop: 'Quốc tế / V-Pop',
};

function getStarTierRankIndex(tier: string): number {
  const s = tier.toLowerCase();
  if (/biểu\s*tượng|toàn\s*cầu|global\s*icon|superstar|huyền\s*thoại/.test(s)) return 5;
  if (/đỉnh\s*lưu|siêu\s*sao|top\s*star|a\+/.test(s)) return 4;
  if (/hạng\s*a|sao\s*lớn|ngôi\s*sao|established/.test(s)) return 3;
  if (/tân\s*binh|rookie|mới\s*nổi|rising/.test(s)) return 2;
  return 1;
}

const ShowMoreBar = memo(function ShowMoreBar({
  total,
  visibleCount,
  step,
  initialLimit,
  noun,
  onChangeCount,
}: {
  total: number;
  visibleCount: number;
  step: number;
  initialLimit: number;
  noun: string;
  onChangeCount: (next: number) => void;
}) {
  if (total <= initialLimit) return null;
  const remaining = Math.max(0, total - visibleCount);
  const isExpanded = visibleCount > initialLimit;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#27272a] bg-[#101015] px-3.5 py-2 text-[11px]">
      <span className="text-[#71717a] tabular-nums">
        Đang hiển thị {Math.min(visibleCount, total)}/{total} {noun}
      </span>
      <div className="flex items-center gap-2">
        {remaining > 0 && (
          <button
            type="button"
            onClick={() => onChangeCount(Math.min(total, visibleCount + step))}
            className="inline-flex min-h-[34px] items-center gap-1 border border-[#d4af37]/50 bg-[#1a1712] px-2.5 text-[11px] font-semibold text-[#f3d98b] transition-colors hover:border-[#d4af37]"
          >
            <ChevronDown className="h-3.5 w-3.5" />
            <span>Xem thêm {Math.min(step, remaining)}</span>
          </button>
        )}
        {isExpanded && (
          <button
            type="button"
            onClick={() => onChangeCount(initialLimit)}
            className="inline-flex min-h-[34px] items-center gap-1 border border-[#27272a] bg-[#141419] px-2.5 text-[11px] font-semibold text-[#a1a1aa] transition-colors hover:text-[#f4f4f5]"
          >
            <ChevronUp className="h-3.5 w-3.5" />
            <span>Thu gọn</span>
          </button>
        )}
      </div>
    </div>
  );
});

const LookbookCard = memo(function LookbookCard({
  item,
  idx,
  resolvedSrc,
  isUploading,
  canUpload,
  onUploadClick,
  onSelectDetail,
}: {
  item: MvuShowbizLookbookItem;
  idx: number;
  resolvedSrc?: string;
  isUploading: boolean;
  canUpload: boolean;
  onUploadClick: (item: MvuShowbizLookbookItem) => void;
  onSelectDetail: (item: MvuShowbizLookbookItem) => void;
}) {
  const subCat = classifyWabyssCategory(item);
  const subCatLabel =
    WABYSS_SUB_TABS.find((t) => t.id === subCat)?.label || item.category || 'DESIGN';

  return (
    <article className="flex flex-col border border-[#27272a] bg-[#0b0b0e] transition-colors hover:border-[#d4af37]/60">
      <div className="relative flex h-32 w-full items-center justify-center overflow-hidden border-b border-[#27272a] bg-[#121218]">
        {resolvedSrc ? (
          <ResolvedAvatarImage
            src={resolvedSrc}
            alt={item.name}
            keyHint={`lookbook-${item.name}-${idx}`}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col justify-between p-3">
            <div className="flex items-center justify-between text-[9.5px] font-bold tracking-[0.14em] text-[#71717a] uppercase">
              <span>{subCatLabel}</span>
              <span>
                {item.collection ||
                  (item.sourceTurnIndex !== undefined
                    ? `TRANG ${item.sourceTurnIndex + 1}`
                    : 'SPEC')}
              </span>
            </div>
            <div className="font-['Cinzel','Playfair_Display',Georgia,serif] text-sm font-bold tracking-[0.05em] text-[#e4e4e7] uppercase line-clamp-2">
              {item.name}
            </div>
            <div className="text-[10.5px] text-[#d4af37] line-clamp-1">
              {item.colorway || item.materials || 'Lưu tự động từ chính văn'}
            </div>
          </div>
        )}

        <div className="absolute top-2 left-2 border border-[#27272a] bg-[#0b0b0e]/90 px-2 py-0.5 text-[9.5px] font-bold tracking-[0.1em] text-[#d4af37] uppercase">
          {item.status || subCatLabel}
        </div>

        {canUpload && (
          <button
            type="button"
            disabled={isUploading}
            onClick={() => onUploadClick(item)}
            title="Gắn ảnh minh họa nén gọn (~200x240px)"
            className="absolute right-2 bottom-2 flex h-7 w-7 items-center justify-center border border-[#27272a] bg-[#0b0b0e]/90 text-[#d4d4d8] transition-colors hover:border-[#d4af37] hover:text-[#d4af37]"
          >
            <ImageIcon className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-3">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <h4 className="text-xs font-bold text-[#f4f4f5] sm:text-[13px]">
              {item.name}
            </h4>
            {item.price && (
              <span className="shrink-0 text-xs font-bold text-[#d4af37] tabular-nums">
                {item.price}
              </span>
            )}
          </div>

          {(item.colorway || item.materials) && (
            <div className="mt-1 space-y-0.5 text-[10.5px] text-[#a1a1aa]">
              {item.colorway && (
                <div>
                  <span className="text-[9.5px] tracking-wider text-[#71717a] uppercase">
                    Phối màu:{' '}
                  </span>
                  <span className="text-[#e4e4e7]">{item.colorway}</span>
                </div>
              )}
              {item.materials && (
                <div>
                  <span className="text-[9.5px] tracking-wider text-[#71717a] uppercase">
                    Chất liệu:{' '}
                  </span>
                  <span className="text-[#d4d4d8]">{item.materials}</span>
                </div>
              )}
            </div>
          )}

          <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-[#a1a1aa]">
            {item.description}
          </p>
        </div>

        <div className="mt-2.5 flex items-center justify-between border-t border-[#27272a] pt-2 text-[10px] text-[#71717a]">
          <span className="truncate">
            {subCatLabel}
            {item.collection ? ` · ${item.collection}` : ''}
          </span>
          <button
            type="button"
            onClick={() => onSelectDetail(item)}
            className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-[#d4af37] hover:text-[#f3d98b]"
          >
            <span>Chi tiết</span>
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>
      </div>
    </article>
  );
});

export function ShowbizMagazineMvu({
  onClose,
  mcName,
  mcAvatarData,
  sessionGallery = [],
  storyDateLabel,
  snapshot,
  player,
  showbizPhone,
  portraits = [],
  companionNpcs = [],
  characterStates = [],
  memoryEntries = [],
  turns = [],
  currentPageIndex,
  sourcePageIndex,
  isLiveStream = false,
  onInjectAction,
  onUpdateSnapshot,
  onUpdatePortrait,
}: ShowbizMagazineMvuProps) {
  const [activeTab, setActiveTab] = useState<ShowbizTabId>('career');
  const [portraitPickerOpen, setPortraitPickerOpen] = useState(false);
  const [selectedLookbook, setSelectedLookbook] =
    useState<MvuShowbizLookbookItem | null>(null);
  const [uploadingLookbookKey, setUploadingLookbookKey] = useState<string | null>(
    null,
  );

  // Sub-tab & progressive pagination states (keeps mobile DOM super lean!)
  const [wabyssSubTab, setWabyssSubTab] = useState<WabyssSubTabId>('all');
  const [wabyssVisible, setWabyssVisible] = useState(6);

  const [chartsSubTab, setChartsSubTab] = useState<'charts' | 'stars'>('charts');
  const [chartBoardFilter, setChartBoardFilter] = useState<
    'all' | 'billboard' | 'melon' | 'regional'
  >('all');
  const [chartsVisible, setChartsVisible] = useState(10);
  const [starRegionFilter, setStarRegionFilter] = useState<
    'all' | MvuShowbizStarRegion
  >('all');
  const [starSearch, setStarSearch] = useState('');
  const [starsVisible, setStarsVisible] = useState(10);

  const [friendsSearch, setFriendsSearch] = useState('');
  const [friendsVisible, setFriendsVisible] = useState(8);

  const [assetCategoryTab, setAssetCategoryTab] = useState<
    'all' | MvuShowbizAssetCategory
  >('all');
  const [assetsVisible, setAssetsVisible] = useState(8);

  const [releasesVisible, setReleasesVisible] = useState(6);
  const [contractsVisible, setContractsVisible] = useState(6);
  const [otherLookbookVisible, setOtherLookbookVisible] = useState(6);
  const [hotSearchVisible, setHotSearchVisible] = useState(6);
  const [fanCampaignsVisible, setFanCampaignsVisible] = useState(6);

  const lookbookFileInputRef = useRef<HTMLInputElement | null>(null);
  const lookbookUploadTargetRef = useRef<MvuShowbizLookbookItem | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedLookbook) {
          setSelectedLookbook(null);
        } else if (portraitPickerOpen) {
          setPortraitPickerOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, portraitPickerOpen, selectedLookbook]);

  const dossier = useMemo(
    () =>
      resolveShowbizDossier({
        snapshot,
        mcName,
        player,
        showbizPhone,
        turns,
        storyDateLabel,
        portraits,
        companionNpcs,
        characterStates,
        memoryEntries,
      }),
    [
      snapshot,
      mcName,
      player,
      showbizPhone,
      turns,
      storyDateLabel,
      portraits,
      companionNpcs,
      characterStates,
      memoryEntries,
    ],
  );

  // Silent auto-cleanup & sync for existing saves: strips Billboard/BXH strangers out of Bạn Bè,
  // restores interacted NPCs/friends, syncs China/regional stars, and sanitizes junk lookbook items.
  const cleanedSnapshotRef = useRef<string | null>(null);
  useEffect(() => {
    if (!snapshot || !onUpdateSnapshot) return;
    let workingSnap = snapshot;
    let anyChanged = false;

    const synced = sanitizeAndSyncShowbizMvuSnapshot({
      snapshot: workingSnap,
      mcName,
      player,
      showbizPhone,
      turns,
      portraits,
      companionNpcs,
      characterStates,
      memoryEntries,
    });
    if (synced.changed && synced.snapshot) {
      workingSnap = synced.snapshot;
      anyChanged = true;
    }

    const rawLookbook = workingSnap.showbiz?.fashionBrand?.lookbook;
    if (Array.isArray(rawLookbook) && rawLookbook.length > 0) {
      const cleanedLookbook = sanitizeShowbizLookbookItems(rawLookbook);
      if (cleanedLookbook.length !== rawLookbook.length) {
        workingSnap = {
          ...workingSnap,
          showbiz: {
            ...workingSnap.showbiz,
            fashionBrand: {
              ...workingSnap.showbiz!.fashionBrand!,
              lookbook: cleanedLookbook,
            },
          },
        };
        anyChanged = true;
      }
    }

    if (!anyChanged) return;
    const sig = [
      activeTab,
      (snapshot.relations || []).map((r) => `${r.name}:${r.kind || ''}:${r.attitude || ''}`).join('|'),
      snapshot.showbiz?.regionalStars?.length || 0,
      snapshot.showbiz?.fashionBrand?.lookbook?.length || 0,
      turns.length,
      portraits.length,
    ].join('::');
    if (cleanedSnapshotRef.current === sig) return;
    cleanedSnapshotRef.current = sig;
    onUpdateSnapshot(workingSnap);
  }, [
    activeTab,
    snapshot,
    onUpdateSnapshot,
    mcName,
    player,
    showbizPhone,
    turns,
    portraits,
    companionNpcs,
    characterStates,
    memoryEntries,
  ]);

  const effectivePortrait = useMemo(
    () =>
      resolveEffectiveMvuPortrait(
        snapshot?.portraitImage,
        showbizPhone?.customMcAvatarData || mcAvatarData,
      ),
    [snapshot?.portraitImage, showbizPhone?.customMcAvatarData, mcAvatarData],
  );

  const handleSelectPortrait = useCallback(
    (nextPortrait: string | null) => {
      if (onUpdatePortrait) {
        onUpdatePortrait(nextPortrait);
        return;
      }
      if (snapshot && onUpdateSnapshot) {
        onUpdateSnapshot(
          {
            ...snapshot,
            portraitImage:
              nextPortrait === null
                ? MVU_PORTRAIT_CLEARED_SENTINEL
                : nextPortrait,
          },
          nextPortrait
            ? 'Đã cập nhật ảnh bìa chân dung Nghệ sĩ.'
            : 'Đã gỡ ảnh bìa chân dung khỏi Hồ sơ Showbiz.',
        );
      }
    },
    [onUpdatePortrait, onUpdateSnapshot, snapshot],
  );

  const handleTriggerLookbookUpload = useCallback(
    (item: MvuShowbizLookbookItem) => {
      lookbookUploadTargetRef.current = item;
      lookbookFileInputRef.current?.click();
    },
    [],
  );

  const handleAttachLookbookThumb = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    const targetItem = lookbookUploadTargetRef.current;
    lookbookUploadTargetRef.current = null;
    if (!file || !targetItem || !onUpdateSnapshot) return;

    const targetKey = normalizeLookbookKey(targetItem.name);
    setUploadingLookbookKey(targetKey);
    try {
      const thumbDataUrl = await compressLookbookThumbnailFile(
        file,
        200,
        240,
        0.74,
      );
      const baseSnap: MvuSnapshot = snapshot || {
        destiny: {
          name: dossier.realName,
          title: dossier.stageName,
          realm: dossier.starTier,
          aptitude: dossier.roles.join(' · '),
          fortune: dossier.headline,
          location: dossier.location,
        },
        techniques: [],
        inventory: [],
        relations: dossier.friends,
      };
      const existingBrand = baseSnap.showbiz?.fashionBrand || {
        name: dossier.fashionBrand.name,
        style: dossier.fashionBrand.style,
        revenue: dossier.fashionBrand.revenue,
        soldOutRate: dossier.fashionBrand.soldOutRate,
      };
      const prevLookbook = sanitizeShowbizLookbookItems(existingBrand.lookbook);
      const exists = prevLookbook.some(
        (lb) => normalizeLookbookKey(lb.name) === targetKey,
      );
      const nextLookbook = exists
        ? prevLookbook.map((lb) =>
            normalizeLookbookKey(lb.name) === targetKey
              ? { ...lb, imageRef: thumbDataUrl }
              : lb,
          )
        : [{ ...targetItem, imageRef: thumbDataUrl }, ...prevLookbook];

      onUpdateSnapshot(
        {
          ...baseSnap,
          showbiz: {
            ...(baseSnap.showbiz || {}),
            fashionBrand: {
              ...existingBrand,
              lookbook: nextLookbook,
            },
          },
        },
        `Đã gắn ảnh nén gọn cho thiết kế "${targetItem.name}".`,
      );
      if (
        selectedLookbook &&
        normalizeLookbookKey(selectedLookbook.name) === targetKey
      ) {
        setSelectedLookbook({ ...selectedLookbook, imageRef: thumbDataUrl });
      }
    } catch {
      // ignore invalid image file silently
    } finally {
      setUploadingLookbookKey(null);
    }
  };

  const hpPct = getMvuVitalPercent(dossier.hp);
  const inspPct = getMvuVitalPercent(dossier.inspiration);
  const heatPct = getMvuVitalPercent(dossier.heat);
  const starTierLevel = getStarTierRankIndex(dossier.starTier);

  // Wabyss 01 counts per sub-tab (memoized)
  const wabyssGrouped = useMemo(() => {
    const counts: Record<WabyssSubTabId, number> = {
      all: dossier.wabyss01Lookbook.length,
      outerwear: 0,
      sneaker: 0,
      tops_bottoms: 0,
      accessories_atelier: 0,
    };
    const byCat: Record<Exclude<WabyssSubTabId, 'all'>, MvuShowbizLookbookItem[]> = {
      outerwear: [],
      sneaker: [],
      tops_bottoms: [],
      accessories_atelier: [],
    };
    for (const item of dossier.wabyss01Lookbook) {
      const cat = classifyWabyssCategory(item);
      counts[cat] += 1;
      byCat[cat].push(item);
    }
    return { counts, byCat };
  }, [dossier.wabyss01Lookbook]);

  const activeWabyssItems = useMemo(() => {
    if (activeTab !== 'empire') return [];
    return wabyssSubTab === 'all'
      ? dossier.wabyss01Lookbook
      : wabyssGrouped.byCat[wabyssSubTab];
  }, [activeTab, wabyssSubTab, dossier.wabyss01Lookbook, wabyssGrouped]);

  // Tab-scoped filtering for BXH & Sao (only runs when tab is active)
  const filteredCharts = useMemo(() => {
    if (activeTab !== 'charts_stars' || chartsSubTab !== 'charts') return [];
    if (chartBoardFilter === 'all') return dossier.charts;
    return dossier.charts.filter((c) => c.chart === chartBoardFilter);
  }, [activeTab, chartsSubTab, chartBoardFilter, dossier.charts]);

  const starRegionCounts = useMemo(() => {
    const counts: Record<'all' | MvuShowbizStarRegion, number> = {
      all: dossier.regionalStars.length,
      us_uk: 0,
      korea: 0,
      china: 0,
      japan: 0,
      intl_vpop: 0,
    };
    for (const s of dossier.regionalStars) {
      counts[s.region] = (counts[s.region] || 0) + 1;
    }
    return counts;
  }, [dossier.regionalStars]);

  const filteredStars = useMemo(() => {
    if (activeTab !== 'charts_stars' || chartsSubTab !== 'stars') return [];
    const q = starSearch.trim().toLowerCase();
    return dossier.regionalStars.filter((st) => {
      if (starRegionFilter !== 'all' && st.region !== starRegionFilter) {
        return false;
      }
      if (q) {
        const hay = `${st.name} ${st.handle || ''} ${st.role} ${st.groupOrAffil || ''} ${st.countryLabel || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeTab, chartsSubTab, starRegionFilter, starSearch, dossier.regionalStars]);

  // Tab-scoped filtering for Bạn Bè
  const filteredFriends = useMemo(() => {
    if (activeTab !== 'friends') return [];
    const q = friendsSearch.trim().toLowerCase();
    if (!q) return dossier.friends;
    return dossier.friends.filter((f) => {
      const hay = `${f.name} ${f.kind || ''} ${f.faction || ''} ${f.attitude || ''} ${f.statusNote || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [activeTab, friendsSearch, dossier.friends]);

  // Tab-scoped filtering for Assets
  const assetCounts = useMemo(() => {
    const c: Record<'all' | MvuShowbizAssetCategory, number> = {
      all: dossier.assets.length,
      real_estate: 0,
      vehicles: 0,
      equity: 0,
      luxury: 0,
    };
    for (const a of dossier.assets) {
      c[a.category] = (c[a.category] || 0) + 1;
    }
    return c;
  }, [dossier.assets]);

  const filteredAssets = useMemo(() => {
    if (activeTab !== 'assets') return [];
    if (assetCategoryTab === 'all') return dossier.assets;
    return dossier.assets.filter((a) => a.category === assetCategoryTab);
  }, [activeTab, assetCategoryTab, dossier.assets]);

  const tabs: Array<{ id: ShowbizTabId; label: string; count: number }> = [
    {
      id: 'career',
      label: 'Sự Nghiệp',
      count:
        dossier.skills.length +
        dossier.releases.length +
        dossier.contracts.length,
    },
    {
      id: 'empire',
      label: 'Công Ty & Brand',
      count:
        dossier.wabyss01Lookbook.length +
        dossier.otherLookbook.length +
        (dossier.company.artists?.length || 0) +
        (dossier.company.projects?.length || 0),
    },
    {
      id: 'charts_stars',
      label: 'BXH & Sao',
      count: dossier.charts.length + dossier.regionalStars.length,
    },
    {
      id: 'fan',
      label: 'Fan',
      count:
        dossier.fandom.campaigns.length + dossier.fandom.fanContacts.length,
    },
    {
      id: 'friends',
      label: 'Bạn Bè',
      count: dossier.friends.length,
    },
    {
      id: 'family',
      label: 'Gia Đình',
      count:
        (dossier.family.spouse ? 1 : 0) +
        (dossier.family.children?.length || 0) +
        (dossier.family.relatives?.length || 0),
    },
    { id: 'assets', label: 'Tài Sản', count: dossier.assets.length },
    { id: 'hot_search', label: 'Hot Search', count: dossier.hotSearch.length },
  ];

  const handleQuickAction = (prompt: string) => {
    onInjectAction(prompt);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[95] flex items-end justify-center bg-black/85 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Hồ Sơ Đỉnh Lưu & Đế Chế Showbiz"
      onClick={onClose}
    >
      {/* Flat razor-sharp Obsidian Editorial Sheet — ZERO backdrop-blur for 60fps iOS */}
      <div
        className="flex h-[94dvh] w-full max-w-2xl flex-col overflow-hidden border border-[#27272a] bg-[#0b0b0e] text-[#f4f4f5] sm:h-[90dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Gold Hairline */}
        <div className="h-[2px] w-full bg-[#d4af37]" />

        {/* Editorial Masthead Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-[#27272a] bg-[#101014] px-4 py-2.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-['Cinzel','Playfair_Display',Georgia,serif] text-sm font-bold tracking-[0.22em] text-[#f4f4f5] uppercase sm:text-base">
                VOGUE <span className="text-[#d4af37]">/</span> BILLBOARD
              </span>
              {isLiveStream && (
                <span className="text-[10px] font-semibold tracking-[0.14em] text-[#f43f5e] uppercase">
                  LIVE SYNC
                </span>
              )}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[10.5px] tracking-[0.12em] text-[#a1a1aa] uppercase tabular-nums">
              <span>ARTIST &amp; EMPIRE DOSSIER</span>
              <span aria-hidden="true">·</span>
              <span>TRANG {(sourcePageIndex ?? currentPageIndex) + 1}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng Hồ Sơ Showbiz MVU"
            className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#27272a] bg-[#141419] text-[#a1a1aa] transition-colors hover:border-[#d4af37] hover:text-[#f4f4f5]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Hidden file input for attaching compact 200x240px Lookbook thumbnails */}
        <input
          ref={lookbookFileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleAttachLookbookThumb}
        />

        {/* Scrollable Editorial Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {/* Masthead Financial & Status Ledger Strip */}
          <div className="border-b border-[#27272a] bg-[#0f0f13] px-4 py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[11px] text-[#a1a1aa]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#d4d4d8]">
                <span className="text-[10px] tracking-wider text-[#d4af37] uppercase">
                  LỊCH TRÌNH
                </span>
                <span className="truncate">{dossier.storyDate}</span>
                {dossier.schedule && (
                  <>
                    <span className="text-[#52525b]">·</span>
                    <span className="truncate text-[#e4e4e7]">
                      {dossier.schedule}
                    </span>
                  </>
                )}
              </span>
              <span className="inline-flex items-center gap-1 text-[#a1a1aa]">
                <MapPin className="h-3 w-3 shrink-0 text-[#d4af37]" />
                <span className="truncate">{dossier.location}</span>
              </span>
            </div>

            {/* 4-column Razor-Sharp Key Metrics Grid */}
            <div className="mt-2.5 grid grid-cols-2 gap-px border border-[#27272a] bg-[#27272a] sm:grid-cols-4">
              <div className="bg-[#141419] px-2.5 py-2">
                <div className="text-[9.5px] font-semibold tracking-[0.14em] text-[#a1a1aa] uppercase">
                  Tiền Mặt (Cash)
                </div>
                <div className="mt-0.5 truncate text-xs font-bold text-[#f4f4f5] tabular-nums sm:text-sm">
                  {dossier.cashLabel}
                </div>
              </div>
              <div className="bg-[#141419] px-2.5 py-2">
                <div className="text-[9.5px] font-semibold tracking-[0.14em] text-[#a1a1aa] uppercase">
                  Tổng Tài Sản Ròng
                </div>
                <div className="mt-0.5 truncate text-xs font-bold text-[#d4af37] tabular-nums sm:text-sm">
                  {dossier.netWorthLabel}
                </div>
              </div>
              <div className="bg-[#141419] px-2.5 py-2">
                <div className="text-[9.5px] font-semibold tracking-[0.14em] text-[#a1a1aa] uppercase">
                  Lượng Fan
                </div>
                <div className="mt-0.5 truncate text-xs font-bold text-[#f4f4f5] tabular-nums sm:text-sm">
                  {dossier.fansLabel}
                </div>
              </div>
              <div className="bg-[#141419] px-2.5 py-2">
                <div className="text-[9.5px] font-semibold tracking-[0.14em] text-[#a1a1aa] uppercase">
                  Hạng Sao ({starTierLevel}/5)
                </div>
                <div className="mt-0.5 truncate text-xs font-bold text-[#f43f5e] sm:text-sm">
                  {dossier.starTier}
                </div>
              </div>
            </div>
          </div>

          {/* Magazine Cover Hero Block */}
          <div className="border-b border-[#27272a] bg-[#0b0b0e] px-4 py-3.5">
            <div className="flex flex-col gap-3.5 sm:flex-row sm:items-stretch">
              <div className="mx-auto w-[132px] shrink-0 sm:mx-0 sm:w-[144px]">
                <button
                  type="button"
                  onClick={() => setPortraitPickerOpen(true)}
                  title="Bấm để tải ảnh chân dung từ máy hoặc dán URL"
                  className="group relative block aspect-[3/4] w-full overflow-hidden border border-[#d4af37]/60 bg-[#141419] text-left transition-colors hover:border-[#d4af37]"
                >
                  {effectivePortrait ? (
                    <ResolvedAvatarImage
                      src={effectivePortrait}
                      alt={dossier.stageName}
                      keyHint={`showbiz-cover-${dossier.stageName}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-[#141419] px-3 text-center">
                      <UserRound className="h-8 w-8 text-[#52525b]" />
                      <span className="mt-2 font-['Cinzel','Playfair_Display',Georgia,serif] text-[10px] font-semibold tracking-[0.16em] text-[#a1a1aa] uppercase">
                        COVER PORTRAIT
                      </span>
                      <span className="mt-1 text-[10px] text-[#71717a]">
                        Chạm để gắn ảnh
                      </span>
                    </div>
                  )}

                  <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/75 to-transparent px-2 py-1.5">
                    <div className="font-['Cinzel','Playfair_Display',Georgia,serif] text-[9px] font-bold tracking-[0.24em] text-[#f4f4f5]/90 uppercase">
                      VOGUE ISSUE
                    </div>
                  </div>

                  <span className="absolute right-1.5 bottom-1.5 flex h-7 w-7 items-center justify-center border border-[#d4af37]/70 bg-[#0b0b0e] text-[#d4af37] transition-colors group-hover:bg-[#d4af37] group-hover:text-[#0b0b0e]">
                    <Camera className="h-3.5 w-3.5" />
                  </span>
                </button>
              </div>

              <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5">
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-['Cinzel','Playfair_Display',Georgia,serif] text-lg font-bold tracking-[0.06em] text-[#f4f4f5] uppercase sm:text-xl">
                      {dossier.stageName}
                    </h2>
                    <span className="text-[10.5px] font-semibold tracking-[0.14em] text-[#d4af37] uppercase">
                      {dossier.agency}
                    </span>
                  </div>

                  {dossier.realName &&
                    dossier.realName.toLowerCase() !==
                      dossier.stageName.toLowerCase() && (
                      <div className="mt-0.5 text-xs text-[#a1a1aa]">
                        Tên thật:{' '}
                        <span className="text-[#e4e4e7]">
                          {dossier.realName}
                        </span>
                      </div>
                    )}

                  <div className="mt-1 text-[11.5px] font-medium tracking-[0.04em] text-[#d4d4d8]">
                    {dossier.roles.join(' · ')}
                  </div>

                  {dossier.headline && (
                    <p className="mt-1.5 border-t border-[#27272a] pt-1.5 text-xs leading-relaxed text-[#a1a1aa] italic">
                      “{dossier.headline}”
                    </p>
                  )}
                </div>

                {/* 3 Modern Crisp Progress Bars */}
                <div className="space-y-2 border border-[#27272a] bg-[#141419] p-2.5">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[10.5px]">
                      <span className="font-semibold tracking-[0.12em] text-[#e4e4e7] uppercase">
                        Thể Lực (HP)
                      </span>
                      <span className="font-semibold text-[#d4d4d8] tabular-nums">
                        {dossier.hp.current}/{dossier.hp.max}
                        {dossier.hp.label ? ` · ${dossier.hp.label}` : ''}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full bg-[#27272a]">
                      <div
                        className="h-full bg-[#10b981]"
                        style={{ width: `${hpPct}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 text-[10.5px]">
                      <span className="font-semibold tracking-[0.12em] text-[#e4e4e7] uppercase">
                        Tinh Thần / Cảm Hứng
                      </span>
                      <span className="font-semibold text-[#d4af37] tabular-nums">
                        {dossier.inspiration.current}/{dossier.inspiration.max}
                        {dossier.inspiration.label
                          ? ` · ${dossier.inspiration.label}`
                          : ''}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full bg-[#27272a]">
                      <div
                        className="h-full bg-[#d4af37]"
                        style={{ width: `${inspPct}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 text-[10.5px]">
                      <span className="font-semibold tracking-[0.12em] text-[#e4e4e7] uppercase">
                        Độ Hot &amp; Áp Lực Dư Luận
                      </span>
                      <span className="font-semibold text-[#f43f5e] tabular-nums">
                        {dossier.heat.current}/{dossier.heat.max}
                        {dossier.heat.label ? ` · ${dossier.heat.label}` : ''}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full bg-[#27272a]">
                      <div
                        className="h-full bg-[#f43f5e]"
                        style={{ width: `${heatPct}%` }}
                      />
                    </div>
                    {dossier.pressureNote && (
                      <div className="mt-1 text-[10.5px] leading-snug text-[#a1a1aa]">
                        {dossier.pressureNote}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sticky Wrapping Editorial Tab Bar */}
          <div className="sticky top-0 z-20 border-b border-[#27272a] bg-[#0b0b0e] px-3 py-2">
            <div
              role="tablist"
              aria-label="Các mục Hồ Sơ Showbiz"
              className="flex flex-wrap gap-1.5"
            >
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex min-h-[36px] items-center gap-1.5 border px-2.5 py-1.5 text-[11.5px] font-semibold leading-normal transition-colors ${
                      isActive
                        ? 'border-[#d4af37] bg-[#1a1712] text-[#f3d98b]'
                        : 'border-[#27272a] bg-[#141419] text-[#a1a1aa] hover:border-[#3f3f46] hover:text-[#f4f4f5]'
                    }`}
                  >
                    <span className="whitespace-nowrap">{tab.label}</span>
                    {tab.count > 0 && (
                      <span
                        className={`text-[10.5px] tabular-nums ${
                          isActive ? 'text-[#d4af37]' : 'text-[#71717a]'
                        }`}
                      >
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Tab Content — ONLY the selected tab is mounted in DOM for peak mobile performance */}
          <div className="space-y-4 px-4 py-4">
            {/* TAB 1: SỰ NGHIỆP */}
            {activeTab === 'career' && (
              <>
                <section className="border border-[#27272a] bg-[#141419]">
                  <div className="flex items-center justify-between border-b border-[#27272a] px-3.5 py-2.5">
                    <div className="flex items-center gap-2">
                      <Mic2 className="h-3.5 w-3.5 text-[#d4af37]" />
                      <h3 className="text-[11px] font-bold tracking-[0.16em] text-[#f4f4f5] uppercase">
                        Kỹ Năng Chuyên Môn
                      </h3>
                    </div>
                    <span className="text-[10.5px] text-[#71717a] tabular-nums">
                      {dossier.skills.length} kỹ năng
                    </span>
                  </div>

                  {dossier.skills.length > 0 ? (
                    <div className="grid grid-cols-1 gap-px bg-[#27272a] sm:grid-cols-2">
                      {dossier.skills.map((sk, idx) => (
                        <div
                          key={`${sk.name}-${idx}`}
                          className="bg-[#141419] p-3"
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-xs font-semibold text-[#f4f4f5]">
                              {sk.name}
                            </span>
                            <span className="text-xs font-bold text-[#d4af37] tabular-nums">
                              {sk.level ||
                                (sk.score !== undefined
                                  ? `${sk.score}/100`
                                  : 'Thành thạo')}
                            </span>
                          </div>
                          {typeof sk.score === 'number' && (
                            <div className="mt-1.5 h-1 w-full bg-[#27272a]">
                              <div
                                className="h-full bg-[#d4af37]"
                                style={{
                                  width: `${Math.max(4, Math.min(100, sk.score))}%`,
                                }}
                              />
                            </div>
                          )}
                          {sk.note && (
                            <p className="mt-1.5 text-[11px] leading-relaxed text-[#a1a1aa]">
                              {sk.note}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="px-3.5 py-4 text-xs text-[#71717a]">
                      Chưa ghi nhận bảng điểm kỹ năng chuyên môn trong chính văn.
                    </div>
                  )}
                </section>

                <section className="border border-[#27272a] bg-[#141419]">
                  <div className="flex items-center justify-between border-b border-[#27272a] px-3.5 py-2.5">
                    <div className="flex items-center gap-2">
                      <Disc3 className="h-3.5 w-3.5 text-[#f43f5e]" />
                      <h3 className="text-[11px] font-bold tracking-[0.16em] text-[#f4f4f5] uppercase">
                        Sản Phẩm Âm Nhạc Đã Phát Hành
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('charts_stars')}
                      className="text-[10.5px] font-semibold text-[#d4af37] hover:text-[#f3d98b]"
                    >
                      Xem BXH &amp; Sao →
                    </button>
                  </div>

                  {dossier.releases.length > 0 ? (
                    <>
                      <div className="divide-y divide-[#27272a]">
                        {dossier.releases
                          .slice(0, releasesVisible)
                          .map((rel, idx) => (
                            <div key={`${rel.title}-${idx}`} className="p-3.5">
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <div className="min-w-0">
                                  <span className="text-[10px] font-bold tracking-[0.14em] text-[#d4af37] uppercase">
                                    {rel.kind || 'RELEASE'}
                                  </span>
                                  <h4 className="mt-0.5 text-sm font-bold text-[#f4f4f5]">
                                    {rel.title}
                                  </h4>
                                </div>
                                {rel.chartRank && (
                                  <span className="text-xs font-bold text-[#f43f5e] tabular-nums">
                                    {rel.chartRank}
                                  </span>
                                )}
                              </div>
                              {(rel.streams || rel.sales) && (
                                <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#d4d4d8] tabular-nums">
                                  {rel.streams && (
                                    <span>Lượt nghe: {rel.streams}</span>
                                  )}
                                  {rel.sales && (
                                    <span>Doanh số: {rel.sales}</span>
                                  )}
                                </div>
                              )}
                              {rel.note && (
                                <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#a1a1aa]">
                                  {rel.note}
                                </p>
                              )}
                            </div>
                          ))}
                      </div>
                      <ShowMoreBar
                        total={dossier.releases.length}
                        visibleCount={releasesVisible}
                        step={6}
                        initialLimit={6}
                        noun="tác phẩm"
                        onChangeCount={setReleasesVisible}
                      />
                    </>
                  ) : (
                    <div className="px-3.5 py-4 text-xs text-[#71717a]">
                      Chưa có Single / EP / Album phát hành.
                    </div>
                  )}
                </section>

                <section className="border border-[#27272a] bg-[#141419]">
                  <div className="flex items-center justify-between border-b border-[#27272a] px-3.5 py-2.5">
                    <div className="flex items-center gap-2">
                      <Briefcase className="h-3.5 w-3.5 text-[#d4af37]" />
                      <h3 className="text-[11px] font-bold tracking-[0.16em] text-[#f4f4f5] uppercase">
                        Hợp Đồng &amp; Công Ty Quản Lý
                      </h3>
                    </div>
                    <span className="text-[11px] font-semibold text-[#d4af37]">
                      {dossier.agency}
                    </span>
                  </div>

                  {dossier.contracts.length > 0 ? (
                    <>
                      <div className="divide-y divide-[#27272a]">
                        {dossier.contracts
                          .slice(0, contractsVisible)
                          .map((ct, idx) => (
                            <div key={`${ct.title}-${idx}`} className="p-3.5">
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <div className="min-w-0">
                                  <h4 className="text-xs font-bold text-[#f4f4f5] sm:text-sm">
                                    {ct.title}
                                  </h4>
                                  <div className="mt-0.5 text-[11px] text-[#a1a1aa]">
                                    {[ct.partner, ct.kind]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </div>
                                </div>
                                <div className="text-right tabular-nums">
                                  {ct.value && (
                                    <div className="text-xs font-bold text-[#d4af37]">
                                      {ct.value}
                                    </div>
                                  )}
                                  {ct.status && (
                                    <div className="text-[10.5px] font-medium text-[#a1a1aa]">
                                      {ct.status}
                                    </div>
                                  )}
                                </div>
                              </div>
                              {ct.note && (
                                <p className="mt-1.5 text-[11px] leading-relaxed text-[#a1a1aa]">
                                  {ct.note}
                                </p>
                              )}
                            </div>
                          ))}
                      </div>
                      <ShowMoreBar
                        total={dossier.contracts.length}
                        visibleCount={contractsVisible}
                        step={6}
                        initialLimit={6}
                        noun="hợp đồng"
                        onChangeCount={setContractsVisible}
                      />
                    </>
                  ) : (
                    <div className="px-3.5 py-4 text-xs text-[#71717a]">
                      Hiện chưa có hợp đồng quảng cáo, phim ảnh hay đại sứ thương hiệu nào đang ký kết.
                    </div>
                  )}
                </section>
              </>
            )}

            {/* TAB 2: CÔNG TY & BRAND (Bao gồm Studio, Thương Hiệu Thời Trang, BST Wabyss 01 & Atelier Collection) */}
            {activeTab === 'empire' && (
              <>
                <section className="border border-[#27272a] bg-[#141419]">
                  <div className="flex items-center justify-between border-b border-[#27272a] px-3.5 py-2.5">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-3.5 w-3.5 text-[#d4af37]" />
                      <h3 className="text-[11px] font-bold tracking-[0.16em] text-[#f4f4f5] uppercase">
                        Công Ty Giải Trí / Studio Riêng
                      </h3>
                    </div>
                    {dossier.company.level && (
                      <span className="text-[10.5px] font-semibold text-[#d4af37]">
                        {dossier.company.level}
                      </span>
                    )}
                  </div>

                  {dossier.company.name ? (
                    <div className="space-y-3 p-3.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="font-['Cinzel','Playfair_Display',Georgia,serif] text-base font-bold tracking-[0.06em] text-[#f4f4f5] uppercase">
                          {dossier.company.name}
                        </h4>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs tabular-nums">
                          {dossier.company.capital && (
                            <span className="text-[#a1a1aa]">
                              Vốn:{' '}
                              <strong className="text-[#f4f4f5]">
                                {dossier.company.capital}
                              </strong>
                            </span>
                          )}
                          {dossier.company.revenue && (
                            <span className="text-[#a1a1aa]">
                              Doanh thu:{' '}
                              <strong className="text-[#d4af37]">
                                {dossier.company.revenue}
                              </strong>
                            </span>
                          )}
                        </div>
                      </div>

                      {(dossier.company.artists?.length || 0) > 0 && (
                        <div className="border-t border-[#27272a] pt-3">
                          <div className="mb-2 text-[10px] font-bold tracking-[0.14em] text-[#a1a1aa] uppercase">
                            Nghệ Sĩ &amp; Thực Tập Sinh Dưới Trướng (
                            {dossier.company.artists!.length})
                          </div>
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {dossier.company.artists!.map((art, idx) => (
                              <div
                                key={`${art.name}-${idx}`}
                                className="border border-[#27272a] bg-[#0b0b0e] p-2.5"
                              >
                                <div className="flex items-baseline justify-between gap-2">
                                  <span className="text-xs font-bold text-[#f4f4f5]">
                                    {art.name}
                                  </span>
                                  {art.tier && (
                                    <span className="text-[10.5px] font-semibold text-[#d4af37]">
                                      {art.tier}
                                    </span>
                                  )}
                                </div>
                                {art.role && (
                                  <div className="mt-0.5 text-[11px] text-[#a1a1aa]">
                                    {art.role}
                                  </div>
                                )}
                                {art.note && (
                                  <p className="mt-1 text-[11px] text-[#71717a]">
                                    {art.note}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {(dossier.company.projects?.length || 0) > 0 && (
                        <div className="border-t border-[#27272a] pt-3">
                          <div className="mb-2 text-[10px] font-bold tracking-[0.14em] text-[#a1a1aa] uppercase">
                            Dự Án Đầu Tư Giải Trí (
                            {dossier.company.projects!.length})
                          </div>
                          <div className="divide-y divide-[#27272a] border border-[#27272a] bg-[#0b0b0e]">
                            {dossier.company.projects!.map((pj, idx) => (
                              <div key={`${pj.title}-${idx}`} className="p-2.5">
                                <div className="flex flex-wrap items-baseline justify-between gap-2">
                                  <span className="text-xs font-bold text-[#f4f4f5]">
                                    {pj.title}
                                  </span>
                                  <span className="text-[11px] font-semibold text-[#d4af37] tabular-nums">
                                    {[pj.budget, pj.status]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </span>
                                </div>
                                {pj.note && (
                                  <p className="mt-1 text-[11px] text-[#a1a1aa]">
                                    {pj.note}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-4">
                      <p className="text-xs text-[#71717a]">
                        Chưa thành lập Công ty Giải trí / Studio riêng.
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          handleQuickAction(
                            'Bắt đầu lên kế hoạch thành lập Studio / Công ty giải trí độc lập riêng.',
                          )
                        }
                        className="border border-[#d4af37]/60 bg-[#1a1712] px-3 py-1.5 text-[11px] font-semibold text-[#f3d98b] transition-colors hover:border-[#d4af37]"
                      >
                        Lập Studio trong truyện
                      </button>
                    </div>
                  )}
                </section>

                {/* Brand Overview: Thương Hiệu Thời Trang / Wavys LAB */}
                <section className="border border-[#27272a] bg-[#141419]">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#27272a] px-3.5 py-2.5">
                    <div className="flex items-center gap-2">
                      <Shirt className="h-3.5 w-3.5 text-[#f43f5e]" />
                      <h3 className="text-[11px] font-bold tracking-[0.16em] text-[#f4f4f5] uppercase">
                        Thương Hiệu Thời Trang / Wavys LAB
                      </h3>
                    </div>
                    <span className="text-[10.5px] font-semibold text-[#d4af37] tabular-nums">
                      {dossier.wabyss01Lookbook.length +
                        dossier.otherLookbook.length}{' '}
                      thiết kế
                    </span>
                  </div>

                  <div className="bg-[#101015] px-3.5 py-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <div className="font-['Cinzel','Playfair_Display',Georgia,serif] text-base font-bold tracking-[0.08em] text-[#f4f4f5] uppercase">
                          {dossier.fashionBrand.name || 'WAVYS LAB / WABYSS'}
                        </div>
                        <div className="mt-0.5 text-[11.5px] text-[#a1a1aa]">
                          {dossier.fashionBrand.style ||
                            'Streetwear · Luxury Atelier'}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs tabular-nums">
                        {dossier.fashionBrand.revenue && (
                          <span className="text-[#a1a1aa]">
                            Doanh thu:{' '}
                            <strong className="text-[#d4af37]">
                              {dossier.fashionBrand.revenue}
                            </strong>
                          </span>
                        )}
                        {dossier.fashionBrand.soldOutRate && (
                          <span className="text-[#a1a1aa]">
                            Sold-out:{' '}
                            <strong className="text-[#f43f5e]">
                              {dossier.fashionBrand.soldOutRate}
                            </strong>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </section>

                {/* BST WABYSS 01 — Embedded INSIDE Công Ty & Brand with 5 Sub-Tabs */}
                <section className="border border-[#27272a] bg-[#141419]">
                  <div className="border-b border-[#27272a] bg-[#101015] px-3.5 py-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <Sparkles className="h-3.5 w-3.5 text-[#f43f5e]" />
                          <h3 className="font-['Cinzel','Playfair_Display',Georgia,serif] text-sm font-bold tracking-[0.12em] text-[#f4f4f5] uppercase sm:text-base">
                            BST WABYSS 01 — ARCHIVE LOOKBOOK
                          </h3>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#a1a1aa]">
                          Phân loại theo dòng sản phẩm · Tự động lọc bỏ câu kể &amp; mô tả bài đăng
                        </p>
                      </div>
                      <span className="text-xs font-bold text-[#d4af37] tabular-nums">
                        {dossier.wabyss01Lookbook.length} mẫu
                      </span>
                    </div>

                    {/* 5 Sub-Tabs: Tất cả · Outerwear · Sneaker · Quần & Áo · Phụ Kiện / Atelier */}
                    <div
                      role="tablist"
                      aria-label="Phân loại BST Wabyss 01"
                      className="mt-3 flex flex-wrap gap-1.5"
                    >
                      {WABYSS_SUB_TABS.map((st) => {
                        const active = wabyssSubTab === st.id;
                        const cnt = wabyssGrouped.counts[st.id];
                        return (
                          <button
                            key={st.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => {
                              setWabyssSubTab(st.id);
                              setWabyssVisible(6);
                            }}
                            className={`inline-flex min-h-[34px] items-center gap-1.5 border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                              active
                                ? 'border-[#f43f5e] bg-[#241016] text-[#fda4af]'
                                : 'border-[#27272a] bg-[#0b0b0e] text-[#a1a1aa] hover:border-[#3f3f46] hover:text-[#f4f4f5]'
                            }`}
                          >
                            <span className="whitespace-nowrap">{st.label}</span>
                            <span
                              className={`text-[10px] tabular-nums ${
                                active ? 'text-[#f43f5e]' : 'text-[#71717a]'
                              }`}
                            >
                              {cnt}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {activeWabyssItems.length > 0 ? (
                    <>
                      <div className="grid grid-cols-1 gap-3 p-3.5 sm:grid-cols-2">
                        {activeWabyssItems
                          .slice(0, wabyssVisible)
                          .map((item, idx) => (
                            <LookbookCard
                              key={item.id || `${item.name}-${idx}`}
                              item={item}
                              idx={idx}
                              resolvedSrc={resolveLookbookImageSrc(
                                item.imageRef,
                                turns,
                              )}
                              isUploading={
                                uploadingLookbookKey ===
                                normalizeLookbookKey(item.name)
                              }
                              canUpload={Boolean(onUpdateSnapshot)}
                              onUploadClick={handleTriggerLookbookUpload}
                              onSelectDetail={setSelectedLookbook}
                            />
                          ))}
                      </div>
                      <ShowMoreBar
                        total={activeWabyssItems.length}
                        visibleCount={wabyssVisible}
                        step={6}
                        initialLimit={6}
                        noun="mẫu Wabyss 01"
                        onChangeCount={setWabyssVisible}
                      />
                    </>
                  ) : (
                    <div className="px-3.5 py-4 text-xs leading-relaxed text-[#71717a]">
                      {dossier.wabyss01Lookbook.length === 0
                        ? 'Chưa có mẫu thiết kế hợp lệ nào trong BST Wabyss 01. Chỉ các mẫu sản phẩm có tên thiết kế cụ thể mới được lưu tại đây.'
                        : 'Chưa có mẫu Wabyss 01 thuộc phân loại này. Chọn mục nhỏ khác hoặc "Tất cả".'}
                    </div>
                  )}
                </section>

                {/* Other Collections (e.g. The Wabyss LAB Atelier Collection) */}
                {dossier.otherLookbook.length > 0 && (
                  <section className="border border-[#27272a] bg-[#141419]">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#27272a] bg-[#101015] px-3.5 py-2.5">
                      <div className="flex items-center gap-2">
                        <Gem className="h-3.5 w-3.5 text-[#d4af37]" />
                        <h3 className="text-[11px] font-bold tracking-[0.14em] text-[#f4f4f5] uppercase">
                          {dossier.otherLookbook.every(
                            (it) =>
                              it.collection &&
                              it.collection ===
                                dossier.otherLookbook[0]?.collection,
                          )
                            ? dossier.otherLookbook[0].collection
                            : 'The Wabyss LAB Atelier Collection & BST Khác'}
                        </h3>
                      </div>
                      <span className="text-[10.5px] font-bold text-[#d4af37] tabular-nums">
                        {dossier.otherLookbook.length} mẫu
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-3 p-3.5 sm:grid-cols-2">
                      {dossier.otherLookbook
                        .slice(0, otherLookbookVisible)
                        .map((item, idx) => (
                          <LookbookCard
                            key={item.id || `${item.name}-${idx}`}
                            item={item}
                            idx={idx}
                            resolvedSrc={resolveLookbookImageSrc(
                              item.imageRef,
                              turns,
                            )}
                            isUploading={
                              uploadingLookbookKey ===
                              normalizeLookbookKey(item.name)
                            }
                            canUpload={Boolean(onUpdateSnapshot)}
                            onUploadClick={handleTriggerLookbookUpload}
                            onSelectDetail={setSelectedLookbook}
                          />
                        ))}
                    </div>
                    <ShowMoreBar
                      total={dossier.otherLookbook.length}
                      visibleCount={otherLookbookVisible}
                      step={6}
                      initialLimit={6}
                      noun="mẫu Atelier / BST khác"
                      onChangeCount={setOtherLookbookVisible}
                    />
                  </section>
                )}
              </>
            )}

            {/* TAB 4: BXH & SAO (Tách riêng khỏi Bạn Bè!) */}
            {activeTab === 'charts_stars' && (
              <section className="border border-[#27272a] bg-[#141419]">
                {/* Sub-tab switch: BXH Âm Nhạc vs Sao Các Khu Vực */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#27272a] bg-[#101015] px-3.5 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setChartsSubTab('charts')}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 border px-3 text-xs font-semibold transition-colors ${
                        chartsSubTab === 'charts'
                          ? 'border-[#d4af37] bg-[#1a1712] text-[#f3d98b]'
                          : 'border-[#27272a] bg-[#0b0b0e] text-[#a1a1aa] hover:text-[#f4f4f5]'
                      }`}
                    >
                      <Trophy className="h-3.5 w-3.5" />
                      <span>BXH Âm Nhạc</span>
                      <span className="text-[10.5px] tabular-nums opacity-80">
                        {dossier.charts.length}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setChartsSubTab('stars')}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 border px-3 text-xs font-semibold transition-colors ${
                        chartsSubTab === 'stars'
                          ? 'border-[#d4af37] bg-[#1a1712] text-[#f3d98b]'
                          : 'border-[#27272a] bg-[#0b0b0e] text-[#a1a1aa] hover:text-[#f4f4f5]'
                      }`}
                    >
                      <Globe2 className="h-3.5 w-3.5" />
                      <span>Sao Các Khu Vực</span>
                      <span className="text-[10.5px] tabular-nums opacity-80">
                        {dossier.regionalStars.length}
                      </span>
                    </button>
                  </div>
                </div>

                {chartsSubTab === 'charts' ? (
                  <div>
                    <div className="flex flex-wrap gap-1.5 border-b border-[#27272a] px-3.5 py-2">
                      {(
                        [
                          { id: 'all', label: 'Tất cả BXH' },
                          { id: 'billboard', label: 'Billboard' },
                          { id: 'melon', label: 'MelOn' },
                          { id: 'regional', label: 'BXH Khu Vực' },
                        ] as const
                      ).map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => {
                            setChartBoardFilter(b.id);
                            setChartsVisible(10);
                          }}
                          className={`min-h-[32px] border px-2.5 text-[11px] font-semibold transition-colors ${
                            chartBoardFilter === b.id
                              ? 'border-[#f43f5e] bg-[#241016] text-[#fda4af]'
                              : 'border-[#27272a] bg-[#0b0b0e] text-[#a1a1aa] hover:text-white'
                          }`}
                        >
                          {b.label}
                        </button>
                      ))}
                    </div>

                    {filteredCharts.length > 0 ? (
                      <>
                        <div className="divide-y divide-[#27272a]">
                          {filteredCharts
                            .slice(0, chartsVisible)
                            .map((ch, idx) => (
                              <div
                                key={`${ch.chart}-${ch.rank}-${ch.title}-${idx}`}
                                className={`flex items-center gap-3 px-3.5 py-2.5 ${
                                  ch.isMcTrack ? 'bg-[#1a1712]' : ''
                                }`}
                              >
                                <div
                                  className={`w-7 shrink-0 text-center font-['Cinzel','Playfair_Display',Georgia,serif] text-sm font-bold tabular-nums ${
                                    ch.rank === 1
                                      ? 'text-[#f43f5e]'
                                      : ch.rank <= 3
                                        ? 'text-[#d4af37]'
                                        : 'text-[#a1a1aa]'
                                  }`}
                                >
                                  #{ch.rank}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-baseline gap-2">
                                    <span className="truncate text-xs font-bold text-[#f4f4f5] sm:text-sm">
                                      {ch.title}
                                    </span>
                                    {ch.isMcTrack && (
                                      <span className="shrink-0 text-[10px] font-bold text-[#d4af37] uppercase">
                                        Của bạn
                                      </span>
                                    )}
                                  </div>
                                  <div className="mt-0.5 text-[11px] text-[#a1a1aa]">
                                    {ch.artist}
                                    {ch.chartLabel ? ` · ${ch.chartLabel}` : ''}
                                  </div>
                                </div>
                                <div className="shrink-0 text-right tabular-nums">
                                  {ch.metric && (
                                    <div className="text-[11px] font-semibold text-[#e4e4e7]">
                                      {ch.metric}
                                    </div>
                                  )}
                                  {ch.movement && (
                                    <div
                                      className={`text-[10px] font-bold ${
                                        ch.movement.startsWith('▲') ||
                                        ch.movement === 'NEW'
                                          ? 'text-[#10b981]'
                                          : ch.movement.startsWith('▼')
                                            ? 'text-[#f43f5e]'
                                            : 'text-[#71717a]'
                                      }`}
                                    >
                                      {ch.movement}
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                        </div>
                        <ShowMoreBar
                          total={filteredCharts.length}
                          visibleCount={chartsVisible}
                          step={10}
                          initialLimit={10}
                          noun="thứ hạng BXH"
                          onChangeCount={setChartsVisible}
                        />
                      </>
                    ) : (
                      <div className="px-3.5 py-5 text-xs text-[#71717a]">
                        Chưa có dữ liệu Billboard / MelOn / BXH khu vực cho bộ lọc này. Phát hành nhạc trong truyện hoặc cập nhật bảng xếp hạng để đồng bộ tự động.
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    {/* Region Filter Sub-Tabs + Search */}
                    <div className="space-y-2 border-b border-[#27272a] px-3.5 py-2.5">
                      <div className="flex flex-wrap gap-1.5">
                        {SHOWBIZ_STAR_REGION_TABS.map((rt) => {
                          const active = starRegionFilter === rt.id;
                          return (
                            <button
                              key={rt.id}
                              type="button"
                              onClick={() => {
                                setStarRegionFilter(rt.id);
                                setStarsVisible(10);
                              }}
                              className={`inline-flex min-h-[32px] items-center gap-1 border px-2.5 text-[11px] font-semibold transition-colors ${
                                active
                                  ? 'border-[#d4af37] bg-[#1a1712] text-[#f3d98b]'
                                  : 'border-[#27272a] bg-[#0b0b0e] text-[#a1a1aa] hover:text-white'
                              }`}
                            >
                              <span>{rt.label}</span>
                              <span className="text-[10px] tabular-nums opacity-75">
                                {starRegionCounts[rt.id] || 0}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      <div className="relative">
                        <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#71717a]" />
                        <input
                          type="text"
                          value={starSearch}
                          onChange={(e) => {
                            setStarSearch(e.target.value);
                            setStarsVisible(10);
                          }}
                          placeholder="Tìm nghệ sĩ nổi tiếng, nhóm nhạc, hãng đĩa..."
                          className="min-h-[36px] w-full border border-[#27272a] bg-[#0b0b0e] pr-3 pl-8 text-xs text-[#f4f4f5] placeholder:text-[#52525b] focus:border-[#d4af37] focus:outline-none"
                        />
                      </div>
                    </div>

                    {filteredStars.length > 0 ? (
                      <>
                        <div className="divide-y divide-[#27272a]">
                          {filteredStars
                            .slice(0, starsVisible)
                            .map((st, idx) => (
                              <div
                                key={st.id || `${st.name}-${idx}`}
                                className="p-3"
                              >
                                <div className="flex flex-wrap items-baseline justify-between gap-2">
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-baseline gap-2">
                                      <h4 className="text-xs font-bold text-[#f4f4f5] sm:text-sm">
                                        {st.name}
                                      </h4>
                                      <span className="text-[10px] font-semibold text-[#d4af37] uppercase">
                                        {st.countryLabel ||
                                          REGION_DISPLAY_LABEL[st.region]}
                                      </span>
                                    </div>
                                    <div className="mt-0.5 text-[11px] text-[#a1a1aa]">
                                      {[st.role, st.groupOrAffil, st.handle]
                                        .filter(Boolean)
                                        .join(' · ')}
                                    </div>
                                  </div>
                                  {st.followersLabel && (
                                    <span className="shrink-0 text-xs font-bold text-[#f4f4f5] tabular-nums">
                                      {st.followersLabel}
                                    </span>
                                  )}
                                </div>
                                {st.note && (
                                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#71717a]">
                                    {st.note}
                                  </p>
                                )}
                              </div>
                            ))}
                        </div>
                        <ShowMoreBar
                          total={filteredStars.length}
                          visibleCount={starsVisible}
                          step={10}
                          initialLimit={10}
                          noun="nghệ sĩ"
                          onChangeCount={setStarsVisible}
                        />
                      </>
                    ) : (
                      <div className="px-3.5 py-5 text-xs text-[#71717a]">
                        Không tìm thấy nghệ sĩ nào khớp bộ lọc khu vực hiện tại.
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* TAB 5: FAN / FANDOM */}
            {activeTab === 'fan' && (
              <div className="space-y-4">
                <section className="border border-[#27272a] bg-[#141419] p-3.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Megaphone className="h-4 w-4 text-[#f43f5e]" />
                      <div>
                        <div className="text-[10px] font-bold tracking-[0.16em] text-[#a1a1aa] uppercase">
                          Cộng Đồng Fan / Fandom
                        </div>
                        <h3 className="font-['Cinzel','Playfair_Display',Georgia,serif] text-base font-bold text-[#f4f4f5] uppercase">
                          {dossier.fandom.fandomName}
                        </h3>
                      </div>
                    </div>
                    <div className="text-right tabular-nums">
                      <div className="text-sm font-bold text-[#d4af37]">
                        {dossier.fandom.totalFansLabel}
                      </div>
                      <div className="text-[10.5px] text-[#a1a1aa]">
                        {dossier.fandom.loyaltyLabel}
                      </div>
                    </div>
                  </div>

                  {/* Loyalty / Support Progress Bar */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-[#d4d4d8]">
                        Mức độ gắn kết &amp; ủng hộ
                      </span>
                      <span className="font-bold text-[#f43f5e] tabular-nums">
                        {dossier.fandom.loyaltyScore ?? 75}/100
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full bg-[#27272a]">
                      <div
                        className="h-full bg-[#f43f5e]"
                        style={{
                          width: `${Math.max(4, Math.min(100, dossier.fandom.loyaltyScore ?? 75))}%`,
                        }}
                      />
                    </div>
                  </div>

                  {dossier.fandom.vibeNote && (
                    <p className="mt-2.5 border-t border-[#27272a] pt-2.5 text-xs leading-relaxed text-[#a1a1aa]">
                      {dossier.fandom.vibeNote}
                    </p>
                  )}

                  {/* Fan Breakdown per Platform */}
                  {dossier.fandom.platforms.length > 0 && (
                    <div className="mt-3 grid grid-cols-2 gap-px border border-[#27272a] bg-[#27272a] sm:grid-cols-3">
                      {dossier.fandom.platforms.map((pf, idx) => (
                        <div
                          key={`${pf.platform}-${idx}`}
                          className="bg-[#0b0b0e] p-2.5"
                        >
                          <div className="text-[10px] font-semibold tracking-wider text-[#a1a1aa] uppercase">
                            {pf.platform}
                          </div>
                          <div className="mt-0.5 flex items-baseline gap-1.5 tabular-nums">
                            <span className="text-xs font-bold text-[#f4f4f5] sm:text-sm">
                              {pf.countLabel}
                            </span>
                            {pf.deltaLabel && (
                              <span className="text-[10.5px] font-semibold text-[#10b981]">
                                {pf.deltaLabel}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Fan Campaigns & Events */}
                <section className="border border-[#27272a] bg-[#141419]">
                  <div className="flex items-center justify-between border-b border-[#27272a] px-3.5 py-2.5">
                    <h3 className="text-[11px] font-bold tracking-[0.16em] text-[#f4f4f5] uppercase">
                      Chiến Dịch &amp; Sự Kiện Fan Nổi Bật
                    </h3>
                    <span className="text-xs font-bold text-[#d4af37] tabular-nums">
                      {dossier.fandom.campaigns.length}
                    </span>
                  </div>
                  {dossier.fandom.campaigns.length > 0 ? (
                    <>
                      <div className="divide-y divide-[#27272a]">
                        {dossier.fandom.campaigns
                          .slice(0, fanCampaignsVisible)
                          .map((cp, idx) => (
                            <div key={`${cp.title}-${idx}`} className="p-3.5">
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <h4 className="text-xs font-bold text-[#f4f4f5] sm:text-sm">
                                  {cp.title}
                                </h4>
                                <span className="text-[10.5px] font-semibold text-[#d4af37]">
                                  {[cp.scale, cp.status]
                                    .filter(Boolean)
                                    .join(' · ')}
                                </span>
                              </div>
                              {cp.note && (
                                <p className="mt-1 text-[11.5px] leading-relaxed text-[#a1a1aa]">
                                  {cp.note}
                                </p>
                              )}
                            </div>
                          ))}
                      </div>
                      <ShowMoreBar
                        total={dossier.fandom.campaigns.length}
                        visibleCount={fanCampaignsVisible}
                        step={6}
                        initialLimit={6}
                        noun="chiến dịch fan"
                        onChangeCount={setFanCampaignsVisible}
                      />
                    </>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-4">
                      <p className="text-xs text-[#71717a]">
                        Chưa có chiến dịch tiếp ứng, fansign hay dự án cộng đồng fan nào được ghi nhận.
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          handleQuickAction(
                            'Mở livestream hoặc sự kiện giao lưu trực tiếp để cảm ơn cộng đồng Fan và công bố hoạt động mới.',
                          )
                        }
                        className="border border-[#f43f5e]/60 bg-[#241016] px-3 py-1.5 text-[11px] font-semibold text-[#fda4af] hover:border-[#f43f5e]"
                      >
                        Giao lưu với Fan
                      </button>
                    </div>
                  )}
                </section>

                {/* Fanpages & Prominent Fan Contacts */}
                {dossier.fandom.fanContacts.length > 0 && (
                  <section className="border border-[#27272a] bg-[#141419]">
                    <div className="flex items-center justify-between border-b border-[#27272a] px-3.5 py-2.5">
                      <h3 className="text-[11px] font-bold tracking-[0.16em] text-[#f4f4f5] uppercase">
                        Trạm Fan / Fanpage Nổi Bật
                      </h3>
                      <span className="text-xs font-bold text-[#d4af37] tabular-nums">
                        {dossier.fandom.fanContacts.length}
                      </span>
                    </div>
                    <div className="divide-y divide-[#27272a]">
                      {dossier.fandom.fanContacts.slice(0, 8).map((fc, idx) => (
                        <div key={`${fc.name}-${idx}`} className="p-3">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <div className="text-xs font-bold text-[#f4f4f5]">
                              {fc.name}{' '}
                              {fc.handle && (
                                <span className="font-normal text-[#71717a]">
                                  {fc.handle}
                                </span>
                              )}
                            </div>
                            {fc.followersLabel && (
                              <span className="text-[11px] font-semibold text-[#d4af37] tabular-nums">
                                {fc.followersLabel}
                              </span>
                            )}
                          </div>
                          {fc.note && (
                            <p className="mt-1 text-[11px] text-[#a1a1aa]">
                              {fc.note}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}

            {/* TAB 6: BẠN BÈ (Pure friends, colleagues, acquaintances — NEVER polluted by BXH/celebrity directory!) */}
            {activeTab === 'friends' && (
              <section className="border border-[#27272a] bg-[#141419]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#27272a] px-3.5 py-2.5">
                  <div className="flex items-center gap-2">
                    <Users className="h-3.5 w-3.5 text-[#d4af37]" />
                    <h3 className="text-[11px] font-bold tracking-[0.16em] text-[#f4f4f5] uppercase">
                      Bạn Bè &amp; Đồng Nghiệp Thân Quen
                    </h3>
                  </div>
                  <span className="text-xs font-bold text-[#d4af37] tabular-nums">
                    {dossier.friends.length}
                  </span>
                </div>

                {dossier.friends.length > 6 && (
                  <div className="border-b border-[#27272a] px-3.5 py-2">
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#71717a]" />
                      <input
                        type="text"
                        value={friendsSearch}
                        onChange={(e) => {
                          setFriendsSearch(e.target.value);
                          setFriendsVisible(8);
                        }}
                        placeholder="Tìm tên bạn bè, đồng nghiệp, quản lý..."
                        className="min-h-[34px] w-full border border-[#27272a] bg-[#0b0b0e] pr-3 pl-8 text-xs text-[#f4f4f5] placeholder:text-[#52525b] focus:border-[#d4af37] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {filteredFriends.length > 0 ? (
                  <>
                    <div className="divide-y divide-[#27272a]">
                      {filteredFriends
                        .slice(0, friendsVisible)
                        .map((rel, idx) => {
                          const hasAff = typeof rel.affinity === 'number';
                          const affMeta = hasAff
                            ? getMvuAffinityMeta(rel.affinity!)
                            : null;
                          return (
                            <div key={`${rel.name}-${idx}`} className="p-3.5">
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-baseline gap-2">
                                    <h4 className="text-sm font-bold text-[#f4f4f5]">
                                      {rel.name}
                                    </h4>
                                    {rel.kind && (
                                      <span className="text-[10.5px] font-semibold tracking-wider text-[#d4af37] uppercase">
                                        {rel.kind}
                                      </span>
                                    )}
                                  </div>
                                  <div className="mt-0.5 text-[11px] text-[#a1a1aa]">
                                    {[rel.faction, rel.realm, rel.location]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </div>
                                </div>

                                <div className="text-right tabular-nums">
                                  <div className="text-xs font-bold text-[#f4f4f5]">
                                    {rel.attitude ||
                                      affMeta?.label ||
                                      'Bạn bè'}
                                  </div>
                                  {hasAff && (
                                    <div
                                      className={`text-[10.5px] font-semibold ${
                                        rel.affinity! >= 50
                                          ? 'text-[#f43f5e]'
                                          : rel.affinity! >= 0
                                            ? 'text-[#d4af37]'
                                            : 'text-[#a1a1aa]'
                                      }`}
                                    >
                                      Quan hệ {rel.affinity! > 0 ? '+' : ''}
                                      {rel.affinity}
                                    </div>
                                  )}
                                </div>
                              </div>

                              {rel.statusNote && (
                                <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#a1a1aa]">
                                  {rel.statusNote}
                                </p>
                              )}
                            </div>
                          );
                        })}
                    </div>
                    <ShowMoreBar
                      total={filteredFriends.length}
                      visibleCount={friendsVisible}
                      step={8}
                      initialLimit={8}
                      noun="bạn bè"
                      onChangeCount={setFriendsVisible}
                    />
                  </>
                ) : (
                  <div className="px-3.5 py-5 text-xs text-[#71717a]">
                    Chưa có bạn bè, đồng nghiệp, quản lý hay người quen thực tế nào được ghi nhận. (Danh sách nghệ sĩ nổi tiếng các khu vực và BXH đã được tách riêng sang tab BXH &amp; Sao.)
                  </div>
                )}
              </section>
            )}

            {/* TAB 7: GIA ĐÌNH */}
            {activeTab === 'family' && (
              <div className="space-y-4">
                <section className="border border-[#27272a] bg-[#141419] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Heart className="h-4 w-4 text-[#f43f5e]" />
                      <span className="text-[11px] font-bold tracking-[0.16em] text-[#a1a1aa] uppercase">
                        Tình Trạng Hôn Nhân
                      </span>
                    </div>
                    <span className="font-['Cinzel','Playfair_Display',Georgia,serif] text-sm font-bold text-[#f4f4f5]">
                      {dossier.family.maritalStatus || 'Độc thân'}
                    </span>
                  </div>
                </section>

                <section className="border border-[#27272a] bg-[#141419]">
                  <div className="flex items-center justify-between border-b border-[#27272a] px-3.5 py-2.5">
                    <h3 className="text-[11px] font-bold tracking-[0.16em] text-[#f4f4f5] uppercase">
                      Bạn Đời (Vợ / Chồng)
                    </h3>
                  </div>

                  {dossier.family.spouse ? (
                    <div className="space-y-2.5 p-3.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-bold text-[#f4f4f5]">
                            {dossier.family.spouse.name}
                          </h4>
                          {dossier.family.spouse.profession && (
                            <div className="mt-0.5 text-xs text-[#d4af37]">
                              {dossier.family.spouse.profession}
                            </div>
                          )}
                        </div>
                        {typeof dossier.family.spouse.closeness === 'number' && (
                          <span className="text-xs font-bold text-[#f43f5e] tabular-nums">
                            Gắn kết {dossier.family.spouse.closeness}/100
                          </span>
                        )}
                      </div>
                      {typeof dossier.family.spouse.closeness === 'number' && (
                        <div className="h-1.5 w-full bg-[#27272a]">
                          <div
                            className="h-full bg-[#f43f5e]"
                            style={{
                              width: `${Math.max(0, Math.min(100, dossier.family.spouse.closeness))}%`,
                            }}
                          />
                        </div>
                      )}
                      {dossier.family.spouse.statusNote && (
                        <p className="text-xs leading-relaxed text-[#a1a1aa]">
                          {dossier.family.spouse.statusNote}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="px-3.5 py-4 text-xs text-[#71717a]">
                      Hiện chưa có thông tin bạn đời (Vợ / Chồng) trong hồ sơ.
                    </div>
                  )}
                </section>

                <section className="border border-[#27272a] bg-[#141419]">
                  <div className="flex items-center justify-between border-b border-[#27272a] px-3.5 py-2.5">
                    <h3 className="text-[11px] font-bold tracking-[0.16em] text-[#f4f4f5] uppercase">
                      Con Cái
                    </h3>
                    <span className="text-xs font-bold text-[#d4af37] tabular-nums">
                      {dossier.family.children?.length || 0}
                    </span>
                  </div>
                  {(dossier.family.children?.length || 0) > 0 ? (
                    <div className="divide-y divide-[#27272a]">
                      {dossier.family.children!.map((child, idx) => (
                        <div key={`${child.name}-${idx}`} className="p-3.5">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h4 className="text-xs font-bold text-[#f4f4f5] sm:text-sm">
                              {child.name}
                            </h4>
                            <span className="text-[11px] text-[#a1a1aa]">
                              {[child.gender, child.age]
                                .filter(Boolean)
                                .join(' · ')}
                            </span>
                          </div>
                          {child.talent && (
                            <div className="mt-1 text-[11px] font-medium text-[#d4af37]">
                              Năng khiếu: {child.talent}
                            </div>
                          )}
                          {child.note && (
                            <p className="mt-1 text-[11px] text-[#a1a1aa]">
                              {child.note}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="px-3.5 py-4 text-xs text-[#71717a]">
                      Chưa có con cái được ghi nhận.
                    </div>
                  )}
                </section>

                <section className="border border-[#27272a] bg-[#141419]">
                  <div className="flex items-center justify-between border-b border-[#27272a] px-3.5 py-2.5">
                    <h3 className="text-[11px] font-bold tracking-[0.16em] text-[#f4f4f5] uppercase">
                      Người Thân &amp; Gia Tộc
                    </h3>
                    <span className="text-xs font-bold text-[#d4af37] tabular-nums">
                      {dossier.family.relatives?.length || 0}
                    </span>
                  </div>
                  {(dossier.family.relatives?.length || 0) > 0 ? (
                    <div className="divide-y divide-[#27272a]">
                      {dossier.family.relatives!.map((rel, idx) => (
                        <div key={`${rel.name}-${idx}`} className="p-3.5">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h4 className="text-xs font-bold text-[#f4f4f5]">
                              {rel.name}
                            </h4>
                            <span className="text-[11px] font-semibold text-[#d4af37]">
                              {rel.relation}
                            </span>
                          </div>
                          {rel.profession && (
                            <div className="mt-0.5 text-[11px] text-[#a1a1aa]">
                              {rel.profession}
                            </div>
                          )}
                          {rel.note && (
                            <p className="mt-1 text-[11px] text-[#71717a]">
                              {rel.note}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="px-3.5 py-4 text-xs text-[#71717a]">
                      Chưa ghi nhận thông tin người thân / gia tộc.
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* TAB 8: TÀI SẢN (Sub-tabbed by category + progressive pagination to keep DOM tiny) */}
            {activeTab === 'assets' && (
              <section className="border border-[#27272a] bg-[#141419]">
                <div className="border-b border-[#27272a] bg-[#101015] px-3.5 py-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setAssetCategoryTab('all');
                        setAssetsVisible(8);
                      }}
                      className={`inline-flex min-h-[34px] items-center gap-1 border px-2.5 text-[11px] font-semibold ${
                        assetCategoryTab === 'all'
                          ? 'border-[#d4af37] bg-[#1a1712] text-[#f3d98b]'
                          : 'border-[#27272a] bg-[#0b0b0e] text-[#a1a1aa]'
                      }`}
                    >
                      <span>Tất cả</span>
                      <span className="text-[10px] tabular-nums opacity-75">
                        {assetCounts.all}
                      </span>
                    </button>
                    {ASSET_CATEGORY_ORDER.map((cat) => {
                      const meta = ASSET_CATEGORY_META[cat];
                      const active = assetCategoryTab === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            setAssetCategoryTab(cat);
                            setAssetsVisible(8);
                          }}
                          className={`inline-flex min-h-[34px] items-center gap-1 border px-2.5 text-[11px] font-semibold ${
                            active
                              ? 'border-[#d4af37] bg-[#1a1712] text-[#f3d98b]'
                              : 'border-[#27272a] bg-[#0b0b0e] text-[#a1a1aa]'
                          }`}
                        >
                          <span>{meta.shortLabel}</span>
                          <span className="text-[10px] tabular-nums opacity-75">
                            {assetCounts[cat]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {filteredAssets.length > 0 ? (
                  <>
                    <div className="divide-y divide-[#27272a]">
                      {filteredAssets.slice(0, assetsVisible).map((as, idx) => {
                        const catMeta = ASSET_CATEGORY_META[as.category];
                        return (
                          <div
                            key={`${as.category}-${as.name}-${idx}`}
                            className="flex items-start justify-between gap-3 p-3.5"
                          >
                            <div className="min-w-0">
                              <div className="text-[10px] font-semibold tracking-wider text-[#d4af37] uppercase">
                                {catMeta.shortLabel}
                              </div>
                              <h4 className="mt-0.5 text-xs font-bold text-[#f4f4f5] sm:text-sm">
                                {as.name}
                              </h4>
                              {as.location && (
                                <div className="mt-0.5 text-[11px] text-[#a1a1aa]">
                                  {as.location}
                                </div>
                              )}
                              {as.note && (
                                <p className="mt-1 text-[11px] leading-relaxed text-[#71717a]">
                                  {as.note}
                                </p>
                              )}
                            </div>
                            {as.valuation && (
                              <span className="shrink-0 text-xs font-bold text-[#d4af37] tabular-nums">
                                {as.valuation}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    <ShowMoreBar
                      total={filteredAssets.length}
                      visibleCount={assetsVisible}
                      step={8}
                      initialLimit={8}
                      noun="tài sản"
                      onChangeCount={setAssetsVisible}
                    />
                  </>
                ) : (
                  <div className="px-3.5 py-5 text-xs text-[#71717a]">
                    Chưa ghi nhận tài sản thuộc nhóm này.
                  </div>
                )}
              </section>
            )}

            {/* TAB 9: HOT SEARCH */}
            {activeTab === 'hot_search' && (
              <section className="border border-[#27272a] bg-[#141419]">
                <div className="flex items-center justify-between border-b border-[#27272a] px-3.5 py-2.5">
                  <div className="flex items-center gap-2">
                    <Flame className="h-3.5 w-3.5 text-[#f43f5e]" />
                    <h3 className="text-[11px] font-bold tracking-[0.16em] text-[#f4f4f5] uppercase">
                      Hot Search &amp; Dư Luận Mạng Xã Hội
                    </h3>
                  </div>
                  <span className="text-[10.5px] text-[#71717a] tabular-nums">
                    TOP {dossier.hotSearch.length}
                  </span>
                </div>

                {dossier.hotSearch.length > 0 ? (
                  <>
                    <div className="divide-y divide-[#27272a]">
                      {dossier.hotSearch
                        .slice(0, hotSearchVisible)
                        .map((hs, idx) => {
                          const rankNum = hs.rank || idx + 1;
                          const isHot =
                            rankNum <= 3 ||
                            /bạo|hot|viral|nóng/i.test(hs.tag || '');
                          return (
                            <article
                              key={`${hs.keyword}-${idx}`}
                              className="flex items-start gap-3 p-3.5"
                            >
                              <div
                                className={`w-6 shrink-0 pt-0.5 text-center font-['Cinzel','Playfair_Display',Georgia,serif] text-sm font-bold tabular-nums ${
                                  rankNum === 1
                                    ? 'text-[#f43f5e]'
                                    : rankNum <= 3
                                      ? 'text-[#d4af37]'
                                      : 'text-[#71717a]'
                                }`}
                              >
                                {String(rankNum).padStart(2, '0')}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-baseline justify-between gap-2">
                                  <h4 className="text-xs font-bold text-[#f4f4f5] sm:text-sm">
                                    {hs.keyword}
                                  </h4>
                                  <div className="flex items-center gap-2 text-[10.5px] tabular-nums">
                                    {hs.heatLabel && (
                                      <span className="text-[#a1a1aa]">
                                        {hs.heatLabel}
                                      </span>
                                    )}
                                    {hs.tag && (
                                      <span
                                        className={`font-bold tracking-wider uppercase ${
                                          isHot
                                            ? 'text-[#f43f5e]'
                                            : 'text-[#d4af37]'
                                        }`}
                                      >
                                        {hs.tag}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#a1a1aa]">
                                  {hs.reaction}
                                </p>
                              </div>
                            </article>
                          );
                        })}
                    </div>
                    <ShowMoreBar
                      total={dossier.hotSearch.length}
                      visibleCount={hotSearchVisible}
                      step={6}
                      initialLimit={6}
                      noun="chủ đề Hot Search"
                      onChangeCount={setHotSearchVisible}
                    />
                  </>
                ) : (
                  <div className="px-3.5 py-5 text-xs text-[#71717a]">
                    Hiện chưa có từ khóa Hot Search hay làn sóng dư luận nổi bật nào trong lượt này.
                  </div>
                )}
              </section>
            )}
          </div>
        </div>

        {/* Crisp Footer Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#27272a] bg-[#101014] px-4 py-2 text-[10.5px] text-[#71717a]">
          <span className="inline-flex items-center gap-1.5 truncate">
            <Award className="h-3.5 w-3.5 shrink-0 text-[#d4af37]" />
            <span>Đồng bộ 1 chiều từ chính văn · Lưu bền vững theo Save</span>
          </span>
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() =>
                handleQuickAction(
                  '(cập nhật MVU theo chính văn: rà soát CHỈ diễn biến và sự thật có thật trong chính văn hiện tại để cập nhật <mvu_state>, bao gồm địa điểm hiện đại khớp bối cảnh (VD: "Los Angeles, USA" nếu chưa đổi nơi khác), tài chính ($), dự án và đầy đủ mọi nhân vật trong nhóm đã tương tác trực tiếp vào Bạn Bè (relations) kèm điểm/mức độ và mô tả tóm tắt ngắn gọn. Trường nào chưa có trong chính văn thì giữ nguyên hoặc để ""; tuyệt đối KHÔNG đưa nhân vật chỉ ở [Sổ tuyến ẩn], nhắc tên gián tiếp, hay tự bịa chi tiết từ thể loại cổ trang/khác.)',
                )
              }
              title="Chèn lệnh cập nhật MVU theo chính văn vào khung nhập"
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#e4e4e7] hover:text-[#d4af37]"
            >
              <span>Cập nhật MVU theo chính văn</span>
            </button>
            <button
              type="button"
              onClick={() =>
                handleQuickAction(
                  'Kiểm tra lại lịch trình, phản hồi truyền thông và bước đi tiếp theo cho sự nghiệp.',
                )
              }
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#d4af37] hover:text-[#f3d98b]"
            >
              <Sparkles className="h-3 w-3" />
              <span>Lên lịch trình</span>
            </button>
          </div>
        </div>
      </div>

      {/* Lookbook Design Detail Overlay (Flat, Zero Blur) */}
      {selectedLookbook && (
        <div
          className="fixed inset-0 z-[105] flex items-center justify-center bg-black/85 p-4"
          onClick={() => setSelectedLookbook(null)}
        >
          <div
            className="w-full max-w-md border border-[#d4af37]/70 bg-[#0b0b0e] text-[#f4f4f5]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#27272a] bg-[#141419] px-4 py-3">
              <div className="min-w-0">
                <div className="text-[10px] font-bold tracking-[0.16em] text-[#d4af37] uppercase">
                  {selectedLookbook.category || 'LOOKBOOK SPEC'}
                </div>
                <h4 className="truncate font-['Cinzel','Playfair_Display',Georgia,serif] text-sm font-bold text-[#f4f4f5] uppercase">
                  {selectedLookbook.name}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLookbook(null)}
                aria-label="Đóng chi tiết thiết kế"
                className="flex h-8 w-8 items-center justify-center border border-[#27272a] text-[#a1a1aa] hover:border-[#d4af37] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[75dvh] space-y-3 overflow-y-auto p-4">
              {(() => {
                const detailSrc = resolveLookbookImageSrc(
                  selectedLookbook.imageRef,
                  turns,
                );
                return detailSrc ? (
                  <div className="overflow-hidden border border-[#27272a] bg-[#141419]">
                    <ResolvedAvatarImage
                      src={detailSrc}
                      alt={selectedLookbook.name}
                      keyHint={`lb-detail-${selectedLookbook.name}`}
                      className="max-h-64 w-full bg-[#0b0b0e] object-contain"
                    />
                  </div>
                ) : null;
              })()}

              <div className="grid grid-cols-2 gap-2 border border-[#27272a] bg-[#141419] p-3 text-xs">
                <div>
                  <div className="text-[9.5px] font-semibold tracking-wider text-[#71717a] uppercase">
                    Trạng thái
                  </div>
                  <div className="mt-0.5 font-semibold text-[#d4af37]">
                    {selectedLookbook.status || 'Mẫu thiết kế'}
                  </div>
                </div>
                <div>
                  <div className="text-[9.5px] font-semibold tracking-wider text-[#71717a] uppercase">
                    Giá bán / Bộ sưu tập
                  </div>
                  <div className="mt-0.5 font-semibold text-[#f4f4f5] tabular-nums">
                    {selectedLookbook.price ||
                      selectedLookbook.collection ||
                      'Chưa định giá'}
                  </div>
                </div>
                {selectedLookbook.colorway && (
                  <div className="col-span-2 border-t border-[#27272a] pt-2">
                    <div className="text-[9.5px] font-semibold tracking-wider text-[#71717a] uppercase">
                      Phối màu (Colorway)
                    </div>
                    <div className="mt-0.5 text-[#e4e4e7]">
                      {selectedLookbook.colorway}
                    </div>
                  </div>
                )}
                {selectedLookbook.materials && (
                  <div className="col-span-2 border-t border-[#27272a] pt-2">
                    <div className="text-[9.5px] font-semibold tracking-wider text-[#71717a] uppercase">
                      Chất liệu &amp; Cấu trúc
                    </div>
                    <div className="mt-0.5 text-[#d4d4d8]">
                      {selectedLookbook.materials}
                    </div>
                  </div>
                )}
              </div>

              <div className="border border-[#27272a] bg-[#141419] p-3">
                <div className="text-[9.5px] font-semibold tracking-[0.14em] text-[#71717a] uppercase">
                  Mô Tả Thiết Kế
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#d4d4d8]">
                  {selectedLookbook.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Portrait Picker Modal */}
      <MvuPortraitPickerModal
        open={portraitPickerOpen}
        variant="showbiz_magazine"
        mcName={dossier.stageName}
        currentPortrait={effectivePortrait}
        lobbyAvatarData={showbizPhone?.customMcAvatarData || mcAvatarData}
        sessionGallery={sessionGallery}
        onClose={() => setPortraitPickerOpen(false)}
        onSelectPortrait={handleSelectPortrait}
      />
    </div>
  );
}
