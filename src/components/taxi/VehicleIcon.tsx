import { Bike, Bus, Car, CarFront, Leaf, ShieldCheck, Sparkles, Truck } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { EngumTheme } from '@/theme/engumTaxi';
import { VehicleType } from '@/types/taxi';

interface VehicleIconProps {
  type: VehicleType;
  size?: number;
}

export function VehicleIcon({ type, size = 22 }: VehicleIconProps) {
  const isPink = type === 'pink';
  const bg = isPink
    ? EngumTheme.colors.pinkSoft
    : type === 'bike'
    ? EngumTheme.colors.infoSoft
    : EngumTheme.colors.primarySoft;
  const color = isPink
    ? EngumTheme.colors.pink
    : type === 'bike'
    ? EngumTheme.colors.info
    : EngumTheme.colors.primaryDark;

  const renderIcon = () => {
    switch (type) {
      case 'bike': return <Bike size={size} color={color} strokeWidth={2.2} />;
      case 'auto': return <Leaf size={size} color={color} strokeWidth={2.2} />;
      case 'pink': return <ShieldCheck size={size} color={color} strokeWidth={2.2} />;
      case 'traveller': return <Bus size={size} color={color} strokeWidth={2.2} />;
      case 'suv':
      case 'suv_plus': return <Truck size={size} color={color} strokeWidth={2.2} />;
      case 'book_any': return <Sparkles size={size} color={color} strokeWidth={2.2} />;
      case 'sedan': return <CarFront size={size} color={color} strokeWidth={2.2} />;
      default: return <Car size={size} color={color} strokeWidth={2.2} />;
    }
  };

  return <View style={[styles.badge, { backgroundColor: bg }]}>{renderIcon()}</View>;
}

const styles = StyleSheet.create({
  badge: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
