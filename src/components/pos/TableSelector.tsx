import { Check, Users } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useOrder } from '../../context/OrderContext'
import { tables, type TableStatus } from '../../data/tables'
import type { TranslationKey } from '../../i18n'

const statusStyles: Record<TableStatus, string> = {
  available: 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-emerald-400',
  occupied: 'border-rose-200 bg-rose-50 text-rose-800 hover:border-rose-400',
  reserved: 'border-amber-200 bg-amber-50 text-amber-800 hover:border-amber-400',
}

const statusLabels: Record<TableStatus, TranslationKey> = {
  available: 'pos.statusAvailable',
  occupied: 'pos.statusOccupied',
  reserved: 'pos.statusReserved',
}

const statusDots: Record<TableStatus, string> = {
  available: 'bg-emerald-500',
  occupied: 'bg-rose-500',
  reserved: 'bg-amber-500',
}

/** Table floor grid with status colours; clicking a table attaches it to the order. */
export function TableSelector() {
  const { t } = useApp()
  const { selectedTable, selectTable } = useOrder()

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-xs text-ink-600">
        {(Object.keys(statusLabels) as TableStatus[]).map((status) => (
          <span key={status} className="inline-flex items-center gap-1.5">
            <span className={`h-2.5 w-2.5 rounded-full ${statusDots[status]}`} />
            {t(statusLabels[status])}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-6">
        {tables.map((table) => {
          const isSelected = selectedTable?.id === table.id
          return (
            <button
              key={table.id}
              type="button"
              onClick={() => selectTable(isSelected ? null : table)}
              aria-pressed={isSelected}
              className={`relative rounded-lg border px-2 py-3 text-center transition-all ${statusStyles[table.status]} ${
                isSelected ? 'ring-2 ring-brand-500 ring-offset-1' : ''
              }`}
            >
              {isSelected && (
                <span className="absolute top-1 end-1 grid h-4 w-4 place-items-center rounded-full bg-brand-600 text-white">
                  <Check size={11} />
                </span>
              )}
              <p className="text-sm font-bold">{table.label}</p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] opacity-80">
                <Users size={11} /> {table.seats}
              </p>
            </button>
          )
        })}
      </div>
    </div>
  )
}
