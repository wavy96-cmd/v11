import type {
  ArkState,
  CharacterStartingStats,
  ShowbizFameTierId,
  ShowbizLyricBarPresetId,
  ShowbizMusicChartBoard,
  ShowbizMusicChartEntry,
  ShowbizMusicRelease,
  ShowbizMusicReleaseType,
  ShowbizPhoneState,
  ShowbizRegionId,
  ShowbizReleaseTrackItem,
  ShowbizSpotifyChartEntry,
  ShowbizSpotifyChartId,
  ShowbizYoutubeChannelEntry,
  ShowbizYoutubeCreatorType,
} from '../types/ark';
import { formatCompactCountDot, formatNumberDot } from './currencyFormat';

// ============================================================================
// 1. REGION / MARKET ENVIRONMENT CONFIGURATION & AUTO-DETECTION
// ============================================================================

export interface ShowbizRegionMeta {
  id: ShowbizRegionId;
  label: string;
  shortLabel: string;
  description: string;
  regionalChartTitle: string;
  spotifyRegionalLabel: string;
  mediaOutlets: string[];
  hubs: string[];
  youtubeTop100CutoffSubs: number;
  spotifyGlobal100CutoffDaily: number;
  spotifyRegional100CutoffDaily: number;
  spotifyViral50CutoffDaily: number;
  spotifyGenre100CutoffDaily: number;
}

export const SHOWBIZ_REGION_OPTIONS: ReadonlyArray<ShowbizRegionMeta> = [
  {
    id: 'us_west_global',
    label: 'Bờ Tây Mỹ · LA / Hollywood (US-Global)',
    shortLabel: 'US West · Global',
    description:
      'Thị trường Los Angeles, California, Hollywood, West Coast Hip-Hop/Pop/R&B & hệ sinh thái creator/streamer toàn cầu.',
    regionalChartTitle: 'US West & Apple Music Top 100',
    spotifyRegionalLabel: 'Top 100 USA',
    mediaOutlets: [
      'Variety',
      'Rolling Stone',
      'Billboard',
      'Complex',
      'Pitchfork',
      'The Hollywood Reporter',
      'TMZ',
    ],
    hubs: ['Los Angeles', 'Hollywood', 'Beverly Hills', 'Santa Monica', 'Inglewood', 'Malibu'],
    youtubeTop100CutoffSubs: 3_200_000,
    spotifyGlobal100CutoffDaily: 1_450_000,
    spotifyRegional100CutoffDaily: 420_000,
    spotifyViral50CutoffDaily: 165_000,
    spotifyGenre100CutoffDaily: 310_000,
  },
  {
    id: 'us_east_global',
    label: 'Bờ Đông Mỹ · NYC / Global',
    shortLabel: 'US East · Global',
    description:
      'Thị trường New York, Brooklyn, Manhattan, East Coast Hip-Hop/Pop, truyền thông giải trí Mỹ & quốc tế.',
    regionalChartTitle: 'US East & Radio Top 100',
    spotifyRegionalLabel: 'Top 100 USA',
    mediaOutlets: [
      'Billboard',
      'Rolling Stone',
      'Complex',
      'Pitchfork',
      'Vulture',
      'Page Six',
      'GQ',
    ],
    hubs: ['New York', 'Manhattan', 'Brooklyn', 'SoHo', 'Times Square'],
    youtubeTop100CutoffSubs: 3_200_000,
    spotifyGlobal100CutoffDaily: 1_450_000,
    spotifyRegional100CutoffDaily: 420_000,
    spotifyViral50CutoffDaily: 165_000,
    spotifyGenre100CutoffDaily: 310_000,
  },
  {
    id: 'global_international',
    label: 'Thị trường Quốc tế / Global',
    shortLabel: 'Global',
    description:
      'Bảng xếp hạng quốc tế tổng hợp đa khu vực (US/UK/EU/Latin/Global), nghệ sĩ, nhãn đĩa & streamer hàng đầu thế giới.',
    regionalChartTitle: 'Global Streaming Top 100',
    spotifyRegionalLabel: 'Top 100 International',
    mediaOutlets: [
      'Billboard',
      'Rolling Stone',
      'NME',
      'Variety',
      'Pitchfork',
      'Complex',
    ],
    hubs: ['Los Angeles', 'London', 'New York', 'Paris', 'Tokyo'],
    youtubeTop100CutoffSubs: 3_400_000,
    spotifyGlobal100CutoffDaily: 1_450_000,
    spotifyRegional100CutoffDaily: 680_000,
    spotifyViral50CutoffDaily: 180_000,
    spotifyGenre100CutoffDaily: 360_000,
  },
  {
    id: 'kpop_korea',
    label: 'Hàn Quốc · Seoul / K-Pop',
    shortLabel: 'Hàn Quốc · K-Pop',
    description:
      'Hệ sinh thái Seoul, Gangnam, các ông lớn giải trí (HYBE, SM, YG, JYP), Melon Top 100 & creator/streamer Hàn Quốc.',
    regionalChartTitle: 'Melon Top 100',
    spotifyRegionalLabel: 'Top 100 South Korea',
    mediaOutlets: [
      'Dispatch',
      'Soompi',
      'Billboard Korea',
      'Star News',
      'OSEN',
      'Naver Entertain',
    ],
    hubs: ['Seoul', 'Gangnam', 'Hongdae', 'Seongsu', 'Busan'],
    youtubeTop100CutoffSubs: 1_850_000,
    spotifyGlobal100CutoffDaily: 1_450_000,
    spotifyRegional100CutoffDaily: 115_000,
    spotifyViral50CutoffDaily: 65_000,
    spotifyGenre100CutoffDaily: 140_000,
  },
  {
    id: 'vpop_vietnam',
    label: 'Việt Nam · TP.HCM / Hà Nội (V-Pop)',
    shortLabel: 'Việt Nam · V-Pop',
    description:
      'Showbiz Việt Nam, TP.HCM, Hà Nội, V-Pop, Rap Việt, streamer & nhà sáng tạo nội dung lớn tại Việt Nam.',
    regionalChartTitle: 'V-Pop & Streaming Top 100',
    spotifyRegionalLabel: 'Top 100 Vietnam',
    mediaOutlets: [
      'Billboard Vietnam',
      'Kenh14',
      'VTV Giải Trí',
      'L’Officiel Vietnam',
      'Elle Vietnam',
      'Znews Giải Trí',
    ],
    hubs: ['TP.HCM', 'Quận 1', 'Thảo Điền', 'Hà Nội', 'Đà Nẵng'],
    youtubeTop100CutoffSubs: 1_150_000,
    spotifyGlobal100CutoffDaily: 1_450_000,
    spotifyRegional100CutoffDaily: 82_000,
    spotifyViral50CutoffDaily: 38_000,
    spotifyGenre100CutoffDaily: 68_000,
  },
  {
    id: 'uk_europe',
    label: 'Anh & Châu Âu · London / Paris',
    shortLabel: 'UK · Europe',
    description:
      'Thị trường London, Manchester, Paris, UK Drill/Grime/Pop, Sidemen/Beta Squad & hệ sinh thái nghệ sĩ châu Âu.',
    regionalChartTitle: 'UK Official Singles Top 100',
    spotifyRegionalLabel: 'Top 100 UK',
    mediaOutlets: [
      'NME',
      'BBC Radio 1',
      'The Guardian Music',
      'Dazed',
      'i-D',
      'GRM Daily',
    ],
    hubs: ['London', 'Manchester', 'Paris', 'Berlin', 'Milan'],
    youtubeTop100CutoffSubs: 2_300_000,
    spotifyGlobal100CutoffDaily: 1_450_000,
    spotifyRegional100CutoffDaily: 195_000,
    spotifyViral50CutoffDaily: 92_000,
    spotifyGenre100CutoffDaily: 180_000,
  },
  {
    id: 'jpop_japan',
    label: 'Nhật Bản · Tokyo / J-Pop',
    shortLabel: 'Nhật Bản · J-Pop',
    description:
      'Thị trường Tokyo, Shibuya, Billboard Japan Hot 100, nghệ sĩ J-Pop/Rock/Anime & VTuber/YouTuber lớn tại Nhật.',
    regionalChartTitle: 'Billboard Japan Hot 100',
    spotifyRegionalLabel: 'Top 100 Japan',
    mediaOutlets: [
      'Billboard Japan',
      'Oricon News',
      'Natalie Music',
      'Rockin’On',
      'Modelpress',
    ],
    hubs: ['Tokyo', 'Shibuya', 'Shinjuku', 'Osaka', 'Roppongi'],
    youtubeTop100CutoffSubs: 1_650_000,
    spotifyGlobal100CutoffDaily: 1_450_000,
    spotifyRegional100CutoffDaily: 165_000,
    spotifyViral50CutoffDaily: 75_000,
    spotifyGenre100CutoffDaily: 145_000,
  },
];

export function getShowbizRegionMeta(region?: ShowbizRegionId): ShowbizRegionMeta {
  return (
    SHOWBIZ_REGION_OPTIONS.find((item) => item.id === region) ||
    SHOWBIZ_REGION_OPTIONS[0]
  );
}

export function isValidShowbizRegion(val: unknown): val is ShowbizRegionId {
  return (
    typeof val === 'string' &&
    SHOWBIZ_REGION_OPTIONS.some((item) => item.id === val)
  );
}

/**
 * Xác định chính xác khu vực/môi trường đang hoạt động của nhân vật & thế giới:
 * Ưu tiên: phone.activeRegion -> player.region -> world.region -> tự phân tích từ bối cảnh/mô tả.
 */
export function resolveShowbizRegion(
  state: ArkState,
  phone?: Partial<ShowbizPhoneState> | null,
): ShowbizRegionId {
  const explicit =
    phone?.activeRegion ||
    state.showbizPhone?.activeRegion ||
    state.player?.region ||
    state.world?.region;
  if (isValidShowbizRegion(explicit)) return explicit;

  const corpus = [
    state.world?.name,
    state.world?.setting,
    state.world?.rules,
    state.world?.openingScenario,
    state.player?.role,
    state.player?.description,
    state.player?.personalRules,
    state.player?.assets?.realEstate?.map((r) => `${r.name} ${r.location}`).join(' '),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (
    /(bờ\s*tây|west\s*coast|los\s*angeles|\bla\b|hollywood|california|beverly\s*hills|compton|santa\s*monica|malibu|calabasas|inglewood|sunset\s*blvd|bay\s*area|san\s*francisco)/i.test(
      corpus,
    )
  ) {
    return 'us_west_global';
  }
  if (
    /(bờ\s*đông|east\s*coast|new\s*york|\bnyc\b|brooklyn|manhattan|bronx|queens|atlanta|miami|chicago)/i.test(
      corpus,
    )
  ) {
    return 'us_east_global';
  }
  if (
    /(seoul|gangnam|k-?pop|hàn\s*quốc|korea|hybe|sm\s*ent|yg\s*ent|jyp|busan|hongdae|melon)/i.test(
      corpus,
    )
  ) {
    return 'kpop_korea';
  }
  if (
    /(london|manchester|united\s*kingdom|\buk\b|anh\s*quốc|paris|châu\s*âu|europe|berlin|milan)/i.test(
      corpus,
    )
  ) {
    return 'uk_europe';
  }
  if (
    /(tokyo|shibuya|osaka|j-?pop|nhật\s*bản|japan|oricon|akihabara|shinjuku)/i.test(
      corpus,
    )
  ) {
    return 'jpop_japan';
  }
  if (
    /(tp\.?\s*hcm|sài\s*gòn|hà\s*nội|việt\s*nam|v-?pop|v-?biz|rap\s*việt|quận\s*1|thảo\s*điền|đà\s*nẵng)/i.test(
      corpus,
    )
  ) {
    return 'vpop_vietnam';
  }
  if (
    /(global|quốc\s*tế|us[\s/-]*uk|tiếng\s*anh|english|billboard|grammy|coachella|america|mỹ)/i.test(
      corpus,
    )
  ) {
    return 'us_west_global';
  }
  return 'global_international';
}

// ============================================================================
// 2. STARTING STATS PRESETS (FAME / FOLLOW / SUB / MONTHLY LISTENERS)
// ============================================================================

export interface StartingFamePresetOption {
  id: ShowbizFameTierId;
  label: string;
  desc: string;
  instaFollowers: number;
  youtubeSubscribers: number;
  spotifyMonthlyListeners: number;
}

export const STARTING_FAME_PRESETS: ReadonlyArray<StartingFamePresetOption> = [
  {
    id: 'auto',
    label: 'Tự động theo hồ sơ & truyện',
    desc: 'Tự tính từ vai trò, tài sản và diễn biến thực tế.',
    instaFollowers: 0,
    youtubeSubscribers: 0,
    spotifyMonthlyListeners: 0,
  },
  {
    id: 'unknown',
    label: 'Vô danh / Mới lập kênh',
    desc: 'Khởi đầu tay trắng, đi lên từ những lượt nghe đầu tiên.',
    instaFollowers: 1_800,
    youtubeSubscribers: 1_200,
    spotifyMonthlyListeners: 3_400,
  },
  {
    id: 'rookie',
    label: 'Underground / Tân binh Indie',
    desc: 'Có cộng đồng nhỏ nghe nhạc, vẫn ngoài Top 100 rất xa.',
    instaFollowers: 24_500,
    youtubeSubscribers: 18_400,
    spotifyMonthlyListeners: 42_600,
  },
  {
    id: 'rising',
    label: 'Đang lên / Có bản hit nhỏ',
    desc: 'Bắt đầu được chú ý trong giới, từng lọt playlist ngách.',
    instaFollowers: 185_000,
    youtubeSubscribers: 142_000,
    spotifyMonthlyListeners: 380_000,
  },
  {
    id: 'established',
    label: 'Nghệ sĩ có tên tuổi',
    desc: 'Fan cứng ổn định, bắt đầu tiệm cận nhóm bảng khu vực.',
    instaFollowers: 950_000,
    youtubeSubscribers: 780_000,
    spotifyMonthlyListeners: 1_850_000,
  },
  {
    id: 'star',
    label: 'Ngôi sao hạng A',
    desc: 'Độ phủ rộng, đủ lực cạnh tranh vào các BXH Top 100.',
    instaFollowers: 6_400_000,
    youtubeSubscribers: 4_800_000,
    spotifyMonthlyListeners: 12_500_000,
  },
  {
    id: 'superstar',
    label: 'Siêu sao toàn cầu',
    desc: 'Sức ảnh hưởng tầm thế giới, cạnh tranh trực tiếp Top đầu.',
    instaFollowers: 42_000_000,
    youtubeSubscribers: 28_500_000,
    spotifyMonthlyListeners: 54_000_000,
  },
];

export function getStartingFamePreset(
  tier?: ShowbizFameTierId,
): StartingFamePresetOption {
  return (
    STARTING_FAME_PRESETS.find((p) => p.id === tier) || STARTING_FAME_PRESETS[0]
  );
}

export function normalizeStartingStats(
  raw?: Partial<CharacterStartingStats> | null,
): CharacterStartingStats | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const validTier = STARTING_FAME_PRESETS.some((p) => p.id === raw.fameTier)
    ? raw.fameTier
    : undefined;
  const insta =
    typeof raw.instaFollowers === 'number' && Number.isFinite(raw.instaFollowers) && raw.instaFollowers > 0
      ? Math.round(raw.instaFollowers)
      : undefined;
  const yt =
    typeof raw.youtubeSubscribers === 'number' &&
    Number.isFinite(raw.youtubeSubscribers) &&
    raw.youtubeSubscribers > 0
      ? Math.round(raw.youtubeSubscribers)
      : undefined;
  const sp =
    typeof raw.spotifyMonthlyListeners === 'number' &&
    Number.isFinite(raw.spotifyMonthlyListeners) &&
    raw.spotifyMonthlyListeners > 0
      ? Math.round(raw.spotifyMonthlyListeners)
      : undefined;

  const startingTrackTitle =
    typeof raw.startingTrackTitle === 'string' && raw.startingTrackTitle.trim()
      ? raw.startingTrackTitle.trim().slice(0, 120)
      : undefined;

  if (!validTier && !insta && !yt && !sp && !startingTrackTitle) return undefined;
  return {
    ...(validTier ? { fameTier: validTier } : {}),
    ...(insta ? { instaFollowers: insta } : {}),
    ...(yt ? { youtubeSubscribers: yt } : {}),
    ...(sp ? { spotifyMonthlyListeners: sp } : {}),
    ...(startingTrackTitle ? { startingTrackTitle } : {}),
  };
}

// ============================================================================
// 3. FULL 1–100 YOUTUBE CREATOR ECOSYSTEM BY REGION (ARTISTS + STREAMERS + VLOGGERS + LABELS)
// ============================================================================

interface RawYoutubeCreatorSeed {
  name: string;
  handle: string;
  category: string;
  creatorType: ShowbizYoutubeCreatorType;
  subscribers: number;
  instaFollowers: number;
  verified?: boolean;
}

