import type { LocalizedText } from './menu'

/** All monetary values are in USD (base unit) and formatted per active currency. */
export const salesToday = {
  total: 4128.5,
  changePercent: 12.4,
  transactions: 186,
  averageTicket: 22.2,
}

export const salesByHour = [
  { hour: '11:00', sales: 180 },
  { hour: '12:00', sales: 420 },
  { hour: '13:00', sales: 610 },
  { hour: '14:00', sales: 390 },
  { hour: '15:00', sales: 240 },
  { hour: '16:00', sales: 210 },
  { hour: '17:00', sales: 330 },
  { hour: '18:00', sales: 520 },
  { hour: '19:00', sales: 740 },
  { hour: '20:00', sales: 488 },
]

export const salesByCategory = [
  { categoryId: 'burgers', name: { en: 'Burgers', ar: 'برغر', ku: 'بەرگەر' } as LocalizedText, sales: 1420, color: '#f95c12' },
  { categoryId: 'pizza', name: { en: 'Pizza', ar: 'بيتزا', ku: 'پیتزا' } as LocalizedText, sales: 1180, color: '#f7a53b' },
  { categoryId: 'chicken', name: { en: 'Chicken', ar: 'دجاج', ku: 'مریشک' } as LocalizedText, sales: 890, color: '#2f9e6f' },
  { categoryId: 'drinks', name: { en: 'Drinks', ar: 'مشروبات', ku: 'ڤەخوارن' } as LocalizedText, sales: 388, color: '#3b82f6' },
  { categoryId: 'desserts', name: { en: 'Desserts', ar: 'حلويات', ku: 'شیرینی' } as LocalizedText, sales: 250.5, color: '#8b5cf6' },
]

export const currentOrders = {
  total: 14,
  dineIn: 9,
  takeaway: 5,
}

export const kitchenOrders = {
  preparing: 6,
  queued: 3,
  ready: 4,
  avgPrepMinutes: 11,
}

export const takeawayOrders = {
  total: 5,
  awaitingPickup: 3,
  outForDelivery: 2,
}

export interface PickupNotification {
  id: string
  orderNumber: string
  dish: LocalizedText
  target: LocalizedText
  minutesAgo: number
}

export const pickupNotifications: PickupNotification[] = [
  {
    id: 'n1',
    orderNumber: '#1043',
    dish: { en: 'Grilled Chicken Plate ×2', ar: 'صحن دجاج مشوي ×٢', ku: 'دەفا مریشکا برژاندی ×٢' },
    target: { en: 'Table T-04', ar: 'طاولة T-04', ku: 'مێزا T-04' },
    minutesAgo: 1,
  },
  {
    id: 'n2',
    orderNumber: '#1041',
    dish: { en: 'Pepperoni Pizza', ar: 'بيتزا بيبروني', ku: 'پیتزایا پێپەرۆنی' },
    target: { en: 'Takeaway — Dilan', ar: 'طلب خارجي — دلان', ku: 'داخوازا دەرڤە — دیلان' },
    minutesAgo: 3,
  },
  {
    id: 'n3',
    orderNumber: '#1039',
    dish: { en: 'Chicken Wings ×3', ar: 'أجنحة دجاج ×٣', ku: 'باسکێن مریشکێ ×٣' },
    target: { en: 'Table T-07', ar: 'طاولة T-07', ku: 'مێزا T-07' },
    minutesAgo: 5,
  },
  {
    id: 'n4',
    orderNumber: '#1038',
    dish: { en: 'Kunafa ×2', ar: 'كنافة ×٢', ku: 'کونەفە ×٢' },
    target: { en: 'Table T-02', ar: 'طاولة T-02', ku: 'مێزا T-02' },
    minutesAgo: 6,
  },
]
