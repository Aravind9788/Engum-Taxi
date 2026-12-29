import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';

import { EngumTheme } from '@/theme/engumTaxi';

interface EngumSplashAnimationProps {
  onFinish: () => void;
}

/**
 * Branded startup animation using the official EngumTaxi logo.
 * Runs cleanly on Android, iOS, and Web using React Native's Animated API.
 */
export function EngumSplashAnimation({ onFinish }: EngumSplashAnimationProps) {
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.74)).current;
  const pulseScale = useRef(new Animated.Value(0.85)).current;
  const pulseOpacity = useRef(new Animated.Value(0.45)).current;
  const roadProgress = useRef(new Animated.Value(0)).current;
  const overlayOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const sequence = Animated.sequence([
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 6,
          tension: 65,
          useNativeDriver: true,
        }),
        Animated.timing(pulseScale, {
          toValue: 1.32,
          duration: 950,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulseOpacity, {
          toValue: 0,
          duration: 950,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(roadProgress, {
        toValue: 1,
        duration: 850,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.delay(220),
      Animated.timing(overlayOpacity, {
        toValue: 0,
        duration: 380,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);

    sequence.start(({ finished }) => {
      if (finished) onFinish();
    });

    return () => sequence.stop();
  }, [logoOpacity, logoScale, onFinish, overlayOpacity, pulseOpacity, pulseScale, roadProgress]);

  const barWidth = roadProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
      <View style={styles.center}>
        <Animated.View
          style={[
            styles.halo,
            { transform: [{ scale: pulseScale }], opacity: pulseOpacity },
          ]}
        />
        <Animated.View
          style={{
            opacity: logoOpacity,
            transform: [{ scale: logoScale }],
          }}>
          <Image
            source={require('@/assets/images/engum-logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>

        <View style={styles.roadTrack}>
          <Animated.View style={[styles.roadFill, { width: barWidth }]} />
          <View style={styles.goldAccent} />
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: EngumTheme.colors.primaryMuted,
  },
  logo: {
    width: 250,
    height: 250,
  },
  roadTrack: {
    marginTop: 12,
    width: 170,
    height: 5,
    borderRadius: 3,
    backgroundColor: EngumTheme.colors.surfaceAlt,
    overflow: 'hidden',
    position: 'relative',
  },
  roadFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: EngumTheme.colors.primary,
  },
  goldAccent: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: 18,
    height: '100%',
    backgroundColor: EngumTheme.colors.amber,
    opacity: 0.9,
  },
});
