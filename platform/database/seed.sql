-- Smart Restaurant Operating Platform — sample data
SET @now := NOW();

INSERT INTO locations (name) VALUES ('Downtown Branch'), ('Airport Branch'), ('Mall Branch');

INSERT INTO users (full_name, role, avatar_url, presence, unread_notifications)
VALUES ('Ahmed Ali', 'Owner', 'assets/img/avatar-owner.png', 'online', 8);

-- 248 active employees spread across locations
INSERT INTO employees (location_id, full_name, status, hired_at)
WITH RECURSIVE seq (n) AS (
  SELECT 1 UNION ALL SELECT n + 1 FROM seq WHERE n < 248
)
SELECT 1 + (n MOD 3), CONCAT('Employee ', n), 'active', DATE_SUB(CURDATE(), INTERVAL (n MOD 900) DAY)
FROM seq;

-- Inventory: 10 low-stock + 8 near-expiry (= 18 items needing attention) + healthy stock
INSERT INTO inventory_items (location_id, name, quantity, reorder_level, expiry_date)
WITH RECURSIVE seq (n) AS (
  SELECT 1 UNION ALL SELECT n + 1 FROM seq WHERE n < 10
)
SELECT 1 + (n MOD 3), CONCAT('Low Stock Item ', n), 2, 10, NULL FROM seq;

INSERT INTO inventory_items (location_id, name, quantity, reorder_level, expiry_date)
WITH RECURSIVE seq (n) AS (
  SELECT 1 UNION ALL SELECT n + 1 FROM seq WHERE n < 8
)
SELECT 1 + (n MOD 3), CONCAT('Near Expiry Item ', n), 40, 10, DATE_ADD(CURDATE(), INTERVAL (n MOD 3) DAY) FROM seq;

INSERT INTO inventory_items (location_id, name, quantity, reorder_level, expiry_date)
WITH RECURSIVE seq (n) AS (
  SELECT 1 UNION ALL SELECT n + 1 FROM seq WHERE n < 30
)
SELECT 1 + (n MOD 3), CONCAT('Stock Item ', n), 100, 10, DATE_ADD(CURDATE(), INTERVAL 90 DAY) FROM seq;

-- 12 pending procurement requests / orders
INSERT INTO procurement_orders (location_id, reference, status, created_at)
WITH RECURSIVE seq (n) AS (
  SELECT 1 UNION ALL SELECT n + 1 FROM seq WHERE n < 12
)
SELECT 1 + (n MOD 3), CONCAT('PO-2025-', LPAD(n, 4, '0')), 'pending', DATE_SUB(@now, INTERVAL n HOUR) FROM seq;

INSERT INTO procurement_orders (location_id, reference, status, created_at) VALUES
(1, 'PO-2025-0101', 'received', DATE_SUB(@now, INTERVAL 10 DAY)),
(2, 'PO-2025-0102', 'approved', DATE_SUB(@now, INTERVAL 9 DAY));

-- 7 approvals awaiting the owner's decision
INSERT INTO approvals (title, category, status, requested_at)
WITH RECURSIVE seq (n) AS (
  SELECT 1 UNION ALL SELECT n + 1 FROM seq WHERE n < 7
)
SELECT CONCAT('Approval Request ', n), ELT(1 + (n MOD 3), 'Investment Approval', 'HR Policy Approval', 'Procurement Approval'),
       'pending', DATE_SUB(@now, INTERVAL n DAY)
FROM seq;

-- 6 open security issues
INSERT INTO security_exceptions (description, severity, status, created_at) VALUES
('Multiple failed login attempts — POS terminal 3', 'high', 'open', DATE_SUB(@now, INTERVAL 3 HOUR)),
('Inactive account still has admin role', 'high', 'open', DATE_SUB(@now, INTERVAL 1 DAY)),
('User access request pending review — K. Hassan', 'medium', 'open', DATE_SUB(@now, INTERVAL 2 DAY)),
('User access request pending review — S. Omar', 'medium', 'open', DATE_SUB(@now, INTERVAL 2 DAY)),
('Password policy exception — shared cashier login', 'medium', 'open', DATE_SUB(@now, INTERVAL 4 DAY)),
('Terminal left signed-in overnight', 'low', 'open', DATE_SUB(@now, INTERVAL 5 DAY));

-- Owner Attention Queue
INSERT INTO attention_items (priority, source, issue, business_impact, action_label, action_route, status, created_at) VALUES
('critical', 'inventory',   'Low stock exception',                 'high',   'Open Inventory Overview',   '/inventory/overview',   'open', DATE_SUB(@now, INTERVAL 2 HOUR)),
('critical', 'procurement', '3 purchase orders awaiting approval', 'high',   'Open Procurement Overview', '/procurement/overview', 'open', DATE_SUB(@now, INTERVAL 4 HOUR)),
('high',     'hr',          '32 employees with attendance issues', 'high',   'Review Attendance',         '/hr/attendance',        'open', DATE_SUB(@now, INTERVAL 1 DAY)),
('high',     'inventory',   '8 items near expiry',                 'medium', 'Open Inventory Overview',   '/inventory/overview',   'open', DATE_SUB(@now, INTERVAL 1 DAY)),
('medium',   'procurement', '2 supplier confirmations delayed',    'medium', 'Open Procurement Overview', '/procurement/overview', 'open', DATE_SUB(@now, INTERVAL 2 DAY)),
('low',      'admin',       '2 user access requests pending',      'low',    'Review Security',           '/security/overview',    'open', DATE_SUB(@now, INTERVAL 2 DAY));

-- Recent Executive Decisions
INSERT INTO executive_decisions (title, category, decided_at) VALUES
('Approved budget allocation for Branch Expansion', 'Investment Approval',  '2025-05-17 10:00:00'),
('Approved update to Leave Policy',                 'HR Policy Approval',   '2025-05-16 10:00:00'),
('Approved primary supplier change - Fresh Produce','Procurement Approval', '2025-05-15 10:00:00');

-- Historical KPI snapshots for delta computation
INSERT INTO metric_history (metric_key, metric_value, captured_at) VALUES
('workforce_active',      240, DATE_SUB(@now, INTERVAL 30 DAY)),
('inventory_exceptions',   13, DATE_SUB(@now, INTERVAL 7 DAY)),
('procurement_pending',    15, DATE_SUB(@now, INTERVAL 7 DAY)),
('owner_approvals',         5, DATE_SUB(@now, INTERVAL 7 DAY)),
('security_exceptions',     5, DATE_SUB(@now, INTERVAL 7 DAY));
