# How the HHMS front end is built

Read this before your first change. It explains where things live, how data
moves, and the rules that keep the app safe and hard to break.

## The stack

- **Next.js 16** (App Router, Cache Components) with **TypeScript** in strict mode
- **Tailwind CSS 4** for styling, **lucide-react** for icons
- **zod** for validation, **vitest** for unit tests

> This Next.js version changes some conventions from older ones. Check
> `node_modules/next/dist/docs/` before using an API you haven't used here.

## Folder map

```
src/
├── app/                      Routes (one folder per URL)
│   ├── (home)/               Landing page at "/"
│   ├── login/ signup/        Auth pages
│   ├── forgot-password/ reset-password/
│   ├── dashboard/            Student dashboard (all its pages share layout.tsx)
│   │   ├── (overview)/       /dashboard
│   │   ├── book/ room/ requests/ requests/[id]/ notices/ payments/ profile/ vacation/
│   │   └── error.tsx         Crash screen inside the dashboard
│   ├── admin/                Hall office (staff) side, same structure
│   │   ├── (overview)/       /admin
│   │   └── calendar/ students/ students/[id]/ rooms/ bookings/ payments/ requests/ requests/[id]/ notices/ vacation/
│   ├── error.tsx  global-error.tsx  not-found.tsx
│   └── layout.tsx            Root layout: fonts, global CSS, page progress bar
│
├── components/
│   ├── landing/              Landing page sections
│   ├── auth/                 Shared layout and styles for auth pages
│   ├── dashboard/            Dashboard screens, panels and the store
│   │   ├── DashboardStore.tsx   ← all dashboard state and actions
│   │   ├── booking/  profile/   Feature folders for bigger screens
│   │   ├── ui.ts                Shared class names (buttons, panels, inputs)
│   │   └── Skeletons.tsx        Loading placeholders
│   ├── admin/                Hall office screens and their store
│   │   ├── AdminStore.tsx       ← all office state and actions
│   │   └── ui.tsx               Table styles, ActionButton, status badges
│   ├── forms/ ui/ nav/       Shared building blocks
│
└── lib/                      No React here. Plain, testable TypeScript.
    ├── domain/types.ts       What a Student, Booking, Payment… looks like
    ├── domain/admin.ts       What the hall office sees (beds with occupants, balances…)
    ├── api/                  The data layer (see below)
    ├── validation/           zod schemas and upload rules, shared by every form
    ├── format.ts             Money and date formatting
    ├── security.ts           Safe redirects and file names
    ├── receipt.ts            Receipt text and download
    └── monitoring.ts         The one place errors are reported
```

## How data moves

```
Student screen ──► useDashboard() ──► DashboardStore ──► studentApi() ──┐
Office screen  ──► useAdmin()     ──► AdminStore     ──► adminApi()   ──┼─► adapter
                                                                         │    ├─ mock (today)
Log in / out   ──────────────────────────────────────► authApi()    ──┘    └─ http (later)
```

The office side follows exactly the same rules as the student side. Its
store exposes counts the screens share (`counts.pending`, `counts.unassigned`…),
and every change returns a fresh `AdminSnapshot`.

1. **Screens never fetch data or import sample data.** They read `data` from
   `useDashboard()` and call its actions (`pay`, `book`, `reportProblem`…).
2. **The store** (`DashboardStore.tsx`) loads everything once through
   `studentApi().getDashboard()`, and updates its state only from what the
   API returns. It's the one place to add caching or live updates later.
3. **The API contract** is `src/lib/api/types.ts` (`StudentApi`, `AdminApi`, `AuthApi`).
   Every method resolves with fresh data or rejects with an `ApiError`
   (`code` says what went wrong; `errorMessage()` turns any error into a
   message that is safe to show).
4. **The mock adapter** (`src/lib/api/mock/`) behaves like a real server: it
   validates with the same schemas, enforces the business rules, and never
   hands out references to its internal state. Its tests double as the spec
   for the backend. All three adapters share one in-memory database
   (`mock/db.ts`), so approving a student in the office lets them book on
   their dashboard in the same browser tab. Reloading the page resets it.

### Connecting the real backend

Every endpoint, with inputs, outputs and errors, is listed in [`API.md`](API.md).

1. Create `src/lib/api/http/` implementing `PublicApi`, `StudentApi`, `AdminApi` and `AuthApi`
   as plain objects of async functions (the session watcher in `index.ts` wraps each one):
   - send `credentials: "include"` so the session cookie goes with each request;
   - parse **every response** with a zod schema before trusting it;
   - map status codes to `ApiError` codes (401 → `unauthorized`,
     403 → `forbidden`, 404 → `not_found`, 409 → `conflict`,
     422 → `validation`, 429 → `rate_limited`, network failure → `network`).
