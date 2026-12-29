import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_CITY, DEFAULT_FAVORITES, RENTAL_PACKAGES } from '@/data/mockCities';
import { backendApi, isLiveBackendToken, mapBackendBooking, mapBackendTicket, setBackendAuthToken } from '@/services/backendApi';
import { mockTaxiApi } from '@/services/mockApi';
import {
  AppNotification,
  Booking,
  BookingForInfo,
  BookingStatus,
  CabOption,
  ChatMessage,
  CoinHistoryEntry,
  Coupon,
  EmergencyContact,
  LatLng,
  OutstationEnquiry,
  OutstationTripType,
  PaymentMethodId,
  Place,
  RideProfileMode,
  ServiceCategory,
  SupportTicket,
  UserProfile,
  VehicleType,
  WalletTransaction,
} from '@/types/taxi';

const DEFAULT_USER: UserProfile = {
  id: 'usr-engum-01',
  name: 'Aravind N',
  phone: '+91 98765 43210',
  email: 'aravind@engumtaxi.demo',
  gender: 'male',
  walletBalance: 450,
  engumCoins: 180,
  autoUseCoins: true,
  totalTrips: 2,
  totalCo2SavedKg: 3.42,
  iconTheme: 'default',
};

const SEED_BOOKINGS: Booking[] = [
  {
    id: 'ET-842109',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    status: 'COMPLETED',
    serviceCategory: 'local',
    profileMode: 'personal',
    vehicleType: 'sedan',
    vehicleName: 'Engum Sedan',
    pickup: DEFAULT_CITY.prominentPlaces[0],
    drop: DEFAULT_CITY.prominentPlaces[2],
    stops: [],
    distanceKm: 10.4,
    durationMin: 24,
    fareSubtotal: 225,
    discountAmount: 50,
    coinsRedeemed: 0,
    totalFare: 175,
    couponCode: 'ENGUM50',
    paymentMethod: 'upi',
    otp: '4821',
    driver: {
      id: 'drv-101',
      name: 'Karthik Sundaram',
      rating: 4.9,
      tripsCount: 1842,
      phone: '+91 98400 11223',
      vehicleModel: 'Tata Tigor EV',
      vehicleNumber: 'TN 38 ET 4821',
      vehicleColor: 'Emerald White',
    },
    routePoints: [],
    co2SavedKg: 1.98,
    coinsEarned: 12,
    rating: 5,
    ratingTags: ['Clean Eco Cab', 'On Time'],
  },
  {
    id: 'ET-839451',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6).toISOString(),
    status: 'CANCELLED',
    serviceCategory: 'auto',
    profileMode: 'personal',
    vehicleType: 'auto',
    vehicleName: 'Engum Auto',
    pickup: DEFAULT_CITY.prominentPlaces[1],
    drop: DEFAULT_CITY.prominentPlaces[5],
    stops: [],
    distanceKm: 3.2,
    durationMin: 9,
    fareSubtotal: 62,
    discountAmount: 0,
    coinsRedeemed: 0,
    totalFare: 62,
    paymentMethod: 'cash',
    otp: '9034',
    routePoints: [],
    co2SavedKg: 0,
    cancelReason: 'Changed my pickup location',
  },
];

const SEED_TRANSACTIONS: WalletTransaction[] = [
  { id: 'tx-1', title: 'Wallet Top-Up', type: 'topup', amount: 500, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString() },
  { id: 'tx-2', title: 'Cashback • ENGUM50', type: 'cashback', amount: 50, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), bookingId: 'ET-842109' },
  { id: 'tx-3', title: 'Ride Payment • ET-842109', type: 'ride', amount: -100, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), bookingId: 'ET-842109' },
];

const SEED_COIN_HISTORY: CoinHistoryEntry[] = [
  { id: 'cn-1', title: 'Welcome Bonus', coins: 150, type: 'earned', createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString() },
  { id: 'cn-2', title: 'Completed Ride ET-842109', coins: 30, type: 'earned', createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString() },
];

