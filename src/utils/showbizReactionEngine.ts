import type {
  ArkState,
  ShowbizMusicComment,
  ShowbizMusicRelease,
  ShowbizPhoneState,
  ShowbizReactionCreatorStyle,
  ShowbizYoutubeReactionVideo,
} from '../types/ark';
import { normalizeCharacterKey } from './characterUtils';
import { formatCompactCountDot } from './currencyFormat';
import { resolveMusicGenreProfile } from './showbizMusicGenres';
import { getShowbizMcProfile } from './showbizPhone';
import {
  getMusicReleaseProjectLabel,
  isMultiTrackProjectRelease,
} from './showbizRegionEngine';
import { getStoryClockStamp } from './storyClock';

interface ReactionChannelTemplate {
  channelName: string;
  channelHandle: string;
  creatorStyle: ShowbizReactionCreatorStyle;
  subscribersLabel: string;
  accentGradient: string;
  preferredGenres: string[];
  vibeTag: string;
}

const REACTION_CHANNELS: ReadonlyArray<ReactionChannelTemplate> = [
  {
    channelName: 'Kai Cenat Live Clips',
    channelHandle: '@kaicenatlive',
    creatorStyle: 'streamer',
    subscribersLabel: '12.8M sub',
    accentGradient: 'linear-gradient(135deg, #7c2d12 0%, #c2410c 52%, #1e1b4b 100%)',
    preferredGenres: ['rage', 'trap', 'west coast', 'hip-hop', 'drill', 'jersey'],
    vibeTag: 'Phản ứng bùng nổ trên livestream',
  },
  {
    channelName: 'ImDontai / FNG Reactions',
    channelHandle: '@imdontai',
    creatorStyle: 'hiphop_head',
    subscribersLabel: '3.6M sub',
    accentGradient: 'linear-gradient(135deg, #312e81 0%, #6d28d9 52%, #0f172a 100%)',
    preferredGenres: ['hip-hop', 'trap', 'cloudrap', 'rage', 'r&b', 'drill'],
    vibeTag: 'Soi bar, flow & chuyển beat từng giây',
  },
  {
    channelName: 'Shawn Cee Breakdown',
    channelHandle: '@shawncee',
    creatorStyle: 'producer_react',
    subscribersLabel: '1.9M sub',
    accentGradient: 'linear-gradient(135deg, #064e3b 0%, #0f766e 52%, #0f172a 100%)',
    preferredGenres: ['cloudrap', 'alternative', 'r&b', 'hip-hop', 'pop', 'hyperpop'],
    vibeTag: 'Mổ xẻ sample, cấu trúc mix & arrangement',
  },
  {
    channelName: 'Hannah Vocal Lab',
    channelHandle: '@hannahvocallab',
    creatorStyle: 'vocal_coach',
    subscribersLabel: '1.4M sub',
    accentGradient: 'linear-gradient(135deg, #831843 0%, #be185d 52%, #1e293b 100%)',
    preferredGenres: ['ballad', 'pop', 'r&b', 'k-pop', 'city pop', 'indie'],
    vibeTag: 'Phân tích kỹ thuật thanh nhạc, belt & cảm xúc',
  },
  {
    channelName: 'ReacttotheK · Classical & Pop',
    channelHandle: '@reacttothek',
    creatorStyle: 'kpop_reactor',
    subscribersLabel: '920K sub',
    accentGradient: 'linear-gradient(135deg, #1e3a8a 0%, #0284c7 52%, #0f172a 100%)',
    preferredGenres: ['k-pop', 'city pop', 'pop', 'j-pop', 'rock', 'afrobeats'],
    vibeTag: 'Góc nhìn nhạc lý, hòa thanh & sân khấu',
  },
  {
    channelName: 'PlaqueBoyMax Music Stream',
    channelHandle: '@plaqueboymax',
    creatorStyle: 'streamer',
    subscribersLabel: '2.4M sub',
    accentGradient: 'linear-gradient(135deg, #581c87 0%, #9333ea 52%, #090d1a 100%)',
    preferredGenres: ['rage', 'trap', 'cloudrap', 'jersey', 'hyperpop', 'west coast'],
    vibeTag: 'Chấm điểm beat & flow trực tiếp cùng 40K viewer',
  },
  {
    channelName: 'Turning The Tables · Asia & Global',
    channelHandle: '@turningtables',
    creatorStyle: 'producer_react',
    subscribersLabel: '1.1M sub',
    accentGradient: 'linear-gradient(135deg, #14532d 0%, #15803d 52%, #0f172a 100%)',
    preferredGenres: ['ballad', 'indie', 'rock', 'city pop', 'pop', 'r&b'],
    vibeTag: 'Cảm thụ sâu trọn vẹn album & storytelling',
  },
];

function quickHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function pickChannelForGenre(genre: string, seed: number): ReactionChannelTemplate {
  const low = (genre || '').toLowerCase();
  const matched = REACTION_CHANNELS.filter((ch) =>
    ch.preferredGenres.some((g) => low.includes(g)),
  );
  const pool = matched.length > 0 ? matched : REACTION_CHANNELS;
  return pool[seed % pool.length];
}

function buildGenreReactionScript(
  genre: string,
  trackTitle: string,
  artistName: string,
  channel: ReactionChannelTemplate,
  isMultiTrack: boolean,
  projectLabel: string,
): {
  title: string;
  emotionHighlights: string[];
  breakdown: {
    beat: string;
    flowOrVocal: string;
    stageOrVisual: string;
    verdict: string;
  };
  streamerQuote: string;
  scoreOutOf10: number;
} {
  const gp = resolveMusicGenreProfile(genre);
  const gLow = `${gp.id} ${genre}`.toLowerCase();
  const h = quickHash(`${channel.channelHandle}|${trackTitle}|${artistName}|${genre}`);

  if (/rage|trap|drill|jersey/.test(gLow)) {
    const score = Number((8.6 + (h % 13) * 0.1).toFixed(1));
    return {
      title: `${channel.channelName} REACT ${artistName} - "${trackTitle}"${isMultiTrack ? ` (${projectLabel} FULL LISTEN)` : ''} | BEAT NỔ SẬP PHÒNG STREAM!! 🔥`,
      emotionHighlights: [
        '0:42 — Bật khỏi ghế ngay cú drop 808 đầu tiên, chat spam "W" kín màn hình',
        '1:38 — Phải bấm pause tua lại đoạn chuyển nhịp bass & ad-lib quá khét',
        '2:54 — Gọi thẳng đây là bài mở moshpit uy tín nhất tuần này',
      ],
      breakdown: {
        beat: `Bass 808 méo dày, synth ${gp.label} đẩy năng lượng cực căng ngay từ 16 khuông nhạc đầu — nghe qua tai nghe phòng thu là rung bàn.`,
        flowOrVocal: `${artistName} giữ pocket sắc lẹm, nhả chữ có lực và biết ngắt nghỉ đúng lúc trước cú chuyển beat.`,
        stageOrVisual: `Năng lượng quá hợp diễn festival/arena; chỉ cần ánh sáng strobe đánh theo nhịp snare là cả khán đài vỡ trận.`,
        verdict: `${gp.label} đúng chất hiện đại, độ replay cao — xứng đáng vào playlist chạy show.`,
      },
      streamerQuote: `"Khoan khoan dừng lại! Tua lại 15 giây cho chat nghe lại cú switch beat của ${artistName} trong '${trackTitle}' đi, quả này quá điên rồi anh em ơi!!"`,
      scoreOutOf10: Math.min(9.9, score),
    };
  }

  if (/ballad|r&b|rnb|indie|alt|city\s*pop/.test(gLow)) {
    const score = Number((8.5 + (h % 14) * 0.1).toFixed(1));
    return {
      title: `Lần đầu nghe ${artistName} - "${trackTitle}" (${gp.label}) | Nổi da gà ở đoạn điệp khúc cuối... 🎧`,
      emotionHighlights: [
        '0:55 — Im lặng hẳn khi vào verse 1, chỉ nhắm mắt gật gù theo hòa âm',
        '2:14 — Nổi da gà đoạn cao trào bridge, phải tháo tai nghe ra thở dài vì quá thấm',
        '3:22 — Đọc kỹ lại phần lyric và chấm điểm cao phần kiểm soát sắc thái giọng',
      ],
      breakdown: {
        beat: `Không gian hòa âm ${gp.label} sạch, nhiều khoảng thở cho nhạc cụ nền và không bị nén quá tay — nghe lúc đêm muộn cực cuốn.`,
        flowOrVocal: `Cách ${artistName} xử lý luyến láy, chuyển giọng giả thanh và nhấn nhá câu chữ mang cảm xúc rất thật, không bị phô kỹ thuật.`,
        stageOrVisual: `Tông màu hình ảnh & mood tổng thể đồng nhất; cực kỳ hợp bản live acoustic hoặc phòng thu ánh đèn ấm.`,
        verdict: `Một sản phẩm giàu chiều sâu cảm xúc, càng nghe kỹ phần lyric và hòa thanh càng thấy sự chỉn chu.`,
      },
      streamerQuote: `"Mọi người đừng chat vội... nghe đoạn bridge của '${trackTitle}' đi. Cách ${artistName} buông câu cuối thật sự làm cả phòng stream lặng đi luôn."`,
      scoreOutOf10: Math.min(9.9, score),
    };
  }

  if (/cloudrap|hyperpop/.test(gLow)) {
    const score = Number((8.4 + (h % 14) * 0.1).toFixed(1));
    return {
      title: `Producer Reacts: ${artistName} - "${trackTitle}" (${gp.label}) | Mix âm thanh ảo ma thật sự! ☁️`,
      emotionHighlights: [
        '0:36 — Bất ngờ với lớp reverb & texture synth phủ rộng hai bên tai',
        '1:49 — Tua lại đoạn chuyển hòa âm giữa verse và hook để nghe kỹ layer vocal',
        '2:40 — Khen phần sound design có bản sắc riêng, không giống công thức đại trà',
      ],
      breakdown: {
        beat: `Soundscape ${gp.label} mơ màng nhưng phần trống vẫn gõ rất chắc, tạo tương phản dễ gây nghiện khi nghe bằng tai nghe.`,
        flowOrVocal: `Giọng ${artistName} hòa quyện vào lớp pad nền, biến vocal thành một lớp nhạc cụ thứ hai cực mượt.`,
        stageOrVisual: `Thẩm mỹ thị giác mang màu sắc futuristic/đêm khuya, rất dễ thành trend edit clip trên TikTok & Reels.`,
        verdict: `Lối làm nhạc táo bạo và giàu cá tính, dễ tạo cộng đồng nghe trung thành riêng.`,
      },
      streamerQuote: `"Ai mix bản '${trackTitle}' cho ${artistName} vậy? Lớp synth ${gp.label} này trôi mượt như nước luôn, nghe một lần là dính!"`,
      scoreOutOf10: Math.min(9.8, score),
    };
  }

  if (/k-?pop|j-?pop|pop|afrobeats|rock/.test(gLow)) {
    const score = Number((8.5 + (h % 13) * 0.1).toFixed(1));
    return {
      title: `REACTION ${artistName} - "${trackTitle}"${isMultiTrack ? ` (${projectLabel})` : ''} | Điệp khúc bắt tai + Visual/Stage cháy khét! ✨`,
      emotionHighlights: [
        '0:48 — Bị cuốn ngay đoạn pre-chorus đẩy nhịp chuẩn chỉnh',
        '1:55 — Đứng bật dậy vỗ tay khi vào đoạn dance break / high-note cuối bài',
        '3:05 — Check ngay BXH Billboard Ngày & Trending vì biết chắc bài này sẽ leo hạng',
      ],
      breakdown: {
        beat: `Phối khí ${gp.label} sắc nét, cấu trúc hook bắt tai chỉ sau 1 lần nghe nhưng vẫn giữ được độ tinh tế ở phần outro.`,
        flowOrVocal: `Sắc thái biểu đạt linh hoạt, giữ năng lượng đều từ đầu đến cuối và có điểm nhấn rõ ở điệp khúc.`,
        stageOrVisual: `Khung hình, thần thái và nhịp dựng có độ hoàn thiện cao, cực kỳ dễ lan tỏa sang fancam và sân khấu live.`,
        verdict: `Hội tụ đủ yếu tố vừa ăn BXH vừa chiều tai người nghe khó tính.`,
      },
      streamerQuote: `"Ủa sao bài này nghe một lần đã kẹt trong đầu rồi?! ${artistName} nâng tầm thật sự ở đoạn điệp khúc của '${trackTitle}'!"`,
      scoreOutOf10: Math.min(9.9, score),
    };
  }

  // Default West Coast / Hip-Hop / Mixed
  const score = Number((8.6 + (h % 13) * 0.1).toFixed(1));
  return {
    title: `${channel.channelName} REACT ${artistName} - "${trackTitle}" | Flow mượt + Beat ${gp.label} quá chiến! 🎙️`,
    emotionHighlights: [
      '0:32 — Gật đầu không ngừng ngay khi nhịp groove đầu tiên nổi lên',
      '1:44 — Bấm pause đọc lại punchline cực gắt và gào lên với khung chat',
      '2:58 — Cho thẳng vào top những bản nhạc đáng nghe nhất tuần này',
    ],
    breakdown: {
      beat: `Groove ${gp.label} có độ nảy đặc trưng, bassline gọn và lớp nhạc cụ nền cực sạch giúp giọng nghệ sĩ nổi bật.`,
      flowOrVocal: `${artistName} làm chủ nhịp phách rất tự tin, giữ thái độ cực chill mà punchline vẫn rơi đúng chỗ.`,
      stageOrVisual: `Chất lượng sản xuất chuyên nghiệp, hợp cả nghe trên xe lẫn biểu diễn live với ban nhạc.`,
      verdict: `Đậm chất riêng, không chạy theo lối mòn và đủ sức kéo thêm lượng fan quốc tế mới.`,
    },
    streamerQuote: `"Nghe cái nhịp groove của '${trackTitle}' đi anh em!! ${artistName} giữ phong độ này thì BXH tuần này khó ai đụng nổi."`,
    scoreOutOf10: Math.min(9.9, score),
  };
}

