import * as Speech from 'expo-speech';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Path, Polygon, Rect } from 'react-native-svg';

import {
  InteractiveWordBoard,
  type WordBoardFeedbackState,
} from '../components/game/InteractiveWordBoard';
import { WorldZoneBackground } from '../components/map/WorldZoneBackground';
import { ExplorerFoxPreview } from '../components/shop/ShopArtwork';
import { getLevelById, getNextLevel, getWorldMeta } from '../data/levels';
import {
  phoneticAudioService,
  playSuccessSound,
  stopAllAudio,
} from '../services/phoneticAudioService';
import { speechRecognitionService } from '../services/speechRecognitionService';
import { useGameStore } from '../store/useGameStore';
import { COLORS } from '../theme/colors';

export interface ReadingStageScreenProps {
  levelId: string;
  onBack: () => void;
  onSelectLevel?: (levelId: string) => void;
}

interface CelebrationResult {
  stars: 2 | 3;
  earnedCoins: number;
  usedHint: boolean;
}

const SILENCE_TIMEOUT_MS = 3500;
const ECHO_GUARD_DELAY_MS = 150;
const WAVEFORM_DELAYS = [0, 110, 220, 330, 160, 70, 260] as const;

const CONFETTI_ITEMS = [
  { emoji: '🎉', left: '10%', delay: 0 },
  { emoji: '⭐', left: '25%', delay: 120 },
  { emoji: '✨', left: '45%', delay: 60 },
  { emoji: '🌟', left: '68%', delay: 180 },
  { emoji: '🎊', left: '84%', delay: 90 },
] as const;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const BackArrowSvg: React.FC<{ size: number }> = ({ size }) => (
  <Svg width={size} height={size} viewBox="0 0 28 28">
    <Path
      d="M17 6 L8 14 L17 22"
      stroke={COLORS.textPrimary}
      strokeWidth={3.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </Svg>
);

const MicSvgIcon: React.FC<{ size: number }> = ({ size }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    <Rect
      x={18}
      y={6}
      width={12}
      height={22}
      rx={6}
      fill="#FFFFFF"
    />
    <Path
      d="M12 22 C12 30, 36 30, 36 22"
      stroke="#FFFFFF"
      strokeWidth={3.5}
      strokeLinecap="round"
      fill="none"
    />
    <Path
      d="M24 29 V39 M17 39 H31"
      stroke="#FFFFFF"
      strokeWidth={3.5}
      strokeLinecap="round"
    />
  </Svg>
);

const CoinMiniSvg: React.FC<{ size: number }> = ({ size }) => (
  <Svg width={size} height={size} viewBox="0 0 28 28">
    <Circle cx={14} cy={14} r={12} fill="#FFB703" stroke="#FFFFFF" strokeWidth={2} />
    <Circle cx={14} cy={14} r={7.5} fill="#F59E0B" />
  </Svg>
);

const StarRewardSvg: React.FC<{ filled: boolean; size: number }> = ({
  filled,
  size,
}) => (
  <Svg width={size} height={size} viewBox="0 0 40 40">
    <Polygon
      points="20,3 25,13.5 36.5,15.2 28.2,23.3 30.2,34.8 20,29.4 9.8,34.8 11.8,23.3 3.5,15.2 15,13.5"
      fill={filled ? '#FFB703' : '#CBD5E1'}
      stroke="#FFFFFF"
      strokeWidth={2.5}
      strokeLinejoin="round"
    />
  </Svg>
);

const MapHomeSvg: React.FC<{ size: number }> = ({ size }) => (
  <Svg width={size} height={size} viewBox="0 0 36 36">
    <Polygon
      points="4,8 14,5 22,8 32,5 32,28 22,31 14,28 4,31"
      fill="#38BDF8"
      stroke="#FFFFFF"
      strokeWidth={2.5}
      strokeLinejoin="round"
    />
    <Path d="M14 5 V28 M22 8 V31" stroke="#FFFFFF" strokeWidth={2} />
  </Svg>
);

const WaveformBar: React.FC<{ delayMs: number }> = ({ delayMs }) => {
  const height = useSharedValue(16);

  useEffect(() => {
    height.value = withDelay(
      delayMs,
      withRepeat(
        withSequence(
          withTiming(46, { duration: 280, easing: Easing.inOut(Easing.ease) }),
          withTiming(14, { duration: 280, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      )
    );
  }, [delayMs, height]);

  const barStyle = useAnimatedStyle(() => ({
    height: height.value,
  }));

  return <Animated.View style={[styles.waveBar, barStyle]} />;
};

const ConfettiPiece: React.FC<{
  emoji: string;
  leftPercent: string;
  delayMs: number;
}> = ({ emoji, leftPercent, delayMs }) => {
  const translateY = useSharedValue(-20);
  const opacity = useSharedValue(1);

  useEffect(() => {
    translateY.value = withDelay(
      delayMs,
      withRepeat(
        withTiming(180, { duration: 1500, easing: Easing.out(Easing.quad) }),
        -1,
        false
      )
    );
    opacity.value = withDelay(
      delayMs,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 900 }),
          withTiming(0, { duration: 600 })
        ),
        -1,
        false
      )
    );
  }, [delayMs, opacity, translateY]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.Text
      pointerEvents="none"
      style={[
        styles.confettiEmoji,
        { left: leftPercent as `${number}%` },
        animStyle,
      ]}
    >
      {emoji}
    </Animated.Text>
  );
};

