import { useMemo, useState } from 'react';
import {
  Anchor,
  Camera,
  Compass,
  Heart,
  MapPin,
  Send,
  Shield,
  Skull,
  Swords,
  Trash2,
  X,
} from 'lucide-react';
import type {
  MvuEquipmentSlotKey,
  MvuInventoryItem,
  MvuRelationItem,
  MvuSnapshot,
  MvuTechniqueItem,
} from '../types/ark';
import {
  getMvuVitalPercent,
  isMvuVitalDanger,
  MVU_EQUIPMENT_SLOT_KEYS,
} from '../utils/mvuState';
import {
  resolveEffectiveMvuPortrait,
  type MvuSessionImageOption,
} from '../utils/portraitImageCompress';
import { ResolvedAvatarImage } from './ResolvedAvatarImage';
import { MvuPortraitPickerModal } from './MvuPortraitPickerModal';

interface OnePieceJournalMvuProps {
  snapshot: MvuSnapshot | null;
  mcName: string;
  mcAvatarData?: string;
  sessionGallery?: MvuSessionImageOption[];
  storyDateLabel?: string;
  currentPageIndex: number;
  sourcePageIndex: number | null;
  isLiveStream?: boolean;
  onClose: () => void;
  onInjectAction: (actionText: string) => void;
  onUpdatePortrait?: (nextPortrait: string | null) => void;
  onDeleteInventoryItem?: (item: MvuInventoryItem, invIdx: number) => void;
  onDeleteRelation?: (targetName: string) => void;
  onDismissObjective?: (targetTitle: string) => void;
}

type AccordionId = 'news_objectives' | 'crew_relations' | 'cargo_inventory';

function isPlaceholder(val?: string | null): boolean {
  const clean = String(val || '').trim();
  if (!clean) return true;
  return /^(?:chưa\s*rõ|chưa\s*có|không\s*có|chưa\s*xác\s*định|trống|none|n\/a|-|—|0)$/i.test(
    clean,
  );
}

function extractBountyDisplay(snapshot: MvuSnapshot | null): {
  amountText: string;
  hasBounty: boolean;
} {
  if (!snapshot) return { amountText: '0', hasBounty: false };

  const candidates = [
    snapshot.journal?.bounty,
    snapshot.vitals?.reputation,
    snapshot.destiny?.realm,
    snapshot.destiny?.fortune,
  ]
    .map((s) => String(s || '').trim())
    .filter(Boolean);

  for (const raw of candidates) {
    if (/chưa\s*(?:có\s*)?(?:lệnh\s*)?truy\s*nã|không\s*truy\s*nã/i.test(raw)) {
      continue;
    }
    const numMatch = /(\d{1,3}(?:[.,]\d{3})+|\d{5,})/.exec(raw);
    if (numMatch) {
      const digits = numMatch[1].replace(/[.,]/g, '');
      const numeric = Number(digits);
      if (Number.isFinite(numeric) && numeric > 0) {
        return {
          amountText: numeric.toLocaleString('vi-VN'),
          hasBounty: true,
        };
      }
    }
    const unitMatch = /(\d+(?:[.,]\d+)?)\s*(tỷ|tỉ|triệu|nghìn|ngàn|b|m|k)\b/i.exec(raw);
    if (unitMatch) {
      const base = Number(unitMatch[1].replace(',', '.'));
      const unit = unitMatch[2].toLowerCase();
      if (Number.isFinite(base) && base > 0) {
        const mult =
          unit === 'tỷ' || unit === 'tỉ' || unit === 'b'
            ? 1_000_000_000
            : unit === 'triệu' || unit === 'm'
              ? 1_000_000
              : 1_000;
        return {
          amountText: Math.round(base * mult).toLocaleString('vi-VN'),
          hasBounty: true,
        };
      }
    }
  }

  return { amountText: '0', hasBounty: false };
}

function formatBeliCurrency(snapshot: MvuSnapshot | null): string {
  if (!snapshot) return '฿ 0 Beli';
  const raw = snapshot.vitals?.currency?.trim();
  if (raw && !isPlaceholder(raw)) {
    const cleaned = raw.replace(/berry/gi, 'Beli').replace(/^฿\s*/u, '');
    return `฿ ${cleaned}`;
  }
  const moneyItem = snapshot.inventory.find((it) =>
    /beli|berry|tiền\s*mặt|vàng|kho\s*báu/i.test(`${it.category || ''} ${it.name}`),
  );
  if (moneyItem) {
    const label =
      moneyItem.quantity && moneyItem.quantity !== '1'
        ? `${moneyItem.quantity} ${moneyItem.name}`
        : moneyItem.name;
    return `฿ ${label.replace(/berry/gi, 'Beli')}`;
  }
  return '฿ Chưa ghi nhận';
}

function parseDevilFruitFallback(snapshot: MvuSnapshot | null): {
  name: string;
  type: string;
  masteryPct: number;
  note: string;
  hasFruit: boolean;
} {
  const jf = snapshot?.journal?.devilFruit;
  if (jf && (jf.name || jf.type || jf.note)) {
    const nameClean = (jf.name || '').trim();
    const noFruit =
      !nameClean ||
      /chưa\s*ăn|không\s*có|không\s*ăn|chưa\s*rõ|none/i.test(nameClean);
    return {
      name: noFruit ? 'Chưa ăn Trái Ác Quỷ' : nameClean,
      type: noFruit ? 'Không có' : (jf.type || 'Chưa phân hệ').trim(),
      masteryPct: noFruit
        ? 0
        : Math.max(0, Math.min(100, Number(jf.masteryPct ?? 0))),
      note: (jf.note || '').trim(),
      hasFruit: !noFruit,
    };
  }

  const apt = snapshot?.destiny?.aptitude?.trim() || '';
  const dfTech = snapshot?.techniques.find((t) =>
    /trái\s*ác\s*quỷ|devil\s*fruit|paramecia|zoan|logia|no\s*mi/i.test(
      `${t.category || ''} ${t.element || ''} ${t.name}`,
    ),
  );

  if (dfTech) {
    const pct =
      dfTech.layerCurrent !== undefined && dfTech.layerMax
        ? Math.min(100, Math.round((dfTech.layerCurrent / dfTech.layerMax) * 100))
        : 25;
    return {
      name: dfTech.name,
      type: dfTech.element || 'Trái Ác Quỷ',
      masteryPct: pct,
      note: dfTech.description || dfTech.mastery || '',
      hasFruit: true,
    };
  }

  if (apt && !/chưa\s*ăn/i.test(apt) && /no\s*mi|trái\s*ác\s*quỷ|paramecia|zoan|logia/i.test(apt)) {
    const typeMatch = /(Paramecia|Zoan|Logia)/i.exec(apt);
    return {
      name: apt.split(/[·•|;]/)[0].trim(),
      type: typeMatch ? typeMatch[1] : 'Đang kiểm chứng',
      masteryPct: 20,
      note: '',
      hasFruit: true,
    };
  }

  return {
    name: 'Chưa ăn Trái Ác Quỷ',
    type: 'Người thường / Bơi được',
    masteryPct: 0,
    note: '',
    hasFruit: false,
  };
}

