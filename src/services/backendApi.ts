import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  Booking,
  BookingStatus,
  ChatMessage,
  CoinHistoryEntry,
  EmergencyContact,
  LatLng,
  Place,
  ServiceCategory,
  SupportTicket,
  VehicleType,
  WalletTransaction,
} from '@/types/taxi';

const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000').replace(/\/$/, '');
const TOKEN_KEY = 'engum-taxi-jwt-v1';

let authToken: string | null = null;

export const isLiveBackendToken = () => Boolean(authToken && !authToken.startsWith('mock_'));

export const getBackendAuthToken = () => authToken;

export const setBackendAuthToken = (token: string | null) => {
  authToken = token;
  if (token && !token.startsWith('mock_')) {
    void AsyncStorage.setItem(TOKEN_KEY, token);
  } else {
    void AsyncStorage.removeItem(TOKEN_KEY);
  }
};

export const hydrateBackendAuthToken = async (): Promise<string | null> => {
  try {
    const stored = await AsyncStorage.getItem(TOKEN_KEY);
    if (stored) authToken = stored;
    return stored;
  } catch {
    return null;
  }
};

export const getBackendWsUrl = (bookingId: string) => {
  const wsBase = API_URL.replace(/^http/, 'ws');
  return `${wsBase}/ws/trips/${encodeURIComponent(bookingId)}`;
};

export type TripSocketEvent =
  | { type: 'booking.created' | 'booking.updated'; booking: Record<string, unknown> }
  | { type: 'driver.location'; bookingId: string; location: LatLng }
  | { type: 'chat.message'; message: Record<string, unknown> };

export function connectTripSocket(bookingId: string, onEvent: (event: TripSocketEvent) => void): () => void {
  if (!isLiveBackendToken() || typeof WebSocket === 'undefined') {
    return () => {};
  }
  let closed = false;
  let ws: WebSocket | null = null;
  try {
    ws = new WebSocket(getBackendWsUrl(bookingId));
    ws.onmessage = (msg) => {
      if (closed) return;
      try {
        const parsed = JSON.parse(String(msg.data)) as TripSocketEvent;
        onEvent(parsed);
      } catch {
        // ignore malformed frames
      }
    };
  } catch {
    return () => {};
  }
  return () => {
    closed = true;
    try {
      ws?.close();
    } catch {
      // ignore close errors
    }
  };
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(isLiveBackendToken() ? { Authorization: `Bearer ${authToken}` } : {}),
        ...(init.headers ?? {}),
      },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

const BACKEND_STATUS_MAP: Record<string, BookingStatus> = {
  searching: 'SEARCHING',
  scheduled: 'SEARCHING',
  driver_assigned: 'ASSIGNED',
  arriving: 'ARRIVING',
  arrived: 'OTP_VERIFY',
  in_progress: 'IN_PROGRESS',
  completed: 'COMPLETED',
  cancelled: 'CANCELLED',
  no_drivers: 'SEARCHING',
};

const BACKEND_CATEGORY_MAP: Record<string, ServiceCategory> = {
  city: 'local',
  local: 'local',
  pink: 'local',
  auto: 'auto',
  bike: 'bike',
  rental: 'rental',
  outstation: 'outstation',
};

