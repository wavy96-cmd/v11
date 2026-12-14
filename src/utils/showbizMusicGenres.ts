export type ShowbizMusicGenreGroup =
  | 'hiphop'
  | 'melodic'
  | 'pop_global'
  | 'alt_club';

export interface ShowbizMusicGenreProfile {
  id: string;
  label: string;
  shortLabel: string;
  group: ShowbizMusicGenreGroup;
  bpmRange: string;
  vibeSummary: string;
  productionCues: string;
  chartFlavor: string;
  /** Hệ số tự nhiên cho độ viral MXH / club / streaming */
  viralAffinity: number;
  /** Hệ số tự nhiên cho độ bám bảng xếp hạng bền bỉ */
  chartStayAffinity: number;
  matchKeywords: string[];
  audienceReactions: string[];
}

export const SHOWBIZ_MUSIC_GENRES: ReadonlyArray<ShowbizMusicGenreProfile> = [
  {
    id: 'west_coast',
    label: 'West Coast Hip-Hop',
    shortLabel: 'West Coast',
    group: 'hiphop',
    bpmRange: '92–102 BPM',
    vibeSummary: 'G-funk bassline mượt, synth cao vút kiểu Los Angeles hoàng hôn, nhịp bounce tự tin và đậm chất đường phố California.',
    productionCues: 'bassline dày kiểu LA, clap gãy gọn, synth lead cổ điển pha drum hiện đại',
    chartFlavor: 'Rất mạnh trên sóng radio US, Billboard Rap & playlist lái xe đêm',
    viralAffinity: 1.12,
    chartStayAffinity: 1.18,
    matchKeywords: ['west coast', 'g-funk', 'westcoast', 'cali', 'la hip-hop'],
    audienceReactions: [
      'Cái bassline West Coast này mở lên lái xe dọc Sunset Blvd là hết nước chấm luôn!!',
      'Flow nhả chữ tự tin quá, nghe ra ngay khí chất LA hiện đại mà vẫn giữ độ groove cực cuốn.',
      'Đoạn clap + synth vào điệp khúc nghe đúng chuẩn anthem radio Bờ Tây!',
    ],
  },
  {
    id: 'ballad',
    label: 'Ballad',
    shortLabel: 'Ballad',
    group: 'melodic',
    bpmRange: '64–78 BPM',
    vibeSummary: 'Piano sâu lắng kết hợp dàn dây (strings) dạt dào, tôn giọng hát nội lực, giàu tự sự và chạm thẳng cảm xúc người nghe.',
    productionCues: 'piano mộc, dàn dây cao trào ở bridge, không gian vocal rộng và sắc nét',
    chartFlavor: 'Bám trụ bền bỉ trên Spotify, Apple Music, Melon & dễ thành bản hit quốc dân nghe đêm khuya',
    viralAffinity: 1.06,
    chartStayAffinity: 1.26,
    matchKeywords: ['ballad', 'piano ballad', 'pop ballad', 'r&b ballad', 'acoustic ballad'],
    audienceReactions: [
      'Trời ơi đoạn bridge dàn dây dâng lên kết hợp vocal nghe nổi hết da gà, đúng kiểu Ballad chữa lành nửa đêm 😭',
      'Lâu lắm rồi mới nghe một bản Ballad giàu tự sự mà không bị sến thế này, replay 10 lần vẫn thấy nhói lòng.',
      'Giọng xử lý nốt trầm lẫn đoạn cao trào quá tinh tế, bài này chắc chắn bám Top chart rất lâu!',
    ],
  },
  {
    id: 'rage',
    label: 'Rage',
    shortLabel: 'Rage',
    group: 'hiphop',
    bpmRange: '138–156 BPM',
    vibeSummary: 'Synth cháy máy siêu méo (distorted hyper-synths), 808 nổ tung sàn diễn và năng lượng moshpit bùng nổ như lễ hội Rolling Loud.',
    productionCues: 'lead synth dày rực lửa, 808 overdrive đập ngực, ad-lib cuồng nhiệt',
    chartFlavor: 'Bùng nổ cực nhanh trên TikTok, Threads, concert live & bảng xếp hạng Streaming trẻ',
    viralAffinity: 1.28,
    chartStayAffinity: 1.04,
    matchKeywords: ['rage', 'opium', 'moshpit', 'rage rap', 'rage trap'],
    audienceReactions: [
      'CON BEAT RAGE NÀY ĐÁNH RUNG CẢ TAI NGHE!! Mang lên sân khấu festival là vỡ moshpit luôn quá 🔥🔥',
      'Tiếng synth méo cháy máy + 808 đập căng đét, nghe 10 giây đầu đã muốn bật loa hết cỡ!',
      'Đổi sang màu Rage bất ngờ thật sự nhưng hợp không tưởng, hội fan hip-hop quốc tế đang share rần rần!',
    ],
  },
  {
    id: 'trap',
    label: 'Trap',
    shortLabel: 'Trap',
    group: 'hiphop',
    bpmRange: '130–148 BPM',
    vibeSummary: '808 trầm sâu, hi-hat chạy tốc độ cao (rapid hi-hat rolls), không khí sang chảnh pha chút sắc lạnh đầy áp đảo.',
    productionCues: '808 sub nặng, hi-hat triplet sắc bén, snare dứt khoát và hook bắt tai',
    chartFlavor: 'Cỗ máy cày stream trên Spotify RapCaviar, Apple Music & club đêm',
    viralAffinity: 1.2,
    chartStayAffinity: 1.15,
    matchKeywords: ['trap', 'dark trap', 'melodic trap', 'atlanta trap', 'hip-hop / trap'],
    audienceReactions: [
      'Nhịp hi-hat với con 808 Trap này đánh cực kỳ sạch, nghe đúng đẳng cấp playlist RapCaviar!',
      'Đoạn drop vào verse 2 chuyển flow gắt thật sự, nghe cực kỳ quyền lực và cuốn.',
      'Bản Trap này mà chạy club cuối tuần thì chắc chắn kéo stream tăng dựng đứng!',
    ],
  },
  {
    id: 'cloudrap',
    label: 'Cloudrap',
    shortLabel: 'Cloudrap',
    group: 'hiphop',
    bpmRange: '115–132 BPM',
    vibeSummary: 'Âm thanh lơ lửng mơ màng, reverb sâu thẳm, pad huyền ảo phủ lên nhịp rap thả lỏng đầy chất điện ảnh về đêm.',
    productionCues: 'pad ambient mơ ảo, vocal reverb loang rộng, drum nhẹ lửng lơ đầy chất thơ',
    chartFlavor: 'Tạo tệp fan trung thành cực cao trên SoundCloud, Spotify Indie/Night Drive & giới phê bình âm nhạc',
    viralAffinity: 1.14,
    chartStayAffinity: 1.2,
    matchKeywords: ['cloudrap', 'cloud rap', 'ethereal rap', 'ambient rap', 'dream rap'],
    audienceReactions: [
      'Chất Cloudrap lơ lửng này đeo tai nghe lúc 2 giờ sáng đúng kiểu bay lên mây luôn ☁️✨',
      'Phần reverb và lớp pad ambient làm không gian bài hát nghe điện ảnh dã man, cực kỳ có gu!',
      'Không ngờ lại làm Cloudrap mượt đến mức này — giới mê nhạc underground lẫn mainstream đều phải khen.',
    ],
  },
  {
    id: 'pop',
    label: 'Pop',
    shortLabel: 'Pop',
    group: 'pop_global',
    bpmRange: '108–124 BPM',
    vibeSummary: 'Giai điệu bắt tai ngay từ 5 giây đầu, cấu trúc điệp khúc bùng sáng và sức lan tỏa đại chúng toàn cầu.',
    productionCues: 'hook dễ nhớ, hòa âm sáng bóng, sản xuất chuẩn Top 40 radio toàn cầu',
    chartFlavor: 'Phủ sóng tối đa Billboard Hot 100, Spotify Today’s Top Hits & đại chúng mọi độ tuổi',
    viralAffinity: 1.18,
    chartStayAffinity: 1.22,
    matchKeywords: ['pop', 'synth-pop', 'dance pop', 'electro pop', 'modern pop'],
    audienceReactions: [
      'Điệp khúc Pop sáng rực và bắt tai ngay từ lần nghe đầu tiên, đúng chuẩn bài hát thống trị radio!',
      'Sản xuất quá sạch sẽ, từng lớp bè nghe bóng bẩy như sản phẩm đề cử Grammy luôn.',
      'Hook này sớm muộn gì cũng phủ kín khắp mọi trung tâm thương mại lẫn playlist Top Hits!',
    ],
  },
  {
    id: 'rnb',
    label: 'R&B',
    shortLabel: 'R&B',
    group: 'melodic',
    bpmRange: '78–98 BPM',
    vibeSummary: 'Mượt mà, quyến rũ, giàu cảm giác đêm muộn với những đoạn luyến láy tinh tế và nhịp trống ấm áp.',
    productionCues: 'hợp âm 7th/9th mềm mịn, bass ấm, falsetto và vocal layering dày cảm xúc',
    chartFlavor: 'Rất được yêu thích trên Apple Music, Spotify Late Night Vibes & tệp nghe nhạc có gu',
    viralAffinity: 1.1,
    chartStayAffinity: 1.24,
    matchKeywords: ['r&b', 'rnb', 'contemporary r&b', 'alt r&b', 'trapsoul', 'neo-soul'],
    audienceReactions: [
      'Chất R&B mượt như nhung, mấy đoạn luyến láy falsetto nghe tan chảy thật sự 🔥',
      'Vibe đêm muộn quá sang, nghe mà tưởng đang ngồi trên tầng thượng nhìn đèn thành phố luôn.',
      'Hòa âm R&B cực kỳ tinh tế, càng nghe lại càng thấy nhiều lớp âm thanh đắt giá.',
    ],
  },
  {
    id: 'drill',
    label: 'Drill',
    shortLabel: 'Drill',
    group: 'hiphop',
    bpmRange: '140–145 BPM',
    vibeSummary: '808 trượt nốt (sliding 808s) sắc lạnh kiểu London/NY, nhịp snare lệch pha căng thẳng và lời rap trực diện đầy gai góc.',
    productionCues: 'sliding 808 đậm đặc, snare nhịp 3 sắc bén, sample tối màu căng thẳng',
    chartFlavor: 'Cực bén cho các màn đáp trả, diss track, UK/US viral clip & đường đua Hip-Hop',
    viralAffinity: 1.24,
    chartStayAffinity: 1.06,
    matchKeywords: ['drill', 'uk drill', 'ny drill', 'sexy drill', 'sample drill'],
    audienceReactions: [
      'Cú trượt 808 Drill khét lẹt!! Nghe câu mở đầu thôi đã thấy áp lực căng đét rồi 🔥',
      'Nhịp Drill đánh gãy gọn quá, flow vào nhịp sắc như dao cạo, nghe cuốn không dứt ra được!',
      'Mang chất Drill này lên edit video với TikTok thì view tăng điên đảo luôn.',
    ],
  },
  {
    id: 'jersey_club',
    label: 'Jersey Club',
    shortLabel: 'Jersey Club',
    group: 'alt_club',
    bpmRange: '134–142 BPM',
    vibeSummary: 'Nhịp kick 5 nhịp đặc trưng siêu nhún nhảy, vocal chop dồn dập mang năng lượng tiệc tùng và viral vũ đạo chóng mặt.',
    productionCues: 'kick pattern Jersey rộn ràng, vocal chops cắt sắc, nhịp chuyển bùng nổ',
    chartFlavor: 'Vũ khí tối thượng trên TikTok, Reels & Viral 50 nhờ độ bắt nhịp siêu nhanh',
    viralAffinity: 1.32,
    chartStayAffinity: 1.02,
    matchKeywords: ['jersey', 'jersey club', 'club', 'baltimore club'],
    audienceReactions: [
      'Nhịp kick Jersey Club vang lên là chân tự nhún theo luôn!! Chuẩn bị ngập trend nhảy trên TikTok rồi 💃🔥',
      'Đoạn vocal chop cắt cực kỳ thông minh, năng lượng tươi và cuốn điên đảo!',
      'Bài này đảm bảo thành nhạc nền triệu video chỉ trong 48 tiếng tới!',
    ],
  },
  {
    id: 'afrobeats',
    label: 'Afrobeats',
    shortLabel: 'Afrobeats',
    group: 'pop_global',
    bpmRange: '100–114 BPM',
    vibeSummary: 'Tiết tấu log-drum & bộ gõ châu Phi rộn ràng, phóng khoáng, ngập nắng mùa hè và dễ dàng kết nối khán giả toàn cầu.',
    productionCues: 'log drum nảy, bộ gõ shaker mềm mại, guitar clean hòa cùng vocal thư thái',
    chartFlavor: 'Bùng nổ trên BXH Global, châu Âu, lễ hội mùa hè & playlist chill toàn cầu',
    viralAffinity: 1.18,
    chartStayAffinity: 1.2,
    matchKeywords: ['afrobeats', 'afropop', 'amapiano', 'afro'],
    audienceReactions: [
      'Giai điệu Afrobeats phóng khoáng quá, nghe phát thấy không khí mùa hè lễ hội ùa về ngay lập tức ☀️',
      'Tiếng log drum kết hợp vocal cực kỳ nảy và dễ chịu, bài này mở ở bãi biển hay rooftop đều đỉnh!',
      'Độ phủ quốc tế của màu Afrobeats này chắc chắn kéo thêm lượng lớn fan châu Âu & Global.',
    ],
  },
  {
    id: 'alternative_indie',
    label: 'Alternative / Indie',
    shortLabel: 'Alt / Indie',
    group: 'alt_club',
    bpmRange: '95–125 BPM',
    vibeSummary: 'Tự do, đậm cá tính nghệ sĩ, pha trộn guitar mộc/dreamy cùng âm sắc analog đầy chất thơ và chiều sâu nghệ thuật.',
    productionCues: 'guitar điện reverb ấm, trống sống tự nhiên, bố cục phá cách giàu bản sắc',
    chartFlavor: 'Được giới phê bình (Pitchfork, Rolling Stone) đánh giá cao & tạo tệp fan nghệ thuật trung thành',
    viralAffinity: 1.08,
    chartStayAffinity: 1.22,
    matchKeywords: ['alternative', 'indie', 'dream pop', 'shoegaze', 'lo-fi'],
    audienceReactions: [
      'Chất Alternative/Indie đậm tính nghệ sĩ quá, nghe không hề bị công nghiệp chút nào!',
      'Tiếng guitar analog hòa cùng vocal nghe vừa hoài niệm vừa hiện đại — Pitchfork chắc chắn chấm điểm cao.',
      'Một hướng đi cực kỳ táo bạo và có gu, khẳng định tầm vóc nghệ sĩ thực thụ chứ không chỉ chạy theo trend.',
    ],
  },
  {
    id: 'hyperpop',
    label: 'Hyperpop',
    shortLabel: 'Hyperpop',
    group: 'alt_club',
    bpmRange: '145–165 BPM',
    vibeSummary: 'Tối đa hóa âm thanh (maximalist), synth lấp lánh sắc cạnh, vocal xử lý táo bạo đậm tinh thần tương lai và văn hóa mạng.',
    productionCues: 'synth glitchy chói sáng, bass nén cực mạnh, cấu trúc chuyển đoạn siêu nhanh',
    chartFlavor: 'Càn quét cộng đồng Gen Z, Threads, TikTok edit & các bảng xếp hạng Viral',
    viralAffinity: 1.26,
    chartStayAffinity: 1.0,
    matchKeywords: ['hyperpop', 'glitchpop', 'digicore', 'pc music', 'brat'],
    audienceReactions: [
      'Âm thanh Hyperpop chói sáng và điên rồ quá!! Gen Z trên Threads đang phát cuồng bài này luôn ⚡',
      'Đoạn chuyển beat glitchy không ai đoán trước được, nghe nghiện ngay từ cú drop đầu tiên!',
      'Năng lượng tương lai cực cháy, tạo hiệu ứng bàn tán bùng nổ khắp các cộng đồng yêu nhạc thử nghiệm!',
    ],
  },
  {
    id: 'kpop_citypop',
    label: 'K-Pop / City Pop',
    shortLabel: 'K-Pop / City Pop',
    group: 'pop_global',
    bpmRange: '106–126 BPM',
    vibeSummary: 'Kết hợp cấu trúc bắt tai, vũ đạo sắc nét của K-Pop với hơi thở synth-funk hoài cổ rực rỡ ánh đèn neon Tokyo/Seoul.',
    productionCues: 'bass slap funk, synth brass lấp lánh, pre-chorus đẩy cao trào cực mượt',
    chartFlavor: 'Kéo mạnh thị trường Châu Á (Seoul/Tokyo), fandom đông đảo & độ viral MV cực lớn',
    viralAffinity: 1.24,
    chartStayAffinity: 1.18,
    matchKeywords: ['k-pop', 'kpop', 'city pop', 'citypop', 'j-pop', 'v-pop'],
    audienceReactions: [
      'Màu K-Pop pha City Pop ánh đèn neon này quá sang và bắt tai, fandom Châu Á đang cày stream điên cuồng!!',
      'Tiếng bass funk + synth lấp lánh nghe vừa hoài cổ vừa cực kỳ thời thượng, dễ gây nghiện dã man ✨',
      'Cấu trúc pre-chorus đẩy vào điệp khúc mượt không tì vết, chắc chắn càn quét cả bảng xếp hạng Hàn - Nhật!',
    ],
  },
  {
    id: 'rock_punk',
    label: 'Rock / Punk',
    shortLabel: 'Rock / Punk',
    group: 'alt_club',
    bpmRange: '132–168 BPM',
    vibeSummary: 'Riff guitar điện rền vang, trống live dồn dập và thái độ nổi loạn chân thật khiến sân khấu bùng cháy.',
    productionCues: 'guitar distortion sống động, trống acoustic dồn lực, vocal gằn cảm xúc',
    chartFlavor: 'Bùng nổ trên sân khấu live/tour diễn, kéo mạnh độ uy tín nghệ sĩ & cộng đồng Rock/Alt',
    viralAffinity: 1.12,
    chartStayAffinity: 1.16,
    matchKeywords: ['rock', 'punk', 'pop punk', 'alt rock', 'grunge', 'metal'],
    audienceReactions: [
      'Riff guitar điện bùng nổ nghe sướng tai thật sự!! Bài này mà diễn live cùng ban nhạc thì cháy sân khấu 🎸🔥',
      'Thái độ nổi loạn và chân thật của chất Rock/Punk này làm nổi bật hẳn giữa dàn nhạc thị trường!',
      'Đoạn trống dồn vào điệp khúc cuối quá đã, năng lượng bùng cháy từ đầu tới cuối!',
    ],
  },
];

