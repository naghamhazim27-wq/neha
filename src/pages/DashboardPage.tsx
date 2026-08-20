import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bell,
  ChefHat,
  ClipboardList,
  DollarSign,
  ShoppingBag,
  Table2,
  Timer,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { StatCard } from '../components/ui/StatCard'
import { useApp } from '../context/AppContext'
import { localized, type LocalizedText } from '../data/menu'
import {
  currentOrders,
  kitchenOrders,
  pickupNotifications,
  salesByCategory,
  salesByHour,
  salesToday,
  takeawayOrders,
} from '../data/dashboard'
import { tables } from '../data/tables'

export function DashboardPage() {
  const { t, money, language, currency } = useApp()
  const navigate = useNavigate()
  const [pickups, setPickups] = useState(pickupNotifications)

  const occupied = tables.filter((table) => table.status === 'occupied').length
  const available = tables.filter((table) => table.status === 'available').length
  const reserved = tables.filter((table) => table.status === 'reserved').length

  return (
    <div className="space-y-5 p-4 lg:p-6">
      {/* Top KPI row — one card per required dashboard section. */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label={t('dashboard.totalSales')}
          value={money(salesToday.total)}
          icon={<DollarSign size={20} />}
          hint={`${salesToday.transactions} ${t('dashboard.orders')} · ${money(salesToday.averageTicket)}`}
          changePercent={salesToday.changePercent}
          changeLabel={t('dashboard.vsYesterday')}
        />
        <StatCard
          label={t('dashboard.currentOrders')}
          value={currentOrders.total}
          icon={<ClipboardList size={20} />}
          hint={t('dashboard.openOrders')}
          footer={
            <div className="flex justify-between">
              <span>
                {t('dashboard.dineIn')}: <strong className="text-ink-900">{currentOrders.dineIn}</strong>
              </span>
              <span>
                {t('dashboard.takeaway')}: <strong className="text-ink-900">{currentOrders.takeaway}</strong>
              </span>
            </div>
          }
        />
        <StatCard
          label={t('dashboard.tables')}
          value={`${occupied}/${tables.length}`}
          icon={<Table2 size={20} />}
          hint={t('dashboard.occupied')}
          footer={
            <div className="flex flex-wrap gap-2">
              <Badge tone="danger">
                {t('dashboard.occupied')} {occupied}
              </Badge>
              <Badge tone="success">
                {t('dashboard.available')} {available}
              </Badge>
              <Badge tone="warning">
                {t('dashboard.reserved')} {reserved}
              </Badge>
            </div>
          }
        />
        <StatCard
          label={t('dashboard.kitchenOrders')}
          value={kitchenOrders.preparing + kitchenOrders.queued}
          icon={<ChefHat size={20} />}
          hint={`${t('dashboard.preparing')} ${kitchenOrders.preparing} · ${t('dashboard.queued')} ${kitchenOrders.queued}`}
          footer={
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5">
                <Timer size={14} /> {t('dashboard.avgPrepTime')}: {kitchenOrders.avgPrepMinutes} {t('dashboard.min')}
              </span>
              <Badge tone="success">
                {t('dashboard.ready')} {kitchenOrders.ready}
              </Badge>
            </div>
          }
        />
        <StatCard
          label={t('dashboard.takeaway')}
          value={takeawayOrders.total}
          icon={<ShoppingBag size={20} />}
          hint={`${t('dashboard.pendingPickup')}: ${takeawayOrders.awaitingPickup}`}
          footer={
            <span>
              {t('dashboard.outForDelivery')}: <strong className="text-ink-900">{takeawayOrders.outForDelivery}</strong>
            </span>
          }
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        {/* Sales Summary */}
        <Card
          title={t('dashboard.salesSummary')}
          subtitle={`${t('dashboard.salesByHour')} · ${currency}`}
          icon={<DollarSign size={18} />}
          className="xl:col-span-2"
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesByHour} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <XAxis dataKey="hour" tickLine={false} axisLine={false} fontSize={12} stroke="#697791" />
                <YAxis tickLine={false} axisLine={false} fontSize={12} stroke="#697791" width={56} />
                <Tooltip
                  cursor={{ fill: '#f6f7f9' }}
                  formatter={(value) => [money(Number(value)), t('dashboard.totalSales')]}
                  contentStyle={{ borderRadius: 8, border: '1px solid #d5d9e2', fontSize: 12 }}
                />
                <Bar dataKey="sales" fill="#f95c12" radius={[6, 6, 0, 0]} maxBarSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 grid gap-4 border-t border-ink-100 pt-4 sm:grid-cols-2">
            <div className="h-52">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-400">
                {t('dashboard.salesByCategory')}
              </p>
              <ResponsiveContainer width="100%" height="90%">
                <PieChart>
                  <Pie data={salesByCategory} dataKey="sales" innerRadius={42} outerRadius={68} paddingAngle={2}>
                    {salesByCategory.map((entry) => (
                      <Cell key={entry.categoryId} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, _name, item) => [
                      money(Number(value)),
                      localized((item.payload as { name: LocalizedText }).name, language),
                    ]}
                    contentStyle={{ borderRadius: 8, border: '1px solid #d5d9e2', fontSize: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="space-y-2.5 self-center">
              {salesByCategory.map((entry) => (
                <li key={entry.categoryId} className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 text-ink-600">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: entry.color }} />
                    {localized(entry.name, language)}
                  </span>
                  <span className="font-semibold text-ink-900">{money(entry.sales)}</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        {/* Notifications: Dish Pickup */}
        <Card
          title={t('dashboard.pickupNotifications')}
          subtitle={t('dashboard.readyForPickup')}
          icon={<Bell size={18} />}
          action={<Badge tone="brand">{pickups.length}</Badge>}
          bodyClassName="p-4"
        >
          {pickups.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-500">{t('dashboard.noNotifications')}</p>
          ) : (
            <ul className="space-y-3">
              {pickups.map((n) => (
                <li key={n.id} className="rounded-lg border border-ink-200 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink-900">{localized(n.dish, language)}</p>
                      <p className="text-xs text-ink-500">
                        {n.orderNumber} · {localized(n.target, language)}
                      </p>
                    </div>
                    <Badge tone="success">{t('dashboard.ready')}</Badge>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-xs text-ink-400">
                      {n.minutesAgo} {t('dashboard.min')}
                    </span>
                    <button
                      type="button"
                      className="btn-secondary px-3 py-1.5 text-xs"
                      onClick={() => setPickups((prev) => prev.filter((p) => p.id !== n.id))}
                    >
                      {t('dashboard.markPickedUp')}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <button type="button" className="btn-primary mt-4 w-full" onClick={() => navigate('/pos')}>
            {t('nav.pos')}
          </button>
        </Card>
      </div>
    </div>
  )
}
