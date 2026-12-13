"use client";

import { useState } from "react";
import {
  GraduationCap,
  Calendar,
  Clock,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Check,
  Building2,
  BookOpen,
  Target,
  ListTodo,
} from "lucide-react";
import { FormDialog } from "@/components/ui/dialog";
import { subjects, type UserProfile } from "@/lib/study";

interface OnboardingDialogProps {
  open: boolean;
  onClose: () => void;
  initialName?: string;
  onComplete: (data: {
    name: string;
    profile: UserProfile;
    weekdayMinutes: number;
    sundayMinutes: number;
    targetDate: string;
    starterRoutineTasks: Array<{
      title: string;
      category: string;
      minutes: number;
      preferredTime: string;
    }>;
    createCollegeBlocks: boolean;
  }) => void;
}

const defaultStarterOptions = [
  { title: "Morning Exercise & Stretching", category: "health", minutes: 30, preferredTime: "07:00", checked: true },
  { title: "Study GATE Mathematics", category: "gate", minutes: 60, preferredTime: "09:00", checked: true },
  { title: "Practice Coding (Data Structures)", category: "coding", minutes: 45, preferredTime: "17:00", checked: true },
  { title: "Read a Book / Technical Notes", category: "reading", minutes: 20, preferredTime: "21:30", checked: true },
  { title: "Meditation & Day Reflection", category: "growth", minutes: 15, preferredTime: "22:15", checked: true },
];

