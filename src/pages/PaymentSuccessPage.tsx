import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { WEDDING_DATA } from '../config/weddingData';
import { paymentService } from '../services/paymentService';
import { PaymentTransaction } from '../types/wedding';
import { formatIndonesianDateTime, formatRupiah } from '../utils/formatters';
import { BotanicalDivider } from '../components/common/BotanicalDivider';

export function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId') || 'GIFT-AS26-DEMO01';

  const [transaction, setTransaction] = useState<PaymentTransaction | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const verify = async () => {
      setIsLoading(true);
      try {
        const data = await paymentService.verifyPaymentStatus(orderId);
        if (!active) return;
        setTransaction(data);
      } catch (err) {
        if (active) {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : 'Tidak dapat memverifikasi status pembayaran.'
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void verify();
    return () => {
      active = false;
    };
  }, [orderId]);

  const isConfirmedSuccess = transaction?.status === 'success';

  return (
    <div className="min-h-screen bg-[#F8F5F0] text-[#40352F] flex items-center justify-center px-4 py-14">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-lg rounded-xl bg-[#FFFFFF] border border-[#40352F]/14 p-7 sm:p-10 text-center"
      >
        {isLoading ? (
          <div className="py-12 flex flex-col items-center gap-3 text-sm text-[#514A45]">
            <Loader2 className="w-6 h-6 animate-spin text-[#C7A982]" />
            <span>Mengonfirmasi pembayaran dari server...</span>
          </div>
        ) : errorMsg || !transaction ? (
          <div className="space-y-4 py-4">
            <p className="text-sm text-[#7D3531]">
              {errorMsg || 'Data transaksi tidak tersedia.'}
            </p>
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#40352F] px-6 py-2.5 text-xs uppercase tracking-[0.14em] text-[#F8F5F0]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Undangan</span>
            </Link>
          </div>
        ) : (
          <>
            <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#A6AA98]/20 text-[#5C6650]">
              <CheckCircle2 className="w-7 h-7" />
            </div>

            <p className="mt-5 text-xs tracking-[0.22em] uppercase text-[#8A7356]">
              {isConfirmedSuccess ? 'Pembayaran Berhasil' : 'Status Terverifikasi'}
            </p>
            <h1 className="mt-2 font-editorial italic text-3xl sm:text-4xl text-[#40352F]">
              Terima Kasih atas Tanda Kasih Anda
            </h1>

            <BotanicalDivider className="my-6" />

            <div className="rounded-lg bg-[#F8F5F0] border border-[#40352F]/10 p-5 text-left text-sm space-y-3">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#514A45]">Nama Pengirim</span>
                <span className="font-medium text-[#40352F]">
                  {transaction.senderName}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#514A45]">Nominal</span>
                <span className="font-editorial text-xl font-medium text-[#40352F] tabular-nums">
                  {formatRupiah(transaction.amount)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#514A45]">Transaction ID</span>
                <span className="font-mono text-xs text-[#40352F]">
                  {transaction.transactionId || transaction.orderId}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#514A45]">Nomor Order</span>
                <span className="font-mono text-xs text-[#40352F]">
                  {transaction.orderId}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#514A45]">Tanggal Transaksi</span>
                <span className="text-[#40352F]">
                  {formatIndonesianDateTime(transaction.updatedAt)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#514A45]">Status</span>
                <span className="font-semibold text-[#5C6650]">
                  {isConfirmedSuccess ? 'Pembayaran Berhasil' : transaction.status}
                </span>
              </div>

              {transaction.message && (
                <div className="pt-3 border-t border-[#40352F]/10">
                  <p className="text-xs uppercase tracking-[0.14em] text-[#8A7356] mb-1">
                    Pesan Anda
                  </p>
                  <p className="italic text-[#40352F]">“{transaction.message}”</p>
                </div>
              )}
            </div>

            <p className="mt-6 text-xs text-[#514A45]">
              Dengan penuh syukur, {WEDDING_DATA.coupleHeadline}
            </p>

            <div className="mt-6">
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
      </motion.div>
    </div>
  );
}
