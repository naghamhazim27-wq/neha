import { NavLink } from 'react-router-dom'
import { UtensilsCrossed, LogOut } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { navGroups } from './navigation'

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { t, logout } = useApp()

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-e border-ink-200 bg-white">
      <div className="flex items-center gap-3 border-b border-ink-100 px-5 py-4">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 text-white">
          <UtensilsCrossed size={20} />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-ink-900">{t('app.name')}</p>
          <p className="truncate text-xs text-ink-500">{t('app.tagline')}</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {navGroups.map((group) => (
          <div key={group.titleKey} className="mb-5">
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-400">
              {t(group.titleKey)}
            </p>
            <ul className="space-y-1">
              {group.items.map(({ to, labelKey, icon: Icon, prototype }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                        isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-600 hover:bg-ink-50 hover:text-ink-900'
                      }`
                    }
                  >
                    <Icon size={18} className="shrink-0" />
                    <span className="truncate">{t(labelKey)}</span>
                    {prototype && (
                      <span className="ms-auto rounded-full bg-ink-100 px-1.5 py-0.5 text-[10px] font-semibold text-ink-500">
                        {t('app.prototype')}
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-ink-100 p-3">
        <button type="button" onClick={logout} className="btn-ghost w-full justify-start">
          <LogOut size={18} />
          {t('nav.logout')}
        </button>
      </div>
    </aside>
  )
}
