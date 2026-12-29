import { router } from 'expo-router';
import { ArrowLeft, Phone, ShieldCheck } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/taxi/PrimaryButton';
import { mockTaxiApi } from '@/services/mockApi';
import { useTaxiStore } from '@/store/useTaxiStore';
import { EngumTheme } from '@/theme/engumTaxi';

type AuthStep = 'phone' | 'otp' | 'profile';

export default function LoginScreen() {
  const user = useTaxiStore((s) => s.user);
  const signIn = useTaxiStore((s) => s.signIn);
  const updateProfile = useTaxiStore((s) => s.updateProfile);
  const addEmergencyContact = useTaxiStore((s) => s.addEmergencyContact);

  const [step, setStep] = useState<AuthStep>('phone');
  const [phone, setPhone] = useState('9876543210');
  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [gender, setGender] = useState<'male' | 'female' | 'other'>(user.gender || 'male');
  const [sosName, setSosName] = useState('');
  const [sosPhone, setSosPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const sendOtpCode = async () => {
    setError('');
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Enter a valid 10-digit mobile number.');
      return;
    }
    setLoading(true);
    const res = await mockTaxiApi.sendOtp(digits);
    setLoading(false);
    if (res.sent) {
      setOtp(res.demoCode);
      setCooldown(30);
      setStep('otp');
    }
  };

  const verifyOtpCode = async () => {
    setError('');
    if (otp.trim().length !== 4) {
      setError('Enter the 4-digit OTP (demo code: 1234).');
      return;
    }
    setLoading(true);
    const res = await mockTaxiApi.verifyOtp(phone, otp);
    setLoading(false);
    if (!res.ok) {
      setError('Invalid OTP. Please try again.');
      return;
    }
    setStep('profile');
  };

  const finishSetup = () => {
    const cleanPhone = `+91 ${phone.replace(/\D/g, '').slice(-10)}`;
    signIn(cleanPhone, name.trim() || user.name);
    updateProfile({ email: email.trim() || user.email, gender });
    if (sosName.trim() && sosPhone.trim()) {
      addEmergencyContact({ name: sosName.trim(), phone: sosPhone.trim(), relation: 'Emergency' });
    }
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.top}>
            {step !== 'phone' ? (
              <Pressable onPress={() => setStep(step === 'profile' ? 'otp' : 'phone')} style={styles.backBtn} hitSlop={10}>
                <ArrowLeft size={22} color={EngumTheme.colors.text} />
              </Pressable>
            ) : (
              <View style={styles.brandRow}>
                <Image
                  source={require('@/assets/images/engum-logo.png')}
                  style={styles.logoImg}
                  resizeMode="contain"
                />
                <View>
                  <Text style={styles.brand}>
                    Engum<Text style={{ color: EngumTheme.colors.primary }}>Taxi</Text>
                  </Text>
                  <Text style={styles.tagline}>EVERY RIDE, YOUR WAY</Text>
                </View>
              </View>
            )}
          </View>

          <View style={styles.card}>
            <Text style={styles.title}>
              {step === 'phone' ? 'Sign in to ride' : step === 'otp' ? 'Verify your number' : 'Complete your profile'}
            </Text>
            <Text style={styles.subtitle}>
              {step === 'phone'
                ? 'We will send a one-time password to confirm your mobile number.'
                : step === 'otp'
                ? `Enter the 4-digit code sent to +91 ${phone.replace(/\D/g, '').slice(-10)}`
                : 'Add your details and an optional SOS contact for safer rides.'}
            </Text>

            {step === 'phone' && (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Mobile Number</Text>
                <View style={styles.phoneRow}>
                  <View style={styles.countryPill}>
                    <Phone size={14} color={EngumTheme.colors.primaryDark} />
                    <Text style={styles.countryCode}>+91</Text>
                  </View>
                  <TextInput
                    style={[styles.textInput, styles.flex]}
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                    maxLength={10}
                    placeholder="10-digit mobile number"
                    placeholderTextColor={EngumTheme.colors.textMuted}
                  />
                </View>
              </View>
            )}

            {step === 'otp' && (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>One-Time Password</Text>
                <TextInput
                  style={styles.otpInput}
                  value={otp}
                  onChangeText={setOtp}
                  keyboardType="number-pad"
                  maxLength={4}
                  placeholder="• • • •"
                  placeholderTextColor={EngumTheme.colors.textMuted}
                />
                <View style={styles.otpFooter}>
                  <View style={styles.demoHint}>
                    <ShieldCheck size={14} color={EngumTheme.colors.primaryDark} />
                    <Text style={styles.demoHintText}>Demo OTP: 1234</Text>
                  </View>
                  <Pressable disabled={cooldown > 0} onPress={sendOtpCode}>
                    <Text style={[styles.resendText, cooldown > 0 && { color: EngumTheme.colors.textMuted }]}>
                      {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            )}

            {step === 'profile' && (
              <>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Full Name</Text>
                  <TextInput style={styles.textInput} value={name} onChangeText={setName} placeholder="Your name" />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Email (for invoices)</Text>
                  <TextInput style={styles.textInput} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="you@example.com" />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Gender</Text>
                  <View style={styles.genderRow}>
                    {(['male', 'female', 'other'] as const).map((g) => (
                      <Pressable key={g} onPress={() => setGender(g)} style={[styles.genderChip, gender === g && styles.genderActive]}>
                        <Text style={[styles.genderText, gender === g && { color: '#FFFFFF' }]}>
                          {g[0].toUpperCase() + g.slice(1)}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Emergency Contact (Optional)</Text>
                  <View style={styles.phoneRow}>
                    <TextInput style={[styles.textInput, styles.flex]} value={sosName} onChangeText={setSosName} placeholder="Name" />
                    <TextInput style={[styles.textInput, styles.flex]} value={sosPhone} onChangeText={setSosPhone} placeholder="Phone" keyboardType="phone-pad" />
                  </View>
                </View>
              </>
            )}

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <PrimaryButton
              title={step === 'phone' ? 'Send OTP' : step === 'otp' ? 'Verify OTP' : 'Start Riding'}
              onPress={step === 'phone' ? sendOtpCode : step === 'otp' ? verifyOtpCode : finishSetup}
              loading={loading}
            />
          </View>

          <Text style={styles.disclaimer}>Engum Taxi • Clean-room React Native App</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: EngumTheme.colors.background },
  flex: { flex: 1 },
  container: { flexGrow: 1, padding: 20, justifyContent: 'space-between', gap: 16 },
  top: { height: 48, justifyContent: 'center' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoImg: { width: 46, height: 46, borderRadius: 12, backgroundColor: '#FFFFFF' },
  brand: { fontSize: 21, fontWeight: '800', color: EngumTheme.colors.primaryDeep },
  tagline: { fontSize: 9, fontWeight: '700', color: EngumTheme.colors.textMuted, letterSpacing: 1.2 },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: EngumTheme.colors.border },
  card: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 24, gap: 15, ...EngumTheme.shadow.card },
  title: { fontSize: 25, fontWeight: '800', color: EngumTheme.colors.text, letterSpacing: -0.4 },
  subtitle: { fontSize: 14, lineHeight: 20, color: EngumTheme.colors.textSecondary },
  inputGroup: { gap: 6 },
  label: { fontSize: 11, fontWeight: '700', color: EngumTheme.colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.4 },
  textInput: { height: 48, borderWidth: 1, borderColor: EngumTheme.colors.borderStrong, borderRadius: 13, paddingHorizontal: 13, fontSize: 15, color: EngumTheme.colors.text, backgroundColor: EngumTheme.colors.background },
  phoneRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  countryPill: { height: 48, paddingHorizontal: 12, borderRadius: 13, borderWidth: 1, borderColor: EngumTheme.colors.primaryMuted, backgroundColor: EngumTheme.colors.primarySoft, flexDirection: 'row', alignItems: 'center', gap: 5 },
  countryCode: { fontSize: 14, fontWeight: '700', color: EngumTheme.colors.primaryDeep },
  otpInput: { height: 58, borderWidth: 1.5, borderColor: EngumTheme.colors.primary, borderRadius: 16, fontSize: 28, fontWeight: '800', letterSpacing: 16, textAlign: 'center', color: EngumTheme.colors.primaryDeep, backgroundColor: EngumTheme.colors.primarySoft },
  otpFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  demoHint: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  demoHintText: { fontSize: 12, fontWeight: '600', color: EngumTheme.colors.primaryDark },
  resendText: { fontSize: 12, fontWeight: '700', color: EngumTheme.colors.primary },
  genderRow: { flexDirection: 'row', gap: 8 },
  genderChip: { flex: 1, height: 40, borderRadius: 11, borderWidth: 1, borderColor: EngumTheme.colors.borderStrong, alignItems: 'center', justifyContent: 'center', backgroundColor: EngumTheme.colors.background },
  genderActive: { backgroundColor: EngumTheme.colors.primaryDeep, borderColor: EngumTheme.colors.primaryDeep },
  genderText: { fontSize: 13, fontWeight: '700', color: EngumTheme.colors.text },
  error: { fontSize: 13, fontWeight: '600', color: EngumTheme.colors.danger },
  disclaimer: { fontSize: 12, textAlign: 'center', color: EngumTheme.colors.textMuted, paddingBottom: 8 },
});
