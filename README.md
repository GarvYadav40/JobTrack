# JobTrack – Full-Stack Job Application Tracker

JobTrack is a full-stack job application tracking platform designed to help candidates organize their job search from initial save to final offer. It includes a Node.js + Express REST API backed by PostgreSQL, a responsive React + Vite web dashboard, and a Manifest V3 Chrome extension for saving job listings directly from the browser.


**Live Demo:** https://jobtrack-7euo.onrender.com

**Deployed API Base URL:** https://jobtrack-api-byvw.onrender.com/api

**GitHub Repository:** https://github.com/GarvYadav40/JobTrack

---

## Features

### Authentication & Security
- User registration and login with `bcrypt` password hashing and JWT authentication (1-day token expiry).
- Protected backend routes and frontend route guards redirecting unauthenticated visitors to `/login`.
- Axios request/response interceptors that attach `Authorization: Bearer <token>` and clear expired sessions on `401` responses.
- User data isolation (users can only access their own records).
- Rate limiting on `/api/auth/*` (10 requests per 15 minutes outside tests) and security headers via `helmet`.

### Web Dashboard (`client/`)
- **Dashboard:** Live statistics across all 6 application stages (`Saved`, `Applied`, `Online Assessment`, `Interview`, `Offer`, `Rejected`), total count, CSS status distribution breakdown, active pipeline summary, and recent applications.
- **Applications:** Full CRUD with Add/Edit modal, delete confirmation modal, status filtering, exact company filtering, partial role search (`LIKE` wildcard query), and server-side pagination (`page` and `limit`).
- **Interviews:** Schedule, view, edit, and delete interview rounds linked to applications, with date/time, mode, notes, and outcome (`Scheduled`, `Passed`, `Failed`).
- **Notes:** Per-application note manager with inline editing, creation, and deletion.
- **Reminders:** Create follow-up reminders linked to applications, filter by `All` / `Pending` / `Completed`, visually highlight overdue reminders, toggle completion status, and delete reminders.
- **Responsive Design:** Dark navy sidebar, light workspace background, blue accent palette, mobile drawer navigation, and horizontal table scrolling on smaller screens.

### Backend & Database
- Automatic application status history logging via a PostgreSQL trigger (`log_application_status`).
- Cascading foreign key deletes across applications, interviews, notes, reminders, and status history.
- Background reminder scheduler using `node-cron`.
- Automated API testing with Jest and Supertest.

### Chrome Extension (`chrome-extension/`)
- Manifest V3 popup extension for logging in with your JobTrack account and saving the active tab's job listing (`company`, `role`, `job_url`) directly to `POST /api/applications`.
- Stores authentication session using `chrome.storage.local`.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Backend** | Node.js, Express 5, PostgreSQL (Neon / local), `pg`, `jsonwebtoken`, `bcrypt`, `cors`, `helmet`, `express-rate-limit`, `node-cron` |
| **Frontend** | React 19, Vite 6, JavaScript, React Router DOM 7, Axios, React Context API, plain CSS |
| **Chrome Extension** | Manifest V3, JavaScript, HTML/CSS, Chrome Storage & Scripting APIs |
| **Testing** | Jest, Supertest |
| **Deployment** | Render (Backend API & React Frontend), Neon (PostgreSQL) |
---

## Project Structure

```text
jobtrack/
├── client/                         # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── ApplicationModal.jsx
│   │   │   ├── ConfirmModal.jsx
│   │   │   ├── InterviewModal.jsx
│   │   │   ├── Layout.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── ReminderModal.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── StatCard.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Applications.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Interviews.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Notes.jsx
│   │   │   ├── Register.jsx
│   │   │   └── Reminders.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── utils/
│   │   │   └── formatters.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── chrome-extension/               # Manifest V3 JobTrack Job Saver
│   ├── manifest.json
│   ├── popup.html
│   ├── popup.js
│   └── style.css
├── database/
│   ├── schema.sql
│   └── migrations/
│       └── 001_add_reminders.sql
├── docs/
│   └── API.md
├── src/
│   ├── config/
│   │   └── db.js
│   ├── jobs/
│   │   └── reminderScheduler.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── routes/
│   │   └── authRoutes.js
│   └── server.js
├── tests/
│   └── auth.test.js
├── package.json
└── README.md
```

---

## Architecture

```mermaid
flowchart TD
    Web[React + Vite Client] --> API[Express REST API]
    Ext[Chrome Extension MV3] --> API
    API --> Auth[JWT Auth Middleware]
    Auth --> DB[(PostgreSQL Database)]

    DB --> Users[users]
    DB --> Apps[applications]
    Apps --> Interviews[interviews]
    Apps --> Notes[notes]
    Apps --> Reminders[reminders]
    Apps --> History[status_history]
    Apps --> Trigger[PG Trigger]
    Trigger --> History
```

---

## Environment Variables

Create a `.env` file in the project root (`jobtrack/`). **Never commit `.env` or share real secrets.**

Required / supported variable names:
- `PORT` (defaults to `3000`)
- `JWT_SECRET` (secret key used to sign/verify JWT tokens)
- `DATABASE_URL` (used for hosted PostgreSQL such as Neon with SSL)

Or, for a local PostgreSQL instance (used when `DATABASE_URL` is not set):
- `DB_USER`
- `DB_HOST`
- `DB_NAME`
- `DB_PASSWORD`
- `DB_PORT`

---

## Backend Setup

1. Install dependencies from `jobtrack/`:

```bash
npm install
```

2. Configure `.env` using the variable names listed above.

