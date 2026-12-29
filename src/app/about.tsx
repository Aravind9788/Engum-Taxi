import { router } from 'expo-router';
import { ArrowLeft, Check, Sparkles } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/taxi/PrimaryButton';
import { ICON_THEMES, REMOVAL_REASONS } from '@/data/mockCities';
import { useTaxiStore } from '@/store/useTaxiStore';
import { EngumTheme } from '@/theme/engumTaxi';

export default function AboutScreen() {
  const iconTheme = useTaxiStore((s) => s.user.iconTheme);
  const setIconTheme = useTaxiStore((s) => s.setIconTheme);
  const [selectedReason, setSelectedReason] = useState(REMOVAL_REASONS[0]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
          <ArrowLeft size={20} color={EngumTheme.colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>About Engum Taxi</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <View style={styles.logoWrap}>
            <Image
              source={require('@/assets/images/engum-logo.png')}
              style={styles.logoImg}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.brand}>
            Engum<Text style={{ color: EngumTheme.colors.primaryLight }}>Taxi</Text>
          </Text>
          <Text style={styles.version}>Version 1.0.0 • Build 100</Text>
          <Text style={styles.tagline}>
            Every ride, your way — built with Expo SDK 58 & TypeScript.
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.rowTitle}>
            <Sparkles size={16} color={EngumTheme.colors.primary} />
            <Text style={styles.sectionTitle}>Festival App Icon Themes</Text>
          </View>
          <Text style={styles.sub}>Preview dynamic launcher aliases (applied natively on release builds).</Text>
          <View style={styles.themeGrid}>
            {ICON_THEMES.map((t) => {
              const active = iconTheme === t.id;
              return (
                <Pressable
                  key={t.id}
                  onPress={() => setIconTheme(t.id)}
                  style={[styles.themeItem, active && styles.themeActive]}>
                  <View style={[styles.swatch, { backgroundColor: t.accent }]}>
                    {active && <Check size={14} color="#FFFFFF" />}
                  </View>
                  <Text style={styles.themeLabel}>{t.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Share App Feedback</Text>
          <Text style={styles.sub}>Tell us why you might leave or how we can improve Engum Taxi.</Text>
          {REMOVAL_REASONS.map((r) => (
            <Pressable
              key={r}
              onPress={() => setSelectedReason(r)}
              style={[styles.reasonRow, selectedReason === r && styles.reasonActive]}>
              <Text style={[styles.reasonText, selectedReason === r && { color: EngumTheme.colors.primaryDeep, fontWeight: '700' }]}>
                {r}
              </Text>
            </Pressable>
          ))}
          <PrimaryButton
            title="Submit Feedback"
            onPress={() => Alert.alert('Thank You!', `Feedback recorded: "${selectedReason}".`)}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: EngumTheme.colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: EngumTheme.colors.border },
  iconBtn: { width: 38, height: 38, borderRadius: 11, backgroundColor: EngumTheme.colors.background, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '800', color: EngumTheme.colors.text },
  content: { padding: 16, gap: 14, paddingBottom: 32 },
  hero: { backgroundColor: EngumTheme.colors.primaryDeep, borderRadius: 22, padding: 22, alignItems: 'center', gap: 6 },
  logoWrap: { width: 108, height: 108, borderRadius: 26, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', padding: 6 },
  logoImg: { width: 96, height: 96 },
  brand: { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
  version: { fontSize: 12, color: '#A7F3D0', fontWeight: '600' },
  tagline: { fontSize: 13, color: '#D1FAE5', textAlign: 'center', marginTop: 4 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 16, gap: 10, borderWidth: 1, borderColor: EngumTheme.colors.border },
  rowTitle: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: EngumTheme.colors.text },
  sub: { fontSize: 12, color: EngumTheme.colors.textMuted },
  themeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  themeItem: { width: '48%', flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: 12, borderWidth: 1, borderColor: EngumTheme.colors.border },
  themeActive: { backgroundColor: EngumTheme.colors.primarySoft, borderColor: EngumTheme.colors.primary },
  swatch: { width: 28, height: 28, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  themeLabel: { flex: 1, fontSize: 12, fontWeight: '700', color: EngumTheme.colors.text },
  reasonRow: { padding: 11, borderRadius: 11, backgroundColor: EngumTheme.colors.background, borderWidth: 1, borderColor: 'transparent' },
  reasonActive: { backgroundColor: EngumTheme.colors.primarySoft, borderColor: EngumTheme.colors.primary },
  reasonText: { fontSize: 13, color: EngumTheme.colors.textSecondary },
});
