<?php

require_once dirname(__DIR__, 2) . '/src/Support/Autoloader.php';

use App\Config\Database;
use App\Repositories\OverviewRepository;
use App\Services\OverviewService;
use App\Support\Response;

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

$locationId = null;
if (isset($_GET['location_id']) && $_GET['location_id'] !== '' && $_GET['location_id'] !== 'all') {
    if (!ctype_digit((string) $_GET['location_id'])) {
        Response::error('location_id must be a positive integer or "all"');
    }
    $locationId = (int) $_GET['location_id'];
}

try {
    $service = new OverviewService(new OverviewRepository(Database::connection()));
    Response::success($service->ownerOverview($locationId));
} catch (Throwable $e) {
    error_log('owner/overview failed: ' . $e->getMessage());
    Response::error('Unable to load owner overview data', 500);
}
