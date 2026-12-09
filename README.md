# Append Skills

React (Vite) frontend + Express backend + PostgreSQL. Students register for a course; details are saved to the database.

## 1. Database
```
createdb append_skills        # or: psql -U postgres -c "CREATE DATABASE append_skills;"
```
The `registrations` table is created automatically when the backend starts (see `database/schema.sql`).

## 2. Backend (port 5000)
```
cd backend
cp .env.example .env          # set DATABASE_URL
npm install
npm run dev
```

## 3. Frontend (port 5173)
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. Vite proxies `/api` to the backend. For production, build with `npm run build` and set `VITE_API_URL` to your API URL.

## Structure
- `backend/src/routes` > `controllers` > `services` > `config/db.js` (PostgreSQL)
- `frontend/src/services/api.js` calls `POST /api/registrations`
- Edit courses in `frontend/src/data/courses.js` (keep names in sync with `backend/src/utils/validate.js`)

View saved registrations: `psql append_skills -c "SELECT * FROM registrations ORDER BY id DESC;"`

## Admin page
1. In `backend/.env` set `ADMIN_PASSWORD` and `ADMIN_SECRET` (16+ random characters; the admin stays disabled until both are set). Restart the backend. An existing database is upgraded automatically.
2. Open http://localhost:5173/#/admin and sign in.
3. You can search and filter registrations, call or WhatsApp a student (numbers are treated as +91), mark them as contacted, delete spam and export a CSV.

The login is rate-limited and the session expires after 8 hours. In production, set `CORS_ORIGIN` to your site URL and serve the API over HTTPS.
