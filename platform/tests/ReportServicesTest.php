<?php

// Integration tests: schema + fixtures loaded into a disposable test database,
// then every report service is verified against hand-computed expectations.
// Run via tests/run_tests.sh (which prepares the test database).

require_once dirname(__DIR__) . '/src/Support/Autoloader.php';

use App\Config\Database;
use App\Repositories\ReportRepository;
use App\Services\Finance\FinancialCalculator;
use App\Services\Reports\FinancialAggregator;
use App\Services\Reports\FoodReportService;
use App\Services\Reports\ProfitReportService;
use App\Services\Reports\RevenueReportService;
use App\Services\Reports\SalesReportService;

$failures = 0;

function check($expected, $actual, string $label): void
{
    global $failures;
    if ($expected !== $actual) {
        $failures++;
        echo "FAIL {$label}: expected " . var_export($expected, true) . ", got " . var_export($actual, true) . "\n";
    } else {
        echo "ok   {$label}\n";
    }
}

$repo = new ReportRepository(Database::connection());
$aggregator = new FinancialAggregator($repo, new FinancialCalculator());
$from = '2025-01-10';
$to = '2025-01-12';

// --- Revenue report, all locations ---
$rev = (new RevenueReportService($aggregator))->report($from, $to, null);
$s = $rev['summary'];
check(36.0, $s['gross_sales'], 'revenue: gross_sales');
check(5.6, $s['discounts'], 'revenue: discounts');
check(2.34, $s['service_charge'], 'revenue: service_charge');
check(1.64, $s['tax'], 'revenue: tax');
check(32.74, $s['net_sales'], 'revenue: net_sales');
check(34.38, $s['gross_revenue'], 'revenue: gross_revenue');
check(5.0, $s['refunds'], 'revenue: refunds');
check(29.38, $s['net_revenue'], 'revenue: net_revenue');
check(2.5, $s['tips'], 'revenue: tips (never revenue)');
check(3, count($rev['by_day']), 'revenue: 3 days in series');
check(27.03, $rev['by_day'][0]['gross_revenue'], 'revenue: day 1 gross_revenue');
check(5.0, $rev['by_day'][2]['refunds'], 'revenue: refund lands on its own day');
$methods = array_column($rev['by_payment_method'], null, 'method');
check(27.03, $methods['card']['amount'], 'revenue: card payments');
check(7.35, $methods['cash']['amount'], 'revenue: cash payments');
check(2.0, $methods['card']['tips'], 'revenue: card tips');

// --- Revenue report, filtered to location 1 ---
$revL1 = (new RevenueReportService($aggregator))->report($from, $to, 1);
check(27.03, $revL1['summary']['gross_revenue'], 'revenue L1: gross_revenue');
check(5.0, $revL1['summary']['refunds'], 'revenue L1: refunds');
check(22.03, $revL1['summary']['net_revenue'], 'revenue L1: net_revenue');

// --- Profit report ---
$profit = (new ProfitReportService($aggregator))->report($from, $to, null);
$p = $profit['summary'];
check(32.74, $p['net_sales'], 'profit: net_sales');
check(13.5, $p['cogs'], 'profit: cogs');
check(14.24, $p['gross_profit'], 'profit: gross_profit (net_sales - refunds - cogs)');
check(120.0, $p['expenses'], 'profit: expenses');
check(-105.76, $p['net_profit'], 'profit: net_profit');
$expCats = array_column($profit['expenses_by_category'], 'amount', 'category');
check(100.0, $expCats['Rent'], 'profit: Rent expenses');
check(20.0, $expCats['Supplies'], 'profit: Supplies expenses');

// --- Profit report, filtered to location 2 ---
$profitL2 = (new ProfitReportService($aggregator))->report($from, $to, 2);
check(7.0, $profitL2['summary']['net_sales'], 'profit L2: net_sales');
check(20.0, $profitL2['summary']['expenses'], 'profit L2: expenses');

// --- Sales report ---
$sales = (new SalesReportService($aggregator))->report($from, $to, null);
check(2, $sales['summary']['orders'], 'sales: only closed orders counted');
check(6.0, $sales['summary']['items_sold'], 'sales: items_sold');
check(17.19, $sales['summary']['average_order_value'], 'sales: average_order_value');
$types = array_column($sales['by_order_type'], null, 'order_type');
check(1, $types['dine_in']['orders'], 'sales: dine_in orders');
check(1, $types['takeaway']['orders'], 'sales: takeaway orders');

// --- Food report ---
$food = (new FoodReportService($aggregator))->report($from, $to, null);
check(36.0, $food['summary']['gross_sales'], 'food: gross_sales');
check(13.5, $food['summary']['cogs'], 'food: cogs');
check('Kebab', $food['top_items'][0]['item'], 'food: top item is Kebab');
check(3.0, $food['top_items'][0]['quantity'], 'food: Kebab quantity (closed orders only)');
check(30.0, $food['top_items'][0]['gross_sales'], 'food: Kebab gross_sales');
$cats = array_column($food['by_category'], null, 'category');
check(30.0, $cats['Grill']['gross_sales'], 'food: Grill category gross_sales');
check(6.0, $cats['Drinks']['gross_sales'], 'food: Drinks category gross_sales');

// --- Empty period returns zeros, not errors ---
$empty = (new RevenueReportService($aggregator))->report('2024-01-01', '2024-01-02', null);
check(0.0, $empty['summary']['gross_revenue'], 'empty period: zero gross_revenue');
check(0.0, $empty['summary']['net_revenue'], 'empty period: zero net_revenue');

if ($failures > 0) {
    echo "\n{$failures} FAILURE(S)\n";
    exit(1);
}
echo "\nAll report service integration tests passed.\n";
