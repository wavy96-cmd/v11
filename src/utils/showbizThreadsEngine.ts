import type {
  ArkState,
  ShowbizPhoneState,
  ShowbizRapidLikeEvent,
  ShowbizThreadsMarketTag,
  ShowbizThreadsPost,
  ShowbizThreadsReply,
  ShowbizThreadsReplyTone,
} from '../types/ark';
import { normalizeCharacterKey } from './characterUtils';
import { getShowbizMcProfile } from './showbizPhone';
import { getStoryClockStamp } from './storyClock';

const SHORT_FAN_TAGS: ReadonlyArray<{ tag: string; tone: ShowbizThreadsReplyTone }> = [
  { tag: '@cam_spot', tone: 'spotter' },
  { tag: '@hint_hq', tone: 'rumor' },
  { tag: '@pop_radar', tone: 'defend' },
  { tag: '@tea_box', tone: 'rumor' },
  { tag: '@stan_vibe', tone: 'ship' },
  { tag: '@cap_live', tone: 'spotter' },
  { tag: '@k_radar', tone: 'rumor' },
  { tag: '@lurk_99', tone: 'tease' },
  { tag: '@pop_clip', tone: 'ship' },
  { tag: '@real_ck', tone: 'skeptic' },
  { tag: '@buzz_01', tone: 'tease' },
  { tag: '@fancam_k', tone: 'spotter' },
  { tag: '@ship_rm', tone: 'ship' },
  { tag: '@no_cap7', tone: 'skeptic' },
  { tag: '@dm_leak', tone: 'rumor' },
  { tag: '@tokyo_beat', tone: 'defend' },
  { tag: '@cpop_tea', tone: 'rumor' },
  { tag: '@la_papz', tone: 'spotter' },
  { tag: '@chart_nerd', tone: 'skeptic' },
  { tag: '@euro_front', tone: 'tease' },
];

interface GlobalThreadsScenario {
  idKey: string;
  marketTag: ShowbizThreadsMarketTag;
  authorTag: string;
  authorBadge: string;
  targetName: string;
  targetHandle: string;
  triggerKind: ShowbizThreadsPost['triggerKind'];
  content: string;
  photoHint?: string;
  baseLikes: number;
  baseReposts: number;
  replies: Array<{
    tag: string;
    tone: ShowbizThreadsReplyTone;
    text: string;
    likes: number;
  }>;
}

function quickHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Ghi nhận 1 lượt thả tim lên bài viết hoặc trang cá nhân của idol/siêu sao.
 * Khi người chơi thả tim liên tục (>= 2 lần trong cửa sổ ngắn), sự kiện được lưu bền vững
 * trong `phone.rapidLikeEvents` để tự bùng nổ thành các bài bàn tán trên Threads khi reload
 * hoặc khi thời gian trong truyện trôi qua vài giờ / vài ngày.
 */
export function recordRapidLikeSignal(
  state: ArkState,
  phone: ShowbizPhoneState,
  payload: {
    targetName: string;
    targetHandle?: string;
    targetRole?: string;
    postId?: string;
  },
): {
  nextPhone: ShowbizPhoneState;
  burstCount: number;
  triggeredBurst: boolean;
} {
  const cleanName = payload.targetName.trim();
  if (!cleanName) {
    return { nextPhone: phone, burstCount: 0, triggeredBurst: false };
  }
  const mc = getShowbizMcProfile(state);
  const targetKey = normalizeCharacterKey(cleanName);
  const mcKey = normalizeCharacterKey(mc.name);
  if (!targetKey || targetKey === mcKey) {
    return { nextPhone: phone, burstCount: 0, triggeredBurst: false };
  }

  const now = Date.now();
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const existing = [...(phone.rapidLikeEvents || [])];

  const activeIdx = existing.findIndex(
    (ev) =>
      !ev.processedToThreads &&
      normalizeCharacterKey(ev.targetName) === targetKey &&
      (now - ev.lastAt <= 5 * 60_000 || ev.storyDayKey === stamp.dayKey),
  );

  let burstCount = 1;
  if (activeIdx >= 0) {
    const cur = existing[activeIdx];
    burstCount = cur.count + 1;
    existing[activeIdx] = {
      ...cur,
      count: burstCount,
      lastAt: now,
      ...(payload.postId ? { postId: payload.postId } : {}),
      ...(payload.targetHandle ? { targetHandle: payload.targetHandle } : {}),
      ...(payload.targetRole ? { targetRole: payload.targetRole } : {}),
      storyClockMinutes: stamp.clockMinutes,
      storyDateLabel: stamp.dateLabel,
      storyDayKey: stamp.dayKey,
    };
  } else {
    existing.unshift({
      id: `rlike_${targetKey.replace(/\s+/g, '_')}_${now}`,
      targetName: cleanName,
      ...(payload.targetHandle ? { targetHandle: payload.targetHandle } : {}),
      ...(payload.targetRole ? { targetRole: payload.targetRole } : {}),
      ...(payload.postId ? { postId: payload.postId } : {}),
      count: 1,
      firstAt: now,
      lastAt: now,
      storyClockMinutes: stamp.clockMinutes,
      storyDateLabel: stamp.dateLabel,
      storyDayKey: stamp.dayKey,
      processedToThreads: false,
    });
  }

  return {
    nextPhone: {
      ...phone,
      rapidLikeEvents: existing.slice(0, 30),
    },
    burstCount,
    triggeredBurst: burstCount >= 2,
  };
}

function buildClusterReplies(
  mcName: string,
  mcHandle: string,
  targetName: string,
  targetHandle: string,
  count: number,
  seedKey: string,
  variantIndex: number,
  storyDateLabel: string,
  now: number,
): ShowbizThreadsReply[] {
  const h = quickHash(`${seedKey}_${variantIndex}`);
  const scripts: Array<{ tone: ShowbizThreadsReplyTone; text: string }> =
    variantIndex === 0
      ? [
          {
            tone: 'spotter',
            text: `Tôi vừa chụp màn hình kịp luôn nè!! ${mcHandle} thả tim ${count} phát liên tiếp cho ${targetName} trong chưa đầy 1 phút 😭`,
          },
          {
            tone: 'rumor',
            text: `Khoan nha, người bình thường trượt tay 1 lần thôi chứ bấm liên tục ${count} lần trên tường ${targetHandle} là có vấn đề rồi đó 👀`,
          },
          {
            tone: 'ship',
            text: `Ủa cái visual đôi này mà thành thật là sập Threads luôn á trời, ${mcName} gu đỉnh quá!!`,
          },
          {
            tone: 'tease',
            text: `Chắc ${mcName} lướt đêm tưởng đang dùng acc clone xong quên đổi nick chứ gì haha 😂`,
          },
          {
            tone: 'defend',
            text: `Mấy bà bình tĩnh, biết đâu ${mcName} với ${targetName} sắp collab nhạc hoặc ngồi chung front-row show thời trang thì sao?`,
          },
          {
            tone: 'spotter',
            text: `Check lại timestamp đi mọi người, đúng khung giờ ${mcName} vừa kết thúc lịch trình xong là lên bão tim liền luôn!`,
          },
          {
            tone: 'skeptic',
            text: `Cứ thả tim là lại đồn hẹn hò, dân mạng rảnh ghê, đồng nghiệp ủng hộ bài nhau bình thường mà.`,
          },
          {
            tone: 'rumor',
            text: `Nhưng mà bên ${targetName} tuần trước cũng nghe bảo có nghe nhạc của ${mcName} đó... xâu chuỗi lại thấy khét lẹt nha 🔥`,
          },
          {
            tone: 'tease',
            text: `Quản lý của ${mcName} sáng nay mở máy thấy tab Threads chắc tăng xông luôn quá trời ơi 🤣`,
          },
          {
            tone: 'ship',
            text: `Ai lưu ảnh cap màn hình gửi tôi với, để dành mấy tháng nữa Dispatch khui là tôi có bằng chứng đi trước thời đại!`,
          },
        ]
      : variantIndex === 1
        ? [
            {
              tone: 'rumor',
              text: `Lên hẳn top tìm kiếm bên Threads rồi kìa, từ khóa "${mcName} ${targetName}" đang nhảy view chóng mặt.`,
            },
            {
              tone: 'spotter',
              text: `Zoom kỹ ảnh cap đi mấy ní, rõ ràng là nick tick xanh chính chủ ${mcHandle} luôn không phải ảnh ghép đâu!`,
            },
            {
              tone: 'tease',
              text: `Thả tim kiểu spam tốc độ ánh sáng thế này thì giấu làm sao được mắt cú vọ của hội cú đêm Threads 🦉`,
            },
            {
              tone: 'defend',
              text: `Fan ${targetName} sang đây hóng nè: tụi mình thấy ${mcName} rất tài năng nha, chỉ là hơi bất ngờ vì tương tác công khai quá thôi.`,
            },
            {
              tone: 'ship',
              text: `Một bên âm nhạc cực cháy, một bên visual đỉnh chóp — ai cho phép hai người này thả hint ngang nhiên vậy??`,
            },
            {
              tone: 'skeptic',
              text: `Chắc 100% sắp ra MV hoặc chiến dịch nhãn hàng chung nên cố tình thả mồi trước cho dân tình đoán đó.`,
            },
            {
              tone: 'rumor',
              text: `Bạn tôi làm hậu trường sự kiện bảo hôm trước có thấy ekip hai bên chào hỏi nhau khá thân nha, không đùa đâu!`,
            },
            {
              tone: 'tease',
              text: `Khúc này ${mcName} mà un-like chắc còn bị chụp lại làm meme cả năm, thà để nguyên cho ngầu 😎`,
            },
            {
              tone: 'spotter',
              text: `Bên mấy page tin giải trí bắt đầu tha ảnh cap về đăng lại rồi đó, mai báo chí kiểu gì cũng giật tít.`,
            },
            {
              tone: 'defend',
              text: `Thôi kệ người ta đi mấy bà, nghệ sĩ cũng có quyền bấm tim bài đẹp mà, đừng làm quá kẻo họ ngại nhau.`,
            },
          ]
        : [
            {
              tone: 'tease',
              text: `Hội fan ${mcName} đâu hết rồi, ra nhận người nhà đi kìa, idol các bạn lỡ tay hay cố tình vậy 🤣`,
            },
            {
              tone: 'spotter',
              text: `Đếm sơ sơ có ít nhất 4 bài cap khác nhau chụp đúng giây thông báo tim của ${mcHandle} hiện lên trên bài ${targetHandle}.`,
            },
            {
              tone: 'ship',
              text: `Nói thật nha, tôi thấy vibe hai người này hợp nhau một cách kỳ lạ, đứng chung khung hình chắc phát sáng.`,
            },
            {
              tone: 'rumor',
              text: `Nghe đồn tối nay trên mấy group kín fan quốc tế cũng đang dịch lại vụ thả tim liên hoàn này rồi.`,
            },
            {
              tone: 'skeptic',
              text: `Toàn chuyện bé xé ra to, người ta bấm tim thôi mà tụi này viết nguyên kịch bản phim tình cảm luôn.`,
            },
            {
              tone: 'defend',
              text: `Dù là collab hay thân quen ngoài đời thì cũng ủng hộ ${mcName}, miễn đừng ai công kích ${targetName} là được.`,
            },
            {
              tone: 'tease',
              text: `Đề nghị ${mcName} lên Threads giải thích một câu cho anh em đỡ mất ngủ đêm nay đi ạ!!`,
            },
            {
              tone: 'spotter',
              text: `À mà khoan, bài cũ từ tháng trước của ${targetName} cũng dính tim luôn hay sao á?? Kéo tường sâu dữ vậy trờiii 😱`,
            },
            {
              tone: 'rumor',
              text: `Lướt sâu tường người ta xong bấm tim hàng loạt = dấu hiệu kinh điển của việc đang để ý người ta đó mấy ní.`,
            },
            {
              tone: 'ship',
              text: `Đặt gạch hóng tập tiếp theo, tuần này Threads không lo thiếu trà để uống rồi 🍵`,
            },
          ];

  const replyCount = 9 + (h % 2);
  return scripts.slice(0, replyCount).map((sc, idx) => {
    const tagObj = SHORT_FAN_TAGS[(h + idx * 3 + variantIndex * 5) % SHORT_FAN_TAGS.length];
    return {
      id: `th_rep_${now}_${variantIndex}_${idx}`,
      authorTag: tagObj.tag,
      tone: sc.tone,
      text: sc.text,
      likes: Math.max(8, 260 - idx * 21 + ((h + idx * 17) % 45)),
      createdAt: now - (replyCount - idx) * 45_000,
      storyDateLabel,
    };
  });
}

