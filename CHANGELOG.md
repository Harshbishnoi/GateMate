# Mission IIT — GATE 2028: Changelog

All notable changes and milestones for the **Mission IIT — GATE 2028** project.

---

## [1.4.0] — 2026-11-26: Clerk Authentication Integration

### Added
- **Clerk Authentication (`@clerk/nextjs`):**
  - Integrated Clerk authentication supporting Google OAuth, email authentication, and secure session management.
  - Added Next.js 16 `proxy.ts` exporting `clerkMiddleware()` with route matchers.
  - Configured `<ClerkProvider>` inside `app/layout.tsx` with graceful fallback for offline environments.
  - Implemented `/sign-in` and `/sign-up` catch-all pages wrapped with `<Suspense>`.
  - Added Clerk interactive auth controls: `<SignInButton>`, `<SignOutButton>`, and `<UserButton>`.
- **Server-Side Session & Whitelist Verification:**
  - Migrated `/api/workspace` route to verify Clerk sessions via `getCurrentUserSession()` using `auth()` and `currentUser()`.
  - Mapped Clerk `userId` to the existing Prisma `Workspace.owner` column, preserving data structure.
  - Maintained single-user whitelist protection via `ALLOWED_USER_EMAIL` across page entry and API handlers.
- **Dependency Cleanup:**
  - Removed deprecated `next-auth` and deleted obsolete `app/api/auth/[...nextauth]` route handler.
  - Updated environment templates (`.env.example`) and deployment guide (`DEPLOYMENT.md`).

---

## [1.3.0] — 2026-11-25: Make Today Count — Daily Countdown & Motivational Task Tracker

### Added
- **Make Today Count Dashboard Widget (`components/daily-mission-countdown.tsx`):**
  - Prominent dashboard widget positioned at the top of the Overview view beneath the welcome header.
  - Subtitle: "Every second is an opportunity to move closer to your goal."
- **Live Daily Countdown Engine (`lib/countdown.ts`):**
  - Real-time countdown to next local midnight (`Remaining Time = Next Local Midnight − Current Time`).
  - Drift-free timestamp calculation on every 1-second interval, resilient to browser refresh, tab switching, and OS sleep/wake cycles.
  - Timezone-aware with user's configured timezone (default: `Asia/Kolkata`).
  - Never displays negative values or NaN; automatic rollover to 24:00:00 when a new day arrives without altering persistent historical data.
  - Optional custom day-end selector (e.g. 10:00 PM, 11:00 PM, Midnight) saved in local preferences.
- **Harmonized Today's Missions Tracking:**
  - Aggregates tasks from both the Study Planner (`data.tasks`) and Daily Routine habits (`routine.tasks`).
  - Displays Total, Completed, Pending, and Completion Percentage with category breakdown.
- **Contextual Motivational Messages:**
  - Dynamic messages tailored to remaining time brackets (Morning, Afternoon, Evening, Late Night) and completion states (All Completed, No Tasks Scheduled).
- **Dynamic Urgency Indicator:**
  - 4 calm, motivating urgency states: `Fresh Start`, `Stay Focused`, `Final Stretch`, and `Mission Complete`.
- **Top 3 Next Missions Preview:**
  - Interactive task preview card showing upcoming pending missions sorted by priority (`High` > `Medium` > `Low`) and time, with 1-click completion toggle.
- **Quick Action Buttons:**
  - Quick access buttons: `Start Studying` (Timer), `View Tasks` (Planner), `Add Task` (Modal), and `Plan Tomorrow` (Next Day Planner).
- **Automated Test Suite:**
  - Added 5 automated unit tests in `tests/countdown.test.ts` (bringing total test count to 20/20 passing tests).

---

## [1.2.0] — 2026-11-24: Production Readiness, Demo Data Cleanup & Personal Launch

### Added
- **Zero-Demo Initial State:**
  - Cleaned all sample study hours, mock sessions, fake test scores, and dummy tasks from initial state.
  - New user accounts start with pristine metrics: 0 study hours, 0 completed topics, 0 mock tests, 0 streak days.
