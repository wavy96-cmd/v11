import type {
  ArkState,
  ShowbizInstagramAccountCategory,
  ShowbizInstagramRankEntry,
  ShowbizPhoneState,
} from '../types/ark';
import { normalizeCharacterKey } from './characterUtils';
import { formatCompactCountDot } from './currencyFormat';
import { evaluateMainShowbizFame } from './showbizMediaEngine';
import { getShowbizMcProfile } from './showbizPhone';

export interface InstagramCategoryMeta {
  id: ShowbizInstagramAccountCategory;
  label: string;
  shortLabel: string;
  badgeClass: string;
  isMediaIndustry: boolean;
}

export function getInstagramCategoryMeta(
  category: ShowbizInstagramAccountCategory,
): InstagramCategoryMeta {
  switch (category) {
    case 'media_outlet':
      return {
        id: category,
        label: 'Báo chí & Kênh truyền thông',
        shortLabel: 'Truyền thông',
        badgeClass:
          'bg-amber-500/18 text-amber-100 ring-1 ring-inset ring-amber-400/35',
        isMediaIndustry: true,
      };
    case 'journalist_host':
      return {
        id: category,
        label: 'Phóng viên / Host / Nhà báo',
        shortLabel: 'Host · Nhà báo',
        badgeClass:
          'bg-cyan-500/18 text-cyan-100 ring-1 ring-inset ring-cyan-400/35',
        isMediaIndustry: true,
      };
    case 'artist':
      return {
        id: category,
        label: 'Nghệ sĩ âm nhạc',
        shortLabel: 'Nghệ sĩ',
        badgeClass:
          'bg-rose-500/18 text-rose-100 ring-1 ring-inset ring-rose-400/35',
        isMediaIndustry: false,
      };
    case 'actor':
      return {
        id: category,
        label: 'Diễn viên & Điện ảnh',
        shortLabel: 'Diễn viên',
        badgeClass:
          'bg-sky-500/18 text-sky-100 ring-1 ring-inset ring-sky-400/35',
        isMediaIndustry: false,
      };
    case 'athlete':
      return {
        id: category,
        label: 'Vận động viên & Thể thao',
        shortLabel: 'Thể thao',
        badgeClass:
          'bg-emerald-500/18 text-emerald-100 ring-1 ring-inset ring-emerald-400/35',
        isMediaIndustry: false,
      };
    default:
      return {
        id: 'creator_fashion',
        label: 'Creator & Thời trang',
        shortLabel: 'Creator',
        badgeClass:
          'bg-slate-500/22 text-slate-100 ring-1 ring-inset ring-slate-400/35',
        isMediaIndustry: false,
      };
  }
}

interface StableInstagramSeed {
  id: string;
  name: string;
  handle: string;
  category: ShowbizInstagramAccountCategory;
  roleNote: string;
  followers: number;
  countryOrMarket: string;
}

/**
 * Danh sách gốc 100 tài khoản Top Instagram Followers ổn định (không nhảy số loạn xạ theo lượt),
 * bao gồm đầy đủ nghệ sĩ, người nổi tiếng toàn cầu/châu Á, vận động viên, diễn viên, creator
 * và các đầu báo, kênh truyền thông, phóng viên, MC/Host có tầm ảnh hưởng lớn.
 */
