#!/usr/bin/env bash
# Runs the financial foundation test suite against a disposable test database.
#
#   cd platform && bash tests/run_tests.sh
#
# Requires a MySQL user able to create/drop the test database. Defaults match
# the dev credentials in README.md; override with SROP_TEST_DB_* variables.
set -euo pipefail
cd "$(dirname "$0")/.."

DB_HOST="${SROP_TEST_DB_HOST:-127.0.0.1}"
DB_NAME="${SROP_TEST_DB_NAME:-smart_restaurant_test}"
DB_USER="${SROP_TEST_DB_USER:-srop}"
DB_PASS="${SROP_TEST_DB_PASS:-srop_dev}"

MYSQL=(mysql -h "$DB_HOST" -u "$DB_USER" -p"$DB_PASS")

echo "== Preparing test database $DB_NAME =="
"${MYSQL[@]}" -e "DROP DATABASE IF EXISTS \`$DB_NAME\`; CREATE DATABASE \`$DB_NAME\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
"${MYSQL[@]}" "$DB_NAME" < database/schema.sql
"${MYSQL[@]}" "$DB_NAME" < tests/fixtures.sql

echo "== Unit tests: FinancialCalculator =="
php tests/FinancialCalculatorTest.php

echo "== Integration tests: report services =="
SROP_DB_HOST="$DB_HOST" SROP_DB_NAME="$DB_NAME" SROP_DB_USER="$DB_USER" SROP_DB_PASS="$DB_PASS" \
  php tests/ReportServicesTest.php

echo "== All tests passed =="