export const ReadingStageScreen: React.FC<ReadingStageScreenProps> = ({
  levelId,
  onBack,
  onSelectLevel,
}) => {
  const { width, height } = useWindowDimensions();
  const isTablet = width >= 700;

  const completeLevel = useGameStore((state) => state.completeLevel);
  const setActiveLevel = useGameStore((state) => state.setActiveLevel);
  const setActiveWorld = useGameStore((state) => state.setActiveWorld);
  const equippedItems = useGameStore((state) => state.equippedItems);
  const equippedMicEffect = equippedItems.micEffect;

  const level = useMemo(() => getLevelById(levelId), [levelId]);
  const nextLevel = useMemo(() => getNextLevel(levelId), [levelId]);
  const worldMeta = useMemo(
    () => getWorldMeta(level?.worldId ?? 'world_1'),
    [level?.worldId]
  );

  const [hintUsedCount, setHintUsedCount] = useState(0);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [feedbackState, setFeedbackState] =
    useState<WordBoardFeedbackState>('idle');
  const [feedbackTrigger, setFeedbackTrigger] = useState(0);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [celebration, setCelebration] = useState<CelebrationResult | null>(
    null
  );

  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const celebrationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const sessionHandledRef = useRef(false);
  const latestTranscriptRef = useRef<string | null>(null);
  const hintCountRef = useRef(0);

  const micScale = useSharedValue(1);
  const helpBounceY = useSharedValue(0);

  useEffect(() => {
    hintCountRef.current = hintUsedCount;
  }, [hintUsedCount]);

  const clearTimers = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (celebrationTimerRef.current) {
      clearTimeout(celebrationTimerRef.current);
      celebrationTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    void phoneticAudioService.preloadAll();
  }, []);

  useEffect(() => {
    clearTimers();
    speechRecognitionService.abortListening();
    sessionHandledRef.current = false;
    latestTranscriptRef.current = null;

    setHintUsedCount(0);
    setFailedAttempts(0);
    setIsListening(false);
    setFeedbackState('idle');
    setFeedbackTrigger(0);
    setFeedbackMessage(null);
    setCelebration(null);

    return () => {
      clearTimers();
      speechRecognitionService.abortListening();
      void stopAllAudio();
    };
  }, [levelId, clearTimers]);

  useEffect(() => {
    if (isListening || celebration !== null) {
      micScale.value = withSpring(1);
      return;
    }

    micScale.value = withRepeat(
      withSequence(
        withTiming(1.07, { duration: 950, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 950, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, [isListening, celebration, micScale]);

  useEffect(() => {
    if (failedAttempts < 2) {
      helpBounceY.value = 0;
      return;
    }

    helpBounceY.value = withRepeat(
      withSequence(
        withTiming(-8, { duration: 420, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 420, easing: Easing.in(Easing.quad) })
      ),
      -1,
      false
    );
  }, [failedAttempts, helpBounceY]);

  const micAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: micScale.value }],
  }));

  const helpBounceStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: helpBounceY.value }],
  }));

  if (!level) {
    return (
      <View style={styles.fallbackContainer}>
        <Text style={styles.fallbackText}>Bölüm bulunamadı.</Text>
        <Pressable onPress={onBack} style={styles.topBackBtn}>
          <BackArrowSvg size={24} />
        </Pressable>
      </View>
    );
  }

  const handleSuccessMatch = () => {
    if (sessionHandledRef.current) return;
    sessionHandledRef.current = true;

    clearTimers();
    speechRecognitionService.abortListening();
    setIsListening(false);
    setFeedbackMessage('🎉 Harika! Doğru okudun!');
    setFeedbackState('success');
    setFeedbackTrigger((prev) => prev + 1);

    // Neşeli başarı zili çal
    void playSuccessSound();

    const usedHint = hintCountRef.current > 0;
    const stars: 2 | 3 = usedHint ? 2 : 3;
    const earnedCoins = usedHint
      ? Math.round(level.rewardCoins * 0.5)
      : level.rewardCoins;

    completeLevel({
      levelId: level.id,
      stars,
      rewardCoins: earnedCoins,
    });

    celebrationTimerRef.current = setTimeout(() => {
      setCelebration({
        stars,
        earnedCoins,
        usedHint,
      });
    }, 600);
  };

  const handleFailedAttempt = (customMessage?: string) => {
    if (sessionHandledRef.current) return;
    sessionHandledRef.current = true;

    clearTimers();
    setIsListening(false);
    setFeedbackState('error');
    setFeedbackTrigger((prev) => prev + 1);
    setFailedAttempts((prev) => prev + 1);

    if (customMessage) {
      setFeedbackMessage(customMessage);
      return;
    }

    const heard = latestTranscriptRef.current;
    if (heard) {
      setFeedbackMessage(
        `Duyulan: "${heard}" — Neredeyse oldu! Tekrar deneyelim mi?`
      );
    } else {
      setFeedbackMessage(
        'Sesini tam duyamadım, biraz daha yüksek sesle tekrar deneyelim mi?'
      );
    }
  };

  const scheduleSilenceStop = () => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
    }
    silenceTimerRef.current = setTimeout(() => {
      speechRecognitionService.stopListening();
      silenceTimerRef.current = setTimeout(() => {
        if (!sessionHandledRef.current) {
          handleFailedAttempt();
        }
      }, 450);
    }, SILENCE_TIMEOUT_MS);
  };

  const handleMicPress = async () => {
    if (celebration !== null) return;

    // Dinleme aktifken mikrofona tekrar basılırsa dinlemeyi bitir ve değerlendir
    if (isListening) {
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = null;
      }
      speechRecognitionService.stopListening();
      silenceTimerRef.current = setTimeout(() => {
        if (!sessionHandledRef.current) {
          handleFailedAttempt();
        }
      }, 450);
      return;
    }

    await stopAllAudio();
    await new Promise<void>((resolve) =>
      setTimeout(resolve, ECHO_GUARD_DELAY_MS)
    );

    sessionHandledRef.current = false;
    latestTranscriptRef.current = null;
    setFeedbackState('idle');
    setFeedbackMessage(null);
    setIsListening(true);

    scheduleSilenceStop();

    const started = await speechRecognitionService.startListening({
      targetText: level.displayText,
      contextualHints: level.syllables.map((s) => s.text),
      onResult: ({ transcripts, isFinal, isMatch }) => {
        if (sessionHandledRef.current) return;

        if (transcripts[0]) {
          latestTranscriptRef.current = transcripts[0];
        }

        if (isMatch) {
          handleSuccessMatch();
          return;
        }

        if (isFinal) {
          handleFailedAttempt();
        } else {
          scheduleSilenceStop();
        }
      },
      onError: (error) => {
        if (sessionHandledRef.current) return;

        if (error.code === 'unavailable' || error.code === 'permission-denied') {
          sessionHandledRef.current = true;
          clearTimers();
          setIsListening(false);
          setFeedbackMessage(error.message);
          return;
        }

        handleFailedAttempt();
      },
      onEnd: () => {
        if (!sessionHandledRef.current) {
          handleFailedAttempt();
        }
      },
    });

    if (!started) {
      clearTimers();
      setIsListening(false);
    }
  };

  const handleListenWholeWord = async () => {
    await stopAllAudio();
    setHintUsedCount((prev) => prev + 1);
    Speech.speak(level.displayText.toLocaleLowerCase('tr-TR'), {
      language: 'tr-TR',
      rate: 0.85,
      pitch: 1.08,
    });
  };

  const handleNextLevel = () => {
    if (!nextLevel) {
      onBack();
      return;
    }

    setActiveWorld(nextLevel.worldId);
    setActiveLevel(nextLevel.id);
    if (onSelectLevel) {
      onSelectLevel(nextLevel.id);
    } else {
      onBack();
    }
  };

  const isGoldMic = equippedMicEffect === 'mic_gold';
  const isRainbowMic = equippedMicEffect === 'mic_rainbow';

  return (
    <View style={styles.root}>
      {/* Dünya Temalı Vektör Arka Plan */}
      <WorldZoneBackground
        worldId={level.worldId}
        width={width}
        height={height}
      />

      {/* 1. SABİT ÜST SAHNE ÇUBUĞU */}
      <View style={styles.topBar}>
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Haritaya Dön"
          style={({ pressed }) => [
            styles.topBackBtn,
            pressed && styles.pressed3D,
          ]}
        >
          <BackArrowSvg size={24} />
        </Pressable>

        <View
          style={[
            styles.levelBadge,
            {
              borderColor: worldMeta.theme.accent,
              borderBottomColor: worldMeta.theme.accentDark,
            },
          ]}
        >
          <Text style={styles.levelBadgeEmoji}>{worldMeta.emoji}</Text>
          <Text style={styles.levelBadgeOrder}>{level.order}</Text>
        </View>

        <View style={styles.rewardPill}>
          <CoinMiniSvg size={24} />
          <Text style={styles.rewardValue}>+{level.rewardCoins}</Text>
        </View>
      </View>

      {/* Scroll Gerektirmeyen Tek Ekran Düzeni */}
      <View style={styles.stageLayout}>
        {/* 2. ORTA SAHNE: CANLI KARAKTER BALONU + KELİME TAHTASI */}
        <View style={styles.centerStage}>
          <View
            style={[
              styles.speechBubble,
              feedbackState === 'success' && styles.speechBubbleSuccess,
              feedbackState === 'error' && styles.speechBubbleRetry,
            ]}
          >
            <View style={styles.characterMiniWrap}>
              <ExplorerFoxPreview equipped={equippedItems} size={48} />
            </View>
            <Text style={styles.speechText} numberOfLines={2}>
              {feedbackMessage ?? (
                <>
                  Harfe <Text style={styles.speechHighlightRed}>dokun</Text>,
                  hazır olunca{' '}
                  <Text style={styles.speechHighlightGreen}>mikrofona</Text> bas!
                </>
              )}
            </Text>
          </View>

          <View
            style={[
              styles.stageBoardCard,
              feedbackState === 'success' && styles.stageBoardCardSuccess,
              feedbackState === 'error' && styles.stageBoardCardError,
            ]}
          >
            <InteractiveWordBoard
              syllables={level.syllables}
              onLetterPress={() => {
                setFeedbackState('idle');
                setHintUsedCount((prev) => prev + 1);
              }}
              letterTapCount={hintUsedCount}
              feedbackState={feedbackState}
              feedbackTrigger={feedbackTrigger}
            />

            {failedAttempts >= 2 && (
              <AnimatedPressable
                onPress={() => void handleListenWholeWord()}
                accessibilityRole="button"
                accessibilityLabel="Kelimenin tamamını dinle"
                style={[styles.listenHelpBtn, helpBounceStyle]}
              >
                <Text style={styles.listenHelpEmoji}>👂</Text>
                <Text style={styles.listenHelpLabel}>Dinle</Text>
              </AnimatedPressable>
            )}
          </View>
        </View>

        {/* 3. ALT BAR: 3D MİKROFON ALANI & SES DALGALARI */}
        <View style={styles.bottomMicArea}>
          {isListening && (
            <View style={styles.listeningBox}>
              <View style={styles.waveformRow}>
                {WAVEFORM_DELAYS.map((delay, idx) => (
                  <WaveformBar key={idx} delayMs={delay} />
                ))}
              </View>
            </View>
          )}

          <AnimatedPressable
            onPress={() => void handleMicPress()}
            disabled={celebration !== null}
            accessibilityRole="button"
            accessibilityLabel={
              isListening
                ? 'Dinlemeyi bitir'
                : 'Mikrofonu başlat ve sesli oku'
            }
            style={[
              styles.micButton,
              {
                width: isTablet ? 142 : 124,
                height: isTablet ? 142 : 124,
                borderRadius: isTablet ? 71 : 62,
              },
              isRainbowMic && !isListening && styles.micButtonRainbow,
              isGoldMic && !isListening && styles.micButtonGold,
              isListening && styles.micButtonListeningActive,
              micAnimatedStyle,
            ]}
          >
            <MicSvgIcon size={isTablet ? 66 : 56} />
          </AnimatedPressable>
        </View>
      </View>

      {/* BÖLÜM SONU KUTLAMA MODALI */}
      <Modal
        visible={celebration !== null}
        transparent
        animationType="fade"
        onRequestClose={onBack}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            {/* Üst Dünya Temalı Kutlama Şeridi */}
            <View
              style={[
                styles.modalTopBanner,
                {
                  backgroundColor: worldMeta.theme.accent,
                  borderBottomColor: worldMeta.theme.accentDark,
                },
              ]}
            >
              <Text style={styles.modalBannerEmoji}>{worldMeta.emoji}</Text>
              <Text style={styles.modalBannerNumber}>{level.order}</Text>
            </View>

            <View style={styles.confettiLayer} pointerEvents="none">
              {CONFETTI_ITEMS.map((item, idx) => (
                <ConfettiPiece
                  key={idx}
                  emoji={item.emoji}
                  leftPercent={item.left}
                  delayMs={item.delay}
                />
              ))}
            </View>

            {/* Oyuncunun Seçili Karakteri */}
            <View style={styles.modalAvatarBox}>
              <ExplorerFoxPreview equipped={equippedItems} size={126} />
            </View>

            <View style={styles.modalWordPill}>
              <Text style={styles.modalWord}>{level.displayText}</Text>
            </View>

            {celebration && (
              <>
                <View style={styles.modalStarsRow}>
                  {[1, 2, 3].map((starIndex) => (
                    <StarRewardSvg
                      key={starIndex}
                      filled={starIndex <= celebration.stars}
                      size={46}
                    />
                  ))}
                </View>

                <View style={styles.modalRewardBox}>
                  <CoinMiniSvg size={30} />
                  <Text style={styles.modalRewardCoins}>
                    +{celebration.earnedCoins}
                  </Text>
                </View>
              </>
            )}

            <View style={styles.modalActions}>
              <Pressable
                onPress={onBack}
                accessibilityRole="button"
                accessibilityLabel="Haritaya Dön"
                style={({ pressed }) => [
                  styles.modalSecondaryBtn,
                  pressed && styles.pressed3D,
                ]}
              >
                <MapHomeSvg size={32} />
              </Pressable>

              <Pressable
                onPress={handleNextLevel}
                accessibilityRole="button"
                accessibilityLabel="Sonraki Bölüm"
                style={({ pressed }) => [
                  styles.modalPrimaryBtn,
                  pressed && styles.pressed3D,
                ]}
              >
                <PolygonSvgPlay />
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const PolygonSvgPlay: React.FC = () => (
  <Svg width={34} height={34} viewBox="0 0 36 36">
    <Polygon
      points="11,7 29,18 11,29"
      fill="#FFFFFF"
      stroke="#FFFFFF"
      strokeWidth={2}
      strokeLinejoin="round"
    />
  </Svg>
);

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.pastelSky,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    borderBottomWidth: 3.5,
    borderBottomColor: 'rgba(255, 255, 255, 0.9)',
    zIndex: 10,
  },
  topBackBtn: {
    width: 48,
    height: 48,
    borderRadius: 18,
    backgroundColor: COLORS.white,
    borderWidth: 2.5,
    borderColor: COLORS.borderLight,
    borderBottomWidth: 5,
    borderBottomColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed3D: {
    transform: [{ translateY: 2 }],
    borderBottomWidth: 3,
  },
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.creamSurface,
    borderWidth: 3,
    borderBottomWidth: 6,
    paddingHorizontal: 18,
    paddingVertical: 7,
    borderRadius: 22,
  },
  levelBadgeEmoji: {
    fontSize: 22,
  },
  levelBadgeOrder: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  rewardPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEF3C7',
    borderWidth: 2.5,
    borderColor: COLORS.white,
    borderBottomWidth: 5,
    borderBottomColor: COLORS.goldAmber,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  rewardValue: {
    fontSize: 17,
    fontWeight: '900',
    color: '#92400E',
  },
  stageLayout: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 10,
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
  },
  fallbackContainer: {
    flex: 1,
    backgroundColor: COLORS.pastelSky,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  fallbackText: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  centerStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  speechBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255, 253, 247, 0.96)',
    borderWidth: 2.5,
    borderColor: COLORS.white,
    borderBottomWidth: 5,
    borderBottomColor: '#BAE6FD',
    borderRadius: 22,
    paddingHorizontal: 12,
    paddingVertical: 7,
    maxWidth: 560,
    width: '100%',
    shadowColor: COLORS.consonantNavy,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  speechBubbleRetry: {
    backgroundColor: '#FEE2E2',
    borderColor: '#FCA5A5',
    borderBottomColor: '#EF4444',
  },
  speechBubbleSuccess: {
    backgroundColor: '#DCFCE7',
    borderColor: '#86EFAC',
    borderBottomColor: '#16A34A',
  },
  characterMiniWrap: {
    backgroundColor: '#EDE9FE',
    borderRadius: 14,
    padding: 3,
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  speechText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '800',
    color: COLORS.textPrimary,
    lineHeight: 19,
  },
  speechHighlightRed: {
    color: COLORS.vowelRed,
    fontWeight: '900',
  },
  speechHighlightGreen: {
    color: COLORS.forestGreen,
    fontWeight: '900',
  },
  stageBoardCard: {
    backgroundColor: 'rgba(255, 253, 247, 0.94)',
    borderRadius: 28,
    borderWidth: 3.5,
    borderColor: COLORS.white,
    borderBottomWidth: 8,
    borderBottomColor: '#BAE6FD',
    paddingVertical: 12,
    paddingHorizontal: 10,
    width: '100%',
    alignItems: 'center',
    gap: 10,
    shadowColor: COLORS.consonantNavy,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 5,
  },
  stageBoardCardSuccess: {
    borderColor: '#22C55E',
    borderBottomColor: '#15803D',
    backgroundColor: 'rgba(220, 252, 231, 0.96)',
  },
  stageBoardCardError: {
    borderColor: '#EF4444',
    borderBottomColor: '#B91C1C',
    backgroundColor: 'rgba(254, 226, 226, 0.96)',
  },
  listenHelpBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#38BDF8',
    borderWidth: 3,
    borderColor: COLORS.white,
    borderBottomWidth: 6,
    borderBottomColor: '#0284C7',
    borderRadius: 22,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  listenHelpEmoji: {
    fontSize: 24,
  },
  listenHelpLabel: {
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.white,
  },
  bottomMicArea: {
    alignItems: 'center',
    gap: 8,
    paddingTop: 6,
    paddingBottom: Platform.OS === 'ios' ? 20 : 10,
  },
  listeningBox: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 247, 237, 0.96)',
    borderWidth: 3,
    borderColor: '#FB923C',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 24,
  },
  waveformRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    gap: 8,
  },
  waveBar: {
    width: 8,
    borderRadius: 4,
    backgroundColor: '#EA580C',
  },
  micButton: {
    backgroundColor: '#22C55E',
    borderWidth: 4.5,
    borderColor: COLORS.white,
    borderBottomWidth: 10,
    borderBottomColor: '#15803D',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#15803D',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.32,
    shadowRadius: 14,
    elevation: 9,
  },
  micButtonRainbow: {
    backgroundColor: '#EC4899',
    borderBottomColor: '#9D174D',
    shadowColor: '#EC4899',
  },
  micButtonGold: {
    backgroundColor: COLORS.goldYellow,
    borderBottomColor: COLORS.goldAmber,
    shadowColor: COLORS.goldAmber,
  },
  micButtonListeningActive: {
    backgroundColor: '#EA580C',
    borderBottomColor: '#9A3412',
    shadowColor: '#EA580C',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: COLORS.creamSurface,
    borderRadius: 34,
    borderWidth: 4,
    borderColor: COLORS.white,
    borderBottomWidth: 10,
    borderBottomColor: COLORS.goldAmber,
    paddingBottom: 24,
    paddingHorizontal: 24,
    maxWidth: 420,
    width: '100%',
    alignItems: 'center',
    overflow: 'hidden',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 12,
  },
  modalTopBanner: {
    width: '120%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderBottomWidth: 4,
    marginBottom: 16,
  },
  modalBannerEmoji: {
    fontSize: 26,
  },
  modalBannerNumber: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.white,
  },
  confettiLayer: {
    position: 'absolute',
    top: 40,
    left: 0,
    right: 0,
    height: 200,
  },
  confettiEmoji: {
    position: 'absolute',
    fontSize: 24,
  },
  modalAvatarBox: {
    backgroundColor: '#EDE9FE',
    borderRadius: 28,
    borderWidth: 3.5,
    borderColor: COLORS.goldYellow,
    padding: 10,
    marginBottom: 12,
  },
  modalWordPill: {
    backgroundColor: COLORS.pastelSkyLight,
    borderWidth: 2,
    borderColor: '#BAE6FD',
    borderRadius: 18,
    paddingHorizontal: 20,
    paddingVertical: 6,
    marginBottom: 12,
  },
  modalWord: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 1,
  },
  modalStarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  modalRewardBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF3C7',
    borderWidth: 2.5,
    borderColor: COLORS.goldYellow,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 22,
    marginBottom: 22,
  },
  modalRewardCoins: {
    fontSize: 24,
    fontWeight: '900',
    color: '#92400E',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 14,
    width: '100%',
  },
  modalSecondaryBtn: {
    flex: 1,
    backgroundColor: '#E0F2FE',
    borderWidth: 3,
    borderColor: COLORS.white,
    borderBottomWidth: 6,
    borderBottomColor: '#0284C7',
    paddingVertical: 14,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalActionEmoji: {
    fontSize: 26,
  },
  modalPrimaryBtn: {
    flex: 1.5,
    backgroundColor: '#22C55E',
    borderWidth: 3,
    borderColor: COLORS.white,
    borderBottomWidth: 6,
    borderBottomColor: '#15803D',
    paddingVertical: 14,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