const US_GLOBAL_YOUTUBE_SEEDS: ReadonlyArray<RawYoutubeCreatorSeed> = [
  { name: 'MrBeast', handle: '@MrBeast', category: 'Giải trí · Mega Challenge', creatorType: 'entertainment', subscribers: 376_000_000, instaFollowers: 67_000_000, verified: true },
  { name: 'T-Series', handle: '@tseries', category: 'Hãng đĩa · Global Music', creatorType: 'label', subscribers: 291_000_000, instaFollowers: 6_800_000, verified: true },
  { name: 'Cocomelon - Nursery Rhymes', handle: '@CoComelon', category: 'Giải trí · Global Media', creatorType: 'entertainment', subscribers: 192_000_000, instaFollowers: 920_000, verified: true },
  { name: 'Stokes Twins', handle: '@stokestwins', category: 'Vlogger · Thử thách LA', creatorType: 'vlogger', subscribers: 121_000_000, instaFollowers: 11_400_000, verified: true },
  { name: 'PewDiePie', handle: '@PewDiePie', category: 'Creator · Gaming & Vlog', creatorType: 'vlogger', subscribers: 110_500_000, instaFollowers: 21_200_000, verified: true },
  { name: 'BLACKPINK', handle: '@BLACKPINK', category: 'Nhóm nhạc toàn cầu', creatorType: 'artist', subscribers: 96_200_000, instaFollowers: 57_800_000, verified: true },
  { name: 'BANGTANTV', handle: '@BTS', category: 'Nhóm nhạc toàn cầu', creatorType: 'artist', subscribers: 80_100_000, instaFollowers: 75_500_000, verified: true },
  { name: 'HYBE LABELS', handle: '@HYBELABELS', category: 'Hãng đĩa · Global', creatorType: 'label', subscribers: 77_200_000, instaFollowers: 9_800_000, verified: true },
  { name: 'Justin Bieber', handle: '@justinbieber', category: 'Pop · LA Superstar', creatorType: 'artist', subscribers: 75_100_000, instaFollowers: 294_000_000, verified: true },
  { name: 'Mark Rober', handle: '@MarkRober', category: 'Khoa học · Giải trí Mỹ', creatorType: 'vlogger', subscribers: 66_400_000, instaFollowers: 3_600_000, verified: true },
  { name: 'EminemMusic', handle: '@eminem', category: 'Hip-Hop · Rap Legend', creatorType: 'artist', subscribers: 64_500_000, instaFollowers: 44_800_000, verified: true },
  { name: 'Taylor Swift', handle: '@TaylorSwift', category: 'Pop · Global Icon', creatorType: 'artist', subscribers: 61_200_000, instaFollowers: 283_000_000, verified: true },
  { name: 'Dude Perfect', handle: '@dudeperfect', category: 'Giải trí · Thể thao US', creatorType: 'entertainment', subscribers: 60_900_000, instaFollowers: 13_400_000, verified: true },
  { name: 'Marshmello', handle: '@marshmello', category: 'EDM · Producer LA', creatorType: 'artist', subscribers: 57_800_000, instaFollowers: 29_700_000, verified: true },
  { name: 'Ed Sheeran', handle: '@EdSheeran', category: 'Pop · Singer-Songwriter', creatorType: 'artist', subscribers: 56_100_000, instaFollowers: 48_300_000, verified: true },
  { name: 'Ariana Grande', handle: '@ArianaGrande', category: 'Pop / R&B · LA', creatorType: 'artist', subscribers: 55_600_000, instaFollowers: 376_000_000, verified: true },
  { name: 'Billie Eilish', handle: '@BillieEilish', category: 'Alt-Pop · Los Angeles', creatorType: 'artist', subscribers: 55_100_000, instaFollowers: 121_000_000, verified: true },
  { name: 'MrBeast Gaming', handle: '@MrBeastGaming', category: 'Gaming · Streamer Hub', creatorType: 'streamer', subscribers: 47_500_000, instaFollowers: 8_200_000, verified: true },
  { name: 'Bad Bunny', handle: '@BadBunnyPR', category: 'Latin Trap · Global', creatorType: 'artist', subscribers: 46_800_000, instaFollowers: 46_900_000, verified: true },
  { name: 'Alan Walker', handle: '@Alanwalkermusic', category: 'EDM · Producer Global', creatorType: 'artist', subscribers: 46_400_000, instaFollowers: 10_200_000, verified: true },
  { name: 'Katy Perry', handle: '@KatyPerry', category: 'Pop · California', creatorType: 'artist', subscribers: 45_800_000, instaFollowers: 205_000_000, verified: true },
  { name: 'Rihanna', handle: '@rihanna', category: 'Pop / R&B · Icon', creatorType: 'artist', subscribers: 44_300_000, instaFollowers: 151_000_000, verified: true },
  { name: 'Bruno Mars', handle: '@brunomars', category: 'Pop / Funk · LA', creatorType: 'artist', subscribers: 41_900_000, instaFollowers: 38_500_000, verified: true },
  { name: 'IShowSpeed', handle: '@IShowSpeed', category: 'Streamer · IRL Toàn cầu', creatorType: 'streamer', subscribers: 38_400_000, instaFollowers: 31_200_000, verified: true },
  { name: 'The Weeknd', handle: '@TheWeeknd', category: 'R&B / Synth-Pop · LA', creatorType: 'artist', subscribers: 37_600_000, instaFollowers: 76_400_000, verified: true },
  { name: 'Markiplier', handle: '@markiplier', category: 'Gaming · LA Creator', creatorType: 'streamer', subscribers: 37_300_000, instaFollowers: 11_800_000, verified: true },
  { name: 'XXXTENTACION', handle: '@xxxtentacion', category: 'Hip-Hop · Legacy', creatorType: 'artist', subscribers: 36_800_000, instaFollowers: 21_500_000, verified: true },
  { name: 'Selena Gomez', handle: '@selenagomez', category: 'Pop · Hollywood', creatorType: 'artist', subscribers: 35_400_000, instaFollowers: 423_000_000, verified: true },
  { name: 'Drake', handle: '@DrakeOfficial', category: 'Hip-Hop / R&B · OVO', creatorType: 'artist', subscribers: 31_200_000, instaFollowers: 145_000_000, verified: true },
  { name: 'Jacksepticeye', handle: '@jacksepticeye', category: 'Gaming · Creator', creatorType: 'streamer', subscribers: 30_900_000, instaFollowers: 7_900_000, verified: true },
  { name: 'Maroon 5', handle: '@Maroon5', category: 'Pop Rock · Los Angeles', creatorType: 'artist', subscribers: 30_400_000, instaFollowers: 11_300_000, verified: true },
  { name: 'Coldplay', handle: '@coldplay', category: 'Alt-Rock · Stadium', creatorType: 'artist', subscribers: 29_200_000, instaFollowers: 28_500_000, verified: true },
  { name: 'Beyoncé', handle: '@beyonce', category: 'Pop / R&B · Parkwood', creatorType: 'artist', subscribers: 28_100_000, instaFollowers: 316_000_000, verified: true },
  { name: 'Post Malone', handle: '@postmalone', category: 'Hip-Hop / Pop · US', creatorType: 'artist', subscribers: 27_600_000, instaFollowers: 27_400_000, verified: true },
  { name: 'Nicki Minaj', handle: '@nickiminaj', category: 'Hip-Hop · Young Money', creatorType: 'artist', subscribers: 27_200_000, instaFollowers: 227_000_000, verified: true },
  { name: 'Lady Gaga', handle: '@LadyGaga', category: 'Pop · Hollywood', creatorType: 'artist', subscribers: 25_900_000, instaFollowers: 58_200_000, verified: true },
  { name: 'Dua Lipa', handle: '@dualipa', category: 'Pop · Global', creatorType: 'artist', subscribers: 24_800_000, instaFollowers: 87_400_000, verified: true },
  { name: 'KSI', handle: '@ksi', category: 'Creator · Boxing & Music', creatorType: 'entertainment', subscribers: 24_600_000, instaFollowers: 13_200_000, verified: true },
  { name: 'Logan Paul', handle: '@loganpaulvlogs', category: 'Vlogger · Podcast · LA', creatorType: 'vlogger', subscribers: 23_600_000, instaFollowers: 27_100_000, verified: true },
  { name: 'Dream', handle: '@dream', category: 'Gaming · Creator', creatorType: 'streamer', subscribers: 32_500_000, instaFollowers: 5_200_000, verified: true },
  { name: 'Sidemen', handle: '@Sidemen', category: 'Giải trí · Creator Group', creatorType: 'entertainment', subscribers: 22_300_000, instaFollowers: 6_800_000, verified: true },
  { name: 'Lyrical Lemonade', handle: '@LyricalLemonade', category: 'Hãng đĩa · Hip-Hop MV Hub', creatorType: 'label', subscribers: 21_800_000, instaFollowers: 4_100_000, verified: true },
  { name: 'Cardi B', handle: '@cardib', category: 'Hip-Hop · Atlantic', creatorType: 'artist', subscribers: 21_400_000, instaFollowers: 164_000_000, verified: true },
  { name: 'Travis Scott', handle: '@TravisScottXX', category: 'Hip-Hop · Cactus Jack', creatorType: 'artist', subscribers: 20_900_000, instaFollowers: 58_200_000, verified: true },
  { name: 'Ryan Trahan', handle: '@ryan', category: 'Vlogger · Storytelling US', creatorType: 'vlogger', subscribers: 20_100_000, instaFollowers: 4_600_000, verified: true },
  { name: 'PowerfulJRE', handle: '@joerogan', category: 'Podcast · Văn hóa US', creatorType: 'podcast', subscribers: 19_800_000, instaFollowers: 19_400_000, verified: true },
  { name: 'Kendrick Lamar', handle: '@kendricklamar', category: 'West Coast Hip-Hop · pgLang', creatorType: 'artist', subscribers: 19_600_000, instaFollowers: 18_700_000, verified: true },
  { name: 'Miley Cyrus', handle: '@MileyCyrus', category: 'Pop · Malibu / LA', creatorType: 'artist', subscribers: 19_300_000, instaFollowers: 213_000_000, verified: true },
  { name: 'Good Mythical Morning', handle: '@GoodMythicalMorning', category: 'Talkshow · Burbank LA', creatorType: 'entertainment', subscribers: 19_100_000, instaFollowers: 2_800_000, verified: true },
  { name: 'Airrack', handle: '@Airrack', category: 'Vlogger · LA Stunts', creatorType: 'vlogger', subscribers: 18_700_000, instaFollowers: 3_100_000, verified: true },
  { name: 'David Dobrik', handle: '@DavidDobrik', category: 'Vlogger · Los Angeles', creatorType: 'vlogger', subscribers: 17_900_000, instaFollowers: 10_400_000, verified: true },
  { name: 'Olivia Rodrigo', handle: '@OliviaRodrigo', category: 'Pop Rock · Los Angeles', creatorType: 'artist', subscribers: 16_900_000, instaFollowers: 38_600_000, verified: true },
  { name: 'Kai Cenat Live', handle: '@KaiCenatLive', category: 'Streamer · Top Twitch/YT', creatorType: 'streamer', subscribers: 15_400_000, instaFollowers: 14_200_000, verified: true },
  { name: 'Doja Cat', handle: '@dojacat', category: 'Pop / Rap · Los Angeles', creatorType: 'artist', subscribers: 14_800_000, instaFollowers: 24_100_000, verified: true },
  { name: 'Snoop Dogg', handle: '@snoopdogg', category: 'West Coast Rap · Death Row', creatorType: 'artist', subscribers: 14_200_000, instaFollowers: 88_600_000, verified: true },
  { name: 'Jubilee', handle: '@jubilee', category: 'Giải trí · Social Debate LA', creatorType: 'entertainment', subscribers: 13_900_000, instaFollowers: 2_300_000, verified: true },
  { name: 'VEVO', handle: '@vevo', category: 'Hãng phân phối MV Global', creatorType: 'label', subscribers: 13_500_000, instaFollowers: 3_900_000, verified: true },
  { name: 'Chris Brown', handle: '@ChrisBrownTV', category: 'R&B · Los Angeles', creatorType: 'artist', subscribers: 27_900_000, instaFollowers: 144_000_000, verified: true },
  { name: 'Kanye West', handle: '@kanyewest', category: 'Hip-Hop · Producer', creatorType: 'artist', subscribers: 12_900_000, instaFollowers: 20_400_000, verified: true },
  { name: 'Emma Chamberlain', handle: '@emmachamberlain', category: 'Vlogger · Lifestyle LA', creatorType: 'vlogger', subscribers: 12_100_000, instaFollowers: 15_200_000, verified: true },
  { name: 'Sabrina Carpenter', handle: '@sabrinacarpenter', category: 'Pop · LA Rising Icon', creatorType: 'artist', subscribers: 11_900_000, instaFollowers: 44_200_000, verified: true },
  { name: 'Genius', handle: '@Genius', category: 'Âm nhạc · Lyric Breakdown', creatorType: 'podcast', subscribers: 11_600_000, instaFollowers: 7_400_000, verified: true },
  { name: 'Tyler, The Creator', handle: '@tylerthecreator', category: 'West Coast Alt-Hip-Hop · LA', creatorType: 'artist', subscribers: 11_200_000, instaFollowers: 16_800_000, verified: true },
  { name: 'SZA', handle: '@sza', category: 'R&B · TDE / LA', creatorType: 'artist', subscribers: 10_900_000, instaFollowers: 22_400_000, verified: true },
  { name: 'First We Feast', handle: '@FirstWeFeast', category: 'Talkshow · Hot Ones', creatorType: 'entertainment', subscribers: 14_500_000, instaFollowers: 3_100_000, verified: true },
  { name: 'Future', handle: '@FutureVEVO', category: 'Hip-Hop · Trap US', creatorType: 'artist', subscribers: 10_600_000, instaFollowers: 26_100_000, verified: true },
  { name: '21 Savage', handle: '@21savage', category: 'Hip-Hop · Slaughter Gang', creatorType: 'artist', subscribers: 10_200_000, instaFollowers: 18_300_000, verified: true },
  { name: 'Beta Squad', handle: '@BetaSquad', category: 'Giải trí · Creator Group', creatorType: 'entertainment', subscribers: 10_100_000, instaFollowers: 2_900_000, verified: true },
  { name: 'Lana Del Rey', handle: '@LanaDelRey', category: 'Alt-Pop · California', creatorType: 'artist', subscribers: 17_400_000, instaFollowers: 19_200_000, verified: true },
  { name: 'CaseOh', handle: '@caseoh_', category: 'Streamer · Variety Gaming', creatorType: 'streamer', subscribers: 9_400_000, instaFollowers: 5_200_000, verified: true },
  { name: 'AMP', handle: '@AMPEXCLUSIVE', category: 'Giải trí · Streamer Crew', creatorType: 'entertainment', subscribers: 9_100_000, instaFollowers: 4_800_000, verified: true },
  { name: 'NPR Music', handle: '@nprmusic', category: 'Live Session · Tiny Desk', creatorType: 'label', subscribers: 10_800_000, instaFollowers: 2_700_000, verified: true },
  { name: 'COLORS', handle: '@COLORSxSTUDIOS', category: 'Studio Session · Global', creatorType: 'label', subscribers: 8_200_000, instaFollowers: 3_600_000, verified: true },
  { name: 'Lil Baby', handle: '@LilBaby4PF', category: 'Hip-Hop · Quality Control', creatorType: 'artist', subscribers: 8_100_000, instaFollowers: 25_600_000, verified: true },
  { name: 'Playboi Carti', handle: '@playboicarti', category: 'Hip-Hop · Opium', creatorType: 'artist', subscribers: 7_900_000, instaFollowers: 13_400_000, verified: true },
  { name: 'Jynxzi', handle: '@Jynxzi', category: 'Streamer · Gaming US', creatorType: 'streamer', subscribers: 7_600_000, instaFollowers: 4_100_000, verified: true },
  { name: 'Pokimane', handle: '@pokimane', category: 'Streamer · Los Angeles', creatorType: 'streamer', subscribers: 7_100_000, instaFollowers: 6_100_000, verified: true },
  { name: 'Ludwig', handle: '@ludwig', category: 'Streamer · Mogul Moves LA', creatorType: 'streamer', subscribers: 6_800_000, instaFollowers: 2_900_000, verified: true },
  { name: 'Complex', handle: '@Complex', category: 'Văn hóa · Hip-Hop & Sneakers', creatorType: 'podcast', subscribers: 6_600_000, instaFollowers: 11_800_000, verified: true },
  { name: 'Metro Boomin', handle: '@MetroBoomin', category: 'Producer · Boominati', creatorType: 'artist', subscribers: 6_500_000, instaFollowers: 8_900_000, verified: true },
  { name: 'A$AP Rocky', handle: '@ASAPROCKYUPTOWN', category: 'Hip-Hop · AWGE', creatorType: 'artist', subscribers: 6_300_000, instaFollowers: 20_100_000, verified: true },
  { name: 'Charli XCX', handle: '@charlixcx', category: 'Hyperpop · Club Global', creatorType: 'artist', subscribers: 6_100_000, instaFollowers: 8_400_000, verified: true },
  { name: 'Adin Live', handle: '@AdinLive', category: 'Streamer · IRL & Rap Collabs', creatorType: 'streamer', subscribers: 5_900_000, instaFollowers: 7_600_000, verified: true },
  { name: 'Rolling Loud', handle: '@RollingLoud', category: 'Lễ hội · Hip-Hop Live LA', creatorType: 'label', subscribers: 5_800_000, instaFollowers: 4_500_000, verified: true },
  { name: 'Penguinz0', handle: '@penguinz0', category: 'Streamer · Commentary US', creatorType: 'streamer', subscribers: 16_500_000, instaFollowers: 3_400_000, verified: true },
  { name: 'No Jumper', handle: '@NoJumper', category: 'Podcast · West Coast Rap LA', creatorType: 'podcast', subscribers: 5_200_000, instaFollowers: 3_800_000, verified: true },
  { name: 'Valkyrae', handle: '@Valkyrae', category: 'Streamer · 100 Thieves LA', creatorType: 'streamer', subscribers: 4_900_000, instaFollowers: 3_700_000, verified: true },
  { name: 'Frank Ocean', handle: '@FrankOcean', category: 'R&B · Blonded LA', creatorType: 'artist', subscribers: 4_700_000, instaFollowers: 4_500_000, verified: true },
  { name: 'Dr. Dre', handle: '@DrDre', category: 'West Coast Legend · Aftermath', creatorType: 'artist', subscribers: 4_600_000, instaFollowers: 8_100_000, verified: true },
  { name: 'Atlantic Records', handle: '@atlanticrecords', category: 'Hãng đĩa · Major Label', creatorType: 'label', subscribers: 4_500_000, instaFollowers: 2_300_000, verified: true },
  { name: 'Interscope Records', handle: '@Interscope', category: 'Hãng đĩa · Santa Monica LA', creatorType: 'label', subscribers: 4_400_000, instaFollowers: 2_500_000, verified: true },
  { name: 'Vogue', handle: '@Vogue', category: 'Thời trang · Celebrity Media', creatorType: 'entertainment', subscribers: 15_900_000, instaFollowers: 50_200_000, verified: true },
  { name: 'Billboard', handle: '@Billboard', category: 'Truyền thông Âm nhạc US', creatorType: 'podcast', subscribers: 4_200_000, instaFollowers: 16_100_000, verified: true },
  { name: 'Don Toliver', handle: '@DonToliver', category: 'Hip-Hop / R&B · Cactus Jack', creatorType: 'artist', subscribers: 4_100_000, instaFollowers: 4_600_000, verified: true },
  { name: 'Anderson .Paak', handle: '@AndersonPaak', category: 'West Coast Funk · Oxnard LA', creatorType: 'artist', subscribers: 3_950_000, instaFollowers: 5_400_000, verified: true },
  { name: 'xQcOW', handle: '@xQcOW', category: 'Streamer · Variety Global', creatorType: 'streamer', subscribers: 3_800_000, instaFollowers: 1_900_000, verified: true },
  { name: 'The Breakfast Club', handle: '@breakfastclubam', category: 'Podcast · Hip-Hop Radio', creatorType: 'podcast', subscribers: 3_650_000, instaFollowers: 4_300_000, verified: true },
  { name: 'Top Dawg Entertainment', handle: '@TopDawgEnt', category: 'Hãng đĩa · Carson LA', creatorType: 'label', subscribers: 3_500_000, instaFollowers: 1_800_000, verified: true },
  { name: 'YG', handle: '@YG', category: 'West Coast Rap · Compton LA', creatorType: 'artist', subscribers: 3_350_000, instaFollowers: 9_800_000, verified: true },
  { name: 'Pitchfork', handle: '@Pitchfork', category: 'Phê bình Âm nhạc & Live', creatorType: 'podcast', subscribers: 3_200_000, instaFollowers: 3_200_000, verified: true },
];

const KOREA_YOUTUBE_EXTRA_SEEDS: ReadonlyArray<RawYoutubeCreatorSeed> = [
  { name: 'BLACKPINK', handle: '@BLACKPINK', category: 'K-Pop · Nhóm nhạc nữ', creatorType: 'artist', subscribers: 96_200_000, instaFollowers: 57_800_000, verified: true },
  { name: 'BANGTANTV', handle: '@BTS', category: 'K-Pop · Nhóm nhạc nam', creatorType: 'artist', subscribers: 80_100_000, instaFollowers: 75_500_000, verified: true },
  { name: 'HYBE LABELS', handle: '@HYBELABELS', category: 'Hãng đĩa · Seoul', creatorType: 'label', subscribers: 77_200_000, instaFollowers: 9_800_000, verified: true },
  { name: 'KIMPRO', handle: '@KIMPRO', category: 'Creator · Shorts Hàn Quốc', creatorType: 'entertainment', subscribers: 72_500_000, instaFollowers: 4_200_000, verified: true },
  { name: 'SMTOWN', handle: '@SMTOWN', category: 'Hãng đĩa · K-Pop', creatorType: 'label', subscribers: 33_100_000, instaFollowers: 12_400_000, verified: true },
  { name: 'JYP Entertainment', handle: '@JYPEntertainment', category: 'Hãng đĩa · K-Pop', creatorType: 'label', subscribers: 30_400_000, instaFollowers: 8_900_000, verified: true },
  { name: '1theK', handle: '@1theK', category: 'Truyền thông · K-Pop MV', creatorType: 'label', subscribers: 25_200_000, instaFollowers: 4_100_000, verified: true },
  { name: 'Stray Kids', handle: '@StrayKids', category: 'K-Pop · JYP', creatorType: 'artist', subscribers: 19_400_000, instaFollowers: 32_100_000, verified: true },
  { name: 'TWICE', handle: '@TWICE', category: 'K-Pop · JYP', creatorType: 'artist', subscribers: 17_800_000, instaFollowers: 30_200_000, verified: true },
  { name: 'SEVENTEEN', handle: '@pledis17', category: 'K-Pop · Pledis', creatorType: 'artist', subscribers: 13_600_000, instaFollowers: 16_400_000, verified: true },
  { name: 'Tzuyang', handle: '@tzuyang6145', category: 'Vlogger · Mukbang Seoul', creatorType: 'vlogger', subscribers: 11_800_000, instaFollowers: 1_900_000, verified: true },
  { name: 'JENNIE', handle: '@jennierubyjane', category: 'K-Pop · Odd Atelier', creatorType: 'artist', subscribers: 11_400_000, instaFollowers: 86_200_000, verified: true },
  { name: 'IU Official', handle: '@dlwlrma', category: 'K-Pop · Soloist Seoul', creatorType: 'artist', subscribers: 10_200_000, instaFollowers: 33_400_000, verified: true },
  { name: 'NewJeans', handle: '@NewJeans_official', category: 'K-Pop · ADOR', creatorType: 'artist', subscribers: 8_100_000, instaFollowers: 13_200_000, verified: true },
  { name: 'aespa', handle: '@aespa', category: 'K-Pop · SM', creatorType: 'artist', subscribers: 7_400_000, instaFollowers: 14_800_000, verified: true },
  { name: 'IVE', handle: '@IVEstarship', category: 'K-Pop · Starship', creatorType: 'artist', subscribers: 4_300_000, instaFollowers: 4_600_000, verified: true },
  { name: 'Psick Univ', handle: '@PsickUniv', category: 'Giải trí · Talkshow Seoul', creatorType: 'podcast', subscribers: 3_100_000, instaFollowers: 920_000, verified: true },
  { name: 'ChimChakMan', handle: '@ChimChakMan_Official', category: 'Streamer · Talkshow Hàn', creatorType: 'streamer', subscribers: 2_850_000, instaFollowers: 680_000, verified: true },
  { name: 'Pani Bottle', handle: '@PaniBottle', category: 'Vlogger · Du lịch Hàn', creatorType: 'vlogger', subscribers: 2_450_000, instaFollowers: 810_000, verified: true },
  { name: 'Dingo Freestyle', handle: '@dingofreestyle', category: 'K-Hip-Hop · Live Session', creatorType: 'label', subscribers: 2_300_000, instaFollowers: 1_100_000, verified: true },
];

const VIETNAM_YOUTUBE_EXTRA_SEEDS: ReadonlyArray<RawYoutubeCreatorSeed> = [
  { name: 'FAPTV', handle: '@FAPTV', category: 'Giải trí · Hài & Webdrama VN', creatorType: 'entertainment', subscribers: 14_100_000, instaFollowers: 1_400_000, verified: true },
  { name: 'POPS Kids', handle: '@POPSKids', category: 'Giải trí · Mạng lưới VN', creatorType: 'entertainment', subscribers: 17_400_000, instaFollowers: 450_000, verified: true },
  { name: 'Sơn Tùng M-TP Official', handle: '@sontungmtp', category: 'V-Pop · M-TP Entertainment', creatorType: 'artist', subscribers: 10_900_000, instaFollowers: 7_900_000, verified: true },
  { name: 'Cris Devil Gamer', handle: '@CrisDevilGamer', category: 'Streamer · Gaming & Vlog VN', creatorType: 'streamer', subscribers: 11_200_000, instaFollowers: 4_100_000, verified: true },
  { name: 'NTN Vlogs', handle: '@NTNVlogs', category: 'Vlogger · Giải trí VN', creatorType: 'vlogger', subscribers: 10_400_000, instaFollowers: 1_100_000, verified: true },
  { name: 'MixiGaming', handle: '@MixiGaming89', category: 'Streamer · Độ Mixi', creatorType: 'streamer', subscribers: 7_950_000, instaFollowers: 3_600_000, verified: true },
  { name: 'Trấn Thành Town', handle: '@TranThanhTown', category: 'Giải trí · Nghệ sĩ đa năng', creatorType: 'entertainment', subscribers: 6_100_000, instaFollowers: 6_200_000, verified: true },
  { name: 'Đen Vâu Official', handle: '@DenVauOfficial', category: 'Rap / Hip-Hop Việt', creatorType: 'artist', subscribers: 5_450_000, instaFollowers: 2_400_000, verified: true },
  { name: 'Khoai Lang Thang', handle: '@KhoaiLangThang', category: 'Vlogger · Du lịch & Ẩm thực', creatorType: 'vlogger', subscribers: 2_850_000, instaFollowers: 1_150_000, verified: true },
  { name: 'MisThy TV', handle: '@MisThyTV', category: 'Streamer · Giải trí TP.HCM', creatorType: 'streamer', subscribers: 6_350_000, instaFollowers: 3_900_000, verified: true },
  { name: 'ViruSs', handle: '@ViruSsOfficial', category: 'Streamer · Reaction Âm nhạc', creatorType: 'streamer', subscribers: 4_200_000, instaFollowers: 1_450_000, verified: true },
  { name: 'SPACEPEAKERS', handle: '@spacepeakers', category: 'Hip-Hop · Label TP.HCM', creatorType: 'label', subscribers: 2_950_000, instaFollowers: 1_900_000, verified: true },
  { name: 'HIEUTHUHAI', handle: '@hieuthuhai', category: 'Rap / Pop · GERDNANG', creatorType: 'artist', subscribers: 2_150_000, instaFollowers: 2_600_000, verified: true },
  { name: 'SOOBIN Official', handle: '@soobin.official', category: 'R&B / Pop Việt', creatorType: 'artist', subscribers: 1_850_000, instaFollowers: 1_700_000, verified: true },
  { name: 'tlinh', handle: '@tlinh.official', category: 'Hip-Hop / R&B Gen Z', creatorType: 'artist', subscribers: 1_480_000, instaFollowers: 1_400_000, verified: true },
  { name: 'VTV Showbiz', handle: '@VTVShowbiz', category: 'Truyền thông Giải trí VN', creatorType: 'podcast', subscribers: 3_400_000, instaFollowers: 1_200_000, verified: true },
  { name: 'Vie Channel', handle: '@VieChannel', category: 'Giải trí · Rap Việt & Show', creatorType: 'label', subscribers: 9_800_000, instaFollowers: 1_800_000, verified: true },
  { name: 'Thầy Giáo Ba', handle: '@ThayGiaoBa', category: 'Streamer · Esports VN', creatorType: 'streamer', subscribers: 1_650_000, instaFollowers: 890_000, verified: true },
  { name: 'Quang Linh Vlogs', handle: '@QuangLinhVlogs', category: 'Vlogger · Đời sống', creatorType: 'vlogger', subscribers: 4_150_000, instaFollowers: 1_100_000, verified: true },
  { name: 'Mỹ Tâm', handle: '@MyTamOfficial', category: 'V-Pop · Diva', creatorType: 'artist', subscribers: 2_650_000, instaFollowers: 4_800_000, verified: true },
];

