import test from "node:test";
import assert from "node:assert/strict";
import {
  isTaskScheduledOnDate,
  getTasksForDate,
  getDailyProgress,
  calculateHabitStreak,
  checkRoutineGateConflicts,
  getWeeklyOverview,
  getTimeBucket,
  getCompletionKey,
  type RoutineTask,
  type RoutineTaskCompletion,
} from "../lib/routine.ts";
import type { Task as GateTask } from "../lib/study.ts";

function createDummyTask(overrides: Partial<RoutineTask> = {}): RoutineTask {
  return {
    id: "00000000-0000-0000-0000-000000000001",
    title: "Morning Exercise",
    description: "Daily workout",
    categoryId: "health",
    estimatedMinutes: 30,
    preferredTime: "07:00",
    priority: "Medium",
    recurrenceType: "daily",
    recurrenceDays: [0, 1, 2, 3, 4, 5, 6],
    startDate: "2026-11-20",
    isPaused: false,
    isArchived: false,
    order: 1,
    createdAt: "2026-11-20T00:00:00.000Z",
    updatedAt: "2026-11-20T00:00:00.000Z",
    ...overrides,
  };
}

test("Recurrence: Daily tasks appear every day within range", () => {
  const task = createDummyTask({ recurrenceType: "daily", startDate: "2026-11-20" });
  assert.equal(isTaskScheduledOnDate(task, "2026-11-19"), false); // before start
  assert.equal(isTaskScheduledOnDate(task, "2026-11-20"), true);
  assert.equal(isTaskScheduledOnDate(task, "2026-11-21"), true);
  assert.equal(isTaskScheduledOnDate(task, "2026-11-22"), true);
});

test("Recurrence: Weekdays only appear Monday through Friday", () => {
  // 2026-11-20 is Friday (day 5)
  // 2026-11-21 is Saturday (day 6)
  // 2026-11-22 is Sunday (day 0)
  // 2026-11-23 is Monday (day 1)
  const task = createDummyTask({ recurrenceType: "weekdays", startDate: "2026-11-20" });
  assert.equal(isTaskScheduledOnDate(task, "2026-11-20"), true); // Friday
  assert.equal(isTaskScheduledOnDate(task, "2026-11-21"), false); // Saturday
  assert.equal(isTaskScheduledOnDate(task, "2026-11-22"), false); // Sunday
  assert.equal(isTaskScheduledOnDate(task, "2026-11-23"), true); // Monday
});

test("Recurrence: Weekends only appear Saturday and Sunday", () => {
  const task = createDummyTask({ recurrenceType: "weekends", startDate: "2026-11-20" });
  assert.equal(isTaskScheduledOnDate(task, "2026-11-20"), false); // Friday
  assert.equal(isTaskScheduledOnDate(task, "2026-11-21"), true); // Saturday
  assert.equal(isTaskScheduledOnDate(task, "2026-11-22"), true); // Sunday
  assert.equal(isTaskScheduledOnDate(task, "2026-11-23"), false); // Monday
});

test("Recurrence: Custom days match selected days only", () => {
  // Mon (1) and Wed (3)
  const task = createDummyTask({
    recurrenceType: "custom",
    recurrenceDays: [1, 3],
    startDate: "2026-11-20",
  });
  assert.equal(isTaskScheduledOnDate(task, "2026-11-23"), true); // Monday
  assert.equal(isTaskScheduledOnDate(task, "2026-11-24"), false); // Tuesday
  assert.equal(isTaskScheduledOnDate(task, "2026-11-25"), true); // Wednesday
});

test("Recurrence: One-time tasks match only start date", () => {
  const task = createDummyTask({ recurrenceType: "none", startDate: "2026-11-24" });
  assert.equal(isTaskScheduledOnDate(task, "2026-11-23"), false);
  assert.equal(isTaskScheduledOnDate(task, "2026-11-24"), true);
  assert.equal(isTaskScheduledOnDate(task, "2026-11-25"), false);
});

test("Recurrence: Paused or archived tasks do not appear", () => {
  const paused = createDummyTask({ isPaused: true });
  const archived = createDummyTask({ isArchived: true });
  assert.equal(isTaskScheduledOnDate(paused, "2026-11-24"), false);
  assert.equal(isTaskScheduledOnDate(archived, "2026-11-24"), false);
});

