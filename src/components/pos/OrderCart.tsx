import { Minus, Plus, Printer, Receipt, ShoppingCart, SlidersHorizontal, Trash2 } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useOrder, type CartLine, type PaymentMethodId } from '../../context/OrderContext'
import { lineTotal } from '../../lib/cart'
import { localized } from '../../data/menu'
import { paymentMethods } from '../../lib/payments'
import { CurrencySwitcher } from '../ui/CurrencySwitcher'

const discountOptions = [0, 5, 10, 15]

interface OrderCartProps {
  paymentMethod: PaymentMethodId
  onPaymentMethodChange: (id: PaymentMethodId) => void
  onEditLine: (line: CartLine) => void
  onPay: () => void
  onPrint: () => void
}

/** Right-hand cashier panel: order lines, totals, tender selection and actions. */
export function OrderCart({ paymentMethod, onPaymentMethodChange, onEditLine, onPay, onPrint }: OrderCartProps) {
  const { t, money, language } = useApp()
  const {
    cart,
    itemCount,
    selectedTable,
    orderType,
    setOrderType,
    discountPercent,
    setDiscountPercent,
    subtotal,
    discountAmount,
    total,
    changeQuantity,
    removeLine,
    clearCart,
  } = useOrder()

  return (
    <aside className="card flex h-full min-h-0 flex-col">
      <header className="flex items-center justify-between gap-2 border-b border-ink-100 px-4 py-3">
        <div className="flex items-center gap-2">
          <ShoppingCart size={18} className="text-brand-600" />
          <h2 className="text-sm font-semibold text-ink-900">{t('pos.cart')}</h2>
          <span className="rounded-full bg-ink-100 px-2 py-0.5 text-xs font-semibold text-ink-600">{itemCount}</span>
        </div>
        <button type="button" className="btn-ghost px-2 py-1 text-xs" onClick={clearCart} disabled={cart.length === 0}>
          <Trash2 size={14} />
          {t('pos.clearCart')}
        </button>
      </header>

      <div className="border-b border-ink-100 px-4 py-3">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="text-ink-500">{t('pos.orderType')}</span>
          <div className="flex rounded-lg border border-ink-200 p-0.5">
            {(['dine-in', 'takeaway'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setOrderType(type)}
                className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                  orderType === type ? 'bg-brand-600 text-white' : 'text-ink-600'
                }`}
              >
                {t(type === 'dine-in' ? 'pos.dineIn' : 'pos.takeaway')}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-2 text-xs text-ink-500">
          {selectedTable ? (
            <span className="font-semibold text-ink-900">
              {t('dashboard.table')} {selectedTable.label} · {selectedTable.seats} {t('pos.seats')}
            </span>
          ) : (
            t('pos.noTableSelected')
          )}
        </p>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
        {cart.length === 0 ? (
          <p className="py-12 text-center text-sm text-ink-500">{t('pos.emptyCart')}</p>
        ) : (
          <ul className="space-y-2.5">
            {cart.map((line) => (
              <li key={line.lineId} className="rounded-lg border border-ink-200 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink-900">
                      {line.item.emoji} {localized(line.item.name, language)}
                    </p>
                    {line.addOns.length > 0 && (
                      <p className="mt-0.5 text-xs text-ink-500">
                        {t('common.addons')}: {line.addOns.map((a) => localized(a.name, language)).join(', ')}
                      </p>
                    )}
                    {line.notes.trim() && (
                      <p className="mt-0.5 text-xs italic text-amber-700">
                        {t('common.notes')}: {line.notes}
                      </p>
                    )}
                  </div>
                  <span className="whitespace-nowrap text-sm font-bold text-ink-900">{money(lineTotal(line))}</span>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={`decrease ${line.item.id}`}
                      className="grid h-7 w-7 place-items-center rounded-md border border-ink-200 text-ink-700 hover:bg-ink-50"
                      onClick={() => changeQuantity(line.lineId, -1)}
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-7 text-center text-sm font-semibold">{line.quantity}</span>
                    <button
                      type="button"
                      aria-label={`increase ${line.item.id}`}
                      className="grid h-7 w-7 place-items-center rounded-md border border-ink-200 text-ink-700 hover:bg-ink-50"
                      onClick={() => changeQuantity(line.lineId, 1)}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      className="btn-ghost px-2 py-1 text-xs"
                      onClick={() => onEditLine(line)}
                      title={t('pos.editItem')}
                    >
                      <SlidersHorizontal size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn-ghost px-2 py-1 text-xs text-rose-600 hover:bg-rose-50"
                      onClick={() => removeLine(line.lineId)}
                      title={t('common.remove')}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="border-t border-ink-100 px-4 py-3">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-xs text-ink-500">{t('common.discount')}</span>
          <div className="flex gap-1">
            {discountOptions.map((percent) => (
              <button
                key={percent}
                type="button"
                onClick={() => setDiscountPercent(percent)}
                className={`rounded-md border px-2 py-1 text-xs font-semibold ${
                  discountPercent === percent
                    ? 'border-brand-600 bg-brand-50 text-brand-700'
                    : 'border-ink-200 text-ink-600 hover:bg-ink-50'
                }`}
              >
                {percent}%
              </button>
            ))}
          </div>
        </div>

        <dl className="space-y-1.5 text-sm">
          <div className="flex justify-between text-ink-600">
            <dt>{t('common.subtotal')}</dt>
            <dd>{money(subtotal)}</dd>
          </div>
          <div className="flex justify-between text-ink-600">
            <dt>
              {t('common.discount')} ({discountPercent}%)
            </dt>
            <dd>− {money(discountAmount)}</dd>
          </div>
          <div className="flex justify-between border-t border-ink-100 pt-2 text-base font-bold text-ink-900">
            <dt>{t('common.total')}</dt>
            <dd>{money(total)}</dd>
          </div>
        </dl>

        <div className="mt-3">
          <p className="label">{t('pos.paymentMethod')}</p>
          <div className="grid grid-cols-3 gap-1.5">
            {paymentMethods.map(({ id, labelKey, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => onPaymentMethodChange(id)}
                aria-pressed={paymentMethod === id}
                className={`flex flex-col items-center gap-1 rounded-lg border px-1 py-2 text-[11px] font-semibold transition-colors ${
                  paymentMethod === id
                    ? 'border-brand-600 bg-brand-50 text-brand-700'
                    : 'border-ink-200 text-ink-600 hover:bg-ink-50'
                }`}
              >
                <Icon size={16} />
                <span className="text-center leading-tight">{t(labelKey)}</span>
              </button>
            ))}
            <div className="col-span-1 flex items-end">
              <CurrencySwitcher compact />
            </div>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" className="btn-secondary" onClick={onPrint} disabled={cart.length === 0}>
            <Printer size={16} />
            {t('pos.printInvoice')}
          </button>
          <button type="button" className="btn-primary" onClick={onPay} disabled={cart.length === 0}>
            <Receipt size={16} />
            {t('pos.pay')}
          </button>
        </div>
        <p className="mt-2 text-center text-[11px] text-ink-400">{t('pos.paymentPrototypeNote')}</p>
      </div>
    </aside>
  )
}
