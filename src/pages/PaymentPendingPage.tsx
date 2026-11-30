import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Clock, Loader2, RefreshCw } from 'lucide-react';
import { paymentService } from '../services/paymentService';
import { PaymentTransaction } from '../types/wedding';
import { formatIndonesianDateTime, formatRupiah } from '../utils/formatters';

export function PaymentPendingPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const orderId = searchParams.get('orderId') || '';

  const [transaction, setTransaction] = useState<PaymentTransaction | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isChecking, setIsChecking] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const checkStatus = useCallback(
    async (silent = false) => {
      if (!orderId) {
        setErrorMsg('Nomor order tidak ditemukan.');
        setIsLoading(false);
        return;
      }

      if (silent) setIsChecking(true);
      else setIsLoading(true);
      setErrorMsg(null);

      try {
        const data = await paymentService.verifyPaymentStatus(orderId);
        setTransaction(data);
        if (data.status === 'success') {
          navigate(`/payment/success?orderId=${encodeURIComponent(orderId)}`);
        } else if (
          data.status === 'failed' ||
          data.status === 'expired' ||
          data.status === 'cancelled'
        ) {
          navigate(`/payment/failed?orderId=${encodeURIComponent(orderId)}`);
        }
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : 'Gagal memeriksa status transaksi.'
        );
      } finally {
        setIsLoading(false);
        setIsChecking(false);
      }
    },
    [navigate, orderId]
  );

  useEffect(() => {
    void checkStatus(false);
  }, [checkStatus]);

  return (
    <div className="min-h-screen bg-[#F8F5F0] text-[#40352F] flex items-center justify-center px-4 py-14">
      <div className="w-full max-w-lg rounded-xl bg-[#FFFFFF] border border-[#40352F]/14 p-7 sm:p-10 text-center">
        {isLoading ? (
          <div className="py-12 flex flex-col items-center gap-3 text-sm text-[#514A45]">
            <Loader2 className="w-6 h-6 animate-spin text-[#C7A982]" />
            <span>Memeriksa status transaksi...</span>
          </div>
        ) : (
          <>
            <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#C7A982]/20 text-[#8A7356]">
              <Clock className="w-7 h-7" />
            </div>

            <p className="mt-5 text-xs tracking-[0.22em] uppercase text-[#8A7356]">
              Status Transaksi
            </p>
            <h1 className="mt-2 font-editorial text-3xl sm:text-4xl text-[#40352F]">
              Menunggu Pembayaran
            </h1>
            <p className="mt-2 text-sm text-[#514A45]">
              Silakan selesaikan pembayaran sesuai instruksi Midtrans, lalu
              perbarui status di bawah ini.
            </p>

            {errorMsg && (
              <div className="mt-5 rounded-lg border border-[#9F4A45]/25 bg-[#9F4A45]/8 p-4 text-sm text-[#7D3531]">
                {errorMsg}
              </div>
            )}

            {transaction && (
              <div className="mt-6 rounded-lg bg-[#F8F5F0] border border-[#40352F]/10 p-5 text-left text-sm space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[#514A45]">Nomor Order</span>
                  <span className="font-mono text-xs">{transaction.orderId}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#514A45]">Nama Pengirim</span>
                  <span className="font-medium">{transaction.senderName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#514A45]">Nominal</span>
                  <span className="font-editorial text-xl font-medium tabular-nums">
                    {formatRupiah(transaction.amount)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#514A45]">Tanggal Transaksi</span>
                  <span>{formatIndonesianDateTime(transaction.createdAt)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#514A45]">Status</span>
                  <span className="font-semibold text-[#8A7356]">
                    Menunggu Pembayaran
                  </span>
                </div>
              </div>
            )}

            <div className="mt-7 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                disabled={isChecking}
                onClick={() => void checkStatus(true)}
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#40352F] px-5 py-3 text-xs font-semibold tracking-[0.14em] uppercase text-[#F8F5F0] hover:bg-[#514A45] disabled:opacity-60 transition-colors"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`}
                />
                <span>Perbarui Status</span>
              </button>

              <Link
                to="/"
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-lg border border-[#40352F]/20 px-5 py-3 text-xs font-medium tracking-[0.14em] uppercase text-[#40352F] hover:bg-[#E6D9C8]/45 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali ke Undangan</span>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
