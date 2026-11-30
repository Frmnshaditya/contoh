import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, MessageSquareHeart, RefreshCw } from 'lucide-react';
import { useInvitation } from '../../context/InvitationContext';
import { useToast } from '../../context/ToastContext';
import { guestbookService } from '../../services/guestbookService';
import { GuestbookEntry } from '../../types/wedding';
import { formatShortDate } from '../../utils/formatters';
import { BotanicalDivider } from '../common/BotanicalDivider';
import { Reveal } from '../common/Reveal';

export function GuestbookSection() {
  const { invitation } = useInvitation();
  const { showToast } = useToast();

  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [totalEntries, setTotalEntries] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [guestName, setGuestName] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (invitation?.hasPersonalizedGuest && !guestName) {
      setGuestName(invitation.guestName);
    }
  }, [invitation, guestName]);

  const fetchEntries = useCallback(async (targetPage: number, append: boolean) => {
    if (append) setIsLoadingMore(true);
    else setIsLoading(true);
    setLoadError(null);

    try {
      const response = await guestbookService.getEntries(targetPage, 4);
      setEntries(response.items);
      setTotalEntries(response.total);
      setHasMore(response.hasMore);
      setPage(targetPage);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Gagal memuat ucapan tamu.'
      );
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    void fetchEntries(1, false);
  }, [fetchEntries]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (guestName.trim().length < 2) {
      setFormError('Mohon tuliskan nama Anda.');
      return;
    }

    if (message.trim().length < 5) {
      setFormError('Mohon tuliskan ucapan minimal 5 karakter.');
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await guestbookService.createEntry({
        guestName: guestName.trim(),
        message: message.trim(),
      });
      setEntries((prev) => [created, ...prev]);
      setTotalEntries((prev) => prev + 1);
      setMessage('');
      showToast('Ucapan dan doa restu Anda telah ditambahkan.', 'success');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Gagal mengirim ucapan Anda.';
      setFormError(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="guestbook"
      className="bg-[#F1EAE0] py-20 sm:py-28 px-4 sm:px-8 border-b border-[#40352F]/10"
    >
      <div className="mx-auto max-w-5xl">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs tracking-[0.26em] uppercase text-[#8A7356]">
            Doa &amp; Ucapan
          </p>
          <h2 className="mt-3 font-editorial text-3xl sm:text-5xl font-normal text-[#40352F]">
            Guestbook
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#514A45]">
            Tinggalkan untaian doa dan harapan indah untuk perjalanan rumah tangga
            kami.
          </p>
          <BotanicalDivider className="mt-8" />
        </Reveal>

        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Form Column */}
          <Reveal className="lg:col-span-5">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-xl bg-[#F8F5F0] border border-[#40352F]/12 p-6 sm:p-8 space-y-5"
            >
              <h3 className="font-editorial italic text-2xl text-[#40352F]">
                Kirimkan Doa Terbaik
              </h3>

              <div>
                <label
                  htmlFor="gb-name"
                  className="block text-xs font-medium tracking-[0.14em] uppercase text-[#514A45] mb-2"
                >
                  Nama Anda
                </label>
                <input
                  id="gb-name"
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Nama lengkap atau keluarga"
                  className="w-full min-h-[46px] rounded-lg border border-[#40352F]/18 bg-[#FFFFFF] px-4 py-2.5 text-sm text-[#40352F] placeholder:text-[#514A45]/45 focus:border-[#C7A982] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="gb-message"
                  className="block text-xs font-medium tracking-[0.14em] uppercase text-[#514A45] mb-2"
                >
                  Ucapan &amp; Harapan
                </label>
                <textarea
                  id="gb-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tuliskan doa restu untuk Aditya & Sarah..."
                  className="w-full rounded-lg border border-[#40352F]/18 bg-[#FFFFFF] px-4 py-3 text-sm text-[#40352F] placeholder:text-[#514A45]/45 focus:border-[#C7A982] focus:outline-none resize-y"
                />
              </div>

              {formError && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#9F4A45]/25 bg-[#9F4A45]/8 px-4 py-3 text-sm text-[#7D3531]"
                >
                  {formError}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#40352F] px-6 py-3 text-xs font-semibold tracking-[0.16em] uppercase text-[#F8F5F0] hover:bg-[#514A45] disabled:opacity-60 transition-colors"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{isSubmitting ? 'Mengirim...' : 'Kirim Ucapan'}</span>
              </button>
            </form>
          </Reveal>

          {/* Wishes Feed Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center justify-between border-b border-[#40352F]/10 pb-3">
              <p className="text-xs tracking-[0.18em] uppercase text-[#8A7356] tabular-nums">
                {totalEntries} Ucapan Tercatat
              </p>
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-28 animate-pulse rounded-xl bg-[#F8F5F0]/70 border border-[#40352F]/8"
                  />
                ))}
              </div>
            ) : loadError ? (
              <div className="rounded-xl bg-[#F8F5F0] border border-[#40352F]/12 p-8 text-center space-y-4">
                <p className="text-sm text-[#7D3531]">{loadError}</p>
                <button
                  type="button"
                  onClick={() => void fetchEntries(1, false)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#40352F]/20 px-4 py-2 text-xs uppercase tracking-[0.14em] text-[#40352F]"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Coba Lagi</span>
                </button>
              </div>
            ) : entries.length === 0 ? (
              <div className="rounded-xl bg-[#F8F5F0] border border-[#40352F]/12 p-10 text-center space-y-2">
                <MessageSquareHeart className="w-6 h-6 text-[#C7A982] mx-auto" />
                <p className="font-editorial italic text-2xl text-[#40352F]">
                  Jadilah yang Pertama Memberi Ucapan
                </p>
                <p className="text-sm text-[#514A45]">
                  Ucapan hangat Anda akan tampil di halaman ini setelah dikirim.
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-5">
                  {entries.map((entry) => (
                    <article
                      key={entry.id}
                      className="rounded-xl bg-[#F8F5F0] border border-[#40352F]/10 p-6 sm:p-7 space-y-3"
                    >
                      <p className="font-editorial text-lg sm:text-xl leading-relaxed text-[#40352F]">
                        “{entry.message}”
                      </p>
                      <div className="flex items-center justify-between gap-4 pt-1 text-xs text-[#514A45]">
                        <span className="font-medium tracking-[0.06em] text-[#40352F]">
                          — {entry.guestName}
                        </span>
                        <span className="text-[#8A7356] whitespace-nowrap">
                          {formatShortDate(entry.createdAt)}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>

                {hasMore && (
                  <div className="pt-2 text-center">
                    <button
                      type="button"
                      disabled={isLoadingMore}
                      onClick={() => void fetchEntries(page + 1, true)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#40352F]/20 bg-[#F8F5F0] px-6 py-2.5 text-xs font-medium tracking-[0.14em] uppercase text-[#40352F] hover:bg-[#E6D9C8]/50 disabled:opacity-60 transition-colors"
                    >
                      {isLoadingMore && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>{isLoadingMore ? 'Memuat...' : 'Muat Lebih Banyak'}</span>
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
