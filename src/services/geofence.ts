import { DEMO_CITIES } from '@/data/mockCities';
import { CityZone, LatLng, PickupHub, ServiceCategory } from '@/types/taxi';

const EARTH_RADIUS_KM = 6371;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function haversineDistanceKm(a: LatLng, b: LatLng): number {
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return EARTH_RADIUS_KM * c;
}

/** Standard ray-casting point-in-polygon check (matches city-polygon geofencing pattern). */
export function isPointInPolygon(point: LatLng, polygon: LatLng[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].longitude;
    const yi = polygon[i].latitude;
    const xj = polygon[j].longitude;
    const yj = polygon[j].latitude;

    const intersects =
      yi > point.latitude !== yj > point.latitude &&
      point.longitude < ((xj - xi) * (point.latitude - yi)) / (yj - yi + Number.EPSILON) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

export function findServingCity(point: LatLng): CityZone | null {
  for (const city of DEMO_CITIES) {
    if (isPointInPolygon(point, city.polygon)) {
      return city;
    }
  }
  return null;
}

/** Snaps pickups near airports/stations/malls to designated pickup bays. */
export function findNearestPickupHub(point: LatLng, city: CityZone): PickupHub | null {
  let best: PickupHub | null = null;
  let bestDist = Infinity;
  for (const hub of city.pickupHubs) {
    const dist = haversineDistanceKm(point, hub.location);
    if (dist <= hub.radiusKm && dist < bestDist) {
      best = hub;
      bestDist = dist;
    }
  }
  return best;
}

export function estimateDurationMin(distanceKm: number, category: ServiceCategory): number {
  const avgSpeedKmh: Record<ServiceCategory, number> = {
    local: 24,
    auto: 22,
    bike: 30,
    rental: 20,
    outstation: 52,
  };
  return Math.max(4, Math.round((distanceKm / avgSpeedKmh[category]) * 60));
}

/** Generates a smooth slightly curved route polyline between waypoints. */
export function buildRoutePolyline(waypoints: LatLng[], segmentsPerLeg = 14): LatLng[] {
  if (waypoints.length < 2) return waypoints;
  const out: LatLng[] = [];

  for (let w = 0; w < waypoints.length - 1; w++) {
    const start = waypoints[w];
    const end = waypoints[w + 1];
    const midLat = (start.latitude + end.latitude) / 2;
    const midLng = (start.longitude + end.longitude) / 2;
    const dLat = end.latitude - start.latitude;
    const dLng = end.longitude - start.longitude;
    // Gentle perpendicular curve offset so routes read like real road paths
    const ctrlLat = midLat + dLng * 0.14;
    const ctrlLng = midLng - dLat * 0.14;

    for (let i = 0; i <= segmentsPerLeg; i++) {
      if (w > 0 && i === 0) continue;
      const t = i / segmentsPerLeg;
      const inv = 1 - t;
      out.push({
        latitude: inv * inv * start.latitude + 2 * inv * t * ctrlLat + t * t * end.latitude,
        longitude: inv * inv * start.longitude + 2 * inv * t * ctrlLng + t * t * end.longitude,
      });
    }
  }
  return out;
}

/** Estimates CO₂ saved vs. a solo petrol car (used for Engum Taxi eco stats). */
export function estimateCo2SavedKg(distanceKm: number, ecoFriendly: boolean): number {
  const perKm = ecoFriendly ? 0.19 : 0.06;
  return Number((distanceKm * perKm).toFixed(2));
}
