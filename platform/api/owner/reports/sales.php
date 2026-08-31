<?php

require_once dirname(__DIR__, 3) . '/src/Support/Autoloader.php';

use App\Config\Database;
use App\Repositories\ReportRepository;
use App\Services\Finance\FinancialCalculator;
use App\Services\Reports\FinancialAggregator;
use App\Services\Reports\SalesReportService;
use App\Support\ReportRequest;
use App\Support\Response;

$params = ReportRequest::parse($_GET);

try {
    $service = new SalesReportService(new FinancialAggregator(new ReportRepository(Database::connection()), new FinancialCalculator()));
    Response::success($service->report($params['from'], $params['to'], $params['location_id']));
} catch (Throwable $e) {
    error_log('owner/reports/sales failed: ' . $e->getMessage());
    Response::error('Unable to load sales report', 500);
}
