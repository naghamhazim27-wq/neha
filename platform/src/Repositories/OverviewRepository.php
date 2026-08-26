<?php

namespace App\Repositories;

use PDO;

final class OverviewRepository
{
    public function __construct(private PDO $db)
    {
    }

    public function currentUser(): ?array
    {
        return $this->db->query(
            'SELECT id, full_name, role, avatar_url, presence, unread_notifications FROM users WHERE role = "Owner" LIMIT 1'
        )->fetch() ?: null;
    }

    public function locations(): array
    {
        return $this->db->query('SELECT id, name FROM locations WHERE is_active = 1 ORDER BY name')->fetchAll();
    }

    public function activeEmployeeCount(?int $locationId): int
    {
        return $this->scalarCount(
            'SELECT COUNT(*) FROM employees WHERE status = "active"',
            'AND location_id = :loc',
            $locationId
        );
    }

    public function inventoryExceptionCount(?int $locationId): int
    {
        return $this->scalarCount(
            'SELECT COUNT(*) FROM inventory_items
             WHERE (quantity <= reorder_level
                OR (expiry_date IS NOT NULL AND expiry_date <= DATE_ADD(CURDATE(), INTERVAL 7 DAY)))',
            'AND location_id = :loc',
            $locationId
        );
    }

    public function pendingProcurementCount(?int $locationId): int
    {
        return $this->scalarCount(
            'SELECT COUNT(*) FROM procurement_orders WHERE status = "pending"',
            'AND location_id = :loc',
            $locationId
        );
    }

    public function pendingApprovalCount(): int
    {
        return (int) $this->db->query('SELECT COUNT(*) FROM approvals WHERE status = "pending"')->fetchColumn();
    }

    public function openSecurityExceptionCount(): int
    {
        return (int) $this->db->query('SELECT COUNT(*) FROM security_exceptions WHERE status = "open"')->fetchColumn();
    }

    public function metricValueDaysAgo(string $metricKey, int $days): ?int
    {
        $stmt = $this->db->prepare(
            'SELECT metric_value FROM metric_history
             WHERE metric_key = :k AND captured_at <= DATE_SUB(NOW(), INTERVAL :d DAY)
             ORDER BY captured_at DESC LIMIT 1'
        );
        $stmt->bindValue(':k', $metricKey);
        $stmt->bindValue(':d', $days, PDO::PARAM_INT);
        $stmt->execute();
        $value = $stmt->fetchColumn();

        return $value === false ? null : (int) $value;
    }

    public function attentionQueue(int $limit = 6): array
    {
        $stmt = $this->db->prepare(
            'SELECT id, priority, source, issue, business_impact, action_label, action_route, created_at
             FROM attention_items WHERE status = "open"
             ORDER BY FIELD(priority, "critical", "high", "medium", "low"), created_at DESC
             LIMIT :lim'
        );
        $stmt->bindValue(':lim', $limit, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll();
    }

    public function openAttentionCount(): int
    {
        return (int) $this->db->query('SELECT COUNT(*) FROM attention_items WHERE status = "open"')->fetchColumn();
    }

    public function criticalExceptions(int $limit = 5): array
    {
        $stmt = $this->db->prepare(
            'SELECT id, priority, source, issue, business_impact, created_at
             FROM attention_items
             WHERE status = "open" AND priority IN ("critical", "high", "medium")
             ORDER BY FIELD(priority, "critical", "high", "medium"), created_at DESC
             LIMIT :lim'
        );
        $stmt->bindValue(':lim', $limit, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll();
    }

    public function recentDecisions(int $limit = 3): array
    {
        $stmt = $this->db->prepare(
            'SELECT id, title, category, decided_at FROM executive_decisions ORDER BY decided_at DESC LIMIT :lim'
        );
        $stmt->bindValue(':lim', $limit, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll();
    }

    private function scalarCount(string $baseSql, string $locationClause, ?int $locationId): int
    {
        $sql = $baseSql . ($locationId !== null ? ' ' . $locationClause : '');
        $stmt = $this->db->prepare($sql);
        if ($locationId !== null) {
            $stmt->bindValue(':loc', $locationId, PDO::PARAM_INT);
        }
        $stmt->execute();

        return (int) $stmt->fetchColumn();
    }
}
