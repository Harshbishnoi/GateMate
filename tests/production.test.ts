import test from "node:test";
import assert from "node:assert/strict";
import {
  emptyWorkspace,
  todayKey,
  toggleTopic,
  topicKey,
  summarize,
  streak,
} from "../lib/study.ts";
import {
  validateBackupFile,
  backupFileSchema,
} from "../lib/backup.ts";
import { isAuthorizedEmail } from "../lib/auth-user.ts";

test("Zero Demo Data: emptyWorkspace produces a pristine state", () => {
  const ws = emptyWorkspace();
  assert.equal(ws.sessions.length, 0, "Initial study sessions must be 0");
  assert.equal(ws.tasks.length, 0, "Initial tasks must be 0");
  assert.equal(Object.keys(ws.completed).length, 0, "Initial completed topics must be 0");
  assert.equal(ws.mockTests?.length, 0, "Initial mock tests must be 0");
  assert.equal(ws.onboarded, false, "Must prompt onboarding on fresh profile");

  const summary = summarize(ws.sessions);
  assert.equal(summary.minutes, 0);
  assert.equal(summary.attempted, 0);
  assert.equal(summary.correct, 0);
  assert.equal(summary.accuracy, null);

  const streakDays = streak(ws.sessions, todayKey());
  assert.equal(streakDays, 0, "Initial streak must be 0 days");
});

test("Backup & Data Safety: validateBackupFile validates valid JSON structure", () => {
  const ws = emptyWorkspace();
  ws.settings.name = "Candidate";
  const validPayload = {
    format: "mission-iit-backup",
    version: 1,
    exportedAt: new Date().toISOString(),
    workspace: ws,
    routine: {
      version: 1,
      categories: [],
      tasks: [],
      completions: {},
      reflections: {},
      templates: [],
    },
  };

  const parsed = backupFileSchema.safeParse(validPayload);
  assert.equal(parsed.success, true);

  const validationResult = validateBackupFile(JSON.stringify(validPayload));
  assert.equal(validationResult.success, true);
  assert.equal(validationResult.data?.workspace.settings.name, "Candidate");
});

test("Backup & Data Safety: validateBackupFile rejects corrupted files", () => {
  const invalidJson = "{ invalid-json }";
  const res1 = validateBackupFile(invalidJson);
  assert.equal(res1.success, false);
  assert.match(res1.error ?? "", /Malformed JSON/);

  const wrongFormat = JSON.stringify({ format: "random", workspace: {} });
  const res2 = validateBackupFile(wrongFormat);
  assert.equal(res2.success, false);
  assert.match(res2.error ?? "", /Invalid backup structure/);
});

test("Access Control: isAuthorizedEmail allows matching user and blocks others", () => {
  const originalEnv = process.env.ALLOWED_USER_EMAIL;
  try {
    process.env.ALLOWED_USER_EMAIL = "aspirant@iit.ac.in";
    assert.equal(isAuthorizedEmail("aspirant@iit.ac.in"), true);
    assert.equal(isAuthorizedEmail("ASPIRANT@IIT.AC.IN"), true, "Case-insensitive check");
    assert.equal(isAuthorizedEmail("unauthorized@gmail.com"), false);
    assert.equal(isAuthorizedEmail(null), false);
    assert.equal(isAuthorizedEmail(undefined), false);

    delete process.env.ALLOWED_USER_EMAIL;
    assert.equal(isAuthorizedEmail("any@gmail.com"), true, "Allows any when ALLOWED_USER_EMAIL is unset");
  } finally {
    process.env.ALLOWED_USER_EMAIL = originalEnv;
  }
});

test("Syllabus & Spaced Revision: Marking topic complete schedules 1, 7, and 21 day reviews", () => {
  const ws = emptyWorkspace();
  const today = "2028-01-01";
  const updated = toggleTopic(ws, "Algorithms", "Asymptotic Analysis", today);

  const key = topicKey("Algorithms", "Asymptotic Analysis");
  assert.equal(Boolean(updated.completed[key]), true);

  // Checks scheduled revisions
  const revisions = updated.tasks.filter(t => t.kind === "Revision" && t.reviewOf === key);
  assert.equal(revisions.length, 3, "Must schedule 3 reviews");

  const dates = revisions.map(r => r.date).sort();
  assert.deepEqual(dates, ["2028-01-02", "2028-01-08", "2028-01-22"]);
});
