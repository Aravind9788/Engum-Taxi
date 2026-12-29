export interface LatLng {
  latitude: number;
  longitude: number;
}

export interface Place {
  id: string;
  name: string;
  address: string;
  category?: 'home' | 'work' | 'airport' | 'rail' | 'hospital' | 'mall' | 'landmark' | 'saved';
  location: LatLng;
  citySlug: string;
  isPickupHub?: boolean;
  hubNote?: string;
}

export interface PickupHub {
  id: string;
  name: string;
  type: 'airport' | 'rail' | 'hospital' | 'mall' | 'bus';
  location: LatLng;
  snappedGate: string;
  radiusKm: number;
}

export interface CityZone {
  id: number;
  slug: string;
  name: string;
  center: LatLng;
  polygon: LatLng[];
  supportPhone: string;
  phoneBookingNumber: string;
  pickupHubs: PickupHub[];
  prominentPlaces: Place[];
}

export type ServiceCategory = 'local' | 'auto' | 'bike' | 'rental' | 'outstation';
export type OutstationTripType = 'one_way' | 'round_trip';
export type RideProfileMode = 'personal' | 'corporate';

export type VehicleType =
  | 'book_any'
  | 'mini'
  | 'sedan'
  | 'suv'
  | 'suv_plus'
  | 'pink'
  | 'traveller'
  | 'auto'
  | 'bike';

export interface RentalPackage {
  id: string;
  label: string;
  hours: number;
  distanceKm: number;
  multiplier: number;
}

export interface CabOption {
  id: VehicleType;
  name: string;
  tagline: string;
  category: ServiceCategory;
  seats: number;
  etaMin: number;
  baseFare: number;
  perKmRate: number;
  estimatedFare: number;
  originalFare?: number;
  badge?: string;
  ecoFriendly?: boolean;
  womenOnly?: boolean;
}

export interface NearbyCabMarker {
  id: string;
  vehicleType: VehicleType;
  location: LatLng;
  heading: number;
}

export type PaymentMethodId = 'upi' | 'wallet' | 'card' | 'cash';

export interface PaymentMethod {
  id: PaymentMethodId;
  label: string;
  subtitle: string;
}

export interface Coupon {
  code: string;
  title: string;
  description: string;
  discountPercent: number;
  maxDiscount: number;
  minFare: number;
}

export type BookingStatus =
  | 'SEARCHING'
  | 'ASSIGNED'
  | 'ARRIVING'
  | 'OTP_VERIFY'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';

export interface DriverInfo {
  id: string;
  name: string;
  rating: number;
  tripsCount: number;
  phone: string;
  vehicleModel: string;
  vehicleNumber: string;
  vehicleColor: string;
}

export interface BookingForInfo {
  name: string;
  phone: string;
}

export interface Booking {
  id: string;
  createdAt: string;
  status: BookingStatus;
  serviceCategory: ServiceCategory;
  profileMode: RideProfileMode;
  vehicleType: VehicleType;
  vehicleName: string;
  pickup: Place;
  drop: Place;
  stops: Place[];
  distanceKm: number;
  durationMin: number;
  fareSubtotal: number;
  discountAmount: number;
  coinsRedeemed: number;
  totalFare: number;
  couponCode?: string;
  paymentMethod: PaymentMethodId;
  rideNote?: string;
  voiceNoteSec?: number;
  corporateRemark?: string;
  bookingFor?: BookingForInfo;
  rentalPackageLabel?: string;
  outstationTripType?: OutstationTripType;
  scheduledAt?: string;
  returnAt?: string;
  otp: string;
  driver?: DriverInfo;
  driverLocation?: LatLng;
  routePoints: LatLng[];
  co2SavedKg: number;
  coinsEarned?: number;
  cancelReason?: string;
  rating?: number;
  ratingTags?: string[];
  feedback?: string;
}

export interface ChatMessage {
  id: string;
  bookingId: string;
  sender: 'rider' | 'driver';
  text: string;
  createdAt: string;
  delivered: boolean;
  voiceDurationSec?: number;
}

export interface WalletTransaction {
  id: string;
  title: string;
  type: 'ride' | 'topup' | 'cashback' | 'refund';
  amount: number;
  createdAt: string;
  bookingId?: string;
}

export interface CoinHistoryEntry {
  id: string;
  title: string;
  coins: number;
  type: 'earned' | 'redeemed';
  createdAt: string;
}

export interface SupportMessage {
  id: string;
  sender: 'user' | 'support';
  text: string;
  createdAt: string;
  attachmentUri?: string;
}

export interface SupportTicket {
  id: string;
  category: string;
  subject: string;
  bookingId?: string;
  status: 'Open' | 'In Review' | 'Resolved';
  createdAt: string;
  messages: SupportMessage[];
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relation: string;
}

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  gender: 'male' | 'female' | 'other' | '';
  walletBalance: number;
  engumCoins: number;
  autoUseCoins: boolean;
  totalTrips: number;
  totalCo2SavedKg: number;
  iconTheme: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
}

export interface OutstationEnquiry {
  id: string;
  pickupName: string;
  dropName: string;
  tripType: OutstationTripType;
  leaveAt: string;
  returnAt?: string;
  passengers: number;
  notes: string;
  createdAt: string;
}