export const STABLE_INSTAGRAM_TOP_100_SEEDS: StableInstagramSeed[] = [
  { id: 'ig_001', name: 'Cristiano Ronaldo', handle: '@cristiano', category: 'athlete', roleNote: 'Siêu sao bóng đá · Biểu tượng toàn cầu', followers: 652_000_000, countryOrMarket: 'Global' },
  { id: 'ig_002', name: 'Lionel Messi', handle: '@leomessi', category: 'athlete', roleNote: 'Nhà vô địch World Cup · Inter Miami', followers: 505_000_000, countryOrMarket: 'Global' },
  { id: 'ig_003', name: 'Selena Gomez', handle: '@selenagomez', category: 'artist', roleNote: 'Ca sĩ · Diễn viên · Rare Beauty', followers: 422_000_000, countryOrMarket: 'US' },
  { id: 'ig_004', name: 'Dwayne Johnson', handle: '@therock', category: 'actor', roleNote: 'Tài tử Hollywood · Nhà sản xuất', followers: 394_000_000, countryOrMarket: 'US' },
  { id: 'ig_005', name: 'Kylie Jenner', handle: '@kyliejenner', category: 'creator_fashion', roleNote: 'Doanh nhân thời trang · Kylie Cosmetics', followers: 393_000_000, countryOrMarket: 'US' },
  { id: 'ig_006', name: 'Ariana Grande', handle: '@arianagrande', category: 'artist', roleNote: 'Diva Pop · Grammy Winner', followers: 375_000_000, countryOrMarket: 'US' },
  { id: 'ig_007', name: 'Kim Kardashian', handle: '@kimkardashian', category: 'creator_fashion', roleNote: 'Ngôi sao truyền hình thực tế · SKIMS', followers: 357_000_000, countryOrMarket: 'US' },
  { id: 'ig_008', name: 'Beyoncé', handle: '@beyonce', category: 'artist', roleNote: 'Biểu tượng Pop / R&B · 32 Grammy', followers: 312_000_000, countryOrMarket: 'US' },
  { id: 'ig_009', name: 'Justin Bieber', handle: '@justinbieber', category: 'artist', roleNote: 'Siêu sao Pop / R&B', followers: 294_000_000, countryOrMarket: 'Canada / US' },
  { id: 'ig_010', name: 'Taylor Swift', handle: '@taylorswift', category: 'artist', roleNote: 'Siêu sao Pop · The Eras Tour', followers: 282_000_000, countryOrMarket: 'US' },
  { id: 'ig_011', name: 'Kendall Jenner', handle: '@kendalljenner', category: 'creator_fashion', roleNote: 'Siêu mẫu quốc tế · High Fashion', followers: 288_000_000, countryOrMarket: 'US' },
  { id: 'ig_012', name: 'National Geographic', handle: '@natgeo', category: 'media_outlet', roleNote: 'Tạp chí & Kênh truyền thông toàn cầu', followers: 279_000_000, countryOrMarket: 'Global Media' },
  { id: 'ig_013', name: 'Virat Kohli', handle: '@virat.kohli', category: 'athlete', roleNote: 'Siêu sao Cricket · Biểu tượng châu Á', followers: 271_000_000, countryOrMarket: 'Asia / Global' },
  { id: 'ig_014', name: 'Jennifer Lopez', handle: '@jlo', category: 'artist', roleNote: 'Ca sĩ · Diễn viên · Biểu tượng giải trí', followers: 249_000_000, countryOrMarket: 'US' },
  { id: 'ig_015', name: 'Neymar Jr', handle: '@neymarjr', category: 'athlete', roleNote: 'Siêu sao bóng đá Brazil', followers: 229_000_000, countryOrMarket: 'Global' },
  { id: 'ig_016', name: 'Nicki Minaj', handle: '@nickiminaj', category: 'artist', roleNote: 'Nữ hoàng Rap · Hip-Hop Icon', followers: 226_000_000, countryOrMarket: 'US' },
  { id: 'ig_017', name: 'Miley Cyrus', handle: '@mileycyrus', category: 'artist', roleNote: 'Ca sĩ Pop/Rock · Grammy Winner', followers: 213_000_000, countryOrMarket: 'US' },
  { id: 'ig_018', name: 'Katy Perry', handle: '@katyperry', category: 'artist', roleNote: 'Siêu sao Pop · Giám khảo American Idol', followers: 204_000_000, countryOrMarket: 'US' },
  { id: 'ig_019', name: 'Zendaya', handle: '@zendaya', category: 'actor', roleNote: 'Diễn viên Emmy · Biểu tượng thời trang', followers: 180_000_000, countryOrMarket: 'US' },
  { id: 'ig_020', name: 'Kevin Hart', handle: '@kevinhart4real', category: 'actor', roleNote: 'Danh hài · Diễn viên · Host truyền hình', followers: 177_000_000, countryOrMarket: 'US' },
  { id: 'ig_021', name: 'Cardi B', handle: '@iamcardib', category: 'artist', roleNote: 'Rapper · Grammy Winner', followers: 164_000_000, countryOrMarket: 'US' },
  { id: 'ig_022', name: 'LeBron James', handle: '@kingjames', category: 'athlete', roleNote: 'Huyền thoại NBA · Los Angeles Lakers', followers: 159_000_000, countryOrMarket: 'US' },
  { id: 'ig_023', name: 'Demi Lovato', handle: '@ddlovato', category: 'artist', roleNote: 'Ca sĩ Pop/Rock · Diễn viên', followers: 154_000_000, countryOrMarket: 'US' },
  { id: 'ig_024', name: 'Rihanna', handle: '@badgalriri', category: 'artist', roleNote: 'Biểu tượng âm nhạc & Fenty Beauty', followers: 149_000_000, countryOrMarket: 'Global' },
  { id: 'ig_025', name: 'Drake', handle: '@champagnepapi', category: 'artist', roleNote: 'Siêu sao Hip-Hop / R&B · OVO Sound', followers: 144_000_000, countryOrMarket: 'Canada / US' },
  { id: 'ig_026', name: 'Chris Brown', handle: '@chrisbrownofficial', category: 'artist', roleNote: 'Ca sĩ R&B · Vũ công', followers: 144_000_000, countryOrMarket: 'US' },
  { id: 'ig_027', name: 'Ellen DeGeneres', handle: '@ellendegeneres', category: 'journalist_host', roleNote: 'MC Talk Show truyền hình huyền thoại', followers: 137_000_000, countryOrMarket: 'US Media' },
  { id: 'ig_028', name: 'Kylian Mbappé', handle: '@k.mbappe', category: 'athlete', roleNote: 'Siêu sao bóng đá · Real Madrid', followers: 123_000_000, countryOrMarket: 'Europe' },
  { id: 'ig_029', name: 'Billie Eilish', handle: '@billieeilish', category: 'artist', roleNote: 'Nghệ sĩ Alternative Pop · 2 Oscar & 9 Grammy', followers: 122_000_000, countryOrMarket: 'US' },
  { id: 'ig_030', name: 'LISA', handle: '@lalalalisa_m', category: 'artist', roleNote: 'BLACKPINK · Soloist · LLOUD', followers: 105_000_000, countryOrMarket: 'Korea / Global' },
  { id: 'ig_031', name: 'Shakira', handle: '@shakira', category: 'artist', roleNote: 'Nữ hoàng nhạc Latin toàn cầu', followers: 91_000_000, countryOrMarket: 'Latin / Global' },
  { id: 'ig_032', name: 'Dua Lipa', handle: '@dualipa', category: 'artist', roleNote: 'Siêu sao Pop Anh Quốc · 3 Grammy', followers: 87_500_000, countryOrMarket: 'UK / Global' },
  { id: 'ig_033', name: 'JENNIE', handle: '@jennierubyjane', category: 'artist', roleNote: 'BLACKPINK · ODD ATELIER · Chanel', followers: 86_500_000, countryOrMarket: 'Korea / Global' },
  { id: 'ig_034', name: 'ROSÉ', handle: '@roses_are_rosie', category: 'artist', roleNote: 'BLACKPINK · Soloist · Saint Laurent', followers: 83_200_000, countryOrMarket: 'Korea / Global' },
  { id: 'ig_035', name: 'Khaby Lame', handle: '@khaby00', category: 'creator_fashion', roleNote: 'Nhà sáng tạo nội dung hàng đầu thế giới', followers: 80_400_000, countryOrMarket: 'Europe / Global' },
  { id: 'ig_036', name: 'JISOO', handle: '@sooyaaa__', category: 'artist', roleNote: 'BLACKPINK · Diễn viên · Dior', followers: 79_800_000, countryOrMarket: 'Korea / Global' },
  { id: 'ig_037', name: 'Gigi Hadid', handle: '@gigihadid', category: 'creator_fashion', roleNote: 'Siêu mẫu quốc tế · Guest In Residence', followers: 77_600_000, countryOrMarket: 'US' },
  { id: 'ig_038', name: 'The Weeknd', handle: '@theweeknd', category: 'artist', roleNote: 'Siêu sao R&B / Pop · XO Records', followers: 77_200_000, countryOrMarket: 'Canada / US' },
  { id: 'ig_039', name: 'BTS Official', handle: '@bts.bighitofficial', category: 'artist', roleNote: 'Nhóm nhạc toàn cầu · HYBE / BIGHIT', followers: 75_800_000, countryOrMarket: 'Korea / Global' },
  { id: 'ig_040', name: 'Emma Watson', handle: '@emmawatson', category: 'actor', roleNote: 'Diễn viên Anh Quốc · Đại sứ thiện chí', followers: 74_200_000, countryOrMarket: 'UK' },
  { id: 'ig_041', name: 'V (Kim Taehyung)', handle: '@thv', category: 'artist', roleNote: 'BTS · Celine Ambassador', followers: 67_100_000, countryOrMarket: 'Korea / Global' },
  { id: 'ig_042', name: 'MrBeast', handle: '@mrbeast', category: 'creator_fashion', roleNote: 'Creator lớn nhất YouTube · Nhà sản xuất', followers: 66_400_000, countryOrMarket: 'US' },
  { id: 'ig_043', name: 'Tom Holland', handle: '@tomholland2013', category: 'actor', roleNote: 'Diễn viên Hollywood · Spider-Man', followers: 64_900_000, countryOrMarket: 'UK / US' },
  { id: 'ig_044', name: 'Bella Hadid', handle: '@bellahadid', category: 'creator_fashion', roleNote: 'Siêu mẫu High Fashion · Ôrebella', followers: 61_400_000, countryOrMarket: 'US' },
  { id: 'ig_045', name: 'Travis Scott', handle: '@travisscott', category: 'artist', roleNote: 'Rapper · Producer · Cactus Jack', followers: 58_600_000, countryOrMarket: 'US' },
  { id: 'ig_046', name: 'Hailey Bieber', handle: '@haileybieber', category: 'creator_fashion', roleNote: 'Người mẫu · Nhà sáng lập Rhode', followers: 54_200_000, countryOrMarket: 'US' },
  { id: 'ig_047', name: 'Jimin (BTS)', handle: '@j.m', category: 'artist', roleNote: 'BTS · Dior Global Ambassador', followers: 53_500_000, countryOrMarket: 'Korea / Global' },
  { id: 'ig_048', name: 'Vogue Magazine', handle: '@voguemagazine', category: 'media_outlet', roleNote: 'Tạp chí thời trang & văn hóa hàng đầu thế giới', followers: 50_800_000, countryOrMarket: 'Global Media' },
  { id: 'ig_049', name: 'Ed Sheeran', handle: '@teddysphotos', category: 'artist', roleNote: 'Ca sĩ · Nhạc sĩ Anh Quốc', followers: 48_900_000, countryOrMarket: 'UK' },
  { id: 'ig_050', name: 'Bad Bunny', handle: '@badbunnypr', category: 'artist', roleNote: 'Siêu sao Latin Trap & Reggaeton', followers: 47_600_000, countryOrMarket: 'Latin / US' },
  { id: 'ig_051', name: 'Cha Eun-woo', handle: '@eunwo.o_c', category: 'actor', roleNote: 'Diễn viên · Ca sĩ · Thiên tài khuôn mặt K-Biz', followers: 47_100_000, countryOrMarket: 'Korea' },
  { id: 'ig_052', name: 'Sabrina Carpenter', handle: '@sabrinacarpenter', category: 'artist', roleNote: 'Ngôi sao Pop thế hệ mới · Grammy Winner', followers: 45_800_000, countryOrMarket: 'US' },
  { id: 'ig_053', name: 'Olivia Rodrigo', handle: '@oliviarodrigo', category: 'artist', roleNote: 'Ca sĩ Pop-Rock · 3 Grammy', followers: 39_400_000, countryOrMarket: 'US' },
  { id: 'ig_054', name: 'Bruno Mars', handle: '@brunomars', category: 'artist', roleNote: 'Ca sĩ · Producer · 15 Grammy', followers: 38_700_000, countryOrMarket: 'US' },
  { id: 'ig_055', name: 'The Shade Room', handle: '@theshaderoom', category: 'media_outlet', roleNote: 'Kênh truyền thông giải trí & tin nóng US-UK', followers: 29_600_000, countryOrMarket: 'US Media' },
  { id: 'ig_056', name: 'BBC News', handle: '@bbcnews', category: 'media_outlet', roleNote: 'Đài truyền hình & Báo chí quốc tế Anh Quốc', followers: 28_900_000, countryOrMarket: 'UK Media' },
  { id: 'ig_057', name: 'ESPN', handle: '@espn', category: 'media_outlet', roleNote: 'Mạng lưới truyền thông thể thao & giải trí lớn nhất', followers: 27_800_000, countryOrMarket: 'US Media' },
  { id: 'ig_058', name: 'E! News', handle: '@enews', category: 'media_outlet', roleNote: 'Kênh tin tức Hollywood, thảm đỏ & Showbiz', followers: 25_900_000, countryOrMarket: 'US Media' },
  { id: 'ig_059', name: 'IU', handle: '@dlwlrma', category: 'artist', roleNote: 'Nữ hoàng nhạc số Hàn Quốc · Diễn viên', followers: 33_400_000, countryOrMarket: 'Korea' },
  { id: 'ig_060', name: 'Charli D’Amelio', handle: '@charlidamelio', category: 'creator_fashion', roleNote: 'Creator & Vũ công nổi tiếng toàn cầu', followers: 42_900_000, countryOrMarket: 'US' },
  { id: 'ig_061', name: 'IShowSpeed', handle: '@ishowspeed', category: 'creator_fashion', roleNote: 'Streamer toàn cầu · Creator giải trí', followers: 31_200_000, countryOrMarket: 'US / Global' },
  { id: 'ig_062', name: 'Oprah Winfrey', handle: '@oprah', category: 'journalist_host', roleNote: 'Nữ hoàng truyền thông · MC · Nhà báo Mỹ', followers: 22_700_000, countryOrMarket: 'US Media' },
  { id: 'ig_063', name: 'G-DRAGON', handle: '@xxxibgdrgn', category: 'artist', roleNote: 'Biểu tượng K-Pop & Thời trang · BIGBANG', followers: 24_300_000, countryOrMarket: 'Korea' },
  { id: 'ig_064', name: 'CNN', handle: '@cnn', category: 'media_outlet', roleNote: 'Kênh truyền hình & Tin tức toàn cầu', followers: 21_400_000, countryOrMarket: 'Global Media' },
  { id: 'ig_065', name: 'Jimmy Fallon', handle: '@jimmyfallon', category: 'journalist_host', roleNote: 'Host The Tonight Show · NBC', followers: 21_100_000, countryOrMarket: 'US Media' },
  { id: 'ig_066', name: 'SZA', handle: '@sza', category: 'artist', roleNote: 'Nữ hoàng R&B hiện đại · TDE', followers: 23_200_000, countryOrMarket: 'US' },
  { id: 'ig_067', name: 'Timothée Chalamet', handle: '@tchalamet', category: 'actor', roleNote: 'Tài tử điện ảnh · Dune · Wonka', followers: 19_800_000, countryOrMarket: 'US / Europe' },
  { id: 'ig_068', name: 'MTV', handle: '@mtv', category: 'media_outlet', roleNote: 'Kênh truyền hình âm nhạc & Giải thưởng VMAs', followers: 19_400_000, countryOrMarket: 'Global Media' },
  { id: 'ig_069', name: 'Billboard', handle: '@billboard', category: 'media_outlet', roleNote: 'Tạp chí âm nhạc & Bảng xếp hạng Hot 100', followers: 18_700_000, countryOrMarket: 'US Media' },
  { id: 'ig_070', name: 'Joe Rogan', handle: '@joerogan', category: 'journalist_host', roleNote: 'Host Podcast lớn nhất thế giới · JRE', followers: 19_600_000, countryOrMarket: 'US Media' },
  { id: 'ig_071', name: 'Kendrick Lamar', handle: '@kendricklamar', category: 'artist', roleNote: 'Huyền thoại Hip-Hop · Pulitzer & Grammy Winner', followers: 18_200_000, countryOrMarket: 'US' },
  { id: 'ig_072', name: 'Emma Chamberlain', handle: '@emmachamberlain', category: 'creator_fashion', roleNote: 'Creator · Host phỏng vấn thảm đỏ Met Gala', followers: 15_200_000, countryOrMarket: 'US' },
  { id: 'ig_073', name: 'Sơn Tùng M-TP', handle: '@sontungmtp', category: 'artist', roleNote: 'Siêu sao V-Pop · Chủ tịch M-TP Entertainment', followers: 14_800_000, countryOrMarket: 'Vietnam' },
  { id: 'ig_074', name: 'Kai Cenat', handle: '@kaicenat', category: 'creator_fashion', roleNote: 'Streamer số 1 Twitch · Nhân vật truyền thông Gen Z', followers: 14_400_000, countryOrMarket: 'US' },
  { id: 'ig_075', name: 'RapTV', handle: '@rap', category: 'media_outlet', roleNote: 'Kênh tin tức Hip-Hop & Văn hóa đường phố hàng đầu', followers: 14_100_000, countryOrMarket: 'US Media' },
  { id: 'ig_076', name: 'Complex', handle: '@complex', category: 'media_outlet', roleNote: 'Truyền thông văn hóa đại chúng, âm nhạc & streetwear', followers: 11_900_000, countryOrMarket: 'US Media' },
  { id: 'ig_077', name: 'Hypebeast', handle: '@hypebeast', category: 'media_outlet', roleNote: 'Tạp chí thời trang đường phố & văn hóa trẻ toàn cầu', followers: 10_800_000, countryOrMarket: 'Global Media' },
  { id: 'ig_078', name: 'Dispatch Korea', handle: '@koreadispatch', category: 'media_outlet', roleNote: 'Tòa soạn giải trí & săn tin độc quyền K-Biz', followers: 10_400_000, countryOrMarket: 'Korea Media' },
  { id: 'ig_079', name: 'Trevor Noah', handle: '@trevornoah', category: 'journalist_host', roleNote: 'MC lễ trao giải Grammy · Host Talk Show', followers: 9_600_000, countryOrMarket: 'Global Media' },
  { id: 'ig_080', name: 'Rolling Stone', handle: '@rollingstone', category: 'media_outlet', roleNote: 'Tạp chí phê bình âm nhạc & văn hóa biểu tượng', followers: 8_900_000, countryOrMarket: 'US Media' },
  { id: 'ig_081', name: 'TMZ', handle: '@tmz_tv', category: 'media_outlet', roleNote: 'Kênh săn tin độc quyền & hậu trường Showbiz Mỹ', followers: 8_400_000, countryOrMarket: 'US Media' },
  { id: 'ig_082', name: 'Harper’s BAZAAR', handle: '@harpersbazaarus', category: 'media_outlet', roleNote: 'Tạp chí thời trang & chân dung ngôi sao', followers: 8_200_000, countryOrMarket: 'Global Media' },
  { id: 'ig_083', name: 'GQ Magazine', handle: '@gq', category: 'media_outlet', roleNote: 'Tạp chí phong cách quý ông & phỏng vấn sao hạng A', followers: 7_800_000, countryOrMarket: 'Global Media' },
  { id: 'ig_084', name: 'Genius', handle: '@genius', category: 'media_outlet', roleNote: 'Nền tảng truyền thông lyric & giải mã ca khúc', followers: 7_500_000, countryOrMarket: 'US Media' },
  { id: 'ig_085', name: 'Variety', handle: '@variety', category: 'media_outlet', roleNote: 'Báo chuyên ngành điện ảnh, âm nhạc & hợp đồng Showbiz', followers: 6_800_000, countryOrMarket: 'US Media' },
  { id: 'ig_086', name: 'Highsnobiety', handle: '@highsnobiety', category: 'media_outlet', roleNote: 'Truyền thông luxury fashion & âm nhạc đương đại', followers: 6_100_000, countryOrMarket: 'Europe / Global' },
  { id: 'ig_087', name: 'Ryan Seacrest', handle: '@ryanseacrest', category: 'journalist_host', roleNote: 'MC thảm đỏ & Host radio giải trí quyền lực Mỹ', followers: 5_900_000, countryOrMarket: 'US Media' },
  { id: 'ig_088', name: 'Trấn Thành', handle: '@tranthanh.mc', category: 'journalist_host', roleNote: 'MC truyền hình · Đạo diễn · Nhân vật truyền thông V-Biz', followers: 5_800_000, countryOrMarket: 'Vietnam Media' },
  { id: 'ig_089', name: 'The Hollywood Reporter', handle: '@hollywoodreporter', category: 'media_outlet', roleNote: 'Tạp chí công nghiệp giải trí & hậu trường phim ảnh', followers: 5_400_000, countryOrMarket: 'US Media' },
  { id: 'ig_090', name: 'Jimmy Kimmel', handle: '@jimmykimmel', category: 'journalist_host', roleNote: 'Host Jimmy Kimmel Live · MC lễ trao giải Oscar', followers: 5_200_000, countryOrMarket: 'US Media' },
  { id: 'ig_091', name: 'XXL Magazine', handle: '@xxl', category: 'media_outlet', roleNote: 'Tạp chí Hip-Hop · Freshman Class', followers: 4_800_000, countryOrMarket: 'US Media' },
  { id: 'ig_092', name: 'Pop Crave', handle: '@popcrave', category: 'media_outlet', roleNote: 'Trang tin nhanh văn hóa Pop & BXH toàn cầu', followers: 4_500_000, countryOrMarket: 'Global Media' },
  { id: 'ig_093', name: 'Dazed', handle: '@dazed', category: 'media_outlet', roleNote: 'Tạp chí nghệ thuật, thời trang & âm nhạc độc lập', followers: 4_200_000, countryOrMarket: 'UK Media' },
  { id: 'ig_094', name: 'Amelia Dimoldenberg', handle: '@ameliadimz', category: 'journalist_host', roleNote: 'Host Chicken Shop Date · Phóng viên thảm đỏ Oscar', followers: 3_600_000, countryOrMarket: 'UK Media' },
  { id: 'ig_095', name: 'Sean Evans (Hot Ones)', handle: '@seanseaevans', category: 'journalist_host', roleNote: 'Nhà báo giải trí · Host phỏng vấn Hot Ones', followers: 3_100_000, countryOrMarket: 'US Media' },
  { id: 'ig_096', name: 'Pitchfork', handle: '@pitchfork', category: 'media_outlet', roleNote: 'Tạp chí phê bình âm nhạc uy tín · Chấm điểm album', followers: 2_850_000, countryOrMarket: 'US Media' },
  { id: 'ig_097', name: 'Charlamagne Tha God', handle: '@cthagod', category: 'journalist_host', roleNote: 'Host The Breakfast Club · Nhà bình luận văn hóa', followers: 2_600_000, countryOrMarket: 'US Media' },
  { id: 'ig_098', name: 'Nardwuar', handle: '@nardwuar', category: 'journalist_host', roleNote: 'Phóng viên âm nhạc huyền thoại · Phỏng vấn nghệ sĩ', followers: 2_350_000, countryOrMarket: 'Canada Media' },
  { id: 'ig_099', name: 'Zane Lowe', handle: '@zanelowe', category: 'journalist_host', roleNote: 'Giám đốc sáng tạo & Host phỏng vấn Apple Music 1', followers: 1_950_000, countryOrMarket: 'Global Media' },
  { id: 'ig_100', name: 'Anthony Fantano', handle: '@afantano', category: 'journalist_host', roleNote: 'Nhà phê bình âm nhạc · The Needle Drop', followers: 1_650_000, countryOrMarket: 'US Media' },
];

