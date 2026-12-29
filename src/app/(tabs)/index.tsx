import * as Location from 'expo-location';
import { router } from 'expo-router';
import {
  Award,
  Bell,
  Briefcase,
  ChevronRight,
  Clock,
  Home,
  MapPin,
  Mic,
  Navigation,
  PhoneCall,
  Search,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EngumTaxiMap } from '@/components/taxi/EngumTaxiMap';
import { SosModal } from '@/components/taxi/SosModal';
import { DEFAULT_CITY, DEMO_CITIES, SERVICE_CATEGORIES } from '@/data/mockCities';
import { findServingCity } from '@/services/geofence';
import { mockTaxiApi } from '@/services/mockApi';
import { useTaxiStore } from '@/store/useTaxiStore';
import { EngumTheme } from '@/theme/engumTaxi';
import { Place } from '@/types/taxi';

export default function HomeScreen() {
  const user = useTaxiStore((s) => s.user);
  const pickup = useTaxiStore((s) => s.pickup);
  const drop = useTaxiStore((s) => s.drop);
  const stops = useTaxiStore((s) => s.stops);
  const serviceCategory = useTaxiStore((s) => s.serviceCategory);
  const setServiceCategory = useTaxiStore((s) => s.setServiceCategory);
  const setPickup = useTaxiStore((s) => s.setPickup);
  const setDrop = useTaxiStore((s) => s.setDrop);
  const favorites = useTaxiStore((s) => s.favorites);
  const activeBooking = useTaxiStore((s) => s.activeBooking);
  const unreadCount = useTaxiStore((s) => s.notifications.filter((n) => !n.read).length);

  const [sosOpen, setSosOpen] = useState(false);
  const [updateBannerVisible, setUpdateBannerVisible] = useState(true);
  const [locStatus, setLocStatus] = useState('');

  const servingCity = useMemo(
    () => findServingCity(pickup.location) ?? DEFAULT_CITY,
    [pickup.location]
  );

  const nearbyCabs = useMemo(
    () => mockTaxiApi.getNearbyCabs(pickup.location),
    [pickup.location]
  );

  const locateUser = async () => {
    setLocStatus('Locating...');
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocStatus('Permission denied — using demo location');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const hitCity = findServingCity({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
      if (hitCity) {
        setPickup({
          id: 'gps-current',
          name: 'Current Location',
          address: `Detected inside ${hitCity.name} service zone`,
          location: { latitude: pos.coords.latitude, longitude: pos.coords.longitude },
          citySlug: hitCity.slug,
        });
        setLocStatus(`Pinned in ${hitCity.name}`);
      } else {
        setLocStatus(`Outside demo zones — showing ${DEFAULT_CITY.name}`);
      }
    } catch {
      setLocStatus(`Using ${DEFAULT_CITY.name} demo GPS`);
    }
  };

  const quickBook = (place: Place) => {
    setDrop(place);
    router.push('/confirm-ride');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <View style={styles.brandRow}>
              <Image
                source={require('@/assets/images/engum-logo.png')}
                style={styles.brandLogo}
                resizeMode="contain"
              />
              <Text style={styles.brandText}>
                Engum<Text style={{ color: EngumTheme.colors.primary }}>Taxi</Text>
              </Text>
            </View>
            <Text style={styles.greeting}>Hi {user.name.split(' ')[0]}, where to?</Text>
          </View>
          <View style={styles.headerRight}>
            <Pressable style={styles.aiBtn} onPress={() => router.push('/voice-agent')}>
              <Mic size={16} color="#FFFFFF" />
            </Pressable>
            <Pressable style={styles.iconCircle} onPress={() => router.push('/notifications')}>
              <Bell size={18} color={EngumTheme.colors.text} />
              {unreadCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{unreadCount}</Text>
                </View>
              )}
            </Pressable>
            <Pressable style={styles.sosBtn} onPress={() => setSosOpen(true)}>
              <ShieldAlert size={15} color={EngumTheme.colors.danger} />
              <Text style={styles.sosText}>SOS</Text>
            </Pressable>
          </View>
        </View>

        {/* City Selector */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {DEMO_CITIES.map((city) => {
            const active = servingCity.slug === city.slug;
            return (
              <Pressable
                key={city.slug}
                onPress={() => {
                  setPickup(city.prominentPlaces[0]);
                  setDrop(city.prominentPlaces[1] ?? city.prominentPlaces[0]);
                }}
                style={[styles.cityPill, active && styles.cityPillActive]}>
                <Text style={[styles.cityText, active && { color: '#FFFFFF' }]}>{city.name}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* App Update Banner */}
        {updateBannerVisible && (
          <View style={styles.updateBanner}>
            <Sparkles size={16} color={EngumTheme.colors.amber} />
            <Pressable
              style={{ flex: 1 }}
              onPress={() =>
                Alert.alert('App Update', 'EngumTaxi v1.1.0 is ready with faster route matching!')
              }>
              <Text style={styles.updateTitle}>New update available • v1.1.0</Text>
              <Text style={styles.updateSub}>Tap to view release notes & update</Text>
            </Pressable>
            <Pressable onPress={() => setUpdateBannerVisible(false)} hitSlop={8}>
              <X size={16} color={EngumTheme.colors.textMuted} />
            </Pressable>
          </View>
        )}

        {/* Active Ride Banner */}
        {activeBooking && activeBooking.status !== 'CANCELLED' && (
          <Pressable style={styles.activeBanner} onPress={() => router.push('/tracking')}>
            <View style={styles.activePulse} />
            <View style={{ flex: 1 }}>
              <Text style={styles.activeTitle}>
                Active ride • {activeBooking.status.replace('_', ' ')}
              </Text>
              <Text style={styles.activeSub} numberOfLines={1}>
                {activeBooking.vehicleName} → {activeBooking.drop.name}
              </Text>
            </View>
            <ChevronRight size={20} color="#FFFFFF" />
          </Pressable>
        )}

        {/* Map Card */}
        <View style={styles.mapCard}>
          <EngumTaxiMap
            city={servingCity}
            pickup={pickup}
            drop={drop}
            stops={stops}
            nearbyCabs={nearbyCabs}
            height={235}
            label={`${servingCity.name} • ${nearbyCabs.length} cabs nearby`}
          />
          <View style={styles.mapFooter}>
            <View style={styles.pickupSummary}>
              <View style={styles.greenDot} />
              <View style={{ flex: 1 }}>
                <Text style={styles.pickupLabel}>Pickup</Text>
                <Text style={styles.pickupText} numberOfLines={1}>{pickup.name}</Text>
                {pickup.isPickupHub && pickup.hubNote ? (
                  <Text style={styles.hubHint} numberOfLines={1}>{pickup.hubNote}</Text>
                ) : null}
              </View>
            </View>
            <Pressable style={styles.gpsBtn} onPress={locateUser}>
              <Navigation size={15} color={EngumTheme.colors.primaryDark} />
            </Pressable>
          </View>
          {locStatus ? <Text style={styles.locStatus}>{locStatus}</Text> : null}
        </View>

        {/* Search Trigger */}
        <Pressable style={styles.searchBox} onPress={() => router.push('/search')}>
          <View style={styles.searchIconWrap}>
            <Search size={18} color={EngumTheme.colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.searchPlaceholder}>Enter destination or add stops</Text>
            <Text style={styles.searchSub}>
              {drop ? `Last drop: ${drop.name}` : 'Search airports, malls, stations'}
            </Text>
          </View>
          <View style={styles.nowPill}>
            <Clock size={12} color={EngumTheme.colors.primaryDeep} />
            <Text style={styles.nowText}>Now</Text>
          </View>
        </Pressable>

        {/* Services */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Services</Text>
          <Pressable onPress={() => Alert.alert('Phone Booking', `Call ${servingCity.phoneBookingNumber} to book a cab in ${servingCity.name}.`)}>
            <View style={styles.phoneBook}>
              <PhoneCall size={12} color={EngumTheme.colors.primary} />
              <Text style={styles.phoneBookText}>Phone Booking</Text>
            </View>
          </Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
          {SERVICE_CATEGORIES.map((cat) => {
            const active = serviceCategory === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => setServiceCategory(cat.id)}
                style={[styles.catChip, active && styles.catChipActive]}>
                <Text style={[styles.catLabel, active && { color: '#FFFFFF' }]}>{cat.label}</Text>
                <Text style={[styles.catSub, active && { color: '#A7F3D0' }]}>{cat.subtitle}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Engum Club Banner */}
        <Pressable style={styles.clubBanner} onPress={() => router.push('/club')}>
          <Award size={20} color={EngumTheme.colors.amber} />
          <View style={{ flex: 1 }}>
            <Text style={styles.clubTitle}>Engum Club • {user.engumCoins} Coins</Text>
            <Text style={styles.clubSub}>Redeem coins on every ride for instant discounts</Text>
          </View>
          <ChevronRight size={18} color={EngumTheme.colors.primaryDeep} />
        </Pressable>

        {/* Quick Favorites */}
        {favorites.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Quick Destinations</Text>
            {favorites.slice(0, 3).map((fav, idx) => (
              <Pressable key={fav.id} onPress={() => quickBook(fav)} style={[styles.placeRow, idx > 0 && styles.rowBorder]}>
                <View style={styles.placeIcon}>
                  {fav.category === 'home' ? (
                    <Home size={16} color={EngumTheme.colors.primaryDark} />
                  ) : fav.category === 'work' ? (
                    <Briefcase size={16} color={EngumTheme.colors.primaryDark} />
                  ) : (
                    <MapPin size={16} color={EngumTheme.colors.primaryDark} />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.placeName}>{fav.name}</Text>
                  <Text style={styles.placeAddr} numberOfLines={1}>{fav.address}</Text>
                </View>
                <ChevronRight size={18} color={EngumTheme.colors.textMuted} />
              </Pressable>
            ))}
          </View>
        )}

        {/* Popular Hubs */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Popular in {servingCity.name}</Text>
          {servingCity.prominentPlaces.slice(0, 5).map((plc, idx) => (
            <Pressable key={plc.id} onPress={() => quickBook(plc)} style={[styles.placeRow, idx > 0 && styles.rowBorder]}>
              <View style={styles.placeIconAlt}>
                <MapPin size={16} color={EngumTheme.colors.textSecondary} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.nameRow}>
                  <Text style={styles.placeName}>{plc.name}</Text>
                  {plc.isPickupHub && (
                    <View style={styles.hubBadge}>
                      <Text style={styles.hubBadgeText}>Hub</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.placeAddr} numberOfLines={1}>{plc.address}</Text>
              </View>
              <ChevronRight size={18} color={EngumTheme.colors.textMuted} />
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <SosModal visible={sosOpen} onClose={() => setSosOpen(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: EngumTheme.colors.background },
  scrollContent: { padding: 16, gap: 12, paddingBottom: 28 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  brandLogo: { width: 22, height: 22, borderRadius: 6, backgroundColor: '#FFFFFF' },
  brandText: { fontSize: 13, fontWeight: '800', color: EngumTheme.colors.primaryDeep, letterSpacing: 0.4 },
  greeting: { fontSize: 22, fontWeight: '800', color: EngumTheme.colors.text, marginTop: 2 },
  headerRight: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  iconCircle: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: EngumTheme.colors.border, alignItems: 'center', justifyContent: 'center' },
  aiBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: EngumTheme.colors.primary, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: -2, right: -2, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: EngumTheme.colors.danger, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  badgeText: { fontSize: 9, fontWeight: '800', color: '#FFFFFF' },
  sosBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 11, paddingVertical: 8, borderRadius: 999, backgroundColor: EngumTheme.colors.dangerSoft, borderWidth: 1, borderColor: '#FECACA' },
  sosText: { fontSize: 12, fontWeight: '800', color: EngumTheme.colors.danger },
  cityPill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: EngumTheme.colors.border },
  cityPillActive: { backgroundColor: EngumTheme.colors.primaryDeep, borderColor: EngumTheme.colors.primaryDeep },
  cityText: { fontSize: 12, fontWeight: '700', color: EngumTheme.colors.textSecondary },
  activeBanner: { backgroundColor: EngumTheme.colors.primaryDeep, borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  updateBanner: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: EngumTheme.colors.amberSoft, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: '#FDE68A' },
  updateTitle: { fontSize: 12, fontWeight: '800', color: EngumTheme.colors.text },
  updateSub: { fontSize: 11, color: EngumTheme.colors.textSecondary },
  activePulse: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#34D399' },
  activeTitle: { fontSize: 11, fontWeight: '700', color: '#A7F3D0', textTransform: 'uppercase' },
  activeSub: { fontSize: 14, fontWeight: '700', color: '#FFFFFF', marginTop: 2 },
  mapCard: { backgroundColor: '#FFFFFF', borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: EngumTheme.colors.border, ...EngumTheme.shadow.card },
  mapFooter: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10 },
  pickupSummary: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  greenDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: EngumTheme.colors.primary },
  pickupLabel: { fontSize: 10, fontWeight: '700', color: EngumTheme.colors.textMuted, textTransform: 'uppercase' },
  pickupText: { fontSize: 14, fontWeight: '700', color: EngumTheme.colors.text },
  hubHint: { fontSize: 11, color: EngumTheme.colors.primaryDark, fontWeight: '600' },
  gpsBtn: { width: 38, height: 38, borderRadius: 12, backgroundColor: EngumTheme.colors.primarySoft, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: EngumTheme.colors.primaryMuted },
  locStatus: { fontSize: 11, color: EngumTheme.colors.textMuted, paddingHorizontal: 14, paddingBottom: 10 },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#FFFFFF', borderRadius: 18, padding: 12, borderWidth: 1.5, borderColor: EngumTheme.colors.primaryMuted, ...EngumTheme.shadow.card },
  searchIconWrap: { width: 40, height: 40, borderRadius: 12, backgroundColor: EngumTheme.colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  searchPlaceholder: { fontSize: 15, fontWeight: '800', color: EngumTheme.colors.text },
  searchSub: { fontSize: 12, color: EngumTheme.colors.textMuted, marginTop: 1 },
  nowPill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: EngumTheme.colors.primarySoft, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  nowText: { fontSize: 12, fontWeight: '700', color: EngumTheme.colors.primaryDeep },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: EngumTheme.colors.text },
  phoneBook: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  phoneBookText: { fontSize: 12, fontWeight: '700', color: EngumTheme.colors.primary },
  catChip: { minWidth: 92, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: EngumTheme.colors.border },
  catChipActive: { backgroundColor: EngumTheme.colors.primaryDeep, borderColor: EngumTheme.colors.primaryDeep },
  catLabel: { fontSize: 14, fontWeight: '800', color: EngumTheme.colors.text },
  catSub: { fontSize: 11, color: EngumTheme.colors.textMuted, marginTop: 2 },
  clubBanner: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: EngumTheme.colors.primarySoft, borderRadius: 16, padding: 13, borderWidth: 1, borderColor: EngumTheme.colors.primaryMuted },
  clubTitle: { fontSize: 14, fontWeight: '800', color: EngumTheme.colors.primaryDeep },
  clubSub: { fontSize: 11, color: EngumTheme.colors.textSecondary, marginTop: 1 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 14, borderWidth: 1, borderColor: EngumTheme.colors.border },
  cardTitle: { fontSize: 14, fontWeight: '800', color: EngumTheme.colors.text, marginBottom: 6 },
  placeRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  rowBorder: { borderTopWidth: 1, borderTopColor: EngumTheme.colors.surfaceAlt },
  placeIcon: { width: 36, height: 36, borderRadius: 11, backgroundColor: EngumTheme.colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  placeIconAlt: { width: 36, height: 36, borderRadius: 11, backgroundColor: EngumTheme.colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  placeName: { fontSize: 14, fontWeight: '700', color: EngumTheme.colors.text },
  placeAddr: { fontSize: 12, color: EngumTheme.colors.textMuted, marginTop: 2 },
  hubBadge: { backgroundColor: EngumTheme.colors.primaryMuted, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  hubBadgeText: { fontSize: 10, fontWeight: '800', color: EngumTheme.colors.primaryDeep },
});
