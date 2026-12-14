export type ViewName =
  | 'lobby'
  | 'setup'
  | 'chat'
  | 'config'
  | 'companion'
  | 'preset'
  | 'context'
  | 'data';

export type WorldGenreId =
  | 'slice_of_life'
  | 'different_life'
  | 'showbiz'
  | 'football'
  | 'webnovel'
  | 'tycoon'
  | 'tycoon_cashback'
  | 'sandbox_god'
  | 'beast_tamer'
  | 'real_world_sim'
  | 'huang_tian_hou_thu'
  | 'eidolon_vrmmo'
  | 'xianxia_vrmmo'
  | 'kairo_studio'
  | 'hong_kong'
  | 'esports'
  | 'hunter_jujutsu'
  | 'court_intrigue'
  | 'dong_kinh'
  | 'ancient'
  | 'xianxia'
  | 'xuanhuan'
  | 'one_piece'
  | 'pokemon'
  | 'apocalypse'
  | 'urban'
  | 'fantasy'
  | 'scifi';

export type DramaLevel = 'chill' | 'balanced' | 'intense';

export type ApocalypseSubMode =
  | 'ability_evolution'
  | 'hardcore_survival'
  | 'hybrid_base';

export type DouluoEraId = 'douluo_1' | 'douluo_2' | 'douluo_3';

export type WorldLaunchMode = 'ai_opening' | 'direct_chat';

export type ApiProtocol = 'openai' | 'auto' | 'gemini';
export type McSourceMode = 'custom' | 'canon';
export type McRoleType = 'transmigrator' | 'powerhouse' | 'custom';
export type DnSubTab = 'mc' | 'world' | 'npcs' | 'portraits' | 'relations';

export interface SafetySetting {
  category: string;
  threshold: string;
}

export type PresetGroupId =
  | 'style'
  | 'personal'
  | 'perspective'
  | 'intimacy'
  | 'appearance'
  | 'core';

export interface PresetModule {
  id: string;
  name: string;
  enabled: boolean;
  content: string;
  group?: PresetGroupId;
  isCustom?: boolean;
  isPersonalSlot?: boolean;
  isEmbeddedDefault?: boolean;
}

export type StoryImageTargetMode = 'scene' | 'npc' | 'mc' | 'custom';

export type BuiltInStoryImageStyle =
  | 'live_action_cinema'
  | 'neo_guofeng_impasto'
  | 'classic_impasto'
  | 'oil_painting'
  | 'anime_cg'
  | 'refined_realistic_cg'
  | 'rmji_high_cg'
  | 'cinema_still_ukiyoe'
  | 'cinema_still_vfx'
  | 'erliangjiu_manhua'
  | 'xianxia_exquisite'
  | 'xianxia_ink_wash'
  | '3d_ukiyoe'
  | 'xianxia_jade_flat'
  | 'character_sheet_multi'
  // Legacy IDs preserved for backward compatibility with older saves
  | 'cinematic'
  | 'anime'
  | 'watercolor'
  | 'realistic'
  | 'dark_fantasy'
  | 'custom';

export type StoryImageStyle = BuiltInStoryImageStyle | (string & {});

export type ImageCameraAngleId =
  | 'auto'
  | 'close_up'
  | 'medium_shot'
  | 'wide_shot'
  | 'low_angle'
  | 'high_angle'
  | 'over_shoulder'
  | 'dutch_angle';

export type ImageGridMode =
  | 'single'
  | 'grid_2'
  | 'grid_4'
  | 'character_sheet';

export type ImageGenerationMode =
  | 'scene'
  | 'portrait'
  | 'cinema_frame'
  | 'illustration'
  | 'custom';

export interface StoryImageStylePreset {
  id: StoryImageStyle;
  label: string;
  category: string;
  description: string;
  promptGuide: string;
  promptHint: string;
  isCustom?: boolean;
  isEmbeddedDefault?: boolean;
}

export interface ImageCameraAnglePreset {
  id: ImageCameraAngleId;
  label: string;
  description: string;
  promptGuide: string;
}

export type StoryImagePosition = 'opening' | 'middle' | 'ending';

export const STORY_IMAGE_POSITIONS: StoryImagePosition[] = [
  'opening',
  'middle',
  'ending',
];

export const STORY_IMAGE_POSITION_META: Record<
  StoryImagePosition,
  {
    label: string;
    shortLabel: string;
    badgeLabel: string;
    description: string;
    fileSlug: string;
  }
> = {
  opening: {
    label: 'Khung đầu · Mở cảnh',
    shortLabel: 'Khung đầu',
    badgeLabel: 'Mở cảnh',
    description: 'Khung cảnh, không gian, thời điểm và ánh sáng mở đầu lượt truyện.',
    fileSlug: 'khung_dau',
  },
  middle: {
    label: 'Khung giữa · Tương tác',
    shortLabel: 'Khung giữa',
    badgeLabel: 'Tương tác',
    description: 'Hành động, biểu cảm hoặc tương tác giữa các nhân vật theo diễn biến.',
    fileSlug: 'khung_giua',
  },
  ending: {
    label: 'Khung cuối · Kết mở',
    shortLabel: 'Khung cuối',
    badgeLabel: 'Kết mở',
    description: 'Khoảnh khắc kết mở, góc nhìn hoặc chi tiết gợi mở cho lựa chọn kế tiếp.',
    fileSlug: 'khung_cuoi',
  },
};

export type AiTaskSlotId =
  | 'suggestions'
  | 'referenceCheck'
  | 'fanfic'
  | 'utility'
  | 'showbizPhone';

export interface AiTaskModelSlots {
  /** Model riêng cho nút AI gợi ý lượt đi */
  suggestions?: string;
  /** Model riêng (hỗ trợ Vision) cho Đối chiếu ảnh mẫu người thật & Khóa nhận diện */
  referenceCheck?: string;
  /** Model riêng cho AI Đồng nhân (Phân tích tác phẩm, Hành trình Anime, Tra cứu ĐN) */
  fanfic?: string;
  /** Model riêng cho các tác vụ AI phụ khác (Trí nhớ/Tóm tắt, Hồ sơ NPC, Dựng thế giới) */
  utility?: string;
  /** Model riêng cho tính năng Điện thoại Showbiz (DM, Chat nhóm, MXH) */
  showbizPhone?: string;
}

export interface ShowbizPhoneApiConfig {
  /** URL endpoint riêng cho Điện thoại Showbiz; để trống sẽ tự dùng proxyUrl chung */
  proxyUrl?: string;
  /** API key riêng cho Điện thoại Showbiz; để trống sẽ tự dùng proxyKey chung */
  proxyKey?: string;
  /** Model riêng cho Điện thoại Showbiz; để trống sẽ tự dùng taskModels.showbizPhone hoặc model chung */
  model?: string;
  /** Giao thức API riêng ('openai' | 'auto' | 'gemini'); để trống sẽ tự dùng apiProtocol chung */
  apiProtocol?: ApiProtocol | '';
  /** Đi qua /api/proxy của server để tránh lỗi CORS (mặc định dùng theo cấu hình chung) */
  useServerProxy?: boolean;
}

export type ShowbizAccountType =
  | 'artist'
  | 'celebrity'
  | 'gossip'
  | 'media'
  | 'paparazzi'
  | 'fanpage'
  | 'brand'
  | 'user'
  | 'npc';

export type ShowbizCommentGroup =
  | 'fan'
  | 'netizen'
  | 'media'
  | 'paparazzi'
  | 'brand'
  | 'npc'
  | 'mc';

export type ShowbizIncomingSource =
  | 'friend'
  | 'npc'
  | 'friend_group'
  | 'family_group'
  | 'fan'
  | 'stranger'
  | 'page';

export type ShowbizContactChannel = 'known' | 'fan' | 'stranger' | 'page';

export type ShowbizGroupCategory = 'friends' | 'family' | 'work' | 'other';

export interface ShowbizPhoneContact {
  id: string;
  name: string;
  handle: string;
  role?: string;
  bio?: string;
  avatarData?: string;
  relation?: string;
  source: 'save_npc' | 'manual';
  /** Phân luồng nguồn liên hệ (Người quen hay Fan / Người lạ / Page gửi tin đến) */
  contactChannel?: ShowbizContactChannel;
  /** Số tin nhắn DM đến chưa đọc của liên hệ này */
  unreadCount?: number;
  verified?: boolean;
  /** Số lượng người theo dõi hiện tại (ưu tiên số liệu thật ngoài đời cho người nổi tiếng) */
  followers?: number;
  /** Biến động follower gần nhất do sự kiện lớn (+tăng / -giảm) */
  followerDelta?: number;
  /** Lý do / sự kiện lớn gần nhất làm thay đổi số follower */
  followerEventReason?: string;
  /** Thời điểm cập nhật biến động follower gần nhất */
  followerUpdatedAt?: number;
  /** Danh sách mã sự kiện đã tính biến động để tránh cộng/trừ lặp */
  appliedFollowerEventIds?: string[];
  addedAt: number;
  lastActiveAt?: number;
  /** Tóm tắt trí nhớ dài hạn đã lưu từ các cuộc trò chuyện DM / Chat nhóm với NPC này */
  memoryNotes?: string[];
  lastMemorySavedAt?: number;
}

export type ShowbizDmDeliveryMode =
  | 'normal'
  | 'delayed'
  | 'no_reply'
  | 'proxy_reply';

export interface ShowbizPhoneMessage {
  id: string;
  senderId: string; // 'mc' or contact.id
  senderName: string;
  text: string;
  createdAt: number;
  isMc?: boolean;
  liked?: boolean;
  likedAt?: number;
  /** Nguồn tin nhắn chủ động gửi tới (bạn rủ đi chơi, NPC, nhóm gia đình/bạn bè, fan/người lạ/page) */
  incomingSource?: ShowbizIncomingSource;
  /** Thông báo hệ thống/trạng thái gửi tin (VD: chưa xem / không thể trả lời do chấn thương, mất liên lạc) */
  isSystemNotice?: boolean;
  /** Nhịp phản hồi đồng bộ với tình trạng thực tế trong mạch truyện */
  deliveryMode?: ShowbizDmDeliveryMode;
  /** Ghi chú ngắn về tình trạng phản hồi (VD: "Phản hồi trễ giữa giờ quay", "Quản lý cầm máy trả lời thay") */
  deliveryNote?: string;
  /** Tên / vai trò người cầm máy trả lời thay khi nhân vật chính của đoạn chat gặp sự cố */
  proxySenderName?: string;
  /** Thời điểm đối phương đã đọc tin nhắn (dùng cho cơ chế siêu sao "Đã xem" không rep) */
  seenAt?: number;
  /** Đánh dấu tin nhắn chỉ được Đã xem (Seen) mà không có phản hồi ngay */
  seenOnly?: boolean;
  /** Mốc thời gian trong game (tổng số phút từ storyClock) tại lúc gửi tin */
  storyClockMinutes?: number;
  /** Nhãn ngày/giờ trong game tại lúc gửi tin (VD: "15/06/2025 · 20:15") */
  storyDateLabel?: string;
}

export interface ShowbizPhoneGroup {
  id: string;
  name: string;
  topic?: string;
  memberIds: string[];
  messages: ShowbizPhoneMessage[];
  createdAt: number;
  updatedAt: number;
  lastMemorySavedAt?: number;
  /** Phân loại nhóm (nhóm bạn bè, nhóm gia đình, công việc...) */
  groupCategory?: ShowbizGroupCategory;
  /** Số tin nhắn nhóm đến chưa đọc */
  unreadCount?: number;
}

export interface ShowbizPhoneComment {
  id: string;
  authorId: string; // 'mc' or contact.id or synthetic fan/media/brand id
  authorName: string;
  authorHandle?: string;
  authorGroup?: ShowbizCommentGroup;
  authorBadge?: string;
  likes?: number;
  text: string;
  createdAt: number;
  isMc?: boolean;
  replyToCommentId?: string;
  replyToAuthorName?: string;
  replyToHandle?: string;
}

export interface ShowbizPostSharedNews {
  articleId: string;
  headline: string;
  subheadline?: string;
  sourceOutlet: string;
  category: ShowbizNewsCategory;
  publishedLabel: string;
  accentGradient?: string;
  thumbnailData?: string;
}

export type ShowbizPostPhotoFrameStyle =
  | 'mirror_selfie'
  | 'cafe_street'
  | 'backstage_ootd'
  | 'studio_snippet'
  | 'supercar_streetwear'
  | 'tour_schedule';

export interface ShowbizPostPhotoFrame {
  style: ShowbizPostPhotoFrameStyle;
  title: string;
  sceneDescription: string;
  moodTag?: string;
  accentGradient?: string;
}

export interface ShowbizVisualImageMeta {
  /** Loại vật thể / chủ đề ảnh (VD: Giày Sneaker, Áo Hoodie, Outfit thảm đỏ, Ảnh bìa Single...) */
  objectType?: string;
  /** Bảng màu / phối màu chủ đạo (VD: Trắng kem phối đỏ rượu & đế gum) */
  colors?: string;
  /** Chất liệu / kiểu dáng / phong cách (VD: Da lộn, streetwear tối giản, phom chunky) */
  styleOrMaterial?: string;
  /** Chi tiết nổi bật / nhận diện (VD: Logo thêu gót, dây bản to, chữ ký trên lưỡi gà) */
  keyDetails?: string;
  /** Ghi chú ngắn của người dùng hoặc tiêu đề ảnh */
  caption?: string;
  /** Tên file / tham chiếu ảnh */
  imageRef?: string;
}

export interface ShowbizPhonePost {
  id: string;
  authorId: string; // 'mc' or contact.id or synthetic media/gossip/celeb id
  authorName: string;
  authorHandle: string;
  authorRole?: string;
  authorType?: ShowbizAccountType;
  authorAvatarData?: string;
  verified?: boolean;
  authorFollowers?: number;
  authorFollowerDelta?: number;
  isMc?: boolean;
  content: string;
  imageData?: string;
  /** Ảnh bìa thumbnail nén siêu nhẹ (~6-14KB) để hiển thị tức thì và giữ nguyên sau khi reload trên mobile */
  coverThumbData?: string;
  imageCaption?: string;
  /** Metadata hình ảnh có cấu trúc để NPC / bình luận / cốt truyện nhận diện chính xác vật thể, màu sắc & chi tiết */
  imageMeta?: ShowbizVisualImageMeta;
  imageUpdatedAt?: number;
  locationTag?: string;
  hashtags?: string[];
  /** Bài báo được Main chia sẻ về trang cá nhân / bảng tin MXH */
  sharedNews?: ShowbizPostSharedNews;
  /** Khung ảnh mô phỏng đời sống / studio / selfie của nghệ sĩ trên trang cá nhân */
  photoFrame?: ShowbizPostPhotoFrame;
  likes: number;
  likedByMc?: boolean;
  shares?: number;
  sharedByMc?: boolean;
  comments: ShowbizPhoneComment[];
  createdAt: number;
  lastRefreshedAt?: number;
  bridgedToStoryAt?: number;
  /** Đánh dấu bài đăng thuộc nhóm tin đồn / scandal / drama showbiz để hỗ trợ nút Ẩn/Hiện drama */
  isDrama?: boolean;
  /** Số bình luận mới chưa đọc từ NPC/fan trên bài đăng của Main */
  unreadCommentCount?: number;
  /** Mốc thời gian trong game (tổng số phút từ storyClock) tại lúc đăng */
  storyClockMinutes?: number;
  /** Nhãn ngày/giờ trong game (VD: "15/06/2025 · 20:15") */
  storyDateLabel?: string;
  /** Khóa ngày trong game dạng YYYY-MM-DD để phát hiện sang ngày mới */
  storyDayKey?: string;
}

export type ShowbizWallpaperThemeId =
  | 'dawn_rooftop'
  | 'daylight_studio'
  | 'golden_sunset'
  | 'seoul_neon'
  | 'midnight_velvet'
  | 'concert_spotlight'
  | 'drama_storm'
  | 'luxury_champagne';

export interface ShowbizWallpaperConfig {
  mode: 'auto' | 'preset' | 'custom';
  presetId?: ShowbizWallpaperThemeId;
  /** Data URL hoặc khóa media:<id> do người dùng chọn riêng cho ảnh nền điện thoại */
  customImageData?: string;
  /** Khóa ảnh nền hiện tại để không tự động đổi theo giờ/bối cảnh */
  locked?: boolean;
  lastAutoThemeId?: ShowbizWallpaperThemeId;
  lastAutoReason?: string;
}

export type ShowbizMusicChartBoard =
  | 'billboard'
  | 'billboard_daily'
  | 'melon'
  | 'albums';

export interface ShowbizMusicChartEntry {
  id: string;
  board: ShowbizMusicChartBoard;
  rank: number;
  prevRank: number;
  peakRank: number;
  weeksOnChart: number;
  title: string;
  artist: string;
  isStoryArtist?: boolean;
  /** True ONLY when this chart entry belongs to Main (never for NPC/celebrity save artists) */
  isMcTrack?: boolean;
  contactId?: string;
  streamsLabel: string;
  trendScore: number;
  storyNote?: string;
  /** Lượt stream thực tế của chu kỳ hiện tại (VD: lượt nghe ngày trên Billboard Ngày) */
  dailyStreams?: number;
  /** Lượt stream ở chu kỳ cập nhật trước đó để tính chính xác tăng/giảm */
  prevDailyStreams?: number;
  /** Chênh lệch stream tuyệt đối so với chu kỳ trước (dương = tăng, âm = giảm) */
  streamDelta?: number;
  /** Phần trăm biến động stream so với chu kỳ trước (VD: +12.4 hoặc -3.8) */
  streamDeltaPct?: number;
  /** Số ngày trụ hạng (cho Billboard Ngày) */
  daysOnChart?: number;
  /** Lịch sử stream qua các chu kỳ cập nhật truyện gần nhất (tối đa 8 mốc) */
  streamHistory?: number[];
  /** Nhãn chu kỳ cập nhật truyện gần nhất */
  lastCycleLabel?: string;
  /** URL ảnh bìa đĩa đơn/album từ iTunes Search API (0 KB, lưu trực tiếp) */
  coverUrl?: string;
  /** Ảnh bìa đầy đủ hoặc avatar nén cho bài hát của Main */
  coverAvatarData?: string;
  /** Ảnh bìa thumbnail nén siêu nhẹ cho bài hát tự tạo của Main */
  coverThumbData?: string;
  /** Mô tả ngắn + metadata hình ảnh ảnh bìa để đồng bộ truyện & BXH */
  coverDescription?: string;
  coverMeta?: ShowbizVisualImageMeta;
  /** Nghệ sĩ kết hợp (ft.) nếu có */
  featuringArtist?: string;
  /** Liên kết với bản phát hành / track cụ thể của Main */
  releaseId?: string;
  trackId?: string;
  /** Tên Album / Mixtape / EP gốc khi một track lẻ trong dự án lọt BXH ca khúc */
  parentReleaseTitle?: string;
  /** Số lượng ca khúc (trên BXH Album / Mixtape) */
  trackCount?: number;
  /** Phân loại dự án (mixtape / album / ep / single...) */
  releaseType?: ShowbizMusicReleaseType;
}

export type ShowbizMarketAssetKind = 'stock' | 'crypto';

export interface ShowbizMarketAsset {
  id: string;
  symbol: string;
  name: string;
  kind: ShowbizMarketAssetKind;
  sector: string;
  priceUsd: number;
  prevPriceUsd: number;
  changePct: number;
  history: number[];
  storyDriver?: string;
  isStoryLinked?: boolean;
}

export interface ShowbizPortfolioHolding {
  assetId: string;
  symbol: string;
  quantity: number;
  avgCostUsd: number;
  updatedAt: number;
}

export type ShowbizBankAccountMode = 'personal' | 'company';

export type ShowbizBankTransactionType =
  | 'income'
  | 'expense'
  | 'trade_buy'
  | 'trade_sell'
  | 'business_invest'
  | 'business_profit'
  | 'story_sync';

export interface ShowbizBankTransaction {
  id: string;
  account: ShowbizBankAccountMode;
  type: ShowbizBankTransactionType;
  title: string;
  amountUsd: number;
  note?: string;
  createdAt: number;
}

export type ShowbizBusinessCategory =
  | 'music_project'
  | 'fashion_brand'
  | 'venue_studio'
  | 'live_event'
  | 'media_tech';

export type ShowbizFashionProductType =
  | 'shoes'
  | 'tops'
  | 'bottoms_set'
  | 'accessories'
  | 'custom';

export type ShowbizLabCategory = 'footwear' | 'apparel' | 'jewelry';

export type ShowbizProductTier = 'gr' | 'limited' | 'collab';

export interface ShowbizFashionExpertMemberNote {
  role: string;
  expertName: string;
  score: number;
  comment: string;
}

export interface ShowbizFashionExpertReview {
  overallScore: number;
  grade: 'S' | 'A' | 'B' | 'C' | 'D';
  verdictLabel: string;
  summary: string;
  panelNotes: ShowbizFashionExpertMemberNote[];
  risks: string[];
  suggestions: string[];
  demandBoostDelta: number;
  reviewedAt: number;
}

export interface ShowbizVentureProductItem {
  id: string;
  name: string;
  productType: ShowbizFashionProductType;
  /** Nhóm sản phẩm Wavys LAB (Footwear / Apparel / Jewelry) — optional để tương thích save cũ */
  labCategory?: ShowbizLabCategory;
  /** Phân hạng sản phẩm: Bản Thương Mại (GR) / Bản Giới Hạn (Limited) / Collab */
  tier?: ShowbizProductTier;
  /** Dòng phụ cụ thể (VD: Sneaker, Boots, Loafer, Hoodie, Tee, Jacket, Set...) */
  subStyle?: string;
  /** Loại món / Loại trang sức / Loại giày nhập trực tiếp */
  itemTypeLabel?: string;
  /** Phom dáng tự do (Apparel / Footwear) */
  silhouetteFit?: string;
  /** Chi tiết cấu trúc & phối/giày liên kết (Apparel / Footwear) */
  structureOrLinkedPair?: string;
  /** ID mẫu giày Footwear đang có trong BST / Wavys LAB được liên kết với mẫu Apparel */
  linkedFootwearId?: string;
  /** Tên mẫu giày Footwear liên kết (hiển thị trên thẻ mẫu, mạch truyện, MXH) */
  linkedFootwearName?: string;
  /** Kích thước / chi tiết khắc (Jewelry) */
  sizeOrEngraving?: string;
  unitPriceUsd: number;
  unitCostUsd: number;
  batchQty: number;
  soldQty: number;
  /** Ngân sách Marketing phân bổ cho mẫu ($) */
  marketingCostUsd?: number;
  /** Chi phí vận hành / kỳ phân bổ cho mẫu ($) */
  operatingCostPerCycleUsd?: number;
  imageData?: string;
  thumbData?: string;
  imageMeta?: ShowbizVisualImageMeta;
  /** Nguồn tạo mẫu: mẫu có sẵn thêm nhanh hay Wavy tự thiết kế */
  origin?: 'quick_catalog' | 'custom_design' | 'manual';
  /** Chất liệu vải / bề mặt / hoàn thiện kim loại */
  material?: string;
  /** Phong cách / vibe thiết kế */
  styleVibe?: string;
  /** Bảng màu / phối màu / họa tiết */
  colorPattern?: string;
  /** Mô tả ý tưởng / câu chuyện thiết kế */
  conceptNote?: string;
  /** Kết quả đánh giá từ hội đồng chuyên gia trước khi đưa ra thị trường */
  expertReview?: ShowbizFashionExpertReview;
  /** Ngày trong truyện lúc mở bán mẫu */
  releasedStoryDate?: string;
  /** Trạng thái phát hành: 'unreleased' (chưa mở bán / chờ ra mắt) | 'released' (đã mở bán chính thức) */
  releaseStatus?: 'unreleased' | 'released';
  /** Khóa cứng trạng thái tiêu thụ (khóa sold-out hoặc chặn tự động bán khi nạp save / đồng bộ ngày) */
  salesLocked?: boolean;
  /** Nhà mốt / Thương hiệu được gán khi đưa sản phẩm ra thị trường */
  fashionHouseId?: string;
  fashionHouseName?: string;
}

export interface ShowbizBusinessVenture {
  id: string;
  name: string;
  category: ShowbizBusinessCategory;
  account: ShowbizBankAccountMode;
  /** Mã đợt phát hành / mã BST (VD: BST-FW26-01) */
  dropCode?: string;
  /** Ghi chú bối cảnh / ý tưởng chung của BST / Drop */
  dropConceptNote?: string;
  /** Dòng sản phẩm chính nếu là Thời trang / BST */
  fashionLine?: ShowbizFashionProductType;
  /** Nhà mốt / thương hiệu liên kết cho dự án thời trang */
  fashionHouseId?: string;
  fashionHouseName?: string;
  /** Danh sách các mẫu sản phẩm cụ thể trong dự án / BST (giày, áo, quần, phụ kiện...) */
  items?: ShowbizVentureProductItem[];
  /** Giới hạn số lượng mẫu tối đa (SKU cap) mỗi dự án */
  maxProductSlots?: number;
  /** Giới hạn tổng số lượng sản xuất tối đa (edition cap) mỗi dự án */
  maxTotalUnitsCap?: number;
  /** Tổng chi phí sản xuất / nhập lô ban đầu */
  productionCostUsd?: number;
  /** Chi phí vận hành định kỳ (kho bãi, nhân sự, quảng bá) mỗi kỳ/ngày chốt */
  operatingCostPerCycleUsd?: number;
  /** Ngân sách marketing ban đầu */
  marketingCostUsd?: number;
  /** Tổng doanh thu gộp thực tế đã ghi nhận */
  totalRevenueUsd?: number;
  /** Tổng chi phí vận hành thực tế đã khấu trừ qua các kỳ */
  totalOperatingCostUsd?: number;
  /** Điểm sức mua / độ hot AI ước tính (0-100) */
  aiDemandScore?: number;
  /** Nhận định ngắn của AI về giá bán & sức tiêu thụ */
  aiProjectionNote?: string;
  /** Các khóa ngày trong game (YYYY-MM-DD) hoặc khóa kỳ đã chốt để chống cộng trùng tiền */
  settledDayKeys?: string[];
  lastSettledStoryDayKey?: string;
  /** Ảnh đại diện BST / dự án và metadata hình ảnh để NPC & Truyện nhận diện chính xác */
  coverImageData?: string;
  coverThumbData?: string;
  imageMeta?: ShowbizVisualImageMeta;
  investedUsd: number;
  valuationUsd: number;
  monthlyYieldPct: number;
  riskLevel: 'low' | 'medium' | 'high';
  status: 'active' | 'paused' | 'exited';
  cyclesSettled: number;
  totalProfitUsd: number;
  lastCycleNetUsd?: number;
  lastStoryImpact?: string;
  createdAt: number;
  updatedAt: number;
}

export type ShowbizRealEstateRegionTag =
  | 'us_la'
  | 'korea'
  | 'japan'
  | 'china'
  | 'europe'
  | 'other';

export interface PersonalRealEstateItem {
  id: string;
  name: string;
  propertyType: 'penthouse' | 'villa' | 'apartment' | 'studio_building' | 'land' | 'commercial' | 'other';
  location: string;
  country?: string;
  city?: string;
  regionTag?: ShowbizRealEstateRegionTag;
  estimatedValueUsd: number;
  purchasePriceUsd?: number;
  monthlyIncomeUsd?: number;
  note?: string;
  lawyerDelegated?: boolean;
  lawyerNote?: string;
  acquiredAt?: number;
  imageData?: string;
}

export interface PersonalGarageVehicle {
  id: string;
  name: string;
  brand: string;
  vehicleType: 'supercar' | 'luxury_sedan' | 'luxury_coupe' | 'suv' | 'sports' | 'motorcycle' | 'van' | 'other';
  estimatedValueUsd: number;
  purchasePriceUsd?: number;
  color?: string;
  plateNumber?: string;
  note?: string;
  acquiredAt?: number;
  imageData?: string;
}

export type PersonalStudioEquipmentSlotType =
  | 'mic'
  | 'mixer'
  | 'acoustic'
  | 'mastering'
  | 'instrument'
  | 'catalog'
  | 'other';

export interface PersonalStudioEquipmentItem {
  id: string;
  name: string;
  category: 'studio' | 'equipment' | 'catalog' | 'instrument' | 'rights' | 'other';
  estimatedValueUsd: number;
  note?: string;
  imageData?: string;
  /** Loại khe lắp đặt trong Phòng thu Studio */
  slotType?: PersonalStudioEquipmentSlotType;
  /** Đang được trang bị/lắp đặt trực tiếp trong Phòng thu Studio */
  equippedInStudio?: boolean;
  /** Điểm cộng chất lượng âm thanh tổng khi trang bị */
  audioQualityBonus?: number;
  /** Điểm cộng kỹ thuật Mix */
  mixBonus?: number;
  /** Điểm cộng kỹ thuật Master */
  masterBonus?: number;
  /** Điểm cộng Phối khí / Sáng tác */
  arrangementBonus?: number;
}

export interface ShowbizStudioWavFile {
  id: string;
  title: string;
  fileName: string;
  genre: string;
  lyrics: string;
  lyricBarPresetId?: ShowbizLyricBarPresetId;
  lyricBarFocusText?: string;
  durationMinutes: number;
  durationLabel: string;
  recordedAt: number;
  storyTimeLabel?: string;
  audioQualityScore: number;
  mixStatus: 'raw' | 'mixed';
  masterStatus: 'unmastered' | 'mastered';
  arrangementStatus: 'draft' | 'arranged';
  arrangementNote?: string;
  studioNameSnapshot?: string;
  studioValueAtRecordUsd?: number;
  equippedGearNames?: string[];
  /** Ảnh bìa chính và thumbnail nén nhẹ gắn với file .wav từ Phòng thu */
  coverAvatarData?: string;
  coverThumbData?: string;
  coverDescription?: string;
  coverMeta?: ShowbizVisualImageMeta;
  /** Nghệ sĩ góp giọng / kết hợp (ft.) và vai trò/đoạn ft */
  featuringArtist?: string;
  featuringRole?: string;
  linkedContractId?: string;
  releasedToDistro?: boolean;
  releaseId?: string;
  bridgedToStory?: boolean;
}

export interface CharacterPersonalAssets {
  /** Tổng tài sản ròng khai báo / tính toán (USD). Nếu không nhập tay sẽ tự cộng tiền mặt + BĐS + Garage + Thiết bị/Studio/Catalog */
  netWorthUsd?: number;
  /** Tiền mặt cá nhân hiện có (USD) */
  cashUsd: number;
  /** Bất động sản đang sở hữu */
  realEstate: PersonalRealEstateItem[];
  /** Xe trong Garage */
  garage: PersonalGarageVehicle[];
  /** Thiết bị / Studio / Catalog bản quyền nhạc */
  equipmentCatalog: PersonalStudioEquipmentItem[];
  /** Ghi chú thêm về tài sản hoặc nguồn thu nhập */
  assetNotes?: string;
}

