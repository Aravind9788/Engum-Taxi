import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Circle, Marker, Polygon, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';

import { EngumTaxiMapProps } from '@/components/taxi/EngumTaxiMap.types';
import { EngumTheme } from '@/theme/engumTaxi';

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
  onMapPress,
}: EngumTaxiMapProps) {
  const mapRef = useRef<MapView | null>(null);

  useEffect(() => {
    const coords = [
      ...(pickup ? [pickup.location] : []),
      ...(drop ? [drop.location] : []),
      ...stops.map((s) => s.location),
      ...(driverLocation ? [driverLocation] : []),
    ];
    if (coords.length >= 2 && mapRef.current) {
      mapRef.current.fitToCoordinates(coords, {
        edgePadding: { top: 48, right: 48, bottom: 48, left: 48 },
        animated: true,
      });
    } else if (mapRef.current) {
      const target = pickup?.location ?? city.center;
      mapRef.current.animateToRegion(
        {
          latitude: target.latitude,
          longitude: target.longitude,
          latitudeDelta: 0.06,
          longitudeDelta: 0.06,
        },
        350
      );
    }
  }, [city.center, driverLocation, drop, pickup, stops]);

  const initialCenter = pickup?.location ?? city.center;

  return (
    <View style={[styles.container, { height }]}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={StyleSheet.absoluteFill}
        initialRegion={{
          latitude: initialCenter.latitude,
          longitude: initialCenter.longitude,
          latitudeDelta: 0.06,
          longitudeDelta: 0.06,
        }}
        showsUserLocation
        showsMyLocationButton={false}
        onPress={(e) => onMapPress?.(e.nativeEvent.coordinate)}>
        {showPolygon && city.polygon.length >= 3 && (
          <Polygon
            coordinates={city.polygon}
            fillColor="rgba(3,150,64,0.08)"
            strokeColor="rgba(3,150,64,0.55)"
            strokeWidth={2}
          />
        )}

        {city.pickupHubs.map((hub) => (
          <Circle
            key={hub.id}
            center={hub.location}
            radius={Math.max(180, hub.radiusKm * 320)}
            fillColor="rgba(3,150,64,0.12)"
            strokeColor="rgba(3,150,64,0.65)"
            strokeWidth={1.5}
          />
        ))}

        {routePoints.length >= 2 && (
          <Polyline
            coordinates={routePoints}
            strokeColor={EngumTheme.colors.primary}
            strokeWidth={4}
            lineCap="round"
            lineJoin="round"
          />
        )}

        {nearbyCabs.map((cab) => (
          <Marker
            key={cab.id}
            coordinate={cab.location}
            title={cab.vehicleType.toUpperCase()}
            pinColor={cab.vehicleType === 'pink' ? EngumTheme.colors.pink : EngumTheme.colors.primaryDeep}
            tracksViewChanges={false}
          />
        ))}

        {stops.map((stop, idx) => (
          <Marker
            key={`stop-${idx}`}
            coordinate={stop.location}
            title={`Stop ${idx + 1}: ${stop.name}`}
            pinColor={EngumTheme.colors.amber}
            tracksViewChanges={false}
          />
        ))}

        {pickup && (
          <Marker
            coordinate={pickup.location}
            title={`Pickup: ${pickup.name}`}
            description={pickup.hubNote}
            pinColor={EngumTheme.colors.primary}
            tracksViewChanges={false}
          />
        )}

        {drop && (
          <Marker
            coordinate={drop.location}
            title={`Drop: ${drop.name}`}
            pinColor={EngumTheme.colors.danger}
            tracksViewChanges={false}
          />
        )}

        {driverLocation && (
          <Marker
            coordinate={driverLocation}
            title="Your EngumTaxi Driver"
            pinColor={EngumTheme.colors.primaryDeep}
            tracksViewChanges={false}
          />
        )}
      </MapView>

      <View style={styles.badge}>
        <View style={styles.badgeDot} />
        <Text style={styles.badgeText}>{label ?? `${city.name} • Google Maps`}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', overflow: 'hidden', backgroundColor: '#EEF6F1', position: 'relative' },
  badge: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.94)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: EngumTheme.colors.primaryMuted,
  },
  badgeDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: EngumTheme.colors.primary },
  badgeText: { fontSize: 11, fontWeight: '700', color: EngumTheme.colors.primaryDeep },
});
