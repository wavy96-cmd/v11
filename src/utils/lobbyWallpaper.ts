/**
 * Lobby Wallpaper Manager, IndexedDB Persistent Vault & 1280px Image Compressor
 * Supports 9 curated static wallpapers (/wallpapers/bg-1.jpg..bg-9.jpg),
 * preserved paper-cut artistic portrait (/wallpapers/paper-collage.jpg),
 * themed presets, built-in offline SVG default, device uploads persisted in IndexedDB,
 * direct URL input, and overlay opacity (0-80%).
 */

export type LobbyWallpaperSlotId =
  | 'paper_collage'
  | 'bg_1'
  | 'bg_2'
  | 'bg_3'
  | 'bg_4'
  | 'bg_5'
  | 'bg_6'
  | 'bg_7'
  | 'bg_8'
  | 'bg_9'
  | 'default'
  | 'classic'
  | 'one_piece'
  | 'pokemon'
  | 'showbiz'
  | 'cuu_am'
  | 'tien_hiep'
  | 'custom';

export interface LobbyWallpaperPreset {
  id: Exclude<LobbyWallpaperSlotId, 'custom'>;
  label: string;
  subtitle: string;
  defaultSrc: string;
  badgeText?: string;
}

export interface LobbyWallpaperSettings {
  activeSlotId: LobbyWallpaperSlotId;
  overlayOpacity: number; // 0..80 (%)
  customSlots: Partial<Record<LobbyWallpaperSlotId, string>>;
}

export const LOBBY_WALLPAPER_STORAGE_KEY = 'ark_lite_lobby_wallpaper_v1';
export const IDB_WALLPAPER_REF_PREFIX = 'idb-wp://';
export const DEFAULT_LOBBY_OVERLAY_OPACITY = 45;
export const MIN_LOBBY_OVERLAY_OPACITY = 0;
export const MAX_LOBBY_OVERLAY_OPACITY = 80;

const WALLPAPER_IDB_NAME = 'ark_lite_wallpaper_vault_v1';
const WALLPAPER_IDB_VERSION = 1;
const WALLPAPER_IDB_STORE = 'kv';
const WALLPAPER_IDB_SETTINGS_KEY = 'settings';
const WALLPAPER_IDB_IMAGE_PREFIX = 'img:';
const WALLPAPER_MAX_UPLOAD_WIDTH = 1280;
const WALLPAPER_MAX_UPLOAD_HEIGHT = 2560;

/**
 * Built-in high-resolution artistic mystic SVG wallpaper (zero external dependencies, never breaks offline).
 */
