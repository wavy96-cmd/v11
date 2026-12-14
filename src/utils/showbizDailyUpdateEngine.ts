import type {
  ArkState,
  ShowbizDailySystemUpdateLog,
  ShowbizDailyUpdateModuleStatus,
  ShowbizPhoneState,
} from '../types/ark';
import { formatUsd } from './showbizEconomy';
import { getStoryClockStamp } from './storyClock';

export interface ShowbizDailyModuleMeta {
  id: string;
  label: string;
  tabTarget: string;
  description: string;
}

export const SHOWBIZ_DAILY_MODULE_CATALOG: ShowbizDailyModuleMeta[] = [
  {
    id: 'celebrity_relationships',
    label: 'Đời tư & Hẹn hò Sao',
    tabTarget: 'feed',
    description: 'Tin đồn hẹn hò, công khai, chia tay & kết hôn nghệ sĩ toàn cầu',
  },
  {
    id: 'billboard_daily',
    label: 'BXH & Billboard Ngày',
    tabTarget: 'charts',
    description: 'Cập nhật thứ hạng & biến động stream theo ngày trên BXH',
  },
  {
    id: 'threads',
    label: 'Threads Toàn cầu',
    tabTarget: 'threads',
    description: 'Bàn tán, soi hint, fanwar & tin đồn nghệ sĩ đa thị trường',
  },
  {
    id: 'youtube_reaction',
    label: 'YouTube & Streamer Reaction',
    tabTarget: 'media',
    description: 'Video Trending & Streamer / Creator react nhạc, MV, sân khấu',
  },
  {
    id: 'daily_revenue',
    label: 'Doanh thu Phân phối Ngày',
    tabTarget: 'distro',
    description: 'Chi tiết doanh thu hàng ngày từng single/album/track lẻ & nguồn thu',
  },
  {
    id: 'x_social',
    label: 'Mạng xã hội X',
    tabTarget: 'x_social',
    description: 'Bài đăng ngắn, retweet/quote, hashtag trending & tin nhanh',
  },
  {
    id: 'reddit',
    label: 'Cộng đồng Reddit',
    tabTarget: 'reddit',
    description: 'Thread phân tích chuyên sâu theo subreddit, upvote & thảo luận',
  },
  {
    id: 'social_inbox',
    label: 'MXH, Tin nhắn & Thông báo',
    tabTarget: 'feed',
    description: 'Bảng tin MXH chính, bình luận, DM & thông báo điện thoại',
  },
  {
    id: 'news',
    label: 'Báo chí & Tin tức Showbiz',
    tabTarget: 'news',
    description: 'Bản tin ngày mới, thành tích BXH & sự kiện truyền thông',
  },
  {
    id: 'economy_beef',
    label: 'Công ty, BĐS, Hợp đồng & Beef',
    tabTarget: 'bank',
    description: 'Tiến độ dự án, BST, danh mục tài sản & diễn biến beef',
  },
];

/**
 * Đánh giá trạng thái cập nhật trong ngày hiện tại cho toàn bộ 10 mục hệ thống Showbiz.
 */
