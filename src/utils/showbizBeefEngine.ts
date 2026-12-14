import type {
  ArkState,
  ShowbizBeefItem,
  ShowbizBeefRound,
  ShowbizBeefRoundKind,
  ShowbizBeefStatus,
  ShowbizNewsArticle,
  ShowbizPhoneNotificationItem,
  ShowbizPhonePost,
  ShowbizPhoneState,
  ShowbizThreadsPost,
  ShowbizThreadsReply,
} from '../types/ark';
import { normalizeCharacterKey } from './characterUtils';
import { resolveMusicGenreProfile } from './showbizMusicGenres';
import { formatCompactMediaCount } from './showbizMediaEngine';
import { getShowbizMcProfile } from './showbizPhone';
import { getShowbizRegionMeta, resolveShowbizRegion } from './showbizRegionEngine';
import { getStoryClockStamp } from './storyClock';

const BEEF_SHORT_TAGS = [
  '@cam_spot',
  '@wavy_st',
  '@tea_box',
  '@hint_hq',
  '@pop_clip',
  '@lurk_99',
  '@buzz_01',
  '@real_ck',
  '@stan_vibe',
  '@dm_leak',
];

function quickHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function computeBeefVelocityMultiplier(
  heatLevel: number,
  status: ShowbizBeefStatus,
): number {
  if (status === 'ended') return 1.0;
  if (status === 'truce') return 1.18;
  const clamped = Math.max(0, Math.min(100, heatLevel));
  // Heat 30 -> 1.36x, Heat 60 -> 1.85x, Heat 85 -> 2.35x, Heat 100 -> 2.75x
  const raw = 1.1 + (clamped / 100) * 1.65;
  return Number(raw.toFixed(2));
}

export function computeActiveBeefFameMultiplier(
  phone: ShowbizPhoneState | undefined,
): {
  multiplier: number;
  activeCount: number;
  maxHeat: number;
  maxImagePressure: number;
  hottestBeef: ShowbizBeefItem | null;
} {
  const active = (phone?.beefs || []).filter(
    (b) => b.status === 'brewing' || b.status === 'escalating' || b.status === 'viral_peak',
  );
  if (active.length === 0) {
    return {
      multiplier: 1,
      activeCount: 0,
      maxHeat: 0,
      maxImagePressure: 0,
      hottestBeef: null,
    };
  }
  const sorted = [...active].sort((a, b) => b.heatLevel - a.heatLevel);
  const hottest = sorted[0];
  // Primary hottest beef + diminishing bonus for secondary simultaneous beefs, capped at 3.2x
  const secondaryBonus = sorted
    .slice(1, 3)
    .reduce((acc, b) => acc + Math.max(0, (b.fameVelocityMultiplier - 1) * 0.28), 0);
  const multiplier = Number(
    Math.min(3.2, hottest.fameVelocityMultiplier + secondaryBonus).toFixed(2),
  );
  return {
    multiplier,
    activeCount: active.length,
    maxHeat: hottest.heatLevel,
    maxImagePressure: Math.max(...active.map((b) => b.imagePressure || 0)),
    hottestBeef: hottest,
  };
}

