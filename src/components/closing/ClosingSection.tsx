import { WEDDING_DATA } from '../../config/weddingData';
import { BotanicalDivider } from '../common/BotanicalDivider';
import { EditorialImage } from '../common/EditorialImage';
import { Reveal } from '../common/Reveal';

export function ClosingSection() {
  return (
    <footer className="relative overflow-hidden bg-[#2D241F] text-[#F8F5F0]">
      <div className="relative py-24 sm:py-32 px-4 sm:px-8">
        <div className="absolute inset-0">
          <EditorialImage
            src={WEDDING_DATA.closingImageUrl}
            alt={WEDDING_DATA.closingImageAlt}
            className="h-full w-full object-cover object-center opacity-50"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#241C18]/92 via-[#241C18]/70 to-[#241C18]/80"
          />
        </div>

        <Reveal className="relative z-10 mx-auto max-w-2xl text-center space-y-6">
          <p className="text-xs tracking-[0.28em] uppercase text-[#E6D9C8]">
            With Love &amp; Gratitude
          </p>

          <blockquote className="font-editorial italic text-xl sm:text-2xl leading-relaxed text-[#FFFFFF]">
            “{WEDDING_DATA.closingQuote}”
          </blockquote>

          <BotanicalDivider variant="hairline" className="py-2" />

          <p className="text-sm sm:text-base leading-relaxed text-[#E6D9C8]">
            {WEDDING_DATA.closingThankYou}
          </p>

          <p className="text-xs tracking-[0.2em] uppercase text-[#C7A982]">
            Thank you for being part of our special day
          </p>

          <p className="pt-2 font-editorial italic text-4xl sm:text-5xl text-[#FFFFFF]">
            {WEDDING_DATA.coupleHeadline}
          </p>

          <p className="text-xs tracking-[0.24em] uppercase text-[#E6D9C8]/80">
            {WEDDING_DATA.weddingDateDots}
          </p>
        </Reveal>
      </div>

      <div className="relative z-10 border-t border-[#F8F5F0]/10 bg-[#231B17] py-5 px-4 text-center">
        <p className="text-xs text-[#E6D9C8]/65">
          Private Wedding Invitation · {WEDDING_DATA.coupleHeadline} ·{' '}
          {WEDDING_DATA.weddingDateDisplay}
        </p>
      </div>
    </footer>
  );
}
