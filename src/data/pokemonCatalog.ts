import type { MvuPokemonBaseStats, WorldLorebookEntry } from '../types/ark';

export interface PokemonGrandRegionOption {
  id: string;
  name: string;
  shortName: string;
  desc: string;
  cities: string[];
  academyHint: string;
}

export const POKEMON_GRAND_REGIONS: PokemonGrandRegionOption[] = [
  {
    id: 'kanto_johto',
    name: 'Đại Khu Quan Đông — Thành Đô (Kanto–Johto)',
    shortName: 'Quan Đông — Thành Đô',
    desc: 'Trung tâm truyền thống lâu đời, nhiều học viện cổ và gia tộc danh giá.',
    cities: [
      'Pallet Town',
      'Viridian City',
      'Cerulean City',
      'Saffron City',
      'Celadon City',
      'Goldenrod City',
      'Ecruteak City',
      'Blackthorn City',
    ],
    academyHint: 'Đại học Celadon · Cao Nguyên Indigo',
  },
  {
    id: 'hoenn_sinnoh',
    name: 'Đại Khu Phong Duyên — Thần Áo (Hoenn–Sinnoh)',
    shortName: 'Phong Duyên — Thần Áo',
    desc: 'Vùng biển đảo, núi tuyết và thánh tích cổ đại, cái nôi của Pokémon Contest.',
    cities: [
      'Littleroot Town',
      'Slateport City',
      'Lilycove City',
      'Jubilife City',
      'Hearthome City',
      'Canalave City',
      'Celestic Town',
    ],
    academyHint: 'Học viện Jubilife · Nhà hát Contest Hearthome',
  },
  {
    id: 'unova_galar',
    name: 'Đại Khu Hợp Chúng — Ca Lặc (Unova–Galar)',
    shortName: 'Hợp Chúng — Ca Lặc',
    desc: 'Siêu đô thị công nghiệp, đấu trường lớn và giải đấu chuyên nghiệp.',
    cities: [
      'Nuvema Town',
      'Castelia City',
      'Nimbasa City',
      'Wyndon City',
      'Hammerlocke City',
      'Motostoke City',
    ],
    academyHint: 'Học viện Blueberry · Đấu trường Wyndon',
  },
  {
    id: 'kalos_paldea',
    name: 'Đại Khu Tạp Lạc — Phạ Đức Á (Kalos–Paldea)',
    shortName: 'Tạp Lạc — Phạ Đức Á',
    desc: 'Vùng đất nghệ thuật, thời trang, tiến hóa Mega, Tinh thể hóa và các Đại học Pokémon danh tiếng.',
    cities: [
      'Lumiose City',
      'Shalour City',
      'Mesagoza City',
      'Levincia City',
      'Cascarrafa City',
      'Medali Town',
    ],
    academyHint: 'Đại học Uva/Naranja · Đại học Lumiose',
  },
  {
    id: 'alola',
    name: 'Đại Khu Quần Đảo A Lạp (Alola)',
    shortName: 'Quần Đảo A Lạp',
    desc: 'Quần đảo nhiệt đới, khu bảo tồn sinh thái và các Thử Thách Đảo.',
    cities: [
      "Hau'oli City",
      'Heahea City',
      'Malie City',
      'Konikoni City',
      'Aether Paradise',
    ],
    academyHint: 'Trường Huấn Luyện Đảo Melemele · Aether Paradise',
  },
];

export const POKEMON_AGE_STAGE_OPTIONS: string[] = [
  '11–14 tuổi: Tân binh vừa nhận Pokémon khởi đầu / Học sinh Sơ cấp',
  '16–18 tuổi: Học sinh Trung học chuẩn bị thi tuyển Đại học Pokémon',
  '18–22 tuổi: Sinh viên Đại học Pokémon / Du hành giả trẻ tuổi',
  '23+ tuổi: Huấn luyện viên chuyên nghiệp / Nhà nghiên cứu / Chủ trang trại',
];

export const POKEMON_FAMILY_BACKGROUND_OPTIONS: string[] = [
  'Thường dân thị trấn nhỏ',
  'Con nhà trang trại / Ngư dân',
  'Gia đình Trung lưu thành thị',
  'Con nhà Giáo sư / Nhà nghiên cứu',
  'Thế gia Danh môn truyền thống của Đại Khu',
  'Tài phiệt Tập đoàn Liên đoàn',
];

export const POKEMON_CAREER_PATH_OPTIONS: string[] = [
  'Huấn luyện viên Chiến đấu (Gym & Liên Đoàn)',
  'Điều phối viên Trình diễn (Pokémon Contest)',
  'Nhà Nghiên cứu / Sinh viên Đại học',
  'Nhà Nhân Giống (Breeder)',
  'Kiểm Lâm (Ranger)',
  'Ngư Phủ & Thám Hiểm Gia',
];

export const POKEMON_AURA_TALENT_OPTIONS: string[] = [
  'Không có (Người thường nỗ lực)',
  'Empath — Cảm ứng cảm xúc Pokémon',
  'Telepath — Tâm linh truyền ý',
  'Piercer — Nhìn thấu khí tức & ảo ảnh',
  'Asclepius — Hồi phục & điều dưỡng nhẹ',
  'Aura Guardian / Aesith — Đồng bộ Aura hiếm gặp',
];

export interface PokemonSpeciesSeed {
  dexId: number;
  name: string;
  gen: number;
  types: string[];
  evolutionHint: string;
  ability: string;
  starterMoves: string[];
  baseStats: MvuPokemonBaseStats;
  isFeaturedStarter?: boolean;
  isFinalStage?: boolean;
}

