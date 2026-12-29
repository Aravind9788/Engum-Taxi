import { CityZone, LatLng, NearbyCabMarker, Place } from '@/types/taxi';

export interface EngumTaxiMapProps {
  city: CityZone;
  pickup?: Place | null;
  drop?: Place | null;
  stops?: Place[];
  routePoints?: LatLng[];
  nearbyCabs?: NearbyCabMarker[];
  driverLocation?: LatLng | null;
  showPolygon?: boolean;
  height?: number;
  label?: string;
  onMapPress?: (coordinate: LatLng) => void;
}
