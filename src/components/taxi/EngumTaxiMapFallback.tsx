import React, { useMemo, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Polygon, Polyline, Rect } from 'react-native-svg';

import { EngumTaxiMapProps } from '@/components/taxi/EngumTaxiMap.types';
import { EngumTheme } from '@/theme/engumTaxi';
import { LatLng } from '@/types/taxi';

export function EngumTaxiMap({
  city,
  pickup,
  drop,
  stops = [],
  routePoints = [],
  nearbyCabs = [],
  driverLocation,
  showPolygon = true,
  height = 360,
  label,
}: EngumTaxiMapProps) {
  const [size, setSize] = useState({ width: 390, height });

  const handleLayout = (e: LayoutChangeEvent) => {
    const { width, height: h } = e.nativeEvent.layout;
    if (width > 0 && h > 0) setSize({ width, height: h });
  };

  const bounds = useMemo(() => {
    const pts: LatLng[] = [
      ...(pickup ? [pickup.location] : []),
      ...(drop ? [drop.location] : []),
      ...stops.map((s) => s.location),
      ...routePoints,
      ...(driverLocation ? [driverLocation] : []),
    ];
    if (pts.length < 2) pts.push(...city.polygon);

    let minLat = Infinity, maxLat = -Infinity, minLng = Infinity, maxLng = -Infinity;
    for (const p of pts) {
      minLat = Math.min(minLat, p.latitude);
      maxLat = Math.max(maxLat, p.latitude);
      minLng = Math.min(minLng, p.longitude);
      maxLng = Math.max(maxLng, p.longitude);
    }
    const latSpan = Math.max(0.025, maxLat - minLat);
    const lngSpan = Math.max(0.025, maxLng - minLng);
    return {
      minLat: minLat - latSpan * 0.24,
      maxLat: maxLat + latSpan * 0.24,
      minLng: minLng - lngSpan * 0.22,
      maxLng: maxLng + lngSpan * 0.22,
    };
  }, [city.polygon, driverLocation, drop, pickup, routePoints, stops]);

  const project = (pt: LatLng) => ({
    x: ((pt.longitude - bounds.minLng) / Math.max(0.0001, bounds.maxLng - bounds.minLng)) * size.width,
    y: (1 - (pt.latitude - bounds.minLat) / Math.max(0.0001, bounds.maxLat - bounds.minLat)) * size.height,
  });

  const toList = (pts: LatLng[]) => pts.map((p) => {
    const q = project(p);
    return `${q.x.toFixed(1)},${q.y.toFixed(1)}`;
  }).join(' ');

  const pickupPt = pickup ? project(pickup.location) : null;
  const dropPt = drop ? project(drop.location) : null;
  const driverPt = driverLocation ? project(driverLocation) : null;

  return (
    <View style={[styles.container, { height }]} onLayout={handleLayout}>
      <Svg width={size.width} height={size.height}>
        <Rect x={0} y={0} width={size.width} height={size.height} fill="#EEF6F1" />
        <Rect x={size.width * 0.08} y={size.height * 0.14} width={size.width * 0.22} height={size.height * 0.18} rx={18} fill="#DCF1E4" />
        <Path d={`M 0 ${size.height * 0.72} Q ${size.width * 0.35} ${size.height * 0.58}, ${size.width * 0.65} ${size.height * 0.8} T ${size.width} ${size.height * 0.66}`} fill="none" stroke="#CBE8F4" strokeWidth={12} strokeLinecap="round" />
        {[0.2, 0.4, 0.6, 0.8].map((t, i) => (
          <Line key={`h-${i}`} x1={0} y1={size.height * t} x2={size.width} y2={size.height * t + (i % 2 ? -12 : 12)} stroke="#FFFFFF" strokeWidth={i === 1 ? 6 : 4} />
        ))}
        {[0.2, 0.45, 0.7, 0.88].map((t, i) => (
          <Line key={`v-${i}`} x1={size.width * t} y1={0} x2={size.width * t + (i % 2 ? 16 : -14)} y2={size.height} stroke="#FFFFFF" strokeWidth={i === 1 ? 6 : 4} />
        ))}
        {showPolygon && (
          <Polygon points={toList(city.polygon)} fill="rgba(3,150,64,0.08)" stroke="rgba(3,150,64,0.45)" strokeWidth={2} strokeDasharray="6,6" />
        )}
        {routePoints.length >= 2 && (
          <Polyline points={toList(routePoints)} fill="none" stroke={EngumTheme.colors.primary} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
        )}
        {nearbyCabs.map((c) => {
          const cp = project(c.location);
          return <Circle key={c.id} cx={cp.x} cy={cp.y} r={5} fill={c.vehicleType === 'pink' ? EngumTheme.colors.pink : EngumTheme.colors.primaryDeep} stroke="#FFFFFF" strokeWidth={1.5} />;
        })}
        {stops.map((s, i) => {
          const sp = project(s.location);
          return <Circle key={`st-${i}`} cx={sp.x} cy={sp.y} r={7} fill={EngumTheme.colors.amber} stroke="#FFFFFF" strokeWidth={2} />;
        })}
        {pickupPt && (
          <G>
            <Circle cx={pickupPt.x} cy={pickupPt.y} r={14} fill="rgba(3,150,64,0.22)" />
            <Circle cx={pickupPt.x} cy={pickupPt.y} r={7} fill={EngumTheme.colors.primary} stroke="#FFFFFF" strokeWidth={2.5} />
          </G>
        )}
        {dropPt && (
          <G>
            <Circle cx={dropPt.x} cy={dropPt.y} r={14} fill="rgba(220,38,38,0.18)" />
            <Circle cx={dropPt.x} cy={dropPt.y} r={7} fill={EngumTheme.colors.danger} stroke="#FFFFFF" strokeWidth={2.5} />
          </G>
        )}
        {driverPt && <Circle cx={driverPt.x} cy={driverPt.y} r={9} fill={EngumTheme.colors.primaryDeep} stroke="#FFFFFF" strokeWidth={3} />}
      </Svg>
      <View style={styles.badge}>
        <View style={styles.badgeDot} />
        <Text style={styles.badgeText}>{label ?? `${city.name} • Fallback Map`}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', overflow: 'hidden', backgroundColor: '#EEF6F1', position: 'relative' },
  badge: { position: 'absolute', bottom: 12, left: 12, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.94)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 1, borderColor: EngumTheme.colors.primaryMuted },
  badgeDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: EngumTheme.colors.amber },
  badgeText: { fontSize: 11, fontWeight: '700', color: EngumTheme.colors.primaryDeep },
});
