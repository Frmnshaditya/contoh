import { motion } from 'motion/react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { WEDDING_DATA } from '../../config/weddingData';
import { useInvitation } from '../../context/InvitationContext';
import { useMusic } from '../../context/MusicContext';

export function FloatingMusicControl() {
  const { isOpened } = useInvitation();
  const { isPlaying, isMuted, togglePlay, toggleMute } = useMusic();

  if (!isOpened) {
    return null;
  }

  return (
    <div
      className="fixed bottom-4 right-4 z-40 flex items-center gap-1.5 rounded-full bg-[#40352F]/92 text-[#F8F5F0] border border-[#F8F5F0]/15 shadow-lg backdrop-blur-md px-2 py-1.5"
      role="region"
      aria-label="Kontrol Musik Latar"
    >
      <button
        type="button"
        onClick={togglePlay}
        aria-label={isPlaying ? 'Jeda musik' : 'Putar musik'}
        className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#C7A982]/20 text-[#F8F5F0] hover:bg-[#C7A982]/35 transition-colors"
      >
        {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
      </button>

      {/* Subtle animated equalizer bars when playing */}
      <div className="hidden sm:flex items-center gap-2 px-1.5">
        <div className="flex items-end gap-0.5 h-3" aria-hidden="true">
          {[0, 1, 2].map((bar) => (
            <motion.span
              key={bar}
              animate={
                isPlaying && !isMuted
                  ? { scaleY: [0.35, 1, 0.45, 0.85, 0.35] }
                  : { scaleY: 0.3 }
              }
              transition={{
                duration: 1.1,
                repeat: Infinity,
                delay: bar * 0.18,
                ease: 'easeInOut',
              }}
              className="w-0.5 h-3 origin-bottom bg-[#C7A982] rounded-full"
            />
          ))}
        </div>
        <span className="max-w-[140px] truncate text-[11px] text-[#E6D9C8]">
          {WEDDING_DATA.musicTitle}
        </span>
      </div>

      <button
        type="button"
        onClick={toggleMute}
        aria-label={isMuted ? 'Aktifkan suara' : 'Bisukan suara'}
        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#E6D9C8] hover:text-[#FFFFFF] hover:bg-[#F8F5F0]/10 transition-colors"
      >
        {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
}
