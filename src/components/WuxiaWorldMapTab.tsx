import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react';
import {
  AlertTriangle,
  Anchor,
  ArrowLeft,
  BookOpen,
  Compass,
  Crosshair,
  DoorOpen,
  Eye,
  EyeOff,
  Flag,
  Flame,
  Landmark,
  MapPin,
  Minus,
  Navigation,
  PawPrint,
  Plus,
  RotateCcw,
  Search,
  Shield,
  ShieldAlert,
  Sparkles,
  Store,
  Trees,
  Utensils,
  Wind,
} from 'lucide-react';
import type { MvuSnapshot, WorldLorebookEntry } from '../types/ark';
import {
  resolveWuxiaMountProfile,
  resolveWuxiaPetProfile,
} from '../data/wuxiaMountPetCatalog';
import {
  buildSubZoneTravelPrompts,
  getLocationAlerts,
  matchCurrentMapLocation,
  matchCurrentSubZoneId,
  resolveLocationBlueprint,
  WUXIA_CATEGORY_META,
  WUXIA_DANGER_META,
  WUXIA_WORLD_MAP_IMAGE_URL,
  WUXIA_WORLD_MAP_LOCATIONS,
  type WuxiaBlueprintLayout,
  type WuxiaLocationAlertInfo,
  type WuxiaMapCategory,
  type WuxiaMapLocation,
  type WuxiaSubZone,
  type WuxiaSubZoneIconKind,
} from '../data/wuxiaWorldMap';
import { normalizeMvuEntityKey } from '../utils/mvuState';

interface WuxiaWorldMapTabProps {
  snapshot: MvuSnapshot | null;
  lorebook: WorldLorebookEntry[];
  mcName: string;
  onInjectAction: (prompt: string) => void;
}

type CategoryFilter = 'all' | WuxiaMapCategory;

const MIN_SCALE = 1;
const MAX_SCALE = 3.2;
const DRAG_THRESHOLD_PX = 8;

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function getSubZoneIcon(kind: WuxiaSubZoneIconKind) {
  switch (kind) {
    case 'gate':
      return DoorOpen;
    case 'hall':
      return Landmark;
    case 'market':
      return Store;
    case 'tavern':
      return Utensils;
    case 'dock':
      return Anchor;
    case 'garrison':
      return Shield;
    case 'library':
      return BookOpen;
    case 'forbidden':
      return ShieldAlert;
    case 'garden':
      return Trees;
    case 'road':
    default:
      return Compass;
  }
}