function spawnThreadsWaveForRapidLike(
  state: ArkState,
  ev: ShowbizRapidLikeEvent,
  clockStamp: ReturnType<typeof getStoryClockStamp>,
): ShowbizThreadsPost[] {
  const mc = getShowbizMcProfile(state);
  const now = Date.now();
  const targetHandle =
    ev.targetHandle ||
    `@${normalizeCharacterKey(ev.targetName).replace(/\s+/g, '') || 'idol'}`;
  const dateLabel = clockStamp.dateLabel || ev.storyDateLabel || 'Hôm nay';
  const count = Math.max(2, ev.count);
  const h = quickHash(`${ev.id}_${dateLabel}`);

  const threadTemplates = [
    {
      authorTag: '@cam_spot',
      authorBadge: 'Chụp màn hình',
      content: `KHOAN ĐÃ MỌI NGƯỜI ƠI!! Vừa chụp kịp màn hình ${mc.name} (${mc.handle}) thả tim liên tiếp ${count} lần trên trang của ${ev.targetName} (${targetHandle}) 😱 Quả này trượt tay hay cố tình thả hint công khai vậy?!`,
      photoHint: `[Ảnh chụp màn hình MXH] Thông báo ${mc.handle} đã thả tim liên tục ${count} lượt vào bài đăng của ${ev.targetName} (${targetHandle}) · Mốc ${dateLabel}`,
      likes: 1_840 + (h % 950),
      reposts: 420 + (h % 240),
    },
    {
      authorTag: '@hint_hq',
      authorBadge: 'Soi hint 24/7',
      content: `Xâu chuỗi vụ ${mc.name} bão tim cho ${ev.targetName} hôm nay: vừa đúng lúc lịch trình đôi bên cùng rộ tin hoạt động mới. Không biết là collab âm nhạc/thời trang hay có chuyện gì đằng sau hậu trường đây 👀🍵`,
      photoHint: `[Ảnh ghép soi chi tiết] So sánh mốc giờ hoạt động của ${mc.handle} & ${targetHandle} trên MXH`,
      likes: 1_320 + (h % 680),
      reposts: 290 + (h % 190),
    },
    {
      authorTag: '@tea_box',
      authorBadge: 'Hóng biến',
      content: `Bên Threads đang nổ tung vì ảnh cap ${mc.name} bấm tim liên hoàn cho ${ev.targetName} luôn rồi 😂 Nửa thì đẩy thuyền nhiệt tình, nửa thì bảo sắp có dự án chung. Có ai thấy bên ${ev.targetName} phản hồi gì chưa?`,
      photoHint: undefined,
      likes: 980 + (h % 540),
      reposts: 185 + (h % 130),
    },
  ];

  return threadTemplates.map((tpl, idx) => ({
    id: `th_post_${ev.id}_${idx}`,
    authorTag: tpl.authorTag,
    authorBadge: tpl.authorBadge,
    targetName: ev.targetName,
    targetHandle,
    triggerKind: 'rapid_like',
    marketTag: 'wavy',
    content: tpl.content,
    ...(tpl.photoHint ? { photoHint: tpl.photoHint } : {}),
    likes: tpl.likes,
    reposts: tpl.reposts,
    likedByMc: false,
    replies: buildClusterReplies(
      mc.name,
      mc.handle,
      ev.targetName,
      targetHandle,
      count,
      ev.id,
      idx,
      dateLabel,
      now - idx * 120_000,
    ),
    createdAt: now - idx * 90_000,
    storyClockMinutes: clockStamp.clockMinutes,
    storyDateLabel: dateLabel,
    storyDayKey: clockStamp.dayKey,
    sourceEventId: ev.id,
  }));
}

function makeScenarioReplies(
  prefix: string,
  offsetMin: number,
  storyDateLabel: string,
  now: number,
  items: GlobalThreadsScenario['replies'],
): ShowbizThreadsReply[] {
  return items.map((it, idx) => ({
    id: `${prefix}_${idx}_${now}`,
    authorTag: it.tag,
    tone: it.tone,
    text: it.text,
    likes: it.likes,
    createdAt: now - (offsetMin + (items.length - idx)) * 55_000,
    storyDateLabel,
  }));
}

