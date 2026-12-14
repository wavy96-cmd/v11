import type {
  ArkState,
  ShowbizEconomyState,
  ShowbizPhoneComment,
  ShowbizPhoneContact,
  ShowbizPhonePost,
  ShowbizPhoneState,
  ShowbizPostPhotoFrame,
  ShowbizRegionId,
} from '../types/ark';
import {
  lookupKnownCelebrityProfile,
  normalizeCharacterKey,
} from './characterUtils';
import { formatCompactCountDot } from './currencyFormat';
import { formatUsd } from './showbizEconomy';
import {
  formatCompactMediaCount,
} from './showbizMediaEngine';
import {
  getShowbizAccountTypeLabel,
  getShowbizMcProfile,
  lookupRealWorldCelebrityFollowers,
  makeShowbizHandle,
  resolveShowbizBluecheck,
  sanitizeModernShowbizContextText,
} from './showbizPhone';
import {
  getShowbizRegionMeta,
  resolveShowbizRegion,
} from './showbizRegionEngine';

export interface ArtistProfileTarget {
  name: string;
  handle?: string;
  contactId?: string;
  isMc?: boolean;
  avatarData?: string;
  verified?: boolean;
  roleHint?: string;
}

export interface ArtistAchievementItem {
  id: string;
  kind: 'chart' | 'release' | 'video' | 'contract' | 'story';
  title: string;
  subtitle: string;
  metric?: string;
}

export interface ShowbizArtistProfileData {
  name: string;
  realName?: string;
  handle: string;
  isMc: boolean;
  verified: boolean;
  avatarData?: string;
  contactId?: string;
  roleLabel: string;
  managementCompany: string;
  followersCount: number;
  followerDelta?: number;
  monthlyListeners?: number;
  youtubeSubscribers?: number;
  bestChartRank?: number;
  fameTierLabel: string;
  reputationNote: string;
  bio: string;
  achievements: ArtistAchievementItem[];
  posts: ShowbizPhonePost[];
  mentionedPostsCount: number;
}

export interface EcosystemCelebrityChip {
  key: string;
  name: string;
  handle: string;
  avatarData?: string;
  verified: boolean;
  followers: number;
  subtitle: string;
  contactId?: string;
  isMc?: boolean;
}

const KNOWN_MANAGEMENT_COMPANIES: Record<string, string> = {
  jennie: 'ODD ATELIER / YG Entertainment',
  lisa: 'LLOUD / RCA Records',
  rose: 'THEBLACKLABEL / Atlantic Records',
  jisoo: 'BLISSOO / YG Entertainment',
  blackpink: 'YG Entertainment',
  'g-dragon': 'Galaxy Corporation',
  gdragon: 'Galaxy Corporation',
  iu: 'EDAM Entertainment',
  jungkook: 'BIGHIT MUSIC / HYBE',
  v: 'BIGHIT MUSIC / HYBE',
  jimin: 'BIGHIT MUSIC / HYBE',
  bts: 'BIGHIT MUSIC / HYBE',
  karina: 'SM Entertainment',
  winter: 'SM Entertainment',
  aespa: 'SM Entertainment',
  wonyoung: 'Starship Entertainment',
  'jang wonyoung': 'Starship Entertainment',
  ive: 'Starship Entertainment',
  newjeans: 'ADOR / HYBE',
  minji: 'ADOR / HYBE',
  hanni: 'ADOR / HYBE',
  'cha eunwoo': 'Fantagio',
  'cha eun-woo': 'Fantagio',
  'song hye kyo': 'United Artists Agency (UAA)',
  'son ye jin': 'MSteam Entertainment',
  'hyun bin': 'VAST Entertainment',
  'taylor swift': 'Taylor Swift Productions / Republic Records',
  'the weeknd': 'XO / Republic Records',
  'billie eilish': 'Darkroom / Interscope Records',
  'ariana grande': 'Republic Records',
  'sabrina carpenter': 'Island Records',
  'olivia rodrigo': 'Geffen Records',
  'dua lipa': 'Radical22 / Warner Records',
  'kendrick lamar': 'pgLang / Interscope Records',
  drake: 'OVO Sound / Republic Records',
  'travis scott': 'Cactus Jack / Epic Records',
  'playboi carti': 'Opium / Interscope Records',
  'sza': 'Top Dawg Entertainment / RCA Records',
  'frank ocean': 'Blonded (Độc lập)',
  'tyler, the creator': 'Golf Wang / Columbia Records',
  'timothee chalamet': 'UTA (United Talent Agency)',
  zendaya: 'CAA (Creative Artists Agency)',
  'jacob elordi': 'GERSH / CAA',
  'son tung m-tp': 'M-TP Entertainment',
  'sơn tùng m-tp': 'M-TP Entertainment',
  hieuthuhai: 'NOMAD MGMT Vietnam',
  tlinh: 'Independent / Universal Music Vietnam',
  wren: 'mono / Warner Music Vietnam',
  'wren evans': 'mono / Warner Music Vietnam',
  lowg: 'Rap Nhà Làm',
  'low g': 'Rap Nhà Làm',
  mck: 'Independent / Nger Studio',
  'rhyder': 'DGHouse Entertainment',
  soobin: 'SpaceSpeakers Label',
  binz: 'SpaceSpeakers Label',
  'touliver': 'SpaceSpeakers Group',
  'den vau': 'Đen Vâu Production (Độc lập)',
  'đen vâu': 'Đen Vâu Production (Độc lập)',
  'hoang thuy linh': 'The Leaders / Sony Music Vietnam',
  'my tam': 'MT Entertainment',
  'mỹ tâm': 'MT Entertainment',
  yoasobi: 'Sony Music Entertainment Japan',
  'fujii kaze': 'HEHN Records / Universal Sigma',
  vaundy: 'SDR / Sony Music Labels',
  'central cee': 'CC4L / Columbia Records UK',
  'dave': 'Neighbourhood Recordings',
};

function stableHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function resolveFameTierLabel(
  followers: number,
  bestChartRank?: number,
  verified?: boolean,
): string {
  if (followers >= 35_000_000 || (bestChartRank !== undefined && bestChartRank <= 3 && followers >= 5_000_000)) {
    return 'Biểu tượng Toàn cầu';
  }
  if (followers >= 8_000_000 || (bestChartRank !== undefined && bestChartRank <= 10)) {
    return 'Siêu sao Hạng A';
  }
  if (followers >= 1_500_000 || (bestChartRank !== undefined && bestChartRank <= 35)) {
    return 'Nghệ sĩ Nổi tiếng';
  }
  if (followers >= 250_000 || (bestChartRank !== undefined && bestChartRank <= 100)) {
    return 'Ngôi sao Đang lên';
  }
  if (followers >= 30_000 || verified) {
    return 'Tài năng Triển vọng';
  }
  return 'Tài khoản Đời thường';
}

function extractAgencyFromText(text: string): string | null {
  const clean = sanitizeModernShowbizContextText(text, 600);
  if (!clean) return null;
  const patterns = [
    /(?:công\s*ty(?:\s*quản\s*lý)?|hãng\s*đĩa|label|trực\s*thuộc|thuộc\s*nhà|quản\s*lý\s*bởi)\s*[:\-]?\s*([A-ZÀ-ỹ0-9][A-Za-zÀ-ỹ0-9&.\-\s]{2,36})/i,
    /\b(YG\s*Entertainment|HYBE(?:\s*Labels)?|SM\s*Entertainment|JYP\s*Entertainment|THEBLACKLABEL|ADOR|Starship\s*Entertainment|Republic\s*Records|Interscope\s*Records|Columbia\s*Records|Atlantic\s*Records|Warner\s*Records|Universal\s*Music|SpaceSpeakers(?:\s*Label)?|M-TP\s*Entertainment|Sony\s*Music)\b/i,
  ];
  for (const re of patterns) {
    const m = clean.match(re);
    if (m?.[1]) {
      const candidate = m[1].replace(/[.,;!?()\[\]]+.*$/, '').trim();
      if (candidate.length >= 2 && candidate.length <= 42) {
        return candidate;
      }
    }
  }
  return null;
}

function fallbackManagementCompany(
  name: string,
  region: ShowbizRegionId,
  followers: number,
): string {
  const key = normalizeCharacterKey(name);
  if (KNOWN_MANAGEMENT_COMPANIES[key]) {
    return KNOWN_MANAGEMENT_COMPANIES[key];
  }
  const h = stableHash(`${name}_${region}`);
  if (followers < 80_000) {
    return 'Nghệ sĩ Độc lập (Independent)';
  }
  const pools: Record<ShowbizRegionId, string[]> = {
    kpop_korea: [
      'HYBE Labels',
      'YG Entertainment',
      'SM Entertainment',
      'JYP Entertainment',
      'THEBLACKLABEL',
      'Starship Entertainment',
    ],
    vpop_vietnam: [
      'SpaceSpeakers Label',
      'NOMAD MGMT Vietnam',
      'Universal Music Vietnam',
      'Warner Music Vietnam',
      'Sony Music Vietnam',
      'Nghệ sĩ Độc lập',
    ],
    us_west_global: [
      'Republic Records',
      'Interscope Records',
      'Columbia Records',
      'Atlantic Records',
      'RCA Records',
      'Independent / Distribution',
    ],
    us_east_global: [
      'Republic Records NYC',
      'Def Jam Recordings',
      'Roc Nation',
      'Columbia Records',
      'Atlantic Records',
      'Independent / Distribution',
    ],
    global_international: [
      'Republic Records',
      'Warner Records',
      'Universal Music Group',
      'Sony Music Global',
      'Independent Label',
    ],
    uk_europe: [
      'Polydor Records UK',
      'Columbia Records UK',
      'Parlophone / Warner UK',
      'Island Records UK',
    ],
    jpop_japan: [
      'Sony Music Entertainment Japan',
      'Universal Music Japan',
      'Avex Trax',
      'Warner Music Japan',
    ],
  };
  const list = pools[region] || pools.us_west_global;
  return list[h % list.length];
}

