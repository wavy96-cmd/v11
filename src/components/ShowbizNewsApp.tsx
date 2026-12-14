import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpenCheck,
  Clock,
  Eye,
  Heart,
  Loader2,
  MessageCircle,
  MessageSquare,
  Newspaper,
  RefreshCw,
  Send,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  ArkState,
  ShowbizMusicComment,
  ShowbizNewsArticle,
  ShowbizNewsCategory,
  ShowbizPhoneState,
} from '../types/ark';
import { hasImageGeneratorConfigured } from '../types/ark';
import { useResolvedMediaUrl } from '../hooks/useResolvedMediaUrl';
import {
  buildNewsArticleStoryBridgePrompt,
  buildSharedNewsPostWithReactions,
  formatCompactMediaCount,
  generateNewsArticleComments,
  generateNewsThumbnailWithAi,
  getStoryClockCompactLabel,
  refreshNewsArticleCommentsWithAi,
  refreshShowbizNewsWithAi,
} from '../utils/showbizMediaEngine';
import { getShowbizMcProfile } from '../utils/showbizPhone';
import { formatInGameRelativeTime } from '../utils/storyClock';
import { useHorizontalDragScroll } from '../utils/useHorizontalDragScroll';
import { useScrollActiveTabIntoView } from '../utils/useScrollActiveTabIntoView';

type NewsFilter = 'all' | ShowbizNewsCategory;

interface ShowbizNewsAppProps {
  state: ArkState;
  phone: ShowbizPhoneState;
  onUpdatePhone: (
    updater: (prev: ShowbizPhoneState) => ShowbizPhoneState,
  ) => void;
  onBridgeToStory: (
    storyPrompt: string,
    options?: { autoSend?: boolean },
  ) => void;
  onShowBanner?: (text: string, type?: 'info' | 'err') => void;
  onOpenSocialTab?: () => void;
  onShareToDm?: (payload: {
    title: string;
    summary: string;
    kind: 'news' | 'video' | 'post';
  }) => void;
}

const NEWS_CATEGORY_LABELS: Record<ShowbizNewsCategory, string> = {
  drama: 'Drama',
  interview: 'Phỏng vấn',
  music: 'Âm nhạc',
  fashion: 'Thời trang',
  industry: 'Hậu trường',
};

const NewsThumbnail: React.FC<{
  article: ShowbizNewsArticle;
  variant?: 'list' | 'hero';
}> = React.memo(({ article, variant = 'list' }) => {
  const { resolvedUrl } = useResolvedMediaUrl(article.thumbnailData, {
    keyHint: `sb_news_th_${article.id}`,
    pageIndex: null,
    kind: 'misc',
    enabled: Boolean(article.thumbnailData),
  });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [resolvedUrl]);

  const containerClass =
    variant === 'hero'
      ? 'relative aspect-[16/10] max-h-56 w-full overflow-hidden rounded-2xl bg-slate-900 ring-1 ring-white/12'
      : 'relative aspect-[4/3] w-[104px] shrink-0 overflow-hidden rounded-xl bg-slate-900 ring-1 ring-white/12 sm:w-[116px]';

  return (
    <div
      className={containerClass}
      style={
        !resolvedUrl || failed
          ? {
              background:
                article.accentGradient ||
                'linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #090f1b 100%)',
            }
          : undefined
      }
    >
      {resolvedUrl && !failed ? (
        <>
          <img
            src={resolvedUrl}
            alt={article.headline}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover object-[50%_18%]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
        </>
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center p-2 text-center text-slate-200">
          <Newspaper
            className={variant === 'hero' ? 'h-8 w-8 opacity-85' : 'h-5 w-5 opacity-85'}
          />
          <span className="mt-1 line-clamp-1 text-[10px] font-semibold tracking-wide text-slate-300">
            {article.sourceOutlet}
          </span>
        </div>
      )}
      {article.isBreaking && (
        <span className="absolute top-1.5 left-1.5 rounded bg-rose-600/95 px-1.5 py-0.5 text-[9.5px] font-bold text-white">
          TIN NÓNG
        </span>
      )}
    </div>
  );
});

