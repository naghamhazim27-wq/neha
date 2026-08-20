# Test Plan — Restaurant POS Prototype (PR #1)

App: http://localhost:5173 (vite dev). Code refs: src/pages/POSPage.tsx, src/components/pos/OrderCart.tsx:9 (discounts 0/5/10/15), :216-223 (Print/Pay disabled when cart empty), src/components/pos/PaymentModal.tsx, src/pages/InvoicePage.tsx, src/lib/currency.ts (IQD rate 1300, 0 decimals; USD 2 decimals), src/context/OrderContext.tsx (subtotal/discount/total math).

## T1 — Dashboard renders required sections + pickup mark works
- Dashboard shows 5 KPI cards: Total Sales, Current Orders, Tables (occupied/total), Kitchen Orders, Takeaway; Sales Summary bar + pie charts render (non-empty SVG).
- Click "Picked up" on first Dish Pickup notification → that row's state changes (row removed or marked picked up); count decreases by exactly 1.

## T2 — POS golden path arithmetic (primary)
Currency IQD default; language EN.
1. Select table T-…(first available) → cart header shows "Table X · N seats" instead of "No table selected".
2. Filter category Burgers → only burger items visible; search "juice"/"Mojito" → grid narrows to matching item(s); clear search.
3. Add "Classic Beef Burger" ($7.50) → line total 9,750 IQD (7.5×1300).
4. Increase qty to 3 → line 29,250 IQD; decrease to 2 → 19,500 IQD.
5. Add second item and remove it via trash → disappears, subtotal returns to burger-only value.
6. Customize an item: add "Extra cheese" ($0.75) + "Extra patty" ($2) + long kitchen note (>150 chars) → new separate line, unit price = base+2.75, note shown without breaking layout.
7. Discounts: 0 → 5 → 10 → 15%: discount amount = subtotal×pct and total = subtotal − discount, exact to displayed rounding. Record subtotal/discount/total at each step.
- PASS iff every displayed number matches hand-computed value.

## T3 — Currency consistency IQD ↔ USD
- With same cart, switch USD: each line total = unit$ × qty, subtotal = Σ lines, total = subtotal − discount; switching back to IQD gives value = USD × 1300 (± rounding to integer IQD). Note any rounding inconsistency (subtotal ≠ Σ displayed lines).

## T4 — Payment + Invoice
- Select each payment method in cart panel (Cash, Credit Card, MasterCard, FIB, Direct) → the clicked tile becomes highlighted/aria-pressed=true, others not.
- Open Pay → review modal lists exact cart lines w/ add-ons + notes, table, order type, currency, and totals equal to cart totals; Confirm button shows total.
- Confirm → /invoice: invoice number INV-XXXX, cashier = login name, table label, order type, each line with qty/unit price/amount, add-ons and note shown, subtotal/discount/total identical to cart, "Paid with" = the selected method.
- Click Print → browser print dialog appears (then dismiss). Click "Start new order" → back to /pos with empty cart (item count 0) and Pay/Print disabled.

## T5 — Adversarial
- Empty cart: Pay and Print buttons disabled (clicking does nothing, no navigation).
- No table selected + takeaway order type → payment allowed; invoice shows Table "—" and Type "Takeaway" (documented prototype behavior; flag if it silently claims a table).
- Very large quantity: click + until qty ≥ 99 (use repeated clicks to ~30) → totals still exact, no overflow/clipping in cart line.
- Narrow viewport (~500×800): cart and menu stack without horizontal overflow or overlapping text.

## T6 — i18n / RTL
- Switch to العربية and کوردی بادینی on Login, Dashboard, POS, Invoice: `dir=rtl`, sidebar mirrors to right, no untranslated English keys (e.g. raw `pos.pay`), no clipped/overflowing labels. Screenshot each.

## T7 — Placeholders/Settings + console
- Visit Tables, Orders, Kitchen, Takeaway, Inventory, Employees, Reports, Settings → each renders a titled page, no blank screen.
- Browser console: no errors; note warnings.
