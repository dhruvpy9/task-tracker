# Tracker

A private task and phase tracker for a team of 1–3 people. It is built with Next.js 16 (App Router), Tailwind v4 and Supabase (Postgres, Auth, Realtime, RLS).

Views: **Today**, **Pending**, **Phases** and **Completed**. Changes sync live between teammates.

## Setup

### 1. Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. **Authentication → Sign In / Providers → Email:** turn **off** "Allow new users to sign up".
3. **Authentication → Users → Add user:** create one user per teammate (email and password, auto-confirm).
4. **SQL Editor:** run `supabase/migrations/20261214000000_schema.sql`.
5. Run `supabase/seed.sql`. It contains no sample data, only the two team profiles:

   | Email | Name |
   | --- | --- |
   | heisdhruv7@gmail.com | Dhruv |
   | jadengomindes@gmail.com | Jaden Sir |

   - A `profiles` row is what grants database access.
   - The script is idempotent: emails without an auth user are skipped, and existing profiles are left untouched.

The app starts empty. Create your first phase on the **Phases** tab and add tasks from there or from **Today**.

To add a teammate later:

1. Create their auth user.
2. Add a line for them to `seed.sql` and re-run it.
3. Add their email to `ALLOWED_EMAILS`.

### 2. Environment

```bash
cp .env.example .env.local
```

| Variable | What it is |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project Settings → API → URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project Settings → API → anon/public key |
| `ALLOWED_EMAILS` | Comma-separated emails allowed to sign in (server-only) |

### 3. Run

```bash
npm install
npm run dev
```

### 4. Deploy (Vercel)

1. Import the repo into Vercel.
2. Add the three env vars above.
3. Deploy. No other configuration is needed.

## How access is enforced

Access is checked in two independent layers.

1. **App layer:** `src/proxy.ts` (Next 16's name for middleware) runs on every request.
   - It calls `supabase.auth.getUser()`, which is verified by Supabase Auth.
   - Any session whose email is not in `ALLOWED_EMAILS` is signed out and sent to `/login`.
   - The login server action applies the same check before signing in.
2. **Database layer:** every RLS policy calls `is_team_member()`.
   - This is a `SECURITY DEFINER` function that checks whether `auth.uid()` has a row in `profiles`.
   - Only an admin can create profiles, so an account outside the team sees nothing, even with the anon key.
   - `anon` has no table or RPC access at all.

## Data rules (enforced in Postgres)

- **Delay reason:** a task can only be `delayed` with a non-blank `delay_reason`. The check constraint uses `char_length(btrim(...)) > 0`. In the UI, choosing **Delayed** always opens the "Why is this delayed?" sheet.
- **Completion fields:** `completed_at` and `completed_by` are set by a trigger when a task is completed, and cleared when it is reopened. `completed_by` is only taken from `auth.uid()` when a user is signed in, so seed and SQL-editor inserts can set it explicitly.
- **`updated_at`:** maintained by a trigger.
- **Moving open tasks:** `move_open_tasks(from, to)` moves every unfinished task from one phase to another. It checks team membership, and `anon` cannot execute it.

## View rules

- **Today:**
  - Unfinished tasks that are pinned (`is_today`) or due today, plus tasks completed today.
  - Today is calculated in the viewer's local time zone.
  - Pinned tasks completed on earlier days drop off.
- **Needs attention:** tasks that are `delayed`, or past their due date and not completed.

## Resetting data

To wipe all tasks and phases but keep `profiles`, so access for the team stays intact, run this in the SQL Editor:

```sql
begin;
delete from public.tasks;
delete from public.phases;
commit;
```

## Deployment notes

- **Keep `cacheComponents` and `partialPrefetching` off** in `next.config.ts`.
  - With them on, Vercel's routing has no fallback from a per-segment prefetch (`/tasks.segments/….segment.rsc`) to the route's `.rsc`.
  - Client-side navigation could then land on Vercel's `404: NOT_FOUND`, while a full page load still worked.
  - The app loads all its data in the browser, so it gains nothing from those features.
- **The `(app)` layout must always render `{children}`.**
  - Loading and error states live inside each page (`usePageGate`).
  - Never swap the page out of the layout.
- **Installable (PWA):** the app ships `manifest.webmanifest`, icons in `public/icons/`, and standalone display, so "Add to Home Screen" runs it like a native app.

## Keyboard (desktop)

| Key | Action |
| --- | --- |
| `N` | New task (uses the current view's defaults) |
| Right-click a status ring | Status menu (long-press on touch) |
| `Esc` | Close the sheet or menu |
| `⌘/Ctrl + Enter` | Save in a sheet |

## Project layout

```
supabase/migrations/   schema, triggers, RLS, realtime
supabase/seed.sql      team profiles (Dhruv, Jaden)
src/proxy.ts           auth gate (getUser + ALLOWED_EMAILS)
src/lib/store.tsx      data store: initial load, realtime, optimistic updates with rollback
src/lib/ui.tsx         sheet state, person filter, N shortcut
src/app/(app)/         Today, Pending (/tasks), Phases, Completed
src/components/        shell, tasks, phases, ui primitives
```
