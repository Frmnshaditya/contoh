import { CalendarPlus, Clock, MapPin } from 'lucide-react';
import { WEDDING_DATA } from '../../config/weddingData';
import { useToast } from '../../context/ToastContext';
import { WeddingEventItem } from '../../types/wedding';
import { BotanicalDivider } from '../common/BotanicalDivider';
import { Reveal } from '../common/Reveal';

function downloadCalendarEvent(eventItem: WeddingEventItem) {
  const formatIcsDate = (iso: string) =>
    new Date(iso)
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}Z$/, 'Z');

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AdityaSarahWedding//PrivateInvitation//ID',
    'BEGIN:VEVENT',
    `UID:${eventItem.id}-adityasarah2026@wedding.local`,
    `DTSTAMP:${formatIcsDate(new Date().toISOString())}`,
    `DTSTART:${formatIcsDate(eventItem.startIso)}`,
    `DTEND:${formatIcsDate(eventItem.endIso)}`,
    `SUMMARY:${eventItem.title} — Pernikahan ${WEDDING_DATA.coupleHeadline}`,
    `LOCATION:${eventItem.venueName}, ${eventItem.address}`,
    `DESCRIPTION:Undangan Pernikahan ${WEDDING_DATA.coupleHeadline}. Dress code: ${eventItem.dressCode || 'Formal'}.`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${eventItem.id}-aditya-sarah.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function WeddingEventSection() {
  const { showToast } = useToast();

  const handleSaveCalendar = (eventItem: WeddingEventItem) => {
    downloadCalendarEvent(eventItem);
    showToast(`Jadwal ${eventItem.title} diunduh untuk kalender Anda.`, 'info');
  };

  return (
    <section
      id="event"
      className="bg-[#F1EAE0] py-20 sm:py-28 px-4 sm:px-8 border-b border-[#40352F]/10"
    >
      <div className="mx-auto max-w-5xl">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs tracking-[0.26em] uppercase text-[#8A7356]">
            Rangkaian Acara
          </p>
          <h2 className="mt-3 font-editorial text-3xl sm:text-5xl font-normal text-[#40352F]">
            Save The Date
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#514A45]">
            Kehadiran dan doa restu Anda di hari bahagia ini akan menjadi kenangan
            yang tak ternilai bagi kami.
          </p>
          <BotanicalDivider className="mt-8" />
        </Reveal>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          {WEDDING_DATA.events.map((eventItem, index) => (
            <Reveal key={eventItem.id} delay={index * 0.1}>
              <article className="flex h-full flex-col justify-between rounded-xl bg-[#F8F5F0] border border-[#40352F]/12 p-8 sm:p-10 text-center">
                <div>
                  <p className="text-xs tracking-[0.22em] uppercase text-[#8A7356]">
                    0{index + 1}. Ceremony
                  </p>
                  <h3 className="mt-2 font-editorial italic text-3xl sm:text-4xl text-[#40352F]">
                    {eventItem.title}
                  </h3>

                  <div className="my-6 h-px w-16 mx-auto bg-[#C7A982]/50" />

                  <p className="font-editorial text-xl text-[#40352F]">
                    {eventItem.dateDisplay}
                  </p>

                  <div className="mt-2 inline-flex items-center justify-center gap-2 text-sm text-[#514A45]">
                    <Clock className="w-4 h-4 text-[#C7A982]" />
                    <span>{eventItem.timeDisplay}</span>
                  </div>

                  <div className="mt-6 space-y-1.5">
                    <p className="text-base font-medium text-[#40352F]">
                      {eventItem.venueName}
                    </p>
                    <p className="text-sm leading-relaxed text-[#514A45] max-w-sm mx-auto">
                      {eventItem.address}
                    </p>
                  </div>

                  {eventItem.dressCode && (
                    <p className="mt-5 text-xs tracking-[0.08em] text-[#514A45]/85">
                      Busana · {eventItem.dressCode}
                    </p>
                  )}
                </div>

                <div className="mt-8 pt-6 border-t border-[#40352F]/10 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={eventItem.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#40352F] px-5 py-2.5 text-xs font-medium tracking-[0.12em] uppercase text-[#F8F5F0] hover:bg-[#514A45] transition-colors whitespace-nowrap"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Lihat Lokasi</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => handleSaveCalendar(eventItem)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#40352F]/20 bg-transparent px-4 py-2.5 text-xs font-medium tracking-[0.12em] uppercase text-[#40352F] hover:bg-[#E6D9C8]/45 transition-colors whitespace-nowrap"
                  >
                    <CalendarPlus className="w-3.5 h-3.5 text-[#8A7356]" />
                    <span>Simpan Jadwal</span>
                  </button>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
