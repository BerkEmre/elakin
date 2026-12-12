import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type {
  CompletedLevelProgress,
  PlayerState,
  ShopItem,
  ShopItemCategory,
  StarCount,
} from '../types/game';

const STORAGE_KEY = 'hece-kelime-macerasi-game-store';

export interface CompleteLevelPayload {
  levelId: string;
  stars: Exclude<StarCount, 0>;
  rewardCoins?: number;
  bestScore?: number;
}

export interface GameActions {
  /** Aktif görüntülenen dünyayı günceller */
  setActiveWorld: (worldId: string) => void;
  /** Test/geliştirici modu için tüm dünyaların kilidini açar/kapatır */
  setUnlockAllWorlds: (unlocked: boolean) => void;
  /** Aktif oynanan bölümü günceller */
  setActiveLevel: (levelId: string | null) => void;
  /** Oyuncuya altın ekler (negatif değerleri yoksayar) */
  addGold: (amount: number) => void;
  /** Yeterli bakiye varsa altın harcar ve true döner */
  spendGold: (amount: number) => boolean;
  /** Bölümü tamamlar, en yüksek yıldız/skoru korur ve ödül altını ekler */
  completeLevel: (payload: CompleteLevelPayload) => void;
  /** Mağaza eşyasını satın alır (zaten alınmışsa veya bakiye yetersizse false döner) */
  purchaseItem: (item: Pick<ShopItem, 'id' | 'price'>) => boolean;
  /** Satın alınmış eşyayı ilgili kategoriye kuşanır */
  equipItem: (category: ShopItemCategory, itemId: string) => boolean;
  /** Belirtilen kategorideki kuşanılmış eşyayı çıkarır */
  unequipItem: (category: ShopItemCategory) => void;
  /** Tüm tamamlanan bölümlerden kazanılan toplam yıldız sayısını döner */
  getTotalStars: () => number;
  /** Tüm oyuncu ilerlemesini başlangıç değerlerine sıfırlar */
  resetProgress: () => void;
  /** AsyncStorage hidrasyon durumunu günceller */
  setHasHydrated: (hydrated: boolean) => void;
}

export interface GameStore extends PlayerState, GameActions {
  /** Haritada seçili olan dünya kimliği */
  activeWorldId: string;
  /** Ebeveyn/geliştirici ayarı: tüm dünyaları açık tut */
  unlockAllWorlds: boolean;
  /** AsyncStorage'dan ilk yüklemenin tamamlanıp tamamlanmadığını belirtir */
  _hasHydrated: boolean;
}

const INITIAL_PLAYER_STATE: PlayerState = {
  gold: 0,
  activeLevelId: null,
  completedLevels: {},
  purchasedItemIds: ['char_fox'],
  equippedItems: { character: 'char_fox' },
};

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      ...INITIAL_PLAYER_STATE,
      activeWorldId: 'world_1',
      unlockAllWorlds: false,
      _hasHydrated: false,

      setHasHydrated: (hydrated) => set({ _hasHydrated: hydrated }),

      setActiveWorld: (worldId) => set({ activeWorldId: worldId }),

      setUnlockAllWorlds: (unlocked) => set({ unlockAllWorlds: unlocked }),

      setActiveLevel: (levelId) => set({ activeLevelId: levelId }),

      addGold: (amount) => {
        if (amount <= 0) return;
        set((state) => ({ gold: state.gold + amount }));
      },

      spendGold: (amount) => {
        if (amount <= 0) return false;
        const { gold } = get();
        if (gold < amount) return false;

        set({ gold: gold - amount });
        return true;
      },

      completeLevel: ({ levelId, stars, rewardCoins = 0, bestScore }) => {
        set((state) => {
          const existing = state.completedLevels[levelId];
          const highestStars = existing
            ? (Math.max(existing.stars, stars) as Exclude<StarCount, 0>)
            : stars;

          const highestScore =
            bestScore !== undefined
              ? existing?.bestScore !== undefined
                ? Math.max(existing.bestScore, bestScore)
                : bestScore
              : existing?.bestScore;

          const updatedProgress: CompletedLevelProgress = {
            levelId,
            stars: highestStars,
            ...(highestScore !== undefined ? { bestScore: highestScore } : {}),
            completedAt: new Date().toISOString(),
          };

          return {
            gold: state.gold + Math.max(0, rewardCoins),
            completedLevels: {
              ...state.completedLevels,
              [levelId]: updatedProgress,
            },
          };
        });
      },

      purchaseItem: (item) => {
        const { gold, purchasedItemIds } = get();
        if (purchasedItemIds.includes(item.id)) return false;
        if (item.price < 0 || gold < item.price) return false;

        set({
          gold: gold - item.price,
          purchasedItemIds: [...purchasedItemIds, item.id],
        });
        return true;
      },

      equipItem: (category, itemId) => {
        const { purchasedItemIds, equippedItems } = get();
        const isStarterChar = itemId === 'char_fox';
        if (!isStarterChar && !purchasedItemIds.includes(itemId)) return false;

        set({
          purchasedItemIds: purchasedItemIds.includes(itemId)
            ? purchasedItemIds
            : [...purchasedItemIds, itemId],
          equippedItems: {
            ...equippedItems,
            [category]: itemId,
          },
        });
        return true;
      },

      unequipItem: (category) => {
        set((state) => {
          const nextEquipped = { ...state.equippedItems };
          delete nextEquipped[category];
          return { equippedItems: nextEquipped };
        });
      },

      getTotalStars: () => {
        const { completedLevels } = get();
        return Object.values(completedLevels).reduce(
          (total, progress) => total + progress.stars,
          0
        );
      },

      resetProgress: () =>
        set({
          ...INITIAL_PLAYER_STATE,
          activeWorldId: 'world_1',
          unlockAllWorlds: false,
        }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        gold: state.gold,
        activeWorldId: state.activeWorldId,
        unlockAllWorlds: state.unlockAllWorlds,
        activeLevelId: state.activeLevelId,
        completedLevels: state.completedLevels,
        purchasedItemIds: state.purchasedItemIds,
        equippedItems: state.equippedItems,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          if (!state.purchasedItemIds.includes('char_fox')) {
            const prevChar = state.equippedItems.character;
            state.equipItem('character', 'char_fox');
            if (prevChar && prevChar !== 'char_fox') {
              state.equipItem('character', prevChar);
            }
          }
          state.setHasHydrated(true);
        }
      },
    }
  )
);
