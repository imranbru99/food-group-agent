# Empty Plate

Empty Plate is a one-day food log drawn as a five-segment plate. For a single date, a person marks yes or no on vegetable, fruit, grain, protein, and dairy. Yes fills that segment. No leaves it empty. The segments stay the same size. The plate does not weigh food.

The GROUP_GAP job reads those five marks. It lists the groups marked no, in plate order, using the exact names vegetable, fruit, grain, protein, and dairy. If none are no, it files the sentence "Every group was marked." Every filing also includes: "This is a food log, not a deficiency test. Discuss it with a clinician."

gapEnabled is the desk flag. While it is on, jobs can file. While it is off, queueing and running GROUP_GAP refuse to file. Days already filed stay readable.

Empty Plate does not rank a day, plan a meal, take a card, send mail, accept an upload, or call a model.

Website: https://imrandev.bd

## Features

- **Five-segment plate.** Vegetable, fruit, grain, protein, and dairy are yes or no for one date. Yes fills a segment. No leaves it empty.
- **GROUP_GAP.** Lists groups marked no in plate order. If none are no, it files Every group was marked. Each filing includes the clinician disclaimer line.
- **gapEnabled.** While on, jobs can file. While off, GROUP_GAP refuses to file. Earlier filings stay readable.
- **Roles.** Admin owns gapEnabled and user deletes. Staff can correct marks and run jobs. Staff cannot delete users or edit roles.
- **Household desk.** Members mark their own days, download their own CSV, and read their own notices.
- **No meal ranking.** The desk does not plan meals, rank days, send mail, upload files, or call a model.

## Stack

Next.js 15 App Router, TypeScript, Tailwind CSS, ESLint, Prisma, SQLite, bcryptjs, and jose (HS256 httpOnly JWT). Roles are ADMIN, STAFF, and USER. No Redis.

## Setup

```bash
cd apps/food-group-agent
npm install
npx prisma db push
npx prisma db seed
npm run dev
```

Copy `.env.example` to `.env` if you are starting clean. `JWT_SECRET` must be at least 32 characters. The database file is `prisma/dev.db`.

Process the queue from the shell:

```bash
npm run jobs
```

Or use **Run due jobs** at `/admin/jobs`. Both paths run `GROUP_GAP`.

Check the seeded days after the queue has run:

```bash
npm run verify
```

## Sign-in

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@emptyplate.test | Admin12345! |
| Staff | staff@emptyplate.test | Staff12345! |
| Household | user@emptyplate.test | User12345! |

## Seed

The household account is Nia Calder. Ada Voss is the admin. Leo Park is staff.

- Thursday, 3 December 2026, "Thursday clay plate": vegetable yes, fruit no, grain yes, protein yes, dairy no. After GROUP_GAP, the filed line is `fruit, dairy`.
- Friday, 4 December 2026, "Friday full plate": vegetable, fruit, grain, protein, and dairy are all yes. After GROUP_GAP, the filed line is `Every group was marked.`

Both filings also show: This is a food log, not a deficiency test. Discuss it with a clinician.

The seed queues a pending GROUP_GAP job for each day. `gapEnabled` starts on. Staff do not hold `users.delete` or `roles.write`. The server actions that delete a user or save a role refuse anyone who is not an admin, and they refuse to place those two permissions on the STAFF role.

## Routes

Public: `/`, `/plate`, `/groups`, `/gaps`, `/about`, `/pricing`, `/journal`, `/journal/[slug]`, `/contact`, `/login`, `/register`, `/privacy`, `/terms`, `/disclaimer`, `/forbidden`, `/server-error`.

Desk: `/desk`, `/days`, `/days/new`, `/days/[id]`, `/days/[id]/edit`, `/filings`, `/notifications`, `/profile`, `/account`.

Admin: `/admin` plus days, filings, jobs, users, roles, journal, messages, notices, audit, content, media, and settings.

Day CSV: `/api/days/export`. A household account receives their own rows. Staff and admins with `export.days` receive every row. The clinician line is a column on every export.

Runtime errors render through `error.tsx` and `global-error.tsx`. There is no `/500` route.

## Contact
Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
