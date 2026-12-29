import { router } from 'expo-router';
import { Calendar, Leaf, Star } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { VehicleIcon } from '@/components/taxi/VehicleIcon';
import { useTaxiStore } from '@/store/useTaxiStore';
import { EngumTheme } from '@/theme/engumTaxi';
import { Booking } from '@/types/taxi';

type TripFilter = 'ALL' | 'COMPLETED' | 'CANCELLED';

export default function TripsScreen() {
  const bookings = useTaxiStore((s) => s.bookings);
  const setPickup = useTaxiStore((s) => s.setPickup);
  const setDrop = useTaxiStore((s) => s.setDrop);
  const [filter, setFilter] = useState<TripFilter>('ALL');

  const filtered = useMemo(
    () => (filter === 'ALL' ? bookings : bookings.filter((b) => b.status === filter)),
    [bookings, filter]
  );

  const rebook = (booking: Booking) => {
    setPickup(booking.pickup);
    setDrop(booking.drop);
    router.push('/confirm-ride');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Your Trips</Text>
        <Text style={styles.sub}>{bookings.length} total bookings</Text>
      </View>

      <View style={styles.filters}>
        {(['ALL', 'COMPLETED', 'CANCELLED'] as TripFilter[]).map((f) => {
          const active = filter === f;
          return (
            <Pressable key={f} onPress={() => setFilter(f)} style={[styles.filterPill, active && styles.filterActive]}>
              <Text style={[styles.filterText, active && { color: '#FFFFFF' }]}>
                {f === 'ALL' ? 'All' : f === 'COMPLETED' ? 'Completed' : 'Cancelled'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No trips here yet</Text>
            <Text style={styles.emptySub}>Your completed and cancelled rides will appear here.</Text>
          </View>
        }
        renderItem={({ item }) => {
          const isCancelled = item.status === 'CANCELLED';
          const isCompleted = item.status === 'COMPLETED';
          return (
            <Pressable
              style={styles.card}
              onPress={() => router.push({ pathname: '/booking-details', params: { id: item.id } })}>
              <View style={styles.cardTop}>
                <VehicleIcon type={item.vehicleType} size={20} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.vehicle}>{item.vehicleName}</Text>
                  <View style={styles.metaRow}>
                    <Calendar size={12} color={EngumTheme.colors.textMuted} />
                    <Text style={styles.date}>
                      {new Date(item.createdAt).toLocaleDateString()} • {item.id}
                    </Text>
                  </View>
                </View>
                <View style={styles.fareBox}>
                  <Text style={styles.fare}>₹{item.totalFare}</Text>
                  <View style={[styles.statusBadge, isCancelled ? styles.statusCancel : isCompleted ? styles.statusDone : styles.statusLive]}>
                    <Text style={[styles.statusText, { color: isCancelled ? EngumTheme.colors.danger : EngumTheme.colors.primaryDeep }]}>
                      {item.status}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.routeBox}>
                <Text style={styles.stopText} numberOfLines={1}>● {item.pickup.name}</Text>
                <Text style={[styles.stopText, { color: EngumTheme.colors.danger }]} numberOfLines={1}>■ {item.drop.name}</Text>
              </View>

              <View style={styles.footer}>
                <View style={styles.badges}>
                  {item.co2SavedKg > 0 && (
                    <View style={styles.ecoPill}>
                      <Leaf size={12} color={EngumTheme.colors.primary} />
                      <Text style={styles.ecoText}>{item.co2SavedKg} kg CO₂</Text>
                    </View>
                  )}
                  {item.rating ? (
                    <View style={styles.ratePill}>
                      <Star size={12} color={EngumTheme.colors.amber} fill={EngumTheme.colors.amber} />
                      <Text style={styles.rateText}>{item.rating}.0</Text>
                    </View>
                  ) : null}
                </View>
                <Pressable onPress={() => rebook(item)}>
                  <Text style={styles.rebook}>Book Again</Text>
                </Pressable>
              </View>
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: EngumTheme.colors.background },
  header: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 12 },
  title: { fontSize: 26, fontWeight: '800', color: EngumTheme.colors.text },
  sub: { fontSize: 13, color: EngumTheme.colors.textMuted, marginTop: 2 },
  filters: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, marginBottom: 12 },
  filterPill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: EngumTheme.colors.border },
  filterActive: { backgroundColor: EngumTheme.colors.primaryDeep, borderColor: EngumTheme.colors.primaryDeep },
  filterText: { fontSize: 13, fontWeight: '700', color: EngumTheme.colors.textSecondary },
  list: { paddingHorizontal: 16, gap: 12, paddingBottom: 24 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 14, gap: 10, borderWidth: 1, borderColor: EngumTheme.colors.border, ...EngumTheme.shadow.card },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  vehicle: { fontSize: 15, fontWeight: '800', color: EngumTheme.colors.text },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  date: { fontSize: 11, color: EngumTheme.colors.textMuted },
  fareBox: { alignItems: 'flex-end', gap: 4 },
  fare: { fontSize: 16, fontWeight: '800', color: EngumTheme.colors.text },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  statusDone: { backgroundColor: EngumTheme.colors.primarySoft },
  statusCancel: { backgroundColor: EngumTheme.colors.dangerSoft },
  statusLive: { backgroundColor: EngumTheme.colors.amberSoft },
  statusText: { fontSize: 10, fontWeight: '800' },
  routeBox: { backgroundColor: EngumTheme.colors.background, borderRadius: 12, padding: 10, gap: 4 },
  stopText: { fontSize: 13, fontWeight: '600', color: EngumTheme.colors.primaryDark },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badges: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  ecoPill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: EngumTheme.colors.primarySoft, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  ecoText: { fontSize: 11, fontWeight: '700', color: EngumTheme.colors.primaryDark },
  ratePill: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  rateText: { fontSize: 12, fontWeight: '700', color: EngumTheme.colors.text },
  rebook: { fontSize: 13, fontWeight: '800', color: EngumTheme.colors.primary },
  empty: { paddingVertical: 60, alignItems: 'center', gap: 6 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: EngumTheme.colors.text },
  emptySub: { fontSize: 13, color: EngumTheme.colors.textMuted, textAlign: 'center' },
});