function buildGlobalMultiMarketCatalog(
  state: ArkState,
  phone: ShowbizPhoneState,
  dateLabel: string,
): GlobalThreadsScenario[] {
  const billboardTop1 = phone.economy?.billboard?.[0];
  const billboardTop2 = phone.economy?.billboard?.[1];
  const dailyTop1 = phone.economy?.billboardDaily?.[0];
  const regionalTop1 = phone.economy?.melon?.[0];
  const celebRel0 = phone.celebrityRelationships?.[0];
  const celebRel1 = phone.celebrityRelationships?.[1];

  const usStarA = billboardTop1 && !billboardTop1.isStoryArtist ? billboardTop1.artist : 'Kendrick Lamar';
  const usTrackA = billboardTop1 && !billboardTop1.isStoryArtist ? billboardTop1.title : 'Not Like Us';
  const usStarB = billboardTop2 && !billboardTop2.isStoryArtist ? billboardTop2.artist : 'Sabrina Carpenter';
  const usTrackB = billboardTop2 && !billboardTop2.isStoryArtist ? billboardTop2.title : 'Espresso';
  const dailyLeader = dailyTop1 && !dailyTop1.isStoryArtist ? `${dailyTop1.artist} ("${dailyTop1.title}")` : 'The Weeknd ("Timeless")';
  const kpopChartStar = regionalTop1 && !regionalTop1.isStoryArtist ? regionalTop1.artist : 'BLACKPINK Lisa';
  const kpopChartSong = regionalTop1 && !regionalTop1.isStoryArtist ? regionalTop1.title : 'Rockstar';
  const holStarA = celebRel0?.artistName || 'Kylie Jenner';
  const holPartnerA = celebRel0?.partnerName || 'Timothée Chalamet';
  const holStarB = celebRel1?.artistName || 'Zendaya';

  return [
    {
      idKey: 'us_uk_billboard_clash',
      marketTag: 'us_uk',
      authorTag: '@chart_nerd',
      authorBadge: 'US-UK · Billboard',
      targetName: usStarA,
      targetHandle: `@${normalizeCharacterKey(usStarA).replace(/\s+/g, '') || 'usstar'}`,
      triggerKind: 'world_chart',
      content: `Đua Top #1 Billboard hôm nay (${dateLabel}) căng đét luôn 🔥 ${usStarA} với "${usTrackA}" vẫn giữ lợi thế cực sát trước ${usStarB} ("${usTrackB}"), trong khi Billboard Ngày ghi nhận ${dailyLeader} đang tăng tốc đột biến! Fan hai nhà trên X với Threads đang tính từng 100k stream một.`,
      photoHint: `[Ảnh chụp BXH] Biểu đồ so sánh lượt stream ngày giữa ${usStarA} và ${usStarB} · ${dateLabel}`,
      baseLikes: 3_420,
      baseReposts: 740,
      replies: [
        { tag: '@pop_radar', tone: 'spotter', text: `Nhìn chênh lệch Billboard Ngày mới thấy sát cỡ nào, chỉ cần thêm 1 bản remix hay sân khấu live là đảo ngôi liền.`, likes: 312 },
        { tag: '@stan_vibe', tone: 'defend', text: `"${usTrackA}" của ${usStarA} nghe cả tháng nay vẫn chưa ngán, replay value quá khủng nên trụ #1 hoàn toàn xứng đáng.`, likes: 268 },
        { tag: '@tea_box', tone: 'rumor', text: `Nghe đồn bên ${usStarB} chuẩn bị tung bản acoustic + MV hậu trường cuối tuần này để đẩy điểm radio đó 👀`, likes: 215 },
        { tag: '@no_cap7', tone: 'skeptic', text: 'Fan US-UK tuần nào cũng cãi nhau vì radio play với autoplay Spotify, cứ chờ bảng chốt cuối tuần đi.', likes: 184 },
        { tag: '@buzz_01', tone: 'tease', text: 'Mỗi lần hai fandom lớn đụng nhau ở Top 2 là Threads vui như hội, khỏi cần bật TV giải trí 😂', likes: 149 },
        { tag: '@cam_spot', tone: 'spotter', text: 'Để ý thấy lượng nhạc dùng làm sound TikTok của cả hai bài đều đang nhảy vọt ở châu Âu luôn.', likes: 121 },
        { tag: '@lurk_99', tone: 'tease', text: 'Ai mở poll cược xem thứ Hai tuần sau ai giữ #1 đi, tôi đặt kèo biến số từ một cú drop bất ngờ!', likes: 98 },
        { tag: '@real_ck', tone: 'skeptic', text: 'Thật ra cả hai bài đều cực kỳ thành công rồi, cạnh tranh lành mạnh vậy thị trường nhạc năm nay mới sôi động.', likes: 86 },
      ],
    },
    {
      idKey: 'kpop_seoul_paris_hint',
      marketTag: 'kpop',
      authorTag: '@k_radar',
      authorBadge: 'K-Pop · Seoul',
      targetName: kpopChartStar,
      targetHandle: `@${normalizeCharacterKey(kpopChartStar).replace(/\s+/g, '') || 'kpopstar'}`,
      triggerKind: 'story_buzz',
      content: `Dân mạng Hàn & quốc tế đang soi nát ảnh sân bay Incheon sáng nay 👀 ${kpopChartStar} xuất hiện với kính râm bản giới hạn và lịch trình bay gấp sang Paris đúng tuần lễ thời trang — trong khi "${kpopChartSong}" vẫn nằm chễm chệ top đầu streaming châu Á! Liệu có màn collab bí mật với producer Âu-Mỹ nào không?`,
      photoHint: `[Ảnh sân bay Incheon] ${kpopChartStar} di chuyển cùng ekip VIP sáng ${dateLabel}`,
      baseLikes: 4_180,
      baseReposts: 960,
      replies: [
        { tag: '@fancam_k', tone: 'spotter', text: 'Trời ơi outfit sân bay mà cứ như đang đi catwalk luôn á, thần thái ngôi sao toàn cầu có khác ✨', likes: 389 },
        { tag: '@hint_hq', tone: 'rumor', text: 'Khoan nha! Cái phòng thu ở Paris mà quản lý vừa story hôm qua là chỗ các producer hạng A US hay thu âm đó!!', likes: 324 },
        { tag: '@ship_rm', tone: 'ship', text: 'Chờ mãi một cú bắt tay K-Pop x Hip-Hop Âu-Mỹ đúng nghĩa, đợt này mà ra thật thì sập Spotify luôn.', likes: 247 },
        { tag: '@real_ck', tone: 'skeptic', text: 'Tuần lễ thời trang Paris thôi mà mấy bà, lúc nào idol bay sang Pháp fan cũng đoán thu album mới 😅', likes: 192 },
        { tag: '@tea_box', tone: 'rumor', text: 'Bên diễn đàn theqoo đang lên bài hot 1.200 bình luận bàn chuyện fanwar nhẹ giữa hai nhóm fan K-Pop rồi kìa.', likes: 165 },
        { tag: '@pop_clip', tone: 'defend', text: `Kệ fanwar đi, số liệu thực tế của ${kpopChartStar} cả YouTube lẫn Spotify đều top đầu châu Á thì cãi sao lại.`, likes: 141 },
        { tag: '@lurk_99', tone: 'tease', text: 'Các hãng xa xỉ tranh nhau tài trợ đồ sân bay, nhìn chiếc túi trên tay thôi là biết giá bằng cả căn hộ rồi 😭', likes: 118 },
        { tag: '@cam_spot', tone: 'spotter', text: 'Vừa thấy phóng viên quốc tế đứng sẵn ở cổng VIP Charles de Gaulle luôn, sức hút khủng khiếp thật.', likes: 94 },
      ],
    },
    {
      idKey: 'jpop_tokyo_dome_buzz',
      marketTag: 'jpop',
      authorTag: '@tokyo_beat',
      authorBadge: 'J-Pop · Tokyo',
      targetName: 'YOASOBI & Fujii Kaze',
      targetHandle: '@yoasobi_staff',
      triggerKind: 'world_chart',
      content: `Nhạc Nhật năm nay đúng kiểu bước ra toàn cầu không phanh 🇯🇵🔥 Vé dome tour của YOASOBI cháy sạch trong 4 phút, còn Fujii Kaze & Kenshi Yonezu đang liên tục lọt playlist viral tại Mỹ và châu Âu. Cộng đồng nghe nhạc quốc tế trên Threads đang khen nức nở cách làm live band của J-Pop!`,
      photoHint: `[Clip cắt sân khấu Tokyo Dome] Sân khấu ánh sáng full live band cháy vé`,
      baseLikes: 2_690,
      baseReposts: 510,
      replies: [
        { tag: '@pop_radar', tone: 'defend', text: 'Nghe live của Fujii Kaze với YOASOBI mới thấy trình độ chơi nhạc cụ với phối khí bên Nhật đỉnh cỡ nào, nổi da gà thật sự!', likes: 274 },
        { tag: '@chart_nerd', tone: 'spotter', text: 'Đợt này J-Pop tăng mạnh nhất ở mảng nhạc anime + city pop tái sinh, stream quốc tế chiếm gần nửa tổng lượt nghe.', likes: 205 },
        { tag: '@tea_box', tone: 'rumor', text: 'Nghe bảo có lễ hội âm nhạc mùa hè ở California đã chốt slot headliner cho 2 đại diện Nhật Bản rồi đó 👀', likes: 169 },
        { tag: '@stan_vibe', tone: 'ship', text: 'Ado mà kết hợp với một rapper/producer US theo style rock-trap chắc chắn tạo ra quái vật âm nhạc luôn!', likes: 143 },
        { tag: '@lurk_99', tone: 'tease', text: 'Săn vé ở Nhật khó còn hơn trúng số độc đắc, mở tab lên 10 giây đã thấy chữ Sold Out đỏ chót 😭', likes: 122 },
        { tag: '@no_cap7', tone: 'skeptic', text: 'Điểm trừ duy nhất là nhiều hãng đĩa Nhật vẫn khóa bản quyền clip fancam hơi gắt nên khó viral trên Reels bằng K-Pop.', likes: 108 },
        { tag: '@tokyo_beat', tone: 'spotter', text: 'Gần đây các nhóm như XG với YOASOBI thoáng hơn hẳn rồi, đăng cả bản live full 4K lên YouTube luôn.', likes: 89 },
        { tag: '@buzz_01', tone: 'tease', text: 'Tối nào cũng mở playlist J-Pop city pop chạy đêm, nghe xong quên luôn deadline 😂', likes: 71 },
      ],
    },
    {
      idKey: 'cpop_shanghai_global',
      marketTag: 'cpop',
      authorTag: '@cpop_tea',
      authorBadge: 'C-Pop · Hoa Ngữ',
      targetName: 'Jackson Wang & G.E.M.',
      targetHandle: '@jacksonwang852g7',
      triggerKind: 'story_buzz',
      content: `Hot search Weibo tràn thẳng sang Threads tối nay 🇨🇳✨ Sân khấu festival quốc tế của Jackson Wang đang được fan Âu-Mỹ share rần rần vì visual điện ảnh, cùng lúc tin đồn G.E.M. (Đặng Tử Kỳ) và Châu Kiệt Luân chuẩn bị công bố lịch tour sân vận động mới khiến dân tình tranh luận sôi nổi!`,
      photoHint: `[Ảnh sân khấu festival] Jackson Wang diễn mở màn giữa biển đèn laser đỏ`,
      baseLikes: 2_940,
      baseReposts: 615,
      replies: [
        { tag: '@cpop_tea', tone: 'spotter', text: 'Đoạn nhảy dưới mưa nhân tạo của Jackson cắt sang X với Threads đã vượt 4 triệu view chỉ sau 6 tiếng!', likes: 298 },
        { tag: '@defend_01', tone: 'defend', text: 'G.E.M. hát live nội lực khỏi bàn, đi tour sân vận động 50.000 chỗ đêm nào cũng kín khán đài là đủ hiểu đẳng cấp.', likes: 231 },
        { tag: '@hint_hq', tone: 'rumor', text: 'Nghe đồn trong hậu trường lễ hội âm nhạc vừa rồi Jackson còn ngồi trò chuyện cực lâu với một nhà sản xuất Billboard đó nha 👀', likes: 187 },
        { tag: '@real_ck', tone: 'skeptic', text: 'Mỗi lần có sao Hoa ngữ đi diễn quốc tế là fan hai phe lại so kè thành tích vé tour với lượt nghe quốc tế, mệt ghê.', likes: 146 },
        { tag: '@ship_rm', tone: 'ship', text: 'Khí chất ngôi sao của Jackson đứng chung thảm đỏ với dàn sao Hollywood không hề bị lép vế chút nào luôn á.', likes: 129 },
        { tag: '@lurk_99', tone: 'tease', text: 'Sân vận động của Châu Kiệt Luân mà mở bán vé thì chắc cả châu Á ngồi canh F5 cùng lúc 😂', likes: 112 },
        { tag: '@cam_spot', tone: 'spotter', text: 'Để ý các thương hiệu xa xỉ châu Âu năm nay đẩy mạnh đại sứ toàn cầu từ thị trường C-Pop cực nhiều.', likes: 93 },
        { tag: '@buzz_01', tone: 'tease', text: 'Năm nay châu Á từ K-Pop, J-Pop tới C-Pop đổ bộ festival quốc tế đông vui thật sự 🔥', likes: 78 },
      ],
    },
    {
      idKey: 'hollywood_paparazzi_dinner',
      marketTag: 'eu_us',
      authorTag: '@la_papz',
      authorBadge: 'Hollywood · Đời tư',
      targetName: holStarA,
      targetHandle: `@${normalizeCharacterKey(holStarA).replace(/\s+/g, '') || 'hollywood'}`,
      triggerKind: 'story_buzz',
      content: `Paparazzi Beverly Hills tối qua lại có việc làm rồi đây 📸 ${holStarA} bị bắt gặp rời khỏi nhà hàng kín ở West Hollywood chỉ cách ${holPartnerA} đúng 5 phút, trong khi hội bạn thân Hollywood của ${holStarB} cũng có mặt ở khu VIP! Tin đồn tình cảm hay chỉ là tiệc riêng sau thảm đỏ?`,
      photoHint: `[Ảnh paparazzi chụp đêm] Xe SUV đen rời cửa sau nhà hàng sang trọng tại West Hollywood · ${dateLabel}`,
      baseLikes: 3_860,
      baseReposts: 820,
      replies: [
        { tag: '@hint_hq', tone: 'rumor', text: 'Lần nào cũng đi cửa sau cách nhau 5 phút, chiêu kinh điển của mấy cặp đôi Hollywood chưa muốn công khai chính thức 👀', likes: 356 },
        { tag: '@ship_rm', tone: 'ship', text: `Nói thật nha, ${holStarA} với ${holPartnerA} đứng cạnh nhau đúng chuẩn vibe điện ảnh luôn á, tôi đẩy thuyền cặp này!`, likes: 289 },
        { tag: '@real_ck', tone: 'skeptic', text: 'Ở West Hollywood có đúng 3 nhà hàng quen mặt của giới sao, đi ăn cùng tối không có nghĩa là hẹn hò đâu mọi người.', likes: 214 },
        { tag: '@la_papz', tone: 'spotter', text: 'Nhưng mà vệ sĩ của hai bên đứng chung một góc đợi xe cùng lúc đó nha, không phải vô tình chạm mặt đâu!', likes: 182 },
        { tag: '@tea_box', tone: 'rumor', text: 'Bên mục Đời tư & Hẹn hò Sao vừa cập nhật thêm loạt tin mới của giới Hollywood kìa, tối nay lắm trà quá 🍵', likes: 158 },
        { tag: '@lurk_99', tone: 'tease', text: 'Paparazzi ở LA chắc gắn định vị lên mấy chiếc Maybach rồi hay sao mà chỗ nào kín nhất vẫn chụp nét căng 😂', likes: 131 },
        { tag: '@pop_radar', tone: 'defend', text: 'Dù hẹn hò thật thì cũng chúc phúc thôi, hai người đều đang ở đỉnh sự nghiệp mà.', likes: 97 },
        { tag: '@buzz_01', tone: 'tease', text: 'Sáng mai TMZ với Page Six chắc chắn lên bài trang nhất vụ này luôn, lót dép hóng 🍿', likes: 84 },
      ],
    },
    {
      idKey: 'eu_us_fashion_frontrow',
      marketTag: 'eu_us',
      authorTag: '@euro_front',
      authorBadge: 'Âu-Mỹ · Thời trang',
      targetName: 'Rihanna & A$AP Rocky',
      targetHandle: '@badgalriri',
      triggerKind: 'story_buzz',
      content: `Paris & Milan đang nóng rực 🔥 Rihanna cùng A$AP Rocky vừa chiếm trọn ống kính front-row bằng tạo hình streetwear xa xỉ mới, còn Dua Lipa và Billie Eilish thì gây tranh cãi nhẹ giữa hai trường phái tối giản vs phá cách. Theo mọi người ai là "biểu tượng thời trang âm nhạc" số 1 hiện tại?`,
      photoHint: `[Ảnh Getty thảm đỏ] Hàng ghế đầu Paris Fashion Week ngập ánh đèn flash`,
      baseLikes: 2_520,
      baseReposts: 485,
      replies: [
        { tag: '@euro_front', tone: 'spotter', text: 'Khoảnh khắc Rihanna bước xuống xe làm cả dàn nhiếp ảnh quay ống kính cùng lúc đúng là không đối thủ.', likes: 263 },
        { tag: '@stan_vibe', tone: 'defend', text: 'A$AP Rocky phối đồ chưa bao giờ làm dân thời trang thất vọng, từ thảm đỏ tới streetwear đều tạo trend.', likes: 204 },
        { tag: '@pop_clip', tone: 'ship', text: 'Billie Eilish mặc oversized nhìn cực kỳ riêng, không cần gồng theo khuôn mẫu mà vẫn nổi bần bật!', likes: 176 },
        { tag: '@no_cap7', tone: 'skeptic', text: 'Thấy mấy mùa gần đây nhà mốt mời nhiều nghệ sĩ nhạc hơn cả diễn viên vì độ phủ mạng xã hội cao gấp đôi.', likes: 142 },
        { tag: '@tea_box', tone: 'rumor', text: 'Nghe đồn có 2 nhà mốt lớn ở Paris đang chấm thêm gương mặt trẻ từ làn sóng Hip-Hop/Pop toàn cầu cho chiến dịch thu-đông.', likes: 119 },
        { tag: '@lurk_99', tone: 'tease', text: 'Fan thời trang thì khen nghệ thuật, còn mình nhìn bộ áo khoác chỉ thắc mắc giặt ủi kiểu gì thôi 😂', likes: 103 },
        { tag: '@fancam_k', tone: 'spotter', text: 'Đợt này mấy idol K-Pop ngồi chung hàng ghế đầu với sao Âu-Mỹ tạo ra cả rổ ảnh chụp chung gây bão luôn.', likes: 91 },
        { tag: '@buzz_01', tone: 'tease', text: 'Hóng drama ai mặc đụng mẫu nhau đêm nay nhất 🍿', likes: 68 },
      ],
    },
    {
      idKey: 'kpop_newjeans_aespa_fanwar',
      marketTag: 'kpop',
      authorTag: '@tea_box',
      authorBadge: 'K-Pop · Tranh luận',
      targetName: 'aespa & NewJeans',
      targetHandle: '@kpop_charts',
      triggerKind: 'world_chart',
      content: `Fanwar nhẹ sáng nay trên Threads giữa fan K-Pop Gen 4 🔥 Bên thì bảo nhạc điện tử siêu thực kiểu aespa mới là tương lai của sân khấu lớn, bên thì khẳng định chất Y2K dễ nghe kiểu NewJeans mới giữ chân được công chúng trên Spotify toàn cầu. Ai thắng trong mắt người nghe trung lập?`,
      baseLikes: 3_110,
      baseReposts: 690,
      replies: [
        { tag: '@real_ck', tone: 'skeptic', text: 'Người nghe trung lập xin phát biểu: hai màu nhạc khác hẳn nhau, nghe cả hai playlist có tốn tiền đâu mà phải cãi nhau 😂', likes: 342 },
        { tag: '@fancam_k', tone: 'defend', text: 'aespa diễn lễ hội âm nhạc với sân khấu lớn đúng kiểu bùng nổ năng lượng, nghe live cực đã!', likes: 248 },
        { tag: '@pop_radar', tone: 'defend', text: 'Nhạc của NewJeans mở quán cà phê, đi đường hay học bài đều hợp, bảo sao số người nghe hàng tháng cao ngất.', likes: 229 },
        { tag: '@chart_nerd', tone: 'spotter', text: 'Check số liệu Melon với Spotify tuần này thì cả hai bên đều có bài nằm Top 20, chứng tỏ khán giả thích sự đa dạng.', likes: 175 },
        { tag: '@dm_leak', tone: 'rumor', text: 'Nghe bảo cuối tháng có thêm 1 nhóm nam Gen 4 với 1 nghệ sĩ solo nhà lớn comeback cùng tuần nữa, lúc đó mới thật sự đại chiến!', likes: 149 },
        { tag: '@lurk_99', tone: 'tease', text: 'Cứ 3 hôm trên Threads lại có một cuộc tranh luận Gen 4, fan K-Pop chăm chỉ cày KPI hơn cả nhân viên văn phòng 🤣', likes: 124 },
        { tag: '@stan_vibe', tone: 'ship', text: 'Chỉ mong mấy nghệ sĩ ngoài đời vẫn thân nhau, có ảnh chụp chung hậu trường cho hai fandom bớt căng thẳng.', likes: 96 },
        { tag: '@buzz_01', tone: 'tease', text: 'Tôi chọn nghe hết, bài nào hook dính là bỏ vào playlist ngay 🎧', likes: 81 },
      ],
    },
    {
      idKey: 'us_uk_hiphop_beef_rumor',
      marketTag: 'us_uk',
      authorTag: '@dm_leak',
      authorBadge: 'Hip-Hop · Hậu trường',
      targetName: 'Travis Scott & Playboi Carti',
      targetHandle: '@trvisxx',
      triggerKind: 'story_buzz',
      content: `Giới Hip-Hop US đêm qua lại xôn xao vì một đoạn snippet 18 giây rò rỉ từ phòng thu ở Atlanta 🎙️🔥 Fan nghe bass với ad-lib là nghi ngay Travis Scott sắp bắt tay Playboi Carti hoặc một producer trẻ đang lên, nhưng cũng có người soi ra câu lyric nghe như đang đá xoáy đối thủ trên BXH!`,
      photoHint: `[Đoạn âm thanh rò rỉ 0:18] Phòng thu tối đèn với nhịp 808 cực nặng`,
      baseLikes: 2_870,
      baseReposts: 590,
      replies: [
        { tag: '@cam_spot', tone: 'spotter', text: 'Nghe cái tiếng snare với đoạn chuyển beat ở giây thứ 11 là biết ngay tay producer nào mix rồi, cháy khét lẹt!!', likes: 287 },
        { tag: '@hint_hq', tone: 'rumor', text: 'Câu cuối trong snippet rõ ràng đang nhắc tới ai đó vừa tuyên bố mình là vua stream năm nay đó mấy ông 👀', likes: 241 },
        { tag: '@no_cap7', tone: 'skeptic', text: 'Cẩn thận lại là AI fan-made đó anh em, năm nay clip leak giả nhiều hơn cả clip thật.', likes: 196 },
        { tag: '@pop_clip', tone: 'defend', text: 'Không phải AI đâu, một kỹ sư phòng thu ở Atlanta vừa thả emoji lửa dưới bài này xong xóa vội trong 2 phút!!', likes: 174 },
        { tag: '@buzz_01', tone: 'tease', text: 'Nếu tháng này có thêm màn đối đầu Hip-Hop nữa thì anh em nghe nhạc sướng nhất quả đất rồi 🍿🔥', likes: 138 },
        { tag: '@chart_nerd', tone: 'spotter', text: 'Nhạc Rage & Trap đang quay lại mạnh trên Billboard Ngày tuần này, tung bài đúng thời điểm là ăn trọn sóng.', likes: 112 },
        { tag: '@lurk_99', tone: 'tease', text: 'Carti mà nhá hàng thì xác định chờ thêm 6 tháng nữa mới có bản chính thức nhé mấy bro 😂', likes: 99 },
        { tag: '@stan_vibe', tone: 'ship', text: 'Mong có hẳn một bản Cypher quy tụ mấy rapper trẻ tài năng nhất năm nay luôn!', likes: 82 },
      ],
    },
    {
      idKey: 'global_festival_lineup_leak',
      marketTag: 'global',
      authorTag: '@pop_clip',
      authorBadge: 'Quốc tế · Festival',
      targetName: 'Coachella & Global Lineup',
      targetHandle: '@globalfest_news',
      triggerKind: 'story_buzz',
      content: `Tin đồn danh sách nghệ sĩ biểu diễn lễ hội âm nhạc toàn cầu mùa tới vừa rò rỉ một góc poster 🎡🌍 Lần này ban tổ chức gom đủ đại diện từ US-UK, K-Pop, J-Pop, C-Pop tới Latin vào cùng một cuối tuần! Bạn muốn thấy nghệ sĩ nào diễn sân khấu chính nhất?`,
      baseLikes: 2_310,
      baseReposts: 445,
      replies: [
        { tag: '@tokyo_beat', tone: 'defend', text: 'Cho YOASOBI hoặc Ado một khung giờ đêm sân khấu chính đi, khán giả quốc tế nhảy sập bãi cỏ luôn!', likes: 215 },
        { tag: '@k_radar', tone: 'ship', text: 'Muốn thấy đại diện K-Pop với nghệ sĩ Âu-Mỹ diễn chung một bài đặc biệt ngay trên sân khấu chính quá trời ✨', likes: 184 },
        { tag: '@cpop_tea', tone: 'defend', text: 'Jackson Wang năm ngoái khuấy đảo sân khấu quá đỉnh, năm nay quay lại cùng khách mời bất ngờ là chuẩn bài.', likes: 159 },
        { tag: '@chart_nerd', tone: 'spotter', text: 'Mấy nghệ sĩ đang tăng mạnh trên Billboard Ngày với YouTube Trending tháng này chắc chắn nằm trong danh sách săn đón.', likes: 132 },
        { tag: '@real_ck', tone: 'skeptic', text: 'Poster leak trước 3 tháng thường đúng khoảng 60% thôi, nhưng nhìn độ đa dạng thị trường vậy là quá đã.', likes: 109 },
        { tag: '@lurk_99', tone: 'tease', text: 'Chưa biết lineup chính thức sao chứ giá vé máy bay với khách sạn nghe tin đồn đã tăng trước rồi 😭', likes: 94 },
        { tag: '@tea_box', tone: 'rumor', text: 'Nghe bảo tuần sau ban tổ chức sẽ thả vài hint bằng tọa độ thành phố trên Instagram và X.', likes: 77 },
        { tag: '@buzz_01', tone: 'tease', text: 'Đặt gạch xem livestream miễn phí trên YouTube tại nhà, vừa ăn snack vừa bình luận trên Threads 😂', likes: 68 },
      ],
    },
  ];
}

