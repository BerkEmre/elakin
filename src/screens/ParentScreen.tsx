import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { ALL_LEVELS, WORLDS, getLevelsByWorld } from '../data/levels';
import { shopItems } from '../data/shopItems';
import { useGameStore } from '../store/useGameStore';
import { COLORS } from '../theme/colors';

export const ParentScreen: React.FC = () => {
  const gold = useGameStore((state) => state.gold);
  const completedLevels = useGameStore((state) => state.completedLevels);
  const purchasedItemIds = useGameStore((state) => state.purchasedItemIds);
  const resetProgress = useGameStore((state) => state.resetProgress);

  const [confirmReset, setConfirmReset] = useState(false);

  const completedCount = Object.keys(completedLevels).length;
  const totalStars = Object.values(completedLevels).reduce(
    (sum, item) => sum + item.stars,
    0
  );
  const maxPossibleStars = ALL_LEVELS.length * 3;
  const avgStars =
    completedCount > 0 ? (totalStars / completedCount).toFixed(1) : '0.0';

  const handleResetPress = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 3500);
      return;
    }
    resetProgress();
    setConfirmReset(false);
  };

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Başlık Kartı */}
        <View style={styles.headerCard}>
          <Text style={styles.headerEmoji}>📊</Text>
          <View style={styles.headerTextWrap}>
            <Text style={styles.headerTitle}>Ebeveyn İlerleme Raporu</Text>
            <Text style={styles.headerSubtitle}>
              Çocuğunuzun ses temelli okuma gelişimini ve dünya ilerlemesini
              buradan takip edebilirsiniz.
            </Text>
          </View>
        </View>

        {/* Özet İstatistik Kartları */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {completedCount}/{ALL_LEVELS.length}
            </Text>
            <Text style={styles.statLabel}>Tamamlanan Bölüm</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              ⭐ {totalStars}/{maxPossibleStars}
            </Text>
            <Text style={styles.statLabel}>Toplam Yıldız</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>🎯 {avgStars}</Text>
            <Text style={styles.statLabel}>Bölüm Başına Yıldız</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              🪙 {gold} • 🛍️ {purchasedItemIds.length}/{shopItems.length}
            </Text>
            <Text style={styles.statLabel}>Altın &amp; Eşya</Text>
          </View>
        </View>

        {/* 5 Dünya İlerleme Çubukları */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>🗺️ Dünya Bazlı Gelişim</Text>

          {WORLDS.map((world) => {
            const levels = getLevelsByWorld(world.id);
            const doneInWorld = levels.filter(
              (l) => Boolean(completedLevels[l.id])
            ).length;
            const starsInWorld = levels.reduce(
              (sum, l) => sum + (completedLevels[l.id]?.stars ?? 0),
              0
            );
            const pct = Math.round((doneInWorld / levels.length) * 100);

            return (
              <View key={world.id} style={styles.worldRow}>
                <View style={styles.worldRowHeader}>
                  <Text style={styles.worldRowName}>
                    {world.emoji} {world.name}
                  </Text>
                  <Text style={styles.worldRowStats}>
                    {doneInWorld}/{levels.length} • ⭐ {starsInWorld}
                  </Text>
                </View>

                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${pct}%`,
                        backgroundColor: world.theme.accent,
                      },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>

        {/* Ayarlar */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>⚙️ Ayarlar</Text>

          <Pressable
            onPress={handleResetPress}
            style={({ pressed }) => [
              styles.resetBtn,
              confirmReset && styles.resetBtnConfirm,
              pressed && styles.pressed3D,
            ]}
          >
            <Text style={styles.resetBtnText}>
              {confirmReset
                ? '⚠️ Emin misiniz? Sıfırlamak için tekrar dokunun'
                : '🗑️ Tüm İlerlemeyi Sıfırla'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FEF3C7',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
    maxWidth: 920,
    width: '100%',
    alignSelf: 'center',
    gap: 16,
  },
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: COLORS.creamSurface,
    borderRadius: 28,
    borderWidth: 3.5,
    borderColor: COLORS.white,
    borderBottomWidth: 7,
    borderBottomColor: COLORS.goldYellow,
    padding: 18,
  },
  headerEmoji: {
    fontSize: 40,
  },
  headerTextWrap: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginTop: 2,
    lineHeight: 19,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    flexBasis: '47%',
    flexGrow: 1,
    backgroundColor: COLORS.creamSurface,
    borderRadius: 22,
    borderWidth: 3,
    borderColor: COLORS.white,
    borderBottomWidth: 6,
    borderBottomColor: '#CBD5E1',
    paddingVertical: 16,
    paddingHorizontal: 14,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 21,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  sectionCard: {
    backgroundColor: COLORS.creamSurface,
    borderRadius: 28,
    borderWidth: 3.5,
    borderColor: COLORS.white,
    borderBottomWidth: 7,
    borderBottomColor: '#CBD5E1',
    padding: 18,
    gap: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  worldRow: {
    gap: 6,
  },
  worldRowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  worldRowName: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  worldRowStats: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textSecondary,
  },
  progressTrack: {
    height: 14,
    borderRadius: 7,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 7,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    backgroundColor: '#FEF3C7',
    borderWidth: 2,
    borderColor: COLORS.goldYellow,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  toggleTextWrap: {
    flex: 1,
  },
  toggleTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#92400E',
  },
  toggleSubtitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#B45309',
    marginTop: 2,
  },
  resetBtn: {
    backgroundColor: '#FFE4E6',
    borderWidth: 2,
    borderColor: '#FDA4AF',
    borderBottomWidth: 5,
    borderBottomColor: '#E11D48',
    borderRadius: 18,
    paddingVertical: 13,
    alignItems: 'center',
  },
  resetBtnConfirm: {
    backgroundColor: '#EF4444',
    borderColor: COLORS.white,
    borderBottomColor: '#991B1B',
  },
  resetBtnText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#9F1239',
  },
  pressed3D: {
    transform: [{ translateY: 2 }],
    borderBottomWidth: 3,
  },
});
