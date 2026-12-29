import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { ArrowLeft, ChevronDown, ChevronUp, ImagePlus, Mail, Phone, Plus, Send, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/taxi/PrimaryButton';
import { DEFAULT_CITY, FAQ_ITEMS, SUPPORT_CATEGORIES } from '@/data/mockCities';
import { backendApi, isLiveBackendToken } from '@/services/backendApi';
import { useTaxiStore } from '@/store/useTaxiStore';
import { EngumTheme } from '@/theme/engumTaxi';
import { SupportTicket } from '@/types/taxi';

export default function HelpCenterScreen() {
  const tickets = useTaxiStore((s) => s.supportTickets);
  const createTicket = useTaxiStore((s) => s.createSupportTicket);
  const replyToTicket = useTaxiStore((s) => s.replyToTicket);
  const syncFromBackend = useTaxiStore((s) => s.syncFromBackend);

  useEffect(() => {
    void syncFromBackend();
  }, [syncFromBackend]);

  const [tab, setTab] = useState<'faq' | 'tickets'>('faq');
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);
  const [newModal, setNewModal] = useState(false);
  const [category, setCategory] = useState(SUPPORT_CATEGORIES[0]);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [attachmentUri, setAttachmentUri] = useState<string | undefined>(undefined);
  const [activeTicket, setActiveTicket] = useState<SupportTicket | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replyAttachment, setReplyAttachment] = useState<string | undefined>(undefined);

  const pickImage = async (onPicked: (uri: string) => void) => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.7,
      base64: true,
    });
    const asset = result.assets?.[0];
    if (result.canceled || !asset?.uri) return;
    if (isLiveBackendToken() && asset.base64) {
      const up = await backendApi.uploadFileBase64(asset.fileName ?? 'ticket.jpg', asset.mimeType ?? 'image/jpeg', asset.base64);
      if (up?.url) {
        onPicked(up.url);
        return;
      }
    }
    onPicked(asset.uri);
  };

  const submitTicket = () => {
    if (!subject.trim() || !body.trim()) return;
    createTicket(category, subject.trim(), body.trim(), undefined, attachmentUri);
    setSubject('');
    setBody('');
    setAttachmentUri(undefined);
    setNewModal(false);
    setTab('tickets');
  };

  const liveActiveTicket = activeTicket
    ? tickets.find((t) => t.id === activeTicket.id) ?? activeTicket
    : null;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
          <ArrowLeft size={20} color={EngumTheme.colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Help Center</Text>
        <Pressable onPress={() => setNewModal(true)} style={styles.addBtn}>
          <Plus size={18} color="#FFFFFF" />
        </Pressable>
      </View>

      <View style={styles.contactStrip}>
        <Pressable style={styles.contactPill} onPress={() => Alert.alert('Call Support', DEFAULT_CITY.supportPhone)}>
          <Phone size={15} color={EngumTheme.colors.primaryDark} />
          <Text style={styles.contactText}>Call Support</Text>
        </Pressable>
        <Pressable style={styles.contactPill} onPress={() => Alert.alert('Email Support', 'support@engumtaxi.demo')}>
          <Mail size={15} color={EngumTheme.colors.primaryDark} />
          <Text style={styles.contactText}>Email Us</Text>
        </Pressable>
      </View>

      <View style={styles.tabs}>
        {(['faq', 'tickets'] as const).map((t) => (
          <Pressable key={t} onPress={() => setTab(t)} style={[styles.tabBtn, tab === t && styles.tabActive]}>
            <Text style={[styles.tabText, tab === t && { color: '#FFFFFF' }]}>
              {t === 'faq' ? 'FAQs' : `My Tickets (${tickets.length})`}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {tab === 'faq'
          ? FAQ_ITEMS.map((faq) => {
              const open = openFaqId === faq.id;
              return (
                <Pressable key={faq.id} style={styles.card} onPress={() => setOpenFaqId(open ? null : faq.id)}>
                  <View style={styles.faqHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.faqCat}>{faq.category}</Text>
                      <Text style={styles.faqQ}>{faq.question}</Text>
                    </View>
                    {open ? <ChevronUp size={18} color={EngumTheme.colors.primary} /> : <ChevronDown size={18} color={EngumTheme.colors.textMuted} />}
                  </View>
                  {open && <Text style={styles.faqA}>{faq.answer}</Text>}
                </Pressable>
              );
            })
          : tickets.map((t) => (
              <Pressable key={t.id} style={styles.card} onPress={() => setActiveTicket(t)}>
                <View style={styles.faqHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.faqCat}>{t.id} • {t.category}</Text>
                    <Text style={styles.faqQ}>{t.subject}</Text>
                  </View>
                  <View style={styles.statusPill}>
                    <Text style={styles.statusText}>{t.status}</Text>
                  </View>
                </View>
                <Text style={styles.faqA} numberOfLines={2}>
                  {t.messages[t.messages.length - 1]?.text}
                </Text>
              </Pressable>
            ))}
      </ScrollView>

      {/* New Ticket Modal */}
      <Modal visible={newModal} transparent animationType="slide" onRequestClose={() => setNewModal(false)}>
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <View style={styles.faqHeader}>
              <Text style={styles.modalTitle}>Raise Support Ticket</Text>
              <Pressable onPress={() => setNewModal(false)}><X size={20} color={EngumTheme.colors.textMuted} /></Pressable>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
              {SUPPORT_CATEGORIES.map((c) => (
                <Pressable key={c} onPress={() => setCategory(c)} style={[styles.catChip, category === c && styles.catActive]}>
                  <Text style={[styles.catText, category === c && { color: '#FFFFFF' }]}>{c}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <TextInput style={styles.input} placeholder="Subject" value={subject} onChangeText={setSubject} />
            <TextInput style={[styles.input, { height: 86, textAlignVertical: 'top' }]} placeholder="Describe your issue..." value={body} onChangeText={setBody} multiline />
            <View style={styles.attachRow}>
              <Pressable style={styles.attachBtn} onPress={() => pickImage(setAttachmentUri)}>
                <ImagePlus size={16} color={EngumTheme.colors.primaryDark} />
                <Text style={styles.attachText}>{attachmentUri ? 'Change Photo' : 'Attach Screenshot'}</Text>
              </Pressable>
              {attachmentUri && (
                <View style={styles.thumbWrap}>
                  <Image source={{ uri: attachmentUri }} style={styles.thumb} />
                  <Pressable style={styles.thumbRemove} onPress={() => setAttachmentUri(undefined)}>
                    <X size={10} color="#FFFFFF" />
                  </Pressable>
                </View>
              )}
            </View>
            <PrimaryButton title="Submit Ticket" onPress={submitTicket} />
          </View>
        </View>
      </Modal>

      {/* Ticket Thread Modal */}
      <Modal visible={Boolean(liveActiveTicket)} transparent animationType="slide" onRequestClose={() => setActiveTicket(null)}>
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <View style={styles.faqHeader}>
              <Text style={styles.modalTitle}>{liveActiveTicket?.subject}</Text>
              <Pressable onPress={() => setActiveTicket(null)}><X size={20} color={EngumTheme.colors.textMuted} /></Pressable>
            </View>
            <ScrollView style={{ maxHeight: 260 }} contentContainerStyle={{ gap: 8 }}>
              {liveActiveTicket?.messages.map((m) => (
                <View key={m.id} style={[styles.threadMsg, m.sender === 'user' ? styles.threadUser : styles.threadSupport]}>
                  {m.attachmentUri && <Image source={{ uri: m.attachmentUri }} style={styles.msgImage} />}
                  <Text style={[styles.threadText, m.sender === 'user' && { color: '#FFFFFF' }]}>{m.text}</Text>
                </View>
              ))}
            </ScrollView>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <Pressable style={styles.imgIconBtn} onPress={() => pickImage(setReplyAttachment)}>
                <ImagePlus size={18} color={replyAttachment ? EngumTheme.colors.primary : EngumTheme.colors.textMuted} />
              </Pressable>
              <TextInput style={[styles.input, { flex: 1 }]} placeholder="Reply..." value={replyText} onChangeText={setReplyText} />
              <Pressable
                style={styles.sendBtn}
                onPress={() => {
                  if (liveActiveTicket && (replyText.trim() || replyAttachment)) {
                    replyToTicket(liveActiveTicket.id, replyText.trim() || 'Attached image', replyAttachment);
                    setReplyText('');
                    setReplyAttachment(undefined);
                  }
                }}>
                <Send size={17} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: EngumTheme.colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: EngumTheme.colors.border },
  iconBtn: { width: 38, height: 38, borderRadius: 11, backgroundColor: EngumTheme.colors.background, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '800', color: EngumTheme.colors.text },
  addBtn: { width: 38, height: 38, borderRadius: 11, backgroundColor: EngumTheme.colors.primary, alignItems: 'center', justifyContent: 'center' },
  contactStrip: { flexDirection: 'row', gap: 10, padding: 14, paddingBottom: 6 },
  contactPill: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 42, borderRadius: 12, backgroundColor: EngumTheme.colors.primarySoft, borderWidth: 1, borderColor: EngumTheme.colors.primaryMuted },
  contactText: { fontSize: 13, fontWeight: '700', color: EngumTheme.colors.primaryDeep },
  tabs: { flexDirection: 'row', gap: 8, paddingHorizontal: 14, paddingVertical: 8 },
  tabBtn: { flex: 1, height: 38, borderRadius: 999, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: EngumTheme.colors.border, alignItems: 'center', justifyContent: 'center' },
  tabActive: { backgroundColor: EngumTheme.colors.primaryDeep, borderColor: EngumTheme.colors.primaryDeep },
  tabText: { fontSize: 13, fontWeight: '700', color: EngumTheme.colors.textSecondary },
  content: { padding: 14, gap: 10, paddingBottom: 24 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 14, gap: 6, borderWidth: 1, borderColor: EngumTheme.colors.border },
  faqHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  faqCat: { fontSize: 10, fontWeight: '800', color: EngumTheme.colors.primary, textTransform: 'uppercase' },
  faqQ: { fontSize: 14, fontWeight: '700', color: EngumTheme.colors.text, marginTop: 2 },
  faqA: { fontSize: 13, lineHeight: 19, color: EngumTheme.colors.textSecondary },
  statusPill: { backgroundColor: EngumTheme.colors.primarySoft, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  statusText: { fontSize: 10, fontWeight: '800', color: EngumTheme.colors.primaryDeep },
  backdrop: { flex: 1, backgroundColor: 'rgba(26,35,44,0.5)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 12 },
  modalTitle: { fontSize: 17, fontWeight: '800', color: EngumTheme.colors.text },
  catChip: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: 999, backgroundColor: EngumTheme.colors.background, borderWidth: 1, borderColor: EngumTheme.colors.border },
  catActive: { backgroundColor: EngumTheme.colors.primaryDeep, borderColor: EngumTheme.colors.primaryDeep },
  catText: { fontSize: 12, fontWeight: '700', color: EngumTheme.colors.textSecondary },
  input: { borderWidth: 1, borderColor: EngumTheme.colors.borderStrong, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 },
  attachRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  attachBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 11, backgroundColor: EngumTheme.colors.primarySoft, borderWidth: 1, borderColor: EngumTheme.colors.primaryMuted },
  attachText: { fontSize: 12, fontWeight: '700', color: EngumTheme.colors.primaryDeep },
  thumbWrap: { position: 'relative' },
  thumb: { width: 44, height: 44, borderRadius: 8 },
  thumbRemove: { position: 'absolute', top: -5, right: -5, width: 18, height: 18, borderRadius: 9, backgroundColor: EngumTheme.colors.danger, alignItems: 'center', justifyContent: 'center' },
  threadMsg: { maxWidth: '85%', borderRadius: 14, padding: 10, gap: 6 },
  threadUser: { alignSelf: 'flex-end', backgroundColor: EngumTheme.colors.primaryDeep },
  threadSupport: { alignSelf: 'flex-start', backgroundColor: EngumTheme.colors.surfaceAlt },
  msgImage: { width: 170, height: 110, borderRadius: 10 },
  threadText: { fontSize: 13, color: EngumTheme.colors.text },
  imgIconBtn: { width: 42, height: 42, borderRadius: 12, backgroundColor: EngumTheme.colors.background, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: EngumTheme.colors.border },
  sendBtn: { width: 44, height: 44, borderRadius: 12, backgroundColor: EngumTheme.colors.primary, alignItems: 'center', justifyContent: 'center' },
});
