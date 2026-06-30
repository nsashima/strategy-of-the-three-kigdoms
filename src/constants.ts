import type { Base, Faction, FactionId } from './types';

export const INITIAL_FACTIONS: Record<FactionId, Omit<Faction, 'population' | 'food' | 'army'>> = {
  yamato: {
    id: 'yamato',
    name: '大和',
    color: '#3b82f6', // 青
    accentColor: '#90e0ef',
    isPlayer: false // Will be set during configuration
  },
  buoh: {
    id: 'buoh',
    name: '武凰',
    color: '#e63946', // 赤
    accentColor: '#ffadad',
    isPlayer: false
  },
  seii: {
    id: 'seii',
    name: '聖夷',
    color: '#fbbf24', // 黄色
    accentColor: '#fef08a',
    isPlayer: false
  },
  none: {
    id: 'none',
    name: '中立',
    color: '#6c757d', // 灰色
    accentColor: '#adb5bd',
    isPlayer: false
  }
};

export const INITIAL_BASES: Base[] = [
  // --- 北海道 (将来拡張用: isLocked=true) ---
  { id: 'hakodate', name: '五稜郭', x: 88, y: 15, region: 'hokkaido', isLocked: true, factionId: 'none', population: 3000, food: 3000, army: 0 },
  { id: 'sapporo', name: '札幌', x: 92, y: 8, region: 'hokkaido', isLocked: true, factionId: 'none', population: 5000, food: 4000, army: 0 },

  // --- 東北 (聖夷 & 武凰) ---
  { id: 'hirosaki', name: '弘前城', x: 84, y: 22, region: 'tohoku', isLocked: false, factionId: 'seii', population: 8000, food: 8000, army: 1500 },
  { id: 'kubota', name: '久保田城', x: 81, y: 29, region: 'tohoku', isLocked: false, factionId: 'seii', population: 6000, food: 5000, army: 1000 },
  { id: 'morioka', name: '盛岡城', x: 87, y: 28, region: 'tohoku', isLocked: false, factionId: 'seii', population: 7000, food: 6000, army: 1200 },
  { id: 'yamagata', name: '山形城', x: 79, y: 36, region: 'tohoku', isLocked: false, factionId: 'seii', population: 8500, food: 9000, army: 1400 },
  { id: 'sendai', name: '仙台城', x: 85, y: 36, region: 'tohoku', isLocked: false, factionId: 'buoh', population: 15000, food: 12000, army: 3000 },
  { id: 'aizu', name: '会津若松城', x: 79, y: 43, region: 'tohoku', isLocked: false, factionId: 'buoh', population: 10000, food: 9000, army: 2000 },

  // --- 北陸 (聖夷) ---
  { id: 'kasugayama', name: '春日山城', x: 70, y: 42, region: 'chubu', isLocked: false, factionId: 'seii', population: 9000, food: 10000, army: 1800 },
  { id: 'toyama', name: '富山城', x: 63, y: 44, region: 'chubu', isLocked: false, factionId: 'seii', population: 6500, food: 7000, army: 1100 },
  { id: 'kanazawa', name: '金沢城', x: 58, y: 47, region: 'chubu', isLocked: false, factionId: 'seii', population: 12000, food: 14000, army: 2200 },
  { id: 'fukui', name: '福井城', x: 54, y: 52, region: 'chubu', isLocked: false, factionId: 'seii', population: 9500, food: 10000, army: 1600 },

  // --- 関東 (武凰) ---
  { id: 'mito', name: '水戸城', x: 84, y: 49, region: 'kanto', isLocked: false, factionId: 'buoh', population: 11000, food: 10000, army: 1800 },
  { id: 'utsunomiya', name: '宇都宮城', x: 80, y: 48, region: 'kanto', isLocked: false, factionId: 'buoh', population: 9000, food: 8500, army: 1500 },
  { id: 'maebashi', name: '厩橋城', x: 75, y: 48, region: 'kanto', isLocked: false, factionId: 'buoh', population: 8000, food: 8000, army: 1300 },
  { id: 'oshi', name: '忍城', x: 77, y: 52, region: 'kanto', isLocked: false, factionId: 'buoh', population: 7500, food: 7500, army: 1200 },
  { id: 'edo', name: '江戸城', x: 79, y: 55, region: 'kanto', isLocked: false, factionId: 'buoh', population: 30000, food: 25000, army: 5000 },
  { id: 'sakura', name: '佐倉城', x: 83, y: 56, region: 'kanto', isLocked: false, factionId: 'buoh', population: 8000, food: 8500, army: 1400 },
  { id: 'odawara', name: '小田原城', x: 76, y: 59, region: 'kanto', isLocked: false, factionId: 'buoh', population: 14000, food: 16000, army: 2800 },

  // --- 東海・甲信 (武凰) ---
  { id: 'tsutsuji', name: '躑躅ヶ崎館', x: 72, y: 53, region: 'chubu', isLocked: false, factionId: 'buoh', population: 9000, food: 9500, army: 2000 },
  { id: 'matsumoto', name: '松本城', x: 69, y: 50, region: 'chubu', isLocked: false, factionId: 'buoh', population: 8500, food: 8000, army: 1600 },
  { id: 'sunpu', name: '駿府城', x: 71, y: 60, region: 'chubu', isLocked: false, factionId: 'buoh', population: 13000, food: 12000, army: 2400 },
  { id: 'gifu', name: '岐阜城', x: 62, y: 54, region: 'chubu', isLocked: false, factionId: 'buoh', population: 11000, food: 11000, army: 2200 },

  // --- 東海（大和）---
  { id: 'nagoya', name: '名古屋城', x: 62, y: 58, region: 'chubu', isLocked: false, factionId: 'yamato', population: 18000, food: 16000, army: 3500 },
  { id: 'tsu', name: '津城', x: 59, y: 63, region: 'chubu', isLocked: false, factionId: 'yamato', population: 8000, food: 7500, army: 1400 },

  // --- 近畿 (大和) ---
  { id: 'hikone', name: '彦根城', x: 57, y: 56, region: 'kansai', isLocked: false, factionId: 'yamato', population: 9500, food: 10000, army: 1800 },
  { id: 'nijyo', name: '二条城', x: 53, y: 58, region: 'kansai', isLocked: false, factionId: 'yamato', population: 25000, food: 20000, army: 4500 },
  { id: 'osaka', name: '大坂城', x: 50, y: 61, region: 'kansai', isLocked: false, factionId: 'yamato', population: 28000, food: 26000, army: 5000 },
  { id: 'yamatokoriyama', name: '大和郡山城', x: 53, y: 63, region: 'kansai', isLocked: false, factionId: 'yamato', population: 10000, food: 9500, army: 1900 },
  { id: 'wakayama', name: '和歌山城', x: 49, y: 67, region: 'kansai', isLocked: false, factionId: 'yamato', population: 11000, food: 10500, army: 2100 },
  { id: 'himeji', name: '姫路城', x: 45, y: 60, region: 'kansai', isLocked: false, factionId: 'yamato', population: 15000, food: 17000, army: 3200 },

  // --- 中国 (大和) ---
  { id: 'tottori', name: '鳥取城', x: 41, y: 56, region: 'chugoku', isLocked: false, factionId: 'yamato', population: 7000, food: 7000, army: 1300 },
  { id: 'matsue', name: '松江城', x: 32, y: 56, region: 'chugoku', isLocked: false, factionId: 'yamato', population: 8500, food: 9000, army: 1500 },
  { id: 'okayama', name: '岡山城', x: 38, y: 61, region: 'chugoku', isLocked: false, factionId: 'yamato', population: 11000, food: 11500, army: 2000 },
  { id: 'hiroshima', name: '広島城', x: 29, y: 63, region: 'chugoku', isLocked: false, factionId: 'yamato', population: 16000, food: 15000, army: 2800 },
  { id: 'hagi', name: '萩城', x: 21, y: 65, region: 'chugoku', isLocked: false, factionId: 'yamato', population: 9000, food: 9500, army: 1700 },

  // --- 四国 (大和) ---
  { id: 'takamatsu', name: '高松城', x: 38, y: 69, region: 'shikoku', isLocked: false, factionId: 'yamato', population: 8000, food: 8500, army: 1400 },
  { id: 'tokushima', name: '徳島城', x: 42, y: 72, region: 'shikoku', isLocked: false, factionId: 'yamato', population: 7500, food: 7000, army: 1200 },
  { id: 'matsuyama', name: '松山城', x: 31, y: 73, region: 'shikoku', isLocked: false, factionId: 'yamato', population: 9500, food: 10000, army: 1700 },
  { id: 'kochi', name: '高知城', x: 35, y: 78, region: 'shikoku', isLocked: false, factionId: 'yamato', population: 8000, food: 8500, army: 1300 },

  // --- 九州 (将来拡張用: isLocked=true) ---
  { id: 'dazaifu', name: '大宰府', x: 12, y: 74, region: 'kyushu', isLocked: true, factionId: 'none', population: 15000, food: 13000, army: 0 },
  { id: 'kumamoto', name: '熊本城', x: 10, y: 82, region: 'kyushu', isLocked: true, factionId: 'none', population: 12000, food: 14000, army: 0 },
  { id: 'kagoshima', name: '鹿児島', x: 8, y: 90, region: 'kyushu', isLocked: true, factionId: 'none', population: 10000, food: 9500, army: 0 }
];

