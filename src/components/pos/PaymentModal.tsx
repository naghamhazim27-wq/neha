import { CheckCircle2 } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useOrder, type PaymentMethodId } from '../../context/OrderContext'
import { lineTotal } from '../../lib/cart'
import { localized } from '../../data/menu'
import { paymentMethods } from '../../lib/payments'
import { Modal } from '../ui/Modal'

interface PaymentModalProps {
  open: boolean
  paymentMethod: PaymentMethodId
  onPaymentMethodChange: (id: PaymentMethodId) => void
  onClose: () => void
  onConfirm: () => void
}

/** Review-order + tender step shown before the invoice screen. */
export function PaymentModal({ open, paymentMethod, onPaymentMethodChange, onClose, onConfirm }: PaymentModalProps) {
  const { t, money, language, currency } = useApp()
  const { cart, selectedTable, subtotal, discountPercent, discountAmount, total, orderType } = useOrder()

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('pos.reviewOrder')}
      widthClassName="max-w-xl"
      footer={
        <>
          <button type="button" className="btn-secondary" onClick={onClose}>
            {t('common.cancel')}
          </button>
          <button type="button" className="btn-primary" onClick={onConfirm} disabled={cart.length === 0}>
            <CheckCircle2 size={16} />
            {t('pos.confirmPayment')} · {money(total)}
          </button>
        </>
      }
    >
      <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-1 rounded-lg bg-ink-50 px-3 py-2.5 text-xs text-ink-600">
        <span>
          {t('pos.orderType')}: <strong className="text-ink-900">{t(orderType === 'dine-in' ? 'pos.dineIn' : 'pos.takeaway')}</strong>
        </span>
        <span>
          {t('dashboard.table')}:{' '}
          <strong className="text-ink-900">{selectedTable ? selectedTable.label : '—'}</strong>
        </span>
        <span>
          {t('common.currency')}: <strong className="text-ink-900">{currency}</strong>
        </span>
      </div>

      <p className="label">{t('pos.orderSummary')}</p>
      <ul className="mb-4 divide-y divide-ink-100 rounded-lg border border-ink-200">
        {cart.map((line) => (
          <li key={line.lineId} className="flex items-start justify-between gap-3 px-3 py-2.5 text-sm">
            <span className="min-w-0">
              <span className="font-medium text-ink-900">
                {line.quantity}× {localized(line.item.name, language)}
              </span>
              {line.addOns.length > 0 && (
                <span className="block text-xs text-ink-500">
                  {line.addOns.map((a) => localized(a.name, language)).join(', ')}
                </span>
              )}
              {line.notes.trim() && <span className="block text-xs italic text-amber-700">{line.notes}</span>}
            </span>
            <span className="whitespace-nowrap font-semibold">{money(lineTotal(line))}</span>
          </li>
        ))}
      </ul>

      <p className="label">{t('pos.paymentMethod')}</p>
      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {paymentMethods.map(({ id, labelKey, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => onPaymentMethodChange(id)}
            aria-pressed={paymentMethod === id}
            className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold ${
              paymentMethod === id ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-ink-200 text-ink-600'
            }`}
          >
            <Icon size={16} />
            {t(labelKey)}
          </button>
        ))}
      </div>

      <dl className="space-y-1.5 rounded-lg bg-ink-50 px-3 py-3 text-sm">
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
        <div className="flex justify-between border-t border-ink-200 pt-2 text-base font-bold text-ink-900">
          <dt>{t('common.total')}</dt>
          <dd>{money(total)}</dd>
        </div>
      </dl>

      <p className="mt-3 text-center text-xs text-ink-400">{t('pos.paymentPrototypeNote')}</p>
    </Modal>
  )
}
