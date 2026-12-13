# Mission IIT — GATE 2028

A comprehensive personal preparation, daily routine, habit tracking, and productivity management platform tailored for the **GATE Computer Science & Engineering (CSE) 2028** examination.

---

## 🌟 Key Features

- **Make Today Count Widget:** Real-time drift-free countdown to local midnight, dynamic urgency indicator, contextual motivational guidance, combined mission progress, and quick action buttons.
- **Personal Onboarding Wizard:** Interactive 5-step configuration for target year (2028), target AIR, dream IIT, study budgets, weak subjects, and starter habits.
- **GATE Syllabus Tracker:** Complete tracking across all 10 GATE CSE subjects (Algorithms, Data Structures, DBMS, OS, Networks, Theory of Computation, Compiler Design, Computer Organization & Architecture, Digital Logic, Engineering Mathematics & General Aptitude).
- **Spaced Revision Engine:** Automatically schedules review sessions at **1, 7, and 21 days** after checking off any syllabus topic.
- **Daily Study Planner:** Dual daily time budgets for Monday–Saturday college days and Sundays, with separate scheduling for college lectures and GATE study blocks.
- **Study Timer:** Integrated stopwatch and 25m/50m Pomodoro timer with drift-free tracking and direct "Save to Study Log" persistence.
- **Daily Routine & Habit Tracker:** Fully customizable checklist with daily/weekly recurrence, time-of-day bucketing (Morning, Afternoon, Evening, Anytime), habit streaks with rest-day protection, and evening reflections.
- **Mock Test Tracker:** Performance logger recording test scores, percentage, percentile, rank, and notes with an interactive Recharts score progression chart.
- **Study Resources & Backlog Manager:** Standard textbook catalog (CLRS, K&R, Silberschatz, etc.), direct portal links (GATE Overflow, NPTEL), and 1-click overdue task rescheduling.
- **Analytics & Accuracy Breakdown:** 7-day and 30-day focus time graphs, questions attempted, overall accuracy, and identification of weak subjects and topics.
- **Data Safety & Backup:** 1-click full JSON workspace backup export/import, CSV study session export, and a safe zero-progress reset modal.
- **Single-User Access Control:** Enforces single-user deployment via `ALLOWED_USER_EMAIL` with server-side protection and a public landing screen shielding private data.

---

## 🚀 Quick Start (Local Development)

### Prerequisites

- Node.js 22.12+ or Node.js 24
- npm 10+

### Installation & Run

```bash
# 1. Install dependencies
npm install

# 2. Run test suite
npm test

# 3. Start local development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

> [!NOTE]
> In local development without environment variables configured, the application runs in **offline mode**, using browser `localStorage` to persist your workspace and routines.

---

## 🌐 Production Deployment (Vercel + PostgreSQL)

For complete deployment instructions, see the comprehensive [DEPLOYMENT.md](file:///H:/GATE/DEPLOYMENT.md) guide.

### Summary:

1. Provision a PostgreSQL database (e.g. [Neon](https://neon.tech) or [Supabase](https://supabase.com)).
2. Configure Clerk authentication in the [Clerk Dashboard](https://dashboard.clerk.com).
3. Configure environment variables in Vercel:
   - `DATABASE_URL`
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`
   - `NEXT_PUBLIC_CLERK_SIGN_IN_URL` (`/sign-in`)
   - `NEXT_PUBLIC_CLERK_SIGN_UP_URL` (`/sign-up`)
   - `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` (`/`)
   - `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` (`/`)
   - `ALLOWED_USER_EMAIL` (your personal email address)
4. Apply migrations: `npm run db:deploy`
5. Deploy project on Vercel with Next.js preset.

---

## 🧪 Testing & Verification

```bash
# Run automated test suite (20 unit tests)
npm test

# Run TypeScript type check
npm run typecheck

# Test production build
npm run build
```

---

## 📚 Project Documentation

- [Deployment Guide](file:///H:/GATE/DEPLOYMENT.md)
- [Project Roadmap & Status](file:///H:/GATE/PROJECT_ROADMAP.md)
- [Project Architecture Context](file:///H:/GATE/PROJECT_CONTEXT.md)
- [Changelog](file:///H:/GATE/CHANGELOG.md)
- [Environment Template](file:///H:/GATE/.env.example)
