import { GraduationCap, ShieldCheck, Target, CheckCircle2, Lock } from "lucide-react";
import type { ReactNode } from "react";

export function PublicLanding({ signInControl }: { signInControl: ReactNode }) {
  return (
    <div className="app" style={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <header className="topbar" style={{ justifyContent: "space-between" }}>
        <div className="brand" style={{ margin: 0 }}>
          <div className="brand-icon">
            <GraduationCap size={24} />
          </div>
          <div>
            <strong>Mission IIT</strong>
            <small>GATE CSE 2028</small>
          </div>
        </div>
        <div>{signInControl}</div>
      </header>

      <main
        className="content"
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          maxWidth: "800px",
          padding: "60px 20px",
        }}
      >
        <div className="hero-tag" style={{ margin: "0 auto 16px", borderColor: "var(--accent)" }}>
          <span style={{ background: "var(--accent)" }} /> Private Workspace
        </div>

        <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.2rem)", fontWeight: 800, lineHeight: 1.15 }}>
          Mission IIT — GATE 2028
        </h1>

        <p
          className="muted"
          style={{
            fontSize: "18px",
            maxWidth: "600px",
            margin: "16px auto 32px",
            lineHeight: 1.5,
          }}
        >
          A private, personal preparation platform for GATE CSE. Track real study hours, daily habits,
          full syllabus coverage, and spaced revisions with zero fake metrics.
        </p>

        <div style={{ display: "flex", gap: "12px", justifyContent: "center", marginBottom: "40px" }}>
          {signInControl}
        </div>

        <div
          className="overview-grid"
          style={{ width: "100%", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", marginTop: "20px" }}
        >
          <div className="panel" style={{ padding: "18px", textAlign: "left" }}>
            <div className="metric-icon blue" style={{ marginBottom: "10px" }}>
              <Target size={18} />
            </div>
            <strong style={{ display: "block", fontSize: "15px" }}>Syllabus & Spaced Review</strong>
            <p className="muted" style={{ fontSize: "13px", marginTop: "4px" }}>
              11 core subjects with automatic 1, 7, and 21 day revision schedules.
            </p>
          </div>

          <div className="panel" style={{ padding: "18px", textAlign: "left" }}>
            <div className="metric-icon mint" style={{ marginBottom: "10px" }}>
              <CheckCircle2 size={18} />
            </div>
            <strong style={{ display: "block", fontSize: "15px" }}>Daily Routine & Habits</strong>
            <p className="muted" style={{ fontSize: "13px", marginTop: "4px" }}>
              Custom checklists, timeline schedules, and habit streak tracking.
            </p>
          </div>

          <div className="panel" style={{ padding: "18px", textAlign: "left" }}>
            <div className="metric-icon purple" style={{ marginBottom: "10px" }}>
              <Lock size={18} />
            </div>
            <strong style={{ display: "block", fontSize: "15px" }}>Single-User Security</strong>
            <p className="muted" style={{ fontSize: "13px", marginTop: "4px" }}>
              Server-side access control protecting personal study records and data.
            </p>
          </div>
        </div>
      </main>

      <footer
        style={{
          borderTop: "1px solid var(--line)",
          padding: "20px",
          textAlign: "center",
          fontSize: "13px",
          color: "var(--muted)",
        }}
      >
        Mission IIT — GATE 2028 · Small Habits. Big Results.
      </footer>
    </div>
  );
}