const UK_EUROPE_YOUTUBE_EXTRA_SEEDS: ReadonlyArray<RawYoutubeCreatorSeed> = [
  { name: 'Ed Sheeran', handle: '@EdSheeran', category: 'UK Pop · Global', creatorType: 'artist', subscribers: 56_100_000, instaFollowers: 48_300_000, verified: true },
  { name: 'Coldplay', handle: '@coldplay', category: 'UK Rock · London', creatorType: 'artist', subscribers: 29_200_000, instaFollowers: 28_500_000, verified: true },
  { name: 'Adele', handle: '@adele', category: 'UK Soul / Pop · London', creatorType: 'artist', subscribers: 32_100_000, instaFollowers: 58_100_000, verified: true },
  { name: 'Dua Lipa', handle: '@dualipa', category: 'UK Pop · London', creatorType: 'artist', subscribers: 24_800_000, instaFollowers: 87_400_000, verified: true },
  { name: 'KSI', handle: '@ksi', category: 'UK Creator · Music & Boxing', creatorType: 'entertainment', subscribers: 24_600_000, instaFollowers: 13_200_000, verified: true },
  { name: 'Sidemen', handle: '@Sidemen', category: 'UK Giải trí · London', creatorType: 'entertainment', subscribers: 22_300_000, instaFollowers: 6_800_000, verified: true },
  { name: 'GRM Daily', handle: '@GRMDaily', category: 'UK Rap / Grime · Media Hub', creatorType: 'label', subscribers: 6_450_000, instaFollowers: 4_900_000, verified: true },
  { name: 'Central Cee', handle: '@CentralCee', category: 'UK Rap · West London', creatorType: 'artist', subscribers: 5_900_000, instaFollowers: 13_800_000, verified: true },
  { name: 'Beta Squad', handle: '@BetaSquad', category: 'UK Giải trí · London', creatorType: 'entertainment', subscribers: 10_100_000, instaFollowers: 2_900_000, verified: true },
  { name: 'Stormzy', handle: '@Stormzy', category: 'UK Grime · Merky', creatorType: 'artist', subscribers: 3_400_000, instaFollowers: 4_200_000, verified: true },
  { name: 'Dave', handle: '@santandave', category: 'UK Hip-Hop · Streatham', creatorType: 'artist', subscribers: 3_150_000, instaFollowers: 4_800_000, verified: true },
  { name: 'W2S', handle: '@wroetoshaw', category: 'UK Gaming · Creator', creatorType: 'streamer', subscribers: 16_300_000, instaFollowers: 6_500_000, verified: true },
];

const JAPAN_YOUTUBE_EXTRA_SEEDS: ReadonlyArray<RawYoutubeCreatorSeed> = [
  { name: 'Junya.じゅんや', handle: '@Junya1gou', category: 'Creator · Shorts Tokyo', creatorType: 'entertainment', subscribers: 38_900_000, instaFollowers: 2_400_000, verified: true },
  { name: 'HikakinTV', handle: '@HikakinTV', category: 'Vlogger · Top Creator Nhật', creatorType: 'vlogger', subscribers: 19_200_000, instaFollowers: 3_800_000, verified: true },
  { name: 'THE FIRST TAKE', handle: '@The_FirstTake', category: 'Live Session · Sony Japan', creatorType: 'label', subscribers: 10_600_000, instaFollowers: 1_900_000, verified: true },
  { name: 'YOASOBI', handle: '@Ayase_YOASOBI', category: 'J-Pop · Tokyo', creatorType: 'artist', subscribers: 7_200_000, instaFollowers: 2_800_000, verified: true },
  { name: 'Ado', handle: '@Ado1024', category: 'J-Pop · Vocalist Tokyo', creatorType: 'artist', subscribers: 7_600_000, instaFollowers: 2_100_000, verified: true },
  { name: 'Kenshi Yonezu', handle: '@KenshiYonezu', category: 'J-Pop · Singer-Songwriter', creatorType: 'artist', subscribers: 7_450_000, instaFollowers: 3_600_000, verified: true },
  { name: 'Fujii Kaze', handle: '@FujiiKaze', category: 'J-R&B / Pop · Tokyo', creatorType: 'artist', subscribers: 4_450_000, instaFollowers: 2_900_000, verified: true },
  { name: 'Houshou Marine Ch.', handle: '@HoushouMarine', category: 'VTuber · Streamer Hololive', creatorType: 'streamer', subscribers: 3_850_000, instaFollowers: 950_000, verified: true },
  { name: 'Kuzuha Channel', handle: '@Kuzuha', category: 'VTuber · Streamer Nijisanji', creatorType: 'streamer', subscribers: 1_950_000, instaFollowers: 640_000, verified: true },
  { name: 'ONE OK ROCK', handle: '@ONEOKROCK', category: 'J-Rock · Tokyo Global', creatorType: 'artist', subscribers: 4_700_000, instaFollowers: 3_400_000, verified: true },
];

const REGIONAL_FILLER_TEMPLATES: Record<
  ShowbizRegionId,
  ReadonlyArray<{ name: string; handle: string; category: string; creatorType: ShowbizYoutubeCreatorType }>
> = {
  us_west_global: [
    { name: 'Sunset Sound Sessions', handle: '@sunsetsoundsessions', category: 'Studio · Hollywood LA', creatorType: 'label' },
    { name: 'Westside Radio 99.7', handle: '@westsideradio997', category: 'Podcast · Hip-Hop LA', creatorType: 'podcast' },
    { name: 'Malibu Drive Vlogs', handle: '@malibudrivevlogs', category: 'Vlogger · Xe & Đời sống LA', creatorType: 'vlogger' },
    { name: 'Cali Live Streamers', handle: '@calilivestreamers', category: 'Streamer · IRL California', creatorType: 'streamer' },
    { name: 'DTLA Beat Lab', handle: '@dtlabeatlab', category: 'Producer · West Coast Beats', creatorType: 'artist' },
    { name: 'Beverly Hills Daily', handle: '@beverlyhillsdaily', category: 'Giải trí · Lifestyle LA', creatorType: 'entertainment' },
    { name: 'Pacific Coast Records', handle: '@pacificcoastrec', category: 'Hãng đĩa · Indie LA', creatorType: 'label' },
    { name: 'Venice Beach Cypher', handle: '@venicebeachcypher', category: 'Hip-Hop · Freestyle LA', creatorType: 'artist' },
  ],
  us_east_global: [
    { name: 'SoHo Sound House', handle: '@sohosoundhouse', category: 'Studio · Manhattan NYC', creatorType: 'label' },
    { name: 'Brooklyn Cypher TV', handle: '@brooklyncyphertv', category: 'Hip-Hop · East Coast', creatorType: 'artist' },
    { name: 'NYC After Dark Pod', handle: '@nycafterdarkpod', category: 'Podcast · Văn hóa NYC', creatorType: 'podcast' },
    { name: 'East Coast Stream Hub', handle: '@eastcoaststream', category: 'Streamer · IRL NYC', creatorType: 'streamer' },
    { name: 'Midtown Media Lab', handle: '@midtownmedialab', category: 'Giải trí · Street Interview', creatorType: 'entertainment' },
    { name: 'Hudson Valley Vlogs', handle: '@hudsonvlogs', category: 'Vlogger · Đời sống NYC', creatorType: 'vlogger' },
  ],
  global_international: [
    { name: 'Global Stage Live', handle: '@globalstagelive', category: 'Live Festival · Global', creatorType: 'label' },
    { name: 'World Stream Clips', handle: '@worldstreamclips', category: 'Streamer · Highlights Global', creatorType: 'streamer' },
    { name: 'Atlas Music Network', handle: '@atlasmusicnet', category: 'Hãng phân phối · Global', creatorType: 'label' },
    { name: 'Nomad Creator Diaries', handle: '@nomadcreators', category: 'Vlogger · Du lịch Quốc tế', creatorType: 'vlogger' },
    { name: 'Soundcheck Podcast', handle: '@soundcheckpod', category: 'Podcast · Phê bình Âm nhạc', creatorType: 'podcast' },
  ],
  kpop_korea: [
    { name: 'Seoul Studio Live', handle: '@seoulstudiolive', category: 'K-Pop · Live Session', creatorType: 'label' },
    { name: 'Gangnam Vibe Vlog', handle: '@gangnamvibevlog', category: 'Vlogger · Seoul Lifestyle', creatorType: 'vlogger' },
    { name: 'Hongdae Indie Stage', handle: '@hongdaeindie', category: 'K-Indie · Acoustic Seoul', creatorType: 'artist' },
    { name: 'K-Stream Arena', handle: '@kstreamarena', category: 'Streamer · Gaming Seoul', creatorType: 'streamer' },
    { name: 'Seongsu Street Talk', handle: '@seongsustreettalk', category: 'Giải trí · Phỏng vấn Seoul', creatorType: 'entertainment' },
    { name: 'Han River Records', handle: '@hanriverrec', category: 'Hãng đĩa · K-R&B', creatorType: 'label' },
    { name: 'Busan Night Radio', handle: '@busannightradio', category: 'Podcast · K-Pop Talk', creatorType: 'podcast' },
    { name: 'K-Dance Performance Lab', handle: '@kdancelab', category: 'Vũ đạo · Choreography', creatorType: 'entertainment' },
  ],
  vpop_vietnam: [
    { name: 'Saigon Sound Station', handle: '@saigonsoundstation', category: 'Âm nhạc · Live TP.HCM', creatorType: 'label' },
    { name: 'Hanoi Indie Corner', handle: '@hanoiindiecorner', category: 'Indie · Acoustic Hà Nội', creatorType: 'artist' },
    { name: 'Sài Gòn Night Vlog', handle: '@saigonnightvlog', category: 'Vlogger · Ẩm thực & Đời sống', creatorType: 'vlogger' },
    { name: 'Viet Stream Central', handle: '@vietstreamcentral', category: 'Streamer · Gaming Việt', creatorType: 'streamer' },
    { name: 'Nhịp Điệu Đường Phố', handle: '@nhipdieuduongpho', category: 'Giải trí · Street Interview VN', creatorType: 'entertainment' },
    { name: 'Phòng Thu Quận 1', handle: '@phongthuquan1', category: 'Producer · Beat & Mix VN', creatorType: 'label' },
    { name: 'Podcast Hậu Trường Việt', handle: '@podcasthautruongvn', category: 'Podcast · Chuyện nghề Showbiz', creatorType: 'podcast' },
    { name: 'Đêm Nhạc Đà Lạt', handle: '@demnhacdalat', category: 'Live Session · Acoustic', creatorType: 'artist' },
  ],
  uk_europe: [
    { name: 'Thames Studio Live', handle: '@thamesstudiolive', category: 'UK Live Session · London', creatorType: 'label' },
    { name: 'East London Cypher', handle: '@eastlondoncypher', category: 'UK Drill / Rap · London', creatorType: 'artist' },
    { name: 'Euro Stream Daily', handle: '@eurostreamdaily', category: 'Streamer · Variety UK/EU', creatorType: 'streamer' },
    { name: 'Paris Fashion & Sound', handle: '@parisfashionsound', category: 'Vlogger · Paris / Milan', creatorType: 'vlogger' },
    { name: 'Soho Culture Pod', handle: '@sohoculturepod', category: 'Podcast · UK Music', creatorType: 'podcast' },
    { name: 'Camden Stage TV', handle: '@camdenstagetv', category: 'Giải trí · Indie UK', creatorType: 'entertainment' },
  ],
  jpop_japan: [
    { name: 'Shibuya Sound Lab', handle: '@shibuyasoundlab', category: 'J-Pop · Studio Tokyo', creatorType: 'label' },
    { name: 'Tokyo Drift Vlogs', handle: '@tokyodriftvlogs', category: 'Vlogger · Đời sống Tokyo', creatorType: 'vlogger' },
    { name: 'Akiba Stream Live', handle: '@akibastreamlive', category: 'Streamer · Gaming & VTuber', creatorType: 'streamer' },
    { name: 'Shimokitazawa Live', handle: '@shimokitalive', category: 'J-Rock · Indie Tokyo', creatorType: 'artist' },
    { name: 'Roppongi Radio Pod', handle: '@roppongiradiopod', category: 'Podcast · J-Pop Culture', creatorType: 'podcast' },
    { name: 'Osaka Comedy Hub', handle: '@osakacomedyhub', category: 'Giải trí · Variety Nhật', creatorType: 'entertainment' },
  ],
};

const YOUTUBE_TOP100_SEED_CACHE = new Map<
  ShowbizRegionId,
  ShowbizYoutubeChannelEntry[]
>();
const MUSIC_CHART_TOP100_CACHE = new Map<string, ShowbizMusicChartEntry[]>();

/**
 * Tạo đúng 100 kênh YouTube bám sát khu vực/môi trường hiện tại (xếp hạng #1 -> #100),
 * bao gồm đầy đủ nghệ sĩ, hãng đĩa, streamer lớn (IShowSpeed, Kai Cenat...), vlogger & podcast.
 * Tuyệt đối KHÔNG trộn nghệ sĩ địa phương sai khu vực (VD: không có nghệ sĩ Việt Nam ở Bờ Tây US).
 */
export function buildRegionYoutubeTop100Seeds(
  region: ShowbizRegionId,
): ShowbizYoutubeChannelEntry[] {
  const cached = YOUTUBE_TOP100_SEED_CACHE.get(region);
  if (cached) {
    return cached.map((entry) => ({ ...entry }));
  }

  const meta = getShowbizRegionMeta(region);
  const basePool: RawYoutubeCreatorSeed[] = [];

  if (region === 'kpop_korea') {
    basePool.push(...KOREA_YOUTUBE_EXTRA_SEEDS);
    // Bổ sung các siêu sao/streamer toàn cầu có sức ảnh hưởng lớn tại thị trường quốc tế (nhưng không nhét V-Pop)
    basePool.push(
      ...US_GLOBAL_YOUTUBE_SEEDS.filter(
        (c) => !KOREA_YOUTUBE_EXTRA_SEEDS.some((k) => k.handle === c.handle),
      ).slice(0, 48),
    );
  } else if (region === 'vpop_vietnam') {
    basePool.push(...VIETNAM_YOUTUBE_EXTRA_SEEDS);
    basePool.push(
      ...US_GLOBAL_YOUTUBE_SEEDS.filter(
        (c) => !VIETNAM_YOUTUBE_EXTRA_SEEDS.some((v) => v.handle === c.handle),
      ).slice(0, 45),
    );
  } else if (region === 'uk_europe') {
    basePool.push(...UK_EUROPE_YOUTUBE_EXTRA_SEEDS);
    basePool.push(
      ...US_GLOBAL_YOUTUBE_SEEDS.filter(
        (c) => !UK_EUROPE_YOUTUBE_EXTRA_SEEDS.some((u) => u.handle === c.handle),
      ).slice(0, 62),
    );
  } else if (region === 'jpop_japan') {
    basePool.push(...JAPAN_YOUTUBE_EXTRA_SEEDS);
    basePool.push(
      ...US_GLOBAL_YOUTUBE_SEEDS.filter(
        (c) => !JAPAN_YOUTUBE_EXTRA_SEEDS.some((j) => j.handle === c.handle),
      ).slice(0, 56),
    );
  } else {
    // us_west_global, us_east_global, global_international
    basePool.push(...US_GLOBAL_YOUTUBE_SEEDS);
  }

  // Deduplicate by handle
  const seen = new Set<string>();
  const unique: RawYoutubeCreatorSeed[] = [];
  for (const item of basePool) {
    const k = item.handle.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    unique.push(item);
  }

  // Fill up to exactly 100 channels with realistic tiered regional creators down to region's #100 cutoff
  const fillers = REGIONAL_FILLER_TEMPLATES[region] || REGIONAL_FILLER_TEMPLATES.us_west_global;
  const cutoff = meta.youtubeTop100CutoffSubs;
  let fillIndex = 0;
  const MAX_FILL_ITERS = 4000;
  while (unique.length < 100 && fillers.length > 0 && fillIndex < MAX_FILL_ITERS) {
    const tpl = fillers[fillIndex % fillers.length];
    const cycle = Math.floor(fillIndex / fillers.length) + 1;
    const suffix = cycle === 1 ? '' : ` ${cycle}`;
    const handleSuffix = cycle === 1 ? '' : `${cycle}`;
    const remainingSlots = 100 - unique.length;
    const subs = Math.round(cutoff + remainingSlots * (cutoff * 0.032));
    const handle = `${tpl.handle}${handleSuffix}`;
    if (!seen.has(handle.toLowerCase())) {
      seen.add(handle.toLowerCase());
      unique.push({
        name: `${tpl.name}${suffix}`,
        handle,
        category: tpl.category,
        creatorType: tpl.creatorType,
        subscribers: subs,
        instaFollowers: Math.round(subs * 0.45),
        verified: subs >= 2_500_000,
      });
    }
    fillIndex += 1;
  }

  // Sort strictly descending by subscribers and assign rank 1..100
  unique.sort((a, b) => b.subscribers - a.subscribers);

  const built = unique.slice(0, 100).map((item, idx) => ({
    id: `yt_${region}_${idx + 1}_${item.handle.replace(/[^a-z0-9]/gi, '').toLowerCase()}`,
    rank: idx + 1,
    prevRank: idx + 1,
    name: item.name,
    handle: item.handle,
    category: item.category,
    creatorType: item.creatorType,
    region,
    subscribers: item.subscribers,
    instaFollowers: item.instaFollowers,
    verified: item.verified !== false,
    tierLabel:
      idx < 10
        ? 'Top 10 Huyền thoại'
        : idx < 30
          ? 'Top 30 Siêu sao'
          : idx < 60
            ? 'Top 60 Hạng A'
            : 'Top 100 Chính thống',
  }));
  YOUTUBE_TOP100_SEED_CACHE.set(region, built);
  return built.map((entry) => ({ ...entry }));
}

// ============================================================================
// 4. REAL-WORLD SPOTIFY 1–100 CHARTS ENGINE (STRICT ANTI-PRIVILEGE)
// ============================================================================

interface RawTrackSeed {
  title: string;
  artist: string;
  genre: string;
  dailyStreams: number;
  totalStreams: number;
}

