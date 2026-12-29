import { router } from 'expo-router';
import {
  Award,
  Bell,
  ChevronRight,
  Edit3,
  HelpCircle,
  Info,
  Leaf,
  LogOut,
  Plus,
  RotateCcw,
  ShieldAlert,
  Trash2,
  Wallet,
  X,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/taxi/PrimaryButton';
import { useTaxiStore } from '@/store/useTaxiStore';
import { EngumTheme } from '@/theme/engumTaxi';

export default function ProfileScreen() {
  const user = useTaxiStore((s) => s.user);
  const emergencyContacts = useTaxiStore((s) => s.emergencyContacts);
  const updateProfile = useTaxiStore((s) => s.updateProfile);
  const addEmergencyContact = useTaxiStore((s) => s.addEmergencyContact);
  const removeEmergencyContact = useTaxiStore((s) => s.removeEmergencyContact);
  const signOut = useTaxiStore((s) => s.signOut);
  const resetDemoData = useTaxiStore((s) => s.resetDemoData);

  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [gender, setGender] = useState<'male' | 'female' | 'other'>(user.gender || 'male');

  const [addingSos, setAddingSos] = useState(false);
  const [sosName, setSosName] = useState('');
  const [sosPhone, setSosPhone] = useState('');

  const saveProfile = () => {
    updateProfile({ name: name.trim() || user.name, email: email.trim() || user.email, gender });
    setEditOpen(false);
  };

  const addSos = () => {
    if (!sosName.trim() || !sosPhone.trim()) return;
    addEmergencyContact({ name: sosName.trim(), phone: sosPhone.trim(), relation: 'Trusted' });
    setSosName('');
    setSosPhone('');
    setAddingSos(false);
  };

  const confirmDelete = () =>
    Alert.alert('Delete Account?', 'This resets all local Engum Taxi demo data.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          resetDemoData();
          router.replace('/onboarding');
        },
      },
    ]);

  const menuItems = [
    { label: 'Engum Wallet & Payments', icon: Wallet, route: '/wallet' as const },
    { label: 'Engum Club Loyalty Coins', icon: Award, route: '/club' as const },
    { label: 'Notifications', icon: Bell, route: '/notifications' as const },
    { label: 'Help Center, FAQ & Tickets', icon: HelpCircle, route: '/help-center' as const },
    { label: 'About, Icons & Feedback', icon: Info, route: '/about' as const },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user.name.slice(0, 2).toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{user.name}</Text>
            <Text style={styles.phone}>{user.phone}</Text>
            <Text style={styles.email}>{user.email}</Text>
          </View>
          <Pressable style={styles.editBtn} onPress={() => setEditOpen(true)}>
            <Edit3 size={16} color={EngumTheme.colors.primaryDeep} />
          </Pressable>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Wallet size={18} color={EngumTheme.colors.primary} />
            <Text style={styles.statValue}>₹{user.walletBalance}</Text>
            <Text style={styles.statLabel}>Wallet</Text>
          </View>
          <View style={styles.statCard}>
            <Award size={18} color={EngumTheme.colors.amber} />
            <Text style={styles.statValue}>{user.engumCoins}</Text>
            <Text style={styles.statLabel}>Coins</Text>
          </View>
          <View style={styles.statCard}>
            <Leaf size={18} color={EngumTheme.colors.primaryLight} />
            <Text style={styles.statValue}>{user.totalCo2SavedKg}kg</Text>
            <Text style={styles.statLabel}>CO₂ Saved</Text>
          </View>
        </View>

        <View style={styles.card}>
          {menuItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Pressable
                key={item.route}
                style={[styles.menuRow, idx > 0 && styles.rowBorder]}
                onPress={() => router.push(item.route)}>
                <View style={styles.menuIcon}>
                  <Icon size={17} color={EngumTheme.colors.primaryDark} />
                </View>
                <Text style={styles.menuLabel}>{item.label}</Text>
                <ChevronRight size={18} color={EngumTheme.colors.textMuted} />
              </Pressable>
            );
          })}
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.titleRow}>
              <ShieldAlert size={18} color={EngumTheme.colors.danger} />
              <Text style={styles.cardTitle}>SOS Emergency Contacts</Text>
            </View>
            <Pressable onPress={() => setAddingSos(!addingSos)}>
              <Plus size={20} color={EngumTheme.colors.primary} />
            </Pressable>
          </View>
          {addingSos && (
            <View style={{ gap: 8 }}>
              <TextInput style={styles.input} placeholder="Contact name" value={sosName} onChangeText={setSosName} />
              <TextInput style={styles.input} placeholder="Mobile number" keyboardType="phone-pad" value={sosPhone} onChangeText={setSosPhone} />
              <PrimaryButton title="Add Contact" onPress={addSos} />
            </View>
          )}
          {emergencyContacts.map((c) => (
            <View key={c.id} style={styles.contactRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.contactName}>{c.name} • {c.relation}</Text>
                <Text style={styles.contactPhone}>{c.phone}</Text>
              </View>
              <Pressable onPress={() => removeEmergencyContact(c.id)} hitSlop={8}>
                <Trash2 size={16} color={EngumTheme.colors.textMuted} />
              </Pressable>
            </View>
          ))}
        </View>

        <View style={styles.actions}>
          <PrimaryButton
            title="Reset Demo Data"
            variant="secondary"
            icon={<RotateCcw size={16} color={EngumTheme.colors.primaryDeep} />}
            onPress={() => {
              resetDemoData();
              router.replace('/onboarding');
            }}
          />
          <PrimaryButton
            title="Sign Out"
            variant="danger"
            icon={<LogOut size={16} color="#FFFFFF" />}
            onPress={() => {
              signOut();
              router.replace('/login');
            }}
          />
          <Pressable onPress={confirmDelete} style={styles.deleteWrap}>
            <Text style={styles.deleteText}>Delete Account</Text>
          </Pressable>
        </View>
      </ScrollView>

      <Modal visible={editOpen} transparent animationType="slide" onRequestClose={() => setEditOpen(false)}>
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.modalTitle}>Edit Profile</Text>
              <Pressable onPress={() => setEditOpen(false)}>
                <X size={20} color={EngumTheme.colors.textMuted} />
              </Pressable>
            </View>
            <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Full Name" />
            <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="Email" autoCapitalize="none" />
            <View style={styles.genderRow}>
              {(['male', 'female', 'other'] as const).map((g) => (
                <Pressable key={g} onPress={() => setGender(g)} style={[styles.genderChip, gender === g && styles.genderActive]}>
                  <Text style={[styles.genderText, gender === g && { color: '#FFFFFF' }]}>
                    {g[0].toUpperCase() + g.slice(1)}
                  </Text>
                </Pressable>
              ))}
            </View>
            <PrimaryButton title="Save Changes" onPress={saveProfile} />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: EngumTheme.colors.background },
  content: { padding: 16, gap: 13, paddingBottom: 32 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: EngumTheme.colors.primaryDeep, borderRadius: 22, padding: 16 },
  avatar: { width: 54, height: 54, borderRadius: 27, backgroundColor: '#34D399', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 19, fontWeight: '800', color: EngumTheme.colors.primaryDeep },
  name: { fontSize: 19, fontWeight: '800', color: '#FFFFFF' },
  phone: { fontSize: 12, color: '#A7F3D0', marginTop: 2 },
  email: { fontSize: 12, color: '#D1FAE5', marginTop: 1 },
  editBtn: { width: 36, height: 36, borderRadius: 12, backgroundColor: '#A7F3D0', alignItems: 'center', justifyContent: 'center' },
  statsRow: { flexDirection: 'row', gap: 10 },
  statCard: { flex: 1, backgroundColor: '#FFFFFF', borderRadius: 16, padding: 12, alignItems: 'center', gap: 4, borderWidth: 1, borderColor: EngumTheme.colors.border },
  statValue: { fontSize: 16, fontWeight: '800', color: EngumTheme.colors.text },
  statLabel: { fontSize: 11, fontWeight: '600', color: EngumTheme.colors.textMuted },
  card: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 14, gap: 8, borderWidth: 1, borderColor: EngumTheme.colors.border },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  rowBorder: { borderTopWidth: 1, borderTopColor: EngumTheme.colors.surfaceAlt },
  menuIcon: { width: 36, height: 36, borderRadius: 11, backgroundColor: EngumTheme.colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { flex: 1, fontSize: 14, fontWeight: '700', color: EngumTheme.colors.text },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 15, fontWeight: '800', color: EngumTheme.colors.text },
  input: { height: 44, borderWidth: 1, borderColor: EngumTheme.colors.borderStrong, borderRadius: 12, paddingHorizontal: 12, fontSize: 14, color: EngumTheme.colors.text },
  contactRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderTopWidth: 1, borderTopColor: EngumTheme.colors.surfaceAlt },
  contactName: { fontSize: 14, fontWeight: '700', color: EngumTheme.colors.text },
  contactPhone: { fontSize: 12, color: EngumTheme.colors.textMuted, marginTop: 2 },
  actions: { gap: 10 },
  deleteWrap: { paddingVertical: 8, alignItems: 'center' },
  deleteText: { fontSize: 13, fontWeight: '700', color: EngumTheme.colors.textMuted },
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 12 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: EngumTheme.colors.text },
  genderRow: { flexDirection: 'row', gap: 8 },
  genderChip: { flex: 1, height: 40, borderRadius: 11, borderWidth: 1, borderColor: EngumTheme.colors.borderStrong, alignItems: 'center', justifyContent: 'center' },
  genderActive: { backgroundColor: EngumTheme.colors.primaryDeep, borderColor: EngumTheme.colors.primaryDeep },
  genderText: { fontSize: 13, fontWeight: '700', color: EngumTheme.colors.text },
});
