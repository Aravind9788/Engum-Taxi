import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Award, HelpCircle, Leaf, Mail, Star } from 'lucide-react-native';
import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/taxi/PrimaryButton';
import { VehicleIcon } from '@/components/taxi/VehicleIcon';
import { useTaxiStore } from '@/store/useTaxiStore';
import { EngumTheme } from '@/theme/engumTaxi';

export default function BookingDetailsScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const bookings = useTaxiStore((s) => s.bookings);
  const user = useTaxiStore((s) => s.user);
  const booking = bookings.find((b) => b.id === id) ?? bookings[0];

  if (!booking) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.empty}><Text>Booking not found</Text></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
          <ArrowLeft size={20} color={EngumTheme.colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Trip {booking.id}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <View style={styles.topRow}>
            <VehicleIcon type={booking.vehicleType} />
            <View style={{ flex: 1 }}>
              <Text style={styles.vehicle}>{booking.vehicleName}</Text>
              <Text style={styles.meta}>
                {new Date(booking.createdAt).toLocaleString()} • {booking.status}
              </Text>
            </View>
            <Text style={styles.total}>₹{booking.totalFare}</Text>
          </View>

          <View style={styles.routeBox}>
            <Text style={styles.routeLine}>● {booking.pickup.name}</Text>
            {booking.stops.map((st, idx) => (
              <Text key={`${st.id}-${idx}`} style={[styles.routeLine, { color: EngumTheme.colors.amber }]}>
                ◆ Stop {idx + 1}: {st.name}
              </Text>
            ))}
            <Text style={[styles.routeLine, { color: EngumTheme.colors.danger }]}>■ {booking.drop.name}</Text>
          </View>

          {booking.driver && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Driver</Text>
              <Text style={styles.value}>
                {booking.driver.name} ({booking.driver.vehicleNumber})
              </Text>
            </View>
          )}
          <View style={styles.infoRow}>
            <Text style={styles.label}>Distance / Duration</Text>
            <Text style={styles.value}>{booking.distanceKm} km • {booking.durationMin} min</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Profile / Payment</Text>
            <Text style={styles.value}>{booking.profileMode.toUpperCase()} • {booking.paymentMethod.toUpperCase()}</Text>
          </View>
          {booking.cancelReason && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Cancel Reason</Text>
              <Text style={[styles.value, { color: EngumTheme.colors.danger }]}>{booking.cancelReason}</Text>
            </View>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Fare Breakdown</Text>
          <View style={styles.infoRow}><Text style={styles.label}>Base + Distance Fare</Text><Text style={styles.value}>₹{booking.fareSubtotal}</Text></View>
          {booking.discountAmount > 0 && (
            <View style={styles.infoRow}><Text style={styles.label}>Coupon ({booking.couponCode})</Text><Text style={[styles.value, { color: EngumTheme.colors.primary }]}>-₹{booking.discountAmount}</Text></View>
          )}
          {booking.coinsRedeemed > 0 && (
            <View style={styles.infoRow}><Text style={styles.label}>Engum Coins Redeemed</Text><Text style={[styles.value, { color: EngumTheme.colors.primary }]}>-₹{booking.coinsRedeemed}</Text></View>
          )}
          <View style={[styles.infoRow, styles.divider]}>
            <Text style={styles.totalLabel}>Total Paid</Text>
            <Text style={styles.total}>₹{booking.totalFare}</Text>
          </View>

          <View style={styles.badges}>
            <View style={styles.pill}><Leaf size={13} color={EngumTheme.colors.primary} /><Text style={styles.pillText}>{booking.co2SavedKg} kg CO₂ saved</Text></View>
            {booking.coinsEarned ? (
              <View style={styles.pill}><Award size={13} color={EngumTheme.colors.amber} /><Text style={styles.pillText}>+{booking.coinsEarned} Coins</Text></View>
            ) : null}
            {booking.rating ? (
              <View style={styles.pill}><Star size={13} color={EngumTheme.colors.amber} fill={EngumTheme.colors.amber} /><Text style={styles.pillText}>{booking.rating}.0 Rated</Text></View>
            ) : null}
          </View>
        </View>

        <PrimaryButton
          title="Send Invoice to Email"
          icon={<Mail size={16} color="#FFFFFF" />}
          onPress={() => Alert.alert('Invoice Sent', `Demo GST invoice for ${booking.id} sent to ${user.email}.`)}
        />
        <PrimaryButton
          title="Need Help With This Ride?"
          variant="secondary"
          icon={<HelpCircle size={16} color={EngumTheme.colors.primaryDeep} />}
          onPress={() => router.push('/help-center')}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: EngumTheme.colors.background },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: EngumTheme.colors.border },
  iconBtn: { width: 38, height: 38, borderRadius: 11, backgroundColor: EngumTheme.colors.background, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '800', color: EngumTheme.colors.text },
  content: { padding: 16, gap: 13, paddingBottom: 32 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 16, gap: 10, borderWidth: 1, borderColor: EngumTheme.colors.border },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  vehicle: { fontSize: 16, fontWeight: '800', color: EngumTheme.colors.text },
  meta: { fontSize: 11, color: EngumTheme.colors.textMuted, marginTop: 2 },
  total: { fontSize: 19, fontWeight: '800', color: EngumTheme.colors.primaryDeep },
  routeBox: { backgroundColor: EngumTheme.colors.background, borderRadius: 12, padding: 12, gap: 5 },
  routeLine: { fontSize: 13, fontWeight: '700', color: EngumTheme.colors.primaryDark },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: EngumTheme.colors.text },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontSize: 13, color: EngumTheme.colors.textSecondary },
  value: { fontSize: 13, fontWeight: '700', color: EngumTheme.colors.text },
  divider: { borderTopWidth: 1, borderTopColor: EngumTheme.colors.border, paddingTop: 10 },
  totalLabel: { fontSize: 15, fontWeight: '800', color: EngumTheme.colors.text },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: EngumTheme.colors.primarySoft, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  pillText: { fontSize: 11, fontWeight: '700', color: EngumTheme.colors.primaryDeep },
});
