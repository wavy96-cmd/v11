import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Briefcase,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  Crown,
  Globe2,
  Image as ImageIcon,
  Link2,
  Plus,
  Search,
  Shirt,
  ShoppingBag,
  Sparkles,
  Store,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  ArkState,
  ShowbizBankAccountMode,
  ShowbizEconomyState,
  ShowbizPhonePost,
  ShowbizPhoneState,
  ShowbizPublishedShopProduct,
  ShowbizWardrobeItem,
  ShowbizWardrobeSlot,
} from '../types/ark';
import {
  FASHION_HOUSE_GROUP_LABELS,
  WARDROBE_SLOT_LABELS,
  WARDROBE_SLOT_MAX_EQUIPPED,
  WARDROBE_SLOT_ORDER,
  addCustomWardrobeItem,
  buildWardrobeOutfitStoryPrompt,
  buyFashionShopItem,
  claimPublishedProductToWardrobe,
  findMatchingEnrichedHouse,
  getEnrichedFashionHouses,
  removeWardrobeItem,
  toggleEquipWardrobeItem,
  updateWardrobeItemImage,
  type EnrichedFashionHouse,
  type FashionHouseGroupId,
  type FashionShopCatalogItem,
} from '../utils/showbizWardrobeShop';
import { formatUsd } from '../utils/showbizEconomy';
import { compressMusicCoverBundle } from '../utils/showbizMediaEngine';
import {
  computeFlagshipOperationsSummary,
  formatUsdCompactSimple,
} from '../utils/showbizFlagshipEngine';
import { ShowbizFlagshipBranchesPanel } from './ShowbizFlagshipBranchesPanel';

interface ShowbizWardrobeAndShopViewProps {
  state: ArkState;
  phone: ShowbizPhoneState;
  economy: ShowbizEconomyState;
  mcName: string;
  accountMode: ShowbizBankAccountMode;
  onChangeAccountMode?: (mode: ShowbizBankAccountMode) => void;
  initialSection?: 'wardrobe' | 'shop' | 'branches';
  initialSelectedHouseId?: string | null;
  autoOpenOwnFlagship?: boolean;
  onClearInitialHouseId?: () => void;
  onOpenVenturesStudio?: () => void;
  onUpdateEconomy: (updater: (prev: ShowbizEconomyState) => ShowbizEconomyState) => void;
  onOpenLightbox?: (imageUrl: string) => void;
  onBridgeToStory: (storyPrompt: string) => void;
  onPublishShowcasePost?: (post: ShowbizPhonePost) => Promise<void> | void;
  onShowBanner?: (text: string, type?: 'info' | 'err') => void;
}

const HOUSE_GROUP_ORDER: FashionHouseGroupId[] = [
  'couture_luxury',
  'street_avantgarde',
  'footwear_eyewear',
  'jewelry_watches',
];

function normalizeSearchText(raw: string): string {
  return String(raw || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/\s+/g, ' ')
    .trim();
}

