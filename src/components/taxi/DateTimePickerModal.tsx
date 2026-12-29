import { X } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '@/components/taxi/PrimaryButton';
import { EngumTheme } from '@/theme/engumTaxi';

interface DateTimePickerModalProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  onConfirm: (formattedLabel: string) => void;
}

const HOURS = ['06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22'];
const MINUTES = ['00', '15', '30', '45'];

export function DateTimePickerModal({
  visible,
  title,
  onClose,
  onConfirm,
}: DateTimePickerModalProps) {
  const days = useMemo(() => {
    const out: Array<{ key: string; label: string }> = [];
    for (let i = 0; i < 14; i++) {
      const d = new Date(Date.now() + i * 86400000);
      const label =
        i === 0
          ? 'Today'
          : i === 1
          ? 'Tomorrow'
          : d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
      out.push({ key: String(i), label });
    }
    return out;
  }, []);

  const [dayIdx, setDayIdx] = useState(0);
  const [hour, setHour] = useState('09');
  const [minute, setMinute] = useState('00');

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <X size={20} color={EngumTheme.colors.textMuted} />
            </Pressable>
          </View>

          <Text style={styles.label}>Select Date</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
            {days.map((d, i) => {
              const active = i === dayIdx;
              return (
                <Pressable key={d.key} onPress={() => setDayIdx(i)} style={[styles.chip, active && styles.chipActive]}>
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{d.label}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <Text style={styles.label}>Select Hour</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
            {HOURS.map((h) => {
              const active = h === hour;
              return (
                <Pressable key={h} onPress={() => setHour(h)} style={[styles.timeChip, active && styles.chipActive]}>
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{h}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <Text style={styles.label}>Select Minute</Text>
          <View style={styles.row}>
            {MINUTES.map((m) => {
              const active = m === minute;
              return (
                <Pressable key={m} onPress={() => setMinute(m)} style={[styles.timeChip, { flex: 1 }, active && styles.chipActive]}>
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>:{m}</Text>
                </Pressable>
              );
            })}
          </View>

          <PrimaryButton
            title={`Confirm • ${days[dayIdx].label}, ${hour}:${minute}`}
            onPress={() => {
              onConfirm(`${days[dayIdx].label}, ${hour}:${minute}`);
              onClose();
            }}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(26,35,44,0.52)', justifyContent: 'flex-end' },
  card: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 18, fontWeight: '800', color: EngumTheme.colors.text },
  label: { fontSize: 11, fontWeight: '700', color: EngumTheme.colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.4 },
  row: { flexDirection: 'row', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 12, backgroundColor: EngumTheme.colors.background, borderWidth: 1, borderColor: EngumTheme.colors.border },
  timeChip: { minWidth: 48, alignItems: 'center', paddingHorizontal: 10, paddingVertical: 9, borderRadius: 12, backgroundColor: EngumTheme.colors.background, borderWidth: 1, borderColor: EngumTheme.colors.border },
  chipActive: { backgroundColor: EngumTheme.colors.primaryDeep, borderColor: EngumTheme.colors.primaryDeep },
  chipText: { fontSize: 13, fontWeight: '700', color: EngumTheme.colors.text },
  chipTextActive: { color: '#FFFFFF' },
});