export type ShowbizContractPartnerType =
  | 'brand'
  | 'fashion_house'
  | 'artist_collab';

export type ShowbizContractPartnerTier =
  | 'indie'
  | 'mid_tier'
  | 'major'
  | 'luxury_global';

export type ShowbizContractStatus =
  | 'offer'
  | 'negotiating'
  | 'active'
  | 'completed'
  | 'declined'
  | 'cancelled';

export interface ShowbizContractDeliverable {
  id: string;
  label: string;
  done: boolean;
  completedAt?: number;
  /** Thời gian ước tính để hoàn thành mốc công việc này (phút) */
  durationMinutes?: number;
}

export type ShowbizEventCategory =
  | 'gala'
  | 'fashion_week'
  | 'music_festival'
  | 'awards_show'
  | 'film_festival';

export type ShowbizEventInvitationStatus =
  | 'invited'
  | 'accepted'
  | 'completed'
  | 'declined';

export interface ShowbizEventMilestone {
  id: string;
  phase: 'travel_prep' | 'main_event' | 'afterparty_return';
  title: string;
  description: string;
  location: string;
  durationMinutes: number;
  done: boolean;
  completedAt?: number;
  featuredCelebrities?: string[];
}

export interface ShowbizEventInvitation {
  id: string;
  eventKey: string;
  name: string;
  category: ShowbizEventCategory;
  city: string;
  venue: string;
  /** Tháng diễn ra thực tế (1..12) & nhãn ngày dự kiến */
  eventMonth: number;
  eventDateLabel: string;
  /** Lý do được mời (BXH, đại diện thương hiệu, quan hệ nghệ sĩ...) */
  inviteReason: string;
  invitedBy: string;
  managerName: string;
  dressCodeOrRole: string;
  status: ShowbizEventInvitationStatus;
  fameBoostFollowers: number;
  fameBoostListeners: number;
  appearanceFeeUsd?: number;
  milestones: ShowbizEventMilestone[];
  originCity?: string;
  createdAt: number;
  updatedAt: number;
  acceptedAt?: number;
  completedAt?: number;
}

export interface ShowbizManagerProfile {
  name: string;
  roleTitle: string;
  agencyName?: string;
  source: 'story' | 'contact' | 'chart_ecosystem' | 'auto_region' | 'custom';
  pinnedByUser?: boolean;
  contactId?: string;
  updatedAt?: number;
}

export type ShowbizContractNegotiationStatus =
  | 'idle'
  | 'in_progress'
  | 'final_offer'
  | 'agreed'
  | 'declined';

export interface ShowbizContractNegotiationMessage {
  id: string;
  round: number;
  sender: 'manager' | 'partner' | 'mc';
  senderName: string;
  text: string;
  proposedValueUsd?: number;
  proposedUpfrontUsd?: number;
  proposedRoyaltyPct?: number;
  createdAt: number;
}

export interface ShowbizContractOfferTerms {
  totalValueUsd: number;
  upfrontUsd: number;
  royaltyPct?: number;
  termsSummary: string;
  updatedAt: number;
}

export interface ShowbizContractItem {
  id: string;
  partnerType: ShowbizContractPartnerType;
  partnerName: string;
  partnerTier: ShowbizContractPartnerTier;
  partnerRegion?: ShowbizRegionId;
  partnerContactId?: string;
  categoryLabel: string;
  roleTitle: string;
  /** Quản lý tiếp nhận liên hệ từ đối tác rồi báo lại cho Main */
  managerName: string;
  managerRole?: string;
  /** Mô tả cách đối tác chủ động liên hệ với quản lý trước */
  partnerOutreachNote: string;
  /** Tin nhắn quản lý báo lại cho Main kèm đánh giá thực tế */
  managerBrief: string;
  termsSummary: string;
  totalValueUsd: number;
  initialOfferUsd: number;
  upfrontUsd: number;
  paidUsd: number;
  royaltyPct?: number;
  account: ShowbizBankAccountMode;
  status: ShowbizContractStatus;
  progressPct: number;
  durationTurns: number;
  turnsElapsed: number;
  negotiationRounds: number;
  /** Tiến trình đàm phán lưu vĩnh viễn theo từng hợp đồng */
  currentRound?: number;
  negotiationStatus?: ShowbizContractNegotiationStatus;
  latestOfferTerms?: ShowbizContractOfferTerms;
  negotiationMessages?: ShowbizContractNegotiationMessage[];
  deliverables: ShowbizContractDeliverable[];
  fameBoostFollowers: number;
  fameBoostListeners: number;
  stockImpactPct: number;
  region: ShowbizRegionId;
  createdAt: number;
  updatedAt: number;
  signedAt?: number;
  completedAt?: number;
  lastProgressNote?: string;
  /** Dữ liệu chuyên biệt cho hợp tác âm nhạc Featuring (ft.) đồng bộ 2 chiều Truyện <-> Phone */
  featuringArtist?: string;
  featuringRole?: string;
  linkedTrackTitle?: string;
  linkedWavId?: string;
  linkedReleaseId?: string;
  sourceOrigin?: 'phone' | 'story' | 'manual';
}

export type FlagshipBranchStatus = 'active' | 'paused' | 'preparing' | 'closed';
export type FlagshipStoreTier = 'flagship' | 'concept_store' | 'popup_atelier';
export type FlagshipRegionCode =
  | 'us'
  | 'korea'
  | 'japan'
  | 'europe'
  | 'china_asia'
  | 'vietnam'
  | 'other';

export interface FlagshipOpeningGuest {
  id: string;
  name: string;
  handle?: string;
  role: string;
  followers?: number;
  source: 'contact' | 'directory' | 'custom';
  feeUsd: number;
  hypeImpact: number;
}

export interface FlagshipOpeningEvent {
  id: string;
  branchId: string;
  branchName: string;
  cityLabel: string;
  eventType: 'grand_opening' | 'reopening' | 'capsule_launch';
  title: string;
  guests: FlagshipOpeningGuest[];
  totalEventCostUsd: number;
  hypeGain: number;
  mediaReachEstimate: number;
  storyDateLabel?: string;
  storyDayKey?: string;
  pushedToStory?: boolean;
  publishedToMxh?: boolean;
  note?: string;
  createdAt: number;
}

export interface FlagshipMonthlyReport {
  id: string;
  monthKey: string;
  monthLabel: string;
  branchId: string;
  branchName: string;
  cityLabel: string;
  unitsSold: number;
  grossRevenueUsd: number;
  rentUsd: number;
  operatingCostUsd: number;
  netCashflowUsd: number;
  hypeAtSettlement: number;
  account: ShowbizBankAccountMode;
  settledAt: number;
}

export interface ShowbizFlagshipBranch {
  id: string;
  name: string;
  city: string;
  district: string;
  country: string;
  regionCode: FlagshipRegionCode;
  storeTier: FlagshipStoreTier;
  status: FlagshipBranchStatus;
  account: ShowbizBankAccountMode;
  setupDepositUsd: number;
  monthlyRentUsd: number;
  monthlyOperatingUsd: number;
  capacityUnits: number;
  /** Nếu rỗng/undefined: phân bổ tất cả sản phẩm đã mở bán của Wavys LAB / Main */
  allocatedVentureIds?: string[];
  hypeScore: number;
  footfallMultiplier: number;
  openingCompleted: boolean;
  lastOpeningAt?: number;
  lastSettledMonthKey?: string;
  settledMonthKeys?: string[];
  totalUnitsSold: number;
  totalGrossRevenueUsd: number;
  totalRentPaidUsd: number;
  totalOperatingPaidUsd: number;
  totalNetProfitUsd: number;
  monthsSettled: number;
  lastSettlementSummary?: string;
  createdAt: number;
  updatedAt: number;
}

export interface ShowbizEconomyState {
  billboard: ShowbizMusicChartEntry[];
  /** BXH Billboard Ngày — cập nhật biến động tăng/giảm stream theo từng chu kỳ của truyện */
  billboardDaily?: ShowbizMusicChartEntry[];
  /** Khóa chu kỳ truyện gần nhất đã chốt cho Billboard Ngày (dayKey + turnCount) */
  lastDailyBillboardCycleKey?: string;
  /** Nhãn ngày/chu kỳ cập nhật gần nhất của Billboard Ngày */
  lastDailyBillboardCycleLabel?: string;
  /** Số chu kỳ cập nhật Billboard Ngày đã ghi nhận */
  dailyBillboardCycleCount?: number;
  melon: ShowbizMusicChartEntry[];
  /** BXH Album / Mixtape (Billboard 200 / Album Chart) tách riêng khỏi BXH Ca khúc */
  albums?: ShowbizMusicChartEntry[];
  marketAssets: ShowbizMarketAsset[];
  holdings: ShowbizPortfolioHolding[];
  personalBalanceUsd: number;
  companyBalanceUsd: number;
  companyName: string;
  /** Chỉ mở niêm yết cổ phiếu thương hiệu của Main sau khi đã thành lập công ty trong truyện hoặc đăng ký */
  companyFounded?: boolean;
  companyFoundedAt?: number;
  companyTicker?: string;
  companyInitialSharePriceUsd?: number;
  companyFoundedSource?: 'story' | 'manual';
  bankCardLast4: string;
  transactions: ShowbizBankTransaction[];
  ventures: ShowbizBusinessVenture[];
  /** Hồ sơ quản lý tiếp nhận lời mời nhãn hàng / nhà mốt / nghệ sĩ và báo lại cho Main */
  managerProfile?: ShowbizManagerProfile;
  /** Danh sách lời mời, đàm phán, hợp đồng đang hiệu lực và lịch sử hợp đồng */
  contracts?: ShowbizContractItem[];
  /** Tủ đồ & trang bị thời trang, phụ kiện, đồng hồ, trang sức của Main */
  wardrobe?: ShowbizWardrobeItem[];
  /** Danh sách sản phẩm thời trang Main đã phát hành được gán tự động vào cửa hàng nhà mốt */
  publishedFashionShopProducts?: ShowbizPublishedShopProduct[];
  /** Hệ thống chi nhánh Cửa hàng Flagship / Concept Store toàn cầu của Wavys LAB / Main */
  flagshipBranches?: ShowbizFlagshipBranch[];
  /** Lịch sử sự kiện cắt băng khai trương & khách mời nổi tiếng của các chi nhánh Flagship */
  flagshipOpeningEvents?: FlagshipOpeningEvent[];
  /** Báo cáo doanh thu bán lẻ & chi phí thuê/vận hành định kỳ hàng tháng của các chi nhánh Flagship */
  flagshipMonthlyReports?: FlagshipMonthlyReport[];
  /** Tổng số tiền giải ngân hợp đồng tích lũy (bảo toàn khi migrate save cũ) */
  totalDisbursedUsd?: number;
  /** Thư mời Sự kiện & Lễ hội lớn theo đúng lịch thực tế (Met Gala, Fashion Week, Coachella, Grammy...) */
  eventInvitations?: ShowbizEventInvitation[];
  lastEventsViewedAt?: number;
  lastContractsSyncAt?: number;
  lastContractsSyncTurnCount?: number;
  /** Thời điểm người chơi mở xem mục Hợp đồng gần nhất (dùng để đếm badge lời mời chưa đọc) */
  lastContractsViewedAt?: number;
  /** Mốc độ phủ sóng & thứ hạng BXH tốt nhất gần nhất đã kích hoạt lời mời hợp đồng tự động */
  lastContractTriggerReach?: number;
  lastContractTriggerBestRank?: number;
  /** Bất động sản cá nhân sở hữu trong save (đồng bộ với hồ sơ nhân vật & Showbiz Phone) */
  realEstate?: PersonalRealEstateItem[];
  /** Garage xe cá nhân trong save (đồng bộ với hồ sơ nhân vật & Showbiz Phone) */
  garage?: PersonalGarageVehicle[];
  /** Thiết bị / Studio / Catalog âm nhạc cá nhân */
  equipmentCatalog?: PersonalStudioEquipmentItem[];
  /** Tên Phòng thu Studio riêng của Main */
  studioName?: string;
  /** Kho file .wav đã thu âm / mix / master / phối khí lưu trong Phòng thu Studio */
  studioWavFiles?: ShowbizStudioWavFile[];
  /** Dấu mốc thời gian đã đồng bộ tài sản khởi đầu từ hồ sơ nhân vật */
  assetsSeededFromCharacterAt?: number;
  lastMarketRefreshAt?: number;
  lastChartRefreshAt?: number;
  lastStorySyncTurnCount?: number;
  lastMarketSummary?: string;
  lastChartSummary?: string;
  lastFullShowbizSyncAt?: number;
  lastFullShowbizSyncSummary?: string;
  /** Nhịp giãn lời mời hợp đồng & nghệ sĩ lớn để Main có thời gian nghỉ ngơi/đời thường */
  lastAutoOfferTurnCount?: number;
  lastAutoOfferClockMinutes?: number;
  lastBigArtistOfferClockMinutes?: number;
  bigArtistOffersWindowClockMinutes?: number[];
  restModeUntilClockMinutes?: number;
  /** Danh sách khóa giao dịch thu nhập/bản quyền từ cốt truyện đã giải ngân (chống cộng trùng) */
  settledStoryIncomeKeys?: string[];
}

export type ShowbizTrendingCategory =
  | 'music'
  | 'drama'
  | 'stage'
  | 'variety'
  | 'vlog'
  | 'interview';

export interface ShowbizTrendingItem {
  id: string;
  rank: number;
  prevRank?: number;
  title: string;
  channelName: string;
  channelHandle: string;
  verified?: boolean;
  channelSubscribers?: number;
  channelInstaFollowers?: number;
  category: ShowbizTrendingCategory;
  viewsCount: number;
  likesCount: number;
  commentsCount: number;
  durationLabel: string;
  publishedLabel: string;
  summary: string;
  storyReason: string;
  isMcRelated?: boolean;
  releaseId?: string;
  thumbnailData?: string;
  accentGradient?: string;
  /** Danh sách bình luận thực tế của khán giả / fan / netizen / Main dưới video Trending */
  comments?: ShowbizMusicComment[];
  updatedAt: number;
  bridgedToStoryAt?: number;
}

export type ShowbizFanCommentTone =
  | 'fan'
  | 'stan'
  | 'netizen'
  | 'hater'
  | 'critic'
  | 'npc';

export type ShowbizWardrobeSlot =
  | 'clothing'
  | 'footwear'
  | 'eyewear'
  | 'necklace'
  | 'watch'
  | 'jewelry'
  | 'accessory';

export interface ShowbizWardrobeItem {
  id: string;
  name: string;
  brandId: string;
  brandName: string;
  slot: ShowbizWardrobeSlot;
  categoryLabel: string;
  styleVibe?: string;
  material?: string;
  colorPattern?: string;
  editionLabel?: string;
  priceUsd: number;
  equipped: boolean;
  imageUrl?: string;
  notes?: string;
  source: 'fashion_shop' | 'mc_venture_release' | 'custom_wardrobe';
  ventureId?: string;
  ventureItemId?: string;
  acquiredAt: number;
}

export interface ShowbizPublishedShopProduct {
  id: string;
  ventureId: string;
  ventureName: string;
  ventureItemId: string;
  brandId: string;
  brandName: string;
  name: string;
  slot: ShowbizWardrobeSlot;
  productType: ShowbizFashionProductType;
  categoryLabel: string;
  subStyle?: string;
  material?: string;
  colorPattern?: string;
  styleVibe?: string;
  conceptNote?: string;
  priceUsd: number;
  unitCostUsd: number;
  batchQty: number;
  soldQty: number;
  imageUrl?: string;
  expertScore?: number;
  expertGrade?: 'S' | 'A' | 'B' | 'C' | 'D';
  releaseStatus?: 'unreleased' | 'released';
  salesLocked?: boolean;
  publishedAt: number;
}

export interface ShowbizMusicCommentReply {
  id: string;
  authorName: string;
  authorHandle: string;
  tone: ShowbizFanCommentTone;
  badgeLabel?: string;
  text: string;
  likes: number;
  likedByMc?: boolean;
  verified?: boolean;
  isArtistOwner?: boolean;
  isStorySynced?: boolean;
  isMc?: boolean;
  createdAt: number;
  storyTimeLabel?: string;
}

export interface ShowbizMusicComment {
  id: string;
  authorName: string;
  authorHandle: string;
  tone: ShowbizFanCommentTone;
  badgeLabel?: string;
  text: string;
  likes: number;
  likedByMc?: boolean;
  createdAt: number;
  storyTimeLabel?: string;
  isMc?: boolean;
  artistHeartedBy?: string;
  replies?: ShowbizMusicCommentReply[];
}

export type ShowbizMusicReleaseType =
  | 'single'
  | 'mv'
  | 'demo'
  | 'live'
  | 'ep'
  | 'mixtape'
  | 'album';

export type ShowbizRegionId =
  | 'us_west_global'
  | 'us_east_global'
  | 'global_international'
  | 'kpop_korea'
  | 'vpop_vietnam'
  | 'uk_europe'
  | 'jpop_japan';

export type ShowbizFameTierId =
  | 'auto'
  | 'unknown'
  | 'rookie'
  | 'rising'
  | 'established'
  | 'star'
  | 'superstar';

export interface CharacterStartingStats {
  fameTier?: ShowbizFameTierId;
  instaFollowers?: number;
  youtubeSubscribers?: number;
  spotifyMonthlyListeners?: number;
  /** Optional single starting song/work freely entered or pasted for superstar/artist characters */
  startingTrackTitle?: string;
}

export type ShowbizLyricBarPresetId =
  | 'intro_4'
  | 'verse1_4'
  | 'pre_chorus_4'
  | 'hook_4'
  | 'bridge_4'
  | 'outro_4';

export type ShowbizDistributionPlatform =
  | 'youtube'
  | 'spotify'
  | 'billboard'
  | 'insta';

export type ShowbizSpotifyChartId =
  | 'global_100'
  | 'regional_100'
  | 'viral_50'
  | 'genre_100'
  | 'albums_100';

export interface ShowbizSpotifyChartEntry {
  id: string;
  board: ShowbizSpotifyChartId;
  rank: number;
  prevRank: number;
  peakRank: number;
  daysOnChart: number;
  title: string;
  artist: string;
  dailyStreams: number;
  totalStreams: number;
  monthlyListeners?: number;
  genre?: string;
  region?: ShowbizRegionId;
  isStoryArtist?: boolean;
  isMcTrack?: boolean;
  releaseId?: string;
  /** ID track lẻ khi ca khúc trích từ Mixtape / Album / EP lọt BXH ca khúc */
  trackId?: string;
  /** Tên Album / Mixtape / EP gốc chứa track này */
  parentReleaseTitle?: string;
  /** Số lượng ca khúc (dành cho BXH Album / Mixtape) */
  trackCount?: number;
  /** Phân loại dự án âm nhạc (mixtape / album / ep / single) */
  releaseType?: ShowbizMusicReleaseType;
  storyNote?: string;
  /** URL ảnh bìa đĩa đơn/album từ iTunes Search API (0 KB, lưu trực tiếp) */
  coverUrl?: string;
  /** Thumbnail nén nhẹ cho bài hát của Main / Story */
  coverThumbData?: string;
  featuringArtist?: string;
}

export interface ShowbizSpotifyPlaylistTrack {
  id: string;
  title: string;
  artist: string;
  genre?: string;
  source: 'catalog' | 'global_100' | 'viral_50' | 'regional_100';
  sourceRank?: number;
  dailyStreams?: number;
  releaseId?: string;
  coverAvatarData?: string;
  addedAt: number;
}

export interface ShowbizSpotifyPlaylist {
  id: string;
  name: string;
  description?: string;
  tracks: ShowbizSpotifyPlaylistTrack[];
  createdAt: number;
  updatedAt: number;
}

export interface ShowbizDistributionRecord {
  id: string;
  releaseId: string;
  title: string;
  artistName: string;
  distributorName: string;
  platforms: ShowbizDistributionPlatform[];
  publishedAt: number;
  status: 'live' | 'scheduled';
  estimatedRoyaltyUsd: number;
  region: ShowbizRegionId;
  coverAvatarData?: string;
  /** Ảnh bìa thumbnail nén nhẹ đi kèm để giữ ổn định khi reload mobile */
  coverThumbData?: string;
  /** Mô tả thực tế của ảnh bìa để đồng bộ sang truyện và cắt cảnh NPC */
  coverDescription?: string;
  coverMeta?: ShowbizVisualImageMeta;
  /** Thông tin nghệ sĩ ft. (nếu là bài hát kết hợp) */
  featuringArtist?: string;
  featuringRole?: string;
  /** Toàn bộ lời bài hát (Full Lyrics) lưu kèm bản ghi Distro */
  lyrics?: string;
  /** Số lượng ca khúc (đối với EP / Mini Album) */
  trackCount?: number;
  /** File .wav nguồn từ Phòng thu Studio (nếu phát hành từ file Studio) */
  sourceWavId?: string;
  sourceWavFileName?: string;
}

export type ShowbizYoutubeCreatorType =
  | 'artist'
  | 'label'
  | 'streamer'
  | 'vlogger'
  | 'entertainment'
  | 'podcast'
  | 'npc';

export interface ShowbizReleaseTrackItem {
  id: string;
  trackNumber: number;
  title: string;
  /** Nghệ sĩ góp giọng (nếu có) */
  featuredArtist?: string;
  /** Thể loại riêng cho track (kế thừa EP / Mixtape / Album nếu để trống) */
  genre?: string;
  /** Concept / mô tả riêng của ca khúc (kế thừa concept dự án nếu để trống) */
  description?: string;
  /** Toàn bộ lời bài hát (Full Lyrics) riêng của track */
  lyrics?: string;
  /** Preset 4 bar nghe thử riêng của track */
  lyricBarPresetId?: ShowbizLyricBarPresetId;
  /** Đoạn 4 bar trích xuất cụ thể cho track */
  lyricBarFocusText?: string;
  /** Chỉ số stream / lượt xem riêng của từng bài trong Mixtape / Album / EP */
  spotifyStreams?: number;
  spotifyDailyStreams?: number;
  viewsCount?: number;
  /** Thứ hạng BXH riêng của từng track (không bị gom chung với tên Album/Mixtape) */
  spotifyGlobalRank?: number;
  spotifyRegionalRank?: number;
  spotifyPeakRank?: number;
  billboardCurrentRank?: number;
  billboardPeakRank?: number;
  melonCurrentRank?: number;
}

export interface ShowbizMusicRelease {
  id: string;
  title: string;
  releaseType: ShowbizMusicReleaseType;
  genre: string;
  artistName: string;
  artistHandle: string;
  description: string;
  /** Danh sách nhiều ca khúc khi phát hành dạng EP / Mixtape / Album */
  tracks?: ShowbizReleaseTrackItem[];
  /** Toàn bộ lời bài hát (Full Lyrics) để cộng đồng / NPC phân tích sát câu chữ */
  lyrics?: string;
  /** Preset 4 bar đang nghe / làm điểm nhấn bình luận */
  lyricBarPresetId?: ShowbizLyricBarPresetId;
  /** Đoạn 4 bar trích xuất cụ thể đang được spotlight */
  lyricBarFocusText?: string;
  /** Hãng đĩa / Nhà phân phối (VD: Independent, AWAL, DistroKid, Interscope...) */
  distributorName?: string;
  /** Các nền tảng đã phân phối đồng loạt */
  distributedPlatforms?: ShowbizDistributionPlatform[];
  /** Lượt stream Spotify thực tế theo đà lan tỏa */
  spotifyStreams?: number;
  spotifyDailyStreams?: number;
  /** Doanh thu royalty ước tính đã đồng bộ */
  royaltyEarnedUsd?: number;
  /** Tổng tiền bản quyền đã thực sự giải ngân vào Ngân hàng (tránh cộng trùng khi đồng bộ lại) */
  royaltyPaidUsd?: number;
  /** Liên kết trực tiếp với file .wav từ Phòng thu Studio */
  sourceWavId?: string;
  sourceWavFileName?: string;
  audioQualityScore?: number;
  /** Thứ hạng Billboard Hot 100 (dành cho Single hoặc hạng cao nhất của track trong dự án) */
  billboardCurrentRank?: number;
  billboardPeakRank?: number;
  /** Thứ hạng riêng trên BXH Album / Mixtape (Billboard 200 / Spotify Top Albums) */
  albumChartCurrentRank?: number;
  albumChartPeakRank?: number;
  spotifyAlbumRank?: number;
  spotifyAlbumPeakRank?: number;
  /** Các mốc báo chí/MXH đã tạo để không spam bài trùng khi đồng bộ lại */
  syncedNewsMilestones?: string[];
  /** Ảnh bìa dạng avatar thu gọn lưu riêng trong danh sách nhạc của Main — không bị dọn khi dọn ảnh tạm màn Truyện */
  coverAvatarData?: string;
  /** Ảnh bìa thumbnail nén siêu nhẹ (~6-14KB) giúp reload mượt và không mất ảnh bìa trên mobile */
  coverThumbData?: string;
  /** Mô tả thực tế của ảnh bìa để AI kể chuyện và NPC cắt cảnh mô tả chính xác, không bịa */
  coverDescription?: string;
  coverMeta?: ShowbizVisualImageMeta;
  /** Nghệ sĩ góp giọng / kết hợp (ft.) và vai trò (verse/hook/bridge/producer) */
  featuringArtist?: string;
  featuringRole?: string;
  /** Prompt tạo ảnh bìa do AI viết (nếu có) */
  coverPrompt?: string;
  viewsCount: number;
  likesCount: number;
  sharesCount: number;
  likedByMc?: boolean;
  trendingRank?: number;
  fanBuzzSummary?: string;
  comments: ShowbizMusicComment[];
  createdAt: number;
  storyTimeLabel?: string;
  lastRefreshedAt?: number;
  bridgedToStoryAt?: number;
}

export type ShowbizNewsCategory =
  | 'drama'
  | 'interview'
  | 'music'
  | 'fashion'
  | 'industry';

export interface ShowbizNewsArticle {
  id: string;
  headline: string;
  subheadline: string;
  category: ShowbizNewsCategory;
  sourceOutlet: string;
  authorByline?: string;
  publishedLabel: string;
  readMinutes: number;
  bodyParagraphs: string[];
  relatedCharacters: string[];
  quoteHighlight?: string;
  thumbnailData?: string;
  thumbnailPrompt?: string;
  accentGradient?: string;
  viewsCount: number;
  isBreaking?: boolean;
  createdAt: number;
  bridgedToStoryAt?: number;
  /** Mốc thời gian trong game (tổng số phút từ storyClock) tại lúc xuất bản */
  storyClockMinutes?: number;
  /** Nhãn ngày/giờ trong game khi bài báo ra mắt */
  storyDateLabel?: string;
  /** Khóa ngày trong game dạng YYYY-MM-DD */
  storyDayKey?: string;
  /** Bình luận của độc giả / cộng đồng mạng & Main dưới bài báo (lưu bền vững qua reload) */
  comments?: ShowbizMusicComment[];
}

export interface ShowbizCreatorStats {
  instaFollowers: number;
  instaDelta?: number;
  youtubeSubscribers: number;
  youtubeDelta?: number;
  spotifyMonthlyListeners?: number;
  spotifyTotalStreams?: number;
  fameTierLabel?: string;
  /** Thứ hạng thật trong Top 100 YouTube (null nếu chưa đủ mốc sub vào Top 100) */
  mainYoutubeRankInTop100?: number | null;
  /** Mốc Sub tối thiểu của vị trí #100 trong khu vực hiện tại */
  youtubeTop100CutoffSubs?: number;
  activeRegion?: ShowbizRegionId;
  lastSyncedAt?: number;
}

export interface ShowbizYoutubeChannelEntry {
  id: string;
  rank: number;
  prevRank?: number;
  name: string;
  handle: string;
  category: string;
  creatorType?: ShowbizYoutubeCreatorType;
  region?: ShowbizRegionId;
  subscribers: number;
  subDelta?: number;
  instaFollowers?: number;
  isMain?: boolean;
  isStoryNpc?: boolean;
  verified?: boolean;
  tierLabel?: string;
  avatarData?: string;
}

export interface ShowbizFixChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  badges?: string[];
  createdAt: number;
}

