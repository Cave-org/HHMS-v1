# HHMS API: what the front end needs from the backend

This is every call the front end makes, written as suggested REST endpoints.
The paths are a proposal: change them if you like, but keep the **inputs,
outputs and errors** the same, and the front end won't need to change.

The source of truth is the TypeScript contract in
[`src/lib/api/types.ts`](../src/lib/api/types.ts). The mock in
`src/lib/api/mock/` behaves exactly as described here, and its tests
(`*.test.ts`) are worked examples of every rule.

## Ground rules

- **JSON in, JSON out.** Uploads use `multipart/form-data`.
- **Money is a whole number of pesewas** (GH₵ 1 = 100). `360000` means GH₵ 3,600.
- **Dates are ISO strings.** `"2026-12-21"` for a day, `"2026-12-21T09:15:00Z"` for a moment.
- **Sessions use an HTTP-only, `Secure`, `SameSite=Lax` cookie.** The front end
  sends it with `credentials: "include"`. No tokens in local storage.
- **Validate every input on the server** with the rules in
  [`src/lib/validation/schemas.ts`](../src/lib/validation/schemas.ts) (or
  stricter). The browser checks too, but only to help the user.
- **Return copies of state after a change** where this document says so. The
  screens show exactly what the server returns.

### Errors

Every error is a status code plus a JSON body:

```json
{ "message": "Someone has just taken that bed. Please choose another." }
```

`message` must be safe to show to the user: no stack traces, SQL or internal ids.

| Status | Meaning in the app | What the screen does |
|---|---|---|
| 401 | Not signed in, or the session expired | Sends the person to `/login?next=…` |
| 403 | Signed in but not allowed (e.g. a student calling an office endpoint, or a student not yet approved) | Shows the message; the office shows a "staff only" screen |
| 404 | The thing doesn't exist | Shows the message |
| 409 | Clashes with the current state (bed taken, already paid…) | Shows the message |
| 422 | Input failed validation | Shows the message next to the form |
| 429 | Too many attempts | Shows the message |
| 5xx / no response | Server or network problem | Shows a generic "try again" |

## Public (no sign-in)

| Method | Path | Input | Returns |
|---|---|---|---|
| GET | `/rooms` | | `RoomListing[]` |

Rooms with which beds are free. **No names or booking details**: this is public.

## Sign-in and accounts

| Method | Path | Input | Returns | Notes |
|---|---|---|---|---|
| POST | `/auth/register` | form-data: `RegisterInput` fields + `document` file | `{ reference }` | Creates a student with status `pending_review`. Returns the same answer if the email or student ID is already registered (email that person instead). |
| POST | `/auth/login` | `{ identifier, password }` | `{ role: "student" \| "staff" }` | `identifier` is an email or student ID. Sets the session cookie. Wrong email **or** password: 401 with one generic message. Rate-limit (the mock allows 5 tries). |
| GET | `/auth/session` | | `{ role, name }` or `null` | Who is signed in. |
| POST | `/auth/logout` | | nothing | Ends the session on the server. |
| POST | `/auth/password-reset` | `{ email }` | nothing | Always 200, whether or not the account exists. Email a single-use link that expires in 30 minutes. |
| POST | `/auth/password-reset/confirm` | `{ token, password, confirm }` | nothing | 409 if the link expired or was used. Sign out other sessions afterwards. |

## Student (signed in as a student)

| Method | Path | Input | Returns |
|---|---|---|---|
| GET | `/me/dashboard` | | `DashboardSnapshot` |
| GET | `/me/rooms` | | `RoomListing[]` |
| POST | `/me/booking` | `{ roomId, bedId, agreeToRules: true }` | `DashboardSnapshot` |
| DELETE | `/me/booking` | | `DashboardSnapshot` |
| POST | `/me/payments` | `{ amount, method, phone? }` | `Payment` (status `Pending`) |
| GET | `/me/payments/:id` | | `{ payment, dashboard }` |
| POST | `/me/requests` | form-data: `category, title, details?, urgent` + optional `photo` | `MaintenanceRequest` |
| POST | `/me/requests/:id/cancel` | | `MaintenanceRequest` |
| POST | `/me/requests/:id/confirm` | `{ fixed: boolean }` | `MaintenanceRequest` |
| POST | `/me/notices/read` | `{ noticeIds: string[] }` | nothing |
| PATCH | `/me/contact` | `{ email, phone }` | `Student` |
| PUT | `/me/emergency-contact` | `{ name, relationship, phone }` | `Student` |
| PUT | `/me/notifications` | `{ email: boolean, sms: boolean }` | `Student` |
| POST | `/me/student-id` | form-data: `file` | `Student` |
| POST | `/me/password` | `{ current, password, confirm }` | nothing |
| POST | `/me/vacation-stays` | `{ startDate, endDate, reason, details? }` | `DashboardSnapshot` |
| POST | `/me/vacation-stays/:id/cancel` | | `DashboardSnapshot` |
| POST | `/me/vacation-stays/:id/payments` | `{ method, phone? }` | `Payment` (status `Pending`) |

