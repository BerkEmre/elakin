import type { Level } from '../../types/game';
import { createLevel } from './levelBuilder';

export const WORLD_2_ID = 'world_2' as const;
export const WORLD_2_GROUP = ['O', 'M', 'U', 'T', 'Ü', 'Y'] as const;

const WORLD_2_WORDS: readonly string[] = [
  'OK',
  'AT',
  'ET',
  'OT',
  'AY',
  'YOL',
  'KOL',
  'KUM',
  'TUT',
  'ÜTÜ',
  'OKUL',
  'MASA',
  'KUTU',
  'OYUN',
  'ELMA',
  'LİMON',
  'UMUT',
  'YEMEK',
  'YATAK',
  'KOYUN',
  'TULUM',
  'OYNAK',
  'KUYUM',
  'KALEMLİK',
  'YUMURTA',
];

/**
 * 2. Dünya (Deniz Altı - O, M, U, T, Ü, Y Grubu) 25 Bölüm
 */
export const world2Levels: Level[] = WORLD_2_WORDS.map((word, index) =>
  createLevel({
    worldId: WORLD_2_ID,
    worldPrefix: 'w2',
    order: index + 1,
    word,
    targetGroup: WORLD_2_GROUP,
    baseRewardCoins: index < 8 ? 20 : index < 17 ? 30 : 40,
  })
);