export const SHOWBIZ_MUSIC_GENRE_LABELS: string[] = SHOWBIZ_MUSIC_GENRES.map(
  (g) => g.label,
);

export function resolveMusicGenreProfile(
  genreInput?: string,
): ShowbizMusicGenreProfile {
  const raw = (genreInput || '').trim();
  const lower = raw.toLowerCase();
  if (lower) {
    // 1. Exact id/label/shortLabel match first
    const exact = SHOWBIZ_MUSIC_GENRES.find(
      (g) =>
        g.label.toLowerCase() === lower ||
        g.shortLabel.toLowerCase() === lower ||
        g.id === lower,
    );
    if (exact) return exact;

    // 2. Sub-genre / keyword match (prioritize specific sub-genres like Rage, Cloudrap, Drill, Jersey Club, Ballad, Trap)
    const prioritizedOrder = [
      'cloudrap',
      'rage',
      'jersey_club',
      'drill',
      'hyperpop',
      'afrobeats',
      'ballad',
      'trap',
      'west_coast',
      'kpop_citypop',
      'rock_punk',
      'alternative_indie',
      'rnb',
      'pop',
    ];
    for (const id of prioritizedOrder) {
      const profile = SHOWBIZ_MUSIC_GENRES.find((g) => g.id === id);
      if (!profile) continue;
      if (profile.matchKeywords.some((kw) => lower.includes(kw))) {
        return profile;
      }
    }

    // 3. Custom user genre: return synthesized custom profile preserving user's exact label
    return {
      id: 'custom',
      label: raw,
      shortLabel: raw.slice(0, 18),
      group: 'alt_club',
      bpmRange: '95–135 BPM',
      vibeSummary: `Màu âm nhạc ${raw} mang dấu ấn pha trộn riêng biệt, giàu bản sắc cá nhân và tạo cảm giác mới lạ cho người nghe.`,
      productionCues: `phối khí mang đậm chất ${raw} với không gian âm thanh sắc nét`,
      chartFlavor: `Gây tò mò mạnh trên các cộng đồng yêu nhạc và playlist khám phá nhờ sắc thái ${raw} độc đáo`,
      viralAffinity: 1.12,
      chartStayAffinity: 1.12,
      matchKeywords: [lower],
      audienceReactions: [
        `Màu ${raw} này lạ tai và cực kỳ cuốn, nghe một lần là nhớ ngay bản sắc riêng!`,
        `Phần phối khí theo hướng ${raw} xử lý tinh tế quá, chứng tỏ tư duy âm nhạc ngày càng trưởng thành.`,
        `Khán giả đang bàn tán rất sôi nổi về hướng thử nghiệm ${raw} lần này!`,
      ],
    };
  }

  return SHOWBIZ_MUSIC_GENRES[0];
}

export function pickGenreAudienceReaction(
  genreInput: string | undefined,
  seed: number,
): string {
  const profile = resolveMusicGenreProfile(genreInput);
  const idx = Math.abs(seed) % profile.audienceReactions.length;
  return profile.audienceReactions[idx];
}

export function formatGenreContextCue(genreInput?: string): string {
  const profile = resolveMusicGenreProfile(genreInput);
  return `${profile.label} (${profile.bpmRange}) — ${profile.vibeSummary} [${profile.chartFlavor}]`;
}
