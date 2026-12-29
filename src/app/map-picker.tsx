import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, MapPin } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EngumTaxiMap } from '@/components/taxi/EngumTaxiMap';
import { PrimaryButton } from '@/components/taxi/PrimaryButton';
import { DEFAULT_CITY } from '@/data/mockCities';
import { findServingCity } from '@/services/geofence';
import { reverseGeocode } from '@/services/googleMaps';
import { mockTaxiApi } from '@/services/mockApi';
import { useTaxiStore } from '@/store/useTaxiStore';
import { EngumTheme } from '@/theme/engumTaxi';
import { LatLng, Place } from '@/types/taxi';

export default function MapPickerScreen() {
  const { target } = useLocalSearchParams<{ target?: 'pickup' | 'drop' | 'stop' }>();
  const mode = target === 'pickup' || target === 'stop' ? target : 'drop';

  const pickup = useTaxiStore((s) => s.pickup);
  const drop = useTaxiStore((s) => s.drop);
  const setPickup = useTaxiStore((s) => s.setPickup);
  const setDrop = useTaxiStore((s) => s.setDrop);
  const addStop = useTaxiStore((s) => s.addStop);

  const initialPlace = mode === 'pickup' ? pickup : drop ?? pickup;
  const [selected, setSelected] = useState<Place>(initialPlace);
  const [resolving, setResolving] = useState(false);

  const city = useMemo(
    () => findServingCity(selected.location) ?? DEFAULT_CITY,
    [selected.location]
  );

  const handleMapTap = async (coordinate: LatLng) => {
    setResolving(true);
    const resolved = await reverseGeocode(coordinate);
    const snapped = mode === 'pickup' ? mockTaxiApi.resolvePickupSnap(resolved) : resolved;
    setSelected(snapped);
    setResolving(false);
  };

  const confirmSelection = () => {
    if (mode === 'pickup') setPickup(selected);
    else if (mode === 'stop') addStop(selected);
    else setDrop(selected);
    router.back();
  };

  const titleLabel =
    mode === 'pickup' ? 'Pick Pickup Point' : mode === 'stop' ? 'Pick Stop Location' : 'Pick Drop Location';

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
          <ArrowLeft size={20} color={EngumTheme.colors.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{titleLabel}</Text>
          <Text style={styles.sub}>Tap anywhere on the map to drop pin</Text>
        </View>
      </View>

      <View style={styles.mapWrap}>
        <EngumTaxiMap
          city={city}
          pickup={mode === 'pickup' ? selected : pickup}
          drop={mode === 'drop' ? selected : mode === 'stop' ? selected : drop}
          height={460}
          label="Tap map to move pin"
          onMapPress={handleMapTap}
        />
      </View>

      <View style={styles.card}>
        <View style={styles.addrRow}>
          <View style={styles.pinBadge}>
            {resolving ? (
              <ActivityIndicator size="small" color={EngumTheme.colors.primary} />
            ) : (
              <MapPin size={18} color={EngumTheme.colors.primary} />
            )}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.placeName} numberOfLines={1}>
              {resolving ? 'Resolving address...' : selected.name}
            </Text>
            <Text style={styles.placeAddr} numberOfLines={2}>
              {selected.address}
            </Text>
            {selected.isPickupHub && selected.hubNote ? (
              <Text style={styles.hubNote}>{selected.hubNote}</Text>
            ) : null}
          </View>
        </View>
        <PrimaryButton
          title={`Confirm ${mode === 'pickup' ? 'Pickup' : mode === 'stop' ? 'Stop' : 'Drop'}`}
          disabled={resolving}
          onPress={confirmSelection}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: EngumTheme.colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: EngumTheme.colors.border },
  iconBtn: { width: 38, height: 38, borderRadius: 11, backgroundColor: EngumTheme.colors.background, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 17, fontWeight: '800', color: EngumTheme.colors.text },
  sub: { fontSize: 11, color: EngumTheme.colors.textMuted },
  mapWrap: { flex: 1 },
  card: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18, gap: 14, ...EngumTheme.shadow.floating },
  addrRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pinBadge: { width: 42, height: 42, borderRadius: 13, backgroundColor: EngumTheme.colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  placeName: { fontSize: 15, fontWeight: '800', color: EngumTheme.colors.text },
  placeAddr: { fontSize: 12, color: EngumTheme.colors.textSecondary, marginTop: 2 },
  hubNote: { fontSize: 11, fontWeight: '700', color: EngumTheme.colors.primaryDark, marginTop: 3 },
});
