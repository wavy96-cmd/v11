import { memo, useMemo, useState } from 'react';
import {
  Award,
  Backpack,
  BookOpen,
  Box,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  GraduationCap,
  Heart,
  MapPin,
  Search,
  Shield,
  Sparkles,
  Trash2,
  UserRound,
  Users,
  X,
  Zap,
} from 'lucide-react';
import type {
  MvuInventoryItem,
  MvuPokedexEntry,
  MvuPokemonMeta,
  MvuPokemonPowerRank,
  MvuPokemonUnit,
  MvuSnapshot,
  PokemonStarterProfile,
} from '../types/ark';
import type { MvuSessionImageOption } from '../utils/portraitImageCompress';
import { getMvuVitalPercent } from '../utils/mvuState';
import {
  computePokemonPowerRank,
  estimateDefaultPokemonStats,
  formatDexNumber,
  getPokemonSpriteUrl,
  resolvePokemonSpeciesMeta,
  resolvePokemonTypeStyle,
} from '../data/pokemonCatalog';
import { buildStarterPokemonMetaFromProfile } from '../utils/pokemonMvuHelper';
import { ResolvedAvatarImage } from './ResolvedAvatarImage';
import { MvuPortraitPickerModal } from './MvuPortraitPickerModal';

type RotomTabKey =
  | 'party'
  | 'pc'
  | 'pokedex'
  | 'honors'
  | 'bag'
  | 'relations'
  | 'quests';

interface PokemonRotomMvuProps {
  snapshot: MvuSnapshot | null;
  pokemonStarter?: PokemonStarterProfile;
  mcName: string;
  mcAvatarData?: string;
  sessionGallery?: MvuSessionImageOption[];
  storyDateLabel?: string;
  currentPageIndex: number;
  sourcePageIndex: number | null;
  isLiveStream?: boolean;
  onClose: () => void;
  onInjectAction?: (text: string) => void;
  onUpdateSnapshot?: (nextSnapshot: MvuSnapshot, notice?: string) => void;
  onUpdatePortrait?: (nextPortrait: string | null) => void;
  onDeleteInventoryItem?: (item: MvuInventoryItem, invIdx: number) => void;
  onDeleteRelation?: (name: string) => void;
  onDismissObjective?: (title: string) => void;
}

const PokeBallIcon = memo(function PokeBallIcon({
  sizeClass = 'h-3.5 w-3.5',
  title = 'Đã thu phục',
}: {
  sizeClass?: string;
  title?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`${sizeClass} shrink-0`}
      role="img"
      aria-label={title}
    >
      <title>{title}</title>
      <circle cx="12" cy="12" r="10.5" fill="#f8fafc" stroke="#18181b" strokeWidth="2" />
      <path d="M1.7 12A10.3 10.3 0 0 1 22.3 12Z" fill="#dc2626" />
      <line x1="1.5" y1="12" x2="22.5" y2="12" stroke="#18181b" strokeWidth="2.4" />
      <circle cx="12" cy="12" r="3.6" fill="#f8fafc" stroke="#18181b" strokeWidth="2" />
      <circle cx="12" cy="12" r="1.4" fill="#cbd5e1" />
    </svg>
  );
});