export interface ShowbizPhoneState {
  contacts: ShowbizPhoneContact[];
  dmThreads: Record<string, ShowbizPhoneMessage[]>;
  groups: ShowbizPhoneGroup[];
  posts: ShowbizPhonePost[];
  lastSyncedAt?: number;
  /** Thời điểm kiểm tra/nhận tin nhắn chủ động đến gần nhất */
  lastIncomingCheckedAt?: number;
  /** Tự động trích xuất và lưu trí nhớ NPC sau các lượt DM / Chat nhóm đáng chú ý (mặc định bật) */
  autoSaveNpcMemory?: boolean;
  /** Ẩn các bài đăng drama/scandal/tin đồn trên bảng tin MXH để chỉ hiện tin cốt truyện & đời sống (mặc định tắt) */
  hideDrama?: boolean;
  /** Tên hiển thị MXH / nghệ danh tùy chỉnh riêng trong Điện thoại Showbiz (không ghi đè tên thẻ Main của save) */
  customDisplayName?: string;
  /** Tag / handle MXH tùy chỉnh dạng "@..." riêng trong Điện thoại Showbiz */
  customHandle?: string;
  /** Khu vực / thị trường địa lý chủ đạo của Showbiz Phone (đồng bộ theo nhân vật/thế giới hoặc chỉnh tay) */
  activeRegion?: ShowbizRegionId;
  /** Cấu hình ảnh nền iPhone tự đổi theo giờ/bối cảnh truyện hoặc ảnh tùy chọn */
  wallpaper?: ShowbizWallpaperConfig;
  /** Dữ liệu BXH Âm nhạc, Thị trường Chứng khoán/Coin và Ngân hàng & Kinh doanh riêng của từng save */
  economy?: ShowbizEconomyState;
  /** Bảng Top Trending Video & Âm nhạc cập nhật theo thời gian thực trong game */
  trendingVideos?: ShowbizTrendingItem[];
  lastTrendingUpdatedAt?: number;
  /** Danh sách nhạc / MV / Demo do Main đăng tải (mỗi bài lưu riêng ảnh bìa avatar & bình luận fan) */
  musicReleases?: ShowbizMusicRelease[];
  /** Báo & Tin tức Showbiz tự tổng hợp từ diễn biến truyện chính và MXH */
  newsArticles?: ShowbizNewsArticle[];
  lastNewsUpdatedAt?: number;
  /** Chỉ số Follow Insta & Sub YouTube & Spotify Monthly Listeners của Main, lưu bền vững theo từng save */
  creatorStats?: ShowbizCreatorStats;
  /** BXH Sub YouTube 1–100 bám đúng khu vực/môi trường (nghệ sĩ, nhãn đĩa, vlogger, streamer...), không ưu tiên slot cho Main */
  youtubeSubLeaderboard?: ShowbizYoutubeChannelEntry[];
  lastYoutubeBoardUpdatedAt?: number;
  /** BXH Top 100 Instagram Followers ổn định (bao gồm nghệ sĩ, người nổi tiếng & giới truyền thông/báo chí/host) */
  instagramTop100?: ShowbizInstagramRankEntry[];
  lastInstagramBoardUpdatedAt?: number;
  /** Dữ liệu ứng dụng Spotify với các BXH 1–100 thực tế (Global, Regional, Viral, Genre) */
  spotifyCharts?: Record<ShowbizSpotifyChartId, ShowbizSpotifyChartEntry[]>;
  lastSpotifyUpdatedAt?: number;
  /** Danh sách Playlist cá nhân trên Spotify (tạo tay, thêm nhạc Catalog Main & kéo thả từ Global/Viral) */
  spotifyPlaylists?: ShowbizSpotifyPlaylist[];
  /** Lịch sử phân phối nhạc đa nền tảng từ ứng dụng Phân phối nhạc */
  distributionHistory?: ShowbizDistributionRecord[];
  /** Ghi đè chỉ số thủ công (từ Trợ lý sửa lỗi) nếu người chơi muốn tự cân chỉnh */
  manualStatsOverride?: CharacterStartingStats;
  /** Dấu thời gian & tóm tắt lần sửa lỗi / làm sạch dữ liệu Showbiz gần nhất */
  lastMaintenanceRepairAt?: number;
  lastMaintenanceSummary?: string;
  /** Dấu mốc trạng thái đã bấm "Đồng bộ 1 lượt" cho save hiện tại */
  oneTapSyncCompletedAt?: number;
  oneTapSyncSaveFingerprint?: string;
  oneTapSyncSummary?: string;
  /** Danh sách tên/handle đã bị người chơi xóa hoặc chặn khỏi danh bạ Showbiz Phone để không bao giờ tự đồng bộ lại */
  blockedShowbizNames?: string[];
  /** Lịch sử hội thoại bền vững của Trợ lý sửa lỗi Showbiz (lưu trong localStorage & file save) */
  assistantChatHistory?: ShowbizFixChatMessage[];
  /** Snapshot tự động trước lần can thiệp trực tiếp gần nhất của Trợ lý sửa lỗi (dùng cho nút Hoàn tác) */
  assistantUndoSnapshot?: ShowbizAssistantUndoSnapshot;
  /** Kho bài đăng trang cá nhân riêng cho từng nghệ sĩ/NPC (key: tên chuẩn hóa) để profile không bao giờ trống */
  artistProfilePosts?: Record<string, ShowbizPhonePost[]>;
  /** Ảnh đại diện tùy chỉnh siêu nhẹ (nén 128x128 WebP/JPEG hoặc URL) riêng cho Main trên Điện thoại Showbiz */
  customMcAvatarData?: string;
  /** Kho ảnh đại diện nghệ sĩ/NPC dạng URL siêu nhẹ (Wikipedia/iTunes 0KB) hoặc ảnh upload nén 128x128 (key: tên chuẩn hóa) */
  artistAvatarUrls?: Record<string, string>;
  /** Dấu mốc đồng bộ 2 chiều với cốt truyện chính (ngày/giờ, địa điểm hiện tại, sự kiện từ Phone -> Truyện) */
  lastSyncedStoryDayKey?: string;
  lastSyncedStoryClockMinutes?: number;
  lastSyncedStoryLocation?: string;
  recentPhoneToStoryEvents?: ShowbizPhoneToStoryEvent[];
  /** Hệ thống theo dõi tình trạng hẹn hò, tin đồn & kết hôn của nghệ sĩ top / người nổi tiếng trên MXH */
  celebrityRelationships?: ShowbizCelebrityRelationshipRecord[];
  lastCelebrityRelationshipDayKey?: string;
  seenCelebrityGossipKeys?: string[];
  /** Thành tích BXH / Trending / Hot Trending / Viral trích xuất từ cốt truyện hoặc đồng bộ trực tiếp */
  storyChartAchievements?: ShowbizStoryChartMilestone[];
  /** Danh sách NPC/nghệ sĩ đang theo dõi từ mục Tìm NPC (lưu bằng normalized key) */
  followedNpcKeys?: string[];
  /** Ghi nhận sự kiện thả tim liên tục lên bài/trang cá nhân idol để kích hoạt bàn tán Threads sau reload hoặc trôi thời gian */
  rapidLikeEvents?: ShowbizRapidLikeEvent[];
  /** Các bài bàn tán fan & tin đồn nhẹ trên mục Threads (tách khỏi MXH chính để mượt trên mobile) */
  threadsPosts?: ShowbizThreadsPost[];
  /** Hệ thống Beef Showbiz giúp tăng tốc Fame / Streams / Drama hai chiều và lưu bền vững */
  beefs?: ShowbizBeefItem[];
  /** Trung tâm thông báo điện thoại của Main (DM mới, nhóm mới, NPC comment bài Main, biến động Beef) */
  phoneNotifications?: ShowbizPhoneNotificationItem[];
  /** Các turnId đã quét hoạt động nhắn tin/comment NPC để không ghi trùng sau reload */
  processedPhoneActivityTurnIds?: string[];
  /** Kho lưu trữ bền vững bình luận của Main (Wavy) trên các video YouTube Trending theo videoId/key để không bao giờ mất khi load lại Trend */
  youtubeMcCommentsByVideoKey?: Record<string, ShowbizMusicComment[]>;
  /** Lịch sử có cấu trúc các bình luận YouTube của Main (kèm ID/tiêu đề video, kênh/nghệ sĩ, thứ hạng BXH & mốc thời gian) để đồng bộ thẳng vào truyện & cắt cảnh NPC */
  youtubeMcCommentHistory?: ShowbizYoutubeMcCommentActivity[];
  /** Kho video Streamer / Creator Reaction âm nhạc trên YouTube (đồng bộ với truyện & lưu bền vững) */
  youtubeReactionVideos?: ShowbizYoutubeReactionVideo[];
  lastYoutubeReactionsUpdatedAt?: number;
  lastYoutubeReactionsDayKey?: string;
  /** Báo cáo Doanh thu hàng ngày chi tiết theo từng ngày, bản phát hành & track lẻ trong Phân phối nhạc */
  dailyRevenueReports?: ShowbizDailyRevenueReport[];
  lastDailyRevenueDayKey?: string;
  /** Mạng xã hội X (Twitter) — dòng thời gian ngắn, quote, hashtag & tranh luận đồng bộ truyện */
  xPosts?: ShowbizXPost[];
  xLastUpdatedDayKey?: string;
  xScanNonce?: number;
  /** Cộng đồng Reddit — bài thảo luận chuyên sâu theo subreddit, upvote/downvote & bình luận phân tích */
  redditPosts?: ShowbizRedditPost[];
  redditLastUpdatedDayKey?: string;
  redditScanNonce?: number;
  /** Lịch sử kiểm tra & đồng bộ cập nhật đầy đủ các mục mỗi ngày trong Cài đặt Điện thoại */
  dailyUpdateLogs?: ShowbizDailySystemUpdateLog[];
  /** Mốc ngày & lượt quét Threads thế giới gần nhất */
  lastThreadsScannedDayKey?: string;
  threadsScanNonce?: number;
  /** Số phiên bản state tăng dần để chống ghi đè ngược khi reload trên mobile */
  stateRevision?: number;
}

export interface ShowbizYoutubeMcCommentActivity {
  id: string;
  commentId: string;
  source: 'trending' | 'music_release';
  videoId: string;
  videoTitle: string;
  channelName: string;
  channelHandle?: string;
  videoRank?: number;
  mcTrendingRank?: number;
  mcTrendingTitle?: string;
  commentText: string;
  mcName: string;
  mcHandle: string;
  storyDateLabel?: string;
  storyClockMinutes?: number;
  createdAt: number;
}

export interface ShowbizRapidLikeEvent {
  id: string;
  targetName: string;
  targetHandle?: string;
  targetRole?: string;
  postId?: string;
  count: number;
  firstAt: number;
  lastAt: number;
  storyClockMinutes?: number;
  storyDateLabel?: string;
  storyDayKey?: string;
  processedToThreads?: boolean;
}

export type ShowbizThreadsReplyTone =
  | 'spotter'
  | 'rumor'
  | 'tease'
  | 'defend'
  | 'ship'
  | 'skeptic'
  | 'mc';

export interface ShowbizThreadsReply {
  id: string;
  authorTag: string;
  authorName?: string;
  tone: ShowbizThreadsReplyTone;
  text: string;
  likes: number;
  createdAt: number;
  storyDateLabel?: string;
}

export type ShowbizThreadsMarketTag =
  | 'us_uk'
  | 'kpop'
  | 'jpop'
  | 'cpop'
  | 'eu_us'
  | 'hollywood'
  | 'global'
  | 'wavy'
  | 'mc';

export interface ShowbizThreadsPost {
  id: string;
  authorTag: string;
  authorBadge?: string;
  targetName?: string;
  targetHandle?: string;
  marketTag?: ShowbizThreadsMarketTag;
  triggerKind: 'rapid_like' | 'gossip' | 'mc_post' | 'story_buzz' | 'beef' | 'world_chart';
  content: string;
  photoHint?: string;
  likes: number;
  reposts: number;
  likedByMc?: boolean;
  replies: ShowbizThreadsReply[];
  createdAt: number;
  storyClockMinutes?: number;
  storyDateLabel?: string;
  storyDayKey?: string;
  sourceEventId?: string;
}

export type ShowbizReactionCreatorStyle =
  | 'streamer'
  | 'producer_react'
  | 'vocal_coach'
  | 'hiphop_head'
  | 'kpop_reactor';

export interface ShowbizYoutubeReactionVideo {
  id: string;
  channelName: string;
  channelHandle: string;
  creatorStyle: ShowbizReactionCreatorStyle;
  subscribersLabel: string;
  title: string;
  targetTrackTitle: string;
  targetArtistName: string;
  targetReleaseId?: string;
  targetReleaseType?: ShowbizMusicReleaseType;
  isMcTarget?: boolean;
  genre: string;
  durationLabel: string;
  viewsCount: number;
  likesCount: number;
  likedByMc?: boolean;
  accentGradient?: string;
  emotionHighlights: string[];
  breakdown: {
    beat: string;
    flowOrVocal: string;
    stageOrVisual: string;
    verdict: string;
  };
  streamerQuote: string;
  scoreOutOf10: number;
  comments: ShowbizMusicComment[];
  storyDateLabel: string;
  storyDayKey: string;
  storyClockMinutes?: number;
  createdAt: number;
  bridgedToStoryAt?: number;
  syncedFromStoryTurnId?: string;
}

export interface ShowbizDailyRevenueTrackItem {
  trackId?: string;
  trackTitle: string;
  spotifyUsd: number;
  youtubeUsd: number;
  appleOtherUsd: number;
  totalUsd: number;
  streamsDelta: number;
}

export interface ShowbizDailyRevenueReleaseItem {
  releaseId: string;
  title: string;
  artistName: string;
  releaseType: ShowbizMusicReleaseType;
  distributorName: string;
  spotifyUsd: number;
  youtubeUsd: number;
  appleOtherUsd: number;
  totalUsd: number;
  prevDayTotalUsd: number;
  deltaUsd: number;
  deltaPct: number;
  dailyStreams: number;
  dailyViews: number;
  trackBreakdown?: ShowbizDailyRevenueTrackItem[];
}

export interface ShowbizDailyRevenueReport {
  id: string;
  dayKey: string;
  dateLabel: string;
  cycleIndex: number;
  totalUsd: number;
  prevTotalUsd: number;
  deltaUsd: number;
  deltaPct: number;
  spotifyTotalUsd: number;
  youtubeTotalUsd: number;
  appleOtherTotalUsd: number;
  releases: ShowbizDailyRevenueReleaseItem[];
  creditedToBalance: boolean;
  createdAt: number;
}

export interface ShowbizXReply {
  id: string;
  authorName: string;
  authorHandle: string;
  badge?: string;
  text: string;
  likes: number;
  isMc?: boolean;
  createdAt: number;
  storyDateLabel?: string;
}

export type ShowbizXPostCategory =
  | 'trending'
  | 'music'
  | 'rumor'
  | 'fanwar'
  | 'media'
  | 'mc'
  | 'story_sync';

export interface ShowbizXPost {
  id: string;
  authorName: string;
  authorHandle: string;
  authorRole: string;
  verified?: boolean;
  category: ShowbizXPostCategory;
  content: string;
  quotedAuthor?: string;
  quotedHandle?: string;
  quotedContent?: string;
  hashtags: string[];
  likes: number;
  retweets: number;
  quotes: number;
  views: number;
  likedByMc?: boolean;
  retweetedByMc?: boolean;
  replies: ShowbizXReply[];
  storyDateLabel: string;
  storyDayKey: string;
  createdAt: number;
  sourceTurnId?: string;
  isMc?: boolean;
}

export interface ShowbizRedditComment {
  id: string;
  authorHandle: string;
  flair?: string;
  text: string;
  upvotes: number;
  isMc?: boolean;
  createdAt: number;
  storyDateLabel?: string;
}

export interface ShowbizRedditPost {
  id: string;
  subreddit: string;
  flair: string;
  title: string;
  authorHandle: string;
  body: string;
  upvotes: number;
  upvoteRatio: number;
  userVote?: 1 | -1 | 0;
  comments: ShowbizRedditComment[];
  storyDateLabel: string;
  storyDayKey: string;
  createdAt: number;
  sourceTurnId?: string;
  isMc?: boolean;
}

export interface ShowbizDailyUpdateModuleStatus {
  id: string;
  label: string;
  updated: boolean;
  detail: string;
  updatedAt?: number;
}

export interface ShowbizDailySystemUpdateLog {
  dayKey: string;
  dateLabel: string;
  checkedAt: number;
  completedCount: number;
  totalCount: number;
  modules: ShowbizDailyUpdateModuleStatus[];
}

export type ShowbizBeefStatus =
  | 'brewing'
  | 'escalating'
  | 'viral_peak'
  | 'truce'
  | 'ended';

export type ShowbizBeefRoundKind =
  | 'subtweet'
  | 'call_out'
  | 'diss_track'
  | 'rival_reply'
  | 'media_storm'
  | 'truce';

export interface ShowbizBeefRound {
  id: string;
  actor: 'mc' | 'rival' | 'media';
  actorName: string;
  kind: ShowbizBeefRoundKind;
  title?: string;
  genre?: string;
  content: string;
  reactionSummary: string;
  fameGain: number;
  streamBoost: number;
  heatDelta: number;
  createdAt: number;
  storyDateLabel?: string;
}

export interface ShowbizBeefItem {
  id: string;
  targetName: string;
  targetHandle: string;
  targetRole: string;
  targetFollowers?: number;
  reason: string;
  status: ShowbizBeefStatus;
  /** Độ nóng dư luận 0–100 */
  heatLevel: number;
  /** Hệ số nhân tốc độ tăng Fame & Streams (VD: 1.35x -> 2.85x) */
  fameVelocityMultiplier: number;
  /** Áp lực hình ảnh / PR (0–100, càng cao càng dễ tạo drama hai chiều hoặc nhãn hàng để ý) */
  imagePressure: number;
  publicSentiment: 'mc_favored' | 'split' | 'backlash_risk';
  totalFameGained: number;
  totalStreamBoost: number;
  dissTrackTitle?: string;
  dissGenre?: string;
  rounds: ShowbizBeefRound[];
  startedAt: number;
  lastUpdatedAt: number;
  storyDateLabel?: string;
  storyDayKey?: string;
  lastTickClockMinutes?: number;
}

export type ShowbizPhoneNotificationKind =
  | 'dm'
  | 'group'
  | 'post_comment'
  | 'beef'
  | 'threads';

export interface ShowbizPhoneNotificationItem {
  id: string;
  kind: ShowbizPhoneNotificationKind;
  senderName: string;
  senderHandle?: string;
  preview: string;
  targetId: string;
  targetTitle?: string;
  read?: boolean;
  createdAt: number;
  storyDateLabel?: string;
}

export type ShowbizStoryChartScope =
  | 'trending'
  | 'hot_trending'
  | 'viral'
  | 'billboard'
  | 'regional'
  | 'spotify';

export interface ShowbizStoryChartMilestone {
  id: string;
  title: string;
  artistName: string;
  chartName: string;
  rank: number;
  scope: ShowbizStoryChartScope;
  storyDayKey?: string;
  storyDateLabel?: string;
  sourceNote?: string;
  detectedAt: number;
}

export type ShowbizInstagramAccountCategory =
  | 'artist'
  | 'media_outlet'
  | 'journalist_host'
  | 'actor'
  | 'athlete'
  | 'creator_fashion';

export interface ShowbizInstagramRankEntry {
  id: string;
  rank: number;
  name: string;
  handle: string;
  category: ShowbizInstagramAccountCategory;
  categoryLabel: string;
  roleNote?: string;
  followers: number;
  verified?: boolean;
  isMain?: boolean;
  isStoryNpc?: boolean;
  avatarData?: string;
  countryOrMarket?: string;
}

export type ShowbizCelebrityRelationshipStatus =
  | 'public_dating'
  | 'rumored_dating'
  | 'married_engaged'
  | 'single_private';

export interface ShowbizCelebrityRelationshipRecord {
  id: string;
  artistName: string;
  artistHandle?: string;
  artistRole?: string;
  partnerName?: string;
  partnerRole?: string;
  status: ShowbizCelebrityRelationshipStatus;
  statusLabel: string;
  headline: string;
  detail: string;
  sourceOrigin: 'story' | 'showbiz_roster' | 'chart_ecosystem' | 'manual';
  storyDayKey?: string;
  storyDateLabel?: string;
  storyClockMinutes?: number;
  updatedAt: number;
  linkedPostId?: string;
  isBreakingToday?: boolean;
  /** Khóa trạng thái thủ công để hệ thống không tự ghi đè khi quét mạch truyện hoặc qua ngày */
  manualLocked?: boolean;
  /** Bình luận MXH & bình luận của Main dưới bản tin đời tư / hẹn hò sao */
  comments?: ShowbizMusicComment[];
}

export interface ShowbizPhoneToStoryEvent {
  id: string;
  kind: 'contract' | 'music' | 'billboard' | 'social' | 'news' | 'dm' | 'studio';
  summary: string;
  storyDateLabel?: string;
  storyClockMinutes?: number;
  createdAt: number;
}

export interface ShowbizAssistantUndoSnapshot {
  id: string;
  createdAt: number;
  label: string;
  diffs: string[];
  snapshotJson: string;
  /** Snapshot phần state gốc của truyện (player/world/memory/NPC) trước lần can thiệp trực tiếp */
  rootStateSnapshotJson?: string;
}

export interface ReferenceComparisonResult {
  status: 'verified' | 'error';
  overallScore?: number;
  faceMatchScore?: number;
  ageAccuracyScore?: number;
  skinRealismScore?: number;
  hairBeardScore?: number;
  verdict?: 'match' | 'partial' | 'mismatch';
  summary?: string;
  matchedTraits?: string[];
  mismatches?: string[];
  suggestedPromptFix?: string;
  /** Structured concise English per-aspect correction directives extracted from the comparison. */
  correctionTags?: string[];
  /** Whether to inject this comparison's targeted fixes into the next image generation prompt (defaults to true). */
  applyToPrompt?: boolean;
  targetCharacterName?: string;
  modelUsed: string;
  usedCustomSlot?: boolean;
  elapsedMs: number;
  comparedAt: number;
  sourceSig?: string;
  errorMessage?: string;
}

export interface StoryImageItem {
  id: string;
  position: StoryImagePosition;
  imageData?: string;
  prompt: string;
  subject?: string;
  status?: 'pending' | 'generating' | 'done' | 'error';
  error?: string;
  referenceComparison?: ReferenceComparisonResult;
  /** Exact targeted comparison adjustment fragment that was injected into this beat's generation prompt. */
  appliedComparisonPatch?: string;
}

export interface StoryImageBeatPrompts {
  opening?: string;
  middle?: string;
  ending?: string;
}

export interface StoryImageGenerationProgress {
  turnId: string;
  currentPosition: StoryImagePosition;
  currentIndex: number;
  total: number;
  positions: StoryImagePosition[];
}

export interface PortraitGenProgress {
  portraitId: string;
  phase: 'preparing' | 'prompting' | 'generating' | 'retrying' | 'downloading';
  label: string;
  provider: ImageProvider;
  attempt: number;
  maxAttempts: number;
  startedAt: number;
  timeoutSec: number;
}

export function getStoryImagePositionsForCount(
  maxImagesPerTurn?: number,
): StoryImagePosition[] {
  const n = Number(maxImagesPerTurn);
  if (n === 1) return ['opening'];
  if (n === 2) return ['opening', 'ending'];
  return ['opening', 'middle', 'ending'];
}

export function resolveEnabledStoryImagePositions(
  config?: Pick<
    StoryImageConfig,
    'enabledPositions' | 'maxImagesPerTurn'
  > | null,
): StoryImagePosition[] {
  if (Array.isArray(config?.enabledPositions) && config.enabledPositions.length > 0) {
    const allowed = new Set<StoryImagePosition>(config.enabledPositions);
    const ordered = STORY_IMAGE_POSITIONS.filter((pos) => allowed.has(pos));
    if (ordered.length > 0) return ordered;
  }
  return getStoryImagePositionsForCount(config?.maxImagesPerTurn);
}

export interface StoryImageConfig {
  enabled: boolean;
  autoGenerate: boolean;
  targetMode: StoryImageTargetMode;
  selectedNpcId: string;
  customSubject: string;
  stylePreset: StoryImageStyle;
  size: string;
  cameraAngle?: ImageCameraAngleId;
  customStyles?: StoryImageStylePreset[];
  /**
   * Maps `style:<styleId>` or `angle:<angleId>` to either:
   * - `portrait:<portraitId>` (zero-overhead reference into PortraitBank)
   * - compressed data URL thumbnail (<= 420px WebP/JPEG)
   */
  sampleImages?: Record<string, string>;
  promptTemplate?: string;
  imageCount?: number;
  /** Maximum beat-positioned images generated per story turn (1 = opening, 2 = opening+ending, 3 = opening+middle+ending). */
  maxImagesPerTurn?: 1 | 2 | 3;
  /** Explicit beat slots enabled for generation so users only generate frames they need. */
  enabledPositions?: StoryImagePosition[];
  /** Prefer solo clear-face portrait/medium framing over 2+ person or back-view/distant shots that warp faces. */
  preferClearFaceSolo?: boolean;
  /** Automatically pull & lock character identity (youthful age, face, hairstyle, build) from avatar/portrait profile. */
  lockAvatarIdentity?: boolean;
  /** Automatically apply verified reference-comparison fixes into portrait & story image prompts (defaults to true). */
  applyComparisonToPrompt?: boolean;
  imageGridMode?: ImageGridMode;
  imageGenerationMode?: ImageGenerationMode;
  deletedEmbeddedStyleIds?: string[];
}

export interface TurnLkChoiceItem {
  label?: string;
  text: string;
}

export type MvuEquipmentSlotKey =
  | 'outfit'
  | 'weapon'
  | 'mount'
  | 'pet'
  | 'accessory';

export type MvuPvcQualityTier =
  | 'pho_thong'
  | 'hiem'
  | 'cuc_pham'
  | 'tuyet_pham';

export interface MvuPvcStatBonuses {
  lucTay?: number;
  thanPhap?: number;
  noiTuc?: number;
  canhKhi?: number;
  thePhach?: number;
}

export interface MvuPvcCombatBonuses {
  skillDamagePct?: number;
  damageReductionPct?: number;
  critPct?: number;
  armorPenPct?: number;
  evasionPct?: number;
}

export interface MvuEquippedItem {
  name: string;
  quality?: string;
  effect?: string;
  isPvc?: boolean;
  pvcTier?: MvuPvcQualityTier;
  statBonuses?: MvuPvcStatBonuses;
  combatBonuses?: MvuPvcCombatBonuses;
  passives?: string[];
  durability?: string;
  tearResistant?: boolean;
}

export interface MvuEquipmentLoadout {
  outfit?: MvuEquippedItem | null;
  weapon?: MvuEquippedItem | null;
  mount?: MvuEquippedItem | null;
  pet?: MvuEquippedItem | null;
  accessory?: MvuEquippedItem | null;
}

export interface MvuDestinyProfile {
  name: string;
  title: string;
  titleTier?: string;
  realm: string;
  aptitude: string;
  bodyStatus?: string;
  /** Strictly ONLY 1 Môn phái / Thế lực / Ẩn thế (or Tông môn / Băng Hải Tặc) at a time */
  faction?: string;
  factionAlignment?: string;
  /** Independent Bang hội / Liên minh / Hạm đội (separate from faction) */
  guild?: string;
  fortune: string;
  location: string;
}

export interface MvuVitalStat {
  current: number;
  max: number;
  label?: string;
}

export interface MvuVitals {
  hp?: MvuVitalStat;
  qi?: MvuVitalStat;
  condition?: string;
  currency?: string;
  reputation?: string;
}

export interface MvuTechniqueMove {
  name: string;
  kind?: string;
  status?: string;
  description?: string;
}

export interface MvuTechniqueItem {
  name: string;
  category?: string;
  element?: string;
  quality?: string;
  mastery: string;
  layerCurrent?: number;
  layerMax?: number;
  fragmentsCurrent?: number;
  fragmentsMax?: number;
  fragmentStage?: string;
  description: string;
  moves?: MvuTechniqueMove[];
}

export interface MvuInventoryItem {
  name: string;
  category?: string;
  quality?: string;
  slot?: MvuEquipmentSlotKey;
  quantity: string;
  effect: string;
  isPvc?: boolean;
  pvcTier?: MvuPvcQualityTier;
  statBonuses?: MvuPvcStatBonuses;
  combatBonuses?: MvuPvcCombatBonuses;
  passives?: string[];
  durability?: string;
  tearResistant?: boolean;
}

export interface MvuRelationItem {
  name: string;
  kind?: string;
  faction?: string;
  realm: string;
  location?: string;
  attitude: string;
  affinity?: number;
  statusNote: string;
  isDeceased?: boolean;
}

export interface MvuRumorItem {
  title: string;
  content?: string;
  source: string;
  status: string;
}

export interface MvuObjectiveItem {
  title: string;
  kind?: string;
  progress?: string;
  location?: string;
  status?: 'active' | 'completed' | 'failed';
}

export interface MvuBeautyRankItem {
  name: string;
  rank?: number;
  hasMartialArts?: boolean;
  /** Cảnh giới thực lực 25 bậc Cửu Âm (nếu có võ công) */
  realm?: string;
  /** Môn phái / Thế lực */
  faction?: string;
  /** Tài năng đặc biệt nếu không có võ công */
  talent?: string;
  /** Tung tích / địa điểm gần nhất */
  location?: string;
  /** Mức hảo cảm hiện tại với {{user}} (-100..+100) */
  affinity?: number;
  /** Thái độ ngắn gọn đối với {{user}} */
  attitude?: string;
  /** Ghi chú ngắn về nhan sắc, khí chất hoặc kỳ ngộ */
  note?: string;
}

export interface MvuOnePieceDevilFruitInfo {
  name?: string;
  type?: string;
  masteryPct?: number;
  note?: string;
}

export interface MvuOnePieceHakiInfo {
  armament?: string;
  observation?: string;
  conqueror?: string;
}

export interface MvuOnePiecePhysicalStats {
  strength?: string;
  speed?: string;
  endurance?: string;
  intelligence?: string;
}

export interface MvuOnePieceJournalMeta {
  /** Ngày / mốc hải trình (VD: "Ngày 14 · Đại Hải Trình") */
  storyDate?: string;
  /** Thời tiết hiện tại trên biển / đảo */
  weather?: string;
  /** Dòng tít nóng chấn động biển cả về nhân vật chính */
  headline?: string;
  /** Con dấu mực đỏ trên lệnh truy nã (VD: "ĐANG TRUY NÃ", "TÂN BINH NỔI CỘM", "CHƯA TRUY NÃ") */
  wantedStamp?: string;
  /** Mức truy nã hiện tại (VD: "30.000.000" hoặc "0") */
  bounty?: string;
  /** Vai trò / chức vụ trong băng hoặc tổ chức */
  crewRole?: string;
  /** Hồ sơ Trái Ác Quỷ */
  devilFruit?: MvuOnePieceDevilFruitInfo;
  /** Hồ sơ Tam Sắc Haki */
  haki?: MvuOnePieceHakiInfo;
  /** Nền tảng thể chất 4 chỉ số */
  physicalStats?: MvuOnePiecePhysicalStats;
}

export interface MvuSystemQuestItem {
  id?: string;
  title: string;
  kind?: string;
  condition?: string;
  reward?: string;
  choices?: string[];
  status?: 'active' | 'completed' | 'failed';
}

export interface MvuSystemShopItem {
  id?: string;
  name: string;
  category?: string;
  price: number;
  effect?: string;
  stock?: string;
}

export interface MvuSystemStorageItem {
  name: string;
  category?: string;
  quantity?: string;
  effect?: string;
  source?: string;
}

export interface MvuXianxiaSystemPanel {
  active?: boolean;
  systemName?: string;
  level?: string;
  points?: number;
  gachaTickets?: number;
  hostNote?: string;
  quests?: MvuSystemQuestItem[];
  shop?: MvuSystemShopItem[];
  storage?: MvuSystemStorageItem[];
}

export interface MvuXianxiaMeta {
  /** Niên lịch Tu Chân (VD: "Thái Huyền Lịch năm 3420 · Đông Hoang") */
  eraDate?: string;
  /** Thọ Nguyên hiện tại (năm) */
  lifespanCurrent?: number;
  /** Thọ Nguyên tối đa (năm) */
  lifespanMax?: number;
  /** Chuỗi thọ nguyên tùy chọn (VD: "38 / 220 năm" hoặc "Trường Sinh") */
  lifespanLabel?: string;
  /** Thần Thức hiện tại / tối đa */
  spiritSense?: MvuVitalStat;
  /** Linh Căn Ngũ Hành / Biến Dị */
  spiritRoot?: string;
  /** Đặc Thù Thể Chất / Đạo Thể */
  physique?: string;
  /** Dị Hỏa đang sở hữu (nếu có) */
  heavenlyFlame?: string;
  /** Danh vị trên Thiên Cơ Bảng (Tiềm Long / Nhân / Địa / Thiên Bảng) */
  heavenlyRank?: string;
  /** Bảng Hệ Thống Xuyên Không (chỉ bật nếu nhân vật là Ký chủ xuyên không hoặc có Hệ Thống) */
  systemPanel?: MvuXianxiaSystemPanel;
}

