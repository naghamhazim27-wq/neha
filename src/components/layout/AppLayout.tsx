import { useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { navGroups } from './navigation'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

/** Shell shared by every authenticated screen: sidebar + top bar + page outlet. */
export function AppLayout() {
  const { isAuthenticated, t } = useApp()
  const location = useLocation()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  if (!isAuthenticated) return <Navigate to="/login" replace />

  const active = navGroups.flatMap((g) => g.items).find((item) => location.pathname.startsWith(item.to))
  const title = location.pathname.startsWith('/invoice')
    ? t('invoice.title')
    : active
      ? t(active.labelKey)
      : t('app.name')
  const subtitle = location.pathname.startsWith('/dashboard') ? t('dashboard.subtitle') : undefined

  return (
    <div className="flex h-full overflow-hidden">
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink-900/40" onClick={() => setMobileNavOpen(false)} role="presentation" />
          <div className="absolute inset-y-0 start-0">
            <Sidebar onNavigate={() => setMobileNavOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar title={title} subtitle={subtitle} onOpenSidebar={() => setMobileNavOpen(true)} />
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
