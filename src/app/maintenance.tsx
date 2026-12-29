import { router } from 'expo-router';
import { PhoneCall, RefreshCw, Wrench } from 'lucide-react-native';
import React from 'react';
import { Alert, Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/taxi/PrimaryButton';
import { DEFAULT_CITY } from '@/data/mockCities';
import { EngumTheme } from '@/theme/engumTaxi';

export default function MaintenanceScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Image
          source={require('@/assets/images/engum-logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />

        <View style={styles.iconCircle}>
          <Wrench size={36} color={EngumTheme.colors.primaryDark} />
        </View>

        <Text style={styles.title}>Scheduled Maintenance</Text>
        <Text style={styles.subtitle}>
          EngumTaxi is upgrading booking servers to serve you faster. We expect to be back online shortly.
        </Text>

        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Need a cab urgently?</Text>
          <Text style={styles.infoText}>
            Phone booking remains available 24/7 in your city.
          </Text>
          <PrimaryButton
            title={`Call ${DEFAULT_CITY.phoneBookingNumber}`}
            variant="secondary"
            icon={<PhoneCall size={16} color={EngumTheme.colors.primaryDeep} />}
            onPress={() =>
              Alert.alert('Phone Booking', `Dialing ${DEFAULT_CITY.phoneBookingNumber}`)
            }
          />
        </View>

        <PrimaryButton
          title="Check Again / Return"
          icon={<RefreshCw size={16} color="#FFFFFF" />}
          onPress={() => router.back()}
          style={{ width: '100%' }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },
  container: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center', gap: 16 },
  logo: { width: 110, height: 110 },
  iconCircle: { width: 72, height: 72, borderRadius: 36, backgroundColor: EngumTheme.colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '800', color: EngumTheme.colors.text, textAlign: 'center' },
  subtitle: { fontSize: 14, lineHeight: 21, color: EngumTheme.colors.textSecondary, textAlign: 'center', maxWidth: 320 },
  infoCard: { width: '100%', backgroundColor: EngumTheme.colors.background, borderRadius: 18, padding: 16, gap: 8, borderWidth: 1, borderColor: EngumTheme.colors.border },
  infoLabel: { fontSize: 14, fontWeight: '800', color: EngumTheme.colors.text },
  infoText: { fontSize: 13, color: EngumTheme.colors.textSecondary },
});
