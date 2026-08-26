<?php

namespace App\Services;

use App\Repositories\OverviewRepository;

final class OverviewService
{
    public function __construct(private OverviewRepository $repository)
    {
    }

    public function ownerOverview(?int $locationId): array
    {
        $workforce = $this->repository->activeEmployeeCount($locationId);
        $inventory = $this->repository->inventoryExceptionCount($locationId);
        $procurement = $this->repository->pendingProcurementCount($locationId);
        $approvals = $this->repository->pendingApprovalCount();
        $security = $this->repository->openSecurityExceptionCount();

        return [
            'user' => $this->repository->currentUser(),
            'locations' => $this->repository->locations(),
            'kpis' => [
                'workforce' => $this->kpi($workforce, 'workforce_active', 30),
                'inventory_exceptions' => $this->kpi($inventory, 'inventory_exceptions', 7),
                'pending_procurement' => $this->kpi($procurement, 'procurement_pending', 7),
                'owner_approvals' => $this->kpi($approvals, 'owner_approvals', 7),
                'security_exceptions' => $this->kpi($security, 'security_exceptions', 7),
                // POS / operational integration is not currently available.
                'revenue' => ['value' => null, 'orders' => null, 'available' => false],
            ],
            'attention_queue' => [
                'total_open' => $this->repository->openAttentionCount(),
                'items' => array_map([$this, 'mapAttentionItem'], $this->repository->attentionQueue()),
            ],
            'critical_exceptions' => array_map([$this, 'mapAttentionItem'], $this->repository->criticalExceptions()),
            'recent_decisions' => $this->repository->recentDecisions(),
            'business_performance' => ['available' => false],
            'revenue_by_category' => ['available' => false],
            'system_log_summary' => [
                'available' => false,
                'rows' => ['today', 'last_7_days', 'critical_events', 'warnings'],
            ],
        ];
    }

    private function kpi(int $current, string $metricKey, int $comparisonDays): array
    {
        $previous = $this->repository->metricValueDaysAgo($metricKey, $comparisonDays);

        return [
            'value' => $current,
            'delta' => $previous === null ? null : $current - $previous,
            'comparison_days' => $comparisonDays,
        ];
    }

    private function mapAttentionItem(array $row): array
    {
        $row['age'] = $this->humanAge($row['created_at']);

        return $row;
    }

    private function humanAge(string $createdAt): string
    {
        $seconds = max(0, time() - strtotime($createdAt));
        if ($seconds < 3600) {
            return max(1, intdiv($seconds, 60)) . 'm';
        }
        if ($seconds < 86400) {
            return intdiv($seconds, 3600) . 'h';
        }

        return intdiv($seconds, 86400) . 'd';
    }
}