export interface MvuShowbizSkill {
  name: string;
  level?: string;
  score?: number;
  note?: string;
}

export interface MvuShowbizRelease {
  title: string;
  kind?: string;
  chartRank?: string;
  streams?: string;
  sales?: string;
  note?: string;
}

export interface MvuShowbizContract {
  title: string;
  partner?: string;
  kind?: string;
  value?: string;
  status?: string;
  note?: string;
}

export interface MvuShowbizCompanyArtist {
  name: string;
  role?: string;
  tier?: string;
  note?: string;
}

export interface MvuShowbizCompanyProject {
  title: string;
  kind?: string;
  status?: string;
  budget?: string;
  note?: string;
}

export interface MvuShowbizCompany {
  name?: string;
  level?: string;
  capital?: string;
  revenue?: string;
  artists?: MvuShowbizCompanyArtist[];
  projects?: MvuShowbizCompanyProject[];
}

export interface MvuShowbizLookbookItem {
  id?: string;
  name: string;
  category?: string;
  colorway?: string;
  materials?: string;
  description: string;
  collection?: string;
  price?: string;
  status?: string;
  /** Lightweight reference to an existing turn/session image or compressed ~200x240px thumbnail */
  imageRef?: string;
  sourceTurnIndex?: number;
  autoCaptured?: boolean;
}

export interface MvuShowbizBrand {
  name?: string;
  style?: string;
  revenue?: string;
  soldOutRate?: string;
  lookbook?: MvuShowbizLookbookItem[];
}

export type MvuShowbizAssetCategory =
  | 'real_estate'
  | 'vehicles'
  | 'equity'
  | 'luxury';

export interface MvuShowbizAssetItem {
  name: string;
  category: MvuShowbizAssetCategory;
  valuation?: string;
  location?: string;
  note?: string;
}

export interface MvuShowbizSpouse {
  name: string;
  profession?: string;
  closeness?: number;
  statusNote?: string;
}

export interface MvuShowbizChild {
  name: string;
  age?: string;
  gender?: string;
  talent?: string;
  note?: string;
}

export interface MvuShowbizRelative {
  name: string;
  relation: string;
  profession?: string;
  note?: string;
}

export interface MvuShowbizFamily {
  maritalStatus?: string;
  spouse?: MvuShowbizSpouse | null;
  children?: MvuShowbizChild[];
  relatives?: MvuShowbizRelative[];
}

export interface MvuShowbizHotSearchItem {
  rank?: number;
  keyword: string;
  tag?: string;
  heatLabel?: string;
  reaction: string;
  sentiment?: 'positive' | 'mixed' | 'controversial';
}

export interface MvuShowbizChartEntry {
  rank: number;
  title: string;
  artist: string;
  chart: 'billboard' | 'melon' | 'regional';
  chartLabel?: string;
  metric?: string;
  isMcTrack?: boolean;
  movement?: string;
}

export type MvuShowbizStarRegion =
  | 'us_uk'
  | 'korea'
  | 'china'
  | 'japan'
  | 'intl_vpop';

export interface MvuShowbizRegionalStar {
  id?: string;
  name: string;
  handle?: string;
  region: MvuShowbizStarRegion;
  countryLabel?: string;
  role: string;
  groupOrAffil?: string;
  followersLabel?: string;
  followersCount?: number;
  tier?: string;
  note?: string;
  verified?: boolean;
}

export interface MvuShowbizFandomPlatform {
  platform: string;
  countLabel: string;
  deltaLabel?: string;
}

export interface MvuShowbizFanCampaign {
  title: string;
  status?: string;
  scale?: string;
  note?: string;
}

export interface MvuShowbizFandom {
  fandomName?: string;
  totalFansLabel?: string;
  loyaltyScore?: number;
  loyaltyLabel?: string;
  vibeNote?: string;
  platforms?: MvuShowbizFandomPlatform[];
  campaigns?: MvuShowbizFanCampaign[];
}

export interface MvuShowbizMeta {
  storyDate?: string;
  schedule?: string;
  headline?: string;
  stageName?: string;
  roles?: string[];
  starTier?: string;
  cashLabel?: string;
  netWorthLabel?: string;
  fansLabel?: string;
  agency?: string;
  inspiration?: MvuVitalStat;
  heat?: MvuVitalStat;
  pressureNote?: string;
  skills?: MvuShowbizSkill[];
  releases?: MvuShowbizRelease[];
  contracts?: MvuShowbizContract[];
  company?: MvuShowbizCompany;
  fashionBrand?: MvuShowbizBrand;
  assets?: MvuShowbizAssetItem[];
  family?: MvuShowbizFamily;
  hotSearch?: MvuShowbizHotSearchItem[];
  charts?: MvuShowbizChartEntry[];
  regionalStars?: MvuShowbizRegionalStar[];
  fandom?: MvuShowbizFandom;
}

export interface MvuPokemonBaseStats {
  hp: number;
  atk: number;
  def: number;
  spa: number;
  spd: number;
  spe: number;
}

export type MvuPokemonPowerRank = 'Sơ cấp' | 'Chiến đấu' | 'Tinh anh' | 'Đỉnh cao';

export interface MvuPokemonUnit {
  id: string;
  dexId: number;
  species: string;
  nickname?: string;
  gender?: '♂' | '♀' | '—';
  types: string[];
  level: number;
  hp: MvuVitalStat;
  expPercent: number;
  evolutionHint?: string;
  powerRank?: MvuPokemonPowerRank;
  friendship?: number;
  ability?: string;
  heldItem?: string;
  moves: string[];
  isShiny?: boolean;
  teraType?: string;
  nature?: string;
  baseStats?: MvuPokemonBaseStats;
  notes?: string;
}

export interface MvuPokedexEntry {
  dexId: number;
  species: string;
  status: 'seen' | 'caught';
  types?: string[];
  regionFound?: string;
  note?: string;
  isShiny?: boolean;
}

export interface MvuPokemonHonor {
  name: string;
  kind: 'badge' | 'ribbon' | 'credit';
  location?: string;
  issuer?: string;
  earnedAt?: string;
  note?: string;
}

export interface MvuPokemonMeta {
  storyDate?: string;
  region?: string;
  city?: string;
  moneyLabel?: string;
  trainerRank?: string;
  careerPath?: string;
  ageStage?: string;
  familyBackground?: string;
  auraTalent?: string;
  academyCredits?: string;
  party: MvuPokemonUnit[];
  pcBox: MvuPokemonUnit[];
  pokedex: MvuPokedexEntry[];
  badges: MvuPokemonHonor[];
  ribbons: MvuPokemonHonor[];
  credits: MvuPokemonHonor[];
}

export interface PokemonStarterProfile {
  regionId: string;
  regionName: string;
  startingCity: string;
  ageStage: string;
  familyBackground: string;
  careerPath: string;
  auraTalent?: string;
  starterSpecies: string;
  starterDexId: number;
  starterGender: '♂' | '♀' | '—';
  starterNickname?: string;
  starterShiny?: boolean;
  starterLevel?: number;
}

export type MvuHongKongRank =
  | 'Tứ Cửu'
  | 'Thảo Hài'
  | 'Bạch Chỉ Phiến'
  | 'Hồng Côn'
  | 'Phó Sơn Chủ'
  | 'Long Đầu';

export interface MvuHongKongTerritory {
  /** Tên khu vực (VD: Vượng Giác, Đồng La Loan, Tiêm Sa Chủy, Cửu Long, Du Ma Địa) */
  name: string;
  /** Tình trạng kiểm soát (VD: Kiểm soát vững, Đang tranh chấp, Đồng minh quản lý, Địa bàn địch) */
  status: string;
  /** Mức độ kiểm soát 0–100 */
  controlPct: number;
  /** Thu nhập định kỳ (VD: HK$ 120,000 / tuần) */
  incomeLabel?: string;
  /** Ghi chú địa bàn / tụ điểm nổi bật */
  note?: string;
}

export interface MvuHongKongBusiness {
  /** Tên cơ sở (VD: Hộp đêm Phượng Hoàng, Trà lâu Kim Long, Bãi xe Vượng Giác) */
  name: string;
  /** Loại hình (Hộp đêm, Quán bar, Sòng bài, Bãi xe, Trà lâu, Karaoke, Bến tàu...) */
  kind: string;
  /** Khu vực tọa lạc */
  district?: string;
  /** Doanh thu / dòng tiền (VD: +HK$ 45,000 / tuần) */
  revenueLabel?: string;
  /** Tình trạng vận hành (Đang làm ăn tốt, Đang bị để mắt, Mới tiếp quản...) */
  status?: string;
  note?: string;
}

export interface MvuHongKongBrother {
  /** Tên / biệt danh đàn em thân tín (VD: A Kiệt "Tóc Vàng", Đại Phi, Tiểu Bảo) */
  name: string;
  /** Vai trò / vị trí trong đường khẩu */
  role?: string;
  /** Độ trung thành 0–100 */
  loyalty: number;
  /** Trạng thái hiện tại (Đang giữ quán bar, Theo sát hộ tống, Đi thu tiền...) */
  status?: string;
  note?: string;
}

export interface MvuHongKongTriadFaction {
  /** Tên xã đoàn (VD: Hồng Hưng, Đông Tinh, Hòa Liên Thắng, 14K...) */
  name: string;
  /** Quan hệ hiện tại (Bổn bang, Đồng minh, Hòa hoãn, Căng thẳng, Đối địch) */
  relation: string;
  /** Điểm quan hệ -100 đến +100 */
  relationScore: number;
  /** Đầu tàu / đại ca phụ trách */
  leader?: string;
  /** Địa bàn chính */
  turf?: string;
  note?: string;
}

export interface MvuHongKongPoliceHeat {
  /** Mức độ chú ý của cảnh sát 0–100 */
  level: number;
  /** Đơn vị đang theo dõi (VD: O记 (OCTB), ICAC, Cảnh sát Hình sự Cửu Long) */
  agency: string;
  /** Nhãn trạng thái (VD: Êm ấm, Đang để mắt, Bám đuôi sát sao, Báo động càn quét) */
  statusLabel: string;
  /** Ghi chú diễn biến điều tra / cớm chìm */
  alertNote?: string;
}

export interface MvuHongKongMeta {
  /** Tên xã đoàn đang đầu quân (VD: Hồng Hưng, Hòa Liên Thắng, Đông Tinh) */
  societyName?: string;
  /** Đường khẩu / chi nhánh (VD: Đường khẩu Vượng Giác, Chi nhánh Đồng La Loan) */
  branchName?: string;
  /** Thứ bậc trong xã đoàn: Tứ Cửu → Thảo Hài → Bạch Chỉ Phiến → Hồng Côn → Phó Sơn Chủ → Long Đầu */
  rank: MvuHongKongRank;
  /** Biệt hiệu giang hồ (VD: Hạo Nam Vượng Giác, A Phong Cửu Long) */
  streetAlias?: string;
  /** Uy danh giang hồ 0–100 */
  reputation: number;
  /** Nhãn mô tả uy danh (VD: Tân binh có tiếng, Đàn anh khu phố, Danh chấn Cảng Thơm) */
  reputationLabel?: string;
  /** Nghĩa khí anh em 0–100 */
  brotherhood: number;
  /** Nhãn nghĩa khí (VD: Trọng tình trọng nghĩa, Huynh đệ đồng lòng) */
  brotherhoodLabel?: string;
  /** Tiền mặt hiện có tính bằng HK$ */
  cashHkd?: number;
  /** Chuỗi hiển thị tiền mặt (VD: HK$ 280,000) */
  cashLabel?: string;
  /** Tài sản cá nhân sở hữu (biệt thự, xe sang, đồng hồ Rolex, cổ phiếu...) */
  personalAssets?: string[];
  /** Mốc thời gian / không khí đêm hiện tại */
  storyDate?: string;
  /** Dòng tin ngắn / tình hình giang hồ đêm nay */
  headline?: string;
  /** Danh sách địa bàn kiểm soát / tranh chấp */
  territories?: MvuHongKongTerritory[];
  /** Danh sách sản nghiệp / cơ sở kinh doanh */
  businesses?: MvuHongKongBusiness[];
  /** Danh sách huynh đệ / đàn em thân tín */
  brothers?: MvuHongKongBrother[];
  /** Quan hệ với các xã đoàn (Hồng Hưng, Đông Tinh, Hòa Liên Thắng...) */
  factions?: MvuHongKongTriadFaction[];
  /** Mức độ chú ý của Cảnh sát (O记 / ICAC) */
  policeHeat?: MvuHongKongPoliceHeat;
}

export type MvuEsportsStage =
  | 'Vòng bảng'
  | 'First Stand'
  | 'Playoff'
  | 'Chung kết Khu vực'
  | 'MSI'
  | 'Chung kết Thế giới';

export interface MvuEsportsStats {
  /** APM / Mechanics — Thao tác cá nhân 0–100 */
  apm: number;
  /** Phản xạ giao tranh 0–100 */
  reflex: number;
  /** Chiến thuật / Macro 0–100 */
  tactics: number;
  /** Tâm lý thi đấu / Mental 0–100 */
  mentality: number;
  /** Bể tướng / Champion Pool 0–100 */
  championPool?: number;
  /** Độ ăn ý đội hình / Synergy 0–100 */
  synergy?: number;
}

export interface MvuEsportsMatchSlot {
  ign: string;
  role: string;
  champion: string;
  kda?: string;
  cs?: number;
  note?: string;
  isPlayer?: boolean;
}

export interface MvuEsportsActiveMatch {
  /** Nhãn loạt trận (VD: LCK Playoff BO5 · Ván 5 · Silver Scrapes) */
  seriesLabel?: string;
  /** Thể thức (VD: Fearless Draft · BO5) */
  format?: string;
  /** Thời gian / trạng thái trong ván (VD: 28:40 · Tranh chấp Baron) */
  gameClock?: string;
  /** Tỷ số mạng / mục tiêu (VD: 14–11 · Rồng 3–2) */
  scoreLabel?: string;
  /** Chênh lệch vàng (VD: Đội Xanh +2.4k Vàng) */
  goldDiff?: string;
  blueTeam?: string;
  redTeam?: string;
  blueBans?: string[];
  redBans?: string[];
  /** Danh sách tướng đã bị khóa ở các ván trước (Fearless Draft) */
  fearlessLocked?: string[];
  blueLineup?: MvuEsportsMatchSlot[];
  redLineup?: MvuEsportsMatchSlot[];
}

export interface MvuEsportsStanding {
  rank: number;
  team: string;
  wins: number;
  losses: number;
  pointsLabel?: string;
  isPlayerTeam?: boolean;
}

export interface MvuEsportsTeammate {
  /** ID thi đấu (VD: Oner, Chovy, Levi, Viper) */
  ign: string;
  realName?: string;
  /** Vị trí (Đường Trên, Đi Rừng, Đường Giữa, Xạ Thủ, Hỗ Trợ, Head Coach...) */
  role: string;
  /** Tướng tủ nổi bật */
  signatureChamps?: string[];
  /** Độ ăn ý phối hợp 0–100 */
  synergy: number;
  /** Phong độ hiện tại (Ổn định, Đang bay cao, Hơi căng thẳng...) */
  form?: string;
  note?: string;
}

export interface MvuEsportsRival {
  /** ID thi đấu đối thủ */
  ign: string;
  team?: string;
  role?: string;
  threatLevel?: string;
  rivalryNote?: string;
}

export interface MvuEsportsForumItem {
  /** Tiêu đề bài đăng diễn đàn / tin chuyển nhượng */
  title: string;
  /** Nguồn (FMKorea, Hupu, Reddit, Chợ Chuyển Nhượng, Bình luận sau trận...) */
  source: string;
  /** Loại tin (Chuyển nhượng, Hot sau trận, Drama, Phân tích...) */
  tag?: string;
  summary: string;
}

export interface MvuEsportsMeta {
  /** Vai trò sự nghiệp: Tuyển thủ chuyên nghiệp hoặc Huấn luyện viên trưởng */
  careerMode?: 'player' | 'head_coach';
  /** ID thi đấu / Danh xưng HLV (VD: Zero, Faker, HLV KkOma...) */
  ign: string;
  /** Vị trí thi đấu (Đường Giữa, Đi Rừng, Xạ Thủ, Đường Trên, Hỗ Trợ, Huấn Luyện Viên Trưởng) */
  role: string;
  /** Danh sách tướng tủ / bài chiến thuật sở trường */
  signatureChamps?: string[];
  /** Chiến đội hiện tại */
  teamName: string;
  /** Giải đấu / Khu vực (VD: LCK, LPL, LEC, LCP/VCS, LCS, CBLOL) */
  leagueName?: string;
  /** Sự kiện giải đấu hiện tại (First Stand 2026 / MSI 2026 / CKTG 2026 / LCK Mùa Xuân 2026) */
  tournamentEvent?: string;
  /** Luật Fearless Draft đang áp dụng */
  fearlessDraft?: boolean;
  /** Áp lực truyền thông & dư luận 0–100 (FMKorea, Hupu, Reddit, xe tải biểu ngữ) */
  mediaPressure?: number;
  mediaPressureLabel?: string;
  /** Tiền lương / Ngân sách / Hợp đồng tài trợ */
  salaryLabel?: string;
  /** Số dư tài khoản / Tiền mặt cá nhân (KRW / CNY / USD / VNĐ) */
  cashLabel?: string;
  /** Tài sản cá nhân sở hữu (căn hộ, xe cộ, bộ gear thi đấu, cổ phần...) */
  assets?: string[];
  /** Hạng Rank đơn / Danh tiếng HLV (VD: Top 1 Thách Đấu Hàn · 1,620 LP) */
  rankTier?: string;
  /** Chỉ số tuyển thủ / đội hình: Mechanics · Macro · Champion Pool · Mental · Synergy */
  stats: MvuEsportsStats;
  /** Vòng đấu hiện tại */
  stage: MvuEsportsStage;
  /** Tên mùa giải (VD: LCK 2026 · Mùa Xuân · Playoff BO5) */
  seasonLabel?: string;
  /** Thành tích Thắng – Bại của chiến đội */
  wins: number;
  losses: number;
  /** Thứ hạng hiện tại của chiến đội (VD: #2 / 10) */
  teamRank?: string;
  /** Trận đấu tiếp theo */
  nextMatch?: string;
  /** Dòng tin nóng nổi bật sau trận */
  headline?: string;
  /** Diễn biến ván đấu 5v5 hiện tại / gần nhất (Ban/Pick Fearless Draft & KDA) */
  activeMatch?: MvuEsportsActiveMatch;
  /** BXH mùa giải rút gọn */
  standings?: MvuEsportsStanding[];
  /** Danh sách đội hình / đồng đội chủ lực */
  teammates?: MvuEsportsTeammate[];
  /** Danh sách đối thủ truyền kiếp */
  rivals?: MvuEsportsRival[];
  /** Tin đồn chuyển nhượng & phản ứng cộng đồng mạng / diễn đàn Esports */
  forumBuzz?: MvuEsportsForumItem[];
}

export type MvuHunterRank =
  | 'Cấp 4'
  | 'Cấp 3'
  | 'Chuẩn Cấp 2'
  | 'Cấp 2'
  | 'Chuẩn Cấp 1'
  | 'Cấp 1'
  | 'Đặc Biệt Cấp 1'
  | 'Đặc Cấp'
  | 'Cấp E'
  | 'Cấp D'
  | 'Cấp C'
  | 'Cấp B'
  | 'Cấp A'
  | 'Cấp S';

export type HunterJjkTimelineId =
  | 'main_2018_06'
  | 'hidden_inventory_2006_08'
  | 'night_parade_2017_11'
  | 'shibuya_2018_10'
  | 'culling_game_2018_11'
  | 'custom';

export interface HunterJjkSixStats {
  /** Tổng lượng chú lực (0–220; 0 kết hợp Thể thuật >= 90 là Thiên Dữ Chú Phược 0 chú lực) */
  ceTotal: number;
  /** Đầu ra chú lực (0–220) */
  ceOutput: number;
  /** Khống chế chú lực (0–220) */
  ceControl: number;
  /** Thể thuật (0–220) */
  physical: number;
  /** Trí lực (0–220) */
  intellect: number;
  /** Độ bền tinh thần (0–220) */
  spirit: number;
}

export interface HunterJjkInnateTechnique {
  /** Tên Sinh Đắc Thuật Thức */
  name: string;
  /** Hiệu ứng cốt lõi */
  description?: string;
  /** Độ thuần thục (0–100%) */
  mastery: number;
  /** Tầng giải phóng (Sơ khai | Thành thạo | Cực Chi Phiên | Lĩnh Ngộ Đảo Ngược | Bậc Thầy) */
  stage?: string;
  /** Ràng buộc / hạn chế đặc thù của thuật thức */
  restriction?: string;
  /** Chiêu thức mở rộng / vận dụng nâng cao */
  extensionMoves?: string[];
}

export interface HunterJjkBindingVow {
  name: string;
  effect: string;
}

export interface HunterJjkCombatant {
  name: string;
  faction?: string;
  /** Mức độ uy hiếp TL 1–10 */
  threatLevel?: number;
  status?: string;
}

export interface HunterJjkExpandedDomain {
  name: string;
  caster?: string;
  effect?: string;
}

export interface HunterJjkCombatState {
  active: boolean;
  domainClash: boolean;
  briefing?: string;
  combatants?: HunterJjkCombatant[];
  expandedDomains?: HunterJjkExpandedDomain[];
}

export interface HunterJjkBondCharacter {
  name: string;
  gender?: string;
  age?: number;
  role?: string;
  powerEval?: string;
  threatLevel?: number;
  mbti?: string;
  jungFunctions?: string;
  status?: string;
  technique?: string;
  domain?: string;
  trumpCard?: string;
  stage?: string;
  /** Độ hảo cảm (-100 đến 100) */
  affection: number;
  /** Độ tín nhiệm (0 đến 100) */
  trust: number;
  impression?: string;
}

export interface HunterJjkLongArc {
  mainAxis: string;
  currentAct: string;
  factionAgendas: string[];
  unresolvedHooks: string[];
}

export interface HunterJjkWorldEvent {
  name: string;
  description: string;
}

export interface HunterJjkWorldProfile {
  timelineId: HunterJjkTimelineId;
  timelineLabel: string;
  startDate: string;
  faction: string;
  rank: MvuHunterRank;
  sixStats: HunterJjkSixStats;
  techniqueName: string;
  techniqueEffect: string;
  techniqueVowText: string;
  powerChips: string[];
  vowChips: string[];
  startingWeapon?: string;
  startingYen?: number;
  /** Ghi chú nội bộ khi người chơi bật ngôn từ vô địch / mất cân bằng nhân quả để AI tự bổ sung ràng buộc lượt 1 */
  autoBalanceNotice?: string;
}

export interface MvuHunterMission {
  /** Tên nhiệm vụ thanh tẩy / Ủy thác từ Cửa Sổ / Cổng Hầm Ngục */
  title: string;
  /** Phân loại (Ủy thác Cửa Sổ, Thanh tẩy Chú linh, Hộ tống, Cổng Hầm Ngục...) */
  kind?: string;
  /** Độ nguy hiểm / Cấp bậc chú linh (Cấp 4..Đặc Cấp hoặc Cấp E..S) */
  dangerRank: string;
  /** Độ quan trọng (S / A / B / C) */
  importance?: string;
  /** Địa điểm xuất hiện chú linh / nhiệm vụ */
  location?: string;
  /** Mục tiêu cụ thể */
  target?: string;
  /** Phần thưởng (Yên Nhật, Chú cụ, Điểm công huân...) */
  reward?: string;
  /** Tiền thưởng quy đổi Yên Nhật */
  rewardYen?: number;
  /** Trạng thái / Tiến độ (Đang tiến hành, Báo động đỏ, Hoàn thành...) */
  status?: string;
  note?: string;
}

export interface MvuHunterRelic {
  /** Tên vũ khí / chú cụ / đạo cụ */
  name: string;
  /** Phẩm cấp (Đặc Cấp, Chuẩn Đặc Cấp, Cấp 1..4, Cấp S..D) */
  grade?: string;
  /** Loại (Chú cụ cận chiến, Đặc Cấp Chú Cụ, Bùa kết giới, Dược phẩm...) */
  kind?: string;
  /** Số lượng sở hữu */
  quantity?: number;
  /** Hiệu ứng thuật thức / đặc tính thực chiến */
  effect: string;
  /** Đang trang bị hay cất trong hành trang */
  equipped?: boolean;
}

export interface MvuHunterSquadMate {
  /** Tên đồng đội */
  name: string;
  /** Cấp bậc (Cấp 1, Đặc Cấp, Cấp A...) */
  rank?: string;
  /** Vai trò tác chiến */
  role?: string;
  /** Hệ thuật thức / dị năng đặc trưng */
  ability?: string;
  /** Độ tin cậy / ăn ý tác chiến 0–100 */
  trust: number;
  /** Trạng thái hiện tại */
  status?: string;
  note?: string;
}

export interface MvuHunterMeta {
  /** Tổ chức / Phe phái (Cao Chuyên Tokyo, Cao Chuyên Kyoto, Ngự Tam Gia, Chú Thuật Sư Tự Do, Nguyền Rủa Sư, Phe Chú Linh...) */
  associationName?: string;
  /** Phe phái chính thức trong Chú Thuật Giới */
  faction?: string;
  /** Cấp bậc Chú Thuật Sư hoặc Thợ Săn */
  rank: MvuHunterRank;
  /** Danh hiệu / Thân phận / Biệt danh tác chiến */
  codename?: string;
  roleTitle?: string;
  gender?: string;
  age?: number;
  /** Hệ Thuật thức / Sinh Đắc Thuật Thức ngắn gọn (tương thích save cũ) */
  techniqueSystem: string;
  /** Danh sách thuật thức / chiêu thức đã nắm vững */
  signatureSkills?: string[];
  /** Lãnh địa (Triển khai Lãnh địa) nếu đã thức tỉnh */
  domainExpansion?: string;
  /** Chú lực / Ma lực hiện tại */
  manaCurrent: number;
  /** Chú lực / Ma lực tối đa */
  manaMax: number;
  /** Nhãn hiển thị hệ năng lượng */
  manaLabel?: string;
  /** Thể lực (HP) hiện tại & tối đa */
  hpCurrent?: number;
  hpMax?: number;
  bodyStatus?: string;
  mentalStatus?: string;
  statusEffects?: Array<{ name: string; detail?: string }>;
  /** Chỉ số Ô nhiễm / Áp lực tâm trí 0–100 */
  corruption: number;
  corruptionLabel?: string;
  /** 6 chỉ số chú thuật (ASV) */
  sixStats?: HunterJjkSixStats;
  /** Hồ sơ Sinh Đắc Thuật Thức chi tiết */
  innateTechnique?: HunterJjkInnateTechnique;
  /** Phản Chuyển Thuật Thức */
  reverseCursedTechnique?: string;
  /** Năng lực Lãnh Địa / Kháng Lãnh Địa */
  domainAbility?: string;
  /** Số lần từng tung Hắc Thiểm */
  blackFlashCount?: number;
  /** Danh sách Ràng buộc / Khế ước đang hiệu lực */
  bindingVows?: HunterJjkBindingVow[];
  /** Tài chính Yên Nhật & Danh vọng Chú Thuật Giới */
  yen?: number;
  reputation?: number;
  creditsLabel?: string;
  cashLabel?: string;
  assets?: string[];
  /** Vũ khí đang trang bị & các ô trang bị */
  equippedWeapon?: string;
  equippedSlots?: Record<string, string>;
  windowQuestsCompleted?: number;
  /** Dòng thời gian, Chương truyện & Độ cải biên nguyên tác */
  storyDate?: string;
  currentDateTime?: string;
  timelineArc?: string;
  canonDivergence?: number;
  upcomingEvent?: { name: string; countdownDays: number };
  headline?: string;
  /** Trạng thái giao chiến & Xung đột lãnh địa */
  combat?: HunterJjkCombatState;
  /** Mạng lưới nhân vật (MBTI + Bát Duy Jung + TL + Hảo cảm / Tín nhiệm) */
  bonds?: HunterJjkBondCharacter[];
  /** Trục chính 4 màn & Danh sách theo dõi tương tác */
  longArc?: HunterJjkLongArc;
  /** Sự kiện thế giới đang diễn ra */
  worldEvents?: HunterJjkWorldEvent[];
  /** Chuỗi nhân quả Hiệu ứng Cánh Bướm */
  butterflyEffects?: string[];
  /** Bảng Ủy thác / Nhiệm vụ */
  missions?: MvuHunterMission[];
  /** Hành trang Chú cụ & Đạo cụ */
  relics?: MvuHunterRelic[];
  /** Tổ đội phối hợp (tương thích save cũ) */
  squad?: MvuHunterSquadMate[];
}

export type MvuCourtTrack = 'Hậu Cung' | 'Quan Trường' | 'Nội Trạch · Gia Tộc';

export interface MvuCourtFactionMember {
  name: string;
  /** Phẩm hàm / Vai vế (VD: Đích Mẫu, Hoàng Hậu, Thái Sư, Đích Trưởng Tử) */
  title?: string;
  /** Phe phái (VD: Phủ Quốc Công · Chính Viện, Phe Đông Cung, Phe Hoàng Hậu) */
  faction?: string;
  /** Độ tín nhiệm 0–100 */
  trust: number;
  /** Độ cảnh giác 0–100 */
  suspicion: number;
  /** Lập trường ngắn gọn: Đồng minh | Trung lập | Dè chừng | Đối địch */
  stance?: string;
  note?: string;
}

export interface MvuCourtConfidant {
  name: string;
  /** Vai trò: Nha hoàn thân cận | Ma ma tâm phúc | Quản sự | Mật thám | Mưu sĩ */
  role: string;
  /** Trung thành 0–100 */
  loyalty: number;
  /** Sở trường (sổ sách, dò tin, trà dược, liên lạc...) */
  specialty?: string;
  /** Nhiệm vụ đang phụ trách */
  assignment?: string;
  status?: string;
}

export interface MvuCourtEstateItem {
  name: string;
  /** Loại sản nghiệp: Của hồi môn | Ngân phiếu | Ruộng đất · Điền trang | Cửa hiệu · Thương điếm | Trân bảo */
  kind: string;
  /** Giá trị / Quy mô (VD: 800 Lạng Bạc, 120 Mẫu ruộng tốt) */
  valueLabel?: string;
  /** Hoa lợi định kỳ (VD: +120 Lạng / quý) */
  yieldLabel?: string;
  status?: string;
  note?: string;
}

