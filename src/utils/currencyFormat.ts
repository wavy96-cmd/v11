/**
 * Chuẩn hóa định dạng & parse tiền tệ / số lượng lớn thống nhất toàn app:
 * - Dấu chấm (".") phân tách hàng nghìn (VD: 1.500.000)
 * - Dấu phẩy (",") cho phần thập phân khi cần (VD: 1.500.000,50)
 * - Parse an toàn cả định dạng Việt/Âu ("1.500.000,50", "250.000") lẫn Mỹ ("1,500,000.50", "1500000")
 *   và viết tắt ("1,5M", "250K", "1.2B") — không bao giờ trả về NaN hay nhân nhầm 1.000x.
 */

export const MAX_SAFE_MONEY_USD = 1_000_000_000_000;

/**
 * Parse an toàn chuỗi hoặc số tiền / follower / sub thành số thực không âm.
 */
export function parseFormattedMoney(
  raw: unknown,
  options?: { allowNegative?: boolean; max?: number; integerOnly?: boolean },
): number {
  const maxVal = options?.max ?? MAX_SAFE_MONEY_USD;
  const clamp = (n: number): number => {
    if (!Number.isFinite(n)) return 0;
    const bounded = options?.allowNegative
      ? Math.max(-maxVal, Math.min(maxVal, n))
      : Math.max(0, Math.min(maxVal, n));
    return options?.integerOnly
      ? Math.round(bounded)
      : Number(bounded.toFixed(2));
  };

  if (typeof raw === 'number') {
    return clamp(raw);
  }
  if (typeof raw !== 'string') return 0;

  let text = raw.trim();
  if (!text) return 0;

  const isNegative = Boolean(options?.allowNegative && text.startsWith('-'));
  text = text.replace(/^[+-]/, '').trim();

  // Xử lý hậu tố rút gọn K / M / B (VD: 1,5M / 250K / 1.2B)
  let multiplier = 1;
  const suffixMatch = text.match(/([kKmMbB])\s*$/);
  if (suffixMatch) {
    const unit = suffixMatch[1].toLowerCase();
    if (unit === 'k') multiplier = 1_000;
    else if (unit === 'm') multiplier = 1_000_000;
    else if (unit === 'b') multiplier = 1_000_000_000;
    text = text.slice(0, -suffixMatch[0].length).trim();
  }

  // Bỏ ký hiệu tiền tệ & khoảng trắng
  text = text.replace(/[$€£¥₫\s_]/g, '').replace(/[^0-9.,]/g, '');
  if (!text) return 0;

  const hasDot = text.includes('.');
  const hasComma = text.includes(',');
  let normalized = text;

  if (hasDot && hasComma) {
    // Dấu xuất hiện cuối cùng là dấu thập phân
    const lastDot = text.lastIndexOf('.');
    const lastComma = text.lastIndexOf(',');
    if (lastComma > lastDot) {
      // VD: 1.500.000,50 -> dấu chấm là hàng nghìn, dấu phẩy là thập phân
      normalized = text.replace(/\./g, '').replace(',', '.');
    } else {
      // VD: 1,500,000.50 -> dấu phẩy là hàng nghìn, dấu chấm là thập phân
      normalized = text.replace(/,/g, '');
    }
  } else if (hasComma) {
    const parts = text.split(',');
    if (parts.length > 2) {
      // Nhiều dấu phẩy -> toàn bộ là phân tách hàng nghìn (1,500,000)
      normalized = parts.join('');
    } else {
      const decPart = parts[1] || '';
      if (multiplier === 1 && decPart.length === 3 && parts[0].length <= 3 && parts[0] !== '0') {
        // Trường hợp nhập kiểu US 250,000 (không có hậu tố M/K/B) -> phân tách nghìn
        // Ngoại lệ: nếu người dùng gõ rõ thập phân như 12,500 khi integerOnly=false?
        // Thực tế với tiền USD, 250,000 gần như luôn là 250 nghìn; chỉ khi bắt đầu bằng 0 (0,125) mới là thập phân.
        normalized = `${parts[0]}${decPart}`;
      } else {
        // Chuẩn VN: dấu phẩy là dấu thập phân (12,5 / 1,5M / 0,75)
        normalized = `${parts[0]}.${decPart}`;
      }
    }
  } else if (hasDot) {
    const parts = text.split('.');
    if (parts.length > 2) {
      // Nhiều dấu chấm -> chắc chắn là phân tách hàng nghìn chuẩn VN (1.500.000)
      normalized = parts.join('');
    } else {
      const rightPart = parts[1] || '';
      // Nếu có hậu tố K/M/B (VD 1.5M) -> dấu chấm là thập phân
      // Nếu không có hậu tố & vế phải đúng 3 chữ số (VD 15.000 / 500.000) và không bắt đầu bằng 0 -> hàng nghìn!
      if (
        multiplier === 1 &&
        rightPart.length === 3 &&
        parts[0].length >= 1 &&
        parts[0] !== '0'
      ) {
        normalized = `${parts[0]}${rightPart}`;
      } else {
        // VD: 12.5 hoặc 0.75 hoặc 1.5M
        normalized = `${parts[0]}.${rightPart}`;
      }
    }
  }

  const parsed = Number(normalized);
  if (!Number.isFinite(parsed)) return 0;
  return clamp((isNegative ? -parsed : parsed) * multiplier);
}

/**
 * Định dạng số theo chuẩn dấu chấm hàng nghìn (".") và dấu phẩy thập phân (",").
 * VD: 1500000 -> "1.500.000", 1500000.5 -> "1.500.000,5" hoặc "1.500.000,50".
 */
