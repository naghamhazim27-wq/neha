import { Coins } from 'lucide-react'
import { CURRENCIES, useApp } from '../../context/AppContext'
import type { CurrencyCode } from '../../lib/currency'

/** IQD / USD display-currency selector (no live conversion in the prototype). */
export function CurrencySwitcher({ compact = false }: { compact?: boolean }) {
  const { currency, setCurrency, t } = useApp()

  return (
    <label className="relative flex items-center">
      <span className="sr-only">{t('common.currency')}</span>
      <Coins size={16} className="pointer-events-none absolute start-3 text-ink-500" />
      <select
        aria-label={t('common.currency')}
        value={currency}
        onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
        className={`input cursor-pointer appearance-none ps-9 pe-8 ${compact ? 'py-2 text-sm' : ''}`}
      >
        {Object.values(CURRENCIES).map((c) => (
          <option key={c.code} value={c.code}>
            {c.code}
          </option>
        ))}
      </select>
    </label>
  )
}
