# transitops
# TransitOps 🚛

**Smart Transport Operations Platform** — a fleet management system to track drivers, vehicles, trips, maintenance, and expenses in one place.

## Features

- 🧑‍✈️ **Driver Management** — add/edit/delete drivers, track license category, expiry, safety score, and status (Available / On Trip / Off Duty)
- 🚚 **Vehicle Registry** — manage fleet vehicles with type, load capacity, odometer, acquisition cost, and status
- 🔐 **Role-based access** — Fleet Manager and other roles via `roles` / `user_roles`
- 📊 **Dashboard** — fleet overview at a glance
- ⛽ **Fuel & Expenses** (Complete)
- 🛠️ **Maintenance tracking** (Complete)
- 🗺️ **Trips module** (Complete)

## Tech Stack

- **Frontend:** [React / your framework]
- **Backend:** [Node.js + Express / your framework]
- **Database:** MySQL

## Screenshots



## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- MySQL Server

### Setup

1. Clone the repo
```bash
   git clone https://github.com/AriesChirag/transitops.git
   cd transitops
```



2. Set up the database
   - Create a MySQL database named `transitops_db`
   - Run the schema script: `[path to your .sql file, if you have one]`
   DB_HOST=localhost
 DB_USER=root
 DB_PASSWORD=yourpassword
 DB_NAME=transitops_db

3. Configure environment variables
   - Create a `.env` file in the backend folder:

   4. Install dependencies and run the backend
```bash
   cd backend
   npm install
   npm start
```

5. Install dependencies and run the frontend
```bash
   cd frontend
   npm install
   npm start
```

6. Open the app at `http://localhost:3000`

## Database Schema

Main tables: `drivers`, `vehicles`, `users`, `roles`, `user_roles`

## Roadmap

- [ ] Trips module with driver/vehicle assignment
- [ ] Maintenance & fuel expense tracking
- [ ] Real-time fleet dashboard analytics
- [ ] Dockerize the application

## Author

**Chirag** — [GitHub](https://github.com/AriesChirag)

## License

This project is open source and available under the [MIT License](LICENSE).
