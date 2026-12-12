import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Svg, { Circle, Ellipse, Path, Polygon } from 'react-native-svg';

import { ALL_LEVELS, WORLDS, getWorldMeta } from '../data/levels';
import { useGameStore } from '../store/useGameStore';
import { COLORS } from '../theme/colors';
import { WorldZoneBackground } from '../components/map/WorldZoneBackground';
import { ExplorerFoxPreview } from '../components/shop/ShopArtwork';
import type {
  EquippedItems,
  Level,
  ShopItemCategory,
  WorldMeta,
  WorldTheme,
} from '../types/game';

export interface SagaMapScreenProps {
  /** Açık veya tamamlanmış bir bölüme tıklandığında tetiklenir */
  onSelectLevel: (levelId: string) => void;
}

type NodeStatus = 'completed' | 'active' | 'locked';

const TURKISH_VOWELS = new Set(['A', 'E', 'I', 'İ', 'O', 'Ö', 'U', 'Ü']);

const EQUIPPED_EMOJI_MAP: Record<string, string> = {
  hat_wizard: '🧙‍♂️',
  glasses_star: '🕶️',
  cape_super: '🦸',
  decor_garden_rocket: '🚀',
  mic_rainbow: '🌈',
};

function getEquippedEmojis(equipped: EquippedItems): string[] {
  const categories: ShopItemCategory[] = [
    'hat',
    'glasses',
    'cape',
    'decor',
    'micEffect',
  ];
  return categories
    .map((cat) => equipped[cat])
    .filter((id): id is string => Boolean(id))
    .map((id) => EQUIPPED_EMOJI_MAP[id] ?? '✨');
}

const PlayTriangleSvgIcon: React.FC<{ size: number }> = ({ size }) => (
  <Svg width={size} height={size} viewBox="0 0 56 56">
    {/* Dış Altın Parıltı Halkası */}
    <Circle
      cx={28}
      cy={28}
      r={25}
      fill="#FDE047"
      opacity={0.35}
    />
    {/* İç Parlak Daire */}
    <Circle
      cx={28}
      cy={28}
      r={21}
      fill="#4ADE80"
      stroke="#FFFFFF"
      strokeWidth={3}
    />
    {/* Gösterişli Oynat Üçgeni */}
    <Polygon
      points="22,16 40,28 22,40"
      fill="#FFFFFF"
      stroke="#FFFFFF"
      strokeWidth={3}
      strokeLinejoin="round"
    />
    {/* Üst Işık Parıltısı & Yıldızlar */}
    <Circle cx={15} cy={13} r={2.5} fill="#FEF08A" />
    <Circle cx={44} cy={15} r={2} fill="#FFFFFF" opacity={0.9} />
    <Polygon
      points="44,37 45.5,40 48.5,40.5 46.2,42.5 46.8,45.5 44,44 41.2,45.5 41.8,42.5 39.5,40.5 42.5,40"
      fill="#FDE047"
    />
  </Svg>
);

const MiniFoxSvgIcon: React.FC<{ size: number }> = ({ size }) => (
  <Svg width={size} height={size} viewBox="0 0 36 36">
    <Polygon
      points="6,15 10,4 17,11"
      fill="#F97316"
      stroke="#FFFFFF"
      strokeWidth={1.5}
    />
    <Polygon
      points="30,15 26,4 19,11"
      fill="#F97316"
      stroke="#FFFFFF"
      strokeWidth={1.5}
    />
    <Ellipse
      cx={18}
      cy={20}
      rx={12}
      ry={10}
      fill="#FB923C"
      stroke="#FFFFFF"
      strokeWidth={2}
    />
    <Ellipse cx={13} cy={23} rx={4.5} ry={3.5} fill="#FFFBEB" />
    <Ellipse cx={23} cy={23} rx={4.5} ry={3.5} fill="#FFFBEB" />
    <Circle cx={13.5} cy={18.5} r={1.8} fill="#1E293B" />
    <Circle cx={22.5} cy={18.5} r={1.8} fill="#1E293B" />
    <Circle cx={18} cy={23.5} r={2.2} fill="#1E293B" />
  </Svg>
);

const DirectionArrowSvgIcon: React.FC<{
  direction: 'up' | 'down';
  size: number;
}> = ({ direction, size }) => (
  <Svg width={size} height={size} viewBox="0 0 28 28">
    {direction === 'up' ? (
      <Path
        d="M14 5 L23 14 H17 V23 H11 V14 H5 Z"
        fill="#92400E"
        stroke="#FFFFFF"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    ) : (
      <Path
        d="M14 23 L23 14 H17 V5 H11 V14 H5 Z"
        fill="#92400E"
        stroke="#FFFFFF"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    )}
  </Svg>
);

