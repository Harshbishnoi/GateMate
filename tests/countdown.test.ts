import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateRemainingTime,
  getUrgencyState,
  getMotivationalMessage,
  getTodayMissions,
} from "../lib/countdown.ts";
import { type Task } from "../lib/study.ts";
import { type RoutineTask, type RoutineTaskCompletion } from "../lib/routine.ts";

test("Live Countdown: Calculates remaining time accurately without negative or NaN", () => {
  // 10:00:00 AM IST (14 hours left until midnight 24:00)
  const morningDate = new Date("2026-11-25T04:30:00.000Z"); // 10:00 AM IST
  const morningRes = calculateRemainingTime(morningDate, "Asia/Kolkata", "24:00");

  assert.equal(morningRes.hours, 14);
  assert.equal(morningRes.minutes, 0);
  assert.equal(morningRes.seconds, 0);
  assert.equal(morningRes.formattedHours, "14");
  assert.equal(morningRes.formattedMinutes, "00");
  assert.equal(morningRes.formattedSeconds, "00");
  assert.equal(morningRes.isExpired, false);
  assert.equal(Number.isNaN(morningRes.totalSeconds), false);

  // 11:59:59 PM IST (1 second left until midnight)
  const lateNightDate = new Date("2026-11-25T18:29:59.000Z"); // 23:59:59 IST
  const lateNightRes = calculateRemainingTime(lateNightDate, "Asia/Kolkata", "24:00");

  assert.equal(lateNightRes.hours, 0);
  assert.equal(lateNightRes.minutes, 0);
  assert.equal(lateNightRes.seconds, 1);
  assert.equal(lateNightRes.formattedHours, "00");
  assert.equal(lateNightRes.formattedMinutes, "00");
  assert.equal(lateNightRes.formattedSeconds, "01");
  assert.equal(lateNightRes.totalSeconds, 1);
  assert.equal(lateNightRes.isExpired, false);
});

test("Live Countdown: Supports custom day-end times (e.g. 10:00 PM / 22:00)", () => {
  // 08:30:00 PM IST (20:30) with day-end at 22:00 -> 1 hour 30 min left
  const eveningDate = new Date("2026-11-25T15:00:00.000Z"); // 20:30 IST
  const res = calculateRemainingTime(eveningDate, "Asia/Kolkata", "22:00");

  assert.equal(res.hours, 1);
  assert.equal(res.minutes, 30);
  assert.equal(res.seconds, 0);
  assert.equal(res.totalSeconds, 5400);

  // If time is past day-end (22:30 IST), clamps to 0 and isExpired
  const pastDate = new Date("2026-11-25T17:00:00.000Z"); // 22:30 IST
  const pastRes = calculateRemainingTime(pastDate, "Asia/Kolkata", "22:00");

  assert.equal(pastRes.hours, 0);
  assert.equal(pastRes.minutes, 0);
  assert.equal(pastRes.seconds, 0);
  assert.equal(pastRes.totalSeconds, 0);
  assert.equal(pastRes.isExpired, true);
});

test("Urgency Indicator: Correctly categorizes urgency states", () => {
  // 1. Mission Complete when all tasks are done
  const complete = getUrgencyState(3600, 5, 5);
  assert.equal(complete.state, "Mission Complete");

  // 2. Fresh Start when >= 12h left
  const fresh = getUrgencyState(14 * 3600, 5, 1);
  assert.equal(fresh.state, "Fresh Start");

  // 3. Stay Focused when between 4h and 12h left
  const focused = getUrgencyState(6 * 3600, 5, 2);
  assert.equal(focused.state, "Stay Focused");

  // 4. Final Stretch when < 4h left
  const finalStretch = getUrgencyState(2 * 3600, 5, 3);
  assert.equal(finalStretch.state, "Final Stretch");
});

test("Motivational Messages: Covers all requested scenarios", () => {
  // Scenario F — No tasks scheduled
  const noTasks = getMotivationalMessage(10 * 3600, 0, 0);
  assert.match(noTasks, /blank page/);

  // Scenario E — All tasks completed
  const allDone = getMotivationalMessage(10 * 3600, 4, 4);
  assert.match(allDone, /Mission accomplished/);

  // Scenario D — Late night (< 2h left)
  const lateNight = getMotivationalMessage(1.5 * 3600, 4, 2);
  assert.match(lateNight, /Not much time left today/);

  // Scenario C — Evening (2h - 7h left)
  const evening = getMotivationalMessage(5 * 3600, 4, 2);
  assert.match(evening, /Your day isn't over/);

  // Scenario B — Afternoon (7h - 14h left)
  const afternoon = getMotivationalMessage(10 * 3600, 4, 1);
  assert.match(afternoon, /Your goals are waiting/);

  // Scenario A — Morning (14+ hours left)
  const morning = getMotivationalMessage(16 * 3600, 4, 0);
  assert.match(morning, /possibilities/);
});

test("Missions Harmonization: Combines Study Planner & Routine tasks accurately", () => {
  const today = "2026-11-25";

  const plannerTasks: Task[] = [
    {
      id: "p1",
      date: today,
      kind: "Learn",
      subject: "Algorithms",
      topic: "Greedy Algorithms",
      minutes: 60,
      done: true,
    },
    {
      id: "p2",
      date: today,
      kind: "Revision",
      subject: "Discrete Math",
      topic: "Graph Theory Review",
      minutes: 30,
      done: false,
    },
    {
      id: "p3",
      date: "2026-11-26", // Tomorrow, must be excluded
      kind: "Practice",
      subject: "OS",
      topic: "CPU Scheduling",
      minutes: 45,
      done: false,
    },
  ];

  const routineTasks: RoutineTask[] = [
    {
      id: "r1",
      title: "Morning Exercise",
      description: "",
      categoryId: "health",
      estimatedMinutes: 30,
      priority: "Medium",
      recurrenceType: "daily",
      recurrenceDays: [0, 1, 2, 3, 4, 5, 6],
      startDate: "2026-01-01",
      isPaused: false,
      isArchived: false,
      order: 1,
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-01-01T00:00:00Z",
    },
    {
      id: "r2",
      title: "Coding Practice",
      description: "",
      categoryId: "coding",
      estimatedMinutes: 45,
      priority: "High",
      recurrenceType: "daily",
      recurrenceDays: [0, 1, 2, 3, 4, 5, 6],
      startDate: "2026-01-01",
      isPaused: false,
      isArchived: false,
      order: 2,
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-01-01T00:00:00Z",
    },
  ];

  const completions: Record<string, RoutineTaskCompletion> = {
    [`r1_${today}`]: {
      id: `r1_${today}`,
      taskId: "r1",
      date: today,
      completed: true,
      completedAt: "2026-11-25T08:00:00Z",
    },
  };

  const stats = getTodayMissions(plannerTasks, routineTasks, completions, today);

  // Total scheduled today: 2 planner (p1, p2) + 2 routine (r1, r2) = 4
  assert.equal(stats.total, 4);
  assert.equal(stats.plannerTotal, 2);
  assert.equal(stats.routineTotal, 2);

  // Completed: p1 (done: true) + r1 (completed: true) = 2
  assert.equal(stats.completed, 2);
  assert.equal(stats.plannerCompleted, 1);
  assert.equal(stats.routineCompleted, 1);

  // Pending: 4 - 2 = 2
  assert.equal(stats.pending, 2);
  assert.equal(stats.percentage, 50);

  // Next missions preview: High priority should come first
  assert.equal(stats.nextMissions.length, 2);
  // Both p2 (Revision -> High) and r2 (High) are high priority
  assert.ok(stats.nextMissions.every(m => !m.isCompleted));
});