const GLOBAL_SPOTIFY_TRACK_SEEDS: ReadonlyArray<RawTrackSeed> = [
  { title: 'Die With A Smile', artist: 'Lady Gaga & Bruno Mars', genre: 'Pop', dailyStreams: 9_650_000, totalStreams: 1_840_000_000 },
  { title: 'BIRDS OF A FEATHER', artist: 'Billie Eilish', genre: 'Alt-Pop', dailyStreams: 8_420_000, totalStreams: 1_960_000_000 },
  { title: 'APT.', artist: 'ROSÉ & Bruno Mars', genre: 'Pop', dailyStreams: 7_980_000, totalStreams: 1_240_000_000 },
  { title: 'luther', artist: 'Kendrick Lamar & SZA', genre: 'Hip-Hop / R&B', dailyStreams: 7_450_000, totalStreams: 685_000_000 },
  { title: 'Not Like Us', artist: 'Kendrick Lamar', genre: 'West Coast Hip-Hop', dailyStreams: 6_880_000, totalStreams: 1_190_000_000 },
  { title: 'Timeless', artist: 'The Weeknd & Playboi Carti', genre: 'R&B / Trap', dailyStreams: 6_340_000, totalStreams: 740_000_000 },
  { title: 'Espresso', artist: 'Sabrina Carpenter', genre: 'Pop', dailyStreams: 5_910_000, totalStreams: 1_890_000_000 },
  { title: 'DtMF', artist: 'Bad Bunny', genre: 'Latin', dailyStreams: 5_740_000, totalStreams: 590_000_000 },
  { title: 'Taste', artist: 'Sabrina Carpenter', genre: 'Pop', dailyStreams: 5_180_000, totalStreams: 810_000_000 },
  { title: 'tv off', artist: 'Kendrick Lamar feat. Lefty Gunplay', genre: 'West Coast Hip-Hop', dailyStreams: 4_960_000, totalStreams: 410_000_000 },
  { title: 'Good Luck, Babe!', artist: 'Chappell Roan', genre: 'Pop', dailyStreams: 4_820_000, totalStreams: 1_210_000_000 },
  { title: 'Who', artist: 'Jimin', genre: 'K-Pop', dailyStreams: 4_650_000, totalStreams: 1_450_000_000 },
  { title: 'That’s So True', artist: 'Gracie Abrams', genre: 'Pop', dailyStreams: 4_490_000, totalStreams: 620_000_000 },
  { title: 'Sailor Song', artist: 'Gigi Perez', genre: 'Indie', dailyStreams: 4_220_000, totalStreams: 540_000_000 },
  { title: 'squabble up', artist: 'Kendrick Lamar', genre: 'West Coast Hip-Hop', dailyStreams: 4_110_000, totalStreams: 365_000_000 },
  { title: 'Sticky', artist: 'Tyler, The Creator', genre: 'West Coast Hip-Hop', dailyStreams: 3_980_000, totalStreams: 340_000_000 },
  { title: 'FE!N', artist: 'Travis Scott feat. Playboi Carti', genre: 'Hip-Hop', dailyStreams: 3_860_000, totalStreams: 1_120_000_000 },
  { title: 'WILDFLOWER', artist: 'Billie Eilish', genre: 'Alt-Pop', dailyStreams: 3_790_000, totalStreams: 670_000_000 },
  { title: 'Starboy', artist: 'The Weeknd & Daft Punk', genre: 'R&B', dailyStreams: 3_620_000, totalStreams: 3_680_000_000 },
  { title: 'Like That', artist: 'Future, Metro Boomin & Kendrick Lamar', genre: 'Hip-Hop', dailyStreams: 3_540_000, totalStreams: 840_000_000 },
  { title: 'Snooze', artist: 'SZA', genre: 'R&B', dailyStreams: 3_410_000, totalStreams: 1_420_000_000 },
  { title: 'Mantra', artist: 'JENNIE', genre: 'K-Pop / Pop', dailyStreams: 3_320_000, totalStreams: 310_000_000 },
  { title: 'One Of The Girls', artist: 'The Weeknd, JENNIE & Lily-Rose Depp', genre: 'R&B', dailyStreams: 3_240_000, totalStreams: 1_510_000_000 },
  { title: 'BMF', artist: 'SZA', genre: 'R&B', dailyStreams: 3_150_000, totalStreams: 225_000_000 },
  { title: 'A Bar Song (Tipsy)', artist: 'Shaboozey', genre: 'Country Pop', dailyStreams: 3_090_000, totalStreams: 1_060_000_000 },
  { title: '30 For 30', artist: 'SZA & Kendrick Lamar', genre: 'R&B / Hip-Hop', dailyStreams: 2_980_000, totalStreams: 280_000_000 },
  { title: 'Lose Control', artist: 'Teddy Swims', genre: 'Soul Pop', dailyStreams: 2_920_000, totalStreams: 1_480_000_000 },
  { title: 'Cruel Summer', artist: 'Taylor Swift', genre: 'Pop', dailyStreams: 2_870_000, totalStreams: 2_710_000_000 },
  { title: 'vampire', artist: 'Olivia Rodrigo', genre: 'Pop Rock', dailyStreams: 2_790_000, totalStreams: 1_310_000_000 },
  { title: 'NOKIA', artist: 'Drake', genre: 'Hip-Hop', dailyStreams: 2_730_000, totalStreams: 245_000_000 },
  { title: 'Type Shit', artist: 'Future, Metro Boomin & Travis Scott', genre: 'Hip-Hop', dailyStreams: 2_660_000, totalStreams: 615_000_000 },
  { title: 'St. Chroma', artist: 'Tyler, The Creator', genre: 'West Coast Hip-Hop', dailyStreams: 2_590_000, totalStreams: 230_000_000 },
  { title: 'Kill Bill', artist: 'SZA', genre: 'R&B', dailyStreams: 2_530_000, totalStreams: 2_210_000_000 },
  { title: 'CHIHIRO', artist: 'Billie Eilish', genre: 'Alt-Pop', dailyStreams: 2_470_000, totalStreams: 690_000_000 },
  { title: 'Blinding Lights', artist: 'The Weeknd', genre: 'Synth-Pop', dailyStreams: 2_410_000, totalStreams: 4_680_000_000 },
  { title: 'BAND4BAND', artist: 'Central Cee & Lil Baby', genre: 'UK Rap / Hip-Hop', dailyStreams: 2_360_000, totalStreams: 540_000_000 },
  { title: 'MILLION DOLLAR BABY', artist: 'Tommy Richman', genre: 'R&B / Funk', dailyStreams: 2_310_000, totalStreams: 785_000_000 },
  { title: 'Too Sweet', artist: 'Hozier', genre: 'Alt-Rock', dailyStreams: 2_260_000, totalStreams: 1_190_000_000 },
  { title: 'Redrum', artist: '21 Savage', genre: 'Hip-Hop', dailyStreams: 2_210_000, totalStreams: 710_000_000 },
  { title: 'we can’t be friends', artist: 'Ariana Grande', genre: 'Pop', dailyStreams: 2_170_000, totalStreams: 1_160_000_000 },
];

const REGIONAL_EXTRA_TRACK_SEEDS: Record<ShowbizRegionId, ReadonlyArray<RawTrackSeed>> = {
  us_west_global: [
    { title: 'peekaboo', artist: 'Kendrick Lamar feat. AzChike', genre: 'West Coast Hip-Hop', dailyStreams: 2_120_000, totalStreams: 190_000_000 },
    { title: 'Darling, I', artist: 'Tyler, The Creator feat. Teezo Touchdown', genre: 'West Coast Hip-Hop', dailyStreams: 1_980_000, totalStreams: 175_000_000 },
    { title: 'I Had Some Help', artist: 'Post Malone feat. Morgan Wallen', genre: 'Pop / Country', dailyStreams: 2_090_000, totalStreams: 920_000_000 },
    { title: 'Houdini', artist: 'Eminem', genre: 'Hip-Hop', dailyStreams: 1_890_000, totalStreams: 680_000_000 },
    { title: 'Tore Up', artist: 'Don Toliver', genre: 'Hip-Hop / R&B', dailyStreams: 1_760_000, totalStreams: 320_000_000 },
    { title: 'LUNCH', artist: 'Billie Eilish', genre: 'Alt-Pop', dailyStreams: 1_710_000, totalStreams: 760_000_000 },
    { title: 'CARNIVAL', artist: '¥$, Ye & Ty Dolla $ign', genre: 'Hip-Hop', dailyStreams: 1_660_000, totalStreams: 690_000_000 },
    { title: 'Nights', artist: 'Frank Ocean', genre: 'R&B', dailyStreams: 1_580_000, totalStreams: 1_450_000_000 },
  ],
  us_east_global: [
    { title: 'Yeah Glo!', artist: 'GloRilla', genre: 'Hip-Hop', dailyStreams: 1_820_000, totalStreams: 340_000_000 },
    { title: 'WHATCHU KNO ABOUT ME', artist: 'GloRilla & Sexyy Red', genre: 'Hip-Hop', dailyStreams: 1_740_000, totalStreams: 260_000_000 },
    { title: 'Blick Sum', artist: 'Latto & Playboi Carti', genre: 'Hip-Hop', dailyStreams: 1_650_000, totalStreams: 185_000_000 },
    { title: 'Pink Pony Club', artist: 'Chappell Roan', genre: 'Pop', dailyStreams: 2_040_000, totalStreams: 540_000_000 },
    { title: 'Denial Is A River', artist: 'Doechii', genre: 'Hip-Hop', dailyStreams: 1_960_000, totalStreams: 215_000_000 },
  ],
  global_international: [
    { title: 'Si Antes Te Hubiera Conocido', artist: 'KAROL G', genre: 'Latin Pop', dailyStreams: 2_950_000, totalStreams: 840_000_000 },
    { title: 'Gata Only', artist: 'FloyyMenor & Cris Mj', genre: 'Latin', dailyStreams: 2_640_000, totalStreams: 1_410_000_000 },
    { title: 'End of Beginning', artist: 'Djo', genre: 'Indie Pop', dailyStreams: 2_490_000, totalStreams: 1_360_000_000 },
    { title: 'Beautiful Things', artist: 'Benson Boone', genre: 'Pop Rock', dailyStreams: 2_820_000, totalStreams: 1_890_000_000 },
  ],
  kpop_korea: [
    { title: 'APT.', artist: 'ROSÉ & Bruno Mars', genre: 'K-Pop / Collab', dailyStreams: 2_680_000, totalStreams: 1_240_000_000 },
    { title: 'HOME SWEET HOME', artist: 'G-DRAGON feat. TAEYANG & DAESUNG', genre: 'K-Pop / Hip-Hop', dailyStreams: 2_490_000, totalStreams: 285_000_000 },
    { title: 'REBEL HEART', artist: 'IVE', genre: 'K-Pop', dailyStreams: 2_340_000, totalStreams: 195_000_000 },
    { title: 'Whiplash', artist: 'aespa', genre: 'K-Pop', dailyStreams: 2_210_000, totalStreams: 340_000_000 },
    { title: 'Drowning', artist: 'WOODZ', genre: 'K-Rock / Solo', dailyStreams: 2_120_000, totalStreams: 210_000_000 },
    { title: 'TOO BAD', artist: 'G-DRAGON feat. Anderson .Paak', genre: 'K-Hip-Hop / Collab', dailyStreams: 2_040_000, totalStreams: 165_000_000 },
    { title: 'I am Firefly (나는 반딧불)', artist: 'Hwang Garam', genre: 'K-Ballad / Indie', dailyStreams: 1_960_000, totalStreams: 175_000_000 },
    { title: 'HAPPY', artist: 'DAY6', genre: 'K-Band', dailyStreams: 1_890_000, totalStreams: 295_000_000 },
    { title: 'Supernova', artist: 'aespa', genre: 'K-Pop', dailyStreams: 1_840_000, totalStreams: 430_000_000 },
    { title: 'like JENNIE', artist: 'JENNIE', genre: 'K-Pop / Hip-Hop', dailyStreams: 1_790_000, totalStreams: 245_000_000 },
    { title: 'toxic till the end', artist: 'ROSÉ', genre: 'K-Pop / Pop Rock', dailyStreams: 1_730_000, totalStreams: 260_000_000 },
    { title: 'POWER', artist: 'G-DRAGON', genre: 'K-Hip-Hop', dailyStreams: 1_680_000, totalStreams: 215_000_000 },
    { title: 'ATTITUDE', artist: 'IVE', genre: 'K-Pop', dailyStreams: 1_640_000, totalStreams: 145_000_000 },
    { title: 'Welcome to the Show', artist: 'DAY6', genre: 'K-Band', dailyStreams: 1_590_000, totalStreams: 265_000_000 },
    { title: 'IF I SAY, I LOVE YOU (오늘만 I LOVE YOU)', artist: 'BOYNEXTDOOR', genre: 'K-Pop', dailyStreams: 1_550_000, totalStreams: 158_000_000 },
    { title: 'Mantra', artist: 'JENNIE', genre: 'K-Pop', dailyStreams: 1_510_000, totalStreams: 315_000_000 },
    { title: 'UP (KARINA Solo)', artist: 'aespa (KARINA)', genre: 'K-Pop / Solo', dailyStreams: 1_470_000, totalStreams: 192_000_000 },
    { title: 'DRIP', artist: 'BABYMONSTER', genre: 'K-Pop', dailyStreams: 1_430_000, totalStreams: 230_000_000 },
    { title: 'How Sweet', artist: 'NewJeans', genre: 'K-Pop', dailyStreams: 1_390_000, totalStreams: 345_000_000 },
    { title: 'Magnetic', artist: 'ILLIT', genre: 'K-Pop', dailyStreams: 1_360_000, totalStreams: 560_000_000 },
    { title: 'Time of Our Life (한 페이지가 될 수 있게)', artist: 'DAY6', genre: 'K-Band', dailyStreams: 1_320_000, totalStreams: 390_000_000 },
    { title: 'My Name is Malguem (내 이름 맑음)', artist: 'QWER', genre: 'K-Band', dailyStreams: 1_290_000, totalStreams: 174_000_000 },
    { title: 'T.B.H (고민중독)', artist: 'QWER', genre: 'K-Band', dailyStreams: 1_260_000, totalStreams: 248_000_000 },
    { title: 'Love wins all', artist: 'IU', genre: 'K-Ballad / Solo', dailyStreams: 1_230_000, totalStreams: 310_000_000 },
    { title: 'Sudden Shower (소나기) [Lovely Runner OST]', artist: 'ECLIPSE', genre: 'K-OST', dailyStreams: 1_200_000, totalStreams: 285_000_000 },
    { title: 'Fate (나는 아픈 건 딱 질색이니까)', artist: '(G)I-DLE', genre: 'K-Pop', dailyStreams: 1_170_000, totalStreams: 335_000_000 },
    { title: 'Supernatural', artist: 'NewJeans', genre: 'K-Pop', dailyStreams: 1_140_000, totalStreams: 270_000_000 },
    { title: 'SPOT! (feat. JENNIE)', artist: 'ZICO & JENNIE', genre: 'K-Hip-Hop / Collab', dailyStreams: 1_110_000, totalStreams: 295_000_000 },
    { title: 'You Were Beautiful (예뻤어)', artist: 'DAY6', genre: 'K-Band', dailyStreams: 1_085_000, totalStreams: 410_000_000 },
    { title: 'Heavenly Fate (천상연)', artist: 'Lee Changsub', genre: 'K-Ballad', dailyStreams: 1_060_000, totalStreams: 240_000_000 },
    { title: 'To. X', artist: 'TAEYEON', genre: 'K-Pop / R&B', dailyStreams: 1_035_000, totalStreams: 275_000_000 },
    { title: 'Armageddon', artist: 'aespa', genre: 'K-Pop', dailyStreams: 1_010_000, totalStreams: 265_000_000 },
    { title: 'If You Ask Me What Love Is (내게 사랑이 뭐냐고 물어본다면)', artist: 'Roy Kim', genre: 'K-Ballad', dailyStreams: 985_000, totalStreams: 162_000_000 },
    { title: 'Episode (에피소드)', artist: 'Lee Mujin', genre: 'K-Indie / Acoustic', dailyStreams: 960_000, totalStreams: 218_000_000 },
    { title: 'plot twist (첫 만남은 계획대로 되지 않아)', artist: 'TWS', genre: 'K-Pop', dailyStreams: 935_000, totalStreams: 290_000_000 },
    { title: 'Love You With All My Heart (미안해 미워해 사랑해) [Queen of Tears OST]', artist: 'Crush', genre: 'K-OST', dailyStreams: 910_000, totalStreams: 242_000_000 },
    { title: 'Hype Boy', artist: 'NewJeans', genre: 'K-Pop', dailyStreams: 888_000, totalStreams: 685_000_000 },
    { title: 'Ditto', artist: 'NewJeans', genre: 'K-Pop', dailyStreams: 865_000, totalStreams: 740_000_000 },
    { title: 'Igloo', artist: 'KISS OF LIFE', genre: 'K-Pop / R&B', dailyStreams: 842_000, totalStreams: 190_000_000 },
    { title: 'Sticky', artist: 'KISS OF LIFE', genre: 'K-Pop', dailyStreams: 820_000, totalStreams: 225_000_000 },
    { title: 'I AM', artist: 'IVE', genre: 'K-Pop', dailyStreams: 798_000, totalStreams: 470_000_000 },
    { title: 'LOVE, MONEY, FAME (feat. DJ Khaled)', artist: 'SEVENTEEN', genre: 'K-Pop / Collab', dailyStreams: 778_000, totalStreams: 185_000_000 },
    { title: 'Love Always Runs Away (사랑은 늘 도망가) [OST]', artist: 'Lim Young Woong', genre: 'K-Ballad / OST', dailyStreams: 758_000, totalStreams: 420_000_000 },
    { title: 'Bam Yang Gang (밤양갱)', artist: 'BIBI', genre: 'K-Pop / Indie', dailyStreams: 738_000, totalStreams: 235_000_000 },
    { title: 'Rhapsody of Sadness (비의 랩소디)', artist: 'Lim Jae Hyun', genre: 'K-Ballad', dailyStreams: 720_000, totalStreams: 210_000_000 },
    { title: 'How can I love the heartbreak, you’re the one I love', artist: 'AKMU', genre: 'K-Ballad', dailyStreams: 702_000, totalStreams: 495_000_000 },
    { title: 'CRAZY', artist: 'LE SSERAFIM', genre: 'K-Pop', dailyStreams: 685_000, totalStreams: 260_000_000 },
    { title: 'Seven (feat. Latto)', artist: 'Jung Kook', genre: 'K-Pop / Collab', dailyStreams: 668_000, totalStreams: 2_120_000_000 },
    { title: 'Who', artist: 'Jimin', genre: 'K-Pop', dailyStreams: 652_000, totalStreams: 1_450_000_000 },
    { title: 'Spring Day (봄날)', artist: 'BTS', genre: 'K-Pop / Ballad', dailyStreams: 636_000, totalStreams: 1_180_000_000 },
    { title: 'HEYA (해야)', artist: 'IVE', genre: 'K-Pop', dailyStreams: 620_000, totalStreams: 195_000_000 },
    { title: 'Melt Down (녹아내려요)', artist: 'DAY6', genre: 'K-Band', dailyStreams: 605_000, totalStreams: 172_000_000 },
    { title: 'Small girl (feat. D.O.)', artist: 'Lee Young Ji & D.O.', genre: 'K-Hip-Hop / Collab', dailyStreams: 590_000, totalStreams: 205_000_000 },
    { title: 'Boom Boom Bass', artist: 'RIIZE', genre: 'K-Pop', dailyStreams: 576_000, totalStreams: 168_000_000 },
    { title: 'WAY 4 LUV', artist: 'PLAVE', genre: 'K-Pop / Virtual', dailyStreams: 562_000, totalStreams: 184_000_000 },
    { title: 'Love Lee', artist: 'AKMU', genre: 'K-Pop', dailyStreams: 548_000, totalStreams: 325_000_000 },
    { title: 'Spring Snow (봄눈) [Lovely Runner OST]', artist: '10CM', genre: 'K-OST / Indie', dailyStreams: 535_000, totalStreams: 188_000_000 },
    { title: 'Every Moment of You (너의 모든 순간) [OST]', artist: 'Sung Si Kyung', genre: 'K-OST / Ballad', dailyStreams: 522_000, totalStreams: 515_000_000 },
    { title: 'Let’s Say Goodbye (헤어지자 말해요)', artist: 'Parc Jae Jung', genre: 'K-Ballad', dailyStreams: 510_000, totalStreams: 310_000_000 },
    { title: 'Chk Chk Boom', artist: 'Stray Kids', genre: 'K-Pop', dailyStreams: 498_000, totalStreams: 280_000_000 },
  ],
  vpop_vietnam: [
    { title: 'Đừng Làm Trái Tim Anh Đau', artist: 'Sơn Tùng M-TP', genre: 'V-Pop', dailyStreams: 680_000, totalStreams: 92_000_000 },
    { title: 'Chúng Ta Của Tương Lai', artist: 'Sơn Tùng M-TP', genre: 'V-Pop', dailyStreams: 540_000, totalStreams: 78_000_000 },
    { title: 'Exit Sign', artist: 'HIEUTHUHAI feat. marzuz', genre: 'Rap / Pop', dailyStreams: 495_000, totalStreams: 64_000_000 },
    { title: 'Không Thể Say', artist: 'HIEUTHUHAI', genre: 'Rap / R&B', dailyStreams: 430_000, totalStreams: 58_000_000 },
    { title: 'Giá Như', artist: 'SOOBIN', genre: 'R&B', dailyStreams: 410_000, totalStreams: 46_000_000 },
    { title: 'Nếu Lúc Đó', artist: 'tlinh', genre: 'R&B / Pop', dailyStreams: 385_000, totalStreams: 61_000_000 },
    { title: 'Từng Quen', artist: 'Wren Evans', genre: 'Alt-Pop', dailyStreams: 360_000, totalStreams: 49_000_000 },
    { title: 'Mang Tiền Về Cho Mẹ', artist: 'Đen Vâu', genre: 'Rap Việt', dailyStreams: 310_000, totalStreams: 54_000_000 },
  ],
  uk_europe: [
    { title: 'GBP', artist: 'Central Cee & 21 Savage', genre: 'UK Rap', dailyStreams: 2_250_000, totalStreams: 165_000_000 },
    { title: 'Sprinter', artist: 'Dave & Central Cee', genre: 'UK Rap', dailyStreams: 1_960_000, totalStreams: 840_000_000 },
    { title: 'Messy', artist: 'Lola Young', genre: 'UK Alt-Pop', dailyStreams: 2_680_000, totalStreams: 295_000_000 },
    { title: '360', artist: 'Charli XCX', genre: 'UK Pop', dailyStreams: 1_840_000, totalStreams: 410_000_000 },
    { title: 'Guess', artist: 'Charli XCX & Billie Eilish', genre: 'Club Pop', dailyStreams: 2_140_000, totalStreams: 520_000_000 },
  ],
  jpop_japan: [
    { title: 'Bling-Bang-Bang-Born', artist: 'Creepy Nuts', genre: 'J-Hip-Hop', dailyStreams: 2_180_000, totalStreams: 680_000_000 },
    { title: 'Idol', artist: 'YOASOBI', genre: 'J-Pop', dailyStreams: 1_920_000, totalStreams: 610_000_000 },
    { title: 'Otonoke', artist: 'Creepy Nuts', genre: 'J-Hip-Hop', dailyStreams: 1_840_000, totalStreams: 245_000_000 },
    { title: 'Shinunoga E-Wa', artist: 'Fujii Kaze', genre: 'J-R&B', dailyStreams: 1_710_000, totalStreams: 730_000_000 },
    { title: 'Show', artist: 'Ado', genre: 'J-Pop', dailyStreams: 1_580_000, totalStreams: 320_000_000 },
  ],
};

