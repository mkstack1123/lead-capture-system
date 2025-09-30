# Seeding Sample Data

Seed the PostgreSQL database with example Norwegian cities and broker offices for local development and testing.

## Option A: Docker (automatic on fresh start)
The `postgres` service mounts `database/init.sql`, which creates tables, indexes, and inserts sample cities and broker offices on first run.

```bash
# Recreate database to re-run init.sql (WARNING: deletes existing data)
docker compose down -v

docker compose up -d

# Verify seed data
docker exec -it lead-capture-db psql -U postgres -d lead_capture -c "SELECT id, name FROM cities ORDER BY id LIMIT 5;"
docker exec -it lead-capture-db psql -U postgres -d lead_capture -c "SELECT id, name, city_id FROM broker_offices ORDER BY id LIMIT 5;"
```

Notes:
- `init.sql` also creates indexes for performance
- City IDs used by broker offices assume the inserted order; adjust if you change city rows

## Option B: Manual psql commands
If you already have the containers running and want to seed manually:

```bash
# Exec into the Postgres container shell
docker exec -it lead-capture-db psql -U postgres -d lead_capture <<'SQL'
-- Insert a few cities (id will auto-increment)
INSERT INTO cities (geoname_id, name, country_code, admin_code1, latitude, longitude, population) VALUES
(3143244, 'Oslo', 'NO', '03', 59.9139, 10.7522, 693494)
ON CONFLICT (geoname_id) DO NOTHING;

-- Insert broker offices referencing city_id=1 (Oslo)
INSERT INTO broker_offices (name, city_id, address, phone, email, website, latitude, longitude) VALUES
('Oslo Eiendomsmegler', 1, 'Karl Johans gate 1, 0154 Oslo', '+47 22 00 00 00', 'oslo@eiendomsmegler.no', 'https://oslo.eiendomsmegler.no', 59.9139, 10.7522)
ON CONFLICT DO NOTHING;
SQL

# Verify
docker exec -it lead-capture-db psql -U postgres -d lead_capture -c "SELECT name FROM broker_offices WHERE city_id=1;"
```

## Option C: Re-run full init.sql manually
```bash
docker exec -i lead-capture-db psql -U postgres -d lead_capture < database/init.sql
```

## Option D: TypeScript seed script (local/dev)
A programmatic seed that inserts cities and broker offices if they do not exist.

```bash
cd backend
# Ensure env vars point to your DB (see .env/.docker)
npm run seed

# Verify
docker exec -it lead-capture-db psql -U postgres -d lead_capture -c "SELECT name FROM broker_offices ORDER BY id LIMIT 5;"
```

## Test the backend after seeding
```bash
# Local offices scenario (e.g., Oslo)
curl -s -X POST http://localhost:5000/api/leads \
  -H "Content-Type: application/json" \
  -d '{"full_name":"Seed Test","phone":"+47 41234567","email":"seed@test.com","city":"Oslo","comment":"Testing"}' | jq '{has_local_offices, total_offices, office_names: [.broker_offices[].name]}'

# No local offices scenario (e.g., Tromsø)
curl -s -X POST http://localhost:5000/api/leads \
  -H "Content-Type: application/json" \
  -d '{"full_name":"Seed Test","phone":"+47 41234567","email":"seed@test.com","city":"Tromsø","comment":"Testing"}' | jq '{has_local_offices, total_offices, distances: [.broker_offices[].distance]}'
```