# CampusBuzz

**Your Campus. Every Event. One Platform.**

CampusBuzz is a production-ready College Event Management Platform. Students discover events, register instantly, receive announcements, and manage campus activities. Administrators organize events, track registrations, publish announcements, and view analytics from a polished SaaS dashboard.

---

## Features

### Students
- Register / login with email verification and password reset
- Browse, search, and filter campus events
- Event detail pages with seats, deadlines, and status
- One-tap registration and cancellation
- QR code check-in for every registration
- Announcements feed
- Calendar view
- Profile management with avatar upload

### Administrators
- Full event CRUD with banner uploads
- Registration management
- Announcement publishing
- User role management
- Analytics dashboard with charts

### Platform
- Role-based access (student / admin)
- Supabase Auth + PostgreSQL + Storage + RLS
- Dark mode, responsive UI, loading skeletons, empty states
- Docker support and Vercel-ready deployment

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 15 (App Router), TypeScript, Tailwind CSS, Framer Motion |
| UI | shadcn-style components, Lucide icons, Sonner toasts |
| Forms | React Hook Form + Zod |
| Data | TanStack Query-ready API routes + Server Actions |
| Backend | Next.js Route Handlers & Server Actions |
| Database | Supabase PostgreSQL |
| Auth | Supabase Auth (JWT sessions) |
| Storage | Supabase Storage |
| Charts | Recharts |
| Deploy | Vercel / Docker |

---

## Architecture

```
Presentation (app/, components/, features/)
        ↓
Application (actions/, hooks/)
        ↓
Domain (services/, types/, validations/)
        ↓
Infrastructure (lib/supabase/, PostgreSQL, Storage, Auth)
```

- UI never queries the database directly
- Services own Supabase access
- Server Actions wrap mutations with Zod validation
- Middleware enforces session + role gates

---

## Database Schema (ER)

```
profiles 1──* events
profiles 1──* registrations
profiles 1──* announcements
events   1──* registrations
```

**Tables:** `profiles`, `events`, `registrations`, `announcements`

**Key constraints**
- `registrations (event_id, user_id)` unique
- Atomic `register_for_event` / `cancel_registration` RPCs
- Seat counters maintained by triggers
- Row Level Security on all tables

Full SQL: [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql)

---

## Folder Structure

```
app/                  # Routes (marketing, auth, student, admin, api)
components/           # UI primitives, branding, layout, shared
features/             # Feature UI (auth, events, registrations, ...)
actions/              # Server Actions
services/             # Business logic + Supabase
lib/supabase/         # Browser, server, middleware, admin clients
lib/validations/      # Zod schemas
types/                # Shared TypeScript types
supabase/migrations/  # SQL schema + RLS
```

---

## Setup Guide

### 1. Prerequisites
- Node.js 20+
- A [Supabase](https://supabase.com) project

### 2. Install

```bash
npm install
cp .env.example .env.local
```

### 3. Environment variables

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 4. Database

1. Open Supabase → SQL Editor
2. Run `supabase/migrations/001_initial_schema.sql`
3. Confirm storage buckets `event-banners` and `avatars` exist

### 5. Auth settings (Supabase Dashboard)

- Enable Email provider
- Set Site URL to `http://localhost:3000`
- Add redirect URLs:
  - `http://localhost:3000/auth/callback`
  - `http://localhost:3000/reset-password`

### 6. Create an admin

1. Register a normal student account in the app
2. In SQL Editor:

```sql
update public.profiles
set role = 'admin'
where email = 'your-admin@college.edu';
```

### 7. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## API Documentation

All authenticated endpoints require a Supabase session cookie.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/events` | List/filter events (`search`, `category`, `availability`, `page`) |
| GET | `/api/registrations` | Current user registrations (`scope=all` for admin) |
| GET | `/api/announcements` | Published announcements (`scope=all` for admin) |
| GET | `/api/analytics` | Admin analytics summary |

Mutations use Server Actions in `actions/` (auth, events, registrations, announcements, profile, storage).

---

## Deployment

### Vercel

1. Push the repo to GitHub
2. Import in Vercel
3. Add the same environment variables
4. Set `NEXT_PUBLIC_APP_URL` to your production URL
5. Update Supabase Auth redirect URLs for production
6. Deploy

### Docker

```bash
docker compose up --build
```

Requires `.env.local` with Supabase credentials.

---

## Security

- Zod validation on every mutation
- Middleware route protection by role
- Supabase RLS policies on all tables
- Atomic registration RPC prevents overbooking
- Unique constraint blocks duplicate registrations
- Secrets only in environment variables
- Storage policies scoped by role / user folder

---

## Brand

- **Primary** `#4F46E5`
- **Secondary** `#2563EB`
- **Accent** `#06B6D4`
- Typography: Inter
- Logo: `components/branding/logo.tsx` + `public/logo/campusbuzz.svg`

---

## Future Enhancements

- Email confirmation templates for registrations
- Certificate generation after attendance
- Push notifications
- Multi-campus tenancy
- Waitlists for full events

---

## License

Built for an internship selection challenge. Use and adapt as needed.