function buildReactionViewerComments(
  channel: ReactionChannelTemplate,
  trackTitle: string,
  artistName: string,
  genre: string,
  storyDateLabel: string,
  seed: number,
  now: number,
): ShowbizMusicComment[] {
  const gp = resolveMusicGenreProfile(genre);
  const templates: Array<{
    authorName: string;
    authorHandle: string;
    tone: ShowbizMusicComment['tone'];
    badgeLabel: string;
    text: string;
  }> = [
    {
      authorName: 'Minh Khôi Beatbox',
      authorHandle: '@minhkhoi_bb',
      tone: 'fan',
      badgeLabel: 'Viewer kỳ cựu',
      text: `Đoạn ${channel.channelName} bấm pause ở phút 1:40 tui cũng y hệt luôn 😂 cú chuyển beat ${gp.label} trong "${trackTitle}" nghe đã tai thật sự!`,
    },
    {
      authorName: 'Chris_LA808',
      authorHandle: '@chris_la808',
      tone: 'critic',
      badgeLabel: 'Audio Nerd',
      text: `Công nhận ${artistName} chọn mix bản này thông minh, nghe trên loa kiểm âm không bị chói mà bass vẫn đấm cực sâu.`,
    },
    {
      authorName: 'Sora Listening',
      authorHandle: '@sora_vibes',
      tone: 'stan',
      badgeLabel: 'Fan nhạc',
      text: `Nhờ xem clip reaction của ${channel.channelName} mà chạy thẳng qua Spotify lưu "${trackTitle}" vào playlist luôn!!`,
    },
    {
      authorName: 'Duy Anh Replay',
      authorHandle: '@duyanh_rp',
      tone: 'netizen',
      badgeLabel: 'CĐM',
      text: `Lúc đầu tưởng chỉ hype trên mạng, ai dè nghe trọn reaction mới thấy flow với cấu trúc bài của ${artistName} chín muồi thật.`,
    },
    {
      authorName: 'K-Wave Observer',
      authorHandle: '@kwave_obs',
      tone: 'netizen',
      badgeLabel: 'Khán giả',
      text: `Biểu cảm thật của streamer lúc nghe đoạn điệp khúc không diễn nổi luôn á, nhạc hay tự khắc kéo view reaction lên vèo vèo.`,
    },
    {
      authorName: 'NoFilterCritic',
      authorHandle: '@nofilter_99',
      tone: 'hater',
      badgeLabel: 'Khó tính',
      text: `Bài ổn, đoạn đầu rất cuốn nhưng tôi vẫn chấm 8/10 thôi, chờ xem live sân khấu của ${artistName} có giữ được lực như bản phòng thu không.`,
    },
  ];

  return templates.map((t, idx) => ({
    id: `yt_rx_cm_${seed}_${idx}_${now}`,
    authorName: t.authorName,
    authorHandle: t.authorHandle,
    tone: t.tone,
    badgeLabel: t.badgeLabel,
    text: t.text,
    likes: Math.max(14, 340 - idx * 42 + ((seed + idx * 19) % 75)),
    createdAt: now - (templates.length - idx) * 90_000,
    storyTimeLabel: storyDateLabel,
  }));
}

