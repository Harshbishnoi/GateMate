<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Mission IIT — GATE 2028: Engineering & Architectural Rules

1. **Incremental Updates:** Always extend the existing architecture. Never rebuild, replace, or drop existing features, routes, or database tables.
2. **Data Model Integrity:**
   - GATE preparation records (study sessions, topics, spaced review tasks, mock tests) are stored in the user's workspace schema (`lib/study.ts`).
   - Everyday habits and routines are managed in the isolated routine store (`lib/routine.ts`) to avoid inflating GATE study hours or syllabus completion.
3. **Drift-Free Timers & Live Clocks:**
   - Always calculate remaining or elapsed time by comparing the current timestamp (`new Date()`) against target milestones (e.g. Next Local Midnight). Never rely on decrementing stored state counters.
4. **Isolated Timer Rendering:**
   - Keep 1-second countdown tickers isolated inside dedicated leaf widgets (`DailyMissionCountdown`) so that parent dashboard pages with heavy charts and lists do not needlessly re-render every second.
5. **Single-User Access Security:**
   - Enforce single-user whitelist protection via `ALLOWED_USER_EMAIL` at the Clerk server session and API route levels. Unauthenticated visitors must only see the public landing screen.

