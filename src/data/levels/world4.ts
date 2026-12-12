import type { Level } from '../../types/game';
import { createLevel } from './levelBuilder';

export const WORLD_4_ID = 'world_4' as const;
export const WORLD_4_GROUP = ['Z', 'Ç', 'G', 'Ş', 'C', 'P'] as const;

const WORLD_4_WORDS: readonly string[] = [
  'KUŞ',
  'TAÇ',
  'GÖZ',
  'TOP',
  'ÇAY',
  'UZAY',
  'ÜZÜM',
  'PASTA',
  'ŞAPKA',
  'KİTAP',
  'ÇİÇEK',
  'GÜNEŞ',
  'ROKET',
  'CİVCİV',
  'YILDIZ',
  'GÖZLÜK',
  'PİJAMA',
  'GEZEGEN',
  'KELEBEK',
  'PENCERE',
  'OYUNCAK',
  'ŞEMSİYE',
  'PORTAKAL',
  'ÇİKOLATA',
  'ASTRONOT',
];

/**
 * 4. Dünya (Uzay İstasyonu - Z, Ç, G, Ş, C, P Grubu) 25 Bölüm
 */
export const world4Levels: Level[] = WORLD_4_WORDS.map((word, index) =>
  createLevel({
    worldId: WORLD_4_ID,
    worldPrefix: 'w4',
    order: index + 1,
    word,
    targetGroup: WORLD_4_GROUP,
    baseRewardCoins: index < 8 ? 30 : index < 17 ? 40 : 50,
  })
);
