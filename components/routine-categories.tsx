"use client";

import { useState } from "react";
import { FormDialog } from "@/components/ui/dialog";
import { Plus, Trash2, Edit2, Layers, Check } from "lucide-react";
import type { RoutineCategory } from "@/lib/routine";

interface RoutineCategoriesProps {
  open: boolean;
  onClose: () => void;
  categories: RoutineCategory[];
  onAddCategory: (category: Omit<RoutineCategory, "id">) => void;
  onUpdateCategory: (id: string, updates: Partial<Omit<RoutineCategory, "id">>) => void;
  onDeleteCategory: (id: string) => void;
}

const presetColors = [
  "#6366f1",
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ec4899",
  "#8b5cf6",
  "#14b8a6",
  "#ef4444",
  "#64748b",
];

const presetIcons = [
  "Activity",
  "GraduationCap",
  "School",
  "Code2",
  "BookOpen",
  "Sparkles",
  "CheckCircle2",
  "Layers",
  "Folder",
];

export function RoutineCategories({
  open,
  onClose,
  categories,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
}: RoutineCategoriesProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [color, setColor] = useState(presetColors[0]);
  const [icon, setIcon] = useState(presetIcons[0]);
  const [isAdding, setIsAdding] = useState(false);

  function startEdit(cat: RoutineCategory) {
    setEditingId(cat.id);
    setName(cat.name);
    setColor(cat.color);
    setIcon(cat.icon);
    setIsAdding(false);
  }

  function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingId) {
      onUpdateCategory(editingId, { name: name.trim(), color, icon });
      setEditingId(null);
    } else if (isAdding) {
      onAddCategory({ name: name.trim(), color, icon });
      setIsAdding(false);
    }
    setName("");
  }

  return (
    <FormDialog title="Manage Task Categories" open={open} onClose={onClose}>
      <div className="categories-manager-container">
        <p className="muted" style={{ marginBottom: "16px" }}>
          Organize your routine tasks with custom categories, colors, and icons. Deleting a category
          moves affected tasks to &quot;Other&quot; without deleting them.
        </p>

        {/* Existing Categories List */}
        <div className="categories-list">
          {categories.map(cat => (
            <div key={cat.id} className="category-item-row">
              <div
                className="category-color-swatch"
                style={{ background: cat.color }}
              />
              <span className="category-item-name">{cat.name}</span>
              {cat.isDefault && <span className="default-pill">Default</span>}

              <div className="category-item-actions ml-auto">
                <button
                  type="button"
                  className="icon-button"
                  title="Edit category"
                  onClick={() => startEdit(cat)}
                >
                  <Edit2 size={14} />
                </button>
                {!cat.isDefault && (
                  <button
                    type="button"
                    className="icon-button"
                    title="Delete category"
                    onClick={() => onDeleteCategory(cat.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Add / Edit Form */}
        {(isAdding || editingId) && (
          <form className="category-edit-form panel" onSubmit={handleSaveEdit}>
            <h4>{editingId ? "Edit Category" : "New Category"}</h4>
            <label>
              Category Name
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Health & Fitness"
                maxLength={60}
                required
                autoFocus
              />
            </label>

            <div className="color-selector">
              <span className="color-selector-label">Color:</span>
              <div className="color-swatches-grid">
                {presetColors.map(c => (
                  <button
                    key={c}
                    type="button"
                    className={`color-pick-circle ${color === c ? "active" : ""}`}
                    style={{ background: c }}
                    onClick={() => setColor(c)}
                  >
                    {color === c && <Check size={12} color="#fff" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-actions" style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
              <button type="submit" className="button primary">
                {editingId ? "Save Changes" : "Create Category"}
              </button>
              <button
                type="button"
                className="button outline"
                onClick={() => {
                  setEditingId(null);
                  setIsAdding(false);
                  setName("");
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {!isAdding && !editingId && (
          <button
            type="button"
            className="button outline"
            style={{ width: "100%", marginTop: "14px" }}
            onClick={() => {
              setIsAdding(true);
              setName("");
              setColor(presetColors[0]);
              setIcon(presetIcons[0]);
            }}
          >
            <Plus size={16} /> Add Custom Category
          </button>
        )}
      </div>
    </FormDialog>
  );
}