export function createReactionVideoForTarget(
  state: ArkState,
  target: {
    trackTitle: string;
    artistName: string;
    genre: string;
    releaseId?: string;
    releaseType?: ShowbizMusicRelease['releaseType'];
    isMcTarget?: boolean;
    isMultiTrack?: boolean;
    forcedChannelName?: string;
    syncedFromStoryTurnId?: string;
    baseViewsBoost?: number;
  },
  seedOffset = 0,
): ShowbizYoutubeReactionVideo {
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const now = Date.now();
  const h = quickHash(
    `${target.trackTitle}|${target.artistName}|${target.genre}|${stamp.dayKey}|${seedOffset}`,
  );
  const channel = target.forcedChannelName
    ? {
        ...(REACTION_CHANNELS.find(
          (c) =>
            normalizeCharacterKey(c.channelName) ===
            normalizeCharacterKey(target.forcedChannelName || ''),
        ) || pickChannelForGenre(target.genre, h)),
        channelName: target.forcedChannelName,
        channelHandle: `@${normalizeCharacterKey(target.forcedChannelName).replace(/\s+/g, '') || 'streamer'}`,
      }
    : pickChannelForGenre(target.genre, h + seedOffset);

  const projLabel = getMusicReleaseProjectLabel(target.releaseType);
  const script = buildGenreReactionScript(
    target.genre,
    target.trackTitle,
    target.artistName,
    channel,
    Boolean(target.isMultiTrack),
    projLabel,
  );
  const baseViews =
    (target.baseViewsBoost || 0) +
    (channel.creatorStyle === 'streamer' ? 280_000 : 120_000) +
    (h % 490_000);
  const likesCount = Math.round(baseViews * (0.068 + (h % 25) * 0.001));
  const mins = target.isMultiTrack ? 18 + (h % 14) : 8 + (h % 8);
  const secs = String(10 + (h % 49)).padStart(2, '0');

  return {
    id: `yt_rx_${h}_${seedOffset}_${now.toString(36).slice(-4)}`,
    channelName: channel.channelName,
    channelHandle: channel.channelHandle,
    creatorStyle: channel.creatorStyle,
    subscribersLabel: channel.subscribersLabel,
    title: script.title,
    targetTrackTitle: target.trackTitle,
    targetArtistName: target.artistName,
    ...(target.releaseId ? { targetReleaseId: target.releaseId } : {}),
    ...(target.releaseType ? { targetReleaseType: target.releaseType } : {}),
    ...(target.isMcTarget ? { isMcTarget: true } : {}),
    genre: target.genre || 'Pop / Hip-Hop',
    durationLabel: `${mins}:${secs}`,
    viewsCount: baseViews,
    likesCount,
    likedByMc: false,
    accentGradient: channel.accentGradient,
    emotionHighlights: script.emotionHighlights,
    breakdown: script.breakdown,
    streamerQuote: script.streamerQuote,
    scoreOutOf10: script.scoreOutOf10,
    comments: buildReactionViewerComments(
      channel,
      target.trackTitle,
      target.artistName,
      target.genre,
      stamp.dateLabel,
      h,
      now,
    ),
    storyDateLabel: stamp.dateLabel,
    storyDayKey: stamp.dayKey,
    storyClockMinutes: stamp.clockMinutes,
    createdAt: now - seedOffset * 180_000,
    ...(target.syncedFromStoryTurnId
      ? { syncedFromStoryTurnId: target.syncedFromStoryTurnId }
      : {}),
  };
}

