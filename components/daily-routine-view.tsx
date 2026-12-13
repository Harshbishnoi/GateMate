"use client";

import { useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  ListTodo,
  Plus,
  Sparkles,
  Layers,
  Calendar,
  SlidersHorizontal,
} from "lucide-react";
import { useRoutine } from "@/components/use-routine";
import {
  displayDate,
  shiftDay,
  todayKey,
  type Task as GateTask,
} from "@/lib/study";
import {
  getDailyProgress,
  getTasksForDate,
  type RoutineTask,
} from "@/lib/routine";
import { RoutineChecklist } from "@/components/routine-checklist";
import { RoutineTimeline } from "@/components/routine-timeline";
import { RoutineHabits } from "@/components/routine-habits";
import { RoutineWeekly } from "@/components/routine-weekly";
import { RoutineReflection } from "@/components/routine-reflection";
import { RoutineEditor } from "@/components/routine-editor";
import { RoutineCategories } from "@/components/routine-categories";
import { RoutineTemplates } from "@/components/routine-templates";

interface DailyRoutineViewProps {
  gateTasks?: GateTask[];
}

type Tab = "checklist" | "timeline" | "habits" | "weekly";

export function DailyRoutineView({ gateTasks = [] }: DailyRoutineViewProps) {
  const today = todayKey();
  const [selectedDate, setSelectedDate] = useState(today);
  const [activeTab, setActiveTab] = useState<Tab>("checklist");

  // Modals state
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<RoutineTask | null>(null);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);

  const {
    tasks,
    completions,
    categories,
    reflections,
    templates,
    saving,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion,
    pauseTask,
    archiveTask,
    duplicateTask,
    reorderTasks,
    addCategory,
    updateCategory,
    deleteCategory,
    saveReflection,
    applyTemplate,
  } = useRoutine();

  const scheduledToday = getTasksForDate(tasks, selectedDate);
  const stats = getDailyProgress(scheduledToday, completions, selectedDate);
  const currentReflection = reflections[selectedDate];

  function openNewTask() {
    setEditingTask(null);
    setIsEditorOpen(true);
  }

  function handleEditTask(task: RoutineTask) {
    setEditingTask(task);
    setIsEditorOpen(true);
  }

  return (
    <div className="daily-routine-view-shell stack">
      {/* Page Header */}
      <div className="page-heading">
        <div>
          <div className="date-line">
            {displayDate(selectedDate, {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </div>
          <h1>My Daily Routine</h1>
          <p>Build better habits, stay consistent, and make every day count.</p>
        </div>

        <div className="top-action-buttons" style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button
            type="button"
            className="button outline"
            onClick={() => setIsTemplatesOpen(true)}
          >
            <Sparkles size={16} /> Templates
          </button>
          <button
            type="button"
            className="button outline"
            onClick={() => setIsCategoriesOpen(true)}
          >
            <Layers size={16} /> Categories
          </button>
          <button type="button" className="button primary" onClick={openNewTask}>
            <Plus size={18} /> Add Task
          </button>
        </div>
      </div>

      {/* Date Navigation Bar */}
      <div className="routine-date-nav panel">
        <div className="date-controls" style={{ marginTop: 0 }}>
          <button
            type="button"
            className="icon-button"
            aria-label="Previous day"
            onClick={() => setSelectedDate(shiftDay(selectedDate, -1))}
          >
            <ChevronLeft size={18} />
          </button>

          <input
            aria-label="Select routine date"
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value || today)}
            className="routine-date-input"
          />

          <button
            type="button"
            className="icon-button"
            aria-label="Next day"
            onClick={() => setSelectedDate(shiftDay(selectedDate, 1))}
          >
            <ChevronRight size={18} />
          </button>

          <button
            type="button"
            className={`text-button ${selectedDate === today ? "current-today-btn" : ""}`}
            onClick={() => setSelectedDate(today)}
          >
            Today
          </button>
        </div>

        <div className="tab-navigation ml-auto">
          <button
            type="button"
            className={`tab-btn ${activeTab === "checklist" ? "active" : ""}`}
            onClick={() => setActiveTab("checklist")}
          >
            <ListTodo size={16} /> Checklist
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === "timeline" ? "active" : ""}`}
            onClick={() => setActiveTab("timeline")}
          >
            <Clock size={16} /> Timeline
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === "habits" ? "active" : ""}`}
            onClick={() => setActiveTab("habits")}
          >
            <Flame size={16} /> Habits & Streaks
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === "weekly" ? "active" : ""}`}
            onClick={() => setActiveTab("weekly")}
          >
            <Calendar size={16} /> Weekly View
          </button>
        </div>
      </div>

      {/* Daily Progress Summary (Section 5) */}
      <div className="overview-metrics">
        <section className="panel metric">
          <div className="metric-icon blue">
            <CalendarDays size={20} />
          </div>
          <div className="metric-label">Today’s Tasks</div>
          <strong>{stats.total}</strong>
          <small>Total tasks scheduled</small>
        </section>

        <section className="panel metric">
          <div className="metric-icon mint">
            <CheckCircle2 size={20} />
          </div>
          <div className="metric-label">Completed Tasks</div>
          <strong>{stats.completed}</strong>
          <small>Activities marked done</small>
        </section>

        <section className="panel metric">
          <div className="metric-icon orange">
            <Clock size={20} />
          </div>
          <div className="metric-label">Pending Tasks</div>
          <strong>{stats.pending}</strong>
          <small>Remaining for this date</small>
        </section>

        <section className="panel metric">
          <div className="metric-icon purple">
            <Flame size={20} />
          </div>
          <div className="metric-label">Daily Completion</div>
          <strong>{stats.hasTasks ? `${stats.percentage}%` : "—"}</strong>
          <small>{stats.hasTasks ? `${stats.completed} of ${stats.total} completed` : "No tasks scheduled"}</small>
        </section>
      </div>

      {/* Progress Bar Banner */}
      <div className="panel routine-progress-banner">
        <div className="progress-banner-header">
          <div>
            <strong>Daily Routine Progress</strong>
            <span className="muted" style={{ marginLeft: "8px" }}>
              {stats.hasTasks
                ? `${stats.completed} out of ${stats.total} tasks completed (${stats.percentage}%)`
                : "No tasks scheduled for this day."}
            </span>
          </div>
          <span className="pill">{stats.percentage}%</span>
        </div>

        <div className="progress" style={{ height: "8px", marginTop: "10px" }}>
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
      </div>

      {/* Main Tab Content */}
      {activeTab === "checklist" && (
        <section className="panel section-panel">
          <div className="panel-heading">
            <div>
              <h2>Daily Checklist</h2>
              <p>Check off your routine habits and tasks for today.</p>
            </div>
          </div>
          <RoutineChecklist
            tasks={scheduledToday}
            completions={completions}
            categories={categories}
            currentDate={selectedDate}
            gateTasks={gateTasks}
            onToggleCompletion={toggleTaskCompletion}
            onEditTask={handleEditTask}
            onDeleteTask={deleteTask}
            onDuplicateTask={duplicateTask}
            onPauseTask={pauseTask}
            onArchiveTask={archiveTask}
            onReorderTasks={reorderTasks}
            onQuickAdd={(title, categoryId) =>
              addTask({
                title,
                description: "",
                categoryId,
                estimatedMinutes: 30,
                priority: "Medium",
                recurrenceType: "daily",
                recurrenceDays: [0, 1, 2, 3, 4, 5, 6],
                startDate: selectedDate,
                isPaused: false,
                isArchived: false,
              })
            }
          />
        </section>
      )}

      {activeTab === "timeline" && (
        <section className="panel section-panel">
          <div className="panel-heading">
            <div>
              <h2>Routine Timeline</h2>
              <p>Tasks organized chronologically by Morning, Afternoon, Evening, and Anytime.</p>
            </div>
          </div>
          <RoutineTimeline
            tasks={scheduledToday}
            completions={completions}
            categories={categories}
            currentDate={selectedDate}
            gateTasks={gateTasks}
            onToggleCompletion={toggleTaskCompletion}
            onEditTask={handleEditTask}
          />
        </section>
      )}

      {activeTab === "habits" && (
        <RoutineHabits
          tasks={tasks}
          completions={completions}
          categories={categories}
          onPauseTask={pauseTask}
          onEditTask={handleEditTask}
        />
      )}

      {activeTab === "weekly" && (
        <RoutineWeekly
          tasks={tasks}
          completions={completions}
          currentDate={selectedDate}
          onSelectDate={date => {
            setSelectedDate(date);
            setActiveTab("checklist");
          }}
        />
      )}

      {/* Daily Reflection / Notes (Section 10) */}
      <RoutineReflection
        currentDate={selectedDate}
        reflection={currentReflection}
        onSave={saveReflection}
      />

      {/* Routine Task Editor Modal */}
      {isEditorOpen && (
        <RoutineEditor
          open={isEditorOpen}
          onClose={() => {
            setIsEditorOpen(false);
            setEditingTask(null);
          }}
          task={editingTask}
          categories={categories}
          currentDate={selectedDate}
          saving={saving}
          onSave={data => {
            if (editingTask) {
              updateTask(editingTask.id, data);
            } else {
              addTask(data);
            }
          }}
        />
      )}

      {/* Categories Manager Modal */}
      {isCategoriesOpen && (
        <RoutineCategories
          open={isCategoriesOpen}
          onClose={() => setIsCategoriesOpen(false)}
          categories={categories}
          onAddCategory={addCategory}
          onUpdateCategory={updateCategory}
          onDeleteCategory={deleteCategory}
        />
      )}

      {/* Templates Modal */}
      {isTemplatesOpen && (
        <RoutineTemplates
          open={isTemplatesOpen}
          onClose={() => setIsTemplatesOpen(false)}
          templates={templates}
          currentDate={selectedDate}
          onApplyTemplate={applyTemplate}
        />
      )}
    </div>
  );
}
