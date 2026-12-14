import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BadgeCheck,
  BookOpenCheck,
  Eye,
  Hash,
  Heart,
  MessageCircle,
  Quote,
  RefreshCw,
  Repeat2,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  ArkState,
  ShowbizPhoneState,
  ShowbizXPost,
  ShowbizXPostCategory,
  ShowbizXReply,
} from '../types/ark';
import { formatCompactMediaCount } from '../utils/showbizMediaEngine';
import { getShowbizMcProfile, makeShowbizHandle } from '../utils/showbizPhone';
import {
  buildSeedOrScanXPosts,
  buildXPostStoryBridgePrompt,
  getTrendingXHashtags,
  mergeXRepliesPreservingMc,
} from '../utils/showbizXRedditEngine';
import {
  generateXRepliesWithAi,
  generateXScanPostsWithAi,
  getCleanMcStageName,
  matchesXPost,
} from '../utils/showbizSocialAi';
import { getStoryClockStamp } from '../utils/storyClock';

interface ShowbizXAppProps {
  state: ArkState;
  phone: ShowbizPhoneState;
  onUpdatePhone: (updater: (prev: ShowbizPhoneState) => ShowbizPhoneState) => void;
  onBridgeToStory: (storyPrompt: string, options?: { autoSend?: boolean }) => void;
  onShowBanner?: (text: string, type?: 'info' | 'err') => void;
}

type XFilterKey = 'all' | ShowbizXPostCategory;

const X_CATEGORY_LABELS: Record<ShowbizXPostCategory, string> = {
  trending: 'Trending',
  music: 'Âm nhạc',
  rumor: 'Tin đồn',
  fanwar: 'Tranh luận',
  media: 'Báo chí',
  mc: 'Chính chủ',
  story_sync: 'Đồng bộ truyện',
};

