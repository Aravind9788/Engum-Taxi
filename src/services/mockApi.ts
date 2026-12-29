import { AVAILABLE_COUPONS, DEMO_CITIES, MOCK_DRIVERS } from '@/data/mockCities';
import { backendApi, setBackendAuthToken } from '@/services/backendApi';
import {
  buildRoutePolyline,
  estimateCo2SavedKg,
  estimateDurationMin,
  findNearestPickupHub,
  findServingCity,
  haversineDistanceKm,
} from '@/services/geofence';
import {
  Booking,
  BookingForInfo,
  CabOption,
  Coupon,
  DriverInfo,
  LatLng,
  NearbyCabMarker,
  OutstationTripType,
  PaymentMethodId,
  Place,
  RentalPackage,
  RideProfileMode,
  ServiceCategory,
  VehicleType,
} from '@/types/taxi';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const VEHICLE_CATALOG: Record<
  VehicleType,
  {
    name: string;
    tagline: string;
    categories: ServiceCategory[];
    seats: number;
    baseFare: number;
    perKmRate: number;
    etaRange: [number, number];
    badge?: string;
    ecoFriendly?: boolean;
    womenOnly?: boolean;
  }
> = {
  book_any: { name: 'Book Any', tagline: 'Fastest nearby eco cab', categories: ['local'], seats: 4, baseFare: 45, perKmRate: 13, etaRange: [2, 4], badge: 'Fastest', ecoFriendly: true },
  mini: { name: 'Engum Mini EV', tagline: 'Compact city hatchback', categories: ['local', 'rental'], seats: 4, baseFare: 49, perKmRate: 12, etaRange: [3, 6], badge: 'Eco', ecoFriendly: true },
  sedan: { name: 'Engum Sedan', tagline: 'Spacious AC sedan', categories: ['local', 'rental', 'outstation'], seats: 4, baseFare: 69, perKmRate: 15, etaRange: [3, 7], ecoFriendly: true },
  pink: { name: 'Engum Pink', tagline: 'Women drivers for women riders', categories: ['local'], seats: 4, baseFare: 65, perKmRate: 14, etaRange: [5, 9], badge: 'Safety', womenOnly: true, ecoFriendly: true },
  suv: { name: 'Engum SUV', tagline: 'Roomy rides for groups', categories: ['local', 'rental', 'outstation'], seats: 6, baseFare: 99, perKmRate: 19, etaRange: [5, 10] },
  suv_plus: { name: 'Engum SUV Plus', tagline: 'Premium highway comfort', categories: ['rental', 'outstation'], seats: 7, baseFare: 129, perKmRate: 22, etaRange: [6, 12], badge: 'Comfort' },
  traveller: { name: 'Engum Traveller', tagline: 'Tempo van for big groups', categories: ['outstation'], seats: 12, baseFare: 299, perKmRate: 28, etaRange: [10, 18], badge: 'Group' },
  auto: { name: 'Engum Auto', tagline: 'Electric three-wheeler', categories: ['auto', 'local'], seats: 3, baseFare: 30, perKmRate: 10, etaRange: [2, 5], ecoFriendly: true },
  bike: { name: 'Engum Bike', tagline: 'Zip past peak traffic', categories: ['bike', 'local'], seats: 1, baseFare: 19, perKmRate: 7, etaRange: [1, 3], badge: 'Budget', ecoFriendly: true },
};