const BUILT_IN_MYSTIC_SVG_RAW = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1600" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="sky" x1="0%" y1="0%" x2="18%" y2="100%">
      <stop offset="0%" stop-color="#071026"/>
      <stop offset="32%" stop-color="#0f2347"/>
      <stop offset="64%" stop-color="#1a345c"/>
      <stop offset="86%" stop-color="#2c3d63"/>
      <stop offset="100%" stop-color="#0b1328"/>
    </linearGradient>
    <radialGradient id="moonHalo" cx="50%" cy="28%" r="42%">
      <stop offset="0%" stop-color="#fef3c7" stop-opacity="0.95"/>
      <stop offset="16%" stop-color="#fde68a" stop-opacity="0.52"/>
      <stop offset="44%" stop-color="#38bdf8" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#071026" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="nebulaCyan" cx="22%" cy="42%" r="48%">
      <stop offset="0%" stop-color="#22d3ee" stop-opacity="0.34"/>
      <stop offset="48%" stop-color="#0ea5e9" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#071026" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="nebulaGold" cx="78%" cy="56%" r="44%">
      <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.3"/>
      <stop offset="50%" stop-color="#f59e0b" stop-opacity="0.1"/>
      <stop offset="100%" stop-color="#071026" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="aurora1" x1="0%" y1="0%" x2="100%" y2="25%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0"/>
      <stop offset="28%" stop-color="#22d3ee" stop-opacity="0.38"/>
      <stop offset="58%" stop-color="#818cf8" stop-opacity="0.28"/>
      <stop offset="84%" stop-color="#fcd34d" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="#fbbf24" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="aurora2" x1="100%" y1="0%" x2="0%" y2="30%">
      <stop offset="0%" stop-color="#fbbf24" stop-opacity="0"/>
      <stop offset="35%" stop-color="#67e8f9" stop-opacity="0.28"/>
      <stop offset="68%" stop-color="#a78bfa" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="#0ea5e9" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="mist" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#93c5fd" stop-opacity="0.22"/>
      <stop offset="55%" stop-color="#38bdf8" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#071026" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="peakFar" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#27406b"/>
      <stop offset="100%" stop-color="#111d38"/>
    </linearGradient>
    <linearGradient id="peakMid" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#192c4d"/>
      <stop offset="100%" stop-color="#0b152a"/>
    </linearGradient>
    <linearGradient id="peakNear" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#101c34"/>
      <stop offset="100%" stop-color="#050a16"/>
    </linearGradient>
    <linearGradient id="water" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#183257"/>
      <stop offset="45%" stop-color="#0c1b36"/>
      <stop offset="100%" stop-color="#050a16"/>
    </linearGradient>
    <radialGradient id="lanternGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fef08a" stop-opacity="1"/>
      <stop offset="45%" stop-color="#f59e0b" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
    </radialGradient>
    <filter id="softGlow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="12"/>
    </filter>
    <filter id="auroraBlur" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="24"/>
    </filter>
  </defs>

  <rect width="1200" height="1600" fill="url(#sky)"/>
  <rect width="1200" height="1600" fill="url(#nebulaCyan)"/>
  <rect width="1200" height="1600" fill="url(#nebulaGold)"/>
  <rect width="1200" height="1600" fill="url(#moonHalo)"/>

  <path d="M-120,420 C180,260 440,520 740,330 C960,190 1120,280 1340,210 L1340,410 C1080,470 920,390 710,510 C420,670 180,450 -120,580 Z" fill="url(#aurora1)" filter="url(#auroraBlur)"/>
  <path d="M-100,260 C260,150 560,360 880,190 C1060,95 1200,150 1320,115 L1320,250 C1120,310 920,280 740,390 C440,540 200,330 -100,410 Z" fill="url(#aurora2)" filter="url(#auroraBlur)"/>

  <g fill="#f8fafc" opacity="0.88">
    <circle cx="112" cy="118" r="2.2"/><circle cx="218" cy="84" r="1.4"/><circle cx="344" cy="166" r="2.6"/>
    <circle cx="468" cy="112" r="1.5"/><circle cx="678" cy="96" r="2.4"/><circle cx="812" cy="144" r="1.8"/>
    <circle cx="944" cy="92" r="2.5"/><circle cx="1078" cy="158" r="1.9"/><circle cx="152" cy="264" r="1.7"/>
    <circle cx="288" cy="312" r="2.1"/><circle cx="412" cy="238" r="1.3"/><circle cx="776" cy="242" r="2.2"/>
    <circle cx="908" cy="298" r="1.6"/><circle cx="1036" cy="272" r="2.3"/><circle cx="1136" cy="348" r="1.5"/>
    <circle cx="78" cy="408" r="2.1"/><circle cx="242" cy="456" r="1.5"/><circle cx="972" cy="412" r="1.9"/>
    <circle cx="1096" cy="466" r="2.4"/><circle cx="546" cy="158" r="1.4"/><circle cx="722" cy="186" r="1.6"/>
  </g>
  <g stroke="#bae6fd" stroke-opacity="0.22" stroke-width="1.2" fill="none">
    <path d="M112,118 L218,84 L344,166 L468,112"/>
    <path d="M776,242 L908,298 L1036,272 L1078,158"/>
  </g>

  <g transform="translate(600, 445)">
    <circle r="196" fill="none" stroke="#fde68a" stroke-opacity="0.18" stroke-width="1.4" stroke-dasharray="6 10"/>
    <circle r="144" fill="none" stroke="#7dd3fc" stroke-opacity="0.28" stroke-width="1.2"/>
    <circle r="102" fill="#fef3c7" opacity="0.22" filter="url(#softGlow)"/>
    <circle r="76" fill="#fffbeb"/>
    <circle cx="20" cy="-14" r="64" fill="#13294d" opacity="0.14"/>
  </g>

  <path d="M-40,940 L140,740 L285,845 L465,670 L620,805 L810,640 L980,795 L1140,695 L1250,820 L1250,1150 L-40,1150 Z" fill="url(#peakFar)" opacity="0.88"/>
  <path d="M-40,940 L140,740 L190,810 L125,840 Z" fill="#7dd3fc" opacity="0.12"/>
  <path d="M465,670 L535,760 L452,792 Z" fill="#fde68a" opacity="0.14"/>
  <path d="M810,640 L890,748 L792,775 Z" fill="#7dd3fc" opacity="0.13"/>

  <ellipse cx="320" cy="955" rx="460" ry="95" fill="url(#mist)" filter="url(#auroraBlur)"/>
  <ellipse cx="900" cy="925" rx="440" ry="88" fill="url(#mist)" filter="url(#auroraBlur)"/>

  <path d="M-40,1095 L120,910 L265,980 L435,845 L605,990 L795,865 L975,980 L1120,885 L1260,995 L1260,1280 L-40,1280 Z" fill="url(#peakMid)"/>
  <g transform="translate(766, 818)" fill="#0a1326" opacity="0.92">
    <path d="M0,48 L58,48 L52,32 L6,32 Z"/>
    <path d="M-12,33 Q29,19 70,33 L58,25 Q29,13 0,25 Z"/>
    <path d="M8,22 L50,22 L45,10 L13,10 Z"/>
    <path d="M-4,12 Q29,-2 62,12 L52,5 Q29,-6 6,5 Z"/>
    <rect x="27" y="-10" width="4" height="12"/>
    <circle cx="29" cy="27" r="3.5" fill="#fde047"/>
  </g>

  <rect x="0" y="1095" width="1200" height="505" fill="url(#water)"/>
  <ellipse cx="600" cy="1165" rx="220" ry="34" fill="#fde68a" opacity="0.22" filter="url(#softGlow)"/>
  <g stroke="#bae6fd" stroke-opacity="0.22" stroke-width="2" stroke-linecap="round">
    <line x1="485" y1="1152" x2="715" y2="1152"/>
    <line x1="515" y1="1184" x2="685" y2="1184"/>
    <line x1="542" y1="1218" x2="658" y2="1218"/>
    <line x1="564" y1="1256" x2="636" y2="1256"/>
  </g>

  <path d="M-30,1150 L175,1065 L350,1215 L445,1345 L390,1620 L-30,1620 Z" fill="url(#peakNear)"/>
  <path d="M1230,1140 L1010,1045 L830,1225 L750,1360 L820,1620 L1230,1620 Z" fill="url(#peakNear)"/>

  <g>
    <circle cx="264" cy="706" r="34" fill="url(#lanternGlow)"/>
    <rect x="259" y="698" width="10" height="15" rx="3" fill="#fef08a"/>
    <circle cx="352" cy="596" r="22" fill="url(#lanternGlow)"/>
    <rect x="349" y="591" width="6" height="10" rx="2" fill="#fef9c3"/>
    <circle cx="924" cy="662" r="30" fill="url(#lanternGlow)"/>
    <rect x="920" y="655" width="8" height="13" rx="3" fill="#fef08a"/>
    <circle cx="848" cy="552" r="20" fill="url(#lanternGlow)"/>
    <rect x="845" y="547" width="6" height="9" rx="2" fill="#fef9c3"/>
    <circle cx="482" cy="792" r="18" fill="url(#lanternGlow)"/>
    <circle cx="716" cy="744" r="24" fill="url(#lanternGlow)"/>
    <circle cx="608" cy="918" r="16" fill="url(#lanternGlow)"/>
  </g>