function findMatchingContact(
  contacts: ShowbizPhoneContact[],
  target: ArtistProfileTarget,
): ShowbizPhoneContact | undefined {
  if (target.contactId) {
    const exact = contacts.find((c) => c.id === target.contactId);
    if (exact) return exact;
  }
  const targetNameKey = normalizeCharacterKey(target.name);
  const targetHandle = (target.handle || '').trim().toLowerCase();
  return contacts.find((c) => {
    if (targetNameKey && normalizeCharacterKey(c.name) === targetNameKey) {
      return true;
    }
    if (targetHandle && c.handle && c.handle.trim().toLowerCase() === targetHandle) {
      return true;
    }
    return false;
  });
}

function findMatchingPortraitAvatar(
  state: ArkState,
  name: string,
): string | undefined {
  const key = normalizeCharacterKey(name);
  if (!key) return undefined;
  const portrait = (state.portraitBank?.portraits || []).find(
    (p) => normalizeCharacterKey(p.name) === key,
  );
  return portrait?.imageData || undefined;
}

export function resolveShowbizArtistProfile(
  state: ArkState,
  phone: ShowbizPhoneState,
  economy: ShowbizEconomyState,
  target: ArtistProfileTarget,
): ShowbizArtistProfileData {
  const mc = getShowbizMcProfile(state);
  const region = resolveShowbizRegion(state, phone);
  const regionMeta = getShowbizRegionMeta(region);

  const targetKey = normalizeCharacterKey(target.name);
  const mcKeys = new Set(
    [mc.name, mc.realName]
      .map((s) => normalizeCharacterKey(s))
      .filter(Boolean),
  );
  const targetHandleNormalized = (target.handle || '').trim().toLowerCase();
  const isMc =
    Boolean(target.isMc) ||
    (Boolean(targetKey) && mcKeys.has(targetKey)) ||
    (Boolean(targetHandleNormalized) &&
      targetHandleNormalized === mc.handle.trim().toLowerCase());

  const contact = isMc
    ? undefined
    : findMatchingContact(phone.contacts || [], target);
  const displayName = isMc
    ? mc.name
    : contact?.name || target.name.trim() || 'Nghệ sĩ';
  const handle = isMc
    ? mc.handle
    : contact?.handle || target.handle || makeShowbizHandle(displayName);
  const knownCeleb = lookupKnownCelebrityProfile(displayName);
  const realWorldLookup = lookupRealWorldCelebrityFollowers(displayName);
  const normKey = normalizeCharacterKey(displayName);

  // Avatar resolution: MC -> Contact -> Portrait Bank -> Post authorAvatar -> target
  const feedAuthoredPosts = (phone.posts || []).filter((p) => {
    if (isMc) return Boolean(p.isMc);
    if (contact && p.authorId === contact.id) return true;
    return (
      normalizeCharacterKey(p.authorName) === normKey ||
      (handle && p.authorHandle?.trim().toLowerCase() === handle.trim().toLowerCase())
    );
  });
  const storedProfilePosts = !isMc && normKey
    ? phone.artistProfilePosts?.[normKey] || []
    : [];
  const mergedPostMap = new Map<string, ShowbizPhonePost>();
  for (const p of [...feedAuthoredPosts, ...storedProfilePosts]) {
    if (!mergedPostMap.has(p.id)) {
      mergedPostMap.set(p.id, p);
    }
  }
  const authoredPosts = Array.from(mergedPostMap.values()).sort(
    (a, b) => (b.createdAt || 0) - (a.createdAt || 0),
  );

  const mentionedPostsCount = (phone.posts || []).filter((p) => {
    if (authoredPosts.some((ap) => ap.id === p.id)) return false;
    const hay = `${p.content || ''} ${p.comments.map((c) => `${c.authorName} ${c.text}`).join(' ')}`.toLowerCase();
    return displayName.length >= 2 && hay.includes(displayName.toLowerCase());
  }).length;

  const storedArtistAvatar = normKey ? phone.artistAvatarUrls?.[normKey] : undefined;
  const isManualUploadedArtistAvatar = Boolean(
    storedArtistAvatar && storedArtistAvatar.startsWith('data:image/'),
  );

  const avatarData = isMc
    ? (phone.customMcAvatarData || '').trim() ||
      mc.avatarData ||
      findMatchingPortraitAvatar(state, mc.realName)
    : (isManualUploadedArtistAvatar ? storedArtistAvatar : undefined) ||
      contact?.avatarData ||
      storedArtistAvatar ||
      findMatchingPortraitAvatar(state, displayName) ||
      target.avatarData ||
      authoredPosts.find((p) => p.authorAvatarData)?.authorAvatarData;

  // Chart & Streaming metrics sync
  const achievements: ArtistAchievementItem[] = [];
  let bestChartRank: number | undefined;
  const pushBestRank = (rank?: number) => {
    if (typeof rank === 'number' && rank > 0) {
      bestChartRank =
        bestChartRank === undefined ? rank : Math.min(bestChartRank, rank);
    }
  };

  const matchArtistName = (artistField: string): boolean => {
    const low = (artistField || '').toLowerCase();
    if (!low) return false;
    if (isMc) {
      return (
        (mc.name.length >= 2 && low.includes(mc.name.toLowerCase())) ||
        (mc.realName.length >= 2 && low.includes(mc.realName.toLowerCase()))
      );
    }
    return displayName.length >= 2 && low.includes(displayName.toLowerCase());
  };

  // Billboard Top 100
  for (const entry of economy.billboard || []) {
    if (matchArtistName(entry.artist)) {
      pushBestRank(entry.rank);
      achievements.push({
        id: `ach_bb_${entry.id}`,
        kind: 'chart',
        title: entry.title,
        subtitle: `Billboard Hot 100 · Đỉnh #${entry.peakRank} · ${entry.weeksOnChart} tuần`,
        metric: `#${entry.rank}`,
      });
    }
  }

  // Regional Top 100
  for (const entry of economy.melon || []) {
    if (matchArtistName(entry.artist)) {
      pushBestRank(entry.rank);
      achievements.push({
        id: `ach_reg_${entry.id}`,
        kind: 'chart',
        title: entry.title,
        subtitle: `${regionMeta.regionalChartTitle} · ${entry.streamsLabel}`,
        metric: `#${entry.rank}`,
      });
    }
  }

  // Spotify charts & monthly listeners
  let monthlyListeners: number | undefined = isMc
    ? phone.creatorStats?.spotifyMonthlyListeners
    : undefined;
  const spBoards = [
    ...(phone.spotifyCharts?.global_100 || []),
    ...(phone.spotifyCharts?.regional_100 || []),
    ...(phone.spotifyCharts?.viral_50 || []),
  ];
  const seenSpTitles = new Set<string>();
  for (const sp of spBoards) {
    if (matchArtistName(sp.artist)) {
      pushBestRank(sp.rank);
      const tKey = sp.title.toLowerCase();
      if (!seenSpTitles.has(tKey) && achievements.length < 8) {
        seenSpTitles.add(tKey);
        achievements.push({
          id: `ach_sp_${sp.id}`,
          kind: 'chart',
          title: sp.title,
          subtitle: `Spotify Top · ${formatCompactCountDot(sp.dailyStreams)} stream/ngày`,
          metric: `#${sp.rank}`,
        });
      }
      if (!monthlyListeners && sp.dailyStreams > 0) {
        monthlyListeners = Math.round(sp.dailyStreams * 9.5);
      }
    }
  }

  // MC Music Releases
  if (isMc) {
    for (const rel of (phone.musicReleases || []).slice(0, 4)) {
      achievements.push({
        id: `ach_rel_${rel.id}`,
        kind: 'release',
        title: rel.title,
        subtitle: `${rel.genre || 'Phát hành âm nhạc'} · ${formatCompactMediaCount(rel.spotifyStreams || rel.viewsCount || 0)} lượt nghe`,
        metric: rel.releaseType || 'Single',
      });
    }
  }

  // YouTube Sub Leaderboard & Trending Videos
  let youtubeSubscribers: number | undefined = isMc
    ? phone.creatorStats?.youtubeSubscribers
    : undefined;
  const ytChannel = (phone.youtubeSubLeaderboard || []).find((ch) =>
    isMc
      ? Boolean(ch.isMain)
      : normalizeCharacterKey(ch.name) === normKey ||
        (ch.handle && ch.handle.trim().toLowerCase() === handle.trim().toLowerCase()),
  );
  if (ytChannel) {
    youtubeSubscribers = ytChannel.subscribers;
    if (ytChannel.rank <= 100) {
      achievements.push({
        id: `ach_yt_${ytChannel.id}`,
        kind: 'video',
        title: `BXH YouTube #${ytChannel.rank} (${regionMeta.shortLabel})`,
        subtitle: `${formatCompactMediaCount(ytChannel.subscribers)} người đăng ký`,
        metric: `#${ytChannel.rank}`,
      });
    }
  }

  for (const vid of (phone.trendingVideos || []).slice(0, 12)) {
    if (matchArtistName(vid.channelName)) {
      achievements.push({
        id: `ach_vid_${vid.id}`,
        kind: 'video',
        title: vid.title,
        subtitle: `Trending #${vid.rank} · ${formatCompactMediaCount(vid.viewsCount)} lượt xem`,
        metric: `#${vid.rank}`,
      });
    }
  }

  // Contracts & Collabs linked with this artist
  for (const ctr of (economy.contracts || []).slice(0, 20)) {
    if (
      isMc
        ? ctr.status === 'active' || ctr.status === 'completed'
        : normalizeCharacterKey(ctr.partnerName) === normKey
    ) {
      achievements.push({
        id: `ach_ctr_${ctr.id}`,
        kind: 'contract',
        title: isMc ? `${ctr.partnerName} — ${ctr.roleTitle}` : ctr.roleTitle,
        subtitle:
          ctr.status === 'completed'
            ? `Đã hoàn tất · ${formatUsd(ctr.totalValueUsd, { compact: true })}`
            : ctr.status === 'active'
              ? `Đang hợp tác (${ctr.progressPct}%)`
              : `Đang đề xuất hợp tác`,
        metric: ctr.status === 'completed' ? 'Hoàn tất' : ctr.status === 'active' ? `${ctr.progressPct}%` : 'Lời mời',
      });
    }
  }

  // Followers count & delta
  const postAuthorFollowers = authoredPosts[0]?.authorFollowers;
  const followersCount = isMc
    ? phone.creatorStats?.instaFollowers || 12_000
    : contact?.followers ||
      postAuthorFollowers ||
      realWorldLookup?.followers ||
      (youtubeSubscribers ? Math.round(youtubeSubscribers * 1.15) : undefined) ||
      (bestChartRank !== undefined
        ? Math.max(120_000, Math.round((105 - bestChartRank) * 42_000))
        : 24_500 + (stableHash(displayName) % 180_000));

  const followerDelta = isMc
    ? phone.creatorStats?.instaDelta
    : contact?.followerDelta ?? authoredPosts[0]?.authorFollowerDelta;

  const verified = isMc
    ? followersCount >= 10_000 || Boolean(economy.companyFounded) || bestChartRank !== undefined
    : Boolean(
        target.verified ||
          contact?.verified ||
          authoredPosts[0]?.verified ||
          knownCeleb ||
          realWorldLookup ||
          bestChartRank !== undefined ||
          resolveShowbizBluecheck({
            name: displayName,
            role: contact?.role || target.roleHint || '',
            bio: contact?.bio || '',
            handle,
          }),
      );

  // Role label
  const roleLabel = isMc
    ? mc.role || 'Nghệ sĩ / Ca sĩ'
    : contact?.role ||
      knownCeleb?.role ||
      target.roleHint ||
      (authoredPosts[0]
        ? getShowbizAccountTypeLabel(authoredPosts[0].authorType)
        : bestChartRank !== undefined
          ? 'Nghệ sĩ BXH Âm nhạc'
          : 'Nghệ sĩ / Người nổi tiếng');

  // Management company / agency
  let managementCompany = '';
  if (isMc) {
    managementCompany = economy.companyFounded
      ? `${economy.companyName} (Công ty riêng)`
      : economy.managerProfile?.agencyName
        ? `${economy.managerProfile.agencyName} · QL ${economy.managerProfile.name}`
        : economy.managerProfile?.name
          ? `Nghệ sĩ Độc lập · QL ${economy.managerProfile.name}`
          : 'Nghệ sĩ Độc lập';
  } else {
    const storyCorpus = [
      contact?.bio || '',
      contact?.role || '',
      ...(state.memory?.entries || [])
        .filter((m) =>
          `${m.title} ${m.content}`.toLowerCase().includes(displayName.toLowerCase()),
        )
        .slice(0, 2)
        .map((m) => m.content),
    ].join(' ');
    managementCompany =
      KNOWN_MANAGEMENT_COMPANIES[normKey] ||
      extractAgencyFromText(storyCorpus) ||
      fallbackManagementCompany(displayName, region, followersCount);
  }

  // Fame tier & reputation note
  const fameTierLabel = resolveFameTierLabel(
    followersCount,
    bestChartRank,
    verified,
  );
  const reputationNote = isMc
    ? economy.lastChartSummary ||
      (followerDelta && followerDelta > 0
        ? `Độ nhận diện tăng +${formatCompactMediaCount(followerDelta)} follower từ diễn biến truyện gần đây.`
        : `Đang hoạt động tích cực tại thị trường ${regionMeta.shortLabel}.`)
    : contact?.followerEventReason ||
      (followerDelta && followerDelta > 0
        ? `Đang lên xu hướng (+${formatCompactMediaCount(followerDelta)} follower gần đây).`
        : followerDelta && followerDelta < 0
          ? `Đang chịu biến động dư luận (${formatCompactMediaCount(followerDelta)} follower).`
          : bestChartRank !== undefined
            ? `Đang giữ sức nóng ổn định trên BXH #${bestChartRank} (${regionMeta.shortLabel}).`
            : `Độ nhận diện ổn định trong hệ sinh thái ${regionMeta.shortLabel}.`);

  // Short modern bio
  const rawBio = isMc
    ? mc.bio ||
      `${mc.name} — nghệ sĩ hoạt động tại ${regionMeta.shortLabel}${economy.companyFounded ? `, nhà sáng lập ${economy.companyName}` : ''}.`
    : contact?.bio ||
      knownCeleb?.signature ||
      knownCeleb?.personality ||
      `${displayName} (${roleLabel}) · Trực thuộc ${managementCompany}. Hoạt động nổi bật tại thị trường ${regionMeta.shortLabel}.`;

  const bio =
    sanitizeModernShowbizContextText(rawBio, 220) ||
    `${displayName} — ${roleLabel} trực thuộc ${managementCompany}.`;

  // Deduplicate achievements cleanly & cap to 6
  const uniqueAchievements: ArtistAchievementItem[] = [];
  const seenAchTitles = new Set<string>();
  for (const item of achievements) {
    const k = `${item.kind}:${item.title.toLowerCase()}`;
    if (seenAchTitles.has(k)) continue;
    seenAchTitles.add(k);
    uniqueAchievements.push(item);
    if (uniqueAchievements.length >= 6) break;
  }

  return {
    name: displayName,
    ...(isMc && mc.realName !== mc.name ? { realName: mc.realName } : {}),
    handle,
    isMc,
    verified,
    avatarData,
    contactId: contact?.id,
    roleLabel,
    managementCompany,
    followersCount,
    followerDelta,
    monthlyListeners,
    youtubeSubscribers,
    bestChartRank,
    fameTierLabel,
    reputationNote,
    bio,
    achievements: uniqueAchievements,
    posts: authoredPosts.slice(0, 20),
    mentionedPostsCount,
  };
}

