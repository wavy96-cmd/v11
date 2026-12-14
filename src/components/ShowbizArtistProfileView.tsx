import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  BookOpenCheck,
  Building2,
  Camera,
  Car,
  Coffee,
  Disc3,
  FileSignature,
  Headphones,
  Heart,
  Loader2,
  MapPin,
  MessageCircle,
  MessageSquare,
  Music2,
  Newspaper,
  Play,
  RefreshCw,
  Send,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';
import type {
  ArkState,
  ShowbizEconomyState,
  ShowbizPhoneComment,
  ShowbizPhonePost,
  ShowbizPhoneState,
  ShowbizPostPhotoFrame,
} from '../types/ark';
import { useResolvedMediaUrl } from '../hooks/useResolvedMediaUrl';
import { normalizeCharacterKey } from '../utils/characterUtils';
import {
  type ArtistProfileTarget,
  fetchRealArtistAvatarUrl,
  generateSeededArtistProfilePosts,
  resolveShowbizArtistProfile,
} from '../utils/showbizArtistProfile';
import {
  formatCompactMediaCount,
  refreshArtistProfilePostCommentsPreservingMc,
} from '../utils/showbizMediaEngine';
import {
  dedupeShowbizPhoneComments,
  getShowbizMcProfile,
  requestShowbizPostReactionsWithAi,
  resolveShowbizPhoneRuntimeSummary,
} from '../utils/showbizPhone';
import {
  buildCelebrityRelationshipStoryPrompt,
  findArtistRelationshipRecord,
  getCelebrityRelationshipStatusMeta,
} from '../utils/showbizSyncEngine';
import { recordRapidLikeSignal } from '../utils/showbizThreadsEngine';
import { compressAvatarSourceTo128 } from '../utils/storage';

interface ShowbizArtistProfileViewProps {
  state: ArkState;
  phone: ShowbizPhoneState;
  economy: ShowbizEconomyState;
  target: ArtistProfileTarget;
  onBack: () => void;
  onUpdatePhone: (
    updater: (prev: ShowbizPhoneState) => ShowbizPhoneState,
  ) => void;
  onOpenDmWithContact: (target: {
    name: string;
    handle: string;
    contactId?: string;
    role?: string;
    avatarData?: string;
    followers?: number;
    verified?: boolean;
  }) => void;
  onTogglePostLike: (postId: string) => void;
  onOpenLightbox: (url: string) => void;
  onBridgeToStory: (
    storyPrompt: string,
    options?: { autoSend?: boolean },
  ) => void;
  onSelectArtist?: (target: ArtistProfileTarget) => void;
  onShowBanner?: (text: string, type?: 'info' | 'err') => void;
}