const GLOBAL_REACTION_TARGETS: ReadonlyArray<{
  trackTitle: string;
  artistName: string;
  genre: string;
}> = [
  { trackTitle: 'Not Like Us (Live)', artistName: 'Kendrick Lamar', genre: 'West Coast Hip-Hop' },
  { trackTitle: 'Rockstar', artistName: 'LISA', genre: 'K-Pop / Hip-Hop' },
  { trackTitle: 'Die With A Smile', artistName: 'Lady Gaga & Bruno Mars', genre: 'Ballad / Pop' },
  { trackTitle: 'FE!N (Festival Cut)', artistName: 'Travis Scott & Playboi Carti', genre: 'Rage / Trap' },
  { trackTitle: 'Supernova', artistName: 'aespa', genre: 'K-Pop / Hyperpop' },
  { trackTitle: 'IDOL (Tokyo Dome Live)', artistName: 'YOASOBI', genre: 'J-Pop / City Pop' },
  { trackTitle: 'Espresso', artistName: 'Sabrina Carpenter', genre: 'Pop' },
  { trackTitle: 'Birds of a Feather', artistName: 'Billie Eilish', genre: 'Alternative / Indie' },
  { trackTitle: 'APT.', artistName: 'ROSÉ & Bruno Mars', genre: 'Pop / Rock' },
  { trackTitle: 'Magic Man (Live Stage)', artistName: 'Jackson Wang', genre: 'Pop / R&B' },
];

