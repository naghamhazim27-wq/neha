import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { ChefHat, CreditCard, Lock, LogIn, Table2, User, UtensilsCrossed } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { CurrencySwitcher } from '../components/ui/CurrencySwitcher'
import { LanguageSwitcher } from '../components/ui/LanguageSwitcher'

export function LoginPage() {
  const { t, login, isAuthenticated } = useApp()
  const navigate = useNavigate()
  const [username, setUsername] = useState('cashier01')
  const [password, setPassword] = useState('demo1234')

  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  // Prototype only: no credential check, no session, no backend call.
  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    login(username)
    navigate('/dashboard')
  }

  return (
    <div className="grid h-full lg:grid-cols-2">
      <section className="relative hidden flex-col justify-between bg-ink-900 p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-600">
            <UtensilsCrossed size={22} />
          </span>
          <div>
            <p className="text-lg font-bold">{t('app.name')}</p>
            <p className="text-sm text-ink-300">{t('app.tagline')}</p>
          </div>
        </div>

        <div className="max-w-md">
          <p className="text-2xl font-semibold leading-relaxed">{t('login.branding')}</p>
          <ul className="mt-8 space-y-4 text-sm text-ink-200">
            {[
              { icon: Table2, label: t('login.feature1') },
              { icon: ChefHat, label: t('login.feature2') },
              { icon: CreditCard, label: t('login.feature3') },
            ].map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/10">
                  <Icon size={18} />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-ink-400">{t('common.demoData')}</p>
      </section>

      <section className="flex items-center justify-center bg-white p-6 sm:p-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-600 text-white">
              <UtensilsCrossed size={22} />
            </span>
            <div>
              <p className="text-lg font-bold text-ink-900">{t('app.name')}</p>
              <p className="text-sm text-ink-500">{t('app.tagline')}</p>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-ink-900">{t('login.welcome')}</h1>
          <p className="mt-1 text-sm text-ink-500">{t('login.subtitle')}</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="label" htmlFor="username">
                {t('login.username')}
              </label>
              <div className="relative">
                <User size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-ink-400" />
                <input
                  id="username"
                  className="input ps-9"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={t('login.usernamePlaceholder')}
                  autoComplete="username"
                />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="password">
                {t('login.password')}
              </label>
              <div className="relative">
                <Lock size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-ink-400" />
                <input
                  id="password"
                  type="password"
                  className="input ps-9"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('login.passwordPlaceholder')}
                  autoComplete="current-password"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="label">{t('common.language')}</span>
                <LanguageSwitcher />
              </div>
              <div>
                <span className="label">{t('common.currency')}</span>
                <CurrencySwitcher />
              </div>
            </div>

            <button type="submit" className="btn-primary w-full py-3">
              <LogIn size={18} />
              {t('login.signIn')}
            </button>
          </form>

          <p className="mt-6 rounded-lg bg-ink-50 px-3 py-2.5 text-xs text-ink-500">{t('login.hint')}</p>
        </div>
      </section>
    </div>
  )
}
