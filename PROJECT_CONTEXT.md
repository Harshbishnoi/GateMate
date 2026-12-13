# Mission IIT — GATE 2028: Project Context & Architecture

This document provides a technical and operational overview of the **Mission IIT — GATE 2028** platform.

---

## 1. Project Purpose & Scope

**Mission IIT — GATE 2028** is a personal preparation, routine tracking, and productivity platform built specifically for a college student preparing for the **GATE Computer Science & Engineering (CSE) 2028** examination while balancing an ongoing college curriculum.

### Core Objectives:
1. **Syllabus Mastery:** Complete coverage of all 10 GATE CSE subjects with granular topic-level tracking.
2. **Spaced Revision:** Scientific reinforcement at 1, 7, and 21 days after completing any syllabus topic.
3. **Routine Consistency:** Managing daily habits (exercise, coding practice, reading, meditation) independently from GATE syllabus metrics.
4. **Time & Accuracy Analytics:** Tracking time spent on study vs. college commitments, and measuring question-solving accuracy.
5. **Private, Secure Deployment:** Personal single-user production deployment on Vercel backed by PostgreSQL and Google OAuth.

---

## 2. Technical Stack

- **Runtime & Framework:** Node.js 22.12+ / 24, Next.js 16 (App Router)
- **Bundler:** Webpack (`--webpack` flag)
- **Styling:** Tailwind CSS v4, custom CSS variables supporting Light & Dark themes
- **Icons & UI:** Lucide React icons, Radix UI Dialog primitives
- **Visualizations:** Recharts (responsive area charts for daily study activity and mock test score progression)
- **Database & Persistence:**
  - **Prisma ORM (v7)** targeting PostgreSQL
  - **Single JSON Document Storage:** Workspace schema stored in `Workspace.data` with optimistic concurrency versioning
  - **LocalStorage Fallback:** `localStorage` persistence for routine store (`mission-iit-routine-v1`) and offline local workspace
- **Authentication:** Clerk Authentication (`@clerk/nextjs`) with Google OAuth and Email
- **Validation:** Zod schemas for workspace, routine store, and backup file integrity
- **Test Suite:** Native Node.js test runner (`node --test`) covering recurrence, streaks, conflicts, backups, access control, and revision scheduling

---

## 3. Data Architecture & Separation of Concerns

To guarantee that routine habit tracking does not artificially inflate GATE syllabus metrics, the platform enforces strict separation:

```
┌─────────────────────────────────────────────────────────────────┐
│                      MISSION IIT WORKSPACE                      │
├───────────────────────────────┬─────────────────────────────────┤
│    GATE PREPARATION STORE     │       DAILY ROUTINE STORE       │
│  (PostgreSQL / Workspace API) │   (Local / Isolated Storage)    │
├───────────────────────────────┼─────────────────────────────────┤
│ • Study Sessions (Learn/PYQ)  │ • Habit Checklist Tasks         │
│ • Syllabus Topics Completed   │ • Daily Task Completions        │
│ • Spaced Revision Tasks       │ • Routine Category Management   │
│ • Planned Study/College Blocks│ • Daily Evening Reflections     │
│ • Mock Test Logs              │ • Habit Streaks & Rest Days     │
│ • User Profile & Budgets      │ • Habit Templates               │
└───────────────────────────────┴─────────────────────────────────┘
```

---

## 4. Single-User Protection Mechanism

Because this platform contains personal preparation notes, timetable details, and study statistics, access control is enforced at two levels:

1. **Client-Side Shielding (`components/public-landing.tsx`):**
   - Unauthenticated visitors on the cloud deployment see a clean public landing page with exam targets and a "Sign in to Workspace" button. No private dashboard views are mounted.
2. **Server-Side Whitelisting (`lib/auth.ts` & `app/api/workspace/route.ts`):**
   - When `ALLOWED_USER_EMAIL` is set in the environment, the server session check restricts access for any account that does not match.
   - The `/api/workspace` API route independently checks `isAuthorizedEmail(session.email)` and returns HTTP 401/403 for unauthorized requests.

---

## 5. Make Today Count — Daily Countdown & Mission Tracker

### Architectural Overview
- **Component:** `components/daily-mission-countdown.tsx`
- **Calculation Engine:** `lib/countdown.ts`
- **Drift-Free Countdown:**
  - Real-time calculation: `Remaining Time = Next Local Midnight − Current Time` calculated from current timestamp on each 1-second interval.
  - Guarantees zero timer drift across browser refresh, background tab switching, and OS sleep/wake cycles.
  - Automatically resets to `24:00:00` at midnight rollover without altering or resetting any persistent user records.
- **Task Harmonization:**
  - Aggregates active GATE Study Planner blocks (`data.tasks`) and active Daily Routine habits (`routine.tasks`) scheduled for today (`todayKey()`).
  - Displays total missions, completed, pending, completion percentage, and top 3 next missions prioritized by priority (`High` > `Medium` > `Low`) and time.
  - Checkbox interactions in the widget directly invoke existing update actions without duplicating logic.
- **Urgency Indicator & Dynamic Motivation:**
  - 4 visual urgency states: `Fresh Start` (≥12h left), `Stay Focused` (4h–12h left), `Final Stretch` (<4h left), and `Mission Complete` (all tasks done).
  - Contextual action-oriented motivational guidance adapted to time-of-day brackets and actual pending task counts.
- **Performance Isolation:**
  - 1-second tick updates are strictly contained within `DailyMissionCountdown`, preventing unnecessary re-renders of the parent dashboard and charts.
