const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000').replace(/\/$/, '');

let authToken: string | null = null;

export const setBackendAuthToken = (token: string | null) => {
  authToken = token;
};

export const getBackendWsUrl = (bookingId: string) => {
  const wsBase = API_URL.replace(/^http/, 'ws');
  return `${wsBase}/ws/trips/${encodeURIComponent(bookingId)}`;
};

async function request<T>(path: string, init: RequestInit = {}): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...(init.headers ?? {}),
      },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export const backendApi = {
  health: () => request<{ status: string; database: string }>('/health'),

  sendOtp: (phone: string) =>
    request<{ sent: boolean; phone: string; demoCode: string }>('/api/v1/auth/otp/send', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    }),

  verifyOtp: (phone: string, code: string, name?: string) =>
    request<{ token: string; user: Record<string, unknown> }>('/api/v1/auth/otp/verify', {
      method: 'POST',
      body: JSON.stringify({ phone, code, name }),
    }),

  listBookings: () => request<Array<Record<string, unknown>>>('/api/v1/bookings'),

  createBooking: (payload: Record<string, unknown>) =>
    request<Record<string, unknown>>('/api/v1/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateBookingStatus: (bookingId: string, status: string, driverLocation?: { latitude: number; longitude: number }) =>
    request<Record<string, unknown>>(`/api/v1/bookings/${bookingId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, driver_location: driverLocation }),
    }),

  sendChatMessage: (bookingId: string, text: string, voiceDurationSec?: number) =>
    request<Record<string, unknown>>(`/api/v1/bookings/${bookingId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ sender: 'rider', text, voice_duration_sec: voiceDurationSec }),
    }),

  getWallet: () => request<{ balance: number; transactions: Array<Record<string, unknown>> }>('/api/v1/wallet'),

  topUpWallet: (amount: number) =>
    request<{ balance: number }>('/api/v1/wallet/topup', {
      method: 'POST',
      body: JSON.stringify({ amount }),
    }),

  getClub: () => request<{ coins: number; autoUseCoins: boolean; history: Array<Record<string, unknown>> }>('/api/v1/club'),

  listTickets: () => request<Array<Record<string, unknown>>>('/api/v1/tickets'),

  createTicket: (payload: { category: string; subject: string; message: string; attachment_uri?: string }) =>
    request<Record<string, unknown>>('/api/v1/tickets', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getVoiceStatus: () =>
    request<{ configured: boolean; model: string; agentName: string; livekitUrl: string | null }>(
      '/api/v1/voice/status'
    ),

  createVoiceToken: () =>
    request<{ url: string; room: string; token: string; model: string }>('/api/v1/voice/token', {
      method: 'POST',
    }),
};
