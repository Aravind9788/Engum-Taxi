import { router } from 'expo-router';
import { ArrowLeft, Bell, CheckCheck } from 'lucide-react-native';
import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTaxiStore } from '@/store/useTaxiStore';
import { EngumTheme } from '@/theme/engumTaxi';

export default function NotificationsScreen() {
  const notifications = useTaxiStore((s) => s.notifications);
  const markAllRead = useTaxiStore((s) => s.markAllNotificationsRead);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
          <ArrowLeft size={20} color={EngumTheme.colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Notifications</Text>
        <Pressable onPress={markAllRead} style={styles.markBtn}>
          <CheckCheck size={16} color={EngumTheme.colors.primary} />
          <Text style={styles.markText}>Read all</Text>
        </Pressable>
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={[styles.card, !item.read && styles.unread]}>
            <View style={styles.iconWrap}>
              <Bell size={17} color={EngumTheme.colors.primaryDark} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.body}>{item.body}</Text>
              <Text style={styles.date}>{new Date(item.createdAt).toLocaleString()}</Text>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: EngumTheme.colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: EngumTheme.colors.border },
  iconBtn: { width: 38, height: 38, borderRadius: 11, backgroundColor: EngumTheme.colors.background, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '800', color: EngumTheme.colors.text },
  markBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  markText: { fontSize: 12, fontWeight: '700', color: EngumTheme.colors.primary },
  list: { padding: 16, gap: 10 },
  card: { flexDirection: 'row', gap: 12, backgroundColor: '#FFFFFF', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: EngumTheme.colors.border },
  unread: { backgroundColor: EngumTheme.colors.primarySoft, borderColor: EngumTheme.colors.primaryMuted },
  iconWrap: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: EngumTheme.colors.primaryMuted },
  title: { fontSize: 14, fontWeight: '800', color: EngumTheme.colors.text },
  body: { fontSize: 13, color: EngumTheme.colors.textSecondary, marginTop: 2 },
  date: { fontSize: 11, color: EngumTheme.colors.textMuted, marginTop: 4 },
});
