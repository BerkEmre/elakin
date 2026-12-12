import React from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Svg, {
  Circle,
  Ellipse,
  G,
  Path,
  Polygon,
  Rect,
} from 'react-native-svg';

import { useGameStore } from '../store/useGameStore';
import { COLORS } from '../theme/colors';
import { ExplorerFoxPreview } from './shop/ShopArtwork';

export interface BottomBarProps {
  /** Ortadaki Ana Sayfa butonuna basıldığında harita ekranına döner */
  onPressHome: () => void;
  /** Mağaza ekranını açar */
  onPressShop: () => void;
  /** Kostüm / Kâşif Tilki özelleştirmesini açar */
  onPressCostume: () => void;
  /** Ebeveyn ilerleme raporunu açar */
  onPressParentReport: () => void;
  /** Başarılar / Rozetler özetini açar */
  onPressAchievements: () => void;
  /** Aktif ekran vurgusu için */
  activeTab?: 'map' | 'shop' | 'costume' | 'parent' | 'achievements';
}

const ShopBagIcon: React.FC<{ size: number }> = ({ size }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    {/* Çanta Sapı */}
    <Path
      d="M16 17 C16 9, 32 9, 32 17"
      stroke="#0369A1"
      strokeWidth={4}
      strokeLinecap="round"
      fill="none"
    />
    {/* Çanta Gövdesi */}
    <Rect
      x={8}
      y={16}
      width={32}
      height={26}
      rx={8}
      fill="#38BDF8"
      stroke="#FFFFFF"
      strokeWidth={2.5}
    />
    {/* Üst Altın Yıldız / Para */}
    <Circle cx={24} cy={29} r={7.5} fill="#FFB703" stroke="#FFFFFF" strokeWidth={2} />
    <Circle cx={24} cy={29} r={3} fill="#FEF08A" />
  </Svg>
);

const CostumeFoxIcon: React.FC<{ size: number }> = ({ size }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    {/* Tilki Kulakları */}
    <Polygon points="9,20 14,5 23,15" fill="#F97316" stroke="#FFFFFF" strokeWidth={2} />
    <Polygon points="39,20 34,5 25,15" fill="#F97316" stroke="#FFFFFF" strokeWidth={2} />
    {/* Tilki Yüzü */}
    <Ellipse
      cx={24}
      cy={27}
      rx={16}
      ry={13}
      fill="#FB923C"
      stroke="#FFFFFF"
      strokeWidth={2.5}
    />
    {/* Beyaz Yanaklar */}
    <Ellipse cx={17} cy={31} rx={6.5} ry={5} fill="#FFFBEB" />
    <Ellipse cx={31} cy={31} rx={6.5} ry={5} fill="#FFFBEB" />
    {/* Gözler & Burun */}
    <Circle cx={18} cy={25} r={2.3} fill="#1E293B" />
    <Circle cx={30} cy={25} r={2.3} fill="#1E293B" />
    <Circle cx={24} cy={32} r={3} fill="#1E293B" />
    {/* Sihirli Şapka Yıldızı */}
    <Circle cx={24} cy={13} r={4} fill="#FDE047" stroke="#A855F7" strokeWidth={2} />
  </Svg>
);

const HomeHouseIcon: React.FC<{ size: number }> = ({ size }) => (
  <Svg width={size} height={size} viewBox="0 0 56 56">
    {/* Baca */}
    <Rect x={36} y={10} width={7} height={14} rx={2} fill="#F97316" stroke="#FFFFFF" strokeWidth={2} />
    {/* Çatı */}
    <Polygon
      points="28,6 6,27 50,27"
      fill="#EF4444"
      stroke="#FFFFFF"
      strokeWidth={3}
    />
    {/* Ev Gövdesi */}
    <Rect
      x={12}
      y={26}
      width={32}
      height={22}
      rx={6}
      fill="#FFFBEB"
      stroke="#FFFFFF"
      strokeWidth={2.5}
    />
    {/* Sıcak Kapı */}
    <Rect x={22} y={33} width={12} height={15} rx={5} fill="#FFB703" />
    <Circle cx={31} cy={41} r={1.8} fill="#92400E" />
    {/* Pencere */}
    <Circle cx={28} cy={20} r={4} fill="#BAE6FD" stroke="#FFFFFF" strokeWidth={1.5} />
  </Svg>
);

