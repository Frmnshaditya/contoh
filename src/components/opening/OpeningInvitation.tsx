import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MailOpen, Volume2, VolumeX } from 'lucide-react';
import { WEDDING_DATA } from '../../config/weddingData';
import { useInvitation } from '../../context/InvitationContext';
import { useMusic } from '../../context/MusicContext';
import { BotanicalDivider } from '../common/BotanicalDivider';
import { EditorialImage } from '../common/EditorialImage';

export function OpeningInvitation() {
  const { invitation, isLoading, isOpened, openInvitation } = useInvitation();
  const { play } = useMusic();
  const [enableMusicOnOpen, setEnableMusicOnOpen] = useState(true);

  const handleOpen = () => {
    if (enableMusicOnOpen) {
      void play();
    }
    openInvitation();
  };

  return (
    <AnimatePresence>
      {!isOpened && (
        <motion.section
          key="opening-cover"
          aria-label="Pembuka Undangan Pernikahan"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#2D241F] text-[#F8F5F0]"
        >
          {/* Background Photography with subtle slow breath */}
          <motion.div
            initial={{ scale: 1.06, opacity: 0.75 }}
            animate={{ scale: 1.0, opacity: 1 }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            <EditorialImage
              src={WEDDING_DATA.openingImageUrl}
              alt={WEDDING_DATA.closingImageAlt}
              loading="eager"
              className="h-full w-full object-cover object-center"
            />
          </motion.div>

          {/* Soft Warm Editorial Scrim */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#2B221D]/70 via-[#2B221D]/55 to-[#2B221D]/85"
          />

          {/* Decorative subtle inner hairline frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 sm:inset-8 border border-[#F8F5F0]/20"
          />

          <div className="relative z-10 mx-auto flex max-w-xl flex-col items-center px-6 py-10 text-center">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.12 }}
              className="text-xs tracking-[0.28em] uppercase text-[#E6D9C8]"
            >
              The Wedding Of
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.24 }}
              className="mt-4 font-editorial italic text-5xl sm:text-6xl lg:text-7xl font-normal tracking-tight text-[#FFFFFF]"
            >
              {WEDDING_DATA.coupleHeadline}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.36 }}
              className="mt-3 text-xs sm:text-sm tracking-[0.26em] uppercase text-[#E6D9C8]"
            >
              {WEDDING_DATA.weddingDateDisplay}
            </motion.p>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.45 }}
              className="my-7 w-full"
            >
              <BotanicalDivider variant="hairline" />
            </motion.div>

            {/* Personalized Guest Greeting */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.52 }}
              className="w-full max-w-md space-y-1.5"
            >
              <p className="text-xs tracking-[0.16em] uppercase text-[#E6D9C8]/90">
                Kepada Yth. {invitation?.salutation || 'Bapak/Ibu/Saudara/i'}
              </p>

              {isLoading ? (
                <div className="mx-auto mt-2 h-8 w-52 animate-pulse rounded bg-[#F8F5F0]/15" />
              ) : invitation?.hasPersonalizedGuest ? (
                <p className="font-editorial text-2xl sm:text-3xl text-[#FFFFFF] pt-1">
                  {invitation.guestName}
                </p>
              ) : (
                <p className="font-editorial italic text-xl sm:text-2xl text-[#FFFFFF] pt-1">
                  Tamu Undangan yang Kami Hormati
                </p>
              )}

              {invitation?.hasPersonalizedGuest && (
                <p className="pt-1 text-xs text-[#E6D9C8]/80">
                  Undangan Khusus · Kuota {invitation.quota} Orang
                </p>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.64 }}
              className="mt-8 flex flex-col items-center gap-4"
            >
              <button
                type="button"
                onClick={handleOpen}
                className="group inline-flex min-h-[46px] items-center gap-3 rounded-lg bg-[#F8F5F0] px-7 py-3 text-xs font-semibold tracking-[0.18em] uppercase text-[#40352F] shadow-lg transition-all duration-200 hover:bg-[#E6D9C8] hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap"
              >
                <MailOpen className="w-4 h-4 text-[#8A7356] transition-transform duration-200 group-hover:scale-110" />
                <span>Buka Undangan</span>
              </button>

              <button
                type="button"
                onClick={() => setEnableMusicOnOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 py-1.5 text-xs text-[#E6D9C8]/85 hover:text-[#FFFFFF] transition-colors"
              >
                {enableMusicOnOpen ? (
                  <Volume2 className="w-3.5 h-3.5 text-[#C7A982]" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-[#E6D9C8]/60" />
                )}
                <span>
                  {enableMusicOnOpen
                    ? 'Putar musik pengiring saat dibuka'
                    : 'Buka tanpa musik pengiring'}
                </span>
              </button>
            </motion.div>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
