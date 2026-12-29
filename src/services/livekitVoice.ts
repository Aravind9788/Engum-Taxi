import { Platform } from 'react-native';

import { backendApi } from '@/services/backendApi';

export interface VoiceDraftEvent {
  step: string;
  text: string;
  draft: {
    city_slug?: string;
    pickup?: { name: string } | null;
    drop?: { name: string } | null;
    vehicle_type?: string | null;
    estimated_fare?: number | null;
    confirmed_booking_id?: string | null;
    start_otp?: string | null;
    dispatched_offer_id?: string | null;
  };
}

export interface LiveVoiceSession {
  roomName: string;
  disconnect: () => Promise<void>;
}

/**
 * Connects to a LiveKit Cloud room running EngumBookingAgent (gemini-live-1).
 * Uses dynamic import so Expo web & non-WebRTC environments stay lightweight.
 */
export async function connectLiveVoiceSession(
  citySlug: string,
  callbacks: {
    onDraft: (event: VoiceDraftEvent) => void;
    onStateChange: (state: 'connecting' | 'connected' | 'disconnected', detail?: string) => void;
  }
): Promise<LiveVoiceSession | null> {
  if (Platform.OS !== 'web') {
    callbacks.onStateChange(
      'disconnected',
      'Live WebRTC voice works on Web right now. For Android/iOS builds, add @livekit/react-native in an EAS dev build.'
    );
    return null;
  }

  callbacks.onStateChange('connecting', 'Requesting LiveKit session token...');
  const creds = await backendApi.createVoiceToken(citySlug);
  if (!creds?.url || !creds?.token) {
    callbacks.onStateChange('disconnected', 'Voice token unavailable. Check LiveKit Cloud keys in backend .env.');
    return null;
  }

  const { Room, RoomEvent } = await import('livekit-client');
  const room = new Room({ adaptiveStream: true, dynacast: true });
  const attachedElements: HTMLElement[] = [];

  room.on(RoomEvent.TrackSubscribed, (track) => {
    if (track.kind === 'audio') {
      const el = track.attach();
      el.style.display = 'none';
      document.body.appendChild(el);
      attachedElements.push(el);
    }
  });

  room.on(RoomEvent.DataReceived, (payload, _participant, _kind, topic) => {
    if (topic !== 'engum.draft') return;
    try {
      const decoded = new TextDecoder().decode(payload);
      const parsed = JSON.parse(decoded) as VoiceDraftEvent;
      callbacks.onDraft(parsed);
    } catch {
      // ignore malformed frames
    }
  });

  room.on(RoomEvent.Disconnected, () => {
    attachedElements.forEach((el) => el.remove());
    callbacks.onStateChange('disconnected', 'Voice session ended.');
  });

  try {
    await room.connect(creds.url, creds.token);
    await room.localParticipant.setMicrophoneEnabled(true);
    callbacks.onStateChange('connected', `Connected to ${creds.model} • Speak naturally`);
    return {
      roomName: creds.roomName,
      disconnect: async () => {
        attachedElements.forEach((el) => el.remove());
        await room.disconnect();
      },
    };
  } catch (err) {
    attachedElements.forEach((el) => el.remove());
    const message = err instanceof Error ? err.message : 'Microphone or LiveKit connection failed.';
    callbacks.onStateChange('disconnected', message);
    return null;
  }
}
