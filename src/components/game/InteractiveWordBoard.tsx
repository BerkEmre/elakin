import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { phoneticAudioService } from '../../services/phoneticAudioService';
import { COLORS } from '../../theme/colors';
import type { Letter, Syllable } from '../../types/game';

export type WordBoardFeedbackState = 'idle' | 'success' | 'error';

export interface InteractiveWordBoardProps {
  /** Aktif bölümün hece dizisi */
  syllables: Syllable[];
  /** Bir harf kutucuğuna dokunulduğunda çağrılır */
  onLetterPress: (phoneticKey: string) => void;
  /** Harflere toplam kaç kez tıklandığını takip eden sayaç */
  letterTapCount: number;
  /** Okuma sonucu geri bildirim durumu (yeşil parlama / hata sallanması) */
  feedbackState?: WordBoardFeedbackState;
  /** Her yeni hata/başarı olayında animasyonu yeniden tetikleyen sayaç */
  feedbackTrigger?: number;
}

interface AnimatedLetterTileProps {
  letter: Letter;
  tileWidth: number;
  tileHeight: number;
  feedbackState: WordBoardFeedbackState;
  feedbackTrigger: number;
  onPress: (phoneticKey: string) => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const EarSvgIcon: React.FC<{ color: string; size: number }> = ({
  color,
  size,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    {/* Kulak dış kıvrımı */}
    <Path
      d="M7 10 C7 5.8, 10.2 3, 14 3 C17.5 3, 20 5.6, 20 9.2 C20 12.2, 18.2 13.8, 16.5 15.2 C15.1 16.3, 14.5 17.5, 14.2 19 C13.9 20.4, 12.7 21, 11.4 21 C9.8 21, 8.6 19.8, 8.6 18.3"
      stroke={color}
      strokeWidth={2.4}
      strokeLinecap="round"
    />
    {/* Kulak iç kıvrımı */}
    <Path
      d="M11 10.5 C11 8.4, 12.4 7, 14.1 7 C15.7 7, 16.7 8.1, 16.7 9.6 C16.7 11, 15.5 11.9, 14.4 12.8"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    />
    {/* Ses dalgası çizgileri */}
    <Path
      d="M4.2 8.2 C3.4 9.3, 3.4 10.9, 4.2 12"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
);

const AnimatedLetterTile: React.FC<AnimatedLetterTileProps> = ({
  letter,
  tileWidth,
  tileHeight,
  feedbackState,
  feedbackTrigger,
  onPress,
}) => {
  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);
  const translateX = useSharedValue(0);
  const rotateZ = useSharedValue(0);
  const glow = useSharedValue(0);
  const successGlow = useSharedValue(0);
  const errorGlow = useSharedValue(0);
  const zIdx = useSharedValue(1);

  const baseBorderColor = letter.isVowel ? '#FDA4AF' : COLORS.borderLight;

  React.useEffect(() => {
    if (feedbackState === 'success') {
      errorGlow.value = 0;
      successGlow.value = withTiming(1, { duration: 180 });
      scale.value = withSequence(
        withSpring(1.22, { damping: 8, stiffness: 260 }),
        withSpring(1.06, { damping: 12, stiffness: 200 })
      );
      translateY.value = withSequence(
        withSpring(-18, { damping: 8, stiffness: 260 }),
        withSpring(0, { damping: 12, stiffness: 200 })
      );
      rotateZ.value = withSequence(
        withTiming(-6, { duration: 90 }),
        withTiming(6, { duration: 90 }),
        withTiming(-3, { duration: 80 }),
        withTiming(0, { duration: 80 })
      );
      return;
    }

    successGlow.value = withTiming(0, { duration: 180 });

    if (feedbackState === 'error' && feedbackTrigger > 0) {
      errorGlow.value = withSequence(
        withTiming(1, { duration: 90 }),
        withTiming(1, { duration: 360 }),
        withTiming(0, { duration: 220 })
      );
      scale.value = withSequence(
        withTiming(0.93, { duration: 80 }),
        withSpring(1, { damping: 12, stiffness: 220 })
      );
      translateX.value = withSequence(
        withTiming(-18, { duration: 55 }),
        withTiming(18, { duration: 55 }),
        withTiming(-14, { duration: 55 }),
        withTiming(14, { duration: 55 }),
        withTiming(-8, { duration: 55 }),
        withTiming(8, { duration: 55 }),
        withTiming(0, { duration: 55 })
      );
    }
  }, [
    feedbackState,
    feedbackTrigger,
    errorGlow,
    rotateZ,
    scale,
    successGlow,
    translateX,
    translateY,
  ]);

  const animatedStyle = useAnimatedStyle(() => {
    const bgColor =
      successGlow.value > 0.05
        ? interpolateColor(successGlow.value, [0, 1], [COLORS.white, '#86EFAC'])
        : errorGlow.value > 0.05
        ? interpolateColor(errorGlow.value, [0, 1], [COLORS.white, '#FEE2E2'])
        : interpolateColor(glow.value, [0, 1], [COLORS.white, '#FEF9C3']);

    const borderColor =
      successGlow.value > 0.05
        ? interpolateColor(
            successGlow.value,
            [0, 1],
            [baseBorderColor, '#16A34A']
          )
        : errorGlow.value > 0.05
        ? interpolateColor(
            errorGlow.value,
            [0, 1],
            [baseBorderColor, '#EF4444']
          )
        : interpolateColor(
            glow.value,
            [0, 1],
            [baseBorderColor, COLORS.goldYellow]
          );

    return {
      zIndex: zIdx.value,
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotateZ.value}deg` },
        { scale: scale.value },
      ],
      backgroundColor: bgColor,
      borderColor,
    };
  });

  const handlePress = () => {
    zIdx.value = withSequence(
      withTiming(20, { duration: 10 }),
      withTiming(1, { duration: 380 })
    );
    scale.value = withSequence(
      withSpring(1.07, { damping: 12, stiffness: 280 }),
      withSpring(1, { damping: 14, stiffness: 220 })
    );
    translateY.value = withSequence(
      withSpring(-12, { damping: 11, stiffness: 280 }),
      withSpring(0, { damping: 14, stiffness: 220 })
    );
    glow.value = withSequence(
      withTiming(1, { duration: 120 }),
      withTiming(0, { duration: 320 })
    );

    void phoneticAudioService.playPhonetic(letter.phoneticKey);
    onPress(letter.phoneticKey);
  };

  return (
    <AnimatedPressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`${letter.char} harfi, sesini dinlemek için dokun`}
      style={[
        styles.letterTile,
        {
          width: tileWidth,
          height: tileHeight,
        },
        animatedStyle,
      ]}
    >
      <Text
        style={[
          styles.letterChar,
          { fontSize: Math.round(tileWidth * 0.62), lineHeight: Math.round(tileWidth * 0.68) },
          letter.isVowel ? styles.vowelChar : styles.consonantChar,
        ]}
      >
        {letter.char}
      </Text>

      <View
        style={[
          styles.listenBadge,
          letter.isVowel ? styles.listenBadgeVowel : styles.listenBadgeConsonant,
        ]}
      >
        <EarSvgIcon
          color={letter.isVowel ? COLORS.vowelRed : COLORS.consonantNavy}
          size={16}
        />
      </View>
    </AnimatedPressable>
  );
};

export const InteractiveWordBoard: React.FC<InteractiveWordBoardProps> = ({
  syllables,
  onLetterPress,
  letterTapCount,
  feedbackState = 'idle',
  feedbackTrigger = 0,
}) => {
  const { width } = useWindowDimensions();
  const isTablet = width >= 700;

  const totalLetters = syllables.reduce((sum, s) => sum + s.letters.length, 0);
  const availableWidth = Math.min(width - 44, 920);
  const maxTileByWidth = Math.floor(
    (availableWidth - Math.max(0, totalLetters - 1) * 8 - Math.max(0, syllables.length - 1) * 14) /
      Math.max(1, totalLetters)
  );

  const tileWidth = isTablet
    ? Math.min(118, Math.max(68, maxTileByWidth))
    : Math.min(104, Math.max(54, maxTileByWidth));
  const tileHeight = Math.round(tileWidth * 1.24);

  return (
    <View style={styles.container}>
      {/* Üst Bilgi: Renk Kodlaması & Dinleme Sayacı */}
      <View style={styles.metaRow}>
        <View style={styles.legendRow}>
          <View style={[styles.legendPill, styles.legendVowel]}>
            <View style={[styles.legendDot, { backgroundColor: COLORS.vowelRed }]} />
            <Text style={[styles.legendText, { color: COLORS.vowelRed }]}>
              Sesli Harf
            </Text>
          </View>
          <View style={[styles.legendPill, styles.legendConsonant]}>
            <View
              style={[styles.legendDot, { backgroundColor: COLORS.consonantNavy }]}
            />
            <Text style={[styles.legendText, { color: COLORS.consonantNavy }]}>
              Sessiz Harf
            </Text>
          </View>
        </View>

        <View style={styles.counterPill}>
          <Text style={styles.counterText}>
            💡 {letterTapCount} Kez Dinlendi
          </Text>
        </View>
      </View>

      {/* Heceler ve Altlarındaki Hece Yayları */}
      <View style={styles.boardRow}>
        {syllables.map((syllable, sIdx) => {
          const isEven = sIdx % 2 === 0;
          const arcColor = isEven ? '#38BDF8' : COLORS.goldYellow;
          const arcBadgeBg = isEven ? COLORS.pastelSkyLight : '#FEF3C7';
          const arcTextColor = isEven ? COLORS.textSecondary : '#92400E';

          return (
            <View key={syllable.id} style={styles.syllableGroup}>
              <View style={styles.tilesRow}>
                {syllable.letters.map((letter) => (
                  <AnimatedLetterTile
                    key={letter.id}
                    letter={letter}
                    tileWidth={tileWidth}
                    tileHeight={tileHeight}
                    feedbackState={feedbackState}
                    feedbackTrigger={feedbackTrigger}
                    onPress={onLetterPress}
                  />
                ))}
              </View>

              {/* Hece Yayı (Syllable Arc) */}
              <View style={styles.arcWrapper}>
                <View style={[styles.arcCurve, { borderColor: arcColor }]} />
                <View
                  style={[
                    styles.arcLabelPill,
                    { backgroundColor: arcBadgeBg, borderColor: arcColor },
                  ]}
                >
                  <Text style={[styles.arcLabelText, { color: arcTextColor }]}>
                    {syllable.text}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    gap: 12,
  },
  metaRow: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1.5,
  },
  legendVowel: {
    borderColor: '#FDA4AF',
  },
  legendConsonant: {
    borderColor: COLORS.borderLight,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 12,
    fontWeight: '800',
  },
  counterPill: {
    backgroundColor: COLORS.pastelSkyLight,
    borderWidth: 1.5,
    borderColor: COLORS.borderLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  counterText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textSecondary,
  },
  boardRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'flex-start',
    gap: 14,
  },
  syllableGroup: {
    alignItems: 'center',
  },
  tilesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  letterTile: {
    borderRadius: 24,
    borderWidth: 3.5,
    borderBottomWidth: 8,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.consonantNavy,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 6,
  },
  letterChar: {
    fontSize: 52,
    fontWeight: '900',
    lineHeight: 58,
  },
  vowelChar: {
    color: COLORS.vowelRed,
  },
  consonantChar: {
    color: COLORS.consonantNavy,
  },
  listenBadge: {
    marginTop: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  listenBadgeVowel: {
    backgroundColor: '#FFE4E6',
  },
  listenBadgeConsonant: {
    backgroundColor: '#F1F5F9',
  },
  listenBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  listenTextVowel: {
    color: COLORS.vowelRed,
  },
  listenTextConsonant: {
    color: COLORS.textSecondary,
  },
  arcWrapper: {
    width: '92%',
    marginTop: 10,
    alignItems: 'center',
  },
  arcCurve: {
    width: '100%',
    height: 14,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderRightWidth: 4,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
  },
  arcLabelPill: {
    marginTop: -2,
    paddingHorizontal: 14,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 2,
  },
  arcLabelText: {
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
});
