# CloudDesk

> Enterprise-grade **IT Incident & Ticket Management System** built with the **MERN** stack (MongoDB, Express.js, React, Node.js) for the **Frigga Cloud Labs** Software Developer Intern technical assessment.

![Stack](https://img.shields.io/badge/Stack-MERN-3b82f6?style=flat-square)
![Frontend](https://img.shields.io/badge/Frontend-React%2018%20%2B%20Vite%20%2B%20Tailwind-7c3aed?style=flat-square)
![Backend](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express%20%2B%20Mongoose-10b981?style=flat-square)
![Testing](https://img.shields.io/badge/Tests-Jest%20%2B%20Supertest-f59e0b?style=flat-square)

---

## Table of Contents

- [Project Overview](#project-overview)
- [Problem Statement](#problem-statement)
- [Proposed Solution](#proposed-solution)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Folder Structure](#folder-structure)
- [Database Design](#database-design)
- [REST API Reference](#rest-api-reference)
- [Environment Variables](#environment-variables)
- [MongoDB Atlas Setup](#mongodb-atlas-setup)
- [Local Development Setup](#local-development-setup)
- [Testing](#testing)
- [Security Measures](#security-measures)
- [Screenshots](#screenshots)
- [Code0 AI Development Experience](#code0-ai-development-experience)
- [Known Limitations](#known-limitations)
- [Future Improvements](#future-improvements)
- [Author](#author)

---

## Project Overview

**CloudDesk** is a modern full-stack IT Incident and Ticket Management System enabling employees to report technical issues and IT administrators to triage, assign, prioritize, track, and resolve them through a clean, responsive SaaS interface.

All statistics, charts, ticket listings, comments, and audit trails are persisted in **MongoDB** and served through a validated, role-protected **REST API**.

---

## Problem Statement

Growing engineering and cloud operations teams frequently track internal IT incidents across fragmented chat threads, emails, and spreadsheets. This causes:

- Missed or duplicated incident reports
- Lack of clear ownership and priority visibility
- No structured resolution notes or audit trail
- Weak visibility into open workload and resolution progress

---

## Proposed Solution

CloudDesk provides a single, role-aware platform where:

- **Employees** can submit structured tickets, monitor progress, update eligible open tickets, and collaborate through comments.
- **Administrators** can view all incidents, assign tickets to workspace users, update priority and lifecycle status, record resolution notes, manage registered users, and inspect real-time MongoDB analytics.

---

## Key Features

- **Authentication & RBAC:** JWT authentication, `bcryptjs` password hashing, strict role-based authorization (`employee` vs `admin`), protected API and frontend routes, and privilege-escalation prevention on public registration.
- **Interactive Dashboard:** Real-time MongoDB aggregation metrics (total, open, in-progress, resolved, high-priority/critical), status distribution donut chart, priority distribution bar chart, recent tickets feed, and quick ticket creation.
- **Ticket Management:** Create, view, edit, and delete (admin-only with confirmation dialog) tickets with auto-generated unique ticket numbers (`CD-1001`, `CD-1002`, ...), search, status/priority/category filters, creation-date sorting, and pagination.
- **Ticket Details & Audit Trail:** Full description, badges, assignee display, resolution notes, threaded comments, and automatic activity history timeline for every lifecycle event.
- **User Management (Admin):** View all registered accounts, filter by role, inspect ticket creation/assignment counts, and assign tickets to users.
- **Profile & Security:** Update display name and change password with current-password verification.
- **Enterprise UI/UX:** Linear/Vercel-inspired dark & light themes, deep navy surfaces with blue/violet accents, collapsible sidebar, mobile slide-over drawer, skeleton loaders, empty states, error states, error boundary, accessible forms, and toast notifications.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router v6, Axios, Lucide React, Recharts, React Hot Toast |
| **Backend** | Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `cors`, `helmet`, `express-rate-limit`, `dotenv` |
| **Database** | MongoDB Atlas (Mongoose ODM) |
| **Testing** | Jest, Supertest, `mongodb-memory-server` (isolated in-memory test DB) |

---

## System Architecture

```mermaid
flowchart LR
    subgraph Client["Frontend (React + Vite + Tailwind)"]
        UI["Pages & Reusable Components"]
        CTX["AuthContext & ThemeContext"]
        AX["Centralized Axios Instance"]
        UI --> CTX --> AX
    end

    subgraph Server["Backend (Node.js + Express)"]
        MW["Helmet, CORS, Rate Limit, Auth & RBAC Middleware"]
        VAL["express-validator Request Validation"]
        RT["Express Routes (/api/*)"]
        CTRL["Controllers"]
        SVC["Services (Business Logic)"]
        ERR["Centralized Error Handler"]
        MW --> VAL --> RT --> CTRL --> SVC
        CTRL --> ERR
    end

    subgraph DB["MongoDB Atlas"]
        USERS[("Users Collection")]
        TICKETS[("Tickets Collection")]
        COUNTERS[("Counters Collection")]
    end

    AX -- "REST JSON + Bearer JWT" --> MW
    SVC -- "Mongoose ODM" --> USERS
    SVC -- "Mongoose ODM" --> TICKETS
    SVC -- "Atomic $inc Sequence" --> COUNTERS
```

---

## Folder Structure

```text
CloudDesk/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/         # Avatar, ConfirmDialog, EmptyState, ErrorBoundary, ErrorState, LoadingSpinner, Logo, Modal, ProtectedRoute, Skeleton, ThemeToggle
│   │   │   ├── dashboard/      # DashboardCard, PriorityChart, RecentTickets, StatusChart
│   │   │   ├── layout/         # AppLayout, AuthLayout, Navbar, Sidebar
│   │   │   └── tickets/        # ActivityTimeline, PriorityBadge, StatusBadge, TicketComments, TicketFilters, TicketFormModal, TicketTable
│   │   ├── context/            # AuthContext, ThemeContext
│   │   ├── hooks/              # useAuth, useDebounce, useTheme
│   │   ├── pages/              # DashboardPage, LoginPage, NotFoundPage, ProfilePage, RegisterPage, TicketDetailsPage, TicketsPage, UsersPage
│   │   ├── services/           # api, authService, dashboardService, ticketService, userService
│   │   ├── utils/              # constants, formatters
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config/             # database.js
│   │   ├── controllers/        # authController, dashboardController, ticketController, userController
│   │   ├── middleware/         # authMiddleware, errorMiddleware, rateLimitMiddleware, roleMiddleware, validationMiddleware
│   │   ├── models/             # Counter, Ticket, User
│   │   ├── routes/             # authRoutes, dashboardRoutes, ticketRoutes, userRoutes
│   │   ├── scripts/            # seed.js (optional local dev seed)
│   │   ├── services/           # authService, dashboardService, ticketService, userService
│   │   ├── utils/              # apiError, apiResponse, asyncHandler, constants, tokenUtils
│   │   ├── validators/         # authValidators, ticketValidators
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/                  # auth.test.js, dashboard.test.js, setup.js, tickets.test.js
│   ├── .env.example
│   └── package.json
├── docs/
│   └── CODE0_USAGE.md
├── .gitignore
├── package.json
└── README.md
```

---

## Database Design

### `User` Collection
- `name` (String, required, 2–80 chars)
- `email` (String, required, unique, lowercase, validated)
- `password` (String, required, min 8 chars, `select: false`, hashed via `bcryptjs`)
- `role` (String, enum: `employee` | `admin`, default `employee`)
- `createdAt`, `updatedAt` (timestamps)
- **Indexes:** unique `email`, `{ role: 1, createdAt: -1 }`

### `Ticket` Collection
- `ticketNumber` (String, unique, auto-generated `CD-1001`, `CD-1002`, ...)
- `title` (String, required, 3–160 chars)
- `description` (String, required, 10–5000 chars)
- `category` (Enum: `Hardware` | `Software` | `Network` | `Cloud` | `Security` | `Other`)
- `priority` (Enum: `Low` | `Medium` | `High` | `Critical`, default `Medium`)
- `status` (Enum: `Open` | `In Progress` | `Resolved` | `Closed`, default `Open`)
- `createdBy` (ObjectId → `User`, required)
- `assignedTo` (ObjectId → `User`, nullable)
- `comments` (Embedded array: `author`, `body`, `createdAt`)
- `activityHistory` (Embedded array: `action`, `description`, `performedBy`, `meta`, `createdAt`)
- `resolutionNotes` (String, max 3000 chars)
- `createdAt`, `updatedAt` (timestamps)
- **Indexes:** unique `ticketNumber`, `{ createdBy: 1, createdAt: -1 }`, `{ assignedTo: 1, status: 1 }`, `{ status: 1, priority: 1, createdAt: -1 }`, `{ category: 1, createdAt: -1 }`, `{ createdAt: -1 }`

### `Counter` Collection
- Atomic `$inc` sequence document used by the `Ticket` pre-validate hook to guarantee collision-free unique ticket numbers even under concurrent creation.

---

## REST API Reference

All endpoints return a consistent JSON envelope:

```json
{
  "success": true,
  "message": "Descriptive message",
  "data": { }
}
```

### System
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API and MongoDB connection health check |

### Authentication
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public (rate-limited) | Register a new `employee` account (ignores client `role`) |
| `POST` | `/api/auth/login` | Public (rate-limited) | Authenticate user and return signed JWT |
| `GET` | `/api/auth/me` | Protected | Fetch currently authenticated user |
| `PATCH` | `/api/auth/profile` | Protected | Update authenticated user's full name |
| `PATCH` | `/api/auth/password` | Protected | Change password after verifying current password |

### Tickets
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/tickets` | Protected | Create a new ticket |
| `GET` | `/api/tickets` | Protected | List tickets (search, filter, sort, pagination; scoped to owner for employees) |
| `GET` | `/api/tickets/:id` | Owner / Admin | Get full ticket details, comments, and activity history |
| `PATCH` | `/api/tickets/:id` | Owner (limited) / Admin | Update ticket fields (employees cannot edit closed/resolved or change status/priority/assignee) |
| `DELETE` | `/api/tickets/:id` | Admin only | Permanently delete a ticket |
| `POST` | `/api/tickets/:id/comments` | Owner / Admin | Append a comment and log activity |
| `PATCH` | `/api/tickets/:id/assign` | Admin only | Assign or unassign a ticket |
| `PATCH` | `/api/tickets/:id/status` | Admin only | Update lifecycle status and resolution notes |

### Dashboard & Users
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/dashboard/stats` | Protected | MongoDB aggregation stats (global for admins, personal for employees) |
| `GET` | `/api/users` | Admin only | List registered users with ticket counts (optional `?role=` filter) |

---

## Environment Variables

### Backend (`server/.env`)

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/clouddesk?retryWrites=true&w=majority
JWT_SECRET=<generate-a-long-random-secret>
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
RATE_LIMIT_AUTH_MAX=20

# Optional: only used when running `npm run seed` manually in dev
SEED_ADMIN_EMAIL=
SEED_ADMIN_PASSWORD=
SEED_EMPLOYEE_EMAIL=
SEED_EMPLOYEE_PASSWORD=
```

### Frontend (`client/.env`)

```env
VITE_API_URL=http://localhost:5000/api
```

Copy the provided `.env.example` files and fill in real values locally. **Never commit `.env` files.**

---

## MongoDB Atlas Setup

1. Sign in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create a free **M0** cluster.
2. Under **Database Access**, create a database user with read/write access and save the password securely.
3. Under **Network Access**, add your current IP address (or `0.0.0.0/0` temporarily only for demo/testing deployments).
4. Click **Connect → Drivers** and copy the SRV connection string.
5. Paste it into `server/.env` as `MONGODB_URI`, replacing `<password>` and adding `/clouddesk` as the database name.

---

## Local Development Setup

### Prerequisites
- Node.js 18+ (LTS recommended)
- npm 9+
- MongoDB Atlas URI (or local MongoDB running on `mongodb://127.0.0.1:27017/clouddesk`)

### 1. Clone & Install

```bash
git clone https://github.com/Rudra-learner/CloudDesk.git
cd CloudDesk
npm run install:all
```

### 2. Configure Environment

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Fill in `MONGODB_URI` and a strong `JWT_SECRET` (for example, generated via `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`).

### 3. (Optional) Seed Sample Data

Set `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_EMPLOYEE_EMAIL`, and `SEED_EMPLOYEE_PASSWORD` in `server/.env`, then run:

```bash
npm run seed
```

### 4. Start Backend & Frontend

In terminal 1:
```bash
npm run dev:server
```

In terminal 2:
```bash
npm run dev:client
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`
- Health Check: `http://localhost:5000/api/health`

### 5. Build Frontend for Production

```bash
npm run build:client
```

---

## Testing

The backend test suite uses **Jest**, **Supertest**, and **mongodb-memory-server** so tests always run against an isolated in-memory MongoDB instance and **never** touch your development or production database.

```bash
npm test
```

For coverage report:
```bash
npm --prefix server run test:coverage
```

Covered scenarios:
- Health endpoint check
- User registration & privilege-escalation rejection
- Duplicate email rejection (`409`) and weak password rejection (`400`)
- Login success & invalid credentials (`401`)
- Unauthenticated access rejection (`401`)
- Profile update & password change with current password verification
- Ticket creation with unique auto-generated `ticketNumber`
- Invalid ticket data & invalid MongoDB ObjectId handling (`400`)
- Missing ticket record (`404`)
- Search, filtering, and role-scoped ticket retrieval
- Employee vs Administrator RBAC enforcement (`403`)
- Ticket assignment, status updates, resolution notes, and deletion
- Comments authorization and creation
- Real MongoDB aggregation accuracy for dashboard statistics
- Admin-only user listing with password omission
- Out-of-range pagination rejection (`400`) and literal regex escaping in search queries
- Non-existent assignee rejection (`404`), blocking employee edits on `Resolved` tickets (`403`), admin reopening of `Closed` tickets, and no-op status update audit protection

---

## Security Measures

- **Passwords:** Hashed with `bcryptjs` (salt rounds: 10); excluded via Mongoose `select: false` and `toJSON` transforms.
- **JWT:** Signed with issuer verification (`clouddesk-api`), configurable expiration, and user existence re-check on every protected request.
- **RBAC:** Enforced server-side via middleware and service-level ownership checks. Public registration hardcodes `role: 'employee'`.
- **Headers & CORS:** `helmet` security headers and configurable `CLIENT_URL` CORS allowlist.
- **Rate Limiting:** `express-rate-limit` on authentication routes and general `/api` routes.
- **Validation & Sanitization:** `express-validator` on every route, escaped regex search queries, and 1 MB JSON body limit.
- **Safe Error Handling:** Centralized error middleware hides internal stack traces when `NODE_ENV=production`.

---

## Screenshots

### Login Page
![CloudDesk Login Page](docs/Screenshots/login.png)

### Administrator Dashboard (Global Analytics)
![CloudDesk Admin Dashboard](docs/Screenshots/admin-dashboard.png)

### Employee Dashboard (Personal Scope)
![CloudDesk Employee Dashboard](docs/Screenshots/employee-dashboard.png)

### Tickets Management (Search, Filters, Sort & Pagination)
![CloudDesk Tickets List](docs/Screenshots/tickets.png)

### Ticket Details, Resolution Notes & Activity History
![CloudDesk Ticket Details](docs/Screenshots/ticket-details.png)

### Create New Ticket Modal
![CloudDesk Create Ticket Modal](docs/Screenshots/create-ticket-modal.png)

### User Management (Admin Only)
![CloudDesk User Management](docs/Screenshots/users.png)

### Profile & Security Settings
![CloudDesk Profile Page](docs/Screenshots/profile.png)

---

## Code0 AI Development Experience

All five required **Code0 (CodeZero) VS Code extension** activities — application architecture, backend API audit, MongoDB schema/index review, React component review, and edge-case test generation — have been executed and documented with independent verification, accepted improvements, and rejected suggestions in [`docs/CODE0_USAGE.md`](docs/CODE0_USAGE.md).

---

## Known Limitations

- JWT is stored in browser `localStorage` for straightforward SPA deployment across separate frontend/backend origins; for strict enterprise XSS hardening, migrating to `HttpOnly` + `SameSite` cookies is recommended.
- Ticket attachments (file uploads) and email/Slack notifications are not included in this release.
- Role promotion from `employee` to `admin` is performed via database/seed script rather than a public API for security.

---

## Future Improvements

- `HttpOnly` refresh-token rotation and cookie-based auth option
- Real-time ticket updates via Socket.IO / WebSockets
- File attachments stored in AWS S3 / Cloudflare R2
- Email alerts on assignment, comments, and status transitions
- SLA tracking timers and escalation rules
- Frontend component tests with Vitest + React Testing Library

---

## Author

**Rudra Narayan Sahu**  
GitHub: [@Rudra-learner](https://github.com/Rudra-learner)  
Repository: [github.com/Rudra-learner/CloudDesk](https://github.com/Rudra-learner/CloudDesk)
