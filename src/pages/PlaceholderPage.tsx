import { Link } from 'react-router-dom'
import { Construction, LayoutDashboard } from 'lucide-react'
import { useApp } from '../context/AppContext'
import type { TranslationKey } from '../i18n'

interface PlaceholderPageProps {
  titleKey: TranslationKey
  /** Bullet list of what this screen is expected to contain in the final system. */
  plannedContent: Record<'en' | 'ar' | 'ku', string[]>
}

/**
 * Clearly-marked prototype screen for navigation entries that are not part of
 * the first delivery (Login → Dashboard → POS).
 */
export function PlaceholderPage({ titleKey, plannedContent }: PlaceholderPageProps) {
  const { t, language } = useApp()
  const bullets = plannedContent[language] ?? plannedContent.en

  return (
    <div className="p-4 lg:p-6">
      <div className="card mx-auto max-w-2xl p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600">
          <Construction size={26} />
        </span>
        <h2 className="mt-4 text-xl font-bold text-ink-900">{t(titleKey)}</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-500">{t('placeholder.body')}</p>

        <div className="mt-6 rounded-xl border border-ink-200 bg-ink-50 p-4 text-start">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-500">
            {t('placeholder.plannedContent')}
          </p>
          <ul className="space-y-1.5 text-sm text-ink-700">
            {bullets.map((bullet) => (
              <li key={bullet} className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                {bullet}
              </li>
            ))}
          </ul>
        </div>

        <Link to="/dashboard" className="btn-secondary mt-6">
          <LayoutDashboard size={16} />
          {t('placeholder.backToDashboard')}
        </Link>
      </div>
    </div>
  )
}
