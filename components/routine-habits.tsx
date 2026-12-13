"use client";

import { Flame, Trophy, CalendarCheck, Percent, PauseCircle, PlayCircle, Edit2, Activity, GraduationCap, School, Code2, BookOpen, Sparkles, CheckCircle2, Layers } from "lucide-react";
import {
  calculateHabitStreak,
  type RoutineCategory,
  type RoutineTask,
  type RoutineTaskCompletion,
} from "@/lib/routine";
import { todayKey } from "@/lib/study";

interface RoutineHabitsProps {
  tasks: RoutineTask[];
  completions: Record<string, RoutineTaskCompletion>;
  categories: RoutineCategory[];
  onPauseTask: (taskId: string) => void;
  onEditTask: (task: RoutineTask) => void;
}

const iconMap: Record<string, typeof Activity> = {
  Activity,
  GraduationCap,
  School,
  Code2,
  BookOpen,
  Sparkles,
  CheckCircle2,
  Layers,
};

export function RoutineHabits({
  tasks,
  completions,
  categories,
  onPauseTask,
  onEditTask,
}: RoutineHabitsProps) {
  const today = todayKey();
  const categoryMap = new Map(categories.map(c => [c.id, c]));

  // Habits are recurring tasks
  const habits = tasks.filter(t => t.recurrenceType !== "none" && !t.isArchived);

  return (
    <div className="routine-habits-container stack">
      <div className="panel section-panel">
        <div className="panel-heading">
          <div>
            <h2>Habit Tracker & Consistency Streaks</h2>
            <p>
              Streaks automatically adapt to your habit schedule (e.g. Monday–Saturday habits
              maintain their streak over Sundays).
            </p>
          </div>
          <span className="pill">{habits.length} Active Habits</span>
        </div>

        {habits.length === 0 ? (
          <div className="empty">
            <Flame size={24} />
            <p>No recurring habits created yet. Add recurring tasks to track your streaks here!</p>
          </div>
        ) : (
          <div className="habits-grid">
            {habits.map(habit => {
              const streak = calculateHabitStreak(habit, completions, today);
              const category = categoryMap.get(habit.categoryId) ?? {
                name: "Other",
                color: "#64748b",
                icon: "Layers",
              };
              const CatIcon = iconMap[category.icon] ?? Layers;

              return (
                <div
                  key={habit.id}
                  className={`panel habit-card ${habit.isPaused ? "habit-paused" : ""}`}
                >
                  <div className="habit-card-top">
                    <div className="habit-title-wrap">
                      <span
                        className="category-badge"
                        style={{
                          color: category.color,
                          background: `${category.color}18`,
                          border: `1px solid ${category.color}35`,
                        }}
                      >
                        <CatIcon size={12} />
                        {category.name}
                      </span>
                      <h3>{habit.title}</h3>
                      {habit.description && (
                        <p className="muted" style={{ fontSize: "13px", marginTop: "4px" }}>
                          {habit.description}
                        </p>
                      )}
                    </div>

                    <div className="habit-top-actions">
                      <button
                        type="button"
                        className="icon-button"
                        title={habit.isPaused ? "Resume habit" : "Pause habit"}
                        onClick={() => onPauseTask(habit.id)}
                      >
                        {habit.isPaused ? <PlayCircle size={18} /> : <PauseCircle size={18} />}
                      </button>
                      <button
                        type="button"
                        className="icon-button"
                        title="Edit habit"
                        onClick={() => onEditTask(habit)}
                      >
                        <Edit2 size={16} />
                      </button>
                    </div>
                  </div>

                  {habit.isPaused && (
                    <div className="habit-paused-banner">
                      <span>Paused — Historical streak is preserved.</span>
                    </div>
                  )}

                  {/* Habit Metrics */}
                  <div className="habit-metrics-row">
                    <div className="habit-metric-box streak-box">
                      <div className="habit-metric-icon">
                        <Flame size={18} className="flame-icon" />
                      </div>
                      <div>
                        <strong>{streak.currentStreak} days</strong>
                        <small>Current Streak</small>
                      </div>
                    </div>

                    <div className="habit-metric-box">
                      <div className="habit-metric-icon">
                        <Trophy size={17} />
                      </div>
                      <div>
                        <strong>{streak.longestStreak} days</strong>
                        <small>Longest Streak</small>
                      </div>
                    </div>

                    <div className="habit-metric-box">
                      <div className="habit-metric-icon">
                        <CalendarCheck size={17} />
                      </div>
                      <div>
                        <strong>{streak.totalCompletedDays} days</strong>
                        <small>Total Completed</small>
                      </div>
                    </div>

                    <div className="habit-metric-box">
                      <div className="habit-metric-icon">
                        <Percent size={17} />
                      </div>
                      <div>
                        <strong>{streak.completionRate}%</strong>
                        <small>Success Rate</small>
                      </div>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="habit-progress-line">
                    <div className="progress" style={{ height: "6px" }}>
                      <span
                        style={{
                          width: `${streak.completionRate}%`,
                          background: category.color,
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