function BlueprintTerrainSvg({
  layout,
  subZones,
  edges,
  selectedSubZoneId,
}: {
  layout: WuxiaBlueprintLayout;
  subZones: WuxiaSubZone[];
  edges: { from: string; to: string; dashed?: boolean }[];
  selectedSubZoneId: string | null;
}) {
  const zoneById = useMemo(() => {
    const map = new Map<string, WuxiaSubZone>();
    for (const z of subZones) map.set(z.id, z);
    return map;
  }, [subZones]);

  return (
    <svg
      viewBox="0 0 400 260"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id="wuxia-blueprint-grid"
          width="20"
          height="20"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 20 0 L 0 0 0 20"
            fill="none"
            stroke="rgba(217, 179, 114, 0.08)"
            strokeWidth="0.7"
          />
        </pattern>
        <radialGradient id="wuxia-blueprint-glow" cx="50%" cy="48%" r="55%">
          <stop offset="0%" stopColor="rgba(217, 165, 82, 0.14)" />
          <stop offset="100%" stopColor="rgba(16, 12, 8, 0)" />
        </radialGradient>
      </defs>

      <rect width="400" height="260" fill="url(#wuxia-blueprint-grid)" />
      <rect width="400" height="260" fill="url(#wuxia-blueprint-glow)" />

      {/* Antique Ming double-line map border */}
      <rect
        x="8"
        y="8"
        width="384"
        height="244"
        rx="4"
        fill="none"
        stroke="rgba(217, 179, 114, 0.28)"
        strokeWidth="1.2"
      />
      <rect
        x="12"
        y="12"
        width="376"
        height="236"
        rx="2"
        fill="none"
        stroke="rgba(217, 179, 114, 0.14)"
        strokeWidth="0.7"
      />

      {layout === 'city_grid' && (
        <g stroke="rgba(217, 179, 114, 0.26)" fill="none">
          <rect
            x="44"
            y="30"
            width="312"
            height="200"
            strokeWidth="2.2"
            strokeDasharray="10 3"
          />
          <rect
            x="50"
            y="36"
            width="300"
            height="188"
            strokeWidth="0.9"
            stroke="rgba(217, 179, 114, 0.18)"
          />
          <rect
            x="145"
            y="84"
            width="110"
            height="86"
            strokeWidth="1"
            fill="rgba(217, 179, 114, 0.04)"
          />
          <line x1="200" y1="30" x2="200" y2="230" strokeWidth="1" strokeDasharray="4 4" />
          <line x1="44" y1="130" x2="356" y2="130" strokeWidth="1" strokeDasharray="4 4" />
        </g>
      )}

      {layout === 'water_city' && (
        <g fill="none">
          <path
            d="M 12 208 C 76 184, 108 164, 168 176 C 232 188, 280 218, 388 188"
            stroke="rgba(56, 189, 248, 0.22)"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <path
            d="M 12 208 C 76 184, 108 164, 168 176 C 232 188, 280 218, 388 188"
            stroke="rgba(125, 211, 252, 0.3)"
            strokeWidth="1.2"
            strokeDasharray="6 4"
          />
          <path
            d="M 160 176 C 175 130, 224 98, 310 74"
            stroke="rgba(56, 189, 248, 0.14)"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M 48 164 L 48 36 L 352 36 L 352 156"
            stroke="rgba(217, 179, 114, 0.26)"
            strokeWidth="1.8"
            strokeDasharray="8 3"
          />
        </g>
      )}

      {layout === 'mountain_sect' && (
        <g fill="none">
          <ellipse
            cx="206"
            cy="118"
            rx="154"
            ry="94"
            stroke="rgba(217, 179, 114, 0.14)"
            strokeWidth="1"
          />
          <ellipse
            cx="208"
            cy="106"
            rx="112"
            ry="68"
            stroke="rgba(217, 179, 114, 0.2)"
            strokeWidth="1.1"
          />
          <ellipse
            cx="210"
            cy="92"
            rx="68"
            ry="40"
            stroke="rgba(217, 179, 114, 0.26)"
            strokeWidth="1.2"
            fill="rgba(217, 179, 114, 0.04)"
          />
          <path
            d="M 28 76 L 58 40 L 88 74 M 310 68 L 340 34 L 372 72"
            stroke="rgba(217, 179, 114, 0.2)"
            strokeWidth="1.2"
          />
        </g>
      )}

      {layout === 'cliff_citadel' && (
        <g fill="none">
          <path
            d="M 16 172 C 94 148, 134 108, 198 112 C 266 116, 316 86, 386 64"
            stroke="rgba(244, 63, 94, 0.22)"
            strokeWidth="2.5"
            strokeDasharray="6 3"
          />
          <path
            d="M 16 198 C 98 176, 152 146, 224 150 C 292 154, 336 130, 386 112"
            stroke="rgba(217, 179, 114, 0.16)"
            strokeWidth="1.2"
          />
          <polygon
            points="146,44 268,44 318,120 250,174 142,166 106,104"
            stroke="rgba(217, 179, 114, 0.28)"
            strokeWidth="1.5"
            fill="rgba(217, 179, 114, 0.04)"
          />
        </g>
      )}

      {layout === 'island' && (
        <g fill="none">
          <ellipse
            cx="204"
            cy="130"
            rx="172"
            ry="108"
            stroke="rgba(56, 189, 248, 0.14)"
            strokeWidth="1"
            strokeDasharray="8 6"
          />
          <ellipse
            cx="204"
            cy="130"
            rx="142"
            ry="88"
            stroke="rgba(56, 189, 248, 0.22)"
            strokeWidth="1.3"
          />
          <path
            d="M 88 158 C 72 110, 112 52, 206 46 C 294 42, 336 86, 324 148 C 314 198, 250 214, 176 206 C 122 200, 98 186, 88 158 Z"
            stroke="rgba(217, 179, 114, 0.3)"
            strokeWidth="1.6"
            fill="rgba(217, 179, 114, 0.05)"
          />
          <circle
            cx="206"
            cy="126"
            r="46"
            stroke="rgba(217, 179, 114, 0.16)"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
        </g>
      )}

      {layout === 'valley' && (
        <g fill="none">
          <path
            d="M 16 32 C 92 48, 128 96, 114 162 C 102 206, 62 224, 18 242"
            stroke="rgba(217, 179, 114, 0.22)"
            strokeWidth="1.8"
          />
          <path
            d="M 384 26 C 312 52, 286 102, 298 164 C 308 206, 344 226, 384 242"
            stroke="rgba(217, 179, 114, 0.22)"
            strokeWidth="1.8"
          />
          <path
            d="M 184 248 C 194 196, 218 166, 204 126 C 192 88, 212 56, 200 18"
            stroke="rgba(56, 189, 248, 0.16)"
            strokeWidth="9"
            strokeLinecap="round"
          />
        </g>
      )}

      {layout === 'frontier_post' && (
        <g fill="none">
          <path
            d="M 16 196 C 110 176, 240 144, 384 114"
            stroke="rgba(217, 179, 114, 0.2)"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M 176 244 C 188 178, 204 106, 216 18"
            stroke="rgba(217, 179, 114, 0.16)"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <rect
            x="92"
            y="62"
            width="220"
            height="132"
            rx="12"
            stroke="rgba(217, 179, 114, 0.22)"
            strokeWidth="1.2"
            strokeDasharray="6 4"
          />
        </g>
      )}

      {/* Connecting paths between sub-zone nodes */}
      {edges.map((edge, idx) => {
        const from = zoneById.get(edge.from);
        const to = zoneById.get(edge.to);
        if (!from || !to) return null;
        const x1 = (from.bx / 100) * 400;
        const y1 = (from.by / 100) * 260;
        const x2 = (to.bx / 100) * 400;
        const y2 = (to.by / 100) * 260;
        const isHighlighted =
          selectedSubZoneId === edge.from || selectedSubZoneId === edge.to;

        return (
          <line
            key={`${edge.from}-${edge.to}-${idx}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={
              isHighlighted
                ? 'rgba(251, 191, 36, 0.65)'
                : edge.dashed
                  ? 'rgba(248, 113, 113, 0.34)'
                  : 'rgba(217, 179, 114, 0.36)'
            }
            strokeWidth={isHighlighted ? 2 : 1.3}
            strokeDasharray={edge.dashed ? '4 4' : undefined}
          />
        );
      })}

      {/* Compass direction labels */}
      <g
        fill="rgba(217, 179, 114, 0.42)"
        fontSize="8.5"
        fontWeight="600"
        textAnchor="middle"
      >
        <text x="200" y="24">
          BẮC
        </text>
        <text x="200" y="244">
          NAM
        </text>
        <text x="24" y="133">
          TÂY
        </text>
        <text x="376" y="133">
          ĐÔNG
        </text>
      </g>
    </svg>
  );
}

/**
 * Pixel-crisp Pan & Pinch-to-Zoom Tier-2 map canvas for regions that have real detail map artwork
 * (e.g. Thành Đô). Uses direct width/height sizing — ZERO CSS transform: scale on the image.
 */
function CrispRegionalDetailImageMap({
  location,
  subZones,
  selectedSubZoneId,
  matchedCurrentSubZoneId,
  onSelectSubZone,
}: {
  location: WuxiaMapLocation;
  subZones: WuxiaSubZone[];
  selectedSubZoneId: string | null;
  matchedCurrentSubZoneId: string | null;
  onSelectSubZone: (subZoneId: string) => void;
}) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);
  const [baseSize, setBaseSize] = useState<{ w: number; h: number }>({
    w: 0,
    h: 0,
  });
  const [imageFailed, setImageFailed] = useState(false);

  const scaleRef = useRef(scale);
  scaleRef.current = scale;

  const pendingScrollRef = useRef<{
    mapFracX: number;
    mapFracY: number;
    focalViewX: number;
    focalViewY: number;
  } | null>(null);

  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(
    new Map(),
  );
  const panStateRef = useRef<{
    pointerId: number | null;
    startX: number;
    startY: number;
    startScrollLeft: number;
    startScrollTop: number;
    isPanning: boolean;
  }>({
    pointerId: null,
    startX: 0,
    startY: 0,
    startScrollLeft: 0,
    startScrollTop: 0,
    isPanning: false,
  });
  const pinchStateRef = useRef<{
    active: boolean;
    startDist: number;
    startScale: number;
    mapFracX: number;
    mapFracY: number;
  }>({
    active: false,
    startDist: 1,
    startScale: 1,
    mapFracX: 0.5,
    mapFracY: 0.5,
  });
  const didDragOrPinchRef = useRef(false);
  const pinDownRef = useRef<{
    zoneId: string;
    pointerId: number;
    x: number;
    y: number;
  } | null>(null);

  useEffect(() => {
    setScale(1);
    setImageFailed(false);
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = 0;
      scrollRef.current.scrollTop = 0;
    }
  }, [location.id, location.detailMapImage]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const updateSize = () => {
      const w = Math.round(el.clientWidth);
      const h = Math.round(el.clientHeight);
      if (w > 0 && h > 0) {
        setBaseSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
      }
    };
    updateSize();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [location.id]);

  useLayoutEffect(() => {
    const pending = pendingScrollRef.current;
    const el = scrollRef.current;
    if (!pending || !el) return;
    pendingScrollRef.current = null;

    if (scale <= 1.005) {
      el.scrollLeft = 0;
      el.scrollTop = 0;
      return;
    }

    const surfaceW =
      baseSize.w > 0 ? Math.round(baseSize.w * scale) : el.scrollWidth;
    const surfaceH =
      baseSize.h > 0 ? Math.round(baseSize.h * scale) : el.scrollHeight;
    const targetLeft = pending.mapFracX * surfaceW - pending.focalViewX;
    const targetTop = pending.mapFracY * surfaceH - pending.focalViewY;
    const maxLeft = Math.max(0, surfaceW - el.clientWidth);
    const maxTop = Math.max(0, surfaceH - el.clientHeight);

    el.scrollLeft = clamp(targetLeft, 0, maxLeft);
    el.scrollTop = clamp(targetTop, 0, maxTop);
  }, [scale, baseSize]);

  const zoomAtFocalPoint = useCallback(
    (nextScaleRaw: number, focalViewX?: number, focalViewY?: number) => {
      const el = scrollRef.current;
      const nextScale = clamp(
        Number(nextScaleRaw.toFixed(2)),
        MIN_SCALE,
        MAX_SCALE,
      );
      if (!el) {
        setScale(nextScale);
        return;
      }
      const viewW = el.clientWidth || 1;
      const viewH = el.clientHeight || 1;
      const fx = focalViewX ?? viewW / 2;
      const fy = focalViewY ?? viewH / 2;
      const curW = Math.max(el.scrollWidth, viewW);
      const curH = Math.max(el.scrollHeight, viewH);

      pendingScrollRef.current = {
        mapFracX: clamp((el.scrollLeft + fx) / curW, 0, 1),
        mapFracY: clamp((el.scrollTop + fy) / curH, 0, 1),
        focalViewX: fx,
        focalViewY: fy,
      };
      setScale(nextScale);
    },
    [],
  );

  const resetView = useCallback(() => {
    pendingScrollRef.current = {
      mapFracX: 0.5,
      mapFracY: 0.5,
      focalViewX: (scrollRef.current?.clientWidth || 0) / 2,
      focalViewY: (scrollRef.current?.clientHeight || 0) / 2,
    };
    setScale(MIN_SCALE);
  }, []);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const el = scrollRef.current;
    if (!el) return;

    if (activePointersRef.current.size === 1) {
      didDragOrPinchRef.current = false;
      pinchStateRef.current.active = false;
      panStateRef.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        startScrollLeft: el.scrollLeft,
        startScrollTop: el.scrollTop,
        isPanning: false,
      };
    } else if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const rect = el.getBoundingClientRect();
      const midX = (pts[0].x + pts[1].x) / 2 - rect.left;
      const midY = (pts[0].y + pts[1].y) / 2 - rect.top;
      const curW = Math.max(el.scrollWidth, el.clientWidth || 1);
      const curH = Math.max(el.scrollHeight, el.clientHeight || 1);

      pinchStateRef.current = {
        active: true,
        startDist: Math.max(dist, 12),
        startScale: scaleRef.current,
        mapFracX: clamp((el.scrollLeft + midX) / curW, 0, 1),
        mapFracY: clamp((el.scrollTop + midY) / curH, 0, 1),
      };
      panStateRef.current.isPanning = false;
      didDragOrPinchRef.current = true;
      pinDownRef.current = null;
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!activePointersRef.current.has(e.pointerId)) return;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const el = scrollRef.current;
    if (!el) return;

    if (activePointersRef.current.size === 2 && pinchStateRef.current.active) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const rect = el.getBoundingClientRect();
      const midX = (pts[0].x + pts[1].x) / 2 - rect.left;
      const midY = (pts[0].y + pts[1].y) / 2 - rect.top;

      const ratio = dist / pinchStateRef.current.startDist;
      const nextScale = clamp(
        Number((pinchStateRef.current.startScale * ratio).toFixed(2)),
        MIN_SCALE,
        MAX_SCALE,
      );

      pendingScrollRef.current = {
        mapFracX: pinchStateRef.current.mapFracX,
        mapFracY: pinchStateRef.current.mapFracY,
        focalViewX: midX,
        focalViewY: midY,
      };
      setScale(nextScale);
      return;
    }

    if (
      activePointersRef.current.size === 1 &&
      panStateRef.current.pointerId === e.pointerId
    ) {
      const dx = e.clientX - panStateRef.current.startX;
      const dy = e.clientY - panStateRef.current.startY;
      const moved = Math.hypot(dx, dy);

      if (!panStateRef.current.isPanning && moved > DRAG_THRESHOLD_PX) {
        panStateRef.current.isPanning = true;
        didDragOrPinchRef.current = true;
        pinDownRef.current = null;
      }

      if (panStateRef.current.isPanning && scaleRef.current > 1.005) {
        const maxLeft = Math.max(0, el.scrollWidth - el.clientWidth);
        const maxTop = Math.max(0, el.scrollHeight - el.clientHeight);
        el.scrollLeft = clamp(panStateRef.current.startScrollLeft - dx, 0, maxLeft);
        el.scrollTop = clamp(panStateRef.current.startScrollTop - dy, 0, maxTop);
      }
    }
  };

  const handlePointerUpOrCancel = (e: ReactPointerEvent<HTMLDivElement>) => {
    activePointersRef.current.delete(e.pointerId);

    if (activePointersRef.current.size === 0) {
      const wasGesture = didDragOrPinchRef.current;
      panStateRef.current.pointerId = null;
      panStateRef.current.isPanning = false;
      pinchStateRef.current.active = false;
      if (wasGesture) {
        window.setTimeout(() => {
          didDragOrPinchRef.current = false;
        }, 80);
      }
    } else if (activePointersRef.current.size === 1) {
      pinchStateRef.current.active = false;
      const [remId, remPt] = Array.from(activePointersRef.current.entries())[0];
      const el = scrollRef.current;
      if (el) {
        panStateRef.current = {
          pointerId: remId,
          startX: remPt.x,
          startY: remPt.y,
          startScrollLeft: el.scrollLeft,
          startScrollTop: el.scrollTop,
          isPanning: false,
        };
      }
    }
  };

  const handleWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaY) < 1) return;
    e.preventDefault();
    const el = scrollRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const fx = e.clientX - rect.left;
    const fy = e.clientY - rect.top;
    const step = e.deltaY < 0 ? 0.25 : -0.25;
    zoomAtFocalPoint(scaleRef.current + step, fx, fy);
  };

  const naturalW = location.detailMapWidth || 1024;
  const naturalH = location.detailMapHeight || 1024;
  const isSquareish = Math.abs(naturalW / naturalH - 1) < 0.15;

  const surfaceStyle =
    baseSize.w > 0 && baseSize.h > 0
      ? {
          width: `${Math.round(baseSize.w * scale)}px`,
          height: `${Math.round(baseSize.h * scale)}px`,
        }
      : {
          width: `${Math.round(scale * 100)}%`,
          height: `${Math.round(scale * 100)}%`,
        };

  return (
    <div
      style={{ aspectRatio: `${naturalW} / ${naturalH}` }}
      className={`relative mx-auto w-full overflow-hidden rounded-2xl border border-amber-500/40 bg-[#1a1c12] shadow-xl shadow-black/60 ${
        isSquareish ? 'max-w-[540px]' : ''
      }`}
    >
      <div
        ref={scrollRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        onWheel={handleWheel}
        className={`h-full w-full touch-none overflow-auto no-scrollbar select-none ${
          scale > 1.005 ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
        }`}
      >
        <div style={surfaceStyle} className="relative shrink-0">
          {!imageFailed && location.detailMapImage ? (
            <img
              src={location.detailMapImage}
              alt={`Bản đồ chi tiết ${location.name}`}
              width={naturalW}
              height={naturalH}
              decoding="async"
              referrerPolicy="no-referrer"
              draggable={false}
              onError={() => setImageFailed(true)}
              className="wuxia-map-crisp-img pointer-events-none block h-full w-full"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#2a2d1b] via-[#1c1f13] to-[#12140c] p-6 text-center">
              <Compass className="h-9 w-9 text-amber-400/75" />
              <p className="mt-2 text-sm font-bold text-amber-100">
                Bản đồ chi tiết {location.name}
              </p>
              <p className="mt-1 text-xs text-stone-300">
                Các điểm khu vực kiến trúc vẫn có thể chạm để chọn và di chuyển.
              </p>
            </div>
          )}

          {/* Subtle vignette so markers remain legible over bright architectural rooftops */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_64%,rgba(10,12,8,0.34)_100%)]" />

          {/* Unified clickable sub-zone buttons positioned accurately over architectural clusters */}
          {subZones.map((zone) => {
            const Icon = getSubZoneIcon(zone.icon);
            const isSelected = selectedSubZoneId === zone.id;
            const isCurrentSubZone = matchedCurrentSubZoneId === zone.id;
            const dMeta = WUXIA_DANGER_META[zone.danger];

            return (
              <button
                key={zone.id}
                type="button"
                data-no-tactile="true"
                onPointerDown={(e) => {
                  if (activePointersRef.current.size === 0) {
                    pinDownRef.current = {
                      zoneId: zone.id,
                      pointerId: e.pointerId,
                      x: e.clientX,
                      y: e.clientY,
                    };
                  }
                }}
                onPointerUp={(e) => {
                  const down = pinDownRef.current;
                  pinDownRef.current = null;
                  if (
                    down &&
                    down.zoneId === zone.id &&
                    down.pointerId === e.pointerId &&
                    activePointersRef.current.size <= 1
                  ) {
                    const moved = Math.hypot(
                      e.clientX - down.x,
                      e.clientY - down.y,
                    );
                    if (moved <= DRAG_THRESHOLD_PX) {
                      e.stopPropagation();
                      onSelectSubZone(zone.id);
                    }
                  }
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (didDragOrPinchRef.current) return;
                  onSelectSubZone(zone.id);
                }}
                style={{
                  left: `${zone.bx}%`,
                  top: `${zone.by}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                aria-pressed={isSelected}
                aria-label={`Chọn khu vực ${zone.name}`}
                className={`group absolute flex min-h-[36px] min-w-[36px] cursor-pointer flex-col items-center justify-center p-1 focus:outline-none ${
                  isSelected ? 'z-30' : isCurrentSubZone ? 'z-25' : 'z-20'
                }`}
              >
                {isCurrentSubZone ? (
                  <span className="mb-0.5 inline-flex items-center gap-0.5 rounded bg-amber-400 px-1.5 py-0.5 text-[9px] font-extrabold text-stone-950 whitespace-nowrap shadow">
                    <Flag className="h-2.5 w-2.5 fill-stone-950" />
                    <span>Đang ở đây</span>
                  </span>
                ) : null}

                <span className="relative flex h-9 w-9 items-center justify-center">
                  {isSelected ? (
                    <span className="absolute inset-0 rounded-xl bg-amber-400/45 blur-[3px]" />
                  ) : null}
                  <span
                    className={`relative flex h-8 w-8 items-center justify-center rounded-xl border shadow-lg transition-transform duration-150 group-hover:scale-110 sm:h-9 sm:w-9 ${
                      isSelected
                        ? 'scale-110 border-amber-300 bg-amber-400 text-stone-950 ring-2 ring-amber-200/75'
                        : `${dMeta.borderClass} bg-[#14110c]/92 text-amber-100`
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span
                    className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border border-stone-950"
                    style={{ backgroundColor: dMeta.dotColor }}
                  />
                </span>

                <span
                  className={`mt-1 max-w-[126px] truncate rounded px-1.5 py-0.5 text-[10px] font-bold leading-tight shadow-md sm:max-w-[150px] sm:text-[10.5px] ${
                    isSelected
                      ? 'border border-amber-200 bg-amber-400 text-stone-950'
                      : 'border border-amber-400/35 bg-[#120e09]/92 text-amber-100'
                  }`}
                >
                  {zone.shortLabel || zone.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Top-left map title seal */}
      <div className="pointer-events-none absolute left-2.5 top-2.5 z-30 rounded-lg border border-amber-400/35 bg-[#120e09]/88 px-2.5 py-1 text-[10px] font-bold tracking-wider text-amber-200 uppercase">
        Địa Đồ Chi Tiết · {location.name}
      </div>

      {/* Bottom-left danger legend */}
      <div className="pointer-events-none absolute bottom-2 left-2 z-30 flex flex-wrap items-center gap-2 rounded-xl border border-amber-500/25 bg-[#120d09]/90 px-2.5 py-1.5 text-[10px] font-medium text-stone-200">
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          An toàn
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-amber-400" />
          Cảnh giác
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-orange-400" />
          Nguy hiểm
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-rose-400" />
          Cấm địa
        </span>
      </div>

      {/* Bottom-right zoom toolbar */}
      <div className="absolute bottom-2 right-2 z-30 flex items-center gap-1 rounded-xl border border-amber-500/30 bg-[#120d09]/94 p-1">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            zoomAtFocalPoint(scale - 0.4);
          }}
          disabled={scale <= MIN_SCALE}
          aria-label="Thu nhỏ bản đồ khu vực"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-200 transition-colors hover:bg-white/10 disabled:opacity-35"
        >
          <Minus className="h-4 w-4" />
        </button>

        <span className="min-w-[34px] text-center text-[10.5px] font-semibold text-amber-200 tabular-nums">
          {scale.toFixed(1)}x
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            zoomAtFocalPoint(scale + 0.4);
          }}
          disabled={scale >= MAX_SCALE}
          aria-label="Phóng to bản đồ khu vực"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-200 transition-colors hover:bg-white/10 disabled:opacity-35"
        >
          <Plus className="h-4 w-4" />
        </button>

        {scale > 1.02 ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              resetView();
            }}
            aria-label="Đặt lại góc nhìn khu vực"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-amber-300 transition-colors hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function WuxiaWorldMapTab({
  snapshot,
  lorebook,
  mcName,
  onInjectAction,
}: WuxiaWorldMapTabProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(
    null,
  );
  const [selectedSubZoneId, setSelectedSubZoneId] = useState<string | null>(
    null,
  );
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllLabels, setShowAllLabels] = useState(false);
  const [mapImageFailed, setMapImageFailed] = useState(false);

  // Direct pixel-dimension zoom state (ZERO CSS transform: scale on the image!)
  const [scale, setScale] = useState(1);
  const [baseSize, setBaseSize] = useState<{ w: number; h: number }>({
    w: 0,
    h: 0,
  });
  const scaleRef = useRef(scale);
  scaleRef.current = scale;

  // Pending scroll target applied synchronously right after scale resize commits
  const pendingScrollRef = useRef<{
    mapFracX: number;
    mapFracY: number;
    focalViewX: number;
    focalViewY: number;
  } | null>(null);

  // Pointer & pinch tracking without premature setPointerCapture
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(
    new Map(),
  );
  const panStateRef = useRef<{
    pointerId: number | null;
    startX: number;
    startY: number;
    startScrollLeft: number;
    startScrollTop: number;
    isPanning: boolean;
  }>({
    pointerId: null,
    startX: 0,
    startY: 0,
    startScrollLeft: 0,
    startScrollTop: 0,
    isPanning: false,
  });
  const pinchStateRef = useRef<{
    active: boolean;
    startDist: number;
    startScale: number;
    mapFracX: number;
    mapFracY: number;
  }>({
    active: false,
    startDist: 1,
    startScale: 1,
    mapFracX: 0.5,
    mapFracY: 0.5,
  });
  const didDragOrPinchRef = useRef(false);
  const pinDownRef = useRef<{
    locId: string;
    pointerId: number;
    x: number;
    y: number;
  } | null>(null);

  // Measure the Tier-1 viewport container whenever Tier 1 is visible or resized
  useEffect(() => {
    if (selectedLocationId) return;
    const el = scrollRef.current;
    if (!el) return;

    const updateSize = () => {
      const w = Math.round(el.clientWidth);
      const h = Math.round(el.clientHeight);
      if (w > 0 && h > 0) {
        setBaseSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
      }
    };

    updateSize();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [selectedLocationId]);

  // Synchronously maintain focal point when map width/height changes with zoom
  useLayoutEffect(() => {
    const pending = pendingScrollRef.current;
    const el = scrollRef.current;
    if (!pending || !el) return;
    pendingScrollRef.current = null;

    if (scale <= 1.005) {
      el.scrollLeft = 0;
      el.scrollTop = 0;
      return;
    }

    const surfaceW = baseSize.w > 0 ? Math.round(baseSize.w * scale) : el.scrollWidth;
    const surfaceH = baseSize.h > 0 ? Math.round(baseSize.h * scale) : el.scrollHeight;
    const targetLeft = pending.mapFracX * surfaceW - pending.focalViewX;
    const targetTop = pending.mapFracY * surfaceH - pending.focalViewY;
    const maxLeft = Math.max(0, surfaceW - el.clientWidth);
    const maxTop = Math.max(0, surfaceH - el.clientHeight);

    el.scrollLeft = clamp(targetLeft, 0, maxLeft);
    el.scrollTop = clamp(targetTop, 0, maxTop);
  }, [scale, baseSize]);

  // Scroll modal body to top when opening Tier 2 so back button & blueprint appear immediately
  useEffect(() => {
    if (!selectedLocationId) return;
    const scrollParent = rootRef.current?.closest('.overflow-y-auto');
    if (scrollParent instanceof HTMLElement) {
      scrollParent.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [selectedLocationId]);

  const rawLocationText = snapshot?.destiny?.location || '';
  const currentLocation = useMemo(
    () => matchCurrentMapLocation(rawLocationText),
    [rawLocationText],
  );

  const equippedMount = snapshot?.equipment?.mount || null;
  const equippedPet = snapshot?.equipment?.pet || null;
  const activeMountProfile = useMemo(
    () =>
      equippedMount
        ? resolveWuxiaMountProfile(equippedMount.name, equippedMount.effect)
        : null,
    [equippedMount],
  );
  const activePetProfile = useMemo(
    () =>
      equippedPet
        ? resolveWuxiaPetProfile(equippedPet.name, equippedPet.effect)
        : null,
    [equippedPet],
  );

  const alertsByLocationId = useMemo(() => {
    const map = new Map<string, WuxiaLocationAlertInfo>();
    for (const loc of WUXIA_WORLD_MAP_LOCATIONS) {
      map.set(
        loc.id,
        getLocationAlerts(loc, snapshot, currentLocation?.id || null),
      );
    }
    return map;
  }, [snapshot, currentLocation?.id]);

  const totalAlertCount = useMemo(() => {
    let count = 0;
    for (const info of alertsByLocationId.values()) {
      if (info.hasAlert) count += 1;
    }
    return count;
  }, [alertsByLocationId]);

  const categoryCounts = useMemo(() => {
    let city = 0;
    let town = 0;
    let sect = 0;
    for (const loc of WUXIA_WORLD_MAP_LOCATIONS) {
      if (loc.category === 'city') city += 1;
      else if (loc.category === 'town') town += 1;
      else sect += 1;
    }
    return { all: WUXIA_WORLD_MAP_LOCATIONS.length, city, town, sect };
  }, []);

  const visibleLocations = useMemo(() => {
    return WUXIA_WORLD_MAP_LOCATIONS.filter(
      (loc) => categoryFilter === 'all' || loc.category === categoryFilter,
    );
  }, [categoryFilter]);

  const directoryLocations = useMemo(() => {
    const q = normalizeMvuEntityKey(searchQuery);
    const filtered = visibleLocations.filter((loc) => {
      if (!q) return true;
      const hay = normalizeMvuEntityKey(
        `${loc.name} ${loc.region} ${loc.aliases.join(' ')}`,
      );
      return hay.includes(q);
    });

    return [...filtered].sort((a, b) => {
      const aCurrent = a.id === currentLocation?.id ? 1 : 0;
      const bCurrent = b.id === currentLocation?.id ? 1 : 0;
      if (aCurrent !== bCurrent) return bCurrent - aCurrent;

      const aAlert = alertsByLocationId.get(a.id)?.hasAlert ? 1 : 0;
      const bAlert = alertsByLocationId.get(b.id)?.hasAlert ? 1 : 0;
      if (aAlert !== bAlert) return bAlert - aAlert;

      const catRank = (c: WuxiaMapCategory) =>
        c === 'city' ? 0 : c === 'sect' ? 1 : 2;
      const rankDiff = catRank(a.category) - catRank(b.category);
      if (rankDiff !== 0) return rankDiff;
      return a.name.localeCompare(b.name, 'vi');
    });
  }, [
    visibleLocations,
    searchQuery,
    currentLocation?.id,
    alertsByLocationId,
  ]);

  const selectedLocation = useMemo(
    () =>
      WUXIA_WORLD_MAP_LOCATIONS.find((loc) => loc.id === selectedLocationId) ||
      null,
    [selectedLocationId],
  );

  const selectedBlueprint = useMemo(() => {
    if (!selectedLocation) return null;
    return resolveLocationBlueprint(selectedLocation, lorebook);
  }, [selectedLocation, lorebook]);

  const matchedCurrentSubZoneId = useMemo(() => {
    if (
      !selectedLocation ||
      !selectedBlueprint ||
      selectedLocation.id !== currentLocation?.id
    ) {
      return null;
    }
    return matchCurrentSubZoneId(selectedBlueprint.subZones, rawLocationText);
  }, [selectedLocation, selectedBlueprint, currentLocation?.id, rawLocationText]);

  useEffect(() => {
    if (!selectedBlueprint || selectedBlueprint.subZones.length === 0) {
      setSelectedSubZoneId(null);
      return;
    }
    if (
      matchedCurrentSubZoneId &&
      selectedBlueprint.subZones.some((z) => z.id === matchedCurrentSubZoneId)
    ) {
      setSelectedSubZoneId(matchedCurrentSubZoneId);
      return;
    }
    setSelectedSubZoneId(selectedBlueprint.subZones[0].id);
  }, [selectedLocationId, selectedBlueprint, matchedCurrentSubZoneId]);

  const openLocationBlueprint = useCallback((loc: WuxiaMapLocation) => {
    activePointersRef.current.clear();
    panStateRef.current.pointerId = null;
    panStateRef.current.isPanning = false;
    pinchStateRef.current.active = false;
    pinDownRef.current = null;
    didDragOrPinchRef.current = false;
    setSelectedLocationId(loc.id);
  }, []);

  const zoomAtFocalPoint = useCallback(
    (nextScaleRaw: number, focalViewX?: number, focalViewY?: number) => {
      const el = scrollRef.current;
      const nextScale = clamp(
        Number(nextScaleRaw.toFixed(2)),
        MIN_SCALE,
        MAX_SCALE,
      );
      if (!el) {
        setScale(nextScale);
        return;
      }

      const viewW = el.clientWidth || 1;
      const viewH = el.clientHeight || 1;
      const fx = focalViewX ?? viewW / 2;
      const fy = focalViewY ?? viewH / 2;
      const curW = Math.max(el.scrollWidth, viewW);
      const curH = Math.max(el.scrollHeight, viewH);

      pendingScrollRef.current = {
        mapFracX: clamp((el.scrollLeft + fx) / curW, 0, 1),
        mapFracY: clamp((el.scrollTop + fy) / curH, 0, 1),
        focalViewX: fx,
        focalViewY: fy,
      };
      setScale(nextScale);
    },
    [],
  );

  const resetView = useCallback(() => {
    pendingScrollRef.current = {
      mapFracX: 0.5,
      mapFracY: 0.5,
      focalViewX: (scrollRef.current?.clientWidth || 0) / 2,
      focalViewY: (scrollRef.current?.clientHeight || 0) / 2,
    };
    setScale(MIN_SCALE);
  }, []);

  const focusOnLocation = useCallback(
    (loc: WuxiaMapLocation, targetScale = 2.0) => {
      const el = scrollRef.current;
      const s = clamp(targetScale, MIN_SCALE, MAX_SCALE);
      if (el) {
        pendingScrollRef.current = {
          mapFracX: loc.x / 100,
          mapFracY: loc.y / 100,
          focalViewX: el.clientWidth / 2,
          focalViewY: el.clientHeight / 2,
        };
      }
      setScale(s);
    },
    [],
  );

  // Pointer pan (>8px threshold) & 2-finger pinch-to-zoom without hijacking pin taps
  const handleViewportPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const el = scrollRef.current;
    if (!el) return;

    if (activePointersRef.current.size === 1) {
      didDragOrPinchRef.current = false;
      pinchStateRef.current.active = false;
      panStateRef.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        startScrollLeft: el.scrollLeft,
        startScrollTop: el.scrollTop,
        isPanning: false,
      };
    } else if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const rect = el.getBoundingClientRect();
      const midX = (pts[0].x + pts[1].x) / 2 - rect.left;
      const midY = (pts[0].y + pts[1].y) / 2 - rect.top;
      const curW = Math.max(el.scrollWidth, el.clientWidth || 1);
      const curH = Math.max(el.scrollHeight, el.clientHeight || 1);

      pinchStateRef.current = {
        active: true,
        startDist: Math.max(dist, 12),
        startScale: scaleRef.current,
        mapFracX: clamp((el.scrollLeft + midX) / curW, 0, 1),
        mapFracY: clamp((el.scrollTop + midY) / curH, 0, 1),
      };
      panStateRef.current.isPanning = false;
      didDragOrPinchRef.current = true;
      pinDownRef.current = null;
    }
  };

  const handleViewportPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!activePointersRef.current.has(e.pointerId)) return;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const el = scrollRef.current;
    if (!el) return;

    // Two-finger pinch-to-zoom using direct width/height resizing
    if (activePointersRef.current.size === 2 && pinchStateRef.current.active) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const rect = el.getBoundingClientRect();
      const midX = (pts[0].x + pts[1].x) / 2 - rect.left;
      const midY = (pts[0].y + pts[1].y) / 2 - rect.top;

      const ratio = dist / pinchStateRef.current.startDist;
      const nextScale = clamp(
        Number((pinchStateRef.current.startScale * ratio).toFixed(2)),
        MIN_SCALE,
        MAX_SCALE,
      );

      pendingScrollRef.current = {
        mapFracX: pinchStateRef.current.mapFracX,
        mapFracY: pinchStateRef.current.mapFracY,
        focalViewX: midX,
        focalViewY: midY,
      };
      setScale(nextScale);
      return;
    }

    // Single-pointer drag: only counts as pan once movement strictly exceeds 8px
    if (
      activePointersRef.current.size === 1 &&
      panStateRef.current.pointerId === e.pointerId
    ) {
      const dx = e.clientX - panStateRef.current.startX;
      const dy = e.clientY - panStateRef.current.startY;
      const moved = Math.hypot(dx, dy);

      if (!panStateRef.current.isPanning && moved > DRAG_THRESHOLD_PX) {
        panStateRef.current.isPanning = true;
        didDragOrPinchRef.current = true;
        pinDownRef.current = null;
      }

      if (panStateRef.current.isPanning && scaleRef.current > 1.005) {
        const maxLeft = Math.max(0, el.scrollWidth - el.clientWidth);
        const maxTop = Math.max(0, el.scrollHeight - el.clientHeight);
        el.scrollLeft = clamp(panStateRef.current.startScrollLeft - dx, 0, maxLeft);
        el.scrollTop = clamp(panStateRef.current.startScrollTop - dy, 0, maxTop);
      }
    }
  };

  const handleViewportPointerUpOrCancel = (
    e: ReactPointerEvent<HTMLDivElement>,
  ) => {
    activePointersRef.current.delete(e.pointerId);

    if (activePointersRef.current.size === 0) {
      const wasGesture = didDragOrPinchRef.current;
      panStateRef.current.pointerId = null;
      panStateRef.current.isPanning = false;
      pinchStateRef.current.active = false;
      if (wasGesture) {
        window.setTimeout(() => {
          didDragOrPinchRef.current = false;
        }, 80);
      }
    } else if (activePointersRef.current.size === 1) {
      pinchStateRef.current.active = false;
      const [remId, remPt] = Array.from(activePointersRef.current.entries())[0];
      const el = scrollRef.current;
      if (el) {
        panStateRef.current = {
          pointerId: remId,
          startX: remPt.x,
          startY: remPt.y,
          startScrollLeft: el.scrollLeft,
          startScrollTop: el.scrollTop,
          isPanning: false,
        };
      }
    }
  };

  const handleViewportWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaY) < 1) return;
    e.preventDefault();
    const el = scrollRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const fx = e.clientX - rect.left;
    const fy = e.clientY - rect.top;
    const step = e.deltaY < 0 ? 0.25 : -0.25;
    zoomAtFocalPoint(scaleRef.current + step, fx, fy);
  };

  // ==================== TIER 2: REGIONAL ARCHITECTURAL BLUEPRINT ====================
  if (selectedLocation && selectedBlueprint) {
    const locAlerts = alertsByLocationId.get(selectedLocation.id);
    const isCurrentHere = currentLocation?.id === selectedLocation.id;
    const activeSubZone =
      selectedBlueprint.subZones.find((z) => z.id === selectedSubZoneId) ||
      selectedBlueprint.subZones[0] ||
      null;
    const activeDangerMeta = activeSubZone
      ? WUXIA_DANGER_META[activeSubZone.danger]
      : null;
    const travelPrompts = activeSubZone
      ? buildSubZoneTravelPrompts(selectedLocation, activeSubZone, mcName)
      : null;

    return (
      <div ref={rootRef} className="space-y-3.5">
        {/* Prominent Top Back Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setSelectedLocationId(null)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-500/18 px-3.5 py-2 text-xs font-bold text-amber-100 whitespace-nowrap shadow-sm transition-colors hover:bg-amber-500/28"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span>Quay lại Bản đồ Đại Minh</span>
          </button>

          {isCurrentHere ? (
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
              <Flag className="h-3.5 w-3.5 fill-amber-400 text-amber-300" />
              <span>Vị trí hiện tại của bạn</span>
            </div>
          ) : null}
        </div>

        {/* Region Title & Summary */}
        <div className="rounded-2xl border border-amber-500/25 bg-[#1b1510]/90 px-4 py-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-base font-bold tracking-tight text-amber-100">
              Sơ đồ chi tiết {selectedLocation.name}
            </h3>
            <span className="text-[11px] font-medium text-amber-300/80">
              {WUXIA_CATEGORY_META[selectedLocation.category].label} ·{' '}
              {selectedLocation.region}
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-stone-300">
            {selectedLocation.summary}
          </p>

          {locAlerts && locAlerts.hasAlert ? (
            <div className="mt-2.5 rounded-xl border border-rose-500/35 bg-rose-950/35 px-3 py-2">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-300">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                <span>Cảnh báo & Phong thanh đang nóng tại khu vực này</span>
              </div>
              <div className="mt-1 space-y-1 text-xs text-rose-100/90">
                {locAlerts.wantedNotice ? (
                  <p>• {locAlerts.wantedNotice}</p>
                ) : null}
                {locAlerts.hotRumors.slice(0, 2).map((rumor, idx) => (
                  <p key={`${rumor.title}-${idx}`}>
                    • <span className="font-semibold">{rumor.title}</span>
                    {rumor.content ? `: ${rumor.content}` : ''}
                  </p>
                ))}
                {locAlerts.hotRumors.length === 0 &&
                  locAlerts.relatedObjectives.slice(0, 1).map((obj, idx) => (
                    <p key={`${obj.title}-${idx}`}>
                      • Mục tiêu: <span className="font-semibold">{obj.title}</span>
                    </p>
                  ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* Tier-2 Interactive Map: Real Regional Artwork if available, else Antique Architectural SVG */}
        {selectedLocation.detailMapImage ? (
          <CrispRegionalDetailImageMap
            location={selectedLocation}
            subZones={selectedBlueprint.subZones}
            selectedSubZoneId={activeSubZone?.id || null}
            matchedCurrentSubZoneId={matchedCurrentSubZoneId}
            onSelectSubZone={setSelectedSubZoneId}
          />
        ) : (
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-amber-500/35 bg-[#16110c] shadow-inner shadow-black/60 select-none sm:aspect-[16/9]">
            <BlueprintTerrainSvg
              layout={selectedLocation.blueprintLayout}
              subZones={selectedBlueprint.subZones}
              edges={selectedBlueprint.edges}
              selectedSubZoneId={activeSubZone?.id || null}
            />

            <div className="pointer-events-none absolute left-3 top-3 z-10 rounded-md border border-amber-400/25 bg-[#120d09]/85 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-amber-200/85 uppercase">
              Sơ Đồ Kiến Trúc · {selectedLocation.mapLabel}
            </div>

            {selectedBlueprint.subZones.map((zone) => {
              const Icon = getSubZoneIcon(zone.icon);
              const isSelected = activeSubZone?.id === zone.id;
              const isCurrentSubZone = matchedCurrentSubZoneId === zone.id;
              const dMeta = WUXIA_DANGER_META[zone.danger];

              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedSubZoneId(zone.id);
                  }}
                  style={{ left: `${zone.bx}%`, top: `${zone.by}%` }}
                  className="group absolute z-20 flex min-h-[44px] min-w-[44px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center focus:outline-none"
                  aria-pressed={isSelected}
                >
                  {isCurrentSubZone ? (
                    <span className="mb-0.5 inline-flex items-center gap-0.5 rounded bg-amber-400 px-1.5 py-0.5 text-[9px] font-bold text-stone-950 shadow">
                      <Flag className="h-2.5 w-2.5 fill-stone-950" />
                      Đang ở đây
                    </span>
                  ) : null}

                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-all duration-150 sm:h-10 sm:w-10 ${
                      isSelected
                        ? 'scale-110 border-amber-300 bg-amber-500/25 text-amber-100 shadow-[0_0_18px_rgba(251,191,36,0.45)]'
                        : `${dMeta.borderClass} bg-[#1c1510]/90 text-stone-200 hover:scale-105 hover:border-amber-300/70`
                    }`}
                  >
                    <Icon className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
                  </span>

                  <span
                    className={`mt-1 max-w-[110px] truncate rounded px-1.5 py-0.5 text-[10px] font-semibold leading-tight shadow sm:max-w-[135px] sm:text-[11px] ${
                      isSelected
                        ? 'bg-amber-400 text-stone-950'
                        : 'border border-amber-400/20 bg-[#120d09]/92 text-amber-100/95'
                    }`}
                  >
                    {zone.shortLabel || zone.name}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Sub-zone quick switcher strip */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {selectedBlueprint.subZones.map((zone) => {
            const isSelected = activeSubZone?.id === zone.id;
            const dMeta = WUXIA_DANGER_META[zone.danger];
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => setSelectedSubZoneId(zone.id)}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  isSelected
                    ? 'border-amber-400/60 bg-amber-500/20 text-amber-100'
                    : 'border-white/10 bg-white/[0.03] text-stone-300 hover:bg-white/[0.07]'
                }`}
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: dMeta.dotColor }}
                />
                <span>{zone.shortLabel || zone.name}</span>
              </button>
            );
          })}
        </div>

        {/* Selected Sub-Zone Detail Panel + Two Quick Action Buttons */}
        {activeSubZone && activeDangerMeta && travelPrompts ? (
          <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-b from-[#211912] to-[#17120d] p-4 shadow-lg">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-white sm:text-[15px]">
                  {activeSubZone.name}
                </h4>
                <div className="mt-1 flex items-center gap-1.5 text-xs">
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${activeDangerMeta.textClass}`}
                  >
                    <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                    <span>{activeDangerMeta.label}</span>
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-2.5 text-xs leading-relaxed text-stone-200/90 sm:text-[13px]">
              {activeSubZone.description}
            </p>

            {/* Equipped Mount & Pet Map Synergy Strip */}
            {(equippedMount && activeMountProfile) ||
            (equippedPet && activePetProfile) ? (
              <div className="mt-3 space-y-1.5 rounded-xl border border-amber-400/20 bg-black/25 px-3 py-2 text-[11.5px]">
                {equippedMount && activeMountProfile ? (
                  <div className="flex items-start gap-2 text-amber-200/95">
                    <Wind className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                    <span>
                      <span className="font-bold">{equippedMount.name}</span>{' '}
                      <span className="text-stone-400">·</span>{' '}
                      <span className="text-amber-100/90">
                        {activeMountProfile.skillName} ({activeMountProfile.speedBonus})
                      </span>
                    </span>
                  </div>
                ) : null}
                {equippedPet && activePetProfile ? (
                  <div className="flex items-start gap-2 text-emerald-200/95">
                    <PawPrint className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" />
                    <span>
                      <span className="font-bold">{equippedPet.name}</span>{' '}
                      <span className="text-stone-400">·</span>{' '}
                      <span className="text-emerald-100/90">
                        {activePetProfile.mapSupportNote}
                      </span>
                    </span>
                  </div>
                ) : null}
              </div>
            ) : null}

            <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {equippedMount && activeMountProfile ? (
                <button
                  type="button"
                  onClick={() =>
                    onInjectAction(
                      activeMountProfile.buildMapTravelPrompt(
                        mcName,
                        equippedMount.name,
                        selectedLocation,
                        activeSubZone,
                      ),
                    )
                  }
                  className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-amber-500 px-3.5 py-2.5 text-xs font-bold text-stone-950 whitespace-nowrap shadow-md shadow-amber-950/40 transition-colors hover:bg-amber-400 active:scale-[0.99] sm:col-span-2 sm:text-[13px]"
                >
                  <Sparkles className="h-4 w-4 shrink-0" />
                  <span className="truncate">
                    {activeMountProfile.isTwoSeater
                      ? `Song kỵ ${equippedMount.name} tới đây`
                      : `Cưỡi ${equippedMount.name} tới khu vực này`}
                  </span>
                </button>
              ) : null}

              <button
                type="button"
                onClick={() => onInjectAction(travelPrompts.normalPrompt)}
                className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold whitespace-nowrap transition-colors active:scale-[0.99] sm:text-[13px] ${
                  equippedMount && activeMountProfile
                    ? 'border border-amber-400/35 bg-amber-500/14 text-amber-100 hover:bg-amber-500/24'
                    : 'bg-amber-500 text-stone-950 shadow-md shadow-amber-950/40 hover:bg-amber-400'
                }`}
              >
                <Navigation className="h-4 w-4 shrink-0" />
                <span>Đi tới khu vực này</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const baseStealth = travelPrompts.stealthPrompt;
                  const finalStealth =
                    equippedPet && activePetProfile?.role === 'qinggong'
                      ? `${baseStealth} (Nhờ ${equippedPet.name} kích hoạt ${activePetProfile.skillName}, tốc độ và cự ly khinh công được cường hóa rõ rệt.)`
                      : baseStealth;
                  onInjectAction(finalStealth);
                }}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-bold text-emerald-200 whitespace-nowrap transition-colors hover:bg-emerald-500/25 active:scale-[0.99] sm:text-[13px]"
              >
                <Wind className="h-4 w-4 shrink-0" />
                <span>Dùng khinh công lẻn tới đây</span>
              </button>

              {equippedPet && activePetProfile ? (
                <button
                  type="button"
                  onClick={() =>
                    onInjectAction(
                      activePetProfile.buildQuickActionPrompt(
                        mcName,
                        equippedPet.name,
                        `${activeSubZone.name} (${selectedLocation.name})`,
                      ),
                    )
                  }
                  className="flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-sky-400/35 bg-sky-500/14 px-3.5 py-2 text-xs font-bold text-sky-100 whitespace-nowrap transition-colors hover:bg-sky-500/24 active:scale-[0.99] sm:col-span-2"
                >
                  <PawPrint className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                  <span className="truncate">
                    {equippedPet.name}: {activePetProfile.quickActionLabel}
                  </span>
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  // ==================== TIER 1: BẢN ĐỒ ĐẠI MINH TOÀN CẦU ====================
  // Direct width/height scaling (never CSS transform: scale on the map image)
  const surfaceStyle =
    baseSize.w > 0 && baseSize.h > 0
      ? {
          width: `${Math.round(baseSize.w * scale)}px`,
          height: `${Math.round(baseSize.h * scale)}px`,
        }
      : {
          width: `${Math.round(scale * 100)}%`,
          height: `${Math.round(scale * 100)}%`,
        };

  return (
    <div ref={rootRef} className="space-y-3">
      {/* Live Current Location & Alert Status Strip */}
      <div className="rounded-2xl border border-amber-500/25 bg-[#1b1510]/90 px-3.5 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-stone-400">
              <Flag className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-300" />
              <span>Vị trí hiện tại</span>
              {totalAlertCount > 0 ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-rose-300">
                    <Flame className="h-3 w-3 shrink-0" />
                    {totalAlertCount} điểm có tin nóng / truy nã
                  </span>
                </>
              ) : null}
            </div>
            <p className="mt-0.5 truncate text-xs font-bold text-amber-100 sm:text-sm">
              {rawLocationText.trim() ||
                (currentLocation ? currentLocation.name : 'Chưa định vị trên bản đồ')}
            </p>
          </div>

          {currentLocation ? (
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => focusOnLocation(currentLocation, 2.0)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 whitespace-nowrap transition-colors hover:bg-amber-500/25"
              >
                <Crosshair className="h-3.5 w-3.5 shrink-0" />
                <span>Định vị</span>
              </button>
              <button
                type="button"
                onClick={() => openLocationBlueprint(currentLocation)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-stone-950 whitespace-nowrap transition-colors hover:bg-amber-400"
              >
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span>Sơ đồ khu này</span>
              </button>
            </div>
          ) : null}
        </div>

        {(equippedMount && activeMountProfile) ||
        (equippedPet && activePetProfile) ? (
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-amber-500/15 pt-2 text-[11px]">
            {equippedMount && activeMountProfile ? (
              <span className="inline-flex items-center gap-1.5 text-amber-200">
                <Wind className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                <span className="font-semibold">Tọa Kỵ:</span>
                <span>{equippedMount.name}</span>
                <span className="text-stone-500">·</span>
                <span className="text-stone-300">
                  {activeMountProfile.speedBonus}
                </span>
              </span>
            ) : null}
            {equippedPet && activePetProfile ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-200">
                <PawPrint className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                <span className="font-semibold">Linh Sủng:</span>
                <span>{equippedPet.name}</span>
                <span className="text-stone-500">·</span>
                <span className="text-stone-300">
                  {activePetProfile.specialtyLabel}
                </span>
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Category Filter Buttons */}
      <div className="flex gap-1.5 overflow-x-auto pb-0.5">
        {(
          [
            { id: 'all', label: `Tất cả (${categoryCounts.all})` },
            { id: 'city', label: `Ngũ Đại Thành (${categoryCounts.city})` },
            { id: 'town', label: `Thôn Trấn (${categoryCounts.town})` },
            { id: 'sect', label: `Môn Phái (${categoryCounts.sect})` },
          ] as { id: CategoryFilter; label: string }[]
        ).map((item) => {
          const active = categoryFilter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCategoryFilter(item.id)}
              className={`min-h-[40px] shrink-0 rounded-xl border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                active
                  ? 'border-amber-400/60 bg-amber-500/20 text-amber-100'
                  : 'border-white/10 bg-white/[0.03] text-stone-300 hover:bg-white/[0.07]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Outer Map Frame matching natural 1200x896 aspect ratio (fit-to-container at 1.0x) */}
      <div className="relative aspect-[1200/896] w-full overflow-hidden rounded-2xl border border-amber-500/35 bg-[#231910] shadow-xl shadow-black/60">
        {/* Scrollable / Pannable Map Viewport (NO CSS transform: scale!) */}
        <div
          ref={scrollRef}
          onPointerDown={handleViewportPointerDown}
          onPointerMove={handleViewportPointerMove}
          onPointerUp={handleViewportPointerUpOrCancel}
          onPointerCancel={handleViewportPointerUpOrCancel}
          onWheel={handleViewportWheel}
          className={`h-full w-full touch-none overflow-auto no-scrollbar select-none ${
            scale > 1.005 ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
          }`}
        >
          {/* Directly Sized Map Surface (width/height = baseSize * scale) */}
          <div style={surfaceStyle} className="relative shrink-0">
            {!mapImageFailed ? (
              <img
                src={WUXIA_WORLD_MAP_IMAGE_URL}
                alt="Bản đồ Đại Minh Giang Sơn Giang Hồ Dư Đồ"
                width={1200}
                height={896}
                decoding="async"
                referrerPolicy="no-referrer"
                draggable={false}
                onError={() => setMapImageFailed(true)}
                className="wuxia-map-crisp-img pointer-events-none block h-full w-full"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#3a2a19] via-[#2c1f13] to-[#1a130c] p-6 text-center">
                <Compass className="h-10 w-10 text-amber-400/70" />
                <p className="mt-2 text-sm font-bold text-amber-100">
                  Đại Minh Giang Sơn Giang Hồ Dư Đồ
                </p>
                <p className="mt-1 text-xs text-stone-300">
                  Các tọa độ thành thị, thôn trấn và môn phái vẫn hoạt động bình thường.
                </p>
              </div>
            )}

            {/* Subtle edge vignette overlay */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_62%,rgba(12,8,5,0.34)_100%)]" />

            {/* Unified Clickable Landmark Pins (dot + label in ONE >= 36x36px button) */}
            {visibleLocations.map((loc) => {
              const isCurrent = currentLocation?.id === loc.id;
              const alertInfo = alertsByLocationId.get(loc.id);
              const hasAlert = Boolean(alertInfo?.hasAlert);
              const isCity = loc.category === 'city';
              const isSect = loc.category === 'sect';
              const showLabel =
                showAllLabels ||
                isCity ||
                isCurrent ||
                hasAlert ||
                categoryFilter !== 'all' ||
                scale >= 1.4;

              return (
                <button
                  key={loc.id}
                  type="button"
                  data-no-tactile="true"
                  onPointerDown={(e) => {
                    if (activePointersRef.current.size === 0) {
                      pinDownRef.current = {
                        locId: loc.id,
                        pointerId: e.pointerId,
                        x: e.clientX,
                        y: e.clientY,
                      };
                    }
                  }}
                  onPointerUp={(e) => {
                    const down = pinDownRef.current;
                    pinDownRef.current = null;
                    if (
                      down &&
                      down.locId === loc.id &&
                      down.pointerId === e.pointerId &&
                      activePointersRef.current.size <= 1
                    ) {
                      const moved = Math.hypot(
                        e.clientX - down.x,
                        e.clientY - down.y,
                      );
                      if (moved <= DRAG_THRESHOLD_PX) {
                        e.stopPropagation();
                        openLocationBlueprint(loc);
                      }
                    }
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (didDragOrPinchRef.current) return;
                    openLocationBlueprint(loc);
                  }}
                  style={{
                    left: `${loc.x}%`,
                    top: `${loc.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  title={`${loc.name} — ${loc.region}`}
                  aria-label={`Mở sơ đồ chi tiết ${loc.name}`}
                  className={`group absolute flex min-h-[36px] min-w-[36px] cursor-pointer flex-col items-center justify-center p-1 focus:outline-none ${
                    isCurrent ? 'z-30' : hasAlert ? 'z-25' : isCity ? 'z-20' : 'z-10'
                  }`}
                >
                  {/* Current Location Yellow Flag */}
                  {isCurrent ? (
                    <span className="mb-0.5 inline-flex items-center gap-0.5 rounded bg-amber-400 px-1.5 py-0.5 text-[9px] font-extrabold text-stone-950 whitespace-nowrap shadow-[0_2px_10px_rgba(251,191,36,0.75)]">
                      <Flag className="h-2.5 w-2.5 fill-stone-950" />
                      <span>Vị trí hiện tại</span>
                    </span>
                  ) : null}

                  {/* Glowing Pin Core */}
                  <span className="relative flex h-5 w-5 items-center justify-center">
                    <span
                      className={`absolute rounded-full ${
                        isCurrent
                          ? 'h-5.5 w-5.5 bg-amber-400/45 blur-[2px]'
                          : hasAlert
                            ? 'h-5 w-5 bg-rose-500/45 blur-[2px]'
                            : isCity
                              ? 'h-4.5 w-4.5 bg-amber-300/45 blur-[2px]'
                              : isSect
                                ? 'h-4 w-4 bg-emerald-400/40 blur-[2px]'
                                : 'h-3.5 w-3.5 bg-sky-400/40 blur-[2px]'
                      }`}
                    />

                    <span
                      className={`relative flex items-center justify-center border border-stone-950/90 shadow-md transition-transform duration-150 group-hover:scale-125 ${
                        isCity
                          ? 'h-3.5 w-3.5 rotate-45 rounded-[3px] bg-amber-300 ring-2 ring-amber-200/80'
                          : isSect
                            ? 'h-3 w-3 rounded-full bg-emerald-300 ring-2 ring-emerald-200/75'
                            : 'h-2.5 w-2.5 rounded-full bg-sky-300 ring-1.5 ring-sky-200/75'
                      }`}
                    />

                    {hasAlert ? (
                      <span
                        className="absolute -right-1.5 -top-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-stone-950 bg-rose-500 text-white shadow-[0_0_8px_rgba(244,63,94,0.9)]"
                        aria-label="Có tin nóng hoặc truy nã"
                      >
                        <AlertTriangle className="h-2 w-2" />
                      </span>
                    ) : null}
                  </span>

                  {/* Unified Label Tag inside the same clickable button */}
                  {showLabel ? (
                    <span
                      className={`mt-0.5 rounded px-1.5 py-[1px] text-[9.5px] font-bold leading-tight whitespace-nowrap shadow-sm transition-colors group-hover:brightness-110 ${
                        isCurrent
                          ? 'border border-amber-300/75 bg-stone-950/95 text-amber-200'
                          : hasAlert
                            ? 'border border-rose-400/75 bg-rose-950/95 text-rose-100'
                            : isCity
                              ? 'border border-amber-400/55 bg-[#17110b]/92 text-amber-100'
                              : isSect
                                ? 'border border-emerald-400/40 bg-[#0e1914]/92 text-emerald-100'
                                : 'border border-sky-400/40 bg-[#0d161f]/92 text-sky-100'
                      }`}
                    >
                      {loc.mapLabel}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* Floating Bottom-Left Legend (stays fixed to outer map frame) */}
        <div className="pointer-events-none absolute bottom-2 left-2 z-40 flex flex-wrap items-center gap-2 rounded-xl border border-amber-500/25 bg-[#120d09]/92 px-2.5 py-1.5 text-[10px] font-medium text-stone-200">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rotate-45 rounded-[2px] bg-amber-300" />
            Đại Thành
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
            Môn Phái
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-sky-300" />
            Thôn Trấn
          </span>
          <span className="inline-flex items-center gap-1 text-rose-300">
            <AlertTriangle className="h-2.5 w-2.5" />
            Tin nóng
          </span>
        </div>

        {/* Floating Bottom-Right Zoom & Labels Toolbar (outside scrollable map) */}
        <div className="absolute bottom-2 right-2 z-40 flex items-center gap-1 rounded-xl border border-amber-500/30 bg-[#120d09]/94 p-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowAllLabels((prev) => !prev);
            }}
            aria-label={
              showAllLabels ? 'Ẩn bớt tên địa danh' : 'Hiện tất cả tên địa danh'
            }
            title={
              showAllLabels
                ? 'Ẩn bớt nhãn phụ'
                : 'Hiện tất cả 37 tên địa danh'
            }
            className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
              showAllLabels
                ? 'bg-amber-500/25 text-amber-200'
                : 'text-stone-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            {showAllLabels ? (
              <Eye className="h-4 w-4" />
            ) : (
              <EyeOff className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              zoomAtFocalPoint(scale - 0.4);
            }}
            disabled={scale <= MIN_SCALE}
            aria-label="Thu nhỏ bản đồ"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-200 transition-colors hover:bg-white/10 disabled:opacity-35"
          >
            <Minus className="h-4 w-4" />
          </button>

          <span className="min-w-[34px] text-center text-[10.5px] font-semibold text-amber-200 tabular-nums">
            {scale.toFixed(1)}x
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              zoomAtFocalPoint(scale + 0.4);
            }}
            disabled={scale >= MAX_SCALE}
            aria-label="Phóng to bản đồ"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-200 transition-colors hover:bg-white/10 disabled:opacity-35"
          >
            <Plus className="h-4 w-4" />
          </button>

          {scale > 1.02 ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                resetView();
              }}
              aria-label="Đặt lại góc nhìn"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-amber-300 transition-colors hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Helper tip */}
      <p className="text-[11px] text-stone-400">
        Chạm trực tiếp vào chấm tọa độ hoặc tên địa danh để mở Sơ đồ Kiến trúc chi tiết; chụm hai ngón hoặc nhấn +/- để phóng to rồi kéo xem rõ từng khu vực.
      </p>

      {/* Searchable Quick-Jump Directory */}
      <div className="space-y-2 pt-1">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm nhanh thành thị, thôn trấn hoặc môn phái..."
            className="min-h-[42px] w-full rounded-xl border border-white/12 bg-white/[0.04] pl-9 pr-3 text-xs text-stone-100 placeholder:text-stone-500 focus:border-amber-400/50 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {directoryLocations.map((loc) => {
            const isCurrent = currentLocation?.id === loc.id;
            const alertInfo = alertsByLocationId.get(loc.id);
            const hasAlert = Boolean(alertInfo?.hasAlert);
            const catMeta = WUXIA_CATEGORY_META[loc.category];

            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => openLocationBlueprint(loc)}
                className={`flex min-h-[52px] items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors ${
                  isCurrent
                    ? 'border-amber-400/55 bg-amber-500/15 hover:bg-amber-500/20'
                    : hasAlert
                      ? 'border-rose-500/40 bg-rose-950/25 hover:bg-rose-950/35'
                      : 'border-white/10 bg-white/[0.03] hover:border-amber-400/35 hover:bg-white/[0.06]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${catMeta.pinFill}`}
                    />
                    <span className="truncate text-xs font-bold text-stone-100">
                      {loc.name}
                    </span>
                    {isCurrent ? (
                      <Flag className="h-3 w-3 shrink-0 fill-amber-400 text-amber-300" />
                    ) : null}
                    {hasAlert ? (
                      <AlertTriangle className="h-3 w-3 shrink-0 text-rose-400" />
                    ) : null}
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-stone-400">
                    {catMeta.shortLabel} · {loc.region}
                  </p>
                </div>

                <span className="shrink-0 text-[11px] font-semibold text-amber-300/90">
                  Vào sơ đồ →
                </span>
              </button>
            );
          })}
        </div>

        {directoryLocations.length === 0 ? (
          <p className="py-4 text-center text-xs text-stone-400">
            Không tìm thấy địa danh phù hợp trong bộ lọc hiện tại.
          </p>
        ) : null}
      </div>
    </div>
  );
}
