"use client";

import { useState } from "react";
import {
  Trophy,
  Plus,
  Trash2,
  Calendar,
  TrendingUp,
  BarChart3,
  Award,
  Sparkles,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { FormDialog } from "@/components/ui/dialog";
import { subjects, displayDate, type MockTest } from "@/lib/study";

interface MockTestTrackerProps {
  mockTests: MockTest[];
  currentDate: string;
  onAddMockTest: (test: Omit<MockTest, "id">) => void;
  onDeleteMockTest: (id: string) => void;
}

export function MockTestTracker({
  mockTests,
  currentDate,
  onAddMockTest,
  onDeleteMockTest,
}: MockTestTrackerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(currentDate);
  const [subject, setSubject] = useState("Full-Length Mock Test");
  const [score, setScore] = useState(60);
  const [totalMarks, setTotalMarks] = useState(100);
  const [rank, setRank] = useState("");
  const [notes, setNotes] = useState("");

  const totalTests = mockTests.length;
  const highestScore = totalTests > 0 ? Math.max(...mockTests.map(m => m.score)) : 0;
  const avgScore =
    totalTests > 0
      ? (mockTests.reduce((acc, m) => acc + (m.score / m.totalMarks) * 100, 0) / totalTests).toFixed(1)
      : "0";

  const chartData = [...mockTests]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(m => ({
      name: m.title.length > 15 ? m.title.slice(0, 15) + "…" : m.title,
      fullTitle: m.title,
      score: m.score,
      total: m.totalMarks,
      percentage: Math.round((m.score / m.totalMarks) * 100),
      date: displayDate(m.date, { month: "short", day: "numeric" }),
    }));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    onAddMockTest({
      title: title.trim(),
      date,
      subject,
      score: Number(score),
      totalMarks: Number(totalMarks),
      rank: rank.trim() || undefined,
      notes: notes.trim() || undefined,
    });

    setTitle("");
    setRank("");
    setNotes("");
    setIsOpen(false);
  }

  return (
    <div className="mock-tests-container stack">
      <div className="page-heading">
        <div>
          <h1>Mock Test Tracker</h1>
          <p>Track test performance, accuracy trends, and readiness for GATE 2028.</p>
        </div>
        <button type="button" className="button primary" onClick={() => setIsOpen(true)}>
          <Plus size={18} /> Record Mock Test
        </button>
      </div>

      {/* Summary Metrics */}
      <div className="overview-metrics">
        <section className="panel metric">
          <div className="metric-icon blue">
            <Award size={20} />
          </div>
          <div className="metric-label">Tests Taken</div>
          <strong>{totalTests}</strong>
          <small>Total full & subject mocks</small>
        </section>

        <section className="panel metric">
          <div className="metric-icon mint">
            <Trophy size={20} />
          </div>
          <div className="metric-label">Highest Score</div>
          <strong>{totalTests > 0 ? `${highestScore} / 100` : "—"}</strong>
          <small>Personal best record</small>
        </section>

        <section className="panel metric">
          <div className="metric-icon purple">
            <TrendingUp size={20} />
          </div>
          <div className="metric-label">Average Score</div>
          <strong>{totalTests > 0 ? `${avgScore}%` : "—"}</strong>
          <small>Overall average accuracy</small>
        </section>

        <section className="panel metric">
          <div className="metric-icon orange">
            <Calendar size={20} />
          </div>
          <div className="metric-label">Latest Test</div>
          <strong>
            {totalTests > 0
              ? displayDate(mockTests[mockTests.length - 1].date, {
                  month: "short",
                  day: "numeric",
                })
              : "—"}
          </strong>
          <small>Most recent test date</small>
        </section>
      </div>

      {/* Score Trend Chart */}
      {totalTests > 0 && (
        <section className="panel section-panel">
          <div className="panel-heading">
            <div>
              <h2>Score Progression</h2>
              <p>Scores over time across your practice mock tests</p>
            </div>
          </div>
          <div className="chart" style={{ height: "220px", marginTop: "12px" }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="mock-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--line)" vertical={false} strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "var(--muted)", fontSize: 12 }}
                />
                <YAxis
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "var(--muted)", fontSize: 12 }}
                />
                <Tooltip
                  formatter={(val, name, item) => [
                    `${val} marks (${item.payload.percentage}%)`,
                    "Score",
                  ]}
                  labelFormatter={(label, payload) => payload[0]?.payload?.fullTitle}
                  contentStyle={{
                    background: "var(--panel)",
                    border: "1px solid var(--line)",
                    borderRadius: 10,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fill="url(#mock-fill)"
                  dot={{ fill: "#10b981", r: 4 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* Tests Log Table */}
      <section className="panel section-panel">
        <div className="panel-heading">
          <div>
            <h2>Recorded Mock Tests</h2>
            <p>Complete history of test attempts and scores</p>
          </div>
        </div>

        {totalTests === 0 ? (
          <div className="empty">
            <Trophy size={22} />
            <div>
              <strong>No mock tests logged yet.</strong>
              <p className="muted" style={{ margin: "4px 0 0" }}>
                Record your first subject-wise or full-length mock test above.
              </p>
            </div>
          </div>
        ) : (
          <div className="task-list">
            {[...mockTests]
              .sort((a, b) => b.date.localeCompare(a.date))
              .map(test => (
                <div key={test.id} className="task" style={{ alignItems: "center" }}>
                  <div
                    className="metric-icon mint"
                    style={{ width: "36px", height: "36px", borderRadius: "8px" }}
                  >
                    <Trophy size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="task-name">{test.title}</div>
                    <div className="task-meta">
                      <span>{test.subject}</span>
                      <span>·</span>
                      <span>{displayDate(test.date, { month: "short", day: "numeric", year: "numeric" })}</span>
                      {test.rank && (
                        <>
                          <span>·</span>
                          <span style={{ color: "var(--accent)", fontWeight: "650" }}>
                            Rank/Percentile: {test.rank}
                          </span>
                        </>
                      )}
                      {test.notes && (
                        <>
                          <span>·</span>
                          <span className="muted">{test.notes}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div style={{ textAlign: "right", marginRight: "12px" }}>
                    <strong style={{ fontSize: "17px", color: "#10b981" }}>
                      {test.score} / {test.totalMarks}
                    </strong>
                    <small className="muted" style={{ display: "block", fontSize: "11px" }}>
                      {Math.round((test.score / test.totalMarks) * 100)}%
                    </small>
                  </div>

                  <button
                    type="button"
                    className="icon-button shrink-0"
                    title="Delete record"
                    onClick={() => onDeleteMockTest(test.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
          </div>
        )}
      </section>

      {/* Record Mock Test Dialog */}
      <FormDialog title="Record Mock Test Score" open={isOpen} onClose={() => setIsOpen(false)}>
        <form className="form" onSubmit={handleSubmit}>
          <label>
            Mock Test Title *
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Made Easy Full Test 01 / Gate Applied Mock"
              maxLength={120}
              required
              autoFocus
            />
          </label>

          <div className="form-row">
            <label>
              Test Date
              <input type="date" value={date} onChange={e => setDate(e.target.value)} required />
            </label>

            <label>
              Subject / Test Scope
              <select value={subject} onChange={e => setSubject(e.target.value)}>
                <option value="Full-Length Mock Test">Full-Length Mock Test</option>
                {subjects.map(s => (
                  <option key={s.name} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="form-row">
            <label>
              Score Obtained
              <input
                type="number"
                step="0.25"
                min={0}
                max={100}
                value={score}
                onChange={e => setScore(Number(e.target.value))}
                required
              />
            </label>

            <label>
              Total Marks
              <input
                type="number"
                min={1}
                max={100}
                value={totalMarks}
                onChange={e => setTotalMarks(Number(e.target.value))}
                required
              />
            </label>
          </div>

          <label>
            Rank / Percentile (Optional)
            <input
              value={rank}
              onChange={e => setRank(e.target.value)}
              placeholder="e.g. AIR 45 / 98.6%tile"
              maxLength={50}
            />
          </label>

          <label>
            Test Analysis & Notes (Optional)
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="e.g. Negative marks in compiler design. Need to revise LR parsing."
              rows={2}
              className="routine-textarea"
              maxLength={500}
            />
          </label>

          <div style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
            <button type="submit" className="button primary">
              Save Mock Test Score
            </button>
            <button type="button" className="button outline" onClick={() => setIsOpen(false)}>
              Cancel
            </button>
          </div>
        </form>
      </FormDialog>
    </div>
  );
}
