import type {
  CompletedLevelProgress,
  Level,
  WorldMeta,
} from '../../types/game';
import { WORLD_1_GROUP, WORLD_1_ID, world1Levels } from './world1';
import { WORLD_2_GROUP, WORLD_2_ID, world2Levels } from './world2';
import { WORLD_3_GROUP, WORLD_3_ID, world3Levels } from './world3';
import { WORLD_4_GROUP, WORLD_4_ID, world4Levels } from './world4';
import { WORLD_5_GROUP, WORLD_5_ID, world5Levels } from './world5';

export {
  WORLD_1_ID,
  WORLD_2_ID,
  WORLD_3_ID,
  WORLD_4_ID,
  WORLD_5_ID,
  world1Levels,
  world2Levels,
  world3Levels,
  world4Levels,
  world5Levels,
};

export const WORLDS: WorldMeta[] = [
  {
    id: WORLD_1_ID,
    order: 1,
    name: '1. Dünya: Orman Yolu',
    shortName: 'Orman',
    emoji: '🌲',
    letterGroup: [...WORLD_1_GROUP],
    theme: {
      background: '#86EFAC',
      sky: '#CFE9F7',
      path: '#FEF3C7',
      pathShadow: '#D97706',
      accent: '#52B788',
      accentDark: '#2D6A4F',
      decorEmojis: ['☀️', '🌈', '🦋', '🌲', '🌻', '🌳', '🐝', '🍄', '🐞', '🏡'],
    },
  },
  {
    id: WORLD_2_ID,
    order: 2,
    name: '2. Dünya: Deniz Altı',
    shortName: 'Deniz',
    emoji: '🐠',
    letterGroup: [...WORLD_2_GROUP],
    theme: {
      background: '#7DD3FC',
      sky: '#E0F2FE',
      path: '#FDE68A',
      pathShadow: '#CA8A04',
      accent: '#0EA5E9',
      accentDark: '#0369A1',
      decorEmojis: ['☀️', '⛵', '🐠', '🐙', '🐳', '🦀', '🐚', '🪸', '🐡', '🏝️'],
    },
  },
  {
    id: WORLD_3_ID,
    order: 3,
    name: '3. Dünya: Bulut Krallığı',
    shortName: 'Bulut',
    emoji: '☁️',
    letterGroup: [...WORLD_3_GROUP],
    theme: {
      background: '#DDD6FE',
      sky: '#F5F3FF',
      path: '#FFFFFF',
      pathShadow: '#9333EA',
      accent: '#A855F7',
      accentDark: '#6B21A8',
      decorEmojis: ['🌈', '☁️', '🦄', '✨', '🎈', '🕊️', '🌟', '💫', '🎠', '🏰'],
    },
  },
  {
    id: WORLD_4_ID,
    order: 4,
    name: '4. Dünya: Uzay İstasyonu',
    shortName: 'Uzay',
    emoji: '🚀',
    letterGroup: [...WORLD_4_GROUP],
    theme: {
      background: '#1E293B',
      sky: '#312E81',
      path: '#BAE6FD',
      pathShadow: '#0284C7',
      accent: '#38BDF8',
      accentDark: '#0369A1',
      decorEmojis: ['🌙', '🪐', '🚀', '🛸', '⭐', '☄️', '🌟', '👾', '🛰️', '🌌'],
    },
  },
  {
    id: WORLD_5_ID,
    order: 5,
    name: '5. Dünya: Ejderha Kalesi',
    shortName: 'Kale',
    emoji: '🐉',
    letterGroup: [...WORLD_5_GROUP],
    theme: {
      background: '#FED7AA',
      sky: '#FFEDD5',
      path: '#FEF08A',
      pathShadow: '#C2410C',
      accent: '#F97316',
      accentDark: '#9A3412',
      decorEmojis: ['🔥', '🐉', '🏰', '👑', '💎', '⚔️', '🛡️', '🪄', '🦅', '🏆'],
    },
  },
];

export const LEVELS_BY_WORLD: Record<string, Level[]> = {
  [WORLD_1_ID]: world1Levels,
  [WORLD_2_ID]: world2Levels,
  [WORLD_3_ID]: world3Levels,
  [WORLD_4_ID]: world4Levels,
  [WORLD_5_ID]: world5Levels,
};

/** 5 dünyadaki toplam 125 bölüm */
export const ALL_LEVELS: Level[] = [
  ...world1Levels,
  ...world2Levels,
  ...world3Levels,
  ...world4Levels,
  ...world5Levels,
];

export function getWorldMeta(worldId: string): WorldMeta {
  return WORLDS.find((w) => w.id === worldId) ?? WORLDS[0]!;
}

export function getLevelsByWorld(worldId: string): Level[] {
  return LEVELS_BY_WORLD[worldId] ?? world1Levels;
}

export function getLevelById(levelId: string): Level | undefined {
  return ALL_LEVELS.find((lvl) => lvl.id === levelId);
}

export function getNextLevel(levelId: string): Level | undefined {
  const idx = ALL_LEVELS.findIndex((lvl) => lvl.id === levelId);
  if (idx < 0 || idx + 1 >= ALL_LEVELS.length) return undefined;
  return ALL_LEVELS[idx + 1];
}

/**
 * 1. Dünya her zaman açıktır. Diğer dünyalar bir önceki dünyanın 25. bölümü
 * tamamlandığında veya geliştirici/test modunda `unlockAllWorlds` açıkken açılır.
 */
export function isWorldUnlocked(
  worldId: string,
  completedLevels: Record<string, CompletedLevelProgress>,
  unlockAllWorlds: boolean
): boolean {
  if (unlockAllWorlds) return true;

  const worldIdx = WORLDS.findIndex((w) => w.id === worldId);
  if (worldIdx <= 0) return true;

  const prevWorld = WORLDS[worldIdx - 1];
  if (!prevWorld) return true;

  const prevWorldLevels = getLevelsByWorld(prevWorld.id);
  const lastLevel = prevWorldLevels[prevWorldLevels.length - 1];
  return lastLevel ? Boolean(completedLevels[lastLevel.id]) : false;
}