/**
 * Her dünya bölgesi için çocuksu, katmanlı hikaye kitabı sahne dekorları
 */
const ZoneScenery: React.FC<{
  worldId: string;
  zoneTop: number;
  zoneHeight: number;
  canvasWidth: number;
}> = ({ worldId, zoneTop, zoneHeight, canvasWidth }) => {
  const rows = Math.max(4, Math.floor(zoneHeight / 420));
  const indices = Array.from({ length: rows }, (_, i) => i);

  return (
    <View
      pointerEvents="none"
      style={[styles.sceneryLayer, { top: zoneTop, height: zoneHeight }]}
    >
      {indices.map((rowIdx) => {
        const y = 170 + rowIdx * 400;
        const isLeft = rowIdx % 2 === 0;
        const sideStyle = isLeft ? { left: 16 } : { right: 16 };
        const oppositeStyle = isLeft ? { right: 20 } : { left: 20 };

        if (worldId === 'world_1') {
          return (
            <React.Fragment key={`w1_s_${rowIdx}`}>
              {/* Katmanlı Çam / Orman Ağacı + Kuş */}
              <View style={[styles.sceneryCluster, { top: y }, sideStyle]}>
                <View style={styles.treeCanopyRow}>
                  <View style={styles.treeCanopyBack} />
                  <View style={styles.treeCanopyFront} />
                  <Text style={styles.perchedBird}>🐦</Text>
                </View>
                <View style={styles.treeTrunk} />
              </View>
              {/* Çiçekli Çimen & Tavşan */}
              <View
                style={[styles.sceneryCluster, { top: y + 170 }, oppositeStyle]}
              >
                <View style={styles.meadowPatch}>
                  <Text style={styles.sceneryChar}>🐰</Text>
                  <Text style={styles.sceneryAccent}>🌸</Text>
                </View>
              </View>
            </React.Fragment>
          );
        }

        if (worldId === 'world_2') {
          return (
            <React.Fragment key={`w2_s_${rowIdx}`}>
              {/* Baloncuklu Balina / Yunus */}
              <View style={[styles.sceneryCluster, { top: y }, sideStyle]}>
                <View style={styles.bubbleSmall} />
                <View style={styles.bubbleMedium} />
                <View style={styles.seaPatch}>
                  <Text style={styles.sceneryChar}>
                    {rowIdx % 2 === 0 ? '🐳' : '🐬'}
                  </Text>
                </View>
              </View>
              {/* Mercan & Ahtapot / Tropik Balık */}
              <View
                style={[styles.sceneryCluster, { top: y + 180 }, oppositeStyle]}
              >
                <View style={styles.coralPatch}>
                  <Text style={styles.sceneryChar}>
                    {rowIdx % 2 === 0 ? '🐙' : '🐠'}
                  </Text>
                  <Text style={styles.sceneryAccent}>🪸</Text>
                </View>
              </View>
            </React.Fragment>
          );
        }

        if (worldId === 'world_3') {
          return (
            <React.Fragment key={`w3_s_${rowIdx}`}>
              {/* Pofuduk Bulut Adası & Tekboynuz / Kuş */}
              <View style={[styles.sceneryCluster, { top: y }, sideStyle]}>
                <View style={styles.cloudPlatform}>
                  <Text style={styles.sceneryChar}>
                    {rowIdx % 2 === 0 ? '🦄' : '🕊️'}
                  </Text>
                  <Text style={styles.sceneryAccent}>✨</Text>
                </View>
              </View>
              {/* Gökkuşağı & Balon */}
              <View
                style={[styles.sceneryCluster, { top: y + 180 }, oppositeStyle]}
              >
                <View style={styles.cloudPlatformSmall}>
                  <Text style={styles.sceneryChar}>
                    {rowIdx % 2 === 0 ? '🌈' : '🎈'}
                  </Text>
                </View>
              </View>
            </React.Fragment>
          );
        }

        if (worldId === 'world_4') {
          return (
            <React.Fragment key={`w4_s_${rowIdx}`}>
              {/* Halkalı Gezegen & Yıldızlar */}
              <View style={[styles.sceneryCluster, { top: y }, sideStyle]}>
                <View style={styles.planetWrapper}>
                  <View style={styles.planetBody} />
                  <View style={styles.planetRing} />
                </View>
                <Text style={styles.starTwinkle}>✨</Text>
              </View>
              {/* Uzay Gemisi / Roket */}
              <View
                style={[styles.sceneryCluster, { top: y + 185 }, oppositeStyle]}
              >
                <View
                  style={[
                    styles.spaceAura,
                    canvasWidth > 700 && styles.spaceAuraLarge,
                  ]}
                >
                  <Text style={styles.sceneryChar}>
                    {rowIdx % 2 === 0 ? '🚀' : '🛸'}
                  </Text>
                </View>
              </View>
            </React.Fragment>
          );
        }

        // Dünya 5: Ejderha Kalesi
        return (
          <React.Fragment key={`w5_s_${rowIdx}`}>
            {/* Kale Kulesi & Ejderha */}
            <View style={[styles.sceneryCluster, { top: y }, sideStyle]}>
              <View style={styles.castleTurret}>
                <Text style={styles.sceneryChar}>🐉</Text>
              </View>
            </View>
            {/* Hazine & Alev */}
            <View
              style={[styles.sceneryCluster, { top: y + 180 }, oppositeStyle]}
            >
              <View style={styles.treasurePatch}>
                <Text style={styles.sceneryChar}>
                  {rowIdx % 2 === 0 ? '💎' : '🔥'}
                </Text>
              </View>
            </View>
          </React.Fragment>
        );
      })}
    </View>
  );
};

