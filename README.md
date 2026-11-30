# Orbit — Client portal for freelancers & VA agencies

A multi-user web app for tracking clients, tasks and billable hours, with a one-click weekly client
update. Every user signs in and sees **only their own data**, enforced by Postgres Row Level Security.

**Stack:** Next.js 15 (App Router, Server Components, **Server Actions**, middleware, route groups) · TypeScript · Tailwind CSS · **Supabase Auth** + Postgres + RLS (`@supabase/ssr`) · Claude API (optional) · Vercel

## Features

- Email + password sign-up and login, sessions in secure cookies, protected routes via middleware
- **Try the demo** button that signs into a shared sample workspace and seeds it with data
- Clients with contact details, hourly rate and active/paused status
- Tasks per client (To do → In progress → Done), due dates and overdue flags
- Time logging with per-client and weekly billable totals
- Weekly client update email: drafted by Claude, with a template fallback

## Architecture

| Piece | Where |
|---|---|
| Session refresh + route guard | `middleware.ts`, `lib/supabase/middleware.ts` |
| Server-side Supabase client (runs as the user) | `lib/supabase/server.ts` |
| Auth actions (login, sign-up, demo) | `app/login/actions.ts` |
| Data mutations (Server Actions) | `app/(app)/actions.ts` |
| Pages (Server Components) | `app/(app)/dashboard`, `app/(app)/clients`, `app/(app)/clients/[id]` |
| Forms (`useActionState`, `useFormStatus`) | `components/*Form.tsx` |
| Schema + RLS policies | `supabase/schema.sql` |

### Security

- The app only uses the **publishable** Supabase key. Every query runs as the signed-in user.
- **RLS policies** on `clients`, `tasks` and `time_entries`: `auth.uid() = owner_id`. Inserting a task or time entry also requires that the user owns the referenced client.
- Server-side validation in every Server Action. `getUser()` re-verifies the session on the server, and the `?next=` redirect only allows internal paths.

## Setup

1. Supabase → SQL Editor: run `supabase/schema.sql`.
2. Supabase → Authentication → Sign In / Providers → Email: turn off **Confirm email** for instant demo sign-ups (optional).
3. Supabase → Authentication → Users → **Add user** (auto-confirm) for the demo account.
4. Copy `.env.example` to `.env.local` and fill it in.
5. `npm install` → `npm run dev`

## Built with AI

Built with Claude as an AI pair-programmer: product direction, UI design and review by me; code drafted and
iterated with Claude.
