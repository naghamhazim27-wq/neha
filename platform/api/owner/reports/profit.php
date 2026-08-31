<?php

require_once dirname(__DIR__, 3) . '/src/Support/Autoloader.php';

use App\Config\Database;
use App\Repositories\ReportRepository;
use App\Services\Finance\FinancialCalculator;
use App\Services\Reports\FinancialAggregator;
use App\Services\Reports\ProfitReportService;
use App\Support\ReportRequest;
use App\Support\Response;

$params = ReportRequest::parse($_GET);

try {
    $service = new ProfitReportService(new FinancialAggregator(new ReportRepository(Database::connection()), new FinancialCalculator()));
    Response::success($service->report($params['from'], $params['to'], $params['location_id']));
} catch (Throwable $e) {
    error_log('owner/reports/profit failed: ' . $e->getMessage());
    Response::error('Unable to load profit report', 500);
}