Rules the server must enforce:

- **Booking:** only `approved` students (403 otherwise); one booking per
  semester (409); the bed must be free **at the moment of booking**, so use a
  database transaction or a unique constraint so two students can't take the same
  bed (409). A booking starts as `awaiting_payment` and holds the bed for 3 days.
- **Cancelling a booking:** only while `awaiting_payment` (409 once paid).
- **Payments:** the amount must be between the minimum and the balance (422).
  The minimum is the deposit (GH₵ 1,000) while the booking awaits payment, and
  GH₵ 100 after that. Only one `Pending` payment at a time (409).
  - `POST /me/payments` asks the provider (MoMo prompt or card page) and returns
    the payment as `Pending`.
  - The payment becomes `Successful` or `Failed` **only when the provider's
    webhook says so**. Never trust the browser on this.
  - `GET /me/payments/:id` returns the current status. The screen asks every
    4 seconds while it waits. For `Failed`, set `failureReason` to something
    the student can act on.
  - The first successful payment on an `awaiting_payment` booking confirms it.
- **Requests:** only students who live in a room (403). A student can cancel a
  request only while it's `open` and nobody is assigned (409), and can confirm or
  reopen only a `resolved` one.
- **Vacation stays:** only students living in the hall this semester (403), in
  their own bed. One active stay at a time (409; declined and cancelled ones
  don't count). Dates must fall inside the vacation period (422). The fee is
  whole weeks at the weekly rate plus leftover nights at the daily rate, with
  the leftover nights never costing more than one more week (the same
  `vacationFee()` the screens use, in `src/lib/vacation.ts`). Students can
  cancel while `requested` or `accepted`. A vacation payment is for the whole
  fee, is checked with `GET /me/payments/:id` like any other, marks the stay
  `paid` when it succeeds, and does **not** count towards semester fees (its
  `term` is the vacation's name and it carries `vacationStayId`).
- **Uploads:** photos are JPG, PNG or WebP up to 5 MB; documents are JPG, PNG or
  PDF up to 8 MB. Check the real file contents, not just the name. Store them
  privately, and serve them only to the student and staff.

## Hall office (signed in as staff)

Every office endpoint returns 403 to anyone who isn't staff. Every change
returns the whole `AdminSnapshot`, so all office screens stay in step.

| Method | Path | Input | Returns |
|---|---|---|---|
| GET | `/admin/snapshot` | | `AdminSnapshot` |
| POST | `/admin/students/:id/approve` | | `AdminSnapshot` |
| POST | `/admin/students/:id/request-changes` | `{ note }` (10 to 500 characters) | `AdminSnapshot` |
| POST | `/admin/rooms` | `{ id, floor, type, pricePerSemester, amenities[] }` | `AdminSnapshot` |
| PUT | `/admin/rooms/:roomId/beds/:bedId/service` | `{ inService: boolean }` | `AdminSnapshot` |
| POST | `/admin/bookings/:id/extend` | `{ days }` (1 to 7) | `AdminSnapshot` |
| POST | `/admin/bookings/:id/release` | | `AdminSnapshot` |
| POST | `/admin/students/:id/payment-reminder` | | `AdminSnapshot` |
| POST | `/admin/requests/:id/assign` | `{ staffId }` | `AdminSnapshot` |
| POST | `/admin/requests/:id/updates` | `{ status: "in_progress" \| "resolved", note? }` | `AdminSnapshot` |
| POST | `/admin/notices` | `{ title, body, tag, eventDate? }` | `AdminSnapshot` |
| DELETE | `/admin/notices/:id` | | `AdminSnapshot` |
| POST | `/admin/vacation-stays/:id/accept` | `{ startDate?, endDate?, note? }` | `AdminSnapshot` |
| POST | `/admin/vacation-stays/:id/decline` | `{ reason }` (6 to 300 characters) | `AdminSnapshot` |
| POST | `/admin/vacation-stays/:id/cancel` | `{ reason }` (6 to 300 characters) | `AdminSnapshot` |
| POST | `/admin/vacation-stays/:id/check-in` | | `AdminSnapshot` |
| POST | `/admin/vacation-stays/:id/check-out` | | `AdminSnapshot` |

Rules the server must enforce:

- **Approve:** not already approved (409), and the student ID must be uploaded
  and not rejected (409). Approving sets the document to `verified`.
- **Request changes:** not for approved students (409). Sets the student to
  `action_required` and shows the note on their dashboard.
- **New room:** id like `A-215`, unique (409). The number of beds follows from
  the type (1, 2 or 4). Price GH₵ 500 to GH₵ 50,000.
- **Bed out of service:** not while someone is booked into it (409).
- **Extend and release:** only `awaiting_payment` bookings (409). Extending
  counts from the later of today and the current end date.
- **Payment reminder:** only if the student owes something (409), and at most once
  every 24 hours per student (429). Send it by SMS and email.
- **Assign:** not for `resolved` or `cancelled` requests (409). Assigning sets
  the request to `in_progress` and adds "Assigned to {name} ({trade})." to its history.
- **Update:** someone must be assigned first (409). Marking it `resolved` needs
  a note of at least 4 characters (422).
- **Notices:** a new notice is unread for every student. Deleting one removes it everywhere.
  `eventDate` is optional (`YYYY-MM-DD`): the day the notice is about, like water
  off or a fire drill. It's what puts the notice on the calendars.
- **Vacation stays** move `requested` → `accepted` or `declined` → `paid` →
  `checked_in` → `checked_out`, one step at a time (409 otherwise). Accepting
  may change both dates (or neither), inside the vacation period; then keep the
  original dates in `requestedDates` and work the fee out again. Declining and
  cancelling need a reason the student sees. Cancelling works on `accepted` or
  `paid` stays only; a paid one needs a refund, so tell the office.

## Data shapes

All types are in `src/lib/domain/types.ts` (student side) and
`src/lib/domain/admin.ts` (office side), with a comment on every field. The main ones:

- `DashboardSnapshot`: `{ student, booking, room, billing, payments, requests, notices, hall }`
- `AdminSnapshot`: `{ period, dueDate, students, rooms, bookings, payments, requests, notices, staff, hall }`
- `RoomListing`: `{ id, block, floor, type, amenities, pricePerSemester, photo?, photoAlt?, beds: [{ id, label, available }] }`
- `Payment`: `{ id, date, amount, method, status: "Successful" | "Pending" | "Failed", term, failureReason?, vacationStayId? }`
- `VacationPeriod`: `{ name, opens, closes, dailyRate, weeklyRate }` (in both snapshots as `vacation`, or `null` when closed)
- `VacationStay`: `{ id, roomId, bedLabel, startDate, endDate, reason, status, requestedAt, fee: { nights, weeks, days, total }, officeNote?, requestedDates?, updates[] }`

- `Notice`: `{ id, title, body, tag, date, eventDate?, unread }` (`date` is when it was posted)

**Calendars need no endpoint.** The office calendar and the student's "Key dates"
are worked out in the browser (`src/lib/calendar.ts`) from the snapshots above:
fee due date, deposit holds, vacation stays, open repairs and notices with an
`eventDate`. A real API only has to send those fields.

The vacation rates in the sample data (GH₵ 60 a night, GH₵ 350 a week) are
placeholders: the hall office should be able to set them.

### Known limits to agree on

- The office loads everything in one call. Fine for one hall; for hundreds of
  students, we'd add paging and search to the students, payments and requests lists.
- Moving a resident out, changing their room, recording a cash payment at the
  office and editing a room's price aren't in the front end yet.