function buildBeefThreadsReplies(
  mcName: string,
  mcHandle: string,
  targetName: string,
  targetHandle: string,
  kind: ShowbizBeefRoundKind,
  title: string | undefined,
  genre: string | undefined,
  storyDateLabel: string,
  now: number,
): ShowbizThreadsReply[] {
  const isDiss = kind === 'diss_track';
  const isRival = kind === 'rival_reply';
  const isTruce = kind === 'truce';
  const genreLabel = genre ? resolveMusicGenreProfile(genre).shortLabel : 'Hip-Hop';

  const lines: Array<{ tone: ShowbizThreadsReply['tone']; text: string }> = isTruce
    ? [
        { tone: 'spotter', text: `Chấn động nhẹ: ${mcName} và ${targetName} vừa hạ nhiệt rồi kìa, chụp màn hình lại ngay!` },
        { tone: 'defend', text: `Xử lý quá cao tay! ${mcHandle} vừa gom trọn fame lẫn độ phủ sóng mà vẫn giữ hình ảnh sạch sẽ.` },
        { tone: 'rumor', text: `Khoan nha, giảng hòa xong có khi nào hai bên bắt tay làm bài collab phá đảo BXH không?! 👀` },
        { tone: 'tease', text: `Mấy trang báo lá cải vừa mới chuẩn bị viết bài mổ xẻ tiếp mà hai ông đã bắt tay nhau haha 😂` },
        { tone: 'ship', text: `Từ đối đầu thành tôn trọng nhau — đúng kịch bản phim tài liệu âm nhạc luôn!` },
        { tone: 'skeptic', text: `Cũng phải công nhận đợt beef này kéo lượt nghe của cả hai tăng vọt thấy rõ.` },
        { tone: 'spotter', text: `Nhìn biểu đồ stream Spotify sau pha chốt hạ này kìa, vẫn đang dựng đứng luôn!` },
        { tone: 'rumor', text: `Nghe bảo mấy nhãn hàng lớn cũng thở phào nhẹ nhõm sau khi drama hạ nhiệt.` },
        { tone: 'tease', text: `Nhưng mấy tấm meme tuần vừa rồi thì cộng đồng mạng vẫn lưu dùng cả năm nha 🤣` },
      ]
    : isDiss
      ? [
          { tone: 'spotter', text: `KHÔNG PHẢI DIỄN TẬP!! ${mcHandle} vừa thả diss track "${title || 'Diss'}" chất ${genreLabel} réo thẳng tên ${targetName}!! 🔥🔥` },
          { tone: 'rumor', text: `Mấy câu punchline ở verse 2 sắc như dao cạo, bên ${targetHandle} lần này khó đỡ rồi nha 👀` },
          { tone: 'defend', text: `Con beat ${genreLabel} đánh nổ tung tai nghe! ${mcName} đã không ra tay thì thôi, ra là cả giới phải nín thở!` },
          { tone: 'tease', text: `Phòng thu bên ${targetName} đêm nay chắc phải bật đèn sáng tới 5 giờ sáng để viết bài đáp trả quá 😂` },
          { tone: 'spotter', text: `Lượt stream với hashtag #${mcName.replace(/\s+/g, '')} đang leo Top 1 Trending theo từng phút luôn kìa!` },
          { tone: 'skeptic', text: `Nhạc căng thật nhưng cẩn thận áp lực truyền thông nhé, mấy trang báo lớn bắt đầu soi từng chữ rồi.` },
          { tone: 'rumor', text: `Có ai tua lại 4 bar cuối chưa? Nhắc khéo chuyện hậu trường của ${targetName} khét lẹt luôn!` },
          { tone: 'tease', text: `Hội chế meme Threads làm việc nhanh hơn cả tốc độ ánh sáng, lướt 5 giây thấy 10 cái ảnh chế rồi 🤣` },
          { tone: 'defend', text: `Fame tăng phi mã! Mới nửa tiếng mà cả fan quốc tế lẫn giới producer đều nhảy vào reaction rồi!` },
        ]
      : isRival
        ? [
            { tone: 'spotter', text: `BÙNG NỔ RỒI!! ${targetName} (${targetHandle}) vừa chính thức lên tiếng đáp trả ${mcName}!! 😱` },
            { tone: 'rumor', text: `Lời lẽ gắt không kém nha, xem ra cuộc chiến giữa ${mcName} và ${targetName} không dừng sớm đâu!` },
            { tone: 'defend', text: `${mcHandle} ơi lên nhạc phản đòn ngay đi, dân tình đang chờ cú đáp trả đỉnh cao đó!!` },
            { tone: 'tease', text: `Ôi trời lấy bắp rang bơ ra gấp mọi người ơi, đây mới là drama showbiz hạng A chứ 🍿` },
            { tone: 'skeptic', text: `Cả hai đều có lượng fan đông đảo, bây giờ dư luận đang chia đôi cực gắt trên MXH.` },
            { tone: 'spotter', text: `Tìm kiếm tên ${mcName} vừa vọt gấp 3 lần chỉ sau 10 phút bài đáp trả lên sóng!` },
            { tone: 'rumor', text: `Nghe đồn vài nhà báo giải trí đã gọi trực tiếp cho quản lý hai bên xin phát ngôn chính thức.` },
            { tone: 'tease', text: `Thuật toán Spotify cười tươi nhất hôm nay, nhạc của cả ${mcName} lẫn ${targetName} cùng bay lên BXH 😂` },
            { tone: 'defend', text: `Không sao, càng bị khiêu khích thì ${mcName} viết nhạc càng hay, hóng cú phản công!` },
          ]
        : [
            { tone: 'spotter', text: `CHỤP MÀN HÌNH LẸ!! ${mcHandle} vừa đăng bài đá xéo thẳng hướng ${targetName} (${targetHandle}) kìa mọi người!! 👀🔥` },
            { tone: 'rumor', text: `Không nhắc trực tiếp hay nhắc thẳng thì cả cõi mạng cũng biết đang nói ai rồi — mùi beef nồng nặc luôn!` },
            { tone: 'defend', text: `Thích cái thái độ thẳng thắn không sợ va chạm này của ${mcName}, đúng khí chất siêu sao!` },
            { tone: 'tease', text: `Quản lý PR của ${mcName} lúc này chắc đang ôm đầu chạy khắp phòng luôn quá 😂` },
            { tone: 'skeptic', text: `Hơi liều nha, fan nhà ${targetName} đông lắm, cẩn thận bị kéo vào khẩu chiến cả tuần.` },
            { tone: 'spotter', text: `Mới đăng vài phút mà lượng tương tác đã vượt gấp đôi bài thường, độ phủ sóng tăng dựng đứng!` },
            { tone: 'rumor', text: `Nghi sắp có diss track trong tuần này lắm, ai hóng ${mcName} vào phòng thu giơ tay 🙋` },
            { tone: 'tease', text: `Threads hôm nay không ngủ rồi, 7749 bài phân tích từng dấu chấm câu của ${mcHandle} luôn 🤣` },
            { tone: 'defend', text: `Nói gì thì nói, kéo cả cõi mạng đổ dồn về trang cá nhân ${mcName} thế này là fame lên vù vù rồi!` },
          ];

  const seed = quickHash(`${mcName}_${targetName}_${kind}_${now}`);
  return lines.map((line, idx) => ({
    id: `th_beef_r_${now}_${idx}`,
    authorTag: BEEF_SHORT_TAGS[(seed + idx) % BEEF_SHORT_TAGS.length],
    tone: line.tone,
    text: line.text,
    likes: Math.max(18, 220 - idx * 17 + ((seed + idx * 13) % 45)),
    createdAt: now + idx * 1000,
    storyDateLabel,
  }));
}