</svg>`;

export const BUILT_IN_DEFAULT_WALLPAPER_SVG = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  BUILT_IN_MYSTIC_SVG_RAW.replace(/\s+/g, ' ').trim(),
)}`;

export const THEMED_LOBBY_WALLPAPERS: LobbyWallpaperPreset[] = [
  {
    id: 'paper_collage',
    label: 'Chân Dung Cắt Giấy',
    subtitle: 'Nghệ thuật cắt giấy hiện đại',
    defaultSrc: '/wallpapers/paper-collage.jpg',
    badgeText: 'Nghệ thuật',
  },
  {
    id: 'bg_1',
    label: 'Nghịch Nguyệt Minh Châu',
    subtitle: 'Thiếu nữ kimono & bướm đêm dưới trăng khuyết',
    defaultSrc: '/wallpapers/bg-1.jpg',
    badgeText: 'Bộ sưu tập',
  },
  {
    id: 'bg_2',
    label: 'Thiên Sứ Sa Ngã',
    subtitle: 'Đôi cánh hoàng hôn',
    defaultSrc: '/wallpapers/bg-2.jpg',
    badgeText: 'Bộ sưu tập',
  },
  {
    id: 'bg_3',
    label: 'Đồng Tử Vũ Trụ',
    subtitle: 'Con mắt hành tinh khổng lồ & phi hành gia',
    defaultSrc: '/wallpapers/bg-3.jpg',
    badgeText: 'Bộ sưu tập',
  },
  {
    id: 'bg_4',
    label: 'Nắng Chiều Lucid',
    subtitle: 'Thiếu nữ bên khung cửa nghệ thuật',
    defaultSrc: '/wallpapers/bg-4.jpg',
    badgeText: 'Bộ sưu tập',
  },
  {
    id: 'bg_5',
    label: 'Nhịp Sống Đời Thường',
    subtitle: 'Thiếu nữ & chuột hamster',
    defaultSrc: '/wallpapers/bg-5.jpg',
    badgeText: 'Bộ sưu tập',
  },
  {
    id: 'bg_6',
    label: 'Hải Thuyền Huyết Nguyệt',
    subtitle: 'Thuyền buồm bay trước trăng đỏ',
    defaultSrc: '/wallpapers/bg-6.jpg',
    badgeText: 'Bộ sưu tập',
  },
  {
    id: 'bg_7',
    label: 'Cầu Ánh Trăng & Mặt Trời',
    subtitle: 'Hai tinh linh trên cầu đá',
    defaultSrc: '/wallpapers/bg-7.jpg',
    badgeText: 'Bộ sưu tập',
  },
  {
    id: 'bg_8',
    label: 'Mặc Họa Cổ Tự',
    subtitle: 'Giai nhân bạch y, cổ tự & mai đỏ thủy mặc',
    defaultSrc: '/wallpapers/bg-8.jpg',
    badgeText: 'Bộ sưu tập',
  },
  {
    id: 'bg_9',
    label: 'Suối Rừng Đom Đốm Tuyết',
    subtitle: 'Suối tuyết lấp lánh ánh sáng ấm áp',
    defaultSrc: '/wallpapers/bg-9.jpg',
    badgeText: 'Bộ sưu tập',
  },
  {
    id: 'default',
    label: 'Mặc định',
    subtitle: 'Tinh Vân Huyền Ảo',
    defaultSrc: BUILT_IN_DEFAULT_WALLPAPER_SVG,
    badgeText: 'Tích hợp',
  },
  {
    id: 'classic',
    label: 'Cổ điển',
    subtitle: 'Hội họa huyền bí',
    defaultSrc:
      '/assets/aistudio/b05853c8-40e5-45fc-acea-a3a925c12543-3_4b6e2be6.jpg',
    badgeText: 'Classic',
  },
  {
    id: 'one_piece',
    label: 'One Piece',
    subtitle: 'Đại Hải Trình',
    defaultSrc:
      '/assets/aistudio/518fd3d4-82e8-43c4-bfc4-70b8b54f390f_77ad00ee.webp',
    badgeText: 'Hải Tặc',
  },
  {
    id: 'pokemon',
    label: 'Pokémon',
    subtitle: 'Cực quang & Đấu trường',
    defaultSrc:
      '/assets/aistudio/a02691f7-bcb9-4ff9-bdee-521370f25e82_2179fe6b.webp',
    badgeText: 'Huấn luyện',
  },
  {
    id: 'showbiz',
    label: 'Showbiz',
    subtitle: 'Đô thị đêm mưa',
    defaultSrc:
      '/assets/aistudio/4781970d-6085-4d2b-bca5-5c3f2ac4e4be_f265e07d.webp',
    badgeText: 'Giải trí',
  },
  {
    id: 'cuu_am',
    label: 'Cửu Âm',
    subtitle: 'Kiếm hiệp sơn trang',
    defaultSrc:
      '/assets/aistudio/b73ad098-5eb8-4ba8-b0d9-8863c42933ef_0c8b8ad4.webp',
    badgeText: 'Võ lâm',
  },
  {
    id: 'tien_hiep',
    label: 'Tiên Hiệp',
    subtitle: 'Tiên sơn vân hải',
    defaultSrc:
      '/assets/aistudio/3fb0c4d0-4b07-425f-a32d-2d7bd547e312_994d00ef.webp',
    badgeText: 'Tu tiên',
  },
];