const ParentChartIcon: React.FC<{ size: number }> = ({ size }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    {/* Pano */}
    <Rect
      x={8}
      y={8}
      width={32}
      height={32}
      rx={9}
      fill="#FEF3C7"
      stroke="#FFFFFF"
      strokeWidth={2.5}
    />
    {/* Renkli Çubuklar */}
    <Rect x={14} y={24} width={5} height={10} rx={2.5} fill="#38BDF8" />
    <Rect x={21.5} y={17} width={5} height={17} rx={2.5} fill="#22C55E" />
    <Rect x={29} y={13} width={5} height={21} rx={2.5} fill="#F59E0B" />
  </Svg>
);

const TrophyIcon: React.FC<{ size: number }> = ({ size }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    {/* Kupa Kulpları */}
    <Path
      d="M13 14 C7 14, 7 24, 14 25"
      stroke="#F59E0B"
      strokeWidth={3.5}
      strokeLinecap="round"
      fill="none"
    />
    <Path
      d="M35 14 C41 14, 41 24, 34 25"
      stroke="#F59E0B"
      strokeWidth={3.5}
      strokeLinecap="round"
      fill="none"
    />
    {/* Kupa Gövdesi */}
    <Path
      d="M13 10 H35 V21 C35 28, 30 32, 24 32 C18 32, 13 28, 13 21 Z"
      fill="#FFB703"
      stroke="#FFFFFF"
      strokeWidth={2.5}
    />
    {/* Ayak & Kaide */}
    <Rect x={21} y={32} width={6} height={6} fill="#F59E0B" />
    <Rect x={15} y={37} width={18} height={5} rx={2.5} fill="#D97706" stroke="#FFFFFF" strokeWidth={1.5} />
    {/* Yıldız */}
    <G>
      <Circle cx={24} cy={20} r={4.5} fill="#FEF08A" />
    </G>
  </Svg>
);

interface SideActionButtonProps {
  icon: React.ReactNode;
  label: string;
  bgColor: string;
  borderColor: string;
  shadowColor: string;
  labelColor: string;
  onPress: () => void;
  active?: boolean;
  compact?: boolean;
}

const SideActionButton: React.FC<SideActionButtonProps> = ({
  icon,
  label,
  bgColor,
  borderColor,
  shadowColor,
  labelColor,
  onPress,
  active = false,
  compact = false,
}) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={label}
    style={({ pressed }) => [
      styles.sideButton,
      {
        backgroundColor: active ? '#FEF3C7' : bgColor,
        borderColor: active ? COLORS.goldYellow : borderColor,
        borderBottomColor: active ? COLORS.goldAmber : shadowColor,
      },
      compact && styles.sideButtonCompact,
      pressed && styles.sideButtonPressed,
    ]}
  >
    {icon}
    <Text
      style={[
        styles.sideLabel,
        compact && styles.sideLabelCompact,
        { color: active ? '#92400E' : labelColor },
      ]}
      numberOfLines={1}
    >
      {label}
    </Text>
  </Pressable>
);