function applyFameAndStreamBoostToPhone(
  phone: ShowbizPhoneState,
  fameGain: number,
  streamBoost: number,
  heatLevel: number,
): ShowbizPhoneState {
  const curStats = phone.creatorStats;
  const nextCreatorStats = curStats
    ? {
        ...curStats,
        instaFollowers: Math.max(
          0,
          (curStats.instaFollowers || 0) + Math.round(fameGain * 0.65),
        ),
        youtubeSubscribers: Math.max(
          0,
          (curStats.youtubeSubscribers || 0) + Math.round(fameGain * 0.35),
        ),
        spotifyMonthlyListeners: Math.max(
          0,
          (curStats.spotifyMonthlyListeners || 0) + Math.round(streamBoost * 0.45),
        ),
        lastUpdatedAt: Date.now(),
      }
    : undefined;

  const nextReleases =
    streamBoost > 0 && (phone.musicReleases || []).length > 0
      ? (phone.musicReleases || []).map((rel, idx) => {
          const share = idx === 0 ? 0.62 : idx === 1 ? 0.26 : 0.12;
          const addStreams = Math.round(streamBoost * share);
          const addViews = Math.round(addStreams * 0.55);
          const rankBump = heatLevel >= 72 && idx === 0 ? 2 : heatLevel >= 50 && idx === 0 ? 1 : 0;
          const nextRank =
            typeof rel.billboardCurrentRank === 'number' && rel.billboardCurrentRank > 1
              ? Math.max(1, rel.billboardCurrentRank - rankBump)
              : rel.billboardCurrentRank;
          return {
            ...rel,
            spotifyStreams: (rel.spotifyStreams || 0) + addStreams,
            spotifyDailyStreams:
              (rel.spotifyDailyStreams || 0) + Math.round(addStreams * 0.25),
            viewsCount: (rel.viewsCount || 0) + addViews,
            likesCount: (rel.likesCount || 0) + Math.round(addViews * 0.06),
            ...(nextRank !== undefined
              ? {
                  billboardCurrentRank: nextRank,
                  billboardPeakRank:
                    rel.billboardPeakRank !== undefined
                      ? Math.min(rel.billboardPeakRank, nextRank)
                      : nextRank,
                }
              : {}),
          };
        })
      : phone.musicReleases;

  return {
    ...phone,
    ...(nextCreatorStats ? { creatorStats: nextCreatorStats } : {}),
    ...(nextReleases ? { musicReleases: nextReleases } : {}),
  };
}