export const ShowbizWardrobeAndShopView: React.FC<ShowbizWardrobeAndShopViewProps> = React.memo(
  ({
    state,
    phone,
    economy,
    mcName,
    accountMode,
    onChangeAccountMode,
    initialSection,
    initialSelectedHouseId,
    autoOpenOwnFlagship = false,
    onClearInitialHouseId,
    onOpenVenturesStudio,
    onUpdateEconomy,
    onOpenLightbox,
    onBridgeToStory,
    onPublishShowcasePost,
    onShowBanner,
  }) => {
    // Enriched Houses (Main's Flagship Maison + 36 real-world houses + any linked custom house)
    const allHouses = useMemo(() => getEnrichedFashionHouses(economy), [economy]);
    const flagshipOpsSummary = useMemo(
      () => computeFlagshipOperationsSummary(economy),
      [economy],
    );
    const defaultOwnFlagshipId = useMemo(
      () => allHouses.find((h) => h.isMcOwnHouse)?.id || null,
      [allHouses],
    );

    const [activeSection, setActiveSection] = useState<'wardrobe' | 'shop' | 'branches'>(
      initialSection || (initialSelectedHouseId || autoOpenOwnFlagship ? 'shop' : 'wardrobe'),
    );
    const [wardrobeSlotFilter, setWardrobeSlotFilter] = useState<'all' | ShowbizWardrobeSlot>('all');
    const [showCustomForm, setShowCustomForm] = useState(false);

    // Custom Wardrobe Item form states
    const [customName, setCustomName] = useState('');
    const [customBrand, setCustomBrand] = useState(economy.companyName || `${mcName} Atelier`);
    const [customSlot, setCustomSlot] = useState<ShowbizWardrobeSlot>('clothing');
    const [customMaterial, setCustomMaterial] = useState('');
    const [customColor, setCustomColor] = useState('');
    const [customPrice, setCustomPrice] = useState(0);
    const [customImageUrl, setCustomImageUrl] = useState('');
    const [customAutoEquip, setCustomAutoEquip] = useState(true);
    const customFileInputRef = useRef<HTMLInputElement | null>(null);

    // Per-item custom image editor drawer
    const [editingImageItemId, setEditingImageItemId] = useState<string | null>(null);
    const [imageUrlDraft, setImageUrlDraft] = useState('');
    const itemFileInputRef = useRef<HTMLInputElement | null>(null);
    const pendingItemUploadIdRef = useRef<string | null>(null);

    // Shop Flagship & 36+ Houses states — COLLAPSED BY DEFAULT!
    const [shopQuery, setShopQuery] = useState('');
    const [selectedHouseId, setSelectedHouseId] = useState<string | null>(
      initialSelectedHouseId || (autoOpenOwnFlagship ? defaultOwnFlagshipId : null),
    );
    const [expandedGroups, setExpandedGroups] = useState<Record<FashionHouseGroupId, boolean>>({
      couture_luxury: false,
      street_avantgarde: false,
      footwear_eyewear: false,
      jewelry_watches: false,
    });
    const [houseSlotFilter, setHouseSlotFilter] = useState<'all' | ShowbizWardrobeSlot>('all');

    // React when parent requests jumping directly to a specific Fashion House / Flagship storefront
    useEffect(() => {
      if (initialSelectedHouseId) {
        setActiveSection('shop');
        setSelectedHouseId(initialSelectedHouseId);
        setHouseSlotFilter('all');
        setShopQuery('');
        onClearInitialHouseId?.();
      }
    }, [initialSelectedHouseId, onClearInitialHouseId]);

    const wardrobe = economy.wardrobe || [];
    const equippedItems = useMemo(() => wardrobe.filter((w) => w.equipped), [wardrobe]);
    const equippedBySlot = useMemo(() => {
      const map: Record<ShowbizWardrobeSlot, ShowbizWardrobeItem[]> = {
        clothing: [],
        footwear: [],
        eyewear: [],
        necklace: [],
        watch: [],
        jewelry: [],
        accessory: [],
      };
      for (const it of equippedItems) {
        map[it.slot].push(it);
      }
      return map;
    }, [equippedItems]);

    const filteredWardrobe = useMemo(() => {
      if (wardrobeSlotFilter === 'all') return wardrobe;
      return wardrobe.filter((w) => w.slot === wardrobeSlotFilter);
    }, [wardrobe, wardrobeSlotFilter]);

    const selectedHouse: EnrichedFashionHouse | null = useMemo(
      () => findMatchingEnrichedHouse(allHouses, selectedHouseId),
      [allHouses, selectedHouseId],
    );

    const housesWithPublished = useMemo(
      () => allHouses.filter((h) => h.isMcOwnHouse || h.publishedProducts.length > 0),
      [allHouses],
    );

    const realHousesByGroup = useMemo(() => {
      const grouped: Record<FashionHouseGroupId, EnrichedFashionHouse[]> = {
        couture_luxury: [],
        street_avantgarde: [],
        footwear_eyewear: [],
        jewelry_watches: [],
      };
      for (const h of allHouses) {
        if (h.isMcOwnHouse) continue;
        grouped[h.group].push(h);
      }
      return grouped;
    }, [allHouses]);

    // Search results across all 36+ houses & products (only active when user types!)
    const normalizedQuery = useMemo(() => normalizeSearchText(shopQuery), [shopQuery]);
    const searchResults = useMemo(() => {
      if (!normalizedQuery) return null;
      const matchedHouses: Array<{ house: EnrichedFashionHouse; matchedItemsCount: number }> = [];
      const matchedProducts: Array<{
        house: EnrichedFashionHouse;
        kind: 'published' | 'catalog';
        published?: ShowbizPublishedShopProduct;
        catalog?: FashionShopCatalogItem;
      }> = [];

      for (const h of allHouses) {
        const houseBlob = normalizeSearchText(
          `${h.name} ${(h.aliases || []).join(' ')} ${h.originCountry} ${h.specialty}`,
        );
        const houseDirectMatch = houseBlob.includes(normalizedQuery);
        let itemMatches = 0;

        for (const pub of h.publishedProducts) {
          const pBlob = normalizeSearchText(
            `${pub.name} ${pub.brandName} ${pub.ventureName} ${WARDROBE_SLOT_LABELS[pub.slot]} ${pub.categoryLabel} ${pub.material || ''} ${pub.colorPattern || ''} ${pub.styleVibe || ''}`,
          );
          if (pBlob.includes(normalizedQuery)) {
            itemMatches += 1;
            if (matchedProducts.length < 18) {
              matchedProducts.push({ house: h, kind: 'published', published: pub });
            }
          }
        }
        for (const cat of h.items) {
          const cBlob = normalizeSearchText(
            `${cat.name} ${cat.brandName} ${WARDROBE_SLOT_LABELS[cat.slot]} ${cat.categoryLabel} ${cat.material} ${cat.colorPattern} ${cat.styleVibe} ${cat.editionLabel}`,
          );
          if (cBlob.includes(normalizedQuery)) {
            itemMatches += 1;
            if (matchedProducts.length < 18) {
              matchedProducts.push({ house: h, kind: 'catalog', catalog: cat });
            }
          }
        }

        if (houseDirectMatch || itemMatches > 0) {
          matchedHouses.push({ house: h, matchedItemsCount: itemMatches });
        }
      }

      matchedHouses.sort((a, b) => {
        const aExact = normalizeSearchText(a.house.name).startsWith(normalizedQuery) ? 1 : 0;
        const bExact = normalizeSearchText(b.house.name).startsWith(normalizedQuery) ? 1 : 0;
        if (aExact !== bExact) return bExact - aExact;
        return (
          b.house.publishedProducts.length - a.house.publishedProducts.length ||
          b.matchedItemsCount - a.matchedItemsCount
        );
      });

      return { matchedHouses, matchedProducts };
    }, [allHouses, normalizedQuery]);

    // Harvest existing in-app images so user can pick from venture covers/items, music covers, posts, portraits
    const inAppImageLibrary = useMemo(() => {
      const seen = new Set<string>();
      const out: Array<{ url: string; label: string }> = [];
      const pushImg = (url?: string, label?: string) => {
        const clean = (url || '').trim();
        if (!clean || seen.has(clean)) return;
        seen.add(clean);
        out.push({ url: clean, label: (label || 'Ảnh trong app').slice(0, 36) });
      };
      for (const v of economy.ventures || []) {
        pushImg(v.coverImageData || v.coverThumbData, v.name);
        for (const it of v.items || []) {
          pushImg(it.imageData || it.thumbData, it.name);
        }
      }
      for (const rel of phone.musicReleases || []) {
        pushImg(rel.coverAvatarData || rel.coverThumbData, rel.title);
      }
      for (const post of phone.posts || []) {
        if (post.imageData) pushImg(post.imageData, post.authorName || 'Ảnh MXH');
      }
      for (const pt of state.portraitBank?.portraits || []) {
        const u = pt.imageData || pt.referenceImageData;
        if (u) pushImg(u, pt.name || 'Chân dung');
      }
      return out.slice(0, 24);
    }, [economy.ventures, phone.musicReleases, phone.posts, state.portraitBank?.portraits]);

    const ownedCatalogKeys = useMemo(() => {
      const set = new Set<string>();
      for (const w of wardrobe) {
        set.add(`${w.brandId}::${w.name.toLowerCase()}`);
        if (w.ventureItemId) set.add(`vitem::${w.ventureItemId}`);
      }
      return set;
    }, [wardrobe]);

    const activeBalanceUsd =
      accountMode === 'company' ? economy.companyBalanceUsd : economy.personalBalanceUsd;

    const handleBuyCatalogItem = (item: FashionShopCatalogItem, autoEquip: boolean) => {
      const res = buyFashionShopItem(economy, item, accountMode, { autoEquip });
      if (!res.ok) {
        onShowBanner?.(res.error, 'err');
        return;
      }
      onUpdateEconomy(() => res.nextEconomy);
      onShowBanner?.(
        autoEquip
          ? `Đã mua & mặc ngay ${item.brandName} — ${item.name} (-${formatUsd(item.priceUsd)}).`
          : `Đã mua ${item.brandName} — ${item.name} vào Tủ đồ (-${formatUsd(item.priceUsd)}).`,
        'info',
      );
    };

    const handleClaimPublishedProduct = (
      pub: ShowbizPublishedShopProduct,
      autoEquip: boolean,
    ) => {
      const res = claimPublishedProductToWardrobe(economy, pub, { autoEquip });
      onUpdateEconomy(() => res.nextEconomy);
      onShowBanner?.(
        res.alreadyOwned
          ? autoEquip
            ? `Đã mặc ngay mẫu "${pub.name}" từ Tủ đồ của bạn.`
            : `"${pub.name}" đã có sẵn trong Tủ đồ của bạn.`
          : autoEquip
            ? `Đã nhận bản Artist Sample "${pub.name}" (${pub.brandName}) và mặc ngay lên người Main.`
            : `Đã nhận bản Artist Sample "${pub.name}" (${pub.brandName}) vào Tủ đồ.`,
        'info',
      );
    };

    const handleToggleEquip = (item: ShowbizWardrobeItem) => {
      onUpdateEconomy((prev) => toggleEquipWardrobeItem(prev, item.id));
      onShowBanner?.(
        item.equipped
          ? `Đã tháo ${item.brandName} — ${item.name}.`
          : `Đã trang bị ${item.brandName} — ${item.name} (${WARDROBE_SLOT_LABELS[item.slot]}).`,
        'info',
      );
    };

    const handleRemoveWardrobe = (item: ShowbizWardrobeItem) => {
      onUpdateEconomy((prev) => removeWardrobeItem(prev, item.id));
      if (editingImageItemId === item.id) setEditingImageItemId(null);
      onShowBanner?.(`Đã gỡ "${item.name}" khỏi Tủ đồ.`, 'info');
    };

    const handleAddCustomItem = () => {
      if (!customName.trim()) {
        onShowBanner?.('Hãy nhập tên món đồ muốn thêm vào tủ.', 'err');
        return;
      }
      onUpdateEconomy((prev) =>
        addCustomWardrobeItem(prev, {
          name: customName.trim(),
          brandName: customBrand.trim() || prev.companyName || `${mcName} Atelier`,
          slot: customSlot,
          material: customMaterial.trim() || undefined,
          colorPattern: customColor.trim() || undefined,
          priceUsd: Math.max(0, Number(customPrice) || 0),
          imageUrl: customImageUrl.trim() || undefined,
          autoEquip: customAutoEquip,
        }),
      );
      onShowBanner?.(
        `Đã thêm "${customName.trim()}" vào ${WARDROBE_SLOT_LABELS[customSlot]}${customAutoEquip ? ' và trang bị ngay' : ''}.`,
        'info',
      );
      setCustomName('');
      setCustomMaterial('');
      setCustomColor('');
      setCustomPrice(0);
      setCustomImageUrl('');
      setShowCustomForm(false);
    };

    const handleUploadItemImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      const targetId = pendingItemUploadIdRef.current;
      pendingItemUploadIdRef.current = null;
      if (!file || !targetId) return;
      try {
        const bundle = await compressMusicCoverBundle(file);
        const img = bundle.coverAvatarData || bundle.coverThumbData || '';
        if (!img) return;
        onUpdateEconomy((prev) => updateWardrobeItemImage(prev, targetId, img));
        setImageUrlDraft(img);
        onShowBanner?.('Đã cập nhật ảnh tùy chỉnh cho món đồ.', 'info');
      } catch (err) {
        onShowBanner?.(err instanceof Error ? err.message : 'Không thể tải ảnh.', 'err');
      }
    };

    const handleUploadCustomDraftImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      try {
        const bundle = await compressMusicCoverBundle(file);
        setCustomImageUrl(bundle.coverAvatarData || bundle.coverThumbData || '');
        onShowBanner?.('Đã chọn ảnh cho món đồ mới.', 'info');
      } catch (err) {
        onShowBanner?.(err instanceof Error ? err.message : 'Không thể tải ảnh.', 'err');
      }
    };

    const handleSaveImageUrl = (itemId: string) => {
      const clean = imageUrlDraft.trim();
      onUpdateEconomy((prev) => updateWardrobeItemImage(prev, itemId, clean || undefined));
      setEditingImageItemId(null);
      onShowBanner?.(
        clean ? 'Đã lưu ảnh cho món đồ trong Tủ đồ.' : 'Đã gỡ ảnh món đồ.',
        'info',
      );
    };

    const handleBridgeOutfit = () => {
      onBridgeToStory(buildWardrobeOutfitStoryPrompt(mcName, equippedItems));
    };

    const openHouseStorefront = (houseId: string) => {
      setSelectedHouseId(houseId);
      setHouseSlotFilter('all');
    };

    const totalPublishedCount = useMemo(
      () => allHouses.reduce((acc, h) => acc + h.publishedProducts.length, 0),
      [allHouses],
    );

    return (
      <div className="space-y-2.5">
        <input
          ref={itemFileInputRef}
          type="file"
          accept="image/*"
          onChange={handleUploadItemImage}
          className="hidden"
        />
        <input
          ref={customFileInputRef}
          type="file"
          accept="image/*"
          onChange={handleUploadCustomDraftImage}
          className="hidden"
        />

        {/* Top Switcher: Tủ đồ & Trang bị vs Flagship & Shop vs Chi nhánh toàn cầu */}
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#0b1323] p-1 ring-1 ring-inset ring-white/[0.08]">
          <button
            type="button"
            onClick={() => setActiveSection('wardrobe')}
            className={`inline-flex min-h-[34px] items-center justify-center gap-1 rounded-lg px-1.5 text-[10.5px] font-bold transition ${
              activeSection === 'wardrobe'
                ? 'bg-violet-500/25 text-violet-100 ring-1 ring-inset ring-violet-400/45'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Shirt className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              Tủ đồ ({equippedItems.length}/{wardrobe.length})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('shop')}
            className={`inline-flex min-h-[34px] items-center justify-center gap-1 rounded-lg px-1.5 text-[10.5px] font-bold transition ${
              activeSection === 'shop'
                ? 'bg-emerald-500/24 text-emerald-100 ring-1 ring-inset ring-emerald-400/45'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Store className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Flagship ({totalPublishedCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('branches')}
            className={`inline-flex min-h-[34px] items-center justify-center gap-1 rounded-lg px-1.5 text-[10.5px] font-bold transition ${
              activeSection === 'branches'
                ? 'bg-amber-500/24 text-amber-100 ring-1 ring-inset ring-amber-400/45'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Globe2 className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              Chi nhánh ({flagshipOpsSummary.activeBranches}/{flagshipOpsSummary.totalBranches})
            </span>
          </button>
        </div>

        {/* ============================================================ */}
        {/* VIEW 1: TỦ ĐỒ & TRANG BỊ 7 SLOT CỦA MAIN                      */}
        {/* ============================================================ */}
        {activeSection === 'wardrobe' && (
          <div className="space-y-2.5">
            {/* Active Loadout Summary across 7 Slots */}
            <div className="space-y-2 rounded-2xl border border-violet-400/25 bg-[#10182a] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[12px] font-bold text-slate-50">
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-violet-300" />
                    <span>Trang bị đang mang trên người {mcName}</span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Tự động đồng bộ vào ngữ cảnh truyện & mô tả ngoại hình ({equippedItems.length} món đang mặc/đeo)
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowCustomForm((v) => !v)}
                    className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 text-[10.5px] font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.1] hover:bg-white/[0.12]"
                  >
                    <Plus className="h-3 w-3 shrink-0" />
                    <span>{showCustomForm ? 'Đóng' : 'Tự thêm đồ'}</span>
                  </button>
                  {equippedItems.length > 0 && (
                    <button
                      type="button"
                      onClick={handleBridgeOutfit}
                      className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-violet-500/24 px-2.5 text-[10.5px] font-bold text-violet-100 ring-1 ring-inset ring-violet-400/40 hover:bg-violet-500/34"
                    >
                      <ArrowUpRight className="h-3 w-3 shrink-0" />
                      <span>Đưa outfit vào truyện</span>
                    </button>
                  )}
                </div>
              </div>

              {/* 7-Slot Equipped Grid */}
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {WARDROBE_SLOT_ORDER.map((slot) => {
                  const slotEquipped = equippedBySlot[slot];
                  const maxAllowed = WARDROBE_SLOT_MAX_EQUIPPED[slot];
                  return (
                    <div
                      key={slot}
                      className={`rounded-xl px-2.5 py-2 ring-1 ring-inset ${
                        slotEquipped.length > 0
                          ? 'bg-violet-500/10 ring-violet-400/25'
                          : 'bg-[#0b1220] ring-white/[0.06]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-[10px]">
                        <span className="font-bold text-slate-200">
                          {WARDROBE_SLOT_LABELS[slot]}
                        </span>
                        <span className="text-slate-400 tabular-nums">
                          {slotEquipped.length}/{maxAllowed}
                        </span>
                      </div>
                      {slotEquipped.length === 0 ? (
                        <div className="mt-0.5 text-[10px] text-slate-500">
                          Chưa trang bị — chọn từ tủ hoặc ghé Shop
                        </div>
                      ) : (
                        <div className="mt-1 space-y-1">
                          {slotEquipped.map((it) => (
                            <div
                              key={it.id}
                              className="flex items-center justify-between gap-1.5 rounded-lg bg-black/25 px-1.5 py-1"
                            >
                              <div className="flex min-w-0 items-center gap-1.5">
                                {it.imageUrl && (
                                  <img
                                    src={it.imageUrl}
                                    alt={it.name}
                                    onClick={() => onOpenLightbox?.(it.imageUrl!)}
                                    className="h-6 w-6 shrink-0 cursor-pointer rounded object-cover ring-1 ring-white/15"
                                  />
                                )}
                                <div className="min-w-0">
                                  <div className="truncate text-[10.5px] font-semibold text-slate-100">
                                    {it.name}
                                  </div>
                                  <div className="truncate text-[9.5px] text-violet-200/80">
                                    {it.brandName}
                                  </div>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleToggleEquip(it)}
                                title="Tháo món này"
                                className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-white/[0.06] text-slate-300 hover:bg-rose-500/25 hover:text-rose-200"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Collapsible Form: Manually Add Custom Wardrobe Item */}
            {showCustomForm && (
              <div className="space-y-2 rounded-2xl border border-sky-400/25 bg-[#0e172a] p-3">
                <div className="text-[11.5px] font-bold text-sky-100">
                  Thêm món đồ tùy chỉnh vào Tủ đồ
                </div>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="Tên món đồ (VD: Áo khoác da custom...)"
                    className="min-h-[34px] rounded-lg bg-[#141f35] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.09] focus:outline-none focus:ring-sky-400/50"
                  />
                  <input
                    type="text"
                    value={customBrand}
                    onChange={(e) => setCustomBrand(e.target.value)}
                    placeholder="Nhà mốt / Thương hiệu"
                    className="min-h-[34px] rounded-lg bg-[#141f35] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.09] focus:outline-none focus:ring-sky-400/50"
                  />
                  <select
                    value={customSlot}
                    onChange={(e) => setCustomSlot(e.target.value as ShowbizWardrobeSlot)}
                    className="min-h-[34px] rounded-lg bg-[#141f35] px-2 text-[11px] font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.09] focus:outline-none"
                  >
                    {WARDROBE_SLOT_ORDER.map((s) => (
                      <option key={s} value={s}>
                        Slot: {WARDROBE_SLOT_LABELS[s]}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={0}
                    value={customPrice}
                    onChange={(e) => setCustomPrice(Math.max(0, Number(e.target.value) || 0))}
                    placeholder="Giá trị ước tính ($)"
                    className="min-h-[34px] rounded-lg bg-[#141f35] px-2.5 text-[11px] text-emerald-200 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.09] tabular-nums focus:outline-none"
                  />
                  <input
                    type="text"
                    value={customMaterial}
                    onChange={(e) => setCustomMaterial(e.target.value)}
                    placeholder="Chất liệu (VD: Da cừu, Vàng 18K...)"
                    className="min-h-[34px] rounded-lg bg-[#141f35] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.09] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={customColor}
                    onChange={(e) => setCustomColor(e.target.value)}
                    placeholder="Màu sắc / Phối màu"
                    className="min-h-[34px] rounded-lg bg-[#141f35] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.09] focus:outline-none"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <input
                    type="text"
                    value={customImageUrl}
                    onChange={(e) => setCustomImageUrl(e.target.value)}
                    placeholder="Link ảnh URL (https://...) hoặc bấm Tải ảnh"
                    className="min-h-[32px] min-w-0 flex-1 rounded-lg bg-[#141f35] px-2.5 text-[10.5px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => customFileInputRef.current?.click()}
                    className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg bg-white/[0.07] px-2.5 text-[10.5px] font-semibold text-sky-200 ring-1 ring-white/10 hover:bg-white/[0.12]"
                  >
                    <Upload className="h-3 w-3" />
                    <span>Tải ảnh</span>
                  </button>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-[10.5px] text-slate-300">
                    <input
                      type="checkbox"
                      checked={customAutoEquip}
                      onChange={(e) => setCustomAutoEquip(e.target.checked)}
                      className="h-3.5 w-3.5 rounded accent-violet-400"
                    />
                    <span>Trang bị ngay lên người Main</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleAddCustomItem}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-sky-500/26 px-3 text-[11px] font-bold text-sky-50 ring-1 ring-sky-400/45 hover:bg-sky-500/36"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Lưu vào Tủ đồ</span>
                  </button>
                </div>
              </div>
            )}

            {/* Slot Filter Tabs */}
            <div className="flex flex-wrap gap-1">
              <button
                type="button"
                onClick={() => setWardrobeSlotFilter('all')}
                className={`rounded-lg px-2 py-1 text-[10.5px] font-semibold transition ${
                  wardrobeSlotFilter === 'all'
                    ? 'bg-violet-500/25 text-violet-100 ring-1 ring-violet-400/40'
                    : 'bg-[#101829] text-slate-400 hover:text-slate-200'
                }`}
              >
                Tất cả ({wardrobe.length})
              </button>
              {WARDROBE_SLOT_ORDER.map((slot) => {
                const count = wardrobe.filter((w) => w.slot === slot).length;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setWardrobeSlotFilter(slot)}
                    className={`rounded-lg px-2 py-1 text-[10.5px] font-semibold transition ${
                      wardrobeSlotFilter === slot
                        ? 'bg-violet-500/25 text-violet-100 ring-1 ring-violet-400/40'
                        : 'bg-[#101829] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {WARDROBE_SLOT_LABELS[slot]} ({count})
                  </button>
                );
              })}
            </div>

            {/* Owned Wardrobe List */}
            {filteredWardrobe.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.07] bg-[#101829]/95 p-4 text-center space-y-2">
                <div className="text-xs text-slate-400">
                  {wardrobe.length === 0
                    ? 'Tủ đồ chưa có món nào. Hãy mở Shop 36+ Nhà mốt để mua sắm hoặc nhận bản mẫu từ BST bạn phát hành.'
                    : 'Chưa có món đồ nào thuộc mục này.'}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSection('shop')}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-emerald-500/22 px-3 text-[11.5px] font-bold text-emerald-100 ring-1 ring-emerald-400/40 hover:bg-emerald-500/32"
                >
                  <Store className="h-3.5 w-3.5" />
                  <span>Mở Shop 36+ Nhà mốt</span>
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredWardrobe.map((item) => {
                  const isEditingImg = editingImageItemId === item.id;
                  return (
                    <div
                      key={item.id}
                      className={`space-y-2 rounded-2xl border p-2.5 ${
                        item.equipped
                          ? 'border-violet-400/35 bg-[#131b31]'
                          : 'border-white/[0.08] bg-[#101829]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        {/* Item Thumbnail / Image Trigger */}
                        <button
                          type="button"
                          onClick={() => {
                            if (item.imageUrl) {
                              onOpenLightbox?.(item.imageUrl);
                            } else {
                              setEditingImageItemId(item.id);
                              setImageUrlDraft(item.imageUrl || '');
                            }
                          }}
                          title={item.imageUrl ? 'Xem ảnh món đồ' : 'Gắn ảnh cho món đồ'}
                          className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#0a101d] ring-1 ring-white/12 hover:ring-violet-400/50"
                        >
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Camera className="h-4 w-4 text-slate-500" />
                          )}
                        </button>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="truncate text-[12px] font-bold text-slate-100">
                              {item.name}
                            </span>
                            {item.equipped && (
                              <span className="rounded bg-violet-500/25 px-1.5 py-0.5 text-[9px] font-bold text-violet-100 ring-1 ring-violet-400/40">
                                Đang mang
                              </span>
                            )}
                            {item.source === 'mc_venture_release' && (
                              <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-200 ring-1 ring-amber-400/35">
                                BST Main
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[10.5px] text-slate-400 tabular-nums">
                            <span className="font-semibold text-sky-300">{item.brandName}</span>
                            <span>·</span>
                            <span>{WARDROBE_SLOT_LABELS[item.slot]}</span>
                            {item.editionLabel && (
                              <>
                                <span>·</span>
                                <span>{item.editionLabel}</span>
                              </>
                            )}
                            {item.priceUsd > 0 && (
                              <>
                                <span>·</span>
                                <span className="text-emerald-300">{formatUsd(item.priceUsd)}</span>
                              </>
                            )}
                          </div>
                          {(item.material || item.colorPattern || item.styleVibe) && (
                            <div className="mt-0.5 truncate text-[10px] text-slate-300/85">
                              {[item.material, item.colorPattern, item.styleVibe]
                                .filter(Boolean)
                                .join(' · ')}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Item Action Row */}
                      <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-white/[0.06] pt-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleToggleEquip(item)}
                            className={`inline-flex min-h-[28px] items-center gap-1 rounded-lg px-2.5 text-[10.5px] font-bold ring-1 ring-inset transition ${
                              item.equipped
                                ? 'bg-violet-500/28 text-violet-50 ring-violet-400/50 hover:bg-violet-500/38'
                                : 'bg-white/[0.06] text-slate-200 ring-white/10 hover:bg-violet-500/20 hover:text-violet-100'
                            }`}
                          >
                            <Check className="h-3 w-3 shrink-0" />
                            <span>{item.equipped ? 'Tháo ra' : 'Trang bị'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              if (isEditingImg) {
                                setEditingImageItemId(null);
                              } else {
                                setEditingImageItemId(item.id);
                                setImageUrlDraft(item.imageUrl || '');
                              }
                            }}
                            className={`inline-flex min-h-[28px] items-center gap-1 rounded-lg px-2.5 text-[10.5px] font-semibold ring-1 ring-inset transition ${
                              isEditingImg
                                ? 'bg-sky-500/25 text-sky-100 ring-sky-400/45'
                                : 'bg-white/[0.05] text-slate-300 ring-white/[0.08] hover:bg-white/[0.1]'
                            }`}
                          >
                            <ImageIcon className="h-3 w-3 shrink-0" />
                            <span>{item.imageUrl ? 'Đổi ảnh' : 'Gắn ảnh'}</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveWardrobe(item)}
                          title="Xóa món đồ khỏi tủ"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/[0.04] text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Inline Custom Image Picker Drawer (Upload / Paste URL / Pick Existing App Image) */}
                      {isEditingImg && (
                        <div className="space-y-2 rounded-xl border border-sky-400/25 bg-[#0a1120] p-2.5">
                          <div className="flex items-center justify-between gap-2 text-[10.5px] font-bold text-sky-200">
                            <span>Tùy chỉnh ảnh cho “{item.name}”</span>
                            <button
                              type="button"
                              onClick={() => setEditingImageItemId(null)}
                              className="text-slate-400 hover:text-slate-200"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-lg bg-[#131d32] px-2 ring-1 ring-inset ring-white/[0.09]">
                              <Link2 className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                              <input
                                type="text"
                                value={imageUrlDraft}
                                onChange={(e) => setImageUrlDraft(e.target.value)}
                                placeholder="Dán link ảnh (https://...)..."
                                className="min-h-[32px] w-full bg-transparent text-[10.5px] text-slate-100 placeholder:text-slate-500 focus:outline-none"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => handleSaveImageUrl(item.id)}
                              className="inline-flex min-h-[32px] shrink-0 items-center rounded-lg bg-sky-500/25 px-2.5 text-[10.5px] font-bold text-sky-100 ring-1 ring-sky-400/40 hover:bg-sky-500/35"
                            >
                              Lưu link
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                pendingItemUploadIdRef.current = item.id;
                                itemFileInputRef.current?.click();
                              }}
                              className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 text-[10.5px] font-semibold text-emerald-100 ring-1 ring-emerald-400/35 hover:bg-emerald-500/30"
                            >
                              <Upload className="h-3 w-3" />
                              <span>Tải từ máy</span>
                            </button>
                            {item.imageUrl && (
                              <button
                                type="button"
                                onClick={() => {
                                  onUpdateEconomy((prev) =>
                                    updateWardrobeItemImage(prev, item.id, undefined),
                                  );
                                  setImageUrlDraft('');
                                  setEditingImageItemId(null);
                                  onShowBanner?.('Đã gỡ ảnh của món đồ.', 'info');
                                }}
                                className="inline-flex min-h-[32px] shrink-0 items-center rounded-lg bg-rose-500/18 px-2 text-[10.5px] font-semibold text-rose-200 ring-1 ring-rose-400/30 hover:bg-rose-500/28"
                              >
                                Gỡ ảnh
                              </button>
                            )}
                          </div>

                          {/* Pick from Existing In-App Images */}
                          {inAppImageLibrary.length > 0 && (
                            <div className="space-y-1">
                              <div className="text-[9.5px] font-semibold text-slate-400">
                                Hoặc chọn nhanh từ ảnh sẵn có trong ứng dụng:
                              </div>
                              <div className="flex gap-1.5 overflow-x-auto pb-1">
                                {inAppImageLibrary.map((lib, idx) => (
                                  <button
                                    key={`${lib.label}_${idx}`}
                                    type="button"
                                    onClick={() => {
                                      onUpdateEconomy((prev) =>
                                        updateWardrobeItemImage(prev, item.id, lib.url),
                                      );
                                      setImageUrlDraft(lib.url);
                                      setEditingImageItemId(null);
                                      onShowBanner?.(`Đã chọn ảnh "${lib.label}" cho món đồ.`, 'info');
                                    }}
                                    title={lib.label}
                                    className="group relative h-12 w-12 shrink-0 overflow-hidden rounded-lg ring-1 ring-white/15 hover:ring-sky-400"
                                  >
                                    <img
                                      src={lib.url}
                                      alt={lib.label}
                                      className="h-full w-full object-cover"
                                    />
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ============================================================ */}
        {/* VIEW 2: SHOP 36+ NHÀ MỐT (MẶC ĐỊNH ĐÓNG GÓI GỌN & TÌM KIẾM)   */}
        {/* ============================================================ */}
        {activeSection === 'shop' && (
          <div className="space-y-2.5">
            {/* Selected House Storefront View */}
            {selectedHouse ? (
              (() => {
                const availableSlots = new Set<ShowbizWardrobeSlot>();
                for (const p of selectedHouse.publishedProducts) availableSlots.add(p.slot);
                for (const c of selectedHouse.items) availableSlots.add(c.slot);
                const orderedSlots = WARDROBE_SLOT_ORDER.filter((s) => availableSlots.has(s));

                const visiblePublished = (
                  houseSlotFilter === 'all'
                    ? selectedHouse.publishedProducts
                    : selectedHouse.publishedProducts.filter((p) => p.slot === houseSlotFilter)
                )
                  .slice()
                  .sort((a, b) => {
                    const aRel = a.releaseStatus === 'released' ? 1 : 0;
                    const bRel = b.releaseStatus === 'released' ? 1 : 0;
                    if (aRel !== bRel) return bRel - aRel;
                    return (b.publishedAt || 0) - (a.publishedAt || 0);
                  });
                const visibleCatalog =
                  houseSlotFilter === 'all'
                    ? selectedHouse.items
                    : selectedHouse.items.filter((c) => c.slot === houseSlotFilter);
                const houseReleasedCount = selectedHouse.publishedProducts.filter(
                  (p) => p.releaseStatus === 'released',
                ).length;
                const houseUnreleasedCount =
                  selectedHouse.publishedProducts.length - houseReleasedCount;
                const houseSoldTotal = selectedHouse.publishedProducts.reduce(
                  (acc, p) => acc + (p.releaseStatus === 'released' ? p.soldQty || 0 : 0),
                  0,
                );
                const houseBatchTotal = selectedHouse.publishedProducts.reduce(
                  (acc, p) => acc + (p.batchQty || 0),
                  0,
                );

                return (
                  <div className="space-y-2.5">
                    {/* Storefront Header */}
                    <div className="rounded-2xl border border-emerald-400/25 bg-[#10192b] p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedHouseId(null);
                              setHouseSlotFilter('all');
                            }}
                            className="inline-flex min-h-[28px] items-center gap-1 rounded-lg bg-white/[0.06] px-2 text-[10.5px] font-semibold text-slate-200 ring-1 ring-white/10 hover:bg-white/[0.12]"
                          >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            <span>36+ Nhà mốt</span>
                          </button>
                          {onOpenVenturesStudio && (
                            <button
                              type="button"
                              onClick={onOpenVenturesStudio}
                              className="inline-flex min-h-[28px] items-center gap-1 rounded-lg bg-amber-500/18 px-2 text-[10.5px] font-bold text-amber-100 ring-1 ring-amber-400/35 hover:bg-amber-500/28"
                            >
                              <Briefcase className="h-3 w-3 shrink-0" />
                              <span>Wavys LAB / Dự án</span>
                            </button>
                          )}
                          {selectedHouse.isMcOwnHouse && (
                            <button
                              type="button"
                              onClick={() => setActiveSection('branches')}
                              className="inline-flex min-h-[28px] items-center gap-1 rounded-lg bg-emerald-500/18 px-2 text-[10.5px] font-bold text-emerald-100 ring-1 ring-emerald-400/35 hover:bg-emerald-500/28"
                            >
                              <Globe2 className="h-3 w-3 shrink-0" />
                              <span>
                                Chi nhánh toàn cầu ({flagshipOpsSummary.activeBranches})
                              </span>
                            </button>
                          )}
                        </div>
                        <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-200 tabular-nums ring-1 ring-emerald-400/30">
                          TK {accountMode === 'company' ? 'Công ty' : 'Cá nhân'}:{' '}
                          {formatUsd(activeBalanceUsd, { compact: true })}
                        </span>
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {selectedHouse.isMcOwnHouse && (
                            <Crown className="h-4 w-4 shrink-0 text-amber-300" />
                          )}
                          <h3 className="text-[14px] font-extrabold text-slate-50">
                            {selectedHouse.name}
                          </h3>
                          {selectedHouse.isMcOwnHouse && (
                            <span className="rounded bg-amber-500/18 px-1.5 py-0.5 text-[9.5px] font-bold text-amber-200 ring-1 ring-amber-400/35">
                              Cửa hàng Flagship
                            </span>
                          )}
                          <span className="text-[10.5px] font-medium text-sky-300">
                            · {selectedHouse.originCountry}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[10.5px] text-slate-300">
                          {selectedHouse.specialty} ·{' '}
                          <span className="text-emerald-300">{selectedHouse.priceTierLabel}</span>
                        </p>
                        {(selectedHouse.publishedProducts.length > 0 ||
                          (selectedHouse.isMcOwnHouse && flagshipOpsSummary.totalBranches > 0)) && (
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px] tabular-nums">
                            {selectedHouse.publishedProducts.length > 0 && (
                              <>
                                <span className="rounded bg-emerald-500/16 px-1.5 py-0.5 font-bold text-emerald-200 ring-1 ring-emerald-400/30">
                                  Đang mở bán: {houseReleasedCount} mẫu
                                </span>
                                {houseUnreleasedCount > 0 && (
                                  <span className="rounded bg-amber-500/16 px-1.5 py-0.5 font-bold text-amber-200 ring-1 ring-amber-400/30">
                                    Chờ ra mắt: {houseUnreleasedCount} mẫu
                                  </span>
                                )}
                                <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-slate-300 ring-1 ring-white/10">
                                  Tiêu thụ: {houseSoldTotal.toLocaleString('en-US')}/
                                  {houseBatchTotal.toLocaleString('en-US')} sp
                                </span>
                              </>
                            )}
                            {selectedHouse.isMcOwnHouse && flagshipOpsSummary.totalBranches > 0 && (
                              <span className="rounded bg-sky-500/16 px-1.5 py-0.5 font-bold text-sky-200 ring-1 ring-sky-400/30">
                                {flagshipOpsSummary.activeBranches} chi nhánh · Thuê+VH{' '}
                                {formatUsdCompactSimple(flagshipOpsSummary.monthlyTotalFixedCostUsd)}
                                /tháng
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Slot Filter Strip inside Storefront */}
                      {orderedSlots.length > 1 && (
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          <button
                            type="button"
                            onClick={() => setHouseSlotFilter('all')}
                            className={`rounded-lg px-2 py-0.5 text-[10px] font-semibold ${
                              houseSlotFilter === 'all'
                                ? 'bg-emerald-500/24 text-emerald-100 ring-1 ring-emerald-400/40'
                                : 'bg-white/[0.05] text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            Tất cả ({selectedHouse.publishedProducts.length + selectedHouse.items.length})
                          </button>
                          {orderedSlots.map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setHouseSlotFilter(slot)}
                              className={`rounded-lg px-2 py-0.5 text-[10px] font-semibold ${
                                houseSlotFilter === slot
                                  ? 'bg-emerald-500/24 text-emerald-100 ring-1 ring-emerald-400/40'
                                  : 'bg-white/[0.05] text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              {WARDROBE_SLOT_LABELS[slot]}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Section A: Main's Auto-Assigned Published Products in this House */}
                    {visiblePublished.length > 0 && (
                      <div className="space-y-2 rounded-2xl border border-amber-400/30 bg-[#141b2c] p-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-amber-200">
                            <Sparkles className="h-3.5 w-3.5 shrink-0" />
                            <span>
                              Sản phẩm {mcName} phát hành tại {selectedHouse.name} (
                              {visiblePublished.length})
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {visiblePublished.map((pub) => {
                            const remaining = Math.max(0, pub.batchQty - pub.soldQty);
                            const owned = ownedCatalogKeys.has(`vitem::${pub.ventureItemId}`);
                            return (
                              <div
                                key={pub.id}
                                className="flex flex-col justify-between gap-2 rounded-xl bg-[#0d1526] p-2.5 ring-1 ring-amber-400/20"
                              >
                                <div className="flex items-start gap-2">
                                  {pub.imageUrl ? (
                                    <img
                                      src={pub.imageUrl}
                                      alt={pub.name}
                                      onClick={() => onOpenLightbox?.(pub.imageUrl!)}
                                      className="h-11 w-11 shrink-0 cursor-pointer rounded-lg object-cover ring-1 ring-white/15"
                                    />
                                  ) : (
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-amber-500/12 text-amber-300 ring-1 ring-amber-400/25">
                                      <ShoppingBag className="h-4 w-4" />
                                    </div>
                                  )}
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-start justify-between gap-1">
                                      <div className="truncate text-[11.5px] font-bold text-slate-100">
                                        {pub.name}
                                      </div>
                                      <span className="shrink-0 text-[11px] font-bold text-emerald-300 tabular-nums">
                                        {formatUsd(pub.priceUsd)}
                                      </span>
                                    </div>
                                    <div className="mt-0.5 flex flex-wrap items-center gap-1 text-[9.5px] text-slate-400">
                                      <span className="text-sky-300">
                                        {WARDROBE_SLOT_LABELS[pub.slot]}
                                      </span>
                                      <span>·</span>
                                      <span className="truncate">{pub.ventureName}</span>
                                      {pub.expertGrade && (
                                        <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/18 px-1 py-0.2 font-bold text-emerald-200 ring-1 ring-emerald-400/35">
                                          <Award className="h-2.5 w-2.5" />
                                          Hạng {pub.expertGrade}
                                        </span>
                                      )}
                                      {pub.releaseStatus === 'released' ? (
                                        <span className="rounded bg-emerald-500/18 px-1 py-0.2 font-bold text-emerald-200 ring-1 ring-emerald-400/35">
                                          Đang mở bán
                                        </span>
                                      ) : (
                                        <span className="rounded bg-amber-500/18 px-1 py-0.2 font-bold text-amber-200 ring-1 ring-amber-400/35">
                                          Chờ ra mắt
                                        </span>
                                      )}
                                      {pub.salesLocked && (
                                        <span className="rounded bg-rose-500/18 px-1 py-0.2 font-bold text-rose-200 ring-1 ring-rose-400/35">
                                          Đã khóa
                                        </span>
                                      )}
                                    </div>
                                    {(pub.material || pub.colorPattern) && (
                                      <div className="mt-0.5 truncate text-[9.5px] text-slate-300/85">
                                        {[pub.material, pub.colorPattern].filter(Boolean).join(' · ')}
                                      </div>
                                    )}
                                    <div className="mt-0.5 text-[9.5px] text-amber-200/90 tabular-nums">
                                      {pub.releaseStatus !== 'released'
                                        ? `Chưa mở bán · Lô ${pub.batchQty.toLocaleString('en-US')} sp (0 đã bán)`
                                        : `Đã bán ${pub.soldQty.toLocaleString('en-US')}/${pub.batchQty.toLocaleString('en-US')} sp · Còn ${remaining.toLocaleString('en-US')} sp`}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-1.5 border-t border-white/[0.06] pt-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleClaimPublishedProduct(pub, false)}
                                    className="inline-flex min-h-[28px] flex-1 items-center justify-center rounded-lg bg-white/[0.06] px-2 text-[10px] font-semibold text-slate-200 ring-1 ring-white/10 hover:bg-white/[0.12]"
                                  >
                                    {owned ? 'Đã có trong tủ' : 'Lấy vào Tủ'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleClaimPublishedProduct(pub, true)}
                                    className="inline-flex min-h-[28px] flex-1 items-center justify-center gap-1 rounded-lg bg-amber-500/24 px-2 text-[10px] font-bold text-amber-100 ring-1 ring-amber-400/40 hover:bg-amber-500/34"
                                  >
                                    <Shirt className="h-3 w-3 shrink-0" />
                                    <span>Mặc ngay</span>
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Section B: House Official Curated Catalog */}
                    {visibleCatalog.length > 0 ? (
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {visibleCatalog.map((item) => {
                          const owned = ownedCatalogKeys.has(
                            `${item.brandId}::${item.name.toLowerCase()}`,
                          );
                          const canAfford = item.priceUsd <= activeBalanceUsd + 0.01;
                          return (
                            <div
                              key={item.id}
                              className="flex flex-col justify-between gap-2 rounded-xl bg-[#101829] p-2.5 ring-1 ring-white/[0.08]"
                            >
                              <div className="space-y-1">
                                <div className="flex items-start justify-between gap-1.5">
                                  <div className="min-w-0">
                                    <div className="text-[11.5px] font-bold leading-snug text-slate-100">
                                      {item.name}
                                    </div>
                                    <div className="text-[10px] text-sky-300">
                                      {WARDROBE_SLOT_LABELS[item.slot]} · {item.categoryLabel}
                                    </div>
                                  </div>
                                  <span className="shrink-0 rounded-md bg-emerald-500/16 px-1.5 py-0.5 text-[10.5px] font-bold text-emerald-200 tabular-nums">
                                    {formatUsd(item.priceUsd)}
                                  </span>
                                </div>
                                <div className="text-[10px] text-slate-300/90">
                                  {item.material} · {item.colorPattern}
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5 text-[9.5px] text-slate-400">
                                  <span>{item.editionLabel}</span>
                                  <span>·</span>
                                  <span>{item.styleVibe}</span>
                                  {owned && (
                                    <span className="rounded bg-violet-500/20 px-1 py-0.2 font-semibold text-violet-200">
                                      Đã sở hữu
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 border-t border-white/[0.06] pt-1.5">
                                <button
                                  type="button"
                                  disabled={!canAfford}
                                  onClick={() => handleBuyCatalogItem(item, false)}
                                  className={`inline-flex min-h-[28px] flex-1 items-center justify-center rounded-lg px-2 text-[10px] font-semibold ring-1 ring-inset transition ${
                                    canAfford
                                      ? 'bg-white/[0.06] text-slate-100 ring-white/10 hover:bg-white/[0.12]'
                                      : 'cursor-not-allowed bg-slate-900 text-slate-500 ring-white/[0.05]'
                                  }`}
                                >
                                  {canAfford ? 'Mua vào Tủ' : 'Không đủ số dư'}
                                </button>
                                <button
                                  type="button"
                                  disabled={!canAfford}
                                  onClick={() => handleBuyCatalogItem(item, true)}
                                  className={`inline-flex min-h-[28px] flex-1 items-center justify-center gap-1 rounded-lg px-2 text-[10px] font-bold ring-1 ring-inset transition ${
                                    canAfford
                                      ? 'bg-emerald-500/22 text-emerald-100 ring-emerald-400/40 hover:bg-emerald-500/32'
                                      : 'cursor-not-allowed bg-slate-900 text-slate-500 ring-white/[0.05]'
                                  }`}
                                >
                                  <Shirt className="h-3 w-3 shrink-0" />
                                  <span>Mua & Mặc</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      visiblePublished.length === 0 && (
                        <div className="rounded-xl border border-white/[0.07] bg-[#101829] p-4 text-center text-xs text-slate-400">
                          {selectedHouse.isMcOwnHouse
                            ? `Cửa hàng ${selectedHouse.name} chưa có sản phẩm nào. Hãy tạo BST hoặc thêm mẫu trong tab Dự án để sản phẩm tự động niêm yết tại đây.`
                            : 'Không có sản phẩm nào trong danh mục đã lọc.'}
                        </div>
                      )
                    )}
                  </div>
                );
              })()
            ) : (
              /* Collapsed-by-Default 36+ Houses Directory + Search */
              <div className="space-y-2.5">
                {/* Search Box */}
                <div className="flex items-center gap-2 rounded-xl bg-[#0e172a] px-3 py-1.5 ring-1 ring-inset ring-white/[0.1] focus-within:ring-emerald-400/50">
                  <Search className="h-4 w-4 shrink-0 text-slate-400" />
                  <input
                    type="text"
                    value={shopQuery}
                    onChange={(e) => setShopQuery(e.target.value)}
                    placeholder="Tìm nhà mốt hoặc món đồ (VD: Louis Vuitton, Rolex, Chrome Hearts, kính, đồng hồ...)"
                    className="min-h-[30px] min-w-0 flex-1 bg-transparent text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
                  />
                  {shopQuery && (
                    <button
                      type="button"
                      onClick={() => setShopQuery('')}
                      className="text-slate-400 hover:text-slate-200"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Live Search Results Mode */}
                {searchResults ? (
                  <div className="space-y-2.5">
                    {searchResults.matchedHouses.length === 0 &&
                    searchResults.matchedProducts.length === 0 ? (
                      <div className="rounded-xl border border-white/[0.07] bg-[#101829] p-4 text-center text-xs text-slate-400">
                        Không tìm thấy nhà mốt hay sản phẩm khớp “{shopQuery}”.
                      </div>
                    ) : (
                      <>
                        {searchResults.matchedHouses.length > 0 && (
                          <div className="space-y-1.5">
                            <div className="text-[10.5px] font-bold text-slate-300">
                              Nhà mốt khớp tìm kiếm ({searchResults.matchedHouses.length})
                            </div>
                            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                              {searchResults.matchedHouses.slice(0, 12).map(({ house, matchedItemsCount }) => (
                                <button
                                  key={house.id}
                                  type="button"
                                  onClick={() => openHouseStorefront(house.id)}
                                  className="flex items-center justify-between gap-2 rounded-xl bg-[#101829] px-3 py-2 text-left ring-1 ring-white/[0.08] transition hover:bg-[#152138] hover:ring-emerald-400/40"
                                >
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1 text-[11.5px] font-bold text-slate-100">
                                      {house.isMcOwnHouse && (
                                        <Crown className="h-3 w-3 shrink-0 text-amber-300" />
                                      )}
                                      <span className="truncate">{house.name}</span>
                                    </div>
                                    <div className="truncate text-[10px] text-slate-400">
                                      {house.originCountry} · {house.items.length} mẫu
                                      {house.publishedProducts.length > 0
                                        ? ` · ${house.publishedProducts.length} mẫu Main`
                                        : ''}
                                      {matchedItemsCount > 0 ? ` · ${matchedItemsCount} khớp` : ''}
                                    </div>
                                  </div>
                                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {searchResults.matchedProducts.length > 0 && (
                          <div className="space-y-1.5">
                            <div className="text-[10.5px] font-bold text-slate-300">
                              Sản phẩm khớp nhanh ({searchResults.matchedProducts.length})
                            </div>
                            <div className="space-y-1.5">
                              {searchResults.matchedProducts.slice(0, 10).map((hit, idx) => {
                                if (hit.kind === 'published' && hit.published) {
                                  const pub = hit.published;
                                  return (
                                    <div
                                      key={`pub_hit_${pub.id}_${idx}`}
                                      className="flex items-center justify-between gap-2 rounded-xl bg-[#141b2c] px-2.5 py-2 ring-1 ring-amber-400/25"
                                    >
                                      <div className="min-w-0">
                                        <div className="truncate text-[11px] font-bold text-amber-100">
                                          {pub.name}
                                        </div>
                                        <div className="truncate text-[10px] text-slate-400">
                                          {pub.brandName} · {WARDROBE_SLOT_LABELS[pub.slot]} ·{' '}
                                          {formatUsd(pub.priceUsd)}
                                        </div>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => openHouseStorefront(hit.house.id)}
                                        className="shrink-0 rounded-lg bg-amber-500/22 px-2.5 py-1 text-[10px] font-bold text-amber-100 ring-1 ring-amber-400/35"
                                      >
                                        Vào shop
                                      </button>
                                    </div>
                                  );
                                }
                                if (hit.kind === 'catalog' && hit.catalog) {
                                  const cat = hit.catalog;
                                  return (
                                    <div
                                      key={`cat_hit_${cat.id}_${idx}`}
                                      className="flex items-center justify-between gap-2 rounded-xl bg-[#101829] px-2.5 py-2 ring-1 ring-white/[0.08]"
                                    >
                                      <div className="min-w-0">
                                        <div className="truncate text-[11px] font-bold text-slate-100">
                                          {cat.name}
                                        </div>
                                        <div className="truncate text-[10px] text-slate-400">
                                          {cat.brandName} · {WARDROBE_SLOT_LABELS[cat.slot]} ·{' '}
                                          <span className="text-emerald-300">
                                            {formatUsd(cat.priceUsd)}
                                          </span>
                                        </div>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => openHouseStorefront(hit.house.id)}
                                        className="shrink-0 rounded-lg bg-emerald-500/20 px-2.5 py-1 text-[10px] font-bold text-emerald-100 ring-1 ring-emerald-400/35"
                                      >
                                        Mở {hit.house.name}
                                      </button>
                                    </div>
                                  );
                                }
                                return null;
                              })}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ) : (
                  /* Default Compact Packaged Directory (Collapsed Groups) */
                  <div className="space-y-2">
                    {/* Pinned: Main's Own Flagship Store & Linked Houses with Published Drops */}
                    <div className="rounded-2xl border border-amber-400/25 bg-[#121a2d] p-2.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="flex items-center gap-1.5 font-bold text-amber-200">
                          <Crown className="h-3.5 w-3.5 shrink-0" />
                          <span>Cửa hàng Flagship của {mcName} &amp; Nhà mốt liên kết</span>
                        </span>
                        <span className="text-[10px] text-slate-400 tabular-nums">
                          {totalPublishedCount} mẫu niêm yết
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {housesWithPublished.map((h) => {
                          const relCnt = h.publishedProducts.filter(
                            (p) => p.releaseStatus === 'released',
                          ).length;
                          return (
                            <button
                              key={h.id}
                              type="button"
                              onClick={() => openHouseStorefront(h.id)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/14 px-2.5 py-1.5 text-[11px] font-bold text-amber-100 ring-1 ring-inset ring-amber-400/35 transition hover:bg-amber-500/24"
                            >
                              <Store className="h-3 w-3 shrink-0" />
                              <span>{h.name}</span>
                              <span className="rounded bg-black/30 px-1.5 py-0.2 text-[9.5px] text-amber-200 tabular-nums">
                                {relCnt > 0
                                  ? `${relCnt} mở bán`
                                  : `${h.publishedProducts.length} mẫu`}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 4 Collapsed-by-Default Fashion House Groups */}
                    <div className="space-y-1.5">
                      <div className="px-0.5 text-[10px] text-slate-400">
                        36 Nhà mốt thực tế (mặc định thu gọn — bấm mở từng nhóm hoặc tìm tên ở trên)
                      </div>
                      {HOUSE_GROUP_ORDER.map((groupId) => {
                        const housesInGroup = realHousesByGroup[groupId];
                        const isOpen = expandedGroups[groupId];
                        const groupPublishedCount = housesInGroup.reduce(
                          (acc, h) => acc + h.publishedProducts.length,
                          0,
                        );
                        return (
                          <div
                            key={groupId}
                            className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#101829]"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedGroups((prev) => ({
                                  ...prev,
                                  [groupId]: !prev[groupId],
                                }))
                              }
                              className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left transition hover:bg-white/[0.03]"
                            >
                              <div className="min-w-0">
                                <div className="text-[11.5px] font-bold text-slate-100">
                                  {FASHION_HOUSE_GROUP_LABELS[groupId]}
                                </div>
                                <div className="text-[10px] text-slate-400">
                                  {housesInGroup.length} nhà mốt
                                  {groupPublishedCount > 0
                                    ? ` · ${groupPublishedCount} mẫu collab của ${mcName}`
                                    : ''}
                                </div>
                              </div>
                              {isOpen ? (
                                <ChevronDown className="h-4 w-4 shrink-0 text-emerald-300" />
                              ) : (
                                <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
                              )}
                            </button>

                            {isOpen && (
                              <div className="grid grid-cols-2 gap-1.5 border-t border-white/[0.06] bg-[#0b1220] p-2 sm:grid-cols-3">
                                {housesInGroup.map((h) => (
                                  <button
                                    key={h.id}
                                    type="button"
                                    onClick={() => openHouseStorefront(h.id)}
                                    className="flex flex-col items-start justify-between rounded-lg bg-[#121c30] px-2.5 py-2 text-left ring-1 ring-white/[0.07] transition hover:bg-[#182540] hover:ring-emerald-400/40"
                                  >
                                    <div className="w-full truncate text-[11px] font-bold text-slate-100">
                                      {h.name}
                                    </div>
                                    <div className="mt-0.5 flex w-full items-center justify-between gap-1 text-[9.5px] text-slate-400">
                                      <span className="truncate">{h.originCountry}</span>
                                      <span className="shrink-0 text-emerald-300 tabular-nums">
                                        {h.items.length + h.publishedProducts.length} mẫu
                                      </span>
                                    </div>
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ============================================================ */}
        {/* VIEW 3: CHI NHÁNH FLAGSHIP TOÀN CẦU, DÒNG TIỀN & KHAI TRƯƠNG  */}
        {/* ============================================================ */}
        {activeSection === 'branches' && (
          <ShowbizFlagshipBranchesPanel
            state={state}
            phone={phone}
            economy={economy}
            mcName={mcName}
            accountMode={accountMode}
            onChangeAccountMode={onChangeAccountMode}
            onUpdateEconomy={onUpdateEconomy}
            onBridgeToStory={onBridgeToStory}
            onPublishShowcasePost={onPublishShowcasePost}
            onShowBanner={onShowBanner}
          />
        )}
      </div>
    );
  },
);
ShowbizWardrobeAndShopView.displayName = 'ShowbizWardrobeAndShopView';
