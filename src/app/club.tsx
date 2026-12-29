import { router } from 'expo-router';
import { ArrowLeft, Award, Sparkles } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { FlatList, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTaxiStore } from '@/store/useTaxiStore';
import { EngumTheme } from '@/theme/engumTaxi';

export default function EngumClubScreen() {
  const user = useTaxiStore((s) => s.user);
  const coinHistory = useTaxiStore((s) => s.coinHistory);
  const setAutoUseCoins = useTaxiStore((s) => s.setAutoUseCoins);
  const syncFromBackend = useTaxiStore((s) => s.syncFromBackend);

  useEffect(() => {
    void syncFromBackend();
  }, [syncFromBackend]);

  const tier = user.engumCoins >= 500 ? 'Platinum' : user.engumCoins >= 250 ? 'Gold' : 'Silver';
  const nextGoal = tier === 'Silver' ? 250 : tier === 'Gold' ? 500 : 1000;
  const progress = Math.min(100, Math.round((user.engumCoins / nextGoal) * 100));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
          <ArrowLeft size={20} color={EngumTheme.colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Engum Club</Text>
      </View>

      <View style={styles.hero}>
        <View style={styles.tierRow}>
          <Award size={20} color={EngumTheme.colors.amber} />
          <Text style={styles.tierText}>{tier} Member</Text>
        </View>
        <Text style={styles.coins}>{user.engumCoins} Coins</Text>
        <Text style={styles.sub}>1 Coin = ₹1 discount on rides</Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
        <Text style={styles.goalText}>{user.engumCoins} / {nextGoal} coins to next tier</Text>
      </View>

      <View style={styles.toggleCard}>
        <Sparkles size={18} color={EngumTheme.colors.primary} />
        <View style={{ flex: 1 }}>
          <Text style={styles.toggleTitle}>Auto-redeem coins on rides</Text>
          <Text style={styles.toggleSub}>Save up to ₹50 automatically when booking</Text>
        </View>
        <Switch
          value={user.autoUseCoins}
          onValueChange={setAutoUseCoins}
          trackColor={{ true: EngumTheme.colors.primary, false: EngumTheme.colors.borderStrong }}
        />
      </View>

      <Text style={styles.sectionTitle}>Coin History</Text>
      <FlatList
        data={coinHistory}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{item.title}</Text>
              <Text style={styles.rowDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
            </View>
            <Text style={[styles.rowVal, { color: item.type === 'earned' ? EngumTheme.colors.primary : EngumTheme.colors.danger }]}>
              {item.coins > 0 ? '+' : ''}{item.coins}
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: EngumTheme.colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: EngumTheme.colors.border },
  iconBtn: { width: 38, height: 38, borderRadius: 11, backgroundColor: EngumTheme.colors.background, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '800', color: EngumTheme.colors.text },
  hero: { margin: 16, borderRadius: 22, padding: 20, backgroundColor: EngumTheme.colors.primaryDeep, gap: 6 },
  tierRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tierText: { color: '#FDE68A', fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.6 },
  coins: { fontSize: 34, fontWeight: '800', color: '#FFFFFF' },
  sub: { fontSize: 12, color: '#A7F3D0' },
  progressTrack: { height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.2)', marginTop: 8, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#34D399', borderRadius: 4 },
  goalText: { fontSize: 11, color: '#D1FAE5', marginTop: 2 },
  toggleCard: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: 16, backgroundColor: '#FFFFFF', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: EngumTheme.colors.border },
  toggleTitle: { fontSize: 14, fontWeight: '800', color: EngumTheme.colors.text },
  toggleSub: { fontSize: 11, color: EngumTheme.colors.textMuted, marginTop: 1 },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: EngumTheme.colors.text, marginHorizontal: 16, marginTop: 14, marginBottom: 8 },
  list: { paddingHorizontal: 16, gap: 8, paddingBottom: 24 },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 14, padding: 13, borderWidth: 1, borderColor: EngumTheme.colors.border },
  rowTitle: { fontSize: 14, fontWeight: '700', color: EngumTheme.colors.text },
  rowDate: { fontSize: 11, color: EngumTheme.colors.textMuted, marginTop: 2 },
  rowVal: { fontSize: 16, fontWeight: '800' },
});
