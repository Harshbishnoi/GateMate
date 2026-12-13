"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  Activity, BarChart3, BookOpen, CalendarCheck2, CalendarDays, Check, ChevronDown, ChevronLeft,
  ChevronRight, CircleHelp, Clock3, Download, FileDown, Flame, GraduationCap, LayoutDashboard,
  Library, ListChecks, Menu, Moon, Plus, RotateCcw, Settings, ShieldAlert, Sun, Target,
  Timer, Trash2, Trophy, Upload, X,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { FormDialog } from "@/components/ui/dialog";
import { useWorkspace } from "@/components/use-workspace";
import { useRoutine } from "@/components/use-routine";
import { DailyRoutineView } from "@/components/daily-routine-view";
import { DailyRoutineWidget } from "@/components/daily-routine-widget";
import { DailyMissionCountdown } from "@/components/daily-mission-countdown";
import { OnboardingDialog } from "@/components/onboarding-dialog";
import { StudyTimer } from "@/components/study-timer";
import { MockTestTracker } from "@/components/mock-test-tracker";
import { StudyResources } from "@/components/study-resources";
import { RoadmapView } from "@/components/roadmap-view";
import { exportWorkspaceAsJson, exportStudySessionsAsCsv, validateBackupFile } from "@/lib/backup";
import {
  dateAt, displayDate, emptyWorkspace, kinds, phases, shiftDay, streak, subjects,
  summarize, todayKey, toggleTopic, topicCount, topicKey,
  type Kind, type Task, type Session, type Workspace, type MockTest, type UserProfile,
} from "@/lib/study";

const links = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Daily Routine", icon: CalendarCheck2 },
  { label: "Study Planner", icon: CalendarDays },
  { label: "Study Timer", icon: Timer },
  { label: "Mock Tests", icon: Trophy },
  { label: "Resources & Backlog", icon: Library },
  { label: "Roadmap", icon: Target },
  { label: "Syllabus", icon: BookOpen },
  { label: "Practice & PYQs", icon: ListChecks },
  { label: "Revisions", icon: RotateCcw },
  { label: "Analytics", icon: BarChart3 },
  { label: "Settings", icon: Settings },
] as const;
type View = typeof links[number]["label"];
type Editor = { mode: "session" | "task"; task?: Task };
const dateOptions = { weekday: "long", month: "long", day: "numeric" } as const;
const hours = (minutes: number) => (minutes / 60).toFixed(1) + "h";

