import type { Level } from '../../types/game';
import { createLevel } from './levelBuilder';

export const WORLD_5_ID = 'world_5' as const;
export const WORLD_5_GROUP = ['H', 'V', 'Ğ', 'F', 'J'] as const;

const WORLD_5_WORDS: readonly string[] = [
  'FİL',
  'DAĞ',
  'HALI',
  'VAZO',
  'FARE',
  'AĞAÇ',
  'HAVUÇ',
  'JETON',
  'HOROZ',
  'BAHÇE',
  'FENER',
  'VALİZ',
  'YAĞMUR',
  'FİNCAN',
  'TAVŞAN',
  'HAZİNE',
  'KURBAĞA',
  'EJDERHA',
  'JELİBON',
  'KAHVALTI',
  'KAHRAMAN',
  'GÖKKUŞAĞI',
  'BİLGİSAYAR',
  'HELİKOPTER',
  'KÜTÜPHANE',
];

/**
 * 5. Dünya (Ejderha Kalesi - H, V, Ğ, F, J Grubu) 25 Final Bölümü
 */
export const world5Levels: Level[] = WORLD_5_WORDS.map((word, index) =>
  createLevel({
    worldId: WORLD_5_ID,
    worldPrefix: 'w5',
    order: index + 1,
    word,
    targetGroup: WORLD_5_GROUP,
    baseRewardCoins: index < 8 ? 35 : index < 17 ? 45 : 60,
  })
);
