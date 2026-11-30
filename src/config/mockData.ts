import { GuestbookEntry, GuestInvitation, PaymentTransaction } from '../types/wedding';

export const MOCK_INVITATIONS: Record<string, GuestInvitation> = {
  'INV-2026-ARIF': {
    token: 'INV-2026-ARIF',
    guestName: 'Arif Pratama & Pasangan',
    salutation: 'Bapak/Ibu/Saudara/i',
    quota: 2,
    checkedIn: false,
    tableName: 'Table Gardenia 04',
    qrPayload: 'WEDDING-CHECKIN:AS2026:INV-2026-ARIF',
    hasPersonalizedGuest: true,
  },
  'INV-2026-NADIA': {
    token: 'INV-2026-NADIA',
    guestName: 'Nadia Kusumawati',
    salutation: 'Ibu',
    quota: 1,
    checkedIn: true,
    checkedInAt: '2026-12-20T08:14:00+07:00',
    tableName: 'Table Orchid 02',
    qrPayload: 'WEDDING-CHECKIN:AS2026:INV-2026-NADIA',
    hasPersonalizedGuest: true,
  },
};

export const MOCK_GUESTBOOK_INITIAL: GuestbookEntry[] = [
  {
    id: 'gb-1',
    guestName: 'Raka Mahendra & Keluarga',
    message:
      'Selamat menempuh hidup baru, Aditya dan Sarah. Semoga menjadi keluarga yang selalu dipenuhi kebahagiaan, keberkahan, dan cinta yang bertumbuh setiap hari.',
    createdAt: '2026-11-28T14:20:00+07:00',
    status: 'approved',
  },
  {
    id: 'gb-2',
    guestName: 'Clarissa Tanuwijaya',
    message:
      'Turut berbahagia melihat perjalanan indah kalian berdua hingga hari istimewa ini. Semoga langkah baru kalian senantiasa dilimpahi kedamaian dan tawa.',
    createdAt: '2026-11-27T19:05:00+07:00',
    status: 'approved',
  },
  {
    id: 'gb-3',
    guestName: 'Dr. Hendrawan & Ibu Sinta',
    message:
      'Barakallahu lakuma wa baraka alaikuma. Doa terbaik kami menyertai pernikahan Ananda Aditya dan Sarah agar selalu sakinah, mawaddah, warahmah.',
    createdAt: '2026-11-26T09:42:00+07:00',
    status: 'approved',
  },
  {
    id: 'gb-4',
    guestName: 'Dimas & Putri Larasati',
    message:
      'Tak sabar merayakan hari bahagia kalian bersama di Jakarta! Semoga selalu saling menguatkan dalam setiap musim kehidupan.',
    createdAt: '2026-11-25T16:15:00+07:00',
    status: 'approved',
  },
  {
    id: 'gb-5',
    guestName: 'Nadia Kusumawati',
    message:
      'Selamat berbahagia untuk pasangan paling hangat yang pernah aku kenal. Semoga cinta kalian selalu terasa tenang seperti rumah.',
    createdAt: '2026-11-24T11:30:00+07:00',
    status: 'approved',
  },
  {
    id: 'gb-6',
    guestName: 'Farhan & Mei Ling',
    message:
      'Selamat atas pernikahan Aditya dan Sarah. Semoga ikatan suci ini membawa kebahagiaan yang abadi bagi kedua keluarga.',
    createdAt: '2026-11-22T20:10:00+07:00',
    status: 'approved',
  },
];

export const MOCK_TRANSACTIONS_KEY = 'wedding_mock_gift_transactions_v1';
export const MOCK_RSVP_KEY = 'wedding_mock_rsvp_records_v1';
export const MOCK_GUESTBOOK_KEY = 'wedding_mock_guestbook_entries_v1';

export const DEFAULT_MOCK_TRANSACTION: PaymentTransaction = {
  orderId: 'GIFT-AS26-DEMO01',
  transactionId: 'MID-TRX-904821',
  senderName: 'Sahabat Terdekat',
  isAnonymous: false,
  amount: 500000,
  message: 'Selamat menempuh hidup baru, Aditya & Sarah!',
  status: 'success',
  createdAt: '2026-11-29T10:00:00+07:00',
  updatedAt: '2026-11-29T10:02:00+07:00',
  paymentMethod: 'QRIS / Virtual Account',
};