/**
 * Tạo kho 8-9 bài Threads khởi đầu đa dạng toàn cầu (US-UK, K-Pop, J-Pop, C-Pop, Hollywood/Âu-Mỹ):
 * KHÔNG tập trung quá nhiều vào Wavy; mở rộng tự nhiên xoay quanh các ngôi sao & BXH đa quốc gia.
 */
export function buildInitialSeedThreads(
  state: ArkState,
  phone: ShowbizPhoneState,
): ShowbizThreadsPost[] {
  const mc = getShowbizMcProfile(state);
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const now = Date.now();
  const catalog = buildGlobalMultiMarketCatalog(state, phone, stamp.dateLabel);

  const posts: ShowbizThreadsPost[] = catalog.slice(0, 8).map((sc, idx) => ({
    id: `th_seed_${sc.idKey}_${stamp.dayKey}`,
    authorTag: sc.authorTag,
    authorBadge: sc.authorBadge,
    targetName: sc.targetName,
    targetHandle: sc.targetHandle,
    triggerKind: sc.triggerKind,
    marketTag: sc.marketTag,
    content: sc.content,
    ...(sc.photoHint ? { photoHint: sc.photoHint } : {}),
    likes: sc.baseLikes,
    reposts: sc.baseReposts,
    likedByMc: false,
    replies: makeScenarioReplies(`th_s_${sc.idKey}`, (idx + 1) * 14, stamp.dateLabel, now, sc.replies),
    createdAt: now - (idx + 1) * 420_000,
    storyClockMinutes: Math.max(0, stamp.clockMinutes - idx * 18),
    storyDateLabel: stamp.dateLabel,
    storyDayKey: stamp.dayKey,
  }));

  // Chỉ thêm tối đa 1 bài nhẹ có nhắc tới Wavy nếu Wavy đã có sản phẩm phát hành thực sự
  const mcTopRelease = phone.musicReleases?.[0];
  if (mcTopRelease) {
    posts.splice(3, 0, {
      id: `th_seed_wavy_spot_${stamp.dayKey}`,
      authorTag: '@pop_radar',
      authorBadge: 'Nhân tố mới',
      targetName: mc.name,
      targetHandle: mc.handle,
      triggerKind: 'story_buzz',
      marketTag: 'wavy',
      content: `Ngoài dàn siêu sao US-UK & châu Á đang chiếm sóng, góc playlist khám phá trên Threads tuần này cũng nhắc khá nhiều tới "${mcTopRelease.title}" của ${mc.name} (${mc.handle}) 🎧 Có ai nghe thử rồi cho xin đánh giá khách quan với!`,
      likes: 1_190,
      reposts: 215,
      likedByMc: false,
      replies: makeScenarioReplies(`th_s_wavy_spot`, 45, stamp.dateLabel, now, [
        { tag: '@stan_vibe', tone: 'defend', text: `Mới nghe "${mcTopRelease.title}" hôm qua xong lưu thẳng vào playlist chạy xe luôn, vibe cuốn thật sự!`, likes: 162 },
        { tag: '@chart_nerd', tone: 'spotter', text: 'Chỉ số giữ chân người nghe của bài này khá tốt, nếu giữ đà thêm vài ngày nữa có cơ hội leo sâu hơn trên BXH.', likes: 128 },
        { tag: '@real_ck', tone: 'skeptic', text: 'Nhạc ổn nhưng cần thêm sân khấu live hoặc reaction từ streamer lớn để bứt phá khỏi vòng fan cũ.', likes: 94 },
        { tag: '@tea_box', tone: 'rumor', text: 'Nghe bảo vài kênh streamer react nhạc bên YouTube cũng bắt đầu cho bài này vào hàng chờ rồi đó 👀', likes: 83 },
        { tag: '@lurk_99', tone: 'tease', text: 'Giữa rừng bom tấn US-UK với K-Pop mà vẫn len được lên timeline Threads là có tiềm năng đó!', likes: 71 },
        { tag: '@pop_clip', tone: 'ship', text: 'Mong đợt tới có thêm màn kết hợp bất ngờ với nghệ sĩ quốc tế cho bùng nổ hẳn luôn.', likes: 64 },
        { tag: '@no_cap7', tone: 'skeptic', text: 'Đợi xem độ ổn định sang tuần sau ra sao, chứ giai điệu mở đầu đúng là bắt tai.', likes: 52 },
        { tag: '@buzz_01', tone: 'tease', text: 'Đã thêm vào list nghe đêm nay, cảm ơn anh em Threads giới thiệu 🎶', likes: 46 },
      ]),
      createdAt: now - 1_550_000,
      storyClockMinutes: Math.max(0, stamp.clockMinutes - 50),
      storyDateLabel: stamp.dateLabel,
      storyDayKey: stamp.dayKey,
    });
  }

  return posts;
}

