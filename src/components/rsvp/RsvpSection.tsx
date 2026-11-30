import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, PencilLine } from 'lucide-react';
import { useInvitation } from '../../context/InvitationContext';
import { useToast } from '../../context/ToastContext';
import { rsvpService } from '../../services/rsvpService';
import { AttendanceStatus, RsvpRecord } from '../../types/wedding';
import { formatIndonesianDateTime } from '../../utils/formatters';
import { BotanicalDivider } from '../common/BotanicalDivider';
import { Reveal } from '../common/Reveal';

const ATTENDANCE_OPTIONS: { value: AttendanceStatus; label: string }[] = [
  { value: 'attending', label: 'Ya, saya akan hadir.' },
  { value: 'not_attending', label: 'Maaf, saya tidak dapat hadir.' },
  { value: 'uncertain', label: 'Masih belum pasti.' },
];

export function RsvpSection() {
  const { invitation } = useInvitation();
  const { showToast } = useToast();

  const guestToken = invitation?.token || 'INV-2026-PRIVATE';
  const maxQuota = invitation?.quota ?? 2;

  const [guestName, setGuestName] = useState('');
  const [attendance, setAttendance] = useState<AttendanceStatus>('attending');
  const [guestCount, setGuestCount] = useState<number>(1);
  const [message, setMessage] = useState('');

  const [existingRecord, setExistingRecord] = useState<RsvpRecord | null>(null);
  const [isEditing, setIsEditing] = useState(true);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (invitation?.hasPersonalizedGuest && !guestName) {
      setGuestName(invitation.guestName);
    }
  }, [invitation, guestName]);

  useEffect(() => {
    let active = true;
    const loadExisting = async () => {
      setIsInitialLoading(true);
      try {
        const record = await rsvpService.getExistingRsvp(guestToken);
        if (!active) return;
        if (record) {
          setExistingRecord(record);
          setGuestName(record.guestName);
          setAttendance(record.attendance);
          setGuestCount(record.guestCount || 1);
          setMessage(record.message);
          setIsEditing(false);
        } else {
          setIsEditing(true);
        }
      } catch {
        if (active) setIsEditing(true);
      } finally {
        if (active) setIsInitialLoading(false);
      }
    };

    void loadExisting();
    return () => {
      active = false;
    };
  }, [guestToken]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedName = guestName.trim();
    if (!trimmedName) {
      setErrorMsg('Mohon tuliskan nama lengkap Anda.');
      return;
    }

    setIsSubmitting(true);
    try {
      const saved = await rsvpService.submitRsvp({
        guestToken,
        guestName: trimmedName,
        attendance,
        guestCount: attendance === 'not_attending' ? 0 : guestCount,
        message: message.trim(),
      });
      setExistingRecord(saved);
      setIsEditing(false);
      showToast('Konfirmasi kehadiran Anda berhasil disimpan.', 'success');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Gagal mengirim konfirmasi RSVP.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const quotaOptions = Array.from({ length: Math.max(1, maxQuota) }, (_, i) => i + 1);

  return (
    <section
      id="rsvp"
      className="bg-[#F1EAE0] py-20 sm:py-28 px-4 sm:px-8 border-b border-[#40352F]/10"
    >
      <div className="mx-auto max-w-2xl">
        <Reveal className="text-center">
          <p className="text-xs tracking-[0.26em] uppercase text-[#8A7356]">
            Konfirmasi Kehadiran
          </p>
          <h2 className="mt-3 font-editorial text-3xl sm:text-5xl font-normal text-[#40352F]">
            RSVP
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#514A45]">
            Mohon konfirmasikan kehadiran Anda agar kami dapat mempersiapkan
            penyambutan terbaik di lokasi acara.
          </p>
          <BotanicalDivider className="mt-8" />
        </Reveal>

        <Reveal delay={0.1} className="mt-12">
          <div className="rounded-xl bg-[#F8F5F0] border border-[#40352F]/12 p-6 sm:p-10">
            {isInitialLoading ? (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-sm text-[#514A45]">
                <Loader2 className="w-5 h-5 animate-spin text-[#C7A982]" />
                <span>Memuat status konfirmasi...</span>
              </div>
            ) : !isEditing && existingRecord ? (
              <div className="text-center space-y-5 py-4">
                <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#A6AA98]/20 text-[#5C6650]">
                  <CheckCircle2 className="w-6 h-6" />
                </div>

                <div>
                  <p className="text-xs tracking-[0.2em] uppercase text-[#8A7356]">
                    Konfirmasi Tercatat
                  </p>
                  <h3 className="mt-1 font-editorial italic text-3xl text-[#40352F]">
                    Terima Kasih, {existingRecord.guestName}
                  </h3>
                </div>

                <div className="mx-auto max-w-md rounded-lg bg-[#FFFFFF] border border-[#40352F]/10 p-5 text-sm space-y-2 text-[#514A45]">
                  <p>
                    Status:{' '}
                    <span className="font-semibold text-[#40352F]">
                      {
                        ATTENDANCE_OPTIONS.find(
                          (o) => o.value === existingRecord.attendance
                        )?.label
                      }
                    </span>
                  </p>
                  {existingRecord.attendance !== 'not_attending' && (
                    <p>
                      Jumlah Tamu:{' '}
                      <span className="font-semibold text-[#40352F] tabular-nums">
                        {existingRecord.guestCount} Orang
                      </span>
                    </p>
                  )}
                  {existingRecord.message && (
                    <p className="italic pt-1 text-[#40352F]">
                      “{existingRecord.message}”
                    </p>
                  )}
                  <p className="pt-2 text-xs text-[#514A45]/75">
                    Diperbarui pada {formatIndonesianDateTime(existingRecord.submittedAt)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#40352F]/20 px-5 py-2.5 text-xs font-medium tracking-[0.14em] uppercase text-[#40352F] hover:bg-[#E6D9C8]/40 transition-colors"
                >
                  <PencilLine className="w-3.5 h-3.5 text-[#8A7356]" />
                  <span>Ubah Konfirmasi</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                <div>
                  <label
                    htmlFor="rsvp-name"
                    className="block text-xs font-medium tracking-[0.14em] uppercase text-[#514A45] mb-2"
                  >
                    Nama Lengkap
                  </label>
                  <input
                    id="rsvp-name"
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Tuliskan nama Anda"
                    className="w-full min-h-[46px] rounded-lg border border-[#40352F]/18 bg-[#FFFFFF] px-4 py-2.5 text-sm text-[#40352F] placeholder:text-[#514A45]/45 focus:border-[#C7A982] focus:outline-none"
                  />
                </div>

                <div>
                  <span className="block text-xs font-medium tracking-[0.14em] uppercase text-[#514A45] mb-2.5">
                    Konfirmasi Kehadiran
                  </span>
                  <div className="grid grid-cols-1 gap-2.5">
                    {ATTENDANCE_OPTIONS.map((option) => {
                      const active = attendance === option.value;
                      return (
                        <label
                          key={option.value}
                          className={`flex min-h-[46px] cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm transition-colors ${
                            active
                              ? 'border-[#C7A982] bg-[#FFFFFF] text-[#40352F] font-medium'
                              : 'border-[#40352F]/12 bg-[#FFFFFF]/60 text-[#514A45] hover:bg-[#FFFFFF]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="attendance"
                            value={option.value}
                            checked={active}
                            onChange={() => setAttendance(option.value)}
                            className="h-4 w-4 accent-[#8A7356]"
                          />
                          <span>{option.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {attendance !== 'not_attending' && (
                  <div>
                    <label
                      htmlFor="rsvp-count"
                      className="block text-xs font-medium tracking-[0.14em] uppercase text-[#514A45] mb-2"
                    >
                      Jumlah Tamu (Kuota Undangan: {maxQuota} Orang)
                    </label>
                    <select
                      id="rsvp-count"
                      value={guestCount}
                      onChange={(e) => setGuestCount(Number(e.target.value))}
                      className="w-full min-h-[46px] rounded-lg border border-[#40352F]/18 bg-[#FFFFFF] px-4 py-2.5 text-sm text-[#40352F] focus:border-[#C7A982] focus:outline-none"
                    >
                      {quotaOptions.map((count) => (
                        <option key={count} value={count}>
                          {count} Orang
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="rsvp-message"
                    className="block text-xs font-medium tracking-[0.14em] uppercase text-[#514A45] mb-2"
                  >
                    Pesan atau Ucapan (Opsional)
                  </label>
                  <textarea
                    id="rsvp-message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Sampaikan catatan khusus atau doa restu untuk kedua mempelai..."
                    className="w-full rounded-lg border border-[#40352F]/18 bg-[#FFFFFF] px-4 py-3 text-sm text-[#40352F] placeholder:text-[#514A45]/45 focus:border-[#C7A982] focus:outline-none resize-y"
                  />
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-lg border border-[#9F4A45]/25 bg-[#9F4A45]/8 px-4 py-3 text-sm text-[#7D3531]"
                  >
                    {errorMsg}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                  {existingRecord && (
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="min-h-[46px] rounded-lg border border-[#40352F]/20 px-5 py-2.5 text-xs font-medium tracking-[0.14em] uppercase text-[#514A45] hover:bg-[#E6D9C8]/40 transition-colors"
                    >
                      Batal
                    </button>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#40352F] px-7 py-3 text-xs font-semibold tracking-[0.16em] uppercase text-[#F8F5F0] hover:bg-[#514A45] disabled:opacity-60 transition-colors"
                  >
                    {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{isSubmitting ? 'Mengirim...' : 'Kirim Konfirmasi'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
