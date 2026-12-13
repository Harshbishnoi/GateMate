"use client";

import {
  Check,
  Clock,
  SunMedium,
  Sunset,
  Moon,
  HelpCircle,
  AlertTriangle,
  Activity,
  GraduationCap,
  School,
  Code2,
  BookOpen,
  Sparkles,
  CheckCircle2,
  Layers,
} from "lucide-react";
import {
  getCompletionKey,
  getTimeBucket,
  checkRoutineGateConflicts,
  type RoutineCategory,
  type RoutineTask,
  type RoutineTaskCompletion,
} from "@/lib/routine";
import type { Task as GateTask } from "@/lib/study";

interface RoutineTimelineProps {
  tasks: RoutineTask[];
  completions: Record<string, RoutineTaskCompletion>;
  categories: RoutineCategory[];
  currentDate: string;
  gateTasks: GateTask[];
  onToggleCompletion: (taskId: string, date: string) => void;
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

export function RoutineTimeline({
  tasks,
  completions,
  categories,
  currentDate,
  gateTasks,
  onToggleCompletion,
  onEditTask,
}: RoutineTimelineProps) {
  const categoryMap = new Map(categories.map(c => [c.id, c]));

  const buckets = {
    morning: [] as RoutineTask[],
    afternoon: [] as RoutineTask[],
    evening: [] as RoutineTask[],
    anytime: [] as RoutineTask[],
  };

  tasks.forEach(task => {
    const bucket = getTimeBucket(task.preferredTime);
    buckets[bucket].push(task);
  });

  const sections = [
    {
      id: "morning",
      label: "Morning",
      sub: "4:00 AM – 11:59 AM",
      icon: SunMedium,
      color: "#f59e0b",
      items: buckets.morning,
    },
    {
      id: "afternoon",
      label: "Afternoon",
      sub: "12:00 PM – 4:59 PM",
      icon: Sunset,
      color: "#f97316",
      items: buckets.afternoon,
    },
    {
      id: "evening",
      label: "Evening",
      sub: "5:00 PM – 11:59 PM",
      icon: Moon,
      color: "#8b5cf6",
      items: buckets.evening,
    },
    {
      id: "anytime",
      label: "Anytime Tasks",
      sub: "Flexible timing throughout the day",
      icon: HelpCircle,
      color: "#64748b",
      items: buckets.anytime,
    },
  ];

  return (
    <div className="routine-timeline-container">
      {sections.map(section => {
        const SectionIcon = section.icon;
        if (section.items.length === 0) return null;

        return (
          <section key={section.id} className="timeline-block-section panel">
            <div className="timeline-block-header">
              <div
                className="timeline-block-icon"
                style={{ color: section.color, background: `${section.color}1a` }}
              >
                <SectionIcon size={18} />
              </div>
              <div>
                <h3>{section.label}</h3>
                <small className="muted">{section.sub}</small>
              </div>
              <span className="pill ml-auto">{section.items.length} tasks</span>
            </div>

            <div className="timeline-items-list">
              {section.items.map(task => {
                const isCompleted = completions[getCompletionKey(task.id, currentDate)]?.completed === true;
                const category = categoryMap.get(task.categoryId) ?? {
                  name: "Other",
                  color: "#64748b",
                  icon: "Layers",
                };
                const CatIcon = iconMap[category.icon] ?? Layers;
                const conflict = checkRoutineGateConflicts(task, gateTasks, currentDate);

                return (
                  <div
                    key={task.id}
                    className={`timeline-item ${isCompleted ? "is-completed" : ""}`}
                  >
                    <div className="timeline-time-badge">
                      <Clock size={12} />
                      <span>{task.preferredTime ?? "Anytime"}</span>
                    </div>

                    <div className="timeline-dot-line">
                      <span className="timeline-dot" style={{ borderColor: category.color }} />
                      <span className="timeline-line" />
                    </div>

                    <div className="timeline-item-card">
                      <button
                        className={`check ${isCompleted ? "checked" : ""}`}
                        type="button"
                        aria-pressed={isCompleted}
                        onClick={() => onToggleCompletion(task.id, currentDate)}
                      >
                        {isCompleted && <Check size={13} />}
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="timeline-title-row">
                          <strong
                            className={`timeline-title ${isCompleted ? "task-strikethrough" : ""}`}
                            onClick={() => onEditTask(task)}
                          >
                            {task.title}
                          </strong>
                          <span
                            className="category-badge"
                            style={{
                              color: category.color,
                              background: category.color + "18",
                              border: `1px solid ${category.color}35`,
                            }}
                          >
                            <CatIcon size={11} />
                            {category.name}
                          </span>
                          <span className={`priority-badge priority-${task.priority.toLowerCase()}`}>
                            {task.priority}
                          </span>
                        </div>

                        <div className="task-meta">
                          <span>{task.estimatedMinutes} min duration</span>
                          {task.description && (
                            <>
                              <span>·</span>
                              <span>{task.description}</span>
                            </>
                          )}
                        </div>

                        {conflict.hasConflict && (
                          <div className="conflict-warning-badge" style={{ marginTop: "6px" }}>
                            <AlertTriangle size={13} />
                            <span>
                              Non-blocking: Conflicts with GATE session{" "}
                              <strong>{conflict.conflictingBlock}</strong>
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
