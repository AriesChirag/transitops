# TransitOps Backend (Spring Boot + MySQL)

Smart Transport Operations Platform — backend API implementing the full BRD: auth
with RBAC, vehicle registry, driver management, trip lifecycle, maintenance workflow,
fuel & expense tracking, and reports/analytics — all in a single Spring Boot service
backed by MySQL.

## Tech stack
- Java 17, Spring Boot 3.3 (Web, Data JPA, Security, Validation)
- MySQL (via Spring Data JPA / Hibernate)
- JWT authentication (jjwt)
- Maven

## 1. Configure MySQL

Create a database (or let Hibernate auto-create it):

```sql
CREATE DATABASE transitops;
```

Edit `src/main/resources/application.properties` if your MySQL credentials differ
from the defaults:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/transitops?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=root
```

`spring.jpa.hibernate.ddl-auto=update` will auto-create/update all tables on startup.

## 2. Run

```bash
mvn spring-boot:run
```

The API starts on **http://localhost:8080**.

On first startup, `DataSeeder` creates the 4 roles and 4 demo users (password for
all: `password123`):

| Role | Email |
|---|---|
| Fleet Manager | manager@transitops.com |
| Driver | driver@transitops.com |
| Safety Officer | safety@transitops.com |
| Financial Analyst | finance@transitops.com |

## 3. Authentication

- `POST /api/auth/login` — `{ email, password }` → `{ token, user }`
- `POST /api/auth/register` — `{ name, email, password, role }` → `{ token, user }`

Send the JWT on every other request: `Authorization: Bearer <token>`.

## 4. API Overview

| Module | Endpoints |
|---|---|
| Vehicles | `GET/POST /api/vehicles`, `GET/PUT/DELETE /api/vehicles/{id}`, `GET /api/vehicles/available` |
| Drivers | `GET/POST /api/drivers`, `GET/PUT/DELETE /api/drivers/{id}`, `GET /api/drivers/available` |
| Trips | `GET/POST /api/trips`, `POST /api/trips/{id}/dispatch`, `POST /api/trips/{id}/complete`, `POST /api/trips/{id}/cancel` |
| Maintenance | `GET/POST /api/maintenance`, `POST /api/maintenance/{id}/close` |
| Fuel & Expenses | `GET/POST /api/fuel-logs`, `GET/POST /api/expenses`, `GET /api/vehicles/{id}/operational-cost` |
| Reports | `GET /api/reports/dashboard`, `/fuel-efficiency`, `/operational-cost`, `/roi`, `/utilization`, `/export/csv?report=...` |

## 5. Business rules enforced (per BRD)

- Vehicle registration number is unique.
- Retired / In Shop vehicles never appear in `/api/vehicles/available`.
- Drivers who are Suspended or have an expired license never appear in `/api/drivers/available`
  and are rejected server-side if assigned anyway.
- A vehicle/driver already On Trip cannot be assigned to another trip.
- Cargo weight cannot exceed the vehicle's max load capacity.
- Dispatching a trip sets vehicle & driver to `ON_TRIP`; completing or cancelling a
  dispatched trip restores both to `AVAILABLE`.
- Creating an active maintenance record sets the vehicle to `IN_SHOP`; closing it
  restores `AVAILABLE` (unless the vehicle is `RETIRED`).

## 6. CORS

Allowed origins are configured in `application.properties` →
`app.cors.allowed-origins` (defaults to `http://localhost:5173,http://localhost:3000`
for the Vite dev server / CRA).

## 7. Notes

- `spring.jpa.hibernate.ddl-auto=update` is convenient for a hackathon but use
  Flyway/Liquibase migrations for production.
- ROI's "Revenue" term is not part of the BRD's entity list; it defaults to `0` in
  `/api/reports/roi` until a revenue/billing module is added.
