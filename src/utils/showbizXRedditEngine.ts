import type {
  ArkState,
  ShowbizPhoneState,
  ShowbizRedditComment,
  ShowbizRedditPost,
  ShowbizXPost,
  ShowbizXReply,
} from '../types/ark';
import { normalizeCharacterKey } from './characterUtils';
import { formatCompactCountDot } from './currencyFormat';
import { getShowbizMcProfile } from './showbizPhone';
import { getStoryClockStamp } from './storyClock';

function quickHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export const SHOWBIZ_SUBREDDITS = [
  'all',
  'r/hiphopheads',
  'r/popheads',
  'r/kpop',
  'r/Fauxmoi',
  'r/Music',
  'r/jpop',
] as const;

export function getTrendingXHashtags(
  state: ArkState,
  phone: ShowbizPhoneState,
): Array<{ tag: string; postsLabel: string; category: string }> {
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const topBb = phone.economy?.billboardDaily?.[0] || phone.economy?.billboard?.[0];
  const topRel = phone.musicReleases?.[0];
  const h = quickHash(stamp.dayKey);

  const dynamic: Array<{ tag: string; postsLabel: string; category: string }> = [
    {
      tag: '#BillboardDaily',
      postsLabel: `${182 + (h % 95)}K bài viết`,
      category: 'Âm nhạc · Toàn cầu',
    },
    {
      tag: topBb
        ? `#${topBb.artist.replace(/[^a-zA-Z0-9]/g, '').slice(0, 16) || 'TopCharts'}`
        : '#KendrickLamar',
      postsLabel: `${145 + (h % 110)}K bài viết`,
      category: 'US-UK · BXH',
    },
    {
      tag: '#BLACKPINK',
      postsLabel: `${264 + (h % 140)}K bài viết`,
      category: 'K-Pop · Trending',
    },
    {
      tag: '#YOASOBI',
      postsLabel: `${74 + (h % 55)}K bài viết`,
      category: 'J-Pop · Nhật Bản',
    },
    {
      tag: '#HollywoodTea',
      postsLabel: `${98 + (h % 60)}K bài viết`,
      category: 'Giải trí · Âu-Mỹ',
    },
  ];
  if (topRel?.title) {
    const cleanTag = topRel.title.replace(/[^a-zA-Z0-9]/g, '').slice(0, 18);
    if (cleanTag.length >= 3) {
      dynamic.splice(2, 0, {
        tag: `#${cleanTag}`,
        postsLabel: `${Math.max(12, Math.round((topRel.viewsCount || 15_000) / 1400))}K bài viết`,
        category: 'Phát hành mới',
      });
    }
  }
  return dynamic.slice(0, 6);
}

function buildXReplies(
  seedKey: string,
  storyDateLabel: string,
  now: number,
  lines: Array<{ name: string; handle: string; badge?: string; text: string }>,
): ShowbizXReply[] {
  const h = quickHash(seedKey);
  return lines.map((l, idx) => ({
    id: `x_rep_${h}_${idx}_${now}`,
    authorName: l.name,
    authorHandle: l.handle,
    ...(l.badge ? { badge: l.badge } : {}),
    text: l.text,
    likes: 42 + ((h + idx * 71) % 680),
    createdAt: now - (lines.length - idx) * 60_000,
    storyDateLabel,
  }));
}