export const ShowbizNewsApp: React.FC<ShowbizNewsAppProps> = React.memo(
  ({
    state,
    phone,
    onUpdatePhone,
    onBridgeToStory,
    onShowBanner,
    onOpenSocialTab,
    onShareToDm,
  }) => {
    const mc = useMemo(
      () => getShowbizMcProfile(state),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [
        state.player,
        state.companions,
        state.activeCompanionId,
        state.activeStoryCompanionId,
        state.portraitBank?.portraits,
        state.showbizPhone?.customDisplayName,
        state.showbizPhone?.customHandle,
      ],
    );

    const storyClockLabel = getStoryClockCompactLabel(state);
    const articles = phone.newsArticles || [];
    const canGenImages = hasImageGeneratorConfigured(state.config);

    const [filter, setFilter] = useState<NewsFilter>('all');
    const filterTabsRef = useScrollActiveTabIntoView(filter);
    const filterDragProps = useHorizontalDragScroll(filterTabsRef);
    const [selectedArticleId, setSelectedArticleId] = useState<string | null>(
      null,
    );
    const [refreshing, setRefreshing] = useState(false);
    const [generatingThumbId, setGeneratingThumbId] = useState<string | null>(
      null,
    );
    const [sharingArticle, setSharingArticle] =
      useState<ShowbizNewsArticle | null>(null);
    const [shareCaption, setShareCaption] = useState('');
    const [sharedArticleIds, setSharedArticleIds] = useState<
      Record<string, boolean>
    >({});
    const [newsCommentDraft, setNewsCommentDraft] = useState('');
    const [reloadingNewsCommentsId, setReloadingNewsCommentsId] = useState<
      string | null
    >(null);
    const [submittingNewsCommentId, setSubmittingNewsCommentId] = useState<
      string | null
    >(null);
    const newsCommentLockRef = useRef<string | null>(null);
    const [newsCommentReloadNonce, setNewsCommentReloadNonce] = useState<
      Record<string, number>
    >({});

    const filteredArticles = useMemo(() => {
      if (filter === 'all') return articles;
      return articles.filter((a) => a.category === filter);
    }, [articles, filter]);

    const selectedArticle = useMemo(() => {
      if (!selectedArticleId) return null;
      return articles.find((a) => a.id === selectedArticleId) || null;
    }, [articles, selectedArticleId]);

    const selectedArticleComments = useMemo<ShowbizMusicComment[]>(() => {
      if (!selectedArticle) return [];
      if (selectedArticle.comments && selectedArticle.comments.length > 0) {
        return selectedArticle.comments;
      }
      return generateNewsArticleComments(state, selectedArticle, 0);
    }, [selectedArticle, state]);

    const selectedArticleTotalCommentCount = useMemo(
      () =>
        selectedArticleComments.reduce(
          (sum, cm) => sum + 1 + (cm.replies?.length || 0),
          0,
        ),
      [selectedArticleComments],
    );

    const handleRefreshNews = async () => {
      if (refreshing) return;
      setRefreshing(true);
      try {
        const res = await refreshShowbizNewsWithAi(state, phone);
        if (res.ok) {
          onUpdatePhone((prev) => {
            const prevArticles = prev.newsArticles || [];
            const prevMcByKey = new Map<string, ShowbizMusicComment[]>();
            for (const oldArt of prevArticles) {
              const mcCm = (oldArt.comments || []).filter((c) => c.isMc);
              if (mcCm.length === 0) continue;
              prevMcByKey.set(oldArt.id, mcCm);
              const hk = oldArt.headline.trim().toLowerCase();
              if (hk) prevMcByKey.set(hk, mcCm);
            }
            const nextArticles = res.articles.map((art) => {
              const matchedMc =
                prevMcByKey.get(art.id) ||
                prevMcByKey.get(art.headline.trim().toLowerCase());
              if (!matchedMc || matchedMc.length === 0) return art;
              const existing = art.comments || [];
              const existingIds = new Set(existing.map((c) => c.id));
              return {
                ...art,
                comments: [
                  ...matchedMc.filter((c) => !existingIds.has(c.id)),
                  ...existing,
                ],
              };
            });
            return {
              ...prev,
              newsArticles: nextArticles,
              lastNewsUpdatedAt: Date.now(),
              stateRevision: (prev.stateRevision || 0) + 1,
            };
          });
          setSelectedArticleId(null);
          onShowBanner?.(res.note, 'info');
        }
      } finally {
        setRefreshing(false);
      }
    };

    const handleReloadArticleComments = async (article: ShowbizNewsArticle) => {
      if (newsCommentLockRef.current === article.id || reloadingNewsCommentsId) return;
      newsCommentLockRef.current = article.id;
      const nextNonce = (newsCommentReloadNonce[article.id] || 0) + 1;
      setReloadingNewsCommentsId(article.id);
      setNewsCommentReloadNonce((prev) => ({
        ...prev,
        [article.id]: nextNonce,
      }));

      try {
        const res = await refreshNewsArticleCommentsWithAi(state, article, nextNonce, {
          mode: 'reload',
        });
        onUpdatePhone((prev) => ({
          ...prev,
          newsArticles: (prev.newsArticles || []).map((a) =>
            a.id === article.id
              ? {
                  ...a,
                  comments: res.comments,
                  viewsCount: a.viewsCount + 120 + (nextNonce % 5) * 45,
                }
              : a,
          ),
          stateRevision: (prev.stateRevision || 0) + 1,
        }));

        const addedAudience = Math.max(1, res.comments.length - res.keptMcCount);
        onShowBanner?.(
          res.keptMcCount > 0 && res.addedRepliesCount > 0
            ? `Đã làm mới bình luận & thêm +${res.addedRepliesCount} phản hồi trực tiếp cho bình luận của bạn.`
            : res.keptMcCount > 0
              ? `Đã làm mới +${addedAudience} bình luận độc giả (giữ nguyên ${res.keptMcCount} bình luận của bạn).`
              : `Đã làm mới +${addedAudience} bình luận độc giả mới nhất.`,
          'info',
        );
      } finally {
        if (newsCommentLockRef.current === article.id) {
          newsCommentLockRef.current = null;
        }
        setReloadingNewsCommentsId((cur) => (cur === article.id ? null : cur));
      }
    };

    const handleAddArticleComment = async (article: ShowbizNewsArticle) => {
      if (newsCommentLockRef.current === article.id) return;
      const text = newsCommentDraft.trim();
      if (!text) return;
      newsCommentLockRef.current = article.id;
      setSubmittingNewsCommentId(article.id);

      const now = Date.now();
      const mcComment: ShowbizMusicComment = {
        id: `sb_news_mc_${now}_${Math.random().toString(36).slice(2, 5)}`,
        authorName: mc.name,
        authorHandle: mc.handle,
        tone: 'npc',
        badgeLabel: 'Bạn',
        text,
        likes: 1,
        likedByMc: true,
        createdAt: now,
        storyTimeLabel: getStoryClockCompactLabel(state),
        isMc: true,
      };
      const existingBase =
        article.comments && article.comments.length > 0
          ? article.comments
          : generateNewsArticleComments(state, article, 0);
      const optimisticComments = [
        mcComment,
        ...existingBase.filter((c) => c.isMc),
        ...existingBase.filter((c) => !c.isMc),
      ].slice(0, 35);

      onUpdatePhone((prev) => ({
        ...prev,
        newsArticles: (prev.newsArticles || []).map((a) => {
          if (a.id !== article.id) return a;
          const existing =
            a.comments && a.comments.length > 0
              ? a.comments
              : existingBase;
          const mcExisting = existing.filter((c) => c.isMc);
          const audienceExisting = existing.filter((c) => !c.isMc);
          return {
            ...a,
            comments: [mcComment, ...mcExisting, ...audienceExisting].slice(
              0,
              Math.max(30, mcExisting.length + 20),
            ),
          };
        }),
        stateRevision: (prev.stateRevision || 0) + 1,
      }));
      setNewsCommentDraft('');

      try {
        const nextNonce = (newsCommentReloadNonce[article.id] || 0) + 1;
        setNewsCommentReloadNonce((prev) => ({
          ...prev,
          [article.id]: nextNonce,
        }));
        const res = await refreshNewsArticleCommentsWithAi(
          state,
          { ...article, comments: optimisticComments },
          nextNonce,
          { mode: 'mc_comment', latestMcCommentId: mcComment.id },
        );
        onUpdatePhone((prev) => ({
          ...prev,
          newsArticles: (prev.newsArticles || []).map((a) =>
            a.id === article.id ? { ...a, comments: res.comments } : a,
          ),
          stateRevision: (prev.stateRevision || 0) + 1,
        }));
        if (res.addedRepliesCount > 0) {
          onShowBanner?.(
            `Đã nhận +${res.addedRepliesCount} phản hồi trực tiếp cho bình luận bài báo của bạn.`,
            'info',
          );
        }
      } finally {
        if (newsCommentLockRef.current === article.id) {
          newsCommentLockRef.current = null;
        }
        setSubmittingNewsCommentId((cur) => (cur === article.id ? null : cur));
      }
    };

    const handleToggleLikeArticleComment = (
      article: ShowbizNewsArticle,
      commentId: string,
    ) => {
      onUpdatePhone((prev) => ({
        ...prev,
        newsArticles: (prev.newsArticles || []).map((a) => {
          if (a.id !== article.id) return a;
          const base =
            a.comments && a.comments.length > 0
              ? a.comments
              : generateNewsArticleComments(state, a, 0);
          return {
            ...a,
            comments: base.map((cm) =>
              cm.id === commentId
                ? {
                    ...cm,
                    likedByMc: !cm.likedByMc,
                    likes: Math.max(0, cm.likes + (cm.likedByMc ? -1 : 1)),
                  }
                : cm,
            ),
          };
        }),
      }));
    };

    const handleGenerateArticleThumbnail = async (
      article: ShowbizNewsArticle,
    ) => {
      if (generatingThumbId === article.id) return;
      setGeneratingThumbId(article.id);
      try {
        const res = await generateNewsThumbnailWithAi(state, article);
        if (res.ok && res.thumbnailData) {
          onUpdatePhone((prev) => ({
            ...prev,
            newsArticles: (prev.newsArticles || []).map((a) =>
              a.id === article.id
                ? { ...a, thumbnailData: res.thumbnailData }
                : a,
            ),
          }));
          onShowBanner?.(res.note, 'info');
        } else {
          onShowBanner?.(res.note, 'err');
        }
      } finally {
        setGeneratingThumbId(null);
      }
    };

    const handleBridgeArticle = (article: ShowbizNewsArticle) => {
      const prompt = buildNewsArticleStoryBridgePrompt(
        article,
        mc.realName || mc.name,
      );
      onUpdatePhone((prev) => ({
        ...prev,
        newsArticles: (prev.newsArticles || []).map((a) =>
          a.id === article.id ? { ...a, bridgedToStoryAt: Date.now() } : a,
        ),
      }));
      onBridgeToStory(prompt, { autoSend: true });
    };

    const handleOpenShareModal = (article: ShowbizNewsArticle) => {
      setSharingArticle(article);
      setShareCaption('');
    };

    const handleConfirmShare = () => {
      if (!sharingArticle) return;
      const targetArt = sharingArticle;
      const newPost = buildSharedNewsPostWithReactions(
        state,
        phone,
        targetArt,
        shareCaption,
      );
      onUpdatePhone((prev) => ({
        ...prev,
        posts: [newPost, ...(prev.posts || [])].slice(0, 80),
      }));
      setSharedArticleIds((prev) => ({ ...prev, [targetArt.id]: true }));
      setSharingArticle(null);
      setShareCaption('');
      onShowBanner?.(
        `Đã share bài báo về trang cá nhân & bảng tin MXH của ${mc.name} (+${newPost.comments.length} bình luận phản hồi).`,
        'info',
      );
    };

    const renderShareModal = () =>
      sharingArticle ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 sm:items-center">
          <div className="w-full max-w-md space-y-3 rounded-2xl border border-fuchsia-400/30 bg-[#0f1728] p-4 shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-fuchsia-500/20 text-fuchsia-300 ring-1 ring-inset ring-fuchsia-400/35">
                  <Share2 className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="truncate text-xs font-bold text-white">
                    Share về trang cá nhân MXH
                  </h4>
                  <p className="truncate text-[11px] text-slate-400">
                    Đăng bởi {mc.name} ({mc.handle})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSharingArticle(null)}
                aria-label="Đóng khung chia sẻ"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.08] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <textarea
              rows={3}
              value={shareCaption}
              onChange={(e) => setShareCaption(e.target.value)}
              placeholder="Viết vài dòng cảm nghĩ của bạn khi share bài báo này (hoặc để trống để đăng nhanh)..."
              className="w-full resize-none rounded-xl bg-[#090f1d] p-3 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-fuchsia-400/50"
            />

            <div className="rounded-xl border border-white/[0.1] bg-[#0a1120] p-2.5">
              <div className="flex flex-wrap items-center gap-x-1.5 text-[10.5px] text-slate-400">
                <span className="font-semibold text-amber-300">
                  {sharingArticle.sourceOutlet}
                </span>
                <span aria-hidden="true">·</span>
                <span>{NEWS_CATEGORY_LABELS[sharingArticle.category]}</span>
                <span aria-hidden="true">·</span>
                <span>{sharingArticle.publishedLabel}</span>
              </div>
              <p className="mt-1 line-clamp-2 text-xs font-bold leading-snug text-slate-100">
                {sharingArticle.headline}
              </p>
              {sharingArticle.subheadline && (
                <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-400">
                  {sharingArticle.subheadline}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setSharingArticle(null)}
                className="min-h-[38px] rounded-xl px-3.5 text-xs font-semibold text-slate-400 hover:bg-white/[0.06] hover:text-slate-100"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmShare}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-fuchsia-500/24 px-4 text-xs font-semibold text-fuchsia-100 ring-1 ring-inset ring-fuchsia-400/45 transition-colors hover:bg-fuchsia-500/34"
              >
                <Send className="h-3.5 w-3.5 shrink-0" />
                <span>Đăng lên MXH</span>
              </button>
            </div>
          </div>
        </div>
      ) : null;

    // ARTICLE DETAIL VIEW
    if (selectedArticle) {
      return (
        <div className="space-y-3">
          {renderShareModal()}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/[0.08] bg-[#101829] px-3 py-2.5">
            <button
              type="button"
              onClick={() => setSelectedArticleId(null)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-white/[0.07] px-3 text-xs font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.1] hover:bg-white/[0.12] whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Danh sách tin</span>
            </button>

            <div className="flex flex-wrap items-center gap-1.5">
              {canGenImages && (
                <button
                  type="button"
                  disabled={generatingThumbId === selectedArticle.id}
                  onClick={() =>
                    void handleGenerateArticleThumbnail(selectedArticle)
                  }
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-indigo-500/18 px-2.5 text-[11px] font-semibold text-indigo-100 ring-1 ring-inset ring-indigo-400/35 hover:bg-indigo-500/28 disabled:opacity-50 whitespace-nowrap"
                >
                  {generatingThumbId === selectedArticle.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  <span>Tạo ảnh báo</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => handleOpenShareModal(selectedArticle)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-fuchsia-500/18 px-3 text-[11.5px] font-semibold text-fuchsia-100 ring-1 ring-inset ring-fuchsia-400/38 hover:bg-fuchsia-500/28 whitespace-nowrap"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>Share về trang cá nhân</span>
              </button>

              {onShareToDm && (
                <button
                  type="button"
                  onClick={() =>
                    onShareToDm({
                      kind: 'news',
                      title: `${selectedArticle.sourceOutlet}: ${selectedArticle.headline}`,
                      summary:
                        selectedArticle.subheadline ||
                        selectedArticle.bodyParagraphs[0] ||
                        '',
                    })
                  }
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-emerald-500/18 px-3 text-[11.5px] font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-400/38 hover:bg-emerald-500/28 whitespace-nowrap"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Gửi DM</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => handleBridgeArticle(selectedArticle)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-sky-500/22 px-3 text-[11.5px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/40 hover:bg-sky-500/32 whitespace-nowrap"
              >
                <BookOpenCheck className="h-3.5 w-3.5" />
                <span>Đưa vào truyện</span>
              </button>
            </div>
          </div>

          <article className="space-y-3.5 rounded-2xl border border-white/[0.08] bg-[#101829] p-3.5 sm:p-4">
            <NewsThumbnail article={selectedArticle} variant="hero" />

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400">
                <span className="font-semibold text-amber-300">
                  {selectedArticle.sourceOutlet}
                </span>
                <span aria-hidden="true">·</span>
                <span>{NEWS_CATEGORY_LABELS[selectedArticle.category]}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {formatInGameRelativeTime({
                    itemClockMinutes: selectedArticle.storyClockMinutes,
                    itemDateLabel: selectedArticle.storyDateLabel,
                    itemDayKey: selectedArticle.storyDayKey,
                    currentClock: state.memory?.storyClock,
                    fallbackRealTs: selectedArticle.createdAt,
                    fallbackLabel: selectedArticle.publishedLabel,
                  })}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Clock className="h-3 w-3" />
                  {selectedArticle.readMinutes} phút đọc
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Eye className="h-3 w-3" />
                  {formatCompactMediaCount(selectedArticle.viewsCount)}
                </span>
              </div>

              <h3 className="text-base font-bold leading-snug text-white [text-wrap:balance] sm:text-lg">
                {selectedArticle.headline}
              </h3>

              {selectedArticle.subheadline && (
                <p className="text-xs font-medium leading-relaxed text-slate-300">
                  {selectedArticle.subheadline}
                </p>
              )}

              {selectedArticle.authorByline && (
                <p className="text-[11px] text-slate-400">
                  Thực hiện: {selectedArticle.authorByline}
                </p>
              )}
            </div>

            {selectedArticle.quoteHighlight && (
              <blockquote className="rounded-xl border border-amber-400/25 bg-amber-500/[0.07] px-3.5 py-2.5 text-xs italic leading-relaxed text-amber-100">
                {selectedArticle.quoteHighlight}
              </blockquote>
            )}

            <div className="space-y-2.5 text-[12.5px] leading-relaxed text-slate-200">
              {selectedArticle.bodyParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            {selectedArticle.relatedCharacters.length > 0 && (
              <div className="border-t border-white/[0.06] pt-2.5 text-[11px] text-slate-400">
                <span className="font-semibold text-slate-300">
                  Nhân vật liên quan:{' '}
                </span>
                <span>{selectedArticle.relatedCharacters.join(' · ')}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => handleBridgeArticle(selectedArticle)}
              className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-sky-500/22 px-4 text-xs font-bold text-sky-100 ring-1 ring-inset ring-sky-400/40 transition-colors hover:bg-sky-500/32"
            >
              <BookOpenCheck className="h-4 w-4" />
              <span>Đưa bài báo này vào mạch truyện chính</span>
            </button>

            {/* Reader Comments Section with Reload BL */}
            <div className="space-y-2.5 border-t border-white/[0.08] pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-100">
                  <MessageSquare className="h-3.5 w-3.5 text-amber-300" />
                  <span>
                    Bình luận độc giả ({selectedArticleTotalCommentCount})
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => void handleReloadArticleComments(selectedArticle)}
                  disabled={
                    reloadingNewsCommentsId === selectedArticle.id ||
                    submittingNewsCommentId === selectedArticle.id
                  }
                  title="Làm mới bình luận độc giả (giữ nguyên bình luận của bạn)"
                  className="inline-flex min-h-[30px] shrink-0 items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 text-[10.5px] font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.1] transition-colors hover:bg-white/[0.12] disabled:opacity-50"
                >
                  {reloadingNewsCommentsId === selectedArticle.id ? (
                    <Loader2 className="h-3 w-3 animate-spin text-amber-300" />
                  ) : (
                    <RefreshCw className="h-3 w-3 text-amber-300" />
                  )}
                  <span>Reload BL</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={newsCommentDraft}
                  disabled={
                    submittingNewsCommentId === selectedArticle.id ||
                    reloadingNewsCommentsId === selectedArticle.id
                  }
                  onChange={(e) => setNewsCommentDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void handleAddArticleComment(selectedArticle);
                    }
                  }}
                  placeholder={`Viết bình luận bài báo dưới tên ${mc.name}...`}
                  className="min-h-[36px] flex-1 rounded-xl bg-[#0a101d] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-amber-400/50 disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => void handleAddArticleComment(selectedArticle)}
                  disabled={
                    !newsCommentDraft.trim() ||
                    submittingNewsCommentId === selectedArticle.id ||
                    reloadingNewsCommentsId === selectedArticle.id
                  }
                  className="inline-flex h-[36px] shrink-0 items-center justify-center gap-1 rounded-xl bg-amber-500/24 px-3 text-xs font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/40 hover:bg-amber-500/34 disabled:opacity-45"
                  aria-label="Gửi bình luận bài báo"
                >
                  {submittingNewsCommentId === selectedArticle.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-200" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  <span>Gửi</span>
                </button>
              </div>

              {(submittingNewsCommentId === selectedArticle.id ||
                reloadingNewsCommentsId === selectedArticle.id) && (
                <div className="flex items-center gap-1.5 rounded-lg bg-amber-500/10 px-2.5 py-1 text-[10.5px] text-amber-200">
                  <Loader2 className="h-3 w-3 shrink-0 animate-spin text-amber-300" />
                  <span>Đang tải phản hồi độc giả &amp; cộng đồng mạng...</span>
                </div>
              )}

              <div className="space-y-1.5">
                {selectedArticleComments.map((cm) => (
                  <div
                    key={cm.id}
                    className={`rounded-xl px-2.5 py-2 text-[11.5px] ${
                      cm.isMc
                        ? 'bg-sky-500/12 ring-1 ring-inset ring-sky-400/30'
                        : 'bg-[#0a101d] ring-1 ring-inset ring-white/[0.05]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-1.5 text-[11px]">
                          <span
                            className={`font-bold ${
                              cm.isMc ? 'text-sky-200' : 'text-slate-100'
                            }`}
                          >
                            {cm.authorName}
                          </span>
                          <span className="text-slate-500">{cm.authorHandle}</span>
                          {cm.badgeLabel && (
                            <span
                              className={`rounded px-1.5 py-0.5 text-[9.5px] font-semibold ${
                                cm.isMc
                                  ? 'bg-sky-500/22 text-sky-200'
                                  : 'bg-white/[0.07] text-slate-300'
                              }`}
                            >
                              {cm.badgeLabel}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 leading-snug text-slate-200">
                          {cm.text}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleLikeArticleComment(selectedArticle, cm.id)
                        }
                        className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[10.5px] font-semibold tabular-nums transition-colors ${
                          cm.likedByMc
                            ? 'bg-rose-500/18 text-rose-300'
                            : 'text-slate-400 hover:bg-white/[0.06] hover:text-rose-300'
                        }`}
                      >
                        <Heart
                          className={`h-3 w-3 ${cm.likedByMc ? 'fill-rose-400' : ''}`}
                        />
                        <span>{formatCompactMediaCount(cm.likes)}</span>
                      </button>
                    </div>
                    {cm.replies && cm.replies.length > 0 && (
                      <div className="mt-1.5 space-y-1 border-l-2 border-amber-400/35 pl-2.5">
                        {cm.replies.map((rep) => (
                          <div
                            key={rep.id}
                            className="rounded-lg bg-white/[0.03] px-2 py-1 text-[10.5px]"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-1">
                              <div className="flex flex-wrap items-center gap-x-1.5">
                                <span className="font-bold text-slate-100">
                                  {rep.authorName}
                                </span>
                                <span className="text-[9.5px] text-slate-500">
                                  {rep.authorHandle}
                                </span>
                                <span className="text-[9px] font-medium text-amber-300/85">
                                  ↳ Trả lời {cm.authorHandle || cm.authorName}
                                </span>
                              </div>
                              <span className="text-[9.5px] text-slate-500 tabular-nums">
                                ♥ {formatCompactMediaCount(rep.likes)}
                              </span>
                            </div>
                            <p className="mt-0.5 leading-snug text-slate-200">
                              {rep.text}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </article>
        </div>
      );
    }

    // NEWS FEED LIST VIEW
    return (
      <div className="space-y-3">
        {renderShareModal()}
        {/* Showbiz News Header */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#101829] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-rose-600 text-white shadow-sm">
                <Newspaper className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold text-white">
                  Tin tức Showbiz
                </h3>
                <p className="truncate text-[11px] text-slate-400">
                  {storyClockLabel} · Hiển thị tức thì bản tin đã lưu &amp; cập nhật nhanh theo truyện
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleRefreshNews()}
              disabled={refreshing}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-amber-500/22 px-3 text-xs font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/40 transition-colors hover:bg-amber-500/32 disabled:opacity-50 whitespace-nowrap"
            >
              {refreshing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              <span>Tổng hợp tin mới</span>
            </button>
          </div>

          {/* Category Filter Bar (Smooth horizontal mobile touch-scroll + desktop wheel/drag) */}
          <div
            {...filterDragProps}
            className="mobile-h-tabs mt-2.5 flex items-center gap-1.5 overflow-x-auto flex-nowrap whitespace-nowrap touch-pan-x scrollbar-none pb-0.5"
          >
            {(
              [
                { id: 'all' as const, label: 'Tất cả' },
                { id: 'drama' as const, label: 'Drama' },
                { id: 'interview' as const, label: 'Phỏng vấn' },
                { id: 'music' as const, label: 'Âm nhạc' },
                { id: 'fashion' as const, label: 'Thời trang' },
                { id: 'industry' as const, label: 'Hậu trường' },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                data-active={filter === cat.id ? 'true' : undefined}
                onClick={() => setFilter(cat.id)}
                className={`min-h-[34px] shrink-0 rounded-lg px-2.5 text-[11.5px] font-semibold transition-colors whitespace-nowrap ${
                  filter === cat.id
                    ? 'bg-amber-500/22 text-amber-100 ring-1 ring-inset ring-amber-400/40'
                    : 'bg-white/[0.04] text-slate-400 hover:bg-white/[0.09] hover:text-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Articles List */}
        {articles.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-[#101829] p-5 text-center">
            <Newspaper className="mx-auto h-7 w-7 text-amber-400" />
            <p className="mt-2 text-xs font-semibold text-slate-100">
              Chưa có bản tin Showbiz nào cho diễn biến hiện tại
            </p>
            <p className="mt-1 text-[11.5px] text-slate-400">
              AI sẽ tự động tổng hợp các tiêu đề drama, phỏng vấn nghệ sĩ và tiêu điểm giải trí bám sát mạch truyện chính cùng bài đăng MXH.
            </p>
            <button
              type="button"
              onClick={() => void handleRefreshNews()}
              disabled={refreshing}
              className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-amber-500/24 px-4 text-xs font-semibold text-amber-50 ring-1 ring-inset ring-amber-400/40 hover:bg-amber-500/34 disabled:opacity-50"
            >
              {refreshing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              <span>Tổng hợp Tin tức Showbiz ngay</span>
            </button>
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-[#101829] p-4 text-center text-xs text-slate-400">
            Chưa có bài báo nào trong chuyên mục này.
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredArticles.map((article) => (
              <article
                key={article.id}
                className="rounded-2xl border border-white/[0.08] bg-[#101829] p-3 transition-colors hover:border-white/[0.15]"
              >
                <div className="flex gap-3">
                  <NewsThumbnail article={article} variant="list" />

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-1.5 text-[10.5px] text-slate-400">
                      <span className="font-semibold text-amber-300">
                        {article.sourceOutlet}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{NEWS_CATEGORY_LABELS[article.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">
                        {formatInGameRelativeTime({
                          itemClockMinutes: article.storyClockMinutes,
                          itemDateLabel: article.storyDateLabel,
                          itemDayKey: article.storyDayKey,
                          currentClock: state.memory?.storyClock,
                          fallbackRealTs: article.createdAt,
                          fallbackLabel: article.publishedLabel,
                        })}
                      </span>
                    </div>

                    <h4 className="line-clamp-2 text-[13px] font-bold leading-snug text-slate-50">
                      {article.headline}
                    </h4>

                    <p className="line-clamp-2 text-[11.5px] leading-relaxed text-slate-400">
                      {article.subheadline}
                    </p>
                  </div>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2">
                  <div className="flex flex-wrap items-center gap-2 text-[10.5px] text-slate-400 tabular-nums">
                    <span>{formatCompactMediaCount(article.viewsCount)} lượt đọc</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.readMinutes} phút</span>
                    {sharedArticleIds[article.id] && onOpenSocialTab && (
                      <>
                        <span aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={onOpenSocialTab}
                          className="font-semibold text-emerald-300 hover:text-emerald-200"
                        >
                          Đã share · Xem MXH →
                        </button>
                      </>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedArticleId(article.id)}
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl bg-white/[0.07] px-3 text-[11.5px] font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.1] hover:bg-white/[0.13] whitespace-nowrap"
                    >
                      <span>Xem chi tiết</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenShareModal(article)}
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl bg-fuchsia-500/18 px-2.5 text-[11.5px] font-semibold text-fuchsia-100 ring-1 ring-inset ring-fuchsia-400/38 hover:bg-fuchsia-500/28 whitespace-nowrap"
                    >
                      <Share2 className="h-3.5 w-3.5 shrink-0" />
                      <span>Share về trang cá nhân</span>
                    </button>

                    {onShareToDm && (
                      <button
                        type="button"
                        onClick={() =>
                          onShareToDm({
                            kind: 'news',
                            title: `${article.sourceOutlet}: ${article.headline}`,
                            summary:
                              article.subheadline ||
                              article.bodyParagraphs[0] ||
                              '',
                          })
                        }
                        className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl bg-emerald-500/18 px-2.5 text-[11.5px] font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-400/38 hover:bg-emerald-500/28 whitespace-nowrap"
                      >
                        <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>Gửi DM</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleBridgeArticle(article)}
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl bg-sky-500/20 px-2.5 text-[11.5px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/40 hover:bg-sky-500/30 whitespace-nowrap"
                    >
                      <BookOpenCheck className="h-3.5 w-3.5 shrink-0" />
                      <span>Đưa vào truyện</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    );
  },
);
