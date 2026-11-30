export type AttendanceStatus = 'attending' | 'not_attending' | 'uncertain';

export type PaymentStatus = 'pending' | 'success' | 'failed' | 'expired' | 'cancelled';

export interface CouplePerson {
  roleLabel: string;
  fullName: string;
  shortName: string;
  parentRelation: string;
  fatherName: string;
  motherName: string;
  bio: string;
  instagram?: string;
  portraitUrl: string;
  portraitAlt: string;
}

export interface WeddingEventItem {
  id: string;
  title: string;
  dateDisplay: string;
  timeDisplay: string;
  venueName: string;
  address: string;
  mapsUrl: string;
  dressCode?: string;
  startIso: string;
  endIso: string;
}

export interface GalleryPhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  aspect: 'portrait' | 'landscape' | 'square' | 'wide';
  focusPosition?: string;
}

export interface LoveStoryChapter {
  id: string;
  chapterNumber: string;
  title: string;
  dateLabel: string;
  location: string;
  story: string;
  imageUrl: string;
  imageAlt: string;
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  branch?: string;
}

export interface WeddingConfig {
  coupleHeadline: string;
  groom: CouplePerson;
  bride: CouplePerson;
  weddingDateIso: string;
  weddingDateDisplay: string;
  weddingDateDots: string;
  heroSubtitle: string;
  heroImageUrl: string;
  heroImageAlt: string;
  openingImageUrl: string;
  closingImageUrl: string;
  closingImageAlt: string;
  closingQuote: string;
  closingThankYou: string;
  musicUrl: string;
  musicTitle: string;
  events: WeddingEventItem[];
  gallery: GalleryPhoto[];
  loveStory: LoveStoryChapter[];
  giftIntro: string;
  bankAccounts: BankAccount[];
  presetGiftAmounts: number[];
}

export interface GuestInvitation {
  token: string;
  guestName: string;
  salutation: string;
  quota: number;
  checkedIn: boolean;
  checkedInAt?: string;
  tableName?: string;
  qrPayload: string;
  hasPersonalizedGuest: boolean;
}

export interface RsvpPayload {
  guestToken: string;
  guestName: string;
  attendance: AttendanceStatus;
  guestCount: number;
  message: string;
}

export interface RsvpRecord extends RsvpPayload {
  id: string;
  submittedAt: string;
}

export interface GuestbookEntry {
  id: string;
  guestName: string;
  message: string;
  createdAt: string;
  status: 'approved' | 'pending';
}

export interface GuestbookListResponse {
  items: GuestbookEntry[];
  total: number;
  hasMore: boolean;
}

export interface CreateGiftPaymentRequest {
  guestToken?: string;
  senderName: string;
  amount: number;
  message: string;
  isAnonymous: boolean;
}

export interface GiftPaymentInitResponse {
  orderId: string;
  snapToken?: string;
  checkoutUrl: string;
  amount: number;
  senderName: string;
  isAnonymous: boolean;
  message: string;
  status: PaymentStatus;
  createdAt: string;
}

export interface PaymentTransaction {
  orderId: string;
  transactionId?: string;
  senderName: string;
  isAnonymous: boolean;
  amount: number;
  message: string;
  status: PaymentStatus;
  createdAt: string;
  updatedAt: string;
  paymentMethod?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
