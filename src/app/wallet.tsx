import { router } from 'expo-router';
import { ArrowDownLeft, ArrowLeft, ArrowUpRight, Plus, Wallet } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { backendApi, isLiveBackendToken } from '@/services/backendApi';
import { useTaxiStore } from '@/store/useTaxiStore';
import { EngumTheme } from '@/theme/engumTaxi';

type TxFilter = 'all' | 'ride' | 'topup' | 'cashback';

export default function WalletScreen() {
  const user = useTaxiStore((s) => s.user);
  const transactions = useTaxiStore((s) => s.walletTransactions);
  const addWalletMoney = useTaxiStore((s) => s.addWalletMoney);
  const syncFromBackend = useTaxiStore((s) => s.syncFromBackend);
  const [filter, setFilter] = useState<TxFilter>('all');
  const [gatewayLabel, setGatewayLabel] = useState<string>('LOCAL');

  useEffect(() => {
    void syncFromBackend();
    void backendApi.getPaymentConfig().then((cfg) => {
      if (cfg) setGatewayLabel(cfg.provider.toUpperCase());
    });
  }, [syncFromBackend]);

  const handleTopUp = async (amt: number) => {
    if (isLiveBackendToken()) {
      const order = await backendApi.createPaymentOrder(amt, 'wallet_topup');
      if (order) {
        const verified = await backendApi.verifyPaymentOrder(order.id);
        if (verified?.verified) {
          await syncFromBackend();
          Alert.alert('Payment Verified', `Added ₹${amt} via ${order.provider.toUpperCase()}.`);
          return;
        }
      }
    }
    addWalletMoney(amt);
  };

  const filtered = useMemo(
    () => (filter === 'all' ? transactions : transactions.filter((t) => t.type === filter)),
    [filter, transactions]
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
          <ArrowLeft size={20} color={EngumTheme.colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Engum Wallet</Text>
      </View>

      <View style={styles.hero}>
        <Wallet size={24} color="#A7F3D0" />
        <Text style={styles.balanceLabel}>Available Balance • {gatewayLabel}</Text>
        <Text style={styles.balanceValue}>₹{user.walletBalance}</Text>
        <View style={styles.topupRow}>
          {[200, 500, 1000].map((amt) => (
            <Pressable key={amt} style={styles.topupBtn} onPress={() => void handleTopUp(amt)}>
              <Plus size={13} color={EngumTheme.colors.primaryDeep} />
              <Text style={styles.topupText}>₹{amt}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.filters}>
        {(['all', 'ride', 'topup', 'cashback'] as TxFilter[]).map((f) => {
          const active = filter === f;
          return (
            <Pressable key={f} onPress={() => setFilter(f)} style={[styles.chip, active && styles.chipActive]}>
              <Text style={[styles.chipText, active && { color: '#FFFFFF' }]}>
                {f[0].toUpperCase() + f.slice(1)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const credit = item.amount >= 0;
          return (
            <View style={styles.txRow}>
              <View style={[styles.txIcon, { backgroundColor: credit ? EngumTheme.colors.primarySoft : EngumTheme.colors.dangerSoft }]}>
                {credit ? <ArrowDownLeft size={17} color={EngumTheme.colors.primary} /> : <ArrowUpRight size={17} color={EngumTheme.colors.danger} />}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.txTitle}>{item.title}</Text>
                <Text style={styles.txDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
              </View>
              <Text style={[styles.txAmt, { color: credit ? EngumTheme.colors.primary : EngumTheme.colors.text }]}>
                {credit ? '+' : ''}₹{Math.abs(item.amount)}
              </Text>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: EngumTheme.colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: EngumTheme.colors.border },
  iconBtn: { width: 38, height: 38, borderRadius: 11, backgroundColor: EngumTheme.colors.background, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '800', color: EngumTheme.colors.text },
  hero: { margin: 16, borderRadius: 22, padding: 20, backgroundColor: EngumTheme.colors.primaryDeep, alignItems: 'center', gap: 6 },
  balanceLabel: { fontSize: 12, color: '#A7F3D0', fontWeight: '600' },
  balanceValue: { fontSize: 36, fontWeight: '800', color: '#FFFFFF' },
  topupRow: { flexDirection: 'row', gap: 10, marginTop: 10 },
  topupBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#A7F3D0', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  topupText: { fontSize: 13, fontWeight: '800', color: EngumTheme.colors.primaryDeep },
  filters: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, marginBottom: 10 },
  chip: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: 999, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: EngumTheme.colors.border },
  chipActive: { backgroundColor: EngumTheme.colors.primaryDeep, borderColor: EngumTheme.colors.primaryDeep },
  chipText: { fontSize: 12, fontWeight: '700', color: EngumTheme.colors.textSecondary },
  list: { paddingHorizontal: 16, gap: 10, paddingBottom: 24 },
  txRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#FFFFFF', borderRadius: 15, padding: 12, borderWidth: 1, borderColor: EngumTheme.colors.border },
  txIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  txTitle: { fontSize: 14, fontWeight: '700', color: EngumTheme.colors.text },
  txDate: { fontSize: 11, color: EngumTheme.colors.textMuted, marginTop: 2 },
  txAmt: { fontSize: 15, fontWeight: '800' },
});