/**
 * Quét các lượt truyện gần nhất xem có tình tiết streamer / YouTuber react nhạc không
 * để tự động tạo video Reaction khớp đúng diễn biến trong truyện.
 */
function detectStoryStreamerReactionCues(
  state: ArkState,
  phone: ShowbizPhoneState,
  existing: ShowbizYoutubeReactionVideo[],
): ShowbizYoutubeReactionVideo[] {
  const recentTurns = (state.turns || []).slice(-6);
  if (recentTurns.length === 0) return [];
  const mc = getShowbizMcProfile(state);
  const existingTurnIds = new Set(
    existing.map((v) => v.syncedFromStoryTurnId).filter(Boolean),
  );
  const reactionCueRe =
    /(?:streamer|youtuber|react(?:ion|ing)?|phản\s*ứng\s*(?:nhạc|mv|ca\s*khúc)|livestream\s*nghe\s*nhạc|kai\s*cenat|imdontai|ishowspeed|shawn\s*cee|plaqueboymax)/i;
  const streamerNames = [
    'Kai Cenat',
    'IShowSpeed',
    'ImDontai',
    'PlaqueBoyMax',
    'Shawn Cee',
    'Adin Ross',
    'xQc',
    'Độ Mixi',
    'ViruSs',
  ];

  const spawned: ShowbizYoutubeReactionVideo[] = [];
  for (let i = recentTurns.length - 1; i >= 0; i -= 1) {
    const turn = recentTurns[i];
    const turnId = turn.id || `turn_${i}`;
    if (existingTurnIds.has(turnId)) continue;
    const blob = `${turn.user || ''}\n${turn.assistant || ''}`;
    if (!reactionCueRe.test(blob)) continue;

    const matchedStreamer = streamerNames.find((sn) =>
      blob.toLowerCase().includes(sn.toLowerCase()),
    );
    const matchedRel = (phone.musicReleases || []).find((r) =>
      blob.toLowerCase().includes(r.title.toLowerCase()),
    );
    const fallbackRel = phone.musicReleases?.[0];
    const chosenRel = matchedRel || fallbackRel;

    const targetTrackTitle = chosenRel?.title || 'Single Mới Nhất';
    const targetArtistName = chosenRel?.artistName || mc.name;
    const genre = chosenRel?.genre || 'Hip-Hop / Pop';

    spawned.push(
      createReactionVideoForTarget(
        state,
        {
          trackTitle: targetTrackTitle,
          artistName: targetArtistName,
          genre,
          releaseId: chosenRel?.id,
          releaseType: chosenRel?.releaseType,
          isMcTarget: Boolean(chosenRel),
          isMultiTrack: chosenRel ? isMultiTrackProjectRelease(chosenRel) : false,
          forcedChannelName: matchedStreamer
            ? `${matchedStreamer} Reactions`
            : undefined,
          syncedFromStoryTurnId: turnId,
          baseViewsBoost: 240_000,
        },
        spawned.length + 1,
      ),
    );
    if (spawned.length >= 2) break;
  }
  return spawned;
}

/**
 * Đảm bảo mục YouTube Reaction luôn có danh sách phong phú (nhạc của Main + nhạc top BXH đa thị trường + đồng bộ từ truyện).
 */
