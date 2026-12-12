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
  ExplorerFoxPreview,
  ShopItemArtwork,
} from '../components/shop/ShopArtwork';
import { shopItems } from '../data/shopItems';
import { useGameStore } from '../store/useGameStore';
import { COLORS } from '../theme/colors';
import type { ShopItem, ShopItemCategory } from '../types/game';

export interface CostumeScreenProps {
  onGoToShop: () => void;
}

export const CostumeScreen: React.FC<CostumeScreenProps> = ({ onGoToShop }) => {
  const { width } = useWindowDimensions();
  const isTablet = width >= 700;

  const purchasedItemIds = useGameStore((state) => state.purchasedItemIds);
  const equippedItems = useGameStore((state) => state.equippedItems);
  const equipItem = useGameStore((state) => state.equipItem);
  const unequipItem = useGameStore((state) => state.unequipItem);

  const [tab, setTab] = useState<ShopItemCategory>('character');

  const isItemOwned = (item: ShopItem) =>
    purchasedItemIds.includes(item.id) || item.price === 0;

  const ownedItems = shopItems.filter((item) => isItemOwned(item));
  const ownedOutfits = ownedItems.filter(
    (item) => item.category !== 'character'
  );

  const activeCharacterId = equippedItems.character ?? 'char_fox';
  const activeCharacterName =
    shopItems.find((i) => i.id === activeCharacterId)?.name ?? 'Kâşif Tilki';

  const displayedItems = ownedItems.filter((item) => item.category === tab);

  const handleToggleItem = (item: ShopItem) => {
    const category: ShopItemCategory = item.category;
    const isSelected =
      category === 'character'
        ? activeCharacterId === item.id
        : equippedItems[category] === item.id;

    if (isSelected) {
      if (category !== 'character') {
        unequipItem(category);
      }
      return;
    }

    equipItem(category, item.id);
  };

  return (
    <View style={styles.root}>
      {/* Sabit Üst Alan: Karakter Tasarım Sahnesi & Sekmeler */}
      <View style={styles.fixedTopArea}>
        <View style={styles.stageCard}>
          <View style={styles.avatarStage}>
            <ExplorerFoxPreview equipped={equippedItems} />
          </View>

          <View style={styles.stageMeta}>
            <Text style={styles.stageTitle}>🎨 Karakter Tasarla</Text>
            <Text style={styles.stageSubtitle}>
              {activeCharacterName} • {ownedOutfits.length} Öğe
            </Text>

            <Pressable
              onPress={onGoToShop}
              style={({ pressed }) => [
                styles.shopLinkBtn,
                pressed && styles.pressed3D,
              ]}
            >
              <Text style={styles.shopLinkText}>🛍️ Mağazadan Yeni Eşya Al</Text>
            </Pressable>
          </View>
        </View>

        <CategoryTabs activeCategory={tab} onSelectCategory={setTab} />
      </View>

      {/* Kaydırılabilir Alt Liste */}
      <ScrollView
        style={styles.listScroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >

        {/* Satın Alınan Öğeler Listesi */}
        {displayedItems.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>🛍️</Text>
            <Text style={styles.emptyText}>
              Henüz kıyafet veya aksesuar almadın. Mağazadan yeni eşyalar
              seçebilirsin!
            </Text>
            <Pressable
              onPress={onGoToShop}
              style={({ pressed }) => [
                styles.shopLinkBtn,
                pressed && styles.pressed3D,
              ]}
            >
              <Text style={styles.shopLinkText}>Mağazaya Git</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.grid}>
            {displayedItems.map((item) => {
              const isEquipped =
                item.category === 'character'
                  ? activeCharacterId === item.id
                  : equippedItems[item.category] === item.id;

              return (
                <View
                  key={item.id}
                  style={[
                    styles.slotCard,
                    { width: isTablet ? 210 : '47%' },
                    isEquipped && styles.slotCardEquipped,
                  ]}
                >
                  <View style={styles.iconBox}>
                    <ShopItemArtwork itemId={item.id} size={70} />
                  </View>

                  <Text style={styles.itemName} numberOfLines={1}>
                    {item.name}
                  </Text>

                  <Pressable
                    onPress={() => handleToggleItem(item)}
                    style={({ pressed }) => [
                      styles.actionBtn,
                      isEquipped ? styles.btnRemove : styles.btnWear,
                      pressed && styles.pressed3D,
                    ]}
                  >
                    <Text style={styles.actionText}>
                      {isEquipped
                        ? item.category === 'character'
                          ? '✓ Seçili'
                          : '✓ Üzerinde'
                        : item.category === 'character'
                        ? '✨ Seç'
                        : '✨ Giy'}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F3E8FF',
  },
  fixedTopArea: {
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
    borderBottomWidth: 3.5,
    borderBottomColor: '#C084FC',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    width: '100%',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#581C87',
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
  stageCard: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: COLORS.creamSurface,
    borderRadius: 30,
    borderWidth: 4,
    borderColor: COLORS.white,
    borderBottomWidth: 8,
    borderBottomColor: '#D8B4FE',
    paddingVertical: 14,
    paddingHorizontal: 18,
    maxWidth: 940,
    width: '100%',
  },
  avatarStage: {
    backgroundColor: '#EDE9FE',
    borderRadius: 24,
    borderWidth: 3,
    borderColor: '#DDD6FE',
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageMeta: {
    alignItems: 'center',
    gap: 6,
  },
  stageTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#581C87',
    textAlign: 'center',
  },
  stageSubtitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#7E22CE',
    textAlign: 'center',
  },
  shopLinkBtn: {
    backgroundColor: '#38BDF8',
    borderWidth: 2,
    borderColor: COLORS.white,
    borderBottomWidth: 5,
    borderBottomColor: '#0284C7',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 18,
    marginTop: 4,
  },
  shopLinkText: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.white,
  },
  tabScroll: {
    maxWidth: 940,
    width: '100%',
  },
  tabRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 2,
  },
  tabBtn: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: '#D8B4FE',
    borderBottomWidth: 4,
    borderBottomColor: '#C084FC',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBtnActive: {
    backgroundColor: '#A855F7',
    borderColor: COLORS.white,
    borderBottomColor: '#7E22CE',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#6B21A8',
  },
  tabTextActive: {
    color: COLORS.white,
  },
  emptyCard: {
    backgroundColor: COLORS.creamSurface,
    borderRadius: 28,
    borderWidth: 3,
    borderColor: COLORS.white,
    borderBottomWidth: 7,
    borderBottomColor: '#D8B4FE',
    padding: 28,
    alignItems: 'center',
    gap: 10,
  },
  emptyEmoji: {
    fontSize: 42,
  },
  emptyText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#6B21A8',
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 14,
  },
  slotCard: {
    backgroundColor: COLORS.creamSurface,
    borderRadius: 26,
    borderWidth: 3.5,
    borderColor: COLORS.white,
    borderBottomWidth: 8,
    borderBottomColor: '#D8B4FE',
    padding: 14,
    alignItems: 'center',
    gap: 10,
  },
  slotCardEquipped: {
    borderColor: COLORS.goldYellow,
    borderBottomColor: COLORS.goldAmber,
    backgroundColor: '#FFFBEB',
  },
  iconBox: {
    width: 92,
    height: 92,
    borderRadius: 24,
    backgroundColor: '#F3E8FF',
    borderWidth: 2,
    borderColor: '#E9D5FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemName: {
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.textPrimary,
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
  btnWear: {
    backgroundColor: '#A855F7',
    borderBottomColor: '#7E22CE',
  },
  btnRemove: {
    backgroundColor: '#22C55E',
    borderBottomColor: '#15803D',
  },
  actionText: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.white,
  },
  pressed3D: {
    transform: [{ translateY: 2 }],
    borderBottomWidth: 3,
  },
});
