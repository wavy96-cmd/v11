import type { FC } from 'react';

export interface KairoPixelIconProps {
  size?: number;
  className?: string;
  title?: string;
}

export type KairoIconicCharacterId =
  | 'kairobot'
  | 'sally_prin'
  | 'mister_x'
  | 'chimpan_z'
  | 'grizzly_bearington'
  | 'kairo_secretary';

export interface KairoIconicCharacterMeta {
  id: KairoIconicCharacterId;
  name: string;
  title: string;
  specialty: string;
  matchRe: RegExp;
}

export const KAIRO_ICONIC_CHARACTERS: KairoIconicCharacterMeta[] = [
  {
    id: 'kairobot',
    name: 'Kairobot',
    title: 'Linh vật & Giám khảo Huyền thoại',
    specialty: 'Chấm điểm Hall of Fame · Siêu nhân sự toàn năng',
    matchRe: /kairobot|kairo\s*bot|robot\s*kairo/i,
  },
  {
    id: 'sally_prin',
    name: 'Sally Prin',
    title: 'Công chúa Nhà đầu tư & Biên tập Sao',
    specialty: 'Tài trợ dự án · Bùng nổ danh tiếng & Fan',
    matchRe: /sally\s*prin|công\s*chúa\s*sally|sally/i,
  },
  {
    id: 'mister_x',
    name: 'Mister X',
    title: 'Quý ông Kính râm & Môi giới Bí ẩn',
    specialty: 'Bản quyền quốc tế · Kèo đầu tư & Phê bình sắc bén',
    matchRe: /mister\s*x|\bmr\.?\s*x\b|quý\s*ông\s*x/i,
  },
  {
    id: 'chimpan_z',
    name: 'Chimpan Z',
    title: 'Thiên tài Công nghệ & Kỹ sư Engine',
    specialty: 'Lập trình tốc độ cao · Chế tạo Console & Đồ họa',
    matchRe: /chimpan\s*z|chimpanz|khỉ\s*chimpan/i,
  },
  {
    id: 'grizzly_bearington',
    name: 'Grizzly Bearington',
    title: 'Bậc thầy Nghệ thuật & Đạo diễn Hình ảnh',
    specialty: 'Nét vẽ đỉnh cao · Thể lực dồi dào · Truyền lửa cả đội',
    matchRe: /grizzly|bearington|gấu\s*nâu\s*grizzly/i,
  },
  {
    id: 'kairo_secretary',
    name: 'Thư ký Kairo',
    title: 'Thư ký Điều hành Studio',
    specialty: 'Quản lý lịch phát hành · Sổ sách Thu/Chi & Sự kiện',
    matchRe: /thư\s*ký|secretary|trợ\s*lý\s*điều\s*hành|kairo\s*secretary/i,
  },
];

export function detectKairoIconicCharacterId(
  name?: string | null,
  role?: string | null,
): KairoIconicCharacterId | null {
  const combined = `${name || ''} ${role || ''}`.trim();
  if (!combined) return null;
  for (const item of KAIRO_ICONIC_CHARACTERS) {
    if (item.matchRe.test(combined)) return item.id;
  }
  return null;
}

/* ============================================================================
 * 1. KAIROSOFT STAT & STUDIO PIXEL ICONS (16x16 crispEdges)
 * ============================================================================ */

