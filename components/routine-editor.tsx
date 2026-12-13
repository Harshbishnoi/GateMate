"use client";

import { useState, type FormEvent } from "react";
import { FormDialog } from "@/components/ui/dialog";
import {
  priorityLevels,
  recurrenceTypes,
  type Priority,
  type RecurrenceType,
  type RoutineCategory,
  type RoutineTask,
} from "@/lib/routine";

interface RoutineEditorProps {
  open: boolean;
  onClose: () => void;
  task?: RoutineTask | null;
  categories: RoutineCategory[];
  currentDate: string;
  onSave: (taskData: Omit<RoutineTask, "id" | "createdAt" | "updatedAt" | "order">) => void;
  saving?: boolean;
}

const weekdayNames = [
  { day: 1, label: "Mon" },
  { day: 2, label: "Tue" },
  { day: 3, label: "Wed" },
  { day: 4, label: "Thu" },
  { day: 5, label: "Fri" },
  { day: 6, label: "Sat" },
  { day: 0, label: "Sun" },
];

export function RoutineEditor({
  open,
  onClose,
  task,
  categories,
  currentDate,
  onSave,
  saving = false,
}: RoutineEditorProps) {
  const [recurrence, setRecurrence] = useState<RecurrenceType>(task?.recurrenceType ?? "daily");
  const [customDays, setCustomDays] = useState<number[]>(task?.recurrenceDays ?? [1, 2, 3, 4, 5]);
  const [hasEndDate, setHasEndDate] = useState(Boolean(task?.endDate));

  function toggleDay(day: number) {
    setCustomDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day].sort()
    );
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);

    const title = String(form.get("title") ?? "").trim();
    if (!title) return;

    const description = String(form.get("description") ?? "").trim();
    const categoryId = String(form.get("categoryId") ?? "other");
    const estimatedMinutes = Number(form.get("estimatedMinutes")) || 30;
    const preferredTime = String(form.get("preferredTime") ?? "") || undefined;
    const priority = String(form.get("priority") ?? "Medium") as Priority;
    const startDate = String(form.get("startDate") ?? currentDate);
    const endDate = hasEndDate ? String(form.get("endDate") ?? "") || null : null;
    const reminder = String(form.get("reminder") ?? "").trim() || undefined;

    let computedDays = customDays;
    if (recurrence === "daily") computedDays = [0, 1, 2, 3, 4, 5, 6];
    else if (recurrence === "weekdays") computedDays = [1, 2, 3, 4, 5];
    else if (recurrence === "weekends") computedDays = [0, 6];

    onSave({
      title,
      description,
      categoryId,
      estimatedMinutes,
      preferredTime,
      priority,
      recurrenceType: recurrence,
      recurrenceDays: computedDays,
      startDate,
      endDate,
      reminder,
      isPaused: task?.isPaused ?? false,
      isArchived: task?.isArchived ?? false,
    });
    onClose();
  }

  return (
    <FormDialog
      title={task ? "Edit Routine Task" : "Add Routine Task"}
      open={open}
      onClose={onClose}
    >
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Task Title *
          <input
            name="title"
            defaultValue={task?.title}
            placeholder="e.g. Morning Exercise, Study GATE Mathematics"
            maxLength={140}
            required
            autoFocus
          />
        </label>

        <label>
          Description (Optional)
          <textarea
            name="description"
            defaultValue={task?.description}
            placeholder="Add details, notes, or tips for this routine..."
            rows={2}
            className="routine-textarea"
            maxLength={500}
          />
        </label>

        <div className="form-row">
          <label>
            Category
            <select name="categoryId" defaultValue={task?.categoryId ?? categories[0]?.id}>
              {categories.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Priority
            <select name="priority" defaultValue={task?.priority ?? "Medium"}>
              {priorityLevels.map(p => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="form-row">
          <label>
            Duration (minutes)
            <input
              name="estimatedMinutes"
              type="number"
              min={1}
              max={1440}
              defaultValue={task?.estimatedMinutes ?? 30}
              required
            />
          </label>

          <label>
            Preferred Time (Optional)
            <input
              name="preferredTime"
              type="time"
              defaultValue={task?.preferredTime ?? ""}
            />
          </label>
        </div>

        <label>
          Repeat Frequency
          <select
            name="recurrenceType"
            value={recurrence}
            onChange={e => setRecurrence(e.target.value as RecurrenceType)}
          >
            <option value="none">Does not repeat (One-time)</option>
            <option value="daily">Every day</option>
            <option value="weekdays">Weekdays (Mon–Fri)</option>
            <option value="weekends">Weekends (Sat–Sun)</option>
            <option value="custom">Custom weekdays</option>
          </select>
        </label>

        {recurrence === "custom" && (
          <div className="custom-days-group">
            <span className="custom-days-label">Select days:</span>
            <div className="custom-days-buttons">
              {weekdayNames.map(({ day, label }) => {
                const active = customDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    className={`day-toggle-pill ${active ? "active" : ""}`}
                    onClick={() => toggleDay(day)}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="form-row">
          <label>
            Start Date
            <input
              name="startDate"
              type="date"
              defaultValue={task?.startDate ?? currentDate}
              required
            />
          </label>

          <div>
            <label className="checkbox-label" style={{ marginTop: "24px" }}>
              <input
                type="checkbox"
                checked={hasEndDate}
                onChange={e => setHasEndDate(e.target.checked)}
              />
              Set End Date
            </label>
            {hasEndDate && (
              <input
                name="endDate"
                type="date"
                defaultValue={task?.endDate ?? ""}
                min={task?.startDate ?? currentDate}
                required={hasEndDate}
                style={{ marginTop: "6px" }}
              />
            )}
          </div>
        </div>

        <label>
          Reminder Note (Optional)
          <input
            name="reminder"
            defaultValue={task?.reminder ?? ""}
            placeholder="e.g. Bring water bottle, Check formula sheet"
            maxLength={100}
          />
        </label>

        <div className="form-actions" style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
          <button className="button primary" type="submit" disabled={saving}>
            {saving ? "Saving…" : task ? "Update Task" : "Add Task"}
          </button>
          <button className="button outline" type="button" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </FormDialog>
  );
}
