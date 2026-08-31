<?php

namespace App\Services\Reports;

final class FoodReportService
{
    public function __construct(private FinancialAggregator $aggregator)
    {
    }

    public function report(string $from, string $to, ?int $locationId, int $topLimit = 10): array
    {
        $agg = $this->aggregator->aggregate($from, $to, $locationId);

        $items = array_values($agg['by_item']);
        usort($items, static fn (array $a, array $b): int => $b['gross_sales'] <=> $a['gross_sales']);

        $categories = array_values($agg['by_category']);
        usort($categories, static fn (array $a, array $b): int => $b['gross_sales'] <=> $a['gross_sales']);

        return [
            'period' => ['from' => $from, 'to' => $to],
            'summary' => [
                'items_sold' => $agg['totals']['items_sold'],
                'gross_sales' => $agg['totals']['gross_sales'],
                'cogs' => $agg['totals']['cogs'],
            ],
            'top_items' => array_slice($items, 0, $topLimit),
            'by_category' => $categories,
        ];
    }
}