/**
 * Collects a compact, de-duplicated roster of celebrities/artists from the current save's
 * contacts, MXH posts, regional charts, and trending videos for quick 1-tap profile browsing in MXH.
 */
export function collectSocialEcosystemCelebrities(
  state: ArkState,
  phone: ShowbizPhoneState,
  economy: ShowbizEconomyState,
): EcosystemCelebrityChip[] {
  const mc = getShowbizMcProfile(state);
  const results: EcosystemCelebrityChip[] = [];
  const seen = new Set<string>();

  const pushChip = (chip: Omit<EcosystemCelebrityChip, 'key'>) => {
    const key = normalizeCharacterKey(chip.name);
    if (!key || seen.has(key)) return;
    seen.add(key);
    results.push({ ...chip, key });
  };

  const resolveChipAvatar = (
    name: string,
    directAvatar?: string,
  ): string | undefined => {
    const key = normalizeCharacterKey(name);
    const stored = key ? phone.artistAvatarUrls?.[key] : undefined;
    if (stored && stored.startsWith('data:image/')) return stored;
    return directAvatar || stored || findMatchingPortraitAvatar(state, name);
  };

  // 1. Main character first
  pushChip({
    name: mc.name,
    handle: mc.handle,
    avatarData:
      (phone.customMcAvatarData || '').trim() ||
      mc.avatarData ||
      findMatchingPortraitAvatar(state, mc.realName),
    verified:
      (phone.creatorStats?.instaFollowers || 0) >= 10_000 ||
      Boolean(economy.companyFounded),
    followers: phone.creatorStats?.instaFollowers || 12_000,
    subtitle: 'Hồ sơ của bạn',
    isMc: true,
  });

  // 2. Top save contacts (prioritize verified / high-follower showbiz figures)
  const sortedContacts = [...(phone.contacts || [])]
    .sort((a, b) => (b.followers || 0) - (a.followers || 0))
    .slice(0, 8);
  for (const c of sortedContacts) {
    pushChip({
      name: c.name,
      handle: c.handle || makeShowbizHandle(c.name),
      avatarData: resolveChipAvatar(c.name, c.avatarData),
      verified: Boolean(c.verified),
      followers: c.followers || 0,
      subtitle: c.role || 'Liên hệ save',
      contactId: c.id,
    });
  }

  // 3. Top artists from ALL active charts (Regional/Melon, Billboard, Spotify Global/Regional/Viral, YouTube Top 100)
  const blockedSet = new Set(
    (phone.blockedShowbizNames || [])
      .map((b) => normalizeCharacterKey(b))
      .filter(Boolean),
  );
  const isBlocked = (name: string) => {
    const k = normalizeCharacterKey(name);
    return !k || blockedSet.has(k);
  };

  const chartEntries = [
    ...(economy.melon || []).slice(0, 18),
    ...(economy.billboard || []).slice(0, 18),
  ];
  for (const entry of chartEntries) {
    if (!entry?.artist || entry.isStoryArtist) continue;
    const primaryArtist = entry.artist
      .split(/\s*(?:&|feat\.?|ft\.?|x|,)\s*/i)[0]
      ?.trim();
    if (!primaryArtist || primaryArtist.length < 2 || isBlocked(primaryArtist)) continue;
    const realFol = lookupRealWorldCelebrityFollowers(primaryArtist)?.followers;
    pushChip({
      name: primaryArtist,
      handle: makeShowbizHandle(primaryArtist),
      avatarData: resolveChipAvatar(primaryArtist),
      verified: true,
      followers: realFol || Math.max(450_000, (105 - entry.rank) * 95_000),
      subtitle: `BXH #${entry.rank}`,
    });
  }

  // 3b. Spotify Global / Regional / Viral chart superstars
  const spotifyBoards = [
    ...(phone.spotifyCharts?.global_100 || []).slice(0, 16),
    ...(phone.spotifyCharts?.regional_100 || []).slice(0, 16),
    ...(phone.spotifyCharts?.viral_50 || []).slice(0, 10),
  ];
  for (const entry of spotifyBoards) {
    if (!entry?.artist || entry.isMcTrack) continue;
    const primaryArtist = entry.artist
      .split(/\s*(?:&|feat\.?|ft\.?|x|,)\s*/i)[0]
      ?.trim();
    if (!primaryArtist || primaryArtist.length < 2 || isBlocked(primaryArtist)) continue;
    const realFol = lookupRealWorldCelebrityFollowers(primaryArtist)?.followers;
    pushChip({
      name: primaryArtist,
      handle: makeShowbizHandle(primaryArtist),
      avatarData: resolveChipAvatar(primaryArtist),
      verified: true,
      followers:
        realFol ||
        entry.monthlyListeners ||
        Math.max(420_000, (105 - entry.rank) * 85_000),
      subtitle: `Spotify #${entry.rank}`,
    });
  }

  // 3c. YouTube Sub Top 100 creators/artists
  for (const ch of (phone.youtubeSubLeaderboard || []).slice(0, 14)) {
    if (!ch?.name || ch.isMain || isBlocked(ch.name)) continue;
    if (ch.creatorType && ch.creatorType !== 'artist' && ch.creatorType !== 'npc') continue;
    pushChip({
      name: ch.name,
      handle: ch.handle || makeShowbizHandle(ch.name),
      avatarData: resolveChipAvatar(ch.name, ch.avatarData),
      verified: Boolean(ch.verified ?? true),
      followers: ch.instaFollowers || ch.subscribers || 500_000,
      subtitle: `YT Top #${ch.rank}`,
    });
  }

  // 4. Trending video creators
  for (const vid of (phone.trendingVideos || []).slice(0, 6)) {
    if (!vid.channelName || isBlocked(vid.channelName)) continue;
    pushChip({
      name: vid.channelName,
      handle: vid.channelHandle || makeShowbizHandle(vid.channelName),
      avatarData: resolveChipAvatar(vid.channelName),
      verified: Boolean(vid.verified),
      followers:
        vid.channelInstaFollowers ||
        vid.channelSubscribers ||
        lookupRealWorldCelebrityFollowers(vid.channelName)?.followers ||
        280_000,
      subtitle: `Trending #${vid.rank}`,
    });
  }

  return results.slice(0, 60);
}