const VALID_SLOT_IDS = new Set<LobbyWallpaperSlotId>([
  'paper_collage',
  'bg_1',
  'bg_2',
  'bg_3',
  'bg_4',
  'bg_5',
  'bg_6',
  'bg_7',
  'bg_8',
  'bg_9',
  'default',
  'classic',
  'one_piece',
  'pokemon',
  'showbiz',
  'cuu_am',
  'tien_hiep',
  'custom',
]);

/* ============================================================================
 * Dedicated IndexedDB Wallpaper Vault (isolated from localStorage quota & GC)
 * ============================================================================ */

let wallpaperDbPromise: Promise<IDBDatabase | null> | null = null;
const idbWallpaperMemoryCache = new Map<string, string>();
const idbWallpaperInflight = new Map<string, Promise<string>>();
const idbWallpaperListeners = new Set<() => void>();

function notifyIdbWallpaperListeners(): void {
  for (const listener of idbWallpaperListeners) {
    try {
      listener();
    } catch {
      // ignore subscriber errors
    }
  }
}

export function subscribeIdbWallpaperCache(listener: () => void): () => void {
  idbWallpaperListeners.add(listener);
  return () => {
    idbWallpaperListeners.delete(listener);
  };
}

export function isIdbWallpaperRef(src?: string | null): boolean {
  return Boolean(src && src.startsWith(IDB_WALLPAPER_REF_PREFIX));
}