function parseHakiFallback(snapshot: MvuSnapshot | null): {
  armament: string;
  observation: string;
  conqueror: string;
} {
  const jh = snapshot?.journal?.haki;
  const apt = snapshot?.destiny?.aptitude || '';
  const techBlob = (snapshot?.techniques || [])
    .map((t) => `${t.name} ${t.category || ''} ${t.element || ''} ${t.mastery || ''}`)
    .join(' | ');
  const combined = `${apt} ${techBlob}`;

  const inferColor = (explicit: string | undefined, re: RegExp) => {
    if (explicit?.trim()) return explicit.trim();
    if (re.test(combined)) return 'Đã thức tỉnh';
    return 'Chưa thức tỉnh';
  };

  return {
    armament: inferColor(jh?.armament, /vũ\s*trang|busoshoku|ryuo/i),
    observation: inferColor(jh?.observation, /quan\s*sát|kenbunshoku|thấy\s*trước/i),
    conqueror: inferColor(jh?.conqueror, /bá\s*vương|haoshoku/i),
  };
}

function formatRelationAffinityPct(rel: MvuRelationItem): {
  label: string;
  toneClass: string;
} {
  const raw = typeof rel.affinity === 'number' && Number.isFinite(rel.affinity)
    ? Math.max(-100, Math.min(100, Math.round(rel.affinity)))
    : null;
  if (raw === null) {
    return { label: '♥ --%', toneClass: 'text-[#5b5040]' };
  }
  if (raw < 0) {
    return { label: `☠ ${raw}%`, toneClass: 'text-[#a81c1c]' };
  }
  return {
    label: `♥ ${raw}%`,
    toneClass: raw >= 60 ? 'text-[#a81c1c]' : 'text-[#1c5a8a]',
  };
}

const OP_EQUIP_LABELS: Record<MvuEquipmentSlotKey, string> = {
  outfit: 'Trang phục',
  weapon: 'Vũ khí / Danh kiếm',
  mount: 'Chiến thuyền',
  pet: 'Linh sủng',
  accessory: 'Vật phẩm đặc biệt',
};