export const POKEMON_SPECIES_CATALOG: PokemonSpeciesSeed[] = [
  // Gen 1 Starters & Icons
  { dexId: 1, name: 'Bulbasaur', gen: 1, types: ['Grass', 'Poison'], evolutionHint: 'Lv.16 -> Ivysaur', ability: 'Overgrow', starterMoves: ['Tackle', 'Vine Whip', 'Leech Seed', 'Growl'], baseStats: { hp: 45, atk: 49, def: 49, spa: 65, spd: 65, spe: 45 }, isFeaturedStarter: true },
  { dexId: 2, name: 'Ivysaur', gen: 1, types: ['Grass', 'Poison'], evolutionHint: 'Lv.32 -> Venusaur', ability: 'Overgrow', starterMoves: ['Vine Whip', 'Razor Leaf', 'Sleep Powder', 'Leech Seed'], baseStats: { hp: 60, atk: 62, def: 63, spa: 80, spd: 80, spe: 60 } },
  { dexId: 3, name: 'Venusaur', gen: 1, types: ['Grass', 'Poison'], evolutionHint: 'Dạng tối cao (Có Mega)', ability: 'Overgrow', starterMoves: ['Solar Beam', 'Sludge Bomb', 'Synthesis', 'Sleep Powder'], baseStats: { hp: 80, atk: 82, def: 83, spa: 100, spd: 100, spe: 80 }, isFinalStage: true },
  { dexId: 4, name: 'Charmander', gen: 1, types: ['Fire'], evolutionHint: 'Lv.16 -> Charmeleon', ability: 'Blaze', starterMoves: ['Scratch', 'Ember', 'Smokescreen', 'Dragon Breath'], baseStats: { hp: 39, atk: 52, def: 43, spa: 60, spd: 50, spe: 65 }, isFeaturedStarter: true },
  { dexId: 5, name: 'Charmeleon', gen: 1, types: ['Fire'], evolutionHint: 'Lv.36 -> Charizard', ability: 'Blaze', starterMoves: ['Flamethrower', 'Dragon Breath', 'Slash', 'Smokescreen'], baseStats: { hp: 58, atk: 64, def: 58, spa: 80, spd: 65, spe: 80 } },
  { dexId: 6, name: 'Charizard', gen: 1, types: ['Fire', 'Flying'], evolutionHint: 'Dạng tối cao (Có Mega X/Y)', ability: 'Blaze', starterMoves: ['Flamethrower', 'Air Slash', 'Dragon Claw', 'Roost'], baseStats: { hp: 78, atk: 84, def: 78, spa: 109, spd: 85, spe: 100 }, isFinalStage: true },
  { dexId: 7, name: 'Squirtle', gen: 1, types: ['Water'], evolutionHint: 'Lv.16 -> Wartortle', ability: 'Torrent', starterMoves: ['Tackle', 'Water Gun', 'Withdraw', 'Rapid Spin'], baseStats: { hp: 44, atk: 48, def: 65, spa: 50, spd: 64, spe: 43 }, isFeaturedStarter: true },
  { dexId: 8, name: 'Wartortle', gen: 1, types: ['Water'], evolutionHint: 'Lv.36 -> Blastoise', ability: 'Torrent', starterMoves: ['Water Pulse', 'Bite', 'Rapid Spin', 'Protect'], baseStats: { hp: 59, atk: 63, def: 80, spa: 65, spd: 80, spe: 58 } },
  { dexId: 9, name: 'Blastoise', gen: 1, types: ['Water'], evolutionHint: 'Dạng tối cao (Có Mega)', ability: 'Torrent', starterMoves: ['Hydro Pump', 'Ice Beam', 'Flash Cannon', 'Rapid Spin'], baseStats: { hp: 79, atk: 83, def: 100, spa: 85, spd: 105, spe: 78 }, isFinalStage: true },
  { dexId: 25, name: 'Pikachu', gen: 1, types: ['Electric'], evolutionHint: 'Thunder Stone -> Raichu', ability: 'Static', starterMoves: ['Thunder Shock', 'Quick Attack', 'Electro Ball', 'Iron Tail'], baseStats: { hp: 35, atk: 55, def: 40, spa: 50, spd: 50, spe: 90 }, isFeaturedStarter: true },
  { dexId: 26, name: 'Raichu', gen: 1, types: ['Electric'], evolutionHint: 'Dạng tối cao', ability: 'Static', starterMoves: ['Thunderbolt', 'Quick Attack', 'Volt Switch', 'Focus Blast'], baseStats: { hp: 60, atk: 90, def: 55, spa: 90, spd: 80, spe: 110 }, isFinalStage: true },
  { dexId: 37, name: 'Vulpix', gen: 1, types: ['Fire'], evolutionHint: 'Fire Stone -> Ninetales', ability: 'Flash Fire', starterMoves: ['Ember', 'Quick Attack', 'Will-O-Wisp', 'Confuse Ray'], baseStats: { hp: 38, atk: 41, def: 40, spa: 50, spd: 65, spe: 65 } },
  { dexId: 38, name: 'Ninetales', gen: 1, types: ['Fire'], evolutionHint: 'Dạng tối cao', ability: 'Drought', starterMoves: ['Flamethrower', 'Solar Beam', 'Will-O-Wisp', 'Extrasensory'], baseStats: { hp: 73, atk: 76, def: 75, spa: 81, spd: 100, spe: 100 }, isFinalStage: true },
  { dexId: 58, name: 'Growlithe', gen: 1, types: ['Fire'], evolutionHint: 'Fire Stone -> Arcanine', ability: 'Intimidate', starterMoves: ['Ember', 'Bite', 'Flame Wheel', 'Helping Hand'], baseStats: { hp: 55, atk: 70, def: 45, spa: 70, spd: 50, spe: 60 } },
  { dexId: 59, name: 'Arcanine', gen: 1, types: ['Fire'], evolutionHint: 'Dạng tối cao', ability: 'Intimidate', starterMoves: ['Flare Blitz', 'Extreme Speed', 'Crunch', 'Morning Sun'], baseStats: { hp: 90, atk: 110, def: 80, spa: 100, spd: 80, spe: 95 }, isFinalStage: true },
  { dexId: 63, name: 'Abra', gen: 1, types: ['Psychic'], evolutionHint: 'Lv.16 -> Kadabra', ability: 'Synchronize', starterMoves: ['Teleport', 'Psybeam', 'Confusion', 'Ally Switch'], baseStats: { hp: 25, atk: 20, def: 15, spa: 105, spd: 55, spe: 90 } },
  { dexId: 65, name: 'Alakazam', gen: 1, types: ['Psychic'], evolutionHint: 'Dạng tối cao (Có Mega)', ability: 'Magic Guard', starterMoves: ['Psychic', 'Shadow Ball', 'Dazzling Gleam', 'Recover'], baseStats: { hp: 55, atk: 50, def: 45, spa: 135, spd: 95, spe: 120 }, isFinalStage: true },
  { dexId: 92, name: 'Gastly', gen: 1, types: ['Ghost', 'Poison'], evolutionHint: 'Lv.25 -> Haunter', ability: 'Levitate', starterMoves: ['Lick', 'Night Shade', 'Hypnosis', 'Confuse Ray'], baseStats: { hp: 30, atk: 35, def: 30, spa: 100, spd: 35, spe: 80 } },
  { dexId: 94, name: 'Gengar', gen: 1, types: ['Ghost', 'Poison'], evolutionHint: 'Dạng tối cao (Có Mega)', ability: 'Cursed Body', starterMoves: ['Shadow Ball', 'Sludge Bomb', 'Hypnosis', 'Destiny Bond'], baseStats: { hp: 60, atk: 65, def: 60, spa: 130, spd: 75, spe: 110 }, isFinalStage: true },
  { dexId: 120, name: 'Staryu', gen: 1, types: ['Water'], evolutionHint: 'Water Stone -> Starmie', ability: 'Natural Cure', starterMoves: ['Water Gun', 'Rapid Spin', 'Swift', 'Recover'], baseStats: { hp: 30, atk: 45, def: 55, spa: 70, spd: 55, spe: 85 } },
  { dexId: 121, name: 'Starmie', gen: 1, types: ['Water', 'Psychic'], evolutionHint: 'Dạng tối cao', ability: 'Natural Cure', starterMoves: ['Surf', 'Psychic', 'Ice Beam', 'Recover'], baseStats: { hp: 60, atk: 75, def: 85, spa: 100, spd: 85, spe: 115 }, isFinalStage: true },
  { dexId: 123, name: 'Scyther', gen: 1, types: ['Bug', 'Flying'], evolutionHint: 'Metal Coat -> Scizor', ability: 'Technician', starterMoves: ['Quick Attack', 'Wing Attack', 'Fury Cutter', 'Focus Energy'], baseStats: { hp: 70, atk: 110, def: 80, spa: 55, spd: 80, spe: 105 } },
  { dexId: 129, name: 'Magikarp', gen: 1, types: ['Water'], evolutionHint: 'Lv.20 -> Gyarados', ability: 'Swift Swim', starterMoves: ['Splash', 'Tackle', 'Flail'], baseStats: { hp: 20, atk: 10, def: 55, spa: 15, spd: 20, spe: 80 } },
  { dexId: 130, name: 'Gyarados', gen: 1, types: ['Water', 'Flying'], evolutionHint: 'Dạng tối cao (Có Mega)', ability: 'Intimidate', starterMoves: ['Waterfall', 'Crunch', 'Ice Fang', 'Dragon Dance'], baseStats: { hp: 95, atk: 125, def: 79, spa: 60, spd: 100, spe: 81 }, isFinalStage: true },
  { dexId: 131, name: 'Lapras', gen: 1, types: ['Water', 'Ice'], evolutionHint: 'Dạng tối cao (Có G-Max)', ability: 'Water Absorb', starterMoves: ['Water Pulse', 'Ice Beam', 'Sing', 'Perish Song'], baseStats: { hp: 130, atk: 85, def: 80, spa: 85, spd: 95, spe: 60 }, isFinalStage: true },
  { dexId: 133, name: 'Eevee', gen: 1, types: ['Normal'], evolutionHint: 'Đá tiến hóa / Thân thiết cao (8 nhánh)', ability: 'Adaptability', starterMoves: ['Tackle', 'Quick Attack', 'Swift', 'Baby-Doll Eyes'], baseStats: { hp: 55, atk: 55, def: 50, spa: 45, spd: 65, spe: 55 }, isFeaturedStarter: true },
  { dexId: 134, name: 'Vaporeon', gen: 1, types: ['Water'], evolutionHint: 'Dạng tối cao', ability: 'Water Absorb', starterMoves: ['Surf', 'Ice Beam', 'Wish', 'Acid Armor'], baseStats: { hp: 130, atk: 65, def: 60, spa: 110, spd: 95, spe: 65 }, isFinalStage: true },
  { dexId: 135, name: 'Jolteon', gen: 1, types: ['Electric'], evolutionHint: 'Dạng tối cao', ability: 'Volt Absorb', starterMoves: ['Thunderbolt', 'Volt Switch', 'Shadow Ball', 'Quick Attack'], baseStats: { hp: 65, atk: 65, def: 60, spa: 110, spd: 95, spe: 130 }, isFinalStage: true },
  { dexId: 136, name: 'Flareon', gen: 1, types: ['Fire'], evolutionHint: 'Dạng tối cao', ability: 'Flash Fire', starterMoves: ['Flare Blitz', 'Quick Attack', 'Superpower', 'Will-O-Wisp'], baseStats: { hp: 65, atk: 130, def: 60, spa: 95, spd: 110, spe: 65 }, isFinalStage: true },
  { dexId: 143, name: 'Snorlax', gen: 1, types: ['Normal'], evolutionHint: 'Dạng tối cao (Có G-Max)', ability: 'Thick Fat', starterMoves: ['Body Slam', 'Crunch', 'Rest', 'Sleep Talk'], baseStats: { hp: 160, atk: 110, def: 65, spa: 65, spd: 110, spe: 30 }, isFinalStage: true },
  { dexId: 147, name: 'Dratini', gen: 1, types: ['Dragon'], evolutionHint: 'Lv.30 -> Dragonair', ability: 'Shed Skin', starterMoves: ['Wrap', 'Twister', 'Thunder Wave', 'Aqua Tail'], baseStats: { hp: 41, atk: 64, def: 45, spa: 50, spd: 50, spe: 50 } },
  { dexId: 148, name: 'Dragonair', gen: 1, types: ['Dragon'], evolutionHint: 'Lv.55 -> Dragonite', ability: 'Shed Skin', starterMoves: ['Dragon Pulse', 'Aqua Tail', 'Thunder Wave', 'Extreme Speed'], baseStats: { hp: 61, atk: 84, def: 65, spa: 70, spd: 70, spe: 70 } },
  { dexId: 149, name: 'Dragonite', gen: 1, types: ['Dragon', 'Flying'], evolutionHint: 'Dạng tối cao', ability: 'Multiscale', starterMoves: ['Dragon Claw', 'Extreme Speed', 'Hurricane', 'Dragon Dance'], baseStats: { hp: 91, atk: 134, def: 95, spa: 100, spd: 100, spe: 80 }, isFinalStage: true },
  { dexId: 150, name: 'Mewtwo', gen: 1, types: ['Psychic'], evolutionHint: 'Huyền thoại tối cao', ability: 'Pressure', starterMoves: ['Psystrike', 'Aura Sphere', 'Shadow Ball', 'Recover'], baseStats: { hp: 106, atk: 110, def: 90, spa: 154, spd: 90, spe: 130 }, isFinalStage: true },
  { dexId: 151, name: 'Mew', gen: 1, types: ['Psychic'], evolutionHint: 'Huyền thoại tối cao', ability: 'Synchronize', starterMoves: ['Psychic', 'Aura Sphere', 'Transform', 'Dazzling Gleam'], baseStats: { hp: 100, atk: 100, def: 100, spa: 100, spd: 100, spe: 100 }, isFinalStage: true },

  // Gen 2 Starters & Icons
  { dexId: 152, name: 'Chikorita', gen: 2, types: ['Grass'], evolutionHint: 'Lv.16 -> Bayleef', ability: 'Overgrow', starterMoves: ['Tackle', 'Razor Leaf', 'Synthesis', 'Reflect'], baseStats: { hp: 45, atk: 49, def: 65, spa: 49, spd: 65, spe: 45 }, isFeaturedStarter: true },
  { dexId: 155, name: 'Cyndaquil', gen: 2, types: ['Fire'], evolutionHint: 'Lv.14 -> Quilava', ability: 'Blaze', starterMoves: ['Tackle', 'Ember', 'Quick Attack', 'Smokescreen'], baseStats: { hp: 39, atk: 52, def: 43, spa: 60, spd: 50, spe: 65 }, isFeaturedStarter: true },
  { dexId: 158, name: 'Totodile', gen: 2, types: ['Water'], evolutionHint: 'Lv.18 -> Croconaw', ability: 'Torrent', starterMoves: ['Scratch', 'Water Gun', 'Bite', 'Leer'], baseStats: { hp: 50, atk: 65, def: 64, spa: 44, spd: 48, spe: 43 }, isFeaturedStarter: true },
  { dexId: 175, name: 'Togepi', gen: 2, types: ['Fairy'], evolutionHint: 'Thân thiết cao -> Togetic', ability: 'Serene Grace', starterMoves: ['Fairy Wind', 'Metronome', 'Charm', 'Wish'], baseStats: { hp: 35, atk: 20, def: 65, spa: 40, spd: 65, spe: 20 } },
  { dexId: 196, name: 'Espeon', gen: 2, types: ['Psychic'], evolutionHint: 'Dạng tối cao', ability: 'Magic Bounce', starterMoves: ['Psychic', 'Dazzling Gleam', 'Morning Sun', 'Calm Mind'], baseStats: { hp: 65, atk: 65, def: 60, spa: 130, spd: 95, spe: 110 }, isFinalStage: true },
  { dexId: 197, name: 'Umbreon', gen: 2, types: ['Dark'], evolutionHint: 'Dạng tối cao', ability: 'Synchronize', starterMoves: ['Foul Play', 'Moonlight', 'Toxic', 'Protect'], baseStats: { hp: 95, atk: 65, def: 110, spa: 60, spd: 130, spe: 65 }, isFinalStage: true },
  { dexId: 212, name: 'Scizor', gen: 2, types: ['Bug', 'Steel'], evolutionHint: 'Dạng tối cao (Có Mega)', ability: 'Technician', starterMoves: ['Bullet Punch', 'U-turn', 'Swords Dance', 'Roost'], baseStats: { hp: 70, atk: 130, def: 100, spa: 55, spd: 80, spe: 65 }, isFinalStage: true },
  { dexId: 246, name: 'Larvitar', gen: 2, types: ['Rock', 'Ground'], evolutionHint: 'Lv.30 -> Pupitar', ability: 'Guts', starterMoves: ['Rock Slide', 'Bite', 'Sandstorm', 'Screech'], baseStats: { hp: 50, atk: 64, def: 50, spa: 45, spd: 50, spe: 41 } },
  { dexId: 248, name: 'Tyranitar', gen: 2, types: ['Rock', 'Dark'], evolutionHint: 'Dạng tối cao (Có Mega)', ability: 'Sand Stream', starterMoves: ['Stone Edge', 'Crunch', 'Earthquake', 'Dragon Dance'], baseStats: { hp: 100, atk: 134, def: 110, spa: 95, spd: 100, spe: 61 }, isFinalStage: true },
  { dexId: 249, name: 'Lugia', gen: 2, types: ['Psychic', 'Flying'], evolutionHint: 'Huyền thoại tối cao', ability: 'Multiscale', starterMoves: ['Aeroblast', 'Psychic', 'Recover', 'Calm Mind'], baseStats: { hp: 106, atk: 90, def: 130, spa: 90, spd: 154, spe: 110 }, isFinalStage: true },
  { dexId: 250, name: 'Ho-Oh', gen: 2, types: ['Fire', 'Flying'], evolutionHint: 'Huyền thoại tối cao', ability: 'Regenerator', starterMoves: ['Sacred Fire', 'Brave Bird', 'Recover', 'Earthquake'], baseStats: { hp: 106, atk: 130, def: 90, spa: 110, spd: 154, spe: 90 }, isFinalStage: true },

  // Gen 3 Starters & Icons
  { dexId: 252, name: 'Treecko', gen: 3, types: ['Grass'], evolutionHint: 'Lv.16 -> Grovyle', ability: 'Overgrow', starterMoves: ['Pound', 'Leafage', 'Quick Attack', 'Mega Drain'], baseStats: { hp: 40, atk: 45, def: 35, spa: 65, spd: 55, spe: 70 }, isFeaturedStarter: true },
  { dexId: 254, name: 'Sceptile', gen: 3, types: ['Grass'], evolutionHint: 'Dạng tối cao (Có Mega)', ability: 'Overgrow', starterMoves: ['Leaf Blade', 'Dragon Pulse', 'Energy Ball', 'Detect'], baseStats: { hp: 70, atk: 85, def: 65, spa: 105, spd: 85, spe: 120 }, isFinalStage: true },
  { dexId: 255, name: 'Torchic', gen: 3, types: ['Fire'], evolutionHint: 'Lv.16 -> Combusken', ability: 'Blaze', starterMoves: ['Scratch', 'Ember', 'Quick Attack', 'Peck'], baseStats: { hp: 45, atk: 60, def: 40, spa: 70, spd: 50, spe: 45 }, isFeaturedStarter: true },
  { dexId: 257, name: 'Blaziken', gen: 3, types: ['Fire', 'Fighting'], evolutionHint: 'Dạng tối cao (Có Mega)', ability: 'Speed Boost', starterMoves: ['Blaze Kick', 'Close Combat', 'Protect', 'Swords Dance'], baseStats: { hp: 80, atk: 120, def: 70, spa: 110, spd: 70, spe: 80 }, isFinalStage: true },
  { dexId: 258, name: 'Mudkip', gen: 3, types: ['Water'], evolutionHint: 'Lv.16 -> Marshtomp', ability: 'Torrent', starterMoves: ['Tackle', 'Water Gun', 'Mud-Slap', 'Rock Smash'], baseStats: { hp: 50, atk: 70, def: 50, spa: 50, spd: 50, spe: 40 }, isFeaturedStarter: true },
  { dexId: 260, name: 'Swampert', gen: 3, types: ['Water', 'Ground'], evolutionHint: 'Dạng tối cao (Có Mega)', ability: 'Torrent', starterMoves: ['Waterfall', 'Earthquake', 'Ice Punch', 'Stealth Rock'], baseStats: { hp: 100, atk: 110, def: 90, spa: 85, spd: 90, spe: 60 }, isFinalStage: true },
  { dexId: 280, name: 'Ralts', gen: 3, types: ['Psychic', 'Fairy'], evolutionHint: 'Lv.20 -> Kirlia', ability: 'Trace', starterMoves: ['Disarming Voice', 'Confusion', 'Double Team', 'Teleport'], baseStats: { hp: 28, atk: 25, def: 25, spa: 45, spd: 35, spe: 40 } },
  { dexId: 282, name: 'Gardevoir', gen: 3, types: ['Psychic', 'Fairy'], evolutionHint: 'Dạng tối cao (Có Mega)', ability: 'Trace', starterMoves: ['Moonblast', 'Psychic', 'Calm Mind', 'Mystical Fire'], baseStats: { hp: 68, atk: 65, def: 65, spa: 125, spd: 115, spe: 80 }, isFinalStage: true },
  { dexId: 333, name: 'Swablu', gen: 3, types: ['Normal', 'Flying'], evolutionHint: 'Lv.35 -> Altaria', ability: 'Natural Cure', starterMoves: ['Peck', 'Disarming Voice', 'Sing', 'Cotton Guard'], baseStats: { hp: 45, atk: 40, def: 60, spa: 40, spd: 75, spe: 50 } },
  { dexId: 334, name: 'Altaria', gen: 3, types: ['Dragon', 'Flying'], evolutionHint: 'Dạng tối cao (Có Mega)', ability: 'Natural Cure', starterMoves: ['Dragon Pulse', 'Moonblast', 'Cotton Guard', 'Roost'], baseStats: { hp: 75, atk: 70, def: 90, spa: 70, spd: 105, spe: 80 }, isFinalStage: true },
  { dexId: 349, name: 'Feebas', gen: 3, types: ['Water'], evolutionHint: 'Độ Đẹp tối đa / Prism Scale -> Milotic', ability: 'Swift Swim', starterMoves: ['Splash', 'Tackle', 'Water Pulse', 'Flail'], baseStats: { hp: 20, atk: 15, def: 20, spa: 10, spd: 55, spe: 80 } },
  { dexId: 350, name: 'Milotic', gen: 3, types: ['Water'], evolutionHint: 'Dạng tối cao', ability: 'Marvel Scale', starterMoves: ['Hydro Pump', 'Ice Beam', 'Recover', 'Dragon Tail'], baseStats: { hp: 95, atk: 60, def: 79, spa: 100, spd: 125, spe: 81 }, isFinalStage: true },
  { dexId: 359, name: 'Absol', gen: 3, types: ['Dark'], evolutionHint: 'Dạng tối cao (Có Mega)', ability: 'Super Luck', starterMoves: ['Night Slash', 'Psycho Cut', 'Sucker Punch', 'Swords Dance'], baseStats: { hp: 65, atk: 130, def: 60, spa: 75, spd: 60, spe: 75 }, isFinalStage: true },
  { dexId: 371, name: 'Bagon', gen: 3, types: ['Dragon'], evolutionHint: 'Lv.30 -> Shelgon', ability: 'Rock Head', starterMoves: ['Bite', 'Dragon Breath', 'Ember', 'Focus Energy'], baseStats: { hp: 45, atk: 75, def: 60, spa: 40, spd: 30, spe: 50 } },
  { dexId: 373, name: 'Salamence', gen: 3, types: ['Dragon', 'Flying'], evolutionHint: 'Dạng tối cao (Có Mega)', ability: 'Intimidate', starterMoves: ['Dragon Claw', 'Dual Wingbeat', 'Flamethrower', 'Dragon Dance'], baseStats: { hp: 95, atk: 135, def: 80, spa: 110, spd: 80, spe: 100 }, isFinalStage: true },
  { dexId: 374, name: 'Beldum', gen: 3, types: ['Steel', 'Psychic'], evolutionHint: 'Lv.20 -> Metang', ability: 'Clear Body', starterMoves: ['Tackle', 'Iron Head', 'Zen Headbutt'], baseStats: { hp: 40, atk: 55, def: 80, spa: 35, spd: 60, spe: 30 } },
  { dexId: 376, name: 'Metagross', gen: 3, types: ['Steel', 'Psychic'], evolutionHint: 'Dạng tối cao (Có Mega)', ability: 'Clear Body', starterMoves: ['Meteor Mash', 'Zen Headbutt', 'Bullet Punch', 'Earthquake'], baseStats: { hp: 80, atk: 135, def: 130, spa: 95, spd: 90, spe: 70 }, isFinalStage: true },
  { dexId: 384, name: 'Rayquaza', gen: 3, types: ['Dragon', 'Flying'], evolutionHint: 'Huyền thoại tối cao (Có Mega)', ability: 'Air Lock', starterMoves: ['Dragon Ascent', 'Outrage', 'Extreme Speed', 'Dragon Dance'], baseStats: { hp: 105, atk: 150, def: 90, spa: 150, spd: 90, spe: 95 }, isFinalStage: true },

  // Gen 4 Starters & Icons
  { dexId: 387, name: 'Turtwig', gen: 4, types: ['Grass'], evolutionHint: 'Lv.18 -> Grotle', ability: 'Overgrow', starterMoves: ['Tackle', 'Leafage', 'Bite', 'Withdraw'], baseStats: { hp: 55, atk: 68, def: 64, spa: 45, spd: 55, spe: 31 }, isFeaturedStarter: true },
  { dexId: 390, name: 'Chimchar', gen: 4, types: ['Fire'], evolutionHint: 'Lv.14 -> Monferno', ability: 'Blaze', starterMoves: ['Scratch', 'Ember', 'Mach Punch', 'Taunt'], baseStats: { hp: 44, atk: 58, def: 44, spa: 58, spd: 44, spe: 61 }, isFeaturedStarter: true },
  { dexId: 392, name: 'Infernape', gen: 4, types: ['Fire', 'Fighting'], evolutionHint: 'Dạng tối cao', ability: 'Iron Fist', starterMoves: ['Flare Blitz', 'Close Combat', 'Mach Punch', 'U-turn'], baseStats: { hp: 76, atk: 104, def: 71, spa: 104, spd: 71, spe: 108 }, isFinalStage: true },
  { dexId: 393, name: 'Piplup', gen: 4, types: ['Water'], evolutionHint: 'Lv.16 -> Prinplup', ability: 'Torrent', starterMoves: ['Pound', 'Water Gun', 'Peck', 'Bubble Beam'], baseStats: { hp: 53, atk: 51, def: 53, spa: 61, spd: 56, spe: 40 }, isFeaturedStarter: true },
  { dexId: 403, name: 'Shinx', gen: 4, types: ['Electric'], evolutionHint: 'Lv.15 -> Luxio', ability: 'Intimidate', starterMoves: ['Tackle', 'Spark', 'Bite', 'Baby-Doll Eyes'], baseStats: { hp: 45, atk: 65, def: 34, spa: 40, spd: 34, spe: 45 } },
  { dexId: 405, name: 'Luxray', gen: 4, types: ['Electric'], evolutionHint: 'Dạng tối cao', ability: 'Intimidate', starterMoves: ['Wild Charge', 'Crunch', 'Ice Fang', 'Volt Switch'], baseStats: { hp: 80, atk: 120, def: 79, spa: 95, spd: 79, spe: 70 }, isFinalStage: true },
  { dexId: 443, name: 'Gible', gen: 4, types: ['Dragon', 'Ground'], evolutionHint: 'Lv.24 -> Gabite', ability: 'Rough Skin', starterMoves: ['Tackle', 'Sand Tomb', 'Dragon Breath', 'Bite'], baseStats: { hp: 58, atk: 70, def: 45, spa: 40, spd: 45, spe: 42 } },
  { dexId: 445, name: 'Garchomp', gen: 4, types: ['Dragon', 'Ground'], evolutionHint: 'Dạng tối cao (Có Mega)', ability: 'Rough Skin', starterMoves: ['Dragon Claw', 'Earthquake', 'Iron Head', 'Swords Dance'], baseStats: { hp: 108, atk: 130, def: 95, spa: 80, spd: 85, spe: 102 }, isFinalStage: true },
  { dexId: 447, name: 'Riolu', gen: 4, types: ['Fighting'], evolutionHint: 'Thân thiết cao (Ban ngày) -> Lucario', ability: 'Steadfast', starterMoves: ['Quick Attack', 'Force Palm', 'Vacuum Wave', 'Detect'], baseStats: { hp: 40, atk: 70, def: 40, spa: 35, spd: 40, spe: 60 }, isFeaturedStarter: true },
  { dexId: 448, name: 'Lucario', gen: 4, types: ['Fighting', 'Steel'], evolutionHint: 'Dạng tối cao (Có Mega)', ability: 'Inner Focus', starterMoves: ['Aura Sphere', 'Close Combat', 'Bullet Punch', 'Extreme Speed'], baseStats: { hp: 70, atk: 110, def: 70, spa: 115, spd: 70, spe: 90 }, isFinalStage: true },
  { dexId: 468, name: 'Togekiss', gen: 4, types: ['Fairy', 'Flying'], evolutionHint: 'Dạng tối cao', ability: 'Serene Grace', starterMoves: ['Air Slash', 'Dazzling Gleam', 'Aura Sphere', 'Roost'], baseStats: { hp: 85, atk: 50, def: 95, spa: 120, spd: 115, spe: 80 }, isFinalStage: true },
  { dexId: 470, name: 'Leafeon', gen: 4, types: ['Grass'], evolutionHint: 'Dạng tối cao', ability: 'Chlorophyll', starterMoves: ['Leaf Blade', 'X-Scissor', 'Swords Dance', 'Synthesis'], baseStats: { hp: 65, atk: 110, def: 130, spa: 60, spd: 65, spe: 95 }, isFinalStage: true },
  { dexId: 471, name: 'Glaceon', gen: 4, types: ['Ice'], evolutionHint: 'Dạng tối cao', ability: 'Snow Cloak', starterMoves: ['Ice Beam', 'Freeze-Dry', 'Shadow Ball', 'Mirror Coat'], baseStats: { hp: 65, atk: 60, def: 110, spa: 130, spd: 95, spe: 65 }, isFinalStage: true },
  { dexId: 475, name: 'Gallade', gen: 4, types: ['Psychic', 'Fighting'], evolutionHint: 'Dạng tối cao (Có Mega)', ability: 'Sharpness', starterMoves: ['Sacred Sword', 'Psycho Cut', 'Leaf Blade', 'Swords Dance'], baseStats: { hp: 68, atk: 125, def: 65, spa: 65, spd: 115, spe: 80 }, isFinalStage: true },
  { dexId: 479, name: 'Rotom', gen: 4, types: ['Electric', 'Ghost'], evolutionHint: 'Chuyển đổi 5 dạng thiết bị', ability: 'Levitate', starterMoves: ['Volt Switch', 'Shadow Ball', 'Will-O-Wisp', 'Thunder Wave'], baseStats: { hp: 50, atk: 50, def: 77, spa: 95, spd: 77, spe: 91 }, isFinalStage: true },

  // Gen 5 Starters & Icons
  { dexId: 495, name: 'Snivy', gen: 5, types: ['Grass'], evolutionHint: 'Lv.17 -> Servine', ability: 'Overgrow', starterMoves: ['Tackle', 'Vine Whip', 'Leaf Tornado', 'Leer'], baseStats: { hp: 45, atk: 45, def: 55, spa: 45, spd: 55, spe: 63 }, isFeaturedStarter: true },
  { dexId: 498, name: 'Tepig', gen: 5, types: ['Fire'], evolutionHint: 'Lv.17 -> Pignite', ability: 'Blaze', starterMoves: ['Tackle', 'Ember', 'Flame Charge', 'Defense Curl'], baseStats: { hp: 65, atk: 63, def: 45, spa: 45, spd: 45, spe: 45 }, isFeaturedStarter: true },
  { dexId: 501, name: 'Oshawott', gen: 5, types: ['Water'], evolutionHint: 'Lv.17 -> Dewott', ability: 'Torrent', starterMoves: ['Tackle', 'Water Gun', 'Razor Shell', 'Focus Energy'], baseStats: { hp: 55, atk: 55, def: 45, spa: 63, spd: 45, spe: 45 }, isFeaturedStarter: true },
  { dexId: 570, name: 'Zorua', gen: 5, types: ['Dark'], evolutionHint: 'Lv.30 -> Zoroark', ability: 'Illusion', starterMoves: ['Scratch', 'Feint Attack', 'Fury Swipes', 'Taunt'], baseStats: { hp: 40, atk: 65, def: 40, spa: 80, spd: 40, spe: 65 } },
  { dexId: 571, name: 'Zoroark', gen: 5, types: ['Dark'], evolutionHint: 'Dạng tối cao', ability: 'Illusion', starterMoves: ['Night Daze', 'Flamethrower', 'Focus Blast', 'Nasty Plot'], baseStats: { hp: 60, atk: 105, def: 60, spa: 120, spd: 60, spe: 105 }, isFinalStage: true },
  { dexId: 607, name: 'Litwick', gen: 5, types: ['Ghost', 'Fire'], evolutionHint: 'Lv.41 -> Lampent', ability: 'Flash Fire', starterMoves: ['Ember', 'Astonish', 'Will-O-Wisp', 'Hex'], baseStats: { hp: 50, atk: 30, def: 55, spa: 65, spd: 55, spe: 20 } },
  { dexId: 609, name: 'Chandelure', gen: 5, types: ['Ghost', 'Fire'], evolutionHint: 'Dạng tối cao', ability: 'Flash Fire', starterMoves: ['Shadow Ball', 'Flamethrower', 'Energy Ball', 'Will-O-Wisp'], baseStats: { hp: 60, atk: 55, def: 90, spa: 145, spd: 90, spe: 80 }, isFinalStage: true },
  { dexId: 610, name: 'Axew', gen: 5, types: ['Dragon'], evolutionHint: 'Lv.38 -> Fraxure', ability: 'Mold Breaker', starterMoves: ['Scratch', 'Dragon Claw', 'Dual Chop', 'Dragon Dance'], baseStats: { hp: 46, atk: 87, def: 60, spa: 30, spd: 40, spe: 57 } },
  { dexId: 612, name: 'Haxorus', gen: 5, types: ['Dragon'], evolutionHint: 'Dạng tối cao', ability: 'Mold Breaker', starterMoves: ['Outrage', 'Earthquake', 'Poison Jab', 'Dragon Dance'], baseStats: { hp: 76, atk: 147, def: 90, spa: 60, spd: 70, spe: 97 }, isFinalStage: true },
  { dexId: 636, name: 'Larvesta', gen: 5, types: ['Bug', 'Fire'], evolutionHint: 'Lv.59 -> Volcarona', ability: 'Flame Body', starterMoves: ['Ember', 'Flame Charge', 'Bug Bite', 'String Shot'], baseStats: { hp: 55, atk: 85, def: 55, spa: 50, spd: 55, spe: 60 } },
  { dexId: 637, name: 'Volcarona', gen: 5, types: ['Bug', 'Fire'], evolutionHint: 'Dạng tối cao', ability: 'Flame Body', starterMoves: ['Fiery Dance', 'Bug Buzz', 'Quiver Dance', 'Giga Drain'], baseStats: { hp: 85, atk: 60, def: 65, spa: 135, spd: 105, spe: 100 }, isFinalStage: true },

  // Gen 6 Starters & Icons
  { dexId: 650, name: 'Chespin', gen: 6, types: ['Grass'], evolutionHint: 'Lv.16 -> Quilladin', ability: 'Overgrow', starterMoves: ['Tackle', 'Vine Whip', 'Rollout', 'Bite'], baseStats: { hp: 56, atk: 61, def: 65, spa: 48, spd: 45, spe: 38 }, isFeaturedStarter: true },
  { dexId: 653, name: 'Fennekin', gen: 6, types: ['Fire'], evolutionHint: 'Lv.16 -> Braixen', ability: 'Blaze', starterMoves: ['Scratch', 'Ember', 'Psybeam', 'Howl'], baseStats: { hp: 40, atk: 45, def: 40, spa: 62, spd: 60, spe: 60 }, isFeaturedStarter: true },
  { dexId: 656, name: 'Froakie', gen: 6, types: ['Water'], evolutionHint: 'Lv.16 -> Frogadier', ability: 'Torrent', starterMoves: ['Pound', 'Water Pulse', 'Quick Attack', 'Smokescreen'], baseStats: { hp: 41, atk: 56, def: 40, spa: 62, spd: 44, spe: 71 }, isFeaturedStarter: true },
  { dexId: 658, name: 'Greninja', gen: 6, types: ['Water', 'Dark'], evolutionHint: 'Dạng tối cao', ability: 'Protean', starterMoves: ['Water Shuriken', 'Dark Pulse', 'Ice Beam', 'U-turn'], baseStats: { hp: 72, atk: 95, def: 67, spa: 103, spd: 71, spe: 122 }, isFinalStage: true },
  { dexId: 679, name: 'Honedge', gen: 6, types: ['Steel', 'Ghost'], evolutionHint: 'Lv.35 -> Doublade', ability: 'No Guard', starterMoves: ['Tackle', 'Shadow Sneak', 'Aerial Ace', 'Swords Dance'], baseStats: { hp: 45, atk: 80, def: 100, spa: 35, spd: 37, spe: 28 } },
  { dexId: 681, name: 'Aegislash', gen: 6, types: ['Steel', 'Ghost'], evolutionHint: 'Dạng tối cao', ability: 'Stance Change', starterMoves: ["King's Shield", 'Shadow Ball', 'Flash Cannon', 'Sacred Sword'], baseStats: { hp: 60, atk: 50, def: 140, spa: 50, spd: 140, spe: 60 }, isFinalStage: true },
  { dexId: 700, name: 'Sylveon', gen: 6, types: ['Fairy'], evolutionHint: 'Dạng tối cao', ability: 'Pixilate', starterMoves: ['Hyper Voice', 'Moonblast', 'Mystical Fire', 'Wish'], baseStats: { hp: 95, atk: 65, def: 65, spa: 110, spd: 130, spe: 60 }, isFinalStage: true },
  { dexId: 704, name: 'Goomy', gen: 6, types: ['Dragon'], evolutionHint: 'Lv.40 -> Sliggoo', ability: 'Sap Sipper', starterMoves: ['Tackle', 'Water Gun', 'Dragon Breath', 'Protect'], baseStats: { hp: 45, atk: 50, def: 35, spa: 55, spd: 75, spe: 40 } },
  { dexId: 706, name: 'Goodra', gen: 6, types: ['Dragon'], evolutionHint: 'Dạng tối cao', ability: 'Sap Sipper', starterMoves: ['Dragon Pulse', 'Surf', 'Flamethrower', 'Sludge Bomb'], baseStats: { hp: 90, atk: 100, def: 70, spa: 110, spd: 150, spe: 80 }, isFinalStage: true },

  // Gen 7 Starters & Icons
  { dexId: 722, name: 'Rowlet', gen: 7, types: ['Grass', 'Flying'], evolutionHint: 'Lv.17 -> Dartrix', ability: 'Overgrow', starterMoves: ['Tackle', 'Leafage', 'Astonish', 'Peck'], baseStats: { hp: 68, atk: 55, def: 55, spa: 50, spd: 50, spe: 42 }, isFeaturedStarter: true },
  { dexId: 724, name: 'Decidueye', gen: 7, types: ['Grass', 'Ghost'], evolutionHint: 'Dạng tối cao', ability: 'Long Reach', starterMoves: ['Spirit Shackle', 'Leaf Blade', 'Brave Bird', 'Roost'], baseStats: { hp: 78, atk: 107, def: 75, spa: 100, spd: 100, spe: 70 }, isFinalStage: true },
  { dexId: 725, name: 'Litten', gen: 7, types: ['Fire'], evolutionHint: 'Lv.17 -> Torracat', ability: 'Blaze', starterMoves: ['Scratch', 'Ember', 'Bite', 'Lick'], baseStats: { hp: 45, atk: 65, def: 40, spa: 60, spd: 40, spe: 70 }, isFeaturedStarter: true },
  { dexId: 727, name: 'Incineroar', gen: 7, types: ['Fire', 'Dark'], evolutionHint: 'Dạng tối cao', ability: 'Intimidate', starterMoves: ['Flare Blitz', 'Darkest Lariat', 'Fake Out', 'Parting Shot'], baseStats: { hp: 95, atk: 115, def: 90, spa: 80, spd: 90, spe: 60 }, isFinalStage: true },
  { dexId: 728, name: 'Popplio', gen: 7, types: ['Water'], evolutionHint: 'Lv.17 -> Brionne', ability: 'Torrent', starterMoves: ['Pound', 'Water Gun', 'Disarming Voice', 'Icy Wind'], baseStats: { hp: 50, atk: 54, def: 54, spa: 66, spd: 56, spe: 40 }, isFeaturedStarter: true },
  { dexId: 730, name: 'Primarina', gen: 7, types: ['Water', 'Fairy'], evolutionHint: 'Dạng tối cao', ability: 'Liquid Voice', starterMoves: ['Sparkling Aria', 'Moonblast', 'Ice Beam', 'Calm Mind'], baseStats: { hp: 80, atk: 74, def: 74, spa: 126, spd: 116, spe: 60 }, isFinalStage: true },
  { dexId: 744, name: 'Rockruff', gen: 7, types: ['Rock'], evolutionHint: 'Lv.25 -> Lycanroc', ability: 'Keen Eye', starterMoves: ['Tackle', 'Rock Throw', 'Bite', 'Accelerock'], baseStats: { hp: 45, atk: 65, def: 40, spa: 30, spd: 40, spe: 60 } },
  { dexId: 778, name: 'Mimikyu', gen: 7, types: ['Ghost', 'Fairy'], evolutionHint: 'Dạng tối cao', ability: 'Disguise', starterMoves: ['Play Rough', 'Shadow Claw', 'Shadow Sneak', 'Swords Dance'], baseStats: { hp: 55, atk: 90, def: 80, spa: 50, spd: 105, spe: 96 }, isFinalStage: true },

  // Gen 8 Starters & Icons
  { dexId: 810, name: 'Grookey', gen: 8, types: ['Grass'], evolutionHint: 'Lv.16 -> Thwackey', ability: 'Overgrow', starterMoves: ['Scratch', 'Branch Poke', 'Taunt', 'Razor Leaf'], baseStats: { hp: 50, atk: 65, def: 50, spa: 40, spd: 40, spe: 65 }, isFeaturedStarter: true },
  { dexId: 813, name: 'Scorbunny', gen: 8, types: ['Fire'], evolutionHint: 'Lv.16 -> Raboot', ability: 'Blaze', starterMoves: ['Tackle', 'Ember', 'Quick Attack', 'Double Kick'], baseStats: { hp: 50, atk: 71, def: 40, spa: 40, spd: 40, spe: 69 }, isFeaturedStarter: true },
  { dexId: 815, name: 'Cinderace', gen: 8, types: ['Fire'], evolutionHint: 'Dạng tối cao (Có G-Max)', ability: 'Libero', starterMoves: ['Pyro Ball', 'High Jump Kick', 'U-turn', 'Court Change'], baseStats: { hp: 80, atk: 116, def: 75, spa: 65, spd: 75, spe: 119 }, isFinalStage: true },
  { dexId: 816, name: 'Sobble', gen: 8, types: ['Water'], evolutionHint: 'Lv.16 -> Drizzile', ability: 'Torrent', starterMoves: ['Pound', 'Water Gun', 'Water Pulse', 'U-turn'], baseStats: { hp: 50, atk: 40, def: 40, spa: 70, spd: 40, spe: 70 }, isFeaturedStarter: true },
  { dexId: 823, name: 'Corviknight', gen: 8, types: ['Flying', 'Steel'], evolutionHint: 'Dạng tối cao (Có G-Max)', ability: 'Mirror Armor', starterMoves: ['Brave Bird', 'Iron Head', 'Body Press', 'Roost'], baseStats: { hp: 98, atk: 87, def: 105, spa: 53, spd: 85, spe: 67 }, isFinalStage: true },
  { dexId: 885, name: 'Dreepy', gen: 8, types: ['Dragon', 'Ghost'], evolutionHint: 'Lv.50 -> Drakloak', ability: 'Clear Body', starterMoves: ['Astonish', 'Quick Attack', 'Bite', 'Infestation'], baseStats: { hp: 28, atk: 60, def: 30, spa: 40, spd: 30, spe: 82 } },
  { dexId: 886, name: 'Drakloak', gen: 8, types: ['Dragon', 'Ghost'], evolutionHint: 'Lv.60 -> Dragapult', ability: 'Clear Body', starterMoves: ['Dragon Pulse', 'Phantom Force', 'Shadow Ball', 'U-turn'], baseStats: { hp: 68, atk: 80, def: 50, spa: 60, spd: 50, spe: 102 } },
  { dexId: 887, name: 'Dragapult', gen: 8, types: ['Dragon', 'Ghost'], evolutionHint: 'Dạng tối cao', ability: 'Clear Body', starterMoves: ['Dragon Darts', 'Phantom Force', 'U-turn', 'Dragon Dance'], baseStats: { hp: 88, atk: 120, def: 75, spa: 100, spd: 75, spe: 142 }, isFinalStage: true },

  // Gen 9 Starters & Icons
  { dexId: 906, name: 'Sprigatito', gen: 9, types: ['Grass'], evolutionHint: 'Lv.16 -> Floragato', ability: 'Overgrow', starterMoves: ['Scratch', 'Leafage', 'Quick Attack', 'Bite'], baseStats: { hp: 40, atk: 61, def: 54, spa: 45, spd: 45, spe: 65 }, isFeaturedStarter: true },
  { dexId: 907, name: 'Floragato', gen: 9, types: ['Grass'], evolutionHint: 'Lv.36 -> Meowscarada', ability: 'Overgrow', starterMoves: ['Magical Leaf', 'Bite', 'Seed Bomb', 'U-turn'], baseStats: { hp: 61, atk: 80, def: 63, spa: 60, spd: 63, spe: 83 } },
  { dexId: 908, name: 'Meowscarada', gen: 9, types: ['Grass', 'Dark'], evolutionHint: 'Dạng tối cao', ability: 'Protean', starterMoves: ['Flower Trick', 'Knock Off', 'Play Rough', 'U-turn'], baseStats: { hp: 76, atk: 110, def: 70, spa: 81, spd: 70, spe: 123 }, isFinalStage: true },
  { dexId: 909, name: 'Fuecoco', gen: 9, types: ['Fire'], evolutionHint: 'Lv.16 -> Crocalor', ability: 'Blaze', starterMoves: ['Tackle', 'Ember', 'Bite', 'Incinerate'], baseStats: { hp: 67, atk: 45, def: 59, spa: 63, spd: 40, spe: 36 }, isFeaturedStarter: true },
  { dexId: 911, name: 'Skeledirge', gen: 9, types: ['Fire', 'Ghost'], evolutionHint: 'Dạng tối cao', ability: 'Unaware', starterMoves: ['Torch Song', 'Shadow Ball', 'Slack Off', 'Will-O-Wisp'], baseStats: { hp: 104, atk: 75, def: 100, spa: 110, spd: 75, spe: 66 }, isFinalStage: true },
  { dexId: 912, name: 'Quaxly', gen: 9, types: ['Water'], evolutionHint: 'Lv.16 -> Quaxwell', ability: 'Torrent', starterMoves: ['Pound', 'Water Gun', 'Wing Attack', 'Aqua Jet'], baseStats: { hp: 55, atk: 65, def: 45, spa: 50, spd: 45, spe: 50 }, isFeaturedStarter: true },
  { dexId: 914, name: 'Quaquaval', gen: 9, types: ['Water', 'Fighting'], evolutionHint: 'Dạng tối cao', ability: 'Moxie', starterMoves: ['Aqua Step', 'Close Combat', 'Ice Spinner', 'Roost'], baseStats: { hp: 85, atk: 120, def: 80, spa: 85, spd: 75, spe: 85 }, isFinalStage: true },
  { dexId: 921, name: 'Pawmi', gen: 9, types: ['Electric'], evolutionHint: 'Lv.18 -> Pawmo', ability: 'Static', starterMoves: ['Scratch', 'Thunder Shock', 'Quick Attack', 'Nuzzle'], baseStats: { hp: 45, atk: 50, def: 20, spa: 40, spd: 25, spe: 60 } },
  { dexId: 935, name: 'Charcadet', gen: 9, types: ['Fire'], evolutionHint: 'Auspicious / Malicious Armor -> Armarouge / Ceruledge', ability: 'Flash Fire', starterMoves: ['Ember', 'Astonish', 'Flame Charge', 'Will-O-Wisp'], baseStats: { hp: 40, atk: 50, def: 40, spa: 50, spd: 40, spe: 35 } },
  { dexId: 936, name: 'Armarouge', gen: 9, types: ['Fire', 'Psychic'], evolutionHint: 'Dạng tối cao', ability: 'Flash Fire', starterMoves: ['Armor Cannon', 'Psychic', 'Energy Ball', 'Calm Mind'], baseStats: { hp: 85, atk: 60, def: 100, spa: 125, spd: 80, spe: 75 }, isFinalStage: true },
  { dexId: 937, name: 'Ceruledge', gen: 9, types: ['Fire', 'Ghost'], evolutionHint: 'Dạng tối cao', ability: 'Flash Fire', starterMoves: ['Bitter Blade', 'Shadow Claw', 'Shadow Sneak', 'Swords Dance'], baseStats: { hp: 75, atk: 125, def: 80, spa: 60, spd: 100, spe: 85 }, isFinalStage: true },
  { dexId: 957, name: 'Tinkatink', gen: 9, types: ['Fairy', 'Steel'], evolutionHint: 'Lv.24 -> Tinkatuff', ability: 'Mold Breaker', starterMoves: ['Fairy Wind', 'Astonish', 'Metal Claw', 'Covet'], baseStats: { hp: 50, atk: 45, def: 45, spa: 35, spd: 64, spe: 58 } },
  { dexId: 959, name: 'Tinkaton', gen: 9, types: ['Fairy', 'Steel'], evolutionHint: 'Dạng tối cao', ability: 'Mold Breaker', starterMoves: ['Gigaton Hammer', 'Play Rough', 'Fake Out', 'Knock Off'], baseStats: { hp: 85, atk: 75, def: 77, spa: 70, spd: 105, spe: 94 }, isFinalStage: true },
  { dexId: 996, name: 'Frigibax', gen: 9, types: ['Dragon', 'Ice'], evolutionHint: 'Lv.35 -> Arctibax', ability: 'Thermal Exchange', starterMoves: ['Tackle', 'Icy Wind', 'Dragon Tail', 'Bite'], baseStats: { hp: 65, atk: 75, def: 45, spa: 35, spd: 45, spe: 55 } },
  { dexId: 998, name: 'Baxcalibur', gen: 9, types: ['Dragon', 'Ice'], evolutionHint: 'Dạng tối cao', ability: 'Thermal Exchange', starterMoves: ['Glaive Rush', 'Icicle Crash', 'Ice Shard', 'Dragon Dance'], baseStats: { hp: 115, atk: 145, def: 92, spa: 75, spd: 86, spe: 87 }, isFinalStage: true },
  { dexId: 1007, name: 'Koraidon', gen: 9, types: ['Fighting', 'Dragon'], evolutionHint: 'Huyền thoại Nghịch Lý', ability: 'Orichalcum Pulse', starterMoves: ['Collision Course', 'Dragon Claw', 'Flare Blitz', 'U-turn'], baseStats: { hp: 100, atk: 135, def: 115, spa: 85, spd: 100, spe: 135 }, isFinalStage: true },
  { dexId: 1008, name: 'Miraidon', gen: 9, types: ['Electric', 'Dragon'], evolutionHint: 'Huyền thoại Nghịch Lý', ability: 'Hadron Engine', starterMoves: ['Electro Drift', 'Draco Meteor', 'Volt Switch', 'Dazzling Gleam'], baseStats: { hp: 100, atk: 85, def: 100, spa: 135, spd: 115, spe: 135 }, isFinalStage: true },
  { dexId: 1024, name: 'Terapagos', gen: 9, types: ['Normal'], evolutionHint: 'Huyền thoại Tinh Thể', ability: 'Tera Shift', starterMoves: ['Tera Starstorm', 'Earth Power', 'Calm Mind', 'Rapid Spin'], baseStats: { hp: 90, atk: 65, def: 85, spa: 65, spd: 85, spe: 60 }, isFinalStage: true },
];

