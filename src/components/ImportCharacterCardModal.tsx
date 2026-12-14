import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Code2,
  Coins,
  FolderOpen,
  Globe2,
  Link2,
  Loader2,
  Play,
  Sparkles,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import type { SillyTavernCardRoleMode } from '../types/ark';
import {
  buildGreetingPreviewText,
  detectInteractiveCardHtmlMarkup,
  parseSillyTavernCharacterCardFromUrl,
  type ParsedSillyTavernCharacterCard,
} from '../utils/sillyTavernCard';

export interface CharacterCardImportConfirmPayload {
  roleMode: SillyTavernCardRoleMode;
  userName: string;
  userGenderAge: string;
  userBackground: string;
  greetingIndex: number;
  startingFundsAmount?: number;
  startingFundsUnit?: string;
}

const STARTING_FUNDS_PRESETS = [2000, 50000, 200000, 1000000] as const;

function parseStartingFundsDigits(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  let cleaned = trimmed.replace(/\s+/g, '');
  if (/^\d{1,3}(?:\.\d{3})+$/.test(cleaned)) {
    cleaned = cleaned.replace(/\./g, '');
  } else if (/^\d{1,3}(?:,\d{3})+$/.test(cleaned)) {
    cleaned = cleaned.replace(/,/g, '');
  } else {
    cleaned = cleaned.replace(/[.,]/g, '');
  }
  if (!/^\d+$/.test(cleaned)) return undefined;
  const num = Number(cleaned);
  return Number.isFinite(num) && num > 0 ? num : undefined;
}

interface ImportCharacterCardModalProps {
  open?: boolean;
  card: ParsedSillyTavernCharacterCard | null;
  onPickFile?: () => void;
  onCardLoaded?: (card: ParsedSillyTavernCharacterCard) => void;
  onCancel: () => void;
  onConfirm: (payload: CharacterCardImportConfirmPayload) => void;
}

