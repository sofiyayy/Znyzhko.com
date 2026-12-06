export interface ExternalOffer {
  id: string;
  title: string;
  store: string;
  price: number;
  currency: string;
  imageUrl?: string;
}

export interface ExternalDealsResult {
  configured: boolean;
  offers: ExternalOffer[];
  error: string | null;
}

const EXTERNAL_BASE_URL = (import.meta.env.VITE_EXTERNAL_API_BASE_URL as string | undefined)?.trim() || '';
const EXTERNAL_API_KEY = (import.meta.env.VITE_EXTERNAL_API_KEY as string | undefined)?.trim() || '';

export function isExternalApiConfigured(): boolean {
  return Boolean(
    EXTERNAL_BASE_URL &&
      EXTERNAL_API_KEY &&
      !EXTERNAL_BASE_URL.includes('example.com') &&
      !EXTERNAL_API_KEY.includes('your_external_api_key')
  );
}

/**
 * Окремий сервіс інтеграції із зовнішнім API партнерських знижок.
 * Ключ та базовий URL читаються виключно зі змінних середовища (.env).
 */
export async function fetchExternalPartnerDeals(query = ''): Promise<ExternalDealsResult> {
  if (!isExternalApiConfigured()) {
    return {
      configured: false,
      offers: [],
      error:
        'Зовнішній API не налаштовано. Додайте VITE_EXTERNAL_API_BASE_URL та VITE_EXTERNAL_API_KEY у файл .env.',
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 8000);

  try {
    const base = EXTERNAL_BASE_URL.replace(/\/$/, '');
    const url = query ? `${base}/deals?q=${encodeURIComponent(query)}` : `${base}/deals`;

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${EXTERNAL_API_KEY}`,
        'X-API-Key': EXTERNAL_API_KEY,
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Зовнішній API повернув помилку HTTP ${response.status}`);
    }

    const payload = (await response.json()) as { offers?: ExternalOffer[]; items?: ExternalOffer[] };
    return {
      configured: true,
      offers: payload.offers ?? payload.items ?? [],
      error: null,
    };
  } catch (err) {
    const message =
      err instanceof DOMException && err.name === 'AbortError'
        ? 'Перевищено час очікування відповіді зовнішнього API'
        : err instanceof Error
          ? err.message
          : 'Помилка завантаження зовнішніх пропозицій';

    return {
      configured: true,
      offers: [],
      error: message,
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}
