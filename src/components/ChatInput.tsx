import {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  ChevronDown,
  Cpu,
  Image as ImageIcon,
  ImagePlus,
  Lightbulb,
  Loader2,
  Send,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import {
  MAX_PENDING_CHAT_IMAGES,
  type PendingImage,
} from '../types/ark';
import {
  CHAT_IMAGE_MAX_DIMENSION_OPTIONS,
  CHAT_IMAGE_MAX_INPUT_MB_OPTIONS,
  CHAT_IMAGE_QUALITY_OPTIONS,
  formatBytesCompact,
} from '../utils/chatImageUpload';
import type {
  TurnSuggestionCategory,
  TurnSuggestionItem,
} from '../utils/api';
import {
  clearComposerDraft,
  loadComposerDraft,
  loadComposerDraftFromIndexedDb,
  saveComposerDraft,
} from '../utils/storage';

const SUGGESTION_CATEGORY_STYLES: Readonly<
  Record<TurnSuggestionCategory, string>
> = Object.freeze({
  continue: 'bg-sky-500/14 text-sky-200 ring-sky-400/28',
  tease: 'bg-sky-500/14 text-sky-200 ring-sky-400/28',
  probe: 'bg-violet-500/14 text-violet-200 ring-violet-400/28',
  move: 'bg-emerald-500/14 text-emerald-200 ring-emerald-400/28',
  bold: 'bg-rose-500/14 text-rose-200 ring-rose-400/28',
  rest: 'bg-emerald-500/14 text-emerald-200 ring-emerald-400/28',
});

export interface ChatInputHandle {
  setText: (text: string, opts?: { focus?: boolean }) => void;
  appendText: (
    text: string,
    separator?: string,
    opts?: { focus?: boolean },
  ) => void;
  focus: () => void;
}

export interface ChatInputProps {
  draftScopeKey: string;
  storyPanelSurfaceClass: string;
  turnsLength: number;
  safePage: number;
  suggestionsOpen: boolean;
  onToggleSuggestions: () => void;
  isGeneratingSuggestions: boolean;
  activeSuggestionsCount: number;
  displayedSuggestions: TurnSuggestionItem[];
  aiSuggestionMode: 'append' | 'replace';
  onToggleSuggestionMode: () => void;
  onCancelAiSuggestions?: () => void;
  onTriggerAiSuggestions: () => void;
  aiSuggestionError: string | null;
  hasProxyConfigured: boolean;
  suggestionsModelLabel: string;
  suggestionsModelIsCustom: boolean;
  suggestionsModelTitle: string;
  onNavigateConfig: () => void;
  pendingImages: PendingImage[];
  isPreparingChatImages: boolean;
  chatImageMaxInputMb: number;
  chatImageMaxDimension: number;
  chatImageQuality: number;
  chatImageAutoClearAfterReply: boolean;
  imageCaption: string;
  onImageCaptionChange: (val: string) => void;
  onPickImage: () => void;
  onOpenImagePicker: () => void;
  onRemovePendingImage: (idx: number) => void;
  onClearPendingImages: () => void;
  onUpdateChatImageConfig?: (patch: {
    chatImageMaxInputMb?: number;
    chatImageMaxDimension?: number;
    chatImageQuality?: number;
    chatImageAutoClearAfterReply?: boolean;
  }) => void;
  onOpenLightbox: (src: string, label: string) => void;
  isGenerating: boolean;
  genPhase: 'idle' | 'connecting' | 'receiving';
  onInputTypingPrewarm?: () => void;
  onSend: (trimmedText: string, captionText?: string) => void;
}

const ChatInputInner = forwardRef<ChatInputHandle, ChatInputProps>(
  function ChatInputInner(
    {
      draftScopeKey,
      storyPanelSurfaceClass,
      turnsLength,
      safePage,
      suggestionsOpen,
      onToggleSuggestions,
      isGeneratingSuggestions,
      activeSuggestionsCount,
      displayedSuggestions,
      aiSuggestionMode,
      onToggleSuggestionMode,
      onCancelAiSuggestions,
      onTriggerAiSuggestions,
      aiSuggestionError,
      hasProxyConfigured,
      suggestionsModelLabel,
      suggestionsModelIsCustom,
      suggestionsModelTitle,
      onNavigateConfig,
      pendingImages,
      isPreparingChatImages,
      chatImageMaxInputMb,
      chatImageMaxDimension,
      chatImageQuality,
      chatImageAutoClearAfterReply,
      imageCaption,
      onImageCaptionChange,
      onPickImage,
      onOpenImagePicker,
      onRemovePendingImage,
      onClearPendingImages,
      onUpdateChatImageConfig,
      onOpenLightbox,
      isGenerating,
      genPhase,
      onInputTypingPrewarm,
      onSend,
    },
    ref,
  ) {
    // Pure Uncontrolled Composer Refs: typing & holding Backspace trigger ZERO React re-renders
    // Lazy-init draft ref so loadComposerDraft() (localStorage JSON.parse) runs strictly ONCE on mount
    const initialDraftRef = useRef<string | null>(null);
    if (initialDraftRef.current === null) {
      initialDraftRef.current = loadComposerDraft(draftScopeKey);
    }
    const inputTextRef = useRef<string>(initialDraftRef.current);
    const lastSavedDraftRef = useRef<string>(initialDraftRef.current);
    const localCaptionRef = useRef<string>(imageCaption);
    const draftScopeRef = useRef<string>(draftScopeKey);
    const draftSaveTimerRef = useRef<number | null>(null);
    const typingPrewarmTimerRef = useRef<number | null>(null);
    const userTypedDraftRef = useRef<boolean>(initialDraftRef.current.length > 0);
    const prewarmedThisDraftRef = useRef<boolean>(false);
    const textareaRef = useRef<HTMLTextAreaElement | null>(null);
    const captionInputRef = useRef<HTMLInputElement | null>(null);

    const [selectedSuggestionId, setSelectedSuggestionId] = useState<string | null>(
      null,
    );
    const [showChatImageOptions, setShowChatImageOptions] = useState(false);

    const cancelDraftSaveTimer = useCallback(() => {
      if (draftSaveTimerRef.current !== null) {
        window.clearTimeout(draftSaveTimerRef.current);
        draftSaveTimerRef.current = null;
      }
    }, []);

    const cancelTypingPrewarmTimer = useCallback(() => {
      if (typingPrewarmTimerRef.current !== null) {
        window.clearTimeout(typingPrewarmTimerRef.current);
        typingPrewarmTimerRef.current = null;
      }
    }, []);

    const saveDraftIfChanged = useCallback((scopeKey: string, text: string) => {
      if (text === lastSavedDraftRef.current) return;
      lastSavedDraftRef.current = text;
      saveComposerDraft(scopeKey, text);
    }, []);

    const scheduleDraftSave = useCallback(
      (scopeKey: string, text: string) => {
        cancelDraftSaveTimer();
        if (text === lastSavedDraftRef.current) return;
        draftSaveTimerRef.current = window.setTimeout(() => {
          draftSaveTimerRef.current = null;
          saveDraftIfChanged(scopeKey, text);
        }, 1800);
      },
      [cancelDraftSaveTimer, saveDraftIfChanged],
    );

    const syncTextareaDomValue = useCallback((nextVal: string) => {
      inputTextRef.current = nextVal;
      const el = textareaRef.current;
      if (el && el.value !== nextVal) {
        el.value = nextVal;
      }
    }, []);

    // Sync external imageCaption updates directly to the uncontrolled DOM input
    useEffect(() => {
      localCaptionRef.current = imageCaption;
      const el = captionInputRef.current;
      if (el && el.value !== imageCaption) {
        el.value = imageCaption;
      }
    }, [imageCaption]);

    // Sync draft when switching between main story and companion stories, or hydrate from IndexedDB fallback
    useEffect(() => {
      const prevScope = draftScopeRef.current;
      if (prevScope !== draftScopeKey) {
        cancelDraftSaveTimer();
        cancelTypingPrewarmTimer();
        const prevVal = textareaRef.current
          ? textareaRef.current.value
          : inputTextRef.current;
        saveDraftIfChanged(prevScope, prevVal);
        draftScopeRef.current = draftScopeKey;
        const loaded = loadComposerDraft(draftScopeKey);
        lastSavedDraftRef.current = loaded;
        userTypedDraftRef.current = loaded.length > 0;
        prewarmedThisDraftRef.current = false;
        syncTextareaDomValue(loaded);
        setSelectedSuggestionId(null);
      }
      if (!inputTextRef.current) {
        let cancelled = false;
        void loadComposerDraftFromIndexedDb(draftScopeKey)
          .then((idbDraft) => {
            const liveVal = textareaRef.current
              ? textareaRef.current.value
              : inputTextRef.current;
            if (
              cancelled ||
              !idbDraft ||
              idbDraft.length > 4000 ||
              userTypedDraftRef.current ||
              liveVal
            ) {
              return;
            }
            lastSavedDraftRef.current = idbDraft;
            syncTextareaDomValue(idbDraft);
          })
          .catch(() => {
            // ignore IDB draft read failure
          });
        return () => {
          cancelled = true;
        };
      }
    }, [
      cancelDraftSaveTimer,
      cancelTypingPrewarmTimer,
      draftScopeKey,
      saveDraftIfChanged,
      syncTextareaDomValue,
    ]);

    // Flush unsaved draft only when leaving page/tab or unmounting (skip noisy window blur writes)
    useEffect(() => {
      const flushDraftNow = () => {
        cancelDraftSaveTimer();
        cancelTypingPrewarmTimer();
        const liveVal = textareaRef.current
          ? textareaRef.current.value
          : inputTextRef.current;
        inputTextRef.current = liveVal;
        saveDraftIfChanged(draftScopeRef.current, liveVal);
      };
      const handleVisibility = () => {
        if (document.visibilityState === 'hidden') flushDraftNow();
      };
      window.addEventListener('pagehide', flushDraftNow);
      document.addEventListener('visibilitychange', handleVisibility);
      return () => {
        window.removeEventListener('pagehide', flushDraftNow);
        document.removeEventListener('visibilitychange', handleVisibility);
        flushDraftNow();
      };
    }, [cancelDraftSaveTimer, cancelTypingPrewarmTimer, saveDraftIfChanged]);

    const focusTextareaEnd = useCallback((len?: number) => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      const caretPos = typeof len === 'number' ? len : el.value.length;
      try {
        el.setSelectionRange(caretPos, caretPos);
      } catch {
        // Ignore selection errors on unsupported mobile WebViews
      }
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        setText(text: string, opts?: { focus?: boolean }) {
          syncTextareaDomValue(text);
          userTypedDraftRef.current = text.length > 0;
          scheduleDraftSave(draftScopeRef.current, text);
          if (!text) {
            setSelectedSuggestionId(null);
          }
          if (opts?.focus) {
            focusTextareaEnd(text.length);
          }
        },
        appendText(
          text: string,
          separator = '\n',
          opts?: { focus?: boolean },
        ) {
          const rawCur = textareaRef.current
            ? textareaRef.current.value
            : inputTextRef.current;
          const cur = rawCur.trim();
          const nextVal = cur ? `${cur}${separator}${text}` : text;
          syncTextareaDomValue(nextVal);
          userTypedDraftRef.current = nextVal.length > 0;
          scheduleDraftSave(draftScopeRef.current, nextVal);
          if (opts?.focus) {
            focusTextareaEnd(nextVal.length);
          }
        },
        focus() {
          focusTextareaEnd();
        },
      }),
      [focusTextareaEnd, scheduleDraftSave, syncTextareaDomValue],
    );

    const handleSelectSuggestionCard = useCallback(
      (id: string, text: string) => {
        syncTextareaDomValue(text);
        userTypedDraftRef.current = text.length > 0;
        setSelectedSuggestionId(id);
        scheduleDraftSave(draftScopeRef.current, text);
        focusTextareaEnd(text.length);
      },
      [focusTextareaEnd, scheduleDraftSave, syncTextareaDomValue],
    );

    const handleSubmit = useCallback(() => {
      if (isGenerating || isPreparingChatImages) return;
      const rawText = textareaRef.current
        ? textareaRef.current.value
        : inputTextRef.current;
      const rawCaption = captionInputRef.current
        ? captionInputRef.current.value
        : localCaptionRef.current;
      const trimmed = rawText.trim();
      const caption = rawCaption.trim();
      if (!trimmed && pendingImages.length === 0) {
        onSend('', caption);
        return;
      }
      cancelDraftSaveTimer();
      cancelTypingPrewarmTimer();
      onSend(trimmed, caption);
      clearComposerDraft(draftScopeRef.current);
      lastSavedDraftRef.current = '';
      userTypedDraftRef.current = false;
      prewarmedThisDraftRef.current = false;
      syncTextareaDomValue('');
      setSelectedSuggestionId(null);
      if (captionInputRef.current) {
        captionInputRef.current.value = '';
      }
      localCaptionRef.current = '';
    }, [
      cancelDraftSaveTimer,
      cancelTypingPrewarmTimer,
      isGenerating,
      isPreparingChatImages,
      onSend,
      pendingImages.length,
      syncTextareaDomValue,
    ]);

    return (
      <div
        className={`${storyPanelSurfaceClass} [backdrop-filter:none] [-webkit-backdrop-filter:none] [transform:translateZ(0)] [contain:layout_style] space-y-3 rounded-[22px] p-3.5 sm:p-4.5`}
      >
        {/* Composer Header Row */}
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <label
              htmlFor="newTurnInput"
              className="text-[13px] font-semibold tracking-tight text-slate-100"
            >
              Lượt gọi mới
            </label>
            {turnsLength > 0 && (
              <span className="truncate text-[11px] font-medium text-slate-400 tabular-nums">
                · Trang {safePage + 1}
              </span>
            )}
          </div>

          <button
            type="button"
            aria-expanded={suggestionsOpen}
            onClick={onToggleSuggestions}
            className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold ring-1 ring-inset transition-colors active:scale-[0.98] whitespace-nowrap ${
              suggestionsOpen
                ? 'bg-sky-500/18 text-sky-100 ring-sky-400/40 shadow-[0_4px_14px_-6px_rgba(56,189,248,0.45)]'
                : 'bg-white/[0.055] text-slate-200 ring-white/[0.09] hover:bg-white/[0.10] hover:text-white'
            }`}
          >
            {isGeneratingSuggestions ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-300" />
            ) : (
              <Lightbulb className="h-3.5 w-3.5 text-amber-300" />
            )}
            <span>Gợi ý</span>
            {activeSuggestionsCount > 0 && (
              <span className="text-[11px] font-medium text-sky-200/90 tabular-nums">
                ({activeSuggestionsCount})
              </span>
            )}
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-150 ${
                suggestionsOpen ? 'rotate-180 text-sky-300' : 'text-slate-400'
              }`}
            />
          </button>
        </div>

        {/* AI-only Contextual Suggestions Drawer (<lk_choices> + AI Suggestions) */}
        {suggestionsOpen && (
          <div className="space-y-2.5 rounded-2xl bg-[#0e1727] p-3 ring-1 ring-inset ring-sky-400/22">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                <Lightbulb className="h-3.5 w-3.5 shrink-0 text-amber-300/90" />
                <span className="truncate font-medium text-slate-200">
                  {turnsLength > 0
                    ? `AI gợi ý · Trang ${safePage + 1}`
                    : 'AI gợi ý theo lượt gần nhất'}
                </span>
                <button
                  type="button"
                  onClick={onNavigateConfig}
                  title={suggestionsModelTitle}
                  className={`inline-flex max-w-[180px] shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                    suggestionsModelIsCustom
                      ? 'bg-sky-500/16 text-sky-200 ring-1 ring-inset ring-sky-400/30 hover:bg-sky-500/24'
                      : 'bg-white/[0.05] text-slate-400 ring-1 ring-inset ring-white/[0.08] hover:text-slate-200'
                  }`}
                >
                  <Cpu className="h-2.5 w-2.5 shrink-0" />
                  <span className="truncate">{suggestionsModelLabel}</span>
                </button>
              </div>

              <div className="grid w-full grid-cols-2 gap-1.5 sm:flex sm:w-auto sm:items-center">
                <button
                  type="button"
                  title="Chọn chế độ khi bấm AI gợi ý: Thay thế danh sách hoặc Nối thêm vào danh sách"
                  onClick={onToggleSuggestionMode}
                  className="inline-flex h-9 items-center justify-center rounded-lg bg-white/[0.05] px-2.5 text-[11px] font-medium text-slate-300 ring-1 ring-inset ring-white/[0.09] transition-colors hover:bg-white/[0.10] hover:text-white active:scale-[0.98] whitespace-nowrap"
                >
                  {aiSuggestionMode === 'append' ? 'Nối thêm' : 'Thay thế'}
                </button>

                {isGeneratingSuggestions ? (
                  <button
                    type="button"
                    onClick={onCancelAiSuggestions}
                    className="inline-flex h-9 items-center justify-center gap-1 rounded-lg bg-rose-500/15 px-2.5 text-[11px] font-semibold text-rose-200 ring-1 ring-inset ring-rose-400/30 transition-colors hover:bg-rose-500/24 active:scale-[0.98] whitespace-nowrap"
                  >
                    <Loader2 className="h-3 w-3 shrink-0 animate-spin" />
                    <span>Đang tạo · Hủy</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onTriggerAiSuggestions}
                    className="inline-flex h-9 items-center justify-center gap-1 rounded-lg bg-sky-500/18 px-2.5 text-[11px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/35 transition-colors hover:bg-sky-500/26 active:scale-[0.98] whitespace-nowrap"
                  >
                    <Sparkles className="h-3 w-3 shrink-0 text-sky-300" />
                    <span>AI gợi ý</span>
                  </button>
                )}
              </div>
            </div>

            {aiSuggestionError && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-500/[0.09] px-3 py-2 text-xs text-amber-100/95 ring-1 ring-inset ring-amber-400/25">
                <span className="min-w-0 flex-1 break-words leading-relaxed">
                  {aiSuggestionError}
                </span>
                {!hasProxyConfigured && (
                  <button
                    type="button"
                    onClick={onNavigateConfig}
                    className="min-h-[28px] shrink-0 rounded-lg bg-amber-500/20 px-2.5 text-[11px] font-semibold text-amber-100 ring-1 ring-inset ring-amber-300/30 transition-colors hover:bg-amber-500/30 whitespace-nowrap"
                  >
                    Cấu hình Proxy
                  </button>
                )}
              </div>
            )}

            {displayedSuggestions.length > 0 ? (
              <div className="grid max-h-60 grid-cols-1 gap-2 overflow-y-auto pr-0.5 sm:grid-cols-2">
                {displayedSuggestions.map((item) => {
                  const isPicked = selectedSuggestionId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        handleSelectSuggestionCard(item.id, item.text)
                      }
                      className={`group flex min-h-[44px] flex-col items-start gap-1.5 rounded-xl p-2.5 text-left ring-1 ring-inset transition-colors active:scale-[0.99] ${
                        isPicked
                          ? 'bg-sky-500/18 ring-sky-400/45'
                          : 'bg-[#152136] ring-white/[0.08] hover:bg-[#1a2942] hover:ring-sky-400/30'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-1.5">
                        <span
                          className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${
                            SUGGESTION_CATEGORY_STYLES[item.category]
                          }`}
                        >
                          {item.label}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {item.source === 'ai' ? (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-sky-300">
                              <Sparkles className="h-2.5 w-2.5" />
                              <span>AI</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-300/90">
                              <Lightbulb className="h-2.5 w-2.5" />
                              <span>Theo lượt</span>
                            </span>
                          )}
                          {isPicked && (
                            <span className="text-[10px] font-semibold text-sky-300">
                              Đã chọn
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="text-xs leading-relaxed text-slate-200 group-hover:text-white">
                        {item.text}
                      </p>
                    </button>
                  );
                })}
              </div>
            ) : isGeneratingSuggestions ? (
              <div className="flex items-center justify-center gap-2 rounded-xl bg-white/[0.03] px-3 py-4 text-xs text-slate-300 ring-1 ring-inset ring-white/[0.06]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-300" />
                <span>Đang sinh gợi ý theo diễn biến cảnh hiện tại...</span>
              </div>
            ) : (
              <div className="rounded-xl bg-white/[0.025] px-3 py-3 text-center text-xs text-slate-400 ring-1 ring-inset ring-white/[0.06]">
                {!hasProxyConfigured
                  ? 'Chưa cấu hình Proxy — hãy cấu hình Proxy nếu muốn dùng "AI gợi ý", hoặc tự nhập tình huống bên dưới.'
                  : 'Không có gợi ý sẵn của hệ thống. Bấm "AI gợi ý" để nhờ AI gợi ý theo cảnh hiện tại, hoặc tự nhập tình huống bên dưới.'}
              </div>
            )}
          </div>
        )}

        {/* Unified Input Well + Attached Image + Action Bar */}
        <div className="overflow-hidden rounded-2xl bg-[#0d1524] ring-1 ring-inset ring-white/[0.10] focus-within:bg-[#0c1526] focus-within:ring-sky-400/50">
          <textarea
            ref={textareaRef}
            id="newTurnInput"
            defaultValue={initialDraftRef.current}
            onInput={(e) => {
              const nextVal = e.currentTarget.value;
              inputTextRef.current = nextVal;
              if (nextVal.length > 0) {
                userTypedDraftRef.current = true;
              }
              scheduleDraftSave(draftScopeRef.current, nextVal);
              if (
                hasProxyConfigured &&
                !prewarmedThisDraftRef.current &&
                nextVal.trim().length > 0
              ) {
                prewarmedThisDraftRef.current = true;
                cancelTypingPrewarmTimer();
                typingPrewarmTimerRef.current = window.setTimeout(() => {
                  typingPrewarmTimerRef.current = null;
                  try {
                    onInputTypingPrewarm?.();
                  } catch {
                    // ignore prewarm errors
                  }
                }, 400);
              }
            }}
            onBlur={() => {
              const liveVal = textareaRef.current
                ? textareaRef.current.value
                : inputTextRef.current;
              inputTextRef.current = liveVal;
              cancelDraftSaveTimer();
              saveDraftIfChanged(draftScopeRef.current, liveVal);
            }}
            placeholder="Nhập hành động hoặc lời thoại..."
            rows={2}
            className="block h-[66px] w-full resize-none overflow-y-auto bg-transparent px-3.5 pt-2.5 pb-2 text-[15px] leading-relaxed text-slate-100 placeholder:text-slate-400/65 focus:outline-none sm:text-sm"
          />

          {pendingImages.length > 0 && (
            <div className="mx-2.5 mb-2.5 space-y-2 rounded-xl bg-[#142035] p-2.5 ring-1 ring-inset ring-sky-400/25">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="truncate text-xs font-semibold text-slate-200">
                    {pendingImages.length === 1
                      ? pendingImages[0].name
                      : `Ảnh chờ gửi (${pendingImages.length}/${MAX_PENDING_CHAT_IMAGES})`}
                  </span>
                  {pendingImages.length === 1 && (
                    <span className="shrink-0 text-[11px] font-medium tabular-nums text-sky-300/80">
                      1/{MAX_PENDING_CHAT_IMAGES}
                      {pendingImages[0].compressedBytes
                        ? ` · ${formatBytesCompact(pendingImages[0].compressedBytes)}`
                        : ''}
                    </span>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {onUpdateChatImageConfig && (
                    <button
                      type="button"
                      onClick={() => setShowChatImageOptions((v) => !v)}
                      aria-expanded={showChatImageOptions}
                      title="Tùy chọn giới hạn & nén/resize ảnh gửi"
                      className={`inline-flex min-h-[28px] items-center gap-1 rounded-lg px-2 text-[11px] font-semibold ring-1 ring-inset transition-colors whitespace-nowrap ${
                        showChatImageOptions
                          ? 'bg-sky-500/24 text-sky-100 ring-sky-400/45'
                          : 'bg-white/[0.06] text-slate-200 ring-white/[0.12] hover:bg-white/[0.12]'
                      }`}
                    >
                      <SlidersHorizontal className="h-3 w-3" />
                      <span className="hidden xs:inline">Nén</span>
                    </button>
                  )}
                  {pendingImages.length < MAX_PENDING_CHAT_IMAGES && (
                    <button
                      type="button"
                      disabled={isPreparingChatImages}
                      onClick={onPickImage}
                      className="inline-flex min-h-[28px] items-center gap-1 rounded-lg bg-sky-500/14 px-2 text-[11px] font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/28 transition-colors hover:bg-sky-500/24 disabled:opacity-50 whitespace-nowrap"
                    >
                      <ImagePlus className="h-3 w-3" />
                      <span>Thêm ảnh</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClearPendingImages}
                    aria-label="Xóa toàn bộ ảnh đính kèm"
                    className="inline-flex min-h-[28px] items-center gap-1 rounded-lg bg-rose-500/14 px-2 text-[11px] font-semibold text-rose-200 ring-1 ring-inset ring-rose-400/28 transition-colors hover:bg-rose-500/24 whitespace-nowrap"
                  >
                    <X className="h-3 w-3" />
                    <span>{pendingImages.length > 1 ? 'Xóa hết' : 'Bỏ ảnh'}</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-1.5 pr-1">
                {pendingImages.map((img, idx) => (
                  <div
                    key={img.id || `${img.name}_${idx}`}
                    className="group relative w-[78px] shrink-0"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onOpenLightbox(
                          img.dataUrl,
                          img.name || `Ảnh chờ gửi #${idx + 1}`,
                        )
                      }
                      title={
                        img.compressedBytes
                          ? `${img.name} (${formatBytesCompact(img.compressedBytes)}${img.width && img.height ? ` · ${img.width}×${img.height}` : ''})`
                          : img.name
                      }
                      className="block h-16 w-[78px] overflow-hidden rounded-lg bg-[#0b1322] ring-1 ring-white/[0.14] focus:outline-none focus:ring-2 focus:ring-sky-400/50"
                    >
                      <img
                        src={img.dataUrl}
                        alt={img.name || `Ảnh đính kèm ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-[50%_18%] transition-transform duration-150 group-hover:scale-105"
                      />
                    </button>
                    {(pendingImages.length > 1 || img.compressedBytes) && (
                      <span className="pointer-events-none absolute right-1 bottom-1 left-1 truncate rounded bg-[#090f1b]/82 px-1 py-0.5 text-center text-[9px] font-semibold tabular-nums text-slate-100 ring-1 ring-white/15">
                        {pendingImages.length > 1 ? `#${idx + 1}` : ''}
                        {pendingImages.length > 1 && img.compressedBytes
                          ? ' · '
                          : ''}
                        {img.compressedBytes
                          ? formatBytesCompact(img.compressedBytes)
                          : ''}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemovePendingImage(idx);
                      }}
                      aria-label={`Gỡ ảnh ${img.name || idx + 1}`}
                      title="Gỡ ảnh này"
                      className="absolute top-1 right-1 z-10 inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-950/90 text-rose-200 shadow-md ring-1 ring-rose-400/60 transition-colors hover:bg-rose-600 hover:text-white active:scale-95"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {onUpdateChatImageConfig && (
                <div className="space-y-1.5 rounded-lg bg-[#0e1729] px-2.5 py-2 ring-1 ring-inset ring-white/[0.07]">
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex min-w-0 cursor-pointer items-center gap-2 text-[11px] font-medium text-slate-200">
                      <input
                        type="checkbox"
                        checked={chatImageAutoClearAfterReply}
                        onChange={(e) =>
                          onUpdateChatImageConfig({
                            chatImageAutoClearAfterReply: e.target.checked,
                          })
                        }
                        className="h-3.5 w-3.5 rounded border-slate-500 bg-[#0b1322] accent-sky-400"
                      />
                      <span className="truncate">
                        Tự xóa ảnh sau phản hồi (tự dọn sau 3 trang)
                      </span>
                    </label>
                    <span className="shrink-0 text-[10px] font-medium tabular-nums text-slate-400">
                      ≤{chatImageMaxInputMb}MB ·{' '}
                      {chatImageMaxDimension > 0
                        ? `${chatImageMaxDimension}px`
                        : 'Gốc'}
                    </span>
                  </div>

                  {showChatImageOptions && (
                    <div className="grid grid-cols-1 gap-2 border-t border-white/[0.07] pt-2 sm:grid-cols-3">
                      <label className="block">
                        <span className="mb-1 block text-[10px] font-semibold text-slate-400">
                          Giới hạn đầu vào
                        </span>
                        <select
                          value={chatImageMaxInputMb}
                          onChange={(e) =>
                            onUpdateChatImageConfig({
                              chatImageMaxInputMb: Number(e.target.value),
                            })
                          }
                          className="w-full rounded-lg border border-white/[0.10] bg-[#0b1322] px-2 py-1 text-[11px] text-slate-100 focus:border-sky-400/70 focus:outline-none"
                        >
                          {CHAT_IMAGE_MAX_INPUT_MB_OPTIONS.map((mb) => (
                            <option key={mb} value={mb}>
                              Tối đa {mb} MB
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="block">
                        <span className="mb-1 block text-[10px] font-semibold text-slate-400">
                          Resize tự động
                        </span>
                        <select
                          value={chatImageMaxDimension}
                          onChange={(e) =>
                            onUpdateChatImageConfig({
                              chatImageMaxDimension: Number(e.target.value),
                            })
                          }
                          className="w-full rounded-lg border border-white/[0.10] bg-[#0b1322] px-2 py-1 text-[11px] text-slate-100 focus:border-sky-400/70 focus:outline-none"
                        >
                          {CHAT_IMAGE_MAX_DIMENSION_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="block">
                        <span className="mb-1 block text-[10px] font-semibold text-slate-400">
                          Chất lượng nén
                        </span>
                        <select
                          value={chatImageQuality}
                          onChange={(e) =>
                            onUpdateChatImageConfig({
                              chatImageQuality: Number(e.target.value),
                            })
                          }
                          className="w-full rounded-lg border border-white/[0.10] bg-[#0b1322] px-2 py-1 text-[11px] text-slate-100 focus:border-sky-400/70 focus:outline-none"
                        >
                          {CHAT_IMAGE_QUALITY_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  )}
                </div>
              )}

              <input
                ref={captionInputRef}
                id="imageCaptionInput"
                type="text"
                aria-label="Chú thích ảnh đính kèm"
                defaultValue={imageCaption}
                onInput={(e) => {
                  localCaptionRef.current = e.currentTarget.value;
                }}
                onBlur={() => {
                  const liveCaption = captionInputRef.current
                    ? captionInputRef.current.value
                    : localCaptionRef.current;
                  localCaptionRef.current = liveCaption;
                  if (liveCaption !== imageCaption) {
                    onImageCaptionChange(liveCaption);
                  }
                }}
                placeholder={
                  pendingImages.length > 1
                    ? `Chú thích ngắn cho loạt ${pendingImages.length} ảnh để NPC chú ý (tùy chọn)...`
                    : 'Chú thích ngắn để NPC chú ý chi tiết ảnh (tùy chọn)...'
                }
                className="w-full rounded-lg border border-white/[0.10] bg-[#0c1423] px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-400/70 focus:border-sky-400/70 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
              />
            </div>
          )}

          {/* Harmonized Action Cluster (Mobile-First One-Handed Touch Targets) */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-white/[0.02] px-2.5 py-2 sm:px-3 sm:py-2.5">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                disabled={isPreparingChatImages}
                onClick={onPickImage}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-white/[0.055] px-2.5 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.10] transition-colors hover:bg-white/[0.10] hover:text-white active:scale-[0.98] disabled:opacity-60 whitespace-nowrap sm:px-3.5"
              >
                {isPreparingChatImages ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-sky-300" />
                ) : (
                  <ImagePlus className="h-4 w-4 shrink-0 text-sky-300" />
                )}
                <span>
                  {isPreparingChatImages
                    ? 'Đang nén ảnh...'
                    : `Gửi ảnh${
                        pendingImages.length > 0
                          ? ` (${pendingImages.length}/${MAX_PENDING_CHAT_IMAGES})`
                          : ''
                      }`}
                </span>
              </button>
              <button
                type="button"
                disabled={isPreparingChatImages}
                onClick={onOpenImagePicker}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-white/[0.055] px-2.5 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.10] transition-colors hover:bg-white/[0.10] hover:text-white active:scale-[0.98] disabled:opacity-60 whitespace-nowrap sm:px-3.5"
              >
                <ImageIcon className="h-4 w-4 shrink-0 text-indigo-300" />
                <span>Chọn ảnh</span>
              </button>
            </div>

            <button
              type="button"
              disabled={isGenerating || isPreparingChatImages}
              onClick={handleSubmit}
              className={`inline-flex min-h-[44px] min-w-[84px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 text-[13px] font-semibold text-white ring-1 ring-inset ring-white/20 transition-colors active:scale-[0.98] disabled:opacity-85 whitespace-nowrap sm:min-w-[108px] sm:px-5 ${
                isGenerating
                  ? genPhase === 'receiving'
                    ? 'bg-gradient-to-b from-emerald-500 to-teal-600 shadow-[0_8px_20px_-6px_rgba(16,185,129,0.5)]'
                    : 'bg-gradient-to-b from-amber-500 to-orange-600 shadow-[0_8px_20px_-6px_rgba(245,158,11,0.45)]'
                  : 'bg-gradient-to-b from-sky-400 to-blue-600 shadow-[0_8px_20px_-6px_rgba(14,165,233,0.55)] hover:from-sky-300 hover:to-blue-500'
              }`}
            >
              {isGenerating ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
              ) : (
                <Send className="h-4 w-4 shrink-0" />
              )}
              <span>
                {isGenerating
                  ? genPhase === 'receiving'
                    ? 'Đang nhận dữ liệu...'
                    : 'Đang kết nối máy chủ...'
                  : 'Gửi'}
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  },
);

export const ChatInput = memo(ChatInputInner);
