import { useRef, useState } from 'react';
import QRCode from 'react-qr-code';
import { CheckCircle2, Download, Loader2, RefreshCw } from 'lucide-react';
import { WEDDING_DATA } from '../../config/weddingData';
import { useInvitation } from '../../context/InvitationContext';
import { useToast } from '../../context/ToastContext';
import { formatIndonesianDateTime } from '../../utils/formatters';
import { downloadQrPassPng } from '../../utils/qrDownload';
import { BotanicalDivider } from '../common/BotanicalDivider';
import { Reveal } from '../common/Reveal';

export function GuestQrSection() {
  const { invitation, isLoading, refreshInvitationStatus } = useInvitation();
  const { showToast } = useToast();
  const qrContainerRef = useRef<HTMLDivElement | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleDownloadQr = async () => {
    if (!invitation || !qrContainerRef.current) return;
    const svg = qrContainerRef.current.querySelector('svg');
    if (!svg) {
      showToast('QR Code belum siap untuk diunduh.', 'error');
      return;
    }

    setIsDownloading(true);
    try {
      await downloadQrPassPng({
        svgElement: svg,
        guestName: invitation.guestName,
        coupleTitle: WEDDING_DATA.coupleHeadline,
        weddingDate: WEDDING_DATA.weddingDateDisplay,
        token: invitation.token,
      });
      showToast('Kartu QR Undangan berhasil diunduh.', 'success');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Gagal mengunduh QR Code.',
        'error'
      );
    } finally {
      setIsDownloading(false);
    }
  };

  const handleRefreshStatus = async () => {
    setIsRefreshing(true);
    try {
      await refreshInvitationStatus();
      showToast('Status check-in undangan diperbarui.', 'info');
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <section
      id="guest-qr"
      className="bg-[#F8F5F0] py-20 sm:py-28 px-4 sm:px-8 border-b border-[#40352F]/10"
    >
      <div className="mx-auto max-w-3xl">
        <Reveal className="mx-auto max-w-xl text-center">
          <p className="text-xs tracking-[0.26em] uppercase text-[#8A7356]">
            Check-In Access Pass
          </p>
          <h2 className="mt-3 font-editorial text-3xl sm:text-5xl font-normal text-[#40352F]">
            Your Invitation QR
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#514A45]">
            Tunjukkan kode QR pribadi ini kepada petugas penerima tamu saat tiba di
            lokasi acara.
          </p>
          <BotanicalDivider className="mt-8" />
        </Reveal>

        <Reveal delay={0.1} className="mt-12">
          <div className="mx-auto max-w-md rounded-xl bg-[#FFFFFF] border border-[#40352F]/14 p-7 sm:p-10 text-center">
            {isLoading || !invitation ? (
              <div className="py-16 flex flex-col items-center gap-3 text-sm text-[#514A45]">
                <Loader2 className="w-5 h-5 animate-spin text-[#C7A982]" />
                <span>Menyiapkan QR Undangan...</span>
              </div>
            ) : (
              <>
                <p className="text-xs tracking-[0.2em] uppercase text-[#8A7356]">
                  Tamu Undangan
                </p>
                <h3 className="mt-1.5 font-editorial text-2xl sm:text-3xl font-medium text-[#40352F] uppercase tracking-wide">
                  {invitation.guestName}
                </h3>

                {/* Clean Unboxed Metadata Separators */}
                <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-[#514A45]">
                  <span>Kuota: {invitation.quota} Orang</span>
                  {invitation.tableName && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{invitation.tableName}</span>
                    </>
                  )}
                </div>

                {/* QR Frame */}
                <div className="my-7 flex justify-center">
                  <div
                    ref={qrContainerRef}
                    className="inline-flex items-center justify-center rounded-xl bg-[#F8F5F0] border border-[#40352F]/12 p-5"
                  >
                    <QRCode
                      value={invitation.qrPayload}
                      size={188}
                      bgColor="#F8F5F0"
                      fgColor="#40352F"
                      level="M"
                    />
                  </div>
                </div>

                <p className="font-mono text-xs tracking-wider text-[#8A7356]">
                  {invitation.token}
                </p>

                {/* Check-in Status from Backend */}
                <div className="mt-5 rounded-lg border border-[#40352F]/10 bg-[#F8F5F0] px-4 py-3 text-sm">
                  {invitation.checkedIn ? (
                    <div className="flex flex-col items-center gap-1 text-[#4E5D42]">
                      <div className="inline-flex items-center gap-1.5 font-medium">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Anda telah melakukan check-in.</span>
                      </div>
                      {invitation.checkedInAt && (
                        <span className="text-xs text-[#514A45]">
                          {formatIndonesianDateTime(invitation.checkedInAt)}
                        </span>
                      )}
                    </div>
                  ) : (
                    <p className="text-[#514A45]">
                      Status Check-in:{' '}
                      <span className="font-medium text-[#40352F]">
                        Belum Check-in
                      </span>
                    </p>
                  )}
                </div>

                <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={isDownloading}
                    onClick={handleDownloadQr}
                    className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#40352F] px-6 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#F8F5F0] hover:bg-[#514A45] disabled:opacity-60 transition-colors whitespace-nowrap"
                  >
                    {isDownloading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5 text-[#C7A982]" />
                    )}
                    <span>Download QR</span>
                  </button>

                  <button
                    type="button"
                    disabled={isRefreshing}
                    onClick={handleRefreshStatus}
                    className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-[#40352F]/20 px-4 py-2.5 text-xs font-medium tracking-[0.12em] uppercase text-[#40352F] hover:bg-[#E6D9C8]/45 disabled:opacity-60 transition-colors whitespace-nowrap"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 text-[#8A7356] ${
                        isRefreshing ? 'animate-spin' : ''
                      }`}
                    />
                    <span>Cek Status</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
