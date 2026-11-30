import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';
import { paymentService } from '../services/paymentService';
import { PaymentStatus, PaymentTransaction } from '../types/wedding';
import { formatIndonesianDateTime, formatRupiah } from '../utils/formatters';

function getStatusLabel(status: PaymentStatus): string {
  switch (status) {
    case 'expired':
      return 'Transaksi Kedaluwarsa';
    case 'cancelled':
      return 'Transaksi Dibatalkan';
    case 'failed':
    default:
      return 'Pembayaran Gagal';
  }
}

export function PaymentFailedPage() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId') || '';

  const [transaction, setTransaction] = useState<PaymentTransaction | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadStatus = async () => {
      if (!orderId) {
        setIsLoading(false);
        return;
      }
      try {
        const data = await paymentService.verifyPaymentStatus(orderId);
        if (active) setTransaction(data);
      } catch {
        // Show clean fallback message if transaction ID not present
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadStatus();
    return () => {
      active = false;
    };
  }, [orderId]);

  const statusText = transaction
    ? getStatusLabel(transaction.status)
    : 'Pembayaran Gagal';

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
            <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#9F4A45]/12 text-[#8C3B36]">
              <AlertCircle className="w-7 h-7" />
            </div>

            <p className="mt-5 text-xs tracking-[0.22em] uppercase text-[#8A7356]">
              Informasi Transaksi
            </p>
            <h1 className="mt-2 font-editorial text-3xl sm:text-4xl text-[#40352F]">
              {statusText}
            </h1>
            <p className="mt-2 text-sm text-[#514A45]">
              Transaksi Anda belum berhasil diselesaikan. Anda dapat kembali ke
              undangan dan mencoba kembali kapan saja.
            </p>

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
                  <span>{formatIndonesianDateTime(transaction.updatedAt)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#514A45]">Status</span>
                  <span className="font-semibold text-[#8C3B36]">{statusText}</span>
                </div>
              </div>
            )}

            <div className="mt-7">
              <Link
                to="/"
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#40352F] px-6 py-3 text-xs font-semibold tracking-[0.16em] uppercase text-[#F8F5F0] hover:bg-[#514A45] transition-colors"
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
