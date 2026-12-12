import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Svg, { Circle, Polygon, Rect } from 'react-native-svg';

import { useGameStore } from '../store/useGameStore';
import { COLORS } from '../theme/colors';

interface AchievementDef {
  id: string;
  title: string;
  target: number;
  getCurrent: (ctx: AchievementContext) => number;
  ribbonColor: string;
  medalColor: string;
  iconEmoji: string;
}

interface AchievementContext {
  completedCount: number;
  totalStars: number;
  gold: number;
  purchasedCount: number;
  world1Done: boolean;
}

const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_step',
    title: 'İlk Adım',
    target: 1,
    getCurrent: (c) => c.completedCount,
    ribbonColor: '#38BDF8',
    medalColor: '#FFB703',
    iconEmoji: '🐣',
  },
  {
    id: 'chest_hunter',
    title: 'Sandık Avcısı',
    target: 5,
    getCurrent: (c) => c.completedCount,
    ribbonColor: '#A855F7',
    medalColor: '#FBBF24',
    iconEmoji: '🎁',
  },
  {
    id: 'forest_explorer',
    title: 'Orman Kâşifi',
    target: 1,
    getCurrent: (c) => (c.world1Done ? 1 : 0),
    ribbonColor: '#22C55E',
    medalColor: '#FDE047',
    iconEmoji: '🌲',
  },
  {
    id: 'star_collector',
    title: 'Yıldız Avcısı',
    target: 15,
    getCurrent: (c) => c.totalStars,
    ribbonColor: '#F59E0B',
    medalColor: '#FDE047',
    iconEmoji: '⭐',
  },
  {
    id: 'super_star',
    title: 'Süper Yıldız',
    target: 50,
    getCurrent: (c) => c.totalStars,
    ribbonColor: '#EC4899',
    medalColor: '#FFB703',
    iconEmoji: '🌟',
  },
  {
    id: 'gold_vault',
    title: 'Altın Kasa',
    target: 100,
    getCurrent: (c) => c.gold,
    ribbonColor: '#EAB308',
    medalColor: '#FDE047',
    iconEmoji: '🪙',
  },
  {
    id: 'fashion_fox',
    title: 'Süslü Tilki',
    target: 3,
    getCurrent: (c) => c.purchasedCount,
    ribbonColor: '#8B5CF6',
    medalColor: '#38BDF8',
    iconEmoji: '🦊',
  },
  {
    id: 'elakin_master',
    title: 'Elakin Şampiyonu',
    target: 125,
    getCurrent: (c) => c.completedCount,
    ribbonColor: '#EF4444',
    medalColor: '#FFB703',
    iconEmoji: '👑',
  },
];

const MedalSvg: React.FC<{
  unlocked: boolean;
  ribbonColor: string;
  medalColor: string;
  size: number;
}> = ({ unlocked, ribbonColor, medalColor, size }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    {/* Kurdele */}
    <Polygon
      points="20,6 28,6 32,26 24,26"
      fill={unlocked ? ribbonColor : '#CBD5E1'}
    />
    <Polygon
      points="44,6 36,6 32,26 40,26"
      fill={unlocked ? ribbonColor : '#94A3B8'}
    />
    {/* Madalya */}
    <Circle
      cx={32}
      cy={39}
      r={19}
      fill={unlocked ? medalColor : '#CBD5E1'}
      stroke="#FFFFFF"
      strokeWidth={3}
    />
    <Circle
      cx={32}
      cy={39}
      r={14}
      fill={unlocked ? '#FFFBEB' : '#E2E8F0'}
      opacity={0.45}
    />
    {!unlocked && (
      <Rect x={26} y={35} width={12} height={10} rx={3} fill="#64748B" />
    )}
  </Svg>
);

