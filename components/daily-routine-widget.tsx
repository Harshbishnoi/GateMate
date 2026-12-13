"use client";

import { CalendarCheck2, CheckCircle2, ChevronRight, Clock3, Flame, ListTodo } from "lucide-react";
import { useRoutine } from "@/components/use-routine";
import { getCompletionKey, getDailyProgress, getTasksForDate } from "@/lib/routine";
import { todayKey } from "@/lib/study";

interface DailyRoutineWidgetProps {
  onViewRoutine: () => void;
}

export function DailyRoutineWidget({ onViewRoutine }: DailyRoutineWidgetProps) {
  const today = todayKey();
  const { tasks, completions } = useRoutine();

  const scheduledToday = getTasksForDate(tasks, today);
  const stats = getDailyProgress(scheduledToday, completions, today);

  const pendingTasks = scheduledToday.filter(
    t => !completions[getCompletionKey(t.id, today)]?.completed
  );

  const nextTask = pendingTasks.find(t => t.preferredTime) ?? pendingTasks[0];

  return (
    <section className="panel dashboard-routine-widget">
      <div className="panel-heading">
        <div>
          <h2>Daily Routine & Habits</h2>
          <p>Everyday activities and personal habit tracking</p>
        </div>
        <span className="pill" style={{ display: "flex", alignItems: "center", gap: "4px" }}>
          <CalendarCheck2 size={13} /> Routine
        </span>
      </div>

      <div className="routine-widget-stats">
        <div className="routine-widget-box">
          <strong>{stats.hasTasks ? `${stats.percentage}%` : "—"}</strong>
          <small>Daily Done</small>
        </div>
        <div className="routine-widget-box">
          <strong style={{ color: "#10b981" }}>{stats.completed}</strong>
          <small>Completed</small>
        </div>
        <div className="routine-widget-box">
          <strong style={{ color: "#f59e0b" }}>{stats.pending}</strong>
          <small>Pending</small>
        </div>
      </div>

      <div className="progress" style={{ height: "6px", margin: "10px 0 14px" }}>
        <span
          style={{
            width: `${stats.percentage}%`,
            background:
              stats.percentage === 100
                ? "#10b981"
                : stats.percentage >= 60
                ? "#5548eb"
                : "#f59e0b",
          }}
        />
      </div>

      {nextTask ? (
        <div className="next-task-card">
          <span className="next-task-badge">Next</span>
          <div className="min-w-0 flex-1">
            <div className="next-task-title">{nextTask.title}</div>
            <small className="muted">
              {nextTask.preferredTime ? `${nextTask.preferredTime} · ` : ""}
              {nextTask.estimatedMinutes} min
            </small>
          </div>
        </div>
      ) : stats.hasTasks ? (
        <div className="next-task-card" style={{ background: "#ecfdf5", borderColor: "#a7f3d0" }}>
          <span className="next-task-badge" style={{ background: "#d1fae5", color: "#065f46" }}>
            Done
          </span>
          <div className="min-w-0 flex-1">
            <div className="next-task-title" style={{ color: "#065f46" }}>
              All daily routine tasks completed!
            </div>
            <small className="muted">Great job staying consistent today.</small>
          </div>
        </div>
      ) : (
        <div className="next-task-card">
          <div className="min-w-0 flex-1">
            <div className="next-task-title">No routine tasks scheduled today</div>
            <small className="muted">Click below to customize your routine.</small>
          </div>
        </div>
      )}

      <button
        type="button"
        className="agenda-link"
        onClick={onViewRoutine}
        style={{ marginTop: "8px", borderTop: "1px solid var(--line)", paddingTop: "10px" }}
      >
        View Daily Routine <ChevronRight size={16} />
      </button>
    </section>
  );
}
