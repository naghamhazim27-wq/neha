import {
  BarChart3,
  Boxes,
  ChefHat,
  ClipboardList,
  LayoutDashboard,
  ShoppingBag,
  Settings,
  Table2,
  Users,
  Calculator,
  type LucideIcon,
} from 'lucide-react'
import type { TranslationKey } from '../../i18n'

export interface NavItem {
  to: string
  labelKey: TranslationKey
  icon: LucideIcon
  /** Placeholder screens are marked so the demo audience knows what is designed. */
  prototype?: boolean
}

export interface NavGroup {
  titleKey: TranslationKey
  items: NavItem[]
}

/**
 * Single source of truth for the sidebar. Add, remove or reorder entries here —
 * routes are registered in `src/App.tsx`.
 */
export const navGroups: NavGroup[] = [
  {
    titleKey: 'nav.operations',
    items: [
      { to: '/dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard },
      { to: '/pos', labelKey: 'nav.pos', icon: Calculator },
      { to: '/tables', labelKey: 'nav.tables', icon: Table2, prototype: true },
      { to: '/orders', labelKey: 'nav.orders', icon: ClipboardList, prototype: true },
      { to: '/kitchen', labelKey: 'nav.kitchen', icon: ChefHat, prototype: true },
      { to: '/takeaway', labelKey: 'nav.takeaway', icon: ShoppingBag, prototype: true },
    ],
  },
  {
    titleKey: 'nav.management',
    items: [
      { to: '/inventory', labelKey: 'nav.inventory', icon: Boxes, prototype: true },
      { to: '/employees', labelKey: 'nav.employees', icon: Users, prototype: true },
      { to: '/reports', labelKey: 'nav.reports', icon: BarChart3, prototype: true },
      { to: '/settings', labelKey: 'nav.settings', icon: Settings },
    ],
  },
]