export function startShowbizBeef(
  state: ArkState,
  phone: ShowbizPhoneState,
  payload: {
    targetName: string;
    targetHandle?: string;
    targetRole?: string;
    targetFollowers?: number;
    kind: 'subtweet' | 'call_out' | 'diss_track';
    reason: string;
    content: string;
    dissTrackTitle?: string;
    dissGenre?: string;
  },
): {
  nextPhone: ShowbizPhoneState;
  beef: ShowbizBeefItem;
  summary: string;
} {
  const now = Date.now();
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const mc = getShowbizMcProfile(state);
  const mcName = mc.name || 'Wavy';
  const mcHandle = mc.handle || '@wavy';
  const region = resolveShowbizRegion(state, phone);
  const regionMeta = getShowbizRegionMeta(region);

  const cleanTarget = payload.targetName.trim() || 'Đối thủ Showbiz';
  const cleanHandle =
    (payload.targetHandle || '').trim() ||
    `@${cleanTarget.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 18) || 'rival'}`;
  const cleanRole = (payload.targetRole || '').trim() || 'Nghệ sĩ / Ngôi sao Showbiz';
  const targetFollowers = Math.max(150_000, payload.targetFollowers || 2_500_000);
  const starScale = Math.min(2.6, Math.max(1, Math.log10(targetFollowers) - 4.3));

  const isDiss = payload.kind === 'diss_track';
  const isCallOut = payload.kind === 'call_out';
  const initialHeat = Math.min(
    94,
    Math.round((isDiss ? 72 : isCallOut ? 56 : 42) + starScale * 8),
  );
  const initialPressure = Math.min(
    82,
    Math.round((isDiss ? 44 : isCallOut ? 34 : 22) + starScale * 6),
  );
  const status: ShowbizBeefStatus =
    initialHeat >= 75 ? 'viral_peak' : initialHeat >= 50 ? 'escalating' : 'brewing';
  const multiplier = computeBeefVelocityMultiplier(initialHeat, status);

  const baseFameGain = Math.round(
    (isDiss ? 48_000 : isCallOut ? 26_000 : 14_500) * starScale,
  );
  const baseStreamBoost = Math.round(
    (isDiss ? 290_000 : isCallOut ? 135_000 : 72_000) * starScale,
  );

  const round1: ShowbizBeefRound = {
    id: `beef_r_${now}_1`,
    actor: 'mc',
    actorName: mcName,
    kind: payload.kind,
    ...(isDiss && payload.dissTrackTitle ? { title: payload.dissTrackTitle.trim() } : {}),
    ...(isDiss && payload.dissGenre ? { genre: payload.dissGenre.trim() } : {}),
    content: payload.content.trim(),
    reactionSummary: isDiss
      ? `Bản diss "${payload.dissTrackTitle || 'Untitled Diss'}" (${payload.dissGenre || 'Hip-Hop'}) bùng nổ MXH & Threads, kéo +${formatCompactMediaCount(baseFameGain)} fame và +${formatCompactMediaCount(baseStreamBoost)} lượt nghe!`
      : `Cả cõi mạng chụp màn hình phát ngôn của ${mcName} nhắm vào ${cleanTarget}, độ phủ sóng tăng vọt (+${formatCompactMediaCount(baseFameGain)} fame)!`,
    fameGain: baseFameGain,
    streamBoost: baseStreamBoost,
    heatDelta: initialHeat,
    createdAt: now,
    storyDateLabel: stamp.dateLabel,
  };

  const beefId = `beef_${normalizeCharacterKey(cleanTarget).replace(/\s+/g, '_')}_${now}`;
  const beef: ShowbizBeefItem = {
    id: beefId,
    targetName: cleanTarget,
    targetHandle: cleanHandle,
    targetRole: cleanRole,
    targetFollowers,
    reason: payload.reason.trim() || 'Va chạm trực diện trên đường đua Showbiz',
    status,
    heatLevel: initialHeat,
    fameVelocityMultiplier: multiplier,
    imagePressure: initialPressure,
    publicSentiment: isDiss ? 'mc_favored' : 'split',
    totalFameGained: baseFameGain,
    totalStreamBoost: baseStreamBoost,
    ...(isDiss && payload.dissTrackTitle ? { dissTrackTitle: payload.dissTrackTitle.trim() } : {}),
    ...(isDiss && payload.dissGenre ? { dissGenre: payload.dissGenre.trim() } : {}),
    rounds: [round1],
    startedAt: now,
    lastUpdatedAt: now,
    storyDateLabel: stamp.dateLabel,
    storyDayKey: stamp.dayKey,
    lastTickClockMinutes: stamp.clockMinutes,
  };

  // 1. Spawn MXH Post (drama-tagged)
  const cleanTagTarget = cleanTarget.replace(/[^a-zA-Z0-9]+/g, '').slice(0, 18) || 'Showbiz';
  const cleanTagMc = mcName.replace(/[^a-zA-Z0-9]+/g, '').slice(0, 18) || 'Wavy';
  const mxhPost: ShowbizPhonePost = {
    id: `sb_beef_post_${now}`,
    authorId: 'mc',
    authorName: mcName,
    authorHandle: mcHandle,
    authorRole: mc.role || 'Nghệ sĩ',
    authorType: 'artist',
    verified: true,
    isMc: true,
    isDrama: true,
    content: isDiss
      ? `🔥 [${payload.dissGenre || 'Hip-Hop'} Diss] "${payload.dissTrackTitle || 'No Filter'}" — ${payload.content.trim()} ${cleanHandle}`
      : payload.content.trim(),
    hashtags: [`#${cleanTagMc}`, `#${cleanTagTarget}`, isDiss ? '#DissTrack' : '#ShowbizBeef'],
    likes: 8_400 + Math.round(baseFameGain * 0.4),
    likedByMc: true,
    shares: 1_900 + Math.round(baseFameGain * 0.14),
    unreadCommentCount: 2,
    comments: [
      {
        id: `sb_beef_cm_${now}_1`,
        authorId: 'fan_beef_1',
        authorName: 'Cam Spot',
        authorHandle: '@cam_spot',
        authorGroup: 'netizen',
        authorBadge: 'Soi drama',
        likes: 420,
        text: isDiss
          ? `TRỜI ƠI CHƠI LỚN QUÁ!! Réo thẳng ${cleanHandle} bằng nhạc luôn, BXH hôm nay nổ tung rồi!! 🔥`
          : `Chụp màn hình ngay kẻo xóa bài!! ${mcName} cà khịa ${cleanTarget} căng đét luôn 👀`,
        createdAt: now + 1000,
      },
      {
        id: `sb_beef_cm_${now}_2`,
        authorId: 'fan_beef_2',
        authorName: 'Wavy Stan',
        authorHandle: '@wavy_st',
        authorGroup: 'fan',
        authorBadge: 'Fan cứng',
        likes: 315,
        text: `Không nói nhiều, chạy thẳng sang Spotify cày stream ủng hộ ${mcName} ngay lập tức!!`,
        createdAt: now + 2000,
      },
    ],
    createdAt: now,
    storyClockMinutes: stamp.clockMinutes,
    storyDateLabel: stamp.dateLabel,
    storyDayKey: stamp.dayKey,
  };

  // 2. Spawn Threads Viral Discussion (9 short-tag comments)
  const threadsPost: ShowbizThreadsPost = {
    id: `th_beef_${now}`,
    authorTag: '@tea_box',
    authorBadge: 'Beef Radar',
    targetName: cleanTarget,
    targetHandle: cleanHandle,
    triggerKind: 'beef',
    content: isDiss
      ? `🚨 CHẤN ĐỘNG SHOWBIZ: ${mcName} (${mcHandle}) vừa thả diss track "${payload.dissTrackTitle || 'No Filter'}" (${payload.dissGenre || 'Hip-Hop'}) nhắm thẳng ${cleanTarget} (${cleanHandle})! Tốc độ tăng fame & lượt nghe đang vọt ×${multiplier}!`
      : `🔥 MÙI BEEF NỒNG NẶC: ${mcName} (${mcHandle}) vừa đăng bài nhắm vào ${cleanTarget} (${cleanHandle}) — "${payload.content.trim().slice(0, 110)}". Dân tình đang chia phe bàn tán rần rần!`,
    photoHint: isDiss
      ? `Ảnh chụp sóng âm & đoạn lyric cắt từ "${payload.dissTrackTitle || 'Diss Track'}" đang phủ kín Threads`
      : `Ảnh chụp màn hình bài đăng của ${mcHandle} đạt hàng chục nghìn tương tác chỉ sau vài phút`,
    likes: 11_200 + Math.round(baseFameGain * 0.3),
    reposts: 3_400 + Math.round(baseFameGain * 0.09),
    likedByMc: false,
    replies: buildBeefThreadsReplies(
      mcName,
      mcHandle,
      cleanTarget,
      cleanHandle,
      payload.kind,
      payload.dissTrackTitle,
      payload.dissGenre,
      stamp.dateLabel,
      now,
    ),
    createdAt: now,
    storyClockMinutes: stamp.clockMinutes,
    storyDateLabel: stamp.dateLabel,
    storyDayKey: stamp.dayKey,
    sourceEventId: beefId,
  };

  // 3. Optional Breaking Showbiz News Article when heat >= 55
  let nextNews = phone.newsArticles || [];
  if (initialHeat >= 55) {
    const outlet = regionMeta.mediaOutlets[0] || 'TMZ / Billboard';
    const article: ShowbizNewsArticle = {
      id: `sb_news_beef_${now}`,
      headline: isDiss
        ? `NÓNG: ${mcName} tung bản diss "${payload.dissTrackTitle || 'No Filter'}" công kích trực diện ${cleanTarget}, BXH & MXH rung chuyển`
        : `Căng thẳng Showbiz: ${mcName} công khai gọi tên ${cleanTarget} trên MXH, lượt tìm kiếm tăng vọt`,
      subheadline: `Tốc độ tăng độ phủ sóng của ${mcName} đạt mốc ×${multiplier} giữa làn sóng tranh luận hai chiều từ cộng đồng fan và giới truyền thông ${regionMeta.shortLabel}.`,
      category: 'drama',
      sourceOutlet: outlet,
      authorByline: 'Ban Tin Nóng Giải trí',
      publishedLabel: stamp.dateLabel,
      readMinutes: 2,
      bodyParagraphs: [
        `[${stamp.dateLabel}] Làng giải trí ${regionMeta.shortLabel} vừa dậy sóng khi ${mcName} (${mcHandle}) châm ngòi màn đối đầu công khai với ${cleanTarget} (${cleanHandle}).`,
        `Nội dung gây chú ý: "${payload.content.trim()}". Chỉ trong thời gian ngắn, các từ khóa liên quan tới cả hai nghệ sĩ đã leo thẳng top thịnh hành trên MXH và Threads, kéo theo đà tăng mạnh về lượt nghe và lượng người theo dõi mới cho ${mcName}.`,
        `Tuy nhiên, giới quan sát PR cũng cảnh báo áp lực hình ảnh hiện chạm mức ${initialPressure}/100 — mọi bước đi tiếp theo hoặc màn đáp trả từ phía ${cleanTarget} sẽ quyết định cục diện dư luận.`,
      ],
      relatedCharacters: [mcName, cleanTarget],
      quoteHighlight: `Độ nóng beef đạt ${initialHeat}/100 — Hệ số tăng tốc Fame hiện ở mức ×${multiplier}.`,
      viewsCount: 95_000 + baseFameGain * 2,
      isBreaking: true,
      createdAt: now,
      storyClockMinutes: stamp.clockMinutes,
      storyDateLabel: stamp.dateLabel,
      storyDayKey: stamp.dayKey,
    };
    nextNews = [article, ...nextNews].slice(0, 40);
  }

  const notif: ShowbizPhoneNotificationItem = {
    id: `notif_beef_${now}`,
    kind: 'beef',
    senderName: `Beef · ${cleanTarget}`,
    senderHandle: cleanHandle,
    preview: `Độ nóng ${initialHeat}° · Fame ×${multiplier} (+${formatCompactMediaCount(baseFameGain)} follower, +${formatCompactMediaCount(baseStreamBoost)} streams)`,
    targetId: beefId,
    targetTitle: cleanTarget,
    read: false,
    createdAt: now,
    storyDateLabel: stamp.dateLabel,
  };

  const boostedPhone = applyFameAndStreamBoostToPhone(
    phone,
    baseFameGain,
    baseStreamBoost,
    initialHeat,
  );

  const nextPhone: ShowbizPhoneState = {
    ...boostedPhone,
    beefs: [beef, ...(phone.beefs || [])].slice(0, 20),
    posts: [mxhPost, ...(phone.posts || [])].slice(0, 80),
    threadsPosts: [threadsPost, ...(phone.threadsPosts || [])].slice(0, 50),
    newsArticles: nextNews,
    phoneNotifications: [notif, ...(phone.phoneNotifications || [])].slice(0, 40),
    stateRevision: (phone.stateRevision || 0) + 1,
  };

  return {
    nextPhone,
    beef,
    summary: `Đã châm ngòi Beef với ${cleanTarget} (Độ nóng ${initialHeat}° · Fame ×${multiplier}, +${formatCompactMediaCount(baseFameGain)} fame, +${formatCompactMediaCount(baseStreamBoost)} streams)!`,
  };
}

