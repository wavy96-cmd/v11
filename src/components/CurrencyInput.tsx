import React, { useEffect, useState } from 'react';
import {
  formatCurrencyInputLive,
  numberToCurrencyInputText,
  parseFormattedMoney,
} from '../utils/currencyFormat';

interface CurrencyInputProps {
  value: number | undefined | null;
  onChangeValue: (nextValue: number) => void;
  allowDecimal?: boolean;
  zeroAsEmpty?: boolean;
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
  id?: string;
  disabled?: boolean;
  max?: number;
}

/**
 * Ô nhập tiền tệ / số lớn chuẩn hóa:
 * - Hiển thị & tự nhóm dấu chấm hàng nghìn (".") và giữ nguyên dấu phẩy thập phân (",") khi đang gõ.
 * - Parse an toàn cả kiểu gõ Việt/Âu ("1.500.000,50") lẫn dán từ ngoài ("1,500,000.50" hoặc "1.5M").
 * - Không bao giờ nhảy số NaN hay mất dấu chấm/phẩy trên bàn phím mobile.
 */
export const CurrencyInput: React.FC<CurrencyInputProps> = React.memo(
  ({
    value,
    onChangeValue,
    allowDecimal = true,
    zeroAsEmpty = true,
    placeholder,
    className,
    ariaLabel,
    id,
    disabled,
    max,
  }) => {
    const [focused, setFocused] = useState(false);
    const [text, setText] = useState<string>(() =>
      numberToCurrencyInputText(value, { allowDecimal, zeroAsEmpty }),
    );

    useEffect(() => {
      if (focused) return;
      const formatted = numberToCurrencyInputText(value, {
        allowDecimal,
        zeroAsEmpty,
      });
      setText(formatted);
    }, [value, focused, allowDecimal, zeroAsEmpty]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      if (!raw.trim()) {
        setText('');
        onChangeValue(0);
        return;
      }

      // Nếu người dùng dán chuỗi có hậu tố K/M/B (VD "1.5M" hoặc "250K"), parse ngay thành số chuẩn
      if (/[kKmMbB]\s*$/.test(raw)) {
        const parsed = parseFormattedMoney(raw, {
          integerOnly: !allowDecimal,
          max,
        });
        setText(
          numberToCurrencyInputText(parsed, {
            allowDecimal,
            zeroAsEmpty: false,
          }),
        );
        onChangeValue(parsed);
        return;
      }

      const live = formatCurrencyInputLive(raw, {
        allowDecimal,
        maxDecimals: 2,
      });
      setText(live);
      const parsed = parseFormattedMoney(live, {
        integerOnly: !allowDecimal,
        max,
      });
      onChangeValue(parsed);
    };

    const handleBlur = () => {
      setFocused(false);
      const parsed = parseFormattedMoney(text, {
        integerOnly: !allowDecimal,
        max,
      });
      setText(
        numberToCurrencyInputText(parsed, { allowDecimal, zeroAsEmpty }),
      );
      if (parsed !== (value ?? 0)) {
        onChangeValue(parsed);
      }
    };

    return (
      <input
        id={id}
        type="text"
        inputMode={allowDecimal ? 'decimal' : 'numeric'}
        autoComplete="off"
        spellCheck={false}
        disabled={disabled}
        aria-label={ariaLabel}
        value={text}
        onFocus={() => setFocused(true)}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        className={className}
      />
    );
  },
);

CurrencyInput.displayName = 'CurrencyInput';