export function mapBackendBooking(raw: Record<string, unknown>, fallback?: Booking): Booking {
  const pickup = (raw.pickup ?? {}) as { name?: string; address?: string; location?: LatLng };
  const drop = (raw.drop ?? {}) as { name?: string; address?: string; location?: LatLng };
  const drv = raw.driver as Record<string, unknown> | null | undefined;
  const citySlug = String(raw.citySlug ?? fallback?.pickup.citySlug ?? 'coimbatore');
  const statusKey = String(raw.status ?? 'searching').toLowerCase();

  return {
    id: String(raw.id ?? fallback?.id ?? ''),
    createdAt: String(raw.createdAt ?? fallback?.createdAt ?? new Date().toISOString()),
    status: BACKEND_STATUS_MAP[statusKey] ?? fallback?.status ?? 'SEARCHING',
    serviceCategory: BACKEND_CATEGORY_MAP[String(raw.category ?? 'city')] ?? fallback?.serviceCategory ?? 'local',
    profileMode: fallback?.profileMode ?? 'personal',
    vehicleType: String(raw.vehicleType ?? fallback?.vehicleType ?? 'sedan') as VehicleType,
    vehicleName: fallback?.vehicleName ?? String(raw.vehicleType ?? 'Engum Cab'),
    pickup: {
      id: fallback?.pickup.id ?? 'pickup',
      name: String(pickup.name ?? fallback?.pickup.name ?? ''),
      address: String(pickup.address ?? fallback?.pickup.address ?? ''),
      location: pickup.location ?? fallback?.pickup.location ?? { latitude: 11.0168, longitude: 76.9558 },
      citySlug,
    },
    drop: {
      id: fallback?.drop.id ?? 'drop',
      name: String(drop.name ?? fallback?.drop.name ?? ''),
      address: String(drop.address ?? fallback?.drop.address ?? ''),
      location: drop.location ?? fallback?.drop.location ?? { latitude: 11.03, longitude: 77.0434 },
      citySlug,
    },
    stops: fallback?.stops ?? [],
    distanceKm: Number(raw.distanceKm ?? fallback?.distanceKm ?? 0),
    durationMin: Number(raw.durationMins ?? fallback?.durationMin ?? 0),
    fareSubtotal: Number(raw.baseFare ?? 0) + Number(raw.distanceFare ?? 0) || fallback?.fareSubtotal || 0,
    discountAmount: Number(raw.discount ?? fallback?.discountAmount ?? 0),
    coinsRedeemed: Number(raw.coinsRedeemed ?? fallback?.coinsRedeemed ?? 0),
    totalFare: Number(raw.totalFare ?? fallback?.totalFare ?? 0),
    couponCode: (raw.couponCode as string | undefined) ?? fallback?.couponCode,
    paymentMethod: (String(raw.paymentMethod ?? fallback?.paymentMethod ?? 'cash') as Booking['paymentMethod']),
    otp: String(raw.startOtp ?? fallback?.otp ?? '0000'),
    driver: drv
      ? {
          id: String(drv.id ?? ''),
          name: String(drv.name ?? 'Driver'),
          rating: Number(drv.rating ?? 4.8),
          tripsCount: Number(drv.tripsCount ?? 0),
          phone: String(drv.phone ?? ''),
          vehicleModel: String(drv.vehicleModel ?? ''),
          vehicleNumber: String(drv.vehicleNumber ?? ''),
          vehicleColor: String(drv.vehicleColor ?? ''),
        }
      : fallback?.driver,
    driverLocation: (drv?.location as LatLng | null | undefined) ?? fallback?.driverLocation,
    routePoints: fallback?.routePoints ?? [],
    co2SavedKg: Number(raw.co2SavedKg ?? fallback?.co2SavedKg ?? 0),
    rating: (raw.rating as number | undefined) ?? fallback?.rating,
    feedback: (raw.ratingComment as string | undefined) ?? fallback?.feedback,
    scheduledAt: (raw.scheduledFor as string | undefined) ?? fallback?.scheduledAt,
    returnAt: (raw.returnDate as string | undefined) ?? fallback?.returnAt,
    rentalPackageLabel: (raw.packageLabel as string | undefined) ?? fallback?.rentalPackageLabel,
  };
}

export function mapBackendMessage(raw: Record<string, unknown>): ChatMessage {
  return {
    id: String(raw.id ?? `msg-${Date.now()}`),
    bookingId: String(raw.bookingId ?? ''),
    sender: raw.sender === 'driver' ? 'driver' : 'rider',
    text: String(raw.text ?? ''),
    createdAt: String(raw.timestamp ?? new Date().toISOString()),
    delivered: true,
    voiceDurationSec: (raw.voiceDurationSec as number | undefined) ?? undefined,
  };
}

export function mapBackendTicket(raw: Record<string, unknown>): SupportTicket {
  const statusRaw = String(raw.status ?? 'open').toLowerCase();
  const status: SupportTicket['status'] =
    statusRaw === 'resolved' ? 'Resolved' : statusRaw === 'in_review' ? 'In Review' : 'Open';
  const msgs = Array.isArray(raw.messages) ? raw.messages : [];
  return {
    id: String(raw.id ?? ''),
    category: String(raw.category ?? 'General'),
    subject: String(raw.subject ?? ''),
    bookingId: (raw.bookingId as string | undefined) ?? undefined,
    status,
    createdAt: String(raw.createdAt ?? new Date().toISOString()),
    messages: msgs.map((m, idx) => {
      const item = m as Record<string, unknown>;
      return {
        id: String(item.id ?? `${raw.id}-m-${idx}`),
        sender: item.sender === 'support' ? 'support' : 'user',
        text: String(item.text ?? ''),
        createdAt: String(item.timestamp ?? item.createdAt ?? new Date().toISOString()),
        attachmentUri: (item.attachmentUrl as string | undefined) ?? (item.attachmentUri as string | undefined),
      };
    }),
  };
}