export function ensureAndRefreshYoutubeReactions(
  state: ArkState,
  phone: ShowbizPhoneState,
  options?: { forceRefresh?: boolean },
): {
  videos: ShowbizYoutubeReactionVideo[];
  addedCount: number;
  changed: boolean;
} {
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const existing = phone.youtubeReactionVideos || [];
  const needsInit = existing.length < 4;
  const dayAdvanced =
    Boolean(phone.lastYoutubeReactionsDayKey) &&
    phone.lastYoutubeReactionsDayKey !== stamp.dayKey;

  const storyCued = detectStoryStreamerReactionCues(state, phone, existing);

  if (!options?.forceRefresh && !needsInit && !dayAdvanced && storyCued.length === 0) {
    return { videos: existing, addedCount: 0, changed: false };
  }

  const mc = getShowbizMcProfile(state);
  const seedBase = quickHash(
    `${stamp.dayKey}|${(state.turns || []).length}|${existing.length}|${options?.forceRefresh ? Date.now() : 0}`,
  );
  const existingSigs = new Set(
    existing.map(
      (v) =>
        `${normalizeCharacterKey(v.channelName)}::${normalizeCharacterKey(v.targetTrackTitle)}`,
    ),
  );

  const added: ShowbizYoutubeReactionVideo[] = [...storyCued];
  const pushIfNew = (vid: ShowbizYoutubeReactionVideo) => {
    const sig = `${normalizeCharacterKey(vid.channelName)}::${normalizeCharacterKey(vid.targetTrackTitle)}`;
    if (existingSigs.has(sig)) return false;
    existingSigs.add(sig);
    added.push(vid);
    return true;
  };

  // 1. Reaction cho nhạc của Main (ưu tiên tối đa 2 bài gần nhất khi chưa có hoặc khi refresh)
  const mcReleases = (phone.musicReleases || []).slice(0, 3);
  for (let i = 0; i < mcReleases.length; i += 1) {
    const rel = mcReleases[i];
    const vid = createReactionVideoForTarget(
      state,
      {
        trackTitle: rel.title,
        artistName: rel.artistName || mc.name,
        genre: rel.genre || 'Hip-Hop / Pop',
        releaseId: rel.id,
        releaseType: rel.releaseType,
        isMcTarget: true,
        isMultiTrack: isMultiTrackProjectRelease(rel),
        baseViewsBoost: Math.min(450_000, Math.round((rel.viewsCount || 0) * 0.15)),
      },
      seedBase + i * 3,
    );
    pushIfNew(vid);
    if (added.length >= (needsInit ? 2 : 1)) break;
  }

  // 2. Reaction cho các ca khúc nổi bật từ BXH Billboard / Billboard Ngày / Toàn cầu đa thị trường
  const chartPool: Array<{ trackTitle: string; artistName: string; genre: string }> = [];
  const dailyBoard = phone.economy?.billboardDaily || phone.economy?.billboard || [];
  for (const entry of dailyBoard.slice(0, 12)) {
    if (!entry.title || !entry.artist) continue;
    chartPool.push({
      trackTitle: entry.title,
      artistName: entry.artist,
      genre: 'Pop / Hip-Hop',
    });
  }
  const combinedPool = [...GLOBAL_REACTION_TARGETS, ...chartPool];
  const targetNewCount = needsInit ? 6 : options?.forceRefresh ? 2 : 1;

  for (let i = 0; i < combinedPool.length && added.length < targetNewCount; i += 1) {
    const pick = combinedPool[(seedBase + i * 5) % combinedPool.length];
    const vid = createReactionVideoForTarget(
      state,
      {
        trackTitle: pick.trackTitle,
        artistName: pick.artistName,
        genre: pick.genre,
      },
      seedBase + i * 7,
    );
    pushIfNew(vid);
  }

  // Tăng nhẹ lượt xem của video cũ mỗi lần làm mới chu kỳ
  const agedExisting = existing.map((v, idx) =>
    options?.forceRefresh || dayAdvanced
      ? {
          ...v,
          viewsCount: v.viewsCount + 12_000 + ((seedBase + idx * 911) % 38_000),
          likesCount: v.likesCount + 850 + ((seedBase + idx * 173) % 2_600),
        }
      : v,
  );

  const merged = [...added, ...agedExisting].slice(0, 28);
  return {
    videos: merged,
    addedCount: added.length,
    changed: added.length > 0 || Boolean(options?.forceRefresh) || dayAdvanced,
  };
}

