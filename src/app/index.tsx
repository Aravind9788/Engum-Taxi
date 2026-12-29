import { Redirect } from 'expo-router';
import React from 'react';

import { useTaxiStore } from '@/store/useTaxiStore';

export default function IndexGate() {
  const hasSeenOnboarding = useTaxiStore((s) => s.hasSeenOnboarding);
  const isAuthenticated = useTaxiStore((s) => s.isAuthenticated);

  if (!hasSeenOnboarding) {
    return <Redirect href="/onboarding" />;
  }
  if (!isAuthenticated) {
    return <Redirect href="/login" />;
  }
  return <Redirect href="/(tabs)" />;
}
