import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  Platform,
  SafeAreaView,
  StatusBar as RNStatusBar,
  StyleSheet,
  View,
} from 'react-native';

import { BottomBar } from './src/components/BottomBar';
import { Header } from './src/components/Header';
import { AchievementsScreen } from './src/screens/AchievementsScreen';
import { CostumeScreen } from './src/screens/CostumeScreen';
import { ParentScreen } from './src/screens/ParentScreen';
import { ReadingStageScreen } from './src/screens/ReadingStageScreen';
import { SagaMapScreen } from './src/screens/SagaMapScreen';
import { ShopScreen } from './src/screens/ShopScreen';
import { useGameStore } from './src/store/useGameStore';
import { COLORS } from './src/theme/colors';

type AppRoute =
  | { name: 'map' }
  | { name: 'reading'; levelId: string }
  | { name: 'shop' }
  | { name: 'costume' }
  | { name: 'parent' }
  | { name: 'achievements' };

export default function App() {
  const [route, setRoute] = useState<AppRoute>({ name: 'map' });
  const setActiveLevel = useGameStore((state) => state.setActiveLevel);

  const goToMap = () => setRoute({ name: 'map' });
  const goToShop = () => setRoute({ name: 'shop' });
  const goToCostume = () => setRoute({ name: 'costume' });
  const goToParent = () => setRoute({ name: 'parent' });
  const goToAchievements = () => setRoute({ name: 'achievements' });
  const goToReading = (levelId: string) => {
    setActiveLevel(levelId);
    setRoute({ name: 'reading', levelId });
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <SafeAreaView style={styles.topSafeArea}>
        <Header onPressHome={route.name !== 'map' ? goToMap : undefined} />
      </SafeAreaView>

      <View style={styles.content}>
        {route.name === 'map' && <SagaMapScreen onSelectLevel={goToReading} />}

        {route.name === 'reading' && (
          <ReadingStageScreen
            levelId={route.levelId}
            onBack={goToMap}
            onSelectLevel={goToReading}
          />
        )}

        {route.name === 'shop' && <ShopScreen onBack={goToMap} />}

        {route.name === 'costume' && <CostumeScreen onGoToShop={goToShop} />}

        {route.name === 'parent' && <ParentScreen />}

        {route.name === 'achievements' && <AchievementsScreen />}
      </View>

      {route.name !== 'reading' && (
        <BottomBar
          activeTab={route.name}
          onPressHome={goToMap}
          onPressShop={goToShop}
          onPressCostume={goToCostume}
          onPressParentReport={goToParent}
          onPressAchievements={goToAchievements}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.creamSurface,
  },
  topSafeArea: {
    backgroundColor: COLORS.creamSurface,
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight ?? 0 : 0,
  },
  content: {
    flex: 1,
    backgroundColor: COLORS.pastelSky,
  },
});