2. Choose it in `src/lib/api/index.ts` when `NEXT_PUBLIC_DATA_SOURCE` says so.
3. Add the API's origin to `connect-src` in `next.config.ts`.

No screen should need to change. If one does, the contract is missing something:
change `types.ts` first, then the mock and its tests.

## Previewing every state

In development, a yellow **Dev preview** box in the dashboard switches the
mock between: resident, booked but deposit unpaid, approved with no room,
waiting for approval, and needs a new document. It never appears in production.

The preview remembers who is signed in (in the browser's local storage, key
`hhms.mockSession`), so a reload keeps you signed in. With nobody stored, it
starts signed in as the student, Ama. Sample data itself resets on reload.

Mock-only test inputs:

| To see… | Do this |
|---|---|
| The hall office | Log in as **Staff** with `office@harmony.example` and any password |
| The "staff only" screen | Log in as a student, then open `/admin` |
| An expired session | Log out, then open `/dashboard` directly: you're sent to log in and brought back |
| A payment waiting for approval | Pay with Mobile Money: it settles after a few seconds |
| A declined payment | Pay with Mobile Money using the number `0249999999` |
| Vacation stays | As the student, open **Vacation stay** and request dates; then log in as staff in the same tab and open **Vacation stays** |
| The calendar | Log in as staff and open **Calendar**. Post a notice with a "Happens on" date and it appears there and in the student's **Key dates** |
| Office quick search | As staff, press **Ctrl+K** (⌘K on a Mac) or the search box in the top bar. Try a name, student ID or `A-204` |
| Wrong password / rate limiting | Log in with the password `incorrect` (6 times to hit the limit) |
| Expired reset link | Open `/reset-password?token=expired-reset-token-0000` |
| Valid reset link | Open `/reset-password?token=abcdefghijklmnopqrstuvwxyz` |
| Wrong current password | Use `incorrect` as the current password in Profile |

## Rules that keep it safe

The browser is never the security boundary: the backend must enforce every
rule below again. These front-end rules stop mistakes early and make attacks harder.

- **Validate every input with a schema from `src/lib/validation/`.** Never
  write one-off regexes in a component. The backend should run the same schemas.
- **Money is integer pesewas** everywhere. Convert only at the input
  (`cedisToPesewas`) and the display (`formatCedis`).
- **No `dangerouslySetInnerHTML`**, no building HTML strings, no `eval`. React
  escapes text for you; keep it that way.
- **Redirects from the URL go through `safeInternalPath()`** (stops open
  redirects to phishing sites). After sign-in, `landingPath()` also keeps
  students out of `/admin` links and staff out of `/dashboard` links.
- **Uploads go through `checkUpload()`** with a rule from `upload.ts`. The
  server must still check the real file contents and store uploads privately.
- **Errors shown to users come from `errorMessage()`.** Never show raw error
  text: it can leak internals.
- **Auth messages never reveal whether an account exists** (same message for
  a wrong email or password; password reset always says "if an account exists").
- **Secrets never go in `NEXT_PUBLIC_` variables** or in the repo. Copy
  `.env.example` to `.env.local`.
- **Security headers** (CSP, frame blocking, HSTS…) live in `next.config.ts`.
  If you add an outside service (fonts, analytics, a CDN), add its origin
  to the CSP on purpose, never by loosening `default-src`.

### What the backend must do (not possible in the browser)

- Protect `/admin` for hall staff only, and check the staff role on every
  office API call. `login()` returns the role only to pick the landing page.
- Protect `/dashboard` and every API route with a server-side session check
  (HTTP-only, `Secure`, `SameSite=Lax` cookie); add `proxy.ts` to redirect
  signed-out users to `/login?next=…`.
- Hash passwords (Argon2id or bcrypt), rate-limit login and reset requests,
  expire reset links (30 minutes, single use) and sign out other sessions after a reset.
- Re-check every rule the mock enforces (approval before booking, deposit
  minimums, balance limits, bed availability in a transaction so two students
  can't book the same bed).
- Confirm payments from the provider's webhook, never from the browser.
- Store uploads outside the web root, scan them, and serve them only to staff.

## Before you open a pull request

```bash
npm run check   # lint + type-check + unit tests
npm run build   # catches prerendering problems the other checks can't
```

CI runs the same checks on every pull request (`.github/workflows/ci.yml`).
See `CONTRIBUTING.md` for branches, commits and reviews.
