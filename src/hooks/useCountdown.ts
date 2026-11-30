import { useEffect, useState } from 'react';

export interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
  isWeddingDay: boolean;
  daysSince: number;
}

function calculateCountdown(targetIso: string): CountdownState {
  const now = new Date();
  const target = new Date(targetIso);
  const diffMs = target.getTime() - now.getTime();

  const isSameDay =
    now.getFullYear() === target.getFullYear() &&
    now.getMonth() === target.getMonth() &&
    now.getDate() === target.getDate();

  if (diffMs <= 0) {
    const elapsedDays = Math.max(0, Math.floor(Math.abs(diffMs) / (1000 * 60 * 60 * 24)));
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isPast: true,
      isWeddingDay: isSameDay,
      daysSince: elapsedDays,
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / (60 * 60 * 24));
  const hours = Math.floor((totalSeconds % (60 * 60 * 24)) / (60 * 60));
  const minutes = Math.floor((totalSeconds % (60 * 60)) / 60);
  const seconds = totalSeconds % 60;

  return {
    days,
    hours,
    minutes,
    seconds,
    isPast: false,
    isWeddingDay: isSameDay,
    daysSince: 0,
  };
}

export function useCountdown(targetIso: string): CountdownState {
  const [countdown, setCountdown] = useState<CountdownState>(() =>
    calculateCountdown(targetIso)
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(calculateCountdown(targetIso));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [targetIso]);

  return countdown;
}
