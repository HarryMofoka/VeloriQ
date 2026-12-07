import { useState, useEffect } from 'react';

const CACHE_KEY = 'veloriq.pricing.v1';
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const ISO_CURRENCY_RE = /^[A-Z]{3}$/;

interface PricingCache {
  currency: string;
  rates: Record<string, number>;
  savedAt: number;
}

const DEFAULT_RATES: Record<string, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  ZAR: 18.4,
};

function readCache(): PricingCache | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PricingCache;
    if (
      parsed &&
      ISO_CURRENCY_RE.test(parsed.currency) &&
      parsed.rates &&
      Date.now() - parsed.savedAt < CACHE_TTL_MS
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function usePricing() {
  const cached = typeof window !== 'undefined' ? readCache() : null;
  const [currency, setCurrencyState] = useState<string>(cached?.currency || 'USD');
  const [rates, setRates] = useState<Record<string, number>>(cached?.rates || DEFAULT_RATES);

  useEffect(() => {
    if (cached) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);

    const loadData = async () => {
      try {
        const [ipRes, rateRes] = await Promise.all([
          fetch('https://ipapi.co/currency/', { signal: controller.signal }),
          fetch('https://open.er-api.com/v6/latest/USD', { signal: controller.signal }),
        ]);
        if (!ipRes.ok || !rateRes.ok) return;

        const rawCode = (await ipRes.text()).trim().toUpperCase();
        const rateData = (await rateRes.json()) as { rates?: Record<string, number> };

        if (ISO_CURRENCY_RE.test(rawCode) && rateData?.rates && typeof rateData.rates[rawCode] === 'number') {
          const nextRates = { ...DEFAULT_RATES, ...rateData.rates };
          setCurrencyState(rawCode);
          setRates(nextRates);
          try {
            window.localStorage.setItem(
              CACHE_KEY,
              JSON.stringify({ currency: rawCode, rates: nextRates, savedAt: Date.now() })
            );
          } catch {
            // Ignore storage errors
          }
        }
      } catch {
        // Gracefully keep USD / fallback rates
      } finally {
        window.clearTimeout(timer);
      }
    };

    loadData();
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [cached]);

  const setCurrency = (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!ISO_CURRENCY_RE.test(clean)) return;
    setCurrencyState(clean);
    try {
      window.localStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ currency: clean, rates, savedAt: Date.now() })
      );
    } catch {
      // Ignore storage errors
    }
  };

  const formatPrice = (basePriceUSD: number) => {
    const multiplier = typeof rates[currency] === 'number' ? rates[currency] : 1;
    const targetPrice = basePriceUSD * multiplier;

    try {
      return new Intl.NumberFormat(navigator.language || 'en-US', {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
      }).format(targetPrice);
    } catch {
      return `$${targetPrice.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
    }
  };

  return { formatPrice, currency, setCurrency };
}
