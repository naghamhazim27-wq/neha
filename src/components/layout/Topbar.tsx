import { Bell, Menu } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { CurrencySwitcher } from '../ui/CurrencySwitcher'
import { LanguageSwitcher } from '../ui/LanguageSwitcher'
import { pickupNotifications } from '../../data/dashboard'

interface TopbarProps {
  title: string
  subtitle?: string
  onOpenSidebar: () => void
}

export function Topbar({ title, subtitle, onOpenSidebar }: TopbarProps) {
  const { user, languageDef } = useApp()
  const today = new Intl.DateTimeFormat(languageDef.locale, { dateStyle: 'medium' }).format(new Date())

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-200 bg-white px-4 py-3 lg:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button type="button" onClick={onOpenSidebar} className="btn-ghost px-2 lg:hidden" aria-label="menu">
          <Menu size={20} />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold text-ink-900">{title}</h1>
          {subtitle && <p className="truncate text-xs text-ink-500">{subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="hidden rounded-lg bg-ink-50 px-3 py-2 text-xs font-medium text-ink-600 xl:inline">{today}</span>
        <LanguageSwitcher compact />
        <CurrencySwitcher compact />
        <button type="button" className="relative rounded-lg border border-ink-200 p-2.5 text-ink-600 hover:bg-ink-50">
          <Bell size={18} />
          <span className="absolute -top-1 -end-1 grid h-5 w-5 place-items-center rounded-full bg-brand-600 text-[10px] font-bold text-white">
            {pickupNotifications.length}
          </span>
        </button>
        <div className="flex items-center gap-2 rounded-lg border border-ink-200 px-2.5 py-1.5">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-600 text-xs font-bold uppercase text-white">
            {user?.name.slice(0, 2)}
          </span>
          <div className="hidden leading-tight sm:block">
            <p className="text-xs font-semibold text-ink-900">{user?.name}</p>
            <p className="text-[11px] text-ink-500">{user?.role}</p>
          </div>
        </div>
      </div>
    </header>
  )
}
