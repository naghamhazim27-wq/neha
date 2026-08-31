<?php

namespace App\Services\Reports;

final class RevenueReportService
{
    public function __construct(private FinancialAggregator $aggregator)
    {
    }

    public function report(string $from, string $to, ?int $locationId): array
    {
        $agg = $this->aggregator->aggregate($from, $to, $locationId);
        $t = $agg['totals'];

        return [
            'period' => ['from' => $from, 'to' => $to],
            'summary' => [
                'gross_sales' => $t['gross_sales'],
                'discounts' => $t['discounts'],
                'service_charge' => $t['service_charge'],
                'tax' => $t['tax'],
                'net_sales' => $t['net_sales'],
                'gross_revenue' => $t['gross_revenue'],
                'refunds' => $t['refunds'],
                'net_revenue' => $t['net_revenue'],
                'tips' => $t['tips'],
            ],
            'by_day' => array_map(
                static fn (string $day, array $row): array => ['date' => $day] + $row,
                array_keys($agg['by_day']),
                $agg['by_day']
            ),
            'by_payment_method' => array_map(
                static fn (string $method, array $row): array => ['method' => $method] + $row,
                array_keys($agg['by_payment_method']),
                $agg['by_payment_method']
            ),
        ];
    }
}