const PokemonSprite2D = memo(function PokemonSprite2D({
  dexId,
  species,
  isShiny = false,
  unseen = false,
  sizeClass = 'h-16 w-16',
}: {
  dexId: number;
  species: string;
  isShiny?: boolean;
  unseen?: boolean;
  sizeClass?: string;
}) {
  const [failed, setFailed] = useState(false);
  const src = getPokemonSpriteUrl(dexId, isShiny);

  if (unseen) {
    return (
      <div
        className={`flex ${sizeClass} items-center justify-center rounded-lg border border-dashed border-slate-700/70 bg-slate-900/60`}
        aria-label="Chưa từng gặp"
      >
        <span className="font-mono text-lg font-extrabold text-slate-500/70 select-none">
          ?
        </span>
      </div>
    );
  }

  if (!src || failed) {
    return (
      <div
        className={`flex ${sizeClass} items-center justify-center`}
        aria-label={species}
      >
        <div className="relative h-10 w-10 overflow-hidden rounded-full border-2 border-[#18181b] bg-slate-800">
          <div className="h-1/2 w-full bg-[#dc2626]" />
          <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-[#18181b]" />
          <div className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#18181b] bg-slate-100" />
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={species}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} select-none object-contain [image-rendering:pixelated]`}
    />
  );
});

const RotomShowMoreBar = memo(function RotomShowMoreBar({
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
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#0b1324] px-3 py-2 text-[11px]">
      <span className="text-slate-400 tabular-nums">
        Hiển thị {Math.min(visibleCount, total)}/{total} {noun}
      </span>
      <div className="flex items-center gap-2">
        {remaining > 0 && (
          <button
            type="button"
            onClick={() => onChangeCount(Math.min(total, visibleCount + step))}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#38bdf8]/50 bg-[#162b4a] px-2.5 text-[11px] font-semibold text-sky-100 hover:border-[#38bdf8]"
          >
            <ChevronDown className="h-3.5 w-3.5" />
            <span>Xem thêm {Math.min(step, remaining)}</span>
          </button>
        )}
        {isExpanded && (
          <button
            type="button"
            onClick={() => onChangeCount(initialLimit)}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-slate-700 bg-[#131f38] px-2.5 text-[11px] font-semibold text-slate-300 hover:text-white"
          >
            <ChevronUp className="h-3.5 w-3.5" />
            <span>Thu gọn</span>
          </button>
        )}
      </div>
    </div>
  );
});

const POKEMON_NON_FRIEND_NOISE_RE =
  /(?:bảng\s*xếp\s*hạng|\bbxh\b|top\s*\d+|giải\s*đấu\s*liên\s*minh|sự\s*kiện\s*hệ\s*thống)/i;

function powerRankBadgeClass(rank: MvuPokemonPowerRank): string {
  switch (rank) {
    case 'Đỉnh cao':
      return 'border-amber-400 bg-amber-500/20 text-amber-200';
    case 'Tinh anh':
      return 'border-violet-400 bg-violet-500/20 text-violet-200';
    case 'Chiến đấu':
      return 'border-sky-400 bg-sky-500/20 text-sky-200';
    default:
      return 'border-emerald-400/70 bg-emerald-500/15 text-emerald-200';
  }
}

function hpBarColorClass(pct: number): string {
  if (pct <= 22) return 'bg-red-500';
  if (pct <= 50) return 'bg-amber-400';
  return 'bg-emerald-400';
}

export function PokemonRotomMvu({
  snapshot,
  pokemonStarter,
  mcName,
  mcAvatarData,
  sessionGallery = [],
  storyDateLabel,
  currentPageIndex,
  sourcePageIndex,
  isLiveStream = false,
  onClose,
  onInjectAction,
  onUpdateSnapshot,
  onUpdatePortrait,
  onDeleteInventoryItem,
  onDeleteRelation,
  onDismissObjective,
}: PokemonRotomMvuProps) {
  const [activeTab, setActiveTab] = useState<RotomTabKey>('party');
  const [portraitPickerOpen, setPortraitPickerOpen] = useState(false);
  const [detailTarget, setDetailTarget] = useState<{
    unit: MvuPokemonUnit;
    source: 'party' | 'pc';
  } | null>(null);
  const [pokedexDetailEntry, setPokedexDetailEntry] =
    useState<MvuPokedexEntry | null>(null);
  const [dexFilter, setDexFilter] = useState<'all' | 'caught' | 'seen'>('all');
  const [dexSearch, setDexSearch] = useState('');
  const [pcVisible, setPcVisible] = useState(12);
  const [dexVisible, setDexVisible] = useState(15);
  const [bagVisible, setBagVisible] = useState(10);
  const [friendsVisible, setFriendsVisible] = useState(8);
  const [questsVisible, setQuestsVisible] = useState(8);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const fallbackPokemon = useMemo(
    () => buildStarterPokemonMetaFromProfile(pokemonStarter, storyDateLabel),
    [pokemonStarter, storyDateLabel],
  );

  const pk: MvuPokemonMeta = useMemo(() => {
    const live = snapshot?.pokemon;
    if (!live && fallbackPokemon) return fallbackPokemon;
    if (!live) {
      return {
        storyDate: storyDateLabel,
        region: 'Đại Lục Liên Minh',
        city: 'Chưa xác định',
        moneyLabel: snapshot?.vitals?.currency || '₽ 3.000',
        trainerRank: snapshot?.destiny.title || 'Tân Binh (Thẻ Xanh Nhạt)',
        careerPath: snapshot?.destiny.realm || 'Huấn luyện viên Pokémon',
        party: [],
        pcBox: [],
        pokedex: [],
        badges: [],
        ribbons: [],
        credits: [],
      };
    }
    return {
      ...fallbackPokemon,
      ...live,
      region: live.region || fallbackPokemon?.region || snapshot?.destiny.faction || 'Đại Lục Liên Minh',
      city: live.city || snapshot?.destiny.location || fallbackPokemon?.city || '',
      moneyLabel: live.moneyLabel || snapshot?.vitals?.currency || fallbackPokemon?.moneyLabel || '₽ 3.000',
      trainerRank: live.trainerRank || snapshot?.destiny.title || fallbackPokemon?.trainerRank || 'Tân Binh',
      careerPath: live.careerPath || snapshot?.destiny.realm || fallbackPokemon?.careerPath || 'Huấn luyện viên',
      ageStage: live.ageStage || fallbackPokemon?.ageStage,
      familyBackground: live.familyBackground || fallbackPokemon?.familyBackground,
      auraTalent: live.auraTalent || snapshot?.destiny.aptitude || fallbackPokemon?.auraTalent,
      party: live.party.length > 0 ? live.party : fallbackPokemon?.party || [],
      pcBox: live.pcBox || [],
      pokedex: live.pokedex.length > 0 ? live.pokedex : fallbackPokemon?.pokedex || [],
      badges: live.badges || [],
      ribbons: live.ribbons || [],
      credits: live.credits || [],
    };
  }, [snapshot, fallbackPokemon, storyDateLabel]);

  const trainerPortrait = snapshot?.portraitImage?.trim() || mcAvatarData?.trim() || '';
  const staminaStat = snapshot?.vitals?.hp || { current: 100, max: 100 };
  const staminaPct = getMvuVitalPercent(staminaStat);
  const staminaLabel =
    snapshot?.vitals?.condition ||
    snapshot?.destiny.bodyStatus ||
    (staminaPct >= 75 ? 'Sung mãn' : staminaPct >= 40 ? 'Hơi mệt' : 'Kiệt sức');

  const caughtCount = useMemo(
    () => pk.pokedex.filter((e) => e.status === 'caught').length,
    [pk.pokedex],
  );
  const seenCount = pk.pokedex.length;

  const filteredPokedex = useMemo(() => {
    if (activeTab !== 'pokedex') return [];
    const q = dexSearch.trim().toLowerCase();
    return pk.pokedex.filter((entry) => {
      if (dexFilter === 'caught' && entry.status !== 'caught') return false;
      if (dexFilter === 'seen' && entry.status !== 'seen') return false;
      if (q) {
        const hay = `${entry.species} ${entry.dexId} ${formatDexNumber(entry.dexId)} ${(entry.types || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeTab, pk.pokedex, dexFilter, dexSearch]);

  const inventory = snapshot?.inventory || [];
  const friends = useMemo(
    () =>
      (snapshot?.relations || []).filter(
        (r) =>
          !r.isDeceased &&
          !POKEMON_NON_FRIEND_NOISE_RE.test(
            `${r.name} ${r.kind || ''} ${r.statusNote || ''}`,
          ),
      ),
    [snapshot?.relations],
  );
  const objectives = snapshot?.objectives || [];
  const honorsCount = pk.badges.length + pk.ribbons.length + pk.credits.length;

  const flashBanner = (msg: string) => {
    setStatusBanner(msg);
    window.setTimeout(() => {
      setStatusBanner((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const buildBaseSnapshotForMutation = (): MvuSnapshot => {
    if (snapshot) return snapshot;
    return {
      destiny: {
        name: mcName,
        title: pk.trainerRank || 'Huấn luyện viên Liên Minh',
        realm: pk.careerPath || 'Chinh phục Hội quán',
        faction: pk.region || 'Đại Lục Liên Minh',
        location: pk.city || pk.region || 'Đại Lục Liên Minh',
        aptitude: pk.auraTalent || 'Bình thường',
        fortune: pk.familyBackground || 'Gia đình bình thường',
      },
      vitals: {
        hp: staminaStat,
        currency: pk.moneyLabel,
      },
      techniques: [],
      inventory: [],
      relations: [],
      pokemon: pk,
    };
  };

  const handleMoveToPc = (unit: MvuPokemonUnit) => {
    if (!onUpdateSnapshot) {
      onInjectAction?.(
        `Tôi kết nối Máy tính Kho PC để gửi ${unit.nickname || unit.species} (Lv.${unit.level}) vào Kho lưu trữ.`,
      );
      onClose();
      return;
    }
    if (pk.party.length <= 1) {
      flashBanner('Cần giữ lại ít nhất 1 Pokémon trong Đội Hình đồng hành.');
      return;
    }
    const baseSnap = buildBaseSnapshotForMutation();
    const curPk = baseSnap.pokemon || pk;
    const nextParty = curPk.party.filter((p) => p.id !== unit.id);
    const alreadyInPc = curPk.pcBox.some((p) => p.id === unit.id);
    const nextPc = alreadyInPc ? curPk.pcBox : [unit, ...curPk.pcBox];
    const msg = `Đã gửi ${unit.nickname || unit.species} vào Kho PC.`;
    onUpdateSnapshot(
      {
        ...baseSnap,
        pokemon: {
          ...curPk,
          party: nextParty,
          pcBox: nextPc,
        },
      },
      msg,
    );
    setDetailTarget(null);
    flashBanner(msg);
  };

  const handleMoveToParty = (unit: MvuPokemonUnit) => {
    if (pk.party.length >= 6) {
      flashBanner('Đội Hình đã đủ 6 Pokémon. Hãy cất 1 con vào Kho PC trước.');
      return;
    }
    if (!onUpdateSnapshot) {
      onInjectAction?.(
        `Tôi rút ${unit.nickname || unit.species} (Lv.${unit.level}) từ Kho PC đưa vào Đội Hình chính.`,
      );
      onClose();
      return;
    }
    const baseSnap = buildBaseSnapshotForMutation();
    const curPk = baseSnap.pokemon || pk;
    if (curPk.party.length >= 6) return;
    const nextPc = curPk.pcBox.filter((p) => p.id !== unit.id);
    const nextParty = [...curPk.party, unit];
    const msg = `Đã đưa ${unit.nickname || unit.species} vào Đội Hình (${Math.min(6, nextParty.length)}/6).`;
    onUpdateSnapshot(
      {
        ...baseSnap,
        pokemon: {
          ...curPk,
          party: nextParty,
          pcBox: nextPc,
        },
      },
      msg,
    );
    setDetailTarget(null);
    flashBanner(msg);
  };

  const tabs: Array<{ key: RotomTabKey; label: string; count?: string }> = [
    { key: 'party', label: 'Đội Hình', count: `${pk.party.length}/6` },
    { key: 'pc', label: 'Kho PC', count: String(pk.pcBox.length) },
    { key: 'pokedex', label: 'Pokédex', count: `${caughtCount}/${seenCount}` },
    { key: 'honors', label: 'Huy Hiệu & Ruy Băng', count: String(honorsCount) },
    { key: 'bag', label: 'Túi Đồ', count: String(inventory.length) },
    { key: 'relations', label: 'Bạn Bè', count: String(friends.length) },
    { key: 'quests', label: 'Nhiệm Vụ', count: String(objectives.length) },
  ];

  const showAura =
    Boolean(pk.auraTalent) && !/^không\s*có/i.test(pk.auraTalent || '');

  return (
    <div
      className="fixed inset-0 z-[92] flex items-end justify-center bg-black/80 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Máy Pokédex Rotom — Rotom Pokédex OS"
      onClick={onClose}
    >
      {/* Rotom Red Hardware Shell — ZERO backdrop-blur for 60fps iOS */}
      <div
        className="flex h-[94dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl border-2 border-[#18181b] bg-[#dc2626] p-2 shadow-2xl sm:h-[89dvh] sm:rounded-2xl sm:p-2.5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Hardware Bezel (Rotom Red + Optical Lens + Close) */}
        <div className="flex items-center justify-between gap-2 px-1.5 pb-2 pt-0.5 text-white">
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#18181b] bg-[#38bdf8]"
            >
              <div className="h-3 w-3 rounded-full bg-white" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-extrabold tracking-wide text-white sm:text-base">
                MÁY POKÉDEX ROTOM
              </h2>
              <div className="truncate text-[11px] font-medium text-red-100">
                Rotom Pokédex OS · Đại Lục Liên Minh
                {sourcePageIndex !== null && sourcePageIndex !== currentPageIndex
                  ? ` · Dữ liệu trang ${sourcePageIndex + 1}`
                  : isLiveStream
                    ? ' · Đang đồng bộ'
                    : ''}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng Máy Pokédex Rotom"
            className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg border-2 border-[#18181b] bg-[#18181b] text-white transition-colors hover:bg-[#27272a]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Inner Electronic Deep Navy Screen (#0f172a) with Sky Cyan Border (#38bdf8) */}
        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border-2 border-[#38bdf8] bg-[#0f172a] text-slate-100">
          {/* Header Thẻ Liên Đoàn (Trainer ID Card) */}
          <div className="shrink-0 border-b border-[#38bdf8]/30 bg-[#131f38] px-3.5 py-3 sm:px-4">
            <div className="flex items-start gap-3">
              {/* Clickable Trainer Portrait Frame */}
              <button
                type="button"
                onClick={() => setPortraitPickerOpen(true)}
                title="Chạm để gắn hoặc đổi ảnh Chân Dung Huấn Luyện Viên"
                className="group relative h-20 w-16 shrink-0 overflow-hidden rounded-lg border-2 border-[#38bdf8]/75 bg-[#0b1324] sm:h-24 sm:w-20"
              >
                {trainerPortrait ? (
                  <ResolvedAvatarImage
                    src={trainerPortrait}
                    keyHint="pokemon_rotom_trainer_portrait"
                    alt={mcName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-slate-400">
                    <UserRound className="h-7 w-7 text-[#38bdf8]/70" />
                    <span className="text-[9px] font-semibold">Ảnh HLV</span>
                  </div>
                )}
                <span className="absolute bottom-1 right-1 flex h-6 w-6 items-center justify-center rounded-md border border-[#18181b] bg-[#dc2626] text-white">
                  <Camera className="h-3.5 w-3.5" />
                </span>
              </button>

              {/* Trainer Core Metadata */}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <div className="min-w-0">
                    <div className="truncate text-base font-bold text-white sm:text-lg">
                      {mcName || 'Huấn Luyện Viên'}
                    </div>
                    <div className="text-xs font-semibold text-[#38bdf8]">
                      {pk.trainerRank || 'Tân Binh'}
                      {pk.careerPath ? ` · ${pk.careerPath}` : ''}
                    </div>
                  </div>
                  <div className="shrink-0 rounded-md border border-amber-400/50 bg-[#1c2333] px-2.5 py-1 font-mono text-xs font-bold text-amber-300 tabular-nums">
                    {pk.moneyLabel || '₽ 3.000'}
                  </div>
                </div>

                {/* Location & Date line */}
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-300">
                  <span className="inline-flex items-center gap-1 text-sky-200">
                    <MapPin className="h-3 w-3 shrink-0 text-[#38bdf8]" />
                    <span>
                      {[pk.city, pk.region].filter(Boolean).join(' · ') ||
                        'Đại Lục Liên Minh'}
                    </span>
                  </span>
                  {(pk.storyDate || storyDateLabel) && (
                    <>
                      <span className="text-slate-600" aria-hidden="true">·</span>
                      <span className="tabular-nums text-slate-400">
                        {pk.storyDate || storyDateLabel}
                      </span>
                    </>
                  )}
                </div>

                {/* Age, Family Background & Aura */}
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400">
                  {pk.ageStage && <span>{pk.ageStage}</span>}
                  {pk.ageStage && pk.familyBackground && (
                    <span className="text-slate-600" aria-hidden="true">·</span>
                  )}
                  {pk.familyBackground && <span>Gia thế: {pk.familyBackground}</span>}
                  {showAura && (
                    <>
                      <span className="text-slate-600" aria-hidden="true">·</span>
                      <span className="font-semibold text-cyan-300">
                        Aura: {pk.auraTalent}
                      </span>
                    </>
                  )}
                </div>

                {/* Trainer Stamina Bar */}
                <div className="mt-2">
                  <div className="mb-1 flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-300">
                      Thể lực Huấn luyện viên ({staminaLabel})
                    </span>
                    <span className="font-mono font-bold text-sky-200 tabular-nums">
                      {staminaStat.current}/{staminaStat.max} ({staminaPct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full transition-transform ${hpBarColorClass(staminaPct)}`}
                      style={{ width: `${staminaPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Wrapping Tab Bar (flex-wrap, zero vertical clipping, comfortable padding) */}
          <div
            role="tablist"
            aria-label="Các mục Máy Pokédex Rotom"
            className="flex shrink-0 flex-wrap gap-1.5 border-b border-slate-800 bg-[#0b1324] px-3 py-2"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.key)}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold leading-normal transition-colors ${
                    active
                      ? 'border-[#38bdf8] bg-[#dc2626] text-white'
                      : 'border-slate-700/80 bg-[#131f38] text-slate-300 hover:border-[#38bdf8]/60 hover:text-white'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        active ? 'text-red-100' : 'text-[#38bdf8]'
                      }`}
                    >
                      ({tab.count})
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Inline Notification Strip (for PC/Party swap feedback) */}
          {statusBanner && (
            <div className="shrink-0 border-b border-[#38bdf8]/40 bg-[#162b4a] px-4 py-2 text-xs font-semibold text-sky-100">
              {statusBanner}
            </div>
          )}

          {/* Scrollable Tab Viewport */}
          <div className="min-h-0 flex-1 overflow-y-auto p-3.5 sm:p-4">
            {/* TAB 1: ĐỘI HÌNH (6) */}
            {activeTab === 'party' && (
              <div className="space-y-3">
                {pk.party.length === 0 ? (
                  <div className="rounded-xl border border-slate-800 bg-[#131f38] p-6 text-center text-sm text-slate-400">
                    Đội hình hiện chưa có Pokémon nào. Hãy bắt đầu hành trình hoặc kiểm tra Kho PC.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {pk.party.map((unit) => {
                      const hpPct = getMvuVitalPercent(unit.hp);
                      const expPct = Math.max(
                        0,
                        Math.min(100, Math.round(unit.expPercent || 0)),
                      );
                      const rank = computePokemonPowerRank(
                        unit.level,
                        unit.baseStats,
                        unit.powerRank,
                      );
                      const displayTitle = unit.nickname
                        ? `${unit.nickname} (${unit.species})`
                        : unit.species;

                      return (
                        <div
                          key={unit.id}
                          className="flex flex-col justify-between rounded-xl border border-[#38bdf8]/30 bg-[#131f38] p-3 transition-colors hover:border-[#38bdf8]/75"
                        >
                          {/* Clickable Main Area -> Opens 6-Stat Detail Drawer */}
                          <button
                            type="button"
                            onClick={() =>
                              setDetailTarget({ unit, source: 'party' })
                            }
                            className="w-full text-left"
                          >
                            <div className="flex items-start gap-3">
                              {/* 2D Sprite Box */}
                              <div className="relative flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-lg border border-slate-700/90 bg-[#0b1324]">
                                <PokemonSprite2D
                                  dexId={unit.dexId}
                                  species={unit.species}
                                  isShiny={unit.isShiny}
                                  sizeClass="h-16 w-16"
                                />
                                {unit.isShiny && (
                                  <span
                                    title="Pokémon Shiny"
                                    className="absolute right-1 top-1 text-amber-300"
                                  >
                                    <Sparkles className="h-3.5 w-3.5" />
                                  </span>
                                )}
                                <span className="absolute bottom-0.5 left-1 font-mono text-[9px] text-slate-400 tabular-nums">
                                  {formatDexNumber(unit.dexId)}
                                </span>
                              </div>

                              {/* Name, Gender, Level, Rank, Types */}
                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5">
                                      <span className="truncate text-sm font-bold text-white">
                                        {displayTitle}
                                      </span>
                                      {unit.gender && unit.gender !== '—' && (
                                        <span
                                          className={`shrink-0 text-xs font-extrabold ${
                                            unit.gender === '♂'
                                              ? 'text-sky-400'
                                              : 'text-rose-400'
                                          }`}
                                        >
                                          {unit.gender}
                                        </span>
                                      )}
                                    </div>
                                    <div className="mt-1 flex flex-wrap items-center gap-1">
                                      {unit.types.map((t) => {
                                        const st = resolvePokemonTypeStyle(t);
                                        return (
                                          <span
                                            key={t}
                                            style={{
                                              backgroundColor: st.bg,
                                              color: st.text,
                                            }}
                                            className="rounded px-1.5 py-0.5 text-[10px] font-semibold leading-none"
                                          >
                                            {st.en}
                                          </span>
                                        );
                                      })}
                                      <span
                                        className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold leading-none ${powerRankBadgeClass(rank)}`}
                                      >
                                        {rank}
                                      </span>
                                    </div>
                                  </div>

                                  <div className="shrink-0 font-mono text-sm font-extrabold text-[#38bdf8] tabular-nums">
                                    Lv.{unit.level}
                                  </div>
                                </div>

                                {/* HP Bar */}
                                <div className="mt-2">
                                  <div className="flex items-center justify-between text-[10px]">
                                    <span className="font-bold text-slate-300">
                                      HP
                                    </span>
                                    <span className="font-mono text-slate-200 tabular-nums">
                                      {unit.hp.current}/{unit.hp.max}
                                    </span>
                                  </div>
                                  <div className="mt-0.5 h-2 w-full overflow-hidden rounded-full bg-slate-900">
                                    <div
                                      className={`h-full ${hpBarColorClass(hpPct)}`}
                                      style={{ width: `${hpPct}%` }}
                                    />
                                  </div>
                                </div>

                                {/* Slim EXP Bar right below HP */}
                                <div className="mt-1.5">
                                  <div className="flex items-center justify-between text-[10px]">
                                    <span className="font-semibold text-sky-300">
                                      EXP tới Lv.{Math.min(100, unit.level + 1)}
                                    </span>
                                    <span className="font-mono text-sky-200 tabular-nums">
                                      {expPct}%
                                    </span>
                                  </div>
                                  <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
                                    <div
                                      className="h-full bg-[#38bdf8]"
                                      style={{ width: `${expPct}%` }}
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Evolution + Friendship + Ability + Held Item */}
                            <div className="mt-2.5 space-y-1 border-t border-slate-800 pt-2 text-[11px] text-slate-300">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span>
                                  Tiến hóa:{' '}
                                  <strong className="text-sky-200">
                                    {unit.evolutionHint || 'Chưa rõ'}
                                  </strong>
                                </span>
                                {unit.friendship !== undefined && (
                                  <span className="inline-flex items-center gap-1 font-mono text-rose-300 tabular-nums">
                                    <Heart className="h-3 w-3 fill-rose-400 text-rose-400" />
                                    {unit.friendship}
                                  </span>
                                )}
                              </div>
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-slate-400">
                                {unit.ability && (
                                  <span>
                                    Đặc tính:{' '}
                                    <span className="text-slate-200">
                                      {unit.ability}
                                    </span>
                                  </span>
                                )}
                                {unit.ability && unit.heldItem && (
                                  <span aria-hidden="true">·</span>
                                )}
                                {unit.heldItem && (
                                  <span>
                                    Vật phẩm:{' '}
                                    <span className="text-amber-200">
                                      {unit.heldItem}
                                    </span>
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* 4 Moves */}
                            {unit.moves.length > 0 && (
                              <div className="mt-2 grid grid-cols-2 gap-1">
                                {unit.moves.slice(0, 4).map((mv, i) => (
                                  <div
                                    key={`${mv}-${i}`}
                                    className="truncate rounded border border-slate-700/80 bg-[#0b1324] px-2 py-1 text-[11px] font-medium text-slate-100"
                                  >
                                    {mv}
                                  </div>
                                ))}
                              </div>
                            )}
                          </button>

                          {/* Footer Actions: View 6 Stats + Move to PC Box */}
                          <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-800 pt-2">
                            <button
                              type="button"
                              onClick={() =>
                                setDetailTarget({ unit, source: 'party' })
                              }
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#38bdf8]/40 bg-[#0b1324] px-2.5 text-[11px] font-semibold text-sky-200 transition-colors hover:bg-[#162a47]"
                            >
                              <Zap className="h-3.5 w-3.5 text-[#38bdf8]" />
                              <span>Chi tiết &amp; 6 Chỉ Số</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveToPc(unit)}
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 text-[11px] font-semibold text-slate-300 transition-colors hover:border-amber-400/60 hover:text-amber-200"
                            >
                              <Box className="h-3.5 w-3.5" />
                              <span>Cất vào Kho PC</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: KHO PC (PC STORAGE BOX) */}
            {activeTab === 'pc' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                  <span>
                    Kho Pokémon dự bị tại Trung tâm Pokémon (Đội hình hiện tại:{' '}
                    <strong className="font-mono text-[#38bdf8]">
                      {pk.party.length}/6
                    </strong>
                    )
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Chạm vào thẻ để xem 6 chỉ số hoặc đưa vào Đội Hình
                  </span>
                </div>

                {pk.pcBox.length === 0 ? (
                  <div className="rounded-xl border border-slate-800 bg-[#131f38] p-6 text-center text-sm text-slate-400">
                    Kho PC đang trống. Từ Pokémon thứ 7 thu phục được hoặc Pokémon gửi cất sẽ hiển thị tại đây kèm ảnh sprite 2D.
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                      {pk.pcBox.slice(0, pcVisible).map((unit) => {
                        const rank = computePokemonPowerRank(
                          unit.level,
                          unit.baseStats,
                          unit.powerRank,
                        );
                        return (
                          <button
                            key={unit.id}
                            type="button"
                            onClick={() =>
                              setDetailTarget({ unit, source: 'pc' })
                            }
                            className="flex flex-col items-center rounded-xl border border-slate-700/80 bg-[#131f38] p-2.5 text-center transition-colors hover:border-[#38bdf8]"
                          >
                            <div className="relative flex h-16 w-16 items-center justify-center">
                              <PokemonSprite2D
                                dexId={unit.dexId}
                                species={unit.species}
                                isShiny={unit.isShiny}
                                sizeClass="h-16 w-16"
                              />
                              {unit.isShiny && (
                                <Sparkles className="absolute right-0 top-0 h-3.5 w-3.5 text-amber-300" />
                              )}
                            </div>
                            <div className="mt-1 w-full truncate text-xs font-bold text-white">
                              {unit.nickname || unit.species}
                            </div>
                            <div className="mt-0.5 font-mono text-[11px] font-semibold text-[#38bdf8] tabular-nums">
                              Lv.{unit.level} · {rank}
                            </div>
                            <div className="mt-1 flex flex-wrap justify-center gap-1">
                              {unit.types.map((t) => {
                                const st = resolvePokemonTypeStyle(t);
                                return (
                                  <span
                                    key={t}
                                    style={{
                                      backgroundColor: st.bg,
                                      color: st.text,
                                    }}
                                    className="rounded px-1.5 py-0.5 text-[9px] font-semibold leading-none"
                                  >
                                    {st.en}
                                  </span>
                                );
                              })}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    <RotomShowMoreBar
                      total={pk.pcBox.length}
                      visibleCount={pcVisible}
                      step={12}
                      initialLimit={12}
                      noun="Pokémon trong Kho PC"
                      onChangeCount={setPcVisible}
                    />
                  </>
                )}
              </div>
            )}

            {/* TAB 3: POKÉDEX (GEN 1-9 2D SPRITE GRID) */}
            {activeTab === 'pokedex' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {(
                      [
                        { id: 'all', label: `Tất cả (${seenCount})` },
                        { id: 'caught', label: `Đã bắt (${caughtCount})` },
                        {
                          id: 'seen',
                          label: `Đã gặp (${Math.max(0, seenCount - caughtCount)})`,
                        },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          setDexFilter(f.id);
                          setDexVisible(15);
                        }}
                        className={`min-h-[34px] rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                          dexFilter === f.id
                            ? 'border-[#38bdf8] bg-[#162b4a] text-white'
                            : 'border-slate-700 bg-[#131f38] text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <div className="relative min-w-[180px] flex-1 sm:max-w-xs">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={dexSearch}
                      onChange={(e) => {
                        setDexSearch(e.target.value);
                        setDexVisible(15);
                      }}
                      placeholder="Tìm tên loài hoặc mã #025..."
                      className="min-h-[36px] w-full rounded-lg border border-slate-700 bg-[#0b1324] pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
                    />
                  </div>
                </div>

                {filteredPokedex.length === 0 ? (
                  <div className="rounded-xl border border-slate-800 bg-[#131f38] p-6 text-center text-sm text-slate-400">
                    Chưa có mục Pokédex nào khớp bộ lọc. Gặp hoặc thu phục Pokémon mới trong truyện để tự động ghi nhận!
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                      {filteredPokedex.slice(0, dexVisible).map((entry) => {
                        const isCaught = entry.status === 'caught';
                        const isUnseen =
                          (entry.status as string) === 'unseen' ||
                          (!entry.dexId && !entry.species);
                        return (
                          <button
                            key={`${entry.dexId}-${entry.species}`}
                            type="button"
                            onClick={() => setPokedexDetailEntry(entry)}
                            className={`group relative flex flex-col items-center rounded-xl border p-2 text-center transition-colors ${
                              isCaught
                                ? 'border-[#38bdf8]/45 bg-[#131f38] hover:border-[#38bdf8]'
                                : 'border-slate-700/80 bg-[#0f192d] hover:border-slate-500'
                            }`}
                          >
                            {entry.isShiny && !isUnseen && (
                              <span
                                title="Pokémon Shiny"
                                className="absolute right-1.5 top-1.5 text-amber-300"
                              >
                                <Sparkles className="h-3 w-3" />
                              </span>
                            )}

                            <PokemonSprite2D
                              dexId={entry.dexId}
                              species={entry.species}
                              isShiny={entry.isShiny}
                              unseen={isUnseen}
                              sizeClass="h-14 w-14"
                            />
                            <div className="mt-0.5 flex items-center justify-center gap-1">
                              {isCaught && (
                                <PokeBallIcon
                                  sizeClass="h-3.5 w-3.5"
                                  title="Đã bắt"
                                />
                              )}
                              <span className="font-mono text-[10px] font-bold text-[#38bdf8] tabular-nums">
                                {formatDexNumber(entry.dexId)}
                              </span>
                            </div>
                            <div className="w-full truncate text-xs font-semibold text-slate-100">
                              {isUnseen ? '???' : entry.species}
                            </div>
                            <span
                              className={`mt-1 inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-semibold leading-none ${
                                isCaught
                                  ? 'border border-emerald-400/35 bg-emerald-500/15 text-emerald-200'
                                  : isUnseen
                                    ? 'border border-slate-700/60 bg-slate-900/70 text-slate-500'
                                    : 'border border-slate-700/80 bg-slate-800/75 text-slate-300'
                              }`}
                            >
                              {isCaught
                                ? 'Đã bắt'
                                : isUnseen
                                  ? 'Chưa gặp'
                                  : 'Đã gặp'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <RotomShowMoreBar
                      total={filteredPokedex.length}
                      visibleCount={dexVisible}
                      step={15}
                      initialLimit={15}
                      noun="mục Pokédex"
                      onChangeCount={setDexVisible}
                    />
                  </>
                )}
              </div>
            )}

            {/* TAB 4: HUY HIỆU & RUY BĂNG */}
            {activeTab === 'honors' && (
              <div className="space-y-4">
                {/* Gym Badges */}
                <section className="rounded-xl border border-slate-800 bg-[#131f38] p-3.5">
                  <h3 className="flex items-center gap-2 text-xs font-bold text-amber-300">
                    <Shield className="h-4 w-4" />
                    <span>Huy Hiệu Hội Quán (Gym Badges · {pk.badges.length})</span>
                  </h3>
                  {pk.badges.length === 0 ? (
                    <p className="mt-2 text-xs text-slate-400">
                      Chưa giành Huy Hiệu Hội Quán nào. Hãy khiêu chiến các Chủ Hội Quán trên 5 Đại Khu.
                    </p>
                  ) : (
                    <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {pk.badges.map((b, i) => (
                        <div
                          key={`${b.name}-${i}`}
                          className="rounded-lg border border-amber-400/35 bg-[#0b1324] p-2.5"
                        >
                          <div className="text-xs font-bold text-amber-200">
                            {b.name}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-400">
                            {[b.location, b.issuer, b.earnedAt]
                              .filter(Boolean)
                              .join(' · ') || 'Hội Quán Liên Đoàn'}
                          </div>
                          {b.note && (
                            <div className="mt-1 text-[11px] text-slate-300">
                              {b.note}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Contest Ribbons */}
                <section className="rounded-xl border border-slate-800 bg-[#131f38] p-3.5">
                  <h3 className="flex items-center gap-2 text-xs font-bold text-rose-300">
                    <Award className="h-4 w-4" />
                    <span>Ruy Băng Contest (Contest Ribbons · {pk.ribbons.length})</span>
                  </h3>
                  {pk.ribbons.length === 0 ? (
                    <p className="mt-2 text-xs text-slate-400">
                      Chưa giành Ruy Băng Trình Diễn nào. Thu thập đủ 5 Ruy Băng để dự Lễ Hội Lớn (Grand Festival).
                    </p>
                  ) : (
                    <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {pk.ribbons.map((r, i) => (
                        <div
                          key={`${r.name}-${i}`}
                          className="rounded-lg border border-rose-400/35 bg-[#0b1324] p-2.5"
                        >
                          <div className="text-xs font-bold text-rose-200">
                            {r.name}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-400">
                            {[r.location, r.earnedAt]
                              .filter(Boolean)
                              .join(' · ') || 'Nhà hát Pokémon Contest'}
                          </div>
                          {r.note && (
                            <div className="mt-1 text-[11px] text-slate-300">
                              {r.note}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Academy Credits */}
                <section className="rounded-xl border border-slate-800 bg-[#131f38] p-3.5">
                  <h3 className="flex items-center gap-2 text-xs font-bold text-[#38bdf8]">
                    <GraduationCap className="h-4 w-4" />
                    <span>
                      Tín Chỉ Học Viện / Đại Học Pokémon ({pk.credits.length})
                      {pk.academyCredits ? ` · ${pk.academyCredits}` : ''}
                    </span>
                  </h3>
                  {pk.credits.length === 0 ? (
                    <p className="mt-2 text-xs text-slate-400">
                      Chưa ghi nhận tín chỉ học phần hoặc chứng nhận học viện (Đại học Uva/Naranja, Blueberry, Celadon, Lumiose, Jubilife...).
                    </p>
                  ) : (
                    <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {pk.credits.map((c, i) => (
                        <div
                          key={`${c.name}-${i}`}
                          className="rounded-lg border border-[#38bdf8]/35 bg-[#0b1324] p-2.5"
                        >
                          <div className="text-xs font-bold text-sky-200">
                            {c.name}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-400">
                            {[c.location, c.issuer, c.earnedAt]
                              .filter(Boolean)
                              .join(' · ') || 'Đại Học Pokémon'}
                          </div>
                          {c.note && (
                            <div className="mt-1 text-[11px] text-slate-300">
                              {c.note}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* TAB 5: TÚI ĐỒ */}
            {activeTab === 'bag' && (
              <div className="space-y-2.5">
                {inventory.length === 0 ? (
                  <div className="rounded-xl border border-slate-800 bg-[#131f38] p-6 text-center text-sm text-slate-400">
                    Túi đồ hiện đang trống (Poké Ball, Potion, Cần câu Old/Good/Super Rod, Berry, Đá tiến hóa...).
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {inventory.slice(0, bagVisible).map((item, idx) => (
                        <div
                          key={`${item.name}-${idx}`}
                          className="flex items-start justify-between gap-2 rounded-xl border border-slate-800 bg-[#131f38] p-3"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <Backpack className="h-3.5 w-3.5 shrink-0 text-[#38bdf8]" />
                              <span className="truncate text-xs font-bold text-white">
                                {item.name}
                              </span>
                              {item.quantity !== undefined && (
                                <span className="font-mono text-xs font-bold text-amber-300 tabular-nums">
                                  x{item.quantity}
                                </span>
                              )}
                            </div>
                            {item.category && (
                              <div className="mt-0.5 text-[10px] font-medium text-[#38bdf8]/90">
                                {item.category}
                              </div>
                            )}
                            {item.effect && (
                              <div className="mt-1 text-[11px] text-slate-300">
                                {item.effect}
                              </div>
                            )}
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            {onInjectAction && (
                              <button
                                type="button"
                                onClick={() => {
                                  onInjectAction(`Tôi lấy ra sử dụng ${item.name}.`);
                                  onClose();
                                }}
                                className="min-h-[32px] rounded-md border border-[#38bdf8]/40 bg-[#0b1324] px-2 text-[11px] font-semibold text-sky-200 hover:bg-[#162b4a]"
                              >
                                Dùng
                              </button>
                            )}
                            {onDeleteInventoryItem && (
                              <button
                                type="button"
                                onClick={() => onDeleteInventoryItem(item, idx)}
                                aria-label={`Xóa ${item.name}`}
                                className="flex min-h-[32px] min-w-[32px] items-center justify-center rounded-md border border-slate-700 bg-slate-900 text-slate-400 hover:border-red-500/60 hover:text-red-300"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    <RotomShowMoreBar
                      total={inventory.length}
                      visibleCount={bagVisible}
                      step={10}
                      initialLimit={10}
                      noun="vật phẩm"
                      onChangeCount={setBagVisible}
                    />
                  </>
                )}
              </div>
            )}

            {/* TAB 6: BẠN BÈ (Bạn bè, đồng hành, Giáo sư, Thủ lĩnh Gym & đối thủ thân thiết) */}
            {activeTab === 'relations' && (
              <div className="space-y-2.5">
                {friends.length === 0 ? (
                  <div className="rounded-xl border border-slate-800 bg-[#131f38] p-6 text-center text-sm text-slate-400">
                    Chưa có bạn bè, bạn đồng hành, Giáo sư, Thủ lĩnh Hội Quán hay đối thủ thân thiết nào được ghi nhận.
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {friends.slice(0, friendsVisible).map((rel, idx) => (
                        <div
                          key={`${rel.name}-${idx}`}
                          className="rounded-xl border border-slate-800 bg-[#131f38] p-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <Users className="h-3.5 w-3.5 shrink-0 text-[#38bdf8]" />
                                <span className="truncate text-xs font-bold text-white">
                                  {rel.name}
                                </span>
                              </div>
                              <div className="mt-0.5 text-[11px] text-slate-400">
                                {[rel.kind, rel.faction, rel.location]
                                  .filter(Boolean)
                                  .join(' · ')}
                              </div>
                            </div>
                            {rel.affinity !== undefined && (
                              <span className="shrink-0 font-mono text-xs font-bold text-sky-300 tabular-nums">
                                {rel.affinity >= 0 ? `+${rel.affinity}` : rel.affinity}
                              </span>
                            )}
                          </div>
                          {(rel.attitude || rel.statusNote) && (
                            <div className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                              {rel.attitude ? `${rel.attitude}` : ''}
                              {rel.attitude && rel.statusNote ? ' — ' : ''}
                              {rel.statusNote || ''}
                            </div>
                          )}
                          {onDeleteRelation && (
                            <div className="mt-2 flex justify-end">
                              <button
                                type="button"
                                onClick={() => onDeleteRelation(rel.name)}
                                className="inline-flex min-h-[28px] items-center gap-1 rounded border border-slate-700 px-2 text-[10px] text-slate-400 hover:border-red-500/60 hover:text-red-300"
                              >
                                <Trash2 className="h-3 w-3" />
                                <span>Xóa</span>
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                    <RotomShowMoreBar
                      total={friends.length}
                      visibleCount={friendsVisible}
                      step={8}
                      initialLimit={8}
                      noun="bạn bè"
                      onChangeCount={setFriendsVisible}
                    />
                  </>
                )}
              </div>
            )}

            {/* TAB 7: NHIỆM VỤ */}
            {activeTab === 'quests' && (
              <div className="space-y-2.5">
                {objectives.length === 0 ? (
                  <div className="rounded-xl border border-slate-800 bg-[#131f38] p-6 text-center text-sm text-slate-400">
                    Chưa có nhiệm vụ, lịch thi học viện, giải đấu hay mục tiêu đang theo dõi.
                  </div>
                ) : (
                  <>
                    {objectives.slice(0, questsVisible).map((obj, idx) => (
                      <div
                        key={`${obj.title}-${idx}`}
                        className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-[#131f38] p-3"
                      >
                        <div className="flex min-w-0 items-start gap-2">
                          {obj.status === 'completed' ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                          ) : (
                            <ClipboardList className="mt-0.5 h-4 w-4 shrink-0 text-[#38bdf8]" />
                          )}
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white">
                              {obj.title}
                            </div>
                            {(obj.progress || obj.location || obj.kind) && (
                              <div className="mt-0.5 text-[11px] text-slate-300">
                                {[obj.kind, obj.location, obj.progress]
                                  .filter(Boolean)
                                  .join(' · ')}
                              </div>
                            )}
                          </div>
                        </div>
                        {onDismissObjective && (
                          <button
                            type="button"
                            onClick={() => onDismissObjective(obj.title)}
                            className="shrink-0 rounded border border-slate-700 px-2 py-1 text-[10px] font-semibold text-slate-400 hover:text-white"
                          >
                            Ẩn
                          </button>
                        )}
                      </div>
                    ))}
                    <RotomShowMoreBar
                      total={objectives.length}
                      visibleCount={questsVisible}
                      step={8}
                      initialLimit={8}
                      noun="nhiệm vụ"
                      onChangeCount={setQuestsVisible}
                    />
                  </>
                )}
              </div>
            )}
          </div>

          {/* Pokémon Detail Overlay (6-Stat Grid + EXP + Evolution + Swap Action) */}
          {detailTarget && (
            <div
              className="absolute inset-0 z-20 flex items-end justify-center bg-black/75 p-2 sm:items-center sm:p-4"
              onClick={() => setDetailTarget(null)}
            >
              {(() => {
                const u = detailTarget.unit;
                const stats =
                  u.baseStats || estimateDefaultPokemonStats(u.level);
                const rank = computePokemonPowerRank(
                  u.level,
                  stats,
                  u.powerRank,
                );
                const hpPct = getMvuVitalPercent(u.hp);
                const expPct = Math.max(
                  0,
                  Math.min(100, Math.round(u.expPercent || 0)),
                );
                const statRows = [
                  { label: 'HP', val: stats.hp, bar: 'bg-emerald-400' },
                  { label: 'Công', val: stats.atk, bar: 'bg-orange-400' },
                  { label: 'Thủ', val: stats.def, bar: 'bg-amber-400' },
                  { label: 'Công ĐB', val: stats.spa, bar: 'bg-sky-400' },
                  { label: 'Thủ ĐB', val: stats.spd, bar: 'bg-teal-400' },
                  { label: 'Tốc', val: stats.spe, bar: 'bg-pink-400' },
                ];
                const bst =
                  stats.hp +
                  stats.atk +
                  stats.def +
                  stats.spa +
                  stats.spd +
                  stats.spe;

                return (
                  <div
                    className="max-h-[88%] w-full max-w-lg overflow-y-auto rounded-xl border-2 border-[#38bdf8] bg-[#0f172a] p-4 text-slate-100 shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
                      <div className="flex items-center gap-3">
                        <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-[#131f38]">
                          <PokemonSprite2D
                            dexId={u.dexId}
                            species={u.species}
                            isShiny={u.isShiny}
                            sizeClass="h-18 w-18"
                          />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-[#38bdf8] tabular-nums">
                            <PokeBallIcon
                              sizeClass="h-3.5 w-3.5"
                              title="Đã bắt"
                            />
                            <span>
                              {formatDexNumber(u.dexId)} · Lv.{u.level}
                            </span>
                            <span className="rounded border border-emerald-400/35 bg-emerald-500/15 px-1.5 py-0.5 font-sans text-[10px] font-semibold leading-none text-emerald-200">
                              Đã bắt
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-base font-extrabold text-white">
                            <span>
                              {u.nickname
                                ? `${u.nickname} (${u.species})`
                                : u.species}
                            </span>
                            {u.gender && u.gender !== '—' && (
                              <span
                                className={
                                  u.gender === '♂'
                                    ? 'text-sky-400'
                                    : 'text-rose-400'
                                }
                              >
                                {u.gender}
                              </span>
                            )}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            {u.types.map((t) => {
                              const st = resolvePokemonTypeStyle(t);
                              return (
                                <span
                                  key={t}
                                  style={{
                                    backgroundColor: st.bg,
                                    color: st.text,
                                  }}
                                  className="rounded px-2 py-0.5 text-[10px] font-bold"
                                >
                                  {st.en} · {st.vi}
                                </span>
                              );
                            })}
                            <span
                              className={`rounded border px-2 py-0.5 text-[10px] font-bold ${powerRankBadgeClass(rank)}`}
                            >
                              {rank}
                            </span>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setDetailTarget(null)}
                        aria-label="Đóng chi tiết Pokémon"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-[#131f38] text-slate-300 hover:text-white"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    {/* HP & EXP Bars */}
                    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <div className="rounded-lg border border-slate-800 bg-[#131f38] p-2.5">
                        <div className="flex justify-between text-[11px]">
                          <span className="font-bold text-slate-300">HP</span>
                          <span className="font-mono font-bold text-white tabular-nums">
                            {u.hp.current}/{u.hp.max} ({hpPct}%)
                          </span>
                        </div>
                        <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-900">
                          <div
                            className={`h-full ${hpBarColorClass(hpPct)}`}
                            style={{ width: `${hpPct}%` }}
                          />
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-800 bg-[#131f38] p-2.5">
                        <div className="flex justify-between text-[11px]">
                          <span className="font-bold text-sky-300">
                            EXP tới Lv.{Math.min(100, u.level + 1)}
                          </span>
                          <span className="font-mono font-bold text-sky-200 tabular-nums">
                            {expPct}%
                          </span>
                        </div>
                        <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-900">
                          <div
                            className="h-full bg-[#38bdf8]"
                            style={{ width: `${expPct}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Evolution & Details */}
                    <div className="mt-3 space-y-1 rounded-lg border border-slate-800 bg-[#131f38] p-3 text-xs">
                      <div>
                        <span className="text-slate-400">Điều kiện tiến hóa: </span>
                        <strong className="text-sky-200">
                          {u.evolutionHint || 'Chưa rõ'}
                        </strong>
                      </div>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-slate-300">
                        {u.ability && (
                          <span>
                            Đặc tính: <strong className="text-white">{u.ability}</strong>
                          </span>
                        )}
                        {u.heldItem && (
                          <span>
                            Vật phẩm: <strong className="text-amber-200">{u.heldItem}</strong>
                          </span>
                        )}
                        {u.friendship !== undefined && (
                          <span>
                            Thân thiết: <strong className="font-mono text-rose-300">{u.friendship}</strong>
                          </span>
                        )}
                        {u.teraType && (
                          <span>
                            Hệ Tera: <strong className="text-cyan-300">{u.teraType}</strong>
                          </span>
                        )}
                      </div>
                      {u.notes && (
                        <div className="pt-1 text-[11px] text-slate-400">
                          {u.notes}
                        </div>
                      )}
                    </div>

                    {/* 6-Stat Grid (HP · Công · Thủ · Công ĐB · Thủ ĐB · Tốc) */}
                    <div className="mt-3 rounded-lg border border-[#38bdf8]/35 bg-[#131f38] p-3">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-bold text-[#38bdf8]">
                          Lưới 6 Chỉ Số Cơ Bản
                        </span>
                        <span className="font-mono text-xs font-bold text-slate-300 tabular-nums">
                          Tổng BST: {bst}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {statRows.map((row) => (
                          <div
                            key={row.label}
                            className="rounded-md border border-slate-800 bg-[#0b1324] p-2"
                          >
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-semibold text-slate-400">
                                {row.label}
                              </span>
                              <span className="font-mono font-bold text-white tabular-nums">
                                {row.val}
                              </span>
                            </div>
                            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                              <div
                                className={`h-full ${row.bar}`}
                                style={{
                                  width: `${Math.min(100, Math.round((row.val / 160) * 100))}%`,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Moves */}
                    {u.moves.length > 0 && (
                      <div className="mt-3">
                        <div className="mb-1.5 text-xs font-bold text-slate-300">
                          Chiêu thức hiện tại
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {u.moves.slice(0, 4).map((mv, idx) => (
                            <div
                              key={`${mv}-${idx}`}
                              className="rounded-lg border border-slate-700 bg-[#131f38] px-2.5 py-1.5 text-xs font-semibold text-white"
                            >
                              {mv}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Footer */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
                      {detailTarget.source === 'party' ? (
                        <button
                          type="button"
                          onClick={() => handleMoveToPc(u)}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-amber-400/50 bg-[#1c2539] px-3 text-xs font-bold text-amber-200 hover:bg-[#27334d]"
                        >
                          <Box className="h-4 w-4" />
                          <span>Cất vào Kho PC</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={pk.party.length >= 6}
                          onClick={() => handleMoveToParty(u)}
                          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 text-xs font-bold transition-colors ${
                            pk.party.length >= 6
                              ? 'cursor-not-allowed border-slate-700 bg-slate-800 text-slate-500'
                              : 'border-[#38bdf8] bg-[#dc2626] text-white hover:bg-red-700'
                          }`}
                        >
                          <BookOpen className="h-4 w-4" />
                          <span>
                            {pk.party.length >= 6
                              ? 'Đội Hình đã đủ 6/6'
                              : 'Đưa vào Đội Hình'}
                          </span>
                        </button>
                      )}

                      {onInjectAction && (
                        <button
                          type="button"
                          onClick={() => {
                            onInjectAction(
                              `Tôi gọi ${u.nickname || u.species} ra kiểm tra thể trạng và luyện tập phối hợp chiêu thức.`,
                            );
                            onClose();
                          }}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#38bdf8]/60 bg-[#131f38] px-3 text-xs font-bold text-sky-200 hover:bg-[#1a2c4f]"
                        >
                          <Zap className="h-4 w-4 text-[#38bdf8]" />
                          <span>Gọi ra tương tác</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* Pokédex Entry Detail Overlay (Switch-Style: Full Color for Seen & Caught + Poké Ball for Caught) */}
          {pokedexDetailEntry && (
            <div
              className="absolute inset-0 z-20 flex items-end justify-center bg-black/75 p-2 sm:items-center sm:p-4"
              onClick={() => setPokedexDetailEntry(null)}
            >
              {(() => {
                const entry = pokedexDetailEntry;
                const isCaught = entry.status === 'caught';
                const isUnseen =
                  (entry.status as string) === 'unseen' ||
                  (!entry.dexId && !entry.species);
                const meta = resolvePokemonSpeciesMeta(
                  entry.species,
                  entry.dexId,
                );
                const types =
                  entry.types && entry.types.length > 0
                    ? entry.types
                    : meta.seed?.types || [];
                const ownedParty = pk.party.find(
                  (u) =>
                    (entry.dexId > 0 && u.dexId === entry.dexId) ||
                    u.species.toLowerCase() === entry.species.toLowerCase(),
                );
                const ownedPc = !ownedParty
                  ? pk.pcBox.find(
                      (u) =>
                        (entry.dexId > 0 && u.dexId === entry.dexId) ||
                        u.species.toLowerCase() === entry.species.toLowerCase(),
                    )
                  : undefined;
                const ownedUnit = ownedParty || ownedPc;
                const ownedSource: 'party' | 'pc' = ownedParty ? 'party' : 'pc';

                return (
                  <div
                    className="max-h-[86%] w-full max-w-md overflow-y-auto rounded-xl border-2 border-[#38bdf8] bg-[#0f172a] p-4 text-slate-100 shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
                      <div className="flex items-center gap-3">
                        <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-[#131f38]">
                          <PokemonSprite2D
                            dexId={entry.dexId}
                            species={entry.species}
                            isShiny={entry.isShiny}
                            unseen={isUnseen}
                            sizeClass="h-20 w-20"
                          />
                          {entry.isShiny && !isUnseen && (
                            <span
                              title="Pokémon Shiny"
                              className="absolute right-1.5 top-1.5 text-amber-300"
                            >
                              <Sparkles className="h-3.5 w-3.5" />
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {isCaught && (
                              <PokeBallIcon
                                sizeClass="h-4 w-4"
                                title="Đã bắt"
                              />
                            )}
                            <span className="font-mono text-xs font-bold text-[#38bdf8] tabular-nums">
                              {formatDexNumber(entry.dexId)}
                            </span>
                            <span
                              className={`inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-semibold leading-none ${
                                isCaught
                                  ? 'border border-emerald-400/35 bg-emerald-500/15 text-emerald-200'
                                  : isUnseen
                                    ? 'border border-slate-700 bg-slate-900 text-slate-500'
                                    : 'border border-slate-600/80 bg-slate-800 text-slate-200'
                              }`}
                            >
                              {isCaught
                                ? 'Đã bắt'
                                : isUnseen
                                  ? 'Chưa gặp'
                                  : 'Đã gặp · Chưa bắt'}
                            </span>
                          </div>
                          <div className="mt-1 truncate text-base font-extrabold text-white">
                            {isUnseen ? '???' : entry.species}
                          </div>
                          {!isUnseen && types.length > 0 && (
                            <div className="mt-1.5 flex flex-wrap items-center gap-1">
                              {types.map((t) => {
                                const st = resolvePokemonTypeStyle(t);
                                return (
                                  <span
                                    key={t}
                                    style={{
                                      backgroundColor: st.bg,
                                      color: st.text,
                                    }}
                                    className="rounded px-2 py-0.5 text-[10px] font-bold"
                                  >
                                    {st.en} · {st.vi}
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setPokedexDetailEntry(null)}
                        aria-label="Đóng chi tiết Pokédex"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-[#131f38] text-slate-300 hover:text-white"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Pokédex Species Info */}
                    <div className="mt-3 space-y-1.5 rounded-lg border border-slate-800 bg-[#131f38] p-3 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-400">Trạng thái thu phục</span>
                        <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                          {isCaught && (
                            <PokeBallIcon
                              sizeClass="h-3.5 w-3.5"
                              title="Đã bắt"
                            />
                          )}
                          <span>
                            {isCaught
                              ? 'Đã thu phục'
                              : isUnseen
                                ? 'Chưa có dữ liệu'
                                : 'Đã nhìn thấy (chưa thu phục)'}
                          </span>
                        </span>
                      </div>
                      {entry.regionFound && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-400">Khu vực ghi nhận</span>
                          <span className="text-right font-medium text-sky-200">
                            {entry.regionFound}
                          </span>
                        </div>
                      )}
                      {!isUnseen && meta.seed?.ability && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-400">Đặc tính tiêu biểu</span>
                          <span className="font-medium text-slate-100">
                            {meta.seed.ability}
                          </span>
                        </div>
                      )}
                      {!isUnseen && meta.seed?.evolutionHint && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-400">Mốc tiến hóa</span>
                          <span className="text-right font-medium text-sky-200">
                            {meta.seed.evolutionHint}
                          </span>
                        </div>
                      )}
                      {entry.note && (
                        <div className="border-t border-slate-800 pt-2 text-[11px] leading-relaxed text-slate-300">
                          {entry.note}
                        </div>
                      )}
                    </div>

                    {/* Footer Actions */}
                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
                      {ownedUnit ? (
                        <button
                          type="button"
                          onClick={() => {
                            setPokedexDetailEntry(null);
                            setDetailTarget({
                              unit: ownedUnit,
                              source: ownedSource,
                            });
                          }}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#38bdf8]/60 bg-[#162b4a] px-3 text-xs font-bold text-sky-100 hover:border-[#38bdf8]"
                        >
                          <PokeBallIcon sizeClass="h-3.5 w-3.5" />
                          <span>
                            Xem hồ sơ {ownedUnit.nickname || ownedUnit.species} (Lv.
                            {ownedUnit.level})
                          </span>
                        </button>
                      ) : !isCaught && !isUnseen && onInjectAction ? (
                        <button
                          type="button"
                          onClick={() => {
                            onInjectAction(
                              `Tôi mở Máy Pokédex Rotom tra cứu tập tính và địa điểm xuất hiện của ${entry.species} để tìm cách thu phục.`,
                            );
                            setPokedexDetailEntry(null);
                            onClose();
                          }}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#38bdf8]/60 bg-[#131f38] px-3 text-xs font-bold text-sky-200 hover:bg-[#1a2c4f]"
                        >
                          <Search className="h-3.5 w-3.5 text-[#38bdf8]" />
                          <span>Tra cứu &amp; tìm bắt {entry.species}</span>
                        </button>
                      ) : (
                        <span />
                      )}
                      <button
                        type="button"
                        onClick={() => setPokedexDetailEntry(null)}
                        className="inline-flex min-h-[38px] items-center rounded-lg border border-slate-700 bg-[#131f38] px-3 text-xs font-semibold text-slate-300 hover:text-white"
                      >
                        Đóng
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </div>

      {/* Trainer Portrait Picker Modal */}
      {onUpdatePortrait && (
        <MvuPortraitPickerModal
          open={portraitPickerOpen}
          variant="pokemon_rotom"
          mcName={mcName}
          currentPortrait={snapshot?.portraitImage}
          lobbyAvatarData={mcAvatarData}
          sessionGallery={sessionGallery}
          onClose={() => setPortraitPickerOpen(false)}
          onSelectPortrait={onUpdatePortrait}
        />
      )}
    </div>
  );
}
