import { router, useLocalSearchParams } from 'expo-router';
import { Award, CheckCircle2, Leaf, Star } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/taxi/PrimaryButton';
import { RATING_TAGS } from '@/data/mockCities';
import { useTaxiStore } from '@/store/useTaxiStore';
import { EngumTheme } from '@/theme/engumTaxi';

export default function RatingScreen() {
  const { bookingId } = useLocalSearchParams<{ bookingId?: string }>();
  const bookings = useTaxiStore((s) => s.bookings);
  const activeBooking = useTaxiStore((s) => s.activeBooking);
  const rateBooking = useTaxiStore((s) => s.rateBooking);
  const clearActiveBooking = useTaxiStore((s) => s.clearActiveBooking);

  const booking = bookings.find((b) => b.id === bookingId) ?? activeBooking ?? bookings[0];

  const [stars, setStars] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>(['Clean Eco Cab', 'On Time']);
  const [feedback, setFeedback] = useState('');

  const toggleTag = (tag: string) =>
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));

  const submit = () => {
    if (booking) rateBooking(booking.id, stars, selectedTags, feedback);
    else clearActiveBooking();
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.heroIcon}>
          <CheckCircle2 size={46} color={EngumTheme.colors.primary} />
        </View>
        <Text style={styles.title}>You arrived!</Text>
        <Text style={styles.sub}>{booking ? `${booking.vehicleName} • ${booking.id}` : 'Trip completed'}</Text>

        {booking && (
          <View style={styles.receipt}>
            <View style={styles.rRow}><Text style={styles.rLabel}>Ride Fare</Text><Text style={styles.rVal}>₹{booking.fareSubtotal}</Text></View>
            {booking.discountAmount > 0 && (
              <View style={styles.rRow}><Text style={styles.rLabel}>Coupon ({booking.couponCode})</Text><Text style={[styles.rVal, { color: EngumTheme.colors.primary }]}>-₹{booking.discountAmount}</Text></View>
            )}
            {booking.coinsRedeemed > 0 && (
              <View style={styles.rRow}><Text style={styles.rLabel}>Engum Coins Used</Text><Text style={[styles.rVal, { color: EngumTheme.colors.primary }]}>-₹{booking.coinsRedeemed}</Text></View>
            )}
            <View style={[styles.rRow, styles.rTotal]}>
              <Text style={styles.totalLabel}>Total Paid ({booking.paymentMethod.toUpperCase()})</Text>
              <Text style={styles.totalVal}>₹{booking.totalFare}</Text>
            </View>
            <View style={styles.ecoStrip}>
              <Leaf size={14} color={EngumTheme.colors.primaryDark} />
              <Text style={styles.ecoText}>{booking.co2SavedKg} kg CO₂ saved</Text>
              <Award size={14} color={EngumTheme.colors.amber} style={{ marginLeft: 10 }} />
              <Text style={styles.ecoText}>+{booking.coinsEarned ?? 10} Coins</Text>
            </View>
          </View>
        )}

        <View style={styles.ratingCard}>
          <Text style={styles.cardTitle}>Rate {booking?.driver?.name ?? 'your driver'}</Text>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Pressable key={n} onPress={() => setStars(n)} hitSlop={8}>
                <Star size={36} color={EngumTheme.colors.amber} fill={n <= stars ? EngumTheme.colors.amber : 'transparent'} />
              </Pressable>
            ))}
          </View>
          <View style={styles.tagsWrap}>
            {RATING_TAGS.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <Pressable key={tag} onPress={() => toggleTag(tag)} style={[styles.tag, active && styles.tagActive]}>
                  <Text style={[styles.tagText, active && { color: EngumTheme.colors.primaryDeep, fontWeight: '700' }]}>{tag}</Text>
                </Pressable>
              );
            })}
          </View>
          <TextInput style={styles.input} placeholder="Share a compliment or note (optional)" value={feedback} onChangeText={setFeedback} multiline />
        </View>

        <PrimaryButton title="Submit & Return Home" onPress={submit} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: EngumTheme.colors.background },
  content: { padding: 20, gap: 16, paddingBottom: 32 },
  heroIcon: { width: 82, height: 82, borderRadius: 41, backgroundColor: EngumTheme.colors.primarySoft, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginTop: 8 },
  title: { fontSize: 28, fontWeight: '800', color: EngumTheme.colors.text, textAlign: 'center' },
  sub: { fontSize: 13, color: EngumTheme.colors.textMuted, textAlign: 'center', marginTop: -8 },
  receipt: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 16, gap: 10, borderWidth: 1, borderColor: EngumTheme.colors.border },
  rRow: { flexDirection: 'row', justifyContent: 'space-between' },
  rLabel: { fontSize: 14, color: EngumTheme.colors.textSecondary },
  rVal: { fontSize: 14, fontWeight: '700', color: EngumTheme.colors.text },
  rTotal: { borderTopWidth: 1, borderTopColor: EngumTheme.colors.border, paddingTop: 10 },
  totalLabel: { fontSize: 15, fontWeight: '800', color: EngumTheme.colors.text },
  totalVal: { fontSize: 18, fontWeight: '800', color: EngumTheme.colors.primaryDeep },
  ecoStrip: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, backgroundColor: EngumTheme.colors.primarySoft, paddingVertical: 8, borderRadius: 10 },
  ecoText: { fontSize: 12, fontWeight: '700', color: EngumTheme.colors.primaryDeep },
  ratingCard: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 16, gap: 14, borderWidth: 1, borderColor: EngumTheme.colors.border },
  cardTitle: { fontSize: 16, fontWeight: '800', color: EngumTheme.colors.text, textAlign: 'center' },
  starsRow: { flexDirection: 'row', justifyContent: 'center', gap: 10 },
  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  tag: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: EngumTheme.colors.borderStrong, backgroundColor: '#FFFFFF' },
  tagActive: { backgroundColor: EngumTheme.colors.primarySoft, borderColor: EngumTheme.colors.primary },
  tagText: { fontSize: 12, fontWeight: '600', color: EngumTheme.colors.textSecondary },
  input: { height: 76, borderWidth: 1, borderColor: EngumTheme.colors.borderStrong, borderRadius: 12, padding: 12, textAlignVertical: 'top', fontSize: 14 },
});
