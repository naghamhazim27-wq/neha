import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { LANGUAGES, dictionaries, type LanguageCode, type LanguageDefinition, type TranslationKey } from '../i18n'
import { CURRENCIES, formatMoney, type CurrencyCode } from '../lib/currency'

interface AppContextValue {
  language: LanguageCode
  languageDef: LanguageDefinition
  setLanguage: (code: LanguageCode) => void
  dir: 'ltr' | 'rtl'
  t: (key: TranslationKey) => string
  currency: CurrencyCode
  setCurrency: (code: CurrencyCode) => void
  /** Formats a base price (stored in USD) using the active currency. */
  money: (usdAmount: number) => string
  isAuthenticated: boolean
  user: { name: string; role: string } | null
  login: (username: string) => void
  logout: () => void
}

const AppContext = createContext<AppContextValue | null>(null)

const LANGUAGE_STORAGE_KEY = 'pos.language'
const CURRENCY_STORAGE_KEY = 'pos.currency'

export function AppProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(
    () => (localStorage.getItem(LANGUAGE_STORAGE_KEY) as LanguageCode | null) ?? 'en',
  )
  const [currency, setCurrencyState] = useState<CurrencyCode>(
    () => (localStorage.getItem(CURRENCY_STORAGE_KEY) as CurrencyCode | null) ?? 'IQD',
  )
  const [user, setUser] = useState<{ name: string; role: string } | null>(null)

  const languageDef = useMemo(() => LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0], [language])

  useEffect(() => {
    document.documentElement.lang = languageDef.locale
    document.documentElement.dir = languageDef.dir
    localStorage.setItem(LANGUAGE_STORAGE_KEY, languageDef.code)
  }, [languageDef])

  useEffect(() => {
    localStorage.setItem(CURRENCY_STORAGE_KEY, currency)
  }, [currency])

  const t = useCallback((key: TranslationKey) => dictionaries[language][key] ?? dictionaries.en[key], [language])

  const money = useCallback(
    (usdAmount: number) => formatMoney(usdAmount, currency, languageDef.locale),
    [currency, languageDef.locale],
  )

  const value = useMemo<AppContextValue>(
    () => ({
      language,
      languageDef,
      setLanguage: setLanguageState,
      dir: languageDef.dir,
      t,
      currency,
      setCurrency: setCurrencyState,
      money,
      isAuthenticated: user !== null,
      user,
      login: (username: string) => setUser({ name: username || 'cashier01', role: 'Cashier' }),
      logout: () => setUser(null),
    }),
    [language, languageDef, t, currency, money, user],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within an AppProvider')
  return ctx
}

// eslint-disable-next-line react-refresh/only-export-components
export { CURRENCIES, LANGUAGES }
