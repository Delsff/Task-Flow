# ✅ TaskFlow — Task Management App

A full-stack task manager built with **React**, **TypeScript**, **Express**, **Mongoose** and **MongoDB**. Includes JWT authentication, tasks with priorities, due dates, descriptions and tags, server-side search, filtering and pagination, live statistics and account settings. Covered by automated API tests and checked by CI on every push.

[![CI](https://github.com/Delsff/task-flow/actions/workflows/test.yml/badge.svg)](https://github.com/Delsff/task-flow/actions/workflows/test.yml)
[![Live Demo](https://img.shields.io/badge/demo-online-brightgreen?style=for-the-badge&logo=netlify)](https://taskflow16.netlify.app/)

> ⏱️ The backend runs on a free Render plan and goes to sleep after inactivity. The first request after a pause can take up to a minute — skeleton loaders are shown while the API wakes up.

---

## Tech Stack

**Frontend**
- **Framework:** React (TypeScript), Vite
- **Styling:** Tailwind CSS
- **HTTP:** Axios with request/response interceptors
- **State:** custom hooks (`useAuth`, `useTasks`, `useNotifications`, `useDebounce`)
- **Icons:** Lucide

**Backend**
- **Server:** Node.js, Express
- **Database:** MongoDB Atlas with Mongoose (indexes for common queries)
- **Validation:** Zod
- **Auth:** JWT, bcrypt password hashing
- **Security:** Helmet, CORS allow-list, rate limiting on auth routes

**Quality & Infrastructure**
- **Tests:** Jest, Supertest, mongodb-memory-server (real HTTP requests against an in-memory database)
- **CI:** GitHub Actions (tests on every push and pull request)
- **Hosting:** Netlify (frontend), Render (API), MongoDB Atlas (database)

---

## Features

### Tasks
- **Create, edit, delete** tasks with title, description, priority (`LOW / MEDIUM / HIGH`), status (`pending / in-progress / completed`) and due date
- **Tags** — up to 5 per task, normalized to lowercase without duplicates; click a tag to filter by it
- **Search** across titles and descriptions (debounced, runs on the server)
- **Filters** by status and tag, with live counters
- **Pagination** with a "Load more" button
- **Overdue highlighting** for tasks past their due date
- **Edit modal** with Escape / click-outside to close and inline server error messages

### Dashboard & navigation
- **Statistics** (total / completed / pending) and an overall progress bar, calculated on the server for all tasks
- **Today's tasks** — everything due today
- **Completed** archive
- **Notifications** panel for user actions (task added, completed, errors)

### Accounts
- **Register / Login** with validation and loading states
- **Settings** — change your name and password (the current password is required)
- Automatic sign-out when the session token expires

### Additional Highlights
- **Fully Responsive:** collapsible mobile sidebar, adaptive layouts using Tailwind breakpoints
- **Skeleton loaders, empty and error states**
- **Accessible:** labelled form fields, `aria` attributes on icon buttons, keyboard-friendly modal and menus

---

## Security & Engineering Decisions

- **Ownership checks on every task route.** Users can't read, edit or delete other users' tasks (`403`), and lists and statistics are always filtered by the authenticated user.
- **The task owner comes from the token, never from the request body.** Updates accept only a whitelist of fields, so a task can't be reassigned to another user.
- **Every write route is validated with Zod** (email format, enums, lengths, tag limits), returning structured error messages.
- **Query-string input is sanitized:** NoSQL operators in `?search[$ne]=x` are ignored, regex characters in search are escaped, the page size is capped at 50 and invalid IDs return `404` instead of crashing.
- **Passwords are hashed** with bcrypt; login returns the same error for "unknown email" and "wrong password"; emails are normalized to lowercase.
- **Rate limiting** on auth routes, **Helmet** headers and a **CORS allow-list** configured through an environment variable.
- **The server refuses to start** without `JWT_SECRET` and `MONGO_URL`; there are no fallback secrets in the code.
- **Frontend race-condition protection:** outdated responses (e.g. while typing in search) are discarded, and a global `401` interceptor signs the user out.

---

## API Overview

All `/api/tasks` and profile routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/health` | public | Health check |
| POST | `/api/auth/register` | public | Create an account |
| POST | `/api/auth/login` | public | Sign in, returns a JWT |
| PUT | `/api/auth/profile` | user | Update the name |
| PUT | `/api/auth/password` | user | Change the password |
| GET | `/api/tasks` | user | List tasks (filters, search, pagination) |
| GET | `/api/tasks/stats` | user | Counters by status |
| GET | `/api/tasks/tags` | user | Your tags with usage counts |
| POST | `/api/tasks` | user | Create a task |
| PUT | `/api/tasks/:id` | owner | Update a task |
| DELETE | `/api/tasks/:id` | owner | Delete a task |

**Query parameters for `GET /api/tasks`:** `status`, `priority`, `tag`, `search`, `dueFrom`, `dueTo`, `sort` (`createdAt | dueDate | title`), `order` (`asc | desc`), `page`, `limit`.

---

## Project Structure

```
taskflow-fullstack/
├── server/
│   ├── controllers/       # auth and task logic
│   ├── middleware/        # JWT protection, Zod validation
│   ├── models/            # Mongoose schemas (User, Task)
│   ├── routes/            # auth and task routes
│   ├── validators/        # Zod schemas
│   ├── tests/             # API integration tests
│   ├── app.js             # Express app
│   └── index.js           # server entry (DB connection)
├── client/
│   └── src/
│       ├── components/    # auth, layout, tasks, settings
│       ├── hooks/         # useAuth, useTasks, useNotifications, useDebounce
│       ├── api/           # Axios instance with interceptors
│       ├── types/         # shared TypeScript types
│       └── utils/         # date and error helpers
└── .github/workflows/     # CI pipeline
```

---

## Getting Started

### Prerequisites
- Node.js 20+
- A MongoDB database (a free MongoDB Atlas cluster works)

### Backend

```bash
cd server
npm install
cp .env.example .env     # fill in the values
npm run dev              # http://localhost:5000
```

`.env` variables: `MONGO_URL`, `JWT_SECRET` (a long random string), `CLIENT_URL` (allowed frontend origin, comma-separated for several), `PORT` (optional).

### Frontend

```bash
cd client
npm install
cp .env.example .env
npm run dev              # http://localhost:5173
```

`client/.env`: `VITE_API_URL` (defaults to `http://localhost:5000/api`).

### Tests

```bash
cd server
npm test                 # no database setup needed — uses an in-memory MongoDB
npm run test:coverage
```

---

## Known Limitations

- **Cold starts:** the free Render plan puts the API to sleep, so the first request can be slow.
- **Token storage:** the JWT is kept in `localStorage`; httpOnly cookies with refresh tokens would be safer in production.
- **Token invalidation:** existing tokens stay valid until they expire, even after a password change.
- **Due dates** are stored as UTC midnight, so for users far west of UTC a task can appear on the previous day.
- No password reset or email verification yet.

---

## Roadmap

- Kanban board with drag & drop
- Dark theme
- Refresh tokens and httpOnly cookies, `tokenVersion` for token invalidation
- Swagger / OpenAPI documentation
- Email reminders for due tasks
- Subtasks and projects
- Frontend tests (Vitest + React Testing Library)

---

## Screenshots

<img width="1912" height="893" alt="Снимок экрана 2026-11-29 142854" src="https://github.com/user-attachments/assets/8c22d51e-715a-4cb5-b2d8-3ced7a967029" />
