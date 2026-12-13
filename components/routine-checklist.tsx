"use client";

import { useState } from "react";
import {
  Check,
  Clock3,
  Copy,
  Edit2,
  MoreVertical,
  PauseCircle,
  PlayCircle,
  Plus,
  Trash2,
  AlertTriangle,
  ArrowUp,
  ArrowDown,
  Archive,
  Layers,
  ChevronDown,
  Activity,
  GraduationCap,
  School,
  Code2,
  BookOpen,
  Sparkles,
  CheckCircle2,
  Folder,
} from "lucide-react";
import {
  getCompletionKey,
  checkRoutineGateConflicts,
  type RoutineCategory,
  type RoutineTask,
  type RoutineTaskCompletion,
} from "@/lib/routine";
import type { Task as GateTask } from "@/lib/study";
import { FormDialog } from "@/components/ui/dialog";

interface RoutineChecklistProps {
  tasks: RoutineTask[];
  completions: Record<string, RoutineTaskCompletion>;
  categories: RoutineCategory[];
  currentDate: string;
  gateTasks: GateTask[];
  onToggleCompletion: (taskId: string, date: string) => void;
  onEditTask: (task: RoutineTask) => void;
  onDeleteTask: (taskId: string) => void;
  onDuplicateTask: (task: RoutineTask) => void;
  onPauseTask: (taskId: string) => void;
  onArchiveTask: (taskId: string) => void;
  onReorderTasks: (taskIds: string[]) => void;
  onQuickAdd: (title: string, categoryId: string) => void;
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
  Folder,
};

