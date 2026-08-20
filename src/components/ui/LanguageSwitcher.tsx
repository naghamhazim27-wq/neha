import { Globe } from 'lucide-react'
import { LANGUAGES, useApp } from '../../context/AppContext'
import type { LanguageCode } from '../../i18n'

/** Compact language selector used on the login screen and in the top bar. */
export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage, t } = useApp()

  return (
    <label className="relative flex items-center">
      <span className="sr-only">{t('common.language')}</span>
      <Globe size={16} className="pointer-events-none absolute start-3 text-ink-500" />
      <select
        aria-label={t('common.language')}
        value={language}
        onChange={(e) => setLanguage(e.target.value as LanguageCode)}
        className={`input cursor-pointer appearance-none ps-9 pe-8 ${compact ? 'py-2 text-sm' : ''}`}
      >
        {LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.nativeName}
          </option>
        ))}
      </select>
    </label>
  )
}
