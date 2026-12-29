import { router } from 'expo-router';
import { ArrowLeft, CheckCircle2, Mic, MicOff, Sparkles, Wifi, WifiOff } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/taxi/PrimaryButton';
import { DEFAULT_CITY } from '@/data/mockCities';
import { backendApi, isLiveBackendToken } from '@/services/backendApi';
import { connectLiveVoiceSession, LiveVoiceSession } from '@/services/livekitVoice';
import { mockTaxiApi } from '@/services/mockApi';
import { useTaxiStore } from '@/store/useTaxiStore';
import { EngumTheme } from '@/theme/engumTaxi';

const TOOL_STEPS = [
  { key: 'resolve_pickup', label: 'set_pickup(city_places)' },
  { key: 'resolve_drop', label: 'set_drop(city_places)' },
  { key: 'fare', label: 'get_fare_estimate()' },
  { key: 'coupon', label: 'apply_coupon()' },
  { key: 'confirm', label: 'confirm_booking(true)' },
] as const;

export default function VoiceAgentScreen() {
  const pickupCity = useTaxiStore((s) => s.pickup.citySlug);
  const startBooking = useTaxiStore((s) => s.startBooking);
  const syncFromBackend = useTaxiStore((s) => s.syncFromBackend);
  const setPickup = useTaxiStore((s) => s.setPickup);
  const setDrop = useTaxiStore((s) => s.setDrop);

  const [listening, setListening] = useState(false);
  const [liveStatus, setLiveStatus] = useState<{ ready: boolean; model: string } | null>(null);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [transcript, setTranscript] = useState<string>(
    'Tap the mic and say: "Book a sedan from Gandhipuram to Coimbatore Airport with code ENGUM50"'
  );

  const sessionRef = useRef<LiveVoiceSession | null>(null);
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    void backendApi.getVoiceStatus().then((res) => {
      if (res) setLiveStatus({ ready: res.ready, model: res.model });
    });
    return () => {
      void sessionRef.current?.disconnect();
      sessionRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!listening) {
      pulse.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.24, duration: 650, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 650, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [listening, pulse]);

  const stopLiveSession = async () => {
    setListening(false);
    if (sessionRef.current) {
      await sessionRef.current.disconnect();
      sessionRef.current = null;
    }
  };

  const startLiveOrDemo = async () => {
    if (liveStatus?.ready && isLiveBackendToken()) {
      setCompletedSteps([]);
      const session = await connectLiveVoiceSession(pickupCity || 'coimbatore', {
        onStateChange: (state, detail) => {
          setListening(state === 'connected' || state === 'connecting');
          if (detail) setTranscript(detail);
        },
        onDraft: (event) => {
          setCompletedSteps((prev) => (prev.includes(event.step) ? prev : [...prev, event.step]));
          setTranscript(event.text);
          if (event.step === 'confirm' && event.draft.confirmed_booking_id) {
            void stopLiveSession();
            void syncFromBackend().then(() => router.replace('/tracking'));
          }
        },
      });
      sessionRef.current = session;
      if (session) return;
      return;
    }

    runDemoToolFlow();
  };

  const runDemoToolFlow = () => {
    setListening(true);
    setCompletedSteps([]);
    setTranscript('Listening: "Book a sedan from Gandhipuram to Coimbatore Airport with ENGUM50"...');

    const schedule = [
      { delay: 450, key: 'resolve_pickup', text: 'Tool: set_pickup → Gandhipuram Town Hall' },
      { delay: 950, key: 'resolve_drop', text: 'Tool: set_drop → Coimbatore International Airport (Gate 2)' },
      { delay: 1450, key: 'fare', text: 'Tool: get_fare_estimate → Engum Sedan ₹225 (~24 min)' },
      { delay: 1950, key: 'coupon', text: 'Coupon ENGUM50 applied → -₹75 discount (Final ₹150)' },
      { delay: 2550, key: 'confirm', text: 'Confirmed! Booking created & driver assigned. Opening live tracking...' },
    ];

    schedule.forEach((step) => {
      setTimeout(() => {
        setCompletedSteps((prev) => [...prev, step.key]);
        setTranscript(step.text);
        if (step.key === 'confirm') {
          setListening(false);
          const pickup = DEFAULT_CITY.prominentPlaces[0];
          const drop = DEFAULT_CITY.prominentPlaces[2];
          setPickup(pickup);
          setDrop(drop);
          const est = mockTaxiApi.estimateFares(pickup, drop, [], 'local');
          const sedan = est.options.find((o) => o.id === 'sedan') ?? est.options[0];
          startBooking({
            option: sedan,
            distanceKm: est.distanceKm,
            durationMin: est.durationMin,
            routePoints: est.routePoints,
            discount: 75,
            coinsRedeemed: 0,
          });
          setTimeout(() => router.replace('/tracking'), 500);
        }
      }, step.delay);
    });
  };

  const isLiveCapable = Boolean(liveStatus?.ready && isLiveBackendToken());

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
          <ArrowLeft size={20} color={EngumTheme.colors.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Engum AI Voice Booking</Text>
          <Text style={styles.headerSub}>LiveKit Cloud • {liveStatus?.model ?? 'gemini-live-1'}</Text>
        </View>
        <View style={[styles.statusBadge, liveStatus?.ready ? styles.statusOn : styles.statusOff]}>
          {liveStatus?.ready ? (
            <Wifi size={12} color={EngumTheme.colors.primaryDark} />
          ) : (
            <WifiOff size={12} color={EngumTheme.colors.textMuted} />
          )}
          <Text style={styles.statusText}>{liveStatus?.ready ? 'Live' : 'Demo'}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.orbSection}>
          <Animated.View style={[styles.orbHalo, { transform: [{ scale: pulse }] }]} />
          <Pressable
            style={[styles.orbBtn, listening && styles.orbActive]}
            onPress={() => (listening ? void stopLiveSession() : void startLiveOrDemo())}>
            {listening ? <MicOff size={38} color="#FFFFFF" /> : <Mic size={38} color="#FFFFFF" />}
          </Pressable>
          <Text style={styles.transcript}>{transcript}</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Sparkles size={16} color={EngumTheme.colors.amber} />
            <Text style={styles.cardTitle}>DB-Driven Tool-Calling Pipeline</Text>
          </View>
          {TOOL_STEPS.map((step) => {
            const done = completedSteps.includes(step.key);
            return (
              <View key={step.key} style={styles.stepRow}>
                <CheckCircle2
                  size={17}
                  color={done ? EngumTheme.colors.primary : EngumTheme.colors.borderStrong}
                />
                <Text style={[styles.stepText, done && styles.stepDone]}>{step.label}</Text>
              </View>
            );
          })}
        </View>

        {!liveStatus?.ready && (
          <View style={styles.setupCard}>
            <Text style={styles.setupTitle}>Connect LiveKit Cloud + Gemini Live 1</Text>
            <Text style={styles.setupBody}>
              Add LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET, and GOOGLE_API_KEY to
              Engum-taxi-backend/.env, then run:
              {'\n'}python -m app.modules.voice.agent dev
            </Text>
          </View>
        )}

        <PrimaryButton
          title={listening ? 'Stop Listening' : isLiveCapable ? 'Start Live Voice Booking' : 'Try Voice Booking Demo'}
          onPress={() => (listening ? void stopLiveSession() : void startLiveOrDemo())}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: EngumTheme.colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: EngumTheme.colors.border },
  iconBtn: { width: 38, height: 38, borderRadius: 11, backgroundColor: EngumTheme.colors.background, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '800', color: EngumTheme.colors.text },
  headerSub: { fontSize: 11, color: EngumTheme.colors.textMuted },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999 },
  statusOn: { backgroundColor: EngumTheme.colors.primarySoft },
  statusOff: { backgroundColor: EngumTheme.colors.surfaceAlt },
  statusText: { fontSize: 11, fontWeight: '800', color: EngumTheme.colors.text },
  content: { padding: 18, gap: 16, paddingBottom: 32 },
  orbSection: { alignItems: 'center', paddingVertical: 20, gap: 18 },
  orbHalo: { position: 'absolute', top: 10, width: 126, height: 126, borderRadius: 63, backgroundColor: EngumTheme.colors.primaryMuted },
  orbBtn: { width: 106, height: 106, borderRadius: 53, backgroundColor: EngumTheme.colors.primaryDeep, alignItems: 'center', justifyContent: 'center', ...EngumTheme.shadow.floating },
  orbActive: { backgroundColor: EngumTheme.colors.primary },
  transcript: { fontSize: 14, lineHeight: 20, color: EngumTheme.colors.textSecondary, textAlign: 'center', paddingHorizontal: 10 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 16, gap: 10, borderWidth: 1, borderColor: EngumTheme.colors.border },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cardTitle: { fontSize: 14, fontWeight: '800', color: EngumTheme.colors.text },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stepText: { fontSize: 13, fontWeight: '600', color: EngumTheme.colors.textMuted },
  stepDone: { color: EngumTheme.colors.primaryDark, fontWeight: '700' },
  setupCard: { backgroundColor: EngumTheme.colors.amberSoft, borderRadius: 16, padding: 14, gap: 4, borderWidth: 1, borderColor: '#FDE68A' },
  setupTitle: { fontSize: 13, fontWeight: '800', color: EngumTheme.colors.text },
  setupBody: { fontSize: 12, lineHeight: 18, color: EngumTheme.colors.textSecondary },
});
