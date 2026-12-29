import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Leaf, MapPin, ShieldCheck } from 'lucide-react-native';
import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/taxi/PrimaryButton';
import { useTaxiStore } from '@/store/useTaxiStore';
import { EngumTheme } from '@/theme/engumTaxi';

const SLIDES = [
  {
    key: 'eco',
    badge: 'Everywhere You Go',
    title: 'Clean, reliable rides across every city',
    subtitle: 'Book Local, Auto, Bike, Rental, Outstation, Pink, or Traveller with transparent fares.',
    icon: Leaf,
  },
  {
    key: 'pin',
    badge: 'Smart Pickup Hubs',
    title: 'Pinpoint pickups at airports & stations',
    subtitle: 'Automatic hub snapping guides you to the exact pickup bay, with multi-stop routing.',
    icon: MapPin,
  },
  {
    key: 'safe',
    badge: 'Safety Always On',
    title: 'Live tracking, OTP start, chat & instant SOS',
    subtitle: 'Start rides with a 4-digit OTP, message drivers with voice notes, and share routes live.',
    icon: ShieldCheck,
  },
];

export default function OnboardingScreen() {
  const [step, setStep] = useState(0);
  const completeOnboarding = useTaxiStore((s) => s.completeOnboarding);

  const slide = SLIDES[step];
  const Icon = slide.icon;

  const finishOnboarding = () => {
    completeOnboarding();
    router.replace('/login');
  };

  return (
    <LinearGradient
      colors={[EngumTheme.colors.primaryDeep, '#0F3D24', EngumTheme.colors.primaryDark]}
      style={styles.flex}>
      <SafeAreaView style={styles.container}>
        <View style={styles.topRow}>
          <View style={styles.brand}>
            <View style={styles.brandIcon}>
              <Image
                source={require('@/assets/images/engum-logo.png')}
                style={styles.brandLogoImg}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.brandText}>EngumTaxi</Text>
          </View>
          <Pressable onPress={finishOnboarding} hitSlop={10}>
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        </View>

        <View style={styles.hero}>
          <View style={styles.iconRing}>
            <View style={styles.iconCircle}>
              <Icon size={64} color="#FFFFFF" strokeWidth={1.8} />
            </View>
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{slide.badge}</Text>
          </View>
          <Text style={styles.title}>{slide.title}</Text>
          <Text style={styles.subtitle}>{slide.subtitle}</Text>
        </View>

        <View style={styles.footer}>
          <View style={styles.dots}>
            {SLIDES.map((s, idx) => (
              <View key={s.key} style={[styles.dot, idx === step && styles.dotActive]} />
            ))}
          </View>
          <PrimaryButton
            title={step === SLIDES.length - 1 ? 'Get Started' : 'Continue'}
            onPress={() => (step < SLIDES.length - 1 ? setStep(step + 1) : finishOnboarding())}
            style={styles.cta}
          />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, paddingHorizontal: 24, paddingVertical: 16, justifyContent: 'space-between' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandIcon: { width: 38, height: 38, borderRadius: 11, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  brandLogoImg: { width: 34, height: 34 },
  brandText: { fontSize: 20, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.3 },
  skipText: { fontSize: 15, fontWeight: '600', color: '#A7F3D0' },
  hero: { alignItems: 'center', paddingHorizontal: 8, gap: 16 },
  iconRing: { width: 176, height: 176, borderRadius: 88, backgroundColor: 'rgba(167,243,208,0.14)', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  iconCircle: { width: 128, height: 128, borderRadius: 64, backgroundColor: 'rgba(16,185,129,0.45)', borderWidth: 2, borderColor: '#6EE7B7', alignItems: 'center', justifyContent: 'center' },
  badge: { backgroundColor: 'rgba(167,243,208,0.18)', borderWidth: 1, borderColor: 'rgba(110,231,183,0.4)', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999 },
  badgeText: { color: EngumTheme.colors.amber, fontSize: 12, fontWeight: '800', letterSpacing: 0.4 },
  title: { fontSize: 30, lineHeight: 36, fontWeight: '800', color: '#FFFFFF', textAlign: 'center' },
  subtitle: { fontSize: 15, lineHeight: 22, color: '#D1FAE5', textAlign: 'center' },
  footer: { gap: 20, paddingBottom: 8 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.3)' },
  dotActive: { width: 28, backgroundColor: EngumTheme.colors.amber },
  cta: { backgroundColor: EngumTheme.colors.primary },
});