/**
 * Sinh thêm 2-3 bài Threads mới từ toàn bộ thế giới Showbiz (BXH đa quốc gia, Billboard Ngày,
 * Đời tư Sao, YouTube Trending, Beef, diễn biến truyện gần đây và siêu sao US-UK/K-Pop/J-Pop/C-Pop/Âu-Mỹ)
 * để nút "Quét Threads mới" & chuyển ngày truyện LUÔN có tin nóng mới mà không phải đợi Wavy thả tim.
 */
function buildWorldScanThreadsBatch(
  state: ArkState,
  phone: ShowbizPhoneState,
  scanNonce: number,
  existingThreads: ShowbizThreadsPost[],
): ShowbizThreadsPost[] {
  const mc = getShowbizMcProfile(state);
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const now = Date.now();
  const h = quickHash(`world_scan|${stamp.dayKey}|${scanNonce}|${state.turns?.length || 0}`);

  const existingContents = new Set(
    existingThreads.map((p) => p.content.trim().slice(0, 52).toLowerCase()),
  );
  const candidates: ShowbizThreadsPost[] = [];

  // 1) Tín hiệu từ diễn biến truyện gần nhất (nếu có)
  const latestTurn = (state.turns || [])[Math.max(0, (state.turns || []).length - 1)];
  const latestProse = `${latestTurn?.user || ''} ${latestTurn?.assistant || ''}`.replace(/\s+/g, ' ').trim();
  const mentionedStars = [
    { name: 'Lisa', market: 'kpop' as ShowbizThreadsMarketTag, handle: '@lalalalisa_m' },
    { name: 'Jennie', market: 'kpop' as ShowbizThreadsMarketTag, handle: '@jennierubyjane' },
    { name: 'Rosé', market: 'kpop' as ShowbizThreadsMarketTag, handle: '@roses_are_rosie' },
    { name: 'BLACKPINK', market: 'kpop' as ShowbizThreadsMarketTag, handle: '@blackpinkofficial' },
    { name: 'Jungkook', market: 'kpop' as ShowbizThreadsMarketTag, handle: '@bts.bighitofficial' },
    { name: 'Kendrick Lamar', market: 'us_uk' as ShowbizThreadsMarketTag, handle: '@kendricklamar' },
    { name: 'Drake', market: 'us_uk' as ShowbizThreadsMarketTag, handle: '@champagnepapi' },
    { name: 'Taylor Swift', market: 'us_uk' as ShowbizThreadsMarketTag, handle: '@taylorswift' },
    { name: 'Billie Eilish', market: 'us_uk' as ShowbizThreadsMarketTag, handle: '@billieeilish' },
    { name: 'The Weeknd', market: 'us_uk' as ShowbizThreadsMarketTag, handle: '@theweeknd' },
    { name: 'Sabrina Carpenter', market: 'us_uk' as ShowbizThreadsMarketTag, handle: '@sabrinacarpenter' },
    { name: 'Kylie Jenner', market: 'eu_us' as ShowbizThreadsMarketTag, handle: '@kyliejenner' },
    { name: 'Zendaya', market: 'eu_us' as ShowbizThreadsMarketTag, handle: '@zendaya' },
    { name: 'YOASOBI', market: 'jpop' as ShowbizThreadsMarketTag, handle: '@yoasobi_staff' },
    { name: 'Jackson Wang', market: 'cpop' as ShowbizThreadsMarketTag, handle: '@jacksonwang852g7' },
  ];
  const matchedStoryStar = latestProse
    ? mentionedStars.find((s) => latestProse.toLowerCase().includes(s.name.toLowerCase()))
    : undefined;

  if (matchedStoryStar) {
    const content = `Cập nhật nóng ${stamp.dateLabel} 🔥 Từ khóa về ${matchedStoryStar.name} (${matchedStoryStar.handle}) vừa leo thẳng top tìm kiếm Threads sau loạt tương tác và diễn biến mới nhất trong giới giải trí! Cộng đồng mạng quốc tế đang bàn tán cực sôi nổi về động thái tiếp theo 👀`;
    if (!existingContents.has(content.trim().slice(0, 52).toLowerCase())) {
      candidates.push({
        id: `th_scan_story_${stamp.dayKey}_${scanNonce}_${now}`,
        authorTag: '@hint_hq',
        authorBadge: 'Nóng từ Showbiz',
        targetName: matchedStoryStar.name,
        targetHandle: matchedStoryStar.handle,
        triggerKind: 'story_buzz',
        marketTag: matchedStoryStar.market,
        content,
        likes: 2_450 + (h % 1_400),
        reposts: 510 + (h % 290),
        likedByMc: false,
        replies: makeScenarioReplies(`th_sc_st_${scanNonce}`, 4, stamp.dateLabel, now, [
          { tag: '@cam_spot', tone: 'spotter', text: `Vừa thấy bên YouTube lẫn X cũng đang nói rần rần về ${matchedStoryStar.name} luôn, độ phủ khủng khiếp!`, likes: 245 },
          { tag: '@tea_box', tone: 'rumor', text: `Nghe đồn trong đợt này còn có màn kết hợp bất ngờ với vài nghệ sĩ top BXH quốc tế nữa đó 👀`, likes: 212 },
          { tag: '@stan_vibe', tone: 'ship', text: 'Mỗi lần có tương tác chéo giữa các ngôi sao lớn thế này là fan quốc tế được dịp thức trắng đêm hóng!', likes: 178 },
          { tag: '@real_ck', tone: 'skeptic', text: 'Đọc kỹ thông tin chính chủ rồi hẳn kết luận nha mấy ní, nhiều page hay cắt câu chữ giật tít lắm.', likes: 134 },
          { tag: '@pop_radar', tone: 'defend', text: `Dù sao cũng phải công nhận sức nóng của ${matchedStoryStar.name} chưa bao giờ giảm nhiệt.`, likes: 118 },
          { tag: '@lurk_99', tone: 'tease', text: 'Hôm nay Threads cập nhật liên tục, lướt 10 phút mà thấy 3-4 cú twist rồi 😂', likes: 96 },
          { tag: '@k_radar', tone: 'spotter', text: 'Lượt tìm kiếm từ khóa này vừa tăng +180% trong 2 giờ qua luôn á.', likes: 84 },
          { tag: '@buzz_01', tone: 'tease', text: 'Đặt gạch hóng xem tối nay chính chủ có lên tiếng thêm không 🍿', likes: 71 },
        ]),
        createdAt: now - 40_000,
        storyClockMinutes: stamp.clockMinutes,
        storyDateLabel: stamp.dateLabel,
        storyDayKey: stamp.dayKey,
      });
    }
  }

  // 2) Tín hiệu sống từ Billboard Ngày / BXH Âm nhạc
  const dailyBoard = phone.economy?.billboardDaily || phone.economy?.billboard || [];
  if (dailyBoard.length >= 2) {
    const pickIdx = (h + scanNonce) % Math.min(8, dailyBoard.length);
    const mover = dailyBoard[pickIdx];
    const rival = dailyBoard[(pickIdx + 1) % Math.min(8, dailyBoard.length)];
    const deltaStr =
      typeof mover.streamDeltaPct === 'number'
        ? `${mover.streamDeltaPct >= 0 ? '+' : ''}${mover.streamDeltaPct.toFixed(1)}%`
        : '+6.4%';
    const content = `Biến động Billboard Ngày (${stamp.dateLabel}) 📈 "${mover.title}" của ${mover.artist} đang giữ hạng #${mover.rank} (${deltaStr} stream ngày), bám đuổi cực gắt với "${rival.title}" (${rival.artist} · #${rival.rank})! Dân soi số liệu trên Threads đang phân tích nguyên nhân bứt tốc đợt này.`;
    if (!existingContents.has(content.trim().slice(0, 52).toLowerCase())) {
      candidates.push({
        id: `th_scan_chart_${stamp.dayKey}_${scanNonce}_${now + 1}`,
        authorTag: '@chart_nerd',
        authorBadge: 'Billboard Ngày',
        targetName: mover.artist,
        targetHandle: `@${normalizeCharacterKey(mover.artist).replace(/\s+/g, '') || 'artist'}`,
        triggerKind: 'world_chart',
        marketTag: mover.isMcTrack ? 'wavy' : 'us_uk',
        content,
        photoHint: `[Biểu đồ Billboard Ngày] #${mover.rank} ${mover.artist} (${deltaStr}) vs #${rival.rank} ${rival.artist}`,
        likes: 2_120 + (h % 1_150),
        reposts: 430 + (h % 260),
        likedByMc: false,
        replies: makeScenarioReplies(`th_sc_ch_${scanNonce}`, 9, stamp.dateLabel, now, [
          { tag: '@pop_radar', tone: 'spotter', text: `Nhìn bảng Billboard Ngày mới thấy cuộc đua thay đổi từng chu kỳ luôn, ${mover.artist} đang có đà cực đẹp!`, likes: 228 },
          { tag: '@stan_vibe', tone: 'defend', text: `"${mover.title}" nghe càng lâu càng dính, tăng ${deltaStr} trong ngày là quá ấn tượng rồi 🔥`, likes: 191 },
          { tag: '@no_cap7', tone: 'skeptic', text: `Đừng xem thường "${rival.title}" của ${rival.artist}, lượng nghe cuối tuần của họ thường nhảy vọt rất mạnh.`, likes: 156 },
          { tag: '@tea_box', tone: 'rumor', text: 'Hình như có mấy clip reaction YouTube với reel nhảy kéo lượng tìm kiếm bài này lên vù vù đó!', likes: 129 },
          { tag: '@cam_spot', tone: 'spotter', text: 'Top 10 tuần này có đủ cả nghệ sĩ US-UK lẫn châu Á cạnh tranh nhau, nhìn bảng xếp hạng thích mắt thật.', likes: 104 },
          { tag: '@lurk_99', tone: 'tease', text: 'Fandom hai bên bắt đầu phát động tiệc stream đêm nay rồi, sáng mai chắc đổi vị trí nữa cho coi 😂', likes: 88 },
          { tag: '@real_ck', tone: 'skeptic', text: 'Quan trọng là giữ được tốc độ stream ổn định chứ không phải tăng một ngày rồi tụt sâu.', likes: 74 },
          { tag: '@buzz_01', tone: 'tease', text: 'Từ ngày có Billboard Ngày mở điện thoại ra hóng số liệu nghiện luôn á 📊', likes: 62 },
        ]),
        createdAt: now - 95_000,
        storyClockMinutes: stamp.clockMinutes,
        storyDateLabel: stamp.dateLabel,
        storyDayKey: stamp.dayKey,
      });
    }
  }

  // 3) Kho bài xoay vòng đa quốc gia (US-UK, K-Pop, J-Pop, C-Pop, Âu-Mỹ, Đời tư sao)
  const relPool = phone.celebrityRelationships || [];
  const pickedRel = relPool.length > 0 ? relPool[(h + scanNonce) % relPool.length] : undefined;

  const rotatingWorldPool: GlobalThreadsScenario[] = [
    {
      idKey: `rot_kpop_comeback_${scanNonce}`,
      marketTag: 'kpop',
      authorTag: '@k_radar',
      authorBadge: 'K-Pop · Tin nóng',
      targetName: 'Jennie & G-Dragon',
      targetHandle: '@jennierubyjane',
      triggerKind: 'story_buzz',
      content: `Tin nóng từ Seoul (${stamp.dateLabel}) 🇰🇷✨ Cộng đồng fan K-Pop đang dậy sóng khi có tin đồn Jennie chuẩn bị tung dự án solo đậm chất R&B/Pop quốc tế, cùng lúc hình ảnh G-Dragon xuất hiện tại một studio kín ở Gangnam khiến bảng xu hướng Hàn Quốc nổ tung!`,
      photoHint: `[Ảnh cắt từ story ekip] Bàn mixer ánh đèn tím tại phòng thu Gangnam · ${stamp.dateLabel}`,
      baseLikes: 3_560 + (h % 900),
      baseReposts: 810 + (h % 240),
      replies: [
        { tag: '@fancam_k', tone: 'spotter', text: 'Trời ơi G-Dragon mà tái xuất chung mùa với dàn sao BLACKPINK solo thì BXH châu Á chắc chắn nổ tung!!', likes: 334 },
        { tag: '@hint_hq', tone: 'rumor', text: 'Soi kỹ bảng tên trên cửa phòng thu thấy có cả chữ ký của một đạo diễn MV Hollywood nữa nha mọi người 👀', likes: 271 },
        { tag: '@stan_vibe', tone: 'ship', text: 'Gu thời trang lẫn âm nhạc của Jennie lúc nào cũng đi trước trend một nhịp, hóng bản full quá đi!', likes: 219 },
        { tag: '@real_ck', tone: 'skeptic', text: 'Tin đồn phòng thu ở Gangnam tuần nào chả có, khi nào có teaser chính thức rồi hẵng ăn mừng.', likes: 162 },
        { tag: '@tea_box', tone: 'rumor', text: 'Nghe bảo mấy nhãn hàng xa xỉ Pháp đã đặt trước trang bìa tạp chí lớn cho đợt quảng bá này luôn rồi.', likes: 138 },
        { tag: '@lurk_99', tone: 'tease', text: 'Ví tiền của fan K-Pop năm nay chưa kịp hồi máu đã thấy cả chục đợt comeback dồn dập 😭', likes: 115 },
        { tag: '@pop_clip', tone: 'defend', text: 'K-Pop năm nay chất lượng hình ảnh lẫn hòa âm ngày càng tiệm cận chuẩn toàn cầu.', likes: 94 },
        { tag: '@buzz_01', tone: 'tease', text: 'Tháng này nhạc hay ra nhiều quá nghe không xuể luôn mọi người ơi 🎧', likes: 79 },
      ],
    },
    {
      idKey: `rot_jpop_anime_global_${scanNonce}`,
      marketTag: 'jpop',
      authorTag: '@tokyo_beat',
      authorBadge: 'J-Pop · Global',
      targetName: 'Kenshi Yonezu & Ado',
      targetHandle: '@hachi_08',
      triggerKind: 'world_chart',
      content: `Nhạc Nhật lại lập kỳ tích mới trên bảng xu hướng toàn cầu (${stamp.dateLabel}) 🇯🇵⚡ Bản live mới nhất của Ado đang được hàng loạt streamer US-UK react với biểu cảm sốc toàn tập vì quãng giọng quá khủng, trong khi đĩa đơn mới của Kenshi Yonezu dẫn đầu lượt tải tại châu Á!`,
      photoHint: `[Thumbnail Reaction] Loạt streamer Âu-Mỹ đồng loạt react sân khấu live của Ado`,
      baseLikes: 2_790 + (h % 750),
      baseReposts: 540 + (h % 190),
      replies: [
        { tag: '@tokyo_beat', tone: 'defend', text: 'Coi phản ứng của mấy ông vocal coach người Mỹ lúc Ado chuyển giọng gằn sang giả thanh mà cười muốn xỉu, ai cũng há hốc mồm!', likes: 288 },
        { tag: '@chart_nerd', tone: 'spotter', text: 'Kenshi Yonezu có lượng người nghe trung thành cực lớn, ra bài nào cũng trụ hạng bền bỉ hàng tháng trời.', likes: 214 },
        { tag: '@stan_vibe', tone: 'ship', text: 'Mong có ngày thấy nghệ sĩ J-Pop đứng chung bảng đề cử giải thưởng lớn tại Mỹ cùng dàn sao Âu-Mỹ!', likes: 171 },
        { tag: '@no_cap7', tone: 'skeptic', text: 'Âm nhạc không rào cản ngôn ngữ là đây chứ đâu, miễn cảm xúc truyền tải đủ mạnh là khán giả toàn cầu tự tìm nghe.', likes: 142 },
        { tag: '@tea_box', tone: 'rumor', text: 'Nghe đồn một hãng game lớn vừa mời nghệ sĩ Nhật viết ca khúc chủ đề toàn cầu với ngân sách MV triệu đô đó.', likes: 118 },
        { tag: '@lurk_99', tone: 'tease', text: 'Thử hát karaoke theo bài của Ado xong khàn giọng luôn hai ngày chưa nói được 😂', likes: 97 },
        { tag: '@pop_clip', tone: 'spotter', text: 'Qua mục Reaction trên YouTube đang có cả loạt clip phân tích vocal nhạc Nhật với Hip-Hop cháy lắm.', likes: 83 },
        { tag: '@buzz_01', tone: 'tease', text: 'Đêm nay cày live concert Nhật tiếp thôi anh em ơi 🔥', likes: 66 },
      ],
    },
    {
      idKey: `rot_cpop_fashion_weibo_${scanNonce}`,
      marketTag: 'cpop',
      authorTag: '@cpop_tea',
      authorBadge: 'C-Pop · Thảm đỏ',
      targetName: 'Lay Zhang & Dilraba',
      targetHandle: '@layzhang',
      triggerKind: 'story_buzz',
      content: `Thảm đỏ gala thời trang Thượng Hải tối nay (${stamp.dateLabel}) sáng rực luôn ✨📸 Dilraba gây bão ảnh chưa qua chỉnh sửa nhờ visual như bước ra từ tranh, còn Lay Zhang thì gây chú ý khi chia sẻ ẩn ý sắp tung album pha trộn chất liệu Á Đông với Hip-Hop hiện đại!`,
      photoHint: `[Ảnh Getty / Weibo] Thảm đỏ đêm gala Thượng Hải đông nghịt ống kính quốc tế`,
      baseLikes: 2_980 + (h % 820),
      baseReposts: 610 + (h % 210),
      replies: [
        { tag: '@cpop_tea', tone: 'spotter', text: 'Ảnh cam thường từ điện thoại người đi đường chụp mà Dilraba vẫn đẹp phát sáng luôn á trời 😭', likes: 306 },
        { tag: '@pop_radar', tone: 'defend', text: 'Lay Zhang tự sản xuất beat kết hợp nhạc cụ truyền thống với trap cực kỳ chịu chơi, rất đáng mong chờ album mới!', likes: 229 },
        { tag: '@hint_hq', tone: 'rumor', text: 'Nghe đồn trong danh sách khách mời after-party tối nay còn có vài giám đốc sáng tạo từ Paris bay sang nữa đó.', likes: 184 },
        { tag: '@real_ck', tone: 'skeptic', text: 'Thảm đỏ Hoa ngữ lúc nào đầu tư váy áo cũng cầu kỳ hàng đầu châu Á, nhìn mãn nhãn thật.', likes: 149 },
        { tag: '@ship_rm', tone: 'ship', text: 'Khung hình các sao châu Á ngồi cùng bàn tiệc tối nay đúng kiểu bữa tiệc nhan sắc!', likes: 123 },
        { tag: '@lurk_99', tone: 'tease', text: 'Đợi mấy chị em Threads tìm info chiếc vòng cổ kim cương kia rồi xem giá cho tỉnh ngủ 😂', likes: 101 },
        { tag: '@cam_spot', tone: 'spotter', text: 'Chưa đầy 2 tiếng mà hashtag sự kiện đã chạm top xu hướng toàn cầu trên cả X lẫn Threads.', likes: 86 },
        { tag: '@buzz_01', tone: 'tease', text: 'Lưu ngay vài tấm ảnh thảm đỏ về làm hình nền thôi ✨', likes: 71 },
      ],
    },
    {
      idKey: `rot_us_uk_grammy_debate_${scanNonce}`,
      marketTag: 'us_uk',
      authorTag: '@pop_radar',
      authorBadge: 'US-UK · Tranh luận',
      targetName: 'Taylor Swift, SZA & Billie Eilish',
      targetHandle: '@billboard',
      triggerKind: 'world_chart',
      content: `Cuộc tranh luận nảy lửa nhất US-UK hôm nay (${stamp.dateLabel}) 🏆: Giữa Taylor Swift, SZA, The Weeknd và Billie Eilish, ai mới là nghệ sĩ sở hữu kỷ nguyên album toàn diện nhất năm nay (cả stream, tour diễn lẫn chiều sâu nghệ thuật)? Fan các nhà đang vào phân tích dài như luận văn!`,
      baseLikes: 3_780 + (h % 950),
      baseReposts: 790 + (h % 260),
      replies: [
        { tag: '@chart_nerd', tone: 'spotter', text: 'Tính về độ phủ thương mại lẫn kỷ lục bán đĩa thì Taylor Swift vẫn là bức tường khó vượt qua nhất.', likes: 341 },
        { tag: '@stan_vibe', tone: 'defend', text: 'Nhưng về chất lượng sản xuất R&B/Pop và độ replay không chán thì SZA với The Weeknd quá đỉnh luôn!', likes: 289 },
        { tag: '@pop_clip', tone: 'defend', text: 'Billie Eilish làm album có câu chuyện liền mạch từ track đầu tới track cuối, nghe bằng tai nghe đêm khuya đúng đỉnh cao.', likes: 244 },
        { tag: '@no_cap7', tone: 'skeptic', text: 'Năm nào cũng tranh cãi Grammy sớm 6 tháng, cuối cùng vẫn sẽ có 1 ngựa ô bất ngờ bứt phá vào phút chót cho coi.', likes: 178 },
        { tag: '@tea_box', tone: 'rumor', text: 'Nghe bảo mấy nhà phê bình âm nhạc trên Reddit r/popheads cũng đang chấm điểm sát nút giữa nhóm này luôn.', likes: 147 },
        { tag: '@lurk_99', tone: 'tease', text: 'Tôi không dám chọn phe đâu, chọn sai là sáng mai thức dậy có 500 thông báo quote-tweet ngay 😂', likes: 126 },
        { tag: '@cam_spot', tone: 'spotter', text: 'Điểm chung của cả 4 người là album nào ra mắt cũng chiếm trọn Top 10 BXH Album toàn cầu.', likes: 98 },
        { tag: '@buzz_01', tone: 'tease', text: 'Năm nay người thắng lớn nhất là khán giả nghe nhạc thôi, toàn bom tấn nối đuôi nhau 🎶', likes: 82 },
      ],
    },
    {
      idKey: `rot_celeb_gossip_${scanNonce}`,
      marketTag: 'eu_us',
      authorTag: '@la_papz',
      authorBadge: 'Đời tư & Hint Sao',
      targetName: pickedRel?.artistName || 'Dua Lipa',
      targetHandle: `@${normalizeCharacterKey(pickedRel?.artistName || 'dualipa').replace(/\s+/g, '')}`,
      triggerKind: 'story_buzz',
      content: pickedRel
        ? `Cập nhật tin đồn đời tư sao (${stamp.dateLabel}) 👀 ${pickedRel.artistName}${pickedRel.partnerName ? ` & ${pickedRel.partnerName}` : ''} lại bị hội cú đêm Threads soi ra chi tiết trùng khớp mới trên story Instagram! ${pickedRel.headline || 'Dân tình đang chia hai phe tranh luận dữ dội.'}`
        : `Hội cú đêm châu Âu vừa soi được ảnh Dua Lipa đi dạo cùng một đạo diễn phim nghệ thuật tại London lúc nửa đêm 🇬🇧👀 Chưa rõ là chuẩn bị quay MV điện ảnh mới hay tin vui tình cảm, nhưng ảnh chụp góc nghiêng đang được share điên đảo!`,
      photoHint: `[Ảnh soi story] Chi tiết trùng góc quán cà phê & phụ kiện đăng cách nhau 20 phút · ${stamp.dateLabel}`,
      baseLikes: 3_240 + (h % 880),
      baseReposts: 670 + (h % 210),
      replies: [
        { tag: '@hint_hq', tone: 'spotter', text: 'Zoom vào mặt kính cửa sổ mới thấy có bóng người ngồi đối diện giống hệt luôn á trời, hội Threads soi kinh thật 😱', likes: 318 },
        { tag: '@ship_rm', tone: 'ship', text: 'Thấy vibe đôi này hợp nhau lắm luôn, nhìn vừa sang vừa nghệ thuật!', likes: 247 },
        { tag: '@real_ck', tone: 'skeptic', text: 'Đợi thông báo chính thức đi mọi người, nhiều lúc chỉ là ekip gặp gỡ bàn kịch bản quay hình thôi.', likes: 186 },
        { tag: '@tea_box', tone: 'rumor', text: 'Mà gần đây thấy cả hai bên thả tim qua lại hơi bị đều đặn nha, không chỉ là công việc đâu 👀', likes: 159 },
        { tag: '@lurk_99', tone: 'tease', text: 'Trình độ điều tra của netizen Threads xứng đáng được tuyển thẳng vào tòa soạn tin giải trí 😂', likes: 132 },
        { tag: '@pop_radar', tone: 'defend', text: 'Chuyện tình cảm của nghệ sĩ miễn vui vẻ là được, fan chỉ cần ủng hộ sản phẩm mới thôi.', likes: 97 },
        { tag: '@cam_spot', tone: 'spotter', text: 'Báo chí giải trí Âu-Mỹ vừa dẫn lại đúng bức ảnh cap từ Threads này rồi đó!', likes: 85 },
        { tag: '@buzz_01', tone: 'tease', text: 'Hôm nào mở Threads lên cũng có trà nóng để uống 🍵', likes: 73 },
      ],
    },
  ];

  // Chọn 2 kịch bản xoay vòng khác thị trường dựa trên scanNonce để mỗi lần quét luôn có tin mới đa quốc gia
  for (let offset = 0; offset < rotatingWorldPool.length && candidates.length < 3; offset += 1) {
    const sc = rotatingWorldPool[(scanNonce + h + offset) % rotatingWorldPool.length];
    if (existingContents.has(sc.content.trim().slice(0, 52).toLowerCase())) {
      continue;
    }
    candidates.push({
      id: `th_scan_${sc.idKey}_${stamp.dayKey}_${now + offset + 2}`,
      authorTag: sc.authorTag,
      authorBadge: sc.authorBadge,
      targetName: sc.targetName,
      targetHandle: sc.targetHandle,
      triggerKind: sc.triggerKind,
      marketTag: sc.marketTag,
      content: sc.content,
      ...(sc.photoHint ? { photoHint: sc.photoHint } : {}),
      likes: sc.baseLikes,
      reposts: sc.baseReposts,
      likedByMc: false,
      replies: makeScenarioReplies(`th_sc_${sc.idKey}`, 12 + offset * 7, stamp.dateLabel, now, sc.replies),
      createdAt: now - (offset + 2) * 75_000,
      storyClockMinutes: stamp.clockMinutes,
      storyDateLabel: stamp.dateLabel,
      storyDayKey: stamp.dayKey,
    });
  }

  return candidates.slice(0, 3);
}

