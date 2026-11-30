import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Supports either an external audio file URL (`musicUrl`) or a gentle,
 * warm ambient acoustic-piano style chord progression synthesized cleanly via Web Audio API
 * when `musicUrl` is empty (so no missing MP3 asset ever breaks playback).
 */
export function useAudioPlayer(musicUrl: string) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const synthTimerRef = useRef<number | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const stopSynthLoop = useCallback(() => {
    if (synthTimerRef.current !== null) {
      window.clearInterval(synthTimerRef.current);
      synthTimerRef.current = null;
    }
    if (masterGainRef.current && audioCtxRef.current) {
      const now = audioCtxRef.current.currentTime;
      masterGainRef.current.gain.cancelScheduledValues(now);
      masterGainRef.current.gain.linearRampToValueAtTime(0.0001, now + 0.35);
    }
  }, []);

  const startSynthLoop = useCallback((muted: boolean) => {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContextClass();
      masterGainRef.current = audioCtxRef.current.createGain();
      masterGainRef.current.gain.value = muted ? 0.0001 : 0.12;
      masterGainRef.current.connect(audioCtxRef.current.destination);
    }

    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    if (masterGainRef.current) {
      const now = ctx.currentTime;
      masterGainRef.current.gain.cancelScheduledValues(now);
      masterGainRef.current.gain.linearRampToValueAtTime(muted ? 0.0001 : 0.12, now + 0.4);
    }

    if (synthTimerRef.current !== null) return;

    // Gentle romantic Fmaj7 -> Dm9 -> Bbmaj7 -> C6 arpeggio frequencies (Hz)
    const chords = [
      [174.61, 220.0, 261.63, 329.63],
      [146.83, 220.0, 261.63, 329.63],
      [116.54, 174.61, 220.0, 293.66],
      [130.81, 196.0, 220.0, 261.63],
    ];
    let step = 0;

    const playNotes = () => {
      if (!audioCtxRef.current || !masterGainRef.current) return;
      const chord = chords[step % chords.length];
      step += 1;

      chord.forEach((freq, idx) => {
        const currentCtx = audioCtxRef.current;
        const gainTarget = masterGainRef.current;
        if (!currentCtx || !gainTarget) return;

        const osc = currentCtx.createOscillator();
        const noteGain = currentCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;

        const startAt = currentCtx.currentTime + idx * 0.28;
        noteGain.gain.setValueAtTime(0.0001, startAt);
        noteGain.gain.exponentialRampToValueAtTime(0.28, startAt + 0.18);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, startAt + 3.2);

        osc.connect(noteGain);
        noteGain.connect(gainTarget);
        osc.start(startAt);
        osc.stop(startAt + 3.3);
      });
    };

    playNotes();
    synthTimerRef.current = window.setInterval(playNotes, 3400);
  }, []);

  useEffect(() => {
    if (!musicUrl) return;
    const audio = new Audio(musicUrl);
    audio.loop = true;
    audio.volume = 0.45;
    audioRef.current = audio;

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, [musicUrl]);

  useEffect(() => {
    return () => {
      stopSynthLoop();
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, [stopSynthLoop]);

  const play = useCallback(async () => {
    if (audioRef.current) {
      try {
        audioRef.current.muted = isMuted;
        await audioRef.current.play();
        setIsPlaying(true);
        return;
      } catch {
        // Fallback to soft Web Audio ambient synthesis if external file fails
      }
    }
    startSynthLoop(isMuted);
    setIsPlaying(true);
  }, [isMuted, startSynthLoop]);

  const pause = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    stopSynthLoop();
    setIsPlaying(false);
  }, [stopSynthLoop]);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      void play();
    }
  }, [isPlaying, pause, play]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (audioRef.current) {
        audioRef.current.muted = next;
      }
      if (masterGainRef.current && audioCtxRef.current) {
        const now = audioCtxRef.current.currentTime;
        masterGainRef.current.gain.cancelScheduledValues(now);
        masterGainRef.current.gain.linearRampToValueAtTime(
          next || !isPlaying ? 0.0001 : 0.12,
          now + 0.15
        );
      }
      return next;
    });
  }, [isPlaying]);

  return {
    isPlaying,
    isMuted,
    play,
    pause,
    togglePlay,
    toggleMute,
  };
}
