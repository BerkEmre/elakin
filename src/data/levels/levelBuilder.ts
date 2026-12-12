import type {
  Letter,
  Level,
  LevelActivityType,
  LevelDifficulty,
  LevelNodeBadge,
  Syllable,
} from '../../types/game';

const TURKISH_VOWELS = new Set(['A', 'E', 'I', 'İ', 'O', 'Ö', 'U', 'Ü']);

const PHONETIC_KEY_MAP: Record<string, string> = {
  A: 'a',
  B: 'b',
  C: 'c',
  Ç: 'ç',
  D: 'd',
  E: 'e',
  F: 'f',
  G: 'g',
  Ğ: 'ğ',
  H: 'h',
  I: 'ı',
  İ: 'i',
  J: 'j',
  K: 'k',
  L: 'l',
  M: 'm',
  N: 'n',
  O: 'o',
  Ö: 'ö',
  P: 'p',
  R: 'r',
  S: 's',
  Ş: 'ş',
  T: 't',
  U: 'u',
  Ü: 'ü',
  V: 'v',
  Y: 'y',
  Z: 'z',
};

function isTurkishVowel(char: string): boolean {
  return TURKISH_VOWELS.has(char.toLocaleUpperCase('tr-TR'));
}

/**
 * Türkçe heceleme kurallarına göre kelimeyi hecelerine ayırır:
 * - Her hecede tam olarak 1 sesli harf bulunur.
 * - İki sesli harf arasındaki tek ünsüz sonraki heceye geçer (V-CV: KA-LE).
 * - İki sesli harf arasındaki iki ünsüzden ilki önceki, ikincisi sonraki heceye geçer (VC-CV: AN-NE).
 * - İki sesli harf yan yana gelirse aradan bölünür (V-V: A-İ-LE).
 * - Üç ünsüz yan yana gelirse son ünsüz sonraki heceye geçer (VCC-CV).
 */
export function syllabifyTurkish(rawWord: string): string[] {
  const word = rawWord.trim().toLocaleUpperCase('tr-TR');
  const chars = Array.from(word);
  if (chars.length === 0) return [];

  const vowelIndices: number[] = [];
  chars.forEach((ch, idx) => {
    if (isTurkishVowel(ch)) {
      vowelIndices.push(idx);
    }
  });

  if (vowelIndices.length <= 1) {
    return [word];
  }

  const syllables: string[] = [];
  let startIdx = 0;

  for (let i = 0; i < vowelIndices.length - 1; i += 1) {
    const currVowelIdx = vowelIndices[i]!;
    const nextVowelIdx = vowelIndices[i + 1]!;
    const consonantsBetween = nextVowelIdx - currVowelIdx - 1;

    let splitIdx: number;
    if (consonantsBetween === 0) {
      splitIdx = nextVowelIdx;
    } else if (consonantsBetween === 1) {
      splitIdx = currVowelIdx + 1;
    } else if (consonantsBetween === 2) {
      splitIdx = currVowelIdx + 2;
    } else {
      splitIdx = nextVowelIdx - 1;
    }

    syllables.push(chars.slice(startIdx, splitIdx).join(''));
    startIdx = splitIdx;
  }

  syllables.push(chars.slice(startIdx).join(''));
  return syllables;
}

function buildLetter(char: string, id: string): Letter {
  const upperChar = char.toLocaleUpperCase('tr-TR');
  return {
    id,
    char: upperChar,
    isVowel: isTurkishVowel(upperChar),
    phoneticKey:
      PHONETIC_KEY_MAP[upperChar] ?? upperChar.toLocaleLowerCase('tr-TR'),
  };
}

function buildSyllable(text: string, levelId: string, index: number): Syllable {
  const upperText = text.toLocaleUpperCase('tr-TR');
  const syllableId = `${levelId}_s${index + 1}`;

  return {
    id: syllableId,
    text: upperText,
    letters: Array.from(upperText).map((char, charIdx) =>
      buildLetter(char, `${syllableId}_c${charIdx + 1}`)
    ),
    audioKey: `syllable_${upperText.toLocaleLowerCase('tr-TR')}`,
  };
}

export interface CreateLevelParams {
  worldId: string;
  worldPrefix: string;
  order: number;
  word: string;
  targetGroup: readonly string[];
  baseRewardCoins?: number;
}

/**
 * Verilen kelimeyi Türkçedeki heceleme kurallarına göre otomatik heceler,
 * her 5. bölüme Hazine Sandığı (2x altın), 25. bölüme Bölüm Sonu Yıldızı (3x altın) atar.
 */
export function createLevel({
  worldId,
  worldPrefix,
  order,
  word,
  targetGroup,
  baseRewardCoins,
}: CreateLevelParams): Level {
  const upperWord = word.trim().toLocaleUpperCase('tr-TR');
  const id = `${worldPrefix}_l${order}`;
  const syllableParts = syllabifyTurkish(upperWord);

  const activityType: LevelActivityType =
    upperWord.length <= 2 ? 'syllable_building' : 'word_building';

  const difficulty: LevelDifficulty =
    order <= 8 ? 'easy' : order <= 17 ? 'medium' : 'hard';

  let nodeBadge: LevelNodeBadge | undefined;
  let multiplier = 1;

  if (order === 25) {
    nodeBadge = 'boss';
    multiplier = 3;
  }

  const baseCoins =
    baseRewardCoins ?? (order <= 8 ? 15 : order <= 17 ? 25 : 35);
  const rewardCoins = baseCoins * multiplier;

  const description =
    activityType === 'syllable_building'
      ? `${upperWord} hecesindeki sesleri birleştir ve sesli oku!`
      : `${syllableParts.join(' - ')} hecelerini birleştirerek ${upperWord} kelimesini oku!`;

  return {
    id,
    worldId,
    order,
    title: `Bölüm ${order}: ${upperWord}`,
    displayText: upperWord,
    description,
    targetGroup: [...targetGroup],
    syllables: syllableParts.map((part, idx) => buildSyllable(part, id, idx)),
    activityType,
    difficulty,
    rewardCoins,
    ...(nodeBadge ? { nodeBadge } : {}),
  };
}