const EXTRA_CATALOG_TITLES: Record<ShowbizRegionId, ReadonlyArray<{ title: string; artist: string; genre: string }>> = {
  us_west_global: [
    { title: 'Pacific Highway', artist: 'Anderson .Paak', genre: 'West Coast Funk' },
    { title: 'Sunset Strip', artist: 'YG & Tyga', genre: 'West Coast Hip-Hop' },
    { title: 'Melrose Midnight', artist: 'Giveon', genre: 'R&B' },
    { title: 'PCH Cruise', artist: 'Larry June & The Alchemist', genre: 'West Coast Hip-Hop' },
    { title: 'Silver Lake Rain', artist: 'Clairo', genre: 'Indie Pop' },
    { title: 'Crenshaw Bounce', artist: 'Roddy Ricch', genre: 'West Coast Hip-Hop' },
    { title: 'Malibu Gold', artist: 'Kali Uchis', genre: 'R&B / Pop' },
    { title: 'Compton Lights', artist: 'Schoolboy Q', genre: 'West Coast Hip-Hop' },
    { title: 'Hollywood Haze', artist: 'Steve Lacy', genre: 'Alt-R&B' },
    { title: 'Echo Park Echoes', artist: 'Dominic Fike', genre: 'Alt-Pop' },
  ],
  us_east_global: [
    { title: 'SoHo After Hours', artist: 'A$AP Rocky', genre: 'Hip-Hop' },
    { title: 'Brooklyn Bridge', artist: 'Joey Bada$$', genre: 'East Coast Hip-Hop' },
    { title: 'Midtown Velvet', artist: 'Brent Faiyaz', genre: 'R&B' },
    { title: 'Harlem Bounce', artist: 'Ice Spice', genre: 'Hip-Hop' },
    { title: 'Queens Boulevard', artist: 'Nas', genre: 'East Coast Hip-Hop' },
    { title: 'Lower East Neon', artist: 'The Strokes', genre: 'Alt-Rock' },
  ],
  global_international: [
    { title: 'Midnight Express', artist: 'Dua Lipa', genre: 'Pop' },
    { title: 'Velvet Horizon', artist: 'The Weeknd', genre: 'R&B' },
    { title: 'Solar Pulse', artist: 'Fred again..', genre: 'Electronic' },
    { title: 'Neon Havana', artist: 'Rauw Alejandro', genre: 'Latin' },
    { title: 'Golden Hour Drive', artist: 'JVKE', genre: 'Pop' },
    { title: 'Crystal Mirage', artist: 'Tame Impala', genre: 'Alt-Pop' },
  ],
  kpop_korea: [
    { title: 'Through the Night (밤편지)', artist: 'IU', genre: 'K-Ballad' },
    { title: 'Holssi (홀씨)', artist: 'IU', genre: 'K-Pop / Indie' },
    { title: 'Celebrity', artist: 'IU', genre: 'K-Pop' },
    { title: 'Love 119', artist: 'RIIZE', genre: 'K-Pop' },
    { title: 'Get A Guitar', artist: 'RIIZE', genre: 'K-Pop' },
    { title: 'Perfect Night', artist: 'LE SSERAFIM', genre: 'K-Pop' },
    { title: 'EASY', artist: 'LE SSERAFIM', genre: 'K-Pop' },
    { title: 'SHEESH', artist: 'BABYMONSTER', genre: 'K-Pop' },
    { title: 'Super (손오공)', artist: 'SEVENTEEN', genre: 'K-Pop' },
    { title: 'MAESTRO', artist: 'SEVENTEEN', genre: 'K-Pop' },
    { title: 'God of Music (음악의 신)', artist: 'SEVENTEEN', genre: 'K-Pop' },
    { title: 'Cosmic', artist: 'Red Velvet', genre: 'K-Pop' },
    { title: 'Psycho', artist: 'Red Velvet', genre: 'K-Pop' },
    { title: 'OMG', artist: 'NewJeans', genre: 'K-Pop' },
    { title: 'ETA', artist: 'NewJeans', genre: 'K-Pop' },
    { title: 'Attention', artist: 'NewJeans', genre: 'K-Pop' },
    { title: 'Bubble Gum', artist: 'NewJeans', genre: 'K-Pop' },
    { title: 'Cherish (My Love)', artist: 'ILLIT', genre: 'K-Pop' },
    { title: 'Klaxon (클락션)', artist: '(G)I-DLE', genre: 'K-Pop' },
    { title: 'Queencard (퀸카)', artist: '(G)I-DLE', genre: 'K-Pop' },
    { title: 'Letter To Myself', artist: 'TAEYEON', genre: 'K-Pop / Rock' },
    { title: 'Four Seasons (사계)', artist: 'TAEYEON', genre: 'K-Ballad' },
    { title: 'Warmth (온기)', artist: 'Lim Young Woong', genre: 'K-Ballad' },
    { title: 'Grain of Sand (모래 알갱이)', artist: 'Lim Young Woong', genre: 'K-Ballad' },
    { title: 'London Boy', artist: 'Lim Young Woong', genre: 'K-Pop' },
    { title: 'Me After You (너를 만나)', artist: 'Paul Kim', genre: 'K-Ballad' },
    { title: 'Every Day, Every Moment [OST]', artist: 'Paul Kim', genre: 'K-OST' },
    { title: 'Traffic Light (신호등)', artist: 'Lee Mujin', genre: 'K-Indie' },
    { title: 'Still Life (봄여름가을겨울)', artist: 'BIGBANG', genre: 'K-Pop' },
    { title: 'BANG BANG BANG', artist: 'BIGBANG', genre: 'K-Pop' },
    { title: 'Shut Down', artist: 'BLACKPINK', genre: 'K-Pop' },
    { title: 'Pink Venom', artist: 'BLACKPINK', genre: 'K-Pop' },
    { title: 'ExtraL (feat. Doechii)', artist: 'JENNIE', genre: 'K-Pop / Collab' },
    { title: 'number one girl', artist: 'ROSÉ', genre: 'K-Pop / Ballad' },
    { title: 'Instagram', artist: 'DEAN', genre: 'K-R&B' },
    { title: 'Any Song (아무노래)', artist: 'ZICO', genre: 'K-Hip-Hop' },
    { title: 'You, Clouds, Rain (비도 오고 그래서)', artist: 'Heize', genre: 'K-R&B' },
    { title: 'Some (썸 탈꺼야)', artist: 'BOL4', genre: 'K-Indie' },
    { title: 'Deja Vu', artist: 'TOMORROW X TOGETHER', genre: 'K-Pop' },
    { title: '0X1=LOVESONG', artist: 'TOMORROW X TOGETHER', genre: 'K-Pop / Rock' },
    { title: 'In Bloom', artist: 'ZEROBASEONE', genre: 'K-Pop' },
    { title: 'Smoothie', artist: 'NCT DREAM', genre: 'K-Pop' },
    { title: 'Candy', artist: 'NCT DREAM', genre: 'K-Pop' },
    { title: 'DASH', artist: 'NMIXX', genre: 'K-Pop' },
    { title: 'See that? (별별별)', artist: 'NMIXX', genre: 'K-Pop' },
    { title: 'I’ll Like You', artist: 'ILLIT', genre: 'K-Pop' },
    { title: 'Fighting (파이팅 해야지)', artist: 'BSS (SEVENTEEN)', genre: 'K-Pop' },
    { title: 'After LIKE', artist: 'IVE', genre: 'K-Pop' },
    { title: 'LOVE DIVE', artist: 'IVE', genre: 'K-Pop' },
    { title: 'Dynamite', artist: 'BTS', genre: 'K-Pop' },
  ],
  vpop_vietnam: [
    { title: 'Sài Gòn Đêm Mưa', artist: 'Vũ.', genre: 'Indie Việt' },
    { title: 'Phố Lên Đèn', artist: 'Binz', genre: 'Rap Việt' },
    { title: 'Một Ngàn Nỗi Đau', artist: 'Văn Mai Hương', genre: 'V-Pop' },
    { title: 'Ngõ Vắng', artist: 'Ngọt', genre: 'Indie Việt' },
    { title: 'Chuyến Xe Đêm', artist: 'Obito', genre: 'Rap / R&B' },
    { title: 'Mùa Thu Qua Phố', artist: 'Hà Anh Tuấn', genre: 'Ballad Việt' },
    { title: 'Lạ Lùng', artist: 'Vũ.', genre: 'Indie Việt' },
    { title: 'Tháng Tư Là Lời Nói Dối Của Em', artist: 'Hà Anh Tuấn', genre: 'Ballad Việt' },
    { title: 'Nơi Này Có Anh', artist: 'Sơn Tùng M-TP', genre: 'V-Pop' },
    { title: 'Chạy Ngay Đi', artist: 'Sơn Tùng M-TP', genre: 'V-Pop' },
    { title: 'Hãy Trao Cho Anh', artist: 'Sơn Tùng M-TP feat. Snoop Dogg', genre: 'V-Pop' },
    { title: 'Ngủ Một Mình', artist: 'HIEUTHUHAI', genre: 'Rap / Pop' },
    { title: 'NOLOVENOLIFE', artist: 'HIEUTHUHAI', genre: 'Rap Việt' },
    { title: 'Đánh Đổi', artist: 'Obito', genre: 'Rap Việt' },
    { title: 'Bật Tình Yêu Lên', artist: 'Tăng Duy Tân & Hòa Minzy', genre: 'V-Pop' },
    { title: 'Bên Trên Tầng Lầu', artist: 'Tăng Duy Tân', genre: 'V-Pop' },
    { title: 'Cắt Đôi Nỗi Sầu', artist: 'Tăng Duy Tân', genre: 'V-Pop' },
    { title: 'See Tình', artist: 'Hoàng Thùy Linh', genre: 'V-Pop' },
    { title: 'Để Mị Nói Cho Mà Nghe', artist: 'Hoàng Thùy Linh', genre: 'V-Pop' },
    { title: 'Có Chơi Có Chịu', artist: 'Karik & Only C', genre: 'Rap / Pop' },
  ],
  uk_europe: [
    { title: 'Camden Rain', artist: 'Raye', genre: 'UK Soul / Pop' },
    { title: 'Thames Drift', artist: 'Stormzy', genre: 'UK Grime' },
    { title: 'Soho Lights', artist: 'PinkPantheress', genre: 'UK Garage' },
    { title: 'Brixton Pulse', artist: 'J Hus', genre: 'UK Afrobeats' },
    { title: 'Parisian Velvet', artist: 'Angèle', genre: 'French Pop' },
    { title: 'Manchester Echo', artist: 'Aitch', genre: 'UK Rap' },
    { title: 'Escapism.', artist: 'RAYE & 070 Shake', genre: 'UK R&B' },
    { title: 'Doja', artist: 'Central Cee', genre: 'UK Rap' },
    { title: 'Boy’s a liar Pt. 2', artist: 'PinkPantheress & Ice Spice', genre: 'UK Pop' },
    { title: 'Houdini', artist: 'Dua Lipa', genre: 'UK Pop' },
    { title: 'Training Season', artist: 'Dua Lipa', genre: 'UK Pop' },
    { title: 'As It Was', artist: 'Harry Styles', genre: 'UK Pop' },
  ],
  jpop_japan: [
    { title: 'Shibuya Crossing', artist: 'Vaundy', genre: 'J-Pop' },
    { title: 'Midnight Yamanote', artist: 'Official HIGE DANDism', genre: 'J-Pop' },
    { title: 'Neon Shinjuku', artist: 'King Gnu', genre: 'J-Rock' },
    { title: 'Tokyo Breeze', artist: 'imase', genre: 'J-Pop' },
    { title: 'Kyoto Dusk', artist: 'Mrs. GREEN APPLE', genre: 'J-Pop' },
    { title: 'Roppongi Groove', artist: 'iri', genre: 'J-R&B' },
    { title: 'NIGHT DANCER', artist: 'imase', genre: 'J-Pop' },
    { title: 'Yoru ni Kakeru (夜に駆ける)', artist: 'YOASOBI', genre: 'J-Pop' },
    { title: 'Pretender', artist: 'Official HIGE DANDism', genre: 'J-Pop' },
    { title: 'SPECIALZ', artist: 'King Gnu', genre: 'J-Rock' },
    { title: 'Kick Back', artist: 'Kenshi Yonezu', genre: 'J-Rock' },
    { title: 'Lemon', artist: 'Kenshi Yonezu', genre: 'J-Pop' },
    { title: 'Kaiju no Hanauta', artist: 'Vaundy', genre: 'J-Pop' },
    { title: 'Lilac (ライラック)', artist: 'Mrs. GREEN APPLE', genre: 'J-Pop' },
    { title: 'Que Sera Sera', artist: 'Mrs. GREEN APPLE', genre: 'J-Pop' },
    { title: 'New Genesis (新時代)', artist: 'Ado', genre: 'J-Pop' },
  ],
};

function stableSeedHash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Xác định bản phát hành là dự án nhiều bài (Mixtape / Album / EP hoặc có từ 2 track trở lên)
 * để xếp hạng dự án tại BXH Album / Mixtape riêng, đồng thời tách từng track vào BXH Ca khúc.
 */
export function isMultiTrackProjectRelease(
  rel: Pick<ShowbizMusicRelease, 'releaseType' | 'tracks'> | null | undefined,
): boolean {
  if (!rel) return false;
  if (
    rel.releaseType === 'mixtape' ||
    rel.releaseType === 'album' ||
    rel.releaseType === 'ep'
  ) {
    return true;
  }
  return Array.isArray(rel.tracks) && rel.tracks.length >= 2;
}

export function getMusicReleaseProjectLabel(
  releaseType?: ShowbizMusicReleaseType,
): string {
  switch (releaseType) {
    case 'mixtape':
      return 'Mixtape';
    case 'album':
      return 'Album';
    case 'ep':
      return 'EP';
    case 'mv':
      return 'MV Official';
    case 'demo':
      return 'Demo';
    case 'live':
      return 'Live';
    default:
      return 'Single';
  }
}

/**
 * Bảo đảm mỗi track trong Mixtape / Album / EP có chỉ số stream & lượt xem độc lập,
 * bám sát tổng chỉ số của dự án mà không gom 3 bài thành 1 cục.
 */
export function ensureReleasePerTrackStats(
  rel: ShowbizMusicRelease,
): ShowbizReleaseTrackItem[] {
  const tracks = Array.isArray(rel.tracks) ? rel.tracks : [];
  if (tracks.length === 0) return [];

  const totalStreams = Math.max(0, Math.round(rel.spotifyStreams || 0));
  const totalDaily = Math.max(
    0,
    Math.round(
      rel.spotifyDailyStreams ||
        (totalStreams > 0 ? totalStreams * 0.14 : (rel.viewsCount || 0) * 0.12),
    ),
  );
  const totalViews = Math.max(0, Math.round(rel.viewsCount || 0));

  const weights = tracks.map((tr, idx) => {
    const h = stableSeedHash(`${rel.id}_${tr.id}_${tr.title}_${idx}`);
    const leadBoost = idx === 0 ? 1.28 : idx === 1 ? 1.08 : 0.96;
    const featBoost = tr.featuredArtist?.trim() ? 1.18 : 1.0;
    const naturalVar = 0.84 + ((h % 35) / 100);
    return leadBoost * featBoost * naturalVar;
  });
  const weightSum = weights.reduce((s, w) => s + w, 0) || 1;

  const existingStreamsSum = tracks.reduce(
    (s, tr) => s + (typeof tr.spotifyStreams === 'number' && tr.spotifyStreams > 0 ? tr.spotifyStreams : 0),
    0,
  );
  const existingDailySum = tracks.reduce(
    (s, tr) => s + (typeof tr.spotifyDailyStreams === 'number' && tr.spotifyDailyStreams > 0 ? tr.spotifyDailyStreams : 0),
    0,
  );
  const existingViewsSum = tracks.reduce(
    (s, tr) => s + (typeof tr.viewsCount === 'number' && tr.viewsCount > 0 ? tr.viewsCount : 0),
    0,
  );

  const allHaveStreams =
    existingStreamsSum > 0 &&
    tracks.every((tr) => typeof tr.spotifyStreams === 'number' && tr.spotifyStreams > 0);
  const allHaveDaily =
    existingDailySum > 0 &&
    tracks.every((tr) => typeof tr.spotifyDailyStreams === 'number' && tr.spotifyDailyStreams > 0);
  const allHaveViews =
    existingViewsSum > 0 &&
    tracks.every((tr) => typeof tr.viewsCount === 'number' && tr.viewsCount > 0);

  const streamsScale =
    allHaveStreams && totalStreams > existingStreamsSum
      ? totalStreams / existingStreamsSum
      : 1;
  const dailyScale =
    allHaveDaily && totalDaily > existingDailySum
      ? totalDaily / existingDailySum
      : 1;
  const viewsScale =
    allHaveViews && totalViews > existingViewsSum
      ? totalViews / existingViewsSum
      : 1;

  return tracks.map((tr, idx) => {
    const share = weights[idx] / weightSum;
    const trackStreams = allHaveStreams
      ? Math.max(1, Math.round((tr.spotifyStreams || 0) * streamsScale))
      : Math.max(
          tr.spotifyStreams || 0,
          totalStreams > 0 ? Math.max(1, Math.round(totalStreams * share)) : 0,
        );
    const trackDaily = allHaveDaily
      ? Math.max(1, Math.round((tr.spotifyDailyStreams || 0) * dailyScale))
      : Math.max(
          tr.spotifyDailyStreams || 0,
          totalDaily > 0 ? Math.max(1, Math.round(totalDaily * share)) : 0,
        );
    const trackViews = allHaveViews
      ? Math.max(1, Math.round((tr.viewsCount || 0) * viewsScale))
      : Math.max(
          tr.viewsCount || 0,
          totalViews > 0 ? Math.max(1, Math.round(totalViews * share)) : 0,
        );
    return {
      ...tr,
      spotifyStreams: trackStreams,
      spotifyDailyStreams: Math.min(trackStreams || trackDaily, trackDaily),
      viewsCount: trackViews,
    };
  });
}

interface RawAlbumSeed {
  title: string;
  artist: string;
  genre: string;
  trackCount: number;
  releaseType: 'album' | 'mixtape' | 'ep';
  dailyStreams: number;
  totalStreams: number;
}

