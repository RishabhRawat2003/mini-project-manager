# Mini PM

A small project manager. Each account has its own projects and tasks.

- `frontend` is a Next.js app (TypeScript, Tailwind CSS, Redux Toolkit). It runs on port 3000.
- `backend` is an Express API (TypeScript, MongoDB, JWT). It runs on port 4000.

The browser talks only to the Next app. Next proxies `/api/*` to Express, so the sign-in cookie stays on the same origin.

## What it does

- Sign up and sign in with email and password. Passwords are hashed. The API sets an httpOnly JWT cookie for 7 days.
- Projects have a title and description. A user only sees projects they created.
- Tasks belong to a project. A task has a title, description, status (`todo`, `in-progress`, `done`), and an optional due date (`YYYY-MM-DD`).
- Tasks can be created, edited, deleted, filtered by status, and sorted by due date or title. Tasks with no due date stay at the end of a due-date sort.
- Deleting a project deletes its tasks. A project or task that is not yours returns 404.

## Requirements

- Node.js 18.18 or newer
- A MongoDB connection string

## Setup

Install each app from its own folder:

```bash
cd backend
npm install
cd ../frontend
npm install
```

Copy the sample env files:

```bash
# Windows PowerShell, from the project root
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env.local
```

```bash
# bash, from the project root
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Put your MongoDB connection string in `backend/.env`:

```
PORT=4000
MONGODB_URI=your-mongodb-connection-string
JWT_SECRET=replace-with-a-long-random-string
CLIENT_ORIGIN=http://localhost:3000
```

`frontend/.env.local`:

```
API_URL=http://localhost:4000
JWT_SECRET=replace-with-a-long-random-string
```

`JWT_SECRET` must be at least 16 characters and must match in both files, because the Next middleware checks the same cookie the API signs.

## Run

Start the API:

```bash
cd backend
npm run seed
npm run dev
```

Start the site in another terminal:

```bash
cd frontend
npm run dev
```

- App: http://localhost:3000
- API health: http://localhost:4000/api/health

The seed creates `demo@example.com` / `password123` and a “Study plan” project. Running it again resets that account’s projects and tasks. Seeding needs `MONGODB_URI` in `backend/.env`.

## Checks

```bash
cd backend
npm test
npm run build
```

```bash
cd frontend
npm run build
```

## API

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/api/auth/signup` | `{ name, email, password }` |
| POST | `/api/auth/login` | `{ email, password }` |
| POST | `/api/auth/logout` | Clears the cookie |
| GET | `/api/auth/me` | Current user |
| GET, POST | `/api/projects` | List or create |
| GET, PATCH, DELETE | `/api/projects/:id` | One project. Delete also deletes its tasks |
| GET, POST | `/api/projects/:id/tasks?status=&sort=` | `status` is `all`, `todo`, `in-progress`, or `done`. `sort` is `dueDate-asc`, `dueDate-desc`, or `title-asc` |
| PATCH, DELETE | `/api/tasks/:id` | Update or delete one task |
| GET | `/api/health` | `{ ok: true, database: "connected" }` |

Send the cookie, or `Authorization: Bearer <token>`. Protected routes return 401 when the token is missing or invalid.

## Deploy

Each folder is its own Vercel project. Set the project root to `frontend` or `backend`. The `vercel.json` in that folder selects the framework.

Backend environment variables: `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_ORIGIN` (the frontend URL, for example `https://your-app.vercel.app`).

Frontend environment variables: `API_URL` (the backend URL, with no trailing slash) and the same `JWT_SECRET`. Set `API_URL` before the frontend build, because Next reads it when it proxies `/api`.

## Notes

- Status values stored in MongoDB are `todo`, `in-progress`, and `done`.
- Due dates are calendar dates, not timestamps.
- Login failures use one message: “Invalid email or password.” Duplicate emails return 409.
- `CLIENT_ORIGIN` is used when a client calls port 4000 directly. The Next app does not need it, because `/api` is proxied.