export const FEATURED_POKEMON_STARTERS = POKEMON_SPECIES_CATALOG.filter(
  (s) => s.isFeaturedStarter,
);

const SPECIES_BY_KEY = new Map<string, PokemonSpeciesSeed>();
const SPECIES_BY_DEX = new Map<number, PokemonSpeciesSeed>();

for (const s of POKEMON_SPECIES_CATALOG) {
  SPECIES_BY_KEY.set(normalizePokemonNameKey(s.name), s);
  SPECIES_BY_DEX.set(s.dexId, s);
}

// Common extra aliases / Gen 1-9 names -> dexId fallback table
const EXTRA_SPECIES_DEX_IDS: Record<string, number> = {
  pidgey: 16, pidgeotto: 17, pidgeot: 18, rattata: 19, spearow: 21, ekans: 23,
  sandshrew: 27, nidoran: 29, nidoking: 34, nidoqueen: 31, clefairy: 35, jigglypuff: 39,
  zubat: 41, golbat: 42, oddish: 43, meowth: 52, psyduck: 54, golduck: 55,
  mankey: 56, poliwag: 60, poliwhirl: 61, poliwrath: 62, machop: 66, machamp: 68,
  bellsprout: 69, tentacool: 72, geodude: 74, ponyta: 77, slowpoke: 79, magnemite: 81,
  farfetchd: 83, shellder: 90, cloyster: 91, haunter: 93, onix: 95,
  cubone: 104, marowak: 105, chansey: 113, horsea: 116, seadra: 117, goldeen: 118,
  ditto: 132, porygon: 137, aerodactyl: 142, articuno: 144, zapdos: 145, moltres: 146,
  mareep: 179, ampharos: 181, marill: 183, azumarill: 184, wooper: 194, murkrow: 198,
  misdreavus: 200, gligar: 207, steelix: 208, heracross: 214, sneasel: 215,
  houndour: 228, houndoom: 229, kingdra: 230, phanpy: 231, miltank: 241, blissey: 242,
  raikou: 243, entei: 244, suicune: 245, celebi: 251,
  poochyena: 261, zigzagoon: 263, lotad: 270, wingull: 278, kirlia: 281,
  shroomish: 285, breloom: 286, slakoth: 287, makuhita: 296, skitty: 300,
  sableye: 302, mawile: 303, aron: 304, aggron: 306, meditite: 307, electrike: 309,
  roselia: 315, carvanha: 318, sharpedo: 319, wailmer: 320, numel: 322, trapinch: 328,
  flygon: 330, zangoose: 335, corphish: 341, duskull: 355, snorunt: 361, spheal: 363,
  kyogre: 382, groudon: 383, jirachi: 385, deoxys: 386,
  starly: 396, staraptor: 398, bidoof: 399, roserade: 407, buizel: 418,
  buneary: 427, lopunny: 428, spiritomb: 442, gabite: 444, munchlax: 446,
  croagunk: 453, weavile: 461, electivire: 466, magmortar: 467, gliscor: 472,
  froslass: 478, dialga: 483, palkia: 484, giratina: 487, darkrai: 491, arceus: 493,
  lillipup: 506, purrloin: 509, drilbur: 529, excadrill: 530, sandile: 551, krookodile: 553,
  darumaka: 554, minccino: 572, gothita: 574, solosis: 577, deerling: 585,
  joltik: 595, ferroseed: 597, mienfoo: 619, pawniard: 624, bisharp: 625,
  rufflet: 627, deino: 633, hydreigon: 635, reshiram: 643, zekrom: 644,
  fletchling: 661, talonflame: 663, espurr: 677, inkay: 686, tyrantrum: 697,
  hawlucha: 701, dedenne: 702, noibat: 714, noivern: 715, xerneas: 716, yveltal: 717, zygarde: 718,
  lycanroc: 745, mudbray: 749, stufful: 759, bounsweet: 761, wimpod: 767, golisopod: 768,
  jangmoo: 782, kommoo: 784, solgaleo: 791, lunala: 792, necrozma: 800,
  rookidee: 821, wooloo: 831, yamper: 835, toxel: 848, toxtricity: 849,
  hatenna: 856, hatterene: 858, impidimp: 859, grimmsnarl: 861, milcery: 868, alcremie: 869,
  snom: 872, frosmoth: 873, morpeko: 877, duraludon: 884, zacian: 888, zamazenta: 889,
  lechonk: 915, tandemaus: 924, fidough: 926, smoliv: 928, squawkabilly: 931,
  nacli: 932, tadbulb: 938, wattrel: 940, maschiff: 942, shroodle: 944,
  finizen: 963, palafin: 964, cyclizar: 967, flamigo: 973, cetoddle: 974,
  annihilape: 979, clodsire: 980, kingambit: 983, gholdengo: 1000, ogerpon: 1017, pecharunt: 1025,
};