export default function Dashboard({
  account,
  accountControl,
  cloudDatabase = false,
  initialView = "Overview",
}: {
  account: string | null;
  accountControl: ReactNode;
  cloudDatabase?: boolean;
  initialView?: View;
}) {
  const [view, setView] = useState<View>(initialView);
  const [dark, setDark] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [reset, setReset] = useState(false);
  const [help, setHelp] = useState(false);
  const [range, setRange] = useState(7);
  const [planDate, setPlanDate] = useState<string | null>(null);
  const [settingsSaved, setSettingsSaved] = useState(false);
  const reducedMotion = useReducedMotion();
  const { data, save, saving, error, clearError } = useWorkspace(account, cloudDatabase);
  const routine = useRoutine();
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [dayEndTime, setDayEndTime] = useState("24:00");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("mission-iit-day-end");
      if (saved) setDayEndTime(saved);
    } catch { /* Fallback to midnight */ }
  }, []);

  useEffect(() => {
    if (data && !data.onboarded) {
      setShowOnboarding(true);
    }
  }, [data?.onboarded]);
  useEffect(() => {
    try { setDark(localStorage.getItem("mission-theme") === "dark"); } catch { /* Browser storage may be disabled. */ }
  }, []);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const syncViewFromPath = () => {
      const path = window.location.pathname;
      if (path === "/daily-routine") setView("Daily Routine");
      else if (path === "/settings" || path === "/profile") setView("Settings");
      else if (path === "/tasks") setView("Study Planner");
      else if (path === "/reports") setView("Analytics");
      else if (path === "/dashboard") setView("Overview");
      else if (path === "/") setView("Overview");
    };
    window.addEventListener("popstate", syncViewFromPath);
    return () => window.removeEventListener("popstate", syncViewFromPath);
  }, []);
  useEffect(() => {
    if (!mobile) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobile(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mobile]);
  const today = todayKey();
  const selectedDate = planDate ?? today;
  const name = data?.settings.name ?? account ?? "Student";
  const currentTasks = (data?.tasks ?? []).filter(task => task.date === today);
  const study = (data?.sessions ?? []).filter(session => session.kind !== "College");
  const completedCount = subjects.reduce((total, subject) =>
    total + subject.topics.filter(topic => data?.completed[topicKey(subject.name, topic)]).length, 0);
  const completion = Math.round(completedCount / topicCount * 100);
  const days = data ? Math.max(0, Math.round((+dateAt(data.settings.target) - +dateAt(today)) / 86400000)) : null;
  const startOfWeek = shiftDay(today, -((dateAt(today).getUTCDay() + 6) % 7));
  const week = summarize(study.filter(row => row.date >= startOfWeek && row.date <= today));
  const practice = summarize(study);
  const periodSessions = study.filter(row => row.date >= shiftDay(today, 1 - range) && row.date <= today);
  const period = summarize(periodSessions);
  const due = (data?.tasks ?? []).filter(task => task.kind === "Revision" && !task.done && task.date <= today);

  function navigate(next: View) {
    setView(next);
    setMobile(false);
    window.scrollTo(0, 0);
    if (typeof window !== "undefined") {
      if (next === "Daily Routine") {
        if (window.location.pathname !== "/daily-routine") {
          window.history.pushState(null, "", "/daily-routine");
        }
      } else {
        if (window.location.pathname !== "/") {
          window.history.pushState(null, "", "/");
        }
      }
    }
  }

  function changeTheme() {
    setDark(!dark);
    try { localStorage.setItem("mission-theme", dark ? "light" : "dark"); } catch { /* Theme remains available for this visit. */ }
  }

  function updateTask(task: Task) {
    if (!data) return;
    void save({ ...data, tasks: data.tasks.map(row => row.id === task.id ? { ...row, done: !row.done } : row) });
  }

  async function submitEditor(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!data || !editor) return;
    const form = new FormData(event.currentTarget);
    const fields = {
      id: editor.task?.id ?? crypto.randomUUID(), date: String(form.get("date")),
      kind: String(form.get("kind")) as Kind, subject: String(form.get("subject")),
      topic: String(form.get("topic")), minutes: Number(form.get("minutes")),
    };
    const start = String(form.get("start") ?? "") || undefined;
    const year = form.get("year") ? Number(form.get("year")) : undefined;
    const next = editor.mode === "task"
      ? { ...data, tasks: [...data.tasks.filter(task => task.id !== fields.id), { ...fields, start, reviewOf: editor.task?.reviewOf, done: editor.task?.done ?? false }] }
      : { ...data, sessions: [...data.sessions, { ...fields, year, attempted: Number(form.get("attempted")), correct: Number(form.get("correct")) }] };
    if (await save(next)) setEditor(null);
  }

  async function handleFileImport(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const validated = validateBackupFile(text);
      if (!validated.success || !validated.data) {
        setBackupNotice(`Import failed: ${validated.error ?? "Invalid backup file structure"}`);
        setTimeout(() => setBackupNotice(null), 5000);
        return;
      }
      const { workspace, routine: backupRoutine } = validated.data;
      if (workspace) {
        await save(workspace);
      }
      if (backupRoutine) {
        routine.importRoutineStore(backupRoutine);
      }
      setBackupNotice("Backup successfully imported and restored!");
      setTimeout(() => setBackupNotice(null), 4000);
    } catch {
      setBackupNotice("Failed to read backup file. Please verify it is a valid JSON file.");
      setTimeout(() => setBackupNotice(null), 5000);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleConfirmReset() {
    if (!data) return;
    const fresh = emptyWorkspace();
    fresh.onboarded = true;
    await save(fresh);
    routine.resetRoutine();
    setResetModalOpen(false);
    setBackupNotice("Workspace reset to a clean slate. All progress cleared.");
    setTimeout(() => setBackupNotice(null), 4000);
    navigate("Overview");
  }

  function renderTasks(tasks: Task[], editable = false) {
    if (!tasks.length) return <p className="empty"><CalendarDays size={21} /> No study blocks scheduled.</p>;
    return <div className="task-list">{[...tasks].sort(byDate).map(task => <div className="task" key={task.id}>
      <button className={"check " + (task.done ? "checked" : "")} type="button" aria-pressed={task.done} aria-label={"Mark " + task.topic + (task.done ? " incomplete" : " complete")} disabled={saving} onClick={() => updateTask(task)}>{task.done && <Check size={13} />}</button>
      <div className="min-w-0">
        {editable ? <button className="task-name text-left" onClick={() => setEditor({ mode: "task", task })}>{task.topic}</button> : <div className="task-name">{task.topic}</div>}
        <div className="task-meta">{task.start && <>{task.start} <span>·</span> </>}{task.kind} <span>·</span> {task.minutes} min{editable && <><span> · </span>{displayDate(task.date, { month: "short", day: "numeric" })}</>}</div>
      </div>
      {editable && <button className="icon-button ml-auto shrink-0" aria-label={"Delete " + task.topic} disabled={saving} onClick={() => data && void save({ ...data, tasks: data.tasks.filter(row => row.id !== task.id) })}><Trash2 size={16} /></button>}
    </div>)}</div>;
  }

  function activityChart() {
    if (study.length === 0) {
      return (
        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Study activity</h2>
              <p>Time spent on GATE preparation</p>
            </div>
          </div>
          <div style={{ minHeight: 220, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "0.5rem", textAlign: "center", padding: "2rem" }}>
            <Activity size={32} style={{ color: "var(--muted)", opacity: 0.6 }} />
            <h3 style={{ margin: "0.25rem 0 0", fontSize: "1rem", fontWeight: 600 }}>Your preparation journey starts here</h3>
            <p className="muted" style={{ margin: 0, fontSize: "0.85rem", maxWidth: 360 }}>
              Log your study sessions or start the Study Timer to track your daily progress and accuracy.
            </p>
            <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem" }}>
              <button className="button primary" onClick={() => setEditor({ mode: "session" })}>
                <Plus size={16} /> Log session
              </button>
              <button className="button outline" onClick={() => navigate("Study Timer")}>
                <Timer size={16} /> Open timer
              </button>
            </div>
          </div>
        </section>
      );
    }
    const chart = Array.from({ length: range }, (_, index) => {
      const date = shiftDay(today, index - range + 1);
      return {
        label: displayDate(date, range === 7 ? { weekday: "short" } : { day: "numeric", month: "short" }),
        minutes: study.filter(row => row.date === date).reduce((sum, row) => sum + row.minutes, 0),
      };
    });
    const scale = Math.max(1, Math.ceil(Math.max(...chart.map(point => point.minutes)) / 240));
    const ticks = [0, 1, 2, 3, 4].map(hour => hour * scale * 60);
    return <section className="panel chart-panel">
      <div className="panel-heading"><div><h2>Study activity</h2><p>Time spent on GATE preparation</p></div>
        <label className="range"><span className="sr-only">Activity period</span><select value={range} onChange={event => setRange(Number(event.target.value))}><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option></select><ChevronDown size={14} /></label>
      </div>
      <div className="chart" role="img" aria-label={"Study minutes by day. " + chart.map(point => point.label + ": " + point.minutes).join(", ")}>
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <AreaChart data={chart} margin={{ top: 14, right: 10, left: -12, bottom: 0 }}>
            <defs><linearGradient id="study-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#615af6" stopOpacity={.25} /><stop offset="100%" stopColor="#615af6" stopOpacity={.015} /></linearGradient></defs>
            <CartesianGrid stroke="var(--line)" vertical={false} strokeDasharray="4 4" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={13} minTickGap={18} tick={{ fill: "var(--muted)", fontSize: 12 }} />
            <YAxis domain={[0, ticks[4]]} ticks={ticks} tickFormatter={value => value / 60 + "h"} tickLine={false} axisLine={false} tick={{ fill: "var(--muted)", fontSize: 12 }} />
            <Tooltip formatter={value => [value + " min", "Study time"]} contentStyle={{ background: "var(--panel)", border: "1px solid var(--line)", borderRadius: 10 }} />
            <Area type="monotone" dataKey="minutes" stroke="#635bf5" strokeWidth={3} fill="url(#study-fill)" dot={range === 7 ? { fill: "#635bf5", stroke: "var(--panel)", strokeWidth: 2, r: 4 } : false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>;
  }

  function subjectProgress(limit?: number) {
    return <section className="panel subject-panel">
      <div className="panel-heading"><div><h2>Subject progress</h2><p>Syllabus coverage by subject</p></div>{limit && <button className="text-button" onClick={() => navigate("Syllabus")}>View syllabus</button>}</div>
      <div className="subject-grid">{subjects.slice(0, limit ?? subjects.length).map(subject => {
        const done = subject.topics.filter(topic => data?.completed[topicKey(subject.name, topic)]).length;
        return <div className="subject-card" key={subject.name}>
          <span className="subject-icon" style={{ color: subject.color, background: subject.color + "1a" }}><BookOpen size={17} /></span>
          <div className="subject-info"><strong>{subject.short}</strong><small>{done} / {subject.topics.length} topics</small>
            <div className="progress" role="progressbar" aria-label={subject.name} aria-valuenow={done} aria-valuemax={subject.topics.length}><span style={{ width: done / subject.topics.length * 100 + "%", background: subject.color }} /></div>
          </div>
        </div>;
      })}</div>
    </section>;
  }

  const metrics = [
    { title: "Study this week", value: hours(week.minutes), detail: "GATE preparation time", icon: Clock3, tint: "purple" },
    { title: "Topics completed", value: completion + "%", detail: completedCount + " of " + topicCount + " topics", icon: BookOpen, tint: "blue" },
    { title: "Questions attempted", value: practice.attempted.toLocaleString(), detail: practice.accuracy === null ? "Log practice to see accuracy" : practice.accuracy + "% overall accuracy", icon: Target, tint: "mint" },
    { title: "Current streak", value: streak(study, today) + " days", detail: "Consecutive GATE study days", icon: Flame, tint: "orange" },
  ];

  return <div className={"app " + (dark ? "dark " : "") + (collapsed ? "collapsed" : "")}>
    {mobile && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobile(false)} />}
    <aside className={"sidebar " + (mobile ? "mobile-open" : "")}>
      <div className="brand"><div className="brand-icon"><GraduationCap size={24} /></div><div className="nav-copy"><strong>Mission IIT</strong><small>GATE CSE 2028</small></div></div>
      <nav aria-label="Main navigation">
        <div className="nav-label nav-copy">WORKSPACE</div>
        {links.slice(0, 7).map(({ label, icon: Icon }) => <button key={label} title={label} aria-current={view === label ? "page" : undefined} className={"nav-link " + (view === label ? "active" : "")} onClick={() => navigate(label)}><Icon size={19} /><span className="nav-copy">{label}</span></button>)}
        <div className="nav-label nav-copy second-label">INSIGHTS</div>
        {links.slice(7).map(({ label, icon: Icon }) => <button key={label} title={label} aria-current={view === label ? "page" : undefined} className={"nav-link " + (view === label ? "active" : "")} onClick={() => navigate(label)}><Icon size={19} /><span className="nav-copy">{label}</span></button>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="countdown nav-copy"><div className="countdown-title"><Target size={16} /> GATE 2028</div><strong>{days ?? "—"} <span>days to go</span></strong><small>Target date · {data ? displayDate(data.settings.target, { day: "numeric", month: "short", year: "numeric" }) : "—"}</small></div>
        <button className="nav-link" title="Help" onClick={() => setHelp(true)}><CircleHelp size={19} /><span className="nav-copy">Help & information</span></button>
      </div>
    </aside>
    <div className="main-shell">
      <header className="topbar">
        <div className="top-leading">
          <button className="icon-button desktop-menu" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} onClick={() => setCollapsed(!collapsed)}><Menu size={19} /></button>
          <button className="icon-button mobile-menu" aria-label="Open navigation" aria-expanded={mobile} onClick={() => setMobile(true)}><Menu size={20} /></button>
          <span className="top-divider" /><span className="breadcrumb">{view}</span>
        </div>
        <div className="top-actions">
          {data && <span className="top-date"><CalendarDays size={16} />{displayDate(today, { month: "short", day: "numeric", year: "numeric" })}</span>}
          <button className="icon-button theme-button" aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} onClick={changeTheme}>{dark ? <Sun size={19} /> : <Moon size={19} />}</button>
          <button className="avatar" title="Workspace settings" aria-label="Workspace settings" onClick={() => navigate("Settings")}>{name.charAt(0).toUpperCase()}</button>
        </div>
      </header>
      <main className="content">
        {backupNotice && (
          <div className="panel" style={{ padding: "0.75rem 1rem", marginBottom: "1rem", background: "rgba(99, 91, 245, 0.08)", border: "1px solid rgba(99, 91, 245, 0.25)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: "0.9rem", color: "var(--foreground)" }}>{backupNotice}</span>
            <button className="icon-button" onClick={() => setBackupNotice(null)} aria-label="Dismiss notice"><X size={16} /></button>
          </div>
        )}
        {error && <div className="error" role="alert">{error}<button className="icon-button" aria-label="Dismiss error" onClick={clearError}><X size={16} /></button></div>}
        {!data ? (error ? <button className="button outline" onClick={() => window.location.reload()}>Reload workspace</button> : <div className="skeleton" role="status" aria-label="Loading workspace" />) :
          <motion.div key={view} initial={reducedMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .18 }}>
            {view !== "Daily Routine" && (
              <div className="page-heading"><div><div className="date-line">{displayDate(today, dateOptions)}</div><h1>{view === "Overview" ? "Welcome back, " + name.split(" ")[0] : view}</h1>
                <p>{view === "Overview" ? "Here’s what’s happening with your GATE preparation today." : descriptions[view]}</p></div>
                <button className="button primary" onClick={() => setEditor({ mode: "session" })}><Plus size={18} /> Log study session</button></div>
            )}
            {view === "Daily Routine" && <DailyRoutineView gateTasks={data.tasks} />}
            {view === "Overview" && <>
              <DailyMissionCountdown
                plannerTasks={data.tasks}
                routineTasks={routine.tasks}
                routineCompletions={routine.completions}
                today={today}
                timeZone={data.profile?.timezone || "Asia/Kolkata"}
                dayEndTime={dayEndTime}
                onTogglePlannerTask={updateTask}
                onToggleRoutineTask={(id) => routine.toggleTaskCompletion(id, today)}
                onStartStudying={() => navigate("Study Timer")}
                onViewTasks={() => navigate("Study Planner")}
                onAddTask={() => setEditor({ mode: "task" })}
                onPlanTomorrow={() => {
                  setPlanDate(shiftDay(today, 1));
                  navigate("Study Planner");
                }}
                onSelectDayEndTime={(time) => {
                  setDayEndTime(time);
                  try { localStorage.setItem("mission-iit-day-end", time); } catch {}
                }}
              />
              <section className="hero">
                <div className="hero-copy"><div className="hero-tag"><span /> GATE CSE 2028</div><h2>Your IIT journey starts here.</h2><p>Make steady progress with a study plan that fits around college.</p><button className="button hero-button" onClick={() => navigate("Roadmap")}>Explore roadmap <ChevronRight size={16} /></button></div>
                <div className="hero-art" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit orbit-three" /><div className="orbit orbit-four" /><span className="star star-a">✦</span><span className="star star-b">✧</span><span className="star star-c">✦</span><div className="target-tile"><Target size={64} strokeWidth={1.25} /></div></div>
              </section>
              <div className="overview-metrics">{metrics.map(({ title, value, detail, icon: Icon, tint }) => <section className="panel metric" key={title}><div className={"metric-icon " + tint}><Icon size={20} /></div><div className="metric-label">{title}</div><strong>{value}</strong><small>{detail}</small></section>)}</div>
              <div className="overview-grid">
                {activityChart()}
                <section className="panel agenda"><div className="panel-heading"><div><h2>Today’s plan</h2><p>{currentTasks.filter(task => task.done).length} of {currentTasks.length} blocks complete</p></div><button className="icon-button add-task" aria-label="Add study block" onClick={() => setEditor({ mode: "task" })}><Plus size={19} /></button></div>
                  {renderTasks(currentTasks)}<button className="agenda-link" onClick={() => navigate("Study Planner")}>Open study planner <ChevronRight size={16} /></button></section>
              </div>
              <div className="overview-grid">
                {subjectProgress(4)}
                <DailyRoutineWidget onViewRoutine={() => navigate("Daily Routine")} />
              </div>
            </>}
            {view === "Study Planner" && <section className="panel section-panel">
              <div className="panel-heading"><div><h2>Daily schedule</h2><p>Plan GATE sessions and college commitments together.</p></div><button className="button outline" onClick={() => setEditor({ mode: "task" })}><Plus size={17} /> Add block</button></div>
              <div className="date-controls"><button className="icon-button" aria-label="Previous day" onClick={() => setPlanDate(shiftDay(selectedDate, -1))}><ChevronLeft size={18} /></button><input aria-label="Plan date" type="date" value={selectedDate} onChange={event => setPlanDate(event.target.value || today)} /><button className="icon-button" aria-label="Next day" onClick={() => setPlanDate(shiftDay(selectedDate, 1))}><ChevronRight size={18} /></button><button className="text-button" onClick={() => setPlanDate(today)}>Today</button></div>
              <p className="muted budget">{data.tasks.filter(task => task.date === selectedDate && task.kind !== "College").reduce((total, task) => total + task.minutes, 0)} min planned / {dateAt(selectedDate).getUTCDay() === 0 ? data.settings.sunday : data.settings.weekday} min GATE budget</p>
              {renderTasks(data.tasks.filter(task => task.date === selectedDate), true)}
            </section>}
            {view === "Study Timer" && (
              <StudyTimer
                currentDate={today}
                saving={saving}
                onSaveSession={async (sessionData) => {
                  if (!data) return false;
                  const newSession: Session = {
                    id: crypto.randomUUID(),
                    date: sessionData.date,
                    subject: sessionData.subject,
                    topic: sessionData.topic,
                    kind: sessionData.kind,
                    minutes: sessionData.minutes,
                    attempted: sessionData.attempted ?? 0,
                    correct: sessionData.correct ?? 0,
                  };
                  const ok = await save({
                    ...data,
                    sessions: [...data.sessions, newSession],
                  });
                  if (ok) {
                    setBackupNotice(`Saved ${sessionData.minutes}m focus session to study log.`);
                    setTimeout(() => setBackupNotice(null), 3000);
                  }
                  return ok;
                }}
              />
            )}
            {view === "Mock Tests" && (
              <MockTestTracker
                mockTests={data.mockTests ?? []}
                currentDate={today}
                onAddMockTest={async (testData) => {
                  if (!data) return;
                  const newTest: MockTest = {
                    id: crypto.randomUUID(),
                    ...testData,
                  };
                  const updatedTests = [...(data.mockTests ?? []), newTest];
                  await save({ ...data, mockTests: updatedTests });
                  setBackupNotice(`Mock test "${testData.title}" recorded successfully.`);
                  setTimeout(() => setBackupNotice(null), 3000);
                }}
                onDeleteMockTest={async (id: string) => {
                  if (!data) return;
                  const updatedTests = (data.mockTests ?? []).filter(t => t.id !== id);
                  await save({ ...data, mockTests: updatedTests });
                }}
              />
            )}
            {view === "Resources & Backlog" && (
              <StudyResources
                tasks={data.tasks}
                currentDate={today}
                onRescheduleTask={async (taskId: string, targetDate: string) => {
                  if (!data) return;
                  const updatedTasks = data.tasks.map(t => t.id === taskId ? { ...t, date: targetDate } : t);
                  await save({ ...data, tasks: updatedTasks });
                  setBackupNotice("Task rescheduled to today.");
                  setTimeout(() => setBackupNotice(null), 3000);
                }}
              />
            )}
            {view === "Roadmap" && (
              <RoadmapView
                completed={data.completed}
                saving={saving}
                onToggleTopic={(subjectName, topicName) =>
                  void save(toggleTopic(data, subjectName, topicName, today))
                }
                onOpenRevisions={() => navigate("Revisions")}
                onOpenMockTests={() => navigate("Mock Tests")}
              />
            )}
            {view === "Syllabus" && <div className="stack">{subjectProgress()}<div className="syllabus-grid">{subjects.map(subject => <section className="panel section-panel" key={subject.name}><h2>{subject.name}</h2><div className="topic-list">{subject.topics.map(topic => <label key={topic}><input type="checkbox" checked={Boolean(data.completed[topicKey(subject.name, topic)])} disabled={saving} onChange={() => void save(toggleTopic(data, subject.name, topic, today))} />{topic}</label>)}</div></section>)}</div></div>}
            {view === "Practice & PYQs" && <div className="stack">
              <section className="panel section-panel"><div className="panel-heading"><div><h2>Practice history</h2><p>{practice.correct} correct out of {practice.attempted} attempts</p></div></div>
                <SessionList sessions={study.filter(row => row.kind === "Practice" || row.kind === "PYQ")} saving={saving} remove={id => void save({ ...data, sessions: data.sessions.filter(row => row.id !== id) })} /></section>
            </div>}
            {view === "Revisions" && <div className="stack"><section className="panel section-panel"><div className="panel-heading"><div><h2>Due and overdue</h2><p>Complete a syllabus topic to schedule reviews after 1, 7, and 21 days.</p></div><span className="pill">{due.length} due</span></div>{renderTasks(due.sort(byDate), true)}</section>
              <section className="panel section-panel"><h2>Upcoming</h2>{renderTasks(data.tasks.filter(task => task.kind === "Revision" && !task.done && task.date > today).sort(byDate), true)}</section>
              <section className="panel section-panel"><h2>Completed reviews</h2>{renderTasks(data.tasks.filter(task => task.kind === "Revision" && task.done).sort(byDate), true)}</section></div>}
            {view === "Analytics" && <div className="stack">{activityChart()}
              <section className="panel section-panel">
                <h2>Last {range} days</h2>
                <div className="period-stats"><div><strong>{hours(period.minutes)}</strong><small>Study time</small></div><div><strong>{periodSessions.length}</strong><small>Sessions</small></div><div><strong>{period.attempted}</strong><small>Questions attempted</small></div><div><strong>{period.accuracy === null ? "—" : period.accuracy + "%"}</strong><small>Accuracy</small></div></div>
              </section>
              <section className="panel section-panel"><div className="panel-heading"><div><h2>Focus subjects</h2><p>Subjects ranked by lowest accuracy over the last {range} days.</p></div></div><FocusAreas sessions={periodSessions} groupBySubject /></section>
              <section className="panel section-panel"><div className="panel-heading"><div><h2>Focus topics</h2><p>Topics ranked by lowest accuracy over the last {range} days.</p></div></div><FocusAreas sessions={periodSessions} /></section>
              <section className="panel section-panel"><h2>Study log</h2><SessionList sessions={data.sessions} saving={saving} remove={id => void save({ ...data, sessions: data.sessions.filter(row => row.id !== id) })} /></section>
            </div>}
            {view === "Settings" && <div className="stack settings">
              <section className="panel section-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Personal Profile & Aspirations</h2>
                    <p>Configured during your launch onboarding</p>
                  </div>
                  <button className="button outline" onClick={() => setShowOnboarding(true)}>
                    Reconfigure profile
                  </button>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1rem", marginTop: "0.5rem" }}>
                  <div style={{ padding: "0.75rem", background: "var(--bg-subtle, rgba(255,255,255,0.03))", borderRadius: 8, border: "1px solid var(--line)" }}>
                    <small className="muted" style={{ display: "block", fontSize: "0.75rem" }}>TARGET EXAM</small>
                    <strong style={{ fontSize: "1rem" }}>{data.profile?.exam ?? "GATE CSE 2028"}</strong>
                  </div>
                  <div style={{ padding: "0.75rem", background: "var(--bg-subtle, rgba(255,255,255,0.03))", borderRadius: 8, border: "1px solid var(--line)" }}>
                    <small className="muted" style={{ display: "block", fontSize: "0.75rem" }}>TARGET AIR</small>
                    <strong style={{ fontSize: "1rem" }}>AIR {data.profile?.targetRank ?? "< 100"}</strong>
                  </div>
                  <div style={{ padding: "0.75rem", background: "var(--bg-subtle, rgba(255,255,255,0.03))", borderRadius: 8, border: "1px solid var(--line)" }}>
                    <small className="muted" style={{ display: "block", fontSize: "0.75rem" }}>DREAM INSTITUTE</small>
                    <strong style={{ fontSize: "1rem" }}>{data.profile?.targetInstitute ?? "IISc / Top IITs"}</strong>
                  </div>
                  <div style={{ padding: "0.75rem", background: "var(--bg-subtle, rgba(255,255,255,0.03))", borderRadius: 8, border: "1px solid var(--line)" }}>
                    <small className="muted" style={{ display: "block", fontSize: "0.75rem" }}>TIMEZONE</small>
                    <strong style={{ fontSize: "1rem" }}>{data.profile?.timezone ?? "Asia/Kolkata (IST)"}</strong>
                  </div>
                </div>
              </section>

              <section className="panel section-panel">
                <h2>Study preferences</h2>
                <p className="muted">Set separate study budgets for college days and Sundays.</p>
                <form className="form" onChange={() => setSettingsSaved(false)} onSubmit={async event => {
                  event.preventDefault();
                  const form = new FormData(event.currentTarget);
                  setSettingsSaved(await save({
                    ...data,
                    settings: {
                      name: String(form.get("name")),
                      weekday: Number(form.get("weekday")),
                      sunday: Number(form.get("sunday")),
                      target: String(form.get("target")),
                    },
                  }));
                }}>
                  <label>Display name<input name="name" defaultValue={name} maxLength={120} required /></label>
                  <div className="form-row">
                    <label>Mon–Sat daily budget (minutes)<input name="weekday" type="number" min={15} max={720} defaultValue={data.settings.weekday} required /></label>
                    <label>Sunday daily budget (minutes)<input name="sunday" type="number" min={15} max={720} defaultValue={data.settings.sunday} required /></label>
                  </div>
                  <label>Target exam date<input name="target" type="date" defaultValue={data.settings.target} required /></label>
                  <button className="button primary" disabled={saving}>{saving ? "Saving…" : "Save preferences"}</button>
                  {settingsSaved && <p className="muted" role="status">Preferences saved.</p>}
                </form>
              </section>

              <section className="panel section-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Data Backup & Export</h2>
                    <p>Export your personal GATE progress or restore from a backup</p>
                  </div>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "0.5rem" }}>
                  <button
                    className="button outline"
                    onClick={() => {
                      exportWorkspaceAsJson(data, routine.store);
                      setBackupNotice("Full workspace JSON backup exported successfully.");
                      setTimeout(() => setBackupNotice(null), 3000);
                    }}
                  >
                    <Download size={16} /> Export full backup (JSON)
                  </button>
                  <button
                    className="button outline"
                    onClick={() => {
                      exportStudySessionsAsCsv(data.sessions);
                      setBackupNotice("Study sessions exported as CSV.");
                      setTimeout(() => setBackupNotice(null), 3000);
                    }}
                  >
                    <FileDown size={16} /> Export study sessions (CSV)
                  </button>
                  <button
                    className="button outline"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={16} /> Import backup (JSON)
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json"
                    style={{ display: "none" }}
                    onChange={handleFileImport}
                  />
                </div>
              </section>

              <section className="panel section-panel">
                <h2>Workspace storage & Sync</h2>
                <p className="muted">
                  {account
                    ? cloudDatabase
                      ? `Authenticated as ${account}. Your study data syncs to the PostgreSQL cloud database.`
                      : `Authenticated as ${account}. Study data is saved locally in this browser (configure DATABASE_URL to enable PostgreSQL cloud sync).`
                    : "Your data is securely stored locally in this browser. Sign in to enable account access."}
                </p>
                <div className="settings-actions">{accountControl}</div>
              </section>

              <section className="panel section-panel" style={{ borderColor: "rgba(239, 68, 68, 0.3)" }}>
                <div className="panel-heading">
                  <div>
                    <h2 style={{ color: "#ef4444" }}>Reset & Start Fresh</h2>
                    <p>Safely clear study progress, tasks, and test logs without deleting your account.</p>
                  </div>
                  <button
                    className="button outline"
                    style={{ color: "#ef4444", borderColor: "rgba(239, 68, 68, 0.4)" }}
                    onClick={() => setResetModalOpen(true)}
                  >
                    <ShieldAlert size={16} /> Reset my progress
                  </button>
                </div>
              </section>
            </div>}
          </motion.div>}
      </main>
    </div>
    <FormDialog title={editor?.mode === "task" ? (editor.task ? "Edit study block" : "Add study block") : "Log study session"} open={Boolean(editor)} onClose={() => setEditor(null)}>
      {editor && <EditorForm key={editor.task?.id ?? editor.mode} editor={editor} date={editor.mode === "task" ? (view === "Study Planner" ? selectedDate : today) : today} saving={saving} error={error} onSubmit={submitEditor} />}
    </FormDialog>
    <FormDialog title="Reset Progress to Zero?" open={resetModalOpen} onClose={() => setResetModalOpen(false)}>
      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <p className="muted" style={{ margin: 0 }}>
          This will reset your study sessions, practice questions, mock tests, and planned blocks back to a clean slate (0 hours, 0 completed topics).
        </p>
        <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--foreground)", fontWeight: 500 }}>
          We strongly recommend downloading a backup first before resetting.
        </p>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
          <button
            className="button outline"
            onClick={() => exportWorkspaceAsJson(data!, routine.store)}
          >
            <Download size={16} /> Download backup first
          </button>
          <button
            className="button primary confirm"
            style={{ background: "#ef4444" }}
            disabled={saving}
            onClick={handleConfirmReset}
          >
            Confirm zero-progress reset
          </button>
        </div>
      </div>
    </FormDialog>
    <FormDialog title="Clear local workspace?" open={reset} onClose={() => setReset(false)}>
      <p className="muted">This removes the study sessions, planned blocks, and topic progress stored in this browser.</p>
      <button className="button primary confirm" disabled={saving} onClick={async () => { if (await save(emptyWorkspace())) { setReset(false); navigate("Overview"); } }}>Clear workspace</button>
    </FormDialog>
    <FormDialog title="Using Mission IIT" open={help} onClose={() => setHelp(false)}>
      <p className="muted">Plan your study blocks around college, check off syllabus topics to schedule reviews, and log your sessions to see progress and accuracy in Analytics.</p>
    </FormDialog>
    {showOnboarding && data && (
      <OnboardingDialog
        open={showOnboarding}
        initialName={data.settings.name}
        onClose={() => setShowOnboarding(false)}
        onComplete={async (config) => {
          const updatedTasks: Task[] = [...data.tasks];
          if (config.createCollegeBlocks) {
            updatedTasks.push({
              id: crypto.randomUUID(),
              date: today,
              kind: "College",
              subject: "College",
              topic: "College Lectures & Labs",
              minutes: 180,
              start: "09:00",
              done: false,
            });
          }
          const updated: Workspace = {
            ...data,
            profile: config.profile,
            settings: {
              ...data.settings,
              name: config.name || data.settings.name,
              weekday: config.weekdayMinutes,
              sunday: config.sundayMinutes,
              target: config.targetDate,
            },
            tasks: updatedTasks,
            onboarded: true,
          };
          await save(updated);
          for (const starter of config.starterRoutineTasks) {
            routine.addTask({
              title: starter.title,
              description: "",
              categoryId: starter.category,
              estimatedMinutes: starter.minutes,
              preferredTime: starter.preferredTime,
              priority: "Medium",
              recurrenceType: "daily",
            });
          }
          setShowOnboarding(false);
          setBackupNotice("Welcome aboard! Your GATE 2028 personal workspace has been configured.");
          setTimeout(() => setBackupNotice(null), 4000);
        }}
      />
    )}
  </div>;
}

