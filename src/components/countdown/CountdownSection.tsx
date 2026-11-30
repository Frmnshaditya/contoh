import { WEDDING_DATA } from '../../config/weddingData';
import { useCountdown } from '../../hooks/useCountdown';
import { Reveal } from '../common/Reveal';

export function CountdownSection() {
  const { days, hours, minutes, seconds, isPast, isWeddingDay, daysSince } =
    useCountdown(WEDDING_DATA.weddingDateIso);

  const units = [
    { label: 'Hari', value: days },
    { label: 'Jam', value: hours },
    { label: 'Menit', value: minutes },
    { label: 'Detik', value: seconds },
  ];

  return (
    <section
      aria-label="Hitung Mundur Hari Pernikahan"
      className="bg-[#F8F5F0] py-16 sm:py-24 px-4 sm:px-8 border-b border-[#40352F]/10"
    >
      <Reveal className="mx-auto max-w-4xl text-center">
        <p className="text-xs tracking-[0.26em] uppercase text-[#8A7356]">
          {isWeddingDay
            ? 'Hari Bahagia Telah Tiba'
            : isPast
              ? 'Kenangan Hari Pernikahan'
              : 'Menuju Hari Bahagia'}
        </p>

        {isWeddingDay ? (
          <div className="mt-6 space-y-2">
            <h2 className="font-editorial italic text-3xl sm:text-5xl text-[#40352F]">
              Hari Ini Kami Mengikat Janji Suci
            </h2>
            <p className="text-sm sm:text-base text-[#514A45]">
              {WEDDING_DATA.weddingDateDisplay} · Terima kasih telah menjadi bagian
              dari doa terbaik kami.
            </p>
          </div>
        ) : isPast ? (
          <div className="mt-6 space-y-2">
            <h2 className="font-editorial italic text-3xl sm:text-5xl text-[#40352F]">
              {WEDDING_DATA.weddingDateDisplay}
            </h2>
            <p className="text-sm sm:text-base text-[#514A45] tabular-nums">
              {daysSince} hari perjalanan indah bersama sebagai suami dan istri.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-4 gap-3 sm:gap-8 max-w-2xl mx-auto">
            {units.map((unit, idx) => (
              <div
                key={unit.label}
                className={`flex flex-col items-center py-3 ${
                  idx < units.length - 1 ? 'border-r border-[#40352F]/12' : ''
                }`}
              >
                <span className="font-editorial tabular-nums text-4xl sm:text-6xl font-normal text-[#40352F] leading-none">
                  {String(unit.value).padStart(2, '0')}
                </span>
                <span className="mt-2.5 text-[11px] sm:text-xs tracking-[0.2em] uppercase text-[#8A7356]">
                  {unit.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </Reveal>
    </section>
  );
}