function extractIdbWallpaperKey(ref: string): string {
  return ref.startsWith(IDB_WALLPAPER_REF_PREFIX)
    ? ref.slice(IDB_WALLPAPER_REF_PREFIX.length)
    : ref;
}

function openWallpaperVaultDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !window.indexedDB) {
    return Promise.resolve(null);
  }
  if (!wallpaperDbPromise) {
    wallpaperDbPromise = new Promise((resolve) => {
      try {
        const req = window.indexedDB.open(
          WALLPAPER_IDB_NAME,
          WALLPAPER_IDB_VERSION,
        );
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(WALLPAPER_IDB_STORE)) {
            db.createObjectStore(WALLPAPER_IDB_STORE);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
        req.onblocked = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }
  return wallpaperDbPromise;
}

async function idbGet<T>(key: string): Promise<T | null> {
  const db = await openWallpaperVaultDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(WALLPAPER_IDB_STORE, 'readonly');
      const store = tx.objectStore(WALLPAPER_IDB_STORE);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as T) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbSet<T>(key: string, value: T): Promise<boolean> {
  const db = await openWallpaperVaultDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(WALLPAPER_IDB_STORE, 'readwrite');
      const store = tx.objectStore(WALLPAPER_IDB_STORE);
      store.put(value, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
      tx.onabort = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

async function idbDelete(key: string): Promise<void> {
  const db = await openWallpaperVaultDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(WALLPAPER_IDB_STORE, 'readwrite');
      const store = tx.objectStore(WALLPAPER_IDB_STORE);
      store.delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function idbClearAllImages(): Promise<void> {
  const db = await openWallpaperVaultDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(WALLPAPER_IDB_STORE, 'readwrite');
      const store = tx.objectStore(WALLPAPER_IDB_STORE);
      const req = store.openCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (!cursor) return;
        if (
          typeof cursor.key === 'string' &&
          cursor.key.startsWith(WALLPAPER_IDB_IMAGE_PREFIX)
        ) {
          cursor.delete();
        }
        cursor.continue();
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

export function getCachedIdbWallpaperUrl(ref?: string | null): string {
  if (!ref || !isIdbWallpaperRef(ref)) return '';
  return idbWallpaperMemoryCache.get(ref) || '';
}

export async function resolveIdbWallpaperUrl(ref: string): Promise<string> {
  if (!isIdbWallpaperRef(ref)) return ref;
  const cached = idbWallpaperMemoryCache.get(ref);
  if (cached) return cached;

  const existing = idbWallpaperInflight.get(ref);
  if (existing) return existing;

  const key = extractIdbWallpaperKey(ref);
  const promise = (async () => {
    try {
      const record = await idbGet<string | { dataUrl?: string }>(
        `${WALLPAPER_IDB_IMAGE_PREFIX}${key}`,
      );
      const dataUrl =
        typeof record === 'string'
          ? record
          : record && typeof record.dataUrl === 'string'
            ? record.dataUrl
            : '';
      if (dataUrl) {
        idbWallpaperMemoryCache.set(ref, dataUrl);
        notifyIdbWallpaperListeners();
      }
      return dataUrl;
    } finally {
      idbWallpaperInflight.delete(ref);
    }
  })();

  idbWallpaperInflight.set(ref, promise);
  return promise;
}

export async function storeCustomWallpaperInIdb(
  slotId: LobbyWallpaperSlotId,
  dataUrl: string,
): Promise<string> {
  const key = `${slotId}:${Date.now()}`;
  const ref = `${IDB_WALLPAPER_REF_PREFIX}${key}`;
  const saved = await idbSet(`${WALLPAPER_IDB_IMAGE_PREFIX}${key}`, {
    dataUrl,
    updatedAt: Date.now(),
  });
  if (saved) {
    idbWallpaperMemoryCache.set(ref, dataUrl);
    notifyIdbWallpaperListeners();
    return ref;
  }
  return dataUrl;
}

export async function deleteCustomWallpaperFromIdb(
  ref?: string | null,
): Promise<void> {
  if (!ref || !isIdbWallpaperRef(ref)) return;
  idbWallpaperMemoryCache.delete(ref);
  const key = extractIdbWallpaperKey(ref);
  await idbDelete(`${WALLPAPER_IDB_IMAGE_PREFIX}${key}`);
  notifyIdbWallpaperListeners();
}

export async function clearAllCustomWallpapersFromIdb(): Promise<void> {
  idbWallpaperMemoryCache.clear();
  await idbClearAllImages();
  notifyIdbWallpaperListeners();
}

export async function saveLobbyWallpaperSettingsToIdb(
  settings: LobbyWallpaperSettings,
): Promise<boolean> {
  const normalized = normalizeLobbyWallpaperSettings(settings);
  return idbSet(WALLPAPER_IDB_SETTINGS_KEY, normalized);
}

/**
 * Loads settings from IndexedDB (falling back to localStorage) and automatically
 * migrates any legacy raw Base64 `data:image/...` slots out of localStorage into IndexedDB.
 */
export async function hydrateLobbyWallpaperSettingsFromIdb(): Promise<LobbyWallpaperSettings | null> {
  const idbRaw = await idbGet<unknown>(WALLPAPER_IDB_SETTINGS_KEY);
  const localHasSettings = hasPersistedLobbyWallpaperSettings();
  const localSettings = localHasSettings ? loadLobbyWallpaperSettings() : null;

  let chosen: LobbyWallpaperSettings | null = null;
  if (idbRaw && typeof idbRaw === 'object') {
    chosen = normalizeLobbyWallpaperSettings(idbRaw);
  } else if (localSettings) {
    chosen = localSettings;
  }

  if (!chosen) return null;

  // Migrate any inline raw data:image/... strings into IndexedDB so localStorage never overflows
  let migrated = false;
  const nextCustomSlots: Partial<Record<LobbyWallpaperSlotId, string>> = {
    ...chosen.customSlots,
  };
  for (const [slotKey, val] of Object.entries(nextCustomSlots)) {
    if (
      typeof val === 'string' &&
      val.startsWith('data:image/') &&
      !val.startsWith('data:image/svg+xml')
    ) {
      const slotId = slotKey as LobbyWallpaperSlotId;
      const newRef = await storeCustomWallpaperInIdb(slotId, val);
      if (isIdbWallpaperRef(newRef)) {
        nextCustomSlots[slotId] = newRef;
        migrated = true;
      }
    }
  }

  const finalSettings: LobbyWallpaperSettings = migrated
    ? normalizeLobbyWallpaperSettings({
        ...chosen,
        customSlots: nextCustomSlots,
      })
    : chosen;

  // Pre-warm active slot image in memory cache before returning
  const activeVal = finalSettings.customSlots[finalSettings.activeSlotId];
  if (activeVal && isIdbWallpaperRef(activeVal)) {
    await resolveIdbWallpaperUrl(activeVal);
  }

  if (migrated || !idbRaw) {
    await saveLobbyWallpaperSettingsToIdb(finalSettings);
  }
  writeLightweightSettingsToLocalStorage(finalSettings);

  return finalSettings;
}

/* ============================================================================
 * Settings Normalization & Safe Lightweight localStorage Mirror
 * ============================================================================ */

export function clampOverlayOpacity(value: unknown): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return DEFAULT_LOBBY_OVERLAY_OPACITY;
  return Math.max(
    MIN_LOBBY_OVERLAY_OPACITY,
    Math.min(MAX_LOBBY_OVERLAY_OPACITY, Math.round(num)),
  );
}

export function createDefaultLobbyWallpaperSettings(): LobbyWallpaperSettings {
  return {
    activeSlotId: 'paper_collage',
    overlayOpacity: DEFAULT_LOBBY_OVERLAY_OPACITY,
    customSlots: {},
  };
}

export function normalizeLobbyWallpaperSettings(
  raw: unknown,
): LobbyWallpaperSettings {
  const fallback = createDefaultLobbyWallpaperSettings();
  if (!raw || typeof raw !== 'object') return fallback;
  const obj = raw as Record<string, unknown>;
  const rawSlot =
    typeof obj.activeSlotId === 'string' &&
    VALID_SLOT_IDS.has(obj.activeSlotId as LobbyWallpaperSlotId)
      ? (obj.activeSlotId as LobbyWallpaperSlotId)
      : fallback.activeSlotId;

  const customSlots: Partial<Record<LobbyWallpaperSlotId, string>> = {};
  if (obj.customSlots && typeof obj.customSlots === 'object') {
    for (const [k, v] of Object.entries(
      obj.customSlots as Record<string, unknown>,
    )) {
      if (
        VALID_SLOT_IDS.has(k as LobbyWallpaperSlotId) &&
        typeof v === 'string' &&
        v.trim()
      ) {
        customSlots[k as LobbyWallpaperSlotId] = v.trim();
      }
    }
  }

  // If active slot is 'custom' without any custom image, fall back cleanly
  const activeSlotId =
    rawSlot === 'custom' && !customSlots.custom ? fallback.activeSlotId : rawSlot;

  return {
    activeSlotId,
    overlayOpacity: clampOverlayOpacity(obj.overlayOpacity),
    customSlots,
  };
}

function writeLightweightSettingsToLocalStorage(
  settings: LobbyWallpaperSettings,
): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    // Strip huge inline data URLs from the localStorage mirror so quota is never exceeded;
    // IndexedDB stores the full custom images safely.
    const lightCustomSlots: Partial<Record<LobbyWallpaperSlotId, string>> = {};
    for (const [k, v] of Object.entries(settings.customSlots)) {
      if (typeof v !== 'string' || !v.trim()) continue;
      if (v.startsWith('data:image/') && v.length > 8192) continue;
      lightCustomSlots[k as LobbyWallpaperSlotId] = v;
    }
    const payload: LobbyWallpaperSettings = {
      activeSlotId: settings.activeSlotId,
      overlayOpacity: settings.overlayOpacity,
      customSlots: lightCustomSlots,
    };
    window.localStorage.setItem(
      LOBBY_WALLPAPER_STORAGE_KEY,
      JSON.stringify(payload),
    );
  } catch {
    // Ignore localStorage quota / private mode failures; IndexedDB stays authoritative
  }
}

export function loadLobbyWallpaperSettings(): LobbyWallpaperSettings {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createDefaultLobbyWallpaperSettings();
    }
    const raw = window.localStorage.getItem(LOBBY_WALLPAPER_STORAGE_KEY);
    if (!raw) return createDefaultLobbyWallpaperSettings();
    return normalizeLobbyWallpaperSettings(JSON.parse(raw));
  } catch {
    return createDefaultLobbyWallpaperSettings();
  }
}

export function saveLobbyWallpaperSettings(
  settings: LobbyWallpaperSettings,
): LobbyWallpaperSettings {
  const normalized = normalizeLobbyWallpaperSettings(settings);
  writeLightweightSettingsToLocalStorage(normalized);
  void saveLobbyWallpaperSettingsToIdb(normalized);
  return normalized;
}

export function hasPersistedLobbyWallpaperSettings(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    return Boolean(window.localStorage.getItem(LOBBY_WALLPAPER_STORAGE_KEY));
  } catch {
    return false;
  }
}

