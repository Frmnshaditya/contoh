import { ENV_CONFIG } from '../config/env';

export interface AppsScriptResponse<T> {
  ok: boolean;
  data?: T;
  message?: string;
}

class AppsScriptApiClient {
  private get baseUrl(): string {
    return ENV_CONFIG.appsScriptApiUrl;
  }

  async get<T>(action: string, params: Record<string, string | number | undefined> = {}): Promise<T> {
    if (!this.baseUrl) {
      throw new Error('Endpoint layanan belum dikonfigurasi.');
    }

    const url = new URL(this.baseUrl);
    url.searchParams.set('action', action);
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch(url.toString(), {
        method: 'GET',
        redirect: 'follow',
        headers: {
          Accept: 'application/json',
        },
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error('Tidak dapat terhubung ke server undangan.');
      }

      const payload = (await response.json()) as AppsScriptResponse<T>;
      if (!payload.ok || payload.data === undefined) {
        throw new Error(payload.message || 'Permintaan tidak dapat diproses saat ini.');
      }

      return payload.data;
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new Error('Koneksi ke server membutuhkan waktu terlalu lama. Silakan coba lagi.');
      }
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Terjadi kendala saat menghubungi server.');
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  async post<TResponse, TBody extends object>(action: string, body: TBody): Promise<TResponse> {
    if (!this.baseUrl) {
      throw new Error('Endpoint layanan belum dikonfigurasi.');
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 18000);

    try {
      // Google Apps Script Web Apps accept text/plain JSON payloads cleanly without CORS preflight blocks.
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        redirect: 'follow',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({
          action,
          ...body,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error('Gagal mengirim data ke server undangan.');
      }

      const payload = (await response.json()) as AppsScriptResponse<TResponse>;
      if (!payload.ok || payload.data === undefined) {
        throw new Error(payload.message || 'Permintaan tidak dapat diproses saat ini.');
      }

      return payload.data;
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new Error('Koneksi ke server membutuhkan waktu terlalu lama. Silakan coba lagi.');
      }
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Terjadi kendala saat menghubungi server.');
    } finally {
      window.clearTimeout(timeoutId);
    }
  }
}

export const appsScriptApi = new AppsScriptApiClient();
