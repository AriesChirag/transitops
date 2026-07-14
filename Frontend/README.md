# TransitOps Frontend (React + Vite)

React + Vite single-page app implementing the TransitOps BRD UI: login (RBAC),
dashboard KPIs, vehicle registry, driver management, trip management, maintenance
workflow, fuel & expense tracking, and reports/analytics with charts + CSV export.

## Tech stack
- React 18, React Router 6
- Vite 5
- Axios (JWT auto-attached via interceptor)
- Recharts (charts)

## 1. Install

```bash
npm install
```

## 2. Run (dev)

```bash
npm run dev
```

Runs on **http://localhost:5173** and proxies all `/api/*` calls to the backend at
`http://localhost:8080` (see `vite.config.js`). Make sure the Spring Boot backend is
running first.

## 3. Build for production

```bash
npm run build
```

Output goes to `dist/`. Serve it with any static file server, or reverse-proxy
`/api` to the Spring Boot backend in production.

## 4. Login

Use any of the demo accounts (password `password123` for all, seeded by the
backend):

- manager@transitops.com — Fleet Manager
- driver@transitops.com — Driver
- safety@transitops.com — Safety Officer
- finance@transitops.com — Financial Analyst

The login screen has quick-login buttons for all four.

## 5. Pages

- `/` — Dashboard (KPIs: active/available vehicles, vehicles in maintenance, active/pending trips, drivers on duty, fleet utilization)
- `/vehicles` — Vehicle registry CRUD with type/status/region filters
- `/drivers` — Driver management CRUD with status filter, license expiry highlighting
- `/trips` — Trip creation + dispatch/complete/cancel lifecycle actions
- `/maintenance` — Maintenance log creation + close workflow
- `/fuel-expenses` — Fuel logs and other expense tracking
- `/reports` — Fuel efficiency, operational cost, and ROI reports with charts + CSV export

## 6. Configuration

If the backend runs on a different host/port, update the proxy target in
`vite.config.js`, or point axios (`src/services/api.js`) at an absolute base URL.