/** Nét vẽ / Đồ họa — Bút vẽ pixel art với ngòi sắc & dải màu */
export const PixelArtPen: FC<KairoPixelIconProps> = ({
  size = 18,
  className = '',
  title = 'Nét vẽ / Đồ họa',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`inline-block shrink-0 ${className}`}
    role="img"
    aria-label={title}
  >
    <title>{title}</title>
    {/* Outline & tip */}
    <rect x="11" y="1" width="3" height="1" fill="#1e293b" />
    <rect x="10" y="2" width="1" height="1" fill="#1e293b" />
    <rect x="14" y="2" width="1" height="3" fill="#1e293b" />
    <rect x="11" y="2" width="3" height="2" fill="#f43f5e" />
    <rect x="12" y="2" width="1" height="1" fill="#fda4af" />
    {/* Ferrule */}
    <rect x="9" y="3" width="1" height="1" fill="#1e293b" />
    <rect x="10" y="3" width="1" height="1" fill="#cbd5e1" />
    <rect x="11" y="4" width="2" height="1" fill="#94a3b8" />
    <rect x="13" y="4" width="1" height="1" fill="#1e293b" />
    {/* Body */}
    <rect x="8" y="4" width="1" height="1" fill="#1e293b" />
    <rect x="9" y="4" width="2" height="2" fill="#fbbf24" />
    <rect x="7" y="5" width="1" height="1" fill="#1e293b" />
    <rect x="8" y="5" width="2" height="2" fill="#f59e0b" />
    <rect x="11" y="5" width="1" height="1" fill="#1e293b" />
    <rect x="12" y="5" width="1" height="1" fill="#1e293b" />
    <rect x="6" y="6" width="1" height="1" fill="#1e293b" />
    <rect x="7" y="6" width="2" height="2" fill="#fbbf24" />
    <rect x="10" y="6" width="1" height="1" fill="#1e293b" />
    <rect x="5" y="7" width="1" height="1" fill="#1e293b" />
    <rect x="6" y="7" width="2" height="2" fill="#f59e0b" />
    <rect x="9" y="7" width="1" height="1" fill="#1e293b" />
    <rect x="4" y="8" width="1" height="1" fill="#1e293b" />
    <rect x="5" y="8" width="2" height="2" fill="#fbbf24" />
    <rect x="8" y="8" width="1" height="1" fill="#1e293b" />
    <rect x="3" y="9" width="1" height="1" fill="#1e293b" />
    <rect x="4" y="9" width="2" height="2" fill="#fde68a" />
    <rect x="7" y="9" width="1" height="1" fill="#1e293b" />
    {/* Nib */}
    <rect x="2" y="10" width="1" height="2" fill="#1e293b" />
    <rect x="3" y="10" width="2" height="2" fill="#e2e8f0" />
    <rect x="6" y="10" width="1" height="1" fill="#1e293b" />
    <rect x="5" y="11" width="1" height="1" fill="#1e293b" />
    <rect x="1" y="12" width="1" height="3" fill="#1e293b" />
    <rect x="2" y="12" width="2" height="2" fill="#38bdf8" />
    <rect x="4" y="12" width="1" height="1" fill="#1e293b" />
    <rect x="2" y="14" width="2" height="1" fill="#1e293b" />
    {/* Paint sparkle */}
    <rect x="12" y="11" width="2" height="2" fill="#38bdf8" />
    <rect x="10" y="13" width="2" height="2" fill="#f43f5e" />
  </svg>
);

/** Kịch bản / Cốt truyện — Trang kịch bản pixel với các dòng thoại */
export const PixelScript: FC<KairoPixelIconProps> = ({
  size = 18,
  className = '',
  title = 'Kịch bản / Cốt truyện',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`inline-block shrink-0 ${className}`}
    role="img"
    aria-label={title}
  >
    <title>{title}</title>
    {/* Paper outline */}
    <rect x="2" y="1" width="9" height="1" fill="#0f172a" />
    <rect x="1" y="2" width="1" height="12" fill="#0f172a" />
    <rect x="11" y="2" width="1" height="1" fill="#0f172a" />
    <rect x="12" y="3" width="1" height="1" fill="#0f172a" />
    <rect x="13" y="4" width="1" height="10" fill="#0f172a" />
    <rect x="2" y="14" width="11" height="1" fill="#0f172a" />
    {/* Paper body */}
    <rect x="2" y="2" width="9" height="12" fill="#f8fafc" />
    <rect x="11" y="4" width="2" height="10" fill="#e2e8f0" />
    {/* Folded corner */}
    <rect x="10" y="2" width="1" height="3" fill="#94a3b8" />
    <rect x="11" y="3" width="1" height="1" fill="#cbd5e1" />
    <rect x="10" y="4" width="3" height="1" fill="#94a3b8" />
    {/* Header bar */}
    <rect x="3" y="3" width="5" height="2" fill="#38bdf8" />
    {/* Script lines */}
    <rect x="3" y="6" width="8" height="1" fill="#334155" />
    <rect x="3" y="8" width="7" height="1" fill="#64748b" />
    <rect x="3" y="10" width="8" height="1" fill="#334155" />
    <rect x="3" y="12" width="5" height="1" fill="#0ea5e9" />
  </svg>
);