export function escalateShowbizBeef(
  state: ArkState,
  phone: ShowbizPhoneState,
  beefId: string,
  action: 'subtweet' | 'diss_track' | 'rival_reply' | 'truce',
  payload?: {
    content?: string;
    dissTrackTitle?: string;
    dissGenre?: string;
  },
): {
  nextPhone: ShowbizPhoneState;
  updatedBeef: ShowbizBeefItem | null;
  summary: string;
} {
  const existing = (phone.beefs || []).find((b) => b.id === beefId);
  if (!existing) {
    return { nextPhone: phone, updatedBeef: null, summary: 'Không tìm thấy vụ Beef này.' };
  }

  const now = Date.now();
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const mc = getShowbizMcProfile(state);
  const mcName = mc.name || 'Wavy';
  const mcHandle = mc.handle || '@wavy';
  const starScale = Math.min(
    2.6,
    Math.max(1, Math.log10(Math.max(150_000, existing.targetFollowers || 2_000_000)) - 4.3),
  );

  let heatDelta = 0;
  let pressureDelta = 0;
  let fameGain = 0;
  let streamBoost = 0;
  let nextStatus: ShowbizBeefStatus = existing.status;
  let nextSentiment = existing.publicSentiment;
  let actor: 'mc' | 'rival' | 'media' = 'mc';
  let actorName = mcName;
  let roundContent = (payload?.content || '').trim();
  let reactionSummary = '';

  if (action === 'diss_track') {
    heatDelta = 20;
    pressureDelta = 14;
    fameGain = Math.round(62_000 * starScale);
    streamBoost = Math.round(420_000 * starScale);
    roundContent =
      roundContent ||
      `Thả bản diss "${payload?.dissTrackTitle || 'Checkmate'}" (${payload?.dissGenre || 'Rage'}) đáp trả thẳng mặt ${existing.targetName}, biến toàn bộ drama thành cú hích BXH!`;
    reactionSummary = `Diss track bùng nổ Top Trending: +${formatCompactMediaCount(fameGain)} fame, +${formatCompactMediaCount(streamBoost)} streams!`;
    nextSentiment = existing.imagePressure > 70 ? 'split' : 'mc_favored';
  } else if (action === 'subtweet') {
    heatDelta = 12;
    pressureDelta = 9;
    fameGain = Math.round(24_000 * starScale);
    streamBoost = Math.round(115_000 * starScale);
    roundContent =
      roundContent ||
      `Đăng bài đá xéo cực gắt nhắm vào ${existing.targetHandle}: "Đừng lấy số liệu ảo ra hù, hẹn gặp thẳng trên BXH tuần này."`;
    reactionSummary = `Bài cà khịa kéo sóng meme khắp Threads & MXH (+${formatCompactMediaCount(fameGain)} fame).`;
  } else if (action === 'rival_reply') {
    actor = 'rival';
    actorName = existing.targetName;
    heatDelta = 18;
    pressureDelta = 12;
    fameGain = Math.round(38_000 * starScale);
    streamBoost = Math.round(210_000 * starScale);
    roundContent =
      roundContent ||
      `${existing.targetName} (${existing.targetHandle}) bất ngờ lên sóng đáp trả ${mcName}: "Muốn mượn tên tuổi tôi kéo view thì cứ việc, nhưng coi chừng không đỡ nổi sức nóng đâu."`;
    reactionSummary = `${existing.targetName} chính thức phản đòn! Dư luận chia hai phe cực gắt, độ phủ sóng của ${mcName} tiếp tục tăng vọt.`;
    nextSentiment = existing.heatLevel > 78 ? 'backlash_risk' : 'split';
  } else {
    // truce
    heatDelta = -Math.round(existing.heatLevel * 0.55);
    pressureDelta = -Math.round(existing.imagePressure * 0.6);
    fameGain = Math.round(18_000 * starScale);
    streamBoost = Math.round(95_000 * starScale);
    nextStatus = 'truce';
    nextSentiment = 'mc_favored';
    roundContent =
      roundContent ||
      `${mcName} đăng thông điệp chốt hạ đầy bản lĩnh: "Âm nhạc đã nói thay tất cả. Tôn trọng cuộc chơi với ${existing.targetName}, hẹn gặp trên những sân khấu lớn hơn."`;
    reactionSummary = `Hạ nhiệt khéo léo! Áp lực PR giảm mạnh trong khi vẫn giữ trọn lượng fame & người nghe mới.`;
  }

  const nextHeat = Math.max(10, Math.min(100, existing.heatLevel + heatDelta));
  const nextPressure = Math.max(5, Math.min(100, existing.imagePressure + pressureDelta));
  if (action !== 'truce') {
    nextStatus = nextHeat >= 78 ? 'viral_peak' : nextHeat >= 48 ? 'escalating' : 'brewing';
  }
  const nextMultiplier = computeBeefVelocityMultiplier(nextHeat, nextStatus);

  const newRound: ShowbizBeefRound = {
    id: `beef_r_${now}_${existing.rounds.length + 1}`,
    actor,
    actorName,
    kind: action,
    ...(action === 'diss_track' && payload?.dissTrackTitle
      ? { title: payload.dissTrackTitle.trim() }
      : {}),
    ...(action === 'diss_track' && payload?.dissGenre
      ? { genre: payload.dissGenre.trim() }
      : {}),
    content: roundContent,
    reactionSummary,
    fameGain,
    streamBoost,
    heatDelta,
    createdAt: now,
    storyDateLabel: stamp.dateLabel,
  };

  const updatedBeef: ShowbizBeefItem = {
    ...existing,
    status: nextStatus,
    heatLevel: nextHeat,
    fameVelocityMultiplier: nextMultiplier,
    imagePressure: nextPressure,
    publicSentiment: nextSentiment,
    totalFameGained: existing.totalFameGained + fameGain,
    totalStreamBoost: existing.totalStreamBoost + streamBoost,
    ...(action === 'diss_track' && payload?.dissTrackTitle
      ? { dissTrackTitle: payload.dissTrackTitle.trim() }
      : {}),
    ...(action === 'diss_track' && payload?.dissGenre
      ? { dissGenre: payload.dissGenre.trim() }
      : {}),
    rounds: [newRound, ...existing.rounds].slice(0, 14),
    lastUpdatedAt: now,
    storyDateLabel: stamp.dateLabel,
    storyDayKey: stamp.dayKey,
    lastTickClockMinutes: stamp.clockMinutes,
  };

  const threadsPost: ShowbizThreadsPost = {
    id: `th_beef_esc_${now}`,
    authorTag: action === 'rival_reply' ? '@cam_spot' : '@buzz_01',
    authorBadge: action === 'truce' ? 'Chốt hạ Beef' : 'Beef Leo Thang',
    targetName: existing.targetName,
    targetHandle: existing.targetHandle,
    triggerKind: 'beef',
    content:
      action === 'rival_reply'
        ? `⚡ ${existing.targetName} (${existing.targetHandle}) vừa phản đòn ${mcName} (${mcHandle}): "${roundContent.slice(0, 130)}" — Độ nóng chạm ${nextHeat}°!`
        : action === 'diss_track'
          ? `🔥 ${mcName} vừa tung cú đấm âm nhạc "${payload?.dissTrackTitle || 'Checkmate'}" (${payload?.dissGenre || 'Rage'}) vào ${existing.targetName}! Fame đang phóng với tốc độ ×${nextMultiplier}!`
          : action === 'truce'
            ? `🕊️ ${mcName} khép lại drama với ${existing.targetName} bằng tuyên bố cực mượt — lượng người nghe mới vẫn giữ đỉnh!`
            : `🌶️ ${mcName} tiếp tục cà khịa ${existing.targetName} trên MXH: "${roundContent.slice(0, 120)}"`,
    likes: 9_600 + Math.round(fameGain * 0.25),
    reposts: 2_800 + Math.round(fameGain * 0.08),
    likedByMc: false,
    replies: buildBeefThreadsReplies(
      mcName,
      mcHandle,
      existing.targetName,
      existing.targetHandle,
      action,
      payload?.dissTrackTitle,
      payload?.dissGenre,
      stamp.dateLabel,
      now,
    ),
    createdAt: now,
    storyClockMinutes: stamp.clockMinutes,
    storyDateLabel: stamp.dateLabel,
    storyDayKey: stamp.dayKey,
    sourceEventId: beefId,
  };

  const mxhPost: ShowbizPhonePost = {
    id: `sb_beef_esc_${now}`,
    authorId: actor === 'rival' ? `rival_${normalizeCharacterKey(existing.targetName)}` : 'mc',
    authorName: actor === 'rival' ? existing.targetName : mcName,
    authorHandle: actor === 'rival' ? existing.targetHandle : mcHandle,
    authorRole: actor === 'rival' ? existing.targetRole : mc.role || 'Nghệ sĩ',
    authorType: actor === 'rival' ? 'celebrity' : 'artist',
    verified: true,
    isMc: actor === 'mc',
    isDrama: action !== 'truce',
    content: roundContent,
    hashtags: [
      `#${mcName.replace(/[^a-zA-Z0-9]+/g, '').slice(0, 16) || 'Wavy'}`,
      `#${existing.targetName.replace(/[^a-zA-Z0-9]+/g, '').slice(0, 16) || 'Showbiz'}`,
      action === 'diss_track' ? '#DissTrack' : action === 'truce' ? '#Respect' : '#BeefUpdate',
    ],
    likes: 7_500 + Math.round(fameGain * 0.35),
    likedByMc: actor === 'mc',
    shares: 1_500 + Math.round(fameGain * 0.1),
    unreadCommentCount: actor === 'mc' ? 1 : 0,
    comments: [
      {
        id: `sb_be_cm_${now}`,
        authorId: 'fan_be_1',
        authorName: 'Tea Box',
        authorHandle: '@tea_box',
        authorGroup: 'netizen',
        authorBadge: 'Hóng biến',
        likes: 280,
        text: reactionSummary,
        createdAt: now + 1000,
      },
    ],
    createdAt: now,
    storyClockMinutes: stamp.clockMinutes,
    storyDateLabel: stamp.dateLabel,
    storyDayKey: stamp.dayKey,
  };

  const notif: ShowbizPhoneNotificationItem = {
    id: `notif_beef_esc_${now}`,
    kind: 'beef',
    senderName: actor === 'rival' ? existing.targetName : `Beef · ${existing.targetName}`,
    senderHandle: existing.targetHandle,
    preview: reactionSummary,
    targetId: beefId,
    targetTitle: existing.targetName,
    read: false,
    createdAt: now,
    storyDateLabel: stamp.dateLabel,
  };

  const boosted = applyFameAndStreamBoostToPhone(phone, fameGain, streamBoost, nextHeat);
  const nextPhone: ShowbizPhoneState = {
    ...boosted,
    beefs: (phone.beefs || []).map((b) => (b.id === beefId ? updatedBeef : b)),
    posts: [mxhPost, ...(phone.posts || [])].slice(0, 80),
    threadsPosts: [threadsPost, ...(phone.threadsPosts || [])].slice(0, 50),
    phoneNotifications: [notif, ...(phone.phoneNotifications || [])].slice(0, 40),
    stateRevision: (phone.stateRevision || 0) + 1,
  };

  return {
    nextPhone,
    updatedBeef,
    summary: `${reactionSummary} (Độ nóng ${nextHeat}° · Fame ×${nextMultiplier})`,
  };
}

