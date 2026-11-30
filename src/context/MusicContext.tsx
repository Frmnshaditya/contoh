import React, { createContext, useContext } from 'react';
import { WEDDING_DATA } from '../config/weddingData';
import { useAudioPlayer } from '../hooks/useAudioPlayer';

interface MusicContextValue {
  isPlaying: boolean;
  isMuted: boolean;
  play: () => Promise<void>;
  pause: () => void;
  togglePlay: () => void;
  toggleMute: () => void;
}

const MusicContext = createContext<MusicContextValue | undefined>(undefined);

export function MusicProvider({ children }: { children: React.ReactNode }) {
  const audio = useAudioPlayer(WEDDING_DATA.musicUrl);

  return <MusicContext.Provider value={audio}>{children}</MusicContext.Provider>;
}

export function useMusic(): MusicContextValue {
  const ctx = useContext(MusicContext);
  if (!ctx) {
    throw new Error('useMusic must be used within MusicProvider');
  }
  return ctx;
}