const GLOBAL_ALBUM_SEEDS: ReadonlyArray<RawAlbumSeed> = [
  { title: 'GNX', artist: 'Kendrick Lamar', genre: 'West Coast Hip-Hop', trackCount: 12, releaseType: 'album', dailyStreams: 28_400_000, totalStreams: 3_420_000_000 },
  { title: 'DeBÍ TiRAR MáS FOToS', artist: 'Bad Bunny', genre: 'Latin / Reggaeton', trackCount: 17, releaseType: 'album', dailyStreams: 26_100_000, totalStreams: 2_980_000_000 },
  { title: 'SOS Deluxe: LANA', artist: 'SZA', genre: 'R&B / Alt-R&B', trackCount: 38, releaseType: 'album', dailyStreams: 22_900_000, totalStreams: 6_410_000_000 },
  { title: 'HIT ME HARD AND SOFT', artist: 'Billie Eilish', genre: 'Alt-Pop', trackCount: 10, releaseType: 'album', dailyStreams: 21_600_000, totalStreams: 4_850_000_000 },
  { title: 'Short n\' Sweet', artist: 'Sabrina Carpenter', genre: 'Pop', trackCount: 12, releaseType: 'album', dailyStreams: 20_400_000, totalStreams: 4_120_000_000 },
  { title: 'MUSIC', artist: 'Playboi Carti', genre: 'Rage / Trap', trackCount: 30, releaseType: 'album', dailyStreams: 19_800_000, totalStreams: 1_960_000_000 },
  { title: 'Hurry Up Tomorrow', artist: 'The Weeknd', genre: 'R&B / Synth-Pop', trackCount: 22, releaseType: 'album', dailyStreams: 18_900_000, totalStreams: 2_310_000_000 },
  { title: 'THE TORTURED POETS DEPARTMENT', artist: 'Taylor Swift', genre: 'Pop / Synth-Pop', trackCount: 31, releaseType: 'album', dailyStreams: 18_200_000, totalStreams: 6_890_000_000 },
  { title: 'CHROMAKOPIA', artist: 'Tyler, The Creator', genre: 'Alternative Hip-Hop', trackCount: 14, releaseType: 'album', dailyStreams: 16_700_000, totalStreams: 2_540_000_000 },
  { title: 'UTOPIA', artist: 'Travis Scott', genre: 'Trap / Psychedelic Rap', trackCount: 19, releaseType: 'album', dailyStreams: 15_900_000, totalStreams: 5_210_000_000 },
  { title: 'MAYHEM', artist: 'Lady Gaga', genre: 'Pop / Dance', trackCount: 14, releaseType: 'album', dailyStreams: 15_200_000, totalStreams: 1_780_000_000 },
  { title: 'rosie', artist: 'ROSÉ', genre: 'Pop / Ballad', trackCount: 12, releaseType: 'album', dailyStreams: 14_600_000, totalStreams: 2_690_000_000 },
  { title: 'Ruby', artist: 'JENNIE', genre: 'Pop / Hip-Hop / R&B', trackCount: 15, releaseType: 'album', dailyStreams: 14_100_000, totalStreams: 1_640_000_000 },
  { title: 'Alter Ego', artist: 'LISA', genre: 'Pop / Rap', trackCount: 15, releaseType: 'album', dailyStreams: 13_400_000, totalStreams: 1_510_000_000 },
  { title: 'WE DON\'T TRUST YOU', artist: 'Future & Metro Boomin', genre: 'Trap / Hip-Hop', trackCount: 17, releaseType: 'album', dailyStreams: 12_800_000, totalStreams: 2_890_000_000 },
  { title: 'BRAT', artist: 'Charli xcx', genre: 'Hyperpop / Club', trackCount: 15, releaseType: 'album', dailyStreams: 11_900_000, totalStreams: 2_420_000_000 },
  { title: 'The Rise and Fall of a Midwest Princess', artist: 'Chappell Roan', genre: 'Pop / Synth-Pop', trackCount: 14, releaseType: 'album', dailyStreams: 11_400_000, totalStreams: 2_840_000_000 },
  { title: 'HARDSTONE PSYCHO', artist: 'Don Toliver', genre: 'Trap / Cloudrap', trackCount: 16, releaseType: 'album', dailyStreams: 10_600_000, totalStreams: 1_920_000_000 },
  { title: 'A Great Chaos', artist: 'Ken Carson', genre: 'Rage / Trap', trackCount: 18, releaseType: 'album', dailyStreams: 9_800_000, totalStreams: 1_680_000_000 },
  { title: 'MIXTAPE PLUTO', artist: 'Future', genre: 'Trap / Mixtape', trackCount: 17, releaseType: 'mixtape', dailyStreams: 9_300_000, totalStreams: 1_190_000_000 },
  { title: 'DAYS BEFORE RODEO', artist: 'Travis Scott', genre: 'Trap / Mixtape', trackCount: 12, releaseType: 'mixtape', dailyStreams: 8_900_000, totalStreams: 1_450_000_000 },
  { title: '2093', artist: 'Yeat', genre: 'Rage / Experimental', trackCount: 22, releaseType: 'album', dailyStreams: 8_400_000, totalStreams: 1_320_000_000 },
  { title: 'For All The Dogs', artist: 'Drake', genre: 'Hip-Hop / R&B', trackCount: 23, releaseType: 'album', dailyStreams: 8_100_000, totalStreams: 3_620_000_000 },
  { title: 'Blonde', artist: 'Frank Ocean', genre: 'Alt-R&B / Indie', trackCount: 17, releaseType: 'album', dailyStreams: 7_800_000, totalStreams: 7_250_000_000 },
  { title: 'eternal sunshine', artist: 'Ariana Grande', genre: 'Pop / R&B', trackCount: 13, releaseType: 'album', dailyStreams: 7_500_000, totalStreams: 2_910_000_000 },
  { title: 'GUTS', artist: 'Olivia Rodrigo', genre: 'Pop Rock / Alt', trackCount: 12, releaseType: 'album', dailyStreams: 7_200_000, totalStreams: 3_480_000_000 },
  { title: 'american dream', artist: '21 Savage', genre: 'Trap / Hip-Hop', trackCount: 15, releaseType: 'album', dailyStreams: 6_800_000, totalStreams: 2_010_000_000 },
  { title: 'COWBOY CARTER', artist: 'Beyoncé', genre: 'Country / Pop', trackCount: 27, releaseType: 'album', dailyStreams: 6_400_000, totalStreams: 2_380_000_000 },
  { title: 'good kid, m.A.A.d city', artist: 'Kendrick Lamar', genre: 'West Coast Hip-Hop', trackCount: 12, releaseType: 'album', dailyStreams: 6_100_000, totalStreams: 8_940_000_000 },
  { title: 'ASTROWORLD', artist: 'Travis Scott', genre: 'Trap / Cloudrap', trackCount: 17, releaseType: 'album', dailyStreams: 5_900_000, totalStreams: 9_450_000_000 },
  { title: 'Graduation', artist: 'Kanye West', genre: 'Hip-Hop', trackCount: 13, releaseType: 'album', dailyStreams: 5_700_000, totalStreams: 9_120_000_000 },
  { title: 'If You\'re Reading This It\'s Too Late', artist: 'Drake', genre: 'Hip-Hop / Mixtape', trackCount: 17, releaseType: 'mixtape', dailyStreams: 5_400_000, totalStreams: 5_640_000_000 },
  { title: 'Live.Love.A$AP', artist: 'A$AP Rocky', genre: 'Cloudrap / Mixtape', trackCount: 16, releaseType: 'mixtape', dailyStreams: 5_100_000, totalStreams: 2_180_000_000 },
  { title: 'Whole Lotta Red', artist: 'Playboi Carti', genre: 'Rage / Trap', trackCount: 24, releaseType: 'album', dailyStreams: 4_900_000, totalStreams: 4_720_000_000 },
  { title: 'Die Lit', artist: 'Playboi Carti', genre: 'Trap / Cloudrap', trackCount: 19, releaseType: 'album', dailyStreams: 4_600_000, totalStreams: 4_190_000_000 },
  { title: 'House of Balloons', artist: 'The Weeknd', genre: 'Alt-R&B / Mixtape', trackCount: 9, releaseType: 'mixtape', dailyStreams: 4_350_000, totalStreams: 3_120_000_000 },
  { title: '1999', artist: 'Joey Bada$$', genre: 'Boom Bap / Mixtape', trackCount: 15, releaseType: 'mixtape', dailyStreams: 4_100_000, totalStreams: 1_960_000_000 },
  { title: 'Acid Rap', artist: 'Chance the Rapper', genre: 'Hip-Hop / Mixtape', trackCount: 13, releaseType: 'mixtape', dailyStreams: 3_850_000, totalStreams: 1_740_000_000 },
  { title: 'Faces', artist: 'Mac Miller', genre: 'Cloudrap / Mixtape', trackCount: 24, releaseType: 'mixtape', dailyStreams: 3_620_000, totalStreams: 1_890_000_000 },
  { title: 'ALLIGATOR BITES NEVER HEAL', artist: 'Doechii', genre: 'Hip-Hop / Mixtape', trackCount: 19, releaseType: 'mixtape', dailyStreams: 3_510_000, totalStreams: 1_120_000_000 },
];

const REGIONAL_EXTRA_ALBUM_SEEDS: Record<ShowbizRegionId, ReadonlyArray<RawAlbumSeed>> = {
  us_west_global: [
    { title: 'Blue Lips', artist: 'ScHoolboy Q', genre: 'West Coast Hip-Hop', trackCount: 18, releaseType: 'album', dailyStreams: 4_400_000, totalStreams: 940_000_000 },
    { title: 'Dark Times', artist: 'Vince Staples', genre: 'West Coast Hip-Hop', trackCount: 13, releaseType: 'album', dailyStreams: 3_950_000, totalStreams: 780_000_000 },
    { title: 'MUSTARD: Faith Of A Mustard Seed', artist: 'Mustard', genre: 'West Coast Hip-Hop', trackCount: 14, releaseType: 'album', dailyStreams: 3_700_000, totalStreams: 690_000_000 },
    { title: 'Crenshaw', artist: 'Nipsey Hussle', genre: 'West Coast / Mixtape', trackCount: 21, releaseType: 'mixtape', dailyStreams: 3_420_000, totalStreams: 840_000_000 },
    { title: 'My Krazy Life', artist: 'YG', genre: 'West Coast Hip-Hop', trackCount: 14, releaseType: 'album', dailyStreams: 3_250_000, totalStreams: 1_310_000_000 },
    { title: 'The Chronic', artist: 'Dr. Dre', genre: 'West Coast Hip-Hop', trackCount: 16, releaseType: 'album', dailyStreams: 3_120_000, totalStreams: 2_650_000_000 },
  ],
  us_east_global: [
    { title: 'Might Delete Later', artist: 'J. Cole', genre: 'East Coast / Mixtape', trackCount: 12, releaseType: 'mixtape', dailyStreams: 4_550_000, totalStreams: 960_000_000 },
    { title: 'B4.DA.$$', artist: 'Joey Bada$$', genre: 'East Coast Hip-Hop', trackCount: 17, releaseType: 'album', dailyStreams: 3_640_000, totalStreams: 1_180_000_000 },
    { title: 'Pink Friday 2', artist: 'Nicki Minaj', genre: 'Hip-Hop / Pop', trackCount: 22, releaseType: 'album', dailyStreams: 4_120_000, totalStreams: 1_890_000_000 },
    { title: 'Meet The Woo 2', artist: 'Pop Smoke', genre: 'NY Drill / Mixtape', trackCount: 13, releaseType: 'mixtape', dailyStreams: 3_880_000, totalStreams: 2_340_000_000 },
  ],
  global_international: [
    { title: 'Radical Optimism', artist: 'Dua Lipa', genre: 'Pop / Dance', trackCount: 11, releaseType: 'album', dailyStreams: 5_200_000, totalStreams: 1_640_000_000 },
    { title: 'Mañana Será Bonito', artist: 'KAROL G', genre: 'Latin Pop', trackCount: 17, releaseType: 'album', dailyStreams: 5_850_000, totalStreams: 4_720_000_000 },
    { title: 'Moon Music', artist: 'Coldplay', genre: 'Pop Rock', trackCount: 10, releaseType: 'album', dailyStreams: 4_750_000, totalStreams: 1_190_000_000 },
    { title: 'LUNGU BOY', artist: 'Asake', genre: 'Afrobeats', trackCount: 15, releaseType: 'album', dailyStreams: 4_200_000, totalStreams: 980_000_000 },
  ],
  kpop_korea: [
    { title: 'Übermensch', artist: 'G-DRAGON', genre: 'K-Pop / Hip-Hop', trackCount: 8, releaseType: 'album', dailyStreams: 12_400_000, totalStreams: 1_340_000_000 },
    { title: 'Whiplash - The 5th Mini Album', artist: 'aespa', genre: 'K-Pop / Hyperpop', trackCount: 6, releaseType: 'ep', dailyStreams: 11_800_000, totalStreams: 1_520_000_000 },
    { title: 'Armageddon - The 1st Album', artist: 'aespa', genre: 'K-Pop / Synth', trackCount: 10, releaseType: 'album', dailyStreams: 10_900_000, totalStreams: 1_940_000_000 },
    { title: 'Get Up', artist: 'NewJeans', genre: 'K-Pop / Jersey Club', trackCount: 6, releaseType: 'ep', dailyStreams: 10_400_000, totalStreams: 2_680_000_000 },
    { title: 'BORN PINK', artist: 'BLACKPINK', genre: 'K-Pop / Hip-Hop', trackCount: 8, releaseType: 'album', dailyStreams: 9_900_000, totalStreams: 3_450_000_000 },
    { title: 'SPILL THE FEELS', artist: 'SEVENTEEN', genre: 'K-Pop / Pop', trackCount: 6, releaseType: 'ep', dailyStreams: 9_100_000, totalStreams: 1_190_000_000 },
    { title: 'The Winning', artist: 'IU', genre: 'K-Ballad / Pop', trackCount: 5, releaseType: 'ep', dailyStreams: 8_700_000, totalStreams: 1_410_000_000 },
    { title: 'Band Aid', artist: 'DAY6', genre: 'K-Rock / Band', trackCount: 8, releaseType: 'ep', dailyStreams: 8_200_000, totalStreams: 1_120_000_000 },
    { title: 'ATE', artist: 'Stray Kids', genre: 'K-Pop / Trap', trackCount: 8, releaseType: 'ep', dailyStreams: 7_900_000, totalStreams: 1_640_000_000 },
    { title: 'GOLDEN', artist: 'Jung Kook', genre: 'Pop / R&B', trackCount: 11, releaseType: 'album', dailyStreams: 7_600_000, totalStreams: 4_850_000_000 },
    { title: 'MUSE', artist: 'Jimin', genre: 'K-Pop / Pop', trackCount: 7, releaseType: 'album', dailyStreams: 7_400_000, totalStreams: 2_760_000_000 },
    { title: 'DRIP', artist: 'BABYMONSTER', genre: 'K-Pop / Hip-Hop', trackCount: 9, releaseType: 'album', dailyStreams: 6_900_000, totalStreams: 980_000_000 },
    { title: 'I SWAY', artist: '(G)I-DLE', genre: 'K-Pop', trackCount: 4, releaseType: 'ep', dailyStreams: 6_400_000, totalStreams: 820_000_000 },
    { title: 'CRAZY', artist: 'LE SSERAFIM', genre: 'K-Pop / Club', trackCount: 5, releaseType: 'ep', dailyStreams: 6_100_000, totalStreams: 910_000_000 },
  ],
  vpop_vietnam: [
    { title: 'Bảo Tàng Của Nuối Tiếc', artist: 'Vũ.', genre: 'V-Pop / Ballad / Indie', trackCount: 10, releaseType: 'album', dailyStreams: 2_450_000, totalStreams: 280_000_000 },
    { title: 'LOI CHOI: The Neo Pop Punk', artist: 'Wren Evans', genre: 'V-Pop / Alt-Pop', trackCount: 11, releaseType: 'album', dailyStreams: 2_180_000, totalStreams: 340_000_000 },
    { title: 'Ai Cũng Phải Bắt Đầu Từ Đâu Đó', artist: 'HIEUTHUHAI', genre: 'V-Rap / Hip-Hop', trackCount: 13, releaseType: 'album', dailyStreams: 2_050_000, totalStreams: 310_000_000 },
    { title: 'ái', artist: 'tlinh', genre: 'V-R&B / Pop', trackCount: 12, releaseType: 'album', dailyStreams: 1_920_000, totalStreams: 295_000_000 },
    { title: 'Đánh Đổi', artist: 'Obito', genre: 'V-Rap / Cloudrap', trackCount: 20, releaseType: 'album', dailyStreams: 1_840_000, totalStreams: 265_000_000 },
    { title: 'Bật Nó Lên', artist: 'SOOBIN', genre: 'V-R&B / Pop', trackCount: 10, releaseType: 'album', dailyStreams: 1_760_000, totalStreams: 220_000_000 },
    { title: '99%', artist: 'MCK', genre: 'V-Rap / Trap', trackCount: 16, releaseType: 'album', dailyStreams: 1_710_000, totalStreams: 390_000_000 },
    { title: 'FLVR', artist: 'tlinh & Low G', genre: 'V-Rap / EP', trackCount: 5, releaseType: 'ep', dailyStreams: 1_580_000, totalStreams: 145_000_000 },
    { title: 'm-tp M-TP', artist: 'Sơn Tùng M-TP', genre: 'V-Pop', trackCount: 18, releaseType: 'album', dailyStreams: 1_520_000, totalStreams: 520_000_000 },
    { title: '421', artist: 'Karik', genre: 'V-Rap / Hip-Hop', trackCount: 14, releaseType: 'album', dailyStreams: 1_360_000, totalStreams: 175_000_000 },
    { title: 'L2K Mixtape', artist: 'Low G', genre: 'V-Rap / Mixtape', trackCount: 9, releaseType: 'mixtape', dailyStreams: 1_280_000, totalStreams: 162_000_000 },
    { title: 'Từng Ngày Như Mãi Mãi', artist: 'buitruonglinh', genre: 'V-Pop / Ballad', trackCount: 10, releaseType: 'album', dailyStreams: 1_190_000, totalStreams: 158_000_000 },
  ],
  uk_europe: [
    { title: 'CAN\'T RUSH GREATNESS', artist: 'Central Cee', genre: 'UK Drill / Rap', trackCount: 17, releaseType: 'album', dailyStreams: 9_800_000, totalStreams: 1_120_000_000 },
    { title: '23', artist: 'Central Cee', genre: 'UK Drill / Mixtape', trackCount: 15, releaseType: 'mixtape', dailyStreams: 6_400_000, totalStreams: 1_940_000_000 },
    { title: 'My 21st Century Blues', artist: 'RAYE', genre: 'UK R&B / Pop', trackCount: 15, releaseType: 'album', dailyStreams: 5_900_000, totalStreams: 1_780_000_000 },
    { title: 'ten days', artist: 'Fred again..', genre: 'UK Electronic', trackCount: 10, releaseType: 'album', dailyStreams: 5_400_000, totalStreams: 980_000_000 },
    { title: 'We\'re All Alone in This Together', artist: 'Dave', genre: 'UK Rap', trackCount: 12, releaseType: 'album', dailyStreams: 4_800_000, totalStreams: 1_850_000_000 },
  ],
  jpop_japan: [
    { title: 'LOST CORNER', artist: 'Kenshi Yonezu', genre: 'J-Pop / Alt', trackCount: 20, releaseType: 'album', dailyStreams: 8_900_000, totalStreams: 1_620_000_000 },
    { title: 'THE BOOK 3', artist: 'YOASOBI', genre: 'J-Pop', trackCount: 10, releaseType: 'ep', dailyStreams: 8_400_000, totalStreams: 2_380_000_000 },
    { title: 'HELP EVER HURT NEVER', artist: 'Fujii Kaze', genre: 'J-R&B / City Pop', trackCount: 11, releaseType: 'album', dailyStreams: 7_600_000, totalStreams: 2_190_000_000 },
    { title: 'Replica', artist: 'Vaundy', genre: 'J-Rock / Pop', trackCount: 35, releaseType: 'album', dailyStreams: 7_100_000, totalStreams: 1_940_000_000 },
    { title: 'ANTENNA', artist: 'Mrs. GREEN APPLE', genre: 'J-Pop / Rock', trackCount: 13, releaseType: 'album', dailyStreams: 6_800_000, totalStreams: 1_780_000_000 },
  ],
};

/**
 * Xây dựng BXH Spotify thực tế (Global 100, Regional 100, Viral 50, Genre 100, Albums/Mixtapes 100).
 * QUY TẮC TÁCH BXH ALBUM / MIXTAPE & CHỐNG GOM CỤC:
 * - Bản Mixtape / Album / EP nhiều bài KHÔNG bị đẩy gom 1 cục vào BXH Ca khúc (Global/Regional/Viral/Genre).
 * - Thay vào đó:
 *   1) Chính bản Mixtape / Album / EP xếp hạng riêng tại bảng `albums_100` (BXH Album / Mixtape).
 *   2) Từng bài (track) bên trong Mixtape / Album / EP có chỉ số stream riêng và tranh hạng độc lập trên các BXH Ca khúc!
 */
