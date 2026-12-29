import { router } from 'expo-router';
import {
  ArrowLeft,
  Award,
  Briefcase,
  CalendarClock,
  Clock,
  CreditCard,
  MessageSquare,
  Mic,
  Tag,
  UserPlus,
  Users,
  X,
} from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DateTimePickerModal } from '@/components/taxi/DateTimePickerModal';
import { EngumTaxiMap } from '@/components/taxi/EngumTaxiMap';
import { PrimaryButton } from '@/components/taxi/PrimaryButton';
import { VehicleIcon } from '@/components/taxi/VehicleIcon';
import { DEFAULT_CITY, PAYMENT_METHODS, RENTAL_PACKAGES } from '@/data/mockCities';
import { findServingCity } from '@/services/geofence';
import { computeDrivingRoute, DrivingRouteResult } from '@/services/googleMaps';
import { DEMO_COUPONS, mockTaxiApi } from '@/services/mockApi';
import { useTaxiStore } from '@/store/useTaxiStore';
import { EngumTheme } from '@/theme/engumTaxi';
import { VehicleType } from '@/types/taxi';

const SCHEDULE_SLOTS = ['Ride Now', 'In 30 min', 'In 1 hour', 'Tomorrow 8:00 AM'];

export default function ConfirmRideScreen() {
  const user = useTaxiStore((s) => s.user);
  const pickup = useTaxiStore((s) => s.pickup);
  const drop = useTaxiStore((s) => s.drop) ?? DEFAULT_CITY.prominentPlaces[2];
  const stops = useTaxiStore((s) => s.stops);
  const serviceCategory = useTaxiStore((s) => s.serviceCategory);
  const profileMode = useTaxiStore((s) => s.profileMode);
  const setProfileMode = useTaxiStore((s) => s.setProfileMode);
  const rentalPackageId = useTaxiStore((s) => s.rentalPackageId);
  const setRentalPackageId = useTaxiStore((s) => s.setRentalPackageId);
  const outstationTripType = useTaxiStore((s) => s.outstationTripType);
  const setOutstationTripType = useTaxiStore((s) => s.setOutstationTripType);
  const paymentMethod = useTaxiStore((s) => s.paymentMethod);
  const setPaymentMethod = useTaxiStore((s) => s.setPaymentMethod);
  const appliedCoupon = useTaxiStore((s) => s.appliedCoupon);
  const setAppliedCoupon = useTaxiStore((s) => s.setAppliedCoupon);
  const rideNote = useTaxiStore((s) => s.rideNote);
  const setRideNote = useTaxiStore((s) => s.setRideNote);
  const voiceNoteSec = useTaxiStore((s) => s.voiceNoteSec);
  const setVoiceNoteSec = useTaxiStore((s) => s.setVoiceNoteSec);
  const corporateRemark = useTaxiStore((s) => s.corporateRemark);
  const setCorporateRemark = useTaxiStore((s) => s.setCorporateRemark);
  const bookingFor = useTaxiStore((s) => s.bookingFor);
  const setBookingFor = useTaxiStore((s) => s.setBookingFor);
  const scheduledAt = useTaxiStore((s) => s.scheduledAt);
  const setScheduledAt = useTaxiStore((s) => s.setScheduledAt);
  const returnAt = useTaxiStore((s) => s.returnAt);
  const setReturnAt = useTaxiStore((s) => s.setReturnAt);
  const setAutoUseCoins = useTaxiStore((s) => s.setAutoUseCoins);
  const submitOutstationEnquiry = useTaxiStore((s) => s.submitOutstationEnquiry);

  const city = useMemo(() => findServingCity(pickup.location) ?? DEFAULT_CITY, [pickup.location]);
  const activeRentalPkg = useMemo(
    () => RENTAL_PACKAGES.find((p) => p.id === rentalPackageId) ?? RENTAL_PACKAGES[0],
    [rentalPackageId]
  );

  const fareData = useMemo(
    () => mockTaxiApi.estimateFares(pickup, drop, stops, serviceCategory, activeRentalPkg, outstationTripType),
    [activeRentalPkg, drop, outstationTripType, pickup, serviceCategory, stops]
  );

  const [liveRoute, setLiveRoute] = useState<DrivingRouteResult | null>(null);

  useEffect(() => {
    let active = true;
    setLiveRoute(null);
    computeDrivingRoute(
      pickup.location,
      drop.location,
      stops.map((s) => s.location)
    ).then((res) => {
      if (active && res) setLiveRoute(res);
    });
    return () => {
      active = false;
    };
  }, [drop.location, pickup.location, stops]);

  const routeDistanceKm = liveRoute?.distanceKm ?? fareData.distanceKm;
  const routeDurationMin = liveRoute?.durationMin ?? fareData.durationMin;
  const routePoints = liveRoute?.routePoints ?? fareData.routePoints;

  const [selectedId, setSelectedId] = useState<VehicleType>(fareData.options[0]?.id ?? 'mini');
  const [scheduleSlot, setScheduleSlot] = useState(scheduledAt ?? SCHEDULE_SLOTS[0]);
  const [datePickerTarget, setDatePickerTarget] = useState<'pickup' | 'return' | null>(null);
  const [enquiryModal, setEnquiryModal] = useState(false);
  const [enquiryPax, setEnquiryPax] = useState('4');
  const [enquiryNotes, setEnquiryNotes] = useState('');
  const [couponModal, setCouponModal] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [noteModal, setNoteModal] = useState(false);
  const [riderModal, setRiderModal] = useState(false);
  const [otherName, setOtherName] = useState(bookingFor?.name ?? '');
  const [otherPhone, setOtherPhone] = useState(bookingFor?.phone ?? '');

  const selectedOption = fareData.options.find((o) => o.id === selectedId) ?? fareData.options[0];

  const discount = useMemo(() => {
    if (!appliedCoupon || !selectedOption) return 0;
    return mockTaxiApi.validateCoupon(appliedCoupon.code, selectedOption.estimatedFare).discount;
  }, [appliedCoupon, selectedOption]);

  const coinsRedeemed = useMemo(() => {
    if (!user.autoUseCoins || !selectedOption) return 0;
    return Math.min(50, user.engumCoins, Math.max(0, selectedOption.estimatedFare - discount));
  }, [discount, selectedOption, user.autoUseCoins, user.engumCoins]);

  const finalFare = Math.max(0, (selectedOption?.estimatedFare ?? 0) - discount - coinsRedeemed);

  const applyCoupon = (code: string) => {
    setCouponError('');
    if (!selectedOption) return;
    const res = mockTaxiApi.validateCoupon(code, selectedOption.estimatedFare);
    if (res.error) return setCouponError(res.error);
    if (res.coupon) {
      setAppliedCoupon(res.coupon);
      setCouponModal(false);
      setCouponInput('');
    }
  };

  const openReview = () => {
    if (!selectedOption) return;
    setScheduledAt(scheduleSlot === 'Ride Now' ? null : scheduleSlot);
    router.push({
      pathname: '/review-booking',
      params: {
        vehicleId: selectedOption.id,
        distanceKm: String(routeDistanceKm),
        durationMin: String(routeDurationMin),
      },
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
          <ArrowLeft size={20} color={EngumTheme.colors.text} />
        </Pressable>
        <View style={{ flex: 1, marginHorizontal: 10 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>{pickup.name} → {drop.name}</Text>
          <Text style={styles.headerSub}>
            {routeDistanceKm} km • ~{routeDurationMin} min • {serviceCategory.toUpperCase()}
            {liveRoute ? ' • Live' : ''}
          </Text>
        </View>
      </View>

      <EngumTaxiMap
        city={city}
        pickup={pickup}
        drop={drop}
        stops={stops}
        routePoints={routePoints}
        height={175}
        label={`${routeDistanceKm} km • ${routeDurationMin} min${liveRoute ? ' • Google Route' : ''}`}
      />

      <ScrollView style={styles.flex} contentContainerStyle={styles.sheet}>
        {/* Personal / Business Mode Switch */}
        <View style={styles.modeRow}>
          {(['personal', 'corporate'] as const).map((m) => {
            const active = profileMode === m;
            return (
              <Pressable key={m} onPress={() => setProfileMode(m)} style={[styles.modeBtn, active && styles.modeBtnActive]}>
                {m === 'corporate' && <Briefcase size={13} color={active ? '#FFFFFF' : EngumTheme.colors.primaryDark} />}
                <Text style={[styles.modeText, active && { color: '#FFFFFF' }]}>
                  {m === 'personal' ? 'Personal' : 'Corporate'}
                </Text>
              </Pressable>
            );
          })}
          <Pressable style={styles.modeBtn} onPress={() => setRiderModal(true)}>
            <UserPlus size={13} color={EngumTheme.colors.primaryDark} />
            <Text style={styles.modeText} numberOfLines={1}>
              {bookingFor ? bookingFor.name : 'For Myself'}
            </Text>
          </Pressable>
        </View>

        {profileMode === 'corporate' && (
          <TextInput
            style={styles.corpInput}
            value={corporateRemark}
            onChangeText={setCorporateRemark}
            placeholder="Corporate trip remark / cost center (e.g. Client Visit)"
            placeholderTextColor={EngumTheme.colors.textMuted}
          />
        )}

        {/* Rental Packages */}
        {serviceCategory === 'rental' && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {RENTAL_PACKAGES.map((pkg) => {
              const active = pkg.id === rentalPackageId;
              return (
                <Pressable key={pkg.id} onPress={() => setRentalPackageId(pkg.id)} style={[styles.chip, active && styles.chipActive]}>
                  <Text style={[styles.chipText, active && { color: '#FFFFFF' }]}>{pkg.label}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        {/* Outstation Trip Type, Return Date & Custom Enquiry */}
        {serviceCategory === 'outstation' && (
          <View style={{ gap: 8 }}>
            <View style={styles.modeRow}>
              {(['one_way', 'round_trip'] as const).map((t) => (
                <Pressable
                  key={t}
                  onPress={() => setOutstationTripType(t)}
                  style={[styles.modeBtn, outstationTripType === t && styles.modeBtnActive]}>
                  <Text style={[styles.modeText, outstationTripType === t && { color: '#FFFFFF' }]}>
                    {t === 'one_way' ? 'One Way' : 'Round Trip'}
                  </Text>
                </Pressable>
              ))}
            </View>
            <View style={styles.modeRow}>
              {outstationTripType === 'round_trip' && (
                <Pressable style={styles.modeBtn} onPress={() => setDatePickerTarget('return')}>
                  <CalendarClock size={13} color={EngumTheme.colors.primaryDark} />
                  <Text style={styles.modeText} numberOfLines={1}>
                    {returnAt ? `Return: ${returnAt}` : 'Pick Return Date'}
                  </Text>
                </Pressable>
              )}
              <Pressable style={styles.modeBtn} onPress={() => setEnquiryModal(true)}>
                <Text style={[styles.modeText, { color: EngumTheme.colors.primary }]}>Custom Enquiry</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Schedule Later */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {SCHEDULE_SLOTS.map((slot) => {
            const active = scheduleSlot === slot;
            return (
              <Pressable key={slot} onPress={() => setScheduleSlot(slot)} style={[styles.slotChip, active && styles.slotActive]}>
                <CalendarClock size={12} color={active ? EngumTheme.colors.primaryDeep : EngumTheme.colors.textMuted} />
                <Text style={[styles.slotText, active && { color: EngumTheme.colors.primaryDeep }]}>{slot}</Text>
              </Pressable>
            );
          })}
          <Pressable
            onPress={() => setDatePickerTarget('pickup')}
            style={[styles.slotChip, !SCHEDULE_SLOTS.includes(scheduleSlot) && styles.slotActive]}>
            <CalendarClock size={12} color={EngumTheme.colors.primary} />
            <Text style={[styles.slotText, { color: EngumTheme.colors.primaryDeep }]}>
              {!SCHEDULE_SLOTS.includes(scheduleSlot) ? scheduleSlot : 'Custom Date & Time'}
            </Text>
          </Pressable>
        </ScrollView>

        <Text style={styles.sectionTitle}>Choose Your Ride</Text>
        {fareData.options.map((opt) => {
          const active = opt.id === selectedOption?.id;
          return (
            <Pressable key={opt.id} onPress={() => setSelectedId(opt.id)} style={[styles.cabRow, active && styles.cabRowActive]}>
              <VehicleIcon type={opt.id} />
              <View style={{ flex: 1 }}>
                <View style={styles.cabNameRow}>
                  <Text style={styles.cabName}>{opt.name}</Text>
                  {opt.badge && (
                    <View style={styles.badge}><Text style={styles.badgeText}>{opt.badge}</Text></View>
                  )}
                </View>
                <Text style={styles.cabTag}>{opt.tagline}</Text>
                <View style={styles.cabMeta}>
                  <Clock size={12} color={EngumTheme.colors.textMuted} />
                  <Text style={styles.metaText}>{opt.etaMin} min</Text>
                  <Users size={12} color={EngumTheme.colors.textMuted} style={{ marginLeft: 8 }} />
                  <Text style={styles.metaText}>{opt.seats}</Text>
                </View>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.price}>₹{opt.estimatedFare}</Text>
                {opt.originalFare && <Text style={styles.origPrice}>₹{opt.originalFare}</Text>}
              </View>
            </Pressable>
          );
        })}

        {/* Engum Club Coins Toggle */}
        <View style={styles.coinsRow}>
          <Award size={18} color={EngumTheme.colors.amber} />
          <View style={{ flex: 1 }}>
            <Text style={styles.coinsTitle}>Use Engum Coins ({user.engumCoins} available)</Text>
            <Text style={styles.coinsSub}>Auto-save ₹{coinsRedeemed} on this ride</Text>
          </View>
          <Switch
            value={user.autoUseCoins}
            onValueChange={setAutoUseCoins}
            trackColor={{ true: EngumTheme.colors.primary, false: EngumTheme.colors.borderStrong }}
          />
        </View>

        {/* Payment Method */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {PAYMENT_METHODS.map((pm) => {
            const active = paymentMethod === pm.id;
            return (
              <Pressable key={pm.id} onPress={() => setPaymentMethod(pm.id)} style={[styles.chip, active && styles.chipActive]}>
                <CreditCard size={13} color={active ? '#FFFFFF' : EngumTheme.colors.primaryDark} />
                <Text style={[styles.chipText, active && { color: '#FFFFFF' }]}>{pm.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Coupon & Notes */}
        <View style={styles.extrasRow}>
          <Pressable style={styles.extraBtn} onPress={() => setCouponModal(true)}>
            <Tag size={14} color={EngumTheme.colors.primary} />
            <Text style={styles.extraText} numberOfLines={1}>
              {appliedCoupon ? `${appliedCoupon.code} (-₹${discount})` : 'Apply Coupon'}
            </Text>
          </Pressable>
          <Pressable style={styles.extraBtn} onPress={() => setNoteModal(true)}>
            <MessageSquare size={14} color={EngumTheme.colors.primary} />
            <Text style={styles.extraText} numberOfLines={1}>
              {rideNote || voiceNoteSec > 0 ? 'Note Attached' : 'Text / Voice Note'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>
            Total Payable {coinsRedeemed + discount > 0 ? `(Saved ₹${coinsRedeemed + discount})` : ''}
          </Text>
          <Text style={styles.totalValue}>₹{finalFare}</Text>
        </View>
        <PrimaryButton title={`Review Booking • ₹${finalFare}`} onPress={openReview} />
      </View>

      {/* Coupon Modal */}
      <Modal visible={couponModal} transparent animationType="slide" onRequestClose={() => setCouponModal(false)}>
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Apply Promo Code</Text>
              <Pressable onPress={() => setCouponModal(false)}><X size={20} color={EngumTheme.colors.textMuted} /></Pressable>
            </View>
            <View style={styles.couponInputRow}>
              <TextInput style={styles.couponInput} value={couponInput} onChangeText={setCouponInput} autoCapitalize="characters" placeholder="e.g. ENGUM50" />
              <Pressable style={styles.applySmall} onPress={() => applyCoupon(couponInput)}>
                <Text style={styles.applySmallText}>Apply</Text>
              </Pressable>
            </View>
            {couponError ? <Text style={styles.errorText}>{couponError}</Text> : null}
            {DEMO_COUPONS.map((c) => (
              <Pressable key={c.code} style={styles.couponItem} onPress={() => applyCoupon(c.code)}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.couponCode}>{c.code}</Text>
                  <Text style={styles.couponDesc}>{c.description}</Text>
                </View>
                <Text style={styles.couponTap}>Apply</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>

      {/* Text & Voice Note Modal */}
      <Modal visible={noteModal} transparent animationType="fade" onRequestClose={() => setNoteModal(false)}>
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Driver Pickup Note</Text>
              <Pressable onPress={() => setNoteModal(false)}><X size={20} color={EngumTheme.colors.textMuted} /></Pressable>
            </View>
            <TextInput style={styles.noteInput} multiline value={rideNote} onChangeText={setRideNote} placeholder="e.g. Waiting near the main gate..." />
            <Pressable
              style={[styles.voiceBtn, voiceNoteSec > 0 && styles.voiceBtnActive]}
              onPress={() => setVoiceNoteSec(voiceNoteSec > 0 ? 0 : 7)}>
              <Mic size={16} color={voiceNoteSec > 0 ? '#FFFFFF' : EngumTheme.colors.primaryDark} />
              <Text style={[styles.voiceText, voiceNoteSec > 0 && { color: '#FFFFFF' }]}>
                {voiceNoteSec > 0 ? `Voice note recorded (${voiceNoteSec}s) — Tap to remove` : 'Record simulated voice note (7s)'}
              </Text>
            </Pressable>
            <PrimaryButton title="Save Note" onPress={() => setNoteModal(false)} />
          </View>
        </View>
      </Modal>

      {/* Book For Someone Else Modal */}
      <Modal visible={riderModal} transparent animationType="fade" onRequestClose={() => setRiderModal(false)}>
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Booking For</Text>
              <Pressable onPress={() => setRiderModal(false)}><X size={20} color={EngumTheme.colors.textMuted} /></Pressable>
            </View>
            <TextInput style={styles.couponInput} value={otherName} onChangeText={setOtherName} placeholder="Passenger name" />
            <TextInput style={styles.couponInput} value={otherPhone} onChangeText={setOtherPhone} placeholder="Passenger mobile" keyboardType="phone-pad" />
            <PrimaryButton
              title="Save Passenger"
              onPress={() => {
                setBookingFor(otherName.trim() ? { name: otherName.trim(), phone: otherPhone.trim() } : null);
                setRiderModal(false);
              }}
            />
            <PrimaryButton
              title="Ride for Myself"
              variant="ghost"
              onPress={() => {
                setBookingFor(null);
                setRiderModal(false);
              }}
            />
          </View>
        </View>
      </Modal>
      {/* Date & Time Picker */}
      <DateTimePickerModal
        visible={datePickerTarget !== null}
        title={datePickerTarget === 'return' ? 'Select Return Date & Time' : 'Schedule Pickup'}
        onClose={() => setDatePickerTarget(null)}
        onConfirm={(label) => {
          if (datePickerTarget === 'return') setReturnAt(label);
          else setScheduleSlot(label);
        }}
      />

      {/* Outstation Custom Enquiry Modal */}
      <Modal visible={enquiryModal} transparent animationType="slide" onRequestClose={() => setEnquiryModal(false)}>
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Outstation Enquiry</Text>
              <Pressable onPress={() => setEnquiryModal(false)}><X size={20} color={EngumTheme.colors.textMuted} /></Pressable>
            </View>
            <Text style={styles.couponDesc}>{pickup.name} → {drop.name} ({outstationTripType === 'round_trip' ? 'Round Trip' : 'One Way'})</Text>
            <TextInput style={styles.couponInput} value={enquiryPax} onChangeText={setEnquiryPax} keyboardType="number-pad" placeholder="Number of passengers" />
            <TextInput style={styles.noteInput} multiline value={enquiryNotes} onChangeText={setEnquiryNotes} placeholder="Itinerary, luggage, or special requests..." />
            <PrimaryButton
              title="Submit Enquiry"
              onPress={() => {
                submitOutstationEnquiry({
                  pickupName: pickup.name,
                  dropName: drop.name,
                  tripType: outstationTripType,
                  leaveAt: scheduleSlot,
                  returnAt: returnAt ?? undefined,
                  passengers: Math.max(1, parseInt(enquiryPax, 10) || 1),
                  notes: enquiryNotes.trim(),
                });
                setEnquiryNotes('');
                setEnquiryModal(false);
                Alert.alert('Enquiry Submitted', 'Our outstation desk will call you shortly with a custom quote.');
              }}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: EngumTheme.colors.background },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: EngumTheme.colors.border },
  iconBtn: { width: 38, height: 38, borderRadius: 11, backgroundColor: EngumTheme.colors.background, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 14, fontWeight: '800', color: EngumTheme.colors.text },
  headerSub: { fontSize: 11, fontWeight: '600', color: EngumTheme.colors.textMuted, marginTop: 1 },
  sheet: { padding: 14, gap: 10, paddingBottom: 20 },
  modeRow: { flexDirection: 'row', gap: 8 },
  modeBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, height: 38, borderRadius: 11, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: EngumTheme.colors.border },
  modeBtnActive: { backgroundColor: EngumTheme.colors.primaryDeep, borderColor: EngumTheme.colors.primaryDeep },
  modeText: { fontSize: 12, fontWeight: '700', color: EngumTheme.colors.text },
  corpInput: { height: 42, borderRadius: 11, borderWidth: 1, borderColor: EngumTheme.colors.primaryMuted, backgroundColor: '#FFFFFF', paddingHorizontal: 12, fontSize: 13 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 13, paddingVertical: 8, borderRadius: 999, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: EngumTheme.colors.border },
  chipActive: { backgroundColor: EngumTheme.colors.primaryDeep, borderColor: EngumTheme.colors.primaryDeep },
  chipText: { fontSize: 12, fontWeight: '700', color: EngumTheme.colors.text },
  slotChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 11, paddingVertical: 7, borderRadius: 10, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: EngumTheme.colors.border },
  slotActive: { backgroundColor: EngumTheme.colors.primarySoft, borderColor: EngumTheme.colors.primary },
  slotText: { fontSize: 11, fontWeight: '700', color: EngumTheme.colors.textSecondary },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: EngumTheme.colors.text },
  cabRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#FFFFFF', borderRadius: 16, padding: 11, borderWidth: 1.5, borderColor: EngumTheme.colors.border },
  cabRowActive: { backgroundColor: EngumTheme.colors.primarySoft, borderColor: EngumTheme.colors.primary },
  cabNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cabName: { fontSize: 15, fontWeight: '800', color: EngumTheme.colors.text },
  badge: { backgroundColor: EngumTheme.colors.primaryMuted, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  badgeText: { fontSize: 10, fontWeight: '800', color: EngumTheme.colors.primaryDeep },
  cabTag: { fontSize: 12, color: EngumTheme.colors.textMuted, marginTop: 1 },
  cabMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  metaText: { fontSize: 11, fontWeight: '600', color: EngumTheme.colors.textSecondary },
  price: { fontSize: 17, fontWeight: '800', color: EngumTheme.colors.text },
  origPrice: { fontSize: 11, color: EngumTheme.colors.textMuted, textDecorationLine: 'line-through' },
  coinsRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: EngumTheme.colors.amberSoft, borderRadius: 14, padding: 11 },
  coinsTitle: { fontSize: 13, fontWeight: '800', color: EngumTheme.colors.text },
  coinsSub: { fontSize: 11, color: EngumTheme.colors.textSecondary },
  extrasRow: { flexDirection: 'row', gap: 10 },
  extraBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 11, borderRadius: 12, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: EngumTheme.colors.primaryMuted },
  extraText: { fontSize: 12, fontWeight: '700', color: EngumTheme.colors.primaryDeep },
  footer: { padding: 14, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: EngumTheme.colors.border, gap: 8 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 12, fontWeight: '700', color: EngumTheme.colors.textMuted },
  totalValue: { fontSize: 18, fontWeight: '800', color: EngumTheme.colors.primaryDeep },
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 12 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { fontSize: 18, fontWeight: '800', color: EngumTheme.colors.text },
  couponInputRow: { flexDirection: 'row', gap: 8 },
  couponInput: { height: 46, borderWidth: 1, borderColor: EngumTheme.colors.borderStrong, borderRadius: 12, paddingHorizontal: 12, fontSize: 14 },
  applySmall: { paddingHorizontal: 18, backgroundColor: EngumTheme.colors.primary, borderRadius: 12, justifyContent: 'center' },
  applySmallText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  errorText: { fontSize: 12, fontWeight: '600', color: EngumTheme.colors.danger },
  couponItem: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, backgroundColor: EngumTheme.colors.primarySoft, borderWidth: 1, borderColor: EngumTheme.colors.primaryMuted },
  couponCode: { fontSize: 14, fontWeight: '800', color: EngumTheme.colors.primaryDeep },
  couponDesc: { fontSize: 12, color: EngumTheme.colors.textSecondary, marginTop: 2 },
  couponTap: { fontSize: 12, fontWeight: '800', color: EngumTheme.colors.primary },
  noteInput: { height: 86, borderWidth: 1, borderColor: EngumTheme.colors.borderStrong, borderRadius: 14, padding: 12, textAlignVertical: 'top', fontSize: 14 },
  voiceBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 44, borderRadius: 12, backgroundColor: EngumTheme.colors.primarySoft, borderWidth: 1, borderColor: EngumTheme.colors.primaryMuted },
  voiceBtnActive: { backgroundColor: EngumTheme.colors.primaryDark, borderColor: EngumTheme.colors.primaryDark },
  voiceText: { fontSize: 12, fontWeight: '700', color: EngumTheme.colors.primaryDeep },
});
