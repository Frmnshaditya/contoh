import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import { WEDDING_DATA } from '../../config/weddingData';
import { BotanicalDivider } from '../common/BotanicalDivider';
import { EditorialImage } from '../common/EditorialImage';

export function HeroSection() {
  const containerRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '12%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0.25]);

  const scrollToCouple = () => {
    document.getElementById('couple')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="hero"
      ref={containerRef}
      className="relative flex min-h-[88vh] sm:min-h-[92vh] w-full items-center justify-center overflow-hidden bg-[#2D241F] text-[#F8F5F0]"
    >
      {/* Parallax Editorial Image */}
      <motion.div
        style={{ y: imageY }}
        className="absolute inset-0 will-change-transform"
      >
        <motion.div
          initial={{ scale: 1.08 }}
          animate={{ scale: 1.0 }}
          transition={{ duration: 8, ease: 'easeOut' }}
          className="h-full w-full"
        >
          <EditorialImage
            src={WEDDING_DATA.heroImageUrl}
            alt={WEDDING_DATA.heroImageAlt}
            loading="eager"
            className="h-full w-full object-cover object-[50%_22%]"
          />
        </motion.div>
      </motion.div>

      {/* Measured Scrim for 4.5:1+ Contrast */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#241C18]/85 via-[#241C18]/45 to-[#241C18]/55"
      />

      <motion.div
        style={{ opacity: contentOpacity }}
        className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-6 py-20 text-center"
      >
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-xs sm:text-sm tracking-[0.3em] uppercase text-[#E6D9C8]"
        >
          {WEDDING_DATA.heroSubtitle}
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.14 }}
          className="mt-6 font-editorial text-5xl sm:text-7xl lg:text-8xl font-normal tracking-tight text-[#FFFFFF]"
        >
          <span className="block">{WEDDING_DATA.groom.shortName}</span>
          <span className="font-script-accent block my-1 text-4xl sm:text-5xl text-[#C7A982]">
            &amp;
          </span>
          <span className="block italic">{WEDDING_DATA.bride.shortName}</span>
        </motion.h1>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="my-8 w-full max-w-xs"
        >
          <BotanicalDivider variant="hairline" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="font-editorial text-lg sm:text-2xl tracking-[0.22em] text-[#F8F5F0]"
        >
          {WEDDING_DATA.weddingDateDots}
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="mt-2 text-xs sm:text-sm tracking-[0.14em] uppercase text-[#E6D9C8]/90"
        >
          Jakarta · Indonesia
        </motion.p>

        <motion.button
          type="button"
          onClick={scrollToCouple}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.6 }}
          aria-label="Gulir ke profil pasangan"
          className="mt-12 inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-[#E6D9C8] hover:text-[#FFFFFF] transition-colors py-2 px-4"
        >
          <span>Explore Invitation</span>
          <ArrowDown className="w-3.5 h-3.5" />
        </motion.button>
      </motion.div>
    </section>
  );
}