export function refreshReactionCommentsPreservingMc(
  state: ArkState,
  video: ShowbizYoutubeReactionVideo,
  reloadNonce: number,
): {
  nextVideo: ShowbizYoutubeReactionVideo;
  preservedMcCount: number;
  addedCount: number;
} {
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const now = Date.now();
  const keptMc = (video.comments || []).filter((c) => c.isMc);
  const h = quickHash(`${video.id}|rl:${reloadNonce}|${stamp.dayKey}`);
  const freshPool: Array<{
    authorName: string;
    authorHandle: string;
    tone: ShowbizMusicComment['tone'];
    badgeLabel: string;
    text: string;
  }> = [
    {
      authorName: 'NightOwl Streams',
      authorHandle: '@nightowl_yt',
      tone: 'fan',
      badgeLabel: 'Fan cứng',
      text: `Quay lại xem clip reaction "${video.targetTrackTitle}" lần thứ 3 rồi, khúc ${video.channelName} trầm trồ vẫn thấy cuốn y như lúc đầu 🔥`,
    },
    {
      authorName: 'BeatLab Notes',
      authorHandle: '@beatlab_notes',
      tone: 'critic',
      badgeLabel: 'Producer',
      text: `Phân tích phần phối khí ${video.genre} trong video này quá chuẩn, đặc biệt là cách tách lớp vocal của ${video.targetArtistName}.`,
    },
    {
      authorName: 'Global Music Feed',
      authorHandle: '@globalmusic_fd',
      tone: 'netizen',
      badgeLabel: 'CĐM',
      text: `Clip reaction này đang kéo thêm cả đống người nghe quốc tế tìm nghe "${video.targetTrackTitle}" luôn á!`,
    },
    {
      authorName: 'Khang Replay',
      authorHandle: '@khang_rp',
      tone: 'stan',
      badgeLabel: 'Viewer',
      text: `Chấm ${video.scoreOutOf10}/10 là quá hợp lý, đoạn cuối nghe nổi hết cả da gà 🎧`,
    },
    {
      authorName: 'SkepticEar',
      authorHandle: '@skepticear',
      tone: 'hater',
      badgeLabel: 'Khó tính',
      text: `Streamer hơi hype quá tay khúc đầu, nhưng công nhận ${video.targetArtistName} làm đoạn hook rất ổn.`,
    },
  ];

  const freshComments: ShowbizMusicComment[] = freshPool.map((item, idx) => ({
    id: `yt_rx_rl_${video.id}_${reloadNonce}_${idx}_${now}`,
    authorName: item.authorName,
    authorHandle: item.authorHandle,
    tone: item.tone,
    badgeLabel: item.badgeLabel,
    text: item.text,
    likes: 28 + ((h + idx * 53) % 190),
    createdAt: now - (freshPool.length - idx) * 60_000,
    storyTimeLabel: stamp.dateLabel,
  }));

  return {
    nextVideo: {
      ...video,
      viewsCount: video.viewsCount + 9_500 + (h % 26_000),
      likesCount: video.likesCount + 620 + (h % 1_800),
      comments: [...keptMc, ...freshComments].slice(0, 30),
    },
    preservedMcCount: keptMc.length,
    addedCount: freshComments.length,
  };
}

export function buildYoutubeReactionStoryBridgePrompt(
  video: ShowbizYoutubeReactionVideo,
  mcName: string,
): string {
  const topComments = (video.comments || [])
    .slice(0, 3)
    .map((c) => `  - ${c.authorName}: "${c.text}"`)
    .join('\n');
  return `[Video Reaction YouTube — ${video.channelName} (${video.subscribersLabel}) · ${video.storyDateLabel}]
- Tiêu đề video: "${video.title}"
- Sản phẩm được react: "${video.targetTrackTitle}" — ${video.targetArtistName} (Thể loại: ${video.genre})
- Lượt xem hiện tại: ${formatCompactCountDot(video.viewsCount)} view · ${formatCompactCountDot(video.likesCount)} thích · Chấm điểm: ${video.scoreOutOf10}/10
- Câu cảm thán nổi bật của streamer: ${video.streamerQuote}
- Phân tích chuyên môn:
  • Beat/Phối khí: ${video.breakdown.beat}
  • Flow/Vocal: ${video.breakdown.flowOrVocal}
  • Sân khấu/Visual: ${video.breakdown.stageOrVisual}
  • Kết luận: ${video.breakdown.verdict}
- Bình luận nổi bật từ khán giả:
${topComments}
Hãy lồng ghép video reaction này (phản ứng chân thực của streamer, sóng bình luận khán giả và tác động tới độ phủ sóng của ${video.isMcTarget ? mcName : video.targetArtistName}) vào mạch truyện hiện tại một cách tự nhiên.`;
}