function inferCategoryFromContact(
  role?: string,
  accountType?: string,
): ShowbizInstagramAccountCategory {
  const txt = `${role || ''} ${accountType || ''}`.toLowerCase();
  if (
    accountType === 'media' ||
    accountType === 'paparazzi' ||
    /báo|tạp chí|tòa soạn|dispatch|news|kênh|media|truyền thông|radar/.test(txt)
  ) {
    return 'media_outlet';
  }
  if (/phóng viên|nhà báo|mc|host|biên tập|phê bình|critic|anchor/.test(txt)) {
    return 'journalist_host';
  }
  if (/diễn viên|actor|actress|điện ảnh/.test(txt)) {
    return 'actor';
  }
  if (/cầu thủ|vận động viên|athlete|thể thao|nba|bóng đá/.test(txt)) {
    return 'athlete';
  }
  if (/người mẫu|model|streamer|creator|fashion|youtuber|tiktoker/.test(txt)) {
    return 'creator_fashion';
  }
  return 'artist';
}

export interface InstagramTop100SyncResult {
  entries: ShowbizInstagramRankEntry[];
  mainRank: number | null;
  mainFollowers: number;
  threshold100: number;
  nextPhone: ShowbizPhoneState;
}

/**
 * Xây dựng & đồng bộ BXH Top 100 Instagram Followers dạng ổn định (không nhảy số loạn từng lượt).
 * - Giữ nguyên mốc follower nền của danh sách Top 100 nghệ sĩ + giới truyền thông.
 * - Tự động cập nhật & định vị thứ hạng của Main dựa trên số follower Instagram thực tế hiện tại.
 * - Gắn avatar thật (nếu đã lưu trong phone.artistAvatarUrls / contacts / portraitBank) và bảo toàn qua reload.
 */
