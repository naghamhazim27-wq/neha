import { Banknote, CreditCard, Smartphone, Wallet, Landmark, type LucideIcon } from 'lucide-react'
import type { TranslationKey } from '../i18n'
import type { PaymentMethodId } from '../context/OrderContext'

export interface PaymentMethod {
  id: PaymentMethodId
  labelKey: TranslationKey
  icon: LucideIcon
}

/** Payment tenders shown in the cashier UI. Prototype: nothing is processed. */
export const paymentMethods: PaymentMethod[] = [
  { id: 'cash', labelKey: 'pos.cash', icon: Banknote },
  { id: 'credit', labelKey: 'pos.creditCard', icon: CreditCard },
  { id: 'mastercard', labelKey: 'pos.masterCard', icon: Wallet },
  { id: 'fib', labelKey: 'pos.fib', icon: Smartphone },
  { id: 'direct', labelKey: 'pos.directPayment', icon: Landmark },
]
