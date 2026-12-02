# Établissement El Farsi (مؤسسة الفارسي) — Student Monitoring Platform

A focused **student follow-up / suivi** platform. React frontend + Node/Express API with MongoDB, PostgreSQL, or SQLite storage. The app is built around searching for a student and seeing every difficulty, health issue, absence, behaviour note, follow-up entry and excellence record in one place.

> The earlier general school-management screens are no longer part of the navigation or routed application. The API and database remain available for the monitoring data.

## Quick start (zero config)

```bash
npm install
npm run dev      # frontend on http://localhost:5173
npm run server   # API on http://localhost:4000 (uses local SQLite)
```

Or run both together:

```bash
npm start
```

**Demo login:** `admin@ecole-privee.ma` / `demo1234`
Other accounts: `teacher@`, `student@`, `parent@ecole-privee.ma` — same password.

After login you land directly on **Student Monitoring**.

## Using MongoDB

1. Start MongoDB (Docker):
   ```bash
   docker compose up -d
   ```
   Or point to an existing MongoDB instance.

2. Copy the environment file:
   ```bash
   cp .env.example .env
   ```
   and keep:
   ```env
   MONGODB_URI=mongodb://localhost:27017
   MONGO_DB=ecole_platform
   ```

3. Start the API:
   ```bash
   npm run server
   ```

The API automatically creates indexes and seeds the demo data on first run. The app uses two MongoDB collections:
- `records` — one document per entity (`kind`, `id`, `data`)
- `users` — accounts with hashed passwords

### Using PostgreSQL instead

Leave `MONGODB_URI` empty and set:
```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5433/ecole_platform
```

If neither is configured, SQLite is used (`data/ecole.db`) — no setup required.

## Features

### Student monitoring workspace
- Search any student by **name, ID or class** and immediately open their full follow-up file
- All information grouped in one place:
  - academic **difficulties**
  - **health** issues / maladies
  - **absences** and late arrivals
  - **behaviour** notes
  - **excellence** records for high-performing students
- Follow-up timeline with notes, author, date, next action and next follow-up date
- One-click **Add follow-up**, **Mark resolved**, **Edit** and **Delete** actions
- Filters by focus (all students / needs attention / excellent students) and category
- Dedicated excellent-students ranking based on averages and positive monitoring notes
- Top-bar search goes straight to the selected student's monitoring file
- Alerts inbox for attendance, health and follow-up events

### Supporting screens still available
- **Students** — searchable list and student profiles
- **Attendance & absences** — daily attendance records
- **Grades & difficulties** — subject scores behind academic alerts
- **Student documents** — uploaded medical and school documents
- **Settings / My profile** — account and school preferences

### Authentication and languages
- JWT login/register, protected routes, four roles (Admin, Teacher, Student, Parent)
- Demo role switcher in the top bar
- Three UI languages: English, French, Arabic
- Arabic switches the interface to RTL
- Language preference is saved in the browser

### Backend API (`/api`)
- `POST /api/auth/login`, `/register`, `GET /me`, `PATCH /me`, `/change-password`
- **Monitoring CRUD:** `/tracking` (create, read, update, delete follow-up records)
- Supporting CRUD: `/students`, `/attendance`, `/grades`, `/documents`, `/notifications`
- `GET /api/search?q=...` for student lookup from the top bar
- `PUT /api/settings`, `GET /api/health`
- JWT auth, bcrypt password hashing, rate limiting, role-based permissions, automatic audit logging for mutations, file uploads

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run server` | Express API |
| `npm start` | Both concurrently |
| `npm run build` | Production frontend build |
| `npm run seed` | Seed demo data manually |
| `npm run server:dev` | API with auto-restart |

## Environment variables

See `.env.example`. Important ones: `MONGODB_URI`, `MONGO_DB`, `DATABASE_URL`, `JWT_SECRET`, `PORT`, `UPLOAD_DIR`.

## Project structure

```
server/
├── index.js         # Express app
├── config.js        # Environment config
├── db/index.js      # MongoDB / PostgreSQL / SQLite adapters
├── seed.js          # Demo data seeding
├── middleware/auth.js
└── routes/          # auth, core, academic, admin, reports
src/
├── components/      # Layout, Sidebar, Topbar, SchoolBrand, UI primitives
├── context/         # AuthContext, AppContext
├── i18n/            # EN / FR / AR dictionary + RTL provider
├── lib/             # API client, data hooks
├── pages/           # StudentMonitoring and supporting follow-up screens
└── data/mockData.js # Offline fallback data, including tracking records
```
