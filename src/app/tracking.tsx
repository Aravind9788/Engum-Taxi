import { router } from 'expo-router';
import {
  ArrowLeft,
  Banknote,
  Edit3,
  FastForward,
  MessageCircle,
  Phone,
  RefreshCw,
  Share2,
  ShieldAlert,
  Star,
  X,
} from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EngumTaxiMap } from '@/components/taxi/EngumTaxiMap';
import { PrimaryButton } from '@/components/taxi/PrimaryButton';
import { SosModal } from '@/components/taxi/SosModal';
import { CALL_REQUEST_REASONS, CANCEL_REASONS, DEFAULT_CITY } from '@/data/mockCities';
import { connectTripSocket, isLiveBackendToken } from '@/services/backendApi';
import { findServingCity } from '@/services/geofence';
import { useTaxiStore } from '@/store/useTaxiStore';
import { EngumTheme } from '@/theme/engumTaxi';

const STATUS_COPY: Record<string, { title: string; subtitle: string; cta?: string }> = {
  SEARCHING: { title: 'Finding a nearby cab...', subtitle: 'Matching you with the closest verified driver', cta: 'Simulate Driver Assigned' },
  ASSIGNED: { title: 'Driver assigned!', subtitle: 'Heading toward your pickup bay', cta: 'Simulate Arriving' },
  ARRIVING: { title: 'Driver is almost here', subtitle: 'ETA ~2 min • Look for Engum Taxi', cta: 'Simulate Arrived (OTP)' },
  OTP_VERIFY: { title: 'Driver has arrived', subtitle: 'Share your 4-digit OTP to start', cta: 'Verify OTP & Start Trip' },
  IN_PROGRESS: { title: 'Ride in progress', subtitle: 'Live route active • Safe journey!', cta: 'Simulate Complete Trip' },
  COMPLETED: { title: 'Trip completed', subtitle: 'Opening receipt & rating...' },
};