export const AchievementsScreen: React.FC = () => {
  const { width } = useWindowDimensions();
  const isTablet = width >= 700;

  const gold = useGameStore((state) => state.gold);
  const completedLevels = useGameStore((state) => state.completedLevels);
  const purchasedItemIds = useGameStore((state) => state.purchasedItemIds);

  const completedCount = Object.keys(completedLevels).length;
  const totalStars = Object.values(completedLevels).reduce(
    (sum, item) => sum + item.stars,
    0
  );

  const ctx: AchievementContext = {
    completedCount,
    totalStars,
    gold,
    purchasedCount: purchasedItemIds.length,
    world1Done: Boolean(completedLevels.w1_l25),
  };

  const unlockedTotal = ACHIEVEMENTS.filter(
    (a) => a.getCurrent(ctx) >= a.target
  ).length;

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Kupa Odası Üst Kartı */}
        <View style={styles.bannerCard}>
          <Text style={styles.bannerEmoji}>🏆</Text>
          <View style={styles.bannerMeta}>
            <Text style={styles.bannerTitle}>Rozet &amp; Kupa Odası</Text>
            <Text style={styles.bannerSubtitle}>
              {unlockedTotal}/{ACHIEVEMENTS.length} rozet kazanıldı!
            </Text>
          </View>
        </View>

        {/* Rozet Kartları */}
        <View style={styles.grid}>
          {ACHIEVEMENTS.map((badge) => {
            const current = Math.min(badge.getCurrent(ctx), badge.target);
            const unlocked = current >= badge.target;
            const pct = Math.round((current / badge.target) * 100);

            return (
              <View
                key={badge.id}
                style={[
                  styles.badgeCard,
                  { width: isTablet ? 210 : '47%' },
                  unlocked && styles.badgeCardUnlocked,
                ]}
              >
                <View style={styles.medalWrap}>
                  <MedalSvg
                    unlocked={unlocked}
                    ribbonColor={badge.ribbonColor}
                    medalColor={badge.medalColor}
                    size={76}
                  />
                  {unlocked && (
                    <Text style={styles.medalInnerEmoji}>{badge.iconEmoji}</Text>
                  )}
                </View>

                <Text
                  style={[
                    styles.badgeTitle,
                    !unlocked && styles.badgeTitleLocked,
                  ]}
                  numberOfLines={1}
                >
                  {badge.title}
                </Text>

                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${pct}%`,
                        backgroundColor: unlocked
                          ? '#22C55E'
                          : badge.ribbonColor,
                      },
                    ]}
                  />
                </View>

                <Text style={styles.progressText}>
                  {unlocked ? '✓ Kazanıldı!' : `${current}/${badge.target}`}
                </Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFE4E6',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
    maxWidth: 940,
    width: '100%',
    alignSelf: 'center',
    gap: 18,
  },
  bannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: COLORS.creamSurface,
    borderRadius: 28,
    borderWidth: 3.5,
    borderColor: COLORS.white,
    borderBottomWidth: 7,
    borderBottomColor: '#FDA4AF',
    padding: 18,
  },
  bannerEmoji: {
    fontSize: 44,
  },
  bannerMeta: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 23,
    fontWeight: '900',
    color: '#9F1239',
  },
  bannerSubtitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#E11D48',
    marginTop: 2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 14,
  },
  badgeCard: {
    backgroundColor: COLORS.creamSurface,
    borderRadius: 26,
    borderWidth: 3.5,
    borderColor: COLORS.white,
    borderBottomWidth: 8,
    borderBottomColor: '#CBD5E1',
    padding: 14,
    alignItems: 'center',
    gap: 8,
  },
  badgeCardUnlocked: {
    borderColor: COLORS.goldYellow,
    borderBottomColor: COLORS.goldAmber,
    backgroundColor: '#FFFBEB',
  },
  medalWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  medalInnerEmoji: {
    position: 'absolute',
    top: 31,
    fontSize: 24,
  },
  badgeTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  badgeTitleLocked: {
    color: COLORS.textMuted,
  },
  progressTrack: {
    width: '100%',
    height: 10,
    borderRadius: 5,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textSecondary,
  },
});
