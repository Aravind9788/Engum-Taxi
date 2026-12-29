import { router } from 'expo-router';
import { Briefcase, Home, MapPin, Plus, Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/taxi/PrimaryButton';
import { DEFAULT_CITY } from '@/data/mockCities';
import { useTaxiStore } from '@/store/useTaxiStore';
import { EngumTheme } from '@/theme/engumTaxi';

export default function FavoritesScreen() {
  const favorites = useTaxiStore((s) => s.favorites);
  const addFavorite = useTaxiStore((s) => s.addFavorite);
  const removeFavorite = useTaxiStore((s) => s.removeFavorite);
  const setDrop = useTaxiStore((s) => s.setDrop);

  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');

  const handleSave = () => {
    if (!name.trim() || !address.trim()) return;
    addFavorite({
      id: `fav-${Date.now()}`,
      name: name.trim(),
      address: address.trim(),
      category: 'saved',
      location: {
        latitude: DEFAULT_CITY.center.latitude + (Math.random() - 0.5) * 0.04,
        longitude: DEFAULT_CITY.center.longitude + (Math.random() - 0.5) * 0.04,
      },
      citySlug: DEFAULT_CITY.slug,
    });
    setName('');
    setAddress('');
    setAdding(false);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Saved Places</Text>
          <Text style={styles.sub}>One-tap booking to your frequent spots</Text>
        </View>
        <Pressable style={styles.addBtn} onPress={() => setAdding(!adding)}>
          <Plus size={18} color="#FFFFFF" />
        </Pressable>
      </View>

      {adding && (
        <View style={styles.formCard}>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Label (e.g. Gym, Parents House)"
            placeholderTextColor={EngumTheme.colors.textMuted}
          />
          <TextInput
            style={styles.input}
            value={address}
            onChangeText={setAddress}
            placeholder="Full street address or landmark"
            placeholderTextColor={EngumTheme.colors.textMuted}
          />
          <PrimaryButton title="Save Place" onPress={handleSave} />
        </View>
      )}

      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => {
              setDrop(item);
              router.push('/confirm-ride');
            }}>
            <View style={styles.icon}>
              {item.category === 'home' ? (
                <Home size={18} color={EngumTheme.colors.primaryDark} />
              ) : item.category === 'work' ? (
                <Briefcase size={18} color={EngumTheme.colors.primaryDark} />
              ) : (
                <MapPin size={18} color={EngumTheme.colors.primaryDark} />
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.addr} numberOfLines={2}>
                {item.address}
              </Text>
            </View>
            <Pressable onPress={() => removeFavorite(item.id)} hitSlop={10}>
              <Trash2 size={18} color={EngumTheme.colors.textMuted} />
            </Pressable>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: EngumTheme.colors.background },
  header: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { fontSize: 26, fontWeight: '800', color: EngumTheme.colors.text },
  sub: { fontSize: 13, color: EngumTheme.colors.textMuted, marginTop: 2 },
  addBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: EngumTheme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: EngumTheme.colors.primaryMuted,
  },
  input: {
    height: 46,
    borderWidth: 1,
    borderColor: EngumTheme.colors.borderStrong,
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 14,
    color: EngumTheme.colors.text,
  },
  list: { paddingHorizontal: 16, gap: 10, paddingBottom: 24 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: EngumTheme.colors.border,
  },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: EngumTheme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontSize: 15, fontWeight: '800', color: EngumTheme.colors.text },
  addr: { fontSize: 12, color: EngumTheme.colors.textMuted, marginTop: 2 },
});
