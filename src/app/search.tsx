import { router } from 'expo-router';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpDown,
  Clock,
  Heart,
  Map,
  MapPin,
  Plus,
  X,
} from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/taxi/PrimaryButton';
import { findServingCity } from '@/services/geofence';
import { autocompletePlaces, fetchPlaceDetails, PlaceSuggestion } from '@/services/googleMaps';
import { mockTaxiApi } from '@/services/mockApi';
import { useTaxiStore } from '@/store/useTaxiStore';
import { EngumTheme } from '@/theme/engumTaxi';
import { Place } from '@/types/taxi';

type ActiveField = 'pickup' | 'drop' | 'stop';

export default function SearchScreen() {
  const pickup = useTaxiStore((s) => s.pickup);
  const drop = useTaxiStore((s) => s.drop);
  const stops = useTaxiStore((s) => s.stops);
  const favorites = useTaxiStore((s) => s.favorites);
  const recentSearches = useTaxiStore((s) => s.recentSearches);
  const setPickup = useTaxiStore((s) => s.setPickup);
  const setDrop = useTaxiStore((s) => s.setDrop);
  const addStop = useTaxiStore((s) => s.addStop);
  const removeStop = useTaxiStore((s) => s.removeStop);
  const moveStop = useTaxiStore((s) => s.moveStop);
  const swapPickupDrop = useTaxiStore((s) => s.swapPickupDrop);

  const [activeField, setActiveField] = useState<ActiveField>('drop');
  const [query, setQuery] = useState('');
  const [googleSuggestions, setGoogleSuggestions] = useState<PlaceSuggestion[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 3) {
      setGoogleSuggestions([]);
      return;
    }
    let active = true;
    setSearching(true);
    const timer = setTimeout(async () => {
      const suggestions = await autocompletePlaces(trimmed, pickup.location);
      if (active) {
        setGoogleSuggestions(suggestions);
        setSearching(false);
      }
    }, 350);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [pickup.location, query]);

  const localResults = useMemo(() => {
    if (query.trim().length > 0) return mockTaxiApi.searchPlaces(query, pickup.citySlug);
    const seen = new Set<string>();
    const merged: Place[] = [];
    for (const p of [...favorites, ...recentSearches, ...mockTaxiApi.searchPlaces('', pickup.citySlug)]) {
      if (!seen.has(p.id)) {
        seen.add(p.id);
        merged.push(p);
      }
    }
    return merged;
  }, [favorites, pickup.citySlug, query, recentSearches]);

  const applyPlace = (place: Place) => {
    if (activeField === 'pickup') {
      setPickup(place);
      setActiveField('drop');
    } else if (activeField === 'stop') {
      addStop(place);
      setActiveField('drop');
    } else {
      setDrop(place);
    }
    setQuery('');
    setGoogleSuggestions([]);
  };

  const selectGoogleSuggestion = async (suggestion: PlaceSuggestion) => {
    setSearching(true);
    const resolved = await fetchPlaceDetails(suggestion);
    setSearching(false);
    if (resolved) applyPlace(resolved);
  };

  const listData: Array<Place | PlaceSuggestion> =
    googleSuggestions.length > 0 ? googleSuggestions : localResults;

  const pickupCity = findServingCity(pickup.location);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
          <ArrowLeft size={20} color={EngumTheme.colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Plan Your Ride</Text>
        <Pressable onPress={swapPickupDrop} style={styles.iconBtn}>
          <ArrowUpDown size={18} color={EngumTheme.colors.primaryDark} />
        </Pressable>
      </View>

      <View style={styles.routeCard}>
        <Pressable onPress={() => setActiveField('pickup')} style={[styles.fieldRow, activeField === 'pickup' && styles.fieldActive]}>
          <View style={styles.dotGreen} />
          <View style={{ flex: 1 }}>
            <Text style={styles.fieldLabel}>Pickup</Text>
            <Text style={styles.fieldVal} numberOfLines={1}>{pickup.name}</Text>
          </View>
          <Text style={[styles.zoneTag, !pickupCity && { color: EngumTheme.colors.danger }]}>
            {pickupCity ? pickupCity.name : 'Outside zone'}
          </Text>
        </Pressable>

        {stops.map((st, idx) => (
          <View key={`${st.id}-${idx}`} style={styles.fieldRow}>
            <View style={styles.dotAmber} />
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>Stop {idx + 1}</Text>
              <Text style={styles.fieldVal} numberOfLines={1}>{st.name}</Text>
            </View>
            <Pressable onPress={() => moveStop(idx, 'up')} disabled={idx === 0} hitSlop={6}>
              <ArrowUp size={15} color={idx === 0 ? EngumTheme.colors.borderStrong : EngumTheme.colors.primaryDark} />
            </Pressable>
            <Pressable onPress={() => moveStop(idx, 'down')} disabled={idx === stops.length - 1} hitSlop={6}>
              <ArrowDown size={15} color={idx === stops.length - 1 ? EngumTheme.colors.borderStrong : EngumTheme.colors.primaryDark} />
            </Pressable>
            <Pressable onPress={() => removeStop(idx)} hitSlop={6}>
              <X size={16} color={EngumTheme.colors.textMuted} />
            </Pressable>
          </View>
        ))}

        <Pressable onPress={() => setActiveField('drop')} style={[styles.fieldRow, activeField === 'drop' && styles.fieldActive]}>
          <View style={styles.dotRed} />
          <View style={{ flex: 1 }}>
            <Text style={styles.fieldLabel}>Drop-off</Text>
            <Text style={styles.fieldVal} numberOfLines={1}>{drop ? drop.name : 'Choose destination'}</Text>
          </View>
        </Pressable>

        <View style={styles.actionRow}>
          {stops.length < 3 && (
            <Pressable onPress={() => setActiveField('stop')} style={[styles.addStopBtn, activeField === 'stop' && styles.addStopActive]}>
              <Plus size={14} color={EngumTheme.colors.primaryDark} />
              <Text style={styles.addStopText}>Add stop ({stops.length}/3)</Text>
            </Pressable>
          )}
          <Pressable
            onPress={() => router.push({ pathname: '/map-picker', params: { target: activeField } })}
            style={styles.mapPickBtn}>
            <Map size={14} color={EngumTheme.colors.primaryDeep} />
            <Text style={styles.addStopText}>Pick on Map</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.searchWrap}>
        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={setQuery}
          placeholder={activeField === 'pickup' ? 'Search pickup...' : activeField === 'stop' ? 'Search stop...' : 'Search destination...'}
          placeholderTextColor={EngumTheme.colors.textMuted}
        />
        {searching ? (
          <ActivityIndicator size="small" color={EngumTheme.colors.primary} />
        ) : query.length > 0 ? (
          <Pressable onPress={() => setQuery('')} hitSlop={8}>
            <X size={18} color={EngumTheme.colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      <FlatList
        data={listData}
        keyExtractor={(item) => ('placeId' in item ? item.placeId : item.id)}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          googleSuggestions.length > 0 ? (
            <Text style={styles.listSection}>Google Places Results</Text>
          ) : undefined
        }
        renderItem={({ item }) => {
          if ('placeId' in item) {
            return (
              <Pressable style={styles.resultRow} onPress={() => selectGoogleSuggestion(item)}>
                <View style={styles.resultIcon}>
                  <MapPin size={16} color={EngumTheme.colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.resultName}>{item.name}</Text>
                  <Text style={styles.resultAddr} numberOfLines={1}>{item.address}</Text>
                </View>
              </Pressable>
            );
          }

          const isFav = favorites.some((f) => f.id === item.id);
          const isRecent = recentSearches.some((r) => r.id === item.id);
          return (
            <Pressable style={styles.resultRow} onPress={() => applyPlace(item)}>
              <View style={styles.resultIcon}>
                {isFav ? <Heart size={16} color={EngumTheme.colors.primary} /> : isRecent ? <Clock size={16} color={EngumTheme.colors.textSecondary} /> : <MapPin size={16} color={EngumTheme.colors.textSecondary} />}
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.nameRow}>
                  <Text style={styles.resultName}>{item.name}</Text>
                  {item.isPickupHub && (
                    <View style={styles.hubBadge}><Text style={styles.hubBadgeText}>Pickup Hub</Text></View>
                  )}
                </View>
                <Text style={styles.resultAddr} numberOfLines={1}>{item.address}</Text>
              </View>
            </Pressable>
          );
        }}
      />

      <View style={styles.footer}>
        <PrimaryButton title="Confirm Route & See Fares" disabled={!drop} onPress={() => router.replace('/confirm-ride')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: EngumTheme.colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10 },
  iconBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: EngumTheme.colors.border, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: EngumTheme.colors.text },
  routeCard: { marginHorizontal: 16, backgroundColor: '#FFFFFF', borderRadius: 18, padding: 12, gap: 8, borderWidth: 1, borderColor: EngumTheme.colors.border, ...EngumTheme.shadow.card },
  fieldRow: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 10, paddingVertical: 9, borderRadius: 12, backgroundColor: EngumTheme.colors.background, borderWidth: 1, borderColor: 'transparent' },
  fieldActive: { backgroundColor: EngumTheme.colors.primarySoft, borderColor: EngumTheme.colors.primary },
  dotGreen: { width: 10, height: 10, borderRadius: 5, backgroundColor: EngumTheme.colors.primary },
  dotAmber: { width: 10, height: 10, borderRadius: 5, backgroundColor: EngumTheme.colors.amber },
  dotRed: { width: 10, height: 10, borderRadius: 5, backgroundColor: EngumTheme.colors.danger },
  fieldLabel: { fontSize: 10, fontWeight: '700', color: EngumTheme.colors.textMuted, textTransform: 'uppercase' },
  fieldVal: { fontSize: 14, fontWeight: '700', color: EngumTheme.colors.text },
  zoneTag: { fontSize: 11, fontWeight: '700', color: EngumTheme.colors.primaryDark },
  actionRow: { flexDirection: 'row', gap: 8 },
  addStopBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingVertical: 8, borderRadius: 10, backgroundColor: EngumTheme.colors.primarySoft },
  mapPickBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingVertical: 8, borderRadius: 10, backgroundColor: EngumTheme.colors.surfaceAlt, borderWidth: 1, borderColor: EngumTheme.colors.border },
  addStopActive: { borderWidth: 1, borderColor: EngumTheme.colors.primary },
  addStopText: { fontSize: 12, fontWeight: '700', color: EngumTheme.colors.primaryDeep },
  searchWrap: { margin: 16, marginBottom: 8, height: 48, borderRadius: 14, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: EngumTheme.colors.borderStrong, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 8 },
  searchInput: { flex: 1, fontSize: 15, color: EngumTheme.colors.text },
  listSection: { fontSize: 11, fontWeight: '800', color: EngumTheme.colors.primary, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 4 },
  list: { paddingHorizontal: 16, paddingBottom: 16 },
  resultRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: EngumTheme.colors.border },
  resultIcon: { width: 36, height: 36, borderRadius: 11, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: EngumTheme.colors.border, alignItems: 'center', justifyContent: 'center' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  resultName: { fontSize: 14, fontWeight: '700', color: EngumTheme.colors.text },
  resultAddr: { fontSize: 12, color: EngumTheme.colors.textMuted, marginTop: 2 },
  hubBadge: { backgroundColor: EngumTheme.colors.primaryMuted, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  hubBadgeText: { fontSize: 10, fontWeight: '800', color: EngumTheme.colors.primaryDeep },
  footer: { padding: 16, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: EngumTheme.colors.border },
});