export function OnboardingDialog({
  open,
  onClose,
  initialName = "Student",
  onComplete,
}: OnboardingDialogProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Step 1: Personal Profile
  const [name, setName] = useState(initialName === "Student" ? "" : initialName);
  const [exam, setExam] = useState("GATE CSE 2028");
  const [targetYear, setTargetYear] = useState(2028);
  const [targetInstitute, setTargetInstitute] = useState("IIT Bombay / IISc Bangalore");
  const [targetRank, setTargetRank] = useState("Top 100");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [targetDate, setTargetDate] = useState("2028-02-05");

  // Step 2: Study Preferences
  const [weekdayMinutes, setWeekdayMinutes] = useState(150);
  const [sundayMinutes, setSundayMinutes] = useState(240);
  const [weakSubjects, setWeakSubjects] = useState<string[]>([
    "Engineering Mathematics",
    "Programming & Data Structures",
  ]);

  // Step 3: College Schedule
  const [collegeSchedule, setCollegeSchedule] = useState("Monday–Saturday: 9:00 AM – 6:00 PM");
  const [createCollegeBlocks, setCreateCollegeBlocks] = useState(true);

  // Step 4: Daily Routine Starter Tasks
  const [selectedTasks, setSelectedTasks] = useState(defaultStarterOptions);

  function toggleSubject(subjectName: string) {
    setWeakSubjects(prev =>
      prev.includes(subjectName)
        ? prev.filter(s => s !== subjectName)
        : [...prev, subjectName]
    );
  }

  function toggleTaskOption(index: number) {
    setSelectedTasks(prev =>
      prev.map((t, i) => (i === index ? { ...t, checked: !t.checked } : t))
    );
  }

  function handleFinish() {
    const finalProfile: UserProfile = {
      exam,
      targetYear,
      targetInstitute,
      targetRank,
      timezone,
      dailyTargetMinutes: weekdayMinutes,
      weakSubjects,
      collegeTimetable: collegeSchedule,
    };

    const chosenTasks = selectedTasks
      .filter(t => t.checked)
      .map(({ title, category, minutes, preferredTime }) => ({
        title,
        category,
        minutes,
        preferredTime,
      }));

    onComplete({
      name: name.trim() || "Student",
      profile: finalProfile,
      weekdayMinutes,
      sundayMinutes,
      targetDate,
      starterRoutineTasks: chosenTasks,
      createCollegeBlocks,
    });
  }

  return (
    <FormDialog
      title={
        step === 1
          ? "Welcome to Mission IIT — Step 1: Profile"
          : step === 2
          ? "Step 2: Study Goals & Preferences"
          : step === 3
          ? "Step 3: College Schedule"
          : step === 4
          ? "Step 4: Daily Routine & Habits"
          : "Step 5: Ready to Launch"
      }
      open={open}
      onClose={onClose}
    >
      <div className="onboarding-wizard">
        {/* Step indicator */}
        <div className="onboarding-steps-bar">
          {[1, 2, 3, 4, 5].map(s => (
            <div
              key={s}
              className={`step-circle ${s === step ? "current" : s < step ? "completed" : ""}`}
            >
              {s < step ? <Check size={12} /> : s}
            </div>
          ))}
        </div>

        {/* STEP 1: Personal Profile */}
        {step === 1 && (
          <div className="step-content">
            <p className="muted" style={{ marginBottom: "14px" }}>
              Configure your personal GATE 2028 preparation workspace.
            </p>

            <div className="form">
              <label>
                Your Name / Nickname
                <input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Harshit"
                  maxLength={60}
                  required
                  autoFocus
                />
              </label>

              <div className="form-row">
                <label>
                  Target Examination
                  <input value={exam} onChange={e => setExam(e.target.value)} required />
                </label>
                <label>
                  Target Year
                  <input
                    type="number"
                    value={targetYear}
                    onChange={e => setTargetYear(Number(e.target.value))}
                    min={2026}
                    max={2030}
                    required
                  />
                </label>
              </div>

              <div className="form-row">
                <label>
                  Dream Institute
                  <input
                    value={targetInstitute}
                    onChange={e => setTargetInstitute(e.target.value)}
                    placeholder="e.g. IIT Bombay, IISc Bangalore"
                    required
                  />
                </label>
                <label>
                  Target Rank
                  <input
                    value={targetRank}
                    onChange={e => setTargetRank(e.target.value)}
                    placeholder="e.g. Top 100 / AIR < 50"
                    required
                  />
                </label>
              </div>

              <div className="form-row">
                <label>
                  Exam Target Date
                  <input
                    type="date"
                    value={targetDate}
                    onChange={e => setTargetDate(e.target.value)}
                    required
                  />
                </label>
                <label>
                  Preferred Timezone
                  <input value={timezone} onChange={e => setTimezone(e.target.value)} readOnly />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Study Preferences */}
        {step === 2 && (
          <div className="step-content">
            <p className="muted" style={{ marginBottom: "14px" }}>
              Set realistic daily study budgets that fit around college classes.
            </p>

            <div className="form">
              <div className="form-row">
                <label>
                  Weekday Study Target (minutes)
                  <input
                    type="number"
                    min={30}
                    max={720}
                    value={weekdayMinutes}
                    onChange={e => setWeekdayMinutes(Number(e.target.value))}
                    required
                  />
                  <small className="muted">{Math.floor(weekdayMinutes / 60)}h {weekdayMinutes % 60}m per day</small>
                </label>

                <label>
                  Sunday Deep Work Target (minutes)
                  <input
                    type="number"
                    min={60}
                    max={720}
                    value={sundayMinutes}
                    onChange={e => setSundayMinutes(Number(e.target.value))}
                    required
                  />
                  <small className="muted">{Math.floor(sundayMinutes / 60)}h {sundayMinutes % 60}m on Sundays</small>
                </label>
              </div>

              <label style={{ marginTop: "10px" }}>
                Select initial focus / weak subjects to prioritize:
                <div className="subject-pills-selector" style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "6px" }}>
                  {subjects.map(s => {
                    const active = weakSubjects.includes(s.name);
                    return (
                      <button
                        key={s.name}
                        type="button"
                        className={`day-toggle-pill ${active ? "active" : ""}`}
                        onClick={() => toggleSubject(s.name)}
                      >
                        {s.short}
                      </button>
                    );
                  })}
                </div>
              </label>
            </div>
          </div>
        )}

        {/* STEP 3: College Schedule */}
        {step === 3 && (
          <div className="step-content">
            <p className="muted" style={{ marginBottom: "14px" }}>
              Configure your college commitments so your GATE plan fits seamlessly around classes.
            </p>

            <div className="form">
              <label>
                College Schedule
                <input
                  value={collegeSchedule}
                  onChange={e => setCollegeSchedule(e.target.value)}
                  placeholder="e.g. Monday–Saturday: 9:00 AM – 6:00 PM"
                  required
                />
              </label>

              <div className="panel" style={{ padding: "12px", background: "var(--field)", marginTop: "8px" }}>
                <strong style={{ fontSize: "13px", display: "block" }}>Recommended Study Windows for College Days:</strong>
                <ul style={{ margin: "6px 0 0", paddingLeft: "18px", fontSize: "13px", color: "var(--muted)" }}>
                  <li>2:00 PM – 3:00 PM (1h Concept Study / Practice)</li>
                  <li>4:30 PM – 5:15 PM (45m Problem Solving)</li>
                  <li>8:30 PM – 9:15 PM (45m Spaced Revision)</li>
                </ul>
              </div>

              <label className="checkbox-label" style={{ marginTop: "12px" }}>
                <input
                  type="checkbox"
                  checked={createCollegeBlocks}
                  onChange={e => setCreateCollegeBlocks(e.target.checked)}
                />
                Automatically schedule these 3 study blocks for today in my Study Planner
              </label>
            </div>
          </div>
        )}

        {/* STEP 4: Daily Routine & Habits */}
        {step === 4 && (
          <div className="step-content">
            <p className="muted" style={{ marginBottom: "14px" }}>
              Pick healthy daily habits to include in your routine checklist. You can customize them or add your own anytime.
            </p>

            <div className="routine-starters-list" style={{ display: "grid", gap: "8px" }}>
              {selectedTasks.map((t, idx) => (
                <label
                  key={idx}
                  className="checkbox-label panel"
                  style={{ padding: "10px 12px", cursor: "pointer", display: "flex", alignItems: "center" }}
                >
                  <input
                    type="checkbox"
                    checked={t.checked}
                    onChange={() => toggleTaskOption(idx)}
                  />
                  <div className="min-w-0 flex-1">
                    <strong style={{ fontSize: "13px" }}>{t.title}</strong>
                    <small className="muted" style={{ display: "block", fontSize: "11px" }}>
                      {t.preferredTime} · {t.minutes} mins · {t.category}
                    </small>
                  </div>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* STEP 5: Complete Setup */}
        {step === 5 && (
          <div className="step-content">
            <div style={{ textAlign: "center", padding: "16px 8px" }}>
              <div
                style={{
                  width: "52px",
                  height: "52px",
                  borderRadius: "50%",
                  background: "#10b98118",
                  color: "#10b981",
                  display: "grid",
                  placeItems: "center",
                  margin: "0 auto 12px",
                }}
              >
                <Sparkles size={28} />
              </div>
              <h3 style={{ margin: 0, fontSize: "20px", fontWeight: "780" }}>
                Setup Complete! Welcome, {name || "Student"}.
              </h3>
              <p className="muted" style={{ marginTop: "6px", fontSize: "14px" }}>
                Your personal GATE CSE 2028 workspace is clean, calibrated, and ready.
                No fake progress. Every session you record will be real.
              </p>
            </div>

            <div className="panel" style={{ padding: "12px", background: "var(--field)", fontSize: "13px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", margin: "4px 0" }}>
                <span className="muted">Target:</span>
                <strong>{exam} ({targetInstitute})</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", margin: "4px 0" }}>
                <span className="muted">Goal Rank:</span>
                <strong>{targetRank}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", margin: "4px 0" }}>
                <span className="muted">Daily Target:</span>
                <strong>{weekdayMinutes} min/day ({sundayMinutes} min Sundays)</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", margin: "4px 0" }}>
                <span className="muted">Routine Habits:</span>
                <strong>{selectedTasks.filter(t => t.checked).length} habits configured</strong>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="onboarding-nav-buttons" style={{ display: "flex", justifyContent: "space-between", marginTop: "20px" }}>
          {step > 1 ? (
            <button
              type="button"
              className="button outline"
              onClick={() => setStep((step - 1) as any)}
            >
              <ChevronLeft size={16} /> Back
            </button>
          ) : (
            <div />
          )}

          {step < 5 ? (
            <button
              type="button"
              className="button primary"
              onClick={() => setStep((step + 1) as any)}
            >
              Next <ChevronRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              className="button primary"
              style={{ background: "#10b981" }}
              onClick={handleFinish}
            >
              Launch My Workspace <Sparkles size={16} />
            </button>
          )}
        </div>
      </div>
    </FormDialog>
  );
}
