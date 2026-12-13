"use client";

import { useState } from "react";
import { FormDialog } from "@/components/ui/dialog";
import { CopyCheck, Plus, Check } from "lucide-react";
import type { RoutineTemplate } from "@/lib/routine";

interface RoutineTemplatesProps {
  open: boolean;
  onClose: () => void;
  templates: RoutineTemplate[];
  currentDate: string;
  onApplyTemplate: (templateId: string, startDate: string) => void;
}

export function RoutineTemplates({
  open,
  onClose,
  templates,
  currentDate,
  onApplyTemplate,
}: RoutineTemplatesProps) {
  const [appliedNotice, setAppliedNotice] = useState<string | null>(null);

  function handleApply(templateId: string) {
    onApplyTemplate(templateId, currentDate);
    setAppliedNotice(templateId);
    setTimeout(() => {
      setAppliedNotice(null);
      onClose();
    }, 1200);
  }

  return (
    <FormDialog title="Routine Templates" open={open} onClose={onClose}>
      <div className="routine-templates-container">
        <p className="muted" style={{ marginBottom: "16px" }}>
          Load pre-built, balanced schedules into your routine with a single click.
        </p>

        <div className="templates-stack" style={{ display: "grid", gap: "12px" }}>
          {templates.map(tmpl => {
            const isApplied = appliedNotice === tmpl.id;

            return (
              <div key={tmpl.id} className="panel template-card" style={{ padding: "14px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <h3 style={{ fontSize: "16px", fontWeight: "750", margin: 0 }}>{tmpl.name}</h3>
                    <p className="muted" style={{ fontSize: "13px", margin: "4px 0 8px" }}>
                      {tmpl.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="button primary"
                    style={{ minHeight: "34px", fontSize: "13px" }}
                    disabled={isApplied}
                    onClick={() => handleApply(tmpl.id)}
                  >
                    {isApplied ? (
                      <>
                        <Check size={14} /> Applied!
                      </>
                    ) : (
                      <>
                        <Plus size={14} /> Apply Template
                      </>
                    )}
                  </button>
                </div>

                <div className="template-tasks-preview" style={{ borderTop: "1px solid var(--line)", paddingTop: "8px", marginTop: "8px" }}>
                  <small className="muted" style={{ display: "block", marginBottom: "4px", fontWeight: "600" }}>
                    Includes {tmpl.tasks.length} tasks:
                  </small>
                  <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "13px" }}>
                    {tmpl.tasks.map((t, idx) => (
                      <li key={idx} style={{ margin: "2px 0" }}>
                        <strong>{t.title}</strong> — {t.estimatedMinutes} min ({t.preferredTime ?? "Anytime"})
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </FormDialog>
  );
}
