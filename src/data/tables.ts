export type TableStatus = 'available' | 'occupied' | 'reserved'

export interface RestaurantTable {
  id: string
  /** Short label shown on the table tile, e.g. "T-04". */
  label: string
  seats: number
  status: TableStatus
  area: 'main' | 'terrace' | 'family'
  /** Minutes the table has been occupied — demo data only. */
  openedMinutesAgo?: number
}

export const tables: RestaurantTable[] = [
  { id: 't1', label: 'T-01', seats: 2, status: 'available', area: 'main' },
  { id: 't2', label: 'T-02', seats: 4, status: 'occupied', area: 'main', openedMinutesAgo: 24 },
  { id: 't3', label: 'T-03', seats: 4, status: 'available', area: 'main' },
  { id: 't4', label: 'T-04', seats: 6, status: 'occupied', area: 'main', openedMinutesAgo: 12 },
  { id: 't5', label: 'T-05', seats: 2, status: 'reserved', area: 'terrace' },
  { id: 't6', label: 'T-06', seats: 4, status: 'available', area: 'terrace' },
  { id: 't7', label: 'T-07', seats: 8, status: 'occupied', area: 'family', openedMinutesAgo: 47 },
  { id: 't8', label: 'T-08', seats: 4, status: 'available', area: 'family' },
  { id: 't9', label: 'T-09', seats: 2, status: 'available', area: 'terrace' },
  { id: 't10', label: 'T-10', seats: 6, status: 'reserved', area: 'family' },
  { id: 't11', label: 'T-11', seats: 4, status: 'available', area: 'main' },
  { id: 't12', label: 'T-12', seats: 2, status: 'occupied', area: 'main', openedMinutesAgo: 8 },
]
