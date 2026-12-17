# Contributing to HHMS

Thanks for helping build Harmony. This page is the short version of how we
work. For how the code is organised, read [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Setup

```bash
git clone https://github.com/Cave-org/HHMS-v1.git
cd HHMS-v1
npm install            # Node 22 or newer
cp .env.example .env.local
npm run dev            # http://localhost:3000
```

The app runs on sample data until the backend is connected. Log in with any
student ID or email and any password to open the dashboard.

## Everyday workflow

1. **Pull `main` and branch off it.** Never commit straight to `main`.
   Name branches by type: `feat/booking-receipts`, `fix/pay-dialog-rounding`,
   `chore/update-deps`, `docs/api-contract`.
2. **Keep changes small and focused.** One feature or fix per pull request.
3. **Run the checks before you push:**
   ```bash
   npm run check
   npm run build
   ```
4. **Open a pull request** with what changed, why, and screenshots for UI
   changes. Link the issue it closes.
5. **Get one teammate's approval** and a green CI run before merging.
   Use "Squash and merge".

## Commit messages

We use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(dashboard): add request detail page
fix(payments): stop part payments below the minimum
refactor(api): move sample data into the mock adapter
test(validation): cover Ghana phone formats
docs: explain how to connect the backend
```

## Code rules

- **TypeScript strict, no `any`.** If a type is hard to write, the data shape
  probably belongs in `src/lib/domain/types.ts`.
- **Screens get data from `useDashboard()`**, never from `fetch()` or sample data.
- **Every form validates with a schema** from `src/lib/validation/`. Add new
  rules there, with tests.
- **New logic in `src/lib/` comes with tests** next to it (`*.test.ts`).
- **Money is integer pesewas.** Dates are ISO strings. Format only for display.
- **Accessible by default:** real `<button>`/`<a>`/`<label>`, `aria-label` on
  icon-only buttons, errors linked with `aria-describedby`, visible focus.
- **No secrets in the repo.** Use `.env.local`; never prefix a secret with `NEXT_PUBLIC_`.
- **Write copy for students:** plain words, sentence case, buttons say what
  they do ("Pay deposit", not "Submit").

## Reporting a security problem

Don't open a public issue. Message the team lead directly with the details
so it can be fixed before it's public.
