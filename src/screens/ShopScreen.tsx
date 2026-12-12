import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { CategoryTabs } from '../components/shop/CategoryTabs';
import {
  CoinSvgIcon,
  ExplorerFoxPreview,
  ShopItemArtwork,
} from '../components/shop/ShopArtwork';
import { shopItems } from '../data/shopItems';
import { useGameStore } from '../store/useGameStore';
import { COLORS } from '../theme/colors';
import type { ShopItem, ShopItemCategory } from '../types/game';

export interface ShopScreenProps {
  onBack: () => void;
}

export const ShopScreen: React.FC<ShopScreenProps> = () => {
  const { width } = useWindowDimensions();
  const isTablet = width >= 700;

  const gold = useGameStore((state) => state.gold);
  const purchasedItemIds = useGameStore((state) => state.purchasedItemIds);
  const equippedItems = useGameStore((state) => state.equippedItems);
  const purchaseItem = useGameStore((state) => state.purchaseItem);
  const equipItem = useGameStore((state) => state.equipItem);
  const unequipItem = useGameStore((state) => state.unequipItem);

  const [toast, setToast] = useState<string | null>(null);
  const [filter, setFilter] = useState<ShopItemCategory>('character');

  const activeCharacterId = equippedItems.character ?? 'char_fox';
  const activeCharacterName =
    shopItems.find((i) => i.id === activeCharacterId)?.name ?? 'Kâşif Tilki';

  const filteredItems = shopItems.filter((item) => item.category === filter);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  const handleItemAction = (item: ShopItem) => {
    const isPurchased = purchasedItemIds.includes(item.id) || item.price === 0;
    const activeId =
      item.category === 'character'
        ? equippedItems.character ?? 'char_fox'
        : equippedItems[item.category];
    const isEquipped = activeId === item.id;

    if (isEquipped) {
      if (item.category === 'character') {
        return;
      }
      unequipItem(item.category);
      return;
    }

    if (isPurchased) {
      equipItem(item.category, item.id);
      return;
    }

    const success = purchaseItem(item);
    if (success) {
      equipItem(item.category, item.id);
      showToast(`🎉 ${item.name} alındı ve seçildi!`);
    } else {
      showToast('🪙 Yeterli altının yok! Bölüm oynayarak altın kazanabilirsin.');
    }
  };

  return (
    <View style={styles.root}>
      {/* Sabit Üst Alan: Karakter Önizleme & Kategori Sekmeleri */}
      <View style={styles.fixedTopArea}>
        <View style={styles.heroCard}>
          <View style={styles.heroAvatarBox}>
            <ExplorerFoxPreview equipped={equippedItems} />
          </View>

          <View style={styles.heroInfo}>
            <Text style={styles.heroTitle}>{activeCharacterName}</Text>
            <Text style={styles.heroSubtitle}>
              Eşyaları seç, karakterini süsle!
            </Text>
          </View>
        </View>

        <CategoryTabs
          activeCategory={filter}
          onSelectCategory={setFilter}
        />
      </View>

      {/* Kaydırılabilir Alt Liste */}
      <ScrollView
        style={styles.listScroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.itemsGrid}>
          {filteredItems.map((item) => {
            const isPurchased =
              purchasedItemIds.includes(item.id) || item.price === 0;
            const activeId =
              item.category === 'character'
                ? equippedItems.character ?? 'char_fox'
                : equippedItems[item.category];
            const isEquipped = activeId === item.id;
            const canAfford = gold >= item.price;
            const isUnaffordable = !isPurchased && !canAfford;

            return (
              <View
                key={item.id}
                style={[
                  styles.itemCard,
                  { width: isTablet ? 210 : '47%' },
                  !isPurchased && canAfford && styles.itemCardAffordable,
                  isUnaffordable && styles.itemCardUnaffordable,
                  isEquipped && styles.itemCardEquipped,
                ]}
              >
                <View
                  style={[
                    styles.itemIconStage,
                    isUnaffordable && styles.itemIconStageLocked,
                  ]}
                >
                  <ShopItemArtwork itemId={item.id} size={72} />
                  {isUnaffordable && (
                    <View style={styles.lockBadge}>
                      <Text style={styles.lockBadgeText}>🔒</Text>
                    </View>
                  )}
                </View>

                <Text
                  style={[
                    styles.itemName,
                    isUnaffordable && styles.itemNameLocked,
                  ]}
                  numberOfLines={1}
                >
                  {item.name}
                </Text>

                <Pressable
                  onPress={() => handleItemAction(item)}
                  style={({ pressed }) => [
                    styles.actionBtn,
                    isEquipped
                      ? styles.btnEquipped
                      : isPurchased
                      ? styles.btnEquip
                      : canAfford
                      ? styles.btnBuy
                      : styles.btnDisabled,
                    pressed && styles.pressed3D,
                  ]}
                >
                  {isEquipped || isPurchased ? (
                    <Text style={styles.actionBtnText}>
                      {isEquipped ? '✓ Kuşanıldı' : '✨ Giy'}
                    </Text>
                  ) : (
                    <View style={styles.priceRow}>
                      <CoinSvgIcon size={18} />
                      <Text
                        style={[
                          styles.actionBtnText,
                          !canAfford && styles.actionBtnTextDisabled,
                        ]}
                      >
                        {item.price}
                      </Text>
                    </View>
                  )}
                </Pressable>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {toast && (
        <View style={styles.toastWrap} pointerEvents="none">
          <View style={styles.toastPill}>
            <Text style={styles.toastText}>{toast}</Text>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.pastelSky,
  },
  fixedTopArea: {
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
    borderBottomWidth: 3.5,
    borderBottomColor: '#7DD3FC',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    width: '100%',
    alignItems: 'center',
    gap: 12,
    shadowColor: COLORS.consonantNavy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
    zIndex: 10,
  },
  listScroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
    maxWidth: 940,
    width: '100%',
    alignSelf: 'center',
  },
  heroCard: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: COLORS.creamSurface,
    borderRadius: 30,
    borderWidth: 4,
    borderColor: COLORS.white,
    borderBottomWidth: 8,
    borderBottomColor: '#BAE6FD',
    paddingVertical: 14,
    paddingHorizontal: 18,
    maxWidth: 940,
    width: '100%',
    shadowColor: COLORS.consonantNavy,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  heroAvatarBox: {
    backgroundColor: '#E0F2FE',
    borderRadius: 24,
    borderWidth: 3,
    borderColor: '#BAE6FD',
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroInfo: {
    alignItems: 'center',
    gap: 4,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 4,
    textAlign: 'center',
  },
  heroActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  balancePill: {
    backgroundColor: '#FEF3C7',
    borderWidth: 2,
    borderColor: COLORS.goldYellow,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
  },
  balanceText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#92400E',
  },
  bonusTestBtn: {
    backgroundColor: '#EDE9FE',
    borderWidth: 2,
    borderColor: COLORS.white,
    borderBottomWidth: 4,
    borderBottomColor: '#A855F7',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
  },
  bonusTestText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#6B21A8',
  },
  filterScroll: {
    maxWidth: 940,
    width: '100%',
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 2,
  },
  filterTab: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.borderLight,
    borderBottomWidth: 4,
    borderBottomColor: '#CBD5E1',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterTabActive: {
    backgroundColor: COLORS.goldYellow,
    borderColor: COLORS.white,
    borderBottomColor: COLORS.goldAmber,
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  filterTabTextActive: {
    color: '#92400E',
  },
  itemsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 14,
  },
  itemCard: {
    backgroundColor: COLORS.creamSurface,
    borderRadius: 26,
    borderWidth: 3.5,
    borderColor: COLORS.white,
    borderBottomWidth: 8,
    borderBottomColor: '#CBD5E1',
    padding: 14,
    alignItems: 'center',
    gap: 10,
    shadowColor: COLORS.consonantNavy,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  itemCardEquipped: {
    borderColor: '#22C55E',
    borderBottomColor: '#15803D',
    backgroundColor: '#F0FDF4',
  },
  itemCardAffordable: {
    borderColor: COLORS.goldYellow,
    borderBottomColor: COLORS.goldAmber,
    backgroundColor: '#FFFBEB',
  },
  itemCardUnaffordable: {
    backgroundColor: '#F1F5F9',
    borderColor: '#E2E8F0',
    borderBottomColor: '#CBD5E1',
    opacity: 0.72,
  },
  itemIconStage: {
    width: 96,
    height: 96,
    borderRadius: 24,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#BAE6FD',
    position: 'relative',
  },
  itemIconStageLocked: {
    backgroundColor: '#E2E8F0',
    borderColor: '#CBD5E1',
  },
  lockBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 10,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  lockBadgeText: {
    fontSize: 12,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  itemNameLocked: {
    color: COLORS.textMuted,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  actionBtn: {
    width: '100%',
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: COLORS.white,
    borderBottomWidth: 5,
    alignItems: 'center',
  },
  btnBuy: {
    backgroundColor: COLORS.goldYellow,
    borderBottomColor: COLORS.goldAmber,
  },
  btnEquip: {
    backgroundColor: '#38BDF8',
    borderBottomColor: '#0284C7',
  },
  btnEquipped: {
    backgroundColor: '#22C55E',
    borderBottomColor: '#15803D',
  },
  btnDisabled: {
    backgroundColor: COLORS.disabled,
    borderBottomColor: '#94A3B8',
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.white,
  },
  actionBtnTextDisabled: {
    color: COLORS.textMuted,
  },
  pressed3D: {
    transform: [{ translateY: 2 }],
    borderBottomWidth: 3,
  },
  toastWrap: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
    alignItems: 'center',
  },
  toastPill: {
    backgroundColor: COLORS.consonantNavy,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  toastText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.white,
    textAlign: 'center',
  },
});