export const ImportCharacterCardModal: React.FC<ImportCharacterCardModalProps> = ({
  open = true,
  card,
  onPickFile,
  onCardLoaded,
  onCancel,
  onConfirm,
}) => {
  const [roleMode, setRoleMode] = useState<SillyTavernCardRoleMode>('world');
  const [userName, setUserName] = useState('');
  const [userGenderAge, setUserGenderAge] = useState('');
  const [userBackground, setUserBackground] = useState('');
  const [greetingIndex, setGreetingIndex] = useState(0);
  const [startingFundsInput, setStartingFundsInput] = useState('');
  const [startingFundsUnit, setStartingFundsUnit] = useState('NDT');

  const [cardUrlInput, setCardUrlInput] = useState('');
  const [isLoadingUrl, setIsLoadingUrl] = useState(false);
  const [urlError, setUrlError] = useState<string | null>(null);

  useEffect(() => {
    setStartingFundsInput('');
    setStartingFundsUnit('NDT');
  }, [card?.name, card?.firstMes]);

  const detectedCardDefaultFunds = useMemo(() => {
    const initVars = card?.initialVariables;
    if (!initVars || typeof initVars !== 'object') return '';
    const mcRoot =
      (initVars.stat_data &&
      typeof initVars.stat_data === 'object' &&
      !Array.isArray(initVars.stat_data)
        ? (initVars.stat_data as Record<string, unknown>)['Nhân vật chính']
        : undefined) ?? initVars['Nhân vật chính'];
    if (mcRoot && typeof mcRoot === 'object' && !Array.isArray(mcRoot)) {
      const von = (mcRoot as Record<string, unknown>)['Vốn'];
      if (typeof von === 'number' && Number.isFinite(von)) {
        return von.toLocaleString('vi-VN');
      }
      if (typeof von === 'string' && von.trim()) {
        return von.trim();
      }
    }
    const queue: Array<Record<string, unknown>> = [initVars];
    const visited = new Set<unknown>();
    while (queue.length > 0) {
      const cur = queue.shift()!;
      if (visited.has(cur)) continue;
      visited.add(cur);
      for (const [k, v] of Object.entries(cur)) {
        if (/^(?:vốn|tiền(?:\s*mặt)?|số\s*dư|balance|funds|cash)$/iu.test(k.trim())) {
          if (typeof v === 'number' && Number.isFinite(v)) {
            return v.toLocaleString('vi-VN');
          }
          if (typeof v === 'string' && v.trim() && v.trim().length < 40) {
            return v.trim();
          }
        }
        if (v && typeof v === 'object' && !Array.isArray(v)) {
          queue.push(v as Record<string, unknown>);
        }
      }
    }
    return '';
  }, [card]);

  const greetingOptions = useMemo(() => {
    if (!card) return [];
    const items: Array<{ index: number; label: string; preview: string; raw: string }> = [
      {
        index: 0,
        label: 'Lời mở đầu gốc (#0)',
        preview: buildGreetingPreviewText(card.firstMes, 150, card.regexRules),
        raw: card.firstMes,
      },
    ];
    card.alternateGreetings.forEach((greeting, idx) => {
      items.push({
        index: idx + 1,
        label: `Greeting #${idx + 1}`,
        preview: buildGreetingPreviewText(greeting, 150, card.regexRules),
        raw: greeting,
      });
    });
    return items;
  }, [card]);

  if (!open && !card) return null;

  const safeGreetingIndex =
    greetingIndex >= 0 && greetingIndex < greetingOptions.length
      ? greetingIndex
      : 0;

  const selectedGreetingRaw = greetingOptions[safeGreetingIndex]?.raw || '';
  const hasInteractiveCreator = Boolean(
    card &&
      (card.hasInteractiveHtml ||
        detectInteractiveCardHtmlMarkup(selectedGreetingRaw)),
  );

  const handleFetchCardFromUrl = async () => {
    const trimmed = cardUrlInput.trim();
    if (!trimmed) {
      setUrlError('Vui lòng dán đường dẫn URL ảnh Card (.png) hoặc file .json.');
      return;
    }
    setUrlError(null);
    setIsLoadingUrl(true);
    try {
      const parsed = await parseSillyTavernCharacterCardFromUrl(trimmed);
      setGreetingIndex(0);
      onCardLoaded?.(parsed);
    } catch (err) {
      setUrlError(
        err instanceof Error
          ? err.message
          : 'Không tải hoặc giải mã được Card từ đường dẫn này.',
      );
    } finally {
      setIsLoadingUrl(false);
    }
  };

  const parsedStartingFunds = parseStartingFundsDigits(startingFundsInput);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!card) return;
    onConfirm({
      roleMode,
      userName: hasInteractiveCreator ? '' : userName.trim(),
      userGenderAge: hasInteractiveCreator ? '' : userGenderAge.trim(),
      userBackground: hasInteractiveCreator ? '' : userBackground.trim(),
      greetingIndex: safeGreetingIndex,
      ...(parsedStartingFunds
        ? {
            startingFundsAmount: parsedStartingFunds,
            startingFundsUnit: startingFundsUnit.trim() || 'NDT',
          }
        : {}),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-st-card-title"
    >
      <form
        onSubmit={handleSubmit}
        className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl border border-slate-700/80 bg-[#0d1524] text-slate-100 shadow-2xl sm:rounded-2xl"
      >
        {/* Header */}
        <div className="flex items-start gap-3.5 border-b border-slate-800 bg-[#111c30] px-4 py-3.5">
          {card?.avatarDataUrl ? (
            <img
              src={card.avatarDataUrl}
              alt={card.name}
              className="h-16 w-16 shrink-0 rounded-xl border border-amber-400/35 object-cover shadow-md"
            />
          ) : (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/10 text-sky-300">
              <Sparkles className="h-7 w-7" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="inline-block rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  {card
                    ? `SillyTavern Card ${card.specVersion}`
                    : 'Import SillyTavern Card'}
                </span>
                <h2
                  id="import-st-card-title"
                  className="mt-1 truncate text-base font-bold text-white"
                >
                  {card ? card.name : 'Chọn tệp .png/.json hoặc dán URL ảnh Card'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onCancel}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-700/70 bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white"
                aria-label="Đóng"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {card && (
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-emerald-300">
                  <BookOpen className="h-3 w-3" />
                  {card.lorebookEntries.length} mục Lorebook
                </span>
                <span className="inline-flex items-center gap-1 rounded-md border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-sky-300">
                  <Code2 className="h-3 w-3" />
                  {card.regexRules.length} Regex
                </span>
                {card.embeddedScripts.length > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-amber-300">
                    <Code2 className="h-3 w-3" />
                    {card.embeddedScripts.length} Script
                  </span>
                )}
                {card.alternateGreetings.length > 0 && (
                  <span className="inline-flex items-center rounded-md border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 text-violet-300">
                    +{card.alternateGreetings.length} Greeting phụ
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-3.5">
          {/* Source Input: Pick File or Paste PNG URL */}
          <section className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-900/55 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-300">
                <Link2 className="h-3.5 w-3.5" />
                {card ? 'Đổi nguồn Card khác' : 'Nguồn Character Card (.png / .json)'}
              </span>
              {onPickFile && (
                <button
                  type="button"
                  onClick={onPickFile}
                  className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 px-2.5 text-[11px] font-semibold text-amber-200 transition hover:bg-amber-500/25"
                >
                  <FolderOpen className="h-3.5 w-3.5 text-amber-300" />
                  Chọn tệp từ máy (.png / .json)
                </button>
              )}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="url"
                value={cardUrlInput}
                onChange={(e) => {
                  setCardUrlInput(e.target.value);
                  if (urlError) setUrlError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    void handleFetchCardFromUrl();
                  }
                }}
                placeholder="Dán URL ảnh Card (.png) hoặc link .json..."
                className="min-w-0 flex-1 rounded-lg border border-slate-700/80 bg-[#0b1220] px-2.5 py-2 text-xs text-white placeholder:text-slate-500 focus:border-sky-400/70 focus:outline-none"
              />
              <button
                type="button"
                disabled={isLoadingUrl}
                onClick={() => void handleFetchCardFromUrl()}
                className="inline-flex min-h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-sky-500/20 px-3.5 text-xs font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/40 transition hover:bg-sky-500/30 disabled:opacity-60"
              >
                {isLoadingUrl ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Đang tải...</span>
                  </>
                ) : (
                  <span>Tải từ URL</span>
                )}
              </button>
            </div>

            {urlError && (
              <div className="flex items-start gap-2 rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-2 text-[11px] leading-snug text-rose-200">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                <span>{urlError}</span>
              </div>
            )}
          </section>

          {card && (
            <>
              {/* Section A: Card Role Mode */}
              <section className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/55 p-3">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  A. Vai trò của Card
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setRoleMode('world')}
                    className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition ${
                      roleMode === 'world'
                        ? 'border-amber-400/70 bg-amber-500/15 text-amber-100'
                        : 'border-slate-700/70 bg-slate-900/70 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-1.5 text-xs font-semibold">
                      <span className="inline-flex items-center gap-1.5">
                        <Globe2 className="h-3.5 w-3.5 text-amber-300" />
                        Thế Giới / Hệ Thống / Đa NPC
                      </span>
                      {roleMode === 'world' && (
                        <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] text-amber-200">
                          Mặc định
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-slate-300/90">
                      World & Simulator Card: dùng mô tả làm luật thế giới & dàn NPC, khóa cứng không biến &ldquo;{card.name}&rdquo; thành bạn đồng hành.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRoleMode('character')}
                    className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition ${
                      roleMode === 'character'
                        ? 'border-sky-400/70 bg-sky-500/15 text-sky-100'
                        : 'border-slate-700/70 bg-slate-900/70 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-semibold">
                      <User className="h-3.5 w-3.5 text-sky-300" />
                      Nhân Vật Trung Tâm
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-slate-300/90">
                      Single Character Card: giữ đúng &ldquo;{card.name}&rdquo; làm nhân vật trung tâm trong kịch bản gốc.
                    </p>
                  </button>
                </div>
              </section>

              {/* Section B: Skip Ark Lite Player Creator if Card already embeds an Interactive HTML Creator */}
              {hasInteractiveCreator ? (
                <section className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs text-emerald-100">
                  <div className="flex items-center gap-1.5 font-bold text-emerald-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    Card đã tích hợp Trình khởi tạo nhân vật HTML tương tác
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-emerald-200/90">
                    Đã tự động ẩn khung nhập Tên / Giới tính / Tuổi của hệ thống để bạn tạo nhân vật và chọn tài nguyên trực tiếp bên trong giao diện của Card.
                  </p>
                </section>
              ) : (
                <section className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-900/55 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                      <UserPlus className="h-3.5 w-3.5" />
                      B. Tạo Nhân Vật Của Bạn ({'{{user}}'})
                    </span>
                    <span className="text-[10px] text-slate-400">Không bắt buộc</span>
                  </div>
                  <p className="text-[11px] leading-snug text-slate-400">
                    Điền nhanh thông tin nhân vật chính để thế vào <code className="text-slate-300">{'{{user}}'}</code>, hoặc để trống nếu muốn tự nhập trong lượt đầu.
                  </p>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block text-[11px] font-medium text-slate-300">
                        Tên nhân vật chính
                      </span>
                      <input
                        type="text"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        placeholder="Để trống nếu muốn giữ {{user}}..."
                        className="w-full rounded-lg border border-slate-700/80 bg-[#0b1220] px-2.5 py-2 text-xs text-white placeholder:text-slate-500 focus:border-emerald-400/70 focus:outline-none"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-[11px] font-medium text-slate-300">
                        Giới tính / Tuổi
                      </span>
                      <input
                        type="text"
                        value={userGenderAge}
                        onChange={(e) => setUserGenderAge(e.target.value)}
                        placeholder="VD: Nam, 19 tuổi / Nữ, 22..."
                        className="w-full rounded-lg border border-slate-700/80 bg-[#0b1220] px-2.5 py-2 text-xs text-white placeholder:text-slate-500 focus:border-emerald-400/70 focus:outline-none"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="mb-1 block text-[11px] font-medium text-slate-300">
                      Thiết lập / Xuất thân / Thiên phú khởi đầu
                    </span>
                    <textarea
                      rows={2}
                      value={userBackground}
                      onChange={(e) => setUserBackground(e.target.value)}
                      placeholder="Xuất thân, tính cách, ngoại hình, nghề nghiệp hoặc thiên phú khởi đầu..."
                      className="w-full resize-none rounded-lg border border-slate-700/80 bg-[#0b1220] px-2.5 py-2 text-xs text-white placeholder:text-slate-500 focus:border-emerald-400/70 focus:outline-none"
                    />
                  </label>
                </section>
              )}

              {/* Optional Starting Funds / Capital Override */}
              <section className="space-y-2.5 rounded-xl border border-amber-500/25 bg-amber-500/[0.05] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                    <Coins className="h-3.5 w-3.5" />
                    Tiền / Vốn khởi điểm
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {detectedCardDefaultFunds
                      ? `Mặc định của Card: ${detectedCardDefaultFunds}`
                      : 'Tùy chọn · Ghi đè mức mặc định của Card'}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_110px]">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={startingFundsInput}
                    onChange={(e) => setStartingFundsInput(e.target.value)}
                    placeholder="VD: 50.000 (để trống = giữ nguyên mặc định Card)"
                    className="w-full rounded-lg border border-slate-700/80 bg-[#0b1220] px-2.5 py-2 text-xs text-white placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none tabular-nums"
                  />
                  <input
                    type="text"
                    value={startingFundsUnit}
                    onChange={(e) => setStartingFundsUnit(e.target.value)}
                    placeholder="NDT"
                    aria-label="Đơn vị tiền tệ"
                    className="w-full rounded-lg border border-slate-700/80 bg-[#0b1220] px-2.5 py-2 text-xs font-medium text-amber-200 placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {STARTING_FUNDS_PRESETS.map((preset) => {
                    const isActive = parsedStartingFunds === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() =>
                          setStartingFundsInput(
                            isActive ? '' : preset.toLocaleString('vi-VN'),
                          )
                        }
                        className={`rounded-md border px-2 py-1 text-[11px] font-semibold tabular-nums transition ${
                          isActive
                            ? 'border-amber-400/80 bg-amber-500/25 text-amber-100'
                            : 'border-slate-700/80 bg-[#0b1220] text-slate-300 hover:border-amber-400/45 hover:text-amber-200'
                        }`}
                      >
                        {preset.toLocaleString('vi-VN')} {startingFundsUnit.trim() || 'NDT'}
                      </button>
                    );
                  })}
                  {startingFundsInput.trim() && (
                    <button
                      type="button"
                      onClick={() => setStartingFundsInput('')}
                      className="rounded-md border border-slate-700/70 bg-slate-900/70 px-2 py-1 text-[11px] text-slate-400 hover:text-slate-200"
                    >
                      Mặc định Card
                    </button>
                  )}
                </div>
              </section>

              {/* Section C: Greeting Selector */}
              <section className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/55 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-violet-300">
                    {hasInteractiveCreator ? 'B' : 'C'}. Chọn Lời Mở Đầu (Greeting)
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {greetingOptions.length} lựa chọn
                  </span>
                </div>

                <div className="max-h-44 space-y-1.5 overflow-y-auto pr-0.5">
                  {greetingOptions.map((opt) => {
                    const isSelected = safeGreetingIndex === opt.index;
                    return (
                      <button
                        key={opt.index}
                        type="button"
                        onClick={() => setGreetingIndex(opt.index)}
                        className={`w-full rounded-lg border px-3 py-2 text-left transition ${
                          isSelected
                            ? 'border-violet-400/75 bg-violet-500/15 text-white'
                            : 'border-slate-700/70 bg-[#0b1220] text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                          <span>{opt.label}</span>
                          {isSelected && (
                            <span className="rounded bg-violet-400/20 px-1.5 py-0.5 text-[10px] text-violet-200">
                              Đang chọn
                            </span>
                          )}
                        </div>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-400">
                          {opt.preview}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>
            </>
          )}
        </div>

        {/* Footer CTA */}
        <div className="flex items-center justify-end gap-2.5 border-t border-slate-800 bg-[#111c30] px-4 py-3">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[40px] rounded-xl border border-slate-700 bg-slate-800/80 px-4 text-xs font-semibold text-slate-200 hover:bg-slate-700"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={!card}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-amber-500 px-4 text-xs font-bold text-slate-950 shadow-md transition hover:bg-amber-400 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            {hasInteractiveCreator
              ? 'Vào Trình Khởi Tạo Card Ngay'
              : 'Tạo Slot & Bắt đầu'}
          </button>
        </div>
      </form>
    </div>
  );
};
