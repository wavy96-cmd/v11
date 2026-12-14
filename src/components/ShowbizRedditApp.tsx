import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowBigDown,
  ArrowBigUp,
  BookOpenCheck,
  MessageSquare,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  ArkState,
  ShowbizPhoneState,
  ShowbizRedditComment,
  ShowbizRedditPost,
} from '../types/ark';
import { formatCompactMediaCount } from '../utils/showbizMediaEngine';
import { getShowbizMcProfile, makeShowbizHandle } from '../utils/showbizPhone';
import {
  buildRedditPostStoryBridgePrompt,
  buildSeedOrScanRedditPosts,
  mergeRedditCommentsPreservingMc,
  SHOWBIZ_SUBREDDITS,
} from '../utils/showbizXRedditEngine';
import {
  generateRedditCommentsWithAi,
  generateRedditScanPostsWithAi,
  getCleanMcStageName,
  matchesRedditPost,
} from '../utils/showbizSocialAi';
import { getStoryClockStamp } from '../utils/storyClock';

interface ShowbizRedditAppProps {
  state: ArkState;
  phone: ShowbizPhoneState;
  onUpdatePhone: (updater: (prev: ShowbizPhoneState) => ShowbizPhoneState) => void;
  onBridgeToStory: (storyPrompt: string, options?: { autoSend?: boolean }) => void;
  onShowBanner?: (text: string, type?: 'info' | 'err') => void;
}

const FLAIR_PRESETS = [
  'Discussion',
  'FRESH',
  'Chart Analysis',
  'Tea / Rumor',
  'Megathread',
  'AMA / Official',
];

