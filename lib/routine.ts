import { z } from "zod";
import { dateAt, shiftDay, todayKey, type Task as GateTask } from "./study.ts";

export const priorityLevels = ["Low", "Medium", "High"] as const;
export type Priority = typeof priorityLevels[number];

export const recurrenceTypes = ["none", "daily", "weekdays", "weekends", "custom"] as const;
export type RecurrenceType = typeof recurrenceTypes[number];

export const routineCategorySchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(60),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  icon: z.string().min(1),
  isDefault: z.boolean().optional(),
});
export type RoutineCategory = z.infer<typeof routineCategorySchema>;

export const routineTaskSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(1).max(140),
  description: z.string().max(500).default(""),
  categoryId: z.string().min(1),
  estimatedMinutes: z.number().int().min(1).max(1440).default(30),
  preferredTime: z.string().regex(/^([01][0-9]|2[0-3]):[0-5][0-9]$/).optional(),
  priority: z.enum(priorityLevels).default("Medium"),
  recurrenceType: z.enum(recurrenceTypes).default("daily"),
  recurrenceDays: z.array(z.number().int().min(0).max(6)).default([1, 2, 3, 4, 5]),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  reminder: z.string().max(100).optional(),
  isPaused: z.boolean().default(false),
  isArchived: z.boolean().default(false),
  order: z.number().int().default(0),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type RoutineTask = z.infer<typeof routineTaskSchema>;

export const routineCompletionSchema = z.object({
  id: z.string(), // key: taskId_date
  taskId: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  completed: z.boolean(),
  completedAt: z.string(),
});
export type RoutineTaskCompletion = z.infer<typeof routineCompletionSchema>;

export const dailyReflectionSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  accomplished: z.string().default(""),
  wentWell: z.string().default(""),
  improveTomorrow: z.string().default(""),
  learnedToday: z.string().default(""),
  updatedAt: z.string(),
});
export type DailyReflection = z.infer<typeof dailyReflectionSchema>;

export const routineTemplateSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  description: z.string(),
  tasks: z.array(routineTaskSchema.omit({ id: true, createdAt: true, updatedAt: true })),
});
export type RoutineTemplate = z.infer<typeof routineTemplateSchema>;

export const routineStoreSchema = z.object({
  version: z.number().int().default(1),
  tasks: z.array(routineTaskSchema),
  completions: z.record(z.string(), routineCompletionSchema), // taskId_date => completion
  categories: z.array(routineCategorySchema),
  reflections: z.record(z.string(), dailyReflectionSchema), // date => reflection
  templates: z.array(routineTemplateSchema).default([]),
});
export type RoutineStore = z.infer<typeof routineStoreSchema>;

export const defaultCategories: RoutineCategory[] = [
  { id: "health", name: "Health & Fitness", color: "#10b981", icon: "Activity", isDefault: true },
  { id: "gate", name: "GATE Preparation", color: "#6366f1", icon: "GraduationCap", isDefault: true },
  { id: "college", name: "College", color: "#f59e0b", icon: "School", isDefault: true },
  { id: "coding", name: "Coding & Development", color: "#3b82f6", icon: "Code2", isDefault: true },
  { id: "reading", name: "Reading", color: "#8b5cf6", icon: "BookOpen", isDefault: true },
  { id: "growth", name: "Personal Growth", color: "#ec4899", icon: "Sparkles", isDefault: true },
  { id: "productivity", name: "Productivity", color: "#14b8a6", icon: "CheckCircle2", isDefault: true },
  { id: "other", name: "Other", color: "#64748b", icon: "Layers", isDefault: true },
];

