"use client";

import { useState } from "react";
import {
  BookOpen,
  ExternalLink,
  Library,
  CheckCircle,
  Clock,
  RotateCcw,
  AlertCircle,
  FileText,
  ListTodo,
} from "lucide-react";
import { subjects, type Task } from "@/lib/study";

interface StudyResourcesProps {
  tasks: Task[];
  onRescheduleTask: (taskId: string, targetDate: string) => void;
  currentDate: string;
}

const standardBooks = [
  { subject: "Algorithms", book: "Introduction to Algorithms (CLRS)", author: "Cormen, Leiserson, Rivest, Stein" },
  { subject: "Programming & Data Structures", book: "The C Programming Language", author: "Kernighan & Ritchie" },
  { subject: "Engineering Mathematics", book: "Higher Engineering Mathematics", author: "B.S. Grewal / Kenneth Rosen (Discrete)" },
  { subject: "Operating Systems", book: "Operating System Concepts", author: "Silberschatz, Galvin, Gagne" },
  { subject: "Database Management Systems", book: "Database System Concepts", author: "Silberschatz, Korth, Sudarshan" },
  { subject: "Computer Networks", book: "Computer Networks", author: "Andrew S. Tanenbaum / Kurose & Ross" },
  { subject: "Theory of Computation", book: "Introduction to Automata Theory, Languages and Computation", author: "Hopcroft, Motwani, Ullman" },
  { subject: "Compiler Design", book: "Compilers: Principles, Techniques, and Tools (Dragon Book)", author: "Aho, Lam, Sethi, Ullman" },
  { subject: "Computer Organization (COA)", book: "Computer Organization and Embedded Systems", author: "Carl Hamacher" },
  { subject: "Digital Logic", book: "Digital Design", author: "M. Morris Mano" },
];

const onlineResources = [
  { name: "GATE Overflow", desc: "Best crowd-sourced PYQ discussions and solutions with verified answers.", url: "https://gateoverflow.in" },
  { name: "NPTEL Video Lectures", desc: "Official IIT professor lectures across all CSE core curriculum subjects.", url: "https://nptel.ac.in" },
  { name: "GeeksforGeeks GATE CS", desc: "Topic-wise notes, quick formula sheets, and past question practice sets.", url: "https://www.geeksforgeeks.org/gate-cs-notes-gq/" },
];

export function StudyResources({ tasks, onRescheduleTask, currentDate }: StudyResourcesProps) {
  const [tab, setTab] = useState<"resources" | "backlog">("resources");

  // Backlog tasks: uncompleted tasks scheduled before today
  const overdueTasks = tasks.filter(t => !t.done && t.date < currentDate);

  return (
    <div className="study-resources-container stack">
      <div className="page-heading">
        <div>
          <h1>Study Resources & Backlog Manager</h1>
          <p>Curated standard textbooks, recommended repositories, and overdue task rescheduling.</p>
        </div>
        <div className="filter-pills" style={{ marginTop: 0 }}>
          <button
            type="button"
            className={`filter-pill ${tab === "resources" ? "active" : ""}`}
            onClick={() => setTab("resources")}
          >
            <Library size={15} /> Reference Books & Links
          </button>
          <button
            type="button"
            className={`filter-pill ${tab === "backlog" ? "active" : ""}`}
            onClick={() => setTab("backlog")}
          >
            <AlertCircle size={15} /> Backlog Tasks ({overdueTasks.length})
          </button>
        </div>
      </div>

      {tab === "backlog" && (
        <section className="panel section-panel">
          <div className="panel-heading">
            <div>
              <h2>Overdue & Missed Study Blocks</h2>
              <p>Tasks scheduled on previous dates that were not checked off.</p>
            </div>
            <span className="pill">{overdueTasks.length} pending backlog items</span>
          </div>

          {overdueTasks.length === 0 ? (
            <div className="empty">
              <CheckCircle size={22} style={{ color: "#10b981" }} />
              <div>
                <strong>Zero backlog! You are completely up to date.</strong>
                <p className="muted" style={{ margin: "4px 0 0" }}>
                  All previous study blocks have been completed or rescheduled.
                </p>
              </div>
            </div>
          ) : (
            <div className="task-list">
              {overdueTasks.map(t => (
                <div key={t.id} className="task" style={{ alignItems: "center" }}>
                  <div className="metric-icon orange" style={{ width: "34px", height: "34px", borderRadius: "8px" }}>
                    <Clock size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="task-name">{t.topic}</div>
                    <div className="task-meta">
                      <span>{t.subject}</span>
                      <span>·</span>
                      <span>{t.kind}</span>
                      <span>·</span>
                      <span style={{ color: "#dc2626", fontWeight: "650" }}>Scheduled for {t.date}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="button outline"
                    style={{ minHeight: "33px", fontSize: "12px", gap: "5px" }}
                    onClick={() => onRescheduleTask(t.id, currentDate)}
                  >
                    <RotateCcw size={14} /> Reschedule to Today
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === "resources" && (
        <>
          {/* Online Portals */}
          <section className="panel section-panel">
            <div className="panel-heading">
              <div>
                <h2>Recommended Preparation Portals</h2>
                <p>Essential online repositories for questions, discussions, and lecture archives.</p>
              </div>
            </div>
            <div className="subject-grid">
              {onlineResources.map(res => (
                <a
                  key={res.name}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="subject-card"
                  style={{ textDecoration: "none", color: "inherit", cursor: "pointer" }}
                >
                  <span className="subject-icon" style={{ background: "var(--soft)", color: "var(--accent)" }}>
                    <ExternalLink size={16} />
                  </span>
                  <div className="subject-info">
                    <strong>{res.name}</strong>
                    <small style={{ margin: "4px 0 0", display: "block" }}>{res.desc}</small>
                  </div>
                </a>
              ))}
            </div>
          </section>

          {/* Standard Textbooks Grid */}
          <section className="panel section-panel">
            <div className="panel-heading">
              <div>
                <h2>Standard Recommended Textbooks (GATE CSE)</h2>
                <p>Industry-standard academic references recommended by IIT professors.</p>
              </div>
            </div>
            <div className="task-list">
              {standardBooks.map(b => (
                <div key={b.subject} className="task" style={{ alignItems: "center" }}>
                  <div className="metric-icon blue" style={{ width: "34px", height: "34px", borderRadius: "8px" }}>
                    <BookOpen size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="task-name">{b.book}</div>
                    <div className="task-meta">
                      <strong style={{ color: "var(--accent)" }}>{b.subject}</strong>
                      <span>·</span>
                      <span>By {b.author}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