export function findPresetById(
  slotId: LobbyWallpaperSlotId,
): LobbyWallpaperPreset | undefined {
  return THEMED_LOBBY_WALLPAPERS.find((item) => item.id === slotId);
}

export function resolveSlotSource(
  settings: LobbyWallpaperSettings,
  slotId: LobbyWallpaperSlotId,
  legacyLobbyBgDataUrl?: string,
): string {
  const customOverride = settings.customSlots[slotId];
  if (customOverride && customOverride.trim()) {
    return customOverride.trim();
  }
  if (slotId === 'custom') {
    return (legacyLobbyBgDataUrl || '').trim();
  }
  const preset = findPresetById(slotId);
  return preset?.defaultSrc || BUILT_IN_DEFAULT_WALLPAPER_SVG;
}

export function resolveActiveLobbyWallpaper(
  settings: LobbyWallpaperSettings,
  legacyLobbyBgDataUrl?: string,
): {
  slotId: LobbyWallpaperSlotId;
  label: string;
  src: string;
  isCustomOverride: boolean;
  overlayOpacity: number;
} {
  const trimmedLegacy = (legacyLobbyBgDataUrl || '').trim();
  // Backward compatibility: if user has a legacy uploaded lobbyBgDataUrl and hasn't explicitly configured new presets yet
  if (
    trimmedLegacy &&
    !hasPersistedLobbyWallpaperSettings() &&
    !THEMED_LOBBY_WALLPAPERS.some((p) => p.defaultSrc === trimmedLegacy)
  ) {
    return {
      slotId: 'custom',
      label: 'Tùy chỉnh',
      src: trimmedLegacy,
      isCustomOverride: true,
      overlayOpacity: settings.overlayOpacity,
    };
  }

  const slotId = settings.activeSlotId;
  const customOverride = settings.customSlots[slotId];
  if (customOverride && customOverride.trim()) {
    const preset = findPresetById(slotId);
    return {
      slotId,
      label: preset ? `${preset.label} (Riêng)` : 'Ảnh tùy chỉnh',
      src: customOverride.trim(),
      isCustomOverride: true,
      overlayOpacity: settings.overlayOpacity,
    };
  }

  if (slotId === 'custom' && trimmedLegacy) {
    return {
      slotId: 'custom',
      label: 'Ảnh tùy chỉnh',
      src: trimmedLegacy,
      isCustomOverride: true,
      overlayOpacity: settings.overlayOpacity,
    };
  }

  const preset = findPresetById(slotId) || THEMED_LOBBY_WALLPAPERS[0];
  return {
    slotId: preset.id,
    label: preset.label,
    src: preset.defaultSrc || BUILT_IN_DEFAULT_WALLPAPER_SVG,
    isCustomOverride: false,
    overlayOpacity: settings.overlayOpacity,
  };
}

