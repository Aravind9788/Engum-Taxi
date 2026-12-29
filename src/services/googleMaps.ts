import { DEFAULT_CITY } from '@/data/mockCities';
import { findServingCity } from '@/services/geofence';
import { LatLng, Place } from '@/types/taxi';

const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? '';

export interface PlaceSuggestion {
  placeId: string;
  name: string;
  address: string;
}

export interface DrivingRouteResult {
  distanceKm: number;
  durationMin: number;
  routePoints: LatLng[];
  source: 'google_routes';
}

export const hasGoogleMapsKey = () => API_KEY.length > 10;

/** Decodes a Google encoded polyline string into LatLng points. */
export function decodePolyline(encoded: string): LatLng[] {
  const points: LatLng[] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  while (index < encoded.length) {
    let shift = 0;
    let result = 0;
    let byte: number;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    lat += result & 1 ? ~(result >> 1) : result >> 1;

    shift = 0;
    result = 0;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    lng += result & 1 ? ~(result >> 1) : result >> 1;

    points.push({ latitude: lat / 1e5, longitude: lng / 1e5 });
  }
  return points;
}

export async function autocompletePlaces(
  query: string,
  biasCenter: LatLng
): Promise<PlaceSuggestion[]> {
  if (!hasGoogleMapsKey() || query.trim().length < 3) return [];

  try {
    const res = await fetch('https://places.googleapis.com/v1/places:autocomplete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': API_KEY,
      },
      body: JSON.stringify({
        input: query.trim(),
        locationBias: {
          circle: {
            center: { latitude: biasCenter.latitude, longitude: biasCenter.longitude },
            radius: 35000,
          },
        },
        includedRegionCodes: ['in'],
      }),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.suggestions ?? [])
      .map((s: any) => s.placePrediction)
      .filter(Boolean)
      .slice(0, 6)
      .map((p: any) => ({
        placeId: p.placeId,
        name: p.structuredFormat?.mainText?.text ?? p.text?.text ?? 'Unknown place',
        address: p.structuredFormat?.secondaryText?.text ?? p.text?.text ?? '',
      }));
  } catch {
    return [];
  }
}

export async function fetchPlaceDetails(suggestion: PlaceSuggestion): Promise<Place | null> {
  if (!hasGoogleMapsKey()) return null;

  try {
    const res = await fetch(`https://places.googleapis.com/v1/places/${suggestion.placeId}`, {
      headers: {
        'X-Goog-Api-Key': API_KEY,
        'X-Goog-FieldMask': 'id,displayName,formattedAddress,location',
      },
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data.location) return null;

    const location: LatLng = {
      latitude: data.location.latitude,
      longitude: data.location.longitude,
    };
    const city = findServingCity(location);
    return {
      id: `gm-${data.id ?? suggestion.placeId}`,
      name: data.displayName?.text ?? suggestion.name,
      address: data.formattedAddress ?? suggestion.address,
      location,
      citySlug: city?.slug ?? DEFAULT_CITY.slug,
      category: 'landmark',
    };
  } catch {
    return null;
  }
}

export async function reverseGeocode(coordinate: LatLng): Promise<Place> {
  const city = findServingCity(coordinate);
  const fallback: Place = {
    id: `pin-${coordinate.latitude.toFixed(4)}-${coordinate.longitude.toFixed(4)}`,
    name: 'Pinned Location',
    address: `${coordinate.latitude.toFixed(5)}, ${coordinate.longitude.toFixed(5)}`,
    location: coordinate,
    citySlug: city?.slug ?? DEFAULT_CITY.slug,
    category: 'landmark',
  };

  if (!hasGoogleMapsKey()) return fallback;

  try {
    const url =
      `https://maps.googleapis.com/maps/api/geocode/json` +
      `?latlng=${coordinate.latitude},${coordinate.longitude}&key=${encodeURIComponent(API_KEY)}`;
    const res = await fetch(url);
    if (!res.ok) return fallback;
    const data = await res.json();
    const first = data.results?.[0];
    if (!first) return fallback;

    const parts = (first.formatted_address ?? '').split(',').map((s: string) => s.trim());
    return {
      ...fallback,
      name: parts[0] || first.address_components?.[0]?.short_name || fallback.name,
      address: first.formatted_address || fallback.address,
    };
  } catch {
    return fallback;
  }
}

export async function computeDrivingRoute(
  origin: LatLng,
  destination: LatLng,
  intermediates: LatLng[] = []
): Promise<DrivingRouteResult | null> {
  if (!hasGoogleMapsKey()) return null;

  try {
    const res = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': API_KEY,
        'X-Goog-FieldMask': 'routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline',
      },
      body: JSON.stringify({
        origin: { location: { latLng: { latitude: origin.latitude, longitude: origin.longitude } } },
        destination: { location: { latLng: { latitude: destination.latitude, longitude: destination.longitude } } },
        intermediates: intermediates.map((p) => ({
          location: { latLng: { latitude: p.latitude, longitude: p.longitude } },
        })),
        travelMode: 'DRIVE',
        routingPreference: 'TRAFFIC_AWARE',
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const route = data.routes?.[0];
    const encoded = route?.polyline?.encodedPolyline;
    if (!encoded) return null;

    const distanceKm = Number(Math.max(1, (route.distanceMeters ?? 0) / 1000).toFixed(1));
    const seconds = parseInt(String(route.duration ?? '0').replace('s', ''), 10) || 0;
    const durationMin = Math.max(4, Math.round(seconds / 60));

    return {
      distanceKm,
      durationMin,
      routePoints: decodePolyline(encoded),
      source: 'google_routes',
    };
  } catch {
    return null;
  }
}