export function OnePieceJournalMvu({
  snapshot,
  mcName,
  mcAvatarData,
  sessionGallery = [],
  storyDateLabel,
  currentPageIndex,
  sourcePageIndex,
  isLiveStream = false,
  onClose,
  onInjectAction,
  onUpdatePortrait,
  onDeleteInventoryItem,
  onDeleteRelation,
  onDismissObjective,
}: OnePieceJournalMvuProps) {
  const [openAccordions, setOpenAccordions] = useState<
    Record<AccordionId, boolean>
  >({
    news_objectives: true,
    crew_relations: false,
    cargo_inventory: false,
  });
  const [expandedItemKey, setExpandedItemKey] = useState<string | null>(null);
  const [portraitPickerOpen, setPortraitPickerOpen] = useState(false);

  const effectivePortrait = useMemo(
    () => resolveEffectiveMvuPortrait(snapshot?.portraitImage, mcAvatarData),
    [snapshot?.portraitImage, mcAvatarData],
  );

  const toggleAccordion = (id: AccordionId) => {
    setOpenAccordions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const destiny = snapshot?.destiny;
  const vitals = snapshot?.vitals;
  const equipment = snapshot?.equipment;
  const techniques = snapshot?.techniques || [];
  const inventory = snapshot?.inventory || [];
  const relations = snapshot?.relations || [];
  const objectives = snapshot?.objectives || [];
  const rumors = snapshot?.rumors || [];
  const journal = snapshot?.journal;

  const displayName = destiny?.name?.trim() || mcName.trim() || 'VÔ DANH HẢI TẶC';
  const rawEpithet = (destiny?.title || '').trim();
  const epithetDisplay = isPlaceholder(rawEpithet)
    ? 'Kẻ Khởi Hành Trên Đại Dương'
    : rawEpithet;

  const hpStat = vitals?.hp || { current: 100, max: 100 };
  const qiStat = vitals?.qi || { current: 100, max: 100 };
  const hpPct = getMvuVitalPercent(hpStat);
  const qiPct = getMvuVitalPercent(qiStat);
  const vitalDanger = isMvuVitalDanger(vitals, destiny?.bodyStatus);

  const bountyInfo = useMemo(() => extractBountyDisplay(snapshot), [snapshot]);
  const beliDisplay = useMemo(() => formatBeliCurrency(snapshot), [snapshot]);
  const devilFruit = useMemo(() => parseDevilFruitFallback(snapshot), [snapshot]);
  const haki = useMemo(() => parseHakiFallback(snapshot), [snapshot]);

  const dateText =
    journal?.storyDate?.trim() ||
    storyDateLabel?.trim() ||
    `Hải Trình Trang ${currentPageIndex + 1}`;
  const locationText =
    destiny?.location?.trim() || 'Đại Dương Bao La';
  const weatherText =
    journal?.weather?.trim() || 'Gió biển ổn định · Trời quang';

  const headlineText = useMemo(() => {
    if (journal?.headline?.trim()) return journal.headline.trim();
    const activeObj = objectives.find((o) => o.status !== 'completed' && o.status !== 'failed');
    if (activeObj?.title) {
      return `${displayName.toUpperCase()} GÂY CHÚ Ý TẠI ${locationText.toUpperCase()}: ${activeObj.title.toUpperCase()}!`;
    }
    if (rumors[0]?.title) {
      return rumors[0].title.toUpperCase();
    }
    if (bountyInfo.hasBounty) {
      return `TRUY NÃ MỚI ฿${bountyInfo.amountText}: ${displayName.toUpperCase()} LÀM DẬY SÓNG ${locationText.toUpperCase()}!`;
    }
    return `TÂN BINH ${displayName.toUpperCase()} XUẤT HIỆN TẠI ${locationText.toUpperCase()} — THỜI ĐẠI HẢI TẶC ĐANG SÔI SỤC!`;
  }, [
    bountyInfo.amountText,
    bountyInfo.hasBounty,
    displayName,
    journal?.headline,
    locationText,
    objectives,
    rumors,
  ]);

  const wantedStampText = useMemo(() => {
    if (journal?.wantedStamp?.trim()) {
      return journal.wantedStamp.trim().toUpperCase();
    }
    if (vitalDanger) return 'NGUY KỊCH';
    if (bountyInfo.hasBounty) return 'ĐANG TRUY NÃ';
    return 'CHƯA TRUY NÃ';
  }, [bountyInfo.hasBounty, journal?.wantedStamp, vitalDanger]);

  const crewDisplay =
    !isPlaceholder(destiny?.faction) && destiny?.faction
      ? destiny.faction.trim()
      : 'Hải Tặc Độc Hành';
  const crewRoleDisplay =
    journal?.crewRole?.trim() ||
    (!isPlaceholder(destiny?.realm) && destiny?.realm
      ? destiny.realm.trim()
      : 'Thủy Thủ Tự Do');
  const fleetDisplay =
    !isPlaceholder(destiny?.guild) && destiny?.guild ? destiny.guild.trim() : '';

  const physicalStats = {
    strength: journal?.physicalStats?.strength?.trim() || 'Đang khảo sát',
    speed: journal?.physicalStats?.speed?.trim() || 'Đang khảo sát',
    endurance: journal?.physicalStats?.endurance?.trim() || 'Đang khảo sát',
    intelligence: journal?.physicalStats?.intelligence?.trim() || 'Đang khảo sát',
  };

  const bodyStatusText =
    vitals?.condition?.trim() ||
    destiny?.bodyStatus?.trim() ||
    'Thể lực sung mãn · Sẵn sàng ra khơi';

  const livingRelations = useMemo(
    () => relations.filter((r) => !r.isDeceased),
    [relations],
  );
  const deceasedRelations = useMemo(
    () => relations.filter((r) => Boolean(r.isDeceased)),
    [relations],
  );

  const equippedList = useMemo(() => {
    if (!equipment) return [];
    return MVU_EQUIPMENT_SLOT_KEYS.map((slot) => ({
      slot,
      label: OP_EQUIP_LABELS[slot],
      item: equipment[slot] || null,
    })).filter((entry) => Boolean(entry.item?.name));
  }, [equipment]);

  const issueNumber =
    sourcePageIndex !== null ? sourcePageIndex + 1 : currentPageIndex + 1;

  const triggerAction = (prompt: string) => {
    onInjectAction(prompt);
    onClose();
  };

  return (
    <div
      className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border-2 border-[#1c1915] bg-[#f3ead3] text-[#1c1915] shadow-[0_24px_64px_-12px_rgba(0,0,0,0.85)] sm:rounded-xl"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Top Press Strip (Sticky) */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b-2 border-[#1c1915] bg-[#e6d8b5] px-3.5 py-2 sm:px-5">
        <div className="flex min-w-0 items-center gap-2 font-['Courier_Prime','JetBrains_Mono',monospace] text-[11px] font-bold uppercase tracking-wider text-[#1c1915]">
          <Anchor className="h-3.5 w-3.5 shrink-0 text-[#1c5a8a]" />
          <span className="truncate tabular-nums">
            BẢN IN SỐ #{issueNumber}
            {isLiveStream ? ' · ĐANG IN TRỰC TIẾP' : ' · BẢN CHÍNH THỨC'}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng Thời Báo Kinh Tế Thế Giới"
          className="inline-flex min-h-[32px] shrink-0 items-center gap-1 border border-[#1c1915] bg-[#f3ead3] px-2.5 py-1 font-['Courier_Prime','JetBrains_Mono',monospace] text-[11px] font-bold uppercase tracking-wider text-[#1c1915] transition-colors hover:bg-[#1c1915] hover:text-[#f3ead3]"
        >
          <span>ĐÓNG</span>
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Scrollable Broadsheet Body */}
      <div className="flex-1 overflow-y-auto px-3.5 py-4 sm:px-6 sm:py-5">
        {/* 1. MASTHEAD (ĐẦU BÁO) */}
        <header className="border-b-[3px] border-double border-[#1c1915] pb-3 text-center">
          <div className="font-['Courier_Prime','JetBrains_Mono',monospace] text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#3a3022] sm:text-xs">
            ★ TÒA SOẠN KINH TẾ THẾ GIỚI • CHỦ BÚT MORGANS ★
          </div>
          <h1 className="mt-1.5 border-y border-[#1c1915] py-2 font-['Cinzel','Playfair_Display',Georgia,serif] text-2xl font-extrabold uppercase tracking-[0.12em] text-[#1c1915] sm:text-4xl">
            WORLD ECONOMIC JOURNAL
          </h1>

          {/* 3-Column Broadsheet Metadata Strip */}
          <div className="mt-2.5 grid grid-cols-1 divide-y divide-[#1c1915]/45 border border-[#1c1915] bg-[#e6d8b5]/75 text-left font-['Courier_Prime','JetBrains_Mono',monospace] text-[11.5px] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="px-2.5 py-1.5">
              <div className="text-[9.5px] font-bold uppercase tracking-widest text-[#5b4d37]">
                NGÀY · ĐỊA ĐIỂM
              </div>
              <div className="mt-0.5 font-bold leading-snug text-[#1c1915]">
                {dateText} · {locationText}
              </div>
            </div>
            <div className="px-2.5 py-1.5">
              <div className="text-[9.5px] font-bold uppercase tracking-widest text-[#5b4d37]">
                THỜI TIẾT BIỂN CẢ
              </div>
              <div className="mt-0.5 font-bold leading-snug text-[#1c5a8a]">
                {weatherText}
              </div>
            </div>
            <div className="px-2.5 py-1.5">
              <div className="text-[9.5px] font-bold uppercase tracking-widest text-[#5b4d37]">
                TIỀN MẶT (BELI)
              </div>
              <div className="mt-0.5 font-bold leading-snug tabular-nums text-[#1c1915]">
                {beliDisplay}
              </div>
            </div>
          </div>
        </header>

        {!snapshot ? (
          /* Empty state before Turn 1 MVU snapshot exists */
          <div className="my-5 border-[3px] border-double border-[#1c1915] bg-[#e6d8b5]/65 px-5 py-8 text-center">
            <Compass className="mx-auto h-7 w-7 text-[#1c5a8a]" />
            <h2 className="mt-3 font-['Cinzel','Playfair_Display',Georgia,serif] text-lg font-bold uppercase tracking-wider text-[#1c1915]">
              CHỜ BẢN IN ĐẦU TIÊN TỪ NEWS COO
            </h2>
            <p className="mx-auto mt-2 max-w-md font-['Courier_Prime','JetBrains_Mono',monospace] text-xs leading-relaxed text-[#3d3324]">
              Tòa soạn Thời Báo Kinh Tế Thế Giới tự động đồng bộ 1 chiều theo chính văn. Hãy tạo lượt truyện đầu tiên để cập nhật Lệnh Truy Nã, Trái Ác Quỷ, Tam Sắc Haki, Đồng Đội và Khoang Chứa.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-5">
            {/* 2. HEADLINE (TÍT NÓNG) */}
            <section className="border-b-2 border-[#1c1915] pb-3.5 text-center">
              <div className="inline-block border-2 border-[#a81c1c] bg-[#a81c1c] px-3 py-0.5 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#f3ead3]">
                TIN CHẤN ĐỘNG BIỂN CẢ
              </div>
              <h2 className="mt-2 font-['Playfair_Display',Georgia,serif] text-lg font-bold uppercase leading-snug tracking-tight text-[#1c1915] sm:text-2xl">
                {headlineText}
              </h2>
            </section>

            {/* 3. KHUNG TRUY NÃ (WANTED — DEAD OR ALIVE) */}
            <section className="relative overflow-hidden border-[4px] border-double border-[#1c1915] bg-[#e6d8b5] p-4 shadow-[inset_0_0_24px_rgba(92,67,33,0.18)] sm:p-5">
              {/* Tilted Red-Ink Stamp (Top-Right) */}
              <div
                aria-label={`Trạng thái truy nã: ${wantedStampText}`}
                className="pointer-events-none absolute right-2.5 top-3 z-10 rotate-[11deg] border-[3px] border-double border-[#a81c1c] bg-[#f3ead3]/85 px-2.5 py-1 text-center font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold uppercase tracking-[0.14em] text-[#a81c1c] shadow-sm sm:right-4 sm:top-4 sm:px-3 sm:text-xs"
              >
                {wantedStampText}
              </div>

              {/* Poster Header */}
              <div className="text-center">
                <div className="font-['Cinzel','Playfair_Display',Georgia,serif] text-3xl font-extrabold uppercase tracking-[0.24em] text-[#1c1915] sm:text-4xl">
                  WANTED
                </div>
                <div className="mt-0.5 flex items-center justify-center gap-2 font-['Courier_Prime','JetBrains_Mono',monospace] text-[11px] font-bold uppercase tracking-[0.26em] text-[#3c3020]">
                  <span className="h-[1px] w-8 bg-[#1c1915]" />
                  <span>DEAD OR ALIVE</span>
                  <span className="h-[1px] w-8 bg-[#1c1915]" />
                </div>
              </div>

              {/* Portrait + Identity + Vital Bars */}
              <div className="mt-4 grid grid-cols-1 items-center gap-4 sm:grid-cols-[156px_1fr]">
                {/* Portrait Frame (Clickable to attach / change portrait) */}
                <button
                  type="button"
                  onClick={() => setPortraitPickerOpen(true)}
                  aria-label="Chọn hoặc tải ảnh chân dung hồ sơ"
                  title="Bấm để gắn hoặc đổi ảnh chân dung hồ sơ"
                  className="group relative mx-auto block w-36 shrink-0 cursor-pointer border-2 border-[#1c1915] bg-[#d8c79d] p-1.5 text-left transition-transform duration-150 hover:border-[#a81c1c] active:scale-[0.98] sm:mx-0 sm:w-[156px]"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden border border-[#1c1915] bg-[#cbb789]">
                    {effectivePortrait ? (
                      <ResolvedAvatarImage
                        src={effectivePortrait}
                        alt={displayName}
                        keyHint={`op-wanted-${displayName}`}
                        className="h-full w-full object-cover sepia-[0.22] contrast-[1.06] transition-transform duration-200 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-[#d7c69b] p-3 text-center text-[#3f3322]">
                        <svg
                          viewBox="0 0 80 80"
                          className="h-16 w-16 text-[#1c1915]/75 transition-transform duration-150 group-hover:scale-105"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          aria-hidden="true"
                        >
                          <circle cx="40" cy="40" r="32" strokeDasharray="3 3" />
                          <circle cx="40" cy="40" r="24" />
                          <path d="M40 16v48M16 40h48" strokeWidth="1.5" />
                          <path d="M40 22c-6 0-10 4-10 10 0 5 3 9 10 11 7-2 10-6 10-11 0-6-4-10-10-10Z" fill="#e6d8b5" />
                          <path d="M27 54c4-6 22-6 26 0" strokeLinecap="round" />
                        </svg>
                        <span className="mt-2 font-['Courier_Prime','JetBrains_Mono',monospace] text-[9.5px] font-bold uppercase tracking-widest text-[#4a3d2a]">
                          CHÂN DUNG HỒ SƠ
                        </span>
                      </div>
                    )}

                    {/* Subtle hover tint */}
                    <div className="pointer-events-none absolute inset-0 bg-[#1c1915]/0 transition-colors duration-150 group-hover:bg-[#1c1915]/15" />

                    {/* Small Camera Icon Badge (Bottom-Right) */}
                    <span
                      aria-hidden="true"
                      className="absolute bottom-1.5 right-1.5 flex h-7 w-7 items-center justify-center border border-[#1c1915] bg-[#f3ead3]/92 text-[#1c1915] shadow-sm transition-colors group-hover:bg-[#1c1915] group-hover:text-[#f3ead3]"
                    >
                      <Camera className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </button>

                {/* Identity & Two Vital Progress Bars */}
                <div className="min-w-0 space-y-3 text-center sm:text-left">
                  <div>
                    <div className="font-['Playfair_Display',Georgia,serif] text-sm italic font-semibold text-[#5b472b] sm:text-base">
                      “{epithetDisplay}”
                    </div>
                    <div className="mt-0.5 font-['Cinzel','Playfair_Display',Georgia,serif] text-2xl font-extrabold uppercase tracking-[0.06em] text-[#1c1915] sm:text-3xl">
                      {displayName}
                    </div>
                    {destiny?.fortune?.trim() && !isPlaceholder(destiny.fortune) && (
                      <div className="mt-1 font-['Courier_Prime','JetBrains_Mono',monospace] text-[11px] text-[#453927]">
                        Danh tiếng: {destiny.fortune.trim()}
                      </div>
                    )}
                  </div>

                  {/* Vital Progress Bars */}
                  <div className="space-y-2.5 border-y border-[#1c1915]/50 py-2.5 font-['Courier_Prime','JetBrains_Mono',monospace]">
                    {/* SINH LỰC (HP) */}
                    <div>
                      <div className="mb-1 flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider">
                        <span className="text-[#a81c1c]">SINH LỰC (HP)</span>
                        <span className="tabular-nums text-[#1c1915]">
                          {hpStat.current}/{hpStat.max} ({hpPct}%)
                        </span>
                      </div>
                      <div className="h-3 w-full border border-[#1c1915] bg-[#f3ead3] p-[1px]">
                        <div
                          className="h-full bg-[#a81c1c] transition-all duration-300"
                          style={{ width: `${hpPct}%` }}
                        />
                      </div>
                    </div>

                    {/* THỂ LỰC / KHÍ LỰC */}
                    <div>
                      <div className="mb-1 flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider">
                        <span className="text-[#1c5a8a]">THỂ LỰC / KHÍ LỰC</span>
                        <span className="tabular-nums text-[#1c1915]">
                          {qiStat.current}/{qiStat.max} ({qiPct}%)
                        </span>
                      </div>
                      <div className="h-3 w-full border border-[#1c1915] bg-[#f3ead3] p-[1px]">
                        <div
                          className="h-full bg-[#1c5a8a] transition-all duration-300"
                          style={{ width: `${qiPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bounty Strip */}
              <div className="mt-4 border-t-2 border-[#1c1915] pt-3">
                <div className="text-center font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold uppercase tracking-[0.22em] text-[#554631]">
                  MỨC TRUY NÃ HIỆN TẠI
                </div>
                <div className="mt-1 flex flex-wrap items-baseline justify-center gap-x-2 font-['Cinzel','Playfair_Display',Georgia,serif] text-2xl font-extrabold tracking-[0.1em] tabular-nums text-[#1c1915] sm:text-3xl">
                  <span className="text-[#a81c1c]">฿</span>
                  <span>{bountyInfo.amountText}</span>
                  <span>-</span>
                </div>
                <div className="mt-1.5 flex items-center justify-between font-['Courier_Prime','JetBrains_Mono',monospace] text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#4d3f2c]">
                  <span>
                    {bountyInfo.hasBounty
                      ? 'PHÁT HÀNH TOÀN ĐẠI HẢI TRÌNH'
                      : 'CHƯA CÓ LỆNH TRUY NÃ CHÍNH THỨC'}
                  </span>
                  <span className="tracking-[0.28em]">MARINE</span>
                </div>
              </div>
            </section>

            {/* 4. LƯỚI PHÂN TÍCH THỰC LỰC 2 CỘT */}
            <section className="grid grid-cols-1 divide-y-2 divide-[#1c1915] border-y-2 border-[#1c1915] md:grid-cols-2 md:divide-x-2 md:divide-y-0">
              {/* CỘT TRÁI: HỒ SƠ NĂNG LỰC */}
              <div className="space-y-3.5 py-3.5 md:pr-4">
                <div className="flex items-center gap-2 border-b border-[#1c1915] pb-1.5">
                  <Swords className="h-4 w-4 shrink-0 text-[#a81c1c]" />
                  <h3 className="font-['Cinzel','Playfair_Display',Georgia,serif] text-sm font-bold uppercase tracking-[0.12em] text-[#1c1915]">
                    HỒ SƠ NĂNG LỰC
                  </h3>
                </div>

                {/* Trái Ác Quỷ */}
                <div className="border border-[#1c1915] bg-[#e6d8b5]/65 p-2.5">
                  <div className="flex items-baseline justify-between gap-2 font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold uppercase tracking-widest text-[#554631]">
                    <span>TRÁI ÁC QUỶ</span>
                    <span className="text-[#a81c1c]">{devilFruit.type}</span>
                  </div>
                  <div className="mt-1 font-['Playfair_Display',Georgia,serif] text-sm font-bold text-[#1c1915]">
                    {devilFruit.name}
                  </div>
                  {devilFruit.hasFruit && (
                    <div className="mt-2 font-['Courier_Prime','JetBrains_Mono',monospace]">
                      <div className="mb-0.5 flex items-center justify-between text-[10.5px] font-bold">
                        <span className="text-[#453927]">Độ thuần thục</span>
                        <span className="tabular-nums text-[#1c5a8a]">
                          {devilFruit.masteryPct}%
                        </span>
                      </div>
                      <div className="h-2 w-full border border-[#1c1915] bg-[#f3ead3]">
                        <div
                          className="h-full bg-[#1c5a8a]"
                          style={{ width: `${devilFruit.masteryPct}%` }}
                        />
                      </div>
                    </div>
                  )}
                  {devilFruit.note && (
                    <p className="mt-1.5 font-['Courier_Prime','JetBrains_Mono',monospace] text-[11px] leading-relaxed text-[#3a3022]">
                      {devilFruit.note}
                    </p>
                  )}
                </div>

                {/* Tam Sắc Haki */}
                <div className="border border-[#1c1915] bg-[#e6d8b5]/45 p-2.5 font-['Courier_Prime','JetBrains_Mono',monospace]">
                  <div className="mb-1.5 text-[10px] font-bold uppercase tracking-widest text-[#554631]">
                    TAM SẮC HAKI
                  </div>
                  <dl className="divide-y divide-[#1c1915]/25 text-[11.5px]">
                    <div className="flex items-baseline justify-between gap-2 py-1">
                      <dt className="font-bold text-[#1c1915]">• Vũ Trang</dt>
                      <dd className="text-right font-semibold text-[#1c5a8a]">
                        {haki.armament}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-2 py-1">
                      <dt className="font-bold text-[#1c1915]">• Quan Sát</dt>
                      <dd className="text-right font-semibold text-[#1c5a8a]">
                        {haki.observation}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-2 py-1">
                      <dt className="font-bold text-[#1c1915]">• Bá Vương</dt>
                      <dd className="text-right font-semibold text-[#a81c1c]">
                        {haki.conqueror}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Vũ Khí / Võ Học */}
                <div className="font-['Courier_Prime','JetBrains_Mono',monospace]">
                  <div className="mb-1.5 text-[10px] font-bold uppercase tracking-widest text-[#554631]">
                    VŨ KHÍ &amp; VÕ HỌC ({techniques.length})
                  </div>
                  {equipment?.weapon?.name && (
                    <div className="mb-2 border border-[#1c1915] bg-[#e6d8b5]/80 px-2.5 py-1.5 text-[11.5px]">
                      <div className="font-bold text-[#1c1915]">
                        ⚔ Đang trang bị: {equipment.weapon.name}
                      </div>
                      {equipment.weapon.effect && (
                        <div className="mt-0.5 text-[11px] text-[#3a3022]">
                          {equipment.weapon.effect}
                        </div>
                      )}
                    </div>
                  )}
                  {techniques.length === 0 ? (
                    <div className="border border-dashed border-[#1c1915]/45 px-2.5 py-2 text-[11px] italic text-[#5b4d37]">
                      Chưa ghi nhận chiêu thức chiến đấu đặc thù trong chính văn.
                    </div>
                  ) : (
                    <ul className="space-y-1.5">
                      {techniques.map((tech: MvuTechniqueItem, idx: number) => {
                        const rowKey = `tech_${idx}_${tech.name}`;
                        const isOpen = expandedItemKey === rowKey;
                        return (
                          <li
                            key={rowKey}
                            className="border border-[#1c1915]/75 bg-[#f3ead3]"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedItemKey(isOpen ? null : rowKey)
                              }
                              className="flex w-full items-start justify-between gap-2 px-2.5 py-1.5 text-left transition-colors hover:bg-[#e6d8b5]/70"
                            >
                              <div className="min-w-0">
                                <div className="text-[11.5px] font-bold leading-snug text-[#1c1915]">
                                  {tech.name}
                                </div>
                                <div className="text-[10.5px] text-[#4e412d]">
                                  {[tech.category, tech.element, tech.mastery]
                                    .filter(Boolean)
                                    .join(' · ')}
                                </div>
                              </div>
                              <span className="shrink-0 text-[10.5px] font-bold text-[#1c5a8a]">
                                {isOpen ? '[-]' : '[+]'}
                              </span>
                            </button>
                            {isOpen && (
                              <div className="border-t border-[#1c1915]/30 bg-[#e6d8b5]/45 px-2.5 py-2 text-[11px]">
                                {tech.description && (
                                  <p className="leading-relaxed text-[#2c2419]">
                                    {tech.description}
                                  </p>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    triggerAction(
                                      `Vận dụng / rèn luyện tuyệt kỹ "${tech.name}" phù hợp bối cảnh hiện tại.`,
                                    )
                                  }
                                  className="mt-2 inline-flex items-center gap-1 border border-[#1c1915] bg-[#1c1915] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wider text-[#f3ead3] transition-colors hover:bg-[#1c5a8a]"
                                >
                                  <Send className="h-3 w-3" />
                                  <span>Thi triển trong truyện</span>
                                </button>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>

              {/* CỘT PHẢI: CHỈ SỐ & THẾ LỰC */}
              <div className="space-y-3.5 py-3.5 md:pl-4">
                <div className="flex items-center gap-2 border-b border-[#1c1915] pb-1.5">
                  <Shield className="h-4 w-4 shrink-0 text-[#1c5a8a]" />
                  <h3 className="font-['Cinzel','Playfair_Display',Georgia,serif] text-sm font-bold uppercase tracking-[0.12em] text-[#1c1915]">
                    CHỈ SỐ &amp; THẾ LỰC
                  </h3>
                </div>

                {/* Băng / Tổ chức & Chức vụ */}
                <div className="border border-[#1c1915] bg-[#e6d8b5]/65 p-2.5 font-['Courier_Prime','JetBrains_Mono',monospace]">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-[#554631]">
                    BĂNG / TỔ CHỨC &amp; CHỨC VỤ
                  </div>
                  <div className="mt-1 font-['Playfair_Display',Georgia,serif] text-base font-bold text-[#1c1915]">
                    {crewDisplay}
                  </div>
                  <div className="mt-0.5 text-[11.5px] font-bold text-[#1c5a8a]">
                    Chức vụ / Cấp bậc: {crewRoleDisplay}
                  </div>
                  {fleetDisplay && (
                    <div className="mt-1 text-[11px] text-[#3a3022]">
                      Liên minh / Hạm đội: {fleetDisplay}
                    </div>
                  )}
                </div>

                {/* Nền Tảng Thể Chất (2x2 Ledger) */}
                <div className="border border-[#1c1915] bg-[#e6d8b5]/45 p-2.5 font-['Courier_Prime','JetBrains_Mono',monospace]">
                  <div className="mb-1.5 text-[10px] font-bold uppercase tracking-widest text-[#554631]">
                    NỀN TẢNG THỂ CHẤT
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <div className="border border-[#1c1915]/50 bg-[#f3ead3] px-2 py-1.5">
                      <div className="text-[9.5px] font-bold uppercase tracking-wider text-[#554631]">
                        SỨC MẠNH
                      </div>
                      <div className="mt-0.5 text-[11.5px] font-bold text-[#1c1915]">
                        {physicalStats.strength}
                      </div>
                    </div>
                    <div className="border border-[#1c1915]/50 bg-[#f3ead3] px-2 py-1.5">
                      <div className="text-[9.5px] font-bold uppercase tracking-wider text-[#554631]">
                        TỐC ĐỘ
                      </div>
                      <div className="mt-0.5 text-[11.5px] font-bold text-[#1c1915]">
                        {physicalStats.speed}
                      </div>
                    </div>
                    <div className="border border-[#1c1915]/50 bg-[#f3ead3] px-2 py-1.5">
                      <div className="text-[9.5px] font-bold uppercase tracking-wider text-[#554631]">
                        SỨC BỀN
                      </div>
                      <div className="mt-0.5 text-[11.5px] font-bold text-[#1c1915]">
                        {physicalStats.endurance}
                      </div>
                    </div>
                    <div className="border border-[#1c1915]/50 bg-[#f3ead3] px-2 py-1.5">
                      <div className="text-[9.5px] font-bold uppercase tracking-wider text-[#554631]">
                        TRÍ TUỆ
                      </div>
                      <div className="mt-0.5 text-[11.5px] font-bold text-[#1c1915]">
                        {physicalStats.intelligence}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Trạng Thái Cơ Thể */}
                <div
                  className={`border p-2.5 font-['Courier_Prime','JetBrains_Mono',monospace] ${
                    vitalDanger
                      ? 'border-[#a81c1c] bg-[#a81c1c]/10'
                      : 'border-[#1c1915] bg-[#e6d8b5]/45'
                  }`}
                >
                  <div
                    className={`text-[10px] font-bold uppercase tracking-widest ${
                      vitalDanger ? 'text-[#a81c1c]' : 'text-[#554631]'
                    }`}
                  >
                    TRẠNG THÁI CƠ THỂ
                  </div>
                  <div
                    className={`mt-1 text-xs font-bold leading-relaxed ${
                      vitalDanger ? 'text-[#a81c1c]' : 'text-[#1c1915]'
                    }`}
                  >
                    {bodyStatusText}
                  </div>
                  {destiny?.bodyStatus?.trim() &&
                    vitals?.condition?.trim() &&
                    destiny.bodyStatus.trim().toLowerCase() !==
                      vitals.condition.trim().toLowerCase() && (
                      <div className="mt-1 text-[11px] leading-relaxed text-[#3a3022]">
                        {destiny.bodyStatus.trim()}
                      </div>
                    )}
                </div>
              </div>
            </section>

            {/* 5. 3 MỤC MỞ RỘNG (COLLAPSIBLE ACCORDIONS [+] / [-]) */}
            <section className="space-y-2.5 font-['Courier_Prime','JetBrains_Mono',monospace]">
              {/* Accordion 1: Tin Vắn Thế Giới & Mục Tiêu */}
              <div className="border-2 border-[#1c1915] bg-[#f3ead3]">
                <button
                  type="button"
                  onClick={() => toggleAccordion('news_objectives')}
                  aria-expanded={openAccordions.news_objectives}
                  className="flex w-full items-center justify-between gap-3 bg-[#e6d8b5] px-3.5 py-2.5 text-left transition-colors hover:bg-[#ddd0a8]"
                >
                  <div className="min-w-0">
                    <span className="font-['Cinzel','Playfair_Display',Georgia,serif] text-xs font-bold uppercase tracking-[0.1em] text-[#1c1915] sm:text-sm">
                      I. TIN VẮN THẾ GIỚI &amp; MỤC TIÊU
                    </span>
                    <span className="ml-2 text-[11px] font-bold tabular-nums text-[#554631]">
                      ({objectives.length} mục tiêu · {rumors.length} tin News Coo)
                    </span>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-[#1c1915]">
                    {openAccordions.news_objectives ? '[-]' : '[+]'}
                  </span>
                </button>

                {openAccordions.news_objectives && (
                  <div className="space-y-3 border-t border-[#1c1915] p-3.5">
                    {/* Mục tiêu hiện tại */}
                    <div>
                      <div className="mb-1.5 text-[10px] font-bold uppercase tracking-widest text-[#1c5a8a]">
                        ▸ MỤC TIÊU HẢI TRÌNH HIỆN TẠI
                      </div>
                      {objectives.length === 0 ? (
                        <div className="text-[11.5px] italic text-[#5b4d37]">
                          Chưa có mục tiêu cụ thể nào được ghi nhận.
                        </div>
                      ) : (
                        <ul className="space-y-2">
                          {objectives.map((obj, idx) => (
                            <li
                              key={`obj_${idx}_${obj.title}`}
                              className="border border-[#1c1915]/55 bg-[#e6d8b5]/45 p-2.5 text-[11.5px]"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="font-bold leading-snug text-[#1c1915]">
                                    {obj.status === 'completed'
                                      ? '[HOÀN THÀNH] '
                                      : obj.status === 'failed'
                                        ? '[THẤT BẠI] '
                                        : '■ '}
                                    {obj.title}
                                  </div>
                                  {(obj.progress || obj.location) && (
                                    <div className="mt-0.5 text-[11px] text-[#453927]">
                                      {[obj.progress, obj.location]
                                        .filter(Boolean)
                                        .join(' · ')}
                                    </div>
                                  )}
                                </div>
                                {onDismissObjective && (
                                  <button
                                    type="button"
                                    onClick={() => onDismissObjective(obj.title)}
                                    title="Dọn mục tiêu này"
                                    className="shrink-0 border border-[#1c1915]/40 p-1 text-[#554631] hover:border-[#a81c1c] hover:text-[#a81c1c]"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                )}
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* Tin vắn News Coo */}
                    <div className="border-t border-[#1c1915]/30 pt-3">
                      <div className="mb-1.5 text-[10px] font-bold uppercase tracking-widest text-[#a81c1c]">
                        ▸ ĐIỆN BÁO NEWS COO TOÀN CẦU
                      </div>
                      {rumors.length === 0 ? (
                        <div className="text-[11.5px] italic text-[#5b4d37]">
                          Hải Âu Đưa Tin chưa ghi nhận tin vắn mới từ các vùng biển khác.
                        </div>
                      ) : (
                        <ul className="space-y-2">
                          {rumors.map((rm, idx) => {
                            const isHot = /nóng/i.test(rm.status || '');
                            const isTrue = /tin\s*thật/i.test(rm.status || '');
                            return (
                              <li
                                key={`rumor_${idx}_${rm.title}`}
                                className="border border-[#1c1915]/55 bg-[#f3ead3] p-2.5 text-[11.5px]"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-1.5">
                                  <span
                                    className={`border px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wider ${
                                      isHot
                                        ? 'border-[#a81c1c] bg-[#a81c1c] text-[#f3ead3]'
                                        : isTrue
                                          ? 'border-[#1c5a8a] text-[#1c5a8a]'
                                          : 'border-[#1c1915] text-[#1c1915]'
                                    }`}
                                  >
                                    {rm.status || 'TIN BIỂN CẢ'}
                                  </span>
                                  <span className="text-[10px] text-[#5b4d37]">
                                    {rm.source}
                                  </span>
                                </div>
                                <div className="mt-1 font-['Playfair_Display',Georgia,serif] text-xs font-bold leading-snug text-[#1c1915]">
                                  {rm.title}
                                </div>
                                {rm.content && (
                                  <p className="mt-1 text-[11px] leading-relaxed text-[#3a3022]">
                                    {rm.content}
                                  </p>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    triggerAction(
                                      `Tìm hiểu thêm tin tức trên Thời Báo Kinh Tế Thế Giới về: "${rm.title}".`,
                                    )
                                  }
                                  className="mt-1.5 inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wider text-[#1c5a8a] underline underline-offset-2 hover:text-[#a81c1c]"
                                >
                                  <Send className="h-3 w-3" />
                                  <span>Dò hỏi tin này</span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Accordion 2: Danh Sách Đồng Đội & Quan Hệ */}
              <div className="border-2 border-[#1c1915] bg-[#f3ead3]">
                <button
                  type="button"
                  onClick={() => toggleAccordion('crew_relations')}
                  aria-expanded={openAccordions.crew_relations}
                  className="flex w-full items-center justify-between gap-3 bg-[#e6d8b5] px-3.5 py-2.5 text-left transition-colors hover:bg-[#ddd0a8]"
                >
                  <div className="min-w-0">
                    <span className="font-['Cinzel','Playfair_Display',Georgia,serif] text-xs font-bold uppercase tracking-[0.1em] text-[#1c1915] sm:text-sm">
                      II. DANH SÁCH ĐỒNG ĐỘI &amp; QUAN HỆ
                    </span>
                    <span className="ml-2 text-[11px] font-bold tabular-nums text-[#554631]">
                      ({livingRelations.length} nhân vật
                      {deceasedRelations.length > 0
                        ? ` · ${deceasedRelations.length} đã tử vong`
                        : ''}
                      )
                    </span>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-[#1c1915]">
                    {openAccordions.crew_relations ? '[-]' : '[+]'}
                  </span>
                </button>

                {openAccordions.crew_relations && (
                  <div className="space-y-2.5 border-t border-[#1c1915] p-3.5">
                    {livingRelations.length === 0 && deceasedRelations.length === 0 ? (
                      <div className="text-[11.5px] italic text-[#5b4d37]">
                        Chưa có đồng đội (Nakama), băng hải tặc, Hải Quân hay nhân vật nào xuất hiện trong hồ sơ.
                      </div>
                    ) : (
                      <>
                        {livingRelations.map((rel, idx) => {
                          const aff = formatRelationAffinityPct(rel);
                          const rowKey = `rel_${idx}_${rel.name}`;
                          const isOpen = expandedItemKey === rowKey;
                          return (
                            <div
                              key={rowKey}
                              className="border border-[#1c1915]/70 bg-[#e6d8b5]/40"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedItemKey(isOpen ? null : rowKey)
                                }
                                className="flex w-full items-start justify-between gap-2.5 px-3 py-2 text-left transition-colors hover:bg-[#e6d8b5]/80"
                              >
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-baseline gap-x-2">
                                    <span className="font-['Playfair_Display',Georgia,serif] text-sm font-bold text-[#1c1915]">
                                      {rel.name}
                                    </span>
                                    {rel.kind && (
                                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#554631]">
                                        [{rel.kind}]
                                      </span>
                                    )}
                                  </div>
                                  <div className="mt-0.5 text-[11px] text-[#3a3022]">
                                    {[rel.faction, rel.realm]
                                      .filter((s) => s && !isPlaceholder(s))
                                      .join(' · ') || 'Chưa rõ thân phận'}
                                  </div>
                                  {rel.statusNote && (
                                    <div className="mt-1 text-[11px] italic leading-snug text-[#4d3f2c]">
                                      “{rel.statusNote}”
                                    </div>
                                  )}
                                </div>
                                <div className="shrink-0 text-right">
                                  <div
                                    className={`text-xs font-bold tabular-nums ${aff.toneClass}`}
                                  >
                                    {aff.label}
                                  </div>
                                  {rel.attitude && (
                                    <div className="mt-0.5 text-[10px] font-bold text-[#453927]">
                                      {rel.attitude}
                                    </div>
                                  )}
                                </div>
                              </button>

                              {isOpen && (
                                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1c1915]/30 bg-[#f3ead3] px-3 py-2 text-[11px]">
                                  <div className="flex items-center gap-1 text-[#453927]">
                                    <MapPin className="h-3 w-3 shrink-0 text-[#1c5a8a]" />
                                    <span>
                                      {rel.location?.trim() || 'Chưa rõ tung tích'}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        triggerAction(
                                          `Chủ động bắt chuyện / tương tác với ${rel.name}.`,
                                        )
                                      }
                                      className="inline-flex items-center gap-1 border border-[#1c1915] bg-[#1c1915] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wider text-[#f3ead3] hover:bg-[#1c5a8a]"
                                    >
                                      <Heart className="h-3 w-3" />
                                      <span>Tương tác</span>
                                    </button>
                                    {onDeleteRelation && (
                                      <button
                                        type="button"
                                        onClick={() => onDeleteRelation(rel.name)}
                                        className="inline-flex items-center gap-1 border border-[#a81c1c] px-2 py-1 text-[10.5px] font-bold uppercase text-[#a81c1c] hover:bg-[#a81c1c] hover:text-[#f3ead3]"
                                      >
                                        <Trash2 className="h-3 w-3" />
                                        <span>Gỡ</span>
                                      </button>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}

                        {deceasedRelations.length > 0 && (
                          <div className="border-t border-dashed border-[#1c1915]/50 pt-2.5">
                            <div className="mb-1.5 flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#a81c1c]">
                              <Skull className="h-3.5 w-3.5" />
                              <span>ĐÃ TỬ VONG ({deceasedRelations.length})</span>
                            </div>
                            <ul className="space-y-1">
                              {deceasedRelations.map((rel, idx) => (
                                <li
                                  key={`dead_${idx}_${rel.name}`}
                                  className="flex items-center justify-between gap-2 border border-[#1c1915]/35 bg-[#e6d8b5]/35 px-2.5 py-1.5 text-[11px] text-[#5b4d37]"
                                >
                                  <span className="line-through font-bold">
                                    {rel.name}
                                  </span>
                                  <span className="truncate italic">
                                    {rel.statusNote || 'Đã tử vong'}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Accordion 3: Khoang Chứa & Hành Trang */}
              <div className="border-2 border-[#1c1915] bg-[#f3ead3]">
                <button
                  type="button"
                  onClick={() => toggleAccordion('cargo_inventory')}
                  aria-expanded={openAccordions.cargo_inventory}
                  className="flex w-full items-center justify-between gap-3 bg-[#e6d8b5] px-3.5 py-2.5 text-left transition-colors hover:bg-[#ddd0a8]"
                >
                  <div className="min-w-0">
                    <span className="font-['Cinzel','Playfair_Display',Georgia,serif] text-xs font-bold uppercase tracking-[0.1em] text-[#1c1915] sm:text-sm">
                      III. KHOANG CHỨA &amp; HÀNH TRANG
                    </span>
                    <span className="ml-2 text-[11px] font-bold tabular-nums text-[#554631]">
                      ({inventory.length} vật phẩm
                      {equippedList.length > 0
                        ? ` · ${equippedList.length} đang dùng`
                        : ''}
                      )
                    </span>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-[#1c1915]">
                    {openAccordions.cargo_inventory ? '[-]' : '[+]'}
                  </span>
                </button>

                {openAccordions.cargo_inventory && (
                  <div className="space-y-3 border-t border-[#1c1915] p-3.5">
                    {/* Equipped Items Summary (if any) */}
                    {equippedList.length > 0 && (
                      <div className="border border-[#1c1915]/60 bg-[#e6d8b5]/55 p-2.5">
                        <div className="mb-1.5 text-[10px] font-bold uppercase tracking-widest text-[#1c5a8a]">
                          ▸ TRANG BỊ &amp; CHIẾN THUYỀN HIỆN TẠI
                        </div>
                        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                          {equippedList.map(({ slot, label, item }) => (
                            <div
                              key={slot}
                              className="border border-[#1c1915]/40 bg-[#f3ead3] px-2.5 py-1.5 text-[11px]"
                            >
                              <div className="text-[9.5px] font-bold uppercase text-[#554631]">
                                {label}
                              </div>
                              <div className="font-bold text-[#1c1915]">
                                {item?.name}
                              </div>
                              {item?.effect && (
                                <div className="mt-0.5 text-[10.5px] text-[#3a3022]">
                                  {item.effect}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Inventory Cargo Ledger */}
                    {inventory.length === 0 ? (
                      <div className="text-[11.5px] italic text-[#5b4d37]">
                        Khoang chứa hiện chưa ghi nhận Log Pose, Vivre Card, Den Den Mushi, nhu yếu phẩm hay kho báu nào.
                      </div>
                    ) : (
                      <ul className="space-y-1.5">
                        {inventory.map((item, idx) => {
                          const rowKey = `inv_${idx}_${item.name}`;
                          const isOpen = expandedItemKey === rowKey;
                          return (
                            <li
                              key={rowKey}
                              className="border border-[#1c1915]/65 bg-[#e6d8b5]/35"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedItemKey(isOpen ? null : rowKey)
                                }
                                className="flex w-full items-start justify-between gap-2 px-3 py-2 text-left transition-colors hover:bg-[#e6d8b5]/75"
                              >
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-[#1c1915]">
                                    {item.name}
                                  </div>
                                  <div className="mt-0.5 text-[10.5px] text-[#4e412d]">
                                    {[item.category, item.quality]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </div>
                                  {item.effect && (
                                    <div className="mt-0.5 text-[11px] leading-snug text-[#3a3022]">
                                      {item.effect}
                                    </div>
                                  )}
                                </div>
                                <span className="shrink-0 border border-[#1c1915] bg-[#f3ead3] px-1.5 py-0.5 text-[10.5px] font-bold tabular-nums text-[#1c1915]">
                                  ×{item.quantity || '1'}
                                </span>
                              </button>

                              {isOpen && (
                                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#1c1915]/30 bg-[#f3ead3] px-3 py-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      triggerAction(
                                        `Lấy ra kiểm tra / sử dụng "${item.name}" trong hành trang.`,
                                      )
                                    }
                                    className="inline-flex items-center gap-1 border border-[#1c1915] bg-[#1c1915] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wider text-[#f3ead3] hover:bg-[#1c5a8a]"
                                  >
                                    <Send className="h-3 w-3" />
                                    <span>Sử dụng / Kiểm tra</span>
                                  </button>
                                  {onDeleteInventoryItem && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onDeleteInventoryItem(item, idx)
                                      }
                                      className="inline-flex items-center gap-1 border border-[#a81c1c] px-2 py-1 text-[10.5px] font-bold uppercase text-[#a81c1c] hover:bg-[#a81c1c] hover:text-[#f3ead3]"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                      <span>Xóa</span>
                                    </button>
                                  )}
                                </div>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {/* Newspaper Colophon Footer */}
        <footer className="mt-5 border-t-[3px] border-double border-[#1c1915] pt-2.5 text-center font-['Courier_Prime','JetBrains_Mono',monospace] text-[10px] font-bold uppercase tracking-[0.14em] text-[#554631]">
          ★ PHÁT HÀNH BỞI HẢI ÂU ĐƯA TIN (NEWS COO) • ĐỒNG BỘ 1 CHIỀU TỪ CHÍNH VĂN ★
        </footer>
      </div>

      <MvuPortraitPickerModal
        open={portraitPickerOpen}
        variant="one_piece"
        mcName={displayName}
        currentPortrait={effectivePortrait}
        lobbyAvatarData={mcAvatarData}
        sessionGallery={sessionGallery}
        onClose={() => setPortraitPickerOpen(false)}
        onSelectPortrait={(nextPortrait) => {
          onUpdatePortrait?.(nextPortrait);
        }}
      />
    </div>
  );
}
