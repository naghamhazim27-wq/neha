# Smart Restaurant Operating Platform

HTML/CSS/JS + PHP + MySQL implementation of the approved screens. Each screen is
built one at a time: UI → PHP API → MySQL → validation.

## Structure

| Path | Responsibility |
| --- | --- |
| `public/` | Frontend (HTML, CSS, JS). One HTML page per screen, page controllers in `assets/js/pages/` |
| `public/assets/css/theme.css` | Design tokens (colors, typography, spacing) — change the look here |
| `public/assets/js/config/labels.js` | All user-facing labels — rename anything here without touching APIs or DB |
| `api/` | HTTP endpoints (thin PHP controllers), grouped by domain (`owner/`, …) |
| `src/` | Business logic: `Config/` (DB connection), `Repositories/` (SQL), `Services/` (domain logic), `Support/` (helpers) |
| `database/` | `schema.sql` (tables) and `seed.sql` (sample data) |

## Setup

```bash
# 1. Create the database and user (adjust credentials as needed)
mysql -uroot -e "CREATE DATABASE smart_restaurant CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'srop'@'localhost' IDENTIFIED BY 'srop_dev';
GRANT ALL PRIVILEGES ON smart_restaurant.* TO 'srop'@'localhost';"

# 2. Load schema and sample data
mysql -usrop -psrop_dev smart_restaurant < database/schema.sql
mysql -usrop -psrop_dev smart_restaurant < database/seed.sql

# 3. Run (PHP built-in server, from the platform/ directory)
php -S 127.0.0.1:8080 -t .
# open http://127.0.0.1:8080/public/
```

DB connection settings can be overridden with the environment variables
`SROP_DB_HOST`, `SROP_DB_NAME`, `SROP_DB_USER`, `SROP_DB_PASS`.

## Implemented screens

| Screen | Page | API |
| --- | --- | --- |
| OW01 — Owner Overview | `public/index.html` | `GET api/owner/overview.php?location_id=all|<id>` |
