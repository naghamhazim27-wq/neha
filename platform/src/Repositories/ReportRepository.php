<?php

namespace App\Repositories;

use PDO;

/**
 * Raw data access for financial reporting. Returns rows only —
 * all math happens in the Finance\FinancialCalculator layer.
 */
final class ReportRepository
{
    public function __construct(private PDO $db)
    {
    }

    /**
     * Closed orders within the period, each with its line items attached
     * under the 'items' key.
     */
    public function closedOrdersWithItems(string $from, string $to, ?int $locationId): array
    {
        [$where, $params] = $this->orderFilter($from, $to, $locationId);

        $stmt = $this->db->prepare(
            "SELECT id, location_id, order_number, order_type, status,
                    discount_type, discount_value, tax_rate_percent, service_charge_percent,
                    opened_at, closed_at
             FROM orders {$where}
             ORDER BY closed_at"
        );
        $stmt->execute($params);
        $orders = $stmt->fetchAll();
        if (!$orders) {
            return [];
        }

        $ids = array_column($orders, 'id');
        $placeholders = implode(',', array_fill(0, count($ids), '?'));
        $itemStmt = $this->db->prepare(
            "SELECT oi.order_id, oi.menu_item_id, oi.item_name, oi.category_id,
                    mc.name AS category_name, oi.quantity, oi.unit_price, oi.unit_cost
             FROM order_items oi
             LEFT JOIN menu_categories mc ON mc.id = oi.category_id
             WHERE oi.order_id IN ({$placeholders})"
        );
        $itemStmt->execute($ids);

        $itemsByOrder = [];
        foreach ($itemStmt->fetchAll() as $item) {
            $itemsByOrder[$item['order_id']][] = $item;
        }
        foreach ($orders as &$order) {
            $order['items'] = $itemsByOrder[$order['id']] ?? [];
        }

        return $orders;
    }

    /** Refund rows within the period (filtered by the refund's own date). */
    public function refunds(string $from, string $to, ?int $locationId): array
    {
        $sql = 'SELECT r.id, r.order_id, r.amount, r.reason, r.refunded_at, o.location_id
                FROM refunds r
                INNER JOIN orders o ON o.id = r.order_id
                WHERE r.refunded_at >= :from AND r.refunded_at < :to_excl';
        $params = $this->rangeParams($from, $to);
        if ($locationId !== null) {
            $sql .= ' AND o.location_id = :loc';
            $params[':loc'] = $locationId;
        }
        $stmt = $this->db->prepare($sql . ' ORDER BY r.refunded_at');
        $stmt->execute($params);

        return $stmt->fetchAll();
    }

    /** Expense rows within the period. */
    public function expenses(string $from, string $to, ?int $locationId): array
    {
        $sql = 'SELECT id, location_id, category, description, amount, incurred_at
                FROM expenses
                WHERE incurred_at >= :from AND incurred_at < :to_excl';
        $params = $this->rangeParams($from, $to);
        if ($locationId !== null) {
            $sql .= ' AND location_id = :loc';
            $params[':loc'] = $locationId;
        }
        $stmt = $this->db->prepare($sql . ' ORDER BY incurred_at');
        $stmt->execute($params);

        return $stmt->fetchAll();
    }

    /** Payment rows (method, amount, tip) for closed orders within the period. */
    public function payments(string $from, string $to, ?int $locationId): array
    {
        $sql = "SELECT p.id, p.order_id, p.method, p.amount, p.tip_amount, p.paid_at, o.location_id
                FROM payments p
                INNER JOIN orders o ON o.id = p.order_id
                WHERE o.status = 'closed' AND o.closed_at >= :from AND o.closed_at < :to_excl";
        $params = $this->rangeParams($from, $to);
        if ($locationId !== null) {
            $sql .= ' AND o.location_id = :loc';
            $params[':loc'] = $locationId;
        }
        $stmt = $this->db->prepare($sql . ' ORDER BY p.paid_at');
        $stmt->execute($params);

        return $stmt->fetchAll();
    }

    private function orderFilter(string $from, string $to, ?int $locationId): array
    {
        $where = "WHERE status = 'closed' AND closed_at >= :from AND closed_at < :to_excl";
        $params = $this->rangeParams($from, $to);
        if ($locationId !== null) {
            $where .= ' AND location_id = :loc';
            $params[':loc'] = $locationId;
        }

        return [$where, $params];
    }

    /** Inclusive date range [from, to] → half-open datetime range. */
    private function rangeParams(string $from, string $to): array
    {
        return [
            ':from' => $from . ' 00:00:00',
            ':to_excl' => date('Y-m-d', strtotime($to . ' +1 day')) . ' 00:00:00',
        ];
    }
}