export const ShowbizRedditApp: React.FC<ShowbizRedditAppProps> = React.memo(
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

    const subredditChoices = useMemo(
      () => SHOWBIZ_SUBREDDITS.filter((s) => s !== 'all'),
      [],
    );
    const posts = phone.redditPosts || [];
    const [activeSub, setActiveSub] = useState<string>('all');
    const [composerOpen, setComposerOpen] = useState(false);
    const [newSubreddit, setNewSubreddit] = useState<string>(
      SHOWBIZ_SUBREDDITS[1] || 'r/hiphopheads',
    );
    const [newFlair, setNewFlair] = useState<string>('Discussion');
    const [newTitle, setNewTitle] = useState('');
    const [newBody, setNewBody] = useState('');
    const [openThreads, setOpenThreads] = useState<Record<string, boolean>>({});
    const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
    const [reloadingPostId, setReloadingPostId] = useState<string | null>(null);
    const [commentLoadingPostId, setCommentLoadingPostId] = useState<string | null>(null);
    const commentSubmitLockRef = useRef<string | null>(null);
    const [scanningReddit, setScanningReddit] = useState(false);

    // Auto-seed / auto-scan Reddit communities on mount or day rollover / story updates
    const initKeyRef = useRef<string>('');
    useEffect(() => {
      const key = `${stamp.dayKey}|${(state.turns || []).length}|${posts.length}`;
      if (initKeyRef.current === key) return;
      initKeyRef.current = key;
      const res = buildSeedOrScanRedditPosts(state, phone);
      if (res.changed || phone.redditLastUpdatedDayKey !== stamp.dayKey) {
        onUpdatePhone((prev) => {
          const fresh = buildSeedOrScanRedditPosts(state, prev);
          return {
            ...prev,
            redditPosts: fresh.posts,
            redditLastUpdatedDayKey: stamp.dayKey,
          };
        });
      }
    }, [state, phone, stamp.dayKey, posts.length, onUpdatePhone]);

    const filteredPosts = useMemo(() => {
      if (activeSub === 'all') return posts;
      return posts.filter((p) => p.subreddit === activeSub);
    }, [posts, activeSub]);

    const handleScanReddit = async () => {
      if (scanningReddit) return;
      setScanningReddit(true);
      try {
        const aiRes = await generateRedditScanPostsWithAi(state, phone);
        if (aiRes.ok && aiRes.posts.length > 0) {
          onUpdatePhone((prev) => {
            const existingSigs = new Set(
              (prev.redditPosts || []).map((p) => String(p.title || '').slice(0, 44).toLowerCase()),
            );
            const freshUnique = aiRes.posts.filter(
              (p) => !existingSigs.has(String(p.title || '').slice(0, 44).toLowerCase()),
            );
            return {
              ...prev,
              redditPosts: [...freshUnique, ...(prev.redditPosts || [])].slice(0, 45),
              redditLastUpdatedDayKey: stamp.dayKey,
              redditScanNonce: (prev.redditScanNonce || 0) + 1,
              stateRevision: (prev.stateRevision || 0) + 1,
            };
          });
          onShowBanner?.(
            `Đã quét +${aiRes.posts.length} thread Reddit mới từ Slot Điện thoại.`,
            'info',
          );
          return;
        }
        let added = 0;
        onUpdatePhone((prev) => {
          const res = buildSeedOrScanRedditPosts(state, prev, { forceScan: true });
          added = res.addedCount;
          return {
            ...prev,
            redditPosts: res.posts,
            redditLastUpdatedDayKey: stamp.dayKey,
            redditScanNonce: (prev.redditScanNonce || 0) + 1,
            stateRevision: (prev.stateRevision || 0) + 1,
          };
        });
        onShowBanner?.(
          added > 0
            ? `Đã quét thêm ${added} thread thảo luận mới trên Reddit.`
            : aiRes.errorMessage || 'Các subreddit đã được làm mới.',
          aiRes.errorMessage && added === 0 ? 'err' : 'info',
        );
      } catch (err) {
        onShowBanner?.(
          err instanceof Error && err.message
            ? `Lỗi khi quét Reddit: ${err.message}`
            : 'Không thể quét bài mới trên Reddit lúc này.',
          'err',
        );
      } finally {
        setScanningReddit(false);
      }
    };

    const handleVote = (postId: string, dir: 1 | -1) => {
      onUpdatePhone((prev) => ({
        ...prev,
        redditPosts: (prev.redditPosts || []).map((p) => {
          if (p.id !== postId) return p;
          const prevVote = p.userVote || 0;
          const nextVote: 1 | -1 | 0 = prevVote === dir ? 0 : dir;
          const delta = nextVote - prevVote;
          return {
            ...p,
            userVote: nextVote,
            upvotes: p.upvotes + delta,
          };
        }),
        stateRevision: (prev.stateRevision || 0) + 1,
      }));
    };

    const handlePublishThread = async () => {
      const cleanTitle = newTitle.trim();
      const cleanBody = newBody.trim();
      if (!cleanTitle || !cleanBody) return;
      const now = Date.now();
      const mcName = getCleanMcStageName(state);
      const mcRedditUser = `u/${(mc.handle || makeShowbizHandle(mcName)).replace(/^@/, '')}`;

      const post: ShowbizRedditPost = {
        id: `rd_mc_${now}_${Math.random().toString(36).slice(2, 6)}`,
        subreddit: newSubreddit,
        flair: newFlair,
        title: cleanTitle.slice(0, 220),
        authorHandle: mcRedditUser,
        body: cleanBody.slice(0, 1200),
        upvotes: 18 + (now % 90),
        upvoteRatio: 94,
        userVote: 1,
        comments: [],
        storyDateLabel: stamp.dateLabel,
        storyDayKey: stamp.dayKey,
        createdAt: now,
        isMc: true,
      };

      onUpdatePhone((prev) => ({
        ...prev,
        redditPosts: [post, ...(prev.redditPosts || [])].slice(0, 45),
        redditLastUpdatedDayKey: stamp.dayKey,
        stateRevision: (prev.stateRevision || 0) + 1,
      }));
      setNewTitle('');
      setNewBody('');
      setComposerOpen(false);
      setActiveSub('all');
      setOpenThreads((prev) => ({ ...prev, [post.id]: true }));
      setCommentLoadingPostId(post.id);
      onShowBanner?.(`Đã đăng thread vào ${newSubreddit} — đang tải bình luận cộng đồng từ AI...`, 'info');

      try {
        const aiRes = await generateRedditCommentsWithAi(state, phone, post, {
          mode: 'new_post',
        });
        if (aiRes.ok && aiRes.comments.length > 0) {
          onUpdatePhone((prev) => ({
            ...prev,
            redditPosts: (prev.redditPosts || []).map((p) =>
              matchesRedditPost(p, post)
                ? mergeRedditCommentsPreservingMc(p, aiRes.comments, { replaceAudience: false })
                : p,
            ),
            stateRevision: (prev.stateRevision || 0) + 1,
          }));
        } else if (aiRes.errorMessage) {
          onShowBanner?.(`Đã đăng thread (chưa sinh được bình luận AI: ${aiRes.errorMessage}).`, 'err');
        }
      } catch (err) {
        onShowBanner?.(
          err instanceof Error && err.message
            ? `Đã đăng thread (lỗi bình luận AI: ${err.message}).`
            : 'Đã đăng thread nhưng không thể tải bình luận AI.',
          'err',
        );
      } finally {
        setCommentLoadingPostId((cur) => (cur === post.id ? null : cur));
      }
    };

    const handleReloadComments = async (post: ShowbizRedditPost) => {
      if (reloadingPostId === post.id) return;
      setReloadingPostId(post.id);
      setOpenThreads((prev) => ({ ...prev, [post.id]: true }));
      try {
        const aiRes = await generateRedditCommentsWithAi(state, phone, post, {
          mode: 'reload',
        });
        if (aiRes.ok && aiRes.comments.length > 0) {
          onUpdatePhone((prev) => ({
            ...prev,
            redditPosts: (prev.redditPosts || []).map((p) =>
              matchesRedditPost(p, post)
                ? mergeRedditCommentsPreservingMc(p, aiRes.comments, { replaceAudience: true })
                : p,
            ),
            stateRevision: (prev.stateRevision || 0) + 1,
          }));
          onShowBanner?.(
            `Đã tải +${aiRes.comments.length} bình luận Reddit mới (giữ nguyên bình luận của bạn).`,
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
            ? `Lỗi khi Reload bình luận Reddit: ${err.message}`
            : 'Không thể tải bình luận Reddit mới lúc này.',
          'err',
        );
      } finally {
        setReloadingPostId((cur) => (cur === post.id ? null : cur));
      }
    };

    const handleSubmitComment = async (post: ShowbizRedditPost) => {
      if (
        commentSubmitLockRef.current === post.id ||
        commentLoadingPostId === post.id
      ) {
        return;
      }
      const text = (commentDrafts[post.id] || '').trim();
      if (!text) return;
      commentSubmitLockRef.current = post.id;
      const now = Date.now();
      const mcName = getCleanMcStageName(state);
      const mcRedditUser = `u/${(mc.handle || makeShowbizHandle(mcName)).replace(/^@/, '')}`;
      const cm: ShowbizRedditComment = {
        id: `rd_mc_c_${now}_${Math.random().toString(36).slice(2, 6)}`,
        authorHandle: mcRedditUser,
        flair: 'Verified Artist',
        text: text.slice(0, 520),
        upvotes: 16 + (now % 64),
        isMc: true,
        createdAt: now,
        storyDateLabel: stamp.dateLabel,
      };
      const optimisticPost: ShowbizRedditPost = {
        ...post,
        comments: [cm, ...(post.comments || [])].slice(0, 32),
      };
      onUpdatePhone((prev) => ({
        ...prev,
        redditPosts: (prev.redditPosts || []).map((p) =>
          matchesRedditPost(p, post)
            ? { ...p, comments: [cm, ...(p.comments || [])].slice(0, 32) }
            : p,
        ),
        stateRevision: (prev.stateRevision || 0) + 1,
      }));
      setCommentDrafts((prev) => ({ ...prev, [post.id]: '' }));
      setOpenThreads((prev) => ({ ...prev, [post.id]: true }));
      setCommentLoadingPostId(post.id);

      try {
        const aiRes = await generateRedditCommentsWithAi(state, phone, optimisticPost, {
          mode: 'mc_comment',
          latestMcText: text,
        });
        if (aiRes.ok && aiRes.comments.length > 0) {
          onUpdatePhone((prev) => ({
            ...prev,
            redditPosts: (prev.redditPosts || []).map((p) =>
              matchesRedditPost(p, post)
                ? mergeRedditCommentsPreservingMc(p, aiRes.comments, { replaceAudience: false })
                : p,
            ),
            stateRevision: (prev.stateRevision || 0) + 1,
          }));
        } else if (aiRes.errorMessage) {
          onShowBanner?.(
            `Đã gửi bình luận Reddit (chưa tải được phản hồi AI: ${aiRes.errorMessage}).`,
            'err',
          );
        }
      } catch (err) {
        onShowBanner?.(
          err instanceof Error && err.message
            ? `Lỗi khi tải phản hồi Reddit: ${err.message}`
            : 'Không thể tải phản hồi Reddit lúc này.',
          'err',
        );
      } finally {
        if (commentSubmitLockRef.current === post.id) {
          commentSubmitLockRef.current = null;
        }
        setCommentLoadingPostId((cur) => (cur === post.id ? null : cur));
      }
    };

    return (
      <div className="space-y-3">
        {/* Reddit Header */}
        <div className="rounded-2xl border border-orange-400/20 bg-gradient-to-br from-[#23140e] via-[#101829] to-[#0f172a] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-red-600 text-sm font-black text-white shadow-sm">
                r/
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white">
                  Reddit · Cộng đồng Âm nhạc & Showbiz
                </h3>
                <p className="text-[11px] text-slate-300">
                  Phân tích BXH, soi hint, review nhạc sâu & drama theo subreddit · {stamp.dateStr}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setComposerOpen((v) => !v)}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-orange-500/25 px-2.5 text-[11px] font-semibold text-orange-100 ring-1 ring-inset ring-orange-400/40 hover:bg-orange-500/35 whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Lập Thread</span>
              </button>
              <button
                type="button"
                onClick={handleScanReddit}
                disabled={scanningReddit}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-white/[0.08] px-2.5 text-[11px] font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.1] hover:bg-white/[0.14] disabled:opacity-50 whitespace-nowrap"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${scanningReddit ? 'animate-spin' : ''}`} />
                <span>{scanningReddit ? 'Đang quét...' : 'Quét mới'}</span>
              </button>
            </div>
          </div>

          {/* Subreddit Tabs */}
          <div className="mobile-h-tabs mt-2.5 gap-1.5">
            <button
              type="button"
              onClick={() => setActiveSub('all')}
              className={`inline-flex min-h-[30px] shrink-0 items-center rounded-lg px-2.5 text-[11px] font-semibold whitespace-nowrap ${
                activeSub === 'all'
                  ? 'bg-orange-500 text-white'
                  : 'bg-[#090f1d] text-slate-300 ring-1 ring-white/[0.06] hover:text-white'
              }`}
            >
              Tất cả ({posts.length})
            </button>
            {subredditChoices.map((sub) => {
              const active = activeSub === sub;
              const cnt = posts.filter((p) => p.subreddit === sub).length;
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setActiveSub(sub)}
                  className={`inline-flex min-h-[30px] shrink-0 items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold whitespace-nowrap ${
                    active
                      ? 'bg-orange-500 text-white'
                      : 'bg-[#090f1d] text-slate-300 ring-1 ring-white/[0.06] hover:text-white'
                  }`}
                >
                  <span>{sub}</span>
                  {cnt > 0 && (
                    <span className="text-[10px] opacity-80 tabular-nums">({cnt})</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Thread Composer */}
        {composerOpen && (
          <div className="space-y-2 rounded-2xl border border-orange-400/25 bg-[#101829] p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-orange-200">
                Tạo bài thảo luận Reddit mới
              </span>
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newSubreddit}
                onChange={(e) => setNewSubreddit(e.target.value)}
                className="min-h-[36px] rounded-xl bg-[#090f1d] px-2.5 text-xs text-slate-100 ring-1 ring-white/[0.08]"
              >
                {subredditChoices.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <select
                value={newFlair}
                onChange={(e) => setNewFlair(e.target.value)}
                className="min-h-[36px] rounded-xl bg-[#090f1d] px-2.5 text-xs text-slate-100 ring-1 ring-white/[0.08]"
              >
                {FLAIR_PRESETS.map((fl) => (
                  <option key={fl} value={fl}>
                    {fl}
                  </option>
                ))}
              </select>
            </div>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Tiêu đề thread (VD: [FRESH] Phân tích cấu trúc beat album mới...)"
              className="min-h-[38px] w-full rounded-xl bg-[#090f1d] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-white/[0.08] focus:outline-none focus:ring-orange-400/50"
            />
            <textarea
              rows={3}
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              placeholder="Nội dung phân tích, nhận định hoặc câu hỏi thảo luận..."
              className="w-full resize-none rounded-xl bg-[#090f1d] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-white/[0.08] focus:outline-none focus:ring-orange-400/50"
            />
            <div className="flex justify-end">
              <button
                type="button"
                disabled={!newTitle.trim() || !newBody.trim()}
                onClick={handlePublishThread}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 text-xs font-bold text-white hover:bg-orange-500 disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Đăng lên {newSubreddit}</span>
              </button>
            </div>
          </div>
        )}

        {/* Reddit Thread List */}
        {filteredPosts.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.07] bg-[#101829] p-5 text-center text-xs text-slate-400">
            Chưa có bài thảo luận nào trong subreddit này.
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredPosts.map((post) => {
              const isOpen = Boolean(openThreads[post.id]);
              return (
                <article
                  key={post.id}
                  className="rounded-2xl border border-white/[0.08] bg-[#101829] p-3 space-y-2"
                >
                  {/* Meta Header */}
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                      <span className="font-extrabold text-orange-300">
                        {post.subreddit}
                      </span>
                      <span className="text-slate-500">·</span>
                      <span className="text-slate-400">Đăng bởi {post.authorHandle}</span>
                      <span className="text-slate-500">·</span>
                      <span className="text-slate-400">{post.storyDateLabel}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="rounded-md bg-orange-500/18 px-1.5 py-0.5 text-[9.5px] font-bold text-orange-200 ring-1 ring-orange-400/30">
                        {post.flair}
                      </span>
                      {post.sourceTurnId && (
                        <span className="rounded-md bg-emerald-500/20 px-1.5 py-0.5 text-[9.5px] font-bold text-emerald-200 ring-1 ring-emerald-400/30">
                          Truyện
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Body */}
                  <h4 className="text-[13px] font-extrabold leading-snug text-white">
                    {post.title}
                  </h4>
                  <p className="whitespace-pre-line text-xs leading-relaxed text-slate-300">
                    {post.body}
                  </p>

                  {/* Vote + Action Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-white/[0.06] pt-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {/* Upvote / Downvote Pill */}
                      <div className="inline-flex min-h-[32px] items-center rounded-lg bg-[#090f1d] ring-1 ring-white/[0.08]">
                        <button
                          type="button"
                          onClick={() => handleVote(post.id, 1)}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-l-lg transition-colors ${
                            post.userVote === 1
                              ? 'bg-orange-500/25 text-orange-300'
                              : 'text-slate-400 hover:text-orange-300'
                          }`}
                          aria-label="Upvote"
                        >
                          <ArrowBigUp className="h-4 w-4" />
                        </button>
                        <span className="px-1.5 text-[11px] font-extrabold text-slate-100 tabular-nums">
                          {formatCompactMediaCount(post.upvotes)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleVote(post.id, -1)}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-r-lg transition-colors ${
                            post.userVote === -1
                              ? 'bg-indigo-500/25 text-indigo-300'
                              : 'text-slate-400 hover:text-indigo-300'
                          }`}
                          aria-label="Downvote"
                        >
                          <ArrowBigDown className="h-4 w-4" />
                        </button>
                      </div>

                      <span className="text-[10.5px] text-slate-400 tabular-nums">
                        {post.upvoteRatio}% upvoted
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          setOpenThreads((prev) => ({
                            ...prev,
                            [post.id]: !prev[post.id],
                          }))
                        }
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 text-[11px] font-semibold text-slate-200 hover:bg-white/[0.12] tabular-nums"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        <span>{(post.comments || []).length} bình luận</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onBridgeToStory(
                          buildRedditPostStoryBridgePrompt(post, mc.name || 'Wavy'),
                          { autoSend: true },
                        )
                      }
                      className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-sky-500/18 px-2.5 text-[11px] font-semibold text-sky-100 ring-1 ring-sky-400/35 hover:bg-sky-500/28 whitespace-nowrap"
                    >
                      <BookOpenCheck className="h-3.5 w-3.5" />
                      <span>Vào truyện</span>
                    </button>
                  </div>

                  {/* Comments Drawer */}
                  {isOpen && (
                    <div className="space-y-2 rounded-xl border border-white/[0.07] bg-[#090f1d] p-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-200">
                          Bình luận phân tích ({(post.comments || []).length})
                          {(reloadingPostId === post.id || commentLoadingPostId === post.id) && (
                            <span className="ml-1.5 text-[10px] font-medium text-orange-300">
                              · Đang gọi AI...
                            </span>
                          )}
                        </span>
                        <button
                          type="button"
                          disabled={reloadingPostId === post.id}
                          onClick={() => handleReloadComments(post)}
                          className="inline-flex min-h-[28px] items-center gap-1 rounded-lg bg-white/[0.06] px-2 text-[10.5px] font-semibold text-slate-300 hover:bg-white/[0.12] disabled:opacity-50"
                        >
                          {reloadingPostId === post.id ? (
                            <RefreshCw className="h-3 w-3 animate-spin text-orange-300" />
                          ) : (
                            <Sparkles className="h-3 w-3" />
                          )}
                          <span>{reloadingPostId === post.id ? 'Đang tải...' : 'Reload BL'}</span>
                        </button>
                      </div>

                      <div className="space-y-1.5 max-h-[240px] overflow-y-auto pr-0.5">
                        {(post.comments || []).map((cm) => (
                          <div
                            key={cm.id}
                            className={`rounded-lg border-l-2 px-2.5 py-2 text-xs ${
                              cm.isMc
                                ? 'border-orange-400 bg-orange-500/10'
                                : 'border-slate-700 bg-[#101829]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex min-w-0 items-center gap-1.5">
                                <span className="truncate text-[11px] font-bold text-slate-100">
                                  {cm.authorHandle}
                                </span>
                                {cm.flair && (
                                  <span className="shrink-0 rounded bg-white/[0.07] px-1.5 py-0.5 text-[9.5px] font-semibold text-orange-200">
                                    {cm.flair}
                                  </span>
                                )}
                              </div>
                              <span className="shrink-0 text-[10px] font-semibold text-orange-300 tabular-nums">
                                ▲ {formatCompactMediaCount(cm.upvotes)}
                              </span>
                            </div>
                            <p className="mt-1 text-[11.5px] leading-relaxed text-slate-200">
                              {cm.text}
                            </p>
                          </div>
                        ))}
                      </div>

                      {/* MC Comment Input */}
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={commentDrafts[post.id] || ''}
                          disabled={commentLoadingPostId === post.id}
                          onChange={(e) =>
                            setCommentDrafts((prev) => ({
                              ...prev,
                              [post.id]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              void handleSubmitComment(post);
                            }
                          }}
                          placeholder={`Viết bình luận vào ${post.subreddit}...`}
                          className="min-h-[36px] min-w-0 flex-1 rounded-xl bg-[#101829] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-orange-400/50 disabled:opacity-60"
                        />
                        <button
                          type="button"
                          disabled={
                            !(commentDrafts[post.id] || '').trim() ||
                            commentLoadingPostId === post.id
                          }
                          onClick={() => void handleSubmitComment(post)}
                          className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl bg-orange-500/25 px-3 text-xs font-semibold text-white ring-1 ring-orange-400/35 hover:bg-orange-500/35 disabled:opacity-40"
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
ShowbizRedditApp.displayName = 'ShowbizRedditApp';
