import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { invitationService } from '../services/invitationService';
import { GuestInvitation } from '../types/wedding';

interface InvitationContextValue {
  invitation: GuestInvitation | null;
  isLoading: boolean;
  error: string | null;
  isOpened: boolean;
  openInvitation: () => void;
  refreshInvitationStatus: () => Promise<void>;
}

const InvitationContext = createContext<InvitationContextValue | undefined>(undefined);

export function InvitationProvider({ children }: { children: React.ReactNode }) {
  const [searchParams] = useSearchParams();
  const { guestToken } = useParams<{ guestToken?: string }>();

  const queryToken = searchParams.get('token') || searchParams.get('code') || guestToken || undefined;
  const queryGuest = searchParams.get('to') || searchParams.get('guest') || undefined;

  const [invitation, setInvitation] = useState<GuestInvitation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOpened, setIsOpened] = useState(false);

  const loadInvitation = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await invitationService.resolveInvitation({
        token: queryToken,
        guestName: queryGuest,
      });
      setInvitation(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data undangan.');
    } finally {
      setIsLoading(false);
    }
  }, [queryGuest, queryToken]);

  useEffect(() => {
    void loadInvitation();
  }, [loadInvitation]);

  const refreshInvitationStatus = useCallback(async () => {
    if (!invitation) return;
    try {
      const updated = await invitationService.refreshCheckInStatus(invitation.token);
      setInvitation(updated);
    } catch {
      // Keep existing state silently if refresh fails
    }
  }, [invitation]);

  const openInvitation = useCallback(() => {
    setIsOpened(true);
  }, []);

  return (
    <InvitationContext.Provider
      value={{
        invitation,
        isLoading,
        error,
        isOpened,
        openInvitation,
        refreshInvitationStatus,
      }}
    >
      {children}
    </InvitationContext.Provider>
  );
}

export function useInvitation(): InvitationContextValue {
  const ctx = useContext(InvitationContext);
  if (!ctx) {
    throw new Error('useInvitation must be used within InvitationProvider');
  }
  return ctx;
}
