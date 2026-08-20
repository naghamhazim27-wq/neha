import { Plus, SlidersHorizontal } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { localized, type MenuItem } from '../../data/menu'
import { FoodImage } from '../ui/FoodImage'

interface MenuGridProps {
  items: MenuItem[]
  onAdd: (item: MenuItem) => void
  onCustomize: (item: MenuItem) => void
}

export function MenuGrid({ items, onAdd, onCustomize }: MenuGridProps) {
  const { t, money, language } = useApp()

  if (items.length === 0) {
    return <p className="py-16 text-center text-sm text-ink-500">{t('pos.noResults')}</p>
  }

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-4">
      {items.map((item) => (
        <article key={item.id} className="card flex flex-col overflow-hidden p-3">
          <FoodImage
            emoji={item.emoji}
            categoryId={item.categoryId}
            imageUrl={item.imageUrl}
            alt={localized(item.name, language)}
          />
          <div className="mt-3 flex-1">
            <h3 className="text-sm font-semibold leading-snug text-ink-900">{localized(item.name, language)}</h3>
            <p className="mt-0.5 line-clamp-2 text-xs text-ink-500">{localized(item.description, language)}</p>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="text-sm font-bold text-ink-900">{money(item.price)}</span>
            <div className="flex items-center gap-1">
              {item.addOns.length > 0 && (
                <button
                  type="button"
                  onClick={() => onCustomize(item)}
                  className="btn-secondary px-2 py-2"
                  aria-label={t('pos.editItem')}
                  title={t('pos.editItem')}
                >
                  <SlidersHorizontal size={15} />
                </button>
              )}
              <button type="button" onClick={() => onAdd(item)} className="btn-primary px-3 py-2 text-xs">
                <Plus size={15} />
                {t('pos.add')}
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}
