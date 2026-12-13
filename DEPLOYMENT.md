# Mission IIT — GATE 2028: Production Deployment Guide

A step-by-step guide to deploying your personal **Mission IIT — GATE 2028** platform to **Vercel** with **Managed PostgreSQL** and **Clerk Authentication**.

---

## 1. Pre-Deployment Architecture Overview

- **Framework:** Next.js 16 (App Router) with Webpack build
- **Styling:** Tailwind CSS v4
- **ORM / Database:** Prisma 7 + PostgreSQL (Neon, Supabase, AWS RDS, etc.)
- **Authentication:** Clerk Authentication (`@clerk/nextjs`) with Google OAuth and Email
- **Storage Strategy:** Dual-mode
  - *Cloud Mode:* Authenticated sessions query and persist user state in PostgreSQL.
  - *Offline / Local Mode:* Falls back gracefully to `localStorage` when database or Clerk keys are unconfigured.
- **Access Control:** Single-user restricted deployment via `ALLOWED_USER_EMAIL`. Any other account will receive an access-restricted screen with sign-out.

---

## 2. Step 1: Provision Managed PostgreSQL Database

You can use any cloud PostgreSQL service (e.g. [Neon](https://neon.tech), [Supabase](https://supabase.com), [Railway](https://railway.app), or [Aiven](https://aiven.io)).

1. Create a new PostgreSQL database named `mission_iit_prod`.
2. Copy the pooled or direct connection string:
   ```text
   postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require
   ```
3. Run the database migration locally to initialize the schema:
   ```bash
   DATABASE_URL="your_postgres_connection_string" npm run db:deploy
   ```
   *Note: If your provider uses connection pooling (PgBouncer), run migrations against the direct connection URL.*

---

## 3. Step 2: Configure Clerk Authentication

1. Go to the [Clerk Dashboard](https://dashboard.clerk.com/).
2. Select your application (e.g. `GateMate` or create a new one).
3. Navigate to **Configure** > **SSO Connections** (or **Social Connections**):
   - Enable **Google** (and Email/Password if desired).
4. Navigate to **Developers** > **API Keys**:
   - Copy the **Publishable key** (`pk_test_...` or `pk_live_...`).
   - Copy the **Secret key** (`sk_test_...` or `sk_live_...`).

---

## 4. Step 3: Configure Environment Variables

In your Vercel project settings (**Settings** > **Environment Variables**), add the following:

| Variable | Description | Example / Instructions |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection URL | `postgresql://user:pass@host/db?sslmode=require` |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk Publishable Key | `pk_test_...` or `pk_live_...` |
| `CLERK_SECRET_KEY` | Clerk Secret Key | `sk_test_...` or `sk_live_...` |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | Route for Clerk Sign In | `/sign-in` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Route for Clerk Sign Up | `/sign-up` |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` | Redirect after sign in | `/` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` | Redirect after sign up | `/` |
| `ALLOWED_USER_EMAIL` | Personal whitelist email | `your-personal-email@gmail.com` |

> [!IMPORTANT]
> Setting `ALLOWED_USER_EMAIL` ensures that nobody else can log into or access your personal preparation data, even if they discover your website link. Unauthenticated visitors see a secure landing page, and unauthorized accounts are blocked at the server level.

---

## 5. Step 4: Deploying to Vercel

### Method A: Deploy via GitHub / GitLab (Recommended)

1. Push your repository to your private GitHub or GitLab account:
   ```bash
   git add .
   git commit -m "feat: clerk auth integration"
   git push origin main
   ```
2. Log into [Vercel](https://vercel.com) and click **Add New** > **Project**.
3. Import your repository.
4. In Project Settings:
   - **Framework Preset:** Next.js
   - **Build Command:** `npm run build`
   - **Install Command:** `npm install` (Note: `prisma generate` runs automatically via `postinstall`).
5. Open the **Environment Variables** section and paste the variables from Step 3.
6. Click **Deploy**.

### Method B: Deploy via Vercel CLI

```bash
npm i -g vercel
vercel login
vercel --prod
```

---

## 6. Step 5: Post-Deployment Smoke Test

Once deployed, perform this verification checklist on your production URL:

1. **Public Landing View:**
   - Open your site in an incognito window.
   - Verify that private dashboard data is hidden and the secure landing page is displayed with a "Sign in to Workspace" action.
2. **Personal Login:**
   - Click "Sign in to Workspace" and authenticate with your whitelisted email (`ALLOWED_USER_EMAIL`).
   - Confirm successful redirect to your personal dashboard.
3. **Personal Onboarding:**
   - On your first visit, verify that the 5-step Onboarding Wizard appears.
   - Set your target year (2028), dream institute, target AIR, daily study budget, and starter habits.
   - Click "Finish & Launch Workspace".
4. **Clean Slate Verification:**
   - Verify 0 study hours logged.
   - Verify 0 completed topics in syllabus.
   - Verify 0 streak days.
   - Verify empty state on Study Timer, Mock Tests, and Activity Chart.
5. **Feature Sanity Checks:**
   - **Study Timer:** Start timer for 10 seconds, pause, click "Save Session to Study Log". Verify session appears in Analytics and Study Activity chart updates.
   - **Daily Routine:** Check off a daily habit task, verify daily progress bar increments and streak updates.
   - **Mock Tests:** Record a test with score, totalMarks, rank, and notes. Verify area chart displays trend point.
   - **Backup & Export:** In Settings, click "Export full backup (JSON)". Verify `.json` file downloads.
   - **Data Reset Tool:** In Settings, click "Reset my progress" and verify confirmation modal warns and offers backup before resetting.

---

## 7. Troubleshooting & FAQ

### Issue: "Access Restricted: The signed-in account is not authorized"
- **Fix:** You signed in with an email different from `ALLOWED_USER_EMAIL`. Verify the exact email configured in Vercel environment variables (case-insensitive).

### Issue: Database connection timeout (`P1001` or `P1003`)
- **Fix:** Ensure your PostgreSQL provider allows inbound connections from `0.0.0.0/0` (standard for serverless like Vercel) and that `?sslmode=require` is appended to `DATABASE_URL`.

### Issue: Offline fallback
- **Info:** If `DATABASE_URL` or Clerk publishable keys are unset, the application continues operating smoothly in local mode via browser `localStorage`, ensuring your prep is never interrupted.
