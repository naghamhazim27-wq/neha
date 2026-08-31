<?php

namespace App\Services\Reports;

use App\Repositories\ReportRepository;
use App\Services\Finance\FinancialCalculator;

/**
 * Folds raw report rows into aggregate figures using the authoritative
 * FinancialCalculator. Shared by all report services so every report is
 * derived from exactly the same numbers.
 */
final class FinancialAggregator
{
    public function __construct(
        private ReportRepository $repository,
        private FinancialCalculator $calc,
    ) {
    }

    /**
     * @return array{
     *   totals: array<string, float|int>,
     *   by_day: array<string, array<string, float|int>>,
     *   by_category: array<string, array{category: string, quantity: float, gross_sales: float, cogs: float}>,
     *   by_item: array<string, array{item: string, category: string, quantity: float, gross_sales: float, cogs: float}>,
     *   by_order_type: array<string, array{orders: int, gross_revenue: float}>,
     *   by_payment_method: array<string, array{payments: int, amount: float, tips: float}>,
     *   expenses_by_category: array<string, float>
     * }
     */
    public function aggregate(string $from, string $to, ?int $locationId): array
    {
        $orders = $this->repository->closedOrdersWithItems($from, $to, $locationId);
        $refunds = $this->repository->refunds($from, $to, $locationId);
        $expenses = $this->repository->expenses($from, $to, $locationId);
        $payments = $this->repository->payments($from, $to, $locationId);

        $totals = [
            'orders' => 0,
            'items_sold' => 0.0,
            'gross_sales' => 0.0,
            'discounts' => 0.0,
            'service_charge' => 0.0,
            'tax' => 0.0,
            'net_sales' => 0.0,
            'gross_revenue' => 0.0,
            'cogs' => 0.0,
        ];
        $byDay = [];
        $byCategory = [];
        $byItem = [];
        $byOrderType = [];

        foreach ($orders as $order) {
            $t = $this->calc->orderTotals($order, $order['items']);
            $day = substr((string) $order['closed_at'], 0, 10);

            $totals['orders']++;
            $totals['gross_sales'] = $this->calc->round($totals['gross_sales'] + $t['subtotal']);
            $totals['discounts'] = $this->calc->round($totals['discounts'] + $t['discount']);
            $totals['service_charge'] = $this->calc->round($totals['service_charge'] + $t['service_charge']);
            $totals['tax'] = $this->calc->round($totals['tax'] + $t['tax']);
            $totals['net_sales'] = $this->calc->round($totals['net_sales'] + $t['net_sales']);
            $totals['gross_revenue'] = $this->calc->round($totals['gross_revenue'] + $t['total']);
            $totals['cogs'] = $this->calc->round($totals['cogs'] + $t['cogs']);

            $dayRow = &$this->bucket($byDay, $day, [
                'orders' => 0, 'gross_sales' => 0.0, 'net_sales' => 0.0,
                'tax' => 0.0, 'gross_revenue' => 0.0, 'refunds' => 0.0,
            ]);
            $dayRow['orders']++;
            $dayRow['gross_sales'] = $this->calc->round($dayRow['gross_sales'] + $t['subtotal']);
            $dayRow['net_sales'] = $this->calc->round($dayRow['net_sales'] + $t['net_sales']);
            $dayRow['tax'] = $this->calc->round($dayRow['tax'] + $t['tax']);
            $dayRow['gross_revenue'] = $this->calc->round($dayRow['gross_revenue'] + $t['total']);

            $typeRow = &$this->bucket($byOrderType, (string) $order['order_type'], ['orders' => 0, 'gross_revenue' => 0.0]);
            $typeRow['orders']++;
            $typeRow['gross_revenue'] = $this->calc->round($typeRow['gross_revenue'] + $t['total']);

            foreach ($order['items'] as $item) {
                $qty = (float) $item['quantity'];
                $lineTotal = $this->calc->lineTotal($qty, (float) $item['unit_price']);
                $lineCost = $this->calc->lineCost($qty, (float) $item['unit_cost']);
                $totals['items_sold'] += $qty;

                $category = $item['category_name'] ?? 'Uncategorized';
                $catRow = &$this->bucket($byCategory, $category, [
                    'category' => $category, 'quantity' => 0.0, 'gross_sales' => 0.0, 'cogs' => 0.0,
                ]);
                $catRow['quantity'] += $qty;
                $catRow['gross_sales'] = $this->calc->round($catRow['gross_sales'] + $lineTotal);
                $catRow['cogs'] = $this->calc->round($catRow['cogs'] + $lineCost);

                $itemKey = $item['menu_item_id'] !== null ? 'm' . $item['menu_item_id'] : 'n:' . $item['item_name'];
                $itemRow = &$this->bucket($byItem, $itemKey, [
                    'item' => $item['item_name'], 'category' => $category,
                    'quantity' => 0.0, 'gross_sales' => 0.0, 'cogs' => 0.0,
                ]);
                $itemRow['quantity'] += $qty;
                $itemRow['gross_sales'] = $this->calc->round($itemRow['gross_sales'] + $lineTotal);
                $itemRow['cogs'] = $this->calc->round($itemRow['cogs'] + $lineCost);
            }
        }

        $refundsTotal = 0.0;
        foreach ($refunds as $refund) {
            $refundsTotal = $this->calc->round($refundsTotal + (float) $refund['amount']);
            $day = substr((string) $refund['refunded_at'], 0, 10);
            $dayRow = &$this->bucket($byDay, $day, [
                'orders' => 0, 'gross_sales' => 0.0, 'net_sales' => 0.0,
                'tax' => 0.0, 'gross_revenue' => 0.0, 'refunds' => 0.0,
            ]);
            $dayRow['refunds'] = $this->calc->round($dayRow['refunds'] + (float) $refund['amount']);
        }

        $expensesTotal = 0.0;
        $expensesByCategory = [];
        foreach ($expenses as $expense) {
            $amount = (float) $expense['amount'];
            $expensesTotal = $this->calc->round($expensesTotal + $amount);
            $expensesByCategory[$expense['category']] =
                $this->calc->round(($expensesByCategory[$expense['category']] ?? 0.0) + $amount);
        }

        $tipsTotal = 0.0;
        $byPaymentMethod = [];
        foreach ($payments as $payment) {
            $tipsTotal = $this->calc->round($tipsTotal + (float) $payment['tip_amount']);
            $methodRow = &$this->bucket($byPaymentMethod, (string) $payment['method'], [
                'payments' => 0, 'amount' => 0.0, 'tips' => 0.0,
            ]);
            $methodRow['payments']++;
            $methodRow['amount'] = $this->calc->round($methodRow['amount'] + (float) $payment['amount']);
            $methodRow['tips'] = $this->calc->round($methodRow['tips'] + (float) $payment['tip_amount']);
        }

        $totals['refunds'] = $refundsTotal;
        $totals['expenses'] = $expensesTotal;
        $totals['tips'] = $tipsTotal;
        $totals['net_revenue'] = $this->calc->netRevenue($totals['gross_revenue'], $refundsTotal);
        $totals['gross_profit'] = $this->calc->grossProfit($totals['net_sales'], $refundsTotal, $totals['cogs']);
        $totals['net_profit'] = $this->calc->netProfit($totals['gross_profit'], $expensesTotal);
        $totals['average_order_value'] = $this->calc->averageOrderValue($totals['gross_revenue'], (int) $totals['orders']);

        ksort($byDay);

        return [
            'totals' => $totals,
            'by_day' => $byDay,
            'by_category' => $byCategory,
            'by_item' => $byItem,
            'by_order_type' => $byOrderType,
            'by_payment_method' => $byPaymentMethod,
            'expenses_by_category' => $expensesByCategory,
        ];
    }

    /** @return array<string, mixed> */
    private function &bucket(array &$map, string $key, array $default): array
    {
        if (!isset($map[$key])) {
            $map[$key] = $default;
        }

        return $map[$key];
    }
}