export const mockTaxiApi = {
  async sendOtp(phone: string): Promise<{ sent: boolean; demoCode: string }> {
    const remote = await backendApi.sendOtp(phone, 'rider');
    if (remote?.sent) return { sent: true, demoCode: remote.demoCode ?? '1234' };
    await delay(350);
    return { sent: phone.replace(/\D/g, '').length >= 10, demoCode: '1234' };
  },

  async verifyOtp(phone: string, code: string): Promise<{ token: string; ok: boolean }> {
    const remote = await backendApi.verifyOtp(phone, code, 'rider');
    if (remote?.token) {
      setBackendAuthToken(remote.token);
      return { ok: true, token: remote.token };
    }
    await delay(350);
    return { ok: code.trim().length === 4, token: `mock_et_${phone}_${Date.now()}` };
  },

  searchPlaces(query: string, citySlug?: string): Place[] {
    const q = query.trim().toLowerCase();
    const orderedCities = citySlug
      ? [...DEMO_CITIES.filter((c) => c.slug === citySlug), ...DEMO_CITIES.filter((c) => c.slug !== citySlug)]
      : DEMO_CITIES;
    const all = orderedCities.flatMap((c) => c.prominentPlaces);
    if (!q) return all.slice(0, 10);
    return all.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q) ||
        p.citySlug.toLowerCase().includes(q)
    );
  },

  resolvePickupSnap(place: Place): Place {
    const city = findServingCity(place.location);
    if (!city) return place;
    const hub = findNearestPickupHub(place.location, city);
    return hub ? { ...place, isPickupHub: true, hubNote: `Snapped to ${hub.snappedGate}` } : place;
  },

  getNearbyCabs(center: LatLng): NearbyCabMarker[] {
    const offsets: Array<{ dLat: number; dLng: number; type: VehicleType; heading: number }> = [
      { dLat: 0.008, dLng: 0.009, type: 'mini', heading: 35 },
      { dLat: -0.007, dLng: 0.011, type: 'sedan', heading: 120 },
      { dLat: 0.012, dLng: -0.008, type: 'auto', heading: 220 },
      { dLat: -0.011, dLng: -0.006, type: 'bike', heading: 300 },
      { dLat: 0.004, dLng: -0.014, type: 'suv', heading: 75 },
      { dLat: -0.004, dLng: 0.004, type: 'pink', heading: 155 },
    ];
    return offsets.map((o, i) => ({
      id: `nearby-${i}`,
      vehicleType: o.type,
      heading: o.heading,
      location: { latitude: center.latitude + o.dLat, longitude: center.longitude + o.dLng },
    }));
  },

  estimateFares(
    pickup: Place,
    drop: Place,
    stops: Place[],
    category: ServiceCategory,
    rentalPkg?: RentalPackage,
    outstationType: OutstationTripType = 'one_way'
  ): { distanceKm: number; durationMin: number; options: CabOption[]; routePoints: LatLng[] } {
    const waypoints = [pickup.location, ...stops.map((s) => s.location), drop.location];
    let distanceKm = 0;
    for (let i = 0; i < waypoints.length - 1; i++) {
      distanceKm += haversineDistanceKm(waypoints[i], waypoints[i + 1]) * 1.28;
    }
    if (category === 'rental') distanceKm = rentalPkg?.distanceKm ?? 20;
    if (category === 'outstation') {
      distanceKm = Math.max(distanceKm, 80) * (outstationType === 'round_trip' ? 2 : 1);
    }
    distanceKm = Number(Math.max(1.5, distanceKm).toFixed(1));

    const durationMin =
      category === 'rental' && rentalPkg
        ? rentalPkg.hours * 60
        : estimateDurationMin(distanceKm, category);
    const routePoints = buildRoutePolyline(waypoints, 14);
    const rentalMultiplier = category === 'rental' && rentalPkg ? rentalPkg.multiplier : 1;

    const options: CabOption[] = (Object.entries(VEHICLE_CATALOG) as Array<
      [VehicleType, (typeof VEHICLE_CATALOG)[VehicleType]]
    >)
      .filter(([, meta]) => meta.categories.includes(category))
      .map(([id, meta], idx) => {
        const raw = Math.round((meta.baseFare + distanceKm * meta.perKmRate) * (category === 'rental' ? 0.65 * rentalMultiplier : 1));
        const etaMin = meta.etaRange[0] + (idx % Math.max(1, meta.etaRange[1] - meta.etaRange[0] + 1));
        return {
          id,
          name: meta.name,
          tagline: meta.tagline,
          category,
          seats: meta.seats,
          etaMin,
          baseFare: meta.baseFare,
          perKmRate: meta.perKmRate,
          estimatedFare: raw,
          originalFare: Math.round(raw * 1.12),
          badge: meta.badge,
          ecoFriendly: meta.ecoFriendly,
          womenOnly: meta.womenOnly,
        };
      });

    return { distanceKm, durationMin, options, routePoints };
  },

  validateCoupon(code: string, fare: number): { coupon?: Coupon; discount: number; error?: string } {
    const coupon = AVAILABLE_COUPONS.find((c) => c.code === code.trim().toUpperCase());
    if (!coupon) return { discount: 0, error: 'Invalid coupon code. Try ENGUM50 or ECO20.' };
    if (fare < coupon.minFare) {
      return { discount: 0, error: `Minimum fare of ₹${coupon.minFare} required for ${coupon.code}.` };
    }
    const discount = Math.min(coupon.maxDiscount, Math.round((fare * coupon.discountPercent) / 100));
    return { coupon, discount };
  },

  pickDriver(vehicleType: VehicleType, excludeId?: string): DriverInfo {
    const pool = MOCK_DRIVERS.filter((d) => d.id !== excludeId);
    if (vehicleType === 'pink') return pool.find((d) => d.id === 'drv-102') ?? pool[0] ?? MOCK_DRIVERS[0];
    if (vehicleType === 'suv' || vehicleType === 'suv_plus' || vehicleType === 'traveller') {
      return pool.find((d) => d.id === 'drv-104') ?? pool[0] ?? MOCK_DRIVERS[0];
    }
    return pool[Math.floor(Math.random() * pool.length)] ?? MOCK_DRIVERS[0];
  },

  createBooking(params: {
    pickup: Place;
    drop: Place;
    stops: Place[];
    category: ServiceCategory;
    profileMode: RideProfileMode;
    option: CabOption;
    distanceKm: number;
    durationMin: number;
    routePoints: LatLng[];
    coupon?: Coupon;
    discount: number;
    coinsRedeemed: number;
    paymentMethod: PaymentMethodId;
    rideNote?: string;
    voiceNoteSec?: number;
    corporateRemark?: string;
    bookingFor?: BookingForInfo;
    rentalPackageLabel?: string;
    outstationTripType?: OutstationTripType;
    scheduledAt?: string;
    returnAt?: string;
  }): Booking {
    const totalFare = Math.max(
      0,
      params.option.estimatedFare - params.discount - params.coinsRedeemed
    );
    return {
      id: `ET-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      status: 'SEARCHING',
      serviceCategory: params.category,
      profileMode: params.profileMode,
      vehicleType: params.option.id,
      vehicleName: params.option.name,
      pickup: params.pickup,
      drop: params.drop,
      stops: params.stops,
      distanceKm: params.distanceKm,
      durationMin: params.durationMin,
      fareSubtotal: params.option.estimatedFare,
      discountAmount: params.discount,
      coinsRedeemed: params.coinsRedeemed,
      totalFare,
      couponCode: params.coupon?.code,
      paymentMethod: params.paymentMethod,
      rideNote: params.rideNote,
      voiceNoteSec: params.voiceNoteSec,
      corporateRemark: params.corporateRemark,
      bookingFor: params.bookingFor,
      rentalPackageLabel: params.rentalPackageLabel,
      outstationTripType: params.outstationTripType,
      scheduledAt: params.scheduledAt,
      returnAt: params.returnAt,
      otp: String(Math.floor(1000 + Math.random() * 9000)),
      routePoints: params.routePoints,
      co2SavedKg: estimateCo2SavedKg(params.distanceKm, Boolean(params.option.ecoFriendly)),
    };
  },
};

export const DEMO_COUPONS = AVAILABLE_COUPONS;
