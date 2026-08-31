<?php

namespace App\Support;

/**
 * Shared validation for report endpoints: GET-only, inclusive date range
 * (from/to, YYYY-MM-DD, defaults to the last 7 days) and optional location_id.
 */
final class ReportRequest
{
    /** @return array{from: string, to: string, location_id: ?int} */
    public static function parse(array $query): array
    {
        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            Response::error('Method not allowed', 405);
        }

        $to = self::date($query, 'to', date('Y-m-d'));
        $from = self::date($query, 'from', date('Y-m-d', strtotime($to . ' -6 days')));
        if ($from > $to) {
            Response::error('from must not be after to');
        }

        $locationId = null;
        if (isset($query['location_id']) && $query['location_id'] !== '' && $query['location_id'] !== 'all') {
            if (!ctype_digit((string) $query['location_id'])) {
                Response::error('location_id must be a positive integer or "all"');
            }
            $locationId = (int) $query['location_id'];
        }

        return ['from' => $from, 'to' => $to, 'location_id' => $locationId];
    }

    private static function date(array $query, string $key, string $default): string
    {
        $value = isset($query[$key]) && $query[$key] !== '' ? (string) $query[$key] : $default;
        $parsed = \DateTime::createFromFormat('Y-m-d', $value);
        if ($parsed === false || $parsed->format('Y-m-d') !== $value) {
            Response::error("{$key} must be a date in YYYY-MM-DD format");
        }

        return $value;
    }
}
