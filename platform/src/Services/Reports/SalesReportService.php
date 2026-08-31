<?php

namespace App\Services\Reports;

final class SalesReportService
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
                'orders' => $t['orders'],
                'items_sold' => $t['items_sold'],
                'gross_revenue' => $t['gross_revenue'],
                'average_order_value' => $t['average_order_value'],
            ],
            'by_order_type' => array_map(
                static fn (string $type, array $row): array => ['order_type' => $type] + $row,
                array_keys($agg['by_order_type']),
                $agg['by_order_type']
            ),
            'by_day' => array_map(
                static fn (string $day, array $row): array => [
                    'date' => $day,
                    'orders' => $row['orders'],
                    'gross_revenue' => $row['gross_revenue'],
                ],
                array_keys($agg['by_day']),
                $agg['by_day']
            ),
        ];
    }
}