export function syncInstagramTop100Board(
  state: ArkState,
  phone: ShowbizPhoneState,
): InstagramTop100SyncResult {
  const mc = getShowbizMcProfile(state);
  const fame = evaluateMainShowbizFame(state, phone);
  const mainFollowers = Math.max(
    0,
    Math.round(
      phone.creatorStats?.instaFollowers ??
        phone.manualStatsOverride?.instaFollowers ??
        fame.instaFollowers ??
        0,
    ),
  );
  const mcKey = normalizeCharacterKey(mc.name);

  // Map existing stored avatars so previously fetched/custom avatars never vanish
  const existingAvatarByKey = new Map<string, string>();
  for (const prev of phone.instagramTop100 || []) {
    if (prev.avatarData) {
      existingAvatarByKey.set(normalizeCharacterKey(prev.name), prev.avatarData);
    }
  }
  for (const [k, url] of Object.entries(phone.artistAvatarUrls || {})) {
    if (url) existingAvatarByKey.set(k, url);
  }
  for (const c of phone.contacts || []) {
    if (c.avatarData) {
      existingAvatarByKey.set(normalizeCharacterKey(c.name), c.avatarData);
    }
  }
  for (const p of state.portraitBank?.portraits || []) {
    if (p.imageData) {
      existingAvatarByKey.set(normalizeCharacterKey(p.name), p.imageData);
    }
  }

  const byKey = new Map<string, ShowbizInstagramRankEntry>();

  // 1. Stable baseline 100 entries (fixed realistic milestones, sorted later)
  for (const seed of STABLE_INSTAGRAM_TOP_100_SEEDS) {
    const key = normalizeCharacterKey(seed.name);
    if (!key || key === mcKey) continue;
    const catMeta = getInstagramCategoryMeta(seed.category);
    const avatarData = existingAvatarByKey.get(key);
    byKey.set(key, {
      id: seed.id,
      rank: 0,
      name: seed.name,
      handle: seed.handle,
      category: seed.category,
      categoryLabel: catMeta.shortLabel,
      roleNote: seed.roleNote,
      followers: seed.followers,
      verified: true,
      countryOrMarket: seed.countryOrMarket,
      ...(avatarData ? { avatarData } : {}),
    });
  }

  // 2. Include notable story NPCs / media contacts whose follower count qualifies near Top 100
  const lowestSeedFollowers =
    STABLE_INSTAGRAM_TOP_100_SEEDS.reduce(
      (min, s) => Math.min(min, s.followers),
      Number.MAX_SAFE_INTEGER,
    ) || 1_650_000;

  for (const c of phone.contacts || []) {
    const key = normalizeCharacterKey(c.name);
    if (!key || key === mcKey || byKey.has(key)) continue;
    const f = typeof c.followers === 'number' && Number.isFinite(c.followers) ? Math.round(c.followers) : 0;
    if (f < lowestSeedFollowers) continue;
    const cat = inferCategoryFromContact(c.role, c.contactChannel);
    const catMeta = getInstagramCategoryMeta(cat);
    const avatarData = c.avatarData || existingAvatarByKey.get(key);
    byKey.set(key, {
      id: `ig_npc_${c.id}`,
      rank: 0,
      name: c.name,
      handle: c.handle || `@${key.replace(/\s+/g, '')}`,
      category: cat,
      categoryLabel: catMeta.shortLabel,
      roleNote: c.role || 'Nhân vật trong save',
      followers: f,
      verified: Boolean(c.verified || f >= 500_000),
      isStoryNpc: true,
      countryOrMarket: 'Trong save',
      ...(avatarData ? { avatarData } : {}),
    });
  }

  // 3. Evaluate Main's position cleanly without artificial privilege
  const mcCat = inferCategoryFromContact(mc.role, 'artist');
  const mcCatMeta = getInstagramCategoryMeta(mcCat);
  const mcEntry: ShowbizInstagramRankEntry = {
    id: 'ig_main_mc',
    rank: 0,
    name: mc.name,
    handle: mc.handle,
    category: mcCat,
    categoryLabel: mcCatMeta.shortLabel,
    roleNote: mc.role || 'Nghệ sĩ · Chủ tài khoản',
    followers: mainFollowers,
    verified: Boolean(mainFollowers >= 100_000),
    isMain: true,
    countryOrMarket: 'Hồ sơ của bạn',
    ...(mc.avatarData ? { avatarData: mc.avatarData } : {}),
  };

  const candidates = [...byKey.values(), mcEntry].sort((a, b) => {
    if (b.followers !== a.followers) return b.followers - a.followers;
    if (a.isMain && !b.isMain) return -1;
    if (!a.isMain && b.isMain) return 1;
    return a.name.localeCompare(b.name);
  });

  const top100 = candidates.slice(0, 100).map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
  }));

  const mainInTop = top100.find((e) => e.isMain);
  const mainRank = mainInTop ? mainInTop.rank : null;
  const threshold100 = top100[top100.length - 1]?.followers ?? lowestSeedFollowers;

  const nextPhone: ShowbizPhoneState = {
    ...phone,
    instagramTop100: top100,
    lastInstagramBoardUpdatedAt: Date.now(),
  };

  return {
    entries: top100,
    mainRank,
    mainFollowers,
    threshold100,
    nextPhone,
  };
}