/**
 * Validates and normalizes a user-pasted image URL (https://, http://, relative /assets/..., or data:image/...).
 */
export function normalizeWallpaperImageUrl(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) {
    throw new Error('Vui lòng dán đường dẫn URL ảnh nền hợp lệ.');
  }
  if (
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('./')
  ) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      throw new Error('URL ảnh phải bắt đầu bằng https:// hoặc http://.');
    }
    return parsed.toString();
  } catch (err) {
    if (err instanceof Error && err.message.includes('https://')) {
      throw err;
    }
    throw new Error(
      'Đường dẫn ảnh không hợp lệ. Vui lòng dán link đầy đủ (https://...).',
    );
  }
}

/**
 * Returns every legacy `lobby_wp:...` IndexedDB media key currently saved in settings
 * so media memory garbage collection keeps all user wallpaper slots intact.
 */
export function getPersistedLobbyWallpaperMediaKeys(): string[] {
  const settings = loadLobbyWallpaperSettings();
  const keys: string[] = [];
  for (const val of Object.values(settings.customSlots)) {
    if (typeof val === 'string' && val.startsWith('idb-media://')) {
      keys.push(val.slice('idb-media://'.length));
    }
  }
  return keys;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Không thể đọc dữ liệu ảnh.'));
      }
    };
    reader.onerror = () =>
      reject(new Error('Không thể đọc tệp ảnh từ thiết bị.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(new Error('Định dạng ảnh không hợp lệ hoặc bị hỏng.'));
    img.src = src;
  });
}

