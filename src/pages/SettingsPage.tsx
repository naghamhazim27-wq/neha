import { Coins, Globe } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { CurrencySwitcher } from '../components/ui/CurrencySwitcher'
import { LanguageSwitcher } from '../components/ui/LanguageSwitcher'
import { useApp } from '../context/AppContext'

export function SettingsPage() {
  const { t, languageDef } = useApp()

  return (
    <div className="p-4 lg:p-6">
      <div className="mx-auto grid max-w-3xl gap-4 sm:grid-cols-2">
        <Card title={t('common.language')} subtitle={`${languageDef.englishName} · ${languageDef.dir.toUpperCase()}`} icon={<Globe size={18} />}>
          <LanguageSwitcher />
          <p className="mt-3 text-xs text-ink-500">{t('settings.languageHelp')}</p>
        </Card>

        <Card title={t('common.currency')} icon={<Coins size={18} />}>
          <CurrencySwitcher />
          <p className="mt-3 text-xs text-ink-500">{t('settings.currencyHelp')}</p>
        </Card>
      </div>
    </div>
  )
}