/**
 * Đảm bảo Threads luôn có kho bài đăng khởi đầu đa dạng toàn cầu (US-UK, K-Pop, J-Pop, C-Pop, Âu-Mỹ),
 * kể cả với save cũ vốn chỉ có bài về Wavy; giữ nguyên toàn bộ bài hiện có của người chơi / rapid-like / beef ở trên cùng.
 */
export function ensureStarterThreadsFeed(
  state: ArkState,
  phone: ShowbizPhoneState,
): { posts: ShowbizThreadsPost[]; changed: boolean } {
  const existing = phone.threadsPosts || [];
  const nonWavyWorldCount = existing.filter(
    (p) =>
      p.marketTag &&
      p.marketTag !== 'wavy' &&
      p.marketTag !== 'mc' &&
      p.triggerKind !== 'rapid_like' &&
      p.triggerKind !== 'mc_post',
  ).length;
  if (existing.length >= 6 && nonWavyWorldCount >= 4) {
    return { posts: existing, changed: false };
  }
  const starterPool = buildInitialSeedThreads(state, phone);
  const existingIds = new Set(existing.map((p) => p.id));
  const existingSnippets = new Set(
    existing.map((p) => p.content.trim().slice(0, 48).toLowerCase()),
  );
  const toAppend = starterPool.filter(
    (sp) =>
      !existingIds.has(sp.id) &&
      !existingSnippets.has(sp.content.trim().slice(0, 48).toLowerCase()),
  );
  if (toAppend.length === 0) {
    return { posts: existing, changed: false };
  }
  return {
    posts: [...existing, ...toAppend].slice(0, 60),
    changed: true,
  };
}