export const ShowbizXApp: React.FC<ShowbizXAppProps> = React.memo(
  ({ state, phone, onUpdatePhone, onBridgeToStory, onShowBanner }) => {
    const mc = useMemo(
      () => getShowbizMcProfile(state),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [
        state.player,
        state.companions,
        state.activeCompanionId,
        state.activeStoryCompanionId,
        state.showbizPhone?.customDisplayName,
        state.showbizPhone?.customHandle,
      ],
    );

    const stamp = useMemo(
      () => getStoryClockStamp(state.memory?.storyClock),
      [state.memory?.storyClock],
    );

    const posts = phone.xPosts || [];
    const [filter, setFilter] = useState<XFilterKey>('all');
    const [activeHashtag, setActiveHashtag] = useState<string>('');
    const [composerText, setComposerText] = useState('');
    const [quotingPost, setQuotingPost] = useState<ShowbizXPost | null>(null);
    const [openReplies, setOpenReplies] = useState<Record<string, boolean>>({});
    const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
    const [reloadingPostId, setReloadingPostId] = useState<string | null>(null);
    const [replyLoadingPostId, setReplyLoadingPostId] = useState<string | null>(null);
    const replySubmitLockRef = useRef<string | null>(null);
    const [scanningX, setScanningX] = useState(false);

    // Auto-seed / auto-scan X timeline on mount or day rollover / story updates
    const initKeyRef = useRef<string>('');
    useEffect(() => {
      const key = `${stamp.dayKey}|${(state.turns || []).length}|${posts.length}`;
      if (initKeyRef.current === key) return;
      initKeyRef.current = key;
      const res = buildSeedOrScanXPosts(state, phone);
      if (res.changed || phone.xLastUpdatedDayKey !== stamp.dayKey) {
        onUpdatePhone((prev) => {
          const fresh = buildSeedOrScanXPosts(state, prev);
          return {
            ...prev,
            xPosts: fresh.posts,
            xLastUpdatedDayKey: stamp.dayKey,
          };
        });
      }
    }, [state, phone, stamp.dayKey, posts.length, onUpdatePhone]);

    const trendingHashtags = useMemo(
      () => getTrendingXHashtags(state, phone),
      [state, phone],
    );

    const filteredPosts = useMemo(() => {
      return posts.filter((p) => {
        if (filter !== 'all' && p.category !== filter) return false;
        if (activeHashtag) {
          const target = activeHashtag.replace(/^#/, '').toLowerCase();
          const hasTag =
            (p.hashtags || []).some((h) => String(h || '').replace(/^#/, '').toLowerCase() === target) ||
            String(p.content || '').toLowerCase().includes(`#${target}`);
          if (!hasTag) return false;
        }
        return true;
      });
    }, [posts, filter, activeHashtag]);

    const handleScanX = async () => {
      if (scanningX) return;
      setScanningX(true);
      try {
        const aiRes = await generateXScanPostsWithAi(state, phone);
        if (aiRes.ok && aiRes.posts.length > 0) {
          onUpdatePhone((prev) => {
            const existingSigs = new Set(
              (prev.xPosts || []).map((p) => String(p.content || '').slice(0, 44).toLowerCase()),
            );
            const freshUnique = aiRes.posts.filter(
              (p) => !existingSigs.has(String(p.content || '').slice(0, 44).toLowerCase()),
            );
            return {
              ...prev,
              xPosts: [...freshUnique, ...(prev.xPosts || [])].slice(0, 50),
              xLastUpdatedDayKey: stamp.dayKey,
              xScanNonce: (prev.xScanNonce || 0) + 1,
              stateRevision: (prev.stateRevision || 0) + 1,
            };
          });
          onShowBanner?.(
            `Đã quét +${aiRes.posts.length} bài đăng mới trên X từ Slot Điện thoại.`,
            'info',
          );
          return;
        }
        // Fallback an toàn nếu Proxy chưa sẵn sàng
        let added = 0;
        onUpdatePhone((prev) => {
          const res = buildSeedOrScanXPosts(state, prev, { forceScan: true });
          added = res.addedCount;
          return {
            ...prev,
            xPosts: res.posts,
            xLastUpdatedDayKey: stamp.dayKey,
            xScanNonce: (prev.xScanNonce || 0) + 1,
            stateRevision: (prev.stateRevision || 0) + 1,
          };
        });
        onShowBanner?.(
          added > 0
            ? `Đã quét thêm ${added} bài đăng mới trên X.`
            : aiRes.errorMessage || 'Dòng thời gian X đã được cập nhật.',
          aiRes.errorMessage && added === 0 ? 'err' : 'info',
        );
      } catch (err) {
        onShowBanner?.(
          err instanceof Error && err.message
            ? `Lỗi khi quét X: ${err.message}`
            : 'Không thể quét bài mới trên X lúc này.',
          'err',
        );
      } finally {
        setScanningX(false);
      }
    };

    const handlePublishPost = async () => {
      const text = composerText.trim();
      if (!text) return;
      const now = Date.now();
      const mcName = getCleanMcStageName(state);
      const mcHandle = mc.handle || makeShowbizHandle(mcName);
      const extractedTags = Array.from(
        new Set(
          (text.match(/#[A-Za-z0-9_À-ỹ]+/g) || []).map((t) => t.replace(/^#/, '')),
        ),
      ).slice(0, 6);

      const newPost: ShowbizXPost = {
        id: `xp_mc_${now}_${Math.random().toString(36).slice(2, 6)}`,
        authorName: mcName,
        authorHandle: mcHandle,
        authorRole: 'Nghệ sĩ chính chủ',
        verified: true,
        category: 'mc',
        content: text.slice(0, 560),
        ...(quotingPost
          ? {
              quotedAuthor: quotingPost.authorName,
              quotedHandle: quotingPost.authorHandle,
              quotedContent: String(quotingPost.content || '').slice(0, 220),
            }
          : {}),
        hashtags: extractedTags,
        likes: 120 + (now % 480),
        retweets: 18 + (now % 90),
        quotes: 5 + (now % 28),
        views: 4_200 + (now % 14_000),
        likedByMc: true,
        retweetedByMc: false,
        replies: [],
        storyDateLabel: stamp.dateLabel,
        storyDayKey: stamp.dayKey,
        createdAt: now,
        isMc: true,
      };

      onUpdatePhone((prev) => ({
        ...prev,
        xPosts: [
          newPost,
          ...(prev.xPosts || []).map((p) =>
            quotingPost && matchesXPost(p, quotingPost)
              ? { ...p, quotes: p.quotes + 1 }
              : p,
          ),
        ].slice(0, 50),
        xLastUpdatedDayKey: stamp.dayKey,
        stateRevision: (prev.stateRevision || 0) + 1,
      }));
      setComposerText('');
      setQuotingPost(null);
      setOpenReplies((prev) => ({ ...prev, [newPost.id]: true }));
      setReplyLoadingPostId(newPost.id);
      onShowBanner?.('Đã đăng bài lên X — đang tải phản ứng cộng đồng từ AI...', 'info');

      try {
        const aiRes = await generateXRepliesWithAi(state, phone, newPost, {
          mode: 'new_post',
        });
        if (aiRes.ok && aiRes.replies.length > 0) {
          onUpdatePhone((prev) => ({
            ...prev,
            xPosts: (prev.xPosts || []).map((p) =>
              matchesXPost(p, newPost)
                ? mergeXRepliesPreservingMc(p, aiRes.replies, { replaceAudience: false })
                : p,
            ),
            stateRevision: (prev.stateRevision || 0) + 1,
          }));
        } else if (aiRes.errorMessage) {
          onShowBanner?.(`Đã đăng bài lên X (chưa sinh được phản hồi AI: ${aiRes.errorMessage}).`, 'err');
        }
      } catch (err) {
        onShowBanner?.(
          err instanceof Error && err.message
            ? `Đã đăng bài lên X (lỗi phản hồi AI: ${err.message}).`
            : 'Đã đăng bài lên X nhưng không thể tải phản hồi AI.',
          'err',
        );
      } finally {
        setReplyLoadingPostId((cur) => (cur === newPost.id ? null : cur));
      }
    };

    const handleToggleLike = (postId: string) => {
      onUpdatePhone((prev) => ({
        ...prev,
        xPosts: (prev.xPosts || []).map((p) =>
          p.id === postId
            ? {
                ...p,
                likedByMc: !p.likedByMc,
                likes: Math.max(0, p.likes + (p.likedByMc ? -1 : 1)),
              }
            : p,
        ),
        stateRevision: (prev.stateRevision || 0) + 1,
      }));
    };

    const handleToggleRetweet = (postId: string) => {
      onUpdatePhone((prev) => ({
        ...prev,
        xPosts: (prev.xPosts || []).map((p) =>
          p.id === postId
            ? {
                ...p,
                retweetedByMc: !p.retweetedByMc,
                retweets: Math.max(0, p.retweets + (p.retweetedByMc ? -1 : 1)),
              }
            : p,
        ),
        stateRevision: (prev.stateRevision || 0) + 1,
      }));
    };

    const handleReloadReplies = async (post: ShowbizXPost) => {
      if (reloadingPostId === post.id) return;
      setReloadingPostId(post.id);
      setOpenReplies((prev) => ({ ...prev, [post.id]: true }));
      try {
        const aiRes = await generateXRepliesWithAi(state, phone, post, {
          mode: 'reload',
        });
        if (aiRes.ok && aiRes.replies.length > 0) {
          onUpdatePhone((prev) => ({
            ...prev,
            xPosts: (prev.xPosts || []).map((p) =>
              matchesXPost(p, post)
                ? mergeXRepliesPreservingMc(p, aiRes.replies, { replaceAudience: true })
                : p,
            ),
            stateRevision: (prev.stateRevision || 0) + 1,
          }));
          onShowBanner?.(
            `Đã tải +${aiRes.replies.length} bình luận mới trên X (giữ nguyên bình luận của bạn).`,
            'info',
          );
        } else {
          onShowBanner?.(
            aiRes.errorMessage || 'Chưa tải được bình luận mới từ Model Điện thoại.',
            'err',
          );
        }
      } catch (err) {
        onShowBanner?.(
          err instanceof Error && err.message
            ? `Lỗi khi Reload bình luận X: ${err.message}`
            : 'Không thể tải bình luận mới trên X lúc này.',
          'err',
        );
      } finally {
        setReloadingPostId((cur) => (cur === post.id ? null : cur));
      }
    };

    const handleSubmitReply = async (post: ShowbizXPost) => {
      if (replySubmitLockRef.current === post.id || replyLoadingPostId === post.id) {
        return;
      }
      const text = (replyDrafts[post.id] || '').trim();
      if (!text) return;
      replySubmitLockRef.current = post.id;
      const now = Date.now();
      const mcName = getCleanMcStageName(state);
      const mcHandle = mc.handle || makeShowbizHandle(mcName);
      const reply: ShowbizXReply = {
        id: `xr_mc_${now}_${Math.random().toString(36).slice(2, 6)}`,
        authorName: mcName,
        authorHandle: mcHandle,
        badge: 'Chính chủ',
        text: text.slice(0, 320),
        likes: 28 + (now % 90),
        isMc: true,
        createdAt: now,
        storyDateLabel: stamp.dateLabel,
      };
      const optimisticPost: ShowbizXPost = {
        ...post,
        replies: [reply, ...(post.replies || [])].slice(0, 28),
      };
      onUpdatePhone((prev) => ({
        ...prev,
        xPosts: (prev.xPosts || []).map((p) =>
          matchesXPost(p, post)
            ? { ...p, replies: [reply, ...(p.replies || [])].slice(0, 28) }
            : p,
        ),
        stateRevision: (prev.stateRevision || 0) + 1,
      }));
      setReplyDrafts((prev) => ({ ...prev, [post.id]: '' }));
      setOpenReplies((prev) => ({ ...prev, [post.id]: true }));
      setReplyLoadingPostId(post.id);

      try {
        const aiRes = await generateXRepliesWithAi(state, phone, optimisticPost, {
          mode: 'mc_reply',
          latestMcText: text,
        });
        if (aiRes.ok && aiRes.replies.length > 0) {
          onUpdatePhone((prev) => ({
            ...prev,
            xPosts: (prev.xPosts || []).map((p) =>
              matchesXPost(p, post)
                ? mergeXRepliesPreservingMc(p, aiRes.replies, { replaceAudience: false })
                : p,
            ),
            stateRevision: (prev.stateRevision || 0) + 1,
          }));
        } else if (aiRes.errorMessage) {
          onShowBanner?.(
            `Đã gửi reply trên X (chưa sinh được phản hồi AI: ${aiRes.errorMessage}).`,
            'err',
          );
        }
      } catch (err) {
        onShowBanner?.(
          err instanceof Error && err.message
            ? `Lỗi khi lấy phản hồi X: ${err.message}`
            : 'Không thể tải phản hồi AI trên X lúc này.',
          'err',
        );
      } finally {
        if (replySubmitLockRef.current === post.id) {
          replySubmitLockRef.current = null;
        }
        setReplyLoadingPostId((cur) => (cur === post.id ? null : cur));
      }
    };

    return (
      <div className="space-y-3">
        {/* X Header + Trending Hashtags */}
        <div className="rounded-2xl border border-slate-400/20 bg-gradient-to-br from-[#0d111a] via-[#0b101d] to-[#111827] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black text-base font-black text-white ring-1 ring-white/20">
                𝕏
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white">
                  X · Dòng thời gian Showbiz
                </h3>
                <p className="text-[11px] text-slate-400">
                  Tin nhanh, retweet/quote, trending hashtag & phản ứng fan toàn cầu · {stamp.dateStr}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleScanX}
              disabled={scanningX}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-sky-500/20 px-2.5 text-[11px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/35 hover:bg-sky-500/30 disabled:opacity-50 whitespace-nowrap"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${scanningX ? 'animate-spin' : ''}`} />
              <span>{scanningX ? 'Đang quét X...' : 'Quét X mới'}</span>
            </button>
          </div>

          {/* Trending Hashtags Strip */}
          {trendingHashtags.length > 0 && (
            <div className="mobile-h-tabs mt-2.5 gap-1.5">
              {activeHashtag && (
                <button
                  type="button"
                  onClick={() => setActiveHashtag('')}
                  className="inline-flex min-h-[28px] shrink-0 items-center gap-1 rounded-lg bg-rose-500/20 px-2 text-[10.5px] font-semibold text-rose-200 ring-1 ring-rose-400/35 whitespace-nowrap"
                >
                  <X className="h-3 w-3" />
                  <span>Bỏ lọc #{activeHashtag}</span>
                </button>
              )}
              {trendingHashtags.map((item) => {
                const clean = item.tag.replace(/^#/, '');
                const selected = activeHashtag.toLowerCase() === clean.toLowerCase();
                return (
                  <button
                    key={item.tag}
                    type="button"
                    onClick={() =>
                      setActiveHashtag(selected ? '' : clean)
                    }
                    className={`inline-flex min-h-[28px] shrink-0 items-center gap-1 rounded-lg px-2 text-[10.5px] font-semibold whitespace-nowrap transition-colors ${
                      selected
                        ? 'bg-sky-500/30 text-white ring-1 ring-sky-400/50'
                        : 'bg-white/[0.05] text-sky-200/90 ring-1 ring-white/[0.07] hover:bg-white/[0.1]'
                    }`}
                  >
                    <Hash className="h-3 w-3 text-sky-400 shrink-0" />
                    <span>{clean}</span>
                    <span className="text-[9.5px] text-slate-400 tabular-nums">
                      {item.postsLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Category Filters */}
          <div className="mobile-h-tabs mt-2 gap-1.5">
            {(
              [
                { id: 'all', label: `Tất cả (${posts.length})` },
                { id: 'trending', label: 'Trending' },
                { id: 'music', label: 'Âm nhạc' },
                { id: 'rumor', label: 'Tin đồn' },
                { id: 'fanwar', label: 'Tranh luận' },
                { id: 'media', label: 'Báo chí' },
                { id: 'story_sync', label: 'Từ truyện' },
                { id: 'mc', label: `Bài của ${mc.name}` },
              ] as Array<{ id: XFilterKey; label: string }>
            ).map((chip) => {
              const active = filter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setFilter(chip.id)}
                  className={`inline-flex min-h-[30px] shrink-0 items-center rounded-lg px-2.5 text-[11px] font-semibold whitespace-nowrap ${
                    active
                      ? 'bg-white text-slate-950'
                      : 'bg-[#090f1d] text-slate-400 ring-1 ring-white/[0.06] hover:text-slate-200'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Composer */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#101829] p-3 space-y-2">
          {quotingPost && (
            <div className="flex items-start justify-between gap-2 rounded-xl border border-sky-400/25 bg-[#090f1d] px-2.5 py-2 text-[11px]">
              <div className="min-w-0">
                <div className="font-bold text-sky-300">
                  Đang Quote bài của {quotingPost.authorName} ({quotingPost.authorHandle})
                </div>
                <p className="mt-0.5 line-clamp-2 text-slate-300">
                  {quotingPost.content}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuotingPost(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
          <textarea
            rows={2}
            value={composerText}
            onChange={(e) => setComposerText(e.target.value)}
            placeholder={`Chuyện gì đang xảy ra, ${mc.name}? (Gõ #hashtag để lên xu hướng)`}
            className="w-full resize-none rounded-xl bg-[#090f1d] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-sky-400/50"
          />
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] text-slate-400">
              Đăng dưới tên <strong className="text-slate-200">{mc.name}</strong> ({mc.handle || makeShowbizHandle(mc.name)})
            </span>
            <button
              type="button"
              disabled={!composerText.trim()}
              onClick={handlePublishPost}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 text-xs font-bold text-white hover:bg-sky-400 disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{quotingPost ? 'Đăng Quote' : 'Đăng bài X'}</span>
            </button>
          </div>
        </div>

        {/* Feed Posts */}
        {filteredPosts.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.07] bg-[#101829] p-5 text-center text-xs text-slate-400">
            Chưa có bài đăng X nào khớp bộ lọc hiện tại.
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredPosts.map((post) => {
              const repliesOpen = Boolean(openReplies[post.id]);
              return (
                <article
                  key={post.id}
                  className="rounded-2xl border border-white/[0.08] bg-[#101829] p-3 space-y-2"
                >
                  {/* Author Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1">
                        <span className="truncate text-xs font-extrabold text-white">
                          {post.authorName}
                        </span>
                        {post.verified && (
                          <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                        )}
                        <span className="truncate text-[11px] text-slate-400">
                          {post.authorHandle}
                        </span>
                        <span className="text-[10px] text-slate-500">·</span>
                        <span className="text-[10.5px] text-slate-400">
                          {post.storyDateLabel}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400">{post.authorRole}</div>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-1.5 py-0.5 text-[9.5px] font-bold ${
                        post.category === 'story_sync'
                          ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/35'
                          : post.category === 'mc'
                            ? 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/35'
                            : 'bg-white/[0.06] text-slate-300'
                      }`}
                    >
                      {X_CATEGORY_LABELS[post.category]}
                    </span>
                  </div>

                  {/* Body */}
                  <p className="whitespace-pre-line text-xs leading-relaxed text-slate-100">
                    {post.content}
                  </p>

                  {/* Quote Block */}
                  {post.quotedContent && (
                    <div className="rounded-xl border border-white/[0.08] bg-[#090f1d] p-2.5 text-[11px]">
                      <div className="font-bold text-slate-200">
                        {post.quotedAuthor || 'Tài khoản X'}{' '}
                        <span className="font-normal text-slate-400">
                          {post.quotedHandle || ''}
                        </span>
                      </div>
                      <p className="mt-1 text-slate-300 leading-relaxed">
                        {post.quotedContent}
                      </p>
                    </div>
                  )}

                  {/* Hashtags */}
                  {(post.hashtags || []).length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {(post.hashtags || []).map((tag) => (
                        <button
                          key={`${post.id}_${tag}`}
                          type="button"
                          onClick={() => setActiveHashtag(String(tag || '').replace(/^#/, ''))}
                          className="text-[11px] font-semibold text-sky-400 hover:underline"
                        >
                          #{String(tag || '').replace(/^#/, '')}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Engagement Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-white/[0.06] pt-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenReplies((prev) => ({
                            ...prev,
                            [post.id]: !prev[post.id],
                          }))
                        }
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-white/[0.05] px-2 text-[11px] font-semibold text-slate-300 hover:bg-white/[0.1] tabular-nums"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>{(post.replies || []).length}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleRetweet(post.id)}
                        className={`inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2 text-[11px] font-semibold tabular-nums ${
                          post.retweetedByMc
                            ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/35'
                            : 'bg-white/[0.05] text-slate-300 hover:bg-white/[0.1]'
                        }`}
                      >
                        <Repeat2 className="h-3.5 w-3.5" />
                        <span>{formatCompactMediaCount(post.retweets)}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setQuotingPost(post)}
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-white/[0.05] px-2 text-[11px] font-semibold text-slate-300 hover:bg-white/[0.1] tabular-nums"
                      >
                        <Quote className="h-3 w-3" />
                        <span>{formatCompactMediaCount(post.quotes)}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleLike(post.id)}
                        className={`inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2 text-[11px] font-semibold tabular-nums ${
                          post.likedByMc
                            ? 'bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/35'
                            : 'bg-white/[0.05] text-slate-300 hover:bg-white/[0.1]'
                        }`}
                      >
                        <Heart
                          className={`h-3.5 w-3.5 ${post.likedByMc ? 'fill-current' : ''}`}
                        />
                        <span>{formatCompactMediaCount(post.likes)}</span>
                      </button>

                      <span className="inline-flex items-center gap-1 px-1 text-[10.5px] text-slate-400 tabular-nums">
                        <Eye className="h-3 w-3" />
                        {formatCompactMediaCount(post.views)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onBridgeToStory(
                          buildXPostStoryBridgePrompt(post, mc.name || 'Wavy'),
                          { autoSend: true },
                        )
                      }
                      className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-sky-500/18 px-2.5 text-[11px] font-semibold text-sky-100 ring-1 ring-sky-400/35 hover:bg-sky-500/28 whitespace-nowrap"
                    >
                      <BookOpenCheck className="h-3.5 w-3.5" />
                      <span>Vào truyện</span>
                    </button>
                  </div>

                  {/* Replies Drawer */}
                  {repliesOpen && (
                    <div className="space-y-2 rounded-xl border border-white/[0.07] bg-[#090f1d] p-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-200">
                          Bình luận & tranh luận ({(post.replies || []).length})
                          {(reloadingPostId === post.id || replyLoadingPostId === post.id) && (
                            <span className="ml-1.5 text-[10px] font-medium text-sky-300">
                              · Đang gọi AI...
                            </span>
                          )}
                        </span>
                        <button
                          type="button"
                          disabled={reloadingPostId === post.id}
                          onClick={() => handleReloadReplies(post)}
                          className="inline-flex min-h-[28px] items-center gap-1 rounded-lg bg-white/[0.06] px-2 text-[10.5px] font-semibold text-slate-300 hover:bg-white/[0.12] disabled:opacity-50"
                        >
                          {reloadingPostId === post.id ? (
                            <RefreshCw className="h-3 w-3 animate-spin text-sky-300" />
                          ) : (
                            <Sparkles className="h-3 w-3" />
                          )}
                          <span>{reloadingPostId === post.id ? 'Đang tải...' : 'Reload BL'}</span>
                        </button>
                      </div>

                      <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-0.5">
                        {(post.replies || []).map((r) => (
                          <div
                            key={r.id}
                            className={`rounded-lg px-2.5 py-2 text-xs ${
                              r.isMc
                                ? 'bg-sky-500/12 ring-1 ring-sky-400/30'
                                : 'bg-[#101829] ring-1 ring-white/[0.05]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex min-w-0 items-center gap-1.5">
                                <span className="truncate text-[11px] font-bold text-white">
                                  {r.authorName}
                                </span>
                                <span className="truncate text-[10px] text-slate-400">
                                  {r.authorHandle}
                                </span>
                                {r.badge && (
                                  <span className="shrink-0 rounded bg-white/[0.08] px-1.5 py-0.5 text-[9.5px] font-semibold text-sky-200">
                                    {r.badge}
                                  </span>
                                )}
                              </div>
                              <span className="shrink-0 text-[10px] text-slate-400 tabular-nums">
                                ♥ {formatCompactMediaCount(r.likes)}
                              </span>
                            </div>
                            <p className="mt-1 text-[11.5px] leading-relaxed text-slate-200">
                              {r.text}
                            </p>
                          </div>
                        ))}
                      </div>

                      {/* Reply Input */}
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={replyDrafts[post.id] || ''}
                          disabled={replyLoadingPostId === post.id}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({
                              ...prev,
                              [post.id]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              void handleSubmitReply(post);
                            }
                          }}
                          placeholder={`Trả lời ${post.authorHandle}...`}
                          className="min-h-[36px] min-w-0 flex-1 rounded-xl bg-[#101829] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-sky-400/50 disabled:opacity-60"
                        />
                        <button
                          type="button"
                          disabled={
                            !(replyDrafts[post.id] || '').trim() ||
                            replyLoadingPostId === post.id
                          }
                          onClick={() => void handleSubmitReply(post)}
                          className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl bg-sky-500/25 px-3 text-xs font-semibold text-white ring-1 ring-sky-400/35 hover:bg-sky-500/35 disabled:opacity-40"
                        >
                          <Send className="h-3.5 w-3.5" />
                          <span>Gửi</span>
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    );
  },
);
ShowbizXApp.displayName = 'ShowbizXApp';