export const backendApi = {
  health: () =>
    request<{
      status: string;
      service: string;
      version: string;
      environment: string;
      modules: Record<string, boolean>;
    }>('/health'),

  sendOtp: (phone: string, role: 'rider' | 'driver' = 'rider') =>
    request<{ sent: boolean; phone: string; role: string; demoCode: string | null }>('/api/v1/auth/otp/send', {
      method: 'POST',
      body: JSON.stringify({ phone, role }),
    }),

  verifyOtp: (phone: string, code: string, role: 'rider' | 'driver' = 'rider', name?: string) =>
    request<{ token: string; user: Record<string, unknown> }>('/api/v1/auth/otp/verify', {
      method: 'POST',
      body: JSON.stringify({ phone, code, role, name }),
    }),

  getProfile: () => request<Record<string, unknown>>('/api/v1/profile'),

  updateProfile: (patch: { name?: string; email?: string; gender?: string; auto_use_coins?: boolean }) =>
    request<Record<string, unknown>>('/api/v1/profile', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  listCities: () => request<Array<Record<string, unknown>>>('/api/v1/catalog/cities'),
  listVehicles: () => request<Array<Record<string, unknown>>>('/api/v1/catalog/vehicles'),
  listCoupons: () => request<Array<Record<string, unknown>>>('/api/v1/catalog/coupons'),
  validateCoupon: (code: string, fare: number) =>
    request<{ valid: boolean; code?: string; discount: number; error?: string }>('/api/v1/catalog/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code, fare }),
    }),
  listFaqs: () => request<Array<{ id: number; category: string; question: string; answer: string }>>('/api/v1/catalog/faqs'),

  listFavorites: () => request<Place[]>('/api/v1/favorites'),
  addFavorite: (place: Place) =>
    request<Place>('/api/v1/favorites', {
      method: 'POST',
      body: JSON.stringify({
        name: place.name,
        address: place.address,
        category: place.category ?? 'saved',
        latitude: place.location.latitude,
        longitude: place.location.longitude,
        city_slug: place.citySlug,
      }),
    }),
  deleteFavorite: (favId: string) =>
    request<{ deleted: boolean }>(`/api/v1/favorites/${encodeURIComponent(favId)}`, { method: 'DELETE' }),

  listSosContacts: () => request<EmergencyContact[]>('/api/v1/sos/contacts'),
  addSosContact: (contact: Omit<EmergencyContact, 'id'>) =>
    request<EmergencyContact>('/api/v1/sos/contacts', {
      method: 'POST',
      body: JSON.stringify(contact),
    }),
  deleteSosContact: (contactId: string) =>
    request<{ deleted: boolean }>(`/api/v1/sos/contacts/${encodeURIComponent(contactId)}`, { method: 'DELETE' }),

  estimateFares: (payload: {
    pickup_lat: number;
    pickup_lng: number;
    drop_lat: number;
    drop_lng: number;
    coupon_code?: string;
    use_coins?: boolean;
  }) =>
    request<{ distanceKm: number; estimates: Array<Record<string, unknown>> }>('/api/v1/bookings/estimate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  listBookings: () => request<Array<Record<string, unknown>>>('/api/v1/bookings'),

  createBooking: (payload: {
    city_slug: string;
    category: string;
    vehicle_type: string;
    pickup: { name: string; address: string; latitude: number; longitude: number };
    drop: { name: string; address: string; latitude: number; longitude: number };
    stops?: Array<{ name: string; address: string; latitude: number; longitude: number }>;
    distance_km?: number;
    scheduled_for?: string;
    return_date?: string;
    package_label?: string;
    payment_method: string;
    coupon_code?: string;
    use_coins?: boolean;
  }) =>
    request<Record<string, unknown>>('/api/v1/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  editBookingDrop: (bookingId: string, drop: { name: string; address: string; latitude: number; longitude: number }) =>
    request<Record<string, unknown>>(`/api/v1/bookings/${encodeURIComponent(bookingId)}/drop`, {
      method: 'PATCH',
      body: JSON.stringify({ drop }),
    }),

  cancelBooking: (bookingId: string) =>
    request<Record<string, unknown>>(`/api/v1/bookings/${encodeURIComponent(bookingId)}/cancel`, {
      method: 'POST',
    }),

  rateBooking: (bookingId: string, rating: number, comment?: string) =>
    request<{ rated: boolean; rating: number }>(`/api/v1/bookings/${encodeURIComponent(bookingId)}/rating`, {
      method: 'POST',
      body: JSON.stringify({ rating, comment }),
    }),

  reassignBooking: (bookingId: string) =>
    request<Record<string, unknown>>(`/api/v1/bookings/${encodeURIComponent(bookingId)}/reassign`, {
      method: 'POST',
    }),

  createOutstationEnquiry: (payload: {
    pickup_name: string;
    drop_name: string;
    departure_date: string;
    return_date?: string;
    passengers: number;
    notes: string;
  }) =>
    request<Record<string, unknown>>('/api/v1/outstation/enquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  listMessages: (bookingId: string) =>
    request<Array<Record<string, unknown>>>(`/api/v1/bookings/${encodeURIComponent(bookingId)}/messages`),

  sendChatMessage: (bookingId: string, text: string, voiceDurationSec?: number) =>
    request<Record<string, unknown>>(`/api/v1/bookings/${encodeURIComponent(bookingId)}/messages`, {
      method: 'POST',
      body: JSON.stringify({
        text,
        kind: voiceDurationSec ? 'voice' : 'text',
        voice_duration_sec: voiceDurationSec,
      }),
    }),

  getWallet: async (): Promise<{ balance: number; transactions: WalletTransaction[] } | null> => {
    const res = await request<{ balance: number; transactions: WalletTransaction[] }>('/api/v1/wallet');
    if (!res) return null;
    return {
      balance: res.balance,
      transactions: res.transactions.map((t) => ({
        ...t,
        amount: t.type === 'ride' ? -Math.abs(t.amount) : Math.abs(t.amount),
      })),
    };
  },

  topUpWallet: (amount: number) =>
    request<{ balance: number; transactionId: string }>('/api/v1/wallet/topup', {
      method: 'POST',
      body: JSON.stringify({ amount }),
    }),

  getClub: async (): Promise<{ coins: number; autoUseCoins: boolean; totalCo2SavedKg: number; history: CoinHistoryEntry[] } | null> => {
    const res = await request<{ coins: number; autoUseCoins: boolean; totalCo2SavedKg: number; history: CoinHistoryEntry[] }>(
      '/api/v1/club'
    );
    if (!res) return null;
    return {
      ...res,
      history: res.history.map((e) => ({
        ...e,
        coins: e.type === 'redeemed' ? -Math.abs(e.coins) : Math.abs(e.coins),
      })),
    };
  },

  listTickets: () => request<Array<Record<string, unknown>>>('/api/v1/tickets'),

  createTicket: (payload: {
    subject: string;
    category: string;
    description: string;
    booking_id?: string;
    attachment_url?: string;
  }) =>
    request<Record<string, unknown>>('/api/v1/tickets', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  replyTicket: (ticketId: string, text: string) =>
    request<Record<string, unknown>>(`/api/v1/tickets/${encodeURIComponent(ticketId)}/reply`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    }),

  getVoiceStatus: () =>
    request<{
      enabled: boolean;
      provider: string;
      model: string;
      voice: string;
      agentName: string;
      livekitConfigured: boolean;
      googleApiConfigured: boolean;
      ready: boolean;
    }>('/api/v1/voice/status'),

  createVoiceToken: (citySlug = 'coimbatore') =>
    request<{ url: string; roomName: string; token: string; model: string; voice: string }>('/api/v1/voice/token', {
      method: 'POST',
      body: JSON.stringify({ city_slug: citySlug }),
    }),

  uploadFileBase64: (filename: string, contentType: string, dataBase64: string) =>
    request<{ id: string; url: string; sizeBytes: number; provider: string }>('/api/v1/uploads/base64', {
      method: 'POST',
      body: JSON.stringify({ filename, content_type: contentType, data_base64: dataBase64 }),
    }),

  getPaymentConfig: () =>
    request<{ provider: string; ready: boolean; currency: string; keyId: string }>('/api/v1/payments/config'),

  createPaymentOrder: (amount: number, purpose: 'wallet_topup' | 'ride' = 'wallet_topup', bookingId?: string) =>
    request<{ id: string; provider: string; providerOrderId: string; amount: number; status: string }>(
      '/api/v1/payments/orders',
      { method: 'POST', body: JSON.stringify({ amount, purpose, booking_id: bookingId }) }
    ),

  verifyPaymentOrder: (orderId: string, providerPaymentId = 'pay_sandbox_ok', providerSignature?: string) =>
    request<{ verified: boolean; orderId: string; status: string; walletBalance: number | null }>(
      `/api/v1/payments/orders/${encodeURIComponent(orderId)}/verify`,
      {
        method: 'POST',
        body: JSON.stringify({ provider_payment_id: providerPaymentId, provider_signature: providerSignature }),
      }
    ),

  registerDeviceToken: (token: string, platform: string) =>
    request<{ registered: boolean }>('/api/v1/devices/token', {
      method: 'POST',
      body: JSON.stringify({ token, platform, app_kind: 'rider' }),
    }),
};
