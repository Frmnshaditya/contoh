import { ENV_CONFIG } from '../config/env';
import { MOCK_INVITATIONS } from '../config/mockData';
import { GuestInvitation } from '../types/wedding';
import { appsScriptApi } from './appsScriptApi';

const delay = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

const CHECKIN_OVERRIDE_KEY = 'wedding_mock_checkin_override_v1';

function readCheckinOverride(token: string): { checkedIn: boolean; checkedInAt?: string } | null {
  try {
    const raw = localStorage.getItem(CHECKIN_OVERRIDE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, { checkedIn: boolean; checkedInAt?: string }>;
    return map[token] ?? null;
  } catch {
    return null;
  }
}

export const invitationService = {
  async resolveInvitation(params: {
    token?: string;
    guestName?: string;
  }): Promise<GuestInvitation> {
    const normalizedToken = params.token?.trim();
    const normalizedGuest = params.guestName?.trim();

    if (!ENV_CONFIG.isDevelopmentMode()) {
      return appsScriptApi.get<GuestInvitation>('getInvitation', {
        token: normalizedToken,
        to: normalizedGuest,
      });
    }

    await delay(320);

    if (normalizedToken && MOCK_INVITATIONS[normalizedToken]) {
      const base = MOCK_INVITATIONS[normalizedToken];
      const override = readCheckinOverride(base.token);
      return override ? { ...base, ...override } : base;
    }

    if (normalizedGuest && normalizedGuest.length > 0) {
      const cleanToken =
        normalizedToken ||
        `INV-${normalizedGuest
          .toUpperCase()
          .replace(/[^A-Z0-9]/g, '')
          .slice(0, 8) || 'GUEST'}`;
      const override = readCheckinOverride(cleanToken);
      return {
        token: cleanToken,
        guestName: normalizedGuest,
        salutation: 'Bapak/Ibu/Saudara/i',
        quota: 2,
        checkedIn: override?.checkedIn ?? false,
        checkedInAt: override?.checkedInAt,
        tableName: 'Meja Undangan Khusus',
        qrPayload: `WEDDING-CHECKIN:AS2026:${cleanToken}`,
        hasPersonalizedGuest: true,
      };
    }

    // Elegant general invitation fallback when opened without ?to= or ?token=
    const fallbackToken = normalizedToken || 'INV-2026-PRIVATE';
    const override = readCheckinOverride(fallbackToken);
    return {
      token: fallbackToken,
      guestName: 'Tamu Undangan Terhormat',
      salutation: 'Bapak/Ibu/Saudara/i',
      quota: 2,
      checkedIn: override?.checkedIn ?? false,
      checkedInAt: override?.checkedInAt,
      tableName: 'Guest Conservatory',
      qrPayload: `WEDDING-CHECKIN:AS2026:${fallbackToken}`,
      hasPersonalizedGuest: false,
    };
  },

  async refreshCheckInStatus(token: string): Promise<GuestInvitation> {
    if (!ENV_CONFIG.isDevelopmentMode()) {
      return appsScriptApi.get<GuestInvitation>('getInvitationStatus', { token });
    }
    return this.resolveInvitation({ token });
  },
};
