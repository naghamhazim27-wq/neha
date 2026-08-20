import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { AddOn, MenuItem } from '../data/menu'
import type { RestaurantTable } from '../data/tables'
import type { CurrencyCode } from '../lib/currency'
import { lineTotal } from '../lib/cart'

export type PaymentMethodId = 'cash' | 'credit' | 'mastercard' | 'fib' | 'direct'
export type OrderType = 'dine-in' | 'takeaway'

export interface CartLine {
  /** Unique per cart line: same dish with different add-ons/notes is a new line. */
  lineId: string
  item: MenuItem
  quantity: number
  addOns: AddOn[]
  notes: string
}

export interface Invoice {
  number: string
  createdAt: string
  cashier: string
  table: RestaurantTable | null
  orderType: OrderType
  lines: CartLine[]
  subtotal: number
  discountPercent: number
  discountAmount: number
  total: number
  paymentMethod: PaymentMethodId
  currency: CurrencyCode
}

interface OrderContextValue {
  cart: CartLine[]
  selectedTable: RestaurantTable | null
  orderType: OrderType
  discountPercent: number
  subtotal: number
  discountAmount: number
  total: number
  itemCount: number
  lastInvoice: Invoice | null
  selectTable: (table: RestaurantTable | null) => void
  setOrderType: (type: OrderType) => void
  setDiscountPercent: (percent: number) => void
  addItem: (item: MenuItem, options?: { addOns?: AddOn[]; notes?: string; quantity?: number }) => void
  changeQuantity: (lineId: string, delta: number) => void
  updateLine: (lineId: string, patch: { addOns?: AddOn[]; notes?: string }) => void
  removeLine: (lineId: string) => void
  clearCart: () => void
  /** Freezes the cart into an invoice (prototype: no payment is processed). */
  checkout: (input: { paymentMethod: PaymentMethodId; cashier: string; currency: CurrencyCode }) => Invoice
}

const OrderContext = createContext<OrderContextValue | null>(null)

function sameOptions(line: CartLine, addOns: AddOn[], notes: string) {
  const a = line.addOns.map((x) => x.id).sort().join(',')
  const b = addOns.map((x) => x.id).sort().join(',')
  return a === b && line.notes.trim() === notes.trim()
}

let invoiceCounter = 1047

export function OrderProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([])
  const [selectedTable, setSelectedTable] = useState<RestaurantTable | null>(null)
  const [orderType, setOrderTypeState] = useState<OrderType>('dine-in')
  const [discountPercent, setDiscountPercent] = useState(0)
  const [lastInvoice, setLastInvoice] = useState<Invoice | null>(null)

  const setOrderType = useCallback((type: OrderType) => {
    setOrderTypeState(type)
    if (type === 'takeaway') setSelectedTable(null)
  }, [])

  const selectTable = useCallback((table: RestaurantTable | null) => {
    setSelectedTable(table)
    if (table) setOrderTypeState('dine-in')
  }, [])

  const addItem = useCallback<OrderContextValue['addItem']>((item, options) => {
    const addOns = options?.addOns ?? []
    const notes = options?.notes ?? ''
    const quantity = options?.quantity ?? 1

    setCart((prev) => {
      const existing = prev.find((line) => line.item.id === item.id && sameOptions(line, addOns, notes))
      if (existing) {
        return prev.map((line) =>
          line.lineId === existing.lineId ? { ...line, quantity: line.quantity + quantity } : line,
        )
      }
      return [...prev, { lineId: `${item.id}-${Date.now()}-${prev.length}`, item, quantity, addOns, notes }]
    })
  }, [])

  const changeQuantity = useCallback<OrderContextValue['changeQuantity']>((lineId, delta) => {
    setCart((prev) =>
      prev
        .map((line) => (line.lineId === lineId ? { ...line, quantity: line.quantity + delta } : line))
        .filter((line) => line.quantity > 0),
    )
  }, [])

  const updateLine = useCallback<OrderContextValue['updateLine']>((lineId, patch) => {
    setCart((prev) => prev.map((line) => (line.lineId === lineId ? { ...line, ...patch } : line)))
  }, [])

  const removeLine = useCallback((lineId: string) => {
    setCart((prev) => prev.filter((line) => line.lineId !== lineId))
  }, [])

  const clearCart = useCallback(() => {
    setCart([])
    setDiscountPercent(0)
  }, [])

  const subtotal = useMemo(() => cart.reduce((sum, line) => sum + lineTotal(line), 0), [cart])
  const discountAmount = useMemo(() => (subtotal * discountPercent) / 100, [subtotal, discountPercent])
  const total = subtotal - discountAmount
  const itemCount = useMemo(() => cart.reduce((sum, line) => sum + line.quantity, 0), [cart])

  const checkout = useCallback<OrderContextValue['checkout']>(
    ({ paymentMethod, cashier, currency }) => {
      invoiceCounter += 1
      const invoice: Invoice = {
        number: `INV-${invoiceCounter}`,
        createdAt: new Date().toISOString(),
        cashier,
        table: selectedTable,
        orderType,
        lines: cart,
        subtotal,
        discountPercent,
        discountAmount,
        total,
        paymentMethod,
        currency,
      }
      setLastInvoice(invoice)
      setCart([])
      setDiscountPercent(0)
      return invoice
    },
    [cart, discountAmount, discountPercent, orderType, selectedTable, subtotal, total],
  )

  const value = useMemo<OrderContextValue>(
    () => ({
      cart,
      selectedTable,
      orderType,
      discountPercent,
      subtotal,
      discountAmount,
      total,
      itemCount,
      lastInvoice,
      selectTable,
      setOrderType,
      setDiscountPercent,
      addItem,
      changeQuantity,
      updateLine,
      removeLine,
      clearCart,
      checkout,
    }),
    [
      cart,
      selectedTable,
      orderType,
      discountPercent,
      subtotal,
      discountAmount,
      total,
      itemCount,
      lastInvoice,
      selectTable,
      setOrderType,
      addItem,
      changeQuantity,
      updateLine,
      removeLine,
      clearCart,
      checkout,
    ],
  )

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useOrder() {
  const ctx = useContext(OrderContext)
  if (!ctx) throw new Error('useOrder must be used within an OrderProvider')
  return ctx
}