type ArtistPersonaVibe = 'female_glam' | 'male_hiphop_studio' | 'male_pop_stage';

const KNOWN_FEMALE_ARTIST_KEYS = new Set([
  'jennie', 'lisa', 'jisoo', 'rose', 'iu', 'taeyeon', 'karina', 'winter', 'wonyoung',
  'ningning', 'giselle', 'hanni', 'minji', 'haerin', 'danielle', 'hyein', 'nayeon',
  'momo', 'sana', 'tzuyu', 'chaeyoung', 'mina', 'irene', 'seulgi', 'wendy', 'joy', 'yeri',
  'suzy', 'han so hee', 'song hye kyo', 'hwasa', 'chungha', 'sunmi', 'bibi', 'lee young ji',
  'taylor swift', 'ariana grande', 'billie eilish', 'dua lipa', 'olivia rodrigo',
  'sabrina carpenter', 'sza', 'doja cat', 'rihanna', 'beyonce', 'lady gaga', 'miley cyrus',
  'selena gomez', 'lana del rey', 'adele', 'doechii', 'tate mcrae', 'gracie abrams',
  'chappell roan', 'charli xcx', 'rosalia', 'karol g', 'shakira', 'kylie jenner', 'kendall jenner',
  'my tam', 'hoang thuy linh', 'bich phuong', 'min', 'tlinh', 'phao', 'amee', 'hoa minzy',
  'van mai huong', 'phuong ly', 'chi pu', 'suboi', 'toc tien', 'thuy chi', 'phuong my chi',
  'orange', 'lyly', 'juky san', 'bao anh', 'dong nhi', 'hari won', 'ninh duong lan ngoc',
  'yoasobi', 'ado', 'aimyon', 'utada hikaru', 'lisa japan', 'blackpink', 'aespa', 'newjeans',
  'ive', 'twice', 'le sserafim', 'itzy', 'red velvet', 'g idle', 'illit', 'babymonster',
]);

const KNOWN_HIPHOP_MALE_KEYS = new Set([
  'kendrick lamar', 'drake', 'travis scott', 'future', 'metro boomin', 'playboi carti',
  'kanye west', 'ye', 'tyler the creator', 'asap rocky', 'j cole', '21 savage', 'lil baby',
  'gunna', 'don toliver', 'central cee', 'dave', 'stormzy', 'g dragon', 'zico', 'jay park',
  'crush', 'dean', 'beenzino', 'sik k', 'ph 1', 'gray', 'loco', 'minho', 'suga', 'agust d',
  'rm', 'j hope', 'hieuthuhai', 'den vau', 'binz', 'karik', 'rhymastic', 'justatee', 'b ray',
  'low g', 'mck', 'rhyder', 'wxrdie', 'andree right hand', 'double2t', '24k right', 'obito',
  'hustlang robbe', 'bigdaddy', 'son tung m tp', 'soobin', 'the weeknd', 'bad bunny', 'post malone',
]);

function detectArtistPersonaVibe(
  name: string,
  roleLabel: string,
  bio: string,
): ArtistPersonaVibe {
  const key = normalizeCharacterKey(name);
  if (KNOWN_FEMALE_ARTIST_KEYS.has(key)) return 'female_glam';
  if (KNOWN_HIPHOP_MALE_KEYS.has(key)) return 'male_hiphop_studio';

  const combined = `${name} ${roleLabel} ${bio}`.toLowerCase();
  if (
    /(?:nữ ca sĩ|nữ idol|nữ diễn viên|người mẫu nữ|hoa hậu|beauty|girl group|nữ hoàng|cô nàng|chị đẹp|diva|actress|female|model)/i.test(
      combined,
    ) ||
    /(?:thị |ngọc |linh$|anh$|vy$|nhi$|trâm$|hân$|chi$|my$|ngân$|thảo$|hương$|trang$|uyên$|yến$|như$|tâm$|phương$|nhã$|hà$)/i.test(
      name.trim().toLowerCase(),
    )
  ) {
    return 'female_glam';
  }
  if (/(?:rapper|hip-?hop|producer|beatmaker|dj|trap|r&b|underground)/i.test(combined)) {
    return 'male_hiphop_studio';
  }
  return 'male_pop_stage';
}

/**
 * Tự động tạo 3–5 bài đăng trang cá nhân có chiều sâu & khung ảnh sống động
 * (tự sướng trước gương, cà phê/dạo phố, OOTD hậu trường cho nghệ sĩ nữ;
 * nhá hàng beat phòng thu, siêu xe/streetwear, lịch tour diễn cho nghệ sĩ nam/rapper).
 * Kết quả được lưu bền vững vào `phone.artistProfilePosts[normKey]` để profile không bao giờ trống 0 bài.
 */
