import type { Level } from '../../types/game';
import { createLevel } from './levelBuilder';

export const WORLD_3_ID = 'world_3' as const;
export const WORLD_3_GROUP = ['Ö', 'R', 'I', 'D', 'S', 'B'] as const;

const WORLD_3_WORDS: readonly string[] = [
  'ARI',
  'AYI',
  'NAR',
  'BİR',
  'DİL',
  'SÜT',
  'KEDİ',
  'SARI',
  'BABA',
  'DEDE',
  'SIRA',
  'DERE',
  'BALIK',
  'ARABA',
  'BARDAK',
  'ÖRDEK',
  'ORMAN',
  'SABUN',
  'BULUT',
  'DÜRBÜN',
  'YASTIK',
  'DOKTOR',
  'BÜLBÜL',
  'SANDALYE',
  'DONDURMA',
];

/**
 * 3. Dünya (Bulut Krallığı - Ö, R, I, D, S, B Grubu) 25 Bölüm
 */
export const world3Levels: Level[] = WORLD_3_WORDS.map((word, index) =>
  createLevel({
    worldId: WORLD_3_ID,
    worldPrefix: 'w3',
    order: index + 1,
    word,
    targetGroup: WORLD_3_GROUP,
    baseRewardCoins: index < 8 ? 25 : index < 17 ? 35 : 45,
  })
);