/**
 * Làm mới luồng bình luận cho 1 bài đăng trên Threads, tuyệt đối bảo toàn toàn bộ phản hồi của Main (`tone === 'mc'`).
 */
export function refreshThreadRepliesPreservingMc(
  state: ArkState,
  post: ShowbizThreadsPost,
  reloadNonce: number,
): {
  nextPost: ShowbizThreadsPost;
  preservedMcCount: number;
  addedCount: number;
} {
  const mc = getShowbizMcProfile(state);
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const now = Date.now();
  const h = quickHash(`${post.id}|${post.content.slice(0, 48)}|rl:${reloadNonce}`);

  const keptMc = (post.replies || []).filter((r) => r.tone === 'mc');
  const subject = post.targetName || mc.name || 'showbiz';
  const freshPool: Array<{ tone: ShowbizThreadsReplyTone; text: string }> = [
    {
      tone: 'spotter',
      text: `Vừa F5 lại bài này thấy lượt tương tác nhảy chóng mặt luôn, bên group fan quốc tế cũng đang share rầm rộ rồi 🔥`,
    },
    {
      tone: 'rumor',
      text: `Cập nhật thêm nè mấy ní: nghe bảo câu chuyện liên quan tới ${subject} vẫn còn diễn biến phía sau chưa tung hết đâu 👀`,
    },
    {
      tone: 'defend',
      text: `Đọc kỹ lại mới thấy ${subject} xử lý tinh tế thật sự, cộng đồng mạng cứ bình tĩnh theo dõi tiếp nha!`,
    },
    {
      tone: 'tease',
      text: `Hội cú đêm Threads quay lại điểm danh đợt 2, ai có ảnh cap mới nhất thả xuống dưới liền đi 😂`,
    },
    {
      tone: 'ship',
      text: `Vibe chủ đề này cuốn dã man, càng đọc bình luận mới càng thấy nhiều góc nhìn thú vị từ fan các nước ✨`,
    },
    {
      tone: 'skeptic',
      text: `Đợt bình luận mới nghe khách quan hơn hẳn, tóm lại cứ chờ động thái chính thức là chuẩn nhất.`,
    },
    {
      tone: 'rumor',
      text: `Mới lướt qua mấy page tin giải trí bên X và Reddit cũng thấy dịch lại bài này rồi, độ phủ mạnh thật sự.`,
    },
    {
      tone: 'spotter',
      text: `Check mốc giờ ${stamp.dateLabel} thấy từ khóa về ${subject} vẫn đang nằm top bàn tán của Threads luôn!`,
    },
    {
      tone: 'defend',
      text: `Nói gì thì nói, sức hút tự nhiên thế này không phải nghệ sĩ nào muốn có cũng được đâu 👏`,
    },
    {
      tone: 'tease',
      text: `Chắc chính chủ lướt ngang đọc bình luận của tụi mình cũng bật cười mất thôi 🤣`,
    },
  ];

  const freshCount = 7 + (h % 3);
  const freshReplies: ShowbizThreadsReply[] = Array.from(
    { length: freshCount },
    (_, idx) => {
      const sc = freshPool[(h + idx + reloadNonce * 2) % freshPool.length];
      const tagObj =
        SHORT_FAN_TAGS[(h + idx * 3 + reloadNonce * 5) % SHORT_FAN_TAGS.length];
      return {
        id: `th_rl_${post.id}_${reloadNonce}_${idx}_${now}`,
        authorTag: tagObj.tag,
        tone: sc.tone,
        text: sc.text,
        likes: Math.max(12, 220 - idx * 18 + ((h + idx * 13 + reloadNonce * 7) % 55)),
        createdAt: now - (freshCount - idx) * 35_000,
        storyDateLabel: stamp.dateLabel,
      };
    },
  );

  const mergedReplies = [...keptMc, ...freshReplies].slice(0, 24);
  return {
    nextPost: {
      ...post,
      likes: post.likes + 45 + (h % 140),
      reposts: post.reposts + 8 + (h % 28),
      replies: mergedReplies,
    },
    preservedMcCount: keptMc.length,
    addedCount: freshReplies.length,
  };
}

