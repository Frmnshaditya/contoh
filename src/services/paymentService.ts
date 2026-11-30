import { ENV_CONFIG } from '../config/env';
import { DEFAULT_MOCK_TRANSACTION, MOCK_TRANSACTIONS_KEY } from '../config/mockData';
import { PaymentStatus, PaymentTransaction } from '../types/wedding';
import { appsScriptApi } from './appsScriptApi';

const delay = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

function readMockTransactions(): Record<string, PaymentTransaction> {
  try {
    const raw = localStorage.getItem(MOCK_TRANSACTIONS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, PaymentTransaction>) : {};
  } catch {
    return {};
  }
}

export const paymentService = {
  /**
   * Payment status must ALWAYS be verified from the backend (Apps Script -> Midtrans Status API),
   * never trusted solely from frontend URL callback params.
   */
  async verifyPaymentStatus(orderId: string): Promise<PaymentTransaction> {
    if (!ENV_CONFIG.isDevelopmentMode()) {
      return appsScriptApi.get<PaymentTransaction>('checkPaymentStatus', { orderId });
    }

    await delay(500);
    const map = readMockTransactions();
    if (map[orderId]) {
      return map[orderId];
    }

    if (orderId === DEFAULT_MOCK_TRANSACTION.orderId) {
      return DEFAULT_MOCK_TRANSACTION;
    }

    throw new Error('Data transaksi tidak ditemukan. Periksa kembali nomor pesanan Anda.');
  },

  /**
   * Used only in DEVELOPMENT mode inside the interactive Midtrans checkout sandbox view
   * so developers can test pending, success, failed, expired, and cancelled states.
   */
  async simulateCheckoutOutcome(
    orderId: string,
    status: PaymentStatus,
    paymentMethod = 'QRIS / Bank Transfer'
  ): Promise<PaymentTransaction> {
    if (!ENV_CONFIG.isDevelopmentMode()) {
      return this.verifyPaymentStatus(orderId);
    }

    await delay(600);
    const map = readMockTransactions();
    const existing = map[orderId] ?? {
      ...DEFAULT_MOCK_TRANSACTION,
      orderId,
    };

    const updated: PaymentTransaction = {
      ...existing,
      status,
      paymentMethod,
      updatedAt: new Date().toISOString(),
    };

    map[orderId] = updated;
    try {
      localStorage.setItem(MOCK_TRANSACTIONS_KEY, JSON.stringify(map));
    } catch {
      // Ignore storage errors
    }

    return updated;
  },
};
