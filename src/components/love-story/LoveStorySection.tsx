import { WEDDING_DATA } from '../../config/weddingData';
import { BotanicalDivider } from '../common/BotanicalDivider';
import { EditorialImage } from '../common/EditorialImage';
import { Reveal } from '../common/Reveal';

export function LoveStorySection() {
  return (
    <section
      id="story"
      className="bg-[#F8F5F0] py-20 sm:py-28 px-4 sm:px-8 border-b border-[#40352F]/10"
    >
      <div className="mx-auto max-w-4xl">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs tracking-[0.26em] uppercase text-[#8A7356]">
            Our Story
          </p>
          <h2 className="mt-3 font-editorial text-3xl sm:text-5xl font-normal text-[#40352F]">
            Jejak Langkah Bersama
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#514A45]">
            Setiap musim membawa cerita yang perlahan menyatukan dua perjalanan
            menjadi satu tujuan.
          </p>
          <BotanicalDivider className="mt-8" />
        </Reveal>

        <div className="relative mt-16 space-y-12 sm:space-y-16">
          {/* Vertical Hairline Timeline Spine on Desktop */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute left-1/2 top-4 bottom-4 w-px -translate-x-1/2 bg-[#C7A982]/40"
          />

          {WEDDING_DATA.loveStory.map((chapter, index) => {
            const isEven = index % 2 === 0;

            return (
              <Reveal key={chapter.id} delay={index * 0.08}>
                <article className="relative grid grid-cols-1 md:grid-cols-12 items-center gap-6 md:gap-10">
                  {/* Center Dot on Desktop Spine */}
                  <span
                    aria-hidden="true"
                    className="hidden md:block absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-[#8A7356] bg-[#F8F5F0]"
                  />

                  {/* Image Column */}
                  <div
                    className={`md:col-span-5 ${
                      isEven ? 'md:order-1' : 'md:order-2 md:col-start-8'
                    }`}
                  >
                    <div className="overflow-hidden rounded-xl border border-[#40352F]/10 bg-[#E6D9C8]/40 aspect-[4/3]">
                      <EditorialImage
                        src={chapter.imageUrl}
                        alt={chapter.imageAlt}
                        className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                      />
                    </div>
                  </div>

                  {/* Story Text Column */}
                  <div
                    className={`md:col-span-5 space-y-2.5 ${
                      isEven
                        ? 'md:order-2 md:col-start-8 md:text-left'
                        : 'md:order-1 md:col-start-1 md:text-right'
                    }`}
                  >
                    <div
                      className={`flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-[#8A7356] ${
                        isEven ? 'md:justify-start' : 'md:justify-end'
                      }`}
                    >
                      <span>{chapter.chapterNumber}</span>
                      <span aria-hidden="true">·</span>
                      <span>{chapter.dateLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{chapter.location}</span>
                    </div>

                    <h3 className="font-editorial italic text-2xl sm:text-3xl text-[#40352F]">
                      {chapter.title}
                    </h3>

                    <p className="text-sm sm:text-base leading-relaxed text-[#514A45]">
                      {chapter.story}
                    </p>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