3. Initialize the database by running the SQL files against your PostgreSQL database:
   - `database/schema.sql`
   - `database/migrations/001_add_reminders.sql`

4. Start the backend server:

```bash
# Development mode (nodemon)
npm run dev

# Production mode
npm start
```

The server listens on `http://localhost:3000` (or `PORT`).

### Running Backend Tests

```bash
npm test
```

---

## Frontend Setup

The React + Vite frontend lives inside `jobtrack/client/` and connects directly to `https://jobtrack-api-byvw.onrender.com/api` (configured in `client/src/services/api.js`).

1. Navigate to `client/` and install dependencies:

```bash
cd client
npm install
```

2. Start the development server:

```bash
npm run dev
```

Vite is configured in `client/vite.config.js` to run on **`http://localhost:3000`** to match the backend's CORS allowlist.

3. Build for production:

```bash
npm run build
```

> **Note:** If you run the backend locally on port `3000` at the same time as the Vite dev server, change one of their ports and update CORS accordingly.

---

### Chrome Extension Installation

The JobTrack Chrome extension allows you to save job listings directly from your browser.

**Installation steps:**

1. Download the JobTrack repository from GitHub using **Code → Download ZIP**.
2. Extract the downloaded ZIP file.
3. Open Google Chrome and navigate to `chrome://extensions/`.
4. Enable **Developer mode** using the toggle in the top-right corner.
5. Click **Load unpacked** and select the extracted `chrome-extension` folder (the folder containing `manifest.json`).
6. Pin the **JobTrack - Job Saver** extension to your Chrome toolbar.
7. Open the extension and sign in using your JobTrack account credentials.
8. Navigate to a job listing and open the extension popup.
9. Confirm or edit the company, role and job URL, then click **Save Job**.

The extension can be installed by other users using the same steps. Each user signs in with their own JobTrack account.

The job will be saved to your JobTrack account with the status **Applied**.

**Note:** You need an active internet connection to communicate with the deployed JobTrack backend.

---

## API Overview

Protected endpoints require the header:

```http
Authorization: Bearer <your_jwt_token>
```

| Group | Method | Endpoint | Description |
| --- | --- | --- | --- |
| **Health** | `GET` | `/api/health` | Check API status |
| **Auth** | `POST` | `/api/auth/register` | Register a new user |
| **Auth** | `POST` | `/api/auth/login` | Authenticate and receive JWT + user profile |
| **Auth** | `GET` | `/api/auth/profile` | Get authenticated JWT payload (`id`, `iat`, `exp`) |
| **Dashboard** | `GET` | `/api/dashboard/stats` | Get counts (`total`, `saved`, `applied`, `online_assessment`, `interviews`, `offers`, `rejected`) |
| **Applications** | `GET` | `/api/applications` | List applications (`?status=&company=&role=&page=&limit=`) |
| **Applications** | `GET` | `/api/applications/:id` | Get a single application |
| **Applications** | `POST` | `/api/applications` | Create an application |
| **Applications** | `PATCH` | `/api/applications/:id` | Update application fields |
| **Applications** | `DELETE` | `/api/applications/:id` | Delete an application (cascades related records) |
| **History** | `GET` | `/api/applications/:id/history` | Get automatic status change history |
| **Interviews** | `GET` | `/api/interviews` | List all user interviews |
| **Interviews** | `POST` | `/api/interviews` | Schedule an interview |
| **Interviews** | `PATCH` | `/api/interviews/:id` | Update interview details or result (`Scheduled`, `Passed`, `Failed`) |
| **Interviews** | `DELETE` | `/api/interviews/:id` | Delete an interview |
| **Notes** | `GET` | `/api/applications/:id/notes` | List notes for an application |
| **Notes** | `POST` | `/api/applications/:id/notes` | Add a note to an application |
| **Notes** | `PATCH` | `/api/applications/:id/notes/:noteId` | Update a note |
| **Notes** | `DELETE` | `/api/applications/:id/notes/:noteId` | Delete a note |
| **Reminders** | `GET` | `/api/reminders` | List all reminders |
| **Reminders** | `POST` | `/api/reminders` | Create a reminder |
| **Reminders** | `PATCH` | `/api/reminders/:id` | Toggle reminder completion (`{ is_completed }`) |
| **Reminders** | `DELETE` | `/api/reminders/:id` | Delete a reminder |

Valid application statuses: `Saved`, `Applied`, `Online Assessment`, `Interview`, `Offer`, `Rejected`.

---

## Screenshots

_Add screenshots of your running application here:_

- **Login & Registration:** `![Login Page](docs/screenshots/login.png)` *(placeholder)*
- **Dashboard:** `![Dashboard](docs/screenshots/dashboard.png)` *(placeholder)*
- **Applications Table:** `![Applications](docs/screenshots/applications.png)` *(placeholder)*
- **Interviews, Notes & Reminders:** `![Interviews](docs/screenshots/interviews.png)` *(placeholder)*
- **Chrome Extension Popup:** `![Chrome Extension](docs/screenshots/extension.png)` *(placeholder)*

---

## Known Limitations

- **Reminders editing:** The backend `PATCH /api/reminders/:id` endpoint only updates `is_completed` (text and due date cannot be edited).
- **Notes scoping:** There is no global `GET /api/notes` endpoint; notes are viewed and managed per selected application.
- **Company filter:** `GET /api/applications?company=` performs an exact case-insensitive match rather than substring search.
- **Application dropdown limit:** Interview, Notes, and Reminder selectors load up to 100 applications (the backend maximum for `limit`).

---

## Author

**Garv Yadav**
B.Tech Computer Science and Engineering
