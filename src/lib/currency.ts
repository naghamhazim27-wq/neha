export type CurrencyCode = 'IQD' | 'USD'

export interface CurrencyDefinition {
  code: CurrencyCode
  symbol: string
  /**
   * Display-only rate against the base price unit (USD).
   * The prototype does not perform real conversion or rate lookups; this only
   * keeps demo numbers plausible when the cashier switches currency.
   */
  displayRate: number
  decimals: number
}

export const CURRENCIES: Record<CurrencyCode, CurrencyDefinition> = {
  IQD: { code: 'IQD', symbol: 'IQD', displayRate: 1300, decimals: 0 },
  USD: { code: 'USD', symbol: '$', displayRate: 1, decimals: 2 },
}

export function convert(usdAmount: number, currency: CurrencyCode) {
  return usdAmount * CURRENCIES[currency].displayRate
}

export function formatMoney(usdAmount: number, currency: CurrencyCode, locale = 'en') {
  const def = CURRENCIES[currency]
  const value = convert(usdAmount, currency)
  const formatted = new Intl.NumberFormat(locale === 'ar' ? 'en' : locale, {
    minimumFractionDigits: def.decimals,
    maximumFractionDigits: def.decimals,
  }).format(value)
  return currency === 'USD' ? `$${formatted}` : `${formatted} IQD`
}
