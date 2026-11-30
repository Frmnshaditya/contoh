import { ENV_CONFIG } from '../config/env';
import { MOCK_TRANSACTIONS_KEY } from '../config/mockData';
import {
  CreateGiftPaymentRequest,
  GiftPaymentInitResponse,
  PaymentTransaction,
} from '../types/wedding';
import { appsScriptApi } from './appsScriptApi';

const delay = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

function saveMockTransaction(trx: PaymentTransaction): void {
  try {
    const raw = localStorage.getItem(MOCK_TRANSACTIONS_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, PaymentTransaction>) : {};
    map[trx.orderId] = trx;
    localStorage.setItem(MOCK_TRANSACTIONS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage issues
  }
}

export const giftService = {
  async createDigitalGiftTransaction(
    payload: CreateGiftPaymentRequest
  ): Promise<GiftPaymentInitResponse> {
    if (!ENV_CONFIG.isDevelopmentMode()) {
      return appsScriptApi.post<GiftPaymentInitResponse, CreateGiftPaymentRequest>(
        'createGiftPayment',
        payload
      );
    }

    await delay(750);

    const now = new Date().toISOString();
    const orderId = `GIFT-AS26-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const displaySender = payload.isAnonymous ? 'Hamba Allah (Anonim)' : payload.senderName.trim();

    const transaction: PaymentTransaction = {
      orderId,
      transactionId: `MID-${Date.now().toString().slice(-6)}`,
      senderName: displaySender,
      isAnonymous: payload.isAnonymous,
      amount: payload.amount,
      message: payload.message.trim(),
      status: 'pending',
      createdAt: now,
      updatedAt: now,
      paymentMethod: 'Midtrans Snap Checkout',
    };

    saveMockTransaction(transaction);

    return {
      orderId,
      snapToken: `mock-snap-${orderId.toLowerCase()}`,
      checkoutUrl: `/payment?orderId=${encodeURIComponent(orderId)}`,
      amount: payload.amount,
      senderName: displaySender,
      isAnonymous: payload.isAnonymous,
      message: payload.message.trim(),
      status: 'pending',
      createdAt: now,
    };
  },
};