export function buildInstagramRankStoryPrompt(
  entry: ShowbizInstagramRankEntry,
  mcName: string,
  mainRank: number | null,
  mainFollowers: number,
): string {
  const mainPosText = mainRank
    ? `${mcName} hiện đứng hạng #${mainRank}/100 trên BXH Top 100 Instagram Followers (${formatCompactCountDot(mainFollowers)} follow).`
    : `${mcName} hiện có ${formatCompactCountDot(mainFollowers)} follow Instagram (đang trên đường vươn vào Top 100 toàn cầu).`;

  if (entry.isMain) {
    return `[Cập nhật BXH Top 100 Instagram Followers]\n${mainPosText}\nHãy lồng ghép cột mốc độ phủ mạng xã hội Instagram này của ${mcName} vào nhịp truyện và phản ứng tự nhiên của truyền thông/người hâm mộ.`;
  }

  const isMedia =
    entry.category === 'media_outlet' || entry.category === 'journalist_host';
  return `[Cập nhật BXH Top 100 Instagram Followers]\n${mcName} lướt xem bảng xếp hạng Top 100 Instagram Followers và chú ý tới ${entry.name} (${entry.handle}) — hạng #${entry.rank} với ${formatCompactCountDot(entry.followers)} người theo dõi (${entry.categoryLabel}${entry.roleNote ? ` · ${entry.roleNote}` : ''}).\n${mainPosText}\nHãy đưa chi tiết này vào cốt truyện một cách tự nhiên${isMedia ? ' (liên quan đến tầm ảnh hưởng báo chí/truyền thông, phỏng vấn, đưa tin hoặc sức lan tỏa truyền thông)' : ' (so sánh tầm ảnh hưởng, mục tiêu sự nghiệp hoặc cuộc trò chuyện giới giải trí)'}.`;
}