export function generateSeededArtistProfilePosts(
  state: ArkState,
  phone: ShowbizPhoneState,
  profile: ShowbizArtistProfileData,
  count = 4,
  salt = 0,
): ShowbizPhonePost[] {
  const region = resolveShowbizRegion(state, phone);
  const regionMeta = getShowbizRegionMeta(region);
  const vibe = detectArtistPersonaVibe(profile.name, profile.roleLabel, profile.bio);
  const seed = stableHash(`${profile.name}|${profile.handle}|${salt}`);
  const now = Date.now();
  const topWorkTitle =
    profile.achievements.find((a) => a.kind === 'chart' || a.kind === 'release')?.title ||
    'track mới sắp ra mắt';
  const cityHub = regionMeta.hubs[seed % regionMeta.hubs.length] || 'Seoul';

  interface PostTemplate {
    content: string;
    locationTag: string;
    hashtags: string[];
    photoFrame: ShowbizPostPhotoFrame;
    fanComments: string[];
  }

  const femaleTemplates: PostTemplate[] = [
    {
      content: `Vừa xong lịch tập chiều nay, tranh thủ chụp nhanh tấm trước gương trước khi đi ăn tối 🪞✨ Mọi người hôm nay thế nào rồi?`,
      locationTag: `${profile.managementCompany} Practice Room`,
      hashtags: ['#mirrorcheck', '#dailyvibe', '#backstage'],
      photoFrame: {
        style: 'mirror_selfie',
        title: 'Mirror Selfie · Phòng tập & Hậu trường',
        sceneDescription: `${profile.name} tạo dáng tự nhiên trước gương lớn trong ánh đèn vàng ấm, áo croptop tối giản phối quần ống rộng cùng tai nghe chụp tai trên cổ.`,
        moodTag: 'Selfie gương',
        accentGradient: 'linear-gradient(135deg, #4c1d95 0%, #9d174d 52%, #111827 100%)',
      },
      fanComments: [
        `Visual đỉnh không góc chết luôn ${profile.name} ơi!! 😍✨`,
        `Xin info chiếc áo với chiếc ốp điện thoại trong gương gấp ạ 😭💖`,
        `Tập luyện vất vả nhớ ăn uống đầy đủ nha!!`,
      ],
    },
    {
      content: `Một buổi chiều không lịch trình ở ${cityHub}. Cà phê đá, nắng nhẹ và nghe lại bản demo "${topWorkTitle}" ☕🌤️`,
      locationTag: `${cityHub} · Boutique Café`,
      hashtags: ['#offduty', '#cafehopping', '#slowday'],
      photoFrame: {
        style: 'cafe_street',
        title: 'Dạo phố & Quán cà phê chiều',
        sceneDescription: `Góc bàn gỗ sát khung cửa kính ngập nắng tại ${cityHub}, ly iced latte đặt cạnh kính râm thời trang và nụ cười thoải mái của ${profile.name}.`,
        moodTag: 'Cà phê · Dạo phố',
        accentGradient: 'linear-gradient(135deg, #78350f 0%, #b45309 48%, #1e1b4b 100%)',
      },
      fanComments: [
        `Ảnh film vibe chữa lành thật sự, nhìn mà muốn đi cà phê liền ☕✨`,
        `Đang nghe "${topWorkTitle}" cả tuần nay luôn, mong sớm có sân khấu mới!`,
        `Ngoài đời giản dị mà vẫn sáng bừng cả góc phố luôn á 😍`,
      ],
    },
    {
      content: `Fitting outfit cho lịch chụp bìa tạp chí tuần này 🖤 Ekip chuẩn bị tới 6 layout mà bộ nào cũng ưng hết trơn.`,
      locationTag: `${cityHub} Fashion Studio`,
      hashtags: ['#OOTD', '#backstage', '#editorial'],
      photoFrame: {
        style: 'backstage_ootd',
        title: 'Backstage OOTD · Fitting trang phục',
        sceneDescription: `Ánh đèn flash studio hậu trường phản chiếu bộ đầm haute couture tông đen bạc, xung quanh là giá treo trang phục và ekip stylist đang chỉnh góc máy.`,
        moodTag: 'OOTD Hậu trường',
        accentGradient: 'linear-gradient(135deg, #1e293b 0%, #be185d 50%, #0f172a 100%)',
      },
      fanComments: [
        `Khí chất high-fashion không đùa được luôn 🔥🖤`,
        `Tạp chí số này chắc chắn cháy hàng ngay giờ đầu mở bán!`,
        `Slay tuyệt đối từ thần thái tới makeup!!`,
      ],
    },
    {
      content: `Cảm ơn tất cả tình cảm mọi người dành cho "${topWorkTitle}" thời gian qua 🤍 Đọc hết từng dòng bình luận mà thấy ấm lòng lắm. Hẹn gặp mọi người sớm nha!`,
      locationTag: `${cityHub}`,
      hashtags: ['#thankyou', '#newera', '#music'],
      photoFrame: {
        style: 'cafe_street',
        title: 'Khoảnh khắc cuối ngày · Sunset Balcony',
        sceneDescription: `Khung cảnh hoàng hôn ánh tím cam nhìn từ ban công tầng cao ở ${cityHub}, ${profile.name} giơ tay đón gió với ánh sáng viền điện ảnh.`,
        moodTag: 'Hoàng hôn',
        accentGradient: 'linear-gradient(135deg, #7c2d12 0%, #db2777 50%, #172554 100%)',
      },
      fanComments: [
        `Luôn đồng hành cùng ${profile.name} trong mọi dự án sắp tới nha 🤍✨`,
        `Chờ ngày mở concert để đi fanchant hết mình luôn!!`,
      ],
    },
    {
      content: `Đêm muộn vẫn còn ở phòng thu thử vài đoạn ad-lib mới cùng producer 🎧 Bí mật nhỏ dành cho lần comeback tới...`,
      locationTag: `Recording Studio · ${cityHub}`,
      hashtags: ['#studiotime', '#spoiler', '#comeback'],
      photoFrame: {
        style: 'studio_snippet',
        title: 'Late Night Vocal Session',
        sceneDescription: `Micro thu âm condenser dưới ánh đèn neon tím dịu, bản thảo lyric viết tay đặt trên bàn mixer cùng màn hình sóng âm đang chạy.`,
        moodTag: 'Phòng thu đêm',
        accentGradient: 'linear-gradient(135deg, #312e81 0%, #6d28d9 52%, #090d16 100%)',
      },
      fanComments: [
        `Ê khoan, nhá hàng comeback kìa mọi người ơi!! 🚨🔥`,
        `Nghe mùi siêu phẩm nữa rồi, hóng quá đi mất!!`,
      ],
    },
  ];

  const maleHiphopTemplates: PostTemplate[] = [
    {
      content: `3 giờ sáng ở phòng thu, mới nấu xong 16 bar + đoạn hook mới nghe dính điên 🎛️🔥 Anh em đoán xem track này thả chung với ai?`,
      locationTag: `${profile.managementCompany} Sound Lab`,
      hashtags: ['#studiosession', '#snippet', '#newheat'],
      photoFrame: {
        style: 'studio_snippet',
        title: 'Studio Beat Snippet · 03:14 AM',
        sceneDescription: `Bàn console analog sáng đèn đỏ-xanh trong phòng thu tối, màn hình DAW hiển thị 48 track 808 & vocal chop của ${profile.name} cùng đôi loa kiểm âm đang rung bass.`,
        moodTag: 'Nhá hàng Beat',
        accentGradient: 'linear-gradient(135deg, #1e1b4b 0%, #0284c7 50%, #090d16 100%)',
      },
      fanComments: [
        `Thả bản full ngay đi anh ơi, nghe đoạn bass là biết cháy BXH rồi 🔥🔥`,
        `3h sáng vẫn cày phòng thu, bảo sao nhạc chất lượng đỉnh mãi không rớt phong độ!`,
        `Mong có một cú bắt tay chấn động làng nhạc trong dự án này 👀`,
      ],
    },
    {
      content: `Lượn đêm ${cityHub} đổi gió sau cả tuần khóa mình trong studio. Đen nhám vẫn là chân ái 🏎️🖤`,
      locationTag: `Downtown ${cityHub}`,
      hashtags: ['#nightdrive', '#streetwear', '#lifestyle'],
      photoFrame: {
        style: 'supercar_streetwear',
        title: 'Night Drive · Siêu xe & Streetwear',
        sceneDescription: `${profile.name} diện áo khoác da oversized, kính râm tối màu đứng tựa cạnh chiếc coupe thể thao đen nhám dưới ánh đèn phố đêm ${cityHub}.`,
        moodTag: 'Siêu xe · Streetwear',
        accentGradient: 'linear-gradient(135deg, #0f172a 0%, #334155 46%, #7c2d12 100%)',
      },
      fanComments: [
        `Quả fit kết hợp con xe nhìn như cảnh quay MV luôn anh ơi 😮‍💨🔥`,
        `Đúng chất ngôi sao hạng A, phong thái quá ngầu!`,
        `Xin tên mẫu jacket đang mặc với ạ 🙌`,
      ],
    },
    {
      content: `Soundcheck xong xuôi! Đêm diễn sắp tới sẽ lần đầu mang "${topWorkTitle}" lên bản phối live band cực căng 🎤⚡ Ai đã cầm vé trên tay điểm danh nào?`,
      locationTag: `${cityHub} Arena`,
      hashtags: ['#ontour', '#soundcheck', '#liveshow'],
      photoFrame: {
        style: 'tour_schedule',
        title: 'Tour & Live Stage · Soundcheck',
        sceneDescription: `Góc nhìn từ giữa sân khấu rộng hướng xuống hàng chục nghìn ghế trống trước giờ mở cửa, dàn đèn laser và màn hình LED khổng lồ chạy chữ ${profile.name}.`,
        moodTag: 'Lịch Tour · Live',
        accentGradient: 'linear-gradient(135deg, #7f1d1d 0%, #ea580c 48%, #0f172a 100%)',
      },
      fanComments: [
        `Săn vé từ phút đầu tiên rồi, tối nay quẩy banh nóc Arena!! 🔥🎤`,
        `Bản live band của "${topWorkTitle}" chắc chắn nổ tung sân khấu luôn!`,
      ],
    },
    {
      content: `Không nói nhiều, để con số và âm nhạc tự lên tiếng. Cảm ơn anh em đã đẩy "${topWorkTitle}" đi xa tới vậy 🏆`,
      locationTag: `${cityHub}`,
      hashtags: ['#charts', '#respect', '#grind'],
      photoFrame: {
        style: 'studio_snippet',
        title: 'Master Tape & Vinyl Preview',
        sceneDescription: `Cận cảnh đĩa vinyl bản giới hạn đặt trên bàn gỗ tối màu cùng cúp chứng nhận và sổ tay ghi chú lyric viết tay.`,
        moodTag: 'Thành tích',
        accentGradient: 'linear-gradient(135deg, #451a03 0%, #ca8a04 45%, #0f172a 100%)',
      },
      fanComments: [
        `Đẳng cấp thật sự, xứng đáng top đầu thị trường ${regionMeta.shortLabel} 👏🏆`,
        `Nghe từ ngày đầu tới giờ vẫn nổi da gà!`,
      ],
    },
  ];

  const malePopTemplates: PostTemplate[] = [
    {
      content: `Mới thu nháp một đoạn acoustic giữa đêm trong phòng thu, cảm giác giai điệu lần này chạm đúng cảm xúc thật 🎸✨`,
      locationTag: `${profile.managementCompany} Studio`,
      hashtags: ['#acoustic', '#newmusic', '#studio'],
      photoFrame: {
        style: 'studio_snippet',
        title: 'Studio Session · Acoustic & Synth',
        sceneDescription: `${profile.name} ngồi trước đàn piano điện và guitar acoustic dưới ánh đèn tungsten ấm áp, tai nghe kiểm âm vắt trên vai.`,
        moodTag: 'Phòng thu',
        accentGradient: 'linear-gradient(135deg, #1e3a8a 0%, #0369a1 50%, #0f172a 100%)',
      },
      fanComments: [
        `Giọng hát của ${profile.name} hợp acoustic đỉnh lắm luôn, hóng bản full quá 😭🎶`,
        `Đêm nào cũng bật nhạc anh nghe trước khi ngủ!`,
      ],
    },
    {
      content: `Chạy lịch diễn liên tục ở ${cityHub} nhưng chỉ cần thấy biển lightstick bên dưới là hết sạch mệt mỏi 🎤✨ Cảm ơn mọi người rất nhiều!`,
      locationTag: `${cityHub} Concert Hall`,
      hashtags: ['#tourlife', '#concert', '#grateful'],
      photoFrame: {
        style: 'tour_schedule',
        title: 'Lịch trình Tour & Sân khấu đêm',
        sceneDescription: `Khoảnh khắc ánh đèn spotlight rọi từ phía sau lưng ${profile.name}, phía trước là biển ánh sáng khán giả rực rỡ phủ kín khán đài.`,
        moodTag: 'Tour Diễn',
        accentGradient: 'linear-gradient(135deg, #312e81 0%, #be123c 48%, #0f172a 100%)',
      },
      fanComments: [
        `Đêm nay hát live quá đỉnh luôn, đi về rồi mà vẫn lâng lâng 🔥👏`,
        `Mong tour sớm dừng chân thêm nhiều thành phố nữa nha!`,
      ],
    },
    {
      content: `Tranh thủ ghé showroom thử bộ suit mới trước giờ lên thảm đỏ tối nay. Gọn gàng, cổ điển nhưng vẫn có điểm nhấn 🕶️`,
      locationTag: `${cityHub}`,
      hashtags: ['#redcarpet', '#menswear', '#showbiz'],
      photoFrame: {
        style: 'supercar_streetwear',
        title: 'Pre-Show Style · Street & Tailoring',
        sceneDescription: `Góc ảnh đen trắng tương phản cao chụp ${profile.name} chỉnh cổ áo vest bên cạnh chiếc sedan hạng sang trước cửa khách sạn 5 sao.`,
        moodTag: 'Phong cách',
        accentGradient: 'linear-gradient(135deg, #1f2937 0%, #475569 50%, #090d16 100%)',
      },
      fanComments: [
        `Phong độ lịch lãm như tài tử điện ảnh vậy trời ơi 😍`,
        `Tối nay chắc chắn chiếm trọn spotlight thảm đỏ luôn!`,
      ],
    },
    {
      content: `Nghe lại "${topWorkTitle}" và nhớ tất cả những ngày tháng cùng ekip hoàn thiện dự án này. Chặng tiếp theo sẽ còn bất ngờ hơn nữa 🚀`,
      locationTag: `${cityHub}`,
      hashtags: ['#nextchapter', '#musiclife'],
      photoFrame: {
        style: 'cafe_street',
        title: 'Coffee & Lyric Notes',
        sceneDescription: `Tách espresso đặt cạnh cuốn sổ tay mở rộng đầy ghi chú nhịp điệu bên khung cửa nhìn ra đường phố ${cityHub} lúc chạng vạng.`,
        moodTag: 'Đời thường',
        accentGradient: 'linear-gradient(135deg, #3f3f46 0%, #0f766e 50%, #090d16 100%)',
      },
      fanComments: [
        `Ủng hộ hết mình cho chặng đường sắp tới của ${profile.name}!! 🙌`,
        `Mỗi lần ra nhạc là một lần nâng tầm chất lượng!`,
      ],
    },
  ];

  const pool =
    vibe === 'female_glam'
      ? femaleTemplates
      : vibe === 'male_hiphop_studio'
        ? maleHiphopTemplates
        : malePopTemplates;

  const fanNames = [
    { name: 'Thùy Linh', handle: '@thuylinh.stan' },
    { name: 'Minh Quân', handle: '@minhquan_wav' },
    { name: 'Hạ Vy', handle: '@havy.daily' },
    { name: 'Khôi Nguyên', handle: '@khoinguyen97' },
    { name: 'Yuna Seo', handle: '@yunaseo.kr' },
    { name: 'Daniel Tran', handle: '@danieltran.music' },
    { name: 'Gia Hân', handle: '@giahan.vibe' },
  ];

  const finalCount = Math.max(1, Math.min(pool.length, count));
  const posts: ShowbizPhonePost[] = [];

  for (let i = 0; i < finalCount; i += 1) {
    const tpl = pool[(seed + salt + i) % pool.length];
    const baseLikes = Math.max(
      1_200,
      Math.min(
        4_800_000,
        Math.round(
          (profile.followersCount || 85_000) *
            (0.032 + (((seed + i * 13) % 28) / 1000)),
        ),
      ),
    );
    const createdAt =
      salt > 0
        ? now - i * 45_000
        : now - (i + 1) * 3_600_000 * (3 + ((seed + i) % 14));

    const comments: ShowbizPhoneComment[] = tpl.fanComments.map((txt, cIdx) => {
      const f = fanNames[(seed + i * 3 + cIdx) % fanNames.length];
      return {
        id: `sb_ap_cm_${seed}_${salt}_${i}_${cIdx}`,
        authorId: `fan_ap_${(seed + cIdx) % 500}`,
        authorName: f.name,
        authorHandle: f.handle,
        authorGroup: cIdx === 0 ? 'fan' : 'netizen',
        ...(cIdx === 0 ? { authorBadge: 'Fan cứng' } : {}),
        likes: Math.max(8, Math.round(baseLikes * (0.004 / (cIdx + 1)))),
        text: txt,
        createdAt: createdAt + (cIdx + 1) * 180_000,
        isMc: false,
      };
    });

    posts.push({
      id: `sb_ap_post_${normalizeCharacterKey(profile.name).replace(/\s+/g, '_')}_${now}_${salt}_${i}`,
      authorId: profile.contactId || `artist_${normalizeCharacterKey(profile.name)}`,
      authorName: profile.name,
      authorHandle: profile.handle,
      authorRole: profile.roleLabel,
      authorType: 'artist',
      authorAvatarData: profile.avatarData,
      verified: profile.verified,
      authorFollowers: profile.followersCount,
      authorFollowerDelta: profile.followerDelta,
      isMc: false,
      content: tpl.content,
      locationTag: tpl.locationTag,
      hashtags: tpl.hashtags,
      photoFrame: tpl.photoFrame,
      likes: baseLikes,
      likedByMc: false,
      shares: Math.max(35, Math.round(baseLikes * 0.045)),
      comments,
      createdAt,
      isDrama: false,
    });
  }

  return posts;
}