export const MAP_CONNECTIONS: [string, string][] = [
  // 北海道 (将来)
  ['sapporo', 'hakodate'],
  ['hakodate', 'hirosaki'], // 青森と接続（海路）

  // 東北
  ['hirosaki', 'kubota'],
  ['hirosaki', 'morioka'],
  ['kubota', 'morioka'],
  ['kubota', 'yamagata'],
  ['morioka', 'sendai'],
  ['yamagata', 'sendai'],
  ['yamagata', 'aizu'],
  ['sendai', 'aizu'],

  // 北陸
  ['kubota', 'kasugayama'], // 海路
  ['yamagata', 'kasugayama'],
  ['aizu', 'kasugayama'],
  ['kasugayama', 'toyama'],
  ['toyama', 'kanazawa'],
  ['kanazawa', 'fukui'],

  // 関東
  ['sendai', 'mito'],
  ['aizu', 'utsunomiya'],
  ['aizu', 'maebashi'],
  ['mito', 'utsunomiya'],
  ['mito', 'oshi'],
  ['mito', 'sakura'],
  ['utsunomiya', 'maebashi'],
  ['utsunomiya', 'oshi'],
  ['maebashi', 'oshi'],
  ['maebashi', 'matsumoto'],
  ['oshi', 'edo'],
  ['sakura', 'edo'],
  ['edo', 'odawara'],

  // 東海・甲信
  ['utsunomiya', 'tsutsuji'],
  ['maebashi', 'tsutsuji'],
  ['tsutsuji', 'matsumoto'],
  ['tsutsuji', 'sunpu'],
  ['matsumoto', 'gifu'],
  ['matsumoto', 'toyama'],
  ['sunpu', 'odawara'],
  ['sunpu', 'nagoya'],
  ['gifu', 'toyama'],
  ['gifu', 'nagoya'],
  ['gifu', 'fukui'],
  ['gifu', 'hikone'],
  ['nagoya', 'tsu'],
  ['nagoya', 'hikone'],

  // 近畿
  ['fukui', 'hikone'],
  ['fukui', 'nijyo'],
  ['hikone', 'nijyo'],
  ['hikone', 'tsu'],
  ['tsu', 'yamatokoriyama'],
  ['tsu', 'wakayama'],
  ['nijyo', 'osaka'],
  ['nijyo', 'yamatokoriyama'],
  ['osaka', 'yamatokoriyama'],
  ['osaka', 'wakayama'],
  ['osaka', 'himeji'],
  ['yamatokoriyama', 'wakayama'],
  
  // 中国
  ['himeji', 'tottori'],
  ['himeji', 'okayama'],
  ['tottori', 'matsue'],
  ['tottori', 'okayama'],
  ['matsue', 'okayama'],
  ['matsue', 'hiroshima'],
  ['matsue', 'hagi'],
  ['okayama', 'hiroshima'],
  ['hiroshima', 'hagi'],

  // 四国
  ['himeji', 'tokushima'], // 海路
  ['wakayama', 'tokushima'], // 海路
  ['okayama', 'takamatsu'], // 海路
  ['takamatsu', 'tokushima'],
  ['takamatsu', 'matsuyama'],
  ['takamatsu', 'kochi'],
  ['tokushima', 'kochi'],
  ['matsuyama', 'kochi'],
  ['matsuyama', 'hiroshima'], // 海路
  
  // 九州 (将来)
  ['hagi', 'dazaifu'], // 山口-福岡（海路/関門）
  ['matsuyama', 'dazaifu'], // 愛媛-福岡
  ['dazaifu', 'kumamoto'],
  ['kumamoto', 'kagoshima']
];
