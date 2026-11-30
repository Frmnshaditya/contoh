import { WEDDING_DATA } from '../../config/weddingData';
import { CouplePerson } from '../../types/wedding';
import { BotanicalDivider } from '../common/BotanicalDivider';
import { EditorialImage } from '../common/EditorialImage';
import { Reveal } from '../common/Reveal';

function CoupleEditorialProfile({
  person,
  reversed = false,
}: {
  person: CouplePerson;
  reversed?: boolean;
}) {
  return (
    <div
      className={`grid grid-cols-1 md:grid-cols-12 items-center gap-8 md:gap-12 lg:gap-16 ${
        reversed ? 'md:text-right' : 'md:text-left'
      }`}
    >
      {/* Portrait Column */}
      <div
        className={`md:col-span-5 ${
          reversed ? 'md:order-2 md:col-start-8' : 'md:order-1'
        }`}
      >
        <div className="relative mx-auto max-w-sm md:max-w-none overflow-hidden rounded-xl bg-[#E6D9C8]/50 aspect-[3/4] border border-[#40352F]/10">
          <EditorialImage
            src={person.portraitUrl}
            alt={person.portraitAlt}
            className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-[1.03]"
          />
        </div>
      </div>

      {/* Editorial Bio Column */}
      <div
        className={`md:col-span-6 space-y-4 text-center ${
          reversed
            ? 'md:order-1 md:col-start-2 md:text-right'
            : 'md:order-2 md:col-start-7 md:text-left'
        }`}
      >
        <p className="text-xs tracking-[0.24em] uppercase text-[#8A7356]">
          {person.roleLabel}
        </p>

        <h3 className="font-editorial italic text-4xl sm:text-5xl font-normal text-[#40352F]">
          {person.fullName}
        </h3>

        <div
          className={`h-px w-16 bg-[#C7A982]/60 mx-auto ${
            reversed ? 'md:ml-auto md:mr-0' : 'md:mr-auto md:ml-0'
          }`}
        />

        <p className="text-sm sm:text-base leading-relaxed text-[#514A45] max-w-md mx-auto md:mx-0">
          {person.bio}
        </p>

        <div className="pt-2 space-y-1 text-sm text-[#40352F]">
          <p className="text-xs tracking-[0.12em] uppercase text-[#8A7356]">
            {person.parentRelation}
          </p>
          <p className="font-editorial text-lg">
            {person.fatherName} &amp; {person.motherName}
          </p>
        </div>

        {person.instagram && (
          <p className="pt-1 text-xs tracking-[0.08em] text-[#514A45]/80">
            {person.instagram}
          </p>
        )}
      </div>
    </div>
  );
}

export function CoupleProfileSection() {
  return (
    <section
      id="couple"
      className="bg-[#F8F5F0] py-20 sm:py-28 px-4 sm:px-8 border-b border-[#40352F]/10"
    >
      <div className="mx-auto max-w-5xl">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs tracking-[0.26em] uppercase text-[#8A7356]">
            Mempelai Berbahagia
          </p>
          <h2 className="mt-3 font-editorial text-3xl sm:text-5xl font-normal text-[#40352F]">
            Dengan Memohon Rahmat &amp; Ridho Tuhan
          </h2>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#514A45]">
            Kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri upacara
            pernikahan putra-putri kami.
          </p>
          <BotanicalDivider className="mt-8" />
        </Reveal>

        <div className="mt-16 sm:mt-20 space-y-16 sm:space-y-24">
          <Reveal>
            <CoupleEditorialProfile person={WEDDING_DATA.groom} />
          </Reveal>

          <Reveal>
            <div className="flex items-center justify-center">
              <span className="font-script-accent text-4xl sm:text-5xl text-[#C7A982]">
                &amp;
              </span>
            </div>
          </Reveal>

          <Reveal>
            <CoupleEditorialProfile person={WEDDING_DATA.bride} reversed />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
