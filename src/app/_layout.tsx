import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { EngumSplashAnimation } from '@/components/taxi/EngumSplashAnimation';
import { hydrateBackendAuthToken } from '@/services/backendApi';
import { useTaxiStore } from '@/store/useTaxiStore';
import { EngumTheme } from '@/theme/engumTaxi';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
    void hydrateBackendAuthToken().then(() => useTaxiStore.getState().syncFromBackend());
  }, []);

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: EngumTheme.colors.background },
          animation: 'slide_from_right',
        }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
        <Stack.Screen name="login" options={{ animation: 'fade' }} />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="search" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="map-picker" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="confirm-ride" />
        <Stack.Screen name="review-booking" />
        <Stack.Screen name="tracking" />
        <Stack.Screen name="chat" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="rating" options={{ gestureEnabled: false }} />
        <Stack.Screen name="booking-details" />
        <Stack.Screen name="wallet" />
        <Stack.Screen name="club" />
        <Stack.Screen name="help-center" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="about" />
        <Stack.Screen name="voice-agent" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="maintenance" options={{ animation: 'fade' }} />
      </Stack>
      {showSplash && <EngumSplashAnimation onFinish={handleSplashFinish} />}
    </SafeAreaProvider>
  );
}
