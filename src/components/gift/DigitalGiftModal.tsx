import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Loader2 } from 'lucide-react';
import { WEDDING_DATA } from '../../config/weddingData';
import { useInvitation } from '../../context/InvitationContext';
import { useToast } from '../../context/ToastContext';
import { giftService } from '../../services/giftService';
import { formatRupiah } from '../../utils/formatters';
import { Modal } from '../common/Modal';

interface DigitalGiftModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DigitalGiftModal({ isOpen, onClose }: DigitalGiftModalProps) {
  const navigate = useNavigate();
  const { invitation } = useInvitation();
  const { showToast } = useToast();

  const [senderName, setSenderName] = useState('');
  const [selectedPreset, setSelectedPreset] = useState<number | 'custom'>(200000);
  const [customAmount, setCustomAmount] = useState('');
  const [message, setMessage] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && invitation?.hasPersonalizedGuest && !senderName) {
      setSenderName(invitation.guestName);
    }
  }, [isOpen, invitation, senderName]);

  const resolvedAmount =
    selectedPreset === 'custom'
      ? Number(customAmount.replace(/[^0-9]/g, '')) || 0
      : selectedPreset;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!isAnonymous && senderName.trim().length < 2) {
      setErrorMsg('Mohon tuliskan nama pengirim atau pilih opsi anonim.');
      return;
    }

    if (resolvedAmount < 10000) {
      setErrorMsg('Minimal nominal tanda kasih adalah Rp10.000.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await giftService.createDigitalGiftTransaction({
        guestToken: invitation?.token,
        senderName: isAnonymous ? 'Hamba Allah' : senderName.trim(),
        amount: resolvedAmount,
        message: message.trim(),
        isAnonymous,
      });

      onClose();

      if (response.checkoutUrl.startsWith('http')) {
        window.location.href = response.checkoutUrl;
      } else {
        navigate(response.checkoutUrl);
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Gagal menyiapkan transaksi pembayaran. Silakan coba lagi.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Digital Wedding Gift"
      subtitle="Pembayaran aman terintegrasi dengan Midtrans."
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <span className="block text-xs font-medium tracking-[0.14em] uppercase text-[#514A45] mb-2.5">
            Pilih Nominal Tanda Kasih
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {WEDDING_DATA.presetGiftAmounts.map((amount) => {
              const isSelected = selectedPreset === amount;
              return (
                <button
                  key={amount}
                  type="button"
                  onClick={() => setSelectedPreset(amount)}
                  className={`min-h-[44px] rounded-lg border px-3 py-2 text-xs sm:text-sm font-medium tabular-nums transition-colors ${
                    isSelected
                      ? 'border-[#40352F] bg-[#40352F] text-[#F8F5F0]'
                      : 'border-[#40352F]/18 bg-[#FFFFFF] text-[#40352F] hover:border-[#C7A982]'
                  }`}
                >
                  {formatRupiah(amount)}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setSelectedPreset('custom')}
              className={`min-h-[44px] rounded-lg border px-3 py-2 text-xs sm:text-sm font-medium transition-colors ${
                selectedPreset === 'custom'
                  ? 'border-[#40352F] bg-[#40352F] text-[#F8F5F0]'
                  : 'border-[#40352F]/18 bg-[#FFFFFF] text-[#40352F] hover:border-[#C7A982]'
              }`}
            >
              Nominal Lainnya
            </button>
          </div>
        </div>

        {selectedPreset === 'custom' && (
          <div>
            <label
              htmlFor="gift-custom-amount"
              className="block text-xs font-medium tracking-[0.14em] uppercase text-[#514A45] mb-2"
            >
              Nominal Custom (Rupiah)
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-[#514A45]">
                Rp
              </span>
              <input
                id="gift-custom-amount"
                type="text"
                inputMode="numeric"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="150000"
                className="w-full min-h-[46px] rounded-lg border border-[#40352F]/18 bg-[#FFFFFF] pl-11 pr-4 py-2.5 text-sm text-[#40352F] tabular-nums focus:border-[#C7A982] focus:outline-none"
              />
            </div>
            {resolvedAmount > 0 && (
              <p className="mt-1.5 text-xs text-[#8A7356] tabular-nums">
                Total: {formatRupiah(resolvedAmount)}
              </p>
            )}
          </div>
        )}

        <div>
          <label
            htmlFor="gift-sender-name"
            className="block text-xs font-medium tracking-[0.14em] uppercase text-[#514A45] mb-2"
          >
            Nama Pengirim
          </label>
          <input
            id="gift-sender-name"
            type="text"
            disabled={isAnonymous}
            value={isAnonymous ? 'Anonim' : senderName}
            onChange={(e) => setSenderName(e.target.value)}
            placeholder="Tuliskan nama Anda"
            className="w-full min-h-[46px] rounded-lg border border-[#40352F]/18 bg-[#FFFFFF] px-4 py-2.5 text-sm text-[#40352F] disabled:bg-[#E6D9C8]/40 disabled:text-[#514A45]/70 focus:border-[#C7A982] focus:outline-none"
          />

          <label className="mt-2.5 inline-flex cursor-pointer items-center gap-2.5 text-xs text-[#514A45]">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="h-4 w-4 rounded accent-[#8A7356]"
            />
            <span>Kirim sebagai Anonim (tidak menampilkan nama)</span>
          </label>
        </div>

        <div>
          <label
            htmlFor="gift-message"
            className="block text-xs font-medium tracking-[0.14em] uppercase text-[#514A45] mb-2"
          >
            Pesan &amp; Doa (Opsional)
          </label>
          <textarea
            id="gift-message"
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Semoga menjadi keluarga yang sakinah, mawaddah, warahmah..."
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

        <div className="pt-2 border-t border-[#40352F]/10 space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#514A45]">Total Tanda Kasih</span>
            <span className="font-editorial text-2xl font-medium text-[#40352F] tabular-nums">
              {formatRupiah(resolvedAmount)}
            </span>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#40352F] px-6 py-3 text-xs font-semibold tracking-[0.16em] uppercase text-[#F8F5F0] hover:bg-[#514A45] disabled:opacity-60 transition-colors"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-[#C7A982]" />
            )}
            <span>
              {isSubmitting ? 'Menyiapkan Pembayaran...' : 'Lanjutkan Pembayaran'}
            </span>
          </button>
        </div>
      </form>
    </Modal>
  );
}
