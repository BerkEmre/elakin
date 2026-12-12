/**
 * "Elakin: Hece & Kelime Macerası" - Çekirdek Oyun Veri Tipleri
 */

/** Tekil harf birimi */
export interface Letter {
  /** Benzersiz harf kimliği (örn. "e", "l_1") */
  id: string;
  /** Ekranda gösterilen harf karakteri */
  char: string;
  /** Sesli (ünlü) harf olup olmadığı (renklendirme ve pedagojik vurgu için) */
  isVowel: boolean;
  /** Fonetik ses dosyası anahtarı (örn. "e", "l", "a", "k", "i", "n") */
  phoneticKey: string;
}

/** Harflerden oluşan hece birimi */
export interface Syllable {
  /** Benzersiz hece kimliği (örn. "el", "la") */
  id: string;
  /** Hece metni (örn. "EL", "LA") */
  text: string;
  /** Heceyi oluşturan harfler */
  letters: Letter[];
  /** Hece okunuşu için ses dosyası anahtarı */
  audioKey?: string;
}

/** Hecelerden oluşan hedef kelime */
export interface Word {
  /** Benzersiz kelime kimliği (örn. "elma", "lale") */
  id: string;
  /** Tam kelime metni */
  text: string;
  /** Kelimeyi oluşturan heceler */
  syllables: Syllable[];
  /** Kelimeyi temsil eden görsel anahtarı veya URI */
  imageKey?: string;
  /** Kelime okunuşu için ses dosyası anahtarı */
  audioKey?: string;
}

/** Bölüm zorluk derecesi */
export type LevelDifficulty = 'easy' | 'medium' | 'hard';

/** Oyun mekaniği türü */
export type LevelActivityType =
  | 'letter_recognition'
  | 'syllable_building'
  | 'word_building'
  | 'listening_match';

/** Kazanılan yıldız sayısı (0: tamamlanmadı, 1-3: başarı derecesi) */
export type StarCount = 0 | 1 | 2 | 3;

/** Bölüm düğüm rozeti (5. bölümler Hazine Sandığı, 25. bölüm Ada Sonu) */
export type LevelNodeBadge = 'chest' | 'boss';

/** Tekil oyun bölümü */
export interface Level {
  /** Benzersiz bölüm kimliği (örn. "w1_l1") */
  id: string;
  /** Ait olduğu dünya kimliği (örn. "world_1") */
  worldId: string;
  /** Dünya içindeki sıra numarası (1'den başlar) */
  order: number;
  /** Bölüm başlığı */
  title: string;
  /** Ekranda gösterilen hedef hece veya kelime */
  displayText: string;
  /** Kısa açıklama veya pedagojik hedef */
  description: string;
  /** Odaklanılan harf veya hece grubu (örn. ["E", "L", "A", "K", "İ", "N"]) */
  targetGroup: string[];
  /** Bölümün hece ve harf yapısı */
  syllables: Syllable[];
  /** Bölümde çalışılacak ek kelimeler (opsiyonel) */
  words?: Word[];
  /** Bölümdeki aktivite türü */
  activityType: LevelActivityType;
  /** Zorluk seviyesi */
  difficulty: LevelDifficulty;
  /** Bölüm tamamlandığında verilecek altın ödülü */
  rewardCoins: number;
  /** Özel düğüm rozeti (sandık veya ada sonu) */
  nodeBadge?: LevelNodeBadge;
  /** Kilidinin açılması için gereken minimum yıldız sayısı */
  requiredStars?: number;
}

/** Dünya tema renkleri */
export interface WorldTheme {
  background: string;
  sky: string;
  path: string;
  pathShadow: string;
  accent: string;
  accentDark: string;
  decorEmojis: readonly string[];
}

/** Dünya meta verisi */
export interface WorldMeta {
  id: string;
  order: number;
  name: string;
  shortName: string;
  emoji: string;
  letterGroup: string[];
  theme: WorldTheme;
}

/** Mağaza eşyası kategorileri */
export type ShopItemCategory =
  | 'character'
  | 'hat'
  | 'glasses'
  | 'cape'
  | 'decor'
  | 'micEffect';

/** Mağaza eşyası tanımı */
export interface ShopItem {
  /** Benzersiz eşya kimliği */
  id: string;
  /** Eşya adı */
  name: string;
  /** Eşya açıklaması */
  description: string;
  /** Eşya kategorisi */
  category: ShopItemCategory;
  /** Altın cinsinden fiyatı */
  price: number;
  /** Görsel veya ikon anahtarı */
  iconKey: string;
  /** Eşyanın kilidini açmak için gereken minimum toplam yıldız (opsiyonel) */
  requiredTotalStars?: number;
}

/** Tamamlanmış bölüm ilerleme kaydı */
export interface CompletedLevelProgress {
  /** Bölüm kimliği */
  levelId: string;
  /** Bölümde kazanılan en yüksek yıldız sayısı (1-3) */
  stars: Exclude<StarCount, 0>;
  /** En yüksek skor (opsiyonel) */
  bestScore?: number;
  /** İlk tamamlanma veya son güncelleme zaman damgası (ISO 8601) */
  completedAt: string;
}

/** Kuşanılan mağaza eşyaları (kategori bazlı) */
export type EquippedItems = Partial<Record<ShopItemCategory, string>>;

/** Oyuncunun kalıcı ilerleme ve envanter durumu */
export interface PlayerState {
  /** Mevcut altın bakiyesi */
  gold: number;
  /** Aktif oynanan veya seçili olan bölüm kimliği */
  activeLevelId: string | null;
  /** Tamamlanan bölümlerin kimliğe göre ilerleme haritası */
  completedLevels: Record<string, CompletedLevelProgress>;
  /** Satın alınmış mağaza eşyalarının kimlik listesi */
  purchasedItemIds: string[];
  /** Kategori bazında şu an kuşanılmış olan eşya kimlikleri */
  equippedItems: EquippedItems;
}