function formatRelativeShort(ts: number): string {
  const diff = Math.max(0, Date.now() - ts);
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return 'Vừa xong';
  if (mins < 60) return `${mins} phút trước`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} giờ trước`;
  return `${Math.floor(hrs / 24)} ngày trước`;
}

const ProfileAvatar: React.FC<{
  name: string;
  avatarData?: string;
}> = React.memo(({ name, avatarData }) => {
  const { resolvedUrl } = useResolvedMediaUrl(avatarData, {
    keyHint: `artist_prof_${name}`,
    pageIndex: null,
    kind: 'misc',
    enabled: Boolean(avatarData),
  });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [resolvedUrl]);

  const initials = useMemo(() => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }, [name]);

  if (resolvedUrl && !failed) {
    return (
      <img
        src={resolvedUrl}
        alt={name}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="aspect-square h-16 w-16 shrink-0 rounded-full bg-slate-900 object-cover object-[50%_18%] ring-2 ring-sky-400/45 sm:h-[72px] sm:w-[72px]"
      />
    );
  }

  return (
    <div className="flex aspect-square h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-slate-800 via-slate-900 to-sky-950 text-lg font-extrabold text-sky-200 ring-2 ring-sky-400/35 sm:h-[72px] sm:w-[72px]">
      {initials}
    </div>
  );
});

const ProfilePostImage: React.FC<{
  src: string;
  postId: string;
  alt: string;
  onClick: (url: string) => void;
}> = React.memo(({ src, postId, alt, onClick }) => {
  const { resolvedUrl } = useResolvedMediaUrl(src, {
    keyHint: `prof_post_${postId}`,
    pageIndex: null,
    kind: 'misc',
    enabled: Boolean(src),
  });
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [resolvedUrl]);

  if (!resolvedUrl || imgError) return null;
  return (
    <button
      type="button"
      onClick={() => onClick(resolvedUrl)}
      className="block w-full overflow-hidden rounded-xl bg-slate-900 ring-1 ring-white/[0.08]"
    >
      <img
        src={resolvedUrl}
        alt={alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="max-h-72 w-full object-cover object-[50%_20%]"
      />
    </button>
  );
});

const PhotoFrameCard: React.FC<{ frame: ShowbizPostPhotoFrame }> = React.memo(
  ({ frame }) => {
    const FrameIcon =
      frame.style === 'mirror_selfie' || frame.style === 'backstage_ootd'
        ? Camera
        : frame.style === 'cafe_street'
          ? Coffee
          : frame.style === 'studio_snippet'
            ? Headphones
            : frame.style === 'supercar_streetwear'
              ? Car
              : Music2;

    return (
      <div
        className="relative overflow-hidden rounded-xl p-3.5 ring-1 ring-white/[0.12]"
        style={{
          background:
            frame.accentGradient ||
            'linear-gradient(135deg, #1e293b 0%, #312e81 55%, #0f172a 100%)',
        }}
      >
        <div className="flex items-center justify-between gap-2 text-[10.5px] font-semibold text-white/85">
          <span className="inline-flex items-center gap-1.5">
            <FrameIcon className="h-3.5 w-3.5 shrink-0 text-sky-200" />
            <span>{frame.title}</span>
          </span>
          {frame.moodTag && (
            <span className="text-white/75">{frame.moodTag}</span>
          )}
        </div>
        <p className="mt-2 text-[11.5px] leading-relaxed text-white/95">
          {frame.sceneDescription}
        </p>
      </div>
    );
  },
);

export const ShowbizArtistProfileView: React.FC<ShowbizArtistProfileViewProps> =
  React.memo(function ShowbizArtistProfileView({
    state,
    phone,
    economy,
    target,
    onBack,
    onUpdatePhone,
    onOpenDmWithContact,
    onTogglePostLike,
    onOpenLightbox,
    onBridgeToStory,
    onShowBanner,
  }) {
    const mc = useMemo(() => getShowbizMcProfile(state), [state]);
    const profile = useMemo(
      () => resolveShowbizArtistProfile(state, phone, economy, target),
      [state, phone, economy, target],
    );
    const normKey = useMemo(
      () => normalizeCharacterKey(profile.name),
      [profile.name],
    );

    const [openCommentsPostId, setOpenCommentsPostId] = useState<string | null>(
      null,
    );
    const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>(
      {},
    );
    const [refreshNonce, setRefreshNonce] = useState(0);
    const [reloadingPostId, setReloadingPostId] = useState<string | null>(null);
    const [submittingCommentPostId, setSubmittingCommentPostId] = useState<string | null>(null);
    const commentActionLockRef = useRef<string | null>(null);
    const [commentReloadNonceByPost, setCommentReloadNonceByPost] = useState<
      Record<string, number>
    >({});
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    const [fetchingRealAvatar, setFetchingRealAvatar] = useState(false);
    const avatarFileInputRef = useRef<HTMLInputElement | null>(null);
    const seededKeysRef = useRef<Set<string>>(new Set());

    const handleUploadProfileAvatar = async (file: File) => {
      setUploadingAvatar(true);
      try {
        const res = await compressAvatarSourceTo128(file, {
          size: 128,
          quality: 0.68,
        });
        if (!res.ok || !res.dataUrl) {
          onShowBanner?.(
            res.error || 'Không thể nén ảnh đại diện đã chọn.',
            'err',
          );
          return;
        }
        const compressedDataUrl = res.dataUrl;
        onUpdatePhone((prev) => {
          if (profile.isMc) {
            return {
              ...prev,
              customMcAvatarData: compressedDataUrl,
              posts: (prev.posts || []).map((p) =>
                p.isMc ? { ...p, authorAvatarData: compressedDataUrl } : p,
              ),
            };
          }
          const nextMap = {
            ...(prev.artistAvatarUrls || {}),
            ...(normKey ? { [normKey]: compressedDataUrl } : {}),
          };
          const nextContacts = (prev.contacts || []).map((c) => {
            const matchById = Boolean(
              profile.contactId && c.id === profile.contactId,
            );
            const matchByName = Boolean(
              normKey && normalizeCharacterKey(c.name) === normKey,
            );
            return matchById || matchByName
              ? { ...c, avatarData: compressedDataUrl }
              : c;
          });
          const nextPosts = (prev.posts || []).map((p) => {
            if (p.isMc) return p;
            const matchName = Boolean(
              normKey && normalizeCharacterKey(p.authorName) === normKey,
            );
            return matchName
              ? { ...p, authorAvatarData: compressedDataUrl }
              : p;
          });
          return {
            ...prev,
            artistAvatarUrls: nextMap,
            contacts: nextContacts,
            posts: nextPosts,
          };
        });
        onShowBanner?.(
          `Đã cập nhật ảnh đại diện siêu nhẹ (${res.sizeKb ?? 12} KB · 128×128 ${(res.format || 'webp').toUpperCase()}).`,
          'info',
        );
      } finally {
        setUploadingAvatar(false);
        if (avatarFileInputRef.current) {
          avatarFileInputRef.current.value = '';
        }
      }
    };

    const handleFetchRealArtistAvatar = async () => {
      if (profile.isMc || fetchingRealAvatar) return;
      setFetchingRealAvatar(true);
      try {
        const url = await fetchRealArtistAvatarUrl(profile.name, {
          forceRetry: true,
        });
        if (!url) {
          onShowBanner?.(
            `Không tìm thấy ảnh công khai cho "${profile.name}". Bạn có thể bấm biểu tượng máy ảnh để tự tải ảnh siêu nhẹ (128×128).`,
            'info',
          );
          return;
        }
        onUpdatePhone((prev) => {
          const nextMap = {
            ...(prev.artistAvatarUrls || {}),
            ...(normKey ? { [normKey]: url } : {}),
          };
          const nextContacts = (prev.contacts || []).map((c) => {
            const matchById = Boolean(
              profile.contactId && c.id === profile.contactId,
            );
            const matchByName = Boolean(
              normKey && normalizeCharacterKey(c.name) === normKey,
            );
            return matchById || matchByName ? { ...c, avatarData: url } : c;
          });
          return {
            ...prev,
            artistAvatarUrls: nextMap,
            contacts: nextContacts,
          };
        });
        onShowBanner?.(
          `Đã cập nhật ảnh thật (URL 0 KB) cho ${profile.name}.`,
          'info',
        );
      } finally {
        setFetchingRealAvatar(false);
      }
    };

    // Ensure Escape key cleanly exits the profile view without trapping focus or overlay layers
    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onBack();
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onBack]);

    // Never leave an NPC artist profile empty (0 posts): auto-seed 4 vibe-matched posts once and persist!
    useEffect(() => {
      if (profile.isMc || !normKey) return;
      if (profile.posts.length > 0) return;
      if (seededKeysRef.current.has(normKey)) return;
      seededKeysRef.current.add(normKey);

      const seeded = generateSeededArtistProfilePosts(
        state,
        phone,
        profile,
        4,
        0,
      );
      if (seeded.length === 0) return;
      onUpdatePhone((prev) => {
        const existing = prev.artistProfilePosts?.[normKey];
        if (existing && existing.length > 0) return prev;
        return {
          ...prev,
          artistProfilePosts: {
            ...(prev.artistProfilePosts || {}),
            [normKey]: seeded,
          },
        };
      });
    }, [normKey, onUpdatePhone, phone, profile, state]);

    const handleGenerateFreshArtistPosts = () => {
      if (profile.isMc || !normKey) return;
      const nextSalt = refreshNonce + 1 + profile.posts.length;
      setRefreshNonce((v) => v + 1);
      const freshPosts = generateSeededArtistProfilePosts(
        state,
        phone,
        profile,
        2,
        nextSalt,
      );
      onUpdatePhone((prev) => {
        const currentList = prev.artistProfilePosts?.[normKey] || [];
        return {
          ...prev,
          artistProfilePosts: {
            ...(prev.artistProfilePosts || {}),
            [normKey]: [...freshPosts, ...currentList].slice(0, 12),
          },
        };
      });
      onShowBanner?.(
        `Đã cập nhật thêm ${freshPosts.length} bài đăng mới trên trang cá nhân ${profile.name}.`,
        'info',
      );
    };

    const handleLikeProfilePost = (post: ShowbizPhonePost) => {
      const existsInFeed = (phone.posts || []).some((p) => p.id === post.id);
      const willLike = !post.likedByMc;
      if (existsInFeed) {
        onTogglePostLike(post.id);
      }
      if (!profile.isMc && normKey) {
        let burstCount = 0;
        let triggeredBurst = false;
        onUpdatePhone((prev) => {
          const list = prev.artistProfilePosts?.[normKey];
          let nextState = prev;
          if (list && list.some((p) => p.id === post.id)) {
            nextState = {
              ...prev,
              artistProfilePosts: {
                ...(prev.artistProfilePosts || {}),
                [normKey]: list.map((p) =>
                  p.id === post.id
                    ? {
                        ...p,
                        likedByMc: !p.likedByMc,
                        likes: Math.max(0, p.likes + (p.likedByMc ? -1 : 1)),
                      }
                    : p,
                ),
              },
            };
          }
          // Avoid double-counting if onTogglePostLike already recorded this like
          if (willLike && !existsInFeed) {
            const sig = recordRapidLikeSignal(state, nextState, {
              targetName: profile.name,
              targetHandle: profile.handle,
              targetRole: profile.roleLabel,
              postId: post.id,
            });
            burstCount = sig.burstCount;
            triggeredBurst = sig.triggeredBurst;
            nextState = sig.nextPhone;
          }
          return nextState;
        });
        if (triggeredBurst) {
          onShowBanner?.(
            `Bạn vừa thả tim liên tục ×${burstCount} trên trang ${profile.name} — fan trên Threads có thể đã chụp màn hình & soi hint!`,
            'info',
          );
        }
      }
    };

    const handleQuickHeartProfile = () => {
      if (profile.isMc) return;
      let burstCount = 0;
      let triggeredBurst = false;
      onUpdatePhone((prev) => {
        const sig = recordRapidLikeSignal(state, prev, {
          targetName: profile.name,
          targetHandle: profile.handle,
          targetRole: profile.roleLabel,
        });
        burstCount = sig.burstCount;
        triggeredBurst = sig.triggeredBurst;
        return sig.nextPhone;
      });
      if (triggeredBurst) {
        onShowBanner?.(
          `Đã thả tim liên tục ×${burstCount} cho ${profile.name} — Threads sẽ bùng nổ bàn tán khi tải lại trang hoặc tua giờ truyện!`,
          'info',
        );
      } else {
        onShowBanner?.(
          `Đã thả tim trên trang cá nhân ${profile.name}. Thả tim liên tục để tạo sóng soi hint trên Threads!`,
          'info',
        );
      }
    };

    const handleSubmitProfileComment = async (post: ShowbizPhonePost) => {
      if (commentActionLockRef.current === post.id) return;
      const text = (commentDrafts[post.id] || '').trim();
      if (!text) return;
      commentActionLockRef.current = post.id;
      setSubmittingCommentPostId(post.id);

      const now = Date.now();
      const newComment: ShowbizPhoneComment = {
        id: `sb_ap_mc_cm_${now}_${Math.random().toString(36).slice(2, 5)}`,
        authorId: 'mc',
        authorName: mc.name,
        authorHandle: mc.handle,
        authorGroup: 'mc',
        authorBadge: 'Bạn',
        likes: 1,
        text,
        createdAt: now,
        isMc: true,
      };
      const optimisticPost: ShowbizPhonePost = {
        ...post,
        comments: dedupeShowbizPhoneComments(
          [newComment, ...(post.comments || [])],
          40,
        ),
      };

      const applyCommentsToPost = (
        prev: ShowbizPhoneState,
        updaterFn: (p: ShowbizPhonePost) => ShowbizPhonePost,
      ): ShowbizPhoneState => {
        const nextFeedPosts = (prev.posts || []).map((p) =>
          p.id === post.id ? updaterFn(p) : p,
        );
        const existingArtistList =
          !profile.isMc && normKey ? prev.artistProfilePosts?.[normKey] : undefined;
        const nextArtistMap =
          existingArtistList && existingArtistList.some((p) => p.id === post.id)
            ? {
                ...(prev.artistProfilePosts || {}),
                [normKey]: existingArtistList.map((p) =>
                  p.id === post.id ? updaterFn(p) : p,
                ),
              }
            : prev.artistProfilePosts;
        return {
          ...prev,
          posts: nextFeedPosts,
          ...(nextArtistMap ? { artistProfilePosts: nextArtistMap } : {}),
          stateRevision: (prev.stateRevision || 0) + 1,
        };
      };

      onUpdatePhone((prev) =>
        applyCommentsToPost(prev, (p) => ({
          ...p,
          comments: dedupeShowbizPhoneComments(
            [newComment, ...(p.comments || [])],
            40,
          ),
        })),
      );
      setCommentDrafts((prev) => ({ ...prev, [post.id]: '' }));
      setOpenCommentsPostId(post.id);

      try {
        const runtime = resolveShowbizPhoneRuntimeSummary(state.config);
        const nextNonce = (commentReloadNonceByPost[post.id] || 0) + 1;
        setCommentReloadNonceByPost((prev) => ({ ...prev, [post.id]: nextNonce }));

        if (runtime.isReady) {
          const res = await requestShowbizPostReactionsWithAi(
            state,
            optimisticPost,
            phone.contacts,
            text,
            { mode: 'comment_reply', includeImage: Boolean(optimisticPost.imageData) },
          );
          if (res.ok && res.comments?.length) {
            onUpdatePhone((prev) =>
              applyCommentsToPost(prev, (p) => ({
                ...p,
                likes: p.likes + (res.likeDelta || 0),
                comments: dedupeShowbizPhoneComments(
                  [...(p.comments || []), ...res.comments!],
                  40,
                ),
              })),
            );
            const directCount = res.comments.filter(
              (c) => !c.isMc && Boolean(c.replyToCommentId),
            ).length;
            if (directCount > 0) {
              onShowBanner?.(
                `Đã nhận +${directCount} phản hồi trực tiếp cho bình luận của bạn trên trang ${profile.name}.`,
                'info',
              );
            }
            return;
          }
        }

        const fallbackComments = dedupeShowbizPhoneComments(
          refreshArtistProfilePostCommentsPreservingMc(
            profile.name,
            optimisticPost,
            nextNonce,
            { name: mc.name, handle: mc.handle },
          ),
          40,
        );
        onUpdatePhone((prev) =>
          applyCommentsToPost(prev, (p) => ({
            ...p,
            comments: dedupeShowbizPhoneComments(
              [...(p.comments || []), ...fallbackComments],
              40,
            ),
          })),
        );
      } finally {
        if (commentActionLockRef.current === post.id) {
          commentActionLockRef.current = null;
        }
        setSubmittingCommentPostId((cur) => (cur === post.id ? null : cur));
      }
    };

    const handleReloadProfilePostComments = async (post: ShowbizPhonePost) => {
      if (commentActionLockRef.current === post.id || reloadingPostId) return;
      commentActionLockRef.current = post.id;
      const nextNonce = (commentReloadNonceByPost[post.id] || 0) + 1;
      setReloadingPostId(post.id);
      setCommentReloadNonceByPost((prev) => ({
        ...prev,
        [post.id]: nextNonce,
      }));

      try {
        const runtime = resolveShowbizPhoneRuntimeSummary(state.config);
        let aiComments: ShowbizPhoneComment[] | null = null;
        let likeDelta = 4 + (nextNonce % 9);

        if (runtime.isReady) {
          const res = await requestShowbizPostReactionsWithAi(
            state,
            post,
            phone.contacts,
            undefined,
            { mode: 'refresh_interactions', includeImage: Boolean(post.imageData) },
          );
          if (res.ok && res.comments?.length) {
            aiComments = res.comments;
            if (typeof res.likeDelta === 'number' && res.likeDelta > 0) {
              likeDelta = res.likeDelta;
            }
          }
        }

        let keptMcCount = 0;
        let addedCount = 0;
        let directReplyCount = 0;
        onUpdatePhone((prev) => {
          const updatePostList = (list: ShowbizPhonePost[]) =>
            list.map((p) => {
              if (p.id !== post.id) return p;
              let nextComments: ShowbizPhoneComment[];
              if (aiComments && aiComments.length > 0) {
                const keptMc = (p.comments || []).filter((c) => c.isMc);
                const existingDirect = (p.comments || []).filter(
                  (c) => !c.isMc && Boolean(c.replyToCommentId),
                );
                nextComments = dedupeShowbizPhoneComments(
                  [...keptMc, ...aiComments, ...existingDirect],
                  40,
                );
              } else {
                nextComments = dedupeShowbizPhoneComments(
                  refreshArtistProfilePostCommentsPreservingMc(
                    profile.name,
                    p,
                    nextNonce,
                    { name: mc.name, handle: mc.handle },
                  ),
                  40,
                );
              }
              keptMcCount = nextComments.filter((c) => c.isMc).length;
              directReplyCount = nextComments.filter(
                (c) => !c.isMc && Boolean(c.replyToCommentId),
              ).length;
              addedCount = Math.max(1, nextComments.length - keptMcCount);
              return {
                ...p,
                comments: nextComments,
                likes: p.likes + likeDelta,
              };
            });

          const nextFeedPosts = updatePostList(prev.posts || []);
          const existingArtistList =
            !profile.isMc && normKey ? prev.artistProfilePosts?.[normKey] : undefined;
          const nextArtistMap =
            existingArtistList && existingArtistList.some((p) => p.id === post.id)
              ? {
                  ...(prev.artistProfilePosts || {}),
                  [normKey]: updatePostList(existingArtistList),
                }
              : prev.artistProfilePosts;

          return {
            ...prev,
            posts: nextFeedPosts,
            ...(nextArtistMap ? { artistProfilePosts: nextArtistMap } : {}),
            stateRevision: (prev.stateRevision || 0) + 1,
          };
        });

        onShowBanner?.(
          keptMcCount > 0 && directReplyCount > 0
            ? `Đã làm mới bình luận & nhận ${directReplyCount} phản hồi trực tiếp cho bình luận của bạn.`
            : keptMcCount > 0
              ? `Đã làm mới +${addedCount} bình luận mới (giữ nguyên ${keptMcCount} bình luận của bạn).`
              : `Đã làm mới +${addedCount} bình luận mới nhất.`,
          'info',
        );
      } finally {
        if (commentActionLockRef.current === post.id) {
          commentActionLockRef.current = null;
        }
        setReloadingPostId((cur) => (cur === post.id ? null : cur));
      }
    };

    const handleBridgeProfileToStory = () => {
      const topWork = profile.achievements[0]
        ? ` Nổi bật hiện tại: ${profile.achievements[0].title} (${profile.achievements[0].subtitle}).`
        : '';
      const prompt = `[Điện thoại Showbiz — Xem Trang Cá Nhân MXH]\nTôi vừa lướt xem trang cá nhân MXH của ${profile.name} (${profile.handle}) — ${profile.roleLabel}, trực thuộc ${profile.managementCompany}, hiện có ${formatCompactMediaCount(profile.followersCount)} follower (${profile.fameTierLabel}).${topWork} Hãy phản ánh chi tiết này một cách tự nhiên vào diễn biến tiếp theo nếu phù hợp mạch truyện.`;
      onBridgeToStory(prompt, { autoSend: true });
    };

    const handleBridgeSinglePostToStory = (post: ShowbizPhonePost) => {
      const snippet = (
        post.content ||
        post.photoFrame?.sceneDescription ||
        post.sharedNews?.headline ||
        ''
      ).slice(0, 180);
      const prompt = `[Điện thoại Showbiz — Bài đăng trên trang cá nhân ${profile.name}]\nTôi vừa xem bài đăng của ${profile.name} (${profile.handle}): "${snippet}" (${formatCompactMediaCount(post.likes)} lượt thích, ${post.comments.length} bình luận). Hãy đưa chi tiết này vào mạch truyện hiện tại một cách tự nhiên.`;
      onBridgeToStory(prompt, { autoSend: true });
    };

    return (
      <div className="space-y-3">
        {/* Sticky Mobile Back Header */}
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/[0.08] bg-[#0e1627] px-3 py-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-white/[0.07] px-3 text-xs font-semibold text-sky-100 ring-1 ring-inset ring-white/[0.1] transition-colors hover:bg-white/[0.13] whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
            <span>Quay lại bảng tin</span>
          </button>

          <div className="min-w-0 flex-1 text-right">
            <div className="truncate text-xs font-bold text-slate-100">
              {profile.name}
            </div>
            <div className="truncate text-[10.5px] text-slate-400 tabular-nums">
              {profile.posts.length} bài đăng ·{' '}
              {formatCompactMediaCount(profile.followersCount)} follower
            </div>
          </div>
        </div>

        {/* Profile Hero Card */}
        <div className="space-y-3 rounded-2xl border border-white/[0.09] bg-[#101829] p-3.5 sm:p-4">
          <div className="flex items-start gap-3">
            <div className="relative shrink-0">
              <ProfileAvatar name={profile.name} avatarData={profile.avatarData} />
              <input
                ref={avatarFileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleUploadProfileAvatar(f);
                }}
              />
              <button
                type="button"
                disabled={uploadingAvatar}
                onClick={() => avatarFileInputRef.current?.click()}
                title="Đổi ảnh đại diện (tự nén 128×128 siêu nhẹ)"
                aria-label="Đổi ảnh đại diện"
                className="absolute -right-1 -bottom-1 flex h-7 w-7 items-center justify-center rounded-full bg-sky-500 text-slate-950 shadow-md ring-2 ring-[#101829] transition-colors hover:bg-sky-400 disabled:opacity-50"
              >
                {uploadingAvatar ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Camera className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="truncate text-base font-extrabold text-white">
                  {profile.name}
                </h3>
                {profile.verified && (
                  <BadgeCheck className="h-4 w-4 shrink-0 text-sky-400" />
                )}
                {profile.isMc && (
                  <span className="text-[11px] font-semibold text-sky-300">
                    · Hồ sơ của bạn
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11.5px] text-slate-400">
                <span className="font-medium text-sky-300/90">
                  {profile.handle}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-slate-200">{profile.roleLabel}</span>
              </div>

              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-slate-300">
                <Building2 className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                <span className="truncate font-medium">
                  {profile.managementCompany}
                </span>
              </div>
            </div>
          </div>

          {/* Bio & Reputation */}
          <p className="text-xs leading-relaxed text-slate-200">{profile.bio}</p>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-white/[0.06] pt-2.5 text-[11px] text-slate-300">
            <span className="inline-flex items-center gap-1 font-semibold text-amber-200">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span>{profile.fameTierLabel}</span>
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="text-slate-400">{profile.reputationNote}</span>
          </div>

          {/* Celebrity Dating / Rumor / Marriage Status */}
          {(() => {
            if (profile.isMc) return null;
            const relRecord = findArtistRelationshipRecord(phone, profile.name);
            if (!relRecord) return null;
            const relMeta = getCelebrityRelationshipStatusMeta(relRecord.status);
            return (
              <div className="space-y-1.5 rounded-xl bg-[#090f1d] p-2.5 ring-1 ring-inset ring-white/[0.08]">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold ${relMeta.badgeClass}`}
                    >
                      <Heart className="h-2.5 w-2.5 shrink-0" />
                      <span>{relMeta.fullLabel}</span>
                    </span>
                    {relRecord.partnerName && (
                      <span className="text-[11px] font-semibold text-slate-100">
                        · {relRecord.partnerName}
                      </span>
                    )}
                  </div>
                  {relRecord.storyDateLabel && (
                    <span className="text-[10px] text-slate-400">
                      {relRecord.isBreakingToday ? 'Mới hôm nay · ' : ''}
                      {relRecord.storyDateLabel}
                    </span>
                  )}
                </div>
                <p className="text-[11px] leading-snug text-slate-300">
                  {relRecord.headline}
                </p>
                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      onBridgeToStory(
                        buildCelebrityRelationshipStoryPrompt(relRecord, mc.name),
                        { autoSend: true },
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-sky-500/15 px-2 py-1 text-[10.5px] font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/25 hover:bg-sky-500/25"
                  >
                    <BookOpenCheck className="h-3 w-3 shrink-0" />
                    <span>Đưa tin đời tư vào truyện</span>
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Synchronized Key Metrics Grid */}
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-[#090f1d] px-2.5 py-2 ring-1 ring-inset ring-white/[0.06]">
              <div className="flex items-center gap-1 text-[10px] font-medium text-slate-400">
                <Users className="h-3 w-3 shrink-0 text-sky-300" />
                <span className="truncate">Follower</span>
              </div>
              <div className="mt-0.5 flex items-baseline gap-1 text-sm font-extrabold text-white tabular-nums">
                <span>{formatCompactMediaCount(profile.followersCount)}</span>
                {typeof profile.followerDelta === 'number' &&
                  profile.followerDelta !== 0 && (
                    <span
                      className={`inline-flex items-center text-[10px] font-bold ${
                        profile.followerDelta > 0
                          ? 'text-emerald-300'
                          : 'text-rose-300'
                      }`}
                    >
                      {profile.followerDelta > 0 ? (
                        <TrendingUp className="h-2.5 w-2.5" />
                      ) : (
                        <TrendingDown className="h-2.5 w-2.5" />
                      )}
                      {formatCompactMediaCount(Math.abs(profile.followerDelta))}
                    </span>
                  )}
              </div>
            </div>

            <div className="rounded-xl bg-[#090f1d] px-2.5 py-2 ring-1 ring-inset ring-white/[0.06]">
              <div className="flex items-center gap-1 text-[10px] font-medium text-slate-400">
                <Headphones className="h-3 w-3 shrink-0 text-emerald-300" />
                <span className="truncate">
                  {profile.monthlyListeners ? 'Spotify / tháng' : 'YouTube Sub'}
                </span>
              </div>
              <div className="mt-0.5 text-sm font-extrabold text-white tabular-nums">
                {profile.monthlyListeners
                  ? formatCompactMediaCount(profile.monthlyListeners)
                  : profile.youtubeSubscribers
                    ? formatCompactMediaCount(profile.youtubeSubscribers)
                    : '—'}
              </div>
            </div>

            <div className="rounded-xl bg-[#090f1d] px-2.5 py-2 ring-1 ring-inset ring-white/[0.06]">
              <div className="flex items-center gap-1 text-[10px] font-medium text-slate-400">
                <Trophy className="h-3 w-3 shrink-0 text-amber-300" />
                <span className="truncate">Đỉnh BXH</span>
              </div>
              <div className="mt-0.5 text-sm font-extrabold text-amber-200 tabular-nums">
                {profile.bestChartRank !== undefined
                  ? `#${profile.bestChartRank}`
                  : '—'}
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            {!profile.isMc && (
              <button
                type="button"
                onClick={() =>
                  onOpenDmWithContact({
                    name: profile.name,
                    handle: profile.handle,
                    contactId: profile.contactId,
                    role: profile.roleLabel,
                    avatarData: profile.avatarData,
                    followers: profile.followersCount,
                    verified: profile.verified,
                  })
                }
                className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-sky-500/22 px-3.5 text-xs font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/40 transition-colors hover:bg-sky-500/32 whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span>Nhắn tin DM</span>
              </button>
            )}

            {!profile.isMc && (
              <button
                type="button"
                onClick={handleQuickHeartProfile}
                title="Thả tim tương tác với trang cá nhân nghệ sĩ (bấm liên tục sẽ gây chú ý trên Threads)"
                className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-rose-500/20 px-3 text-xs font-semibold text-rose-100 ring-1 ring-inset ring-rose-400/38 transition-transform hover:bg-rose-500/30 active:scale-95 whitespace-nowrap"
              >
                <Heart className="h-4 w-4 shrink-0 fill-rose-400 text-rose-300" />
                <span>Thả tim</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleBridgeProfileToStory}
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-white/[0.07] px-3.5 text-xs font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.11] transition-colors hover:bg-white/[0.12] whitespace-nowrap"
            >
              <BookOpenCheck className="h-4 w-4 shrink-0 text-sky-300" />
              <span>Đưa hồ sơ vào truyện</span>
            </button>

            <button
              type="button"
              disabled={uploadingAvatar}
              onClick={() => avatarFileInputRef.current?.click()}
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-white/[0.06] px-3 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.1] transition-colors hover:bg-white/[0.12] disabled:opacity-50 whitespace-nowrap"
              title="Tải ảnh đại diện thủ công (tự cắt vuông & nén 128×128 ~15KB)"
            >
              {uploadingAvatar ? (
                <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-sky-300" />
              ) : (
                <Camera className="h-3.5 w-3.5 shrink-0 text-sky-300" />
              )}
              <span>Đổi ảnh</span>
            </button>

            {!profile.isMc && (
              <button
                type="button"
                disabled={fetchingRealAvatar}
                onClick={() => void handleFetchRealArtistAvatar()}
                className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-indigo-500/18 px-3 text-xs font-semibold text-indigo-100 ring-1 ring-inset ring-indigo-400/35 transition-colors hover:bg-indigo-500/28 disabled:opacity-50 whitespace-nowrap"
                title="Tự động tra cứu ảnh thật siêu nhẹ (0 KB) từ Wikipedia / iTunes"
              >
                {fetchingRealAvatar ? (
                  <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-indigo-200" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-indigo-300" />
                )}
                <span>Tìm ảnh thật</span>
              </button>
            )}
          </div>
        </div>

        {/* Notable Releases / Chart Achievements / Contracts */}
        <div className="space-y-2 rounded-2xl border border-white/[0.08] bg-[#101829] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-bold text-slate-100">
              Sản phẩm &amp; Thành tích nổi bật
            </h4>
            <span className="text-[10.5px] text-slate-400 tabular-nums">
              {profile.achievements.length} mục
            </span>
          </div>

          {profile.achievements.length === 0 ? (
            <p className="rounded-xl bg-[#090f1d] px-3 py-2.5 text-[11.5px] text-slate-400">
              Chưa ghi nhận sản phẩm trên BXH hoặc hợp đồng công khai trong save này.
            </p>
          ) : (
            <div className="space-y-1.5">
              {profile.achievements.map((item) => {
                const Icon =
                  item.kind === 'chart'
                    ? Trophy
                    : item.kind === 'release'
                      ? Disc3
                      : item.kind === 'video'
                        ? Play
                        : FileSignature;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2.5 rounded-xl bg-[#090f1d] px-3 py-2 ring-1 ring-inset ring-white/[0.05]"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.05] text-sky-300">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-slate-100">
                          {item.title}
                        </div>
                        <div className="truncate text-[10.5px] text-slate-400">
                          {item.subtitle}
                        </div>
                      </div>
                    </div>
                    {item.metric && (
                      <span className="shrink-0 text-[11px] font-bold text-amber-200 tabular-nums whitespace-nowrap">
                        {item.metric}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* MXH Post History */}
        <div className="space-y-2.5 rounded-2xl border border-white/[0.08] bg-[#101829] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-slate-100">
                Lịch sử bài đăng trên MXH ({profile.posts.length})
              </h4>
              {profile.mentionedPostsCount > 0 && (
                <p className="text-[10.5px] text-slate-400 tabular-nums">
                  Được nhắc đến trong {profile.mentionedPostsCount} bài viết khác
                </p>
              )}
            </div>

            {!profile.isMc && (
              <button
                type="button"
                onClick={handleGenerateFreshArtistPosts}
                className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-xl bg-sky-500/18 px-3 text-[11px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/35 transition-colors hover:bg-sky-500/28 whitespace-nowrap"
              >
                <RefreshCw className="h-3.5 w-3.5 shrink-0" />
                <span>Cập nhật bài đăng mới</span>
              </button>
            )}
          </div>

          {profile.posts.length === 0 ? (
            <div className="rounded-xl bg-[#090f1d] px-3.5 py-4 text-center text-[11.5px] text-slate-400">
              {profile.isMc
                ? 'Bạn chưa đăng bài nào trên MXH. Hãy đăng bài hoặc chia sẻ tin tức Showbiz để lấp đầy trang cá nhân!'
                : 'Đang đồng bộ kho bài đăng của nghệ sĩ...'}
            </div>
          ) : (
            <div className="space-y-3">
              {profile.posts.map((post) => {
                const isCommentsOpen = openCommentsPostId === post.id;
                const draft = commentDrafts[post.id] || '';
                return (
                  <article
                    key={post.id}
                    className="space-y-2.5 rounded-xl bg-[#090f1d] p-3 ring-1 ring-inset ring-white/[0.06]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1 text-[10.5px] text-slate-400">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <span className="truncate font-semibold text-slate-200">
                          {profile.name}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="whitespace-nowrap">
                          {formatRelativeShort(post.createdAt)}
                        </span>
                      </div>
                      {post.locationTag && (
                        <span className="inline-flex items-center gap-1 truncate text-slate-400">
                          <MapPin className="h-3 w-3 shrink-0 text-sky-400/80" />
                          <span className="truncate">{post.locationTag}</span>
                        </span>
                      )}
                    </div>

                    {post.content && (
                      <p className="text-xs leading-relaxed whitespace-pre-wrap text-slate-100">
                        {post.content}
                      </p>
                    )}

                    {/* Visual Photo Frame Card for NPC Lifestyle / Studio / Selfie Posts */}
                    {post.photoFrame && <PhotoFrameCard frame={post.photoFrame} />}

                    {/* Shared News Article Quoted Card */}
                    {post.sharedNews && (
                      <div className="rounded-xl border border-white/[0.1] bg-[#101829] p-2.5">
                        <div className="flex flex-wrap items-center gap-x-1.5 text-[10.5px] text-slate-400">
                          <Newspaper className="h-3 w-3 shrink-0 text-amber-300" />
                          <span className="font-semibold text-amber-300">
                            {post.sharedNews.sourceOutlet}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{post.sharedNews.publishedLabel}</span>
                        </div>
                        <p className="mt-1 text-xs font-bold leading-snug text-slate-100">
                          {post.sharedNews.headline}
                        </p>
                        {post.sharedNews.subheadline && (
                          <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-400">
                            {post.sharedNews.subheadline}
                          </p>
                        )}
                      </div>
                    )}

                    {post.imageData && (
                      <ProfilePostImage
                        src={post.imageData}
                        postId={post.id}
                        alt={post.imageCaption || profile.name}
                        onClick={onOpenLightbox}
                      />
                    )}

                    {post.hashtags && post.hashtags.length > 0 && (
                      <div className="flex flex-wrap gap-x-2 gap-y-0.5 text-[11px] text-sky-300/90">
                        {post.hashtags.map((tag, idx) => (
                          <span key={idx}>
                            {tag.startsWith('#') ? tag : `#${tag}`}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2 text-[11px] text-slate-400 tabular-nums">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleLikeProfilePost(post)}
                          className={`inline-flex min-h-[34px] items-center gap-1 font-semibold transition-colors ${
                            post.likedByMc
                              ? 'text-rose-300'
                              : 'text-slate-300 hover:text-rose-300'
                          }`}
                        >
                          <Heart
                            className={`h-3.5 w-3.5 ${
                              post.likedByMc ? 'fill-rose-400 text-rose-400' : ''
                            }`}
                          />
                          <span>{formatCompactMediaCount(post.likes)}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setOpenCommentsPostId(isCommentsOpen ? null : post.id)
                          }
                          className={`inline-flex min-h-[34px] items-center gap-1 font-semibold transition-colors ${
                            isCommentsOpen
                              ? 'text-sky-300'
                              : 'text-slate-300 hover:text-sky-300'
                          }`}
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          <span>{post.comments.length} bình luận</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleBridgeSinglePostToStory(post)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-sky-500/16 px-2.5 text-[11px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/30 hover:bg-sky-500/26 whitespace-nowrap"
                      >
                        <BookOpenCheck className="h-3.5 w-3.5 shrink-0" />
                        <span>Đưa vào truyện</span>
                      </button>
                    </div>

                    {/* Expandable Comments + Interactive Comment Composer */}
                    {isCommentsOpen && (
                      <div className="space-y-2 border-t border-white/[0.06] pt-2">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-semibold text-slate-300">
                            Bình luận ({post.comments.length})
                          </span>
                          <button
                            type="button"
                            onClick={() => void handleReloadProfilePostComments(post)}
                            disabled={
                              reloadingPostId === post.id ||
                              submittingCommentPostId === post.id
                            }
                            title="Làm mới bình luận bài đăng (giữ nguyên bình luận của bạn)"
                            className="inline-flex min-h-[28px] shrink-0 items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 text-[10.5px] font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.1] transition-colors hover:bg-white/[0.12] disabled:opacity-50"
                          >
                            {reloadingPostId === post.id ? (
                              <Loader2 className="h-3 w-3 animate-spin text-sky-300" />
                            ) : (
                              <RefreshCw className="h-3 w-3 text-sky-300" />
                            )}
                            <span>Reload BL</span>
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={draft}
                            disabled={
                              submittingCommentPostId === post.id ||
                              reloadingPostId === post.id
                            }
                            onChange={(e) =>
                              setCommentDrafts((prev) => ({
                                ...prev,
                                [post.id]: e.target.value,
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                void handleSubmitProfileComment(post);
                              }
                            }}
                            placeholder={`Bình luận bài đăng của ${profile.name}...`}
                            className="min-h-[36px] flex-1 rounded-xl bg-[#111a2d] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-sky-400/50 disabled:opacity-60"
                          />
                          <button
                            type="button"
                            onClick={() => void handleSubmitProfileComment(post)}
                            disabled={
                              !draft.trim() ||
                              submittingCommentPostId === post.id ||
                              reloadingPostId === post.id
                            }
                            className="inline-flex h-[36px] shrink-0 items-center justify-center rounded-xl bg-sky-500/24 px-3 text-xs font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/40 hover:bg-sky-500/34 disabled:opacity-45"
                            aria-label="Gửi bình luận"
                          >
                            {submittingCommentPostId === post.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-200" />
                            ) : (
                              <Send className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>

                        {(submittingCommentPostId === post.id ||
                          reloadingPostId === post.id) && (
                          <div className="flex items-center gap-1.5 rounded-lg bg-sky-500/10 px-2 py-1 text-[10px] text-sky-200">
                            <Loader2 className="h-3 w-3 shrink-0 animate-spin text-sky-300" />
                            <span>
                              Đang tải phản hồi từ {profile.name} &amp; cộng đồng mạng...
                            </span>
                          </div>
                        )}

                        <div className="space-y-1.5">
                          {post.comments.map((cm) => {
                            const isDirectReply = Boolean(
                              !cm.isMc && (cm.replyToHandle || cm.replyToAuthorName),
                            );
                            return (
                              <div
                                key={cm.id}
                                className={`rounded-lg px-2.5 py-1.5 text-[11px] ${
                                  cm.isMc
                                    ? 'bg-sky-500/12 ring-1 ring-inset ring-sky-400/25'
                                    : isDirectReply
                                      ? 'ml-3 border-l-2 border-sky-400/35 bg-white/[0.03]'
                                      : 'bg-white/[0.03]'
                                }`}
                              >
                                {isDirectReply && (
                                  <div className="mb-0.5 text-[9.5px] font-semibold text-sky-300/90">
                                    ↳ Trả lời {cm.replyToHandle || cm.replyToAuthorName}
                                  </div>
                                )}
                                <div className="flex flex-wrap items-center gap-x-1.5">
                                  <span className="font-bold text-slate-100">
                                    {cm.authorName}
                                  </span>
                                  {cm.authorBadge && (
                                    <span className="text-[10px] font-semibold text-sky-300">
                                      · {cm.authorBadge}
                                    </span>
                                  )}
                                </div>
                                <p className="mt-0.5 leading-snug text-slate-200">
                                  {cm.text}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  });
