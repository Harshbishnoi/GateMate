"use client";

import { useEffect, useState, useCallback } from "react";
import {
  routineStoreSchema,
  defaultCategories,
  getDefaultStarterTasks,
  defaultTemplates,
  getCompletionKey,
  type RoutineTask,
  type RoutineTaskCompletion,
  type RoutineCategory,
  type DailyReflection,
  type RoutineTemplate,
  type RoutineStore,
} from "@/lib/routine";
import { todayKey } from "@/lib/study";

const STORAGE_KEY = "mission-iit-routine-v1";

export function useRoutine(account?: string | null) {
  const [store, setStore] = useState<RoutineStore | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const today = todayKey();

  // Load from local storage and sync across multiple hook instances
  useEffect(() => {
    const readFromStorage = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          const validated = routineStoreSchema.safeParse(parsed);
          if (validated.success) {
            setStore(validated.data);
            setLoading(false);
            return;
          }
        }

        // Initial clean state for personal production launch
        const initial: RoutineStore = {
          version: 1,
          categories: defaultCategories,
          tasks: [],
          completions: {},
          reflections: {},
          templates: defaultTemplates,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        setStore(initial);
      } catch {
        setError("Unable to access local routine storage.");
        setStore({
          version: 1,
          categories: defaultCategories,
          tasks: [],
          completions: {},
          reflections: {},
          templates: defaultTemplates,
        });
      } finally {
        setLoading(false);
      }
    };

    readFromStorage();

    const handleSync = () => readFromStorage();
    window.addEventListener("mission-iit-routine-updated", handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener("mission-iit-routine-updated", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, [today]);

  const persist = useCallback((nextStore: RoutineStore) => {
    setSaving(true);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextStore));
      setStore(nextStore);
      window.dispatchEvent(new Event("mission-iit-routine-updated"));
      return true;
    } catch (err) {
      setError("Failed to save changes to storage.");
      return false;
    } finally {
      setSaving(false);
    }
  }, []);

  const addTask = useCallback(
    (
      newTask: Omit<RoutineTask, "id" | "createdAt" | "updatedAt" | "order" | "description" | "recurrenceDays" | "startDate" | "isPaused" | "isArchived"> & {
        description?: string;
        order?: number;
        recurrenceDays?: number[];
        startDate?: string;
        isPaused?: boolean;
        isArchived?: boolean;
      }
    ) => {
      if (!store) return false;
      const now = new Date().toISOString();
      const task: RoutineTask = {
        description: "",
        recurrenceDays: [0, 1, 2, 3, 4, 5, 6],
        startDate: todayKey(),
        isPaused: false,
        isArchived: false,
        ...newTask,
        id: crypto.randomUUID(),
        order: newTask.order ?? store.tasks.length + 1,
        createdAt: now,
        updatedAt: now,
      };
      const nextStore: RoutineStore = {
        ...store,
        tasks: [...store.tasks, task],
      };
      return persist(nextStore);
    },
    [store, persist]
  );

  const updateTask = useCallback(
    (taskId: string, updates: Partial<Omit<RoutineTask, "id" | "createdAt">>) => {
      if (!store) return false;
      const now = new Date().toISOString();
      const nextStore: RoutineStore = {
        ...store,
        tasks: store.tasks.map(t => (t.id === taskId ? { ...t, ...updates, updatedAt: now } : t)),
      };
      return persist(nextStore);
    },
    [store, persist]
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      if (!store) return false;
      const nextStore: RoutineStore = {
        ...store,
        tasks: store.tasks.filter(t => t.id !== taskId),
      };
      return persist(nextStore);
    },
    [store, persist]
  );

  const toggleTaskCompletion = useCallback(
    (taskId: string, date: string) => {
      if (!store) return false;
      const key = getCompletionKey(taskId, date);
      const existing = store.completions[key];
      const isCurrentlyCompleted = existing?.completed === true;

      const updatedRecord: RoutineTaskCompletion = {
        id: key,
        taskId,
        date,
        completed: !isCurrentlyCompleted,
        completedAt: new Date().toISOString(),
      };

      const nextStore: RoutineStore = {
        ...store,
        completions: {
          ...store.completions,
          [key]: updatedRecord,
        },
      };

      return persist(nextStore);
    },
    [store, persist]
  );

  const pauseTask = useCallback(
    (taskId: string) => {
      if (!store) return false;
      const nextStore: RoutineStore = {
        ...store,
        tasks: store.tasks.map(t => (t.id === taskId ? { ...t, isPaused: !t.isPaused } : t)),
      };
      return persist(nextStore);
    },
    [store, persist]
  );

  const archiveTask = useCallback(
    (taskId: string) => {
      if (!store) return false;
      const nextStore: RoutineStore = {
        ...store,
        tasks: store.tasks.map(t => (t.id === taskId ? { ...t, isArchived: !t.isArchived } : t)),
      };
      return persist(nextStore);
    },
    [store, persist]
  );

  const duplicateTask = useCallback(
    (task: RoutineTask) => {
      if (!store) return false;
      const now = new Date().toISOString();
      const copy: RoutineTask = {
        ...task,
        id: crypto.randomUUID(),
        title: `${task.title} (Copy)`,
        order: store.tasks.length + 1,
        createdAt: now,
        updatedAt: now,
      };
      const nextStore: RoutineStore = {
        ...store,
        tasks: [...store.tasks, copy],
      };
      return persist(nextStore);
    },
    [store, persist]
  );

  const reorderTasks = useCallback(
    (reorderedIds: string[]) => {
      if (!store) return false;
      const taskMap = new Map(store.tasks.map(t => [t.id, t]));
      const updatedTasks: RoutineTask[] = [];

      reorderedIds.forEach((id, index) => {
        const t = taskMap.get(id);
        if (t) {
          updatedTasks.push({ ...t, order: index + 1 });
          taskMap.delete(id);
        }
      });

      // Append any tasks that weren't in reorderedIds
      taskMap.forEach(t => updatedTasks.push(t));

      const nextStore: RoutineStore = {
        ...store,
        tasks: updatedTasks,
      };
      return persist(nextStore);
    },
    [store, persist]
  );

  const addCategory = useCallback(
    (category: Omit<RoutineCategory, "id">) => {
      if (!store) return false;
      const newCategory: RoutineCategory = {
        ...category,
        id: crypto.randomUUID(),
      };
      const nextStore: RoutineStore = {
        ...store,
        categories: [...store.categories, newCategory],
      };
      return persist(nextStore);
    },
    [store, persist]
  );

  const updateCategory = useCallback(
    (categoryId: string, updates: Partial<Omit<RoutineCategory, "id">>) => {
      if (!store) return false;
      const nextStore: RoutineStore = {
        ...store,
        categories: store.categories.map(c => (c.id === categoryId ? { ...c, ...updates } : c)),
      };
      return persist(nextStore);
    },
    [store, persist]
  );

  const deleteCategory = useCallback(
    (categoryId: string) => {
      if (!store) return false;
      // Reassign affected tasks to "other"
      const updatedTasks = store.tasks.map(t => (t.categoryId === categoryId ? { ...t, categoryId: "other" } : t));
      const nextStore: RoutineStore = {
        ...store,
        categories: store.categories.filter(c => c.id !== categoryId),
        tasks: updatedTasks,
      };
      return persist(nextStore);
    },
    [store, persist]
  );

  const saveReflection = useCallback(
    (reflection: DailyReflection) => {
      if (!store) return false;
      const nextStore: RoutineStore = {
        ...store,
        reflections: {
          ...store.reflections,
          [reflection.date]: reflection,
        },
      };
      return persist(nextStore);
    },
    [store, persist]
  );

  const applyTemplate = useCallback(
    (templateId: string, startDate: string) => {
      if (!store) return false;
      const tmpl = store.templates.find(t => t.id === templateId);
      if (!tmpl) return false;

      const now = new Date().toISOString();
      let currentMaxOrder = store.tasks.length;
      const newTasks: RoutineTask[] = tmpl.tasks.map(t => {
        currentMaxOrder++;
        return {
          ...t,
          id: crypto.randomUUID(),
          startDate,
          order: currentMaxOrder,
          createdAt: now,
          updatedAt: now,
        };
      });

      const nextStore: RoutineStore = {
        ...store,
        tasks: [...store.tasks, ...newTasks],
      };
      return persist(nextStore);
    },
    [store, persist]
  );

  const resetRoutine = useCallback(() => {
    const cleanStore: RoutineStore = {
      version: 1,
      categories: defaultCategories,
      tasks: [],
      completions: {},
      reflections: {},
      templates: defaultTemplates,
    };
    return persist(cleanStore);
  }, [persist]);

  const importRoutineStore = useCallback(
    (newStore: RoutineStore) => {
      return persist(newStore);
    },
    [persist]
  );

  return {
    store,
    tasks: store?.tasks ?? [],
    completions: store?.completions ?? {},
    categories: store?.categories ?? defaultCategories,
    reflections: store?.reflections ?? {},
    templates: store?.templates ?? defaultTemplates,
    loading,
    saving,
    error,
    clearError: () => setError(""),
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
    resetRoutine,
    importRoutineStore,
  };
}
