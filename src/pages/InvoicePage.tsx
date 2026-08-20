import { Navigate, useNavigate } from 'react-router-dom'
import { CheckCircle2, Printer, RotateCcw, UtensilsCrossed } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useOrder } from '../context/OrderContext'
import { lineTotal, lineUnitPrice } from '../lib/cart'
import { localized } from '../data/menu'
import { paymentMethods } from '../lib/payments'
import { formatMoney } from '../lib/currency'

export function InvoicePage() {
  const { t, language, languageDef } = useApp()
  const { lastInvoice } = useOrder()
  const navigate = useNavigate()

  if (!lastInvoice) return <Navigate to="/pos" replace />

  // The invoice is frozen in the currency used at checkout time.
  const money = (usd: number) => formatMoney(usd, lastInvoice.currency, languageDef.locale)
  const method = paymentMethods.find((m) => m.id === lastInvoice.paymentMethod)
  const createdAt = new Intl.DateTimeFormat(languageDef.locale, { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(lastInvoice.createdAt),
  )

  return (
    <div className="mx-auto max-w-3xl p-4 lg:p-6">
      <div className="mb-4 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-800 print:hidden">
        <CheckCircle2 size={20} />
        <p className="text-sm font-semibold">{t('pos.paymentPrototypeNote')}</p>
      </div>

      <article className="card p-6 print:border-0 print:shadow-none">
        <header className="flex items-start justify-between gap-4 border-b border-dashed border-ink-200 pb-5">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-600 text-white">
              <UtensilsCrossed size={20} />
            </span>
            <div>
              <p className="text-base font-bold text-ink-900">{t('app.name')}</p>
              <p className="text-xs text-ink-500">{t('app.tagline')}</p>
            </div>
          </div>
          <div className="text-end">
            <p className="text-lg font-bold text-ink-900">{t('invoice.title')}</p>
            <p className="text-xs text-ink-500">
              {t('invoice.number')}: {lastInvoice.number}
            </p>
            <span className="mt-1 inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
              {t('invoice.paid')}
            </span>
          </div>
        </header>

        <dl className="grid grid-cols-2 gap-x-6 gap-y-2 py-5 text-sm sm:grid-cols-4">
          {[
            { label: t('invoice.date'), value: createdAt },
            { label: t('invoice.cashier'), value: lastInvoice.cashier },
            { label: t('invoice.table'), value: lastInvoice.table?.label ?? '—' },
            {
              label: t('pos.orderType'),
              value: t(lastInvoice.orderType === 'dine-in' ? 'pos.dineIn' : 'pos.takeaway'),
            },
          ].map((row) => (
            <div key={row.label}>
              <dt className="text-xs text-ink-500">{row.label}</dt>
              <dd className="font-semibold text-ink-900">{row.value}</dd>
            </div>
          ))}
        </dl>

        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-y border-ink-200 text-xs uppercase tracking-wide text-ink-500">
              <th className="py-2 text-start font-semibold">{t('invoice.item')}</th>
              <th className="py-2 text-center font-semibold">{t('invoice.qty')}</th>
              <th className="py-2 text-end font-semibold">{t('invoice.price')}</th>
              <th className="py-2 text-end font-semibold">{t('invoice.amount')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {lastInvoice.lines.map((line) => (
              <tr key={line.lineId}>
                <td className="py-2.5">
                  <p className="font-medium text-ink-900">{localized(line.item.name, language)}</p>
                  {line.addOns.length > 0 && (
                    <p className="text-xs text-ink-500">
                      {line.addOns.map((a) => localized(a.name, language)).join(', ')}
                    </p>
                  )}
                  {line.notes.trim() && <p className="text-xs italic text-ink-500">{line.notes}</p>}
                </td>
                <td className="py-2.5 text-center">{line.quantity}</td>
                <td className="py-2.5 text-end">{money(lineUnitPrice(line))}</td>
                <td className="py-2.5 text-end font-semibold">{money(lineTotal(line))}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="ms-auto mt-5 w-full space-y-1.5 text-sm sm:w-64">
          <div className="flex justify-between text-ink-600">
            <dt>{t('common.subtotal')}</dt>
            <dd>{money(lastInvoice.subtotal)}</dd>
          </div>
          <div className="flex justify-between text-ink-600">
            <dt>
              {t('common.discount')} ({lastInvoice.discountPercent}%)
            </dt>
            <dd>− {money(lastInvoice.discountAmount)}</dd>
          </div>
          <div className="flex justify-between border-t border-ink-200 pt-2 text-base font-bold text-ink-900">
            <dt>{t('common.total')}</dt>
            <dd>{money(lastInvoice.total)}</dd>
          </div>
          <div className="flex justify-between text-ink-600">
            <dt>{t('invoice.paidWith')}</dt>
            <dd className="font-semibold text-ink-900">{method ? t(method.labelKey) : '—'}</dd>
          </div>
        </dl>

        <p className="mt-6 border-t border-dashed border-ink-200 pt-5 text-center text-sm text-ink-500">
          {t('invoice.thankYou')}
        </p>
      </article>

      <div className="mt-4 flex flex-wrap justify-end gap-2 print:hidden">
        <button type="button" className="btn-secondary" onClick={() => navigate('/pos')}>
          <RotateCcw size={16} />
          {t('invoice.newOrder')}
        </button>
        <button type="button" className="btn-primary" onClick={() => window.print()}>
          <Printer size={16} />
          {t('invoice.print')}
        </button>
      </div>
    </div>
  )
}
