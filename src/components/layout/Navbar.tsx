import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, QrCode, X } from 'lucide-react';
import { WEDDING_DATA } from '../../config/weddingData';
import { useActiveSection } from '../../hooks/useActiveSection';

const NAV_ITEMS = [
  { id: 'hero', label: 'Home' },
  { id: 'couple', label: 'Couple' },
  { id: 'event', label: 'Event' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'rsvp', label: 'RSVP' },
  { id: 'gift', label: 'Gift' },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const activeSection = useActiveSection([
    'hero',
    'couple',
    'event',
    'gallery',
    'rsvp',
    'gift',
    'guest-qr',
  ]);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-30 w-full bg-[#F8F5F0]/90 backdrop-blur-md border-b border-[#40352F]/10">
      <div className="mx-auto flex h-14 sm:h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => scrollToSection('hero')}
          className="font-editorial italic text-xl sm:text-2xl tracking-tight text-[#40352F] whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity"
        >
          {WEDDING_DATA.coupleHeadline}
        </button>

        {/* Zone 2: Desktop Links */}
        <nav
          aria-label="Navigasi Undangan"
          className="hidden md:flex items-center gap-6 lg:gap-8"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`relative py-1 text-xs tracking-[0.14em] uppercase transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#40352F] font-semibold'
                    : 'text-[#514A45] hover:text-[#40352F]'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    className="absolute inset-x-0 -bottom-0.5 h-px bg-[#C7A982]"
                    transition={{ duration: 0.22 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Drawer Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => scrollToSection('guest-qr')}
            className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-[#40352F]/20 bg-[#FFFFFF]/70 px-4 py-2 text-xs font-medium tracking-[0.1em] uppercase text-[#40352F] hover:bg-[#E6D9C8]/50 transition-colors whitespace-nowrap shrink-0"
          >
            <QrCode className="w-3.5 h-3.5 text-[#8A7356]" />
            <span>QR Pass</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#40352F] hover:bg-[#E6D9C8]/50 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            aria-label="Navigasi Mobile"
            className="md:hidden border-t border-[#40352F]/10 bg-[#F8F5F0] px-4 py-4"
          >
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className={`min-h-[44px] rounded-lg px-3 py-2 text-left text-xs uppercase tracking-[0.14em] transition-colors ${
                      isActive
                        ? 'bg-[#E6D9C8]/60 text-[#40352F] font-semibold'
                        : 'text-[#514A45] hover:bg-[#E6D9C8]/30'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => scrollToSection('guest-qr')}
                className="col-span-2 min-h-[44px] mt-1 flex items-center justify-center gap-2 rounded-lg bg-[#40352F] px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-[#F8F5F0]"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>QR Undangan Saya</span>
              </button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