/** Âm thanh / Nhịp điệu — Nốt nhạc đôi pixel rực rỡ */
export const PixelMusicNote: FC<KairoPixelIconProps> = ({
  size = 18,
  className = '',
  title = 'Âm thanh / Nhịp điệu',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`inline-block shrink-0 ${className}`}
    role="img"
    aria-label={title}
  >
    <title>{title}</title>
    {/* Top beam */}
    <rect x="6" y="1" width="8" height="1" fill="#1e1b4b" />
    <rect x="6" y="2" width="8" height="2" fill="#a855f7" />
    <rect x="7" y="2" width="6" height="1" fill="#e879f9" />
    {/* Stems */}
    <rect x="5" y="2" width="1" height="9" fill="#1e1b4b" />
    <rect x="6" y="4" width="1" height="7" fill="#c084fc" />
    <rect x="13" y="2" width="1" height="8" fill="#1e1b4b" />
    <rect x="12" y="4" width="1" height="6" fill="#c084fc" />
    {/* Left note head */}
    <rect x="2" y="10" width="5" height="1" fill="#1e1b4b" />
    <rect x="1" y="11" width="1" height="3" fill="#1e1b4b" />
    <rect x="2" y="11" width="4" height="3" fill="#a855f7" />
    <rect x="3" y="11" width="2" height="1" fill="#f0abfc" />
    <rect x="6" y="11" width="1" height="3" fill="#1e1b4b" />
    <rect x="2" y="14" width="4" height="1" fill="#1e1b4b" />
    {/* Right note head */}
    <rect x="9" y="9" width="5" height="1" fill="#1e1b4b" />
    <rect x="8" y="10" width="1" height="3" fill="#1e1b4b" />
    <rect x="9" y="10" width="4" height="3" fill="#a855f7" />
    <rect x="10" y="10" width="2" height="1" fill="#f0abfc" />
    <rect x="13" y="10" width="1" height="3" fill="#1e1b4b" />
    <rect x="9" y="13" width="4" height="1" fill="#1e1b4b" />
  </svg>
);

/** Độ sáng tạo / Điểm nghiên cứu — Ngọn lửa cảm hứng / Aura Kairosoft */
export const PixelFireIdea: FC<KairoPixelIconProps> = ({
  size = 18,
  className = '',
  title = 'Độ sáng tạo / Điểm nghiên cứu',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`inline-block shrink-0 ${className}`}
    role="img"
    aria-label={title}
  >
    <title>{title}</title>
    {/* Flame outer red/orange */}
    <rect x="7" y="1" width="2" height="2" fill="#ef4444" />
    <rect x="6" y="3" width="4" height="2" fill="#f97316" />
    <rect x="4" y="5" width="8" height="3" fill="#f97316" />
    <rect x="3" y="8" width="10" height="4" fill="#ea580c" />
    <rect x="4" y="12" width="8" height="2" fill="#dc2626" />
    <rect x="6" y="14" width="4" height="1" fill="#991b1b" />
    {/* Inner golden fire */}
    <rect x="6" y="5" width="4" height="3" fill="#facc15" />
    <rect x="5" y="8" width="6" height="4" fill="#fde047" />
    <rect x="6" y="12" width="4" height="1" fill="#facc15" />
    {/* White hot core */}
    <rect x="7" y="8" width="2" height="3" fill="#fef9c3" />
    {/* Side spark pixels */}
    <rect x="2" y="4" width="1" height="1" fill="#fde047" />
    <rect x="13" y="3" width="1" height="1" fill="#fde047" />
    <rect x="13" y="6" width="1" height="1" fill="#fb923c" />
  </svg>
);