export default function TrackingScreen() {
  const booking = useTaxiStore((s) => s.activeBooking);
  const advanceBookingStatus = useTaxiStore((s) => s.advanceBookingStatus);
  const updateActiveDriverLocation = useTaxiStore((s) => s.updateActiveDriverLocation);
  const applyServerBooking = useTaxiStore((s) => s.applyServerBooking);
  const switchActivePaymentToCash = useTaxiStore((s) => s.switchActivePaymentToCash);
  const updateActiveDrop = useTaxiStore((s) => s.updateActiveDrop);
  const tryAnotherVehicle = useTaxiStore((s) => s.tryAnotherVehicle);
  const findAnotherDriver = useTaxiStore((s) => s.findAnotherDriver);
  const cancelActiveBooking = useTaxiStore((s) => s.cancelActiveBooking);

  const [sosOpen, setSosOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [callReasonOpen, setCallReasonOpen] = useState(false);
  const [editDropOpen, setEditDropOpen] = useState(false);
  const [, setRouteIndex] = useState(0);

  useEffect(() => {
    if (!booking) return;
    if (booking.status === 'SEARCHING' && !isLiveBackendToken()) {
      const t = setTimeout(() => advanceBookingStatus('ASSIGNED'), 2800);
      return () => clearTimeout(t);
    }
    if (booking.status === 'COMPLETED') {
      router.replace({ pathname: '/rating', params: { bookingId: booking.id } });
    }
  }, [advanceBookingStatus, booking?.id, booking?.status]);

  useEffect(() => {
    if (!booking?.id) return;
    return connectTripSocket(booking.id, (event) => {
      if (event.type === 'booking.updated' || event.type === 'booking.created') {
        applyServerBooking(event.booking);
      } else if (event.type === 'driver.location') {
        updateActiveDriverLocation(event.location);
      }
    });
  }, [applyServerBooking, booking?.id, updateActiveDriverLocation]);

  useEffect(() => {
    if (!booking || booking.status !== 'IN_PROGRESS' || booking.routePoints.length < 2) return;
    const timer = setInterval(() => {
      setRouteIndex((prev) => {
        const next = prev + 1;
        if (next >= booking.routePoints.length) {
          clearInterval(timer);
          return prev;
        }
        updateActiveDriverLocation(booking.routePoints[next]);
        return next;
      });
    }, 650);
    return () => clearInterval(timer);
  }, [booking?.id, booking?.routePoints, booking?.status, updateActiveDriverLocation]);

  const city = useMemo(
    () => (booking ? findServingCity(booking.pickup.location) ?? DEFAULT_CITY : DEFAULT_CITY),
    [booking]
  );

  if (!booking) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>No active ride</Text>
          <PrimaryButton title="Back to Home" onPress={() => router.replace('/(tabs)')} />
        </View>
        {/* Edit Drop Location Modal */}
      <Modal visible={editDropOpen} transparent animationType="slide" onRequestClose={() => setEditDropOpen(false)}>
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Update Drop Location</Text>
              <Pressable onPress={() => setEditDropOpen(false)}><X size={20} color={EngumTheme.colors.textMuted} /></Pressable>
            </View>
            {city.prominentPlaces.map((place) => (
              <Pressable
                key={place.id}
                style={styles.reasonRow}
                onPress={() => {
                  updateActiveDrop(place);
                  setEditDropOpen(false);
                  Alert.alert('Drop Updated', `Destination changed to ${place.name}.`);
                }}>
                <Text style={styles.reasonText}>{place.name}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
    );
  }

  const copy = STATUS_COPY[booking.status] ?? STATUS_COPY.SEARCHING;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.replace('/(tabs)')} style={styles.iconBtn}>
          <ArrowLeft size={20} color={EngumTheme.colors.text} />
        </Pressable>
        <Text style={styles.topTitle}>Booking {booking.id}</Text>
        <Pressable onPress={() => setSosOpen(true)} style={styles.sosPill}>
          <ShieldAlert size={15} color={EngumTheme.colors.danger} />
          <Text style={styles.sosText}>SOS</Text>
        </Pressable>
      </View>

      <EngumTaxiMap
        city={city}
        pickup={booking.pickup}
        drop={booking.drop}
        stops={booking.stops}
        routePoints={booking.routePoints}
        driverLocation={booking.driverLocation}
        height={275}
        label={booking.status.replace('_', ' ')}
      />

      <ScrollView style={styles.sheet} contentContainerStyle={{ gap: 11, paddingBottom: 24 }}>
        <View style={styles.statusHeader}>
          <View style={styles.statusDot} />
          <View style={{ flex: 1 }}>
            <Text style={styles.statusTitle}>{copy.title}</Text>
            <Text style={styles.statusSub}>{copy.subtitle}</Text>
          </View>
          <View style={styles.otpBox}>
            <Text style={styles.otpLabel}>OTP</Text>
            <Text style={styles.otpVal}>{booking.otp}</Text>
          </View>
        </View>

        {booking.driver && (
          <View style={styles.driverCard}>
            <View style={styles.driverAvatar}>
              <Text style={styles.driverInitials}>
                {booking.driver.name.split(' ').map((p) => p[0]).join('').slice(0, 2)}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.driverName}>{booking.driver.name}</Text>
              <Text style={styles.driverCar}>{booking.driver.vehicleModel} • {booking.driver.vehicleColor}</Text>
              <View style={styles.driverMeta}>
                <Star size={12} color={EngumTheme.colors.amber} fill={EngumTheme.colors.amber} />
                <Text style={styles.driverRating}>{booking.driver.rating} • {booking.driver.vehicleNumber}</Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              <Pressable style={styles.actionCircle} onPress={() => router.push({ pathname: '/chat', params: { bookingId: booking.id } })}>
                <MessageCircle size={17} color={EngumTheme.colors.primaryDark} />
              </Pressable>
              <Pressable style={styles.actionCircle} onPress={() => setCallReasonOpen(true)}>
                <Phone size={17} color={EngumTheme.colors.primaryDark} />
              </Pressable>
            </View>
          </View>
        )}

        {/* Quick In-Trip Actions */}
        <View style={styles.quickRow}>
          <Pressable style={styles.quickPill} onPress={() => setEditDropOpen(true)}>
            <Edit3 size={13} color={EngumTheme.colors.primaryDark} />
            <Text style={styles.quickText}>Edit Drop</Text>
          </Pressable>
          <Pressable
            style={styles.quickPill}
            onPress={() => Alert.alert('Share Route', `Share link: https://engumtaxi.demo/track/${booking.id}`)}>
            <Share2 size={13} color={EngumTheme.colors.primaryDark} />
            <Text style={styles.quickText}>Share Trip</Text>
          </Pressable>
          {booking.paymentMethod !== 'cash' && (
            <Pressable
              style={styles.quickPill}
              onPress={() => {
                switchActivePaymentToCash();
                Alert.alert('Payment Updated', 'Switched booking payment to Cash.');
              }}>
              <Banknote size={13} color={EngumTheme.colors.primaryDark} />
              <Text style={styles.quickText}>Switch to Cash</Text>
            </Pressable>
          )}
          {booking.status === 'SEARCHING' && (
            <Pressable style={styles.quickPill} onPress={() => tryAnotherVehicle('sedan', 'Engum Sedan')}>
              <RefreshCw size={13} color={EngumTheme.colors.primaryDark} />
              <Text style={styles.quickText}>Try Sedan</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.routeSummary}>
          <Text style={styles.routeLine} numberOfLines={1}>● {booking.pickup.name}</Text>
          <Text style={[styles.routeLine, { color: EngumTheme.colors.danger }]} numberOfLines={1}>■ {booking.drop.name}</Text>
          <Text style={styles.fareLine}>
            ₹{booking.totalFare} ({booking.paymentMethod.toUpperCase()}) • {booking.profileMode.toUpperCase()} • Saves {booking.co2SavedKg} kg CO₂
          </Text>
        </View>

        {copy.cta && (
          <PrimaryButton
            title={copy.cta}
            icon={<FastForward size={16} color="#FFFFFF" />}
            onPress={() => advanceBookingStatus()}
          />
        )}

        <View style={styles.secondaryRow}>
          {booking.driver && booking.status !== 'IN_PROGRESS' && (
            <Pressable style={styles.secBtn} onPress={findAnotherDriver}>
              <RefreshCw size={14} color={EngumTheme.colors.primaryDark} />
              <Text style={styles.secText}>Find Another</Text>
            </Pressable>
          )}
          <Pressable
            style={[styles.secBtn, { borderColor: '#FECACA', backgroundColor: EngumTheme.colors.dangerSoft }]}
            onPress={() => setCancelOpen(true)}>
            <Text style={[styles.secText, { color: EngumTheme.colors.danger }]}>Cancel Ride</Text>
          </Pressable>
        </View>
      </ScrollView>

      <SosModal visible={sosOpen} onClose={() => setSosOpen(false)} />

      {/* Call Request Reason Modal */}
      <Modal visible={callReasonOpen} transparent animationType="slide" onRequestClose={() => setCallReasonOpen(false)}>
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Call Reason</Text>
              <Pressable onPress={() => setCallReasonOpen(false)}><X size={20} color={EngumTheme.colors.textMuted} /></Pressable>
            </View>
            {CALL_REQUEST_REASONS.map((r) => (
              <Pressable
                key={r}
                style={styles.reasonRow}
                onPress={() => {
                  setCallReasonOpen(false);
                  Alert.alert('Demo Call', `Connecting to ${booking.driver?.name} (${booking.driver?.phone})\nReason: ${r}`);
                }}>
                <Text style={styles.reasonText}>{r}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>

      {/* Cancel Modal */}
      <Modal visible={cancelOpen} transparent animationType="slide" onRequestClose={() => setCancelOpen(false)}>
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Why are you cancelling?</Text>
              <Pressable onPress={() => setCancelOpen(false)}><X size={20} color={EngumTheme.colors.textMuted} /></Pressable>
            </View>
            {CANCEL_REASONS.map((reason) => (
              <Pressable
                key={reason}
                style={styles.reasonRow}
                onPress={() => {
                  setCancelOpen(false);
                  cancelActiveBooking(reason);
                  router.replace('/(tabs)');
                }}>
                <Text style={styles.reasonText}>{reason}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>
      {/* Edit Drop Location Modal */}
      <Modal visible={editDropOpen} transparent animationType="slide" onRequestClose={() => setEditDropOpen(false)}>
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Update Drop Location</Text>
              <Pressable onPress={() => setEditDropOpen(false)}><X size={20} color={EngumTheme.colors.textMuted} /></Pressable>
            </View>
            {city.prominentPlaces.map((place) => (
              <Pressable
                key={place.id}
                style={styles.reasonRow}
                onPress={() => {
                  updateActiveDrop(place);
                  setEditDropOpen(false);
                  Alert.alert('Drop Updated', `Destination changed to ${place.name}.`);
                }}>
                <Text style={styles.reasonText}>{place.name}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: EngumTheme.colors.background },
  emptyBox: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: EngumTheme.colors.text },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 10, backgroundColor: '#FFFFFF' },
  iconBtn: { width: 38, height: 38, borderRadius: 11, backgroundColor: EngumTheme.colors.background, alignItems: 'center', justifyContent: 'center' },
  topTitle: { fontSize: 15, fontWeight: '800', color: EngumTheme.colors.text },
  sosPill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: EngumTheme.colors.dangerSoft, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  sosText: { fontSize: 12, fontWeight: '800', color: EngumTheme.colors.danger },
  sheet: { flex: 1, backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, marginTop: -18, padding: 18, ...EngumTheme.shadow.floating },
  statusHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  statusDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: EngumTheme.colors.primaryLight },
  statusTitle: { fontSize: 17, fontWeight: '800', color: EngumTheme.colors.text },
  statusSub: { fontSize: 12, color: EngumTheme.colors.textMuted, marginTop: 1 },
  otpBox: { backgroundColor: EngumTheme.colors.primaryDeep, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, alignItems: 'center' },
  otpLabel: { fontSize: 9, fontWeight: '700', color: '#A7F3D0', letterSpacing: 0.6 },
  otpVal: { fontSize: 16, fontWeight: '800', color: '#FFFFFF', letterSpacing: 1.5 },
  driverCard: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: EngumTheme.colors.primarySoft, padding: 12, borderRadius: 16, borderWidth: 1, borderColor: EngumTheme.colors.primaryMuted },
  driverAvatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: EngumTheme.colors.primary, alignItems: 'center', justifyContent: 'center' },
  driverInitials: { fontSize: 16, fontWeight: '800', color: '#FFFFFF' },
  driverName: { fontSize: 15, fontWeight: '800', color: EngumTheme.colors.text },
  driverCar: { fontSize: 11, color: EngumTheme.colors.textSecondary, marginTop: 1 },
  driverMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  driverRating: { fontSize: 11, fontWeight: '700', color: EngumTheme.colors.primaryDeep },
  actionCircle: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: EngumTheme.colors.primaryMuted },
  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  quickPill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 11, paddingVertical: 7, borderRadius: 999, backgroundColor: EngumTheme.colors.surfaceAlt },
  quickText: { fontSize: 12, fontWeight: '700', color: EngumTheme.colors.primaryDeep },
  routeSummary: { backgroundColor: EngumTheme.colors.background, borderRadius: 12, padding: 12, gap: 4 },
  routeLine: { fontSize: 13, fontWeight: '700', color: EngumTheme.colors.primaryDark },
  fareLine: { fontSize: 11, color: EngumTheme.colors.textMuted, marginTop: 4 },
  secondaryRow: { flexDirection: 'row', gap: 10 },
  secBtn: { flex: 1, height: 44, borderRadius: 12, borderWidth: 1, borderColor: EngumTheme.colors.primaryMuted, backgroundColor: EngumTheme.colors.primarySoft, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  secText: { fontSize: 13, fontWeight: '700', color: EngumTheme.colors.primaryDeep },
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 10 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: EngumTheme.colors.text },
  reasonRow: { paddingVertical: 13, paddingHorizontal: 14, borderRadius: 12, backgroundColor: EngumTheme.colors.background },
  reasonText: { fontSize: 14, fontWeight: '600', color: EngumTheme.colors.text },
});
