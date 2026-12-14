export const LOL_DDRAGON_VERSION = '14.24.1';
const DDRAGON_CHAMPION_BASE = `https://ddragon.leagueoflegends.com/cdn/${LOL_DDRAGON_VERSION}/img/champion`;

function normalizeChampionLookupKey(raw: string): string {
  return String(raw || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

/**
 * Canonical mapping from normalized champion names/aliases -> Riot Data Dragon Champion ID.
 * Handles special Riot CDN IDs (e.g. LeeSin, Kaisa, KSante, Leblanc, Renata, MonkeyKing, XinZhao, etc.).
 */
const LOL_CHAMPION_ID_MAP: Record<string, string> = {
  // Top / Fighters / Tanks
  aatrox: 'Aatrox',
  ambessa: 'Ambessa',
  camille: 'Camille',
  chogath: 'Chogath',
  darius: 'Darius',
  drmundo: 'DrMundo',
  mundo: 'DrMundo',
  fiora: 'Fiora',
  gangplank: 'Gangplank',
  gp: 'Gangplank',
  garen: 'Garen',
  gnar: 'Gnar',
  gragas: 'Gragas',
  gwen: 'Gwen',
  illaoi: 'Illaoi',
  irelia: 'Irelia',
  jax: 'Jax',
  jayce: 'Jayce',
  kayle: 'Kayle',
  kennen: 'Kennen',
  kled: 'Kled',
  ksante: 'KSante',
  malphite: 'Malphite',
  mordekaiser: 'Mordekaiser',
  nasus: 'Nasus',
  olaf: 'Olaf',
  ornn: 'Ornn',
  pantheon: 'Pantheon',
  poppy: 'Poppy',
  quinn: 'Quinn',
  renekton: 'Renekton',
  riven: 'Riven',
  rumble: 'Rumble',
  sett: 'Sett',
  shen: 'Shen',
  singed: 'Singed',
  sion: 'Sion',
  tahmkench: 'TahmKench',
  teemo: 'Teemo',
  trundle: 'Trundle',
  tryndamere: 'Tryndamere',
  udyr: 'Udyr',
  urgot: 'Urgot',
  vladimir: 'Vladimir',
  volibear: 'Volibear',
  warwick: 'Warwick',
  wukong: 'MonkeyKing',
  monkeyking: 'MonkeyKing',
  ngokhong: 'MonkeyKing',
  yorick: 'Yorick',

  // Jungle
  amumu: 'Amumu',
  belveth: 'Belveth',
  brand: 'Brand',
  briar: 'Briar',
  diana: 'Diana',
  ekko: 'Ekko',
  elise: 'Elise',
  evelynn: 'Evelynn',
  fiddlesticks: 'Fiddlesticks',
  graves: 'Graves',
  hecarim: 'Hecarim',
  ivern: 'Ivern',
  jarvan: 'JarvanIV',
  jarvaniv: 'JarvanIV',
  j4: 'JarvanIV',
  karthus: 'Karthus',
  kayn: 'Kayn',
  khazix: 'Khazix',
  kindred: 'Kindred',
  leesin: 'LeeSin',
  lillia: 'Lillia',
  maokai: 'Maokai',
  masteryi: 'MasterYi',
  yi: 'MasterYi',
  nidalee: 'Nidalee',
  nocturne: 'Nocturne',
  nunu: 'Nunu',
  nunuwillump: 'Nunu',
  rammus: 'Rammus',
  reksai: 'RekSai',
  rengar: 'Rengar',
  sejuani: 'Sejuani',
  shaco: 'Shaco',
  shyvana: 'Shyvana',
  skarner: 'Skarner',
  taliyah: 'Taliyah',
  vi: 'Vi',
  viego: 'Viego',
  xinzhao: 'XinZhao',
  zac: 'Zac',
  zyra: 'Zyra',

  // Mid
  ahri: 'Ahri',
  akali: 'Akali',
  akshan: 'Akshan',
  anivia: 'Anivia',
  annie: 'Annie',
  aurelionsol: 'AurelionSol',
  aurora: 'Aurora',
  azir: 'Azir',
  cassiopeia: 'Cassiopeia',
  corki: 'Corki',
  fizz: 'Fizz',
  galio: 'Galio',
  heimerdinger: 'Heimerdinger',
  hwei: 'Hwei',
  kassadin: 'Kassadin',
  katarina: 'Katarina',
  leblanc: 'Leblanc',
  lb: 'Leblanc',
  lissandra: 'Lissandra',
  lux: 'Lux',
  malzahar: 'Malzahar',
  naafiri: 'Naafiri',
  neeko: 'Neeko',
  orianna: 'Orianna',
  qiyana: 'Qiyana',
  ryze: 'Ryze',
  sylas: 'Sylas',
  syndra: 'Syndra',
  talon: 'Talon',
  twistedfate: 'TwistedFate',
  tf: 'TwistedFate',
  veigar: 'Veigar',
  velkoz: 'Velkoz',
  vex: 'Vex',
  viktor: 'Viktor',
  xerath: 'Xerath',
  yasuo: 'Yasuo',
  yone: 'Yone',
  zed: 'Zed',
  ziggs: 'Ziggs',
  zoe: 'Zoe',

  // ADC / Bot
  aphelios: 'Aphelios',
  ashe: 'Ashe',
  caitlyn: 'Caitlyn',
  draven: 'Draven',
  ezreal: 'Ezreal',
  jhin: 'Jhin',
  jinx: 'Jinx',
  kaisa: 'Kaisa',
  kalista: 'Kalista',
  kogmaw: 'KogMaw',
  lucian: 'Lucian',
  missfortune: 'MissFortune',
  mf: 'MissFortune',
  nilah: 'Nilah',
  samira: 'Samira',
  sivir: 'Sivir',
  smolder: 'Smolder',
  tristana: 'Tristana',
  twitch: 'Twitch',
  varus: 'Varus',
  vayne: 'Vayne',
  xayah: 'Xayah',
  zeri: 'Zeri',

  // Support
  alistar: 'Alistar',
  bard: 'Bard',
  blitzcrank: 'Blitzcrank',
  braum: 'Braum',
  janna: 'Janna',
  karma: 'Karma',
  leona: 'Leona',
  lulu: 'Lulu',
  milio: 'Milio',
  morgana: 'Morgana',
  nami: 'Nami',
  nautilus: 'Nautilus',
  pyke: 'Pyke',
  rakan: 'Rakan',
  rell: 'Rell',
  renata: 'Renata',
  renataglasc: 'Renata',
  senna: 'Senna',
  seraphine: 'Seraphine',
  sona: 'Sona',
  soraka: 'Soraka',
  swain: 'Swain',
  taric: 'Taric',
  thresh: 'Thresh',
  yuumi: 'Yuumi',
  zilean: 'Zilean',
};

export function resolveLolChampionId(championName?: string | null): string | null {
  const raw = String(championName || '').trim();
  if (!raw) return null;

  // Strip parenthetical notes like "Azir (S+)" or "Lee Sin · Rừng"
  const cleaned = raw.replace(/\s*[\(\[·•-].*$/, '').trim();
  const key = normalizeChampionLookupKey(cleaned || raw);
  if (!key) return null;

  const exact = LOL_CHAMPION_ID_MAP[key];
  if (exact) return exact;

  // Fallback for valid ASCII champion names (e.g. newly released Riot champions)
  if (/^[a-z]{3,16}$/.test(key)) {
    return key.charAt(0).toUpperCase() + key.slice(1);
  }
  return null;
}

export function getLolChampionAvatarUrl(
  championName?: string | null,
): string | null {
  const champId = resolveLolChampionId(championName);
  if (!champId) return null;
  return `${DDRAGON_CHAMPION_BASE}/${champId}.png`;
}
