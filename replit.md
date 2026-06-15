# Ahmed Elmasry Academy

A full educational business operating system for a mathematics teacher — covers student management, subscriptions, payments, lessons, attendance, exams, homework, CRM leads, feature flags, announcements, and an owner analytics dashboard.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/academy run dev` — run the frontend (Vite)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — session secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite, Tailwind CSS v4, shadcn/ui, wouter, TanStack Query
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec at `lib/api-spec/openapi.yaml`)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — source of truth for all API contracts
- `lib/api-client-react/src/generated/` — generated hooks and Zod schemas (do not edit manually)
- `lib/db/src/schema/` — all 14 Drizzle schema files
- `artifacts/academy/src/pages/` — all 18 frontend pages
- `artifacts/academy/src/components/layout.tsx` — sidebar nav layout
- `artifacts/academy/src/lib/auth.tsx` — AuthProvider and useAuth hook
- `artifacts/api-server/src/routes/` — all route handlers (mounted in index.ts)
- `artifacts/academy/src/index.css` — theme (deep navy primary, amber secondary)

## Architecture decisions

- **Contract-first API**: OpenAPI spec drives both backend Zod validators and frontend React Query hooks via Orval codegen. Never write fetch calls by hand.
- **Password hashing**: SHA-256 + static salt "academy_salt" (simple, functional for MVP — upgrade to bcrypt for production).
- **Auth**: JWT-based, token stored in React context (in-memory, not persisted — refreshes log out the user).
- **Feature flags**: Stored in DB (`feature_flags` table), toggleable from the Settings > Features page at runtime.
- **Roles**: owner / assistant / parent / student — checked on every protected API route.

## Product

- **Landing page**: Public-facing page with hero, stats, grade showcase, plans pricing, announcements.
- **Dashboard**: Stats cards, revenue chart, attendance summary, activity feed, subscription breakdown.
- **Students**: Full CRUD, student detail page with tabs for attendance/results/payments/subscriptions.
- **Subscriptions & Payments**: Manage enrollments, verify payments (approve/reject).
- **Lessons**: Video library (YouTube / Telegram / upload) per grade.
- **Attendance**: Take attendance per lesson with Present/Absent/Late toggles; view history.
- **Exams & Results**: Create exams, enter results, view pass/fail per student.
- **Homework**: Assign homework per grade with due dates.
- **CRM Leads**: Kanban pipeline (New → Contacted → Interested → Trial → Paid → Lost).
- **Announcements**: Broadcast messages to all / students / parents, with pin support.
- **Feature Flags**: Toggle platform capabilities live.
- **User Management**: Create and manage staff accounts.

## Seed credentials

- **Owner**: `ahmed@academy.com` / `admin123`
- **Assistant**: `sara@academy.com` / `pass123`
- **Students**: `mohamed@student.com` / `pass123` (and others)

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after changing `openapi.yaml`.
- Mutation hooks like `useUpdateLead`, `useUpdateFeatureFlag` do NOT take path params at init — pass `{ id, data }` or `{ key, data }` directly to `.mutate()`.
- `useListExams`, `useListExamResults`, `useListHomework` take params as first arg directly (not `{ params: {...} }`).
- `BulkAttendanceInput` expects `{ lessonId, date, records[] }` where each record only has `{ studentId, status }`.
- The shared proxy routes all traffic on `/api` to the API server — never hardcode ports.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