- **Personal Onboarding Wizard (`components/onboarding-dialog.tsx`):**
  - 5-step interactive wizard configuring Target Exam (GATE 2028), Target AIR, Dream Institute, Timezone, daily weekday/Sunday study budgets, weak subjects, and starter habits.
- **Study Timer (`components/study-timer.tsx`):**
  - Dual-mode stopwatch and 25m/50m Pomodoro timer with drift-free tracking.
  - "Save Session to Study Log" feature persisting focus sessions directly into the user's workspace.
- **Mock Test Tracker (`components/mock-test-tracker.tsx`):**
  - Performance log for full-length and subject mock tests (score, total marks, percentage, rank/percentile, notes).
  - Recharts historical area chart tracking test score progression over time.
- **Study Resources & Backlog Manager (`components/study-resources.tsx`):**
  - Recommended standard textbooks for all 10 GATE CSE subjects.
  - Direct portal shortcuts (GATE Overflow, NPTEL, GeeksforGeeks).
  - Backlog manager identifying overdue tasks from previous dates with 1-click "Reschedule to Today" action.
- **Data Backup & Export Tools (`lib/backup.ts`):**
  - Full application state JSON export (`exportWorkspaceAsJson`).
  - Study sessions CSV export (`exportStudySessionsAsCsv`) for Excel/Sheets analysis.
  - Zod-validated JSON backup restoration (`validateBackupFile`).
- **Single-User Access Control:**
  - `ALLOWED_USER_EMAIL` environment variable support in `lib/auth.ts` and `lib/auth-user.ts`.
  - NextAuth server-side sign-in block for non-whitelisted emails.
  - Server-side 403 check in `/api/workspace`.
- **Public Landing Page (`components/public-landing.tsx`):**
  - Secure landing screen displayed to unauthenticated visitors on cloud deployments, shielding private study logs and habits.
- **Production Verification Test Suite (`tests/production.test.ts`):**
  - 5 automated unit tests verifying clean initial state, backup validation, access control, and spaced revision scheduling.
- **Production Documentation:**
  - Added `DEPLOYMENT.md`, `PROJECT_ROADMAP.md`, `PROJECT_CONTEXT.md`, and updated `.env.example` & `README.md`.

### Changed
- `components/dashboard.tsx`:
  - Added new navigation links: `Study Timer`, `Mock Tests`, `Resources & Backlog`.
  - Added empty-state view to Study Activity chart when 0 sessions are logged.
  - Added Settings section for User Profile review, JSON/CSV exports, JSON backup import, and safe progress reset.
  - Integrated `OnboardingDialog` when `data.onboarded` is false.
- `lib/study.ts`:
  - Extended `workspaceSchema` with `mockTests`, `profile`, and `onboarded` flags.
  - Updated `emptyWorkspace()` to return 0 sessions, 0 tasks, and default preferences.
- `components/use-workspace.ts`:
  - Set default fallback state to `emptyWorkspace()`.
- `components/use-routine.ts`:
  - Initialized tasks to `[]` for a fresh personal routine slate.
  - Added `resetRoutine()` and `importRoutineStore()` callbacks.

---

## [1.1.0] — 2026-11-24: Daily Routine & Habit Tracker

### Added
- Dedicated `/daily-routine` page and navigation view.
- Custom daily task checklist with priorities, estimated durations, and categories.
- Task recurrence engine (daily, weekdays, weekends, custom days, one-time).
- Time-of-day bucketing (Morning, Afternoon, Evening, Anytime).
- Independent habit streaks with rest-day protection.
- Schedule conflict detection against GATE study sessions.
- Evening reflection journal.
- 10 automated unit tests for routine engine in `tests/routine.test.ts`.

---

## [1.0.0] — 2026-11-20: Mission IIT Initial Release

### Added
- GATE CSE syllabus tracker (10 subjects, 100+ topics).
- Spaced repetition algorithm (1, 7, 21 days review blocks).
- Study planner with separate weekday and Sunday budgets.
- Analytics dashboard with 7-day and 30-day views.
- Practice & PYQ logger with accuracy calculations.
- Dual-mode offline storage with Google OAuth cloud sync via Prisma.
