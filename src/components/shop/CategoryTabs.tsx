import React from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { COLORS } from '../../theme/colors';
import type { ShopItemCategory } from '../../types/game';
import { ShopItemArtwork } from './ShopArtwork';

interface CategoryTabDef {
  key: ShopItemCategory;
  label: string;
  previewItemId: string;
  activeBg: string;
  activeBorderBottom: string;
}

const CATEGORY_TABS: readonly CategoryTabDef[] = [
  {
    key: 'character',
    label: 'Karakter',
    previewItemId: 'char_fox',
    activeBg: '#FDBA74',
    activeBorderBottom: '#EA580C',
  },
  {
    key: 'hat',
    label: 'Şapka',
    previewItemId: 'hat_wizard',
    activeBg: '#DDD6FE',
    activeBorderBottom: '#7E22CE',
  },
  {
    key: 'glasses',
    label: 'Gözlük',
    previewItemId: 'glasses_star',
    activeBg: '#BAE6FD',
    activeBorderBottom: '#0284C7',
  },
  {
    key: 'cape',
    label: 'Pelerin',
    previewItemId: 'cape_super',
    activeBg: '#FECDD3',
    activeBorderBottom: '#E11D48',
  },
  {
    key: 'decor',
    label: 'Dekor',
    previewItemId: 'decor_rainbow_balloon',
    activeBg: '#FBCFE8',
    activeBorderBottom: '#DB2777',
  },
  {
    key: 'micEffect',
    label: 'Mikrofon',
    previewItemId: 'mic_rainbow',
    activeBg: '#FEF08A',
    activeBorderBottom: '#CA8A04',
  },
];

export interface CategoryTabsProps {
  activeCategory: ShopItemCategory;
  onSelectCategory: (category: ShopItemCategory) => void;
}

/**
 * Okuma yazma bilmeyen çocuklar için büyük, renkli SVG ikonlu
 * sağa-sola kaydırılabilir kategori seçici.
 */
export const CategoryTabs: React.FC<CategoryTabsProps> = ({
  activeCategory,
  onSelectCategory,
}) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.row}
    >
      {CATEGORY_TABS.map((tab) => {
        const isActive = activeCategory === tab.key;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onSelectCategory(tab.key)}
            accessibilityRole="button"
            accessibilityLabel={tab.label}
            style={({ pressed }) => [
              styles.tabBtn,
              isActive && {
                backgroundColor: tab.activeBg,
                borderColor: COLORS.white,
                borderBottomColor: tab.activeBorderBottom,
                transform: [{ scale: 1.05 }],
              },
              pressed && styles.tabPressed,
            ]}
          >
            <ShopItemArtwork itemId={tab.previewItemId} size={42} />
          </Pressable>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: {
    maxWidth: 940,
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
  tabBtn: {
    width: 68,
    height: 58,
    backgroundColor: COLORS.white,
    borderWidth: 2.5,
    borderColor: COLORS.borderLight,
    borderBottomWidth: 5,
    borderBottomColor: '#CBD5E1',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.consonantNavy,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  tabPressed: {
    transform: [{ translateY: 2 }],
    borderBottomWidth: 3,
  },
});
