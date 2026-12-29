import { Phone, ShieldAlert, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '@/components/taxi/PrimaryButton';
import { useTaxiStore } from '@/store/useTaxiStore';
import { EngumTheme } from '@/theme/engumTaxi';

interface SosModalProps {
  visible: boolean;
  onClose: () => void;
}

export function SosModal({ visible, onClose }: SosModalProps) {
  const emergencyContacts = useTaxiStore((s) => s.emergencyContacts);
  const [alertSent, setAlertSent] = useState(false);

  const handleClose = () => {
    setAlertSent(false);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.iconCircle}>
              <ShieldAlert size={24} color={EngumTheme.colors.danger} />
            </View>
            <Pressable onPress={handleClose} hitSlop={10}>
              <X size={22} color={EngumTheme.colors.textMuted} />
            </Pressable>
          </View>
          <Text style={styles.title}>
            {alertSent ? 'Safety Alert Dispatched' : 'Emergency SOS'}
          </Text>
          <Text style={styles.desc}>
            {alertSent
              ? 'Demo simulation: your live route and booking details were shared with your emergency contacts and the Engum Taxi safety desk.'
              : 'Share your live location immediately with Engum Taxi safety support and your saved emergency contacts.'}
          </Text>
          {emergencyContacts.length > 0 && (
            <View style={styles.contactBox}>
              <Text style={styles.contactLabel}>Emergency Contacts</Text>
              {emergencyContacts.map((c) => (
                <View key={c.id} style={styles.contactRow}>
                  <Phone size={15} color={EngumTheme.colors.primaryDark} />
                  <Text style={styles.contactName}>{c.name} ({c.relation})</Text>
                  <Text style={styles.contactPhone}>{c.phone}</Text>
                </View>
              ))}
            </View>
          )}
          <View style={styles.actions}>
            {!alertSent ? (
              <PrimaryButton title="Trigger SOS Alert" variant="danger" onPress={() => setAlertSent(true)} />
            ) : (
              <PrimaryButton title="I am Safe — Close" onPress={handleClose} />
            )}
            <PrimaryButton title="Cancel" variant="ghost" onPress={handleClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'center', padding: 20 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 22, padding: 20, gap: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  iconCircle: { width: 48, height: 48, borderRadius: 24, backgroundColor: EngumTheme.colors.dangerSoft, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 20, fontWeight: '800', color: EngumTheme.colors.text },
  desc: { fontSize: 14, lineHeight: 20, color: EngumTheme.colors.textSecondary },
  contactBox: { backgroundColor: EngumTheme.colors.surfaceAlt, borderRadius: 14, padding: 12, gap: 8 },
  contactLabel: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', color: EngumTheme.colors.textMuted, letterSpacing: 0.6 },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  contactName: { flex: 1, fontSize: 13, fontWeight: '600', color: EngumTheme.colors.text },
  contactPhone: { fontSize: 12, color: EngumTheme.colors.textSecondary },
  actions: { marginTop: 4, gap: 4 },
});