export function buildRegionSpotifyCharts(
  state: ArkState,
  phone: ShowbizPhoneState,
): Record<ShowbizSpotifyChartId, ShowbizSpotifyChartEntry[]> {
  const region = resolveShowbizRegion(state, phone);
  const meta = getShowbizRegionMeta(region);
  const releases = (phone.musicReleases || []).filter(
    (r) => !r.distributedPlatforms || r.distributedPlatforms.includes('spotify'),
  );

  const buildBoard = (
    board: Exclude<ShowbizSpotifyChartId, 'albums_100'>,
    targetCount: number,
    cutoffDaily: number,
    scaleFactor: number,
    genreFilter?: string,
  ): ShowbizSpotifyChartEntry[] => {
    const rawList: RawTrackSeed[] = [];
    const seenKeys = new Set<string>();

    const pushUnique = (item: RawTrackSeed, dailyScale: number) => {
      const key = `${item.title.toLowerCase()}__${item.artist.toLowerCase()}`;
      if (seenKeys.has(key)) return;
      seenKeys.add(key);
      rawList.push({
        ...item,
        dailyStreams: Math.max(cutoffDaily, Math.round(item.dailyStreams * dailyScale)),
      });
    };

    if (board === 'regional_100' || board === 'viral_50') {
      const localBoost =
        region === 'kpop_korea'
          ? 0.42
          : region === 'vpop_vietnam'
            ? 0.32
            : board === 'viral_50'
              ? 0.35
              : scaleFactor;
      for (const s of REGIONAL_EXTRA_TRACK_SEEDS[region] || []) {
        pushUnique(s, localBoost);
      }
    }

    const shouldSkipGlobalBulk =
      board === 'regional_100' && region === 'kpop_korea' && rawList.length >= 45;
    if (!shouldSkipGlobalBulk) {
      for (const s of GLOBAL_SPOTIFY_TRACK_SEEDS) {
        if (genreFilter && !s.genre.toLowerCase().includes(genreFilter)) continue;
        pushUnique(s, scaleFactor);
      }
    }

    const fillers = EXTRA_CATALOG_TITLES[region] || EXTRA_CATALOG_TITLES.us_west_global;
    let idx = 0;
    const MAX_FILL_ITERS = 4000;
    while (rawList.length < targetCount && fillers.length > 0 && idx < MAX_FILL_ITERS) {
      const base = fillers[idx % fillers.length];
      const cycle = Math.floor(idx / fillers.length) + 1;
      const versionTag =
        cycle === 1
          ? ''
          : cycle === 2
            ? ' (Deluxe)'
            : cycle === 3
              ? ' (Live Session)'
              : cycle === 4
                ? ' (Remix)'
                : ` (Vol. ${cycle})`;
      const title = `${base.title}${versionTag}`;
      const key = `${title.toLowerCase()}__${base.artist.toLowerCase()}`;
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        const remaining = targetCount - rawList.length;
        const daily = Math.round(cutoffDaily + remaining * (cutoffDaily * 0.016));
        rawList.push({
          title,
          artist: base.artist,
          genre: base.genre,
          dailyStreams: daily,
          totalStreams: Math.round(daily * (42 + (idx % 90))),
        });
      }
      idx += 1;
    }

    // Strict Anti-Privilege + Split Multi-Track rule:
    // Multi-track Mixtape / Album / EP projects NEVER enter song charts as one lumped blob;
    // each individual track competes independently with its own daily streams!
    const qualifyingMcTracks: Array<ShowbizSpotifyChartEntry> = [];
    for (const rel of releases) {
      const daysSinceRelease = Math.max(
        1,
        Math.round((Date.now() - rel.createdAt) / 86_400_000) + 1,
      );
      const isProject = isMultiTrackProjectRelease(rel);

      if (isProject) {
        const tracks = ensureReleasePerTrackStats(rel);
        const projLabel = getMusicReleaseProjectLabel(rel.releaseType);
        for (const tr of tracks) {
          const trackDaily = Math.max(
            0,
            Math.round(
              tr.spotifyDailyStreams ||
                (tr.spotifyStreams ? tr.spotifyStreams * 0.14 : 0),
            ),
          );
          if (trackDaily >= cutoffDaily) {
            qualifyingMcTracks.push({
              id: `sp_${board}_mc_${rel.id}_${tr.id}`,
              board,
              rank: targetCount,
              prevRank: targetCount + 4,
              peakRank: tr.spotifyPeakRank || targetCount,
              daysOnChart: daysSinceRelease,
              title: tr.title,
              artist: rel.artistName,
              dailyStreams: trackDaily,
              totalStreams: Math.max(
                trackDaily,
                Math.round(tr.spotifyStreams || trackDaily),
              ),
              genre: tr.genre || rel.genre || 'Pop',
              region,
              isStoryArtist: true,
              isMcTrack: true,
              releaseId: rel.id,
              trackId: tr.id,
              parentReleaseTitle: rel.title,
              releaseType: rel.releaseType,
              ...(tr.featuredArtist || rel.featuringArtist
                ? { featuringArtist: tr.featuredArtist || rel.featuringArtist }
                : {}),
              ...(rel.coverThumbData || rel.coverAvatarData
                ? { coverThumbData: rel.coverThumbData || rel.coverAvatarData }
                : {}),
              storyNote: `Track #${tr.trackNumber} trích từ ${projLabel} "${rel.title}"`,
            });
          }
        }
        continue;
      }

      const daily =
        typeof rel.spotifyDailyStreams === 'number' && rel.spotifyDailyStreams > 0
          ? Math.round(rel.spotifyDailyStreams)
          : Math.round((rel.spotifyStreams || rel.viewsCount || 0) * 0.14);
      if (daily >= cutoffDaily) {
        qualifyingMcTracks.push({
          id: `sp_${board}_mc_${rel.id}`,
          board,
          rank: targetCount,
          prevRank: targetCount + 4,
          peakRank: targetCount,
          daysOnChart: daysSinceRelease,
          title: rel.title,
          artist: rel.artistName,
          dailyStreams: daily,
          totalStreams: Math.max(
            daily,
            Math.round(rel.spotifyStreams || rel.viewsCount || daily),
          ),
          genre: rel.genre || 'Pop',
          region,
          isStoryArtist: true,
          isMcTrack: true,
          releaseId: rel.id,
          releaseType: rel.releaseType,
          ...(rel.featuringArtist ? { featuringArtist: rel.featuringArtist } : {}),
          ...(rel.coverThumbData || rel.coverAvatarData
            ? { coverThumbData: rel.coverThumbData || rel.coverAvatarData }
            : {}),
          storyNote: 'Đủ mốc stream thực tế để góp mặt trên BXH Spotify',
        });
      }
    }

    const entries: ShowbizSpotifyChartEntry[] = rawList.slice(0, targetCount).map((item, i) => {
      const h = stableSeedHash(`${board}_${region}_${item.title}_${i}`);
      const deltaShift = (h % 5) - 2;
      return {
        id: `sp_${board}_${region}_${i + 1}`,
        board,
        rank: i + 1,
        prevRank: Math.max(1, Math.min(targetCount, i + 1 + deltaShift)),
        peakRank: Math.max(1, i + 1 - (h % 3)),
        daysOnChart: 4 + (h % 140),
        title: item.title,
        artist: item.artist,
        dailyStreams: item.dailyStreams,
        totalStreams: item.totalStreams,
        genre: item.genre,
        region,
      };
    });

    const combined = [...entries, ...qualifyingMcTracks];
    combined.sort((a, b) => b.dailyStreams - a.dailyStreams);

    return combined.slice(0, targetCount).map((item, i) => ({
      ...item,
      rank: i + 1,
      peakRank: Math.min(item.peakRank || i + 1, i + 1),
    }));
  };

  const regionScale =
    region === 'vpop_vietnam'
      ? 0.08
      : region === 'kpop_korea'
        ? 0.14
        : region === 'jpop_japan'
          ? 0.18
          : region === 'uk_europe'
            ? 0.22
            : 0.42;

  const buildAlbumsBoard = (): ShowbizSpotifyChartEntry[] => {
    const targetCount = 100;
    const albumCutoffDaily = Math.max(
      120_000,
      Math.round(meta.spotifyRegional100CutoffDaily * 0.9),
    );
    const rawAlbums: RawAlbumSeed[] = [];
    const seen = new Set<string>();

    const pushAlbum = (seed: RawAlbumSeed, scale = 1) => {
      const key = `${seed.title.toLowerCase()}__${seed.artist.toLowerCase()}`;
      if (seen.has(key)) return;
      seen.add(key);
      rawAlbums.push({
        ...seed,
        dailyStreams: Math.max(albumCutoffDaily, Math.round(seed.dailyStreams * scale)),
      });
    };

    const localAlbumBoost =
      region === 'vpop_vietnam'
        ? 1.4
        : region === 'kpop_korea'
          ? 1.25
          : 1.0;
    for (const s of REGIONAL_EXTRA_ALBUM_SEEDS[region] || []) {
      pushAlbum(s, localAlbumBoost);
    }
    const globalScaleForAlbums =
      region === 'vpop_vietnam'
        ? 0.22
        : region === 'kpop_korea'
          ? 0.48
          : region === 'jpop_japan'
            ? 0.55
            : 1.0;
    for (const s of GLOBAL_ALBUM_SEEDS) {
      pushAlbum(s, globalScaleForAlbums);
    }

    const basePool = [...rawAlbums];
    let idx = 0;
    while (rawAlbums.length < targetCount && basePool.length > 0 && idx < 1500) {
      const base = basePool[idx % basePool.length];
      const cycle = Math.floor(idx / basePool.length) + 1;
      const edition =
        cycle === 1
          ? ' (Deluxe Edition)'
          : cycle === 2
            ? ' (Collector\'s Tape)'
            : cycle === 3
              ? ' (Live Album)'
              : ` (Vol. ${cycle})`;
      const title = `${base.title}${edition}`;
      const key = `${title.toLowerCase()}__${base.artist.toLowerCase()}`;
      if (!seen.has(key)) {
        seen.add(key);
        const remaining = targetCount - rawAlbums.length;
        const daily = Math.round(albumCutoffDaily + remaining * (albumCutoffDaily * 0.045));
        rawAlbums.push({
          ...base,
          title,
          trackCount: Math.max(4, base.trackCount + (cycle === 1 ? 3 : 0)),
          dailyStreams: daily,
          totalStreams: Math.round(daily * (55 + (idx % 95))),
        });
      }
      idx += 1;
    }

    const qualifyingMcAlbums: ShowbizSpotifyChartEntry[] = [];
    for (const rel of releases) {
      if (!isMultiTrackProjectRelease(rel)) continue;
      const tracks = ensureReleasePerTrackStats(rel);
      const summedDaily =
        tracks.length > 0
          ? tracks.reduce((s, tr) => s + (tr.spotifyDailyStreams || 0), 0)
          : Math.round(rel.spotifyDailyStreams || (rel.spotifyStreams || rel.viewsCount || 0) * 0.14);
      const summedTotal =
        tracks.length > 0
          ? tracks.reduce((s, tr) => s + (tr.spotifyStreams || 0), 0)
          : Math.round(rel.spotifyStreams || rel.viewsCount || summedDaily);
      const daily = Math.max(Math.round(rel.spotifyDailyStreams || 0), Math.round(summedDaily));
      const total = Math.max(Math.round(rel.spotifyStreams || 0), Math.round(summedTotal), daily);
      const hasStoryAlbumRank =
        typeof rel.albumChartCurrentRank === 'number' && rel.albumChartCurrentRank >= 1;
      if (daily >= albumCutoffDaily || hasStoryAlbumRank) {
        const trackCount = Math.max(tracks.length, 1);
        const projLabel = getMusicReleaseProjectLabel(rel.releaseType);
        qualifyingMcAlbums.push({
          id: `sp_albums_100_mc_${rel.id}`,
          board: 'albums_100',
          rank: rel.spotifyAlbumRank || rel.albumChartCurrentRank || targetCount,
          prevRank: (rel.spotifyAlbumRank || targetCount) + 2,
          peakRank: rel.spotifyAlbumPeakRank || rel.albumChartPeakRank || targetCount,
          daysOnChart: Math.max(1, Math.round((Date.now() - rel.createdAt) / 86_400_000) + 1),
          title: rel.title,
          artist: rel.artistName,
          dailyStreams: hasStoryAlbumRank ? Math.max(daily, albumCutoffDaily) : daily,
          totalStreams: total,
          genre: rel.genre || 'Pop',
          region,
          isStoryArtist: true,
          isMcTrack: true,
          releaseId: rel.id,
          trackCount,
          releaseType: rel.releaseType,
          ...(rel.featuringArtist ? { featuringArtist: rel.featuringArtist } : {}),
          ...(rel.coverThumbData || rel.coverAvatarData
            ? { coverThumbData: rel.coverThumbData || rel.coverAvatarData }
            : {}),
          storyNote: `${projLabel} (${trackCount} bài) · Các track được tách stream độc lập trên BXH Ca khúc`,
        });
      }
    }

    const entries: ShowbizSpotifyChartEntry[] = rawAlbums.slice(0, targetCount).map((item, i) => {
      const h = stableSeedHash(`albums_100_${region}_${item.title}_${i}`);
      const deltaShift = (h % 5) - 2;
      return {
        id: `sp_albums_100_${region}_${i + 1}`,
        board: 'albums_100',
        rank: i + 1,
        prevRank: Math.max(1, Math.min(targetCount, i + 1 + deltaShift)),
        peakRank: Math.max(1, i + 1 - (h % 3)),
        daysOnChart: 5 + (h % 180),
        title: item.title,
        artist: item.artist,
        dailyStreams: item.dailyStreams,
        totalStreams: item.totalStreams,
        genre: item.genre,
        region,
        trackCount: item.trackCount,
        releaseType: item.releaseType,
      };
    });

    const combined = [...entries, ...qualifyingMcAlbums];
    combined.sort((a, b) => b.dailyStreams - a.dailyStreams);

    return combined.slice(0, targetCount).map((item, i) => ({
      ...item,
      rank: i + 1,
      peakRank: Math.min(item.peakRank || i + 1, i + 1),
    }));
  };

  return {
    global_100: buildBoard(
      'global_100',
      100,
      meta.spotifyGlobal100CutoffDaily,
      1,
    ),
    regional_100: buildBoard(
      'regional_100',
      100,
      meta.spotifyRegional100CutoffDaily,
      regionScale,
    ),
    viral_50: buildBoard(
      'viral_50',
      50,
      meta.spotifyViral50CutoffDaily,
      regionScale * 0.45,
    ),
    genre_100: buildBoard(
      'genre_100',
      100,
      meta.spotifyGenre100CutoffDaily,
      0.34,
      region === 'kpop_korea' ? 'pop' : 'hip-hop',
    ),
    albums_100: buildAlbumsBoard(),
  };
}

/**
 * Xây dựng BXH Billboard Hot 100 / Regional Top 100 đủ 100 vị trí (#1 -> #100) bám đúng khu vực.
 * KHÔNG tự ý đẩy Main lên top nếu chưa đủ sức hút thực tế.
 */