export function getDefaultStarterTasks(today: string): RoutineTask[] {
  const now = new Date().toISOString();
  return [
    {
      id: "a1000000-0000-0000-0000-000000000001",
      title: "Morning Exercise & Stretching",
      description: "Quick cardio and stretching for mental energy.",
      categoryId: "health",
      estimatedMinutes: 30,
      preferredTime: "07:00",
      priority: "Medium",
      recurrenceType: "daily",
      recurrenceDays: [0, 1, 2, 3, 4, 5, 6],
      startDate: today,
      isPaused: false,
      isArchived: false,
      order: 1,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "a1000000-0000-0000-0000-000000000002",
      title: "Study GATE Mathematics",
      description: "Linear algebra or discrete math problem set.",
      categoryId: "gate",
      estimatedMinutes: 60,
      preferredTime: "09:00",
      priority: "High",
      recurrenceType: "weekdays",
      recurrenceDays: [1, 2, 3, 4, 5],
      startDate: today,
      isPaused: false,
      isArchived: false,
      order: 2,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "a1000000-0000-0000-0000-000000000003",
      title: "Read a Technical or Non-fiction Book",
      description: "Expand breadth and reading comprehension.",
      categoryId: "reading",
      estimatedMinutes: 20,
      preferredTime: "14:00",
      priority: "Low",
      recurrenceType: "daily",
      recurrenceDays: [0, 1, 2, 3, 4, 5, 6],
      startDate: today,
      isPaused: false,
      isArchived: false,
      order: 3,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "a1000000-0000-0000-0000-000000000004",
      title: "Practice Coding (Data Structures)",
      description: "Solve 2 problems on LeetCode / GeeksforGeeks.",
      categoryId: "coding",
      estimatedMinutes: 45,
      preferredTime: "17:00",
      priority: "High",
      recurrenceType: "weekdays",
      recurrenceDays: [1, 2, 3, 4, 5],
      startDate: today,
      isPaused: false,
      isArchived: false,
      order: 4,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "a1000000-0000-0000-0000-000000000005",
      title: "Mindfulness & Meditation",
      description: "Decompress, reflect, and reset before sleep.",
      categoryId: "growth",
      estimatedMinutes: 15,
      preferredTime: "21:30",
      priority: "Medium",
      recurrenceType: "daily",
      recurrenceDays: [0, 1, 2, 3, 4, 5, 6],
      startDate: today,
      isPaused: false,
      isArchived: false,
      order: 5,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export const defaultTemplates: RoutineTemplate[] = [
  {
    id: "college-day",
    name: "College Day Routine",
    description: "Balanced routine optimized around college hours and evening study.",
    tasks: [
      {
        title: "Morning Quick Revision",
        description: "Review formulas and notes before college.",
        categoryId: "gate",
        estimatedMinutes: 30,
        preferredTime: "07:30",
        priority: "High",
        recurrenceType: "weekdays",
        recurrenceDays: [1, 2, 3, 4, 5],
        startDate: "2026-01-01",
        isPaused: false,
        isArchived: false,
        order: 1,
      },
      {
        title: "Attend College Classes & Lab",
        description: "Stay focused during lectures.",
        categoryId: "college",
        estimatedMinutes: 300,
        preferredTime: "09:30",
        priority: "Medium",
        recurrenceType: "weekdays",
        recurrenceDays: [1, 2, 3, 4, 5],
        startDate: "2026-01-01",
        isPaused: false,
        isArchived: false,
        order: 2,
      },
      {
        title: "GATE Practice Problem Session",
        description: "Targeted problem solving.",
        categoryId: "gate",
        estimatedMinutes: 90,
        preferredTime: "18:00",
        priority: "High",
        recurrenceType: "weekdays",
        recurrenceDays: [1, 2, 3, 4, 5],
        startDate: "2026-01-01",
        isPaused: false,
        isArchived: false,
        order: 3,
      },
      {
        title: "Evening Wind Down & Reading",
        description: "Relax without screens.",
        categoryId: "reading",
        estimatedMinutes: 20,
        preferredTime: "22:00",
        priority: "Low",
        recurrenceType: "weekdays",
        recurrenceDays: [1, 2, 3, 4, 5],
        startDate: "2026-01-01",
        isPaused: false,
        isArchived: false,
        order: 4,
      },
    ],
  },
  {
    id: "sunday-deep-work",
    name: "Sunday Routine",
    description: "Deep work revision, full length mock analysis, and rest.",
    tasks: [
      {
        title: "Morning Jog & Fresh Air",
        description: "Outdoor run and workout.",
        categoryId: "health",
        estimatedMinutes: 45,
        preferredTime: "07:30",
        priority: "Medium",
        recurrenceType: "weekends",
        recurrenceDays: [0],
        startDate: "2026-01-01",
        isPaused: false,
        isArchived: false,
        order: 1,
      },
      {
        title: "Full Syllabus Mock Test / PYQ Sprint",
        description: "Simulated exam conditions.",
        categoryId: "gate",
        estimatedMinutes: 180,
        preferredTime: "10:00",
        priority: "High",
        recurrenceType: "weekends",
        recurrenceDays: [0],
        startDate: "2026-01-01",
        isPaused: false,
        isArchived: false,
        order: 2,
      },
      {
        title: "Weekly Planning & Habit Review",
        description: "Review progress and plan upcoming week.",
        categoryId: "productivity",
        estimatedMinutes: 30,
        preferredTime: "16:00",
        priority: "Medium",
        recurrenceType: "weekends",
        recurrenceDays: [0],
        startDate: "2026-01-01",
        isPaused: false,
        isArchived: false,
        order: 3,
      },
    ],
  },
];

export function getCompletionKey(taskId: string, date: string): string {
  return `${taskId}_${date}`;
}

/**
 * Determines whether a task should appear on a given date.
 */
export function isTaskScheduledOnDate(task: RoutineTask, date: string): boolean {
  if (task.isArchived) return false;
  if (date < task.startDate) return false;
  if (task.endDate && date > task.endDate) return false;
  if (task.isPaused) return false;

  const dayOfWeek = dateAt(date).getUTCDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat

  switch (task.recurrenceType) {
    case "none":
      return date === task.startDate;
    case "daily":
      return true;
    case "weekdays":
      return dayOfWeek >= 1 && dayOfWeek <= 5;
    case "weekends":
      return dayOfWeek === 0 || dayOfWeek === 6;
    case "custom":
      return task.recurrenceDays.includes(dayOfWeek);
    default:
      return false;
  }
}

/**
 * Returns all active routine tasks scheduled for a target date,
 * sorted by custom order or preferred time.
 */
export function getTasksForDate(tasks: RoutineTask[], date: string): RoutineTask[] {
  return tasks
    .filter(task => isTaskScheduledOnDate(task, date))
    .sort((a, b) => {
      if (a.preferredTime && b.preferredTime) {
        return a.preferredTime.localeCompare(b.preferredTime);
      }
      if (a.preferredTime) return -1;
      if (b.preferredTime) return 1;
      return a.order - b.order || a.title.localeCompare(b.title);
    });
}

/**
 * Calculates daily completion metrics.
 */
export function getDailyProgress(
  scheduledTasks: RoutineTask[],
  completions: Record<string, RoutineTaskCompletion>,
  date: string
) {
  const total = scheduledTasks.length;
  if (total === 0) {
    return {
      total: 0,
      completed: 0,
      pending: 0,
      percentage: 0,
      hasTasks: false,
    };
  }

  const completed = scheduledTasks.filter(task => {
    const record = completions[getCompletionKey(task.id, date)];
    return record?.completed === true;
  }).length;

  const pending = total - completed;
  const percentage = Math.round((completed / total) * 100);

  return {
    total,
    completed,
    pending,
    percentage,
    hasTasks: true,
  };
}

/**
 * Calculates streak metrics for a specific habit / recurring task according to its schedule.
 */
export function calculateHabitStreak(
  task: RoutineTask,
  completions: Record<string, RoutineTaskCompletion>,
  today: string
) {
  if (task.recurrenceType === "none") {
    const isDone = completions[getCompletionKey(task.id, task.startDate)]?.completed === true;
    return {
      currentStreak: isDone ? 1 : 0,
      longestStreak: isDone ? 1 : 0,
      totalCompletedDays: isDone ? 1 : 0,
      completionRate: isDone ? 100 : 0,
    };
  }

  // Generate list of scheduled dates from startDate to today
  const scheduledDates: string[] = [];
  let curr = task.startDate;
  // Limit to max 365 days back to prevent infinite loops if startDate is very old
  const maxLookbackDays = 365;
  const cutoff = shiftDay(today, -maxLookbackDays);
  if (curr < cutoff) curr = cutoff;

  while (curr <= today) {
    // Check if task was scheduled on this day (ignoring paused state for historical dates)
    const dayOfWeek = dateAt(curr).getUTCDay();
    let matches = false;
    if (task.recurrenceType === "daily") matches = true;
    else if (task.recurrenceType === "weekdays") matches = dayOfWeek >= 1 && dayOfWeek <= 5;
    else if (task.recurrenceType === "weekends") matches = dayOfWeek === 0 || dayOfWeek === 6;
    else if (task.recurrenceType === "custom") matches = task.recurrenceDays.includes(dayOfWeek);

    if (matches && (!task.endDate || curr <= task.endDate)) {
      scheduledDates.push(curr);
    }
    curr = shiftDay(curr, 1);
  }

  const totalScheduled = scheduledDates.length;
  let totalCompletedDays = 0;
  let longestStreak = 0;
  let currentStreak = 0;
  let tempStreak = 0;

  for (const date of scheduledDates) {
    const isCompleted = completions[getCompletionKey(task.id, date)]?.completed === true;
    if (isCompleted) {
      totalCompletedDays++;
      tempStreak++;
      if (tempStreak > longestStreak) longestStreak = tempStreak;
    } else {
      tempStreak = 0;
    }
  }

  // Calculate current streak looking backwards from today
  // If today is scheduled:
  // - If today is completed -> count includes today and prior consecutive days.
  // - If today is not completed yet -> today is still in progress, so streak counts from yesterday back.
  // If today is not scheduled -> streak counts from most recent scheduled day back.
  let checkIdx = scheduledDates.length - 1;
  if (checkIdx >= 0) {
    const lastDate = scheduledDates[checkIdx];
    const lastCompleted = completions[getCompletionKey(task.id, lastDate)]?.completed === true;

    if (lastDate === today) {
      if (lastCompleted) {
        currentStreak++;
        checkIdx--;
      } else {
        // Today is pending, check previous scheduled day
        checkIdx--;
      }
    }

    while (checkIdx >= 0) {
      const d = scheduledDates[checkIdx];
      const isDone = completions[getCompletionKey(task.id, d)]?.completed === true;
      if (isDone) {
        currentStreak++;
        checkIdx--;
      } else {
        break;
      }
    }
  }

  const completionRate = totalScheduled > 0 ? Math.round((totalCompletedDays / totalScheduled) * 100) : 0;

  return {
    currentStreak,
    longestStreak,
    totalCompletedDays,
    completionRate,
  };
}

/**
 * Checks for non-blocking time conflicts between a routine task and GATE study blocks on the same date.
 */
export function checkRoutineGateConflicts(
  routineTask: RoutineTask,
  gateTasks: GateTask[],
  date: string
): { hasConflict: boolean; conflictingBlock?: string } {
  if (!routineTask.preferredTime) return { hasConflict: false };

  const [rHour, rMin] = routineTask.preferredTime.split(":").map(Number);
  const rStartMinutes = rHour * 60 + rMin;
  const rEndMinutes = rStartMinutes + routineTask.estimatedMinutes;

  const sameDayGateTasks = gateTasks.filter(t => t.date === date && t.start);

  for (const gate of sameDayGateTasks) {
    if (!gate.start) continue;
    const [gHour, gMin] = gate.start.split(":").map(Number);
    const gStartMinutes = gHour * 60 + gMin;
    const gEndMinutes = gStartMinutes + gate.minutes;

    if (rStartMinutes < gEndMinutes && rEndMinutes > gStartMinutes) {
      return {
        hasConflict: true,
        conflictingBlock: `${gate.topic} (${gate.start} – ${Math.floor(gEndMinutes / 60)
          .toString()
          .padStart(2, "0")}:${(gEndMinutes % 60).toString().padStart(2, "0")})`,
      };
    }
  }

  return { hasConflict: false };
}

/**
 * Builds weekly data (Monday to Sunday) for weekly consistency visualization.
 */
export function getWeeklyOverview(
  tasks: RoutineTask[],
  completions: Record<string, RoutineTaskCompletion>,
  startOfWeek: string
) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = shiftDay(startOfWeek, i);
    const scheduled = getTasksForDate(tasks, date);
    const stats = getDailyProgress(scheduled, completions, date);
    const d = dateAt(date);
    const dayName = d.toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" });
    const formatted = d.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

    return {
      date,
      dayName,
      formatted,
      total: stats.total,
      completed: stats.completed,
      pending: stats.pending,
      percentage: stats.percentage,
    };
  });

  const totalTasks = days.reduce((acc, d) => acc + d.total, 0);
  const totalCompleted = days.reduce((acc, d) => acc + d.completed, 0);
  const averageCompletion = totalTasks > 0 ? Math.round((totalCompleted / totalTasks) * 100) : 0;

  return {
    days,
    totalTasks,
    totalCompleted,
    averageCompletion,
  };
}

/**
 * Categorizes a task into time-of-day blocks for the Daily Routine Timeline.
 */
export function getTimeBucket(preferredTime?: string): "morning" | "afternoon" | "evening" | "anytime" {
  if (!preferredTime) return "anytime";
  const hour = parseInt(preferredTime.slice(0, 2), 10);
  if (hour >= 4 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  return "evening";
}
