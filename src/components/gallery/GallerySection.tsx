import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { WEDDING_DATA } from '../../config/weddingData';
import { GalleryPhoto } from '../../types/wedding';
import { BotanicalDivider } from '../common/BotanicalDivider';
import { EditorialImage } from '../common/EditorialImage';
import { Reveal } from '../common/Reveal';

function getGridSpanClass(aspect: GalleryPhoto['aspect'], index: number): string {
  if (index === 0) return 'md:col-span-7 md:row-span-2 aspect-[4/3] md:aspect-auto md:min-h-[440px]';
  if (index === 1) return 'md:col-span-5 aspect-[3/4] md:min-h-[320px]';
  if (index === 2) return 'md:col-span-5 aspect-square md:min-h-[260px]';
  if (index === 3) return 'md:col-span-4 aspect-[3/4] md:min-h-[340px]';
  if (index === 4) return 'md:col-span-8 aspect-[16/10] md:min-h-[340px]';
  return aspect === 'wide'
    ? 'md:col-span-12 aspect-[16/9] md:aspect-[21/9]'
    : 'md:col-span-6 aspect-[4/3]';
}

export function GallerySection() {
  const photos = WEDDING_DATA.gallery;
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const closeLightbox = useCallback(() => setActiveIndex(null), []);

  const showPrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + photos.length) % photos.length
    );
  }, [photos.length]);

  const showNext = useCallback(() => {
    setActiveIndex((prev) => (prev === null ? null : (prev + 1) % photos.length));
  }, [photos.length]);

  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeLightbox();
      if (event.key === 'ArrowLeft') showPrev();
      if (event.key === 'ArrowRight') showNext();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeIndex, closeLightbox, showNext, showPrev]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 45) {
      if (delta > 0) showPrev();
      else showNext();
    }
  };

  const currentPhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <section
      id="gallery"
      className="bg-[#F1EAE0] py-20 sm:py-28 px-4 sm:px-8 border-b border-[#40352F]/10"
    >
      <div className="mx-auto max-w-6xl">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs tracking-[0.26em] uppercase text-[#8A7356]">
            Editorial Portraits
          </p>
          <h2 className="mt-3 font-editorial text-3xl sm:text-5xl font-normal text-[#40352F]">
            Moments Captured
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#514A45]">
            Potret kecil dari perjalanan yang membawa kami menuju hari penuh syukur ini.
          </p>
          <BotanicalDivider className="mt-8" />
        </Reveal>

        {/* Asymmetric Editorial Grid */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">
          {photos.map((photo, index) => (
            <Reveal
              key={photo.id}
              delay={(index % 3) * 0.08}
              className={getGridSpanClass(photo.aspect, index)}
            >
              <button
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Lihat foto ${photo.caption}`}
                className="group relative h-full w-full overflow-hidden rounded-xl bg-[#E6D9C8] border border-[#40352F]/10 text-left focus-visible:ring-2 focus-visible:ring-[#C7A982]"
              >
                <EditorialImage
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  className={`h-full w-full object-cover ${
                    photo.focusPosition || 'object-center'
                  } transition-transform duration-700 ease-out group-hover:scale-[1.04]`}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#241C18]/65 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <p className="font-editorial italic text-base sm:text-lg text-[#FFFFFF]">
                    {photo.caption}
                  </p>
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F8F5F0]/90 text-[#40352F]">
                    <Expand className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Responsive Lightbox */}
      <AnimatePresence>
        {currentPhoto && activeIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            role="dialog"
            aria-modal="true"
            aria-label="Penampil Galeri Foto"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#1F1814]/95 p-4 sm:p-8 text-[#F8F5F0]"
          >
            {/* Top Bar */}
            <div className="flex w-full max-w-5xl items-center justify-between pb-4">
              <p className="text-xs tracking-[0.2em] uppercase text-[#E6D9C8] tabular-nums">
                {activeIndex + 1} / {photos.length}
              </p>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Tutup galeri"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F8F5F0]/20 text-[#F8F5F0] hover:bg-[#F8F5F0]/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Image Stage */}
            <div className="relative flex w-full max-w-5xl flex-1 items-center justify-center min-h-0">
              <button
                type="button"
                onClick={showPrev}
                aria-label="Foto sebelumnya"
                className="hidden sm:inline-flex mr-4 h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#F8F5F0]/20 text-[#F8F5F0] hover:bg-[#F8F5F0]/10 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <motion.div
                key={currentPhoto.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25 }}
                className="relative max-h-[72vh] w-full flex items-center justify-center overflow-hidden rounded-lg"
              >
                <EditorialImage
                  src={currentPhoto.src}
                  alt={currentPhoto.alt}
                  loading="eager"
                  className="max-h-[72vh] w-auto max-w-full rounded-lg object-contain"
                />
              </motion.div>

              <button
                type="button"
                onClick={showNext}
                aria-label="Foto berikutnya"
                className="hidden sm:inline-flex ml-4 h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#F8F5F0]/20 text-[#F8F5F0] hover:bg-[#F8F5F0]/10 transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Caption + Mobile Controls */}
            <div className="mt-4 flex w-full max-w-5xl flex-col items-center gap-3 text-center">
              <p className="font-editorial italic text-xl text-[#FFFFFF]">
                {currentPhoto.caption}
              </p>
              <div className="flex sm:hidden items-center gap-4">
                <button
                  type="button"
                  onClick={showPrev}
                  aria-label="Foto sebelumnya"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F8F5F0]/25"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Foto berikutnya"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F8F5F0]/25"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
