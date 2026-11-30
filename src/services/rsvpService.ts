import { ENV_CONFIG } from '../config/env';
import { MOCK_RSVP_KEY } from '../config/mockData';
import { RsvpPayload, RsvpRecord } from '../types/wedding';
import { appsScriptApi } from './appsScriptApi';

const delay = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

function readStoredRsvps(): Record<string, RsvpRecord> {
  try {
    const raw = localStorage.getItem(MOCK_RSVP_KEY);
    return raw ? (JSON.parse(raw) as Record<string, RsvpRecord>) : {};
  } catch {
    return {};
  }
}

export const rsvpService = {
  async getExistingRsvp(guestToken: string): Promise<RsvpRecord | null> {
    if (!ENV_CONFIG.isDevelopmentMode()) {
      return appsScriptApi.get<RsvpRecord | null>('getRsvp', { token: guestToken });
    }

    await delay(200);
    const map = readStoredRsvps();
    return map[guestToken] ?? null;
  },

  async submitRsvp(payload: RsvpPayload): Promise<RsvpRecord> {
    if (!ENV_CONFIG.isDevelopmentMode()) {
      return appsScriptApi.post<RsvpRecord, RsvpPayload>('submitRsvp', payload);
    }

    await delay(650);

    const record: RsvpRecord = {
      ...payload,
      guestCount: payload.attendance === 'not_attending' ? 0 : payload.guestCount,
      id: `RSVP-${Date.now().toString(36).toUpperCase()}`,
      submittedAt: new Date().toISOString(),
    };

    try {
      const existing = readStoredRsvps();
      existing[payload.guestToken] = record;
      localStorage.setItem(MOCK_RSVP_KEY, JSON.stringify(existing));
    } catch {
      // Ignore storage quota errors in private mode
    }

    return record;
  },
};
