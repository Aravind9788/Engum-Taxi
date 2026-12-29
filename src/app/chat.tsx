import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, CheckCheck, Mic, Send } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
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

import { QUICK_CHAT_REPLIES } from '@/data/mockCities';
import { backendApi, connectTripSocket, isLiveBackendToken, mapBackendMessage } from '@/services/backendApi';
import { useTaxiStore } from '@/store/useTaxiStore';
import { EngumTheme } from '@/theme/engumTaxi';

export default function TripChatScreen() {
  const { bookingId } = useLocalSearchParams<{ bookingId?: string }>();
  const activeBooking = useTaxiStore((s) => s.activeBooking);
  const allMessages = useTaxiStore((s) => s.chatMessages);
  const sendChatMessage = useTaxiStore((s) => s.sendChatMessage);
  const appendIncomingChatMessage = useTaxiStore((s) => s.appendIncomingChatMessage);

  const id = bookingId ?? activeBooking?.id ?? 'demo';
  const messages = useMemo(() => allMessages.filter((m) => m.bookingId === id), [allMessages, id]);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (!isLiveBackendToken() || id === 'demo') return;
    void backendApi.listMessages(id).then((rows) => {
      if (rows) rows.forEach((r) => appendIncomingChatMessage(mapBackendMessage(r)));
    });
    return connectTripSocket(id, (event) => {
      if (event.type === 'chat.message') {
        appendIncomingChatMessage(mapBackendMessage(event.message));
      }
    });
  }, [appendIncomingChatMessage, id]);

  const sendText = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    sendChatMessage(id, trimmed);
    setDraft('');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.iconBtn}>
            <ArrowLeft size={20} color={EngumTheme.colors.text} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{activeBooking?.driver?.name ?? 'Driver Chat'}</Text>
            <Text style={styles.sub}>{id} • Online</Text>
          </View>
        </View>

        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const mine = item.sender === 'rider';
            return (
              <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
                <View style={styles.msgRow}>
                  {item.voiceDurationSec ? (
                    <Mic size={14} color={mine ? '#FFFFFF' : EngumTheme.colors.primaryDark} />
                  ) : null}
                  <Text style={[styles.msgText, mine && { color: '#FFFFFF' }]}>
                    {item.voiceDurationSec ? `Voice message (${item.voiceDurationSec}s)` : item.text}
                  </Text>
                </View>
                <View style={styles.meta}>
                  <Text style={[styles.time, mine && { color: '#A7F3D0' }]}>
                    {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                  {mine && <CheckCheck size={12} color="#A7F3D0" />}
                </View>
              </View>
            );
          }}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickRow} style={styles.quickWrap}>
          {QUICK_CHAT_REPLIES.map((reply) => (
            <Pressable key={reply} style={styles.quickChip} onPress={() => sendText(reply)}>
              <Text style={styles.quickText}>{reply}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.composer}>
          <Pressable
            style={styles.micBtn}
            onPress={() => sendChatMessage(id, 'Voice note', 5)}>
            <Mic size={18} color={EngumTheme.colors.primaryDark} />
          </Pressable>
          <TextInput
            style={styles.input}
            value={draft}
            onChangeText={setDraft}
            placeholder="Message driver..."
            placeholderTextColor={EngumTheme.colors.textMuted}
          />
          <Pressable style={styles.sendBtn} onPress={() => sendText(draft)}>
            <Send size={17} color="#FFFFFF" />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: EngumTheme.colors.background },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: EngumTheme.colors.border },
  iconBtn: { width: 38, height: 38, borderRadius: 11, backgroundColor: EngumTheme.colors.background, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 16, fontWeight: '800', color: EngumTheme.colors.text },
  sub: { fontSize: 11, color: EngumTheme.colors.primary, fontWeight: '600' },
  list: { padding: 14, gap: 10 },
  bubble: { maxWidth: '80%', borderRadius: 16, paddingHorizontal: 13, paddingVertical: 9, gap: 4 },
  mine: { alignSelf: 'flex-end', backgroundColor: EngumTheme.colors.primaryDeep, borderBottomRightRadius: 4 },
  theirs: { alignSelf: 'flex-start', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: EngumTheme.colors.border, borderBottomLeftRadius: 4 },
  msgRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  msgText: { fontSize: 14, color: EngumTheme.colors.text },
  meta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4 },
  time: { fontSize: 10, color: EngumTheme.colors.textMuted },
  quickWrap: { maxHeight: 46 },
  quickRow: { paddingHorizontal: 14, gap: 8, alignItems: 'center' },
  quickChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: EngumTheme.colors.primarySoft, borderWidth: 1, borderColor: EngumTheme.colors.primaryMuted },
  quickText: { fontSize: 12, fontWeight: '700', color: EngumTheme.colors.primaryDeep },
  composer: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: EngumTheme.colors.border },
  micBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: EngumTheme.colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, height: 42, borderRadius: 21, backgroundColor: EngumTheme.colors.background, paddingHorizontal: 14, fontSize: 14, color: EngumTheme.colors.text },
  sendBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: EngumTheme.colors.primary, alignItems: 'center', justifyContent: 'center' },
});