/** Cúp Vàng / Hall of Fame */
export const PixelTrophy: FC<KairoPixelIconProps> = ({
  size = 18,
  className = '',
  title = 'Cúp Vàng / Hall of Fame',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`inline-block shrink-0 ${className}`}
    role="img"
    aria-label={title}
  >
    <title>{title}</title>
    {/* Rim */}
    <rect x="4" y="1" width="8" height="1" fill="#78350f" />
    <rect x="4" y="2" width="8" height="5" fill="#facc15" />
    <rect x="5" y="2" width="2" height="4" fill="#fef08a" />
    <rect x="10" y="2" width="2" height="5" fill="#eab308" />
    {/* Handles */}
    <rect x="2" y="2" width="2" height="1" fill="#eab308" />
    <rect x="1" y="3" width="1" height="3" fill="#ca8a04" />
    <rect x="2" y="6" width="2" height="1" fill="#ca8a04" />
    <rect x="12" y="2" width="2" height="1" fill="#eab308" />
    <rect x="14" y="3" width="1" height="3" fill="#ca8a04" />
    <rect x="12" y="6" width="2" height="1" fill="#ca8a04" />
    {/* Cup taper & stem */}
    <rect x="5" y="7" width="6" height="2" fill="#eab308" />
    <rect x="7" y="9" width="2" height="3" fill="#ca8a04" />
    {/* Pedestal */}
    <rect x="5" y="12" width="6" height="1" fill="#f59e0b" />
    <rect x="3" y="13" width="10" height="2" fill="#78350f" />
    <rect x="4" y="13" width="8" height="1" fill="#92400e" />
    <rect x="6" y="14" width="4" height="1" fill="#fbbf24" />
  </svg>
);

/** Máy chơi game / Thiết bị Studio — Retro Console Controller */
export const PixelConsole: FC<KairoPixelIconProps> = ({
  size = 18,
  className = '',
  title = 'Máy chơi game / Thiết bị studio',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`inline-block shrink-0 ${className}`}
    role="img"
    aria-label={title}
  >
    <title>{title}</title>
    {/* Cable */}
    <rect x="7" y="1" width="2" height="3" fill="#64748b" />
    {/* Controller outline */}
    <rect x="2" y="4" width="12" height="1" fill="#0f172a" />
    <rect x="1" y="5" width="1" height="7" fill="#0f172a" />
    <rect x="14" y="5" width="1" height="7" fill="#0f172a" />
    <rect x="2" y="12" width="12" height="1" fill="#0f172a" />
    {/* Controller shell */}
    <rect x="2" y="5" width="12" height="7" fill="#e2e8f0" />
    <rect x="2" y="5" width="12" height="1" fill="#f8fafc" />
    <rect x="2" y="11" width="12" height="1" fill="#94a3b8" />
    {/* Inner face plate */}
    <rect x="3" y="6" width="10" height="5" fill="#334155" />
    {/* D-Pad */}
    <rect x="5" y="7" width="1" height="3" fill="#f8fafc" />
    <rect x="4" y="8" width="3" height="1" fill="#f8fafc" />
    {/* Select / Start */}
    <rect x="7" y="9" width="1" height="1" fill="#94a3b8" />
    <rect x="9" y="9" width="1" height="1" fill="#94a3b8" />
    {/* A / B Buttons */}
    <rect x="11" y="7" width="1" height="1" fill="#f43f5e" />
    <rect x="10" y="9" width="1" height="1" fill="#38bdf8" />
    <rect x="12" y="8" width="1" height="1" fill="#facc15" />
  </svg>
);

/** Manga / Light Novel / Sảng văn — Cuốn truyện mở sắc nét */
export const PixelMangaBook: FC<KairoPixelIconProps> = ({
  size = 18,
  className = '',
  title = 'Manga / Light Novel / Sảng văn',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`inline-block shrink-0 ${className}`}
    role="img"
    aria-label={title}
  >
    <title>{title}</title>
    {/* Book cover */}
    <rect x="2" y="1" width="11" height="1" fill="#1e293b" />
    <rect x="1" y="2" width="1" height="12" fill="#1e293b" />
    <rect x="13" y="2" width="1" height="12" fill="#1e293b" />
    <rect x="2" y="14" width="11" height="1" fill="#1e293b" />
    {/* Spine */}
    <rect x="2" y="2" width="2" height="12" fill="#0284c7" />
    <rect x="2" y="4" width="2" height="1" fill="#fde047" />
    <rect x="2" y="11" width="2" height="1" fill="#fde047" />
    {/* Front cover */}
    <rect x="4" y="2" width="9" height="11" fill="#38bdf8" />
    {/* Manga panel insert */}
    <rect x="5" y="3" width="7" height="5" fill="#f8fafc" />
    <rect x="6" y="4" width="2" height="3" fill="#f43f5e" />
    <rect x="9" y="4" width="2" height="2" fill="#facc15" />
    <rect x="5" y="9" width="7" height="1" fill="#0f172a" />
    <rect x="6" y="11" width="5" height="1" fill="#e0f2fe" />
    {/* Page edges bottom */}
    <rect x="4" y="13" width="9" height="1" fill="#f1f5f9" />
  </svg>
);

