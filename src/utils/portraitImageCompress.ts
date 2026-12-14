/**
 * Lightweight client-side portrait image compressor (~320x380px, JPEG DataURL)
 * tuned for mobile / iOS Safari LocalStorage & Save Slot persistence.
 */

export const MVU_PORTRAIT_CLEARED_SENTINEL = '__CLEARED__';

export interface MvuSessionImageOption {
  id: string;
  label: string;
  sublabel?: string;
  src: string;
  isMc?: boolean;
}

export function resolveEffectiveMvuPortrait(
  snapshotPortrait?: string | null,
  lobbyAvatar?: string | null,
): string {
  const custom = typeof snapshotPortrait === 'string' ? snapshotPortrait.trim() : '';
  if (custom === MVU_PORTRAIT_CLEARED_SENTINEL) {
    return '';
  }
  if (custom) {
    return custom;
  }
  const lobby = typeof lobbyAvatar === 'string' ? lobbyAvatar.trim() : '';
  return lobby;
}

export function validateDirectPortraitUrl(rawUrl: string): {
  ok: boolean;
  url?: string;
  error?: string;
} {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) {
    return { ok: false, error: 'Vui lòng nhập đường dẫn URL ảnh.' };
  }
  if (/^data:image\/(?:png|jpe?g|webp|gif|avif);base64,/i.test(trimmed)) {
    return { ok: true, url: trimmed };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { ok: false, error: 'Chỉ hỗ trợ đường dẫn ảnh bắt đầu bằng https:// hoặc http://.' };
    }
    return { ok: true, url: parsed.toString() };
  } catch {
    return { ok: false, error: 'Đường dẫn URL không hợp lệ. Vui lòng kiểm tra lại.' };
  }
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
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh từ thiết bị.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Định dạng ảnh không hợp lệ hoặc bị hỏng.'));
    img.src = src;
  });
}

/**
 * Compresses an uploaded image file to a ~320x380px center-cropped portrait JPEG DataURL.
 * Keeps output small (~25-55 KB) so LocalStorage and iOS memory stay fast and stable.
 */
export async function compressPortraitFileToDataUrl(
  file: File,
  targetWidth = 320,
  targetHeight = 380,
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Vui lòng chọn tệp hình ảnh hợp lệ (JPG, PNG, WEBP...).');
  }
  if (file.size > 20 * 1024 * 1024) {
    throw new Error('Ảnh quá lớn (vượt quá 20MB). Vui lòng chọn ảnh nhỏ hơn.');
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImageElement(rawDataUrl);

  const srcW = img.naturalWidth || img.width || targetWidth;
  const srcH = img.naturalHeight || img.height || targetHeight;

  // Keep target dimensions <= 320x380 while preserving crisp portrait ratio
  const outW = Math.min(targetWidth, Math.max(160, srcW));
  const outH = Math.round((outW * targetHeight) / targetWidth);

  const targetAspect = outW / outH;
  const srcAspect = srcW / srcH;

  let sx = 0;
  let sy = 0;
  let sw = srcW;
  let sh = srcH;

  if (srcAspect > targetAspect) {
    // Source is wider than 4:5 -> crop horizontally around center
    sw = srcH * targetAspect;
    sx = (srcW - sw) / 2;
  } else {
    // Source is taller -> crop vertically biased slightly toward upper-center (face area)
    sh = srcW / targetAspect;
    sy = Math.max(0, (srcH - sh) * 0.25);
  }

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Trình duyệt không hỗ trợ xử lý nén ảnh Canvas.');
  }

  ctx.fillStyle = '#d8c79d';
  ctx.fillRect(0, 0, outW, outH);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);

  // Adaptive JPEG quality to keep DataURL compact for LocalStorage & iOS Safari
  let quality = 0.82;
  let dataUrl = canvas.toDataURL('image/jpeg', quality);
  while (dataUrl.length > 78_000 && quality > 0.5) {
    quality -= 0.1;
    dataUrl = canvas.toDataURL('image/jpeg', quality);
  }

  return dataUrl;
}