// ---------------------------------------------------------------------------
// Source 1: Wikipedia API (Search + PageImages) for Artist & NPC Human Portraits
// Source 2: iTunes Search API (entity=song) for Single / Album Covers on Charts
// All URLs are lightweight (0 KB save storage) and persisted directly in state.
// ---------------------------------------------------------------------------

const REAL_ARTIST_AVATAR_CACHE = new Map<string, string | null>();
const REAL_ARTIST_AVATAR_INFLIGHT = new Map<string, Promise<string | null>>();

const SONG_COVER_CACHE = new Map<string, string | null>();
const SONG_COVER_INFLIGHT = new Map<string, Promise<string | null>>();

/**
 * Detects legacy iTunes / Apple Music album cover URLs (`mzstatic.com`) previously
 * stored as artist/NPC avatars so they can be automatically upgraded to real human
 * portraits from Wikipedia.
 */
export function isMzstaticAlbumCoverUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  return /\bmzstatic\.com\b/i.test(url.trim());
}

const GENERIC_NON_REAL_ARTIST_KEYS = new Set([
  'nhan vat chinh',
  'main',
  'mc',
  'ban',
  'you',
  'player',
  'user',
  'admin',
  'system',
  'npc',
  'fan',
  'fans',
  'netizen',
  'paparazzi',
  'quan ly',
  'tro ly',
  'dao dien',
  'nha bao',
  'phong vien',
  'khach moi',
]);

const WIKI_ARTIST_TITLE_OVERRIDES: Record<string, string[]> = {
  lisa: ['Lisa (rapper)'],
  jennie: ['Jennie (singer)'],
  rose: ['Rosé (singer)'],
  jisoo: ['Jisoo'],
  v: ['V (singer)'],
  rm: ['RM (musician)'],
  suga: ['Suga'],
  jin: ['Jin (singer)'],
  jimin: ['Jimin'],
  jungkook: ['Jungkook'],
  'j-hope': ['J-Hope'],
  karina: ['Karina (South Korean singer)'],
  winter: ['Winter (singer)'],
  ningning: ['Ningning'],
  giselle: ['Giselle (singer)'],
  wonyoung: ['Jang Won-young'],
  'jang wonyoung': ['Jang Won-young'],
  hanni: ['Hanni (singer)'],
  minji: ['Minji (singer)'],
  haerin: ['Haerin'],
  danielle: ['Danielle (singer)'],
  iu: ['IU (singer)'],
  taeyeon: ['Taeyeon'],
  drake: ['Drake (musician)'],
  future: ['Future (rapper)'],
  usher: ['Usher (musician)'],
  adele: ['Adele'],
  beyonce: ['Beyoncé'],
  rihanna: ['Rihanna'],
  'the weeknd': ['The Weeknd'],
  'taylor swift': ['Taylor Swift'],
  'billie eilish': ['Billie Eilish'],
  'ariana grande': ['Ariana Grande'],
  'sabrina carpenter': ['Sabrina Carpenter'],
  'olivia rodrigo': ['Olivia Rodrigo'],
  'dua lipa': ['Dua Lipa'],
  'bruno mars': ['Bruno Mars'],
  'kendrick lamar': ['Kendrick Lamar'],
  'travis scott': ['Travis Scott'],
  'post malone': ['Post Malone'],
  'bad bunny': ['Bad Bunny'],
  'doja cat': ['Doja Cat'],
  sza: ['SZA'],
  'son tung m-tp': ['Sơn Tùng M-TP'],
  'son tung mtp': ['Sơn Tùng M-TP'],
  hieuthuhai: ['HIEUTHUHAI'],
  'den vau': ['Đen Vâu'],
  'my tam': ['Mỹ Tâm'],
  'hoang thuy linh': ['Hoàng Thùy Linh'],
  tlinh: ['Tlinh'],
  mck: ['MCK (rapper)'],
  mono: ['Mono (singer)'],
  soobin: ['Soobin Hoàng Sơn'],
  binz: ['Binz (rapper)'],
  jack: ['Jack – J97'],
  'g-dragon': ['G-Dragon'],
  gdragon: ['G-Dragon'],
  psy: ['Psy'],
  bts: ['BTS'],
  blackpink: ['Blackpink'],
  newjeans: ['NewJeans'],
  aespa: ['Aespa'],
  ive: ['Ive (group)'],
  twice: ['Twice'],
  seventeen: ['Seventeen (South Korean band)'],
  'stray kids': ['Stray Kids'],
  'le sserafim': ['Le Sserafim'],
  babymonster: ['Babymonster'],
  illit: ['Illit'],
  yoasobi: ['Yoasobi'],
  'kenshi yonezu': ['Kenshi Yonezu'],
  ado: ['Ado (singer)'],
  'fujii kaze': ['Fujii Kaze'],
  'jay chou': ['Jay Chou'],
  'jj lin': ['JJ Lin'],
};

