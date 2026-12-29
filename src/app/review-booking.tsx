import { router, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  Award,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Info,
  ShieldCheck,
  UserCheck,
} from 'lucide-react-native';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/taxi/PrimaryButton';
import { VehicleIcon } from '@/components/taxi/VehicleIcon';
import { DEFAULT_CITY, RENTAL_PACKAGES } from '@/data/mockCities';
import { mockTaxiApi } from '@/services/mockApi';
import { useTaxiStore } from '@/store/useTaxiStore';
import { EngumTheme } from '@/theme/engumTaxi';
import { VehicleType } from '@/types/taxi';

const HIGHLIGHTS = [
  'Zero hidden surge charges',
  'Verified driver & 4-digit OTP start',
  '24/7 live tracking & instant SOS',
];

const THINGS_TO_KNOW = [
  'Toll & parking fees (if any) are payable directly.',
  'Free cancellation within 3 minutes of driver assignment.',
  'Outstation trips include driver allowance per day.',
];

export default function ReviewBookingScreen() {
  const params = useLocalSearchParams<{
    vehicleId?: string;
    distanceKm?: string;
    durationMin?: string;
  }>();

  const user = useTaxiStore((s) => s.user);
  const pickup = useTaxiStore((s) => s.pickup);
  const drop = useTaxiStore((s) => s.drop) ?? DEFAULT_CITY.prominentPlaces[2];
  const stops = useTaxiStore((s) => s.stops);
  const serviceCategory = useTaxiStore((s) => s.serviceCategory);
  const profileMode = useTaxiStore((s) => s.profileMode);
  const rentalPackageId = useTaxiStore((s) => s.rentalPackageId);
  const outstationTripType = useTaxiStore((s) => s.outstationTripType);
  const paymentMethod = useTaxiStore((s) => s.paymentMethod);
  const appliedCoupon = useTaxiStore((s) => s.appliedCoupon);
  const rideNote = useTaxiStore((s) => s.rideNote);
  const voiceNoteSec = useTaxiStore((s) => s.voiceNoteSec);
  const corporateRemark = useTaxiStore((s) => s.corporateRemark);
  const bookingFor = useTaxiStore((s) => s.bookingFor);
  const scheduledAt = useTaxiStore((s) => s.scheduledAt);
  const returnAt = useTaxiStore((s) => s.returnAt);
  const startBooking = useTaxiStore((s) => s.startBooking);

  const rentalPkg = RENTAL_PACKAGES.find((p) => p.id === rentalPackageId) ?? RENTAL_PACKAGES[0];
  const fareData = useMemo(
    () => mockTaxiApi.estimateFares(pickup, drop, stops, serviceCategory, rentalPkg, outstationTripType),
    [drop, outstationTripType, pickup, rentalPkg, serviceCategory, stops]
  );

  const option =
    fareData.options.find((o) => o.id === (params.vehicleId as VehicleType)) ?? fareData.options[0];
  const distanceKm = Number(params.distanceKm) || fareData.distanceKm;
  const durationMin = Number(params.durationMin) || fareData.durationMin;

  const discount = appliedCoupon && option
    ? mockTaxiApi.validateCoupon(appliedCoupon.code, option.estimatedFare).discount
    : 0;
  const coinsRedeemed = user.autoUseCoins && option
    ? Math.min(50, user.engumCoins, Math.max(0, option.estimatedFare - discount))
    : 0;
  const finalFare = Math.max(0, (option?.estimatedFare ?? 0) - discount - coinsRedeemed);

  const confirmAndDispatch = () => {
    if (!option) return;
    startBooking({
      option,
      distanceKm,
      durationMin,
      routePoints: fareData.routePoints,
      discount,
      coinsRedeemed,
    });
    router.replace('/tracking');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
          <ArrowLeft size={20} color={EngumTheme.colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Review Booking</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Vehicle & Trip Summary */}
        <View style={styles.card}>
          <View style={styles.row}>
            <VehicleIcon type={option?.id ?? 'mini'} />
            <View style={{ flex: 1 }}>
              <Text style={styles.vehicle}>{option?.name}</Text>
              <Text style={styles.meta}>
                {serviceCategory.toUpperCase()} • {distanceKm} km • ~{durationMin} min
              </Text>
              {serviceCategory === 'rental' && (
                <Text style={styles.accentMeta}>Package: {rentalPkg.label}</Text>
              )}
              {serviceCategory === 'outstation' && (
                <Text style={styles.accentMeta}>
                  {outstationTripType === 'round_trip' ? 'Round Trip' : 'One Way'}
                  {returnAt ? ` • Return ${returnAt}` : ''}
                </Text>
              )}
            </View>
            <Text style={styles.price}>₹{finalFare}</Text>
          </View>

          <View style={styles.routeBox}>
            <Text style={styles.routeLine}>● {pickup.name}</Text>
            {stops.map((st, idx) => (
              <Text key={`${st.id}-${idx}`} style={[styles.routeLine, { color: EngumTheme.colors.amber }]}>
                ◆ Stop {idx + 1}: {st.name}
              </Text>
            ))}
            <Text style={[styles.routeLine, { color: EngumTheme.colors.danger }]}>■ {drop.name}</Text>
          </View>

          <View style={styles.tagRow}>
            {scheduledAt && (
              <View style={styles.tag}><CalendarClock size={12} color={EngumTheme.colors.primaryDark} /><Text style={styles.tagText}>{scheduledAt}</Text></View>
            )}
            <View style={styles.tag}>
              <Briefcase size={12} color={EngumTheme.colors.primaryDark} />
              <Text style={styles.tagText}>{profileMode === 'corporate' ? 'Corporate' : 'Personal'}</Text>
            </View>
            <View style={styles.tag}>
              <UserCheck size={12} color={EngumTheme.colors.primaryDark} />
              <Text style={styles.tagText}>{bookingFor ? bookingFor.name : 'For Myself'}</Text>
            </View>
          </View>

          {corporateRemark ? <Text style={styles.noteLine}>Remark: {corporateRemark}</Text> : null}
          {rideNote ? <Text style={styles.noteLine}>Driver note: {rideNote}</Text> : null}
          {voiceNoteSec > 0 ? <Text style={styles.noteLine}>Voice note attached ({voiceNoteSec}s)</Text> : null}
        </View>

        {/* Fare Breakdown */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Fare Breakdown</Text>
          <View style={styles.fRow}><Text style={styles.fLabel}>Estimated Trip Fare</Text><Text style={styles.fVal}>₹{option?.estimatedFare ?? 0}</Text></View>
          {discount > 0 && (
            <View style={styles.fRow}><Text style={styles.fLabel}>Coupon ({appliedCoupon?.code})</Text><Text style={[styles.fVal, { color: EngumTheme.colors.primary }]}>-₹{discount}</Text></View>
          )}
          {coinsRedeemed > 0 && (
            <View style={styles.fRow}><Text style={styles.fLabel}>Engum Coins</Text><Text style={[styles.fVal, { color: EngumTheme.colors.primary }]}>-₹{coinsRedeemed}</Text></View>
          )}
          <View style={[styles.fRow, styles.divider]}>
            <Text style={styles.totalLabel}>Payable via {paymentMethod.toUpperCase()}</Text>
            <Text style={styles.price}>₹{finalFare}</Text>
          </View>
          <View style={styles.coinStrip}>
            <Award size={14} color={EngumTheme.colors.amber} />
            <Text style={styles.coinText}>Earn ~{Math.max(5, Math.round(finalFare * 0.05))} Engum Coins after trip</Text>
          </View>
        </View>

        {/* Service Highlights */}
        <View style={styles.card}>
          <View style={styles.titleRow}>
            <ShieldCheck size={16} color={EngumTheme.colors.primary} />
            <Text style={styles.sectionTitle}>Service Highlights</Text>
          </View>
          {HIGHLIGHTS.map((item) => (
            <View key={item} style={styles.bulletRow}>
              <CheckCircle2 size={14} color={EngumTheme.colors.primary} />
              <Text style={styles.bulletText}>{item}</Text>
            </View>
          ))}
        </View>

        {/* Things to Know */}
        <View style={styles.card}>
          <View style={styles.titleRow}>
            <Info size={16} color={EngumTheme.colors.amber} />
            <Text style={styles.sectionTitle}>Things to Know</Text>
          </View>
          {THINGS_TO_KNOW.map((item) => (
            <Text key={item} style={styles.bulletText}>• {item}</Text>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          title={`Confirm & Find Driver • ₹${finalFare}`}
          onPress={confirmAndDispatch}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: EngumTheme.colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: EngumTheme.colors.border },
  iconBtn: { width: 38, height: 38, borderRadius: 11, backgroundColor: EngumTheme.colors.background, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: EngumTheme.colors.text },
  content: { padding: 16, gap: 12, paddingBottom: 24 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 15, gap: 10, borderWidth: 1, borderColor: EngumTheme.colors.border },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  vehicle: { fontSize: 16, fontWeight: '800', color: EngumTheme.colors.text },
  meta: { fontSize: 12, color: EngumTheme.colors.textMuted, marginTop: 1 },
  accentMeta: { fontSize: 11, fontWeight: '700', color: EngumTheme.colors.primaryDark, marginTop: 2 },
  price: { fontSize: 19, fontWeight: '800', color: EngumTheme.colors.primaryDeep },
  routeBox: { backgroundColor: EngumTheme.colors.background, borderRadius: 12, padding: 11, gap: 4 },
  routeLine: { fontSize: 13, fontWeight: '700', color: EngumTheme.colors.primaryDark },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: EngumTheme.colors.primarySoft, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  tagText: { fontSize: 11, fontWeight: '700', color: EngumTheme.colors.primaryDeep },
  noteLine: { fontSize: 12, color: EngumTheme.colors.textSecondary },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: EngumTheme.colors.text },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  fRow: { flexDirection: 'row', justifyContent: 'space-between' },
  fLabel: { fontSize: 13, color: EngumTheme.colors.textSecondary },
  fVal: { fontSize: 13, fontWeight: '700', color: EngumTheme.colors.text },
  divider: { borderTopWidth: 1, borderTopColor: EngumTheme.colors.border, paddingTop: 10 },
  totalLabel: { fontSize: 14, fontWeight: '800', color: EngumTheme.colors.text },
  coinStrip: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: EngumTheme.colors.amberSoft, paddingVertical: 7, borderRadius: 10 },
  coinText: { fontSize: 12, fontWeight: '700', color: EngumTheme.colors.text },
  bulletRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bulletText: { fontSize: 13, color: EngumTheme.colors.textSecondary, lineHeight: 19 },
  footer: { padding: 14, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: EngumTheme.colors.border },
});