/* ============================================================================
 * 2. ICONIC KAIROSOFT RECURRING CHARACTER PIXEL AVATARS (24x24 crispEdges)
 * ============================================================================ */

/** Kairobot — Robot trắng đầu vuông mắt xanh biểu tượng Kairosoft */
export const Kairobot: FC<KairoPixelIconProps> = ({
  size = 36,
  className = '',
  title = 'Kairobot',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    shapeRendering="crispEdges"
    className={`inline-block shrink-0 ${className}`}
    role="img"
    aria-label={title}
  >
    <title>{title}</title>
    {/* Background pixel frame */}
    <rect x="0" y="0" width="24" height="24" fill="#0f172a" />
    <rect x="1" y="1" width="22" height="22" fill="#1e293b" />
    {/* Head square outline */}
    <rect x="5" y="3" width="14" height="1" fill="#020617" />
    <rect x="4" y="4" width="1" height="11" fill="#020617" />
    <rect x="19" y="4" width="1" height="11" fill="#020617" />
    <rect x="5" y="15" width="14" height="1" fill="#020617" />
    {/* White square robot head */}
    <rect x="5" y="4" width="14" height="11" fill="#f8fafc" />
    <rect x="5" y="4" width="14" height="2" fill="#ffffff" />
    <rect x="5" y="13" width="14" height="2" fill="#cbd5e1" />
    {/* Ear bolts */}
    <rect x="3" y="8" width="1" height="3" fill="#94a3b8" />
    <rect x="20" y="8" width="1" height="3" fill="#94a3b8" />
    {/* Iconic blue visor */}
    <rect x="6" y="7" width="12" height="5" fill="#0284c7" />
    <rect x="7" y="8" width="10" height="3" fill="#38bdf8" />
    {/* Glowing cyan eyes */}
    <rect x="8" y="9" width="2" height="2" fill="#e0f2fe" />
    <rect x="14" y="9" width="2" height="2" fill="#e0f2fe" />
    {/* Neck & Robot Torso */}
    <rect x="10" y="16" width="4" height="1" fill="#64748b" />
    <rect x="6" y="17" width="12" height="6" fill="#e2e8f0" />
    <rect x="5" y="17" width="1" height="6" fill="#020617" />
    <rect x="18" y="17" width="1" height="6" fill="#020617" />
    {/* Chest panel & status lights */}
    <rect x="8" y="18" width="8" height="4" fill="#94a3b8" />
    <rect x="9" y="19" width="2" height="2" fill="#38bdf8" />
    <rect x="12" y="19" width="1" height="1" fill="#f43f5e" />
    <rect x="14" y="19" width="1" height="1" fill="#4ade80" />
  </svg>
);

/** Sally Prin — Công chúa tóc vàng vương miện nhỏ */
export const SallyPrin: FC<KairoPixelIconProps> = ({
  size = 36,
  className = '',
  title = 'Sally Prin',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    shapeRendering="crispEdges"
    className={`inline-block shrink-0 ${className}`}
    role="img"
    aria-label={title}
  >
    <title>{title}</title>
    <rect x="0" y="0" width="24" height="24" fill="#2e1065" />
    <rect x="1" y="1" width="22" height="22" fill="#3b0764" />
    {/* Tiny royal crown */}
    <rect x="9" y="2" width="1" height="2" fill="#facc15" />
    <rect x="11" y="1" width="2" height="3" fill="#fde047" />
    <rect x="14" y="2" width="1" height="2" fill="#facc15" />
    <rect x="9" y="4" width="6" height="1" fill="#eab308" />
    <rect x="11" y="3" width="2" height="1" fill="#f43f5e" />
    {/* Blonde hair back & bangs */}
    <rect x="6" y="5" width="12" height="13" fill="#facc15" />
    <rect x="5" y="7" width="14" height="10" fill="#eab308" />
    <rect x="7" y="5" width="10" height="3" fill="#fef08a" />
    {/* Face */}
    <rect x="8" y="8" width="8" height="7" fill="#fde6d2" />
    <rect x="9" y="15" width="6" height="1" fill="#fbd3b6" />
    {/* Hair side locks */}
    <rect x="7" y="8" width="1" height="8" fill="#facc15" />
    <rect x="16" y="8" width="1" height="8" fill="#facc15" />
    {/* Eyes & blush */}
    <rect x="9" y="10" width="2" height="2" fill="#2563eb" />
    <rect x="9" y="10" width="1" height="1" fill="#ffffff" />
    <rect x="13" y="10" width="2" height="2" fill="#2563eb" />
    <rect x="13" y="10" width="1" height="1" fill="#ffffff" />
    <rect x="8" y="12" width="1" height="1" fill="#fda4af" />
    <rect x="15" y="12" width="1" height="1" fill="#fda4af" />
    <rect x="11" y="13" width="2" height="1" fill="#fb7185" />
    {/* Pink princess dress */}
    <rect x="6" y="17" width="12" height="6" fill="#ec4899" />
    <rect x="8" y="17" width="8" height="2" fill="#fbcfe8" />
    <rect x="11" y="19" width="2" height="2" fill="#facc15" />
  </svg>
);

/** Mister X — Quý ông vest đen đeo kính râm bí ẩn */
export const MisterX: FC<KairoPixelIconProps> = ({
  size = 36,
  className = '',
  title = 'Mister X',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    shapeRendering="crispEdges"
    className={`inline-block shrink-0 ${className}`}
    role="img"
    aria-label={title}
  >
    <title>{title}</title>
    <rect x="0" y="0" width="24" height="24" fill="#090d16" />
    <rect x="1" y="1" width="22" height="22" fill="#171d2b" />
    {/* Slick dark hair */}
    <rect x="7" y="3" width="10" height="4" fill="#0f172a" />
    <rect x="6" y="5" width="12" height="4" fill="#1e293b" />
    <rect x="9" y="4" width="4" height="1" fill="#475569" />
    {/* Face */}
    <rect x="7" y="7" width="10" height="8" fill="#f5d0b5" />
    <rect x="8" y="15" width="8" height="1" fill="#e2b494" />
    {/* Iconic dark sunglasses */}
    <rect x="6" y="9" width="12" height="3" fill="#020617" />
    <rect x="7" y="9" width="4" height="2" fill="#1e293b" />
    <rect x="13" y="9" width="4" height="2" fill="#1e293b" />
    {/* Sunglasses glint */}
    <rect x="8" y="9" width="1" height="1" fill="#38bdf8" />
    <rect x="14" y="9" width="1" height="1" fill="#38bdf8" />
    {/* Cool smirk */}
    <rect x="10" y="13" width="4" height="1" fill="#9a6b52" />
    {/* Black suit, white shirt, red tie */}
    <rect x="4" y="16" width="16" height="7" fill="#0f172a" />
    <rect x="5" y="17" width="4" height="6" fill="#1e293b" />
    <rect x="15" y="17" width="4" height="6" fill="#1e293b" />
    <rect x="9" y="16" width="6" height="6" fill="#f8fafc" />
    <rect x="11" y="17" width="2" height="6" fill="#dc2626" />
  </svg>
);

/** Chimpan Z — Chú khỉ đeo kính thiên tài công nghệ */
export const ChimpanZ: FC<KairoPixelIconProps> = ({
  size = 36,
  className = '',
  title = 'Chimpan Z',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    shapeRendering="crispEdges"
    className={`inline-block shrink-0 ${className}`}
    role="img"
    aria-label={title}
  >
    <title>{title}</title>
    <rect x="0" y="0" width="24" height="24" fill="#052e16" />
    <rect x="1" y="1" width="22" height="22" fill="#14532d" />
    {/* Big monkey ears */}
    <rect x="3" y="8" width="3" height="4" fill="#78350f" />
    <rect x="4" y="9" width="2" height="2" fill="#fcd9b6" />
    <rect x="18" y="8" width="3" height="4" fill="#78350f" />
    <rect x="18" y="9" width="2" height="2" fill="#fcd9b6" />
    {/* Head fur */}
    <rect x="6" y="4" width="12" height="12" fill="#78350f" />
    <rect x="8" y="3" width="8" height="2" fill="#92400e" />
    {/* Monkey face muzzle */}
    <rect x="8" y="7" width="8" height="4" fill="#fde6c4" />
    <rect x="7" y="11" width="10" height="4" fill="#fcd9b6" />
    {/* Tech genius glasses */}
    <rect x="7" y="8" width="4" height="3" fill="#e0f2fe" />
    <rect x="13" y="8" width="4" height="3" fill="#e0f2fe" />
    <rect x="6" y="8" width="1" height="3" fill="#0f172a" />
    <rect x="11" y="9" width="2" height="1" fill="#0f172a" />
    <rect x="17" y="8" width="1" height="3" fill="#0f172a" />
    <rect x="7" y="7" width="4" height="1" fill="#0f172a" />
    <rect x="13" y="7" width="4" height="1" fill="#0f172a" />
    <rect x="8" y="9" width="2" height="1" fill="#0f172a" />
    <rect x="14" y="9" width="2" height="1" fill="#0f172a" />
    {/* Happy mouth */}
    <rect x="10" y="13" width="4" height="1" fill="#78350f" />
    {/* Tech shirt & yellow tie */}
    <rect x="6" y="16" width="12" height="7" fill="#0284c7" />
    <rect x="9" y="16" width="6" height="3" fill="#f8fafc" />
    <rect x="11" y="17" width="2" height="5" fill="#facc15" />
  </svg>
);

/** Grizzly Bearington — Gấu nâu khổng lồ hiền lành */
export const GrizzlyBearington: FC<KairoPixelIconProps> = ({
  size = 36,
  className = '',
  title = 'Grizzly Bearington',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    shapeRendering="crispEdges"
    className={`inline-block shrink-0 ${className}`}
    role="img"
    aria-label={title}
  >
    <title>{title}</title>
    <rect x="0" y="0" width="24" height="24" fill="#291509" />
    <rect x="1" y="1" width="22" height="22" fill="#431407" />
    {/* Round bear ears */}
    <rect x="4" y="3" width="4" height="4" fill="#78350f" />
    <rect x="5" y="4" width="2" height="2" fill="#d97706" />
    <rect x="16" y="3" width="4" height="4" fill="#78350f" />
    <rect x="17" y="4" width="2" height="2" fill="#d97706" />
    {/* Big gentle bear head */}
    <rect x="5" y="5" width="14" height="12" fill="#92400e" />
    <rect x="4" y="7" width="16" height="9" fill="#78350f" />
    <rect x="6" y="6" width="12" height="10" fill="#92400e" />
    {/* Kind eyes */}
    <rect x="8" y="9" width="2" height="2" fill="#0f172a" />
    <rect x="8" y="9" width="1" height="1" fill="#ffffff" />
    <rect x="14" y="9" width="2" height="2" fill="#0f172a" />
    <rect x="14" y="9" width="1" height="1" fill="#ffffff" />
    {/* Light muzzle & big nose */}
    <rect x="8" y="11" width="8" height="5" fill="#fde6c4" />
    <rect x="10" y="11" width="4" height="2" fill="#291509" />
    <rect x="11" y="14" width="2" height="1" fill="#78350f" />
    {/* Broad bear shoulders + red bowtie */}
    <rect x="3" y="17" width="18" height="6" fill="#78350f" />
    <rect x="7" y="17" width="10" height="6" fill="#b45309" />
    <rect x="9" y="18" width="2" height="2" fill="#ef4444" />
    <rect x="13" y="18" width="2" height="2" fill="#ef4444" />
    <rect x="11" y="18" width="2" height="2" fill="#facc15" />
  </svg>
);

/** KairoSecretary — Thư ký studio tận tụy */
export const KairoSecretary: FC<KairoPixelIconProps> = ({
  size = 36,
  className = '',
  title = 'Thư ký Studio',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    shapeRendering="crispEdges"
    className={`inline-block shrink-0 ${className}`}
    role="img"
    aria-label={title}
  >
    <title>{title}</title>
    <rect x="0" y="0" width="24" height="24" fill="#0f172a" />
    <rect x="1" y="1" width="22" height="22" fill="#1e293b" />
    {/* Neat bob hair */}
    <rect x="6" y="4" width="12" height="11" fill="#7c2d12" />
    <rect x="7" y="3" width="10" height="3" fill="#9a3412" />
    {/* Hairpin */}
    <rect x="15" y="6" width="2" height="1" fill="#facc15" />
    {/* Face */}
    <rect x="8" y="7" width="8" height="8" fill="#fde6d2" />
    {/* Glasses */}
    <rect x="8" y="9" width="3" height="2" fill="#e0f2fe" />
    <rect x="13" y="9" width="3" height="2" fill="#e0f2fe" />
    <rect x="11" y="10" width="2" height="1" fill="#334155" />
    <rect x="9" y="10" width="1" height="1" fill="#0f172a" />
    <rect x="14" y="10" width="1" height="1" fill="#0f172a" />
    {/* Warm smile */}
    <rect x="11" y="13" width="2" height="1" fill="#f43f5e" />
    {/* Office blazer + white blouse + clipboard */}
    <rect x="5" y="16" width="14" height="7" fill="#1d4ed8" />
    <rect x="9" y="16" width="6" height="5" fill="#f8fafc" />
    <rect x="11" y="17" width="2" height="2" fill="#f43f5e" />
    {/* Tiny clipboard */}
    <rect x="16" y="17" width="4" height="5" fill="#d97706" />
    <rect x="17" y="18" width="2" height="3" fill="#f8fafc" />
  </svg>
);

export function renderKairoIconicAvatarById(
  id: KairoIconicCharacterId,
  size = 36,
  className = '',
) {
  switch (id) {
    case 'kairobot':
      return <Kairobot size={size} className={className} />;
    case 'sally_prin':
      return <SallyPrin size={size} className={className} />;
    case 'mister_x':
      return <MisterX size={size} className={className} />;
    case 'chimpan_z':
      return <ChimpanZ size={size} className={className} />;
    case 'grizzly_bearington':
      return <GrizzlyBearington size={size} className={className} />;
    case 'kairo_secretary':
      return <KairoSecretary size={size} className={className} />;
  }
}

export const KairoCharacterPixelAvatar: FC<{
  name?: string | null;
  role?: string | null;
  size?: number;
  className?: string;
}> = ({ name, role, size = 36, className = '' }) => {
  const matched = detectKairoIconicCharacterId(name, role);
  if (matched) {
    return renderKairoIconicAvatarById(matched, size, className);
  }
  const roleLower = String(role || '').toLowerCase();
  if (/lập\s*trình|kỹ\s*sư|dev|engine|công\s*nghệ/.test(roleLower)) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`flex shrink-0 items-center justify-center rounded-lg border border-sky-400/35 bg-sky-950/60 ${className}`}
      >
        <PixelConsole size={Math.round(size * 0.65)} />
      </div>
    );
  }
  if (/họa\s*sĩ|vẽ|đồ\s*họa|art|manga|hoạt\s*hình/.test(roleLower)) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`flex shrink-0 items-center justify-center rounded-lg border border-rose-400/35 bg-rose-950/50 ${className}`}
      >
        <PixelArtPen size={Math.round(size * 0.65)} />
      </div>
    );
  }
  if (/âm\s*thanh|nhạc|seiyuu|lồng\s*tiếng/.test(roleLower)) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`flex shrink-0 items-center justify-center rounded-lg border border-violet-400/35 bg-violet-950/50 ${className}`}
      >
        <PixelMusicNote size={Math.round(size * 0.65)} />
      </div>
    );
  }
  if (/biên\s*tập|kịch\s*bản|nxb|truyện/.test(roleLower)) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`flex shrink-0 items-center justify-center rounded-lg border border-amber-400/35 bg-amber-950/50 ${className}`}
      >
        <PixelScript size={Math.round(size * 0.65)} />
      </div>
    );
  }
  return (
    <div
      style={{ width: size, height: size }}
      className={`flex shrink-0 items-center justify-center rounded-lg border border-amber-400/35 bg-slate-900/90 ${className}`}
    >
      <PixelFireIdea size={Math.round(size * 0.65)} />
    </div>
  );
};
