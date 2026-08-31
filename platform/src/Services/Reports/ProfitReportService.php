<?php

namespace App\Services\Reports;

final class ProfitReportService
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
                'net_sales' => $t['net_sales'],
                'refunds' => $t['refunds'],
                'cogs' => $t['cogs'],
                'gross_profit' => $t['gross_profit'],
                'expenses' => $t['expenses'],
                'net_profit' => $t['net_profit'],
            ],
            'expenses_by_category' => array_map(
                static fn (string $category, float $amount): array => ['category' => $category, 'amount' => $amount],
                array_keys($agg['expenses_by_category']),
                $agg['expenses_by_category']
            ),
        ];
    }
}