export function formatNumberDot(
  value: number,
  options?: {
    minDecimals?: number;
    maxDecimals?: number;
    signed?: boolean;
  },
): string {
  const safe = Number.isFinite(value) ? value : 0;
  const sign = safe < 0 ? '-' : options?.signed && safe > 0 ? '+' : '';
  const abs = Math.abs(safe);
  const maxDecimals =
    typeof options?.maxDecimals === 'number'
      ? Math.max(0, Math.min(6, options.maxDecimals))
      : abs % 1 === 0
        ? 0
        : 2;
  const minDecimals =
    typeof options?.minDecimals === 'number'
      ? Math.max(0, Math.min(maxDecimals, options.minDecimals))
      : 0;

  const fixed = abs.toFixed(maxDecimals);
  let [intPart, decPart = ''] = fixed.split('.');

  if (decPart && decPart.length > minDecimals) {
    decPart = decPart.replace(/0+$/, '');
    if (decPart.length < minDecimals) {
      decPart = decPart.padEnd(minDecimals, '0');
    }
  }

  const groupedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return decPart ? `${sign}${groupedInt},${decPart}` : `${sign}${groupedInt}`;
}

/**
 * Định dạng tiền USD theo chuẩn thống nhất dấu chấm hàng nghìn & dấu phẩy thập phân.
 * VD: $1.500.000 | $1.500.000,50 | $1,5M | +$24.500
 */
export function formatUsdStandard(
  amount: number,
  options?: { compact?: boolean; signed?: boolean; decimals?: number },
): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const sign = safe < 0 ? '-' : options?.signed && safe > 0 ? '+' : '';
  const abs = Math.abs(safe);

  if (options?.compact) {
    if (abs >= 1_000_000_000) {
      return `${sign}$${formatNumberDot(abs / 1_000_000_000, { maxDecimals: 2 })}B`;
    }
    if (abs >= 1_000_000) {
      return `${sign}$${formatNumberDot(abs / 1_000_000, { maxDecimals: 2 })}M`;
    }
    if (abs >= 100_000) {
      return `${sign}$${formatNumberDot(abs / 1_000, { maxDecimals: 1 })}K`;
    }
  }

  const maxDecimals =
    typeof options?.decimals === 'number'
      ? options.decimals
      : abs >= 1000
        ? abs % 1 === 0
          ? 0
          : 2
        : abs % 1 === 0
          ? 0
          : 2;

  return `${sign}$${formatNumberDot(abs, { maxDecimals })}`;
}

/**
 * Định dạng chuỗi đang gõ trong ô nhập tiền tệ mà KHÔNG làm mất dấu phẩy thập phân
 * hay số 0 sau dấu phẩy khi người dùng đang nhập dở (VD: "1.500," hoặc "1.500,0").
 */
export function formatCurrencyInputLive(
  raw: string,
  options?: { allowDecimal?: boolean; maxDecimals?: number },
): string {
  const allowDecimal = options?.allowDecimal !== false;
  const maxDecimals = options?.maxDecimals ?? 2;
  const cleaned = String(raw || '').replace(/[^\d.,]/g, '');
  if (!cleaned) return '';

  if (!allowDecimal) {
    const digitsOnly = cleaned.replace(/[.,]/g, '').replace(/^0+(?=\d)/, '');
    if (!digitsOnly) return '';
    return digitsOnly.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  // Cho phép người dùng gõ dấu phẩy "," làm phần thập phân
  const commaIdx = cleaned.indexOf(',');
  if (commaIdx >= 0) {
    const intRaw = cleaned
      .slice(0, commaIdx)
      .replace(/[.,]/g, '')
      .replace(/^0+(?=\d)/, '');
    const decRaw = cleaned
      .slice(commaIdx + 1)
      .replace(/[.,]/g, '')
      .slice(0, maxDecimals);
    const groupedInt = (intRaw || '0').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return `${groupedInt},${decRaw}`;
  }

  // Nếu người dùng gõ dấu chấm "." (phân tách nghìn): gộp số nguyên và nhóm lại bằng dấu "."
  const digitsOnly = cleaned.replace(/\./g, '').replace(/^0+(?=\d)/, '');
  if (!digitsOnly) return '';
  return digitsOnly.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/**
 * Định dạng giá trị số hiện có thành chuỗi hiển thị trong ô input (chuẩn dấu chấm nghìn, dấu phẩy thập phân).
 */
export function numberToCurrencyInputText(
  value: number | undefined | null,
  options?: { allowDecimal?: boolean; zeroAsEmpty?: boolean },
): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '';
  if (value === 0 && options?.zeroAsEmpty) return '';
  return formatNumberDot(value, {
    maxDecimals: options?.allowDecimal === false ? 0 : 2,
  });
}

/**
 * Định dạng số đếm gọn (Follower / Sub / Stream) dùng dấu phẩy thập phân (VD: 14,7K · 1,25M · 375M).
 */
export function formatCompactCountDot(num: number): string {
  const n = Math.max(0, Math.round(Number(num) || 0));
  if (n >= 1_000_000_000) {
    return `${formatNumberDot(n / 1_000_000_000, { maxDecimals: 2 })}B`;
  }
  if (n >= 100_000_000) {
    return `${formatNumberDot(Math.round(n / 1_000_000), { maxDecimals: 0 })}M`;
  }
  if (n >= 1_000_000) {
    return `${formatNumberDot(n / 1_000_000, { maxDecimals: 2 })}M`;
  }
  if (n >= 1_000) {
    return `${formatNumberDot(n / 1_000, { maxDecimals: n >= 100_000 ? 0 : 1 })}K`;
  }
  return formatNumberDot(n, { maxDecimals: 0 });
}