function sanitizeArtistNameForLookup(rawName: string): string {
  return String(rawName || '')
    .split(/\s*(?:&|feat\.?|ft\.?|×|\/)\s*/i)[0]
    .replace(/\b(official|vevo|topic|channel|music|tv|records|entertainment)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function isUsableRemoteImageUrl(url: unknown): url is string {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed.startsWith('https://')) return false;
  // Avoid vector flags/icons/placeholders on Wikimedia
  if (/\.svg(\?|$)/i.test(trimmed)) return false;
  return trimmed.length <= 1200;
}

function isUsableWikipediaPortraitUrl(url: unknown): url is string {
  if (!isUsableRemoteImageUrl(url)) return false;
  const lower = url.toLowerCase();
  // Skip obvious non-portrait Wikimedia icons/logos/maps/flags
  if (
    /(?:flag_of_|logo|wordmark|coat_of_arms|map_of_|blank\.|question_book|commons-logo|wiki_letter|disambig)/i.test(
      lower,
    )
  ) {
    return false;
  }
  return true;
}

async function fetchJsonWithTimeout(
  url: string,
  timeoutMs = 4800,
): Promise<Record<string, unknown> | null> {
  if (typeof fetch !== 'function') return null;
  const controller =
    typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller
    ? window.setTimeout(() => controller.abort(), timeoutMs)
    : null;
  try {
    const res = await fetch(url, {
      method: 'GET',
      mode: 'cors',
      credentials: 'omit',
      headers: { Accept: 'application/json' },
      signal: controller?.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as unknown;
    return data && typeof data === 'object'
      ? (data as Record<string, unknown>)
      : null;
  } catch {
    return null;
  } finally {
    if (timer !== null) {
      window.clearTimeout(timer);
    }
  }
}

/**
 * Fetches `prop=pageimages&pithumbsize=320` for an exact Wikipedia page title.
 */
async function queryWikipediaPageImageByTitle(
  lang: 'en' | 'vi',
  title: string,
): Promise<string | null> {
  const cleanTitle = title.trim();
  if (!cleanTitle) return null;
  const endpoint = `https://${lang}.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(cleanTitle)}&prop=pageimages&pithumbsize=320&redirects=1&format=json&origin=*`;
  const data = await fetchJsonWithTimeout(endpoint, 4500);
  const pages =
    data?.query && typeof data.query === 'object'
      ? ((data.query as Record<string, unknown>).pages as
          | Record<string, Record<string, unknown>>
          | undefined)
      : undefined;
  if (!pages || typeof pages !== 'object') return null;
  for (const page of Object.values(pages)) {
    if (!page || typeof page !== 'object') continue;
    const thumb =
      page.thumbnail && typeof page.thumbnail === 'object'
        ? (page.thumbnail as Record<string, unknown>).source
        : undefined;
    if (isUsableWikipediaPortraitUrl(thumb)) {
      return thumb.trim();
    }
  }
  return null;
}

/**
 * Wikipedia Search API (`list=search`) -> first matching `pageid` -> PageImages (`prop=pageimages&pithumbsize=320`).
 * Inspects up to top 3 search hits in a single batched `pageids=` call, returning the highest-ranked hit with a portrait.
 */
async function queryWikipediaSearchAndPageImage(
  lang: 'en' | 'vi',
  searchQuery: string,
): Promise<string | null> {
  const cleanQuery = searchQuery.trim();
  if (!cleanQuery) return null;

  const searchEndpoint = `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(cleanQuery)}&srlimit=3&format=json&origin=*`;
  const searchData = await fetchJsonWithTimeout(searchEndpoint, 4500);
  const searchHits =
    searchData?.query && typeof searchData.query === 'object'
      ? (searchData.query as Record<string, unknown>).search
      : undefined;
  if (!Array.isArray(searchHits) || searchHits.length === 0) return null;

  const orderedPageIds: number[] = [];
  for (const hit of searchHits) {
    if (!hit || typeof hit !== 'object') continue;
    const pid = (hit as Record<string, unknown>).pageid;
    if (typeof pid === 'number' && Number.isFinite(pid) && pid > 0) {
      orderedPageIds.push(pid);
    }
  }
  if (orderedPageIds.length === 0) return null;

  const imageEndpoint = `https://${lang}.wikipedia.org/w/api.php?action=query&pageids=${orderedPageIds.join('|')}&prop=pageimages&pithumbsize=320&format=json&origin=*`;
  const imageData = await fetchJsonWithTimeout(imageEndpoint, 4500);
  const pages =
    imageData?.query && typeof imageData.query === 'object'
      ? ((imageData.query as Record<string, unknown>).pages as
          | Record<string, Record<string, unknown>>
          | undefined)
      : undefined;
  if (!pages || typeof pages !== 'object') return null;

  for (const pid of orderedPageIds) {
    const page = pages[String(pid)];
    if (!page || typeof page !== 'object') continue;
    const thumb =
      page.thumbnail && typeof page.thumbnail === 'object'
        ? (page.thumbnail as Record<string, unknown>).source
        : undefined;
    if (isUsableWikipediaPortraitUrl(thumb)) {
      return thumb.trim();
    }
  }
  return null;
}

/**
 * Source 1 — Wikipedia API for Artist Avatars & NPC Portrait Cards (real human portraits).
 * Priority:
 * 1. Curated exact title -> Wikipedia PageImages (`pithumbsize=320&origin=*`)
 * 2. Wikipedia Search API (`${name} singer rapper musician`) -> first `pageid` -> PageImages
 * 3. Direct title lookup (`en.wikipedia.org`) & Vietnamese Wikipedia Search + PageImages fallback.
 * Never returns iTunes `mzstatic.com` album cover artwork.
 */
export async function fetchRealArtistAvatarUrl(
  artistName: string,
  options?: { forceRetry?: boolean },
): Promise<string | null> {
  const cleanName = sanitizeArtistNameForLookup(artistName);
  const normKey = normalizeCharacterKey(cleanName);
  if (
    !cleanName ||
    cleanName.length < 2 ||
    !normKey ||
    GENERIC_NON_REAL_ARTIST_KEYS.has(normKey)
  ) {
    return null;
  }

  if (options?.forceRetry && REAL_ARTIST_AVATAR_CACHE.get(normKey) === null) {
    REAL_ARTIST_AVATAR_CACHE.delete(normKey);
  }

  if (REAL_ARTIST_AVATAR_CACHE.has(normKey)) {
    return REAL_ARTIST_AVATAR_CACHE.get(normKey) ?? null;
  }

  const inflight = REAL_ARTIST_AVATAR_INFLIGHT.get(normKey);
  if (inflight) return inflight;

  const task = (async (): Promise<string | null> => {
    try {
      const overrideTitles = WIKI_ARTIST_TITLE_OVERRIDES[normKey] || [];
      const hasVietnameseChars =
        /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(
          cleanName,
        );

      // 1. Curated Wikipedia title -> direct PageImages (1 request, 100% accurate disambiguation)
      for (const title of overrideTitles) {
        const directUrl = await queryWikipediaPageImageByTitle('en', title);
        if (directUrl) {
          REAL_ARTIST_AVATAR_CACHE.set(normKey, directUrl);
          return directUrl;
        }
      }

      // 2. For clearly Vietnamese names, check vi.wikipedia.org Search + PageImages first
      if (hasVietnameseChars) {
        const viMusicUrl = await queryWikipediaSearchAndPageImage(
          'vi',
          `${cleanName} ca sĩ rapper diễn viên`,
        );
        if (viMusicUrl) {
          REAL_ARTIST_AVATAR_CACHE.set(normKey, viMusicUrl);
          return viMusicUrl;
        }
      }

      // 3. Primary Wikipedia Search API + PageImages (en.wikipedia.org)
      const enSearchUrl = await queryWikipediaSearchAndPageImage(
        'en',
        `${cleanName} singer rapper musician`,
      );
      if (enSearchUrl) {
        REAL_ARTIST_AVATAR_CACHE.set(normKey, enSearchUrl);
        return enSearchUrl;
      }

      // 4. Fallback: exact Wikipedia title (covers actors, models, non-music celebrities)
      const enTitleUrl = await queryWikipediaPageImageByTitle('en', cleanName);
      if (enTitleUrl) {
        REAL_ARTIST_AVATAR_CACHE.set(normKey, enTitleUrl);
        return enTitleUrl;
      }

      // 5. Fallback: Vietnamese Wikipedia Search + PageImages
      const viFallbackUrl = await queryWikipediaSearchAndPageImage(
        'vi',
        cleanName,
      );
      if (viFallbackUrl) {
        REAL_ARTIST_AVATAR_CACHE.set(normKey, viFallbackUrl);
        return viFallbackUrl;
      }

      REAL_ARTIST_AVATAR_CACHE.set(normKey, null);
      return null;
    } catch {
      REAL_ARTIST_AVATAR_CACHE.set(normKey, null);
      return null;
    } finally {
      REAL_ARTIST_AVATAR_INFLIGHT.delete(normKey);
    }
  })();

  REAL_ARTIST_AVATAR_INFLIGHT.set(normKey, task);
  return task;
}

function upgradeItunesArtworkUrl(url: string): string {
  return url
    .trim()
    .replace(/^http:\/\//i, 'https://')
    .replace(/\/\d+x\d+bb\.[a-z]+$/i, '/300x300bb.jpg');
}

function sanitizeTrackTitleForItunes(rawTitle: string): string {
  return String(rawTitle || '')
    .replace(/\s*\((?:feat\.?|ft\.?|with|official|mv|remix|radio edit|sped up|slowed)[^)]*\)/gi, '')
    .replace(/\s*\[(?:official|mv|audio|lyric)[^\]]*\]/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Returns true strictly when `url` is a valid remote iTunes (`mzstatic.com`) single/album artwork URL.
 * Rejects local base64/idb/MC avatars and non-iTunes fallbacks so chart rows reliably fetch real album covers.
 */
export function isValidItunesCoverUrl(url?: string | null): url is string {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  return /^https?:\/\//i.test(trimmed) && /\bmzstatic\.com\b/i.test(trimmed);
}

/**
 * Source 2 — iTunes Search API (`entity=song`) for Single / Album Cover Art on Music Charts & Spotify.
 * Upgrades `artworkUrl100` to `300x300bb.jpg` from `mzstatic.com`.
 * Cached per session in memory; zero API key required.
 */
export async function fetchSongCoverUrl(
  trackTitle: string,
  artistName: string,
  options?: { forceRetry?: boolean; strictArtistMatch?: boolean },
): Promise<string | null> {
  const cleanTitle = String(trackTitle || '').trim();
  const cleanArtist = sanitizeArtistNameForLookup(artistName);
  const titleKey = normalizeCharacterKey(cleanTitle);
  const artistKey = normalizeCharacterKey(cleanArtist);
  if (!cleanTitle || !titleKey) return null;

  const strictFlag = Boolean(options?.strictArtistMatch);
  const cacheKey = `${titleKey}::${artistKey}${strictFlag ? '::strict' : ''}`;
  if (options?.forceRetry && SONG_COVER_CACHE.get(cacheKey) === null) {
    SONG_COVER_CACHE.delete(cacheKey);
  }
  if (SONG_COVER_CACHE.has(cacheKey)) {
    return SONG_COVER_CACHE.get(cacheKey) ?? null;
  }

  const inflight = SONG_COVER_INFLIGHT.get(cacheKey);
  if (inflight) return inflight;

  const titleTokens = titleKey.split(/\s+/).filter((w) => w.length >= 2);
  const artistTokens = artistKey.split(/\s+/).filter((w) => w.length >= 2);

  const queryOnce = async (term: string): Promise<string | null> => {
    const limit = strictFlag ? 4 : 1;
    const endpoint = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&limit=${limit}`;
    const data = await fetchJsonWithTimeout(endpoint, 4500);
    const results = Array.isArray(data?.results)
      ? (data.results as Record<string, unknown>[])
      : [];
    if (results.length === 0) return null;

    let chosen: Record<string, unknown> | undefined = results[0];
    if (strictFlag) {
      chosen = results.find((item) => {
        const resTrack = normalizeCharacterKey(String(item.trackName || item.collectionName || ''));
        const resArtist = normalizeCharacterKey(String(item.artistName || ''));
        const titleOk =
          Boolean(resTrack) &&
          (resTrack.includes(titleKey) ||
            titleKey.includes(resTrack) ||
            (titleTokens.length > 0 &&
              titleTokens.some((tok) => resTrack.includes(tok))));
        const artistOk =
          Boolean(artistKey) &&
          Boolean(resArtist) &&
          (resArtist.includes(artistKey) ||
            artistKey.includes(resArtist) ||
            (artistTokens.length > 0 &&
              artistTokens.every((tok) => resArtist.includes(tok))));
        return titleOk && artistOk;
      });
    }
    if (!chosen) return null;
    const rawArt =
      chosen.artworkUrl100 || chosen.artworkUrl60 || chosen.artworkUrl30;
    if (isUsableRemoteImageUrl(rawArt)) {
      return upgradeItunesArtworkUrl(rawArt);
    }
    return null;
  };

  const task = (async (): Promise<string | null> => {
    try {
      const primaryTerm = cleanArtist
        ? `${cleanTitle} ${cleanArtist}`
        : cleanTitle;
      const firstHit = await queryOnce(primaryTerm);
      if (firstHit) {
        SONG_COVER_CACHE.set(cacheKey, firstHit);
        return firstHit;
      }

      // Retry once with simplified title (strips parenthetical feat/remix tags)
      const simplifiedTitle = sanitizeTrackTitleForItunes(cleanTitle);
      if (simplifiedTitle && simplifiedTitle !== cleanTitle) {
        const retryTerm = cleanArtist
          ? `${simplifiedTitle} ${cleanArtist}`
          : simplifiedTitle;
        const retryHit = await queryOnce(retryTerm);
        if (retryHit) {
          SONG_COVER_CACHE.set(cacheKey, retryHit);
          return retryHit;
        }
      }

      SONG_COVER_CACHE.set(cacheKey, null);
      return null;
    } catch {
      SONG_COVER_CACHE.set(cacheKey, null);
      return null;
    } finally {
      SONG_COVER_INFLIGHT.delete(cacheKey);
    }
  })();

  SONG_COVER_INFLIGHT.set(cacheKey, task);
  return task;
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

/**
 * Fetches lightweight Wikipedia human-portrait URLs sequentially in small throttled batches
 * (3 artists per wave, 150ms spacing) to avoid Wikipedia 429 rate limits.
 * Calls `onChunkFound` after each wave so avatars render & persist immediately.
 */
export async function batchFetchRealArtistAvatars(
  artistNames: string[],
  options?: {
    maxCount?: number;
    batchSize?: number;
    delayMs?: number;
    concurrency?: number;
    forceRetryMisses?: boolean;
    onChunkFound?: (chunkMap: Record<string, string>) => void;
    shouldStop?: () => boolean;
  },
): Promise<Record<string, string>> {
  const maxCount = Math.max(1, Math.min(80, options?.maxCount ?? 32));
  const batchSize = Math.max(
    1,
    Math.min(4, options?.batchSize ?? options?.concurrency ?? 3),
  );
  const delayMs = Math.max(80, Math.min(600, options?.delayMs ?? 150));
  const uniqueTargets: Array<{ key: string; name: string }> = [];
  const seen = new Set<string>();

  for (const rawName of artistNames) {
    const clean = sanitizeArtistNameForLookup(rawName);
    const key = normalizeCharacterKey(rawName);
    if (
      !clean ||
      clean.length < 2 ||
      !key ||
      seen.has(key) ||
      GENERIC_NON_REAL_ARTIST_KEYS.has(key)
    ) {
      continue;
    }
    seen.add(key);
    uniqueTargets.push({ key, name: clean });
    if (uniqueTargets.length >= maxCount) break;
  }

  if (uniqueTargets.length === 0) return {};

  const found: Record<string, string> = {};

  for (let start = 0; start < uniqueTargets.length; start += batchSize) {
    if (options?.shouldStop?.()) break;
    const chunk = uniqueTargets.slice(start, start + batchSize);
    const chunkMap: Record<string, string> = {};

    await Promise.all(
      chunk.map(async (item) => {
        if (options?.shouldStop?.()) return;
        const url = await fetchRealArtistAvatarUrl(item.name, {
          forceRetry: options?.forceRetryMisses,
        });
        if (url) {
          found[item.key] = url;
          chunkMap[item.key] = url;
          const cleanKey = normalizeCharacterKey(item.name);
          if (cleanKey && cleanKey !== item.key) {
            found[cleanKey] = url;
            chunkMap[cleanKey] = url;
          }
        }
      }),
    );

    if (Object.keys(chunkMap).length > 0 && !options?.shouldStop?.()) {
      options?.onChunkFound?.(chunkMap);
    }

    if (start + batchSize < uniqueTargets.length && !options?.shouldStop?.()) {
      await waitMs(delayMs);
    }
  }

  return found;
}

/**
 * Fetches lightweight iTunes single/album cover URLs sequentially in waves of 3 songs
 * (150ms delay between waves) and emits each completed wave via `onChunkFound`.
 */
export async function batchFetchSongCoverUrls(
  tracks: Array<{
    id: string;
    title: string;
    artist: string;
    strictArtistMatch?: boolean;
  }>,
  options?: {
    maxCount?: number;
    batchSize?: number;
    delayMs?: number;
    forceRetryMisses?: boolean;
    onChunkFound?: (chunkMap: Record<string, string>) => void;
    shouldStop?: () => boolean;
  },
): Promise<Record<string, string>> {
  const maxCount = Math.max(1, Math.min(100, options?.maxCount ?? 30));
  const batchSize = Math.max(1, Math.min(4, options?.batchSize ?? 3));
  const delayMs = Math.max(80, Math.min(600, options?.delayMs ?? 150));

  const targets = tracks
    .filter((t) => Boolean(t?.id && t?.title?.trim()))
    .slice(0, maxCount);
  if (targets.length === 0) return {};

  const found: Record<string, string> = {};

  for (let start = 0; start < targets.length; start += batchSize) {
    if (options?.shouldStop?.()) break;
    const chunk = targets.slice(start, start + batchSize);
    const chunkMap: Record<string, string> = {};

    await Promise.all(
      chunk.map(async (item) => {
        if (options?.shouldStop?.()) return;
        const url = await fetchSongCoverUrl(item.title, item.artist, {
          forceRetry: options?.forceRetryMisses,
          strictArtistMatch: item.strictArtistMatch,
        });
        if (url) {
          found[item.id] = url;
          chunkMap[item.id] = url;
        }
      }),
    );

    if (Object.keys(chunkMap).length > 0 && !options?.shouldStop?.()) {
      options?.onChunkFound?.(chunkMap);
    }

    if (start + batchSize < targets.length && !options?.shouldStop?.()) {
      await waitMs(delayMs);
    }
  }

  return found;
}



