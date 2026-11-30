import { ClosingSection } from '../components/closing/ClosingSection';
import { CoupleProfileSection } from '../components/couple/CoupleProfileSection';
import { CountdownSection } from '../components/countdown/CountdownSection';
import { WeddingEventSection } from '../components/event/WeddingEventSection';
import { GallerySection } from '../components/gallery/GallerySection';
import { WeddingGiftSection } from '../components/gift/WeddingGiftSection';
import { GuestQrSection } from '../components/guest-qr/GuestQrSection';
import { GuestbookSection } from '../components/guestbook/GuestbookSection';
import { HeroSection } from '../components/hero/HeroSection';
import { Navbar } from '../components/layout/Navbar';
import { LoveStorySection } from '../components/love-story/LoveStorySection';
import { FloatingMusicControl } from '../components/music/FloatingMusicControl';
import { OpeningInvitation } from '../components/opening/OpeningInvitation';
import { RsvpSection } from '../components/rsvp/RsvpSection';
import { InvitationProvider, useInvitation } from '../context/InvitationContext';

function InvitationContent() {
  const { isOpened } = useInvitation();

  return (
    <div className="min-h-screen bg-[#F8F5F0] text-[#40352F]">
      <OpeningInvitation />

      <div aria-hidden={!isOpened}>
        <Navbar />
        <main>
          <HeroSection />
          <CoupleProfileSection />
          <WeddingEventSection />
          <CountdownSection />
          <GallerySection />
          <LoveStorySection />
          <RsvpSection />
          <WeddingGiftSection />
          <GuestbookSection />
          <GuestQrSection />
        </main>
        <ClosingSection />
        <FloatingMusicControl />
      </div>
    </div>
  );
}

export function InvitationPage() {
  return (
    <InvitationProvider>
      <InvitationContent />
    </InvitationProvider>
  );
}