export interface MvuCourtSchemeItem {
  title: string;
  /** Loại: Mưu cục | Manh mối | Bằng chứng | Lời đồn cần hóa giải */
  kind?: string;
  /** Tiến độ: Ẩn nhẫn thu thập | Đang bày cục | Sắp thu lưới | Đã thành công | Bị phát giác */
  stage: string;
  /** Mức độ rủi ro: Thấp | Trung bình | Cao */
  riskLevel?: string;
  /** Mục tiêu / Nhân vật liên quan */
  target?: string;
  note?: string;
}

export interface MvuCourtMeta {
  /** Lộ tuyến: Hậu Cung | Quan Trường | Nội Trạch · Gia Tộc */
  track: MvuCourtTrack;
  /** Tước vị / Phẩm hàm đầy đủ */
  rankTitle: string;
  /** Phẩm cấp ngắn gọn (VD: Tòng Ngũ Phẩm, Chính Lục Phẩm · Quý Nhân, Thứ Nữ Phủ Quốc Công) */
  rankGrade?: string;
  /** Phủ đệ / Cung viện / Nha môn hiện cư trú */
  residence?: string;
  /** Thế lực hậu thuẫn */
  patron: string;
  /** Chỉ số Uy tín / Thánh sủng (0–100) */
  prestige: number;
  /** Nhãn động của Uy tín / Thánh sủng */
  prestigeLabel?: string;
  /** Nhãn chỉ số chính: Thánh Sủng (Hậu cung) hoặc Uy Tín (Quan trường / Gia tộc) */
  prestigeMetricName?: 'Thánh Sủng' | 'Uy Tín';
  /** Ngân phiếu & bạc mặt hiện có */
  silverLabel?: string;
  /** Tóm tắt sản nghiệp / của hồi môn */
  dowrySummary?: string;
  /** Niên đại / Giờ canh */
  storyDate?: string;
  /** Tin mật / Biến động nội trạch · triều cục */
  headline?: string;
  /** Sơ đồ phe phái & nhân vật chủ chốt */
  factions?: MvuCourtFactionMember[];
  /** Danh sách tâm phúc / nha hoàn / mật thám dưới trướng */
  confidants?: MvuCourtConfidant[];
  /** Của hồi môn / Ngân phiếu / Ruộng đất / Cửa hiệu đang nắm giữ */
  estates?: MvuCourtEstateItem[];
  /** Các mưu kế / manh mối đang triển khai */
  schemes?: MvuCourtSchemeItem[];
}

export type MvuApocalypseEvolutionTier =
  | 'Người thường'
  | 'Cấp 1'
  | 'Cấp 2'
  | 'Cấp 3'
  | 'Cấp 4'
  | 'Cấp 5'
  | 'Cấp 6'
  | 'Cấp 7';

export interface MvuApocalypseAbilityItem {
  name: string;
  element: string;
  tier?: string;
  note?: string;
}

export interface MvuApocalypseSpaceStorage {
  active: boolean;
  capacityLabel?: string;
  summary?: string;
  items?: string[];
}

export interface MvuApocalypseCrystalCores {
  totalCount?: number;
  summary: string;
  breakdown?: string;
}

export interface MvuApocalypseBase {
  name: string;
  location?: string;
  levelLabel: string;
  defenseScore?: number;
  wallLevel: string;
  powerWaterLevel: string;
  hydroponicsLevel: string;
  armoryWorkshopLevel: string;
  note?: string;
}

export interface MvuApocalypseVehicle {
  name: string;
  kind?: string;
  armorLevel?: string;
  fuelPct?: number;
  durabilityPct?: number;
  upgrades?: string[];
  status?: string;
  note?: string;
}

export interface MvuApocalypseSupplies {
  food: string;
  water: string;
  fuel: string;
  medicine: string;
  ammo: string;
}

export interface MvuApocalypseDisaster {
  currentOrNext: string;
  countdown?: string;
  severity?: string;
  preparednessPct?: number;
  note?: string;
}

export interface MvuApocalypseMember {
  name: string;
  profession: string;
  ability?: string;
  loyalty: number;
  status?: string;
  note?: string;
}

export type ApocalypseFamilyTierId = 'top' | 'wealthy' | 'middle' | 'bottom';

export type ApocalypseEntryId = 0 | 1 | 2 | 3 | 4;

export type ApocalypseGoldenFingerId =
  | 'Không gian chứa đồ'
  | 'Cửa hàng hệ thống'
  | 'Quay ngược thời gian'
  | 'Tiến hóa vô hạn'
  | 'Lò luyện vạn vật'
  | 'Không';

export interface ApocalypseCharacterProfile {
  name: string;
  gender: 'Nam' | 'Nữ';
  age: number;
  occupation: string;
  familyTier: ApocalypseFamilyTierId;
  familyLabel: string;
  shelterCustom?: string;
  shelterDefault: string;
  startingSuppliesNote: string;
  startingManpowerNote: string;
  entryId: ApocalypseEntryId;
  entryName: string;
  goldenFinger: ApocalypseGoldenFingerId;
  gapNote?: string;
  snowpiercerDlc?: boolean;
}

export interface MvuFrozenWorldInfo {
  year?: number | null;
  month?: number | null;
  day?: number | null;
  timeText: string;
  location: string;
  weather: string;
  temperature: string;
  feelsLike: string;
  disasterStage: string;
  disasterCountdown: string;
  latestNews?: string;
  newsList: string[];
  snowDepthMeters: number;
  blizzardCount: number;
  worldEvents: Record<string, string>;
}

export interface MvuFrozenPlayerProfile {
  name: string;
  gender: string;
  age: string;
  occupation: string;
  height?: string;
  weight?: string;
  background?: string;
  familyBackground: string;
  entryMode?: string;
}

export interface MvuFrozenGoldenFinger {
  name: string;
  level: number;
  exp: number;
  nextLevelExp: number;
  details: string;
}

export interface MvuFrozenPlayerState {
  profile: MvuFrozenPlayerProfile;
  goldenFinger: MvuFrozenGoldenFinger;
  stamina: number;
  dominance: number;
  currency?: string;
  personalAssets?: string[];
}

export interface MvuFrozenShelterTechItem {
  level: number;
  status: string;
}

export interface MvuFrozenShelterDemographics {
  professions: {
    'Công Nhân Kỹ Thuật': number;
    'Nhân Viên Hành Chính': number;
    'Trí Thức Cấp Cao': number;
    'An Ninh': number;
    'Lao Động Phổ Thông': number;
    'Già Yếu Bệnh Tật': number;
  };
  gender: {
    'Nam Giới': number;
    'Nữ Giới': number;
  };
  ageMale: {
    'Dưới 20 Tuổi': number;
    '21-40 Tuổi': number;
    '41-60 Tuổi': number;
    'Trên 60 Tuổi': number;
  };
  ageFemale: {
    'Dưới 20 Tuổi': number;
    '21-40 Tuổi': number;
    '41-60 Tuổi': number;
    'Trên 60 Tuổi': number;
  };
  femaleStatus: {
    'Còn Trinh': number;
    'Mất Trinh': number;
    'Kỳ Kinh Nguyệt': number;
    'Mang Thai': number;
  };
  prisoners: {
    'Nam Giới': number;
    'Nữ Giới': number;
  };
  specialStats: {
    'Còn Trinh Dưới 20 Tuổi': number;
    'Còn Trinh 21-40 Tuổi': number;
  };
}

export interface MvuFrozenShelter {
  name: string;
  location: string;
  level: string;
  affiliation: string;
  established: boolean;
  indoorTemp: string;
  securityLevel: number;
  defense: number;
  capacity: number;
  population: number;
  resources: Record<string, string | number>;
  members: Record<string, string>;
  tech: {
    'Hệ Thống Sưởi Ấm': MvuFrozenShelterTechItem;
    'Trồng Trọt Nhà Kính': MvuFrozenShelterTechItem;
    'Hệ Thống Lọc Nước': MvuFrozenShelterTechItem;
    'Dây Chuyền Sản Xuất': MvuFrozenShelterTechItem;
    'Trạm Y Tế': MvuFrozenShelterTechItem;
  };
  rules: string[];
  punishments: string[];
  demographics: MvuFrozenShelterDemographics;
}

export type MvuFrozenSupplyCategoryKey =
  | 'Thức Ăn Và Nước'
  | 'Thuốc Y Tế'
  | 'Nhiên Liệu Năng Lượng'
  | 'Vật Liệu Xây Dựng'
  | 'Vũ Khí Đạn Dược'
  | 'Công Cụ Linh Kiện'
  | 'Giáp Và Quần Áo'
  | 'Tạp Vật Khác';

export interface MvuFrozenSupplyItem {
  name: string;
  count: number;
  unit?: string;
  note?: string;
}

export interface MvuFrozenSupplies {
  inShelter: Record<MvuFrozenSupplyCategoryKey, Record<string, MvuFrozenSupplyItem>>;
  externalStorage: string[];
  scavengeableOutside: string[];
}

export interface MvuFrozenForce {
  name: string;
  type: string;
  level: string;
  memberCount: number;
  strength: string;
  location?: string;
  relation: string;
  leader?: string;
  activity?: string;
  note?: string;
}

export interface MvuFrozenCharacter {
  name: string;
  gender?: string;
  age?: string;
  identity?: string;
  status: string;
  affinity: string;
  loyalty: number;
  residence?: string;
  accompanying: boolean;
  currentThought?: string;
  note?: string;
}

export interface MvuFrozenHaremMember {
  name: string;
  identity?: string;
  relation?: string;
  status: string;
  affinity: number;
  loyalty: number;
  inHeat?: boolean;
  pregnant?: boolean;
  virgin?: boolean;
  menstruating?: boolean;
  nsfwStatus?: string;
  currentThought?: string;
  note?: string;
}

export interface MvuFrozenExplorationRecord {
  location: string;
  status?: string;
  day?: string;
  survivors?: string;
  note?: string;
}

export interface MvuFrozenEvents {
  worldEvents: Record<string, string>;
  storyLog: string[];
  currentActivities: string[];
  explorationLog: MvuFrozenExplorationRecord[];
}

export interface MvuFrozenGlobalState {
  version: '3.1.3';
  world: MvuFrozenWorldInfo;
  player: MvuFrozenPlayerState;
  shelters: Record<string, MvuFrozenShelter>;
  supplies: MvuFrozenSupplies;
  forces: Record<string, MvuFrozenForce>;
  characters: Record<string, MvuFrozenCharacter>;
  harem: Record<string, MvuFrozenHaremMember>;
  events: MvuFrozenEvents;
  lastPatchAnalysis?: string;
}

export interface MvuApocalypseMeta {
  /** Chế độ chơi Mạt Thế đang kích hoạt (tương thích bản lưu cũ) */
  subMode?: ApocalypseSubMode;
  /** Dữ liệu Băng Phong Toàn Cầu v3.1.3 chuẩn 7 tab & 5-op JSONPatch */
  frozenGlobal?: MvuFrozenGlobalState;
  /** Cấp tiến hóa (Cấp 1–7 hoặc Người thường ở Chế độ 2) */
  evolutionTier: MvuApocalypseEvolutionTier;
  /** Tiến độ đột phá / trạng thái dị năng */
  evolutionNote?: string;
  /** Danh sách dị năng đa hệ đang sở hữu */
  abilities?: MvuApocalypseAbilityItem[];
  /** Không gian trữ vật (nếu đã thức tỉnh) */
  spaceStorage?: MvuApocalypseSpaceStorage;
  /** Kho Tinh Hạch (Crystal Core) & tiền tệ trao đổi mạt thế */
  crystalCores?: MvuApocalypseCrystalCores;
  /** Tài sản cá nhân sở hữu (xe bọc thép, căn hộ gia cố, kho riêng, trang bị...) */
  personalAssets?: string[];
  /** Tình trạng Căn cứ & 4 hạng mục nâng cấp cốt lõi */
  base?: MvuApocalypseBase;
  /** Phương tiện / Xe Bọc Thép */
  vehicle?: MvuApocalypseVehicle;
  /** Kho vật tư sinh tồn cốt lõi (Lương thực · Nước sạch · Xăng dầu · Thuốc kháng sinh · Đạn dược) */
  supplies?: MvuApocalypseSupplies;
  /** Cảnh báo Chu kỳ Thiên tai kép sắp tới */
  disaster?: MvuApocalypseDisaster;
  /** Nhân lực căn cứ / Đồng đội sinh tồn */
  members?: MvuApocalypseMember[];
  /** Ngày mạt thế / Mốc thời gian */
  storyDate?: string;
  /** Diễn biến tình thế sinh tồn mới nhất */
  headline?: string;
}

export type MvuDouluoRingColor =
  | 'Trắng'
  | 'Vàng'
  | 'Tím'
  | 'Đen'
  | 'Đỏ'
  | 'Cam Kim'
  | 'Vàng Kim'
  | 'Thần Kim';

export interface MvuDouluoSoulRing {
  index: number;
  ageYears?: number;
  ageLabel: string;
  color: MvuDouluoRingColor;
  goldStripes?: number;
  sourceBeast?: string;
  skillName: string;
  skillDesc?: string;
}

export interface MvuDouluoMartialSoul {
  name: string;
  quality: string;
  category?: string;
  extremeAttribute?: string;
  isAwakenedTrueBody?: boolean;
  note?: string;
  rings: MvuDouluoSoulRing[];
}

export type MvuDouluoSoulBoneSlot =
  | 'Đầu'
  | 'Thân mình'
  | 'Tay trái'
  | 'Tay phải'
  | 'Chân trái'
  | 'Chân phải'
  | 'Ngoại Phụ';

export interface MvuDouluoSoulBone {
  slot: MvuDouluoSoulBoneSlot;
  name: string;
  ageLabel: string;
  skillName?: string;
  effect?: string;
}

export interface MvuDouluoDomainItem {
  name: string;
  kind?: string;
  effect?: string;
}

export interface MvuDouluoBattleArmor {
  tier: string;
  name?: string;
  forgeGrade?: string;
  progress?: string;
  effect?: string;
}

export interface MvuDouluoMecha {
  tier: string;
  name?: string;
  effect?: string;
}

export interface MvuDouluoSoulTool {
  name: string;
  levelLabel?: string;
  kind?: string;
  effect?: string;
}

export interface MvuDouluoGodhood {
  godTitle?: string;
  godTier?: string;
  trialName?: string;
  trialProgress?: string;
  divineWeapon?: string;
  note?: string;
}

export interface MvuDouluoFactionStanding {
  name: string;
  standing: string;
  score?: number;
  role?: string;
  note?: string;
}

export interface MvuDouluoButterflyEvent {
  title: string;
  divergence: string;
  impact?: string;
}

export interface MvuDouluoMeta {
  /** Phần hiện tại: Đấu 1 / Đấu 2 / Đấu 3 */
  era?: DouluoEraId;
  /** Nhãn thời đại hiển thị */
  eraLabel?: string;
  /** Thiên hiện tại theo nguyên tác */
  arcTitle?: string;
  /** Màn / phân đoạn hiện tại */
  sceneTitle?: string;
  /** Đấu La lịch */
  douluoDate?: string;
  /** Hiệu ứng Hồ Điệp (0–100) đo độ sai lệch so với nguyên tác */
  butterflyScore?: number;
  /** Tóm tắt sai lệch so với nguyên tác */
  butterflySummary?: string;
  /** Các sự kiện viết lại vĩnh viễn đã xảy ra */
  butterflyEvents?: MvuDouluoButterflyEvent[];
  /** Cấp bậc Hồn lực (1–150+) */
  soulPowerRank: number;
  /** Danh hiệu tu vi (Hồn Sĩ → Phong Hào Đấu La → Cực Hạn Đấu La → Thần Vị) */
  rankTitle: string;
  /** Cấp bậc chiến lực tương đương (VD: Đỉnh phong Hồn Vương · Sánh ngang Hồn Đế) */
  equivalentTier?: string;
  /** Cảnh giới Tinh thần lực (Linh Thông → Linh Hải → Linh Uyên → Linh Vực → Thần Nguyên) */
  spiritualPower?: string;
  /** Danh sách Võ Hồn (hỗ trợ Song Sinh / Tam Sinh Võ Hồn) kèm Hồn Hoàn */
  martialSouls: MvuDouluoMartialSoul[];
  /** Hồn Cốt 6 vị trí + Ngoại Phụ Hồn Cốt */
  soulBones: MvuDouluoSoulBone[];
  /** Lĩnh Vực đã lĩnh ngộ */
  domains?: MvuDouluoDomainItem[];
  /** Võ Hồn Dung Hợp Kỹ */
  fusionSkills?: string[];
  /** Hồn Linh đang khế ước (Đấu 2 / Đấu 3) */
  soulSpirits?: string[];
  /** Đấu Khải (1–4 chữ) */
  battleArmor?: MvuDouluoBattleArmor;
  /** Cơ Giáp (Trắng/Vàng/Tím/Đen/Đỏ) */
  mecha?: MvuDouluoMecha;
  /** Hồn Đạo Khí đang trang bị */
  soulTools?: MvuDouluoSoulTool[];
  /** Thần Vị & Tiến độ Cửu Khảo */
  godhood?: MvuDouluoGodhood;
  /** Kim Hồn Tệ */
  goldSoulCoins?: string;
  /** Điểm công hiến (Sử Lai Khắc / Đường Môn / Truyền Linh Tháp / Liên Bang...) */
  contributionPoints?: string;
  /** Tài sản & Sản nghiệp sở hữu (Phủ đệ, cổ phần Thương hội, kho tiên thảo/khoáng mạch...) */
  assets?: string[];
  /** Danh vọng Thế lực */
  factions?: MvuDouluoFactionStanding[];
  /** Tin tức / cục diện Đấu La mới nhất */
  headline?: string;
}

export interface MvuModernLifeMeta {
  /** Ngày tháng / nhịp sinh hoạt hiện tại */
  storyDate?: string;
  /** Tiền mặt / Số dư tài khoản ngân hàng (VNĐ / USD / JPY / EUR...) */
  cashLabel?: string;
  /** Thu nhập định kỳ / Lương / Học bổng */
  monthlyIncomeLabel?: string;
  /** Khoản vay / Nợ cần trả (nếu có) */
  debtLabel?: string;
  /** Nghề nghiệp / Trường lớp / Chức vụ hiện tại */
  occupationOrSchool?: string;
  /** Tài sản sở hữu (nhà cửa, xe cộ, thiết bị, cổ phần, tiết kiệm...) */
  assets?: string[];
  /** Sự kiện / tin nổi bật trong ngày */
  headline?: string;
}

export interface MvuFantasyMeta {
  /** Lịch thế giới / Thời điểm hiện tại */
  storyDate?: string;
  /** Tiền tệ thế giới kỳ ảo (Đồng Vàng, Đồng Bạc, Đá Ma Thuật, Điểm Công Huân...) */
  currencyLabel?: string;
  /** Cấp bậc / Chức nghiệp / Hạng Mạo Hiểm Giả */
  rankOrClass?: string;
  /** Hệ thống ma pháp / nguyên tố / ban phước */
  magicSystem?: string;
  /** Tài sản sở hữu (trang viên, tháp ma pháp, tọa kỵ, cửa hiệu, thánh vật...) */
  assets?: string[];
  /** Tin tức vương quốc / biến động thế giới */
  headline?: string;
}

export interface MvuSnapshot {
  destiny: MvuDestinyProfile;
  vitals?: MvuVitals;
  equipment?: MvuEquipmentLoadout;
  techniques: MvuTechniqueItem[];
  inventory: MvuInventoryItem[];
  relations: MvuRelationItem[];
  objectives?: MvuObjectiveItem[];
  rumors?: MvuRumorItem[];
  /** Mỹ Nhân Bảng (Top 20 Tuyệt Sắc Giai Nhân) cập nhật động từ chính văn & Lorebook */
  beautyBoard?: MvuBeautyRankItem[];
  /** Dữ liệu mở rộng dành riêng cho Thời Báo Kinh Tế Thế Giới (One Piece MVU) */
  journal?: MvuOnePieceJournalMeta;
  /** Dữ liệu mở rộng dành riêng cho Ngọc Giản Tu Chân & Hệ Thống Xuyên Không (Tu Tiên / Huyền Huyễn MVU) */
  xianxia?: MvuXianxiaMeta;
  /** Dữ liệu mở rộng dành riêng cho Hồ Sơ Đỉnh Lưu & Đế Chế Showbiz (VOGUE / BILLBOARD MVU) */
  showbiz?: MvuShowbizMeta;
  /** Dữ liệu mở rộng dành riêng cho Máy Pokédex Rotom (Thế Giới Pokémon MVU) */
  pokemon?: MvuPokemonMeta;
  /** Dữ liệu mở rộng dành riêng cho Hồ Sơ Giang Hồ Hồng Kông 80–90 (Cổ Hoặc Tử · Neon MVU) */
  hongKong?: MvuHongKongMeta;
  /** Dữ liệu mở rộng dành riêng cho Hồ Sơ Tuyển Thủ Esports · Đại Chiến Toàn Chức MVU */
  esports?: MvuEsportsMeta;
  /** Dữ liệu mở rộng dành riêng cho Hồ Sơ Thợ Săn & Chú Thuật Đô Thị MVU */
  hunter?: MvuHunterMeta;
  /** Dữ liệu mở rộng dành riêng cho Hồ Sơ Quyền Mưu & Cung Đấu Gia Tộc MVU */
  court?: MvuCourtMeta;
  /** Dữ liệu mở rộng dành riêng cho Hồ Sơ Mạt Thế Sinh Tồn 3 Chế Độ MVU */
  apocalypse?: MvuApocalypseMeta;
  /** Dữ liệu mở rộng dành riêng cho Vũ Trụ Đấu La Đại Lục 3 Phần (Chuẩn Mira MVU) */
  douluo?: MvuDouluoMeta;
  /** Dữ liệu mở rộng dành riêng cho Sổ Hành Tung — Đông Kinh Mộng Hoa Lục (Bắc Tống 1124 MVU) */
  dongKinh?: MvuDongKinhMeta;
  /** Dữ liệu mở rộng dành riêng cho Cổng Thông Tin Học Đường & Cuộc Đời — Cuộc Đời Khác Biệt v1.4 MVU */
  differentLife?: MvuDifferentLifeMeta;
  /** Dữ liệu mở rộng dành riêng cho Thiết Bị Đầu Cuối Neural-Link — Cyberpunk 2099 MVU */
  cyberpunk?: MvuCyberpunkMeta;
  /** Dữ liệu mở rộng dành riêng cho Sự Nghiệp Cầu Thủ — EA SPORTS FC 26 Career MVU */
  football?: MvuFootballMeta;
  /** Dữ liệu mở rộng dành riêng cho Tác Giả Văn Học Mạng — Theo Đuổi Ước Mơ Tại Khởi Điểm 1.3 MVU */
  webnovel?: MvuWebnovelMeta;
  /** Dữ liệu mở rộng dành riêng cho Thương Trường · Đế Chế Tài Chính & Công Nghệ MVU */
  tycoon?: MvuTycoonMeta;
  /** Dữ liệu mở rộng dành riêng cho Thần Hào · Hệ Thống Hoàn Tiền Cẩu Huyết MVU */
  tycoonCashback?: MvuTycoonCashbackMeta;
  /** Dữ liệu mở rộng dành riêng cho Chăn Nuôi Toàn Nhân Loại · Sa Bàn Sáng Thế MVU */
  sandboxGod?: MvuSandboxGodMeta;
  /** Dữ liệu mở rộng dành riêng cho Ngự Thú Sư · Ngự Thú Đại Lục MVU */
  beastTamer?: MvuBeastTamerMeta;
  /** Dữ liệu mở rộng dành riêng cho Trình Mô Phỏng Thế Giới Thực (Real World Sim MVU) */
  realWorldSim?: MvuRealWorldSimMeta;
  /** Dữ liệu mở rộng dành riêng cho Hoàng Thiên Hậu Thổ · Lục Kỷ Tu Chân (Vũ Trụ Nhĩ Căn MVU) */
  huangTianHouThu?: MvuHuangTianHouThuMeta;
  /** Dữ liệu mở rộng dành riêng cho EIDOLON: Royal Road · Thế Giới Thực & VRMMO MVU */
  eidolonVrmmo?: MvuEidolonVrmmoMeta;
  /** Dữ liệu mở rộng dành riêng cho Kairo Studio: Đế Chế Sáng Tạo & Quản Lý MVU */
  kairoStudio?: MvuKairoStudioMeta;
  /** Dữ liệu mở rộng dành riêng cho Đời Sống · Cuộc Đời Khác Biệt × Nhân Sinh Vạn Tượng MVU */
  khacBietVanTuong?: MvuKhacBietVanTuongMeta;
  /** Dữ liệu mở rộng cho Đời thường / Đô thị hiện đại (slice_of_life / urban) */
  modernLife?: MvuModernLifeMeta;
  /** Dữ liệu mở rộng cho Thế giới Kỳ ảo / Giả tưởng (fantasy) */
  fantasy?: MvuFantasyMeta;
  /** Dữ liệu trạng thái động tùy biến (stat_data / biến số mở rộng của SillyTavern Character Card) */
  statData?: Record<string, unknown>;
  /** Ảnh chân dung hồ sơ nhân vật chính (DataURL đã nén gọn ~320x380px, URL trực tiếp, hoặc mã ảnh phiên chơi) */
  portraitImage?: string;
  /** Internal tombstones of normalized keys manually deleted by the player so history merge never resurrects them. */
  deletedInventoryKeys?: string[];
  deletedRelationKeys?: string[];
}

export interface MvuFootballStats {
  pac: number;
  sho: number;
  pas: number;
  dri: number;
  def: number;
  phy: number;
}

export interface MvuFootballSeasonStats {
  matches: number;
  goals: number;
  assists: number;
  avgRating: number;
}

export interface MvuFootballRelationship {
  name: string;
  role: string;
  affinity: number;
  note?: string;
}

export interface MvuFootballCareerTotals {
  clubMatches: number;
  clubGoals: number;
  clubAssists: number;
  intlMatches: number;
  intlGoals: number;
  intlAssists: number;
}

export interface MvuFootballClubContext {
  manager: string;
  lockerRoomMood: string;
  recentForm: string;
  competitions: string;
  careerTotals: MvuFootballCareerTotals;
  honors: string[];
}

export interface MvuFootballNewsItem {
  title: string;
  source?: string;
  tag?: string;
  summary?: string;
}

export interface MvuFootballMeta {
  club: string;
  position: string;
  fcIqRole: string;
  nationality?: string;
  dateLabel: string;
  season: string;
  ovr: number;
  potential: number;
  xpCurrent: number;
  xpRequired: number;
  xpGain: number;
  stats: MvuFootballStats;
  sharpnessLabel: string;
  sharpnessBonus: number;
  playStylesPlus: string[];
  stamina?: number;
  healthStatus?: string;
  injuryHistory?: string[];
  playerTraits?: string[];
  clubContext?: MvuFootballClubContext;
  footballNews?: MvuFootballNewsItem[];
  hypePct: number;
  hypeDelta: number;
  fansLabel: string;
  managerRatingPct: number;
  squadRoleStatus: string;
  marketValueEurM: number;
  weeklyWageEurK: number;
  cashBalance: number;
  assets: string;
  seasonStats: MvuFootballSeasonStats;
  romanticStatus: string;
  romanticPartner?: string;
  romanticIntimacyPct: number;
  familyBackground: string;
  residenceAndAssets: string;
  featuredRelationships: MvuFootballRelationship[];
  headline?: string;
}

export type WebnovelAssistantId = 'zhagao' | 'tangyuan';

export type WebnovelStyleId = 'maoni' | 'hanhan' | 'maboyong' | 'liuzhenyun';

export type WebnovelPlatformName =
  | 'Khởi Điểm Trung Văn Võng'
  | 'Khởi Điểm Nữ Sinh Võng'
  | 'Tấn Giang Văn Học Thành'
  | 'Túng Hoành Trung Văn Võng'
  | 'Phi Lư Tiểu Thuyết'
  | 'Phiên Xoay Tiểu Thuyết'
  | 'Thất Miêu Tiểu Thuyết';

export interface WebnovelProfile {
  fullName: string;
  penName: string;
  gender: string;
  age: number;
  appearance: string;
  platform: WebnovelPlatformName;
  novelTitle: string;
  novelGenre: string;
  novelTags: string[];
  novelOutline: string;
  novelMainCharacters: string;
  assistantId: WebnovelAssistantId;
  styleId: WebnovelStyleId;
}

export interface MvuWebnovelNarrative {
  title: string;
  lead: string;
  currentTime: string;
  assistantHint: string;
}

export interface MvuWebnovelProtagonist {
  fullName: string;
  penName: string;
  gender: string;
  age: number;
  appearance: string;
}

export interface MvuWebnovelPlatform {
  featuredWorks: Record<string, string>;
  contractPlatform: string;
  contractType: string;
  totalIncome: number;
  workRating: string;
  readerHype: string;
}

export interface MvuWebnovelNovel {
  title: string;
  genre: string;
  progress: string;
  tags: string[];
  outline: string;
  mainCharacters: Record<string, string>;
  supportingCharacters: Record<string, string>;
  notes: Record<string, string>;
}

export interface MvuWebnovelMeta {
  assistantId?: WebnovelAssistantId;
  styleId?: WebnovelStyleId;
  cashBalance: number;
  assets: string;
  relationships: string;
  narrative: MvuWebnovelNarrative;
  protagonist: MvuWebnovelProtagonist;
  platform: MvuWebnovelPlatform;
  novel: MvuWebnovelNovel;
}

export type TycoonMode = 'realistic' | 'system';

export type TycoonOriginId =
  | 'founder_garage'
  | 'wall_street_shark'
  | 'chaebol_heir'
  | 'angel_tycoon';

export interface TycoonProfile {
  mode: TycoonMode;
  originId: TycoonOriginId;
  originLabel: string;
  city: string;
  startYear: number;
  companyName?: string;
  identityTitle?: string;
}

export interface MvuTycoonPortfolioItem {
  name: string;
  kind?: string;
  stakeOrValue?: string;
  status?: string;
  note?: string;
}

export interface MvuTycoonLeadItem {
  title: string;
  capitalNeeded?: string;
  expectedReturn?: string;
  riskNote?: string;
  status?: 'active' | 'done' | 'skipped';
}

export interface MvuTycoonRelationship {
  name: string;
  role: string;
  affinity: number;
  note?: string;
}

export interface MvuTycoonMeta {
  mode: TycoonMode;
  origin: string;
  originId?: TycoonOriginId;
  city: string;
  date: string;
  identityTitle: string;
  cashBalance: number;
  netWorth: number;
  forbesNote?: string;
  companyName: string;
  companyValuation: number;
  ownershipPercent: number;
  stage: string;
  portfolio: MvuTycoonPortfolioItem[];
  assets: string[];
  systemLeads: MvuTycoonLeadItem[];
  relationships: MvuTycoonRelationship[];
  headline?: string;
}

