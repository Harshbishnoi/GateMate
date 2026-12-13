import { dateAt, shiftDay, type Task } from "./study.ts";
import {
  isTaskScheduledOnDate,
  getCompletionKey,
  type RoutineTask,
  type RoutineTaskCompletion,
} from "./routine.ts";

export type UrgencyState = "Fresh Start" | "Stay Focused" | "Final Stretch" | "Mission Complete";

export interface CountdownTime {
  hours: number;
  minutes: number;
  seconds: number;
  formattedHours: string;
  formattedMinutes: string;
  formattedSeconds: string;
  totalSeconds: number;
  isExpired: boolean;
}

export interface UnifiedMission {
  id: string;
  source: "planner" | "routine";
  title: string;
  subtitle: string;
  durationMinutes: number;
  priority: "High" | "Medium" | "Low";
  isCompleted: boolean;
  time?: string;
  originalPlannerTask?: Task;
  originalRoutineTaskId?: string;
}

export interface TodayMissionStats {
  total: number;
  completed: number;
  pending: number;
  percentage: number;
  plannerTotal: number;
  plannerCompleted: number;
  routineTotal: number;
  routineCompleted: number;
  nextMissions: UnifiedMission[];
  allMissions: UnifiedMission[];
}

/**
 * Extracts hour, minute, second for a date in a specified IANA timezone.
 */
export function getZonedTime(now: Date, timeZone: string = "Asia/Kolkata"): {
  hour: number;
  minute: number;
  second: number;
} {
  try {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      hour12: false,
    });
    const parts = formatter.formatToParts(now);
    const map: Record<string, number> = {};
    for (const p of parts) {
      if (p.type !== "literal") {
        map[p.type] = parseInt(p.value, 10);
      }
    }
    return {
      hour: map.hour === 24 ? 0 : (map.hour ?? 0),
      minute: map.minute ?? 0,
      second: map.second ?? 0,
    };
  } catch {
    return {
      hour: now.getUTCHours(),
      minute: now.getUTCMinutes(),
      second: now.getUTCSeconds(),
    };
  }
}

/**
 * Calculates remaining time until day-end (default 24:00 midnight) using current timestamp.
 * Prevents timer drift by calculating: Target Midnight - Current Timestamp.
 */
export function calculateRemainingTime(
  now: Date,
  timeZone: string = "Asia/Kolkata",
  dayEndTime: string = "24:00"
): CountdownTime {
  const { hour, minute, second } = getZonedTime(now, timeZone);
  const currentSeconds = hour * 3600 + minute * 60 + second;

  // Determine target end-of-day in seconds
  let targetSeconds = 86400; // 24:00 midnight default
  if (dayEndTime && dayEndTime !== "24:00" && dayEndTime !== "00:00") {
    const [h, m] = dayEndTime.split(":").map(Number);
    if (!Number.isNaN(h) && !Number.isNaN(m) && h >= 0 && h <= 24 && m >= 0 && m < 60) {
      targetSeconds = h * 3600 + m * 60;
    }
  }

  let remainingSeconds = targetSeconds - currentSeconds;
  if (remainingSeconds < 0 || Number.isNaN(remainingSeconds)) {
    remainingSeconds = 0;
  }

  const hours = Math.floor(remainingSeconds / 3600);
  const minutes = Math.floor((remainingSeconds % 3600) / 60);
  const seconds = remainingSeconds % 60;

  return {
    hours,
    minutes,
    seconds,
    formattedHours: String(hours).padStart(2, "0"),
    formattedMinutes: String(minutes).padStart(2, "0"),
    formattedSeconds: String(seconds).padStart(2, "0"),
    totalSeconds: remainingSeconds,
    isExpired: remainingSeconds === 0,
  };
}

/**
 * Determines the dynamic visual urgency state based on remaining time and progress.
 */
export function getUrgencyState(
  totalSecondsRemaining: number,
  totalTasks: number,
  completedTasks: number
): {
  state: UrgencyState;
  label: string;
  description: string;
  color: string;
} {
  if (totalTasks > 0 && completedTasks >= totalTasks) {
    return {
      state: "Mission Complete",
      label: "Mission Complete",
      description: "All scheduled missions completed. Great consistency!",
      color: "#10b981", // emerald
    };
  }

  if (totalSecondsRemaining >= 12 * 3600) {
    return {
      state: "Fresh Start",
      label: "Fresh Start",
      description: "Ample hours ahead. Build early momentum.",
      color: "#635bf5", // brand indigo
    };
  }

  if (totalSecondsRemaining >= 4 * 3600) {
    return {
      state: "Stay Focused",
      label: "Stay Focused",
      description: "Prime focus window. Advance your core tasks.",
      color: "#8b5cf6", // purple
    };
  }

  return {
    state: "Final Stretch",
    label: "Final Stretch",
    description: "Evening wrap-up. Prioritize one meaningful finish.",
    color: "#f59e0b", // warm amber
  };
}

