-- Test fixtures for the financial/reporting foundation.
-- Loaded ONLY into the disposable test database by tests/run_tests.sh.
-- Never load this file into a real environment.

INSERT INTO locations (id, name) VALUES (1, 'Test Branch A'), (2, 'Test Branch B');

INSERT INTO menu_categories (id, name) VALUES (1, 'Grill'), (2, 'Drinks');

INSERT INTO menu_items (id, category_id, name, price, cost) VALUES
(1, 1, 'Kebab', 10.00, 4.00),
(2, 2, 'Cola', 2.00, 0.50);

INSERT INTO discounts (id, name, type, value) VALUES
(1, 'Loyalty 10%', 'percent', 10.00),
(2, 'Voucher 3', 'fixed', 3.00);

INSERT INTO tax_rates (id, name, rate_percent) VALUES (1, 'VAT 5%', 5.00);

INSERT INTO service_charge_rules (id, location_id, order_type, rate_percent) VALUES
(1, NULL, 'dine_in', 10.00);

-- Order 1: dine-in, 10% discount, 10% service charge, 5% tax
-- subtotal 26.00, discount 2.60, service charge 2.34, tax 1.29, total 27.03
INSERT INTO orders (id, location_id, order_number, order_type, status, discount_id, discount_type, discount_value, tax_rate_percent, service_charge_percent, opened_at, closed_at) VALUES
(1, 1, 'T-0001', 'dine_in', 'closed', 1, 'percent', 10.00, 5.00, 10.00, '2025-01-10 11:30:00', '2025-01-10 12:00:00'),
-- Order 2: takeaway, fixed 3.00 discount, no service charge, 5% tax
-- subtotal 10.00, discount 3.00, tax 0.35, total 7.35
(2, 2, 'T-0002', 'takeaway', 'closed', 2, 'fixed', 3.00, 5.00, 0.00, '2025-01-11 12:30:00', '2025-01-11 13:00:00'),
-- Order 3: still open — must be excluded from all reports
(3, 1, 'T-0003', 'dine_in', 'open', NULL, NULL, NULL, 5.00, 10.00, '2025-01-12 10:00:00', NULL),
-- Order 4: voided — must be excluded from all reports
(4, 1, 'T-0004', 'dine_in', 'voided', NULL, NULL, NULL, 5.00, 10.00, '2025-01-12 11:00:00', '2025-01-12 11:05:00');

INSERT INTO order_items (order_id, menu_item_id, item_name, category_id, quantity, unit_price, unit_cost) VALUES
(1, 1, 'Kebab', 1, 2, 10.00, 4.00),
(1, 2, 'Cola', 2, 3, 2.00, 0.50),
(2, 1, 'Kebab', 1, 1, 10.00, 4.00),
(3, 2, 'Cola', 2, 1, 2.00, 0.50),
(4, 1, 'Kebab', 1, 1, 10.00, 4.00);

INSERT INTO payments (order_id, method, amount, tip_amount, paid_at) VALUES
(1, 'card', 27.03, 2.00, '2025-01-10 12:00:00'),
(2, 'cash', 7.35, 0.50, '2025-01-11 13:00:00');

INSERT INTO refunds (order_id, amount, reason, refunded_at) VALUES
(1, 5.00, 'Cold food complaint', '2025-01-12 09:00:00');

INSERT INTO expenses (location_id, category, description, amount, incurred_at) VALUES
(1, 'Rent', 'January rent share', 100.00, '2025-01-10 08:00:00'),
(2, 'Supplies', 'Cleaning supplies', 20.00, '2025-01-11 09:00:00');