/**
 * Tự động cập nhật nhịp tăng Fame / Streams & diễn biến Beef khi đồng hồ truyện trôi qua (kể cả khi cắt cảnh NPC hoặc sang ngày mới).
 */
export function advanceShowbizBeefsByStoryClock(
  state: ArkState,
  phone: ShowbizPhoneState,
  elapsedMinutes: number,
  dayRolledOver: boolean,
): {
  nextPhone: ShowbizPhoneState;
  changed: boolean;
  totalPassiveFame: number;
  totalPassiveStreams: number;
} {
  const beefs = phone.beefs || [];
  const activeBeefs = beefs.filter(
    (b) => b.status === 'brewing' || b.status === 'escalating' || b.status === 'viral_peak',
  );
  if (activeBeefs.length === 0 || (elapsedMinutes < 30 && !dayRolledOver)) {
    return { nextPhone: phone, changed: false, totalPassiveFame: 0, totalPassiveStreams: 0 };
  }

  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const hours = Math.min(36, Math.max(0.5, elapsedMinutes / 60));
  let totalPassiveFame = 0;
  let totalPassiveStreams = 0;
  let maxHeat = 0;

  const nextBeefs = beefs.map((b) => {
    if (b.status !== 'brewing' && b.status !== 'escalating' && b.status !== 'viral_peak') {
      return b;
    }
    const lastTick = typeof b.lastTickClockMinutes === 'number' ? b.lastTickClockMinutes : stamp.clockMinutes - elapsedMinutes;
    const deltaMins = Math.max(0, stamp.clockMinutes - lastTick);
    if (deltaMins < 30 && !dayRolledOver) return b;

    const scale = Math.min(2.4, Math.max(1, Math.log10(Math.max(150_000, b.targetFollowers || 2_000_000)) - 4.3));
    const heatFactor = Math.max(0.35, b.heatLevel / 70);
    const addFame = Math.round(2_400 * hours * heatFactor * scale);
    const addStreams = Math.round(14_500 * hours * heatFactor * scale);
    totalPassiveFame += addFame;
    totalPassiveStreams += addStreams;

    // Gentle natural cooling across days so players keep engaging, never abruptly dies
    const cool = dayRolledOver ? 6 : Math.min(4, Math.floor(hours / 4));
    const nextHeat = Math.max(18, b.heatLevel - cool);
    maxHeat = Math.max(maxHeat, nextHeat);
    const nextStatus: ShowbizBeefStatus =
      nextHeat >= 75 ? 'viral_peak' : nextHeat >= 45 ? 'escalating' : 'brewing';

    return {
      ...b,
      heatLevel: nextHeat,
      status: nextStatus,
      fameVelocityMultiplier: computeBeefVelocityMultiplier(nextHeat, nextStatus),
      totalFameGained: b.totalFameGained + addFame,
      totalStreamBoost: b.totalStreamBoost + addStreams,
      lastTickClockMinutes: stamp.clockMinutes,
      lastUpdatedAt: Date.now(),
    };
  });

  if (totalPassiveFame <= 0 && totalPassiveStreams <= 0) {
    return { nextPhone: phone, changed: false, totalPassiveFame: 0, totalPassiveStreams: 0 };
  }

  const boosted = applyFameAndStreamBoostToPhone(
    phone,
    totalPassiveFame,
    totalPassiveStreams,
    maxHeat,
  );
  return {
    nextPhone: {
      ...boosted,
      beefs: nextBeefs,
    },
    changed: true,
    totalPassiveFame,
    totalPassiveStreams,
  };
}