/**
 * Generates an action-oriented, contextual motivational message based on time & pending missions.
 */
export function getMotivationalMessage(
  totalSecondsRemaining: number,
  totalTasks: number,
  completedTasks: number
): string {
  // Scenario F — No tasks scheduled
  if (totalTasks === 0) {
    return "Your day is a blank page. Add your first mission to make today count.";
  }

  // Scenario E — All tasks completed
  if (completedTasks >= totalTasks) {
    const messages = [
      "Mission accomplished! You've completed today's plan.",
      "Excellent consistency. Take time to recharge.",
      "Today's goals are complete. Prepare for another great day.",
    ];
    return messages[0];
  }

  // Scenario D — Late Night (< 2 hours remaining)
  if (totalSecondsRemaining < 2 * 3600) {
    const messages = [
      "Not much time left today. Choose one small task you can finish.",
      "Even 15 minutes of revision can make today meaningful.",
      "Wrap up your day and prepare tomorrow's priorities.",
    ];
    return messages[0];
  }

  // Scenario C — Evening (2 to 7 hours remaining)
  if (totalSecondsRemaining < 7 * 3600) {
    const messages = [
      "Your day isn't over. One focused session still counts.",
      "Finish one important task before calling it a day.",
      "Less scrolling, more progress. Your next 25 minutes matter.",
    ];
    return messages[0];
  }

  // Scenario B — Afternoon (7 to 14 hours remaining)
  if (totalSecondsRemaining < 14 * 3600) {
    const messages = [
      "Your goals are waiting. Pick one task and start now.",
      "Small progress today creates big results tomorrow.",
      "Don't wait for the perfect moment. Begin your next task.",
    ];
    return messages[0];
  }

  // Scenario A — Morning (14+ hours remaining)
  const morningMessages = [
    "Your day is full of possibilities. Start your first mission now.",
    "One focused hour today can change your future.",
    "Your IIT journey begins with what you do next.",
  ];
  return morningMessages[0];
}

/**
 * Gathers and harmonizes today's tasks from both the Study Planner and Daily Routine.
 */
export function getTodayMissions(
  plannerTasks: Task[],
  routineTasks: RoutineTask[],
  routineCompletions: Record<string, RoutineTaskCompletion>,
  today: string
): TodayMissionStats {
  // 1. Planner tasks scheduled for today
  const activePlanner = plannerTasks.filter(t => t.date === today);
  const plannerMissions: UnifiedMission[] = activePlanner.map(t => ({
    id: `planner_${t.id}`,
    source: "planner",
    title: t.topic,
    subtitle: `${t.subject} · ${t.kind}`,
    durationMinutes: t.minutes,
    priority: t.kind === "Revision" || t.kind === "PYQ" ? "High" : "Medium",
    isCompleted: t.done,
    time: t.start,
    originalPlannerTask: t,
  }));

  // 2. Routine tasks scheduled for today (non-archived, non-paused, matching recurrence)
  const scheduledRoutine = routineTasks.filter(t => isTaskScheduledOnDate(t, today));
  const routineMissions: UnifiedMission[] = scheduledRoutine.map(t => {
    const record = routineCompletions[getCompletionKey(t.id, today)];
    return {
      id: `routine_${t.id}`,
      source: "routine",
      title: t.title,
      subtitle: t.categoryId ? `Habit · ${t.categoryId}` : "Daily Habit",
      durationMinutes: t.estimatedMinutes,
      priority: t.priority,
      isCompleted: record?.completed === true,
      time: t.preferredTime,
      originalRoutineTaskId: t.id,
    };
  });

  // Combine missions
  const allMissions = [...plannerMissions, ...routineMissions];

  const plannerCompleted = plannerMissions.filter(m => m.isCompleted).length;
  const routineCompleted = routineMissions.filter(m => m.isCompleted).length;

  const total = allMissions.length;
  const completed = plannerCompleted + routineCompleted;
  const pending = Math.max(0, total - completed);
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Filter pending missions and sort by priority then time
  const priorityWeight: Record<"High" | "Medium" | "Low", number> = {
    High: 3,
    Medium: 2,
    Low: 1,
  };

  const nextMissions = allMissions
    .filter(m => !m.isCompleted)
    .sort((a, b) => {
      // Prioritize High > Medium > Low
      const weightDiff = priorityWeight[b.priority] - priorityWeight[a.priority];
      if (weightDiff !== 0) return weightDiff;
      // Then by scheduled time if present
      if (a.time && b.time) return a.time.localeCompare(b.time);
      if (a.time) return -1;
      if (b.time) return 1;
      return a.durationMinutes - b.durationMinutes;
    })
    .slice(0, 3);

  return {
    total,
    completed,
    pending,
    percentage,
    plannerTotal: plannerMissions.length,
    plannerCompleted,
    routineTotal: routineMissions.length,
    routineCompleted,
    nextMissions,
    allMissions,
  };
}
