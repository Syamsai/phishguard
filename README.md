# PhishGuard

**A web app for phishing awareness and URL risk analysis.**

Users submit suspicious URLs and get a risk rating. They can also take security-awareness quizzes and compete on a leaderboard. Admins manage users, submissions, domain allow/block lists, training material and quizzes.

> This repository is the **frontend**. During development the API (`/api/v1`) is mocked with [Mock Service Worker](https://mswjs.io/), so the whole app runs in the browser with no backend.

## Features

### Users
- **Register and log in.**
- **Dashboard** with total scans, average risk score, quizzes completed and passed, a risk-score trend chart and recent scans.
- **Analyze URL.** Submit a URL and get a risk level: `SAFE`, `LOW`, `MEDIUM`, `HIGH` or `CRITICAL`. The mock analyzer checks for:
  - domains on the blacklist (always `CRITICAL`)
  - raw IP addresses used as hosts
  - suspicious top-level domains
  - URL shorteners
  - too many subdomains
  - typosquatting of well-known brands
  - homoglyph or non-ASCII characters
- **History.** Past submissions, each with its own detail page.
- **Quizzes.** Phishing-awareness quizzes with an explanation for each answer.
- **Leaderboard** ranked by total quiz score.

### Admins
Admin pages are behind a route guard:
- Dashboard
- Users
- Submissions, with export
- Domain whitelist and blacklist
- Training materials
- Quiz management
- Audit log

## Tech stack

| Area | Tools |
|---|---|
| UI | React 18, TypeScript, Tailwind CSS 3, shadcn-style components, Lucide icons |
| Routing | React Router 6 (lazy-loaded routes) |
| Data and state | TanStack Query, Zustand |
| Forms | React Hook Form and Zod |
| Charts | Recharts |
| Mock API | MSW 2 |
| Build | Vite 6 |

## Getting started

```bash
npm install
npm run dev          # http://localhost:5173 (MSW starts automatically in dev)
```

Demo accounts. These are mock data from `src/mocks/data.ts` and exist only in the browser:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@phishguard.io` | `admin1234` |
| User | `sarah@company.com` | `password1234` |

| Script | Description |
|---|---|
| `npm run dev` | Start the dev server with the mock API |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build |

## Project structure

```
src/
├── pages/        # login, register, dashboard, analyze, history, quizzes, leaderboard
│   └── admin/    # dashboard, users, submissions, domains, materials, quizzes, audit
├── components/
│   ├── layout/   # app shell, header, sidebar, admin guard
│   ├── shared/   # risk badge, signal list, stat card, pagination, ...
│   └── ui/       # button, card, dialog, input, select, tabs, ...
├── hooks/        # queries.ts: TanStack Query hooks for every endpoint
├── stores/       # authStore, uiStore (Zustand)
├── mocks/        # MSW handlers and seed data
├── lib/          # API client, utilities, Zod validators
├── types/        # shared TypeScript types
└── router.tsx    # route table with lazy loading
```

## Roadmap

- Connect to a real backend API in place of MSW.
- Add unit tests and an ESLint configuration. The `test` and `lint` scripts exist, but there are no test files yet and ESLint is not installed.