function normalizeMatchToken(s?: string): string {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function getCleanStageName(rawName?: string): string {
  const raw = String(rawName || 'Wavy').trim();
  const stripped = raw.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
  return stripped || raw || 'Wavy';
}

function doesTurnDirectlyInvolveMc(
  blob: string,
  state: ArkState,
  phone?: ShowbizPhoneState,
): boolean {
  const norm = normalizeMatchToken(blob);
  if (!norm) return false;
  const mc = getShowbizMcProfile(state);
  const stageName = getCleanStageName(mc.name || mc.realName);
  const tokens = [stageName, mc.realName, mc.handle.replace(/^@/, '')]
    .map((x) => normalizeMatchToken(x))
    .filter((x) => x.length >= 3);
  const releaseTokens = (phone?.musicReleases || [])
    .map((r) => normalizeMatchToken(r.title))
    .filter((x) => x.length >= 3);
  const publicActivityRe =
    /(?:ra\s*mat|phat\s*hanh|mv|single|album|mixtape|billboard|trending|spotify|youtube|twitter|tren\s*x|mang\s*x|tweet|threads|scandal|drama|beef|collab|concert|san\s*khau|livestream|phong\s*van|giai\s*thuong)/i;
  if (!publicActivityRe.test(norm)) return false;
  return (
    tokens.some((tk) => norm.includes(tk)) ||
    releaseTokens.some((rk) => norm.includes(rk))
  );
}

function buildStorySyncedXPosts(
  state: ArkState,
  phone: ShowbizPhoneState,
  existing: ShowbizXPost[],
): ShowbizXPost[] {
  const turns = (state.turns || []).slice(-3);
  if (turns.length === 0) return [];
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const mc = getShowbizMcProfile(state);
  const cleanStageName = getCleanStageName(mc.name || mc.realName);
  const existingTurnIds = new Set(
    existing.map((p) => p.sourceTurnId).filter(Boolean),
  );
  const xCueRe = /(?:\btwitter\b|\btrên\s+x\b|\bmạng\s+x\b|\btweet\b|\bretweet\b|#\w{3,})/i;
  const now = Date.now();
  const out: ShowbizXPost[] = [];

  for (let i = turns.length - 1; i >= 0; i -= 1) {
    const turn = turns[i];
    const turnId = turn.id || `turn_${i}`;
    if (existingTurnIds.has(turnId)) continue;
    const blob = `${turn.user || ''}\n${turn.assistant || ''}`;
    if (!xCueRe.test(blob)) continue;

    // CHỈ nhắc tên Wavy khi lượt truyện thực sự có sự kiện/phát hành/tranh chấp liên quan trực tiếp đến Wavy
    const involvesMc = doesTurnDirectlyInvolveMc(blob, state, phone);
    const snippet = (turn.assistant || turn.user || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 140);
    if (!snippet) continue;
    const h = quickHash(`${turnId}|x`);
    const safeTag = cleanStageName.replace(/[^a-zA-Z0-9]/g, '');
    out.push({
      id: `x_story_${turnId}_${now}`,
      authorName: 'Pop Crave · Live Desk',
      authorHandle: '@PopCrave',
      authorRole: 'Tin nhanh Giải trí',
      verified: true,
      category: 'story_sync',
      content: involvesMc
        ? `NÓNG TRÊN X (${stamp.dateLabel}): Cộng đồng mạng đang bàn tán sôi nổi sau diễn biến mới liên quan đến ${cleanStageName} — "${snippet}${snippet.length >= 140 ? '…' : ''}" 🔥`
        : `NÓNG TRÊN X (${stamp.dateLabel}): Cộng đồng giải trí quốc tế đang bàn tán sôi nổi về diễn biến mới — "${snippet}${snippet.length >= 140 ? '…' : ''}" 🔥`,
      hashtags: involvesMc && safeTag
        ? ['#ShowbizLive', '#TrendingOnX', `#${safeTag}`]
        : ['#ShowbizLive', '#TrendingOnX', '#GlobalPop'],
      likes: 8_400 + (h % 24_000),
      retweets: 1_900 + (h % 6_200),
      quotes: 420 + (h % 1_400),
      views: 310_000 + (h % 890_000),
      replies: [],
      storyDateLabel: stamp.dateLabel,
      storyDayKey: stamp.dayKey,
      createdAt: now,
      sourceTurnId: turnId,
    });
    if (out.length >= 2) break;
  }
  return out;
}

export function buildSeedOrScanXPosts(
  state: ArkState,
  phone: ShowbizPhoneState,
  options?: { forceScan?: boolean },
): {
  posts: ShowbizXPost[];
  addedCount: number;
  changed: boolean;
} {
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const existing = phone.xPosts || [];
  const storySynced = buildStorySyncedXPosts(state, phone, existing);
  const needsInit = existing.length < 5;
  const dayAdvanced =
    Boolean(phone.xLastUpdatedDayKey) && phone.xLastUpdatedDayKey !== stamp.dayKey;

  if (!options?.forceScan && !needsInit && !dayAdvanced && storySynced.length === 0) {
    return { posts: existing, addedCount: 0, changed: false };
  }

  const now = Date.now();
  const nonce = (phone.xScanNonce || 0) + (options?.forceScan ? 1 : 0);
  const h = quickHash(`${stamp.dayKey}|x|n${nonce}|t${(state.turns || []).length}`);
  const dailyTop = phone.economy?.billboardDaily?.[0];
  const dailySecond = phone.economy?.billboardDaily?.[1];
  const rel0 = phone.celebrityRelationships?.[h % Math.max(1, (phone.celebrityRelationships || []).length)];
  // Chỉ nhắc sản phẩm của MC trên X khi sản phẩm đó thực sự phát hành trong ngày hiện tại
  const mcRelToday = (phone.musicReleases || []).find(
    (r) => Boolean(r.storyTimeLabel && r.storyTimeLabel.includes(stamp.dateStr)),
  );

  const pool: Array<Omit<ShowbizXPost, 'id' | 'createdAt' | 'storyDateLabel' | 'storyDayKey'>> = [
    {
      authorName: 'chart data',
      authorHandle: '@chartdata',
      authorRole: 'Thống kê BXH Toàn cầu',
      verified: true,
      category: 'music',
      content: dailyTop
        ? `📊 Billboard Ngày (${stamp.dateLabel}): "${dailyTop.title}" của ${dailyTop.artist} giữ vững #1 với ${dailyTop.streamsLabel}${dailySecond ? `, bám sát phía sau là "${dailySecond.title}" (${dailySecond.artist}) ở #2` : ''}.`
        : `📊 Billboard Ngày (${stamp.dateLabel}): Cuộc đua Top 10 giữa các nghệ sĩ US-UK và K-Pop đang tạo ra mức tăng trưởng stream cao nhất tháng.`,
      hashtags: ['#BillboardDaily', '#ChartData', '#GlobalMusic'],
      likes: 34_200 + (h % 28_000),
      retweets: 7_400 + (h % 6_500),
      quotes: 1_850 + (h % 1_900),
      views: 1_920_000 + (h % 1_400_000),
      replies: buildXReplies(`x_ch_${nonce}`, stamp.dateLabel, now, [
        { name: 'PopStats', handle: '@popstats_us', text: 'Số liệu hôm nay tăng đều thật, đặc biệt là lượng stream từ thị trường US & châu Á.' },
        { name: 'KChartTracker', handle: '@kchart_kr', text: 'Fandom Hàn-Nhật đang chạy station cực mạnh, ngày mai bảng xếp hạng còn đổi nữa!' },
        { name: 'HipHopNumbers', handle: '@hh_numbers', text: 'Chờ cuối tuần này mấy bản Trap/Rage thả thêm remix là Top 5 xáo trộn liền.' },
      ]),
    },
    {
      authorName: 'Pop Base',
      authorHandle: '@PopBase',
      authorRole: 'Truyền thông Giải trí US-UK',
      verified: true,
      category: 'rumor',
      content: rel0
        ? `👀 Tin nóng Hollywood/Showbiz: Cộng đồng X đang dậy sóng trước diễn biến mới của ${rel0.artistName}${rel0.partnerName ? ` và ${rel0.partnerName}` : ''} (${rel0.statusLabel}). Ảnh paparazzi chụp tối qua đã vượt 2 triệu lượt xem chỉ sau 1 giờ.`
        : `👀 Tin nóng Hollywood: Kendall Jenner, Kylie Jenner và dàn sao hạng A vừa được bắt gặp xuất hiện cùng một tiệc tối kín ở Malibu — X đang soi từng chi tiết ảnh hậu trường.`,
      hashtags: ['#Hollywood', '#ShowbizTea', '#PopBase'],
      likes: 41_500 + (h % 35_000),
      retweets: 6_900 + (h % 5_200),
      quotes: 3_120 + (h % 2_400),
      views: 2_650_000 + (h % 1_900_000),
      replies: buildXReplies(`x_rum_${nonce}`, stamp.dateLabel, now, [
        { name: 'LA Paparazzi Watch', handle: '@la_papwatch', text: 'Góc chụp này rõ mồn một luôn rồi, ekip PR sáng nay chắc phải họp khẩn 😂' },
        { name: 'TeaSipper', handle: '@teasipper_uk', text: 'Mỗi tuần giới giải trí lại có ít nhất 2 cặp đôi làm X sập trend.' },
        { name: 'ChillListener', handle: '@chill_98', text: 'Kệ chuyện riêng tư đi, miễn cuối năm họ ra sản phẩm chất lượng là được.' },
      ]),
    },
    {
      authorName: 'K-Pop Herald Live',
      authorHandle: '@kpopherald_x',
      authorRole: 'Báo chí K-Pop · Seoul',
      verified: true,
      category: 'trending',
      content: `🇰🇷 Các thành viên BLACKPINK, aespa và NewJeans đồng loạt dẫn đầu chỉ số thảo luận toàn cầu trên X sáng ${stamp.dateLabel}. Clip diễn live không backtrack đang được fan châu Âu và Mỹ chia sẻ chóng mặt!`,
      quotedAuthor: 'Global Stage Archive',
      quotedHandle: '@stage_archive',
      quotedContent: 'Đoạn high-note & dance break 22 giây ở Seoul đêm qua vừa cán mốc 4.8M view chỉ riêng trên X.',
      hashtags: ['#KPOP', '#SeoulLive', '#GlobalTrend'],
      likes: 52_800 + (h % 42_000),
      retweets: 18_400 + (h % 12_000),
      quotes: 2_900 + (h % 1_800),
      views: 3_400_000 + (h % 2_100_000),
      replies: buildXReplies(`x_kp_${nonce}`, stamp.dateLabel, now, [
        { name: 'Blink4Ever', handle: '@blink_global', text: 'Hát live sắc như nuốt đĩa vậy trời, bảo sao non-fan bên US cũng phải quote khen!' },
        { name: 'SeoulBeat', handle: '@seoulbeat_kr', text: 'Thế hệ K-Pop năm nay cạnh tranh khốc liệt nhưng chất lượng sân khấu lên tay thấy rõ.' },
        { name: 'EuroPopFan', handle: '@europop_x', text: 'Mong sớm có lịch world tour ghé Paris với London!' },
      ]),
    },
    {
      authorName: 'Tokyo Music Wire',
      authorHandle: '@tokyomusic_jp',
      authorRole: 'Tin âm nhạc Nhật Bản & Châu Á',
      verified: true,
      category: 'music',
      content: `🇯🇵🇨🇳 Làn sóng châu Á bùng nổ: YOASOBI và Fujii Kaze giữ phong độ cực khủng tại Oricon & Billboard Japan, trong khi show diễn sân vận động của Jay Chou & Jackson Wang cháy sạch vé chỉ trong 90 giây!`,
      hashtags: ['#JPop', '#CPop', '#AsiaCharts'],
      likes: 19_400 + (h % 14_000),
      retweets: 4_800 + (h % 3_200),
      quotes: 940 + (h % 800),
      views: 1_120_000 + (h % 750_000),
      replies: buildXReplies(`x_asia_${nonce}`, stamp.dateLabel, now, [
        { name: 'ShibuyaSound', handle: '@shibuya_snd', text: 'Nhạc Nhật năm nay phối khí nghe cực kỳ sướng tai, từ City Pop tới Alt-Rock đều đỉnh.' },
        { name: 'CpopDaily', handle: '@cpop_daily', text: 'Vé concert Jay Chou với Jackson Wang đúng nghĩa nhấn F5 xong là hết sạch.' },
        { name: 'MusicNomad', handle: '@music_nomad', text: 'BXH toàn cầu bây giờ thật sự đa văn hóa — US, Hàn, Nhật, Trung cùng đọ sức.' },
      ]),
    },
    {
      authorName: 'HipHopDX',
      authorHandle: '@HipHopDX',
      authorRole: 'Tạp chí Hip-Hop & Rap',
      verified: true,
      category: 'fanwar',
      content: `🔥 Tranh luận nóng nhất X hôm nay: Giữa West Coast truyền thống, Rage/Trap bùng nổ sân khấu và Cloudrap/Melodic giàu không gian — dòng nhạc nào đang thực sự định hình âm thanh năm nay?`,
      hashtags: ['#HipHop', '#RageMusic', '#WestCoast'],
      likes: 16_900 + (h % 15_000),
      retweets: 2_300 + (h % 2_100),
      quotes: 4_100 + (h % 2_600),
      views: 1_450_000 + (h % 980_000),
      replies: buildXReplies(`x_hh_${nonce}`, stamp.dateLabel, now, [
        { name: 'LA_Groove', handle: '@la_groove', text: 'West Coast bassline vẫn là chân ái nghe trên xe lẫn club, không bao giờ lỗi thời!' },
        { name: '808Rage', handle: '@808rage_x', text: 'Ra festival bây giờ chỉ có Rage với Trap mới làm 50 nghìn người nhảy sập sàn thôi.' },
        { name: 'CloudDreamer', handle: '@cloud_dr', text: 'Đêm khuya đeo tai nghe thì Cloudrap với Ballad R&B ăn đứt mọi thể loại khác.' },
      ]),
    },
    {
      authorName: 'Rolling Stone Music',
      authorHandle: '@RollingStone',
      authorRole: 'Tạp chí Âm nhạc & Văn hóa',
      verified: true,
      category: 'media',
      content: mcRelToday
        ? `🎙️ Điểm tin phát hành (${stamp.dateLabel}): Bên cạnh dàn siêu sao US-UK, "${mcRelToday.title}" (${getCleanStageName(mcRelToday.artistName)} · ${mcRelToday.genre}) vừa ra mắt cũng đang thu hút chú ý từ các kênh reaction và cộng đồng nghe nhạc.`
        : `🎙️ Điểm tin ngành nhạc (${stamp.dateLabel}): Các nghệ sĩ độc lập sử dụng mô hình phân phối đa nền tảng đang tăng trưởng doanh thu streaming nhanh kỷ lục nhờ hiệu ứng lan truyền từ X, Threads và YouTube Reaction.`,
      hashtags: ['#MusicIndustry', '#NewReleases', '#Streaming'],
      likes: 14_300 + (h % 11_000),
      retweets: 2_150 + (h % 1_900),
      quotes: 620 + (h % 700),
      views: 980_000 + (h % 650_000),
      replies: buildXReplies(`x_rs_${nonce}`, stamp.dateLabel, now, [
        { name: 'IndieRadar', handle: '@indieradar', text: 'Thời buổi bây giờ chỉ cần nhạc chất + một clip streamer react viral là bật thẳng lên BXH.' },
        { name: 'LabelWatch', handle: '@labelwatch', text: 'Tự giữ master và phân phối đa nền tảng lợi nhuận cao hơn hẳn ký hợp đồng cũ.' },
      ]),
    },
  ];

  const existingSigs = new Set(
    existing.map((p) => p.content.slice(0, 44).toLowerCase()),
  );
  const added: ShowbizXPost[] = [...storySynced];
  const want = needsInit ? 6 : 2;

  for (let i = 0; i < pool.length && added.length < want; i += 1) {
    const tpl = pool[(h + i) % pool.length];
    const sig = tpl.content.slice(0, 44).toLowerCase();
    if (existingSigs.has(sig)) continue;
    existingSigs.add(sig);
    added.push({
      ...tpl,
      id: `x_post_${stamp.dayKey}_${nonce}_${i}_${now.toString(36).slice(-4)}`,
      storyDateLabel: stamp.dateLabel,
      storyDayKey: stamp.dayKey,
      createdAt: now - i * 150_000,
    });
  }

  return {
    posts: [...added, ...existing].slice(0, 45),
    addedCount: added.length,
    changed: added.length > 0 || Boolean(options?.forceScan),
  };
}

function buildRedditComments(
  seedKey: string,
  storyDateLabel: string,
  now: number,
  items: Array<{ user: string; flair?: string; text: string }>,
): ShowbizRedditComment[] {
  const h = quickHash(seedKey);
  return items.map((it, idx) => ({
    id: `rd_cm_${h}_${idx}_${now}`,
    authorHandle: it.user.startsWith('u/') ? it.user : `u/${it.user}`,
    ...(it.flair ? { flair: it.flair } : {}),
    text: it.text,
    upvotes: Math.max(18, 860 - idx * 140 + ((h + idx * 97) % 210)),
    createdAt: now - (items.length - idx) * 120_000,
    storyDateLabel,
  }));
}

function buildStorySyncedRedditPosts(
  state: ArkState,
  phone: ShowbizPhoneState,
  existing: ShowbizRedditPost[],
): ShowbizRedditPost[] {
  const turns = (state.turns || []).slice(-3);
  if (turns.length === 0) return [];
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const mc = getShowbizMcProfile(state);
  const cleanStageName = getCleanStageName(mc.name || mc.realName);
  const existingTurnIds = new Set(
    existing.map((p) => p.sourceTurnId).filter(Boolean),
  );
  const redditCueRe = /(?:\breddit\b|\br\/[a-z0-9_]+\b|\bsubreddit\b|\bupvote\b|\bfauxmoi\b|\bhiphopheads\b|\bpopheads\b)/i;
  const now = Date.now();
  const out: ShowbizRedditPost[] = [];

  for (let i = turns.length - 1; i >= 0; i -= 1) {
    const turn = turns[i];
    const turnId = turn.id || `turn_${i}`;
    if (existingTurnIds.has(turnId)) continue;
    const blob = `${turn.user || ''}\n${turn.assistant || ''}`;
    if (!redditCueRe.test(blob)) continue;

    const involvesMc = doesTurnDirectlyInvolveMc(blob, state, phone);
    const subMatch = /\br\/[a-zA-Z0-9_]{2,24}\b/.exec(blob);
    const subreddit = subMatch ? subMatch[0] : 'r/Music';
    const snippet = (turn.assistant || turn.user || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 220);
    if (!snippet) continue;
    const h = quickHash(`${turnId}|rd`);

    out.push({
      id: `rd_story_${turnId}_${now}`,
      subreddit,
      flair: '[DISCUSSION]',
      title: involvesMc
        ? `[Megathread · ${stamp.dateLabel}] Thảo luận diễn biến mới xoay quanh ${cleanStageName}`
        : `[Megathread · ${stamp.dateLabel}] Thảo luận diễn biến giải trí mới đang gây chú ý`,
      authorHandle: 'u/chart_archivist',
      body: `Tổng hợp chi tiết từ cộng đồng: "${snippet}${snippet.length >= 220 ? '…' : ''}"\n\nMọi người đánh giá tình huống này thế nào?`,
      upvotes: 1_850 + (h % 3_400),
      upvoteRatio: 91 + (h % 8),
      comments: [],
      storyDateLabel: stamp.dateLabel,
      storyDayKey: stamp.dayKey,
      createdAt: now,
      sourceTurnId: turnId,
    });
    if (out.length >= 2) break;
  }
  return out;
}

export function buildSeedOrScanRedditPosts(
  state: ArkState,
  phone: ShowbizPhoneState,
  options?: { forceScan?: boolean },
): {
  posts: ShowbizRedditPost[];
  addedCount: number;
  changed: boolean;
} {
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const existing = phone.redditPosts || [];
  const storySynced = buildStorySyncedRedditPosts(state, phone, existing);
  const needsInit = existing.length < 5;
  const dayAdvanced =
    Boolean(phone.redditLastUpdatedDayKey) &&
    phone.redditLastUpdatedDayKey !== stamp.dayKey;

  if (!options?.forceScan && !needsInit && !dayAdvanced && storySynced.length === 0) {
    return { posts: existing, addedCount: 0, changed: false };
  }

  const now = Date.now();
  const nonce = (phone.redditScanNonce || 0) + (options?.forceScan ? 1 : 0);
  const h = quickHash(`${stamp.dayKey}|rd|n${nonce}|t${(state.turns || []).length}`);
  const dailyTop = phone.economy?.billboardDaily?.[0];
  const mcRel = phone.musicReleases?.[0];
  const gossipTarget =
    phone.celebrityRelationships?.[
      h % Math.max(1, (phone.celebrityRelationships || []).length)
    ];

  const pool: Array<Omit<ShowbizRedditPost, 'id' | 'createdAt' | 'storyDateLabel' | 'storyDayKey'>> = [
    {
      subreddit: 'r/hiphopheads',
      flair: '[DISCUSSION]',
      title: `Phân tích sâu: Vì sao làn sóng West Coast, Rage và Cloudrap đang chia lại bản đồ streaming quý này? (${stamp.dateLabel})`,
      authorHandle: 'u/808_historian',
      body: `Nhìn vào số liệu Billboard Ngày và Spotify tuần này, có thể thấy rõ người nghe không còn chỉ bám một công thức Trap duy nhất. Các dự án mixtape tách lẻ từng track chất lượng đang giữ stream bền hơn hẳn kiểu album nhồi 25 bài filler. Anh em nghĩ ai đang có bản mix & sản xuất đáng nể nhất hiện tại?`,
      upvotes: 2_480 + (h % 2_100),
      upvoteRatio: 93,
      comments: buildRedditComments(`rd_hhh_${nonce}`, stamp.dateLabel, now, [
        { user: 'u/westside_vinyl', flair: 'Kendrick / TDE', text: 'Chuẩn luôn. Một dự án gọn 6-10 bài nhưng bài nào cũng có cá tính riêng và beat dày như West Coast hay Rage được mix tử tế sẽ trụ BXH lâu gấp đôi.' },
        { user: 'u/cloud_synths', flair: 'Producer', text: 'Đừng quên mấy kênh YouTube Reaction nữa, một màn react chân thực từ streamer lớn giờ có sức đẩy ngang ngửa playlist biên tập.' },
        { user: 'u/no_filler_plz', text: 'Năm nay tôi nghe lại mấy bản Cloudrap với R&B ballad đêm khuya cực nhiều, chất lượng mastering cải thiện rõ rệt.' },
        { user: 'u/real_charts_only', text: 'Điểm cộng lớn nhất là khán giả bắt đầu soi từng track riêng trong mixtape thay vì chỉ nghe mỗi single mở đường.' },
      ]),
    },
    {
      subreddit: 'r/popheads',
      flair: '[CHART]',
      title: dailyTop
        ? `[Billboard Ngày · ${stamp.dateLabel}] "${dailyTop.title}" (${dailyTop.artist}) dẫn đầu với ${dailyTop.streamsLabel} — Toàn cảnh Top 20 & biến động stream`
        : `[Billboard Ngày · ${stamp.dateLabel}] Toàn cảnh biến động stream Top 20: Pop Âu-Mỹ đối đầu trực diện K-Pop`,
      authorHandle: 'u/popheads_charts',
      body: `Bảng cập nhật theo ngày cho thấy biên độ tăng giảm stream giữa các ngày cuối tuần và đầu tuần rất sát. Những ca khúc có màn diễn live chất lượng hoặc hiệu ứng viral ngắn trên X/Threads đang giữ tỉ lệ tăng trưởng dương liên tục.`,
      upvotes: 3_120 + (h % 2_900),
      upvoteRatio: 95,
      comments: buildRedditComments(`rd_pop_${nonce}`, stamp.dateLabel, now, [
        { user: 'u/melodrama_stan', flair: 'Pop Main', text: 'Thích xem BXH theo ngày hơn hẳn BXH tuần vì thấy rõ bài nào đang thực sự lên sóng nhờ truyền miệng chứ không chỉ nhờ ngày đầu mở bán!' },
        { user: 'u/sabrina_espresso', text: 'Năm nay Pop nữ US-UK mạnh điên đảo, Taylor, Sabrina, Billie, Chappell thay phiên nhau chiếm Top 10.' },
        { user: 'u/euro_chart_nerd', text: 'Thị trường Anh và châu Âu cũng đang kéo stream cho các bản synth-pop và ballad rất tốt.' },
      ]),
    },
    {
      subreddit: 'r/kpop',
      flair: '[DISCUSSION]',
      title: `So sánh chiến lược solo quốc tế của dàn sao Gen 3 & Gen 4 (BLACKPINK, BTS, aespa, NewJeans) tại thị trường Âu-Mỹ năm nay`,
      authorHandle: 'u/seoul_in_stereo',
      body: `Điểm thú vị nhất thời gian gần đây là các nghệ sĩ Hàn Quốc ngày càng chủ động hợp tác với producer phương Tây, tự lập nhãn đĩa riêng và xuất hiện dày đặc tại lễ hội âm nhạc lẫn tuần lễ thời trang. Theo mọi người màn bứt phá solo nào đang tạo hiệu ứng bền vững nhất?`,
      upvotes: 2_890 + (h % 2_600),
      upvoteRatio: 91,
      comments: buildRedditComments(`rd_kp_${nonce}`, stamp.dateLabel, now, [
        { user: 'u/lloud_watcher', flair: 'BLACKPINK', text: 'Cách các thành viên vừa giữ chất riêng vừa bắt tay với producer US-UK giúp họ tiếp cận thẳng tệp khán giả non-Kpop luôn.' },
        { user: 'u/my_aespa_kwangya', flair: 'aespa', text: 'Âm thanh hyperpop/metallic của aespa ra ngoài thị trường quốc tế rất nổi bật vì không bị hòa lẫn.' },
        { user: 'u/han_river_walk', text: 'Điều tôi mong nhất vẫn là các sân khấu hát live 100% cùng band, cứ mỗi lần có clip live chất là Reddit với X bùng nổ.' },
      ]),
    },
    {
      subreddit: 'r/Fauxmoi',
      flair: '[TEA]',
      title: gossipTarget
        ? `[Soi Hint & Đời tư · ${stamp.dateLabel}] Tổng hợp các mốc thời gian liên quan đến ${gossipTarget.artistName}${gossipTarget.partnerName ? ` & ${gossipTarget.partnerName}` : ''} — Thật hay chiêu PR?`
        : `[Hollywood Tea · ${stamp.dateLabel}] Hội Kardashian-Jenner và dàn sao hạng A tại tiệc hậu Fashion Week — Tổng hợp ảnh soi chi tiết`,
      authorHandle: 'u/deux_watcher',
      body: `Như thường lệ, mọi người thảo luận văn minh và ghi rõ nguồn ảnh/mốc thời gian nhé. Đợt này paparazzi ở Los Angeles và Paris hoạt động hết công suất, nhiều chi tiết trùng khớp lịch bay đang khiến cả Threads lẫn Reddit bàn tán không ngừng.`,
      upvotes: 4_210 + (h % 3_500),
      upvoteRatio: 88,
      comments: buildRedditComments(`rd_faux_${nonce}`, stamp.dateLabel, now, [
        { user: 'u/pr_insider_la', flair: 'Industry', text: 'Làm truyền thông ở LA 7 năm tôi khẳng định: ảnh chụp sắc nét đúng góc đẹp lúc 10h tối ở nhà hàng hot thì 70% có báo trước cho paparazzi.' },
        { user: 'u/hollywood_archivist', text: 'Nhưng công nhận độ giải trí cực cao, đọc timeline đối chiếu của mấy bạn trên này cuốn hơn cả phim truyền hình!' },
        { user: 'u/just_for_tea', text: 'Hóng xem cuối tuần này ở sự kiện thảm đỏ họ có né nhau hay cố tình đi sát nhau không 👀' },
      ]),
    },
    {
      subreddit: 'r/jpop',
      flair: '[FRESH]',
      title: `Nhạc Nhật & C-Pop đang mở rộng sức ảnh hưởng toàn cầu: YOASOBI, Fujii Kaze, Ado và tour diễn cháy vé của Jackson Wang`,
      authorHandle: 'u/shibuya_vinyl',
      body: `Không chỉ dừng ở nhạc phim anime hay thị trường nội địa, nhiều nghệ sĩ Nhật Bản và Hoa ngữ đang bán cháy vé các nhà hát lớn tại Los Angeles, London và Paris. Chất lượng phối khí live band và cấu trúc hợp âm phong phú đang kéo rất nhiều người nghe phương Tây sang khám phá.`,
      upvotes: 1_540 + (h % 1_400),
      upvoteRatio: 96,
      comments: buildRedditComments(`rd_jp_${nonce}`, stamp.dateLabel, now, [
        { user: 'u/kaze_piano', text: 'Nghe Fujii Kaze đánh piano live xong là mê luôn, cách pha R&B với jazz cực kỳ tự nhiên.' },
        { user: 'u/ado_vocals', text: 'Nội lực giọng của Ado thật sự thuộc hàng hiếm trên thế giới hiện nay.' },
        { user: 'u/cpop_crossover', text: 'Các màn collab xuyên biên giới giữa nghệ sĩ châu Á và US-UK đang ngày càng mượt, không còn cảm giác gượng ép như trước.' },
      ]),
    },
    {
      subreddit: 'r/Music',
      flair: mcRel ? '[FRESH]' : '[DISCUSSION]',
      title: mcRel
        ? `[FRESH] ${mcRel.artistName} — "${mcRel.title}" (${mcRel.genre}) | Đánh giá chuyên môn về sản xuất, lyric & sức bật BXH`
        : `[DISCUSSION] Streaming 2026: Nghệ sĩ độc lập kiếm doanh thu hàng ngày thế nào khi kết hợp Spotify, YouTube & YouTube Reaction?`,
      authorHandle: 'u/audiophile_daily',
      body: mcRel
        ? `Nghe kỹ bản phát hành "${mcRel.title}" của ${mcRel.artistName} (${mcRel.genre}${mcRel.distributorName ? `, phân phối qua ${mcRel.distributorName}` : ''}). Mời anh em để lại cảm nhận thật về phần phối khí, cấu trúc bài và khả năng trụ BXH dài hơi.`
        : `Số liệu ngành cho thấy doanh thu ngày từ nhiều DSP kết hợp giúp nghệ sĩ độc lập duy trì dòng tiền ổn định ngay cả khi chưa ký hợp đồng ràng buộc dài hạn với hãng lớn.`,
      upvotes: 1_690 + (h % 1_800),
      upvoteRatio: 92,
      comments: buildRedditComments(`rd_mus_${nonce}`, stamp.dateLabel, now, [
        { user: 'u/mix_engineer_uk', flair: 'Audio Engineer', text: mcRel ? `Phần xử lý không gian trong "${mcRel.title}" khá gọn gàng, vocal ngồi rất chắc trên nền beat ${mcRel.genre}.` : 'Đa dạng nguồn thu giữa Spotify, YouTube và Apple Music là bắt buộc nếu muốn sống khỏe bằng nhạc.' },
        { user: 'u/indie_collector', text: 'Khi nghệ sĩ chịu đầu tư kỹ chất lượng bản thu .wav thay vì làm vội chạy trend thì người nghe sẽ tự động quay lại mỗi ngày.' },
      ]),
    },
  ];

  const existingSigs = new Set(
    existing.map((p) => p.title.slice(0, 44).toLowerCase()),
  );
  const added: ShowbizRedditPost[] = [...storySynced];
  const want = needsInit ? 6 : 2;

  for (let i = 0; i < pool.length && added.length < want; i += 1) {
    const tpl = pool[(h + i) % pool.length];
    const sig = tpl.title.slice(0, 44).toLowerCase();
    if (existingSigs.has(sig)) continue;
    existingSigs.add(sig);
    added.push({
      ...tpl,
      id: `rd_post_${stamp.dayKey}_${nonce}_${i}_${now.toString(36).slice(-4)}`,
      storyDateLabel: stamp.dateLabel,
      storyDayKey: stamp.dayKey,
      createdAt: now - i * 210_000,
    });
  }

  return {
    posts: [...added, ...existing].slice(0, 40),
    addedCount: added.length,
    changed: added.length > 0 || Boolean(options?.forceScan),
  };
}

export function mergeXRepliesPreservingMc(
  post: ShowbizXPost,
  incomingReplies: ShowbizXReply[],
  options?: { replaceAudience?: boolean },
): ShowbizXPost {
  const existing = post.replies || [];
  const keptMc = existing.filter((r) => r.isMc);
  const keptAudience = options?.replaceAudience ? [] : existing.filter((r) => !r.isMc);
  const seenTexts = new Set<string>();
  const seenAuthors = new Set<string>();
  const merged: ShowbizXReply[] = [];
  for (const rp of [...keptMc, ...incomingReplies, ...keptAudience]) {
    const normText = String(rp.text || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .replace(/[.!?…~]+$/g, '');
    if (!normText || seenTexts.has(normText)) continue;
    const authorKey = String(rp.authorHandle || rp.authorName || '')
      .trim()
      .toLowerCase();
    if (!rp.isMc && authorKey && seenAuthors.has(authorKey)) continue;
    seenTexts.add(normText);
    if (!rp.isMc && authorKey) seenAuthors.add(authorKey);
    merged.push(rp);
  }
  return {
    ...post,
    likes: post.likes + Math.max(4, incomingReplies.length * 18),
    views: post.views + Math.max(120, incomingReplies.length * 420),
    replies: merged.slice(0, 28),
  };
}

export function mergeRedditCommentsPreservingMc(
  post: ShowbizRedditPost,
  incomingComments: ShowbizRedditComment[],
  options?: { replaceAudience?: boolean },
): ShowbizRedditPost {
  const existing = post.comments || [];
  const keptMc = existing.filter((c) => c.isMc);
  const keptAudience = options?.replaceAudience ? [] : existing.filter((c) => !c.isMc);
  const seenTexts = new Set<string>();
  const seenAuthors = new Set<string>();
  const merged: ShowbizRedditComment[] = [];
  for (const cm of [...keptMc, ...incomingComments, ...keptAudience]) {
    const normText = String(cm.text || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .replace(/[.!?…~]+$/g, '');
    if (!normText || seenTexts.has(normText)) continue;
    const authorKey = String(cm.authorHandle || '').trim().toLowerCase();
    if (!cm.isMc && authorKey && seenAuthors.has(authorKey)) continue;
    seenTexts.add(normText);
    if (!cm.isMc && authorKey) seenAuthors.add(authorKey);
    merged.push(cm);
  }
  return {
    ...post,
    upvotes: post.upvotes + Math.max(3, incomingComments.length * 11),
    comments: merged.slice(0, 32),
  };
}

export function refreshXRepliesPreservingMc(
  _state: ArkState,
  post: ShowbizXPost,
  _nonce: number,
): ShowbizXPost {
  return mergeXRepliesPreservingMc(post, [], { replaceAudience: false });
}

export function refreshRedditCommentsPreservingMc(
  _state: ArkState,
  post: ShowbizRedditPost,
  _nonce: number,
): ShowbizRedditPost {
  return mergeRedditCommentsPreservingMc(post, [], { replaceAudience: false });
}

export function buildXPostStoryBridgePrompt(
  post: ShowbizXPost,
  mcName: string,
): string {
  const sampleReplies = (post.replies || [])
    .slice(0, 3)
    .map((r) => `  - ${r.authorHandle}: "${r.text}"`)
    .join('\n');
  return `[Sóng dư luận trên mạng xã hội X · ${post.storyDateLabel}]
- Tài khoản: ${post.authorName} (${post.authorHandle}) · ${post.authorRole}
- Nội dung: "${post.content}"${post.quotedContent ? `\n- Trích dẫn (${post.quotedHandle || post.quotedAuthor}): "${post.quotedContent}"` : ''}
- Hashtag: ${post.hashtags.join(' ')} · ${formatCompactCountDot(post.likes)} thích · ${formatCompactCountDot(post.retweets)} retweet · ${formatCompactCountDot(post.views)} lượt xem
- Bình luận nổi bật trên X:
${sampleReplies}
Hãy đưa làn sóng thảo luận trên X này vào mạch truyện hiện tại của ${mcName} một cách tự nhiên.`;
}

export function buildRedditPostStoryBridgePrompt(
  post: ShowbizRedditPost,
  mcName: string,
): string {
  const topComments = (post.comments || [])
    .slice(0, 3)
    .map((c) => `  - ${c.authorHandle} (${c.upvotes} upvotes): "${c.text}"`)
    .join('\n');
  return `[Thảo luận chuyên sâu trên Reddit (${post.subreddit}) · ${post.storyDateLabel}]
- Tiêu đề: ${post.flair} ${post.title}
- Người đăng: ${post.authorHandle} · ${formatCompactCountDot(post.upvotes)} upvotes (${post.upvoteRatio}% upvoted)
- Nội dung bài: "${post.body}"
- Bình luận hàng đầu trên Reddit:
${topComments}
Hãy lồng ghép góc nhìn phân tích và phản ứng từ cộng đồng Reddit (${post.subreddit}) này vào mạch truyện hiện tại của ${mcName}.`;
}
