import { z } from "zod";
import { workspaceSchema, type Workspace, type Session } from "./study.ts";
import { routineStoreSchema, type RoutineStore } from "./routine.ts";

export const backupFileSchema = z.object({
  format: z.literal("mission-iit-backup"),
  version: z.number().int().default(1),
  exportedAt: z.string(),
  workspace: workspaceSchema,
  routine: routineStoreSchema.optional(),
});
export type BackupFile = z.infer<typeof backupFileSchema>;

/**
 * Exports complete application state as a validated JSON file.
 */
export function exportWorkspaceAsJson(workspace: Workspace, routine?: RoutineStore | null) {
  const payload: BackupFile = {
    format: "mission-iit-backup",
    version: 1,
    exportedAt: new Date().toISOString(),
    workspace,
    routine: routine ?? undefined,
  };

  const jsonString = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonString], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const today = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `mission-iit-backup-${today}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Exports logged study sessions as a clean CSV for analysis in Excel / Google Sheets.
 */
export function exportStudySessionsAsCsv(sessions: Session[]) {
  const headers = ["Date", "Kind", "Subject", "Topic", "Minutes", "Attempted", "Correct", "Accuracy %"];
  const rows = sessions.map(s => {
    const accuracy = s.attempted > 0 ? Math.round((s.correct / s.attempted) * 100) : "";
    const cleanTopic = `"${s.topic.replace(/"/g, '""')}"`;
    const cleanSubject = `"${s.subject.replace(/"/g, '""')}"`;
    return [s.date, s.kind, cleanSubject, cleanTopic, s.minutes, s.attempted, s.correct, accuracy].join(",");
  });

  const csvContent = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const today = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `mission-iit-study-sessions-${today}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Validates imported JSON file content against BackupFile schema.
 */
export function validateBackupFile(fileContent: string): {
  success: boolean;
  data?: BackupFile;
  error?: string;
} {
  try {
    const parsed = JSON.parse(fileContent);
    const result = backupFileSchema.safeParse(parsed);
    if (!result.success) {
      return {
        success: false,
        error: `Invalid backup structure: ${result.error.issues[0]?.message ?? "Invalid format"}`,
      };
    }
    return { success: true, data: result.data };
  } catch {
    return { success: false, error: "Malformed JSON file. Please provide a valid backup." };
  }
}
