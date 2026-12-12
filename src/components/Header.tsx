import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Svg, { Polygon } from 'react-native-svg';

import { useGameStore } from '../store/useGameStore';
import { COLORS } from '../theme/colors';
import { CoinSvgIcon, ExplorerFoxPreview } from './shop/ShopArtwork';

export interface HeaderProps {
  /** İsteğe bağlı haritaya dönüş (aktif ekran mağaza/okuma ise) */
  onPressHome?: () => void;
}

const StarSvgIcon: React.FC<{ size: number }> = ({ size }) => (
  <Svg width={size} height={size} viewBox="0 0 36 36">
    <Polygon
      points="18,3 22.5,12.2 32.6,13.6 25.3,20.7 27,30.8 18,26 9,30.8 10.7,20.7 3.4,13.6 13.5,12.2"
      fill="#FFB703"
      stroke="#FFFFFF"
      strokeWidth={2}
    />
  </Svg>
);

export const Header: React.FC<HeaderProps> = ({ onPressHome }) => {
  const { width } = useWindowDimensions();
  const isCompact = width < 600;

  const gold = useGameStore((state) => state.gold);
  const completedLevels = useGameStore((state) => state.completedLevels);
  const equippedItems = useGameStore((state) => state.equippedItems);

  const totalStars = Object.values(completedLevels).reduce(
    (sum, item) => sum + item.stars,
    0
  );

  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        {/* Sol: Oyuncunun Tasarladığı Canlı Karakter */}
        <Pressable
          onPress={onPressHome}
          disabled={!onPressHome}
          style={({ pressed }) => [
            styles.leftGroup,
            pressed && onPressHome ? styles.pressedScale : undefined,
          ]}
        >
          <View style={styles.avatarBadge}>
            <ExplorerFoxPreview
              equipped={equippedItems}
              size={isCompact ? 38 : 44}
            />
          </View>
        </Pressable>

        {/* Sağ: Büyük İkonlu Yıldız & Altın Sayaçları */}
        <View style={styles.rightGroup}>
          <View style={styles.starPill}>
            <StarSvgIcon size={isCompact ? 26 : 30} />
            <Text style={[styles.starText, isCompact && styles.counterCompact]}>
              {totalStars}
            </Text>
          </View>

          <View style={styles.goldPill}>
            <CoinSvgIcon size={isCompact ? 26 : 30} />
            <Text style={[styles.goldText, isCompact && styles.counterCompact]}>
              {gold}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: COLORS.creamSurface,
    borderBottomWidth: 4,
    borderBottomColor: '#BAE6FD',
    paddingHorizontal: 14,
    paddingVertical: 10,
    shadowColor: COLORS.consonantNavy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    zIndex: 20,
  },
  container: {
    maxWidth: 1080,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pressedScale: {
    transform: [{ scale: 0.97 }],
  },
  avatarBadge: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: '#EDE9FE',
    borderWidth: 3,
    borderColor: COLORS.white,
    borderBottomWidth: 6,
    borderBottomColor: '#A855F7',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  rightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  starPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EDE9FE',
    borderWidth: 2.5,
    borderColor: COLORS.white,
    borderBottomWidth: 5,
    borderBottomColor: '#A855F7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  goldPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEF3C7',
    borderWidth: 2.5,
    borderColor: COLORS.white,
    borderBottomWidth: 5,
    borderBottomColor: COLORS.goldAmber,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  starText: {
    fontSize: 19,
    fontWeight: '900',
    color: '#5B21B6',
  },
  goldText: {
    fontSize: 19,
    fontWeight: '900',
    color: '#92400E',
  },
  counterCompact: {
    fontSize: 16,
  },
});
