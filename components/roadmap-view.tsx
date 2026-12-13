"use client";

import { useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  CircleDashed,
  RotateCcw,
  Target,
  Trophy,
} from "lucide-react";
import {
  displayDate,
  getPhaseProgress,
  phases,
  type RoadmapPhase,
} from "@/lib/study";

type StatusFilter = "all" | "pending" | "covered";

interface RoadmapViewProps {
  completed: Record<string, string>;
  saving: boolean;
  onToggleTopic: (subject: string, topic: string) => void;
  onOpenRevisions: () => void;
  onOpenMockTests: () => void;
}

export function RoadmapView({
  completed,
  saving,
  onToggleTopic,
  onOpenRevisions,
  onOpenMockTests,
}: RoadmapViewProps) {
  const [selectedPhaseId, setSelectedPhaseId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [monthFilter, setMonthFilter] = useState<string>("all");

  const selectedPhase: RoadmapPhase | null =
    phases.find(p => p.id === selectedPhaseId) ?? null;

  function openPhase(phaseId: string, initialMonth = "all") {
    setSelectedPhaseId(phaseId);
    setStatusFilter("all");
    setMonthFilter(initialMonth);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function backToRoadmap() {
    setSelectedPhaseId(null);
    setStatusFilter("all");
    setMonthFilter("all");
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  if (selectedPhase) {
    const stats = getPhaseProgress(selectedPhase, completed);
    const hasSubjectMonths = selectedPhase.focus.length > 0;

    const visibleSubjects = stats.subjects
      .map(subj => {
        const topicsByMonth =
          monthFilter === "all"
            ? subj.topics
            : subj.topics.filter(t => t.month === monthFilter);

        const filteredTopics = topicsByMonth.filter(t => {
          if (statusFilter === "pending") return !t.covered;
          if (statusFilter === "covered") return t.covered;
          return true;
        });

        return {
          ...subj,
          topicsInScope: topicsByMonth,
          filteredTopics,
        };
      })
      .filter(subj =>
        monthFilter === "all" ? true : subj.topicsInScope.length > 0
      );

    const anyVisibleTopics = visibleSubjects.some(
      s => s.filteredTopics.length > 0
    );

    return (
      <div className="stack">
        {/* Top bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            className="button outline"
            onClick={backToRoadmap}
          >
            <ArrowLeft size={16} /> Back to Roadmap
          </button>

          <div className="filter-pills">
            {phases.map(phase => (
              <button
                key={phase.id}
                type="button"
                className={
                  "filter-pill " +
                  (phase.id === selectedPhase.id ? "active" : "")
                }
                onClick={() => openPhase(phase.id)}
              >
                {phase.name}
              </button>
            ))}
          </div>
        </div>

        {/* Phase Header & Progress Summary */}
        <section className="panel section-panel">
          <div className="panel-heading">
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  marginBottom: "4px",
                }}
              >
                <span className="pill">{selectedPhase.timing}</span>
                <span className="muted" style={{ fontSize: "13px", margin: 0 }}>
                  {hasSubjectMonths
                    ? `${stats.subjects.length} focus subjects`
                    : "Full syllabus revision & mocks"}
                </span>
              </div>
              <h2 style={{ fontSize: "20px", marginTop: "4px" }}>
                {selectedPhase.name}
              </h2>
              <p>{selectedPhase.description}</p>
            </div>

            <div style={{ textAlign: "right" }}>
              <strong
                style={{
                  fontSize: "26px",
                  letterSpacing: "-0.04em",
                  color: stats.percentage === 100 ? "#10b981" : "var(--accent)",
                }}
              >
                {stats.percentage}%
              </strong>
              <small className="muted" style={{ display: "block", margin: 0 }}>
                {stats.covered} of {stats.total} covered
              </small>
            </div>
          </div>

          <div className="progress" style={{ height: "8px", margin: "12px 0 14px" }}>
            <span
              style={{
                width: `${stats.percentage}%`,
                background:
                  stats.percentage === 100 ? "#10b981" : "var(--accent)",
              }}
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
              gap: "10px",
            }}
          >
            <div
              style={{
                padding: "10px 12px",
                borderRadius: "9px",
                border: "1px solid var(--line)",
                background: "var(--field)",
              }}
            >
              <small className="muted" style={{ display: "block", margin: 0 }}>
                Total Subtopics
              </small>
              <strong style={{ fontSize: "20px" }}>{stats.total}</strong>
            </div>
            <div
              style={{
                padding: "10px 12px",
                borderRadius: "9px",
                border: "1px solid var(--line)",
                background: "var(--field)",
              }}
            >
              <small className="muted" style={{ display: "block", margin: 0 }}>
                Covered
              </small>
              <strong style={{ fontSize: "20px", color: "#10b981" }}>
                {stats.covered}
              </strong>
            </div>
            <div
              style={{
                padding: "10px 12px",
                borderRadius: "9px",
                border: "1px solid var(--line)",
                background: "var(--field)",
              }}
            >
              <small className="muted" style={{ display: "block", margin: 0 }}>
                Pending
              </small>
              <strong style={{ fontSize: "20px", color: "#f59e0b" }}>
                {stats.pending}
              </strong>
            </div>
          </div>

          {!hasSubjectMonths && (
            <div
              style={{
                display: "flex",
                gap: "10px",
                flexWrap: "wrap",
                marginTop: "14px",
              }}
            >
              <button
                type="button"
                className="button primary"
                onClick={onOpenRevisions}
              >
                <RotateCcw size={16} /> Open revisions
              </button>
              <button
                type="button"
                className="button outline"
                onClick={onOpenMockTests}
              >
                <Trophy size={16} /> Open mock tests
              </button>
            </div>
          )}
        </section>

        {/* Month-wise Breakdown */}
        <section className="panel section-panel">
          <div className="panel-heading">
            <div>
              <h2>Month-wise roadmap ({selectedPhase.timing})</h2>
              <p>
                {hasSubjectMonths
                  ? "Click any month below to filter its subtopics and track monthly coverage."
                  : "Monthly revision and test milestones leading up to GATE 2028."}
              </p>
            </div>
            {monthFilter !== "all" && (
              <button
                type="button"
                className="text-button"
                onClick={() => setMonthFilter("all")}
              >
                Show all months
              </button>
            )}
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
              gap: "12px",
              marginTop: "10px",
            }}
          >
            {stats.months.map(m => {
              const isSelected = monthFilter === m.month;
              return (
                <button
                  key={m.month}
                  type="button"
                  onClick={() =>
                    hasSubjectMonths
                      ? setMonthFilter(isSelected ? "all" : m.month)
                      : undefined
                  }
                  style={{
                    textAlign: "left",
                    padding: "13px",
                    borderRadius: "10px",
                    border: isSelected
                      ? "1.5px solid var(--accent)"
                      : "1px solid var(--line)",
                    background: isSelected ? "var(--soft)" : "var(--field)",
                    cursor: hasSubjectMonths ? "pointer" : "default",
                    display: "grid",
                    gap: "6px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "6px",
                    }}
                  >
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "5px",
                        fontSize: "13px",
                        fontWeight: 750,
                        color: "var(--accent)",
                      }}
                    >
                      <Calendar size={14} /> {m.month}
                    </span>
                    {m.total > 0 && (
                      <span
                        className="pill"
                        style={{
                          fontSize: "11px",
                          padding: "2px 8px",
                          background:
                            m.percentage === 100
                              ? "rgba(16, 185, 129, 0.16)"
                              : undefined,
                          color: m.percentage === 100 ? "#10b981" : undefined,
                        }}
                      >
                        {m.covered}/{m.total}
                      </span>
                    )}
                  </div>
                  <div
                    style={{
                      fontSize: "13px",
                      fontWeight: 620,
                      color: "var(--text)",
                      lineHeight: 1.35,
                    }}
                  >
                    {m.summary}
                  </div>
                  {m.total > 0 && (
                    <>
                      <div className="progress" style={{ marginTop: "2px" }}>
                        <span
                          style={{
                            width: `${m.percentage}%`,
                            background:
                              m.percentage === 100
                                ? "#10b981"
                                : "var(--accent)",
                          }}
                        />
                      </div>
                      <small className="muted" style={{ fontSize: "11px", margin: 0 }}>
                        {m.percentage}% · {m.pending} pending
                      </small>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Filter Toolbar */}
        <section className="panel section-panel">
          <div className="routine-toolbar">
            <div className="filter-pills" role="group" aria-label="Filter subtopics by status">
              <button
                type="button"
                className={"filter-pill " + (statusFilter === "all" ? "active" : "")}
                onClick={() => setStatusFilter("all")}
              >
                All ({stats.total})
              </button>
              <button
                type="button"
                className={"filter-pill " + (statusFilter === "pending" ? "active" : "")}
                onClick={() => setStatusFilter("pending")}
              >
                Pending ({stats.pending})
              </button>
              <button
                type="button"
                className={"filter-pill " + (statusFilter === "covered" ? "active" : "")}
                onClick={() => setStatusFilter("covered")}
              >
                Covered ({stats.covered})
              </button>
            </div>

            {hasSubjectMonths && (
              <div className="filter-pills" role="group" aria-label="Filter subtopics by month">
                <button
                  type="button"
                  className={"filter-pill " + (monthFilter === "all" ? "active" : "")}
                  onClick={() => setMonthFilter("all")}
                >
                  All months
                </button>
                {stats.months.map(m => (
                  <button
                    key={m.month}
                    type="button"
                    className={"filter-pill " + (monthFilter === m.month ? "active" : "")}
                    onClick={() => setMonthFilter(m.month)}
                  >
                    {m.month}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Subjects & Subtopics */}
        {!anyVisibleTopics ? (
          <section className="panel section-panel">
            <p className="empty">
              <CheckCircle2 size={20} />
              {statusFilter === "pending"
                ? "All subtopics in this selection are covered!"
                : statusFilter === "covered"
                ? "No covered subtopics in this selection yet — check off a subtopic as you complete it."
                : "No subtopics match this filter."}
            </p>
          </section>
        ) : (
          <div className="syllabus-grid">
            {visibleSubjects.map(subject => {
              if (subject.filteredTopics.length === 0) return null;
              return (
                <section className="panel section-panel" key={subject.subject}>
                  <div className="panel-heading" style={{ marginBottom: "8px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <span
                        className="subject-icon"
                        style={{
                          color: subject.color,
                          background: subject.color + "1a",
                        }}
                      >
                        <BookOpen size={17} />
                      </span>
                      <div>
                        <h2>{subject.subject}</h2>
                        <small className="muted" style={{ margin: 0, fontSize: "12px" }}>
                          {subject.covered} / {subject.total} covered ·{" "}
                          {subject.pending} pending
                        </small>
                      </div>
                    </div>
                    <span className="pill">{subject.percentage}%</span>
                  </div>

                  <div className="progress" style={{ marginBottom: "10px" }}>
                    <span
                      style={{
                        width: `${subject.percentage}%`,
                        background: subject.color,
                      }}
                    />
                  </div>

                  <div className="topic-list">
                    {subject.filteredTopics.map(row => (
                      <label
                        key={row.topic}
                        style={{
                          justifyContent: "space-between",
                          borderBottom: "1px solid var(--line)",
                          paddingBlock: "6px",
                        }}
                      >
                        <span
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            minWidth: 0,
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={row.covered}
                            disabled={saving}
                            onChange={() =>
                              onToggleTopic(subject.subject, row.topic)
                            }
                          />
                          <span
                            style={{
                              textDecoration: row.covered
                                ? "line-through"
                                : "none",
                              color: row.covered
                                ? "var(--muted)"
                                : "var(--text)",
                            }}
                          >
                            {row.topic}
                          </span>
                        </span>

                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                            flexShrink: 0,
                          }}
                        >
                          {hasSubjectMonths && (
                            <span
                              style={{
                                fontSize: "11px",
                                fontWeight: 650,
                                color: "var(--muted)",
                                padding: "2px 7px",
                                borderRadius: "99px",
                                border: "1px solid var(--line)",
                              }}
                            >
                              {row.month}
                            </span>
                          )}
                          {row.covered ? (
                            <span
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "4px",
                                fontSize: "11px",
                                fontWeight: 700,
                                padding: "2px 8px",
                                borderRadius: "99px",
                                background: "rgba(16, 185, 129, 0.14)",
                                color: "#10b981",
                              }}
                            >
                              <CheckCircle2 size={12} />
                              {row.completedDate
                                ? displayDate(row.completedDate, {
                                    month: "short",
                                    day: "numeric",
                                  })
                                : "Covered"}
                            </span>
                          ) : (
                            <span
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "4px",
                                fontSize: "11px",
                                fontWeight: 700,
                                padding: "2px 8px",
                                borderRadius: "99px",
                                background: "rgba(245, 158, 11, 0.14)",
                                color: "#d97706",
                              }}
                            >
                              <CircleDashed size={12} /> Pending
                            </span>
                          )}
                        </span>
                      </label>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Overview Mode: 4 Phase Cards with Live Completion & Month-Wise Progress
  return (
    <div className="stack">
      {phases.map(phase => {
        const stats = getPhaseProgress(phase, completed);
        const hasSubjectMonths = phase.focus.length > 0;

        return (
          <section className="panel section-panel phase" key={phase.id}>
            <div
              className={
                "metric-icon " + (stats.percentage === 100 ? "mint" : "purple")
              }
            >
              <Target size={20} />
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "10px",
                  flexWrap: "wrap",
                }}
              >
                <small>{phase.timing}</small>
                <span className="pill">
                  {stats.covered} / {stats.total} covered ({stats.percentage}%)
                </span>
              </div>

              <h2 style={{ marginTop: "2px" }}>{phase.name}</h2>
              <p style={{ marginTop: "4px" }}>
                {phase.focus.length
                  ? phase.focus.join(" · ")
                  : phase.description}
              </p>

              <div className="progress" style={{ margin: "12px 0" }}>
                <span
                  style={{
                    width: `${stats.percentage}%`,
                    background:
                      stats.percentage === 100 ? "#10b981" : "var(--accent)",
                  }}
                />
              </div>

              {/* Month-wise mini cards */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
                  gap: "8px",
                  marginBottom: "12px",
                }}
              >
                {stats.months.map(m => (
                  <button
                    key={m.month}
                    type="button"
                    onClick={() =>
                      openPhase(phase.id, hasSubjectMonths ? m.month : "all")
                    }
                    style={{
                      textAlign: "left",
                      padding: "9px 11px",
                      borderRadius: "8px",
                      border: "1px solid var(--line)",
                      background: "var(--field)",
                      display: "grid",
                      gap: "4px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "6px",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "12px",
                          fontWeight: 750,
                          color: "var(--accent)",
                        }}
                      >
                        {m.month}
                      </span>
                      {m.total > 0 && (
                        <span
                          style={{
                            fontSize: "11px",
                            fontWeight: 700,
                            color:
                              m.percentage === 100
                                ? "#10b981"
                                : "var(--muted)",
                          }}
                        >
                          {m.covered}/{m.total}
                        </span>
                      )}
                    </div>
                    <span
                      style={{
                        fontSize: "12px",
                        color: "var(--text)",
                        lineHeight: 1.3,
                      }}
                    >
                      {m.summary}
                    </span>
                    {m.total > 0 && (
                      <div className="progress" style={{ height: "4px", marginTop: "2px" }}>
                        <span
                          style={{
                            width: `${m.percentage}%`,
                            background:
                              m.percentage === 100
                                ? "#10b981"
                                : "var(--accent)",
                          }}
                        />
                      </div>
                    )}
                  </button>
                ))}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="text-button"
                  style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}
                  onClick={() => openPhase(phase.id)}
                >
                  Track syllabus <ChevronRight size={15} />
                </button>
                {!hasSubjectMonths && (
                  <button
                    type="button"
                    className="text-button"
                    style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}
                    onClick={onOpenRevisions}
                  >
                    Open revisions <ChevronRight size={15} />
                  </button>
                )}
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
