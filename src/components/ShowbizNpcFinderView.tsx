import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BadgeCheck,
  Check,
  Globe,
  MessageCircle,
  Search,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type {
  ArkState,
  ShowbizPhoneContact,
  ShowbizPhoneState,
} from '../types/ark';
import { normalizeCharacterKey } from '../utils/characterUtils';
import { formatCompactMediaCount } from '../utils/showbizMediaEngine';
import {
  SHOWBIZ_NPC_CATEGORY_LABELS,
  SHOWBIZ_NPC_MARKET_LABELS,
  type ShowbizDirectoryNpc,
  type ShowbizNpcCategory,
  type ShowbizNpcMarket,
  buildContactFromDirectoryNpc,
  buildNpcHintPostForMxh,
  buildNpcStoryBridgePrompt,
  getMergedNpcDirectoryList,
} from '../utils/showbizNpcDirectory';
import { getShowbizMcProfile } from '../utils/showbizPhone';
import type { ArtistProfileTarget } from '../utils/showbizArtistProfile';
import {
  findArtistRelationshipRecord,
  getCelebrityRelationshipStatusMeta,
} from '../utils/showbizSyncEngine';

interface ShowbizNpcFinderViewProps {
  state: ArkState;
  phone: ShowbizPhoneState;
  onUpdatePhone: (updater: (prev: ShowbizPhoneState) => ShowbizPhoneState) => void;
  onOpenDmWithContact: (contactId: string) => void;
  onOpenArtistProfile: (target: ArtistProfileTarget) => void;
  onBridgeToStory: (
    prompt: string,
    options?: { autoSend?: boolean },
  ) => void;
  onShowBanner?: (message: string, tone?: 'info' | 'err') => void;
}

const CATEGORY_OPTIONS: Array<{ id: 'all' | ShowbizNpcCategory; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'kpop', label: SHOWBIZ_NPC_CATEGORY_LABELS.kpop },
  { id: 'us_uk_music', label: SHOWBIZ_NPC_CATEGORY_LABELS.us_uk_music },
  { id: 'hollywood_fashion', label: SHOWBIZ_NPC_CATEGORY_LABELS.hollywood_fashion },
  { id: 'producer_ceo', label: SHOWBIZ_NPC_CATEGORY_LABELS.producer_ceo },
  { id: 'media_creator', label: SHOWBIZ_NPC_CATEGORY_LABELS.media_creator },
  { id: 'asia_vpop', label: SHOWBIZ_NPC_CATEGORY_LABELS.asia_vpop },
];

const MARKET_OPTIONS: Array<{ id: 'all' | ShowbizNpcMarket; label: string }> = [
  { id: 'all', label: 'Mọi thị trường' },
  { id: 'korea', label: SHOWBIZ_NPC_MARKET_LABELS.korea },
  { id: 'us_eu', label: SHOWBIZ_NPC_MARKET_LABELS.us_eu },
  { id: 'asia_other', label: SHOWBIZ_NPC_MARKET_LABELS.asia_other },
];