interface LevelNodeProps {
  level: Level;
  globalOrder: number;
  status: NodeStatus;
  stars: number;
  x: number;
  y: number;
  nodeSize: number;
  equippedItems: EquippedItems;
  worldTheme: WorldTheme;
  onPress: () => void;
}

const LevelNode: React.FC<LevelNodeProps> = ({
  level,
  globalOrder,
  status,
  stars,
  x,
  y,
  nodeSize,
  equippedItems,
  worldTheme,
  onPress,
}) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (status !== 'active') {
      pulseAnim.setValue(1);
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.09,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );

    loop.start();
    return () => loop.stop();
  }, [status, pulseAnim]);

  const handlePress = () => {
    if (status === 'locked') {
      Animated.sequence([
        Animated.timing(shakeAnim, {
          toValue: -9,
          duration: 55,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 9,
          duration: 55,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -6,
          duration: 55,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 6,
          duration: 55,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 0,
          duration: 55,
          useNativeDriver: true,
        }),
      ]).start();
    }
    onPress();
  };

  const half = nodeSize / 2;
  const isSyllable = level.activityType === 'syllable_building';
  const isBoss = level.nodeBadge === 'boss';

  const getNodeColors = () => {
    if (status === 'locked') {
      return { bg: COLORS.disabled, bottom: '#94A3B8' };
    }
    if (status === 'active') {
      return { bg: COLORS.goldYellow, bottom: COLORS.goldAmber };
    }
    if (isBoss) {
      return { bg: '#F43F5E', bottom: '#BE123C' };
    }
    return { bg: worldTheme.accent, bottom: worldTheme.accentDark };
  };

  const nodeColors = getNodeColors();

  return (
    <Animated.View
      style={[
        styles.nodeWrapper,
        {
          left: x - 72,
          top: y - half,
          width: 144,
          transform: [{ translateX: shakeAnim }],
        },
      ]}
    >
      {/* Aktif Bölüm Üzerindeki Kuşanılmış Karakter & Kostüm Baloncuğu */}
      {status === 'active' && (
        <View style={styles.avatarPinContainer} pointerEvents="none">
          <View style={styles.avatarPinBubble}>
            <ExplorerFoxPreview equipped={equippedItems} size={58} />
          </View>
          <View style={styles.avatarPinPointer} />
        </View>
      )}

      {/* 3D Yuvarlak Bölüm Düğümü */}
      <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
        <Pressable
          onPress={handlePress}
          accessibilityRole="button"
          accessibilityLabel={`Bölüm ${globalOrder}: ${
            status === 'locked' ? 'Kilitli' : level.displayText
          }`}
          style={({ pressed }) => [
            styles.nodeButton,
            {
              width: nodeSize,
              height: nodeSize,
              borderRadius: half,
              backgroundColor: nodeColors.bg,
              borderBottomWidth: 7,
              borderBottomColor: nodeColors.bottom,
              opacity: status === 'locked' ? 0.92 : 1,
            },
            pressed && status !== 'locked' && styles.nodePressed,
          ]}
        >
          {status === 'locked' ? (
            <View style={styles.specialNodeInner}>
              <Text style={styles.lockIcon}>{isBoss ? '👑' : '🔒'}</Text>
              {isBoss && (
                <Text style={styles.lockedBadgeNum}>{globalOrder}</Text>
              )}
            </View>
          ) : isBoss ? (
            <View style={styles.specialNodeInner}>
              <Text style={styles.specialEmoji}>👑</Text>
              <Text style={styles.nodeTypeLabel}>FİNAL</Text>
            </View>
          ) : (
            <>
              <Text style={styles.nodeOrder}>{globalOrder}</Text>
              <Text style={styles.nodeTypeLabel}>
                {isSyllable ? 'HECE' : 'KELİME'}
              </Text>
            </>
          )}
        </Pressable>
      </Animated.View>

      {/* Alt Etiket Kartı (Kelime & Yıldızlar) */}
      <View
        style={[
          styles.nodeTag,
          status === 'active' && styles.nodeTagActive,
          status === 'locked' && styles.nodeTagLocked,
        ]}
      >
        {status === 'completed' && stars > 0 && (
          <Text style={styles.starsText}>
            {'⭐'.repeat(stars)}
            {'☆'.repeat(3 - stars)}
          </Text>
        )}
        <Text
          style={[
            styles.nodeTagText,
            status === 'locked' && styles.nodeTagTextLocked,
          ]}
        >
          {status === 'locked' ? '???' : level.displayText}
        </Text>
      </View>
    </Animated.View>
  );
};