const descriptions: Record<Exclude<View, "Overview">, string> = {
  "Daily Routine": "Build better habits, stay consistent, and make every day count.",
  "Study Planner": "Organize GATE preparation around your college schedule.",
  "Study Timer": "Track real-time focus sessions with stopwatch and pomodoro.",
  "Mock Tests": "Record test scores, track accuracy trends, and assess readiness.",
  "Resources & Backlog": "Standard textbooks, portals, and overdue task rescheduling.",
  Roadmap: "Follow a structured path from foundations to exam practice.",
  Syllabus: "Track completed topics and schedule spaced reviews.",
  "Practice & PYQs": "Review your question attempts and previous-year practice.",
  Revisions: "Keep learned topics fresh with spaced review.",
  Analytics: "See where your study time goes and which topics need attention.",
  Settings: "Customize your schedule, profile, backups, and workspace.",
};

function byDate(a: Task, b: Task) { return a.date.localeCompare(b.date) || (a.start ?? "24:00").localeCompare(b.start ?? "24:00"); }

function EditorForm({ editor, date, saving, error, onSubmit }: { editor: Editor; date: string; saving: boolean; error: string; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  const [kind, setKind] = useState<Kind>(editor.task?.kind ?? "Learn");
  const task = editor.task;
  return <form className="form" onSubmit={onSubmit}>
    {error && <p className="error" role="alert">{error}</p>}
    <div className="form-row"><label>Activity<select name="kind" value={kind} onChange={event => setKind(event.target.value as Kind)}>{kinds.map(kind => <option key={kind}>{kind}</option>)}</select></label><label>Date<input name="date" type="date" defaultValue={task?.date ?? date} required /></label></div>
    <label>Subject<select name="subject" key={kind === "College" ? "college" : "gate"} defaultValue={task?.subject ?? (kind === "College" ? "College" : subjects[0].name)}>{subjects.map(subject => <option key={subject.name}>{subject.name}</option>)}<option>College</option></select></label>
    <label>Topic<input name="topic" defaultValue={task?.topic} placeholder="e.g. Arrays and linked lists" maxLength={120} required /></label>
    <div className="form-row"><label>Duration (minutes)<input name="minutes" type="number" min={1} max={1440} required defaultValue={task?.minutes ?? 30} /></label>
      {editor.mode === "task" && <label>Start time (optional)<input name="start" type="time" defaultValue={task?.start} /></label>}
      {editor.mode === "session" && kind === "PYQ" && <label>Paper year (optional)<input name="year" type="number" min={1984} max={2028} /></label>}
    </div>
    {editor.mode === "session" && (kind === "Practice" || kind === "PYQ") && <div className="form-row"><label>Attempted<input name="attempted" type="number" min={0} max={10000} defaultValue={0} required /></label><label>Correct<input name="correct" type="number" min={0} max={10000} defaultValue={0} required /></label></div>}
    <button className="button primary" disabled={saving}>{saving ? "Saving…" : editor.mode === "task" ? "Save block" : "Save session"}</button>
  </form>;
}

function SessionList({ sessions, saving, remove }: { sessions: Session[]; saving: boolean; remove: (id: string) => void }) {
  if (!sessions.length) return <p className="empty"><Activity size={20} /> No sessions logged yet.</p>;
  return <div className="task-list">{[...sessions].reverse().sort((a, b) => b.date.localeCompare(a.date)).map(row => <div className="task" key={row.id}>
    <span className="metric-icon blue"><Activity size={17} /></span><div><div className="task-name">{row.topic}</div><div className="task-meta">{row.kind}{row.year && " " + row.year} · {row.minutes} min · {displayDate(row.date, { month: "short", day: "numeric" })}{row.attempted > 0 && " · " + row.correct + "/" + row.attempted + " correct"}</div></div>
    <button className="icon-button ml-auto shrink-0" disabled={saving} onClick={() => remove(row.id)} aria-label={"Delete session for " + row.topic}><Trash2 size={16} /></button>
  </div>)}</div>;
}

function FocusAreas({ sessions, groupBySubject = false }: { sessions: Session[]; groupBySubject?: boolean }) {
  const grouped = new Map<string, Session[]>();
  sessions.filter(row => row.attempted > 0).forEach(row => {
    const key = groupBySubject ? row.subject : topicKey(row.subject, row.topic);
    const rows = grouped.get(key);
    if (rows) rows.push(row);
    else grouped.set(key, [row]);
  });
  const scored = Array.from(grouped, ([key, rows]) => ({ key, row: rows[0], ...summarize(rows) })).sort((a, b) => (a.accuracy ?? 0) - (b.accuracy ?? 0));
  if (!scored.length) return <p className="empty"><Target size={20} /> Log question attempts to identify focus areas.</p>;
  return <div className="task-list">{scored.slice(0, 8).map(({ key, row, accuracy, attempted }) => <div className="task" key={key}><div><div className="task-name">{groupBySubject ? row.subject : row.topic}</div><div className="task-meta">{!groupBySubject && row.subject + " · "}{attempted} attempts</div></div><span className="pill ml-auto">{accuracy}%</span></div>)}</div>;
}