export function normalizePokemonNameKey(raw: string): string {
  return String(raw || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

export function clampPokemonDexId(raw: unknown): number {
  const n = typeof raw === 'number' ? raw : Number(String(raw || '').replace(/[^0-9]/g, ''));
  if (!Number.isFinite(n)) return 0;
  const i = Math.trunc(n);
  if (i < 1 || i > 1025) return 0;
  return i;
}

export function resolvePokemonSpeciesMeta(
  species?: string,
  dexIdInput?: unknown,
): {
  dexId: number;
  species: string;
  seed?: PokemonSpeciesSeed;
} {
  const parsedDex = clampPokemonDexId(dexIdInput);
  const cleanSpecies = String(species || '').trim();
  const normKey = normalizePokemonNameKey(cleanSpecies);

  if (normKey && SPECIES_BY_KEY.has(normKey)) {
    const seed = SPECIES_BY_KEY.get(normKey)!;
    return {
      dexId: parsedDex || seed.dexId,
      species: cleanSpecies || seed.name,
      seed,
    };
  }
  if (parsedDex && SPECIES_BY_DEX.has(parsedDex)) {
    const seed = SPECIES_BY_DEX.get(parsedDex)!;
    return {
      dexId: parsedDex,
      species: cleanSpecies || seed.name,
      seed,
    };
  }
  if (normKey && EXTRA_SPECIES_DEX_IDS[normKey]) {
    return {
      dexId: parsedDex || EXTRA_SPECIES_DEX_IDS[normKey],
      species: cleanSpecies || 'Pokémon',
    };
  }
  // Substring match against catalog names (e.g., "Mega Lucario", "Alolan Vulpix")
  if (normKey) {
    for (const s of POKEMON_SPECIES_CATALOG) {
      const k = normalizePokemonNameKey(s.name);
      if (k.length >= 4 && normKey.includes(k)) {
        return { dexId: parsedDex || s.dexId, species: cleanSpecies || s.name, seed: s };
      }
    }
    for (const [k, id] of Object.entries(EXTRA_SPECIES_DEX_IDS)) {
      if (k.length >= 4 && normKey.includes(k)) {
        return { dexId: parsedDex || id, species: cleanSpecies };
      }
    }
  }
  return {
    dexId: parsedDex,
    species: cleanSpecies || (parsedDex ? `Pokémon #${String(parsedDex).padStart(3, '0')}` : 'Pokémon'),
  };
}

export function getPokemonSpriteUrl(dexId?: number, isShiny = false): string {
  const valid = clampPokemonDexId(dexId);
  if (!valid) return '';
  return isShiny
    ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/shiny/${valid}.png`
    : `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${valid}.png`;
}

export function formatDexNumber(dexId?: number): string {
  const valid = clampPokemonDexId(dexId);
  if (!valid) return '#???';
  return `#${String(valid).padStart(valid >= 1000 ? 4 : 3, '0')}`;
}

export function computePokemonPowerRank(
  level: number,
  baseStats?: MvuPokemonBaseStats,
  explicitRank?: string,
): 'Sơ cấp' | 'Chiến đấu' | 'Tinh anh' | 'Đỉnh cao' {
  const normExplicit = String(explicitRank || '').trim().toLowerCase();
  if (/đỉnh\s*cao|dinh\s*cao|quán\s*quân|champion|master|ace/.test(normExplicit)) {
    return 'Đỉnh cao';
  }
  if (/tinh\s*anh|elite|veteran|cao\s*cấp/.test(normExplicit)) {
    return 'Tinh anh';
  }
  if (/chiến\s*đấu|chien\s*dau|trung\s*cấp|battle/.test(normExplicit)) {
    return 'Chiến đấu';
  }
  if (/sơ\s*cấp|so\s*cap|tân\s*binh|novice|rookie/.test(normExplicit)) {
    return 'Sơ cấp';
  }
  const bst = baseStats
    ? baseStats.hp + baseStats.atk + baseStats.def + baseStats.spa + baseStats.spd + baseStats.spe
    : 0;
  const lv = Number.isFinite(level) ? level : 5;
  if (lv >= 60 || (lv >= 50 && bst >= 540)) return 'Đỉnh cao';
  if (lv >= 38 || (lv >= 32 && bst >= 500)) return 'Tinh anh';
  if (lv >= 18 || (lv >= 15 && bst >= 440)) return 'Chiến đấu';
  return 'Sơ cấp';
}

export interface PokemonTypeStyle {
  vi: string;
  en: string;
  bg: string;
  text: string;
  border: string;
}

const TYPE_STYLES: Record<string, PokemonTypeStyle> = {
  normal: { en: 'Normal', vi: 'Thường', bg: '#475569', text: '#f8fafc', border: '#64748b' },
  fire: { en: 'Fire', vi: 'Lửa', bg: '#c2410c', text: '#fff7ed', border: '#f97316' },
  water: { en: 'Water', vi: 'Nước', bg: '#0369a1', text: '#f0f9ff', border: '#38bdf8' },
  electric: { en: 'Electric', vi: 'Điện', bg: '#a16207', text: '#fefce8', border: '#facc15' },
  grass: { en: 'Grass', vi: 'Cỏ', bg: '#15803d', text: '#f0fdf4', border: '#4ade80' },
  ice: { en: 'Ice', vi: 'Băng', bg: '#0e7490', text: '#ecfeff', border: '#22d3ee' },
  fighting: { en: 'Fighting', vi: 'Giác Đấu', bg: '#991b1b', text: '#fef2f2', border: '#ef4444' },
  poison: { en: 'Poison', vi: 'Độc', bg: '#7e22ce', text: '#faf5ff', border: '#c084fc' },
  ground: { en: 'Ground', vi: 'Đất', bg: '#92400e', text: '#fffbeb', border: '#f59e0b' },
  flying: { en: 'Flying', vi: 'Bay', bg: '#4338ca', text: '#eef2ff', border: '#818cf8' },
  psychic: { en: 'Psychic', vi: 'Tâm Linh', bg: '#be185d', text: '#fdf2f8', border: '#f472b6' },
  bug: { en: 'Bug', vi: 'Côn Trùng', bg: '#4d7c0f', text: '#f7fee7', border: '#a3e635' },
  rock: { en: 'Rock', vi: 'Đá', bg: '#78716c', text: '#fafaf9', border: '#a8a29e' },
  ghost: { en: 'Ghost', vi: 'Ma', bg: '#4c1d95', text: '#f5f3ff', border: '#a78bfa' },
  dragon: { en: 'Dragon', vi: 'Rồng', bg: '#1d4ed8', text: '#eff6ff', border: '#60a5fa' },
  dark: { en: 'Dark', vi: 'Bóng Tối', bg: '#27272a', text: '#e4e4e7', border: '#71717a' },
  steel: { en: 'Steel', vi: 'Thép', bg: '#334155', text: '#f1f5f9', border: '#94a3b8' },
  fairy: { en: 'Fairy', vi: 'Tiên', bg: '#db2777', text: '#fdf2f8', border: '#f9a8d4' },
};

const VI_TO_EN_TYPE: Record<string, string> = {
  thuong: 'normal',
  lua: 'fire',
  hoa: 'fire',
  nuoc: 'water',
  thuy: 'water',
  dien: 'electric',
  loi: 'electric',
  co: 'grass',
  moc: 'grass',
  bang: 'ice',
  giacdau: 'fighting',
  vo: 'fighting',
  doc: 'poison',
  dat: 'ground',
  tho: 'ground',
  bay: 'flying',
  phong: 'flying',
  tamlinh: 'psychic',
  contrung: 'bug',
  bo: 'bug',
  sau: 'bug',
  da: 'rock',
  nham: 'rock',
  ma: 'ghost',
  u: 'ghost',
  rong: 'dragon',
  long: 'dragon',
  bongtoi: 'dark',
  ac: 'dark',
  thep: 'steel',
  kim: 'steel',
  tien: 'fairy',
};

export function resolvePokemonTypeStyle(rawType: string): PokemonTypeStyle {
  const key = normalizePokemonNameKey(rawType);
  if (TYPE_STYLES[key]) return TYPE_STYLES[key];
  const mapped = VI_TO_EN_TYPE[key];
  if (mapped && TYPE_STYLES[mapped]) return TYPE_STYLES[mapped];
  return {
    en: rawType || 'Normal',
    vi: rawType || 'Thường',
    bg: '#334155',
    text: '#f8fafc',
    border: '#64748b',
  };
}

export function estimateDefaultPokemonStats(level: number, seed?: PokemonSpeciesSeed): MvuPokemonBaseStats {
  if (seed?.baseStats) return { ...seed.baseStats };
  const lv = Math.max(1, Math.min(100, Math.round(level || 5)));
  const base = lv >= 50 ? 95 : lv >= 30 ? 75 : lv >= 16 ? 60 : 50;
  return {
    hp: base + 5,
    atk: base,
    def: base,
    spa: base,
    spd: base,
    spe: base,
  };
}

export function clampPokemonLevel(raw: unknown, fallback = 5): number {
  if (raw === '' || raw === null || raw === undefined) return fallback;
  const n = typeof raw === 'number' ? raw : Number(String(raw).replace(/[^0-9.\-]/g, ''));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(1, Math.min(100, Math.round(n)));
}

interface PokemonTierMoves {
  low: string[];
  mid: string[];
  midHigh: string[];
  high: string[];
}

const BEGINNER_ONLY_MOVE_KEYS = new Set<string>([
  'tackle',
  'scratch',
  'pound',
  'ember',
  'watergun',
  'vinewhip',
  'leafage',
  'thundershock',
  'astonish',
  'bite',
  'lick',
  'peck',
  'fairywind',
  'confusion',
  'powdersnow',
  'rockthrow',
  'mudslap',
  'wrap',
  'branchpoke',
  'infestation',
  'growl',
  'leer',
  'tailwhip',
  'smokescreen',
  'defensecurl',
  'splash',
  'stringshot',
  'babydolleyes',
  'disarmingvoice',
  'feintattack',
  'furyswipes',
  'doublekick',
]);

const SPECIES_TIERED_MOVESETS: Record<string, Partial<PokemonTierMoves>> = {
  bulbasaur: {
    low: ['Tackle', 'Vine Whip', 'Leech Seed', 'Growl'],
    mid: ['Razor Leaf', 'Seed Bomb', 'Sludge Bomb', 'Sleep Powder'],
    midHigh: ['Giga Drain', 'Sludge Bomb', 'Leech Seed', 'Sleep Powder'],
    high: ['Energy Ball', 'Sludge Bomb', 'Synthesis', 'Sleep Powder'],
  },
  ivysaur: {
    low: ['Vine Whip', 'Tackle', 'Leech Seed', 'Poison Powder'],
    mid: ['Razor Leaf', 'Venoshock', 'Leech Seed', 'Sleep Powder'],
    midHigh: ['Giga Drain', 'Sludge Bomb', 'Synthesis', 'Sleep Powder'],
    high: ['Energy Ball', 'Sludge Bomb', 'Synthesis', 'Leech Seed'],
  },
  venusaur: {
    low: ['Vine Whip', 'Razor Leaf', 'Poison Powder', 'Leech Seed'],
    mid: ['Razor Leaf', 'Petal Blizzard', 'Sludge Bomb', 'Sleep Powder'],
    midHigh: ['Giga Drain', 'Sludge Bomb', 'Synthesis', 'Sleep Powder'],
    high: ['Solar Beam', 'Sludge Bomb', 'Earth Power', 'Synthesis'],
  },
  charmander: {
    low: ['Scratch', 'Ember', 'Smokescreen', 'Metal Claw'],
    mid: ['Flame Charge', 'Dragon Breath', 'Fire Fang', 'Slash'],
    midHigh: ['Flamethrower', 'Dragon Pulse', 'Air Slash', 'Will-O-Wisp'],
    high: ['Flamethrower', 'Dragon Pulse', 'Fire Blast', 'Will-O-Wisp'],
  },
  charmeleon: {
    low: ['Scratch', 'Ember', 'Dragon Breath', 'Smokescreen'],
    mid: ['Fire Fang', 'Dragon Breath', 'Slash', 'Flame Charge'],
    midHigh: ['Flamethrower', 'Dragon Pulse', 'Dragon Claw', 'Will-O-Wisp'],
    high: ['Flamethrower', 'Dragon Pulse', 'Fire Blast', 'Dragon Claw'],
  },
  charizard: {
    low: ['Scratch', 'Ember', 'Wing Attack', 'Dragon Breath'],
    mid: ['Flame Burst', 'Wing Attack', 'Dragon Breath', 'Slash'],
    midHigh: ['Flamethrower', 'Air Slash', 'Dragon Claw', 'Roost'],
    high: ['Flamethrower', 'Air Slash', 'Dragon Pulse', 'Roost'],
  },
  squirtle: {
    low: ['Tackle', 'Water Gun', 'Withdraw', 'Rapid Spin'],
    mid: ['Water Pulse', 'Bubble Beam', 'Rapid Spin', 'Protect'],
    midHigh: ['Surf', 'Ice Beam', 'Dark Pulse', 'Rapid Spin'],
    high: ['Hydro Pump', 'Ice Beam', 'Aura Sphere', 'Rapid Spin'],
  },
  wartortle: {
    low: ['Tackle', 'Water Gun', 'Rapid Spin', 'Withdraw'],
    mid: ['Water Pulse', 'Bubble Beam', 'Icy Wind', 'Protect'],
    midHigh: ['Surf', 'Ice Beam', 'Aura Sphere', 'Rapid Spin'],
    high: ['Hydro Pump', 'Ice Beam', 'Flash Cannon', 'Rapid Spin'],
  },
  blastoise: {
    low: ['Water Gun', 'Rapid Spin', 'Withdraw', 'Bite'],
    mid: ['Water Pulse', 'Icy Wind', 'Protect', 'Rapid Spin'],
    midHigh: ['Surf', 'Ice Beam', 'Flash Cannon', 'Aura Sphere'],
    high: ['Hydro Pump', 'Ice Beam', 'Flash Cannon', 'Rapid Spin'],
  },
  pikachu: {
    low: ['Thunder Shock', 'Quick Attack', 'Nuzzle', 'Growl'],
    mid: ['Spark', 'Quick Attack', 'Electro Ball', 'Iron Tail'],
    midHigh: ['Thunderbolt', 'Volt Switch', 'Iron Tail', 'Play Rough'],
    high: ['Thunderbolt', 'Volt Switch', 'Surf', 'Play Rough'],
  },
  raichu: {
    low: ['Thunder Shock', 'Quick Attack', 'Nuzzle', 'Thunder Wave'],
    mid: ['Shock Wave', 'Electro Ball', 'Quick Attack', 'Iron Tail'],
    midHigh: ['Thunderbolt', 'Volt Switch', 'Surf', 'Focus Blast'],
    high: ['Thunderbolt', 'Volt Switch', 'Focus Blast', 'Grass Knot'],
  },
  eevee: {
    low: ['Tackle', 'Quick Attack', 'Tail Whip', 'Baby-Doll Eyes'],
    mid: ['Swift', 'Quick Attack', 'Covet', 'Helping Hand'],
    midHigh: ['Hyper Voice', 'Shadow Ball', 'Quick Attack', 'Protect'],
    high: ['Double-Edge', 'Hyper Voice', 'Shadow Ball', 'Wish'],
  },
  lucario: {
    low: ['Quick Attack', 'Force Palm', 'Vacuum Wave', 'Detect'],
    mid: ['Force Palm', 'Aura Sphere', 'Metal Claw', 'Swords Dance'],
    midHigh: ['Aura Sphere', 'Close Combat', 'Flash Cannon', 'Extreme Speed'],
    high: ['Aura Sphere', 'Close Combat', 'Meteor Mash', 'Extreme Speed'],
  },
  riolu: {
    low: ['Quick Attack', 'Counter', 'Vacuum Wave', 'Detect'],
    mid: ['Force Palm', 'Feint', 'Metal Claw', 'Swords Dance'],
    midHigh: ['Close Combat', 'Aura Sphere', 'Bullet Punch', 'Swords Dance'],
    high: ['Close Combat', 'High Jump Kick', 'Zen Headbutt', 'Swords Dance'],
  },
  gastly: {
    low: ['Lick', 'Hypnosis', 'Astonish', 'Confuse Ray'],
    mid: ['Hex', 'Night Shade', 'Venoshock', 'Hypnosis'],
    midHigh: ['Shadow Ball', 'Sludge Bomb', 'Thunderbolt', 'Hypnosis'],
    high: ['Shadow Ball', 'Sludge Bomb', 'Dazzling Gleam', 'Nasty Plot'],
  },
  gengar: {
    low: ['Lick', 'Hypnosis', 'Night Shade', 'Confuse Ray'],
    mid: ['Hex', 'Venoshock', 'Shadow Punch', 'Hypnosis'],
    midHigh: ['Shadow Ball', 'Sludge Bomb', 'Focus Blast', 'Destiny Bond'],
    high: ['Shadow Ball', 'Sludge Bomb', 'Focus Blast', 'Nasty Plot'],
  },
  ralts: {
    low: ['Confusion', 'Disarming Voice', 'Double Team', 'Teleport'],
    mid: ['Psybeam', 'Magical Leaf', 'Calm Mind', 'Teleport'],
    midHigh: ['Psychic', 'Dazzling Gleam', 'Shadow Ball', 'Calm Mind'],
    high: ['Psychic', 'Moonblast', 'Mystical Fire', 'Calm Mind'],
  },
  gardevoir: {
    low: ['Confusion', 'Disarming Voice', 'Draining Kiss', 'Teleport'],
    mid: ['Psybeam', 'Magical Leaf', 'Draining Kiss', 'Calm Mind'],
    midHigh: ['Psychic', 'Dazzling Gleam', 'Mystical Fire', 'Calm Mind'],
    high: ['Moonblast', 'Psychic', 'Mystical Fire', 'Calm Mind'],
  },
  gible: {
    low: ['Tackle', 'Sand Tomb', 'Dragon Breath', 'Bulldoze'],
    mid: ['Dragon Claw', 'Bulldoze', 'Slash', 'Dragon Breath'],
    midHigh: ['Dragon Claw', 'Earthquake', 'Iron Head', 'Swords Dance'],
    high: ['Outrage', 'Earthquake', 'Stone Edge', 'Swords Dance'],
  },
  garchomp: {
    low: ['Sand Tomb', 'Dragon Breath', 'Bite', 'Slash'],
    mid: ['Dragon Claw', 'Bulldoze', 'Fire Fang', 'Crunch'],
    midHigh: ['Dragon Claw', 'Earthquake', 'Iron Head', 'Swords Dance'],
    high: ['Outrage', 'Earthquake', 'Stone Edge', 'Swords Dance'],
  },
  dratini: {
    low: ['Wrap', 'Twister', 'Thunder Wave', 'Aqua Tail'],
    mid: ['Dragon Breath', 'Aqua Tail', 'Agility', 'Thunder Wave'],
    midHigh: ['Dragon Pulse', 'Aqua Tail', 'Extreme Speed', 'Dragon Dance'],
    high: ['Outrage', 'Extreme Speed', 'Dragon Dance', 'Waterfall'],
  },
  dragonair: {
    low: ['Wrap', 'Twister', 'Dragon Breath', 'Thunder Wave'],
    mid: ['Dragon Breath', 'Aqua Tail', 'Thunder Wave', 'Agility'],
    midHigh: ['Dragon Pulse', 'Aqua Tail', 'Extreme Speed', 'Dragon Dance'],
    high: ['Outrage', 'Dragon Pulse', 'Extreme Speed', 'Dragon Dance'],
  },
  dragonite: {
    low: ['Twister', 'Wing Attack', 'Dragon Breath', 'Thunder Wave'],
    mid: ['Dragon Claw', 'Wing Attack', 'Aqua Tail', 'Agility'],
    midHigh: ['Dragon Claw', 'Extreme Speed', 'Hurricane', 'Dragon Dance'],
    high: ['Outrage', 'Extreme Speed', 'Earthquake', 'Dragon Dance'],
  },
  dreepy: {
    low: ['Astonish', 'Infestation', 'Quick Attack', 'Bite'],
    mid: ['Quick Attack', 'Infestation', 'Dragon Tail', 'Baton Pass'],
    midHigh: ['Dragon Pulse', 'Shadow Ball', 'U-turn', 'Dragon Tail'],
    high: ['Draco Meteor', 'Shadow Ball', 'Phantom Force', 'U-turn'],
  },
  drakloak: {
    low: ['Astonish', 'Quick Attack', 'Dragon Breath', 'Hex'],
    mid: ['Dragon Breath', 'Hex', 'U-turn', 'Agility'],
    midHigh: ['Dragon Pulse', 'Shadow Ball', 'U-turn', 'Dragon Dance'],
    high: ['Dragon Pulse', 'Phantom Force', 'Shadow Ball', 'U-turn'],
  },
  dragapult: {
    low: ['Astonish', 'Quick Attack', 'Dragon Breath', 'Hex'],
    mid: ['Dragon Claw', 'Hex', 'U-turn', 'Agility'],
    midHigh: ['Dragon Darts', 'Phantom Force', 'U-turn', 'Dragon Dance'],
    high: ['Dragon Darts', 'Phantom Force', 'Shadow Ball', 'U-turn'],
  },
  sprigatito: {
    low: ['Scratch', 'Leafage', 'Quick Attack', 'Bite'],
    mid: ['Magical Leaf', 'Seed Bomb', 'Hone Claws', 'U-turn'],
    midHigh: ['Energy Ball', 'Night Slash', 'Play Rough', 'U-turn'],
    high: ['Leaf Storm', 'Play Rough', 'Sucker Punch', 'U-turn'],
  },
  floragato: {
    low: ['Leafage', 'Quick Attack', 'Bite', 'Hone Claws'],
    mid: ['Magical Leaf', 'Seed Bomb', 'Slash', 'U-turn'],
    midHigh: ['Seed Bomb', 'Night Slash', 'Play Rough', 'U-turn'],
    high: ['Leaf Storm', 'Play Rough', 'Shadow Claw', 'U-turn'],
  },
  meowscarada: {
    low: ['Leafage', 'Quick Attack', 'Bite', 'Hone Claws'],
    mid: ['Magical Leaf', 'Night Slash', 'Seed Bomb', 'U-turn'],
    midHigh: ['Flower Trick', 'Knock Off', 'Play Rough', 'U-turn'],
    high: ['Flower Trick', 'Knock Off', 'Triple Axel', 'U-turn'],
  },
  fuecoco: {
    low: ['Tackle', 'Ember', 'Bite', 'Round'],
    mid: ['Incinerate', 'Flame Charge', 'Snarl', 'Yawn'],
    midHigh: ['Flamethrower', 'Shadow Ball', 'Hyper Voice', 'Will-O-Wisp'],
    high: ['Fire Blast', 'Shadow Ball', 'Earth Power', 'Slack Off'],
  },
  skeledirge: {
    low: ['Ember', 'Incinerate', 'Bite', 'Yawn'],
    mid: ['Flame Charge', 'Hex', 'Hyper Voice', 'Will-O-Wisp'],
    midHigh: ['Torch Song', 'Shadow Ball', 'Slack Off', 'Will-O-Wisp'],
    high: ['Torch Song', 'Shadow Ball', 'Earth Power', 'Slack Off'],
  },
  quaxly: {
    low: ['Pound', 'Water Gun', 'Work Up', 'Wing Attack'],
    mid: ['Water Pulse', 'Air Cutter', 'Aqua Jet', 'Low Sweep'],
    midHigh: ['Liquidation', 'Brave Bird', 'Close Combat', 'Roost'],
    high: ['Hydro Pump', 'Brave Bird', 'Ice Spinner', 'Roost'],
  },
  quaquaval: {
    low: ['Water Gun', 'Wing Attack', 'Aqua Jet', 'Work Up'],
    mid: ['Water Pulse', 'Low Sweep', 'Air Slash', 'Aqua Jet'],
    midHigh: ['Aqua Step', 'Close Combat', 'Ice Spinner', 'Roost'],
    high: ['Aqua Step', 'Close Combat', 'Brave Bird', 'Ice Spinner'],
  },
  froakie: {
    low: ['Pound', 'Water Gun', 'Quick Attack', 'Lick'],
    mid: ['Water Pulse', 'Quick Attack', 'Aerial Ace', 'Smokescreen'],
    midHigh: ['Surf', 'Dark Pulse', 'Ice Beam', 'U-turn'],
    high: ['Hydro Pump', 'Dark Pulse', 'Ice Beam', 'U-turn'],
  },
  greninja: {
    low: ['Water Gun', 'Quick Attack', 'Lick', 'Aerial Ace'],
    mid: ['Water Pulse', 'Night Slash', 'Aerial Ace', 'Double Team'],
    midHigh: ['Water Shuriken', 'Dark Pulse', 'Ice Beam', 'U-turn'],
    high: ['Hydro Pump', 'Dark Pulse', 'Ice Beam', 'U-turn'],
  },
  zorua: {
    low: ['Scratch', 'Leer', 'Pursuit', 'Fury Swipes'],
    mid: ['Snarl', 'Knock Off', 'Slash', 'Taunt'],
    midHigh: ['Dark Pulse', 'Flamethrower', 'Shadow Ball', 'Nasty Plot'],
    high: ['Night Daze', 'Flamethrower', 'Sludge Bomb', 'Nasty Plot'],
  },
  zoroark: {
    low: ['Scratch', 'Pursuit', 'Fury Swipes', 'Taunt'],
    mid: ['Night Slash', 'Snarl', 'Shadow Claw', 'Swords Dance'],
    midHigh: ['Night Daze', 'Flamethrower', 'Focus Blast', 'Nasty Plot'],
    high: ['Night Daze', 'Flamethrower', 'Focus Blast', 'U-turn'],
  },
  charcadet: {
    low: ['Ember', 'Astonish', 'Clear Smog', 'Will-O-Wisp'],
    mid: ['Flame Charge', 'Night Shade', 'Incinerate', 'Will-O-Wisp'],
    midHigh: ['Flamethrower', 'Psyshock', 'Shadow Ball', 'Will-O-Wisp'],
    high: ['Fire Blast', 'Overheat', 'Shadow Ball', 'Will-O-Wisp'],
  },
  ceruledge: {
    low: ['Ember', 'Astonish', 'Shadow Sneak', 'Flame Charge'],
    mid: ['Flame Charge', 'Shadow Claw', 'Psycho Cut', 'Swords Dance'],
    midHigh: ['Bitter Blade', 'Shadow Claw', 'Shadow Sneak', 'Swords Dance'],
    high: ['Bitter Blade', 'Poltergeist', 'Close Combat', 'Swords Dance'],
  },
  armarouge: {
    low: ['Ember', 'Astonish', 'Psybeam', 'Will-O-Wisp'],
    mid: ['Flame Charge', 'Psyshock', 'Clear Smog', 'Calm Mind'],
    midHigh: ['Armor Cannon', 'Psychic', 'Energy Ball', 'Calm Mind'],
    high: ['Armor Cannon', 'Expanding Force', 'Aura Sphere', 'Calm Mind'],
  },
};

const TYPE_CANON_MOVES_BY_TIER: Record<string, PokemonTierMoves> = {
  Normal: {
    low: ['Tackle', 'Quick Attack', 'Work Up', 'Tail Whip'],
    mid: ['Take Down', 'Swift', 'Crush Claw', 'Protect'],
    midHigh: ['Body Slam', 'Hyper Voice', 'Facade', 'Protect'],
    high: ['Double-Edge', 'Extreme Speed', 'Hyper Voice', 'Swords Dance'],
  },
  Fire: {
    low: ['Ember', 'Flame Charge', 'Smokescreen', 'Quick Attack'],
    mid: ['Flame Burst', 'Fire Fang', 'Will-O-Wisp', 'Flame Charge'],
    midHigh: ['Flamethrower', 'Lava Plume', 'Will-O-Wisp', 'Overheat'],
    high: ['Flare Blitz', 'Flamethrower', 'Fire Blast', 'Overheat'],
  },
  Water: {
    low: ['Water Gun', 'Aqua Jet', 'Rapid Spin', 'Withdraw'],
    mid: ['Water Pulse', 'Bubble Beam', 'Aqua Jet', 'Rain Dance'],
    midHigh: ['Surf', 'Waterfall', 'Ice Beam', 'Scald'],
    high: ['Hydro Pump', 'Liquidation', 'Ice Beam', 'Flip Turn'],
  },
  Electric: {
    low: ['Thunder Shock', 'Quick Attack', 'Nuzzle', 'Charge'],
    mid: ['Spark', 'Shock Wave', 'Electro Ball', 'Thunder Wave'],
    midHigh: ['Thunderbolt', 'Discharge', 'Volt Switch', 'Wild Charge'],
    high: ['Thunderbolt', 'Thunder', 'Volt Switch', 'Wild Charge'],
  },
  Grass: {
    low: ['Vine Whip', 'Leafage', 'Leech Seed', 'Growth'],
    mid: ['Razor Leaf', 'Magical Leaf', 'Giga Drain', 'Synthesis'],
    midHigh: ['Energy Ball', 'Leaf Blade', 'Seed Bomb', 'Synthesis'],
    high: ['Leaf Storm', 'Energy Ball', 'Wood Hammer', 'Synthesis'],
  },
  Ice: {
    low: ['Powder Snow', 'Ice Shard', 'Icy Wind', 'Mist'],
    mid: ['Aurora Beam', 'Ice Fang', 'Icy Wind', 'Hail'],
    midHigh: ['Ice Beam', 'Icicle Crash', 'Freeze-Dry', 'Ice Shard'],
    high: ['Blizzard', 'Ice Beam', 'Icicle Crash', 'Freeze-Dry'],
  },
  Fighting: {
    low: ['Mach Punch', 'Rock Smash', 'Vacuum Wave', 'Detect'],
    mid: ['Force Palm', 'Brick Break', 'Low Sweep', 'Bulk Up'],
    midHigh: ['Aura Sphere', 'Drain Punch', 'Brick Break', 'Bulk Up'],
    high: ['Close Combat', 'Aura Sphere', 'Focus Blast', 'Swords Dance'],
  },
  Poison: {
    low: ['Poison Sting', 'Acid', 'Clear Smog', 'Toxic Spikes'],
    mid: ['Venoshock', 'Poison Fang', 'Cross Poison', 'Toxic'],
    midHigh: ['Sludge Bomb', 'Poison Jab', 'Toxic', 'Venoshock'],
    high: ['Sludge Wave', 'Gunk Shot', 'Sludge Bomb', 'Toxic'],
  },
  Ground: {
    low: ['Mud-Slap', 'Sand Tomb', 'Bulldoze', 'Mud Shot'],
    mid: ['Bulldoze', 'Dig', 'Stomping Tantrum', 'Sandstorm'],
    midHigh: ['Earth Power', 'Stomping Tantrum', 'Stealth Rock', 'Protect'],
    high: ['Earthquake', 'Earth Power', 'High Horsepower', 'Stealth Rock'],
  },
  Flying: {
    low: ['Peck', 'Gust', 'Quick Attack', 'Tailwind'],
    mid: ['Wing Attack', 'Aerial Ace', 'Air Cutter', 'Roost'],
    midHigh: ['Air Slash', 'Dual Wingbeat', 'Acrobatics', 'Roost'],
    high: ['Hurricane', 'Brave Bird', 'Air Slash', 'Roost'],
  },
  Psychic: {
    low: ['Confusion', 'Psybeam', 'Teleport', 'Calm Mind'],
    mid: ['Psybeam', 'Psyshock', 'Light Screen', 'Calm Mind'],
    midHigh: ['Psychic', 'Psyshock', 'Shadow Ball', 'Calm Mind'],
    high: ['Psychic', 'Expanding Force', 'Future Sight', 'Calm Mind'],
  },
  Bug: {
    low: ['Bug Bite', 'Struggle Bug', 'Fury Cutter', 'String Shot'],
    mid: ['Signal Beam', 'X-Scissor', 'U-turn', 'Bug Bite'],
    midHigh: ['Bug Buzz', 'X-Scissor', 'U-turn', 'Leech Life'],
    high: ['Bug Buzz', 'Megahorn', 'First Impression', 'U-turn'],
  },
  Rock: {
    low: ['Rock Throw', 'Accelerock', 'Sandstorm', 'Harden'],
    mid: ['Rock Tomb', 'Ancient Power', 'Rock Slide', 'Stealth Rock'],
    midHigh: ['Rock Slide', 'Power Gem', 'Stealth Rock', 'Earthquake'],
    high: ['Stone Edge', 'Power Gem', 'Head Smash', 'Stealth Rock'],
  },
  Ghost: {
    low: ['Astonish', 'Lick', 'Shadow Sneak', 'Confuse Ray'],
    mid: ['Hex', 'Shadow Punch', 'Night Shade', 'Will-O-Wisp'],
    midHigh: ['Shadow Ball', 'Shadow Claw', 'Phantom Force', 'Will-O-Wisp'],
    high: ['Shadow Ball', 'Phantom Force', 'Poltergeist', 'Will-O-Wisp'],
  },
  Dragon: {
    low: ['Twister', 'Dragon Breath', 'Dragon Tail', 'Breaking Swipe'],
    mid: ['Dragon Breath', 'Dragon Claw', 'Breaking Swipe', 'Dragon Dance'],
    midHigh: ['Dragon Pulse', 'Dragon Claw', 'Dragon Dance', 'Outrage'],
    high: ['Draco Meteor', 'Dragon Pulse', 'Outrage', 'Dragon Dance'],
  },
  Dark: {
    low: ['Bite', 'Pursuit', 'Snarl', 'Taunt'],
    mid: ['Knock Off', 'Night Slash', 'Snarl', 'Taunt'],
    midHigh: ['Dark Pulse', 'Crunch', 'Sucker Punch', 'Nasty Plot'],
    high: ['Dark Pulse', 'Crunch', 'Knock Off', 'Sucker Punch'],
  },
  Steel: {
    low: ['Metal Claw', 'Bullet Punch', 'Mirror Shot', 'Iron Defense'],
    mid: ['Smart Strike', 'Iron Head', 'Flash Cannon', 'Iron Defense'],
    midHigh: ['Iron Head', 'Flash Cannon', 'Bullet Punch', 'Swords Dance'],
    high: ['Meteor Mash', 'Flash Cannon', 'Iron Head', 'Bullet Punch'],
  },
  Fairy: {
    low: ['Fairy Wind', 'Disarming Voice', 'Draining Kiss', 'Charm'],
    mid: ['Dazzling Gleam', 'Draining Kiss', 'Play Rough', 'Charm'],
    midHigh: ['Moonblast', 'Play Rough', 'Dazzling Gleam', 'Calm Mind'],
    high: ['Moonblast', 'Play Rough', 'Dazzling Gleam', 'Draining Kiss'],
  },
};

function getCanonTierKeyForLevel(level: number): keyof PokemonTierMoves {
  const lv = clampPokemonLevel(level, 5);
  if (lv <= 15) return 'low';
  if (lv <= 24) return 'mid';
  if (lv <= 44) return 'midHigh';
  return 'high';
}

function normalizeCanonMoveKey(move: string): string {
  return String(move || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

export function resolvePokemonMovesForLevel(params: {
  species?: string;
  dexId?: number;
  types?: string[];
  level: number;
  seed?: PokemonSpeciesSeed;
}): string[] {
  const lv = clampPokemonLevel(params.level, 5);
  const tier = getCanonTierKeyForLevel(lv);
  const spKey = normalizePokemonNameKey(params.seed?.name || params.species || '');
  const override = spKey ? SPECIES_TIERED_MOVESETS[spKey] : undefined;

  // 1) Explicit canon tier moveset for the species if present
  if (override) {
    const tiered =
      override[tier] ||
      (tier === 'high' ? override.midHigh : undefined) ||
      (tier === 'midHigh' ? override.mid : undefined);
    if (tiered && tiered.length > 0) {
      return tiered.slice(0, 4);
    }
  }

  // 2) If catalog seed matches expected stage and level tier fits, use seed.starterMoves
  if (params.seed?.starterMoves?.length) {
    const seedHasBeginnerMoves = params.seed.starterMoves.some((m) =>
      BEGINNER_ONLY_MOVE_KEYS.has(normalizeCanonMoveKey(m)),
    );
    if (lv <= 18 && !params.seed.isFinalStage) {
      return params.seed.starterMoves.slice(0, 4);
    }
    if (lv >= 25 && (params.seed.isFinalStage || !seedHasBeginnerMoves)) {
      return params.seed.starterMoves.slice(0, 4);
    }
    if (lv >= 16 && lv < 25 && !seedHasBeginnerMoves) {
      return params.seed.starterMoves.slice(0, 4);
    }
  }

  // 3) Synthesize authentic canon STAB + coverage moves from the Pokémon's types & level
  const rawTypes =
    params.types && params.types.length > 0
      ? params.types
      : params.seed?.types || ['Normal'];
  const normalizedTypes = rawTypes
    .map((t) => resolvePokemonTypeStyle(t).en)
    .filter(Boolean)
    .slice(0, 2);
  if (normalizedTypes.length === 0) normalizedTypes.push('Normal');

  const pool1 =
    (TYPE_CANON_MOVES_BY_TIER[normalizedTypes[0]] || TYPE_CANON_MOVES_BY_TIER.Normal)[tier];
  const pool2 =
    normalizedTypes[1]
      ? (TYPE_CANON_MOVES_BY_TIER[normalizedTypes[1]] || TYPE_CANON_MOVES_BY_TIER.Normal)[tier]
      : [];

  const chosen: string[] = [];
  const seen = new Set<string>();
  const pushMove = (mv?: string) => {
    if (!mv) return;
    const k = normalizeCanonMoveKey(mv);
    if (!k || seen.has(k)) return;
    if (lv >= 25 && BEGINNER_ONLY_MOVE_KEYS.has(k)) return;
    seen.add(k);
    chosen.push(mv);
  };

  if (pool2.length > 0) {
    pushMove(pool1[0]);
    pushMove(pool2[0]);
    pushMove(pool1[1]);
    pushMove(pool2[1]);
    pushMove(pool1[2]);
    pushMove(pool2[2]);
  } else {
    for (const mv of pool1) pushMove(mv);
    // Add one clean utility/pivot fallback if single-type pool had < 4 usable moves
    const fallbackType =
      normalizedTypes[0] === 'Normal' ? 'Dark' : 'Normal';
    for (const mv of TYPE_CANON_MOVES_BY_TIER[fallbackType][tier]) {
      if (chosen.length >= 4) break;
      pushMove(mv);
    }
  }

  return chosen.slice(0, 4);
}

export function sanitizePokemonMovesForLevel(
  rawMoves: string[],
  params: {
    species?: string;
    dexId?: number;
    types?: string[];
    level: number;
    seed?: PokemonSpeciesSeed;
  },
): string[] {
  const lv = clampPokemonLevel(params.level, 5);
  const cleaned = rawMoves
    .map((m) => String(m || '').trim())
    .filter(Boolean);

  if (cleaned.length === 0) {
    return resolvePokemonMovesForLevel(params);
  }

  const filtered =
    lv >= 25
      ? cleaned.filter(
          (m) => !BEGINNER_ONLY_MOVE_KEYS.has(normalizeCanonMoveKey(m)),
        )
      : cleaned;

  const deduped: string[] = [];
  const seen = new Set<string>();
  for (const m of filtered) {
    const k = normalizeCanonMoveKey(m);
    if (!k || seen.has(k)) continue;
    seen.add(k);
    deduped.push(m);
    if (deduped.length >= 4) break;
  }

  // If Lv >= 25 stripped beginner moves or fewer than 4 moves remain, fill with level-appropriate canon moves
  if (deduped.length < (lv >= 25 ? 4 : 2)) {
    const canonMoves = resolvePokemonMovesForLevel(params);
    for (const cm of canonMoves) {
      const k = normalizeCanonMoveKey(cm);
      if (!k || seen.has(k)) continue;
      seen.add(k);
      deduped.push(cm);
      if (deduped.length >= 4) break;
    }
  }

  return deduped.slice(0, 4);
}

export type _UnusedLorebookImportGuard = WorldLorebookEntry;
