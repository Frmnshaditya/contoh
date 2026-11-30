import { useState } from 'react';
import { Check, Copy, Gift } from 'lucide-react';
import { WEDDING_DATA } from '../../config/weddingData';
import { useToast } from '../../context/ToastContext';
import { BotanicalDivider } from '../common/BotanicalDivider';
import { Reveal } from '../common/Reveal';
import { DigitalGiftModal } from './DigitalGiftModal';

export function WeddingGiftSection() {
  const { showToast } = useToast();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isGiftModalOpen, setIsGiftModalOpen] = useState(false);

  const handleCopyAccount = async (id: string, accountNumber: string) => {
    try {
      await navigator.clipboard.writeText(accountNumber);
      setCopiedId(id);
      showToast('Nomor rekening berhasil disalin', 'success');
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2200);
    } catch {
      showToast('Tidak dapat menyalin otomatis. Silakan salin manual.', 'error');
    }
  };

  return (
    <section
      id="gift"
      className="bg-[#F8F5F0] py-20 sm:py-28 px-4 sm:px-8 border-b border-[#40352F]/10"
    >
      <div className="mx-auto max-w-4xl">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs tracking-[0.26em] uppercase text-[#8A7356]">
            Tanda Kasih
          </p>
          <h2 className="mt-3 font-editorial text-3xl sm:text-5xl font-normal text-[#40352F]">
            Wedding Gift
          </h2>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#514A45]">
            {WEDDING_DATA.giftIntro}
          </p>
          <BotanicalDivider className="mt-8" />
        </Reveal>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {WEDDING_DATA.bankAccounts.map((bank, idx) => {
            const isCopied = copiedId === bank.id;
            return (
              <Reveal key={bank.id} delay={idx * 0.08}>
                <div className="flex h-full flex-col justify-between rounded-xl bg-[#FFFFFF] border border-[#40352F]/12 p-7 sm:p-8">
                  <div>
                    <p className="text-xs tracking-[0.18em] uppercase text-[#8A7356]">
                      Transfer Bank
                    </p>
                    <h3 className="mt-2 font-editorial text-2xl text-[#40352F]">
                      {bank.bankName}
                    </h3>

                    <div className="my-5 h-px w-full bg-[#40352F]/10" />

                    <p className="font-mono text-xl sm:text-2xl tracking-wider text-[#40352F] tabular-nums">
                      {bank.accountNumber}
                    </p>
                    <p className="mt-1.5 text-sm text-[#514A45]">
                      a.n. {bank.accountHolder}
                      {bank.branch ? ` · ${bank.branch}` : ''}
                    </p>
                  </div>

                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={() => handleCopyAccount(bank.id, bank.accountNumber)}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#40352F]/20 bg-[#F8F5F0] px-4 py-2.5 text-xs font-medium tracking-[0.14em] uppercase text-[#40352F] hover:bg-[#E6D9C8]/50 transition-colors"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#5C6650]" />
                          <span>Berhasil Disalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#8A7356]" />
                          <span>Salin Nomor Rekening</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Digital Wedding Gift CTA */}
        <Reveal delay={0.15} className="mt-10 text-center">
          <div className="mx-auto max-w-2xl rounded-xl bg-[#F1EAE0] border border-[#40352F]/12 p-8 sm:p-10">
            <p className="text-xs tracking-[0.2em] uppercase text-[#8A7356]">
              Instant Gift Checkout
            </p>
            <h3 className="mt-2 font-editorial italic text-2xl sm:text-3xl text-[#40352F]">
              Digital Wedding Gift
            </h3>
            <p className="mt-2 text-sm text-[#514A45] max-w-md mx-auto">
              Kirim tanda kasih secara praktis melalui QRIS, Virtual Account, atau
              dompet digital dengan konfirmasi otomatis.
            </p>
            <button
              type="button"
              onClick={() => setIsGiftModalOpen(true)}
              className="mt-6 inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-lg bg-[#40352F] px-7 py-3 text-xs font-semibold tracking-[0.16em] uppercase text-[#F8F5F0] hover:bg-[#514A45] transition-colors"
            >
              <Gift className="w-4 h-4 text-[#C7A982]" />
              <span>Kirim Wedding Gift</span>
            </button>
          </div>
        </Reveal>
      </div>

      <DigitalGiftModal
        isOpen={isGiftModalOpen}
        onClose={() => setIsGiftModalOpen(false)}
      />
    </section>
  );
}
