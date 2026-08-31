<?php

namespace App\Services\Finance;

use InvalidArgumentException;

/**
 * The single authoritative financial calculation layer.
 *
 * Every financial figure shown anywhere in the platform (APIs, reports,
 * dashboards) MUST be produced by this class. Controllers, repositories and
 * frontend code must never re-implement any of these formulas.
 *
 * Calculation model for one order:
 *   subtotal            = Σ quantity × unit_price            (gross sales)
 *   discount            = percent-of-subtotal or fixed amount, capped at subtotal
 *   discounted_subtotal = subtotal − discount
 *   service_charge      = discounted_subtotal × service_charge_percent
 *   tax                 = (discounted_subtotal + service_charge) × tax_rate_percent
 *   total               = discounted_subtotal + service_charge + tax
 *   cogs                = Σ quantity × unit_cost
 *
 * Business definitions:
 *   net_sales    = discounted_subtotal + service_charge  (tax-exclusive revenue)
 *   tax is a pass-through liability, never revenue or profit
 *   tips are collected with payments but are never revenue
 *   net_revenue  = total (tax-inclusive) − refunds
 *   gross_profit = net_sales − refunds − cogs
 *   net_profit   = gross_profit − expenses
 *
 * All amounts are rounded to 2 decimals at each derivation step.
 */
final class FinancialCalculator
{
    public const DISCOUNT_PERCENT = 'percent';
    public const DISCOUNT_FIXED = 'fixed';

    public function lineTotal(float $quantity, float $unitPrice): float
    {
        return $this->round($quantity * $unitPrice);
    }

    public function lineCost(float $quantity, float $unitCost): float
    {
        return $this->round($quantity * $unitCost);
    }

    /** @param array<int, array{quantity: float|string, unit_price: float|string}> $items */
    public function subtotal(array $items): float
    {
        $sum = 0.0;
        foreach ($items as $item) {
            $sum += $this->lineTotal((float) $item['quantity'], (float) $item['unit_price']);
        }

        return $this->round($sum);
    }

    /** @param array<int, array{quantity: float|string, unit_cost: float|string}> $items */
    public function costOfGoods(array $items): float
    {
        $sum = 0.0;
        foreach ($items as $item) {
            $sum += $this->lineCost((float) $item['quantity'], (float) $item['unit_cost']);
        }

        return $this->round($sum);
    }

    public function discountAmount(float $subtotal, ?string $type, ?float $value): float
    {
        if ($type === null || $value === null || $value <= 0) {
            return 0.0;
        }
        if ($type === self::DISCOUNT_PERCENT) {
            $amount = $subtotal * ($value / 100);
        } elseif ($type === self::DISCOUNT_FIXED) {
            $amount = $value;
        } else {
            throw new InvalidArgumentException("Unknown discount type: {$type}");
        }

        return $this->round(min($amount, $subtotal));
    }

    public function serviceChargeAmount(float $discountedSubtotal, float $ratePercent): float
    {
        return $this->round($discountedSubtotal * ($ratePercent / 100));
    }

    public function taxAmount(float $discountedSubtotal, float $serviceCharge, float $ratePercent): float
    {
        return $this->round(($discountedSubtotal + $serviceCharge) * ($ratePercent / 100));
    }

    /**
     * Compute the full financial breakdown of a single order.
     *
     * @param array{
     *   discount_type?: ?string, discount_value?: float|string|null,
     *   tax_rate_percent?: float|string, service_charge_percent?: float|string
     * } $order
     * @param array<int, array{quantity: float|string, unit_price: float|string, unit_cost?: float|string}> $items
     * @return array{
     *   subtotal: float, discount: float, discounted_subtotal: float,
     *   service_charge: float, tax: float, total: float, net_sales: float, cogs: float
     * }
     */
    public function orderTotals(array $order, array $items): array
    {
        $subtotal = $this->subtotal($items);
        $discount = $this->discountAmount(
            $subtotal,
            $order['discount_type'] ?? null,
            isset($order['discount_value']) && $order['discount_value'] !== null ? (float) $order['discount_value'] : null
        );
        $discountedSubtotal = $this->round($subtotal - $discount);
        $serviceCharge = $this->serviceChargeAmount($discountedSubtotal, (float) ($order['service_charge_percent'] ?? 0));
        $tax = $this->taxAmount($discountedSubtotal, $serviceCharge, (float) ($order['tax_rate_percent'] ?? 0));
        $total = $this->round($discountedSubtotal + $serviceCharge + $tax);

        $cogsItems = array_map(static fn (array $item): array => [
            'quantity' => $item['quantity'],
            'unit_cost' => $item['unit_cost'] ?? 0,
        ], $items);

        return [
            'subtotal' => $subtotal,
            'discount' => $discount,
            'discounted_subtotal' => $discountedSubtotal,
            'service_charge' => $serviceCharge,
            'tax' => $tax,
            'total' => $total,
            'net_sales' => $this->round($discountedSubtotal + $serviceCharge),
            'cogs' => $this->costOfGoods($cogsItems),
        ];
    }

    public function netRevenue(float $grossRevenue, float $refundsTotal): float
    {
        return $this->round($grossRevenue - $refundsTotal);
    }

    public function grossProfit(float $netSales, float $refundsTotal, float $cogs): float
    {
        return $this->round($netSales - $refundsTotal - $cogs);
    }

    public function netProfit(float $grossProfit, float $expensesTotal): float
    {
        return $this->round($grossProfit - $expensesTotal);
    }

    public function averageOrderValue(float $grossRevenue, int $orderCount): float
    {
        return $orderCount > 0 ? $this->round($grossRevenue / $orderCount) : 0.0;
    }

    public function round(float $amount): float
    {
        return round($amount, 2);
    }
}
