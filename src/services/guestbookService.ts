import { ENV_CONFIG } from '../config/env';
import { MOCK_GUESTBOOK_INITIAL, MOCK_GUESTBOOK_KEY } from '../config/mockData';
import { GuestbookEntry, GuestbookListResponse } from '../types/wedding';
import { appsScriptApi } from './appsScriptApi';

const delay = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

function loadMockEntries(): GuestbookEntry[] {
  try {
    const raw = localStorage.getItem(MOCK_GUESTBOOK_KEY);
    if (raw) {
      return JSON.parse(raw) as GuestbookEntry[];
    }
  } catch {
    // Fallback to initial seeded wishes
  }
  return MOCK_GUESTBOOK_INITIAL;
}

export const guestbookService = {
  async getEntries(page = 1, pageSize = 4): Promise<GuestbookListResponse> {
    if (!ENV_CONFIG.isDevelopmentMode()) {
      return appsScriptApi.get<GuestbookListResponse>('getGuestbook', {
        page,
        pageSize,
      });
    }

    await delay(380);
    const allApproved = loadMockEntries().filter((entry) => entry.status === 'approved');
    const sliceEnd = page * pageSize;
    return {
      items: allApproved.slice(0, sliceEnd),
      total: allApproved.length,
      hasMore: sliceEnd < allApproved.length,
    };
  },

  async createEntry(payload: { guestName: string; message: string }): Promise<GuestbookEntry> {
    if (!ENV_CONFIG.isDevelopmentMode()) {
      return appsScriptApi.post<GuestbookEntry, { guestName: string; message: string }>(
        'submitGuestbook',
        payload
      );
    }

    await delay(550);

    const newEntry: GuestbookEntry = {
      id: `gb-${Date.now()}`,
      guestName: payload.guestName.trim(),
      message: payload.message.trim(),
      createdAt: new Date().toISOString(),
      status: 'approved',
    };

    try {
      const current = loadMockEntries();
      const updated = [newEntry, ...current];
      localStorage.setItem(MOCK_GUESTBOOK_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }

    return newEntry;
  },
};
