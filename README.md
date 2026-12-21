# Harmony Hostel Management System (HHMS)

> A platform for managing a student hostel: rooms, bookings, payments, residents and maintenance, all in one place.

![Status](https://img.shields.io/badge/status-planning-lightgrey)
![Version](https://img.shields.io/badge/version-v1-blue)

---

## About

**Harmony Hostel Management System (HHMS)** is a system that helps hostels move away from paper records, spreadsheets and scattered WhatsApp messages. It gives students an easy way to find and secure a room. Hostel management gets one place to keep track of everything.

This repository is for **HHMS v1**, the first version of the system.

---

## The Problem

Many hostels are still run by hand, which leads to:

- No clear, live view of which rooms or beds are available
- Payments that are hard to confirm and track
- Maintenance complaints that get lost or ignored
- Resident information that is scattered and hard to find

HHMS aims to solve this by bringing everything into one system.

---

## Who It's For

- **Students / Residents**: find rooms, book, pay and report issues
- **Hostel Management**: manage rooms, residents, payments and requests
- **Hostel Staff** (porters, maintenance): handle day-to-day operations

---

## What It Will Do (High-Level)

- Room and bed management
- Room booking and allocation
- Payment tracking
- Resident records
- Maintenance requests
- Announcements and notifications
- A management dashboard

> The detailed features, scope, tech stack and project structure are **still to be discussed and agreed by the team**. This README will be updated as decisions are made.

---

## Current Status

🟡 **Early development.** The landing page, sign-up, log in, the student dashboard (booking, payments, requests, notices, profile) and the hall office side (approvals, rooms and beds, bookings, fees, repairs, notices) are built on sample data. To try the office, log in as Staff with `office@harmony.example` and any password. The backend and the stack behind it are still being discussed.

---

## Getting Started

The front end runs on **Next.js** (App Router, TypeScript, Tailwind CSS), with **zod** for validation and **vitest** for tests. It uses sample data until the backend is connected. You need **Node 22** or newer.

```bash
git clone https://github.com/Cave-org/HHMS-v1.git
cd HHMS-v1
npm install
cp .env.example .env.local
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Builds the app for production |
| `npm start` | Runs the production build |
| `npm run lint` | Checks the code with ESLint |
| `npm run typecheck` | Checks the TypeScript types |
| `npm test` | Runs the unit tests |
| `npm run check` | Lint, type-check and tests together: run before every pull request |

**New to the code?** Read [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for where things live, how data moves and the security rules.

**Building the backend?** [`docs/API.md`](docs/API.md) lists every endpoint the front end needs, with inputs, outputs, errors and the rules to enforce.

---

## Contributing

- Create a new branch for any work. Don't push directly to `main`.
- Open a Pull Request and have a teammate review it before merging. CI must pass.
- Use GitHub Issues to track tasks and discussions.

The full workflow, commit style and code rules are in [`CONTRIBUTING.md`](CONTRIBUTING.md).

---

## Team

Built by the **Cave-org** team.

---

<p align="center"><i>Harmony Hostel Management System, v1</i></p>
