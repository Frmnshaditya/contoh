import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, Loader2, ShieldCheck, XCircle } from 'lucide-react';
import { WEDDING_DATA } from '../config/weddingData';
import { ENV_CONFIG } from '../config/env';
import { paymentService } from '../services/paymentService';
import { PaymentStatus, PaymentTransaction } from '../types/wedding';
import { formatIndonesianDateTime, formatRupiah } from '../utils/formatters';

export function PaymentPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const orderId = searchParams.get('orderId') || 'GIFT-AS26-DEMO01';

  const [transaction, setTransaction] = useState<PaymentTransaction | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadTransaction = async () => {
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const data = await paymentService.verifyPaymentStatus(orderId);
        if (!active) return;
        setTransaction(data);
      } catch (err) {
        if (active) {
          setErrorMsg(
            err instanceof Error ? err.message : 'Gagal memuat detail pembayaran.'
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadTransaction();
    return () => {
      active = false;
    };
  }, [orderId]);

  const handleStatusAction = async (targetStatus: PaymentStatus) => {
    setIsProcessing(true);
    try {
      const updated = await paymentService.simulateCheckoutOutcome(orderId, targetStatus);
      const query = `?orderId=${encodeURIComponent(updated.orderId)}`;
      if (updated.status === 'success') {
        navigate(`/payment/success${query}`);
      } else if (updated.status === 'pending') {
        navigate(`/payment/pending${query}`);
      } else {
        navigate(`/payment/failed${query}`);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Gagal memproses status pembayaran.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F5F0] text-[#40352F] px-4 py-12 sm:py-20">
      <div className="mx-auto max-w-lg">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs tracking-[0.14em] uppercase text-[#514A45] hover:text-[#40352F] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Undangan</span>
        </Link>

        <div className="mt-6 rounded-xl bg-[#FFFFFF] border border-[#40352F]/14 p-7 sm:p-10">
          <p className="text-xs tracking-[0.22em] uppercase text-[#8A7356]">
            Midtrans Checkout · {WEDDING_DATA.coupleHeadline}
          </p>
          <h1 className="mt-2 font-editorial text-3xl sm:text-4xl text-[#40352F]">
            Konfirmasi Pembayaran
          </h1>

          {isLoading ? (
            <div className="py-14 flex flex-col items-center gap-3 text-sm text-[#514A45]">
              <Loader2 className="w-5 h-5 animate-spin text-[#C7A982]" />
              <span>Memverifikasi transaksi dengan server...</span>
            </div>
          ) : errorMsg || !transaction ? (
            <div className="mt-6 space-y-4">
              <div className="rounded-lg border border-[#9F4A45]/25 bg-[#9F4A45]/8 p-4 text-sm text-[#7D3531]">
                {errorMsg || 'Transaksi tidak ditemukan.'}
              </div>
              <Link
                to="/"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#40352F] px-5 py-2.5 text-xs uppercase tracking-[0.14em] text-[#F8F5F0]"
              >
                Kembali ke Undangan
              </Link>
            </div>
          ) : (
            <div className="mt-6 space-y-6">
              <div className="rounded-lg bg-[#F8F5F0] border border-[#40352F]/10 p-5 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#514A45]">Nomor Order</span>
                  <span className="font-mono text-xs text-[#40352F]">
                    {transaction.orderId}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#514A45]">Pengirim</span>
                  <span className="font-medium text-[#40352F]">
                    {transaction.senderName}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#514A45]">Tanggal</span>
                  <span className="text-[#40352F]">
                    {formatIndonesianDateTime(transaction.createdAt)}
                  </span>
                </div>
                <div className="pt-3 border-t border-[#40352F]/10 flex items-center justify-between gap-4">
                  <span className="text-[#514A45]">Nominal Tanda Kasih</span>
                  <span className="font-editorial text-2xl font-medium text-[#40352F] tabular-nums">
                    {formatRupiah(transaction.amount)}
                  </span>
                </div>
              </div>

              {ENV_CONFIG.isDevelopmentMode() ? (
                <div className="space-y-4">
                  <div className="flex items-start gap-2.5 rounded-lg bg-[#F1EAE0] p-4 text-xs leading-relaxed text-[#514A45]">
                    <ShieldCheck className="w-4 h-4 shrink-0 text-[#8A7356] mt-0.5" />
                    <span>
                      Mode Pengembangan aktif. Pilih hasil pembayaran Midtrans
                      untuk menguji verifikasi status backend dan halaman respons.
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5">
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={() => void handleStatusAction('success')}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#40352F] px-5 py-3 text-xs font-semibold tracking-[0.14em] uppercase text-[#F8F5F0] hover:bg-[#514A45] disabled:opacity-60 transition-colors"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#A6AA98]" />
                      <span>Selesaikan Pembayaran (Sukses)</span>
                    </button>

                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={() => void handleStatusAction('pending')}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#40352F]/20 bg-[#FFFFFF] px-5 py-2.5 text-xs font-medium tracking-[0.12em] uppercase text-[#40352F] hover:bg-[#F1EAE0] disabled:opacity-60 transition-colors"
                    >
                      <Clock className="w-4 h-4 text-[#C7A982]" />
                      <span>Simpan Sebagai Menunggu Pembayaran</span>
                    </button>

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        disabled={isProcessing}
                        onClick={() => void handleStatusAction('failed')}
                        className="min-h-[42px] rounded-lg border border-[#9F4A45]/25 px-3 py-2 text-xs text-[#7D3531] hover:bg-[#9F4A45]/8 transition-colors"
                      >
                        Gagal
                      </button>
                      <button
                        type="button"
                        disabled={isProcessing}
                        onClick={() => void handleStatusAction('expired')}
                        className="min-h-[42px] rounded-lg border border-[#40352F]/18 px-3 py-2 text-xs text-[#514A45] hover:bg-[#E6D9C8]/40 transition-colors"
                      >
                        Kedaluwarsa
                      </button>
                      <button
                        type="button"
                        disabled={isProcessing}
                        onClick={() => void handleStatusAction('cancelled')}
                        className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-lg border border-[#40352F]/18 px-3 py-2 text-xs text-[#514A45] hover:bg-[#E6D9C8]/40 transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Batal</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => void handleStatusAction(transaction.status)}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#40352F] px-6 py-3 text-xs font-semibold tracking-[0.14em] uppercase text-[#F8F5F0]"
                >
                  {isProcessing && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Periksa Status Pembayaran</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