export type SandboxGodStageId =
  | 'hive_origin'
  | 'civilization_avatar'
  | 'spore_game';

export type SandboxGodTimeSpeed = '100x' | '10000x' | '1:1';

export interface SandboxGodProfile {
  stageId: SandboxGodStageId;
  stageLabel: string;
  timeSpeed: SandboxGodTimeSpeed;
  sandboxName: string;
  startingCashRmb: number;
  realAssetsNote: string;
}

export interface MvuSandboxGodGeneSlot {
  slot: 1 | 2 | 3 | 4 | 5;
  name: string;
  origin?: string;
  effect?: string;
}

export interface MvuSandboxGodEraHero {
  name: string;
  title: string;
  realm?: string;
  era?: string;
  status?: string;
  note?: string;
}

export interface MvuSandboxGodActiveSandbox {
  name: string;
  era: string;
  ageYears: number;
  timeSpeed: SandboxGodTimeSpeed | string;
  dominantSpecies: string;
  population: string;
  civilizationRank: string;
  maxRealm: string;
  genePool: string[];
  eraHeroes: MvuSandboxGodEraHero[];
  playersOnline: number;
  sporeSpeciesNote?: string;
  miniSandboxStatus?: string;
}

export interface MvuSandboxGodAvatar {
  name: string;
  form: string;
  location: string;
  status: 'active' | 'sacrificed' | 'dormant' | string;
  note?: string;
}

export interface MvuSandboxGodHarvestItem {
  name: string;
  kind: 'gene' | 'technique' | 'relic' | string;
  source?: string;
  tier?: string;
  effect?: string;
}

export interface MvuSandboxGodMeta {
  stageId?: SandboxGodStageId;
  realTimePassed: string;
  cashBalance: number;
  realAssets: string[];
  hostEnergy: number;
  faithImpurity: number;
  hostRealm: string;
  hostGeneSlots: MvuSandboxGodGeneSlot[];
  activeSandbox: MvuSandboxGodActiveSandbox;
  avatars: MvuSandboxGodAvatar[];
  harvestLog: MvuSandboxGodHarvestItem[];
}

export type BeastTamerRole = 'tamer' | 'beast';

export type BeastTamerContractStatus = 'wild' | 'contracted';

export interface BeastTamerProfile {
  tamerRole: BeastTamerRole;
  beastContractStatus: BeastTamerContractStatus;
  masterName?: string;
  locationZone: string;
  locationName: string;
  profession: string;
  spiritAffinity: string;
  talent: string;
  bloodline: string;
  starterPetName: string;
  starterPetSpecies: string;
}

export interface MvuBeastTamerStats {
  str: number;
  agi: number;
  int: number;
  con: number;
  spi: number;
  def: number;
  bld: number;
  luck: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  sanity: number;
}

export interface MvuBeastTamerPetItem {
  name: string;
  species: string;
  rank: string;
  element: string;
  bloodline: string;
  loyalty: number;
  skills: string[];
  evolutionPath: string;
  note?: string;
}

export interface MvuBeastTamerMeta {
  role: BeastTamerRole;
  beastContractStatus?: BeastTamerContractStatus;
  masterName?: string;
  location: string;
  profession: string;
  date: string;
  rank: string;
  spiritAffinity: string;
  talent: string;
  bloodline: string;
  stats: MvuBeastTamerStats;
  minhKinhEnergy: number;
  cashBalance: number;
  spiritStoneLabel?: string;
  assets: string[];
  pets: MvuBeastTamerPetItem[];
}

export type CyberpunkOriginId =
  | 'mercenary'
  | 'netrunner'
  | 'ex_corpo'
  | 'ripperdoc';

export type CyberpunkDistrictTier =
  | 'Tầng Mây'
  | 'Tầng Phố Neon'
  | 'Tầng Cống Ngầm';

export type CyberpunkStarterCyberwareId =
  | 'military_optics'
  | 'sandevistan'
  | 'cyberdeck'
  | 'cyberarm';

export interface CyberpunkProfile {
  alias: string;
  realName?: string;
  gender: 'Nam' | 'Nữ';
  originId: CyberpunkOriginId;
  originLabel: string;
  districtTier: CyberpunkDistrictTier;
  starterCyberwareId: CyberpunkStarterCyberwareId;
  starterCyberwareName: string;
  appearance: string;
  startingCredits: number;
  startingStreetCred: number;
  startingHumanity: number;
  customNote?: string;
}

export interface CyberpunkImplantSlot {
  name: string;
  tier: string;
  effect: string;
  load: number;
}

export interface CyberpunkContractItem {
  id: string;
  title: string;
  fixer: string;
  rewardCredits: number;
  dangerLevel: 'Thấp' | 'Trung Bình' | 'Cao' | 'Tuyệt Mật' | string;
  status: 'Đang thực hiện' | 'Hoàn thành' | 'Thất bại' | 'Chờ xác nhận' | string;
  objective: string;
}

export interface CyberpunkFactionStanding {
  rep: number;
  stance: string;
  note?: string;
}

export interface CyberpunkContactItem {
  name: string;
  role: string;
  faction: string;
  trust: number;
  note: string;
}

export interface MvuCyberpunkMeta {
  version: '2099';
  environment: {
    dateTime: string;
    districtTier: CyberpunkDistrictTier;
    location: string;
    weather: string;
    alertLevel: string;
  };
  protagonist: {
    alias: string;
    origin: string;
    credits: number;
    streetCred: number;
    humanity: number;
    health: number;
    neuralHeat: number;
    statusEffect: string;
  };
  cyberware: {
    optics: CyberpunkImplantSlot | null;
    nervous: CyberpunkImplantSlot | null;
    weapon: CyberpunkImplantSlot | null;
    deck: CyberpunkImplantSlot | null;
    totalLoad: number;
    maxSafeLoad: number;
    reserveChrome: Record<string, string>;
  };
  contracts: {
    active: CyberpunkContractItem[];
    completed: string[];
  };
  factions: {
    corporations: Record<string, CyberpunkFactionStanding>;
    gangs: Record<string, CyberpunkFactionStanding>;
    contacts: CyberpunkContactItem[];
  };
  gear: Record<string, string>;
  assets?: Record<string, string>;
  lastPatchAnalysis?: string;
}

export type DifferentLifeStartMode =
  | 'high_school'
  | 'university'
  | 'masters'
  | 'custom';

export type DifferentLifeStage =
  | 'Cấp ba'
  | 'Đại học'
  | 'Thạc sĩ'
  | 'Công sở'
  | 'Giải trí nội địa'
  | 'Giải trí Hàn';

export type DifferentLifeAcademicTierId = 'hoc_ba' | 'uu_tu' | 'trung_binh' | 'hoc_kem';

export interface DifferentLifeProfile {
  startMode: DifferentLifeStartMode;
  lifeStage: DifferentLifeStage;
  startYear: number;
  startMonth: number;
  startDay: number;
  fullName: string;
  gender: 'Nam' | 'Nữ';
  birthDate: string;
  hometown: string;
  nationality: string;
  appearance: string;
  schoolOrCompany: string;
  majorOrRole: string;
  gradeOrRank: string;
  academicTier: DifferentLifeAcademicTierId;
  academicScore: number;
  familyEconomy: string;
  monthlyAllowance: number;
  startingCash: number;
  transferChannel: string;
  physiqueStatus: string;
  mentalStatus: string;
  studentOrSocialId: string;
  cardKind: 'student' | 'bhxh';
  enableObservationZoneG?: boolean;
  koreanHighSchoolMode?: 'none' | 'seoul' | 'art_school';
  enabledIndustryDlcs?: string[];
  enabledSchoolDlcs?: string[];
  customNote?: string;
}

export interface MvuDifferentLifeMeta {
  version: '1.4';
  narrative: {
    title: string;
    lead: string;
  };
  world: {
    lifeStage: DifferentLifeStage;
    currentTime: string;
    currentLocation: string;
    termProgress: string;
    eraNews: string[];
    socialFocus: string[];
    campusDynamics: string[];
    industryNews: string[];
  };
  plot: {
    notebook: Record<string, string>;
    locks: string[];
  };
  direction: {
    library: string[];
    ban: string[];
  };
  protagonist: {
    fullName: string;
    gender: string;
    hometown: string;
    birthDate: string;
    age: number;
    studentStatus: string;
    nationality: string;
    occupation: string;
    appearance: string;
    bodyStatus: string;
    mentalStatus: string;
    outfit: string;
    position: string;
    monthlySalary: number;
    assets: number;
    debt: number;
  };
  academics: {
    trainingProgram: string;
    currentCourses: Record<string, string>;
    failedCourses: Record<string, string>;
    earnedCredits: number;
    cumulativeGpa: number;
    failedCredits: number;
    academicStatus: string;
    disciplinaryRecords: Record<string, string>;
    highSchool: {
      school: string;
      gradeLevel: string;
      track: string;
      subjectCombo: string;
      subjectScores: Record<string, string | number>;
      classRank: string;
      gradeRank: string;
      rankTrend: string;
      academicTest: string;
      homeroomTeacher: string;
      academicPoints: number;
      dailyAcademicDelta: number;
    };
    postgrad: {
      degreeType: string;
      advisor: string;
      researchDirection: string;
      groupMeeting: string;
      proposalDefense: string;
      midtermCheck: string;
      thesisProgress: string;
      publicationReq: string;
      researchStipend: string;
    };
  };
  finance: {
    cash: number;
    familyAllowance: string;
    partTimeJobs: Record<string, string>;
    ledger: Record<string, string | number>;
    fixedAssets: Record<string, string>;
    importantItems: Record<string, string>;
    realEstate: Record<string, string>;
    fxRate: string;
    locks: string[];
  };
  network: {
    relationsBook: Record<string, string>;
    relationScores: Record<string, number>;
    lovers: Record<string, string>;
    paramours: Record<string, string>;
    team: Record<string, string>;
    recentInteractions: string[];
    socialMap: string[];
    aiTakeover: Record<string, string>;
    locks: string[];
    ambiguityHeat: number;
    dailyAmbiguityGrowth: number;
    starProfiles: Record<string, string>;
  };
  professionalEval: {
    currentStanding: string;
    professionalSkill: string;
    mediaTrend: string;
    socialEvaluation: string;
    fanbase: string;
  };
  valueAnalysis: {
    agency: string;
    contractStatus: string[];
    investmentProjects: Record<string, string>;
    endorsements: Record<string, string>;
  };
  representativeWorks: {
    filmTv: Record<string, string>;
    music: Record<string, string>;
    variety: Record<string, string>;
    awards: Record<string, string>;
  };
  butterflyEffect: {
    erasedList: Record<string, string>;
    swappedPositions: Record<string, string>;
  };
  resume: {
    politicalStatus: string;
    studentWork: Record<string, string>;
    awardHistory: Record<string, string>;
    certificates: Record<string, string>;
    internships: Record<string, string>;
  };
  outcome: {
    direction: string;
    progress: Record<string, string>;
    finalDestination: string;
  };
  company: {
    name: string;
    mainBusiness: string;
    companyType: string;
    leadership: string;
  };
  work: {
    currentTask: string;
    promotionProgress: string;
    contractStatus: string;
    tenureYears: number;
    equity: string;
    rankBasis: string;
    rankSystem: Record<string, string>;
    shiftSchedule: Record<string, string>;
  };
  workEvaluation: {
    internalEval: string;
    professionalSkill: string;
    industryInfluence: string;
    socialEval: string;
  };
  lastPatchAnalysis?: string;
}

export interface MvuDongKinhTime {
  /** Niên hiệu (VD: Năm Tuyên Hòa thứ sáu) */
  era: string;
  /** Ngày tháng âm lịch (VD: Ngày 15 tháng Hai) */
  date: string;
  /** Giờ khắc / Canh (VD: Canh năm, Giờ Tỵ...) */
  hour: string;
  /** Thời tiết hiện tại */
  weather: string;
  /** Tiết khí / Lễ tiết gần nhất */
  solarTerm: string;
}

export interface MvuDongKinhWorldAffairs {
  /** Tin đồn phố phường mới nhất */
  rumor: string;
  /** Tình hình thị trường / giá cả gạo củi */
  market: string;
  /** Lệnh giới nghiêm & tình trạng cổng thành */
  curfew: string;
  /** Cục diện triều chính / biên cương */
  courtSituation: string;
}

export interface MvuDongKinhTravel {
  /** Nơi ở / Vị trí hiện tại */
  location: string;
  /** Điểm đến dự định */
  destination: string;
}

export interface MvuDongKinhWealth {
  /** Tiền đồng / Tiền mặt (đơn vị: văn, 0–200000) */
  cash: number;
  /** Bạc vụn / Lượng bạc (đơn vị: lượng, 0–1000) */
  silver: number;
  /** Gia sản cố định (nhà cửa, ruộng đất, cửa hiệu) */
  estate: string;
}

export interface MvuDongKinhRelation {
  /** Tên nhân vật (VD: Yến Nhi, Mạnh Nguyên Lão...) */
  name: string;
  /** Cách xưng hô / thân phận */
  title: string;
  /** Thiện cảm / Hảo cảm (0–100) */
  affinity: number;
  /** Tình hình gần đây (1 câu ngắn) */
  recentNote: string;
  /** Biến động thiện cảm ở lượt vừa qua */
  delta?: number;
}

export interface MvuDongKinhReputation {
  /** Tên thế lực (Phủ Khai Phong, Đồn tuần tra quân sự, Láng giềng trong phố, Lão hành khu Ngõa Thị, Chùa Tương Quốc, Cung cấm) */
  faction: string;
  /** Danh vọng / Uy tín (0–100) */
  fame: number;
  /** Thái độ hiện tại của thế lực */
  attitude: string;
  /** Biến động danh vọng ở lượt vừa qua */
  delta?: number;
}

export interface MvuDongKinhTodoItem {
  /** Tên việc cần làm */
  title: string;
  /** Thời hạn / tiến độ */
  detail: string;
}

export interface MvuDongKinhTasks {
  /** Việc hiện tại đang diễn ra */
  current: string;
  /** Danh sách việc cần làm (tối đa 5 mục) */
  todos: MvuDongKinhTodoItem[];
}

export interface MvuDongKinhMeta {
  time: MvuDongKinhTime;
  affairs: MvuDongKinhWorldAffairs;
  travel: MvuDongKinhTravel;
  wealth: MvuDongKinhWealth;
  relations: MvuDongKinhRelation[];
  reputation: MvuDongKinhReputation[];
  tasks: MvuDongKinhTasks;
  /** Biến động tiền mặt (văn) ở lượt gần nhất */
  cashDelta?: number;
  /** Biến động lượng bạc ở lượt gần nhất */
  silverDelta?: number;
}

export interface Turn {
  id: string;
  user: string;
  assistant: string;
  rawAssistant?: string;
  imageData?: string;
  imageList?: string[];
  imageCaption?: string;
  /** Number of temporary attached user images cleared after AI reply (keeps text + caption intact to save mobile RAM). */
  attachedImageClearedCount?: number;
  /** Pinned visual identity summary extracted when user attaches image(s): `[Ảnh đính kèm tại Trang X: ...]`. */
  visualMemoryLog?: string;
  storyImageData?: string;
  storyImagePrompt?: string;
  storyImageSubject?: string;
  storyImages?: StoryImageItem[];
  storyImagePrompts?: StoryImageBeatPrompts;
  lkChoices?: TurnLkChoiceItem[];
  mvuState?: MvuSnapshot;
  createdAt?: number;
  durationMs?: number;
  storyClockSnapshot?: string;
  /** Set when a turn ended due to finish_reason==='length' or mid-stream network/proxy cut so UI keeps partial text and offers 1-click "Nối tiếp đoạn dở". */
  incompleteReason?: 'length' | 'interrupted';
}

export function getTurnStoryImages(
  turn?: Pick<
    Turn,
    | 'id'
    | 'storyImages'
    | 'storyImageData'
    | 'storyImagePrompt'
    | 'storyImageSubject'
  > | null,
): StoryImageItem[] {
  if (!turn) return [];
  const validPos = new Set<StoryImagePosition>(STORY_IMAGE_POSITIONS);
  if (Array.isArray(turn.storyImages) && turn.storyImages.length > 0) {
    const byPos = new Map<StoryImagePosition, StoryImageItem>();
    for (const rawItem of turn.storyImages) {
      if (!rawItem || !validPos.has(rawItem.position)) continue;
      const imageData =
        typeof rawItem.imageData === 'string' && rawItem.imageData.trim()
          ? rawItem.imageData.trim()
          : undefined;
      const status =
        rawItem.status || (imageData ? 'done' : undefined);
      if (!imageData && !status) continue;
      byPos.set(rawItem.position, {
        id: rawItem.id || `${turn.id || 'turn'}_${rawItem.position}`,
        position: rawItem.position,
        ...(imageData ? { imageData } : {}),
        prompt: typeof rawItem.prompt === 'string' ? rawItem.prompt : '',
        ...(rawItem.subject ? { subject: rawItem.subject } : {}),
        ...(status ? { status } : {}),
        ...(rawItem.error ? { error: rawItem.error } : {}),
        ...(rawItem.referenceComparison
          ? { referenceComparison: rawItem.referenceComparison }
          : {}),
        ...(typeof rawItem.appliedComparisonPatch === 'string' &&
        rawItem.appliedComparisonPatch.trim()
          ? { appliedComparisonPatch: rawItem.appliedComparisonPatch.trim() }
          : {}),
      });
    }
    return STORY_IMAGE_POSITIONS.map((pos) => byPos.get(pos)).filter(
      (x): x is StoryImageItem => Boolean(x),
    );
  }
  const legacySrc =
    typeof turn.storyImageData === 'string' ? turn.storyImageData.trim() : '';
  if (!legacySrc) return [];
  return [
    {
      id: `${turn.id || 'turn'}_opening`,
      position: 'opening',
      imageData: legacySrc,
      prompt: turn.storyImagePrompt || '',
      subject: turn.storyImageSubject || STORY_IMAGE_POSITION_META.opening.label,
      status: 'done',
    },
  ];
}

export const MAX_PENDING_CHAT_IMAGES = 5;

export function getTurnAttachedImages(
  turn?: Pick<Turn, 'imageData' | 'imageList'> | null,
): string[] {
  if (!turn) return [];
  const rawList = Array.isArray(turn.imageList)
    ? turn.imageList
        .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        .map((s) => s.trim())
    : [];
  if (rawList.length > 0) {
    return rawList;
  }
  const single = typeof turn.imageData === 'string' ? turn.imageData.trim() : '';
  return single ? [single] : [];
}

export interface PlayerInfo {
  name: string;
  pronoun: string;
  gender?: string;
  age?: string;
  handle?: string;
  role?: string;
  description?: string;
  personalRules?: string;
  backstory?: string;
  initialRelationships?: string;
  avatarData?: string;
  assets?: CharacterPersonalAssets;
  region?: ShowbizRegionId;
  startingStats?: CharacterStartingStats;
  absentAtStart?: boolean;
  /** Danh sách tên nhân vật chính cũ (lưu khi người chơi dùng tính năng Đổi Nhân Vật Chính trực tiếp trong save để khóa AI không gọi nhầm tên cũ) */
  previousNames?: string[];
  /** Thời điểm đổi nhân vật chính trực tiếp gần nhất */
  renamedAt?: number;
  /** Số lượt truyện tại thời điểm đổi nhân vật chính (để không bị chỉ thị chuyển main cũ trước đó ghi đè) */
  renamedAtTurnCount?: number;
}

export interface CharacterPresetFileV1 {
  format: 'ark-character-preset';
  version: 1;
  exportedAt: number;
  character: {
    name: string;
    pronoun: string;
    gender?: string;
    age?: string;
    handle?: string;
    role?: string;
    description?: string;
    personalRules?: string;
    backstory?: string;
    initialRelationships?: string;
    absentAtStart?: boolean;
    avatarData?: string;
    region?: ShowbizRegionId;
    startingStats?: CharacterStartingStats;
    assets: CharacterPersonalAssets;
  };
  startingNpcs?: WorldSetupNpcDraft[];
  meta?: {
    worldName?: string;
    genre?: WorldGenreId;
    genreLabel?: string;
    region?: ShowbizRegionId;
  };
}

export interface WorldLorebookEntry {
  id: string;
  name: string;
  keywords: string[];
  secondaryKeywords?: string[];
  selective?: boolean;
  selectiveLogic?: number;
  sourceBook?: string;
  content: string;
  enabled: boolean;
  constant: boolean;
  order?: number;
  updatedAt?: number;
}

export type KhacBietVanTuongStageId =
  | 'childhood'
  | 'high_school'
  | 'study_abroad'
  | 'university_postgrad'
  | 'office_career'
  | 'freelance_startup'
  | 'midlife_retire'
  | 'random';

export type KhacBietVanTuongRegionContext = 'domestic' | 'korea' | 'international';

export type KhacBietVanTuongLifePace =
  | 'slow_daily'
  | 'balanced_real'
  | 'eventful_turning';

export interface KhacBietVanTuongProfile {
  startingStage: KhacBietVanTuongStageId;
  regionContext: KhacBietVanTuongRegionContext;
  eraYear: number;
  country: string;
  city: string;
  familyBg: string;
  identityOrOccupation: string;
  openingScene: string;
  lifePace: KhacBietVanTuongLifePace;
  worldMod: string;
  allowStageTransitions?: boolean;
  noForcedDramaOrRomance?: boolean;
}

export interface MvuKhacBietVanTuongTransaction {
  date: string;
  title: string;
  amount: number;
  category?: string;
}

export interface MvuKhacBietVanTuongNpc {
  id: string;
  name: string;
  age?: number;
  relation: string;
  occupation: string;
  currentLife: string;
  contactStatus: string;
  trustOrNote?: string;
}

export interface MvuKhacBietVanTuongScheduleItem {
  time: string;
  title: string;
  location?: string;
  status?: 'upcoming' | 'done' | 'missed' | 'ongoing';
}

export interface MvuKhacBietVanTuongMessage {
  sender: string;
  channel?: string;
  time: string;
  preview: string;
  unread?: boolean;
}

export interface MvuKhacBietVanTuongNewsItem {
  date?: string;
  headline: string;
  scope?: 'local' | 'national' | 'global' | 'industry';
  detail?: string;
}

export interface MvuKhacBietVanTuongMeta {
  world: {
    datetime: string;
    country: string;
    city: string;
    location: string;
    weather: string;
    era: string;
    stage: string;
    lifePace: string;
    worldMod: string;
    regionContext?: KhacBietVanTuongRegionContext;
  };
  player: {
    name: string;
    gender: string;
    birthDate: string;
    age: number;
    identity: string;
    familyBg: string;
    housing: string;
    education: string;
    occupation: string;
    health: string;
    energy: string;
    habits: string[];
    skills: string[];
    traits: string[];
    milestones: string[];
  };
  economy: {
    currency: string;
    cash: number;
    deposit: number;
    assets: string[];
    debt: number;
    incomeMonthly: number;
    expenseFixed: number;
    transactions: MvuKhacBietVanTuongTransaction[];
    inventory: string[];
  };
  social: {
    npcs: MvuKhacBietVanTuongNpc[];
    schedule: MvuKhacBietVanTuongScheduleItem[];
    messages: MvuKhacBietVanTuongMessage[];
    news: MvuKhacBietVanTuongNewsItem[];
  };
}

export type EidolonClassCategory =
  | 'Chiến Đấu'
  | 'Hỗ Trợ'
  | 'Sản Xuất & Nghệ Thuật';

export type EidolonClassTier = 'Bậc 1' | 'Bậc 2' | 'Bậc 3' | 'Bậc 4';

export type EidolonSkillRank = 'Sơ cấp' | 'Trung cấp' | 'Cao cấp' | 'Bậc thầy';

export interface EidolonSkillMasteryItem {
  name: string;
  rank: EidolonSkillRank;
  progress: number;
  category?: string;
  note?: string;
}

export type EidolonEquipmentSlotKey =
  | 'mainHand'
  | 'offHand'
  | 'armor'
  | 'cloak'
  | 'accessory'
  | 'mount';

export interface EidolonEquipmentSlotItem {
  /** Tên món đồ sạch không lặp phẩm chất (VD: "Nhẫn Đao Sắt Tinh Luyện", "32 Phi Tiêu" hoặc "Trống") */
  name: string;
  /** Phẩm chất riêng hiển thị trên badge (VD: "Thường", "Tốt", "Hiếm", "Sử Thi") */
  quality?: string;
  /** Chỉ số cộng thêm / Hiệu ứng (VD: "+4 Sát thương vật lý", "+2 Nhanh nhẹn · Chống mưa") */
  statsOrEffect: string;
  /** Độ bền / Trạng thái / Số lượng (VD: "Độ bền: 100%", "Số lượng: 32") */
  durabilityOrStatus: string;
  /** Đánh dấu ô trống rõ ràng */
  isEmpty?: boolean;
}

export interface EidolonEquipmentState {
  /** 1. Vũ khí chính (Main Hand) — VD: Nhẫn Đao Sắt Tinh Luyện */
  mainHand: EidolonEquipmentSlotItem;
  /** 2. Vũ khí phụ / Ám khí (Off-Hand / Ranged) — VD: 32 Phi Tiêu */
  offHand: EidolonEquipmentSlotItem;
  /** 3. Giáp / Trang phục (Armor / Outfit) — VD: Trang Phục Nhẫn Giả Vải Bố Gia Cố */
  armor: EidolonEquipmentSlotItem;
  /** 4. Áo choàng / Phi phong (Cloak / Cape) — VD: Áo Choàng Vải Dầu Chống Mưa */
  cloak: EidolonEquipmentSlotItem;
  /** 5. Phụ kiện / Trang sức (Accessory / Rings / Amulets) */
  accessory: EidolonEquipmentSlotItem;
  /** 6. Tọa kỵ / Tàu thuyền (Mount / Vessel) */
  mount: EidolonEquipmentSlotItem;
  /** Legacy aliases kept optional for seamless migration of older saves */
  cape?: EidolonEquipmentSlotItem;
  footwearGloves?: EidolonEquipmentSlotItem;
  accessories?: EidolonEquipmentSlotItem | string;
  mountOrVessel?: EidolonEquipmentSlotItem;
  weaponOrTool?: string;
  mountOrShip?: string;
  quality?: string;
}

export interface EidolonInventoryItem {
  name: string;
  category: 'Nguyên liệu' | 'Tác phẩm chế tác' | 'Bản thiết kế' | 'Tiêu hao' | 'Vật phẩm nhiệm vụ';
  quantity: number;
  quality?: string;
  effect?: string;
  estimatedGold?: string;
}

export interface EidolonQuestItem {
  title: string;
  rank: 'F' | 'E' | 'D' | 'C' | 'B' | 'A' | 'S';
  status: 'Đang làm' | 'Hoàn thành' | 'Thất bại' | 'Ẩn';
  summary?: string;
  reward?: string;
}

export interface EidolonPartyRelationItem {
  name: string;
  kind: 'Tổ đội / Lính đánh thuê' | 'NPC Versailles' | 'Quan hệ Đời thực';
  role: string;
  affinity: number;
  status?: string;
  note?: string;
}

export type EidolonStartTimeline = 'day_1' | 'six_months';

export interface EidolonVrmmoProfile {
  realCountry: string;
  realCity: string;
  realProfession: string;
  startingCash: string;
  ign: string;
  inGameGender: string;
  inGameAppearance: string;
  starterClassId: string;
  starterClassName: string;
  starterClassCategory: EidolonClassCategory;
  starterRegionId: string;
  starterRegionName: string;
  starterVillageNumber: number;
  starterVillageName: string;
  startLoggedIn: boolean;
  /** Mốc khởi đầu: 'day_1' (Mở Server Ngày 1 · mặc định) | 'six_months' (+6 Tháng Sau Mở Server) */
  startTimeline?: EidolonStartTimeline;
  /** Cấp độ khởi đầu khi chọn +6 Tháng Sau Mở Server (mặc định 1 ở Ngày 1, 20–75+ ở +6 Tháng) */
  startingLevel?: number;
  /** ID Nghề Ẩn gốc (1 trong 36 Nghề Ẩn) khi người chơi chọn thẳng ở mốc +6 Tháng */
  selectedHiddenClassId?: string;
  /** Tên hiển thị Nghề Ẩn đang chọn */
  selectedHiddenClassName?: string;
  /** Tên Công Hội tùy chọn ở mốc +6 Tháng (để trống = độc lập / chưa gia nhập) */
  guildName?: string;
  /** Quy mô, cơ cấu phân đoàn & trụ sở Công Hội tùy chọn ở mốc +6 Tháng */
  guildScale?: string;
  /** Kỹ năng / Skill khởi đầu hoặc kế thừa từ save cũ (tùy chọn, hỗ trợ cả Ngày 1 & +6 Tháng) */
  customStarterSkills?: string;
  /** Tóm tắt lịch sử kế thừa từ file save JSON cũ (đã dọn rác & base64) */
  inheritedSaveSummary?: string;
  /** Tên file save nguồn đã dùng để kế thừa lịch sử */
  inheritedSaveSourceName?: string;
  /** Danh sách gọn nhân vật / mối quan hệ cốt lõi kế thừa từ save cũ */
  inheritedSaveRelations?: string[];
}

export type XianxiaVrmmoStarterWeaponId =
  | 'sword'
  | 'blade'
  | 'spear'
  | 'staff'
  | 'fan'
  | 'bow';

export type XianxiaVrmmoPathPreference = 'tan_tu' | 'huong_tong_mon';

export interface XianxiaVrmmoProfile {
  /** Tầng đời thực 2026 (kế thừa cơ chế VRMMO 2 tầng — tùy chọn khi log out) */
  realCountry: string;
  realCity: string;
  realProfession: string;
  startingCash: string;
  /** Danh xưng / Đạo hiệu trong Thái Sơ Linh Giới */
  daoName: string;
  inGameGender: string;
  inGameAppearance: string;
  /** Ngũ hành linh căn (tốc độ dẫn khí, tương thích thuộc tính công pháp/dược liệu/trận pháp) */
  spiritRoot: string;
  /** Đạo Thai (cộng hưởng đại đạo, tương thích thần thông, kháng tâm ma/thiên kiếp) */
  daoEmbryo?: string;
  /** Thể Chất (nhục thân, sức bền, kháng chướng khí/độc/thương tích, chịu tải pháp bảo) */
  physique?: string;
  /** Căn Cốt (độ vững kinh mạch/đan điền, độ an toàn đột phá, giảm tổn hại căn cơ khi trọng thương/tử vong) */
  rootBone?: string;
  /** 1 trong 6 Địa vực tự nhiên khởi đầu (chưa gia nhập Tông Môn) */
  starterRegionId: string;
  starterRegionName: string;
  /** 1 vũ khí cơ bản [Phàm Phẩm] đi kèm Dẫn Khí Quyết & Thanh Bố Đạo Bào */
  starterWeaponId: XianxiaVrmmoStarterWeaponId;
  /** Hướng dự định: Tán Tu Tự Do hoặc Hướng Khảo Hạch Gia Nhập Tông Môn */
  pathPreference: XianxiaVrmmoPathPreference;
  /** Mở màn đang ở trong Thái Sơ Linh Giới hay ngoài đời thực */
  startLoggedIn: boolean;
  /** Cảnh giới khởi đầu (mặc định Luyện Khí Tầng 1) */
  startingRealmId?: string;
  /** Kỹ năng / kỹ nghệ bổ sung (nếu có từ kế thừa hoặc thiết lập riêng) */
  customStarterTechniques?: string;
  /** Kế thừa lịch sử từ file save cũ (tùy chọn) */
  inheritedSaveSummary?: string;
  inheritedSaveSourceName?: string;
  inheritedSaveRelations?: string[];
}

