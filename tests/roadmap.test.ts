import test from "node:test";
import assert from "node:assert/strict";
import {
  emptyWorkspace,
  getPhaseProgress,
  phases,
  subjects,
  toggleTopic,
  topicCount,
  topicKey,
} from "../lib/study.ts";

test("Roadmap: Phases 1-3 map every subject and subtopic 1-to-1 without duplicates", () => {
  const mappedTopics = new Set<string>();
  const studyPhases = phases.filter(p => p.focus.length > 0);

  for (const phase of studyPhases) {
    for (const month of phase.months) {
      for (const item of month.items) {
        assert.ok(
          phase.focus.includes(item.subject),
          `Subject ${item.subject} in month ${month.month} must belong to phase ${phase.name}`
        );
        for (const topic of item.topics) {
          const key = topicKey(item.subject, topic);
          assert.equal(mappedTopics.has(key), false, `Duplicate topic mapping: ${key}`);
          mappedTopics.add(key);
        }
      }
    }
  }

  for (const subject of subjects) {
    for (const topic of subject.topics) {
      const key = topicKey(subject.name, topic);
      assert.equal(mappedTopics.has(key), true, `Missing topic from roadmap months: ${key}`);
    }
  }

  assert.equal(mappedTopics.size, topicCount);
});

test("Roadmap: Phase 1 calculates covered, pending, and month-wise progress accurately", () => {
  const foundations = phases[0];
  assert.equal(foundations.name, "Build the foundations");
  assert.equal(foundations.months.length, 4);

  let ws = emptyWorkspace();
  // Complete all 3 Nov 2026 topics and 1 Dec 2026 topic
  ws = toggleTopic(ws, "Programming & Data Structures", "C programming", "2026-11-15");
  ws = toggleTopic(ws, "Programming & Data Structures", "Recursion", "2026-11-20");
  ws = toggleTopic(ws, "Programming & Data Structures", "Arrays and linked lists", "2026-11-28");
  ws = toggleTopic(ws, "Digital Logic", "Boolean algebra and minimization", "2026-12-05");

  const progress = getPhaseProgress(foundations, ws.completed);

  assert.equal(progress.total, 16);
  assert.equal(progress.covered, 4);
  assert.equal(progress.pending, 12);
  assert.equal(progress.percentage, 25);
  assert.equal(progress.subjects.length, 3);

  const nov = progress.months.find(m => m.month === "Nov 2026");
  assert.ok(nov);
  assert.equal(nov.total, 3);
  assert.equal(nov.covered, 3);
  assert.equal(nov.pending, 0);
  assert.equal(nov.percentage, 100);

  const dec = progress.months.find(m => m.month === "Dec 2026");
  assert.ok(dec);
  assert.equal(dec.total, 5);
  assert.equal(dec.covered, 1);
  assert.equal(dec.pending, 4);
  assert.equal(dec.percentage, 20);
});

test("Roadmap: Phase 4 aggregates full-syllabus readiness across all subjects", () => {
  const revisePhase = phases[3];
  assert.equal(revisePhase.id, "revise");

  let ws = emptyWorkspace();
  ws = toggleTopic(ws, "Algorithms", "Asymptotic analysis", "2027-03-10");
  const progress = getPhaseProgress(revisePhase, ws.completed);

  assert.equal(progress.total, topicCount);
  assert.equal(progress.covered, 1);
  assert.equal(progress.pending, topicCount - 1);
  assert.equal(progress.months.length, 3);
});