export const BottomBar: React.FC<BottomBarProps> = ({
  onPressHome,
  onPressShop,
  onPressCostume,
  onPressParentReport,
  onPressAchievements,
  activeTab = 'map',
}) => {
  const { width } = useWindowDimensions();
  const isCompact = width < 600;
  const sideIconSize = isCompact ? 34 : 42;
  const homeIconSize = isCompact ? 54 : 64;
  const equippedItems = useGameStore((state) => state.equippedItems);

  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        {/* Sol Simetrik Grup: Mağaza & Kostüm */}
        <View style={styles.sideGroup}>
          <SideActionButton
            icon={<ShopBagIcon size={sideIconSize} />}
            label="Mağaza"
            bgColor="#E0F2FE"
            borderColor="#FFFFFF"
            shadowColor="#0284C7"
            labelColor="#0369A1"
            onPress={onPressShop}
            active={activeTab === 'shop'}
            compact={isCompact}
          />
          <SideActionButton
            icon={
              <ExplorerFoxPreview
                equipped={equippedItems}
                size={sideIconSize + 4}
              />
            }
            label="Kostüm"
            bgColor="#F3E8FF"
            borderColor="#FFFFFF"
            shadowColor="#9333EA"
            labelColor="#6B21A8"
            onPress={onPressCostume}
            active={activeTab === 'costume'}
            compact={isCompact}
          />
        </View>

        {/* Orta: Dev İkonlu 3D Ana Sayfa Butonu */}
        <Pressable
          onPress={onPressHome}
          accessibilityRole="button"
          accessibilityLabel="Ana Sayfa haritasına git"
          style={({ pressed }) => [
            styles.homeButton,
            activeTab === 'map' && styles.homeButtonActive,
            isCompact && styles.homeButtonCompact,
            pressed && styles.homeButtonPressed,
          ]}
        >
          <HomeHouseIcon size={homeIconSize} />
        </Pressable>

        {/* Sağ Simetrik Grup: Ebeveyn & Rozetler */}
        <View style={styles.sideGroup}>
          <SideActionButton
            icon={<ParentChartIcon size={sideIconSize} />}
            label="Ebeveyn"
            bgColor="#FEF3C7"
            borderColor="#FFFFFF"
            shadowColor="#D97706"
            labelColor="#92400E"
            onPress={onPressParentReport}
            active={activeTab === 'parent'}
            compact={isCompact}
          />
          <SideActionButton
            icon={<TrophyIcon size={sideIconSize} />}
            label="Rozetler"
            bgColor="#FFE4E6"
            borderColor="#FFFFFF"
            shadowColor="#E11D48"
            labelColor="#9F1239"
            onPress={onPressAchievements}
            active={activeTab === 'achievements'}
            compact={isCompact}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: COLORS.creamSurface,
    borderTopWidth: 4,
    borderTopColor: '#BAE6FD',
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 20 : 10,
    shadowColor: COLORS.consonantNavy,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 30,
  },
  container: {
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sideGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    gap: 8,
  },
  sideButton: {
    flex: 1,
    maxWidth: 108,
    borderWidth: 3,
    borderBottomWidth: 6,
    borderRadius: 22,
    paddingVertical: 6,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.consonantNavy,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sideButtonCompact: {
    borderRadius: 18,
    paddingVertical: 5,
    paddingHorizontal: 2,
  },
  sideButtonPressed: {
    transform: [{ translateY: 2 }],
    borderBottomWidth: 3,
  },
  sideLabel: {
    fontSize: 10,
    fontWeight: '800',
    marginTop: 1,
    opacity: 0.85,
  },
  sideLabelCompact: {
    fontSize: 9,
  },
  homeButton: {
    width: 116,
    height: 98,
    marginTop: -32,
    backgroundColor: '#38BDF8',
    borderWidth: 4,
    borderColor: COLORS.white,
    borderBottomWidth: 9,
    borderBottomColor: '#0284C7',
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 9,
  },
  homeButtonActive: {
    backgroundColor: '#0EA5E9',
    borderBottomColor: '#0369A1',
  },
  homeButtonCompact: {
    width: 96,
    height: 84,
    marginTop: -26,
    borderRadius: 30,
  },
  homeButtonPressed: {
    transform: [{ translateY: 3 }],
    borderBottomWidth: 4,
  },
});