/**
 * Quét Threads toàn diện:
 * - Xử lý mọi đợt thả tim liên tục của Wavy (nếu có) thành bài soi hint.
 * - KHÔNG bao giờ đứng yên chờ Wavy: khi người dùng bấm "Quét Threads mới" (`manual`),
 *   khi reload sang ngày mới (`reload`), hoặc khi ngày truyện chuyển mới (`clock_advance`),
 *   luôn tự động quét toàn bộ thế giới nghệ sĩ đa quốc gia (US-UK, K-Pop, J-Pop, C-Pop, Hollywood/Âu-Mỹ),
 *   BXH Billboard/Billboard Ngày, đời tư sao, NPC và diễn biến truyện để sinh luồng bàn tán mới.
 */
export function processPendingRapidLikesIntoThreads(
  state: ArkState,
  phone: ShowbizPhoneState,
  triggerReason: 'reload' | 'clock_advance' | 'manual',
): {
  nextPhone: ShowbizPhoneState;
  spawnedPosts: ShowbizThreadsPost[];
  summary: string;
} {
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const events = phone.rapidLikeEvents || [];
  const ensured = ensureStarterThreadsFeed(state, phone);
  const existingThreads = ensured.posts;

  const pending = events.filter((ev) => {
    if (ev.processedToThreads) return false;
    if (ev.count < 2) return false;
    if (triggerReason === 'reload' || triggerReason === 'manual') return true;
    const dayMoved = Boolean(ev.storyDayKey && ev.storyDayKey !== stamp.dayKey);
    const minsElapsed =
      typeof ev.storyClockMinutes === 'number'
        ? stamp.clockMinutes - ev.storyClockMinutes >= 120
        : false;
    return dayMoved || minsElapsed;
  });

  const newlySpawnedRapid: ShowbizThreadsPost[] = [];
  const processedIds = new Set<string>();
  const existingSourceIds = new Set(
    existingThreads.map((t) => t.sourceEventId).filter(Boolean),
  );

  for (const ev of pending.slice(0, 3)) {
    processedIds.add(ev.id);
    if (existingSourceIds.has(ev.id)) continue;
    const wave = spawnThreadsWaveForRapidLike(state, ev, stamp);
    newlySpawnedRapid.push(...wave);
  }

  const nextEvents =
    processedIds.size > 0
      ? events.map((ev) =>
          processedIds.has(ev.id) ? { ...ev, processedToThreads: true } : ev,
        )
      : events;

  const dayNeedsWorldScan =
    !phone.lastThreadsScannedDayKey ||
    phone.lastThreadsScannedDayKey !== stamp.dayKey;
  const shouldRunWorldScan =
    triggerReason === 'manual' ||
    ((triggerReason === 'clock_advance' || triggerReason === 'reload') &&
      dayNeedsWorldScan);

  const nextScanNonce = (phone.threadsScanNonce || 0) + (shouldRunWorldScan ? 1 : 0);
  const worldPosts = shouldRunWorldScan
    ? buildWorldScanThreadsBatch(state, phone, nextScanNonce, [
        ...newlySpawnedRapid,
        ...existingThreads,
      ])
    : [];

  const allSpawned = [...newlySpawnedRapid, ...worldPosts];

  if (allSpawned.length === 0) {
    if (ensured.changed || !phone.lastThreadsScannedDayKey) {
      return {
        nextPhone: {
          ...phone,
          threadsPosts: existingThreads,
          lastThreadsScannedDayKey: stamp.dayKey,
          stateRevision: (phone.stateRevision || 0) + 1,
        },
        spawnedPosts: [],
        summary: `Đã nạp ${existingThreads.length} luồng bàn tán showbiz đa quốc gia trên Threads.`,
      };
    }
    return {
      nextPhone: phone,
      spawnedPosts: [],
      summary: 'Threads đang cập nhật đồng bộ với diễn biến mới nhất.',
    };
  }

  const nextThreads = [...allSpawned, ...existingThreads].slice(0, 60);
  const targetsLabel = Array.from(
    new Set(pending.map((p) => p.targetName)),
  ).join(', ');

  let summary = '';
  if (newlySpawnedRapid.length > 0 && worldPosts.length > 0) {
    summary = `Threads vừa nổ ${newlySpawnedRapid.length} bài soi hint (${targetsLabel}) cùng ${worldPosts.length} chủ đề nóng từ showbiz quốc tế!`;
  } else if (newlySpawnedRapid.length > 0) {
    summary = `Threads vừa nổ ${newlySpawnedRapid.length} bài bàn tán & soi hint về việc thả tim liên tục cho ${targetsLabel}!`;
  } else {
    summary = `Đã quét Threads toàn cầu: +${worldPosts.length} chủ đề mới từ BXH, sao US-UK, K-Pop, J-Pop, C-Pop & hậu trường showbiz!`;
  }

  return {
    nextPhone: {
      ...phone,
      rapidLikeEvents: nextEvents,
      threadsPosts: nextThreads,
      lastThreadsScannedDayKey: stamp.dayKey,
      threadsScanNonce: nextScanNonce,
      stateRevision: (phone.stateRevision || 0) + 1,
    },
    spawnedPosts: allSpawned,
    summary,
  };
}

export function buildThreadsStoryBridgePrompt(
  post: ShowbizThreadsPost,
  mcName: string,
): string {
  const sampleReplies = post.replies
    .slice(0, 4)
    .map((r) => `  - ${r.authorTag}: "${r.text}"`)
    .join('\n');
  return `[Bàn tán & Tin đồn từ Threads${post.storyDateLabel ? ` · ${post.storyDateLabel}` : ''}]\nBài đăng của ${post.authorTag}${post.targetName ? ` (liên quan đến ${post.targetName})` : ''}:\n"${post.content}"${post.photoHint ? `\nẢnh kèm theo: ${post.photoHint}` : ''}\nMột số bình luận nổi bật từ netizen/fan (${post.replies.length} bình luận):\n${sampleReplies}\nHãy đưa làn sóng bàn tán và tin đồn trên Threads này vào mạch truyện hiện tại của ${mcName} (phản ứng của ekip, đồng nghiệp, NPC liên quan hoặc chính ${mcName}).`;
}