export function buildRegionMusicChartTop100(
  board: ShowbizMusicChartBoard,
  region: ShowbizRegionId,
): ShowbizMusicChartEntry[] {
  const cacheKey = `${board}::${region}`;
  const cached = MUSIC_CHART_TOP100_CACHE.get(cacheKey);
  if (cached) {
    return cached.map((entry) => ({ ...entry }));
  }

  if (board === 'albums') {
    const albumPool: RawAlbumSeed[] = [];
    const seenAlbum = new Set<string>();
    const pushSeed = (s: RawAlbumSeed, scale = 1) => {
      const key = `${s.title.toLowerCase()}__${s.artist.toLowerCase()}`;
      if (seenAlbum.has(key)) return;
      seenAlbum.add(key);
      albumPool.push({
        ...s,
        dailyStreams: Math.max(150_000, Math.round(s.dailyStreams * scale)),
      });
    };

    const localScale =
      region === 'vpop_vietnam' ? 1.5 : region === 'kpop_korea' ? 1.3 : 1.0;
    for (const s of REGIONAL_EXTRA_ALBUM_SEEDS[region] || []) {
      pushSeed(s, localScale);
    }
    const globalScale =
      region === 'vpop_vietnam'
        ? 0.28
        : region === 'kpop_korea'
          ? 0.55
          : 1.0;
    for (const s of GLOBAL_ALBUM_SEEDS) {
      pushSeed(s, globalScale);
    }

    const baseSeeds = [...albumPool];
    let idx = 0;
    while (albumPool.length < 100 && baseSeeds.length > 0 && idx < 1500) {
      const base = baseSeeds[idx % baseSeeds.length];
      const cycle = Math.floor(idx / baseSeeds.length) + 1;
      const edition =
        cycle === 1
          ? ' (Deluxe Edition)'
          : cycle === 2
            ? ' (Tape Edition)'
            : cycle === 3
              ? ' (Anniversary Ver.)'
              : ` (Vol. ${cycle})`;
      const title = `${base.title}${edition}`;
      const key = `${title.toLowerCase()}__${base.artist.toLowerCase()}`;
      if (!seenAlbum.has(key)) {
        seenAlbum.add(key);
        const remaining = 100 - albumPool.length;
        const daily = Math.round(280_000 + remaining * 18_500);
        albumPool.push({
          ...base,
          title,
          trackCount: Math.max(4, base.trackCount + (cycle === 1 ? 3 : 0)),
          dailyStreams: daily,
          totalStreams: Math.round(daily * (60 + (idx % 100))),
        });
      }
      idx += 1;
    }

    albumPool.sort((a, b) => b.dailyStreams - a.dailyStreams);
    const builtAlbums: ShowbizMusicChartEntry[] = albumPool.slice(0, 100).map((item, i) => {
      const rank = i + 1;
      const h = stableSeedHash(`albums_${region}_${item.title}_${rank}`);
      const prevRank = Math.max(1, Math.min(100, rank + ((h % 5) - 2)));
      const weeklyUnits = Math.max(8_000, Math.round((item.dailyStreams * 7) / 1_250));
      return {
        id: `albums_${region}_${rank}`,
        board: 'albums',
        rank,
        prevRank,
        peakRank: Math.max(1, rank - (h % 4)),
        weeksOnChart: 1 + (h % 48),
        title: item.title,
        artist: item.artist,
        isStoryArtist: false,
        streamsLabel: `${formatCompactCountDot(weeklyUnits)} units · ${item.trackCount} bài`,
        trendScore: Math.max(35, Math.round(99 - i * 0.62)),
        trackCount: item.trackCount,
        releaseType: item.releaseType,
      };
    });
    MUSIC_CHART_TOP100_CACHE.set(cacheKey, builtAlbums);
    return builtAlbums.map((entry) => ({ ...entry }));
  }

  const isBillboardWeekly = board === 'billboard';
  const isBillboardDaily = board === 'billboard_daily';
  const isBillboard = isBillboardWeekly || isBillboardDaily;
  const isMelonKorea = !isBillboard && region === 'kpop_korea';
  const isStrongLocalBoard =
    !isBillboard && (region === 'kpop_korea' || region === 'vpop_vietnam' || region === 'jpop_japan');

  // Melon Top 100 (Hàn Quốc) phản ánh thuần nhạc Hàn Quốc / K-Pop / K-Ballad / OST / Collab — KHÔNG đổ danh sách US-Global vào
  const pool: RawTrackSeed[] = isBillboard
    ? [...GLOBAL_SPOTIFY_TRACK_SEEDS, ...(REGIONAL_EXTRA_TRACK_SEEDS.us_west_global || [])]
    : isMelonKorea
      ? [...(REGIONAL_EXTRA_TRACK_SEEDS.kpop_korea || [])]
      : isStrongLocalBoard
        ? [
            ...(REGIONAL_EXTRA_TRACK_SEEDS[region] || []).map((t) => ({
              ...t,
              dailyStreams: Math.round(t.dailyStreams * 2.6),
            })),
            ...GLOBAL_SPOTIFY_TRACK_SEEDS.slice(0, 12).map((t) => ({
              ...t,
              dailyStreams: Math.round(t.dailyStreams * 0.22),
            })),
          ]
        : [...(REGIONAL_EXTRA_TRACK_SEEDS[region] || []), ...GLOBAL_SPOTIFY_TRACK_SEEDS];

  const seen = new Set<string>();
  const unique: RawTrackSeed[] = [];
  for (const item of pool) {
    const key = `${item.title.toLowerCase()}__${item.artist.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(item);
  }

  const fillers =
    isBillboard
      ? EXTRA_CATALOG_TITLES.us_west_global
      : EXTRA_CATALOG_TITLES[region] || EXTRA_CATALOG_TITLES.us_west_global;

  const lowestSeedDaily =
    unique.length > 0
      ? Math.min(...unique.map((u) => u.dailyStreams))
      : 500_000;

  let idx = 0;
  const MAX_FILL_ITERS = 4000;
  while (unique.length < 100 && fillers.length > 0 && idx < MAX_FILL_ITERS) {
    const base = fillers[idx % fillers.length];
    const cycle = Math.floor(idx / fillers.length) + 1;
    const title =
      cycle === 1
        ? base.title
        : cycle === 2
          ? `${base.title} (Acoustic Ver.)`
          : cycle === 3
            ? `${base.title} (Live Ver.)`
            : cycle === 4
              ? `${base.title} (Remastered)`
              : `${base.title} (Session #${cycle})`;
    const key = `${title.toLowerCase()}__${base.artist.toLowerCase()}`;
    if (!seen.has(key)) {
      seen.add(key);
      const remaining = 100 - unique.length;
      const fillerDaily = isMelonKorea
        ? Math.max(
            135_000,
            Math.round(
              Math.min(lowestSeedDaily - 12_000, 480_000) *
                (0.32 + (remaining / 50) * 0.65),
            ),
          )
        : Math.round(
            Math.min(450_000, Math.max(120_000, lowestSeedDaily * 0.85)) +
              remaining * 6_500,
          );
      unique.push({
        title,
        artist: base.artist,
        genre: base.genre,
        dailyStreams: fillerDaily,
        totalStreams: Math.round(fillerDaily * (85 + (idx % 120))),
      });
    }
    idx += 1;
  }

  unique.sort((a, b) => b.dailyStreams - a.dailyStreams);

  const built = unique.slice(0, 100).map((item, i) => {
    const rank = i + 1;
    const h = stableSeedHash(`${board}_${region}_${item.title}_${rank}`);
    const prevRank = Math.max(1, Math.min(100, rank + ((h % 5) - 2)));
    const dailyStreams = Math.max(85_000, Math.round(item.dailyStreams));
    const weeklyStreams = Math.round(dailyStreams * 7);

    // Tạo mức stream chu kỳ trước sát thực tế (tăng/giảm -7.5% .. +8.5%) cho Billboard Ngày
    const rawPctBias = (((h % 161) - 75) / 1000); // -0.075 .. +0.085
    const prevDailyStreams = Math.max(
      70_000,
      Math.round(dailyStreams / (1 + rawPctBias)),
    );
    const streamDelta = dailyStreams - prevDailyStreams;
    const streamDeltaPct =
      prevDailyStreams > 0
        ? Number(((streamDelta / prevDailyStreams) * 100).toFixed(1))
        : 0;
    const h2 = stableSeedHash(`hist_${item.title}_${rank}`);
    const p1 = Math.max(60_000, Math.round(prevDailyStreams * (0.94 + ((h2 % 13) / 100))));
    const p2 = Math.max(60_000, Math.round(prevDailyStreams * (0.96 + (((h2 >> 3) % 9) / 100))));
    const streamHistory = [p1, p2, prevDailyStreams, dailyStreams];
    const daysOnChart = 2 + (h % 140);

    const streamsLabel = isBillboardDaily
      ? `${formatCompactCountDot(dailyStreams)}/ngày`
      : isBillboardWeekly
        ? `${formatCompactCountDot(weeklyStreams)} streams`
        : region === 'kpop_korea'
          ? `${formatCompactCountDot(Math.round(dailyStreams * 0.165))} ULs`
          : `${formatCompactCountDot(dailyStreams)}/ngày`;
    return {
      id: `${board}_${region}_${rank}`,
      board,
      rank,
      prevRank,
      peakRank: Math.max(1, rank - (h % 4)),
      weeksOnChart: 1 + (h % 36),
      daysOnChart,
      title: item.title,
      artist: item.artist,
      isStoryArtist: false,
      streamsLabel,
      dailyStreams,
      ...(isBillboardDaily
        ? {
            prevDailyStreams,
            streamDelta,
            streamDeltaPct,
            streamHistory,
          }
        : {}),
      trendScore: Math.max(35, Math.round(99 - i * 0.62)),
    };
  });
  MUSIC_CHART_TOP100_CACHE.set(cacheKey, built);
  return built.map((entry) => ({
    ...entry,
    ...(entry.streamHistory ? { streamHistory: [...entry.streamHistory] } : {}),
  }));
}

// ============================================================================
// 5. 4-BAR LISTENING PRESETS & LYRIC-GROUNDED COMMENT EXTRACTION
// ============================================================================

export interface ShowbizLyricBarPreset {
  id: ShowbizLyricBarPresetId;
  label: string;
  shortLabel: string;
  barRange: string;
  vibeHint: string;
}

export const SHOWBIZ_LYRIC_BAR_PRESETS: ReadonlyArray<ShowbizLyricBarPreset> = [
  {
    id: 'intro_4',
    label: 'Intro · 4 Bar Mở Màn',
    shortLabel: 'Intro (4 Bar)',
    barRange: 'Bar 1–4',
    vibeHint: 'Tạo không khí, chất giọng mở đầu & dấu ấn riêng',
  },
  {
    id: 'verse1_4',
    label: 'Verse 1 · 4 Bar Khai Cuộc',
    shortLabel: 'Verse 1 (4 Bar)',
    barRange: 'Bar 5–8',
    vibeHint: 'Flow kể chuyện, nhịp chữ & hình ảnh mở lớp',
  },
  {
    id: 'pre_chorus_4',
    label: 'Pre-Chorus · 4 Bar Đẩy Nhịp',
    shortLabel: 'Pre-Chorus (4 Bar)',
    barRange: 'Bar 9–12',
    vibeHint: 'Chuyển cảm xúc, dồn lực trước đoạn cao trào',
  },
  {
    id: 'hook_4',
    label: 'Hook / Chorus · 4 Bar Điệp Khúc',
    shortLabel: 'Hook (4 Bar)',
    barRange: 'Bar 13–16',
    vibeHint: 'Đoạn bắt tai nhất, dễ cắt clip & lặp lại nhất',
  },
  {
    id: 'bridge_4',
    label: 'Bridge · 4 Bar Đổi Nhịp / Switch-Up',
    shortLabel: 'Bridge (4 Bar)',
    barRange: 'Bar 17–20',
    vibeHint: 'Cú bẻ beat, cao trào cảm xúc hoặc punchline đắt giá',
  },
  {
    id: 'outro_4',
    label: 'Outro · 4 Bar Kết Lắng',
    shortLabel: 'Outro (4 Bar)',
    barRange: '4 Bar cuối',
    vibeHint: 'Dư âm đọng lại sau khi nhạc tắt',
  },
];

export interface ParsedFourBarBlock {
  index: number;
  presetId: ShowbizLyricBarPresetId;
  label: string;
  lines: string[];
  text: string;
}

/**
 * Tách toàn bộ lời bài hát (Full Lyrics) thành các cụm 4 bar (4 dòng) để người chơi & NPC nghe thử từng đoạn.
 */
export function sliceLyricsIntoFourBarBlocks(
  rawLyrics?: string,
): ParsedFourBarBlock[] {
  const cleanedLines = String(rawLyrics || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !/^\[.*\]$/.test(line));

  if (cleanedLines.length === 0) return [];

  const blocks: ParsedFourBarBlock[] = [];
  const presetOrder: ShowbizLyricBarPresetId[] = [
    'intro_4',
    'verse1_4',
    'pre_chorus_4',
    'hook_4',
    'bridge_4',
    'outro_4',
  ];

  for (let i = 0; i < cleanedLines.length; i += 4) {
    const chunk = cleanedLines.slice(i, i + 4);
    const blockIdx = blocks.length;
    const presetId =
      i + 4 >= cleanedLines.length && blocks.length >= 2
        ? 'outro_4'
        : presetOrder[Math.min(blockIdx, presetOrder.length - 1)];
    const presetMeta =
      SHOWBIZ_LYRIC_BAR_PRESETS.find((p) => p.id === presetId) ||
      SHOWBIZ_LYRIC_BAR_PRESETS[0];
    blocks.push({
      index: blockIdx,
      presetId,
      label: `Cụm ${blockIdx + 1} · ${presetMeta.shortLabel} (Bar ${i + 1}–${i + chunk.length})`,
      lines: chunk,
      text: chunk.join('\n'),
    });
  }
  return blocks;
}

/**
 * Trích xuất đúng 4 bar theo preset đã chọn từ toàn bộ lời bài hát.
 */
export function resolveActiveFourBarFocus(
  rawLyrics?: string,
  presetId?: ShowbizLyricBarPresetId,
): string {
  const blocks = sliceLyricsIntoFourBarBlocks(rawLyrics);
  if (blocks.length === 0) return '';
  if (!presetId) return blocks[0].text;
  const exact = blocks.find((b) => b.presetId === presetId);
  if (exact) return exact.text;
  if (presetId === 'outro_4') return blocks[blocks.length - 1].text;
  if (presetId === 'hook_4') return blocks[Math.min(1, blocks.length - 1)].text;
  return blocks[0].text;
}

export interface LyricTrackQuoteSummary {
  trackNumber: number;
  title: string;
  presetLabel: string;
  quote: string;
  concept?: string;
}

export interface LyricAnalysisSummary {
  hasLyrics: boolean;
  focusPresetLabel: string;
  focusLines: string[];
  highlightedQuotes: string[];
  trackQuotes: LyricTrackQuoteSummary[];
  moodTags: string[];
  detectedLanguage: 'en' | 'vi' | 'mixed';
}

/**
 * Phân tích thực tế lời bài hát + đoạn 4 bar đang nghe (hỗ trợ cả Single lẫn EP đa track)
 * để bình luận cộng đồng / NPC bám sát đúng từng ca khúc & câu chữ.
 */
export function analyzeReleaseLyrics(
  release: Pick<
    ShowbizMusicRelease,
    | 'lyrics'
    | 'lyricBarPresetId'
    | 'lyricBarFocusText'
    | 'description'
    | 'genre'
    | 'tracks'
  >,
): LyricAnalysisSummary {
  const presetMeta =
    SHOWBIZ_LYRIC_BAR_PRESETS.find((p) => p.id === release.lyricBarPresetId) ||
    SHOWBIZ_LYRIC_BAR_PRESETS[3]; // Hook default

  const tracks = Array.isArray(release.tracks) ? release.tracks : [];
  const trackQuotes: LyricTrackQuoteSummary[] = [];

  for (const tr of tracks) {
    const trPreset =
      SHOWBIZ_LYRIC_BAR_PRESETS.find((p) => p.id === tr.lyricBarPresetId) ||
      SHOWBIZ_LYRIC_BAR_PRESETS[3];
    const trFocusRaw =
      (tr.lyricBarFocusText || '').trim() ||
      resolveActiveFourBarFocus(tr.lyrics, tr.lyricBarPresetId);
    const trFocusLines = trFocusRaw
      .split(/\r?\n/)
      .map((l) => l.trim().replace(/^["'“”]+|["'“”]+$/g, ''))
      .filter((l) => l.length >= 4);
    const trFallbackLine = String(tr.lyrics || '')
      .split(/\r?\n/)
      .map((l) => l.trim().replace(/^["'“”]+|["'“”]+$/g, ''))
      .find((l) => l.length >= 6 && !/^\[.*\]$/.test(l));
    const bestQuote = trFocusLines[0] || trFallbackLine || '';
    if (bestQuote || (tr.title || '').trim()) {
      trackQuotes.push({
        trackNumber: tr.trackNumber,
        title: (tr.title || `Track ${tr.trackNumber}`).trim(),
        presetLabel: trPreset.shortLabel,
        quote: bestQuote,
        concept: (tr.description || '').trim() || undefined,
      });
    }
  }

  const focusText =
    (release.lyricBarFocusText || '').trim() ||
    resolveActiveFourBarFocus(release.lyrics, release.lyricBarPresetId) ||
    trackQuotes.find((t) => t.quote)?.quote ||
    '';

  const focusLines = focusText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 4);

  const combinedTrackLyrics = tracks
    .map((t) => t.lyrics || '')
    .filter(Boolean)
    .join('\n');

  const allLines = String(release.lyrics || combinedTrackLyrics || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length >= 6 && !/^\[.*\]$/.test(l));

  const perTrackLinePool = trackQuotes
    .map((t) => t.quote)
    .filter((q) => q.length >= 4);

  const quotePool =
    perTrackLinePool.length > 0
      ? [...perTrackLinePool, ...focusLines]
      : focusLines.length > 0
        ? focusLines
        : allLines;

  const seenQ = new Set<string>();
  const highlightedQuotes: string[] = [];
  for (const raw of quotePool) {
    const clean = raw.replace(/^["'“”]+|["'“”]+$/g, '').trim();
    const key = clean.toLowerCase();
    if (clean.length < 4 || seenQ.has(key)) continue;
    seenQ.add(key);
    highlightedQuotes.push(clean);
    if (highlightedQuotes.length >= 6) break;
  }

  const fullText = [
    release.lyrics || '',
    release.description || '',
    ...tracks.map((t) => `${t.title} ${t.description || ''} ${t.lyrics || ''}`),
  ].join(' ');
  const hasViChars = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(
    fullText,
  );
  const hasEnWords = /\b(the|night|city|love|lights|drive|ocean|coast|heart|dream|rain|money|crown|fire|fade|stay|away|midnight|sky|gold)\b/i.test(
    fullText,
  );
  const detectedLanguage: 'en' | 'vi' | 'mixed' =
    hasViChars && hasEnWords ? 'mixed' : hasViChars ? 'vi' : 'en';

  const moodTags: string[] = [];
  if (/(midnight|night|đêm|khuya|neon|rain|mưa|shadow|dark|bóng tối)/i.test(fullText)) {
    moodTags.push('không khí đêm muộn giàu điện ảnh');
  }
  if (/(coast|ocean|biển|highway|drive|sunset|la|california|lái xe|phố)/i.test(fullText)) {
    moodTags.push('vibe chạy xe ven biển / Bờ Tây');
  }
  if (/(heart|love|miss|tears|yêu|nhớ|vỡ|buồn|alone|cô đơn)/i.test(fullText)) {
    moodTags.push('tự sự giàu cảm xúc');
  }
  if (/(crown|top|grind|money|win|king|fire|boss|chiến|đỉnh|vương miện)/i.test(fullText)) {
    moodTags.push('khí chất tự tin, punchline sắc');
  }
  if (moodTags.length === 0) {
    moodTags.push(`chất ${release.genre || 'âm nhạc'} rất riêng`);
  }

  return {
    hasLyrics: highlightedQuotes.length > 0,
    focusPresetLabel: presetMeta.label,
    focusLines,
    highlightedQuotes,
    trackQuotes,
    moodTags,
    detectedLanguage,
  };
}

// ============================================================================
// 6. FOREIGN ARTIST FILTER & MILLION-SUB MILESTONE EVALUATOR
// ============================================================================

export const MILLION_SUB_TARGET = 1_000_000;

export interface SubMilestoneStatus {
  inTop100: boolean;
  reachedMillionSubs: boolean;
  /** Nhãn ngắn gọn thay cho thứ hạng ảo (VD: "Hạng #12/100" | "Mục tiêu triệu sub" | "Mục tiêu Top 100") */
  badgeLabel: string;
  /** Mô tả ngắn gọn tiến độ thực tế */
  detailLabel: string;
  targetSubs: number;
  remainingSubs: number;
  progressPct: number;
}

const VN_DOMESTIC_CREATOR_RE =
  /(sơn\s*tùng|son\s*tung|độ\s*mixi|do\s*mixi|mixigaming|hieuthuhai|đen\s*vâu|den\s*vau|spacespeakers|spacepeakers|soobin|tlinh|wren\s*evans|faptv|vtv\s*giải\s*trí|kenh14|kênh\s*14|minh\s*khoa\s*mixing|linh\s*chi\s*acoustic|cris\s*devil\s*gamer|xemesis|pewpew|viruss|hòa\s*minzy|hoa\s*minzy|trấn\s*thành|tran\s*thanh|jack\s*-?\s*j97|quang\s*hùng\s*masterd|rhyder|low\s*g|b\s*ray|mck\b|obito\b|amee\b|mỹ\s*tâm|my\s*tam|hà\s*anh\s*tuấn|v-?pop|showbiz\s*việt|việt\s*nam\s*trending)/i;

const KR_DOMESTIC_ONLY_RE =
  /(sbs\s*inkigayo|mbckpop|kbs\s*kpop|mnet\s*k-?pop|1thek|dingo\s*music|melon\s*top\s*100|genie\s*chart|bugs\s*chart|dispatch\s*kr|soompi|allkpop|chimchakman|tzuyang\s*kr|workman\s*kr|psick\s*univ)/i;

const JP_DOMESTIC_ONLY_RE =
  /(nhk\s*music|oricon|niconico|hikakintv|hajime\s*syacho|fischer['’]s|tokai\s*onair|comdot|j-?pop\s*chart|tower\s*records\s*jp)/i;

const UK_DOMESTIC_ONLY_RE =
  /(grm\s*daily|link\s*up\s*tv|sbtv\s*uk|bbc\s*radio\s*1\s*live|official\s*uk\s*singles)/i;

/**
 * Kiểm tra xem tên nghệ sĩ / kênh / hãng / tin tức có thuộc nhóm "ngoại lai lạc khu vực"
 * so với môi trường/khu vực bối cảnh hiện tại hay không.
 */
export function isForeignCreatorForRegion(
  text: string,
  region: ShowbizRegionId,
): boolean {
  const sample = String(text || '').trim();
  if (!sample) return false;

  // 1. Nghệ sĩ / streamer / báo giải trí nội địa Việt Nam chỉ hợp với thị trường vpop_vietnam
  if (region !== 'vpop_vietnam' && VN_DOMESTIC_CREATOR_RE.test(sample)) {
    return true;
  }

  // 2. Kênh phát sóng / tạp chí nội địa Hàn Quốc không trộn vào US / UK / VN / JP
  if (
    region !== 'kpop_korea' &&
    region !== 'global_international' &&
    KR_DOMESTIC_ONLY_RE.test(sample)
  ) {
    return true;
  }

  // 3. Kênh nội địa Nhật Bản không trộn vào US / UK / VN / KR
  if (
    region !== 'jpop_japan' &&
    region !== 'global_international' &&
    JP_DOMESTIC_ONLY_RE.test(sample)
  ) {
    return true;
  }

  // 4. Kênh đường phố / phát sóng nội địa Anh không trộn vào VN / KR / JP
  if (
    (region === 'vpop_vietnam' ||
      region === 'kpop_korea' ||
      region === 'jpop_japan') &&
    UK_DOMESTIC_ONLY_RE.test(sample)
  ) {
    return true;
  }

  return false;
}

/**
 * Đánh giá trạng thái cột mốc sub thực tế cho Main hoặc NPC truyện:
 * - Nếu đã lọt Top 100 thực sự: hiển thị đúng thứ hạng #1..#100.
 * - Nếu chưa đủ chỉ số vào Top 100 và dưới 1.000.000 sub: hiển thị trạng thái "Mục tiêu triệu sub"
 *   thay vì tạo thứ hạng ảo.
 * - Nếu đã vượt 1M sub nhưng vẫn dưới ngưỡng #100 khu vực: hiển thị "Mục tiêu Top 100 (Triệu sub)".
 */
export function evaluateSubMilestoneStatus(
  subscribers: number,
  cutoffSubs: number,
  rankInTop100: number | null,
): SubMilestoneStatus {
  const subs = Math.max(0, Math.round(Number.isFinite(subscribers) ? subscribers : 0));
  const safeCutoff = Math.max(
    MILLION_SUB_TARGET,
    Math.round(Number.isFinite(cutoffSubs) ? cutoffSubs : MILLION_SUB_TARGET),
  );

  if (typeof rankInTop100 === 'number' && rankInTop100 >= 1 && rankInTop100 <= 100) {
    return {
      inTop100: true,
      reachedMillionSubs: subs >= MILLION_SUB_TARGET,
      badgeLabel: `Hạng #${rankInTop100}/100`,
      detailLabel: `Đang giữ hạng #${rankInTop100}/100 với ${formatCompactCountDot(subs)} sub`,
      targetSubs: safeCutoff,
      remainingSubs: 0,
      progressPct: 100,
    };
  }

  if (subs < MILLION_SUB_TARGET) {
    const remaining = Math.max(1, MILLION_SUB_TARGET - subs);
    const pct = Math.max(
      1,
      Math.min(99, Math.round((subs / MILLION_SUB_TARGET) * 100)),
    );
    return {
      inTop100: false,
      reachedMillionSubs: false,
      badgeLabel: 'Mục tiêu triệu sub',
      detailLabel: `Mục tiêu triệu sub (${formatCompactCountDot(subs)} / 1M · còn thiếu ${formatCompactCountDot(remaining)} sub; ngưỡng Top 100: ${formatCompactCountDot(safeCutoff)})`,
      targetSubs: MILLION_SUB_TARGET,
      remainingSubs: remaining,
      progressPct: pct,
    };
  }

  const remainingToTop100 = Math.max(1, safeCutoff - subs + 1);
  const pct = Math.max(
    5,
    Math.min(99, Math.round((subs / safeCutoff) * 100)),
  );
  return {
    inTop100: false,
    reachedMillionSubs: true,
    badgeLabel: 'Mục tiêu Top 100',
    detailLabel: `Đã đạt triệu sub (${formatCompactCountDot(subs)}) · còn thiếu ${formatCompactCountDot(remainingToTop100)} sub để vượt mốc #100 (${formatCompactCountDot(safeCutoff)})`,
    targetSubs: safeCutoff,
    remainingSubs: remainingToTop100,
    progressPct: pct,
  };
}

// ============================================================================
// 7. OUT-OF-BAND DIAGNOSTICS ENGINE (FOR COMPACT IN-GAME FIX ASSISTANT)
// ============================================================================

export type ShowbizDiagnosticSeverity = 'ok' | 'warn' | 'error';

export interface ShowbizDiagnosticItem {
  id:
    | 'region_mismatch'
    | 'chart_privilege_or_size'
    | 'spotify_missing'
    | 'currency_assets'
    | 'junk_data'
    | 'news_balance';
  title: string;
  severity: ShowbizDiagnosticSeverity;
  detail: string;
  canAutoFix: boolean;
}

export function runShowbizDiagnostics(
  state: ArkState,
  phone: ShowbizPhoneState,
): ShowbizDiagnosticItem[] {
  const region = resolveShowbizRegion(state, phone);
  const meta = getShowbizRegionMeta(region);
  const items: ShowbizDiagnosticItem[] = [];

  // 1. Check Region Mismatch & Foreign Artists across ALL charts/news/trending
  const ytList = phone.youtubeSubLeaderboard || [];
  const newsList = phone.newsArticles || [];
  const trendingList = phone.trendingVideos || [];
  const billboardList = phone.economy?.billboard || [];
  const regionalChartList = phone.economy?.melon || [];

  const foreignYtCount = ytList.filter(
    (ch) =>
      !ch.isMain &&
      (isForeignCreatorForRegion(`${ch.name} ${ch.handle} ${ch.category || ''}`, region) ||
        (ch.region && ch.region !== region)),
  ).length;
  const foreignNewsCount = newsList.filter((a) =>
    isForeignCreatorForRegion(`${a.sourceOutlet} ${a.headline}`, region),
  ).length;
  const foreignTrendingCount = trendingList.filter((v) =>
    isForeignCreatorForRegion(`${v.channelName} ${v.title}`, region),
  ).length;
  const foreignMusicChartCount = [...billboardList, ...regionalChartList].filter(
    (e) =>
      !e.isStoryArtist &&
      isForeignCreatorForRegion(`${e.artist} ${e.title}`, region),
  ).length;

  const totalForeignCount =
    foreignYtCount + foreignNewsCount + foreignTrendingCount + foreignMusicChartCount;

  items.push({
    id: 'region_mismatch',
    title: `Môi trường & Lọc ngoại lai (${meta.shortLabel})`,
    severity: totalForeignCount > 0 ? 'error' : 'ok',
    detail:
      totalForeignCount > 0
        ? `Phát hiện ${totalForeignCount} mục nghệ sĩ/kênh/tin ngoại lai lệch khỏi bối cảnh ${meta.label} — bấm sửa để tự động lọc và tái cấu trúc.`
        : `Hệ sinh thái BXH, streamer, nghệ sĩ và tin tức đang sạch, khớp khu vực ${meta.label}.`,
    canAutoFix: totalForeignCount > 0,
  });

  // 2. Check 1-100 Size & Anti-Privilege Violation (no fake ranks for under-threshold)
  const mainYtEntry = ytList.find((c) => c.isMain);
  const mainSubs = phone.creatorStats?.youtubeSubscribers ?? 0;
  const privilegeViolation = Boolean(
    mainYtEntry && mainSubs < meta.youtubeTop100CutoffSubs,
  );
  const incompleteYoutube = ytList.length < 100;
  const incompleteCharts =
    billboardList.length < 100 || regionalChartList.length < 100;

  items.push({
    id: 'chart_privilege_or_size',
    title: 'BXH 1–100 & Trạng thái Mục tiêu triệu sub',
    severity: privilegeViolation
      ? 'error'
      : incompleteYoutube || incompleteCharts
        ? 'warn'
        : 'ok',
    detail: privilegeViolation
      ? `Main đang bị gán thứ hạng ảo trong Top 100 dù chỉ có ${formatCompactCountDot(mainSubs)} sub (nên hiển thị "Mục tiêu triệu sub" cho tới mốc #100 là ${formatCompactCountDot(meta.youtubeTop100CutoffSubs)}).`
      : incompleteYoutube || incompleteCharts
        ? `BXH chưa đủ 100 vị trí (YouTube: ${ytList.length}/100, Billboard: ${billboardList.length}/100).`
        : `Đủ 100 vị trí sạch theo vùng và không gán thứ hạng ảo (mốc #100 YT: ${formatCompactCountDot(meta.youtubeTop100CutoffSubs)}).`,
    canAutoFix: privilegeViolation || incompleteYoutube || incompleteCharts,
  });

  // 3. Spotify 1-100 Charts
  const spGlobalCount = phone.spotifyCharts?.global_100?.length || 0;
  const spRegCount = phone.spotifyCharts?.regional_100?.length || 0;
  items.push({
    id: 'spotify_missing',
    title: 'Dữ liệu Spotify 1–100',
    severity: spGlobalCount < 100 || spRegCount < 100 ? 'warn' : 'ok',
    detail:
      spGlobalCount < 100 || spRegCount < 100
        ? `Bảng Spotify chưa được khởi tạo đủ 100 vị trí (${spGlobalCount}/100 Global · ${spRegCount}/100 Khu vực).`
        : `Spotify Global 100, ${meta.spotifyRegionalLabel} & Viral 50 đã đồng bộ đầy đủ.`,
    canAutoFix: spGlobalCount < 100 || spRegCount < 100,
  });

  // 4. Currency & Assets consistency
  const econ = phone.economy;
  const badMoney =
    !econ ||
    !Number.isFinite(econ.personalBalanceUsd) ||
    !Number.isFinite(econ.companyBalanceUsd) ||
    econ.personalBalanceUsd < 0 ||
    econ.companyBalanceUsd < 0;
  const unsyncedPlayerAssets = Boolean(
    state.player?.assets &&
      ((state.player.assets.realEstate?.length || 0) > (econ?.realEstate?.length || 0) ||
        (state.player.assets.garage?.length || 0) > (econ?.garage?.length || 0)),
  );
  items.push({
    id: 'currency_assets',
    title: 'Tiền tệ & Tài sản riêng (BĐS · Garage)',
    severity: badMoney ? 'error' : unsyncedPlayerAssets ? 'warn' : 'ok',
    detail: badMoney
      ? 'Phát hiện số dư bị lỗi NaN hoặc âm trong Ngân hàng.'
      : unsyncedPlayerAssets
        ? 'BĐS / Garage từ hồ sơ nhân vật chưa đồng bộ hết vào Ngân hàng Showbiz.'
        : `Số dư cá nhân ${formatNumberDot(econ?.personalBalanceUsd || 0)} USD · ${econ?.realEstate?.length || 0} BĐS · ${econ?.garage?.length || 0} xe.`,
    canAutoFix: badMoney || unsyncedPlayerAssets,
  });

  // 5. News MC-centrism balance
  const mcNameLower = (state.player?.name || '').trim().toLowerCase();
  const mcHeavyNews =
    mcNameLower.length >= 2 &&
    newsList.length >= 3 &&
    newsList.filter((a) =>
      `${a.headline} ${a.subheadline}`.toLowerCase().includes(mcNameLower),
    ).length > Math.ceil(newsList.length * 0.5);

  items.push({
    id: 'news_balance',
    title: 'Cân bằng Tin tức & Thế giới Showbiz',
    severity: mcHeavyNews ? 'warn' : 'ok',
    detail: mcHeavyNews
      ? 'Quá nhiều bài báo xoay quanh Main khi chưa cần thiết — nên tái cân bằng thêm tin ngành & nghệ sĩ khác.'
      : `Báo Showbiz (${newsList.length} bài) phân bổ tự nhiên theo khu vực ${meta.shortLabel}.`,
    canAutoFix: mcHeavyNews,
  });

  return items;
}