export interface MvuEidolonVrmmoMeta {
  // Tầng Đời Thực (2026)
  realDatetime: string;
  realCountry: string;
  realCity: string;
  realWorldLocation: string;
  realWorldCompanions: string;
  realProfession: string;
  cashBalance: string;
  realAssets: string[];
  accountLockoutUntil: string;
  // Tầng Game Royal Road (Lục địa Versailles)
  isLoggedIn: boolean;
  ign: string;
  inGameGender: string;
  inGameAppearance: string;
  inGameTime: string;
  region: string;
  subLocation: string;
  starterVillage: string;
  hasGraduatedStarterVillage: boolean;
  level: number;
  exp: number;
  expMax: number;
  gold: string;
  rmtRateNote: string;
  guildName: string;
  notorietyStatus: string;
  // Chỉ số Cơ bản, Chỉ số Ẩn & Sinh tồn
  baseStats: {
    STR: number;
    AGI: number;
    VIT: number;
    INT: number;
    WIS: number;
  };
  hiddenStats: {
    Fame: number;
    Art: number;
    Leadership: number;
    Luck: number;
    Endurance: number;
  };
  survival: {
    hp: number;
    hpMax: number;
    mp: number;
    mpMax: number;
    stamina: number;
    hunger: number;
    fatigue: number;
  };
  // Nghề Nghiệp & Skill Mastery
  currentClass: string;
  classCategory: EidolonClassCategory;
  classTier: EidolonClassTier;
  isHiddenClass: boolean;
  evolutionPath: string;
  skills: EidolonSkillMasteryItem[];
  // Trang bị, Tác phẩm & Party
  equipment: EidolonEquipmentState;
  inventory: EidolonInventoryItem[];
  quests: EidolonQuestItem[];
  partyAndRelationships: EidolonPartyRelationItem[];
  recentLog?: string;
  /** Biến thể chế độ: mặc định 'eidolon' | 'xianxia_vrmmo' (Tu Tiên VRMMO kế thừa lõi) */
  modeVariant?: 'eidolon' | 'xianxia_vrmmo';
  /** Cảnh giới tu tiên (VD: Luyện Khí · Tầng 1) */
  cultivationRealm?: string;
  /** Tiểu cảnh giới (VD: Tầng 1 / Sơ kỳ / Trung kỳ / Hậu kỳ / Đỉnh phong) */
  cultivationSubStage?: string;
  /** Tiến độ cảnh giới hiện tại (0–100%) */
  realmProgress?: number;
  /** Linh căn hiện tại (tốc độ dẫn khí, tương thích thuộc tính công pháp/dược/trận) */
  spiritRoot?: string;
  /** Đạo Thai hiện tại (cộng hưởng đại đạo, thần thông, kháng tâm ma/thiên kiếp) */
  daoEmbryo?: string;
  /** Thể Chất hiện tại (nhục thân, sức bền, kháng chướng khí/độc/thương tích) */
  physique?: string;
  /** Căn Cốt hiện tại (kinh mạch/đan điền, an toàn đột phá, chống tổn thương căn cơ) */
  rootBone?: string;
  /** Tình trạng căn cơ (VD: Vững chắc / Bị chấn thương cần điều dưỡng) */
  foundationStatus?: string;
  /** Trạng thái Tông Môn (mặc định: Tán Tu Tự Do — Chưa gia nhập Tông Môn) */
  sectStatus?: string;
  /** Đạo tâm (0–100) */
  daoHeart?: number;
  /** Tài sản Linh Thạch (VD: 12 Hạ Phẩm Linh Thạch) */
  spiritStones?: string;
  /** Lịch Đấu Giá Hội định kỳ gần nhất */
  auctionCountdown?: string;
  /** Ghi chú chu kỳ hồi phục tài nguyên tự nhiên khu vực hiện tại */
  resourceCycleNote?: string;
  /** Trạng thái Kỳ Ngộ đang diễn ra (nếu có) */
  activeEncounter?: string;
  /** Ghi chú tổn thất tử vong / chấn thương căn cơ (nếu có) */
  deathPenaltyNote?: string;
  /** Trạng thái Bế Quan tự động khi offline hoặc tóm tắt đồng bộ tu vi khi online lại */
  offlineSeclusionNote?: string;
  /** Vị trí & nồng độ linh khí nơi nhân vật Bế Quan tự động khi offline */
  seclusionLocationNote?: string;
  /** Mốc thời gian chỉnh tay Tứ Căn Cơ gần nhất (để khóa bất biến giá trị mới sau khi chỉnh tay) */
  traitsManualEditAt?: number;
}

export type WorldRulePresetId = 'slow_cultivation';

export type TycoonCashbackCity =
  | 'Thượng Hải'
  | 'Hàng Châu'
  | 'Thâm Quyến'
  | 'Bắc Kinh'
  | 'Thành Đô';

export type TycoonCashbackModeId =
  | 'self_spending'
  | 'cashback_x2_x10'
  | 'drama_disbursement'
  | 'daily_black_card';

export type MvuTycoonCashbackQuestStatus =
  | 'active'
  | 'completed'
  | 'claimed'
  | 'failed';

export interface MvuTycoonCashbackQuestItem {
  id: string;
  title: string;
  targetAmount: number;
  spentAmount: number;
  validCondition: string;
  deadline: string;
  reward: string;
  cashbackMultiplier?: number;
  status: MvuTycoonCashbackQuestStatus;
}

export type MvuTycoonCashbackMessageSender = 'system' | 'mc';

export type MvuTycoonCashbackMessageCategory =
  | 'dialogue'
  | 'quest'
  | 'cashback'
  | 'tease'
  | 'warning'
  | 'user_query';

export interface MvuTycoonCashbackMessageItem {
  id: string;
  sender: MvuTycoonCashbackMessageSender;
  category: MvuTycoonCashbackMessageCategory;
  content: string;
  timestampLabel?: string;
  amountDelta?: number;
}

export type MvuTycoonCashbackAssetCategory =
  | 'real_estate'
  | 'supercar'
  | 'luxury'
  | 'equity'
  | 'other';

export interface MvuTycoonCashbackAssetItem {
  name: string;
  category: MvuTycoonCashbackAssetCategory;
  estimatedValueRmb: number;
  note?: string;
}

export interface MvuTycoonCashbackRelationItem {
  name: string;
  role: string;
  beautyScore?: number;
  affinity: number;
  shockLevel?: string;
  note?: string;
}

export interface MvuTycoonCashbackMeta {
  systemType: TycoonCashbackModeId;
  systemTypeLabel: string;
  systemRuleSummary: string;
  city: TycoonCashbackCity;
  dramaMode: TycoonCashbackDramaMode;
  storyDate: string;
  /** Quỹ Hệ Thống: chỉ dùng để giải ngân làm nhiệm vụ tiêu tiền theo đúng quy tắc nhánh đã chọn */
  systemFund: number;
  /** Tiền Mặt Cá Nhân: tiền thưởng/hoàn tiền được phép tiêu tự do */
  personalCash: number;
  /** Tổng Tài Sản ước tính (¥ tệ): nhà, xe, hàng hiệu, cổ phần */
  totalAssetsValue: number;
  /** Cấp Độ Hệ Thống */
  systemLevel: number;
  /** Điểm Tích Lũy Hệ Thống */
  systemPoints: number;
  systemPointsNext?: number;
  dailySpendLimit?: number;
  dailySpentAmount?: number;
  assets: MvuTycoonCashbackAssetItem[];
  activeQuests: MvuTycoonCashbackQuestItem[];
  systemMessages: MvuTycoonCashbackMessageItem[];
  relationships: MvuTycoonCashbackRelationItem[];
  headline?: string;
}

export type TycoonCashbackDramaMode = 'balanced_fun' | 'heavy_dogblood';

export interface TycoonCashbackProfile {
  city: TycoonCashbackCity;
  systemMode: TycoonCashbackModeId;
  dramaMode: TycoonCashbackDramaMode;
}

export type SillyTavernCardRoleMode = 'world' | 'character';

export type SillyTavernRegexScope = 'display' | 'prompt' | 'both';

export interface SillyTavernRegexRule {
  id: string;
  scriptName: string;
  findRegex: string;
  replaceString: string;
  trimStrings: string[];
  enabled: boolean;
  placement: number[];
  markdownOnly: boolean;
  promptOnly: boolean;
  scope: SillyTavernRegexScope;
  substituteRegex?: number;
  importedAt?: string;
}

export interface WorldCharacterCardMeta {
  cardName: string;
  roleMode: SillyTavernCardRoleMode;
  description?: string;
  personality?: string;
  scenario?: string;
  systemPrompt?: string;
  postHistoryInstructions?: string;
  avatarDataUrl?: string;
  specVersion?: string;
  lorebookCount?: number;
  regexCount?: number;
  regexRules?: SillyTavernRegexRule[];
  importedAt?: number;
}

export interface WorldInfo {
  name: string;
  genre?: WorldGenreId;
  genreLabel?: string;
  region?: ShowbizRegionId;
  setting?: string;
  rules?: string;
  slowCultivation?: boolean;
  atmosphere?: string;
  dramaLevel?: DramaLevel;
  eraLabel?: string;
  openingScenario?: string;
  lorebook?: WorldLorebookEntry[];
  pokemonStarter?: PokemonStarterProfile;
  apocalypseSubMode?: ApocalypseSubMode;
  apocalypseProfile?: ApocalypseCharacterProfile;
  differentLifeProfile?: DifferentLifeProfile;
  khacBietVanTuongProfile?: KhacBietVanTuongProfile;
  cyberpunkProfile?: CyberpunkProfile;
  webnovelProfile?: WebnovelProfile;
  tycoonProfile?: TycoonProfile;
  tycoonCashbackProfile?: TycoonCashbackProfile;
  sandboxGodProfile?: SandboxGodProfile;
  beastTamerProfile?: BeastTamerProfile;
  realWorldSimProfile?: RealWorldSimProfile;
  huangTianHouThuProfile?: HuangTianHouThuProfile;
  eidolonVrmmoProfile?: EidolonVrmmoProfile;
  xianxiaVrmmoProfile?: XianxiaVrmmoProfile;
  kairoStudioProfile?: KairoStudioProfile;
  hunterJjkProfile?: HunterJjkWorldProfile;
  douluoEra?: DouluoEraId;
  characterCard?: WorldCharacterCardMeta;
}

export type RealWorldSimWritingStyleId =
  | 'natural'
  | 'psychological'
  | 'sensory'
  | 'comic_storyboard'
  | 'webnovel'
  | 'deep_subtext'
  | 'romance'
  | 'healing_daily'
  | 'hot_blooded';

export interface RealWorldSimPalette {
  mainColor: string;
  subColor: string;
  shadowColor: string;
  desire: string;
  fear: string;
  coreContradiction?: string;
}

export interface RealWorldSimProfile {
  writingStyle: RealWorldSimWritingStyleId;
  country: string;
  city: string;
  district?: string;
  eraYear: number;
  openingScene?: string;
  lifeStatus: string;
  profession: string;
  housing?: string;
  currencyUnit?: string;
  palette: RealWorldSimPalette;
  worldMod?: string;
  r18Enabled: boolean;
}

export interface MvuRealWorldSimAttributes {
  str: number;
  agi: number;
  con: number;
  int: number;
  per: number;
  cha: number;
}

export interface MvuRealWorldSimDynamic {
  hp: number;
  energy: number;
  stress: number;
  lust: number;
  mood: string;
}

export interface MvuRealWorldSimSkill {
  name: string;
  level: number;
  note?: string;
}

export interface MvuRealWorldSimTransaction {
  id: string;
  date?: string;
  label: string;
  amount: number;
  category?: string;
}

export interface MvuRealWorldSimAssets {
  cashBalance: number;
  currencyUnit: string;
  deposit: number;
  invest: number;
  debt: number;
  incomeMonthly: number;
  expenseFixed: number;
  house: string;
  car: string;
  transactions: MvuRealWorldSimTransaction[];
}

export interface MvuRealWorldSimNpc {
  id: string;
  name: string;
  gender?: string;
  ageRange?: string;
  relationType: string;
  statusImpression: string;
  currentActivity: string;
  affection: number;
  trust: number;
  attraction: number;
  paletteHint?: string;
  lastContact?: string;
}

export interface MvuRealWorldSimMessage {
  id: string;
  sender: string;
  channel?: string;
  time: string;
  content: string;
  unread?: boolean;
}

export interface MvuRealWorldSimMoment {
  id: string;
  author: string;
  platform?: string;
  time: string;
  content: string;
  likes?: number;
  commentHint?: string;
}

export interface MvuRealWorldSimNewsItem {
  id: string;
  scope: 'local' | 'world';
  headline: string;
  source?: string;
  reliabilityLevel?: number;
  summary?: string;
  time?: string;
}

export interface MvuRealWorldSimPhone {
  messages: MvuRealWorldSimMessage[];
  moments: MvuRealWorldSimMoment[];
  news: MvuRealWorldSimNewsItem[];
}

export interface MvuRealWorldSimEngine {
  datetime: string;
  location: string;
  district: string;
  city: string;
  country: string;
  era: string;
  writingStyle: RealWorldSimWritingStyleId;
  writingStyleLabel: string;
  r18Enabled: boolean;
  worldRules: string;
}

export interface MvuRealWorldSimPlayer {
  name: string;
  gender: string;
  age: number;
  profession: string;
  lifeStatus: string;
  housing: string;
  attributes: MvuRealWorldSimAttributes;
  dynamic: MvuRealWorldSimDynamic;
  palette: RealWorldSimPalette;
  skills: MvuRealWorldSimSkill[];
  traits: string[];
  inventory: string[];
}

export interface MvuRealWorldSimMeta {
  engine: MvuRealWorldSimEngine;
  player: MvuRealWorldSimPlayer;
  assets: MvuRealWorldSimAssets;
  npcs: MvuRealWorldSimNpc[];
  phone: MvuRealWorldSimPhone;
}

export type HuangTianHouThuSystemId =
  | 'quang_am_chi_ngoai'
  | 'tien_nghich'
  | 'cau_ma'
  | 'nga_duc_phong_thien'
  | 'nhat_niem_vinh_hang'
  | 'tam_thon_nhan_gian';

export type HuangTianHouThuThemeId = 'cm' | 'qm' | 'xn' | 'ft' | 'yh';

export interface HuangTianHouThuProfile {
  systemId: HuangTianHouThuSystemId;
  systemName: string;
  theme: HuangTianHouThuThemeId;
  name: string;
  gender: string;
  race: string;
  origin: string;
  foundation: string;
  obsession: string;
  sect?: string;
}

export interface MvuHuangTianHouThuLocation {
  tinhHoan: string;
  daoVuc: string;
  daiGioi: string;
  khuVuc: string;
  diaDiem: string;
  hoanCanh: string;
}

export interface MvuHuangTianHouThuGrandEvent {
  name: string;
  stage: 'Khởi' | 'Thừa' | 'Chuyển' | 'Hợp';
  scope: string;
  summary: string;
}

export interface MvuHuangTianHouThuWorld {
  time: string;
  location: MvuHuangTianHouThuLocation;
  dangerLevel: string;
  grandEvents: MvuHuangTianHouThuGrandEvent[];
  opportunityCooldown: number;
}

export interface MvuHuangTianHouThuFortune {
  name: string;
  category: string;
  effect: string;
  usageStatus: string;
  suppressionStatus: string;
}

export interface MvuHuangTianHouThuCraft {
  grade: string;
  proficiency: number;
}

export interface MvuHuangTianHouThuBagItem {
  name: string;
  description: string;
  quantity: number;
}

export interface MvuHuangTianHouThuCultivationArt {
  name: string;
  category: string;
  stage: string;
  proficiency: number;
  description: string;
}

export interface MvuHuangTianHouThuDivineAbility {
  name: string;
  category: string;
  mastery: 'Sơ khuy' | 'Tiểu thành' | 'Đại thành' | 'Viên mãn';
  description: string;
}

export interface MvuHuangTianHouThuArtifact {
  name: string;
  grade: string;
  category: string;
  wear: number;
  status: string;
  description: string;
}

export interface MvuHuangTianHouThuProtagonist {
  name: string;
  gender: string;
  race: string;
  appearance: string;
  physique: string;
  attire: string;
  origin: string;
  systemId: HuangTianHouThuSystemId;
  systemName: string;
  realm: string;
  cultivationProgress: number;
  foundation: string;
  daoHeart: number;
  obsession: string;
  hp: number;
  bloodEssence: number;
  spiritPower: number;
  divineSense: number;
  divineThought: string;
  fortunes: MvuHuangTianHouThuFortune[];
  status: string;
  sect: string;
  alchemy: MvuHuangTianHouThuCraft;
  artifactCrafting: MvuHuangTianHouThuCraft;
  storageBag: MvuHuangTianHouThuBagItem[];
  techniques: MvuHuangTianHouThuCultivationArt[];
  divineAbilities: MvuHuangTianHouThuDivineAbility[];
  artifacts: MvuHuangTianHouThuArtifact[];
}

export interface MvuHuangTianHouThuBond {
  name: string;
  role: 'Đạo lữ' | 'Chí hữu' | 'Linh thú' | 'Khí linh';
  realm: string;
  intimacy: number;
  location: string;
  appearance: string;
  status: string;
  innerVoice: string;
}

export interface MvuHuangTianHouThuNpc {
  name: string;
  identity: string;
  realm: string;
  relation: string;
  favorability: number;
  location: string;
  recentStatus: string;
}

export interface MvuHuangTianHouThuKarma {
  target: string;
  category: 'Ân' | 'Oán' | 'Nợ' | 'Thề';
  weight: 'Nhẹ' | 'Nặng' | 'Bất tử bất hưu' | 'Sinh tử tương thác';
  origin: string;
  status: string;
}

export interface MvuHuangTianHouThuOmen {
  event: string;
  auspice: 'Cơ duyên' | 'Kiếp số' | 'Họa phúc khôn lường';
  omen: string;
  status: string;
}

export interface MvuHuangTianHouThuMeta {
  theme: HuangTianHouThuThemeId;
  world: MvuHuangTianHouThuWorld;
  protagonist: MvuHuangTianHouThuProtagonist;
  bonds: MvuHuangTianHouThuBond[];
  characters: MvuHuangTianHouThuNpc[];
  karma: MvuHuangTianHouThuKarma[];
  celestialOmens: MvuHuangTianHouThuOmen[];
}

export interface WorldSetupNpcDraft {
  id: string;
  name: string;
  role: string;
  personality: string;
  appearance: string;
  relationshipToMc?: string;
  initialLocation?: string;
  initialMood?: string;
  privateSecret?: string;
}

export interface WorldSetupPayload {
  worldName: string;
  genre: WorldGenreId;
  genreLabel: string;
  region?: ShowbizRegionId;
  setting: string;
  rules: string;
  atmosphere: string;
  dramaLevel: DramaLevel;
  startClock: {
    year: number;
    month: number;
    day: number;
    hour: number;
    minute: number;
    eraLabel: string;
    autoAdvance: boolean;
  };
  mc: {
    name: string;
    pronoun: string;
    gender?: string;
    age?: string;
    handle?: string;
    role: string;
    description: string;
    personalRules?: string;
    backstory?: string;
    initialRelationships?: string;
    avatarData?: string;
    region?: ShowbizRegionId;
    startingStats?: CharacterStartingStats;
    assets?: CharacterPersonalAssets;
    absentAtStart: boolean;
  };
  npcs: WorldSetupNpcDraft[];
  syncPortraitsAndStates: boolean;
  openingScenario: string;
  launchMode: WorldLaunchMode;
  enableMartialSystem?: boolean;
  slowCultivation?: boolean;
  lorebook?: WorldLorebookEntry[];
  pokemonStarter?: PokemonStarterProfile;
  apocalypseSubMode?: ApocalypseSubMode;
  apocalypseProfile?: ApocalypseCharacterProfile;
  differentLifeProfile?: DifferentLifeProfile;
  khacBietVanTuongProfile?: KhacBietVanTuongProfile;
  cyberpunkProfile?: CyberpunkProfile;
  webnovelProfile?: WebnovelProfile;
  tycoonProfile?: TycoonProfile;
  tycoonCashbackProfile?: TycoonCashbackProfile;
  sandboxGodProfile?: SandboxGodProfile;
  beastTamerProfile?: BeastTamerProfile;
  realWorldSimProfile?: RealWorldSimProfile;
  huangTianHouThuProfile?: HuangTianHouThuProfile;
  eidolonVrmmoProfile?: EidolonVrmmoProfile;
  xianxiaVrmmoProfile?: XianxiaVrmmoProfile;
  kairoStudioProfile?: KairoStudioProfile;
  hunterJjkProfile?: HunterJjkWorldProfile;
  douluoEra?: DouluoEraId;
}

export type MemoryEntryCategory =
  | 'event'
  | 'relationship'
  | 'promise'
  | 'timeline'
  | 'detail';

export type MemoryImportance = 1 | 2 | 3;

export type MemoryEntrySource = 'ai' | 'local' | 'manual' | 'compacted';

export type MemoryArcStatus = 'active' | 'closed';

export interface MemoryEntry {
  id: string;
  title: string;
  content: string;
  category: MemoryEntryCategory;
  arc?: string;
  status?: MemoryArcStatus;
  event?: string;
  witnesses?: string[];
  turnIndex?: number;
  pinned: boolean;
  entities?: string[];
  importance?: MemoryImportance;
  keywords?: string[];
  source?: MemoryEntrySource;
  updatedAt: number;
}

export interface CharacterStateSnapshot {
  id: string;
  name: string;
  isMc: boolean;
  location: string;
  mood: string;
  status: string;
  lastTurnIndex?: number;
  updatedAt: number;
}

export interface RollingSummaryData {
  content: string;
  summarizedUpToTurn: number;
  updatedAt: number;
}

export interface CoreJournalState {
  companions: string[];
  active_promises: string[];
  key_events: string[];
  lastUpdatedTurn?: number;
  updatedAt?: number;
}

export interface AutoMemoryBookEntry {
  id: string;
  keywords: string[];
  content: string;
  witnesses?: string[];
  turnIndex?: number;
  updatedAt?: number;
}

export interface WorkingScratchpadState {
  /** Vị trí & trạng thái hiện tại của nhân vật chính (luôn giữ cố định cả khi cắt cảnh sang NPC khác) */
  mcLocationAndStatus?: string;
  /** [Tầng Trong Game (VR)] — chỉ dùng cho chế độ VRMMO mở rộng: bản đồ/tông môn/phó bản, trạng thái avatar, nhiệm vụ đang nhận, tổ đội/NPC đi cùng */
  vrLayer?: string;
  /** [Tầng Đời Thực (IRL)] — chỉ dùng cho chế độ VRMMO mở rộng: trạng thái kết nối khoang/thiết bị VR, thời gian/tiền bạc ngoài đời, sự kiện/cuộc hẹn đang chờ */
  irlLayer?: string;
  /** a) Mục tiêu ngay trước mắt */
  immediateGoal: string;
  /** b) Các NPC đang có mặt trực tiếp tại hiện trường */
  presentNpcs: string[];
  /** c) Vật phẩm / vũ khí vừa rút ra hoặc thay đổi */
  activeItems: string[];
  /** d) Lời hứa / kèo vừa chốt */
  activePromises: string[];
  /** Mốc trang (1-based) gần nhất đã cập nhật bảng nháp này */
  lastTurnNumber?: number;
  updatedAt?: number;
}

export interface MicroJournalEntry {
  id: string;
  /** Mốc trang (1-based, bao gồm cả 2 đầu) */
  fromPage: number;
  toPage: number;
  /** 3-4 gạch đầu dòng: Sự kiện cốt lõi, Biến động quan hệ NPC, Chiến lợi phẩm/Tổn thất, Manh mối mới */
  bullets: string[];
  createdAt?: number;
}

export interface MacroJournalEntry {
  id: string;
  chapterIndex: number;
  /** Mốc trang (1-based, bao gồm cả 2 đầu) của cụm 25 trang */
  fromPage: number;
  toPage: number;
  title: string;
  /** Tóm tắt chương (tối đa 150-200 chữ) */
  summary: string;
  /** Lưu nguyên bản 5 khối Micro đã gộp để khôi phục chính xác không mất dữ liệu khi xóa/quay ngược trang */
  sourceMicros?: MicroJournalEntry[];
  createdAt?: number;
}

export interface StoryClockState {
  enabled: boolean;
  autoAdvance: boolean;
  initialized: boolean;
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  hour: number; // 0-23
  minute: number; // 0-59
  eraLabel?: string;
  lastDeltaMinutes?: number;
  lastAdvanceReason?: string;
  lastTurnIndex?: number;
  updatedAt?: number;
}

export type CultivationSystemKind = 'xianxia' | 'xuanhuan' | 'wuxia';

export type CultivationSubStage =
  | 'Sơ kỳ'
  | 'Trung kỳ'
  | 'Hậu kỳ'
  | 'Đỉnh phong';

export type TechniqueCategory = 'mental' | 'martial' | 'movement' | 'secret';

export type TechniqueTier =
  | 'pham'
  | 'linh'
  | 'huyen'
  | 'dia'
  | 'thien'
  | 'chiton';

export type MasteryLockConditionKind =
  | 'combat'
  | 'realm'
  | 'insight'
  | 'resource'
  | 'meridian';

export interface TechniqueMove {
  id: string;
  name: string;
  description?: string;
  level: number;
  maxLevel: number;
  mastery: number; // 0..100 (%)
  /** Milestone caps already broken at the current move level (e.g. [50], [50, 80]). */
  unlockedMilestones?: number[];
  /** Optional custom lock condition category for gameplay unlock cues. */
  lockConditionKind?: MasteryLockConditionKind;
  /** Optional custom reason shown when this move hits a bottleneck. */
  customLockReason?: string;
  /** Optional custom unlock requirement shown when this move is locked. */
  customUnlockCondition?: string;
  /** Optional minimum realmIndex required to break the 99% bottleneck of this move. */
  requiredRealmIndex?: number;
}

export interface CultivationTechnique {
  id: string;
  name: string;
  category: TechniqueCategory;
  tier: TechniqueTier;
  level: number;
  maxLevel: number;
  mastery: number; // 0..100 (%)
  isActiveTraining: boolean;
  description?: string;
  moves?: TechniqueMove[];
  /** Milestone caps already broken at the current technique layer (e.g. [50], [50, 80]). */
  unlockedMilestones?: number[];
  /** Optional custom lock condition category for gameplay unlock cues. */
  lockConditionKind?: MasteryLockConditionKind;
  /** Optional custom reason shown when this technique hits a bottleneck. */
  customLockReason?: string;
  /** Optional custom unlock requirement shown when this technique is locked. */
  customUnlockCondition?: string;
  /** Optional minimum realmIndex required to break the 99% layer bottleneck. */
  requiredRealmIndex?: number;
}

export type InventoryItemQuality =
  | 'common'
  | 'uncommon'
  | 'rare'
  | 'epic'
  | 'legendary'
  | 'immortal';

export type InventoryItemCategory =
  | 'consumable'
  | 'weapon'
  | 'outfit'
  | 'herb'
  | 'talisman'
  | 'material'
  | 'misc';

export type EquipmentSlotId =
  | 'weapon'
  | 'armor'
  | 'accessory'
  | 'relic'
  | 'soul_vessel'
  | 'array_treasure';

export type EquipmentMap = Partial<Record<EquipmentSlotId, string>>;

export interface CharacterVitalsState {
  hp?: number;
  qi?: number;
  spirit?: number;
  /** Accumulated pill toxicity / medicinal residue (0..100). */
  pillToxicity?: number;
  /** Breakthrough bottleneck assistance / pressure reduction (0..100). */
  breakthroughEase?: number;
  /** Permanent bonuses gained from body-refining / spirit-nourishing pills & treasures. */
  bonusAtk?: number;
  bonusDef?: number;
  bonusAgi?: number;
  bonusInsight?: number;
  /** Character fame / reputation score. */
  fame?: number;
  /** Active temporary buffs from pills, talismans, or treasures. */
  activeBuffs?: string[];
}

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  quality: InventoryItemQuality;
  category: InventoryItemCategory;
  description?: string;
  /** Optional explicit equipment slot override; inferred automatically when omitted. */
  equipSlot?: EquipmentSlotId;
}

export type CultivationRankingBoard =
  | 'thien'
  | 'dia'
  | 'nhan'
  | 'thien_kieu';

export type ProdigyTier = 'nghich_thien' | 'tre_the_gia';

export interface CultivationRankingEntry {
  id: string;
  board: CultivationRankingBoard;
  rank: number;
  name: string;
  realm: string;
  combatPower: string;
  faction: string;
  stance: string;
  prodigyTier?: ProdigyTier;
  scopeLabel?: string;
  isVeteran?: boolean;
  intelUnlocked?: boolean;
  rumorSummary?: string;
  origin?: string;
  techniquesOrBloodline?: string;
  deeds?: string;
  latestActivity?: string;
  powerScore?: number;
  fameScore?: number;
  previousRank?: number;
  isMc?: boolean;
  lastUpdatedClock?: string;
  updatedAt?: number;
}

export interface SpiritRootProfile {
  /** Loại linh căn (VD: Ngũ Hành Tạp Linh Căn, Song Linh Căn, Thiên Linh Căn...). */
  name: string;
  /** Thuộc tính nguyên tố / mạch khí (VD: Kim · Mộc · Thủy · Hỏa · Thổ, Băng · Lôi...). */
  elements?: string;
  /** Phẩm chất linh căn (đồng bộ thang phẩm cấp common..immortal). */
  grade: InventoryItemQuality;
  /** Độ thuần khiết linh căn (0–100%). */
  purity: number;
  /** Độ tương thích & tốc độ dẫn khí. */
  affinityNote: string;
}