export const ShowbizNpcFinderView: React.FC<ShowbizNpcFinderViewProps> = React.memo(
  ({
    state,
    phone,
    onUpdatePhone,
    onOpenDmWithContact,
    onOpenArtistProfile,
    onBridgeToStory,
    onShowBanner,
  }) => {
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState<'all' | ShowbizNpcCategory>('all');
    const [market, setMarket] = useState<'all' | ShowbizNpcMarket>('all');
    const [onlyFollowed, setOnlyFollowed] = useState(false);

    const mc = useMemo(() => getShowbizMcProfile(state), [state]);

    const allNpcs = useMemo(() => getMergedNpcDirectoryList(phone), [phone]);

    const contactsByKey = useMemo(() => {
      const map = new Map<string, ShowbizPhoneContact>();
      for (const c of phone.contacts || []) {
        const k = normalizeCharacterKey(c.name);
        if (k) map.set(k, c);
      }
      return map;
    }, [phone.contacts]);

    const followedSet = useMemo(
      () => new Set((phone.followedNpcKeys || []).map((k) => normalizeCharacterKey(k))),
      [phone.followedNpcKeys],
    );

    const filteredNpcs = useMemo(() => {
      const q = query.trim().toLowerCase();
      return allNpcs.filter((npc) => {
        if (category !== 'all' && npc.category !== category) return false;
        if (market !== 'all' && npc.market !== market) return false;
        if (onlyFollowed && !followedSet.has(normalizeCharacterKey(npc.name))) {
          return false;
        }
        if (!q) return true;
        const hay = `${npc.name} ${npc.handle} ${npc.role} ${npc.groupOrAffil || ''} ${npc.countryLabel} ${npc.vibe}`.toLowerCase();
        return hay.includes(q);
      });
    }, [allNpcs, category, market, onlyFollowed, followedSet, query]);

    const handleAddOrOpenDm = (npc: ShowbizDirectoryNpc) => {
      const key = normalizeCharacterKey(npc.name);
      const existing = contactsByKey.get(key);
      if (existing) {
        onOpenDmWithContact(existing.id);
        return;
      }
      const avatarSrc = phone.artistAvatarUrls?.[key];
      const newContact = buildContactFromDirectoryNpc(npc, avatarSrc);
      onUpdatePhone((prev) => {
        const already = (prev.contacts || []).find(
          (c) => normalizeCharacterKey(c.name) === key,
        );
        if (already) return prev;
        return {
          ...prev,
          contacts: [newContact, ...(prev.contacts || [])],
          stateRevision: (prev.stateRevision || 0) + 1,
        };
      });
      onShowBanner?.(`Đã thêm ${npc.name} (${npc.handle}) vào danh bạ DM.`, 'info');
      onOpenDmWithContact(newContact.id);
    };

    const handleToggleFollow = (npc: ShowbizDirectoryNpc) => {
      const key = normalizeCharacterKey(npc.name);
      if (!key) return;
      const isCurrentlyFollowed = followedSet.has(key);
      onUpdatePhone((prev) => {
        const cur = new Set(
          (prev.followedNpcKeys || []).map((k) => normalizeCharacterKey(k)).filter(Boolean),
        );
        if (cur.has(key)) {
          cur.delete(key);
        } else {
          cur.add(key);
        }
        return {
          ...prev,
          followedNpcKeys: Array.from(cur).slice(0, 120),
          stateRevision: (prev.stateRevision || 0) + 1,
        };
      });
      onShowBanner?.(
        isCurrentlyFollowed
          ? `Đã bỏ theo dõi ${npc.name}.`
          : `Đang theo dõi ${npc.name} (${npc.handle}) trên MXH Showbiz.`,
        'info',
      );
    };

    const handleTriggerHintPost = (npc: ShowbizDirectoryNpc) => {
      const key = normalizeCharacterKey(npc.name);
      const avatarSrc =
        contactsByKey.get(key)?.avatarData || phone.artistAvatarUrls?.[key];
      const hintPost = buildNpcHintPostForMxh(state, npc, avatarSrc);
      onUpdatePhone((prev) => ({
        ...prev,
        posts: [hintPost, ...(prev.posts || [])].slice(0, 80),
        stateRevision: (prev.stateRevision || 0) + 1,
      }));
      onShowBanner?.(
        `Đã tung tương tác/hint MXH giữa ${mc.name} & ${npc.name} lên bảng tin!`,
        'info',
      );
    };

    const handleBridgeNpcToStory = (npc: ShowbizDirectoryNpc) => {
      const key = normalizeCharacterKey(npc.name);
      const existing = contactsByKey.get(key);
      const isFollowed = followedSet.has(key);
      const relationSummary = existing
        ? `Đã có trong danh bạ DM (${existing.relation || 'đã kết nối'})${isFollowed ? ' · Đang theo dõi trên MXH' : ''}`
        : isFollowed
          ? 'Đang theo dõi trên MXH Showbiz (chưa kết nối trực tiếp)'
          : 'Chưa quen trực tiếp — cơ hội gặp gỡ / kết nối mới';
      onBridgeToStory(
        buildNpcStoryBridgePrompt(npc, mc.name || 'Wavy', relationSummary),
        { autoSend: true },
      );
    };

    return (
      <div className="space-y-3">
        {/* Search & Filter Panel */}
        <div className="space-y-2.5 rounded-2xl bg-[#131d2f]/95 p-3 ring-1 ring-white/[0.08]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Users className="h-4 w-4 text-sky-400" />
              <h3 className="text-xs font-bold text-slate-100">
                Danh bạ &amp; Tìm NPC Showbiz Toàn cầu
              </h3>
            </div>
            <span className="text-[10.5px] font-semibold text-slate-400 tabular-nums">
              Hiển thị {filteredNpcs.length} / {allNpcs.length} nhân vật
            </span>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên (Jang Wonyoung, Karina, Winter, Kim Kardashian...), @handle, nhóm nhạc..."
              aria-label="Tìm NPC Showbiz"
              className="min-h-[38px] w-full rounded-xl bg-[#0c1322] pr-8 pl-8 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-sky-400/50"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Xóa từ khóa tìm NPC"
                className="absolute top-1/2 right-1.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORY_OPTIONS.map((opt) => {
              const active = category === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setCategory(opt.id)}
                  className={`rounded-lg px-2 py-1 text-[10.5px] font-semibold transition-colors ${
                    active
                      ? 'bg-sky-500/25 text-sky-100 ring-1 ring-inset ring-sky-400/45'
                      : 'bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Market & Followed Filters */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-white/[0.06] pt-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              {MARKET_OPTIONS.map((opt) => {
                const active = market === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMarket(opt.id)}
                    className={`rounded-lg px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                      active
                        ? 'bg-emerald-500/22 text-emerald-100 ring-1 ring-inset ring-emerald-400/40'
                        : 'bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setOnlyFollowed((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                onlyFollowed
                  ? 'bg-amber-500/22 text-amber-100 ring-1 ring-inset ring-amber-400/40'
                  : 'bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-slate-200'
              }`}
            >
              <UserCheck className="h-3 w-3 shrink-0" />
              <span>Đang theo dõi ({followedSet.size})</span>
            </button>
          </div>
        </div>

        {/* NPC Result Grid */}
        {filteredNpcs.length === 0 ? (
          <div className="rounded-2xl bg-[#131d2f]/80 p-6 text-center ring-1 ring-white/[0.07]">
            <p className="text-xs font-semibold text-slate-200">
              Không tìm thấy nhân vật nào khớp bộ lọc
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('all');
                setMarket('all');
                setOnlyFollowed(false);
              }}
              className="mt-2.5 inline-flex min-h-[34px] items-center rounded-lg bg-white/[0.07] px-3 text-[11px] font-semibold text-slate-200 hover:bg-white/[0.12]"
            >
              Đặt lại bộ lọc
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {filteredNpcs.map((npc) => {
              const key = normalizeCharacterKey(npc.name);
              const existingContact = contactsByKey.get(key);
              const isFollowed = followedSet.has(key);
              const relRec = findArtistRelationshipRecord(phone, npc.name);
              const relMeta = relRec
                ? getCelebrityRelationshipStatusMeta(relRec.status)
                : null;
              const avatarSrc =
                existingContact?.avatarData || phone.artistAvatarUrls?.[key];
              const initials = npc.name
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((p) => p[0]?.toUpperCase() || '')
                .join('');

              return (
                <div
                  key={npc.id}
                  className="flex flex-col justify-between gap-2.5 rounded-2xl bg-[#131d2f]/95 p-3 ring-1 ring-white/[0.08]"
                >
                  <div className="flex items-start gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenArtistProfile({
                          name: npc.name,
                          handle: npc.handle,
                          contactId: existingContact?.id,
                          avatarData: avatarSrc,
                          roleHint: npc.role,
                        })
                      }
                      className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-sky-500/35 to-indigo-500/35 ring-1 ring-white/15"
                      title={`Xem hồ sơ ${npc.name}`}
                    >
                      {avatarSrc ? (
                        <img
                          src={avatarSrc}
                          alt={npc.name}
                          loading="lazy"
                          className="h-full w-full object-cover object-[50%_20%]"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-xs font-bold text-sky-100">
                          {initials || '★'}
                        </span>
                      )}
                    </button>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            onOpenArtistProfile({
                              name: npc.name,
                              handle: npc.handle,
                              contactId: existingContact?.id,
                              avatarData: avatarSrc,
                              roleHint: npc.role,
                            })
                          }
                          className="truncate text-[12.5px] font-bold text-slate-50 hover:text-sky-300"
                        >
                          {npc.name}
                        </button>
                        {npc.verified && (
                          <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                        )}
                        <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[9.5px] font-semibold text-slate-300">
                          {npc.countryLabel}
                        </span>
                        {relMeta && (
                          <span
                            className={`rounded px-1.5 py-0.5 text-[9px] font-bold leading-none ${relMeta.badgeClass}`}
                            title={relRec?.partnerName ? `Cùng: ${relRec.partnerName}` : relMeta.fullLabel}
                          >
                            {relMeta.compactTag}
                          </span>
                        )}
                        {existingContact && (
                          <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9.5px] font-bold text-emerald-200">
                            Trong danh bạ
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] text-slate-400">
                        <span className="truncate font-medium text-sky-300/90">
                          {npc.handle}
                        </span>
                        <span className="tabular-nums">
                          {formatCompactMediaCount(npc.followers)} followers
                        </span>
                      </div>

                      <p className="text-[11px] font-medium text-slate-200">
                        {npc.role}
                        {npc.groupOrAffil ? ` · ${npc.groupOrAffil}` : ''}
                      </p>
                      <p className="line-clamp-2 text-[10.5px] leading-snug text-slate-400">
                        {npc.vibe}
                      </p>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] pt-2">
                    <button
                      type="button"
                      onClick={() => handleAddOrOpenDm(npc)}
                      className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-sky-500/20 px-2.5 text-[10.5px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/35 hover:bg-sky-500/30"
                    >
                      {existingContact ? (
                        <>
                          <MessageCircle className="h-3 w-3 shrink-0" />
                          <span>Nhắn DM</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="h-3 w-3 shrink-0" />
                          <span>Thêm &amp; DM</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleFollow(npc)}
                      className={`inline-flex min-h-[30px] items-center gap-1 rounded-lg px-2.5 text-[10.5px] font-semibold ring-1 ring-inset transition-colors ${
                        isFollowed
                          ? 'bg-emerald-500/18 text-emerald-200 ring-emerald-400/35 hover:bg-emerald-500/28'
                          : 'bg-white/[0.05] text-slate-200 ring-white/[0.08] hover:bg-white/[0.1]'
                      }`}
                    >
                      {isFollowed ? (
                        <>
                          <Check className="h-3 w-3 shrink-0" />
                          <span>Đang theo dõi</span>
                        </>
                      ) : (
                        <span>Theo dõi</span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTriggerHintPost(npc)}
                      className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-amber-500/14 px-2.5 text-[10.5px] font-semibold text-amber-200 ring-1 ring-inset ring-amber-400/30 hover:bg-amber-500/24"
                      title="Tạo bài tương tác/hint MXH giữa MC và nhân vật này"
                    >
                      <Sparkles className="h-3 w-3 shrink-0" />
                      <span>Thả hint MXH</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleBridgeNpcToStory(npc)}
                      className="ml-auto inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-indigo-500/20 px-2.5 text-[10.5px] font-semibold text-indigo-100 ring-1 ring-inset ring-indigo-400/35 hover:bg-indigo-500/30"
                    >
                      <ArrowUpRight className="h-3 w-3 shrink-0" />
                      <span>Vào truyện</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  },
);
ShowbizNpcFinderView.displayName = 'ShowbizNpcFinderView';