test("Completion: Recurring task completion is independent per date", () => {
  const task = createDummyTask({ id: "11111111-1111-1111-1111-111111111111", recurrenceType: "daily" });
  const completions: Record<string, RoutineTaskCompletion> = {
    [getCompletionKey(task.id, "2026-11-23")]: {
      id: getCompletionKey(task.id, "2026-11-23"),
      taskId: task.id,
      date: "2026-11-23",
      completed: true,
      completedAt: "2026-11-23T07:30:00.000Z",
    },
  };

  // Monday is completed
  const progressMon = getDailyProgress([task], completions, "2026-11-23");
  assert.equal(progressMon.completed, 1);
  assert.equal(progressMon.percentage, 100);

  // Tuesday is NOT completed (independent!)
  const progressTue = getDailyProgress([task], completions, "2026-11-24");
  assert.equal(progressTue.completed, 0);
  assert.equal(progressTue.pending, 1);
  assert.equal(progressTue.percentage, 0);
});

test("Habit Streaks: Monday-to-Saturday habit does not lose streak on Sunday", () => {
  // Monday (2026-11-16) to Saturday (2026-11-21)
  // Sunday (2026-11-22) is non-scheduled
  // Monday (2026-11-23)
  const task = createDummyTask({
    id: "22222222-2222-2222-2222-222222222222",
    recurrenceType: "custom",
    recurrenceDays: [1, 2, 3, 4, 5, 6], // Mon-Sat
    startDate: "2026-11-16",
  });

  const completions: Record<string, RoutineTaskCompletion> = {};
  // Complete every day Mon to Sat
  ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20", "2026-11-21"].forEach(d => {
    completions[getCompletionKey(task.id, d)] = {
      id: getCompletionKey(task.id, d),
      taskId: task.id,
      date: d,
      completed: true,
      completedAt: d + "T10:00:00Z",
    };
  });

  // On Sunday (2026-11-22), habit is not scheduled, streak should remain 6!
  const streakSunday = calculateHabitStreak(task, completions, "2026-11-22");
  assert.equal(streakSunday.currentStreak, 6);
  assert.equal(streakSunday.totalCompletedDays, 6);

  // Complete Monday (2026-11-23)
  completions[getCompletionKey(task.id, "2026-11-23")] = {
    id: getCompletionKey(task.id, "2026-11-23"),
    taskId: task.id,
    date: "2026-11-23",
    completed: true,
    completedAt: "2026-11-23T10:00:00Z",
  };

  const streakMonday = calculateHabitStreak(task, completions, "2026-11-23");
  assert.equal(streakMonday.currentStreak, 7);
});

test("Conflicts: Non-blocking conflict warning with GATE study session", () => {
  const routineTask = createDummyTask({
    preferredTime: "14:15",
    estimatedMinutes: 45, // 14:15 - 15:00
  });

  const gateTasks: GateTask[] = [
    {
      id: "33333333-3333-3333-3333-333333333333",
      subject: "Programming & Data Structures",
      topic: "Arrays and linked lists",
      minutes: 60,
      kind: "Learn",
      date: "2026-11-24",
      start: "14:00", // 14:00 - 15:00 (overlaps!)
      done: false,
    },
    {
      id: "44444444-4444-4444-4444-444444444444",
      subject: "Operating Systems",
      topic: "CPU scheduling",
      minutes: 30,
      kind: "Revision",
      date: "2026-11-24",
      start: "16:00", // 16:00 - 16:30 (no overlap)
      done: false,
    },
  ];

  const conflict = checkRoutineGateConflicts(routineTask, gateTasks, "2026-11-24");
  assert.equal(conflict.hasConflict, true);
  assert.match(conflict.conflictingBlock!, /Arrays and linked lists/);

  // Check no conflict when routine task is at 10:00 AM
  const noConflictTask = createDummyTask({
    preferredTime: "10:00",
    estimatedMinutes: 30,
  });
  const noConflict = checkRoutineGateConflicts(noConflictTask, gateTasks, "2026-11-24");
  assert.equal(noConflict.hasConflict, false);
});

test("Time buckets: Categorizes morning, afternoon, evening, anytime correctly", () => {
  assert.equal(getTimeBucket("07:30"), "morning");
  assert.equal(getTimeBucket("11:59"), "morning");
  assert.equal(getTimeBucket("12:00"), "afternoon");
  assert.equal(getTimeBucket("16:45"), "afternoon");
  assert.equal(getTimeBucket("17:00"), "evening");
  assert.equal(getTimeBucket("22:30"), "evening");
  assert.equal(getTimeBucket(undefined), "anytime");
});