const SEED_TICKETS: SupportTicket[] = [
  {
    id: 'TKT-2041',
    category: 'Fare & Billing',
    subject: 'GST Invoice Copy Request',
    bookingId: 'ET-842109',
    status: 'Resolved',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
    messages: [
      { id: 'sm-1', sender: 'user', text: 'Please resend the invoice for ET-842109.', createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString() },
      { id: 'sm-2', sender: 'support', text: 'Done! We have emailed the GST invoice copy to your registered email.', createdAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString() },
    ],
  },
];

const SEED_NOTIFICATIONS: AppNotification[] = [
  { id: 'ntf-1', title: 'Welcome to Engum Taxi', body: 'Use code ENGUM50 for 50% off your next eco ride.', createdAt: new Date().toISOString(), read: false },
  { id: 'ntf-2', title: 'Engum Club Bonus', body: 'You earned 30 Engum Coins from your Airport ride.', createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), read: false },
];

interface TaxiState {
  hasSeenOnboarding: boolean;
  isAuthenticated: boolean;
  backendOnline: boolean;
  user: UserProfile;
  emergencyContacts: EmergencyContact[];
  favorites: Place[];
  recentSearches: Place[];
  bookings: Booking[];
  activeBooking: Booking | null;
  chatMessages: ChatMessage[];
  walletTransactions: WalletTransaction[];
  coinHistory: CoinHistoryEntry[];
  supportTickets: SupportTicket[];
  notifications: AppNotification[];
  outstationEnquiries: OutstationEnquiry[];

  // Draft booking state
  serviceCategory: ServiceCategory;
  profileMode: RideProfileMode;
  rentalPackageId: string;
  outstationTripType: OutstationTripType;
  pickup: Place;
  drop: Place | null;
  stops: Place[];
  paymentMethod: PaymentMethodId;
  appliedCoupon: Coupon | null;
  rideNote: string;
  voiceNoteSec: number;
  corporateRemark: string;
  bookingFor: BookingForInfo | null;
  scheduledAt: string | null;
  returnAt: string | null;

  // Auth & Profile
  completeOnboarding: () => void;
  syncFromBackend: () => Promise<void>;
  applyServerBooking: (raw: Record<string, unknown>) => void;
  appendIncomingChatMessage: (msg: ChatMessage) => void;
  signIn: (phone: string, name?: string) => void;
  signOut: () => void;
  updateProfile: (patch: Partial<Pick<UserProfile, 'name' | 'email' | 'gender'>>) => void;
  setAutoUseCoins: (enabled: boolean) => void;
  setIconTheme: (themeId: string) => void;
  addWalletMoney: (amount: number) => void;
  markAllNotificationsRead: () => void;

  // Draft actions
  setServiceCategory: (cat: ServiceCategory) => void;
  setProfileMode: (mode: RideProfileMode) => void;
  setRentalPackageId: (id: string) => void;
  setOutstationTripType: (type: OutstationTripType) => void;
  setPickup: (place: Place) => void;
  setDrop: (place: Place | null) => void;
  addStop: (place: Place) => void;
  removeStop: (index: number) => void;
  moveStop: (index: number, direction: 'up' | 'down') => void;
  swapPickupDrop: () => void;
  setPaymentMethod: (method: PaymentMethodId) => void;
  setAppliedCoupon: (coupon: Coupon | null) => void;
  setRideNote: (note: string) => void;
  setVoiceNoteSec: (sec: number) => void;
  setCorporateRemark: (text: string) => void;
  setBookingFor: (info: BookingForInfo | null) => void;
  setScheduledAt: (iso: string | null) => void;
  setReturnAt: (iso: string | null) => void;

  // Saved & SOS
  addFavorite: (place: Place) => void;
  removeFavorite: (id: string) => void;
  addEmergencyContact: (contact: Omit<EmergencyContact, 'id'>) => void;
  removeEmergencyContact: (id: string) => void;

  // Booking lifecycle
  startBooking: (params: {
    option: CabOption;
    distanceKm: number;
    durationMin: number;
    routePoints: LatLng[];
    discount: number;
    coinsRedeemed: number;
  }) => Booking;
  advanceBookingStatus: (nextStatus?: BookingStatus) => void;
  updateActiveDriverLocation: (loc: LatLng) => void;
  switchActivePaymentToCash: () => void;
  updateActiveDrop: (place: Place) => void;
  tryAnotherVehicle: (vehicleType: VehicleType, vehicleName: string) => void;
  findAnotherDriver: () => void;
  cancelActiveBooking: (reason: string) => void;
  rateBooking: (bookingId: string, rating: number, tags: string[], feedback: string) => void;
  clearActiveBooking: () => void;

