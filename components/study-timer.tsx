"use client";

import { useState, useEffect, useRef } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Save,
  CheckCircle2,
  Clock,
  Sparkles,
  Timer,
  BookOpen,
} from "lucide-react";
import { subjects, type Kind, type Session, type Workspace } from "@/lib/study";

interface StudyTimerProps {
  currentDate: string;
  onSaveSession: (session: Omit<Session, "id">) => Promise<boolean>;
  saving: boolean;
}

export function StudyTimer({ currentDate, onSaveSession, saving }: StudyTimerProps) {
  const [mode, setMode] = useState<"stopwatch" | "pomodoro">("stopwatch");
  const [pomoMinutes, setPomoMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [subject, setSubject] = useState(subjects[0].name);
  const [topic, setTopic] = useState("");
  const [kind, setKind] = useState<Kind>("Learn");
  const [attempted, setAttempted] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [savedNotice, setSavedNotice] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const accumulatedSecondsRef = useRef<number>(0);

  // Accurate timer using real timestamps to avoid drift
  useEffect(() => {
    if (isRunning) {
      startTimeRef.current = Date.now();
      timerRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
        if (mode === "stopwatch") {
          setSeconds(accumulatedSecondsRef.current + elapsed);
        } else {
          const totalPomoSec = pomoMinutes * 60;
          const remaining = totalPomoSec - (accumulatedSecondsRef.current + elapsed);
          if (remaining <= 0) {
            setSeconds(0);
            setIsRunning(false);
            accumulatedSecondsRef.current = totalPomoSec;
          } else {
            setSeconds(remaining);
          }
        }
      }, 250);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, mode, pomoMinutes]);

  function handleStart() {
    setIsRunning(true);
  }

  function handlePause() {
    setIsRunning(false);
    if (mode === "stopwatch") {
      accumulatedSecondsRef.current = seconds;
    } else {
      const elapsed = pomoMinutes * 60 - seconds;
      accumulatedSecondsRef.current = elapsed;
    }
  }

  function handleReset() {
    setIsRunning(false);
    accumulatedSecondsRef.current = 0;
    setSeconds(mode === "stopwatch" ? 0 : pomoMinutes * 60);
  }

  function handleModeChange(nextMode: "stopwatch" | "pomodoro", minutes = 25) {
    setIsRunning(false);
    setMode(nextMode);
    setPomoMinutes(minutes);
    accumulatedSecondsRef.current = 0;
    setSeconds(nextMode === "stopwatch" ? 0 : minutes * 60);
  }

  const displayTime = () => {
    const totalSec = seconds;
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    if (h > 0) {
      return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    }
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const elapsedStudyMinutes = Math.max(
    1,
    Math.round(
      mode === "stopwatch" ? seconds / 60 : (pomoMinutes * 60 - seconds) / 60
    )
  );

  async function handleSave() {
    if (!topic.trim()) return;
    const success = await onSaveSession({
      date: currentDate,
      kind,
      subject,
      topic: topic.trim(),
      minutes: elapsedStudyMinutes,
      attempted: kind === "Practice" || kind === "PYQ" ? attempted : 0,
      correct: kind === "Practice" || kind === "PYQ" ? correct : 0,
    });

    if (success) {
      setSavedNotice(true);
      handleReset();
      setTimeout(() => setSavedNotice(false), 3500);
    }
  }

  const selectedSubject = subjects.find(s => s.name === subject) ?? subjects[0];

  return (
    <div className="study-timer-container stack">
      <section className="panel section-panel">
        <div className="panel-heading">
          <div>
            <h2>Study Timer & Focus Tracker</h2>
            <p>Accurately track your real study sessions and log them directly into your analytics.</p>
          </div>
          <div className="timer-mode-pills" style={{ display: "flex", gap: "6px" }}>
            <button
              type="button"
              className={`filter-pill ${mode === "stopwatch" ? "active" : ""}`}
              onClick={() => handleModeChange("stopwatch")}
            >
              Stopwatch
            </button>
            <button
              type="button"
              className={`filter-pill ${mode === "pomodoro" && pomoMinutes === 25 ? "active" : ""}`}
              onClick={() => handleModeChange("pomodoro", 25)}
            >
              Pomodoro (25m)
            </button>
            <button
              type="button"
              className={`filter-pill ${mode === "pomodoro" && pomoMinutes === 50 ? "active" : ""}`}
              onClick={() => handleModeChange("pomodoro", 50)}
            >
              Deep Work (50m)
            </button>
          </div>
        </div>

        {/* Large Timer Display */}
        <div className="timer-display-card">
          <div className="timer-digits-display">{displayTime()}</div>
          <span className="muted" style={{ fontSize: "14px", marginTop: "4px" }}>
            {mode === "stopwatch"
              ? isRunning
                ? "Stopwatch running…"
                : seconds > 0
                ? "Paused"
                : "Ready to start"
              : isRunning
              ? `${pomoMinutes}m Focus countdown`
              : seconds === 0
              ? "Pomodoro session complete! 🎉"
              : "Ready"}
          </span>

          {/* Action buttons */}
          <div className="timer-action-buttons">
            {!isRunning ? (
              <button
                type="button"
                className="button primary timer-btn-large"
                onClick={handleStart}
              >
                <Play size={20} /> Start Focus
              </button>
            ) : (
              <button
                type="button"
                className="button outline timer-btn-large"
                style={{ borderColor: "#f59e0b", color: "#f59e0b" }}
                onClick={handlePause}
              >
                <Pause size={20} /> Pause
              </button>
            )}

            <button
              type="button"
              className="button outline"
              onClick={handleReset}
              disabled={seconds === 0 && !isRunning}
            >
              <RotateCcw size={16} /> Reset
            </button>
          </div>
        </div>

        {/* Session Log Form */}
        <div className="panel timer-log-form-card" style={{ marginTop: "18px", padding: "16px" }}>
          <h3 style={{ margin: "0 0 10px", fontSize: "15px", fontWeight: "750" }}>
            Log Study Session ({elapsedStudyMinutes} minutes elapsed)
          </h3>

          <div className="form">
            <div className="form-row">
              <label>
                Activity Type
                <select value={kind} onChange={e => setKind(e.target.value as Kind)}>
                  <option value="Learn">Learn (Concepts & Theory)</option>
                  <option value="Practice">Practice (Problem Solving)</option>
                  <option value="PYQ">PYQ (Previous Year Questions)</option>
                  <option value="Revision">Revision</option>
                  <option value="College">College</option>
                </select>
              </label>

              <label>
                Subject
                <select value={subject} onChange={e => setSubject(e.target.value)}>
                  {subjects.map(s => (
                    <option key={s.name} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                  <option value="College">College</option>
                </select>
              </label>
            </div>

            <label>
              Topic
              <input
                value={topic}
                onChange={e => setTopic(e.target.value)}
                placeholder="e.g. Asymptotic Analysis, Graph Traversal, Deadlocks"
                maxLength={120}
                required
              />
            </label>

            {(kind === "Practice" || kind === "PYQ") && (
              <div className="form-row">
                <label>
                  Questions Attempted
                  <input
                    type="number"
                    min={0}
                    max={1000}
                    value={attempted}
                    onChange={e => setAttempted(Number(e.target.value))}
                  />
                </label>
                <label>
                  Questions Correct
                  <input
                    type="number"
                    min={0}
                    max={1000}
                    value={correct}
                    onChange={e => setCorrect(Number(e.target.value))}
                  />
                </label>
              </div>
            )}

            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "12px" }}>
              <button
                type="button"
                className="button primary"
                disabled={!topic.trim() || saving}
                onClick={handleSave}
              >
                <Save size={16} /> Save Session to Study Log
              </button>

              {savedNotice && (
                <span className="saved-indicator">
                  <CheckCircle2 size={16} /> Session recorded in Analytics & Streak!
                </span>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
