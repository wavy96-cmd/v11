import React, { useMemo, useState } from 'react';
import {
  Car,
  ChevronDown,
  ChevronUp,
  Disc3,
  Home,
  Plus,
  Trash2,
  Wallet,
} from 'lucide-react';
import type {
  CharacterPersonalAssets,
  PersonalGarageVehicle,
  PersonalRealEstateItem,
  PersonalStudioEquipmentItem,
} from '../types/ark';
import {
  VEHICLE_TYPE_OPTIONS,
  computePersonalAssetsTotals,
  formatUsdShort,
  getVehicleTypeLabel,
} from '../utils/characterPreset';
import { formatUsdStandard } from '../utils/currencyFormat';
import { CurrencyInput } from './CurrencyInput';

interface CharacterPersonalAssetsEditorProps {
  value: CharacterPersonalAssets;
  onChange: (next: CharacterPersonalAssets) => void;
  compact?: boolean;
}

export const CharacterPersonalAssetsEditor: React.FC<
  CharacterPersonalAssetsEditorProps
> = React.memo(({ value, onChange, compact = false }) => {
  const [expanded, setExpanded] = useState(!compact);
  const [activeSubTab, setActiveSubTab] = useState<
    'overview' | 'realestate' | 'garage' | 'equipment'
  >('overview');

  // Quick-add Real Estate draft
  const [reName, setReName] = useState('');
  const [reType, setReType] =
    useState<PersonalRealEstateItem['propertyType']>('penthouse');
  const [reLocation, setReLocation] = useState('');
  const [reValue, setReValue] = useState<number>(0);
  const [reIncome, setReIncome] = useState<number>(0);

  // Quick-add Garage draft
  const [carName, setCarName] = useState('');
  const [carBrand, setCarBrand] = useState('');
  const [carType, setCarType] =
    useState<PersonalGarageVehicle['vehicleType']>('supercar');
  const [carValue, setCarValue] = useState<number>(0);
  const [carColor, setCarColor] = useState('');

  // Quick-add Studio / Equipment / Catalog draft
  const [eqName, setEqName] = useState('');
  const [eqCategory, setEqCategory] =
    useState<PersonalStudioEquipmentItem['category']>('studio');
  const [eqValue, setEqValue] = useState<number>(0);
  const [eqNote, setEqNote] = useState('');

  const totals = useMemo(() => computePersonalAssetsTotals(value), [value]);

  const handleAddRealEstate = () => {
    const cleanName = reName.trim();
    if (!cleanName) return;
    const item: PersonalRealEstateItem = {
      id: `re_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName.slice(0, 96),
      propertyType: reType,
      location: reLocation.trim().slice(0, 96) || 'Trung tâm thành phố',
      estimatedValueUsd: Math.max(0, reValue),
      ...(reIncome > 0 ? { monthlyIncomeUsd: reIncome } : {}),
    };
    onChange({
      ...value,
      realEstate: [...value.realEstate, item],
    });
    setReName('');
    setReLocation('');
    setReValue(0);
    setReIncome(0);
  };

  const handleAddVehicle = () => {
    const cleanName = carName.trim();
    if (!cleanName) return;
    const item: PersonalGarageVehicle = {
      id: `veh_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName.slice(0, 96),
      brand:
        carBrand.trim().slice(0, 48) || cleanName.split(/\s+/)[0] || 'Custom',
      vehicleType: carType,
      estimatedValueUsd: Math.max(0, carValue),
      ...(carColor.trim() ? { color: carColor.trim().slice(0, 40) } : {}),
    };
    onChange({
      ...value,
      garage: [...value.garage, item],
    });
    setCarName('');
    setCarBrand('');
    setCarValue(0);
    setCarColor('');
  };

  const handleAddEquipment = () => {
    const cleanName = eqName.trim();
    if (!cleanName) return;
    const item: PersonalStudioEquipmentItem = {
      id: `eq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName.slice(0, 96),
      category: eqCategory,
      estimatedValueUsd: Math.max(0, eqValue),
      ...(eqNote.trim() ? { note: eqNote.trim().slice(0, 220) } : {}),
    };
    onChange({
      ...value,
      equipmentCatalog: [...value.equipmentCatalog, item],
    });
    setEqName('');
    setEqValue(0);
    setEqNote('');
  };

  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.09] bg-[#0e1625]/75">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex min-h-[44px] w-full items-center justify-between gap-2 px-3 py-2 text-left transition-colors hover:bg-white/[0.04]"
      >
        <div className="flex min-w-0 items-center gap-2">
          <Wallet className="h-4 w-4 shrink-0 text-emerald-300" />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-100">
              Tài sản riêng &amp; Garage khởi đầu
            </div>
            <div className="truncate text-[11px] text-slate-400 tabular-nums">
              Ròng {formatUsdShort(totals.displayNetWorthUsd)} · Tiền mặt{' '}
              {formatUsdShort(totals.cashUsd)} · {value.realEstate.length} BĐS ·{' '}
              {value.garage.length} xe · {value.equipmentCatalog.length}{' '}
              studio/catalog
            </div>
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
        )}
      </button>

      {expanded && (
        <div className="space-y-3 border-t border-white/[0.07] p-3">
          {/* Sub-tabs */}
          <div className="grid grid-cols-2 gap-1 sm:grid-cols-4">
            {(
              [
                { id: 'overview', label: 'Tiền mặt · Ròng' },
                {
                  id: 'realestate',
                  label: `BĐS (${value.realEstate.length})`,
                },
                { id: 'garage', label: `Garage (${value.garage.length})` },
                {
                  id: 'equipment',
                  label: `Studio (${value.equipmentCatalog.length})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSubTab(tab.id)}
                className={`min-h-[32px] rounded-lg px-2 text-[11px] font-semibold transition-colors ${
                  activeSubTab === tab.id
                    ? 'bg-emerald-500/20 text-emerald-100 ring-1 ring-inset ring-emerald-400/40'
                    : 'bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Overview: Cash + Net Worth + Notes */}
          {activeSubTab === 'overview' && (
            <div className="space-y-2.5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-300">
                    Tiền mặt ban đầu (USD)
                  </label>
                  <CurrencyInput
                    value={value.cashUsd}
                    onChangeValue={(num) => onChange({ ...value, cashUsd: num })}
                    placeholder="VD: 150.000 hoặc 1.500.000,50"
                    className="min-h-[36px] w-full rounded-lg border border-white/[0.09] bg-[#0b1220] px-2.5 py-1.5 text-xs text-slate-100 tabular-nums focus:border-emerald-400/70 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-300">
                    Tổng tài sản ròng hiển thị (USD — để trống tự cộng)
                  </label>
                  <CurrencyInput
                    value={value.netWorthUsd ?? 0}
                    onChangeValue={(num) =>
                      onChange({
                        ...value,
                        netWorthUsd: num > 0 ? num : undefined,
                      })
                    }
                    placeholder={`Tự tính: ${formatUsdStandard(totals.computedTotalUsd)}`}
                    className="min-h-[36px] w-full rounded-lg border border-white/[0.09] bg-[#0b1220] px-2.5 py-1.5 text-xs text-slate-100 tabular-nums focus:border-emerald-400/70 focus:outline-none"
                  />
                </div>
              </div>
              <p className="text-[10.5px] text-slate-400">
                Định dạng chuẩn: dấu chấm <span className="font-semibold text-slate-200">&quot;.&quot;</span> phân tách hàng nghìn, dấu phẩy <span className="font-semibold text-slate-200">&quot;,&quot;</span> cho phần thập phân (VD: <span className="tabular-nums text-emerald-300">2.500.000</span> hoặc <span className="tabular-nums text-emerald-300">150.000,50</span>).
              </p>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-300">
                  Ghi chú tài sản / nguồn thu nhập (tùy chọn)
                </label>
                <textarea
                  rows={2}
                  value={value.assetNotes || ''}
                  onChange={(e) =>
                    onChange({
                      ...value,
                      assetNotes: e.target.value.slice(0, 600),
                    })
                  }
                  placeholder="VD: Sở hữu bản quyền master 100%, cổ phần phòng thu tại LA, quỹ đầu tư cá nhân..."
                  className="w-full rounded-lg border border-white/[0.09] bg-[#0b1220] px-2.5 py-1.5 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/70 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Real Estate */}
          {activeSubTab === 'realestate' && (
            <div className="space-y-2">
              {value.realEstate.length > 0 && (
                <div className="space-y-1.5">
                  {value.realEstate.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.04] px-2.5 py-2 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 font-semibold text-slate-100">
                          <Home className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                          <span className="truncate">{item.name}</span>
                        </div>
                        <div className="truncate text-[11px] text-slate-400 tabular-nums">
                          {item.location} · Định giá{' '}
                          {formatUsdStandard(item.estimatedValueUsd)}
                          {item.monthlyIncomeUsd
                            ? ` · Thuê ${formatUsdStandard(item.monthlyIncomeUsd)}/tháng`
                            : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            ...value,
                            realEstate: value.realEstate.filter(
                              (r) => r.id !== item.id,
                            ),
                          })
                        }
                        className="rounded-md p-1 text-slate-400 hover:bg-rose-500/20 hover:text-rose-200"
                        title="Xóa BĐS"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                <input
                  type="text"
                  value={reName}
                  onChange={(e) => setReName(e.target.value)}
                  placeholder="Tên BĐS (VD: Penthouse Beverly Hills)"
                  className="min-h-[34px] rounded-lg border border-white/[0.09] bg-[#0b1220] px-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/70 focus:outline-none"
                />
                <input
                  type="text"
                  value={reLocation}
                  onChange={(e) => setReLocation(e.target.value)}
                  placeholder="Khu vực / Địa chỉ"
                  className="min-h-[34px] rounded-lg border border-white/[0.09] bg-[#0b1220] px-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/70 focus:outline-none"
                />
                <select
                  value={reType}
                  onChange={(e) =>
                    setReType(
                      e.target.value as PersonalRealEstateItem['propertyType'],
                    )
                  }
                  className="min-h-[34px] rounded-lg border border-white/[0.09] bg-[#0b1220] px-2.5 text-xs text-slate-100 focus:border-emerald-400/70 focus:outline-none"
                >
                  <option value="penthouse">Penthouse</option>
                  <option value="villa">Biệt thự</option>
                  <option value="apartment">Căn hộ cao cấp</option>
                  <option value="studio_building">Tòa nhà Studio</option>
                  <option value="commercial">Mặt bằng thương mại</option>
                  <option value="land">Đất nền</option>
                  <option value="other">Khác</option>
                </select>
                <div className="grid grid-cols-2 gap-1.5">
                  <CurrencyInput
                    value={reValue}
                    onChangeValue={setReValue}
                    placeholder="Giá trị (VD: 2.850.000)"
                    className="min-h-[34px] rounded-lg border border-white/[0.09] bg-[#0b1220] px-2 text-xs text-slate-100 tabular-nums placeholder:text-slate-500 focus:border-emerald-400/70 focus:outline-none"
                  />
                  <CurrencyInput
                    value={reIncome}
                    onChangeValue={setReIncome}
                    placeholder="Thuê/tháng (USD)"
                    className="min-h-[34px] rounded-lg border border-white/[0.09] bg-[#0b1220] px-2 text-xs text-slate-100 tabular-nums placeholder:text-slate-500 focus:border-emerald-400/70 focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={handleAddRealEstate}
                disabled={!reName.trim()}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-emerald-500/20 px-3 text-[11px] font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-400/35 hover:bg-emerald-500/30 disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Thêm bất động sản</span>
              </button>
            </div>
          )}

          {/* Garage */}
          {activeSubTab === 'garage' && (
            <div className="space-y-2">
              {value.garage.length > 0 && (
                <div className="space-y-1.5">
                  {value.garage.map((car) => (
                    <div
                      key={car.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.04] px-2.5 py-2 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 font-semibold text-slate-100">
                          <Car className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                          <span className="truncate">{car.name}</span>
                        </div>
                        <div className="truncate text-[11px] text-slate-400 tabular-nums">
                          {getVehicleTypeLabel(car.vehicleType)} · {car.brand}
                          {car.color ? ` · ${car.color}` : ''} ·{' '}
                          {formatUsdStandard(car.estimatedValueUsd)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            ...value,
                            garage: value.garage.filter((v) => v.id !== car.id),
                          })
                        }
                        className="rounded-md p-1 text-slate-400 hover:bg-rose-500/20 hover:text-rose-200"
                        title="Xóa xe"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                <input
                  type="text"
                  value={carName}
                  onChange={(e) => setCarName(e.target.value)}
                  placeholder="Tên xe (VD: Porsche 911 GT3 RS)"
                  className="min-h-[34px] rounded-lg border border-white/[0.09] bg-[#0b1220] px-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
                />
                <input
                  type="text"
                  value={carBrand}
                  onChange={(e) => setCarBrand(e.target.value)}
                  placeholder="Hãng xe (Porsche, Maybach...)"
                  className="min-h-[34px] rounded-lg border border-white/[0.09] bg-[#0b1220] px-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
                />
                <select
                  value={carType}
                  onChange={(e) =>
                    setCarType(
                      e.target.value as PersonalGarageVehicle['vehicleType'],
                    )
                  }
                  className="min-h-[34px] rounded-lg border border-white/[0.09] bg-[#0b1220] px-2.5 text-xs text-slate-100 focus:border-amber-400/70 focus:outline-none"
                >
                  {VEHICLE_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-1.5">
                  <CurrencyInput
                    value={carValue}
                    onChangeValue={setCarValue}
                    placeholder="Giá (VD: 315.000)"
                    className="min-h-[34px] rounded-lg border border-white/[0.09] bg-[#0b1220] px-2 text-xs text-slate-100 tabular-nums placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={carColor}
                    onChange={(e) => setCarColor(e.target.value)}
                    placeholder="Màu sắc"
                    className="min-h-[34px] rounded-lg border border-white/[0.09] bg-[#0b1220] px-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={handleAddVehicle}
                disabled={!carName.trim()}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-amber-500/20 px-3 text-[11px] font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/35 hover:bg-amber-500/30 disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Thêm xe vào Garage</span>
              </button>
            </div>
          )}

          {/* Studio / Equipment / Catalog */}
          {activeSubTab === 'equipment' && (
            <div className="space-y-2">
              {value.equipmentCatalog.length > 0 && (
                <div className="space-y-1.5">
                  {value.equipmentCatalog.map((eq) => (
                    <div
                      key={eq.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.04] px-2.5 py-2 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 font-semibold text-slate-100">
                          <Disc3 className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                          <span className="truncate">{eq.name}</span>
                        </div>
                        <div className="truncate text-[11px] text-slate-400 tabular-nums">
                          {eq.category} · {formatUsdStandard(eq.estimatedValueUsd)}
                          {eq.note ? ` · ${eq.note}` : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            ...value,
                            equipmentCatalog: value.equipmentCatalog.filter(
                              (e) => e.id !== eq.id,
                            ),
                          })
                        }
                        className="rounded-md p-1 text-slate-400 hover:bg-rose-500/20 hover:text-rose-200"
                        title="Xóa mục"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                <input
                  type="text"
                  value={eqName}
                  onChange={(e) => setEqName(e.target.value)}
                  placeholder="VD: Private Analog Studio / Master Catalog"
                  className="min-h-[34px] rounded-lg border border-white/[0.09] bg-[#0b1220] px-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/70 focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-1.5">
                  <select
                    value={eqCategory}
                    onChange={(e) =>
                      setEqCategory(
                        e.target
                          .value as PersonalStudioEquipmentItem['category'],
                      )
                    }
                    className="min-h-[34px] rounded-lg border border-white/[0.09] bg-[#0b1220] px-2 text-xs text-slate-100 focus:border-sky-400/70 focus:outline-none"
                  >
                    <option value="studio">Studio</option>
                    <option value="equipment">Thiết bị</option>
                    <option value="catalog">Catalog nhạc</option>
                    <option value="instrument">Nhạc cụ</option>
                    <option value="rights">Bản quyền</option>
                    <option value="other">Khác</option>
                  </select>
                  <CurrencyInput
                    value={eqValue}
                    onChangeValue={setEqValue}
                    placeholder="Giá trị (USD)"
                    className="min-h-[34px] rounded-lg border border-white/[0.09] bg-[#0b1220] px-2 text-xs text-slate-100 tabular-nums placeholder:text-slate-500 focus:border-sky-400/70 focus:outline-none"
                  />
                </div>
                <input
                  type="text"
                  value={eqNote}
                  onChange={(e) => setEqNote(e.target.value)}
                  placeholder="Mô tả ngắn (tùy chọn)"
                  className="sm:col-span-2 min-h-[34px] rounded-lg border border-white/[0.09] bg-[#0b1220] px-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/70 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handleAddEquipment}
                disabled={!eqName.trim()}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-sky-500/20 px-3 text-[11px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/35 hover:bg-sky-500/30 disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Thêm Studio / Thiết bị / Catalog</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
});

CharacterPersonalAssetsEditor.displayName = 'CharacterPersonalAssetsEditor';