export interface PhysiqueProfile {
  /** Tên thể chất (VD: Phàm Thể, Tẩy Tủy Linh Thể, Tiên Thiên Đạo Thể...). */
  name: string;
  /** Phẩm chất thể chất (common..immortal). */
  grade: InventoryItemQuality;
  /** Mức độ tôi luyện / khai phá thể chất (0–100%). */
  refinement: number;
  /** Trạng thái hiện tại (VD: Chưa tẩy tủy, Kinh cốt thanh thông, Đang thức tỉnh...). */
  stateLabel: string;
  /** Đặc tính nổi bật của thể chất. */
  traits: string;
}

export interface FoundationProfile {
  /** Danh xưng mức độ căn cơ (VD: Căn cơ sơ thành, Đạo cơ vững chắc, Tiên cơ vô cấu...). */
  label: string;
  /** Phẩm chất nền tảng căn cơ (common..immortal). */
  grade: InventoryItemQuality;
  /** Độ vững chắc của kinh mạch / đan điền / đạo cơ (0–100%). */
  solidity: number;
  /** Tạp chất / uế khí còn tồn dư trong kinh mạch & đan điền (0–100%, càng thấp càng sạch). */
  impurity: number;
  /** Đánh giá nền tảng chịu tải khi xung kích bình cảnh / thiên kiếp. */
  resilienceNote: string;
}

export interface CultivationConstitutionState {
  spiritRoot: SpiritRootProfile;
  physique: PhysiqueProfile;
  foundation: FoundationProfile;
  /** Ghi chú biến đổi gần nhất từ đan dược / linh dịch / cơ duyên trong truyện. */
  lastEvolutionNote?: string;
  updatedAt?: number;
}

export interface BreakthroughOutcomeRecord {
  outcome: 'success' | 'failed';
  severity?: 'minor_setback' | 'meridian_backlash' | 'severe_backlash';
  chancePercent: number;
  roll?: number;
  fromRealm: string;
  targetRealm: string;
  assistItemName?: string;
  summary: string;
  consequences: string[];
  storyPrompt: string;
  timestamp: number;
}

export type WuxiaElementPath = 'duong_cuong' | 'am_nhu' | 'thai_cuc';

export type WuxiaSanctuaryKind =
  | 'none'
  | 'thuy'
  | 'son'
  | 'lam'
  | 'tuyet'
  | 'dong';

export type WuxiaInnerArtOrigin = 'mon_phai' | 'giang_ho' | 'co_pho';

export type WuxiaSectGrade =
  | 'nhap_mon'
  | 'trung_cap'
  | 'tran_phai'
  | 'giang_ho_ky_cong';

export interface WuxiaMartialState {
  /** Tầng nội công hiện tại (1..86), đồng bộ với bảng 21 tôn hiệu Cửu Âm. */
  innerLayer: number;
  /** Mốc tầng tối đa / trần tinh thâm riêng của bộ nội công đang tu (VD: 18–22 Nhập môn, 31–36 Trung cấp, 47–53 Trấn phái, 49/64/75/86 Giang hồ & Cổ phổ). */
  innerMaxLayer: number;
  /** Tên bộ nội công giang hồ / môn phái / cổ phổ đang vận chuyển chính. */
  activeInnerArtName: string;
  /** Nguồn gốc bộ nội công: môn phái / giang hồ / cổ phổ. */
  innerArtOrigin?: WuxiaInnerArtOrigin;
  /** Cấp bậc trần nội công (nhập môn / trung cấp / trấn phái / giang hồ kỳ công). */
  innerArtGrade?: WuxiaSectGrade;
  /** Tên môn phái (nếu là nội công môn phái). */
  sectName?: string;
  /** Lộ tuyến thuộc tính nội công: Dương Cương / Âm Nhu / Thái Cực. */
  elementPath: WuxiaElementPath;
  /** Số kinh mạch chính đã đả thông (0..8 — Bát Mạch Kỳ Kinh). */
  meridiansOpened: number;
  /** Phúc địa / Thánh địa ngũ hành đang bế quan (tùy chọn). */
  activeSanctuary?: WuxiaSanctuaryKind;
}

export interface CultivationProfile {
  schemaVersion?: number;
  enabled: boolean;
  systemKind: CultivationSystemKind;
  realmIndex: number;
  realmName: string;
  majorRealm?: string;
  subStage?: CultivationSubStage;
  minorTier?: number;
  energyLabel: string;
  exp: number;
  maxExp: number;
  overflowExp?: number;
  readyToBreakthrough: boolean;
  autoProgressByClock: boolean;
  quickTrainLocked?: boolean;
  bagName: string;
  combatPowerNote?: string;
  techniques: CultivationTechnique[];
  inventory: InventoryItem[];
  equipment?: EquipmentMap;
  vitals?: CharacterVitalsState;
  constitution?: CultivationConstitutionState;
  /** Trạng thái nội công giang hồ & tôn hiệu Cửu Âm (chỉ dùng cho Kiếm hiệp). */
  wuxiaState?: WuxiaMartialState;
  /** Giảm hiệu ứng lấp lánh / ánh sáng động cho cảnh giới trên máy cấu hình thấp hoặc thích giao diện dịu mắt. */
  reduceRealmEffects?: boolean;
  rankings?: CultivationRankingEntry[];
  lastGainSummary?: string;
  lastSeclusionSummary?: string;
  lastItemFeedback?: string;
  lastBreakthroughNote?: string;
  lastBreakthroughOutcome?: BreakthroughOutcomeRecord;
  lastUpdatedAt?: number;
}

export type LongTermShardImportance = 1 | 2 | 3 | 4 | 5;

export interface LongTermMemoryShard {
  id: string;
  sessionId: string;
  /** 1-based page number where this memory shard was recorded */
  pageNumber: number;
  /** 2-3 concise sentences preserving core event, clues, and relationships */
  content: string;
  location?: string;
  npcs?: string[];
  /** Proper nouns, rare items, techniques, organizations, or clues */
  keywords?: string[];
  /** 1 (minor) to 5 (pivotal) */
  importance: LongTermShardImportance;
  /** Optional embedding vector stored in IndexedDB (omitted when exporting slots/JSON) */
  vector?: number[];
  createdAt: number;
  updatedAt: number;
}

export interface NpcDossierSnapshot {
  pageNumber: number;
  latestImpression: string;
  activeGoalOrSecret: string;
  resources?: string;
  location?: string;
  /** Tên & Vị trí Trong Game (VR) — chế độ VRMMO mở rộng */
  vrIdentityAndLocation?: string;
  /** Thân phận & Vị trí Đời Thực (IRL) — CHỈ ghi nếu truyện đã từng tiết lộ */
  irlIdentityAndLocation?: string;
}

export interface DynamicNpcDossier {
  id: string;
  name: string;
  /** 1 concise sentence/phrase about latest attitude or impression toward MC */
  latestImpression: string;
  /** 1 concise sentence/phrase about active personal goal or secret */
  activeGoalOrSecret: string;
  /** Tài sản & vật tư thực tế hiện có của NPC */
  resources?: string;
  /** Vị trí địa lý hiện tại (Vùng/Châu lục + Địa điểm cụ thể) */
  location?: string;
  /** Tên & Vị trí Trong Game (VR) — chế độ VRMMO mở rộng */
  vrIdentityAndLocation?: string;
  /** Thân phận & Vị trí Đời Thực (IRL) — CHỈ ghi nếu truyện đã từng tiết lộ */
  irlIdentityAndLocation?: string;
  /** 1-based page number when this NPC was last seen or updated */
  lastSeenPage: number;
  updatedAt: number;
  /** Page-level snapshots for deterministic rollback on delete/redo/edit-truncate */
  snapshotsByPage?: NpcDossierSnapshot[];
}

export interface MemoryManagerConfig {
  enabled: boolean;
  autoMemory: boolean;
  autoStateTracker: boolean;
  autoRollingSummary: boolean;
  entries: MemoryEntry[];
  characterStates: CharacterStateSnapshot[];
  rollingSummary: RollingSummaryData;
  /** Biên Niên Sử Dài Hạn (Rolling Chronicle) tự động tóm tắt mỗi 10 lượt cho mọi chế độ thế giới */
  chronicleLog?: string[];
  /** Mốc số lượt gần nhất đã được tóm tắt nối vào chronicleLog */
  chronicleLastSummarizedTurn?: number;
  /** Sổ tay ReMemory cốt lõi tự cập nhật định kỳ mỗi 5 lượt / chuyển cảnh */
  coreJournal?: CoreJournalState;
  /** Thẻ ký ức kích hoạt theo từ khóa từ các lượt cũ ngoài cửa sổ 10 lượt */
  memoryBooks?: AutoMemoryBookEntry[];
  /** Mốc lượt cũ nhất đã trích xuất xong sang Auto Memory Books */
  memoryBooksLastTurn?: number;
  /** Trí nhớ ngắn hạn (Working Scratchpad ~150 từ) ghim ngay trước lượt hiện tại */
  workingScratchpad?: WorkingScratchpadState;
  /** Snapshot Working Scratchpad theo số trang (1-based) để khôi phục chính xác khi xóa/sửa trang */
  workingScratchpadByPage?: Record<number, WorkingScratchpadState>;
  /** Sổ Nhật Ký 5 trang (Cấp 1: các lô 5 trang ngoài cửa sổ gần nhất chưa gộp chương) */
  microSummaries?: MicroJournalEntry[];
  /** Tóm Tắt Chương 25 trang (Cấp 2: mỗi 5 khối micro tự gộp thành 1 chương 150-200 chữ) */
  macroSummaries?: MacroJournalEntry[];
  /** Số trang (1-based) gần nhất đã được nén vào microSummaries/macroSummaries */
  journalLastSummarizedPage?: number;
  /** Bản sao gọn nhẹ không chứa vector của Kho Ký ức Dài hạn để đóng gói vào Save Slot & JSON */
  longTermShards?: LongTermMemoryShard[];
  /** Hồ sơ NPC động (ấn tượng mới nhất, mục tiêu/bí mật đang theo đuổi, snapshot theo trang) */
  npcDossiers?: DynamicNpcDossier[];
  storyClock?: StoryClockState;
  cultivation?: CultivationProfile;
}

export interface CharacterIdentityLock {
  /** Locked gender label (e.g. "Nam", "Nữ", "male", "female"). */
  gender?: string;
  /** Fixed facial bone structure, eyes, eyebrows, nose, lips, jawline, skin tone. */
  facialFeatures?: string;
  /** Fixed hairstyle, parting, length, and hair color. */
  hairstyle?: string;
  /** Signature personal aesthetic, vibe, or recurring outfit/accessory motif. */
  signatureStyle?: string;
  /** Fixed image-generation identity tags (English comma-separated anchor tags). */
  fixedTags?: string;
}

export interface CharacterPortrait {
  id: string;
  name: string;
  role: string;
  age?: string;
  birthday?: string;
  fashionStyle?: string;
  appearance: string;
  /** Real-person or face reference photo uploaded by user; prioritized for AI Vision cross-check before drawing. */
  referenceImageData?: string;
  /** Structured per-character identity lock (gender, facial features, hairstyle, signature style, fixed tags). */
  identityLock?: CharacterIdentityLock;
  /** Concise locked English identity traits (age, face, hair, build) extracted from avatar/reference photo or manually locked. */
  avatarVisualLock?: string;
  /** Fingerprint of referenceImageData/imageData used to generate avatarVisualLock so each photo is analyzed at most once. */
  avatarLockSourceSig?: string;
  /** Last real Vision API verification result comparing referenceImageData vs generated imageData. */
  lastReferenceComparison?: ReferenceComparisonResult;
  /** Exact targeted comparison adjustment fragment injected into this portrait's most recent prompt. */
  lastAppliedComparisonPatch?: string;
  personality?: string;
  relationships?: string;
  signature?: string;
  /** Vị trí hiện tại của nhân vật/NPC để cách ly nhận thức theo phân cảnh */
  currentLocation?: string;
  /** Bí mật riêng chỉ nhân vật/NPC này biết hoặc đang che giấu */
  privateSecret?: string;
  appearanceManual?: boolean;
  profileManual?: boolean;
  pinned?: boolean;
  aiAutoEnrichLocked?: boolean;
  isMc: boolean;
  npcId?: string;
  imageData?: string;
  prompt?: string;
  /** User-edited English portrait prompt override preserved verbatim during generation */
  customPrompt?: string;
  /** Opt-in flag to pull current story-turn pose/context into portrait prompt (default false to keep portrait profile clean) */
  useSceneContextInPortrait?: boolean;
  contextSnippet?: string;
  lastSeenTurnIndex?: number;
  autoGenerated?: boolean;
  updatedAt: number;
}

export type RelationshipGroupKind = 'family' | 'close_circle' | 'faction';

export type RelationshipLayerKind =
  | 'family'
  | 'close_circle'
  | 'faction'
  | 'personal';

export type RelationshipTone =
  | 'family'
  | 'intimate'
  | 'ally'
  | 'rival'
  | 'mystery'
  | 'neutral';

export interface RelationshipGroup {
  id: string;
  name: string;
  kind: RelationshipGroupKind;
  color: string;
  memberIds: string[];
  note?: string;
  updatedAt: number;
}

export interface RelationshipEdgeOverride {
  id: string;
  sourceId: string;
  targetId: string;
  status: 'manual' | 'deleted';
  tone?: RelationshipTone;
  layer?: RelationshipLayerKind;
  label?: string;
  note?: string;
  updatedAt: number;
}

export interface PortraitBankConfig {
  autoGenerateOnAppear: boolean;
  maxAutoPerTurn: number;
  includeMcAuto: boolean;
  portraits: CharacterPortrait[];
  relationshipGroups?: RelationshipGroup[];
  relationshipOverrides?: RelationshipEdgeOverride[];
}

export interface SaveSlot {
  id: string;
  name: string;
  savedAt: string;
  turns: Turn[];
  player: PlayerInfo;
  world: WorldInfo;
  memory?: MemoryManagerConfig;
  portraitBank?: PortraitBankConfig;
  context?: ContextConfig;
  tawaPreset?: TawaPreset;
  /** ID Đồng hành đang gắn trực tiếp với save này (null nếu là thế giới/save độc lập) */
  activeStoryCompanionId?: string | null;
  /** Bản chụp hồ sơ Đồng hành tại thời điểm lưu để cô lập NPC theo từng save */
  companionSnapshot?: CompanionProfile | null;
  /** Dữ liệu Điện thoại Showbiz riêng của save này */
  showbizPhone?: ShowbizPhoneState;
  /** Biên Niên Sử Dài Hạn (Rolling Chronicle) gắn liền với save này */
  chronicleLog?: string[];
  /** Cảnh giới / cấp bậc / trạng thái động mới nhất đọc từ mvu_state tại thời điểm lưu */
  latestStatusLabel?: string;
  /** Biến số SillyTavern / TavernHelper riêng của Save Slot (đồng bộ theo Card đang chơi) */
  cardVars?: Record<string, unknown>;
}

export interface Checkpoint {
  savedAt: string;
  turns: Turn[];
  player: PlayerInfo;
  world: WorldInfo;
  memory?: MemoryManagerConfig;
  portraitBank?: PortraitBankConfig;
  context?: ContextConfig;
  activeCompanionId?: string;
  activeStoryCompanionId?: string | null;
  companionSnapshot?: CompanionProfile | null;
  showbizPhone?: ShowbizPhoneState;
  tawaPreset?: TawaPreset;
  chronicleLog?: string[];
  cardVars?: Record<string, unknown>;
}

export type CompanionCreativePresetId =
  | 'domino_divergence'
  | 'storm_edge_observer'
  | 'tradeoff_anti_op'
  | 'canon_mc_friction';

export interface CompanionNpc {
  id: string;
  name: string;
  role: string;
  age?: string;
  birthday?: string;
  fashionStyle?: string;
  desc: string;
  personality?: string;
  appearance?: string;
  relationships?: string;
  signature?: string;
  /** Động cơ riêng & lập trường độc lập của NPC */
  agenda?: string;
  /** Điểm xung đột / ma sát tiềm năng với NVC hoặc các phe khác */
  friction?: string;
  /** Vị trí hiện tại của NPC (vị_trí_hiện_tại) */
  currentLocation?: string;
  /** Bí mật riêng của NPC (bí_mật_riêng) */
  privateSecret?: string;
  profileManual?: boolean;
}

export interface CanonCandidate {
  name: string;
  pronoun: string;
  gender: string;
  age: string;
  personality: string;
  appearance: string;
  role: string;
}

export interface CompanionMC {
  sourceMode?: McSourceMode;
  name: string;
  pronoun: string;
  roleType?: McRoleType;
  canonMcName?: string;
  originRole?: string;
  canonMcRelation?: string;
  gender: string;
  age: string;
  personality: string;
  appearance: string;
}

export interface AnimeJourneyPack {
  id: string;
  animeTitle: string;
  createdAt: string;
  updatedAt: string;
  toneAndAtmosphere: string;
  worldSetting: string;
  worldRules: string;
  journeyMilestones: string[];
  divergencePoints: string[];
  creativeDirection: string;
  npcs: CompanionNpc[];
  canonMcName?: string;
}

export interface CompanionProfile {
  id: string;
  name: string;
  role: string;
  sourceQuery: string;
  sourceContent: string;
  mc: CompanionMC;
  worldSetting: string;
  worldRules: string;
  /** Văn phong & không khí đặc trưng của bộ anime / nguyên tác */
  animeTone?: string;
  /** 3–4 mốc chặng hành trình theo mạch thế giới để chơi đi lại có tiến triển rõ ràng */
  journeyMilestones?: string[];
  /** Các preset sáng tạo đồng nhân đang được áp dụng */
  creativePresetIds?: CompanionCreativePresetId[];
  /** Định hướng sáng tạo Đồng nhân đưa vào ngữ cảnh & quy tắc kể truyện */
  creativeDirection?: string;
  /** 1–2+ Điểm rẽ nhánh / Biến số có thể bẻ lái dựa trên nguyên tác */
  divergencePoints?: string[];
  npcs: CompanionNpc[];
  canonCandidates?: CanonCandidate[];
  note: string;
}

export type ImageProvider = 'seedream' | 'comfyui' | 'custom' | 'latent';

export type CustomImageFormatMode = 'openai' | 'custom_json';

export function getImageProviderLabel(provider?: ImageProvider | null): string {
  if (provider === 'comfyui') return 'ComfyUI API';
  if (provider === 'custom') return 'Custom Image API';
  if (provider === 'latent') return 'Latent.moe (Họa Đồ AI)';
  return 'Seedream 5 Pro';
}

export interface ComfyUiNodeMapping {
  positiveNodeId?: string;
  negativeNodeId?: string;
  seedNodeId?: string;
  sizeNodeId?: string;
  outputNodeId?: string;
}

export interface ComfyUiWorkflowPreset {
  id: string;
  name: string;
  workflowJson: string;
  negativePrompt?: string;
  nodeMapping?: ComfyUiNodeMapping;
  notes?: string;
  updatedAt: number;
}

export interface AppConfig {
  proxyUrl: string;
  proxyKey: string;
  model: string;
  /** Optional dedicated model overrides per auxiliary AI task; falls back to main `model` when empty. */
  taskModels?: AiTaskModelSlots;
  /** Cấu hình endpoint/key/model riêng cho tính năng Điện thoại Showbiz (rơi về cấu hình chung nếu để trống). */
  showbizPhoneConfig?: ShowbizPhoneApiConfig;
  apiProtocol: ApiProtocol;
  /** Route external Proxy API requests through /api/proxy on the backend to avoid browser CORS errors (defaults to true). */
  useServerProxy?: boolean;
  /** Ngân sách token tối đa cho toàn bộ prompt đầu vào (Context Size / Bộ nhớ đọc, mặc định 49152; 0 = không cắt tỉa) */
  contextSize?: number;
  /** Giới hạn token tối đa AI được phép phản hồi (Response Length / maxOutputTokens, mặc định 8192; 0 = mặc định server) */
  responseLength?: number;
  /** @deprecated Tùy chọn cũ — ưu tiên responseLength (giữ lại để tương thích ngược với save cũ) */
  maxTokens?: number;
  imageProvider?: ImageProvider;
  seedreamUrl: string;
  seedreamApiKey?: string;
  seedreamModel: string;
  seedreamSize?: string;
  seedreamPrompt?: string;
  comfyuiUrl?: string;
  comfyuiWorkflowJson?: string;
  comfyuiNegativePrompt?: string;
  comfyuiNodeMapping?: ComfyUiNodeMapping;
  comfyuiWorkflows?: ComfyUiWorkflowPreset[];
  activeComfyuiWorkflowId?: string;
  customImageUrl?: string;
  customImageApiKey?: string;
  customImageAuthHeader?: string;
  customImageModel?: string;
  customImageFormatMode?: CustomImageFormatMode;
  customImageJsonTemplate?: string;
  customImageNegativePrompt?: string;
  customImageUseServerProxy?: boolean;
  latentUrl?: string;
  latentApiKey?: string;
  latentModel?: string;
  latentSize?: string;
  latentPositivePrefix?: string;
  latentNegativePrompt?: string;
  latentSteps?: number;
  latentScale?: number;
  latentSampler?: string;
  latentNoiseSchedule?: string;
  latentUcPreset?: number;
  latentQualityToggle?: boolean;
  latentUseServerProxy?: boolean;
  /** Kích hoạt rung phản hồi nhẹ (10ms) khi chạm các nút thao tác trên thiết bị hỗ trợ */
  hapticFeedbackEnabled?: boolean;
  /** Tự động chèn nhịp biến cố nhẹ (Story Beats) khi người chơi trò chuyện 2–3 lượt liên tiếp chưa có sự kiện mới */
  autoStoryBeatsEnabled?: boolean;
  /** Bật giao diện Điện thoại giả lập Showbiz (mặc định TẮT để tiết kiệm RAM & chạy mượt 60fps trên iOS) */
  showbizPhoneUiEnabled?: boolean;
  /** Giới hạn dung lượng tệp ảnh đầu vào (MB) cho mục Gửi ảnh ở màn Truyện (mặc định 30 MB) */
  chatImageMaxInputMb?: number;
  /** Cạnh dài tối đa (px) khi tự động resize ảnh gửi trong màn Truyện (mặc định 1600, 0 = giữ nguyên) */
  chatImageMaxDimension?: number;
  /** Chất lượng nén JPEG (0.5–0.96) cho ảnh gửi trong màn Truyện (mặc định 0.84) */
  chatImageQuality?: number;
  /** Tự động xóa dữ liệu ảnh đính kèm sau khi lượt truyện nhận phản hồi xong để nhẹ máy (mặc định bật) */
  chatImageAutoClearAfterReply?: boolean;
  safetySettings: SafetySetting[];
}

export function hasImageGeneratorConfigured(
  config?: Partial<AppConfig> | null,
): boolean {
  if (!config) return false;
  if (config.imageProvider === 'comfyui') {
    const activeWf =
      config.activeComfyuiWorkflowId && Array.isArray(config.comfyuiWorkflows)
        ? config.comfyuiWorkflows.find(
            (wf) => wf.id === config.activeComfyuiWorkflowId,
          )
        : undefined;
    const workflowJson = (
      config.comfyuiWorkflowJson ||
      activeWf?.workflowJson ||
      ''
    ).trim();
    return Boolean((config.comfyuiUrl || '').trim() && workflowJson);
  }
  if (config.imageProvider === 'custom') {
    return Boolean((config.customImageUrl || '').trim());
  }
  if (config.imageProvider === 'latent') {
    return Boolean(
      (config.latentApiKey || '').trim() &&
        (
          config.latentUrl ||
          'https://latent.moe/api/novelai/ai/generate-image'
        ).trim(),
    );
  }
  return Boolean((config.seedreamUrl || config.proxyUrl || '').trim());
}

export type SillyTavernPromptRole = 'system' | 'user' | 'assistant';

export interface SillyTavernPromptItem {
  identifier: string;
  name: string;
  role: SillyTavernPromptRole;
  content: string;
  enabled: boolean;
  isMarker?: boolean;
  injectionPosition?: number;
  injectionDepth?: number;
  injectionOrder?: number;
}

export interface LkPrismMetaBundle {
  id: string;
  name: string;
  desc?: string;
  icon?: string;
  tag?: string;
  enable: string[];
  disable: string[];
}

export interface LkPrismMetaTab {
  id: string;
  name: string;
  icon?: string;
  desc?: string;
}

export interface LkPrismMetaItem {
  id: string;
  tab: string;
  sec: string;
  kind: 'toggle' | 'radio' | 'text';
  name: string;
  desc?: string;
  radioGroup?: string;
  placeholder?: string;
}

export interface LkPrismMeta {
  version?: string;
  title?: string;
  subtitle?: string;
  bundles: LkPrismMetaBundle[];
  tabs: LkPrismMetaTab[];
  items: LkPrismMetaItem[];
  emergencyIds?: string[];
  raw?: Record<string, unknown>;
}

export interface SillyTavernPresetPack {
  id: string;
  name: string;
  importedAt: string;
  sourceFileName?: string;
  prompts: SillyTavernPromptItem[];
  lkPrismMeta?: LkPrismMeta;
}

export interface TawaPreset {
  modules: PresetModule[];
  prefillEnabled: boolean;
  prefill: string;
  exclusiveStyleMode?: boolean;
  deletedEmbeddedIds?: string[];
  sillyTavernPresets?: SillyTavernPresetPack[];
  activeSillyTavernPresetId?: string | null;
}

export interface ContextConfig {
  historyTurns: number;
  targetLength: string;
  entitiesNote: string;
}

export interface ArkState {
  activeView: ViewName;
  currentPage: number;
  streamEnabled: boolean;
  longProseEnabled?: boolean;
  showRawTags: boolean;
  showPostMeta: boolean;
  hideBottomNav: boolean;
  lobbyBgDataUrl: string;
  storyImage: StoryImageConfig;
  memory: MemoryManagerConfig;
  portraitBank: PortraitBankConfig;
  showbizPhone?: ShowbizPhoneState;
  player: PlayerInfo;
  world: WorldInfo;
  config: AppConfig;
  tawaPreset: TawaPreset;
  context: ContextConfig;
  turns: Turn[];
  slots: SaveSlot[];
  companions: CompanionProfile[];
  companionStories: Record<string, Turn[]>;
  companionMemories: Record<string, MemoryManagerConfig>;
  companionPortraits: Record<string, PortraitBankConfig>;
  companionContexts: Record<string, ContextConfig>;
  companionPhones?: Record<string, ShowbizPhoneState>;
  activeCompanionId: string;
  activeStoryCompanionId?: string | null;
  activeSlotId?: string | null;
  /** Lịch sử các gói Hành trình Anime đã dựng để chọn lại / chơi lại 1 chạm */
  animeJourneyHistory?: AnimeJourneyPack[];
  /** Biên Niên Sử Dài Hạn (Rolling Chronicle) tự động cập nhật mỗi 10 lượt */
  chronicleLog?: string[];
  /** Biến số SillyTavern / TavernHelper đang hoạt động cho Character Card hiện tại */
  cardVars?: Record<string, unknown>;
  checkpoint: Checkpoint | null;
}

export interface PendingImage {
  id?: string;
  dataUrl: string;
  name: string;
  originalBytes?: number;
  compressedBytes?: number;
  width?: number;
  height?: number;
}

export interface BannerMessage {
  text: string;
  type: 'info' | 'err';
}

export type KairoStudioTrackId =
  | 'manga'
  | 'anime'
  | 'gamedev'
  | 'multi_entertainment';

export type KairoStudioScaleId =
  | 'solo_room'
  | 'small_office'
  | 'indie_funded';

export interface KairoStudioProfile {
  studioName: string;
  trackId: KairoStudioTrackId;
  trackLabel: string;
  headquarters: string;
  scaleId: KairoStudioScaleId;
  scaleLabel: string;
  startingFundsUsd: number;
  startingStaffCount: number;
}

export interface KairoStudioProjectStats {
  artGraphics: number;
  storyScript: number;
  soundRhythm: number;
  creativity: number;
}

export interface KairoStudioActiveProject {
  title: string;
  medium: string;
  genre: string;
  theme: string;
  compatibility: 'Độc đáo' | 'Tuyệt vời' | 'Bình thường' | 'Lệch pha';
  phase:
    | 'Lên Ý Tưởng'
    | 'Sản Xuất & Chạy Deadline'
    | 'Kiểm Thử & Hoàn Thiện'
    | 'Phát Hành & Chấm Điểm'
    | 'Khai Thác Bản Quyền';
  progressPct: number;
  stats: KairoStudioProjectStats;
  platformOrPublisher?: string;
  note?: string;
}

export interface KairoStudioEquipmentUpgrade {
  name: string;
  category: string;
  tier: string;
  bonus: string;
  status?: string;
}

export interface KairoStudioIdeaItem {
  name: string;
  kind: 'Thể loại' | 'Chủ đề' | 'Tư liệu nghiên cứu';
  source?: string;
  level?: number;
}

export interface KairoStudioStaffMember {
  name: string;
  role: string;
  kind:
    | 'Nhân sự nội bộ'
    | 'Biên tập viên / NXB'
    | 'Đối tác / Seiyuu'
    | 'Đối thủ / Đồng nghiệp';
  skillSummary: string;
  monthlySalaryUsd: number;
  staminaPct: number;
  inspirationStatus: string;
  affinity?: number;
  note?: string;
}

export interface KairoStudioReleasedWork {
  title: string;
  medium: string;
  genreTheme: string;
  releaseTime: string;
  criticScores?: number[];
  totalScore: number;
  hallOfFame: boolean;
  salesOrViews: string;
  revenueUsd: number;
  awards?: string;
  adaptations?: string;
  criticHighlight?: string;
}

export interface KairoStudioMarketRankItem {
  rank: number;
  studioOrWork: string;
  regionOrCategory: string;
  metric: string;
  isPlayer?: boolean;
}

export interface MvuKairoStudioMeta {
  studioName: string;
  studioLevel: number;
  hqScaleLabel: string;
  headquarters: string;
  trackId: KairoStudioTrackId;
  trackLabel: string;
  timeYear: number;
  timeMonth: number;
  timeWeek: number;
  timeLabel: string;
  fundsUsd: number;
  monthlyNetUsd: number;
  monthlyIncomeUsd: number;
  monthlyExpenseUsd: number;
  fame: number;
  fans: number;
  researchPoints: number;
  currentTrend: string;
  activeProject: KairoStudioActiveProject | null;
  equipment: KairoStudioEquipmentUpgrade[];
  unlockedIdeas: KairoStudioIdeaItem[];
  staffAndPartners: KairoStudioStaffMember[];
  releasedWorks: KairoStudioReleasedWork[];
  marketRankings: KairoStudioMarketRankItem[];
  awardsWon: string[];
  currentGoal: string;
  summaryEquipmentIdeas?: string;
}