  // Chat & Support
  sendChatMessage: (bookingId: string, text: string, voiceDurationSec?: number) => void;
  createSupportTicket: (category: string, subject: string, message: string, bookingId?: string, attachmentUri?: string) => void;
  replyToTicket: (ticketId: string, text: string, attachmentUri?: string) => void;
  submitOutstationEnquiry: (enquiry: Omit<OutstationEnquiry, 'id' | 'createdAt'>) => void;

  resetDemoData: () => void;
}

export const useTaxiStore = create<TaxiState>()(
  persist(
    (set, get) => ({
      hasSeenOnboarding: false,
      isAuthenticated: false,
      backendOnline: false,
      user: DEFAULT_USER,
      emergencyContacts: [{ id: 'em-1', name: 'Priya N', phone: '+91 98765 00112', relation: 'Family' }],
      favorites: DEFAULT_FAVORITES,
      recentSearches: [
        DEFAULT_CITY.prominentPlaces[2],
        DEFAULT_CITY.prominentPlaces[4],
        DEFAULT_CITY.prominentPlaces[5],
      ],
      bookings: SEED_BOOKINGS,
      activeBooking: null,
      chatMessages: [],
      walletTransactions: SEED_TRANSACTIONS,
      coinHistory: SEED_COIN_HISTORY,
      supportTickets: SEED_TICKETS,
      notifications: SEED_NOTIFICATIONS,
      outstationEnquiries: [],

      serviceCategory: 'local',
      profileMode: 'personal',
      rentalPackageId: RENTAL_PACKAGES[0].id,
      outstationTripType: 'one_way',
      pickup: DEFAULT_CITY.prominentPlaces[0],
      drop: DEFAULT_CITY.prominentPlaces[2],
      stops: [],
      paymentMethod: 'upi',
      appliedCoupon: null,
      rideNote: '',
      voiceNoteSec: 0,
      corporateRemark: '',
      bookingFor: null,
      scheduledAt: null,
      returnAt: null,

      completeOnboarding: () => set({ hasSeenOnboarding: true }),

      syncFromBackend: async () => {
        const health = await backendApi.health();
        if (!health || health.status !== 'ok') {
          set({ backendOnline: false });
          return;
        }
        set({ backendOnline: true });
        if (!isLiveBackendToken()) return;

        const [profile, bookings, wallet, club, favorites, sos, tickets] = await Promise.all([
          backendApi.getProfile(),
          backendApi.listBookings(),
          backendApi.getWallet(),
          backendApi.getClub(),
          backendApi.listFavorites(),
          backendApi.listSosContacts(),
          backendApi.listTickets(),
        ]);

        set((state) => {
          const nextBookings = bookings
            ? bookings.map((raw) => {
                const match = state.bookings.find((b) => b.id === String(raw.id));
                return mapBackendBooking(raw, match);
              })
            : state.bookings;
          const liveActive = nextBookings.find((b) =>
            ['SEARCHING', 'ASSIGNED', 'ARRIVING', 'OTP_VERIFY', 'IN_PROGRESS'].includes(b.status)
          );
          return {
            user: profile
              ? {
                  ...state.user,
                  id: String(profile.id ?? state.user.id),
                  name: String(profile.name ?? state.user.name),
                  phone: String(profile.phone ?? state.user.phone),
                  email: String(profile.email ?? state.user.email),
                  gender: (String(profile.gender ?? state.user.gender) as UserProfile['gender']),
                  walletBalance: Number(profile.walletBalance ?? state.user.walletBalance),
                  engumCoins: Number(profile.engumCoins ?? state.user.engumCoins),
                  autoUseCoins: Boolean(profile.autoUseCoins ?? state.user.autoUseCoins),
                  totalTrips: Number(profile.totalTrips ?? state.user.totalTrips),
                  totalCo2SavedKg: Number(profile.totalCo2SavedKg ?? state.user.totalCo2SavedKg),
                }
              : state.user,
            bookings: nextBookings,
            activeBooking: liveActive ?? state.activeBooking,
            walletTransactions: wallet?.transactions ?? state.walletTransactions,
            coinHistory: club?.history ?? state.coinHistory,
            favorites: favorites && favorites.length > 0 ? favorites : state.favorites,
            emergencyContacts: sos && sos.length > 0 ? sos : state.emergencyContacts,
            supportTickets: tickets && tickets.length > 0 ? tickets.map(mapBackendTicket) : state.supportTickets,
          };
        });
      },

      applyServerBooking: (raw) =>
        set((state) => {
          const id = String(raw.id ?? '');
          const prev = state.bookings.find((b) => b.id === id) ?? state.activeBooking ?? undefined;
          const mapped = mapBackendBooking(raw, prev);
          const exists = state.bookings.some((b) => b.id === mapped.id);
          return {
            activeBooking: state.activeBooking?.id === mapped.id || !state.activeBooking ? mapped : state.activeBooking,
            bookings: exists
              ? state.bookings.map((b) => (b.id === mapped.id ? mapped : b))
              : [mapped, ...state.bookings],
          };
        }),

      appendIncomingChatMessage: (msg) =>
        set((state) =>
          state.chatMessages.some((m) => m.id === msg.id)
            ? state
            : { chatMessages: [...state.chatMessages, msg] }
        ),

      signIn: (phone, name) => {
        set((state) => ({
          isAuthenticated: true,
          user: {
            ...state.user,
            phone: phone.trim() || state.user.phone,
            name: name?.trim() || state.user.name,
          },
        }));
        void get().syncFromBackend();
      },

      signOut: () => {
        setBackendAuthToken(null);
        set({ isAuthenticated: false, activeBooking: null });
      },

      updateProfile: (patch) => {
        set((state) => ({ user: { ...state.user, ...patch } }));
        if (isLiveBackendToken()) void backendApi.updateProfile(patch);
      },

      setAutoUseCoins: (autoUseCoins) => {
        set((state) => ({ user: { ...state.user, autoUseCoins } }));
        if (isLiveBackendToken()) void backendApi.updateProfile({ auto_use_coins: autoUseCoins });
      },

      setIconTheme: (iconTheme) => set((state) => ({ user: { ...state.user, iconTheme } })),

      addWalletMoney: (amount) => {
        set((state) => ({
          user: { ...state.user, walletBalance: state.user.walletBalance + amount },
          walletTransactions: [
            { id: `tx-${Date.now()}`, title: 'Wallet Top-Up', type: 'topup', amount, createdAt: new Date().toISOString() },
            ...state.walletTransactions,
          ],
        }));
        if (isLiveBackendToken()) {
          void backendApi.topUpWallet(amount).then((res) => {
            if (res) void get().syncFromBackend();
          });
        }
      },

      markAllNotificationsRead: () =>
        set((state) => ({ notifications: state.notifications.map((n) => ({ ...n, read: true })) })),

      setServiceCategory: (serviceCategory) => set({ serviceCategory }),
      setProfileMode: (profileMode) => set({ profileMode }),
      setRentalPackageId: (rentalPackageId) => set({ rentalPackageId }),
      setOutstationTripType: (outstationTripType) => set({ outstationTripType }),

      setPickup: (place) => {
        const snapped = mockTaxiApi.resolvePickupSnap(place);
        set((state) => ({
          pickup: snapped,
          recentSearches: [snapped, ...state.recentSearches.filter((r) => r.id !== snapped.id)].slice(0, 6),
        }));
      },

      setDrop: (place) =>
        set((state) => ({
          drop: place,
          recentSearches: place
            ? [place, ...state.recentSearches.filter((r) => r.id !== place.id)].slice(0, 6)
            : state.recentSearches,
        })),

      addStop: (place) =>
        set((state) => ({ stops: state.stops.length >= 3 ? state.stops : [...state.stops, place] })),

      removeStop: (index) =>
        set((state) => ({ stops: state.stops.filter((_, i) => i !== index) })),

      moveStop: (index, direction) =>
        set((state) => {
          const target = direction === 'up' ? index - 1 : index + 1;
          if (target < 0 || target >= state.stops.length) return state;
          const next = [...state.stops];
          [next[index], next[target]] = [next[target], next[index]];
          return { stops: next };
        }),

      swapPickupDrop: () =>
        set((state) => (state.drop ? { pickup: state.drop, drop: state.pickup } : state)),

      setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
      setAppliedCoupon: (appliedCoupon) => set({ appliedCoupon }),
      setRideNote: (rideNote) => set({ rideNote }),
      setVoiceNoteSec: (voiceNoteSec) => set({ voiceNoteSec }),
      setCorporateRemark: (corporateRemark) => set({ corporateRemark }),
      setBookingFor: (bookingFor) => set({ bookingFor }),
      setScheduledAt: (scheduledAt) => set({ scheduledAt }),
      setReturnAt: (returnAt) => set({ returnAt }),

      addFavorite: (place) => {
        set((state) => ({
          favorites: [{ ...place, id: place.id || `fav-${Date.now()}` }, ...state.favorites.filter((f) => f.id !== place.id)],
        }));
        if (isLiveBackendToken()) void backendApi.addFavorite(place);
      },

      removeFavorite: (id) => {
        set((state) => ({ favorites: state.favorites.filter((f) => f.id !== id) }));
        if (isLiveBackendToken()) void backendApi.deleteFavorite(id);
      },

      addEmergencyContact: (contact) => {
        set((state) => ({ emergencyContacts: [...state.emergencyContacts, { ...contact, id: `em-${Date.now()}` }] }));
        if (isLiveBackendToken()) void backendApi.addSosContact(contact);
      },

      removeEmergencyContact: (id) => {
        set((state) => ({ emergencyContacts: state.emergencyContacts.filter((c) => c.id !== id) }));
        if (isLiveBackendToken()) void backendApi.deleteSosContact(id);
      },

      startBooking: ({ option, distanceKm, durationMin, routePoints, discount, coinsRedeemed }) => {
        const state = get();
        const drop = state.drop ?? DEFAULT_CITY.prominentPlaces[2];
        const pkgLabel =
          state.serviceCategory === 'rental'
            ? RENTAL_PACKAGES.find((p) => p.id === state.rentalPackageId)?.label
            : undefined;
        const booking = mockTaxiApi.createBooking({
          pickup: state.pickup,
          drop,
          stops: state.stops,
          category: state.serviceCategory,
          profileMode: state.profileMode,
          option,
          distanceKm,
          durationMin,
          routePoints,
          coupon: state.appliedCoupon ?? undefined,
          discount,
          coinsRedeemed,
          paymentMethod: state.paymentMethod,
          rideNote: state.rideNote || undefined,
          voiceNoteSec: state.voiceNoteSec || undefined,
          corporateRemark: state.profileMode === 'corporate' ? state.corporateRemark || 'Business Travel' : undefined,
          bookingFor: state.bookingFor ?? undefined,
          rentalPackageLabel: pkgLabel,
          outstationTripType: state.serviceCategory === 'outstation' ? state.outstationTripType : undefined,
          scheduledAt: state.scheduledAt ?? undefined,
          returnAt: state.returnAt ?? undefined,
        });

        set({
          activeBooking: booking,
          bookings: [booking, ...state.bookings],
          chatMessages: [
            {
              id: `msg-init-${booking.id}`,
              bookingId: booking.id,
              sender: 'driver',
              text: 'Hello! I will pick you up shortly. Share a landmark if needed.',
              createdAt: new Date().toISOString(),
              delivered: true,
            },
            ...state.chatMessages,
          ],
          appliedCoupon: null,
          rideNote: '',
          voiceNoteSec: 0,
          scheduledAt: null,
          returnAt: null,
          bookingFor: null,
        });

        if (isLiveBackendToken()) {
          void backendApi
            .createBooking({
              city_slug: state.pickup.citySlug || 'coimbatore',
              category: state.serviceCategory === 'local' ? 'city' : state.serviceCategory,
              vehicle_type: option.id,
              pickup: {
                name: state.pickup.name,
                address: state.pickup.address,
                latitude: state.pickup.location.latitude,
                longitude: state.pickup.location.longitude,
              },
              drop: {
                name: drop.name,
                address: drop.address,
                latitude: drop.location.latitude,
                longitude: drop.location.longitude,
              },
              stops: state.stops.map((s) => ({
                name: s.name,
                address: s.address,
                latitude: s.location.latitude,
                longitude: s.location.longitude,
              })),
              distance_km: distanceKm,
              scheduled_for: state.scheduledAt ?? undefined,
              return_date: state.returnAt ?? undefined,
              package_label: pkgLabel,
              payment_method: state.paymentMethod,
              coupon_code: state.appliedCoupon?.code,
              use_coins: coinsRedeemed > 0,
            })
            .then((raw) => {
              if (!raw) return;
              const serverBooking = mapBackendBooking(raw, booking);
              set((curr) => ({
                activeBooking: curr.activeBooking?.id === booking.id ? serverBooking : curr.activeBooking,
                bookings: curr.bookings.map((b) => (b.id === booking.id ? serverBooking : b)),
              }));
            });
        }
        return booking;
      },

      advanceBookingStatus: (nextStatus) =>
        set((state) => {
          const cur = state.activeBooking;
          if (!cur) return state;

          const order: BookingStatus[] = ['SEARCHING', 'ASSIGNED', 'ARRIVING', 'OTP_VERIFY', 'IN_PROGRESS', 'COMPLETED'];
          const target = nextStatus ?? order[Math.min(order.length - 1, order.indexOf(cur.status) + 1)];
          const driver = cur.driver ?? (target !== 'SEARCHING' ? mockTaxiApi.pickDriver(cur.vehicleType) : undefined);

          const startOffset: LatLng = {
            latitude: cur.pickup.location.latitude + 0.014,
            longitude: cur.pickup.location.longitude - 0.012,
          };

          const isCompleting = target === 'COMPLETED' && cur.status !== 'COMPLETED';
          const coinsEarned = isCompleting ? Math.max(5, Math.round(cur.totalFare * 0.05)) : cur.coinsEarned;

          const updated: Booking = {
            ...cur,
            status: target,
            driver,
            coinsEarned,
            driverLocation:
              target === 'ASSIGNED'
                ? startOffset
                : target === 'ARRIVING'
                ? { latitude: cur.pickup.location.latitude + 0.005, longitude: cur.pickup.location.longitude - 0.004 }
                : target === 'OTP_VERIFY'
                ? cur.pickup.location
                : target === 'COMPLETED'
                ? cur.drop.location
                : cur.driverLocation ?? cur.pickup.location,
          };

          if (!isCompleting) {
            return {
              activeBooking: updated,
              bookings: state.bookings.map((b) => (b.id === updated.id ? updated : b)),
            };
          }

          const newCoinHistory: CoinHistoryEntry[] = [...state.coinHistory];
          if (cur.coinsRedeemed > 0) {
            newCoinHistory.unshift({
              id: `cn-red-${Date.now()}`,
              title: `Redeemed on ${cur.id}`,
              coins: -cur.coinsRedeemed,
              type: 'redeemed',
              createdAt: new Date().toISOString(),
            });
          }
          newCoinHistory.unshift({
            id: `cn-earn-${Date.now()}`,
            title: `Earned on ${cur.id}`,
            coins: coinsEarned ?? 0,
            type: 'earned',
            createdAt: new Date().toISOString(),
          });

          const newTransactions =
            cur.paymentMethod === 'wallet'
              ? [
                  {
                    id: `tx-ride-${Date.now()}`,
                    title: `Ride Payment • ${cur.id}`,
                    type: 'ride' as const,
                    amount: -cur.totalFare,
                    createdAt: new Date().toISOString(),
                    bookingId: cur.id,
                  },
                  ...state.walletTransactions,
                ]
              : state.walletTransactions;

          return {
            activeBooking: updated,
            bookings: state.bookings.map((b) => (b.id === updated.id ? updated : b)),
            coinHistory: newCoinHistory,
            walletTransactions: newTransactions,
            user: {
              ...state.user,
              totalTrips: state.user.totalTrips + 1,
              totalCo2SavedKg: Number((state.user.totalCo2SavedKg + cur.co2SavedKg).toFixed(2)),
              engumCoins: Math.max(0, state.user.engumCoins - cur.coinsRedeemed + (coinsEarned ?? 0)),
              walletBalance:
                cur.paymentMethod === 'wallet'
                  ? Math.max(0, state.user.walletBalance - cur.totalFare)
                  : state.user.walletBalance,
            },
          };
        }),

      updateActiveDriverLocation: (loc) =>
        set((state) => {
          if (!state.activeBooking) return state;
          const updated = { ...state.activeBooking, driverLocation: loc };
          return {
            activeBooking: updated,
            bookings: state.bookings.map((b) => (b.id === updated.id ? updated : b)),
          };
        }),

      switchActivePaymentToCash: () =>
        set((state) => {
          if (!state.activeBooking) return state;
          const updated = { ...state.activeBooking, paymentMethod: 'cash' as const };
          return {
            activeBooking: updated,
            bookings: state.bookings.map((b) => (b.id === updated.id ? updated : b)),
          };
        }),

      updateActiveDrop: (place) => {
        const curId = get().activeBooking?.id;
        set((state) => {
          if (!state.activeBooking) return state;
          const updated = { ...state.activeBooking, drop: place };
          return {
            activeBooking: updated,
            bookings: state.bookings.map((b) => (b.id === updated.id ? updated : b)),
          };
        });
        if (isLiveBackendToken() && curId) {
          void backendApi
            .editBookingDrop(curId, {
              name: place.name,
              address: place.address,
              latitude: place.location.latitude,
              longitude: place.location.longitude,
            })
            .then((raw) => {
              if (raw) get().applyServerBooking(raw);
            });
        }
      },

      tryAnotherVehicle: (vehicleType, vehicleName) =>
        set((state) => {
          if (!state.activeBooking) return state;
          const updated: Booking = {
            ...state.activeBooking,
            vehicleType,
            vehicleName,
            status: 'ASSIGNED',
            driver: mockTaxiApi.pickDriver(vehicleType),
          };
          return {
            activeBooking: updated,
            bookings: state.bookings.map((b) => (b.id === updated.id ? updated : b)),
          };
        }),

      findAnotherDriver: () => {
        const cur = get().activeBooking;
        if (!cur) return;
        if (isLiveBackendToken()) {
          void backendApi.reassignBooking(cur.id).then((raw) => {
            if (raw) get().applyServerBooking(raw);
          });
          return;
        }
        set((state) => {
          if (!state.activeBooking) return state;
          const updated: Booking = {
            ...state.activeBooking,
            status: 'ASSIGNED',
            driver: mockTaxiApi.pickDriver(state.activeBooking.vehicleType, state.activeBooking.driver?.id),
            driverLocation: {
              latitude: state.activeBooking.pickup.location.latitude + 0.012,
              longitude: state.activeBooking.pickup.location.longitude + 0.01,
            },
          };
          return {
            activeBooking: updated,
            bookings: state.bookings.map((b) => (b.id === updated.id ? updated : b)),
          };
        });
      },

      cancelActiveBooking: (reason) => {
        const curId = get().activeBooking?.id;
        set((state) => {
          const cur = state.activeBooking;
          if (!cur) return state;
          const updated: Booking = { ...cur, status: 'CANCELLED', cancelReason: reason };
          return {
            activeBooking: null,
            bookings: state.bookings.map((b) => (b.id === updated.id ? updated : b)),
          };
        });
        if (isLiveBackendToken() && curId) void backendApi.cancelBooking(curId);
      },

      rateBooking: (bookingId, rating, tags, feedback) => {
        set((state) => ({
          bookings: state.bookings.map((b) =>
            b.id === bookingId ? { ...b, rating, ratingTags: tags, feedback } : b
          ),
          activeBooking: state.activeBooking?.id === bookingId ? null : state.activeBooking,
        }));
        if (isLiveBackendToken()) void backendApi.rateBooking(bookingId, rating, feedback);
      },

      clearActiveBooking: () => set({ activeBooking: null }),

      sendChatMessage: (bookingId, text, voiceDurationSec) => {
        const userMsg: ChatMessage = {
          id: `msg-${Date.now()}`,
          bookingId,
          sender: 'rider',
          text,
          createdAt: new Date().toISOString(),
          delivered: true,
          voiceDurationSec,
        };
        if (isLiveBackendToken()) {
          set((state) => ({ chatMessages: [...state.chatMessages, userMsg] }));
          void backendApi.sendChatMessage(bookingId, text, voiceDurationSec);
          return;
        }
        const replyMsg: ChatMessage = {
          id: `msg-rep-${Date.now() + 1}`,
          bookingId,
          sender: 'driver',
          text: voiceDurationSec ? 'Got your voice note, on my way!' : 'Okay, noted. Reaching soon!',
          createdAt: new Date(Date.now() + 1000).toISOString(),
          delivered: true,
        };
        set((state) => ({ chatMessages: [...state.chatMessages, userMsg, replyMsg] }));
      },

      createSupportTicket: (category, subject, message, bookingId, attachmentUri) => {
        set((state) => ({
          supportTickets: [
            {
              id: `TKT-${Date.now().toString().slice(-4)}`,
              category,
              subject,
              bookingId,
              status: 'Open',
              createdAt: new Date().toISOString(),
              messages: [
                { id: `sm-${Date.now()}`, sender: 'user', text: message, createdAt: new Date().toISOString(), attachmentUri },
              ],
            },
            ...state.supportTickets,
          ],
        }));
        if (isLiveBackendToken()) {
          void backendApi
            .createTicket({ subject, category, description: message, booking_id: bookingId, attachment_url: attachmentUri })
            .then((res) => {
              if (res) void get().syncFromBackend();
            });
        }
      },

      replyToTicket: (ticketId, text, attachmentUri) => {
        set((state) => ({
          supportTickets: state.supportTickets.map((t) =>
            t.id === ticketId
              ? {
                  ...t,
                  status: 'In Review',
                  messages: [
                    ...t.messages,
                    { id: `sm-${Date.now()}`, sender: 'user', text, createdAt: new Date().toISOString(), attachmentUri },
                    ...(isLiveBackendToken()
                      ? []
                      : [{ id: `sm-auto-${Date.now() + 1}`, sender: 'support' as const, text: 'Thanks for the update! Our support team is reviewing your request.', createdAt: new Date().toISOString() }]),
                  ],
                }
              : t
          ),
        }));
        if (isLiveBackendToken()) void backendApi.replyTicket(ticketId, text);
      },

      submitOutstationEnquiry: (enquiry) => {
        set((state) => ({
          outstationEnquiries: [
            { ...enquiry, id: `ENQ-${Date.now().toString().slice(-4)}`, createdAt: new Date().toISOString() },
            ...state.outstationEnquiries,
          ],
        }));
        if (isLiveBackendToken()) {
          void backendApi.createOutstationEnquiry({
            pickup_name: enquiry.pickupName,
            drop_name: enquiry.dropName,
            departure_date: enquiry.leaveAt,
            return_date: enquiry.returnAt,
            passengers: enquiry.passengers,
            notes: enquiry.notes,
          });
        }
      },

      resetDemoData: () =>
        set({
          hasSeenOnboarding: false,
          isAuthenticated: false,
          user: DEFAULT_USER,
          favorites: DEFAULT_FAVORITES,
          bookings: SEED_BOOKINGS,
          activeBooking: null,
          chatMessages: [],
          walletTransactions: SEED_TRANSACTIONS,
          coinHistory: SEED_COIN_HISTORY,
          supportTickets: SEED_TICKETS,
          notifications: SEED_NOTIFICATIONS,
          stops: [],
          appliedCoupon: null,
          rideNote: '',
          voiceNoteSec: 0,
          corporateRemark: '',
          bookingFor: null,
          scheduledAt: null,
          returnAt: null,
        }),
    }),
    {
      name: 'engum-taxi-storage-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        hasSeenOnboarding: state.hasSeenOnboarding,
        isAuthenticated: state.isAuthenticated,
        user: state.user,
        emergencyContacts: state.emergencyContacts,
        favorites: state.favorites,
        recentSearches: state.recentSearches,
        bookings: state.bookings,
        chatMessages: state.chatMessages,
        walletTransactions: state.walletTransactions,
        coinHistory: state.coinHistory,
        supportTickets: state.supportTickets,
        notifications: state.notifications,
        outstationEnquiries: state.outstationEnquiries,
      }),
    }
  )
);