interface WorldZoneLayout {
  world: WorldMeta;
  top: number;
  height: number;
}

interface PositionedNode {
  level: Level;
  globalOrder: number;
  worldTheme: WorldTheme;
  x: number;
  y: number;
}

export const SagaMapScreen: React.FC<SagaMapScreenProps> = ({
  onSelectLevel,
}) => {
  const { width } = useWindowDimensions();
  const isTablet = width >= 700;
  const canvasWidth = width;
  const nodeSize = isTablet ? 86 : 74;
  const rowSpacing = isTablet ? 148 : 132;
  const zoneHeaderSpace = 152;
  const zoneBottomSpace = 64;
  const finalBottomSpace = 130;

  const activeWorldId = useGameStore((state) => state.activeWorldId);
  const unlockAllWorlds = useGameStore((state) => state.unlockAllWorlds);
  const completedLevels = useGameStore((state) => state.completedLevels);
  const equippedItems = useGameStore((state) => state.equippedItems);
  const hasHydrated = useGameStore((state) => state._hasHydrated);
  const setActiveWorld = useGameStore((state) => state.setActiveWorld);
  const setActiveLevel = useGameStore((state) => state.setActiveLevel);

  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const hasAutoScrolledRef = useRef(false);
  const [scrollY, setScrollY] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const [lockedToast, setLockedToast] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const equippedEmojis = useMemo(
    () => getEquippedEmojis(equippedItems),
    [equippedItems]
  );

  // 5 dünyanın ve 125 bölümün tek kesintisiz patika üzerindeki koordinatları
  const { zones, nodePositions, totalCanvasHeight } = useMemo(() => {
    const centerX = canvasWidth / 2;
    const amplitude = Math.min(canvasWidth * 0.28, 230);

    const computedZones: WorldZoneLayout[] = [];
    const computedNodes: PositionedNode[] = [];

    let cursorY = 0;
    let globalIndex = 0;

    WORLDS.forEach((world, wIdx) => {
      const worldLevels = ALL_LEVELS.filter((l) => l.worldId === world.id);
      const zoneTop = cursorY;
      const firstNodeY = zoneTop + zoneHeaderSpace;
      const lastNodeY =
        firstNodeY + Math.max(0, worldLevels.length - 1) * rowSpacing;
      const extraBottom =
        wIdx === WORLDS.length - 1 ? finalBottomSpace : zoneBottomSpace;
      const zoneHeight = lastNodeY + extraBottom - zoneTop;

      computedZones.push({
        world,
        top: zoneTop,
        height: zoneHeight,
      });

      worldLevels.forEach((level, idx) => {
        const x = centerX + Math.sin(globalIndex * 0.82) * amplitude;
        const y = firstNodeY + idx * rowSpacing;

        computedNodes.push({
          level,
          globalOrder: globalIndex + 1,
          worldTheme: world.theme,
          x,
          y,
        });

        globalIndex += 1;
      });

      cursorY = zoneTop + zoneHeight;
    });

    return {
      zones: computedZones,
      nodePositions: computedNodes,
      totalCanvasHeight: cursorY,
    };
  }, [canvasWidth, rowSpacing]);

  const getNodeState = (
    level: Level,
    globalIdx: number
  ): { status: NodeStatus; stars: number } => {
    const completed = completedLevels[level.id];
    if (completed) {
      return { status: 'completed', stars: completed.stars };
    }

    if (unlockAllWorlds) {
      return { status: 'active', stars: 0 };
    }

    const prevLevel = globalIdx > 0 ? ALL_LEVELS[globalIdx - 1] : undefined;
    const isUnlocked =
      globalIdx === 0 ||
      (prevLevel !== undefined && Boolean(completedLevels[prevLevel.id]));

    return {
      status: isUnlocked ? 'active' : 'locked',
      stars: 0,
    };
  };

  const activeNodePosition = useMemo(() => {
    const activeIdx = nodePositions.findIndex((pos, idx) => {
      const completed = completedLevels[pos.level.id];
      if (completed) return false;
      const prevLevel = idx > 0 ? ALL_LEVELS[idx - 1] : undefined;
      return (
        idx === 0 ||
        (prevLevel !== undefined && Boolean(completedLevels[prevLevel.id]))
      );
    });

    return nodePositions[activeIdx >= 0 ? activeIdx : 0];
  }, [nodePositions, completedLevels]);

  const activeNodeY = activeNodePosition?.y ?? zoneHeaderSpace;

  // Uygulama açıldığında veya ana ekrana her geri dönüldüğünde kalınan bölüme otomatik kaydır
  useEffect(() => {
    if (
      !hasHydrated ||
      viewportHeight <= 0 ||
      contentHeight <= 0 ||
      hasAutoScrolledRef.current
    ) {
      return;
    }

    hasAutoScrolledRef.current = true;
    const targetY = Math.max(0, activeNodeY - viewportHeight / 2);
    const frameId = requestAnimationFrame(() => {
      scrollViewRef.current?.scrollTo({ y: targetY, animated: false });
      setScrollY(targetY);
    });

    return () => cancelAnimationFrame(frameId);
  }, [hasHydrated, viewportHeight, contentHeight, activeNodeY]);

  const isActiveAbove =
    viewportHeight > 0 && activeNodeY < scrollY + 30;
  const isActiveBelow =
    viewportHeight > 0 && activeNodeY > scrollY + viewportHeight - 30;
  const showReturnToActive = isActiveAbove || isActiveBelow;

  // Kaydırma konumuna göre Header'daki aktif dünya rozetini dinamik güncelle
  const handleScroll = (offsetY: number) => {
    setScrollY(offsetY);
    const probeY = offsetY + Math.max(120, viewportHeight * 0.35);
    const currentZone = zones.find(
      (z) => probeY >= z.top && probeY < z.top + z.height
    );
    if (currentZone && currentZone.world.id !== activeWorldId) {
      setActiveWorld(currentZone.world.id);
    }
  };

  const handleReturnToActive = () => {
    const targetY = Math.max(0, activeNodeY - viewportHeight / 2);
    scrollViewRef.current?.scrollTo({ y: targetY, animated: true });
  };

  const handleNodePress = (level: Level, globalOrder: number, status: NodeStatus) => {
    if (status === 'locked') {
      setLockedToast(
        `Bölüm ${globalOrder} kilitli! Önceki bölümü tamamlayarak açabilirsin.`
      );
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => setLockedToast(null), 2400);
      return;
    }

    setActiveWorld(level.worldId);
    setActiveLevel(level.id);
    onSelectLevel(level.id);
  };

  const currentWorldTheme = getWorldMeta(activeWorldId).theme;

  return (
    <View
      style={[styles.root, { backgroundColor: currentWorldTheme.background }]}
    >
      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onLayout={(e) => setViewportHeight(e.nativeEvent.layout.height)}
        onContentSizeChange={(_, h) => setContentHeight(h)}
        onScroll={(e) => handleScroll(e.nativeEvent.contentOffset.y)}
      >
        <View
          style={[
            styles.mapCanvas,
            { width: canvasWidth, height: totalCanvasHeight },
          ]}
        >
          {/* 5 Dünya Bölgesi İllüstrasyonlu SVG Arka Planları ve Harf Grupları */}
          {zones.map((zone) => {
            const { world, top, height } = zone;
            return (
              <React.Fragment key={world.id}>
                {/* Vektör İllüstrasyonlu Bölge Arka Planı */}
                <View
                  pointerEvents="none"
                  style={[
                    styles.zoneBackground,
                    {
                      top,
                      height,
                    },
                  ]}
                >
                  <WorldZoneBackground
                    worldId={world.id}
                    width={canvasWidth}
                    height={height}
                  />
                </View>

                {/* Harita İçi Dünya & Harf Grubu Başlık Kartı */}
                <View
                  style={[styles.embeddedGroupWrapper, { top: top + 18 }]}
                  pointerEvents="none"
                >
                  <View
                    style={[
                      styles.groupCard,
                      {
                        borderColor: world.theme.accent,
                        borderBottomColor: world.theme.accentDark,
                      },
                    ]}
                  >
                    <Text style={styles.groupEmoji}>{world.emoji}</Text>
                    <View>
                      <Text
                        style={[
                          styles.groupCaption,
                          { color: world.theme.accentDark },
                        ]}
                      >
                        {world.name.toLocaleUpperCase('tr-TR')} • HARF GRUBU
                      </Text>
                      <View style={styles.pillRow}>
                        {world.letterGroup.map((char) => {
                          const isVowel = TURKISH_VOWELS.has(char);
                          return (
                            <View
                              key={`${world.id}_${char}`}
                              style={[
                                styles.letterPill,
                                isVowel
                                  ? styles.vowelPill
                                  : styles.consonantPill,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.letterPillText,
                                  isVowel
                                    ? styles.vowelPillText
                                    : styles.consonantPillText,
                                ]}
                              >
                                {char}
                              </Text>
                            </View>
                          );
                        })}
                      </View>
                    </View>
                  </View>
                </View>
              </React.Fragment>
            );
          })}

          {/* 125 Bölüm Arası Kesintisiz Kıvrımlı Patika */}
          {nodePositions.slice(0, -1).map((pos, idx) => {
            const next = nodePositions[idx + 1];
            if (!next) return null;

            const dx = next.x - pos.x;
            const dy = next.y - pos.y;
            const length = Math.hypot(dx, dy);
            const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
            const midX = (pos.x + next.x) / 2;
            const midY = (pos.y + next.y) / 2;

            return (
              <View
                key={`path_${pos.level.id}`}
                pointerEvents="none"
                style={[
                  styles.pathSegment,
                  {
                    width: length,
                    left: midX - length / 2,
                    top: midY - 12,
                    backgroundColor: pos.worldTheme.path,
                    borderBottomColor: pos.worldTheme.pathShadow,
                    transform: [{ rotate: `${angleDeg}deg` }],
                  },
                ]}
              >
                <View
                  style={[
                    styles.pathDashedCenter,
                    { backgroundColor: pos.worldTheme.pathShadow },
                  ]}
                />
              </View>
            );
          })}

          {/* 125 Bölüm Düğümü */}
          {nodePositions.map((pos, index) => {
            const { status, stars } = getNodeState(pos.level, index);
            return (
              <LevelNode
                key={pos.level.id}
                level={pos.level}
                globalOrder={pos.globalOrder}
                status={status}
                stars={stars}
                x={pos.x}
                y={pos.y}
                nodeSize={nodeSize}
                equippedItems={equippedItems}
                worldTheme={pos.worldTheme}
                onPress={() =>
                  handleNodePress(pos.level, pos.globalOrder, status)
                }
              />
            );
          })}
        </View>
      </ScrollView>

      {/* Haritada Çok Yukarı/Aşağı Gidildiğinde Güncel Bölüme Dönüş Butonu */}
      {showReturnToActive && (
        <View style={styles.returnBtnContainer} pointerEvents="box-none">
          <Pressable
            onPress={handleReturnToActive}
            accessibilityRole="button"
            accessibilityLabel="Güncel bölüme geri dön"
            style={({ pressed }) => [
              styles.returnBtn,
              pressed && styles.returnBtnPressed,
            ]}
          >
            <DirectionArrowSvgIcon
              direction={isActiveAbove ? 'up' : 'down'}
              size={24}
            />
            <ExplorerFoxPreview equipped={equippedItems} size={34} />
            <View style={styles.returnOrderBadge}>
              <Text style={styles.returnOrderText}>
                {activeNodePosition?.globalOrder ?? 1}
              </Text>
            </View>
          </Pressable>
        </View>
      )}

      {/* Saga Map En Alt Orta: Büyük İkonlu 3D OYNA Butonu */}
      <View style={styles.floatingPlayContainer} pointerEvents="box-none">
        <Pressable
          onPress={() => {
            const targetLevel = activeNodePosition?.level ?? ALL_LEVELS[0];
            if (targetLevel) {
              setActiveWorld(targetLevel.worldId);
              setActiveLevel(targetLevel.id);
              onSelectLevel(targetLevel.id);
            }
          }}
          accessibilityRole="button"
          accessibilityLabel={`Bölüm ${activeNodePosition?.globalOrder ?? 1} oyna`}
          style={({ pressed }) => [
            styles.floatingPlayBtn,
            pressed && styles.floatingPlayBtnPressed,
          ]}
        >
          <PlayTriangleSvgIcon size={52} />
          <View style={styles.floatingPlayBadge}>
            <Text style={styles.floatingPlayOrder}>
              {activeNodePosition?.globalOrder ?? 1}
            </Text>
          </View>
        </Pressable>
      </View>

      {/* Kilitli Bölüm Uyarısı */}
      {lockedToast && (
        <View style={styles.toastContainer} pointerEvents="none">
          <View style={styles.toastPill}>
            <Text style={styles.toastIcon}>🔒</Text>
            <Text style={styles.toastText}>{lockedToast}</Text>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
  },
  mapCanvas: {
    position: 'relative',
    overflow: 'hidden',
  },
  zoneBackground: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  zoneSkyCurve: {
    width: '100%',
    height: 112,
    borderBottomLeftRadius: 56,
    borderBottomRightRadius: 56,
    opacity: 0.9,
  },
  sceneryLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 2,
  },
  sceneryCluster: {
    position: 'absolute',
    alignItems: 'center',
  },
  // Orman Sahnesi
  treeCanopyRow: {
    width: 72,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  treeCanopyBack: {
    position: 'absolute',
    width: 62,
    height: 46,
    borderRadius: 24,
    backgroundColor: '#22C55E',
    borderWidth: 3,
    borderColor: '#15803D',
  },
  treeCanopyFront: {
    position: 'absolute',
    top: -10,
    width: 46,
    height: 38,
    borderRadius: 20,
    backgroundColor: '#4ADE80',
    borderWidth: 2.5,
    borderColor: '#16A34A',
  },
  perchedBird: {
    fontSize: 22,
    marginTop: -12,
  },
  treeTrunk: {
    width: 16,
    height: 20,
    backgroundColor: '#92400E',
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    marginTop: -6,
  },
  meadowPatch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    borderRadius: 22,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.7)',
  },
  // Deniz Altı Sahnesi
  bubbleSmall: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    marginBottom: 4,
    marginLeft: 24,
  },
  bubbleMedium: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    marginBottom: 4,
    marginRight: 18,
  },
  seaPatch: {
    backgroundColor: 'rgba(14, 165, 233, 0.25)',
    borderRadius: 28,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.6)',
  },
  coralPatch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(254, 243, 199, 0.65)',
    borderRadius: 24,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 2,
    borderColor: '#FDE68A',
  },
  // Bulut Krallığı Sahnesi
  cloudPlatform: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 28,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 5,
    borderBottomColor: '#C4B5FD',
  },
  cloudPlatformSmall: {
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderRadius: 24,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderBottomWidth: 4,
    borderBottomColor: '#DDD6FE',
  },
  // Uzay İstasyonu Sahnesi
  planetWrapper: {
    width: 64,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planetBody: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F59E0B',
    borderWidth: 2.5,
    borderColor: '#FDE68A',
  },
  planetRing: {
    position: 'absolute',
    width: 60,
    height: 16,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: '#38BDF8',
    transform: [{ rotate: '-18deg' }],
  },
  starTwinkle: {
    fontSize: 18,
    marginTop: 2,
  },
  spaceAura: {
    backgroundColor: 'rgba(56, 189, 248, 0.22)',
    borderRadius: 26,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 2,
    borderColor: 'rgba(186, 230, 253, 0.45)',
  },
  spaceAuraLarge: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  // Ejderha Kalesi Sahnesi
  castleTurret: {
    backgroundColor: '#FFEDD5',
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 3,
    borderColor: '#F97316',
    borderBottomWidth: 6,
    borderBottomColor: '#C2410C',
  },
  treasurePatch: {
    backgroundColor: 'rgba(254, 240, 138, 0.85)',
    borderRadius: 24,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 2.5,
    borderColor: '#F59E0B',
  },
  sceneryChar: {
    fontSize: 30,
  },
  sceneryAccent: {
    fontSize: 20,
  },
  embeddedGroupWrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 25,
  },
  groupCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.creamSurface,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 3,
    borderBottomWidth: 6,
  },
  groupEmoji: {
    fontSize: 28,
  },
  groupCaption: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  letterPill: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  vowelPill: {
    backgroundColor: '#FFE4E6',
    borderColor: '#FDA4AF',
  },
  consonantPill: {
    backgroundColor: '#E2E8F0',
    borderColor: '#CBD5E1',
  },
  letterPillText: {
    fontSize: 14,
    fontWeight: '900',
  },
  vowelPillText: {
    color: COLORS.vowelRed,
  },
  consonantPillText: {
    color: COLORS.consonantNavy,
  },
  pathSegment: {
    position: 'absolute',
    height: 24,
    borderRadius: 12,
    borderBottomWidth: 5,
    justifyContent: 'center',
    paddingHorizontal: 10,
    zIndex: 5,
  },
  pathDashedCenter: {
    height: 4,
    borderRadius: 2,
    opacity: 0.55,
  },
  nodeWrapper: {
    position: 'absolute',
    alignItems: 'center',
    zIndex: 10,
  },
  avatarPinContainer: {
    position: 'absolute',
    top: -76,
    alignItems: 'center',
    zIndex: 20,
  },
  avatarPinBubble: {
    backgroundColor: COLORS.white,
    borderWidth: 3,
    borderColor: COLORS.goldYellow,
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: 'center',
    shadowColor: COLORS.consonantNavy,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 5,
  },
  equippedStrip: {
    fontSize: 13,
    marginBottom: -2,
  },
  avatarEmoji: {
    fontSize: 26,
  },
  avatarPinPointer: {
    width: 10,
    height: 10,
    backgroundColor: COLORS.white,
    borderRightWidth: 2.5,
    borderBottomWidth: 2.5,
    borderColor: COLORS.goldYellow,
    transform: [{ rotate: '45deg' }],
    marginTop: -6,
  },
  nodeButton: {
    borderWidth: 4,
    borderColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.consonantNavy,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  nodePressed: {
    transform: [{ translateY: 3 }],
    borderBottomWidth: 4,
  },
  specialNodeInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  specialEmoji: {
    fontSize: 26,
  },
  lockIcon: {
    fontSize: 22,
  },
  lockedBadgeNum: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.textMuted,
  },
  nodeOrder: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.white,
    lineHeight: 24,
  },
  nodeTypeLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: 0.5,
    opacity: 0.95,
  },
  nodeTag: {
    marginTop: 6,
    backgroundColor: COLORS.creamSurface,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: COLORS.borderLight,
    borderBottomWidth: 4,
    borderBottomColor: '#CBD5E1',
    alignItems: 'center',
  },
  nodeTagActive: {
    borderColor: COLORS.goldYellow,
    borderBottomColor: COLORS.goldAmber,
  },
  nodeTagLocked: {
    backgroundColor: '#F1F5F9',
  },
  starsText: {
    fontSize: 11,
    marginBottom: 1,
  },
  nodeTagText: {
    fontSize: 13,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  nodeTagTextLocked: {
    color: COLORS.textMuted,
  },
  toastContainer: {
    position: 'absolute',
    bottom: 144,
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 55,
  },
  toastPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.consonantNavy,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },
  toastIcon: {
    fontSize: 18,
  },
  toastText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.white,
    flexShrink: 1,
  },
  returnBtnContainer: {
    position: 'absolute',
    bottom: 128,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 40,
  },
  returnBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.goldYellow,
    borderWidth: 3.5,
    borderColor: COLORS.white,
    borderBottomWidth: 6,
    borderBottomColor: COLORS.goldAmber,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    shadowColor: COLORS.consonantNavy,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 7,
  },
  returnBtnPressed: {
    transform: [{ translateY: 2 }],
    borderBottomWidth: 3,
  },
  returnOrderBadge: {
    minWidth: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  returnOrderText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#92400E',
  },
  floatingPlayContainer: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 45,
  },
  floatingPlayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#22C55E',
    borderWidth: 4.5,
    borderColor: COLORS.white,
    borderBottomWidth: 10,
    borderBottomColor: '#15803D',
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 999,
    shadowColor: '#15803D',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 11,
  },
  floatingPlayBtnPressed: {
    transform: [{ translateY: 4 }],
    borderBottomWidth: 5,
  },
  floatingPlayBadge: {
    minWidth: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FEF3C7',
    borderWidth: 2.5,
    borderColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  floatingPlayOrder: {
    fontSize: 21,
    fontWeight: '900',
    color: '#92400E',
  },
});