export function buildBeefStoryBridgePrompt(
  beef: ShowbizBeefItem,
  mcName: string,
): string {
  const latest = beef.rounds[0];
  const sentimentLabel =
    beef.publicSentiment === 'mc_favored'
      ? `Dư luận đang nghiêng mạnh về phía ${mcName}`
      : beef.publicSentiment === 'backlash_risk'
        ? `Dư luận đang tranh cãi gay gắt & truyền thông tạo áp lực hình ảnh lên ${mcName}`
        : `Cộng đồng mạng đang chia hai phe tranh luận dữ dội`;

  return `[Điện thoại Showbiz — Diễn biến BEEF & Tăng tốc Fame]\nĐối thủ: ${beef.targetName} (${beef.targetHandle} · ${beef.targetRole})\n- Lý do: ${beef.reason}\n- Độ nóng dư luận: ${beef.heatLevel}/100 · Hệ số tăng tốc Fame & Streams: ×${beef.fameVelocityMultiplier} (Tổng đã kéo +${formatCompactMediaCount(beef.totalFameGained)} fame & +${formatCompactMediaCount(beef.totalStreamBoost)} lượt nghe)\n- Áp lực hình ảnh / PR: ${beef.imagePressure}/100 · ${sentimentLabel}${beef.dissTrackTitle ? `\n- Diss Track nổi bật: "${beef.dissTrackTitle}"${beef.dissGenre ? ` (${beef.dissGenre})` : ''}` : ''}${latest ? `\n- Diễn biến mới nhất (${latest.actorName}): "${latest.content}"` : ''}\nHãy phản ánh tự nhiên sức nóng của vụ beef này vào diễn biến truyện (phản ứng fan/đồng nghiệp, đối thủ, báo chí, áp lực PR hoặc cú hích doanh số/BXH cho ${mcName}).`;
}
