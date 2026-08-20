import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { ItemOptionsModal } from '../components/pos/ItemOptionsModal'
import { MenuGrid } from '../components/pos/MenuGrid'
import { OrderCart } from '../components/pos/OrderCart'
import { PaymentModal } from '../components/pos/PaymentModal'
import { TableSelector } from '../components/pos/TableSelector'
import { useApp } from '../context/AppContext'
import { useOrder, type CartLine, type PaymentMethodId } from '../context/OrderContext'
import { categories, localized, menuItems, type AddOn, type MenuItem } from '../data/menu'

export function POSPage() {
  const { t, language, user, currency } = useApp()
  const { addItem, updateLine, checkout, cart } = useOrder()
  const navigate = useNavigate()

  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [query, setQuery] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('cash')
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null)
  const [editingLine, setEditingLine] = useState<CartLine | null>(null)
  const [paymentOpen, setPaymentOpen] = useState(false)

  const visibleItems = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return menuItems.filter((item) => {
      const matchesCategory = activeCategory === 'all' || item.categoryId === activeCategory
      const matchesQuery =
        normalized === '' ||
        Object.values(item.name).some((name) => name.toLowerCase().includes(normalized)) ||
        Object.values(item.description).some((desc) => desc.toLowerCase().includes(normalized))
      return matchesCategory && matchesQuery
    })
  }, [activeCategory, query])

  function handleCheckout() {
    checkout({ paymentMethod, cashier: user?.name ?? 'cashier01', currency })
    setPaymentOpen(false)
    navigate('/invoice')
  }

  return (
    <div className="flex flex-col gap-4 p-4 lg:h-full lg:min-h-0 lg:flex-row lg:p-6">
      <div className="flex min-w-0 flex-1 flex-col gap-4 lg:min-h-0">
        {/* Tables */}
        <section className="card p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-ink-900">{t('pos.tables')}</h2>
            <span className="text-xs text-ink-500">{t('pos.selectTable')}</span>
          </div>
          <TableSelector />
        </section>

        {/* Search + categories + menu */}
        <section className="card flex flex-col lg:min-h-0 lg:flex-1">
          <div className="border-b border-ink-100 p-4">
            <div className="relative">
              <Search size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                className="input ps-9"
                placeholder={t('pos.searchPlaceholder')}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label={t('common.search')}
              />
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className={`rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${
                  activeCategory === 'all'
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-ink-200 text-ink-600 hover:bg-ink-50'
                }`}
              >
                {t('common.all')}
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setActiveCategory(category.id)}
                  className={`rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${
                    activeCategory === category.id
                      ? 'border-brand-600 bg-brand-600 text-white'
                      : 'border-ink-200 text-ink-600 hover:bg-ink-50'
                  }`}
                >
                  <span className="me-1.5">{category.emoji}</span>
                  {localized(category.name, language)}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
            <MenuGrid items={visibleItems} onAdd={(item) => addItem(item)} onCustomize={setCustomizingItem} />
          </div>
        </section>
      </div>

      <div className="w-full shrink-0 lg:h-full lg:w-[380px]">
        <OrderCart
          paymentMethod={paymentMethod}
          onPaymentMethodChange={setPaymentMethod}
          onEditLine={setEditingLine}
          onPay={() => setPaymentOpen(true)}
          onPrint={() => {
            if (cart.length === 0) return
            handleCheckout()
          }}
        />
      </div>

      <ItemOptionsModal
        open={customizingItem !== null}
        item={customizingItem}
        onClose={() => setCustomizingItem(null)}
        onConfirm={(addOns: AddOn[], notes: string) => {
          if (customizingItem) addItem(customizingItem, { addOns, notes })
        }}
      />

      <ItemOptionsModal
        open={editingLine !== null}
        item={editingLine?.item ?? null}
        initialAddOns={editingLine?.addOns}
        initialNotes={editingLine?.notes}
        onClose={() => setEditingLine(null)}
        onConfirm={(addOns: AddOn[], notes: string) => {
          if (editingLine) updateLine(editingLine.lineId, { addOns, notes })
        }}
      />

      <PaymentModal
        open={paymentOpen}
        paymentMethod={paymentMethod}
        onPaymentMethodChange={setPaymentMethod}
        onClose={() => setPaymentOpen(false)}
        onConfirm={handleCheckout}
      />
    </div>
  )
}