/**
 * Auto-compresses a device image to maximum width 1280px (preserving natural aspect ratio)
 * into a sharp, compact WebP/JPEG DataURL suitable for persistent IndexedDB storage.
 */
export async function compressLobbyWallpaperFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Vui lòng chọn tệp hình ảnh hợp lệ (JPG, PNG, WEBP...).');
  }
  if (file.size > 30 * 1024 * 1024) {
    throw new Error('Ảnh quá lớn (vượt quá 30MB). Vui lòng chọn ảnh nhẹ hơn.');
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImageElement(rawDataUrl);

  const naturalW = img.naturalWidth || img.width || WALLPAPER_MAX_UPLOAD_WIDTH;
  const naturalH = img.naturalHeight || img.height || 1920;

  // Resize proportionally so width never exceeds 1280px (and height stays within sane bounds)
  const scale = Math.min(
    1,
    WALLPAPER_MAX_UPLOAD_WIDTH / naturalW,
    WALLPAPER_MAX_UPLOAD_HEIGHT / naturalH,
  );

  const outW = Math.max(240, Math.round(naturalW * scale));
  const outH = Math.max(240, Math.round(naturalH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Trình duyệt không hỗ trợ xử lý nén ảnh Canvas.');
  }

  ctx.fillStyle = '#070b14';
  ctx.fillRect(0, 0, outW, outH);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, outW, outH);

  // Prefer WebP if supported, otherwise JPEG
  let quality = 0.86;
  let result = canvas.toDataURL('image/webp', quality);
  if (!result.startsWith('data:image/webp')) {
    result = canvas.toDataURL('image/jpeg', quality);
  }
  const mime = result.startsWith('data:image/webp')
    ? 'image/webp'
    : 'image/jpeg';

  // Keep payload crisp yet compact (~<= 650KB base64) for instant IndexedDB hydration
  while (result.length > 680_000 && quality > 0.54) {
    quality -= 0.08;
    result = canvas.toDataURL(mime, quality);
  }

  return result;
}
