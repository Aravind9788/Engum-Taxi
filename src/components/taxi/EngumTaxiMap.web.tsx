import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { EngumTaxiMap as FallbackMap } from '@/components/taxi/EngumTaxiMapFallback';
import { EngumTaxiMapProps } from '@/components/taxi/EngumTaxiMap.types';
import { EngumTheme } from '@/theme/engumTaxi';

const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? '';
const SCRIPT_ID = 'engum-google-maps-sdk';

let googleMapsLoader: Promise<any> | null = null;

function loadGoogleMaps(apiKey: string): Promise<any> {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  const win = window as any;
  if (win.google?.maps) return Promise.resolve(win.google.maps);
  if (googleMapsLoader) return googleMapsLoader;

  googleMapsLoader = new Promise((resolve, reject) => {
    const existing = document.getElementById(SCRIPT_ID);
    if (existing) {
      existing.addEventListener('load', () => resolve(win.google?.maps));
      existing.addEventListener('error', () => reject(new Error('Google Maps failed to load')));
      return;
    }

    win.gm_authFailure = () => reject(new Error('Google Maps API key auth error'));

    const script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (win.google?.maps) resolve(win.google.maps);
      else reject(new Error('Google Maps SDK unavailable'));
    };
    script.onerror = () => reject(new Error('Network error loading Google Maps'));
    document.head.appendChild(script);
  });

  return googleMapsLoader;
}

export function EngumTaxiMap(props: EngumTaxiMapProps) {
  const {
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
  } = props;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const overlaysRef = useRef<any[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(API_KEY ? 'loading' : 'error');
  const [errorMsg, setErrorMsg] = useState<string>(API_KEY ? '' : 'Missing API key');

  useEffect(() => {
    if (!API_KEY) return;
    let active = true;

    loadGoogleMaps(API_KEY)
      .then((maps) => {
        if (!active || !containerRef.current) return;
        const center = pickup?.location ?? city.center;
        const map = new maps.Map(containerRef.current, {
          center: { lat: center.latitude, lng: center.longitude },
          zoom: 13,
          disableDefaultUI: true,
          zoomControl: true,
          clickableIcons: false,
        });
        if (onMapPress) {
          map.addListener('click', (e: any) => {
            if (!e.latLng) return;
            onMapPress({ latitude: e.latLng.lat(), longitude: e.latLng.lng() });
          });
        }
        mapRef.current = map;
        setStatus('ready');
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(err?.message ?? 'Unable to load Google Maps');
        setStatus('error');
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const maps = typeof window !== 'undefined' ? (window as any).google?.maps : null;
    if (status !== 'ready' || !map || !maps) return;

    overlaysRef.current.forEach((ov) => ov.setMap(null));
    overlaysRef.current = [];
    const push = (ov: any) => {
      overlaysRef.current.push(ov);
      return ov;
    };

    if (showPolygon && city.polygon.length >= 3) {
      push(
        new maps.Polygon({
          paths: city.polygon.map((p) => ({ lat: p.latitude, lng: p.longitude })),
          fillColor: EngumTheme.colors.primary,
          fillOpacity: 0.08,
          strokeColor: EngumTheme.colors.primary,
          strokeOpacity: 0.5,
          strokeWeight: 2,
          map,
        })
      );
    }

    city.pickupHubs.forEach((hub) => {
      push(
        new maps.Circle({
          center: { lat: hub.location.latitude, lng: hub.location.longitude },
          radius: Math.max(180, hub.radiusKm * 320),
          fillColor: EngumTheme.colors.primary,
          fillOpacity: 0.14,
          strokeColor: EngumTheme.colors.primaryDark,
          strokeOpacity: 0.65,
          strokeWeight: 1.5,
          map,
        })
      );
    });

    if (routePoints.length >= 2) {
      push(
        new maps.Polyline({
          path: routePoints.map((p) => ({ lat: p.latitude, lng: p.longitude })),
          strokeColor: EngumTheme.colors.primary,
          strokeOpacity: 0.95,
          strokeWeight: 4,
          map,
        })
      );
    }

    const addCircleMarker = (lat: number, lng: number, color: string, scale: number, title: string) =>
      push(
        new maps.Marker({
          position: { lat, lng },
          title,
          map,
          icon: {
            path: maps.SymbolPath.CIRCLE,
            scale,
            fillColor: color,
            fillOpacity: 1,
            strokeColor: '#FFFFFF',
            strokeWeight: 2.5,
          },
        })
      );

    nearbyCabs.forEach((cab) =>
      addCircleMarker(
        cab.location.latitude,
        cab.location.longitude,
        cab.vehicleType === 'pink' ? EngumTheme.colors.pink : EngumTheme.colors.primaryDeep,
        6,
        cab.vehicleType.toUpperCase()
      )
    );
    stops.forEach((stop, i) =>
      addCircleMarker(stop.location.latitude, stop.location.longitude, EngumTheme.colors.amber, 7, `Stop ${i + 1}: ${stop.name}`)
    );
    if (pickup) addCircleMarker(pickup.location.latitude, pickup.location.longitude, EngumTheme.colors.primary, 9, `Pickup: ${pickup.name}`);
    if (drop) addCircleMarker(drop.location.latitude, drop.location.longitude, EngumTheme.colors.danger, 9, `Drop: ${drop.name}`);
    if (driverLocation) {
      addCircleMarker(driverLocation.latitude, driverLocation.longitude, EngumTheme.colors.primaryDeep, 10, 'Your EngumTaxi Driver');
    }

    const bounds = new maps.LatLngBounds();
    const fitPoints = [
      ...(pickup ? [pickup.location] : []),
      ...(drop ? [drop.location] : []),
      ...stops.map((s) => s.location),
      ...(driverLocation ? [driverLocation] : []),
    ];
    if (fitPoints.length >= 2) {
      fitPoints.forEach((p) => bounds.extend({ lat: p.latitude, lng: p.longitude }));
      map.fitBounds(bounds, 48);
    } else {
      const target = pickup?.location ?? city.center;
      map.setCenter({ lat: target.latitude, lng: target.longitude });
      map.setZoom(13);
    }
  }, [city, driverLocation, drop, nearbyCabs, pickup, routePoints, showPolygon, status, stops]);

  if (status === 'error') {
    return (
      <FallbackMap
        {...props}
        label={`Fallback map (${errorMsg || 'enable Maps JavaScript API'})`}
      />
    );
  }

  return (
    <View style={[styles.container, { height }]}>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
      <View style={styles.badge}>
        <View style={styles.badgeDot} />
        <Text style={styles.badgeText}>
          {status === 'loading' ? 'Loading Google Maps...' : label ?? `${city.name} • Google Maps`}
        </Text>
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
    pointerEvents: 'none',
  },
  badgeDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: EngumTheme.colors.primary },
  badgeText: { fontSize: 11, fontWeight: '700', color: EngumTheme.colors.primaryDeep },
});
