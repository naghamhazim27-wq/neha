# Saffron POS — Restaurant POS UI/UX Prototype

Interactive **frontend prototype only**: no backend, no database, no real authentication,
no payment processing, no APIs, no inventory calculations. Everything runs on sample data
in the browser so it can be demonstrated and reshaped quickly.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
npm run lint
```

## Demo flow

Login (any credentials) → Dashboard → POS/Cashier → select table → pick a category →
add items → change quantity → add notes/add-ons → review order → payment → invoice.

## Structure

| Path | Purpose |
| --- | --- |
| `src/pages/` | One file per screen (Login, Dashboard, POS, Invoice, Settings, placeholders) |
| `src/components/layout/` | App shell: sidebar, top bar. `navigation.ts` is the single source of truth for menu entries |
| `src/components/ui/` | Reusable primitives: `Card`, `StatCard`, `Badge`, `Modal`, `FoodImage`, language/currency switchers |
| `src/components/pos/` | Cashier building blocks: table selector, menu grid, cart, item options, payment |
| `src/context/AppContext.tsx` | Language, direction, currency, demo "session" |
| `src/context/OrderContext.tsx` | Cart, totals, checkout → invoice |
| `src/data/` | Sample menu, tables, dashboard metrics, placeholder screen copy |
| `src/i18n/` | `en.ts` (key source of truth), `ar.ts`, `ku.ts` (Badini) |

## How to change things

- **Add a screen**: create it in `src/pages/`, add a `<Route>` in `src/App.tsx`, add an entry in
  `src/components/layout/navigation.ts`.
- **Remove a screen**: delete its nav entry — the route can stay or go.
- **Change menu/tables/dashboard numbers**: edit the files in `src/data/`.
- **Add a language**: add a dictionary in `src/i18n/` and an entry in `src/i18n/index.ts`
  (`dir: 'rtl'` gives full right-to-left layout; all layout uses logical CSS properties).
- **Real food photos**: set `imageUrl` on a menu item — `FoodImage` uses the emoji placeholder
  only when no URL is provided.
- **Currency**: `src/lib/currency.ts`. Prices are stored in USD and shown in IQD or USD with a
  fixed display rate; there is no live conversion in the prototype.

## Deliberate prototype decisions

- Login accepts any input and stores an in-memory user; no tokens, no storage of credentials.
- Payment methods (Cash, Credit Card, MasterCard, FIB, Direct Payment) only select a label that
  is printed on the invoice.
- Kitchen, Tables, Orders, Takeaway, Inventory, Employees and Reports render clearly marked
  prototype screens listing planned content, so the navigation of the full system is visible
  without implying finished functionality.
- Kurdish Badini wording should be reviewed by a native speaker before the demo.
