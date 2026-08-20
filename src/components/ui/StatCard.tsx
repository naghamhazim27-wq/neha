import type { ReactNode } from 'react'
import { TrendingDown, TrendingUp } from 'lucide-react'

interface StatCardProps {
  label: string
  value: ReactNode
  icon: ReactNode
  hint?: ReactNode
  changePercent?: number
  changeLabel?: string
  footer?: ReactNode
}

export function StatCard({ label, value, icon, hint, changePercent, changeLabel, footer }: StatCardProps) {
  const positive = (changePercent ?? 0) >= 0
  const TrendIcon = positive ? TrendingUp : TrendingDown

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-ink-500">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-ink-900">{value}</p>
          {hint && <p className="mt-1 text-xs text-ink-500">{hint}</p>}
        </div>
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">{icon}</span>
      </div>

      {changePercent !== undefined && (
        <p className="mt-4 flex items-center gap-1.5 text-xs font-medium">
          <span className={`inline-flex items-center gap-1 ${positive ? 'text-emerald-600' : 'text-rose-600'}`}>
            <TrendIcon size={14} />
            {positive ? '+' : ''}
            {changePercent}%
          </span>
          <span className="text-ink-500">{changeLabel}</span>
        </p>
      )}

      {footer && <div className="mt-4 border-t border-ink-100 pt-3 text-xs text-ink-600">{footer}</div>}
    </div>
  )
}