export function evaluateDailySystemUpdateSnapshot(
  state: ArkState,
  phone: ShowbizPhoneState,
): ShowbizDailySystemUpdateLog {
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const now = Date.now();
  const dayKey = stamp.dayKey;

  const celebList = phone.celebrityRelationships || [];
  const celebUpdated =
    celebList.length > 0 && phone.lastCelebrityRelationshipDayKey === dayKey;

  const bbDaily = phone.economy?.billboardDaily || [];
  const bbUpdated =
    bbDaily.length > 0 &&
    (phone.lastSyncedStoryDayKey === dayKey ||
      Boolean(phone.economy?.lastDailyBillboardCycleLabel));

  const threadsPosts = phone.threadsPosts || [];
  const worldThreadsCount = threadsPosts.filter(
    (p) => p.marketTag !== 'wavy' && p.marketTag !== 'mc' && p.triggerKind !== 'mc_post',
  ).length;
  const threadsUpdated =
    threadsPosts.length >= 4 &&
    phone.lastThreadsScannedDayKey === dayKey &&
    worldThreadsCount >= 2;

  const reactionVideos = phone.youtubeReactionVideos || [];
  const ytReactionUpdated =
    reactionVideos.length > 0 && phone.lastYoutubeReactionsDayKey === dayKey;

  const todayRevenue = (phone.dailyRevenueReports || []).find(
    (r) => r.dayKey === dayKey,
  );
  const revenueUpdated =
    Boolean(todayRevenue) && phone.lastDailyRevenueDayKey === dayKey;

  const xPosts = phone.xPosts || [];
  const xUpdated = xPosts.length > 0 && phone.xLastUpdatedDayKey === dayKey;

  const redditPosts = phone.redditPosts || [];
  const redditUpdated =
    redditPosts.length > 0 && phone.redditLastUpdatedDayKey === dayKey;

  const socialUpdated =
    (phone.posts || []).length > 0 && phone.lastSyncedStoryDayKey === dayKey;

  const hasTodayNews = (phone.newsArticles || []).some(
    (a) => a.storyDayKey === dayKey,
  );
  const newsUpdated =
    (phone.newsArticles || []).length > 0 &&
    (hasTodayNews || phone.lastSyncedStoryDayKey === dayKey);

  const economyUpdated =
    Boolean(phone.economy) && phone.lastSyncedStoryDayKey === dayKey;

  const modules: ShowbizDailyUpdateModuleStatus[] = [
    {
      id: 'celebrity_relationships',
      label: 'Đời tư & Hẹn hò Sao',
      updated: celebUpdated,
      detail: celebUpdated
        ? `Đã đồng bộ ${celebList.length} hồ sơ đời tư & tin đồn cho ${stamp.dateStr}`
        : celebList.length > 0
          ? `Đang dùng dữ liệu ngày cũ (${celebList.length} hồ sơ) — chờ làm mới hôm nay`
          : 'Chưa quét dữ liệu đời tư & hẹn hò sao hôm nay',
      ...(celebUpdated ? { updatedAt: phone.lastSyncedAt || now } : {}),
    },
    {
      id: 'billboard_daily',
      label: 'BXH & Billboard Ngày',
      updated: bbUpdated,
      detail: bbUpdated
        ? `Top ${bbDaily.length} Billboard Ngày (${phone.economy?.lastDailyBillboardCycleLabel || stamp.dateStr})`
        : 'Chưa đồng bộ chu kỳ BXH & Billboard hôm nay',
      ...(bbUpdated ? { updatedAt: phone.economy?.lastFullShowbizSyncAt || now } : {}),
    },
    {
      id: 'threads',
      label: 'Threads Toàn cầu',
      updated: threadsUpdated,
      detail: threadsUpdated
        ? `${threadsPosts.length} bài Threads (${worldThreadsCount} bài sao đa quốc gia) đã quét hôm nay`
        : `Đang có ${threadsPosts.length} bài — cần quét thêm bàn tán sao toàn cầu hôm nay`,
      ...(threadsUpdated ? { updatedAt: now } : {}),
    },
    {
      id: 'youtube_reaction',
      label: 'YouTube & Streamer Reaction',
      updated: ytReactionUpdated,
      detail: ytReactionUpdated
        ? `${reactionVideos.length} video Streamer Reaction đã cập nhật cho ${stamp.dateStr}`
        : `Hiện có ${reactionVideos.length} video reaction — chờ quét thêm hôm nay`,
      ...(ytReactionUpdated
        ? { updatedAt: phone.lastYoutubeReactionsUpdatedAt || now }
        : {}),
    },
    {
      id: 'daily_revenue',
      label: 'Doanh thu Phân phối Ngày',
      updated: revenueUpdated,
      detail: revenueUpdated && todayRevenue
        ? `Đã tổng hợp ${formatUsd(todayRevenue.totalUsd)} (${todayRevenue.releases.length} bản phát hành${todayRevenue.creditedToBalance ? ' · đã chốt Bank' : ' · chưa chốt Bank'})`
        : 'Chưa tổng hợp báo cáo doanh thu ngày hôm nay',
      ...(revenueUpdated && todayRevenue ? { updatedAt: todayRevenue.createdAt } : {}),
    },
    {
      id: 'x_social',
      label: 'Mạng xã hội X',
      updated: xUpdated,
      detail: xUpdated
        ? `${xPosts.length} bài đăng & trending hashtag X đã cập nhật hôm nay`
        : `Hiện có ${xPosts.length} bài X — chờ quét dòng thời gian hôm nay`,
      ...(xUpdated ? { updatedAt: now } : {}),
    },
    {
      id: 'reddit',
      label: 'Cộng đồng Reddit',
      updated: redditUpdated,
      detail: redditUpdated
        ? `${redditPosts.length} thread thảo luận Reddit đã cập nhật hôm nay`
        : `Hiện có ${redditPosts.length} thread Reddit — chờ quét subreddit hôm nay`,
      ...(redditUpdated ? { updatedAt: now } : {}),
    },
    {
      id: 'social_inbox',
      label: 'MXH, Tin nhắn & Thông báo',
      updated: socialUpdated,
      detail: socialUpdated
        ? `${(phone.posts || []).length} bài MXH · ${(phone.phoneNotifications || []).length} thông báo đã đồng bộ`
        : 'Chờ đồng bộ mốc ngày mới cho bảng tin MXH & thông báo',
      ...(socialUpdated ? { updatedAt: phone.lastSyncedAt || now } : {}),
    },
    {
      id: 'news',
      label: 'Báo chí & Tin tức Showbiz',
      updated: newsUpdated,
      detail: newsUpdated
        ? `${(phone.newsArticles || []).length} bài báo chí (${hasTodayNews ? 'đã có điểm tin hôm nay' : 'đã đồng bộ'})`
        : 'Chưa cập nhật điểm tin báo chí cho ngày hôm nay',
      ...(newsUpdated ? { updatedAt: phone.lastNewsUpdatedAt || now } : {}),
    },
    {
      id: 'economy_beef',
      label: 'Công ty, BĐS, Hợp đồng & Beef',
      updated: economyUpdated,
      detail: economyUpdated
        ? `${(phone.economy?.ventures || []).length} công ty/dự án · ${(phone.economy?.contracts || []).length} hợp đồng · ${(phone.beefs || []).filter((b) => b.status !== 'ended').length} beef đang nóng`
        : 'Chờ đồng bộ chu kỳ kinh tế, dự án & beef hôm nay',
      ...(economyUpdated ? { updatedAt: phone.lastSyncedAt || now } : {}),
    },
  ];

  const completedCount = modules.filter((m) => m.updated).length;

  return {
    dayKey,
    dateLabel: stamp.dateLabel,
    checkedAt: now,
    completedCount,
    totalCount: modules.length,
    modules,
  };
}

/**
 * Lưu hoặc cập nhật nhật ký kiểm tra cập nhật theo từng ngày (giữ tối đa 30 ngày gần nhất).
 */
export function recordDailyUpdateLog(
  phone: ShowbizPhoneState,
  snapshot: ShowbizDailySystemUpdateLog,
): ShowbizDailySystemUpdateLog[] {
  const existing = Array.isArray(phone.dailyUpdateLogs) ? phone.dailyUpdateLogs : [];
  const filtered = existing.filter((item) => item.dayKey !== snapshot.dayKey);
  return [snapshot, ...filtered]
    .sort((a, b) => {
      if (a.dayKey === snapshot.dayKey) return -1;
      if (b.dayKey === snapshot.dayKey) return 1;
      return (b.checkedAt || 0) - (a.checkedAt || 0);
    })
    .slice(0, 30);
}
