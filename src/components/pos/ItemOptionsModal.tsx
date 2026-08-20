import { useEffect, useState } from 'react'
import { useApp } from '../../context/AppContext'
import { localized, type AddOn, type MenuItem } from '../../data/menu'
import { Modal } from '../ui/Modal'

interface ItemOptionsModalProps {
  item: MenuItem | null
  initialAddOns?: AddOn[]
  initialNotes?: string
  open: boolean
  onClose: () => void
  onConfirm: (addOns: AddOn[], notes: string) => void
}

/** Add-ons + kitchen notes picker, reused for new items and for editing a cart line. */
export function ItemOptionsModal({
  item,
  initialAddOns = [],
  initialNotes = '',
  open,
  onClose,
  onConfirm,
}: ItemOptionsModalProps) {
  const { t, money, language } = useApp()
  const [selected, setSelected] = useState<string[]>([])
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (open) {
      setSelected(initialAddOns.map((a) => a.id))
      setNotes(initialNotes)
    }
    // Options are only seeded when the modal opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, item?.id])

  if (!item) return null

  const chosen = item.addOns.filter((a) => selected.includes(a.id))
  const totalPrice = item.price + chosen.reduce((sum, a) => sum + a.price, 0)

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`${t('pos.editItem')} — ${localized(item.name, language)}`}
      footer={
        <>
          <button type="button" className="btn-secondary" onClick={onClose}>
            {t('common.cancel')}
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              onConfirm(chosen, notes)
              onClose()
            }}
          >
            {t('pos.add')} · {money(totalPrice)}
          </button>
        </>
      }
    >
      {item.addOns.length > 0 && (
        <>
          <p className="label">{t('common.addons')}</p>
          <ul className="mb-5 space-y-2">
            {item.addOns.map((addOn) => (
              <li key={addOn.id}>
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-ink-200 px-3 py-2.5 hover:bg-ink-50">
                  <span className="flex items-center gap-3 text-sm text-ink-800">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-brand-600"
                      checked={selected.includes(addOn.id)}
                      onChange={(e) =>
                        setSelected((prev) =>
                          e.target.checked ? [...prev, addOn.id] : prev.filter((id) => id !== addOn.id),
                        )
                      }
                    />
                    {localized(addOn.name, language)}
                  </span>
                  <span className="text-sm font-medium text-ink-600">
                    {addOn.price > 0 ? `+ ${money(addOn.price)}` : money(0)}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </>
      )}

      <label className="label" htmlFor="item-notes">
        {t('pos.itemNotes')}
      </label>
      <textarea
        id="item-notes"
        rows={3}
        className="input resize-none"
        placeholder={t('pos.itemNotesPlaceholder')}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
      />
    </Modal>
  )
}