export function RoutineChecklist({
  tasks,
  completions,
  categories,
  currentDate,
  gateTasks,
  onToggleCompletion,
  onEditTask,
  onDeleteTask,
  onDuplicateTask,
  onPauseTask,
  onArchiveTask,
  onReorderTasks,
  onQuickAdd,
}: RoutineChecklistProps) {
  const [filter, setFilter] = useState<"all" | "completed" | "pending" | "high">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"custom" | "time" | "priority">("custom");
  const [quickTitle, setQuickTitle] = useState("");
  const [quickCategory, setQuickCategory] = useState(categories[0]?.id ?? "other");
  const [taskToDelete, setTaskToDelete] = useState<RoutineTask | null>(null);
  const [expandedMenuId, setExpandedMenuId] = useState<string | null>(null);

  const categoryMap = new Map(categories.map(c => [c.id, c]));

  // Filtering
  const filteredTasks = tasks.filter(task => {
    const isCompleted = completions[getCompletionKey(task.id, currentDate)]?.completed === true;

    if (filter === "completed" && !isCompleted) return false;
    if (filter === "pending" && isCompleted) return false;
    if (filter === "high" && task.priority !== "High") return false;
    if (categoryFilter !== "all" && task.categoryId !== categoryFilter) return false;

    return true;
  });

  // Sorting
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === "time") {
      if (a.preferredTime && b.preferredTime) return a.preferredTime.localeCompare(b.preferredTime);
      if (a.preferredTime) return -1;
      if (b.preferredTime) return 1;
      return a.order - b.order;
    }
    if (sortBy === "priority") {
      const pWeight = { High: 3, Medium: 2, Low: 1 };
      const diff = pWeight[b.priority] - pWeight[a.priority];
      if (diff !== 0) return diff;
      return a.order - b.order;
    }
    return a.order - b.order;
  });

  function handleQuickSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    onQuickAdd(quickTitle.trim(), quickCategory);
    setQuickTitle("");
  }

  function moveTask(index: number, direction: "up" | "down") {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sortedTasks.length) return;

    const newOrder = [...sortedTasks];
    const temp = newOrder[index];
    newOrder[index] = newOrder[targetIndex];
    newOrder[targetIndex] = temp;

    onReorderTasks(newOrder.map(t => t.id));
  }

  return (
    <div className="routine-checklist-container">
      {/* Quick Add Bar */}
      <form className="quick-add-bar" onSubmit={handleQuickSubmit}>
        <div className="quick-add-input-wrap">
          <input
            value={quickTitle}
            onChange={e => setQuickTitle(e.target.value)}
            placeholder="Quick add a task for today… (Press Enter)"
            maxLength={140}
            className="quick-add-input"
          />
        </div>
        <select
          value={quickCategory}
          onChange={e => setQuickCategory(e.target.value)}
          className="quick-add-select"
        >
          {categories.map(c => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button type="submit" className="button primary quick-add-btn" disabled={!quickTitle.trim()}>
          <Plus size={16} /> Add
        </button>
      </form>

      {/* Filter and Sort Toolbar */}
      <div className="routine-toolbar">
        <div className="filter-pills">
          <button
            type="button"
            className={`filter-pill ${filter === "all" ? "active" : ""}`}
            onClick={() => setFilter("all")}
          >
            All ({tasks.length})
          </button>
          <button
            type="button"
            className={`filter-pill ${filter === "pending" ? "active" : ""}`}
            onClick={() => setFilter("pending")}
          >
            Pending
          </button>
          <button
            type="button"
            className={`filter-pill ${filter === "completed" ? "active" : ""}`}
            onClick={() => setFilter("completed")}
          >
            Completed
          </button>
          <button
            type="button"
            className={`filter-pill ${filter === "high" ? "active" : ""}`}
            onClick={() => setFilter("high")}
          >
            High Priority
          </button>
        </div>

        <div className="toolbar-selects">
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="toolbar-select"
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as "custom" | "time" | "priority")}
            className="toolbar-select"
            aria-label="Sort tasks by"
          >
            <option value="custom">Sort: Custom</option>
            <option value="time">Sort: Time</option>
            <option value="priority">Sort: Priority</option>
          </select>
        </div>
      </div>

      {/* Task List */}
      {sortedTasks.length === 0 ? (
        <div className="empty" style={{ minHeight: "130px", border: "1px dashed var(--line)", borderRadius: "10px" }}>
          <Layers size={22} />
          <div>
            <strong>No tasks match the filter.</strong>
            <p className="muted" style={{ margin: "4px 0 0" }}>Add a task above or switch filters.</p>
          </div>
        </div>
      ) : (
        <div className="task-list">
          {sortedTasks.map((task, index) => {
            const isCompleted = completions[getCompletionKey(task.id, currentDate)]?.completed === true;
            const category = categoryMap.get(task.categoryId) ?? {
              name: "Other",
              color: "#64748b",
              icon: "Layers",
            };
            const Icon = iconMap[category.icon] ?? Layers;
            const conflict = checkRoutineGateConflicts(task, gateTasks, currentDate);
            const isMenuOpen = expandedMenuId === task.id;

            return (
              <div
                key={task.id}
                className={`task routine-task-card ${isCompleted ? "is-completed" : ""} ${
                  task.isPaused ? "is-paused" : ""
                }`}
              >
                {/* Reorder Buttons */}
                {sortBy === "custom" && (
                  <div className="reorder-buttons" aria-label="Reorder task">
                    <button
                      type="button"
                      className="icon-button reorder-btn"
                      disabled={index === 0}
                      onClick={() => moveTask(index, "up")}
                      aria-label="Move task up"
                      title="Move up"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      className="icon-button reorder-btn"
                      disabled={index === sortedTasks.length - 1}
                      onClick={() => moveTask(index, "down")}
                      aria-label="Move task down"
                      title="Move down"
                    >
                      <ArrowDown size={13} />
                    </button>
                  </div>
                )}

                {/* Checkbox */}
                <button
                  className={`check ${isCompleted ? "checked" : ""}`}
                  type="button"
                  aria-pressed={isCompleted}
                  aria-label={`Mark ${task.title} as ${isCompleted ? "incomplete" : "completed"}`}
                  onClick={() => onToggleCompletion(task.id, currentDate)}
                >
                  {isCompleted && <Check size={13} />}
                </button>

                {/* Task Details */}
                <div className="routine-task-info min-w-0 flex-1">
                  <div className="routine-task-header">
                    <span
                      className={`task-name ${isCompleted ? "task-strikethrough" : ""}`}
                      onClick={() => onEditTask(task)}
                      role="button"
                      tabIndex={0}
                    >
                      {task.title}
                    </span>

                    {/* Category Badge */}
                    <span
                      className="category-badge"
                      style={{
                        color: category.color,
                        background: category.color + "18",
                        border: `1px solid ${category.color}35`,
                      }}
                    >
                      <Icon size={12} />
                      {category.name}
                    </span>

                    {/* Priority Badge */}
                    <span className={`priority-badge priority-${task.priority.toLowerCase()}`}>
                      {task.priority}
                    </span>

                    {task.isPaused && (
                      <span className="paused-badge">Paused</span>
                    )}
                  </div>

                  {task.description && (
                    <div className="routine-task-desc muted">{task.description}</div>
                  )}

                  <div className="task-meta routine-meta-line">
                    {task.preferredTime && (
                      <>
                        <Clock3 size={12} />
                        <span>{task.preferredTime}</span>
                        <span>·</span>
                      </>
                    )}
                    <span>{task.estimatedMinutes} min</span>
                    <span>·</span>
                    <span className="recurrence-info">
                      {task.recurrenceType === "none"
                        ? "One-time"
                        : task.recurrenceType === "daily"
                        ? "Every day"
                        : task.recurrenceType === "weekdays"
                        ? "Weekdays"
                        : task.recurrenceType === "weekends"
                        ? "Weekends"
                        : "Custom"}
                    </span>
                    {task.reminder && (
                      <>
                        <span>·</span>
                        <span className="reminder-text">🔔 {task.reminder}</span>
                      </>
                    )}
                  </div>

                  {/* Conflict Warning */}
                  {conflict.hasConflict && (
                    <div className="conflict-warning-badge" role="status">
                      <AlertTriangle size={13} />
                      <span>
                        Overlaps with GATE study block: <strong>{conflict.conflictingBlock}</strong>
                      </span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="routine-item-actions">
                  <button
                    type="button"
                    className="icon-button"
                    title="Edit task"
                    aria-label={`Edit ${task.title}`}
                    onClick={() => onEditTask(task)}
                  >
                    <Edit2 size={15} />
                  </button>

                  <div className="menu-container" style={{ position: "relative" }}>
                    <button
                      type="button"
                      className="icon-button"
                      title="More actions"
                      aria-label="More actions"
                      onClick={() => setExpandedMenuId(isMenuOpen ? null : task.id)}
                    >
                      <MoreVertical size={16} />
                    </button>

                    {isMenuOpen && (
                      <div className="context-dropdown">
                        <button
                          type="button"
                          onClick={() => {
                            onDuplicateTask(task);
                            setExpandedMenuId(null);
                          }}
                        >
                          <Copy size={14} /> Duplicate
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onPauseTask(task.id);
                            setExpandedMenuId(null);
                          }}
                        >
                          {task.isPaused ? <PlayCircle size={14} /> : <PauseCircle size={14} />}
                          {task.isPaused ? "Resume recurring" : "Pause recurring"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onArchiveTask(task.id);
                            setExpandedMenuId(null);
                          }}
                        >
                          <Archive size={14} /> Archive task
                        </button>
                        <button
                          type="button"
                          className="danger"
                          onClick={() => {
                            setTaskToDelete(task);
                            setExpandedMenuId(null);
                          }}
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <FormDialog
        title="Delete Routine Task?"
        open={Boolean(taskToDelete)}
        onClose={() => setTaskToDelete(null)}
      >
        <p className="muted">
          Are you sure you want to permanently delete <strong>{taskToDelete?.title}</strong>?
          Historical completion logs for past days will be preserved.
        </p>
        <div style={{ display: "flex", gap: "10px", marginTop: "16px" }}>
          <button
            type="button"
            className="button primary"
            style={{ background: "#dc2626" }}
            onClick={() => {
              if (taskToDelete) {
                onDeleteTask(taskToDelete.id);
                setTaskToDelete(null);
              }
            }}
          >
            Delete Task
          </button>
          <button
            type="button"
            className="button outline"
            onClick={() => setTaskToDelete(null)}
          >
            Cancel
          </button>
        </div>
      </FormDialog>
    </div>
  );
}
