<?php

// Unit tests for the authoritative financial calculation layer.
// Run: php tests/FinancialCalculatorTest.php

require_once dirname(__DIR__) . '/src/Support/Autoloader.php';

use App\Services\Finance\FinancialCalculator;

$failures = 0;

function assertSame2($expected, $actual, string $label): void
{
    global $failures;
    if ($expected !== $actual) {
        $failures++;
        echo "FAIL {$label}: expected " . var_export($expected, true) . ", got " . var_export($actual, true) . "\n";
    } else {
        echo "ok   {$label}\n";
    }
}

$calc = new FinancialCalculator();

// Line math
assertSame2(20.0, $calc->lineTotal(2, 10.00), 'lineTotal 2x10');
assertSame2(1.5, $calc->lineCost(3, 0.50), 'lineCost 3x0.5');
assertSame2(26.0, $calc->subtotal([
    ['quantity' => 2, 'unit_price' => 10.00],
    ['quantity' => 3, 'unit_price' => 2.00],
]), 'subtotal');
assertSame2(9.5, $calc->costOfGoods([
    ['quantity' => 2, 'unit_cost' => 4.00],
    ['quantity' => 3, 'unit_cost' => 0.50],
]), 'costOfGoods');

// Discounts
assertSame2(2.6, $calc->discountAmount(26.0, 'percent', 10.0), 'percent discount');
assertSame2(3.0, $calc->discountAmount(10.0, 'fixed', 3.0), 'fixed discount');
assertSame2(10.0, $calc->discountAmount(10.0, 'fixed', 50.0), 'fixed discount capped at subtotal');
assertSame2(26.0, $calc->discountAmount(26.0, 'percent', 100.0), '100% discount');
assertSame2(0.0, $calc->discountAmount(26.0, null, null), 'no discount');
assertSame2(0.0, $calc->discountAmount(26.0, 'percent', 0.0), 'zero-value discount');

try {
    $calc->discountAmount(26.0, 'bogus', 5.0);
    assertSame2('exception', 'none', 'unknown discount type rejected');
} catch (InvalidArgumentException) {
    assertSame2(true, true, 'unknown discount type rejected');
}

// Service charge and tax (tax applies AFTER discount and service charge)
assertSame2(2.34, $calc->serviceChargeAmount(23.4, 10.0), 'service charge 10% of 23.40');
assertSame2(1.29, $calc->taxAmount(23.4, 2.34, 5.0), 'tax 5% of 25.74 (rounded)');
assertSame2(0.0, $calc->taxAmount(23.4, 2.34, 0.0), 'zero tax');

// Full order breakdown (mirrors fixture order T-0001)
$totals = $calc->orderTotals(
    ['discount_type' => 'percent', 'discount_value' => 10.0, 'tax_rate_percent' => 5.0, 'service_charge_percent' => 10.0],
    [
        ['quantity' => 2, 'unit_price' => 10.00, 'unit_cost' => 4.00],
        ['quantity' => 3, 'unit_price' => 2.00, 'unit_cost' => 0.50],
    ]
);
assertSame2(26.0, $totals['subtotal'], 'order subtotal');
assertSame2(2.6, $totals['discount'], 'order discount');
assertSame2(23.4, $totals['discounted_subtotal'], 'order discounted subtotal');
assertSame2(2.34, $totals['service_charge'], 'order service charge');
assertSame2(1.29, $totals['tax'], 'order tax');
assertSame2(27.03, $totals['total'], 'order total');
assertSame2(25.74, $totals['net_sales'], 'order net sales (tax-exclusive)');
assertSame2(9.5, $totals['cogs'], 'order cogs');

// Order with no discount / charges
$plain = $calc->orderTotals([], [['quantity' => 1, 'unit_price' => 10.00]]);
assertSame2(10.0, $plain['total'], 'plain order total');
assertSame2(10.0, $plain['net_sales'], 'plain order net sales');
assertSame2(0.0, $plain['cogs'], 'plain order cogs defaults to 0');

// Aggregates
assertSame2(29.38, $calc->netRevenue(34.38, 5.0), 'net revenue');
assertSame2(14.24, $calc->grossProfit(32.74, 5.0, 13.5), 'gross profit');
assertSame2(-105.76, $calc->netProfit(14.24, 120.0), 'net profit');
assertSame2(17.19, $calc->averageOrderValue(34.38, 2), 'average order value');
assertSame2(0.0, $calc->averageOrderValue(0.0, 0), 'average order value with no orders');

if ($failures > 0) {
    echo "\n{$failures} FAILURE(S)\n";
    exit(1);
}
echo "\nAll FinancialCalculator tests passed.\n";
