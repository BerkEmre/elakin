import type { Level } from '../../types/game';
import { createLevel } from './levelBuilder';

export const WORLD_1_ID = 'world_1' as const;
export const WORLD_1_GROUP = ['E', 'L', 'A', 'K', 'İ', 'N'] as const;

const WORLD_1_WORDS: readonly string[] = [
  'EL',
  'AL',
  'EK',
  'AK',
  'İL',
  'ELA',
  'İLE',
  'ALİ',
  'KEL',
  'KİL',
  'NİL',
  'NAL',
  'KAN',
  'LALE',
  'KALE',
  'NANE',
  'ANNE',
  'NİNE',
  'EKİN',
  'İLKE',
  'İNEK',
  'İNAN',
  'NİKEL',
  'KANAL',
  'AİLE',
];

/**
 * 1. Dünya (Orman Yolu - E, L, A, K, İ, N Grubu) 25 Bölüm
 */
export const world1Levels: Level[] = WORLD_1_WORDS.map((word, index) =>
  createLevel({
    worldId: WORLD_1_ID,
    worldPrefix: 'w1',
    order: index + 1,
    word,
    targetGroup: WORLD_1_GROUP,
  })
);
