"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import {
  Clock,
  Check,
  CheckCircle2,
  Sparkles,
  Flame,
  Plus,
  Timer,
  ListChecks,
  CalendarDays,
  Target,
  Trophy,
  Compass,
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import {
  calculateRemainingTime,
  getUrgencyState,
  getMotivationalMessage,
  getTodayMissions,
  type CountdownTime,
  type UnifiedMission,
} from "@/lib/countdown.ts";
import { type Task } from "@/lib/study.ts";
import { type RoutineTask, type RoutineTaskCompletion } from "@/lib/routine.ts";

interface DailyMissionCountdownProps {
  plannerTasks: Task[];
  routineTasks: RoutineTask[];
  routineCompletions: Record<string, RoutineTaskCompletion>;
  today: string;
  timeZone?: string;
  dayEndTime?: string;
  onTogglePlannerTask: (task: Task) => void;
  onToggleRoutineTask: (taskId: string) => void;
  onStartStudying: () => void;
  onViewTasks: () => void;
  onAddTask: () => void;
  onPlanTomorrow: () => void;
  onSelectDayEndTime?: (time: string) => void;
}

export function DailyMissionCountdown({
  plannerTasks,
  routineTasks,
  routineCompletions,
  today,
  timeZone = "Asia/Kolkata",
  dayEndTime = "24:00",
  onTogglePlannerTask,
  onToggleRoutineTask,
  onStartStudying,
  onViewTasks,
  onAddTask,
  onPlanTomorrow,
  onSelectDayEndTime,
}: DailyMissionCountdownProps) {
  // 1. Isolate the 1-second countdown clock state to prevent wide re-renders
  const [countdown, setCountdown] = useState<CountdownTime>(() =>
    calculateRemainingTime(new Date(), timeZone, dayEndTime)
  );
  const [mounted, setMounted] = useState(false);
  const [showDayEndMenu, setShowDayEndMenu] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Initial sync
    setCountdown(calculateRemainingTime(new Date(), timeZone, dayEndTime));

    // Update every second without timer drift
    const interval = setInterval(() => {
      setCountdown(calculateRemainingTime(new Date(), timeZone, dayEndTime));
    }, 1000);

    return () => clearInterval(interval);
  }, [timeZone, dayEndTime]);

  // 2. Harmonize today's missions from Study Planner & Daily Routine
  const missionStats = useMemo(() => {
    return getTodayMissions(plannerTasks, routineTasks, routineCompletions, today);
  }, [plannerTasks, routineTasks, routineCompletions, today]);

  // 3. Dynamic Urgency Indicator & Contextual Motivation
  const urgency = useMemo(() => {
    return getUrgencyState(countdown.totalSeconds, missionStats.total, missionStats.completed);
  }, [countdown.totalSeconds, missionStats.total, missionStats.completed]);

  const motivationalMessage = useMemo(() => {
    return getMotivationalMessage(countdown.totalSeconds, missionStats.total, missionStats.completed);
  }, [countdown.totalSeconds, missionStats.total, missionStats.completed]);

  const handleToggleMission = useCallback(
    (mission: UnifiedMission) => {
      if (mission.source === "planner" && mission.originalPlannerTask) {
        onTogglePlannerTask(mission.originalPlannerTask);
      } else if (mission.source === "routine" && mission.originalRoutineTaskId) {
        onToggleRoutineTask(mission.originalRoutineTaskId);
      }
    },
    [onTogglePlannerTask, onToggleRoutineTask]
  );

  return (
    <section className="panel daily-mission-countdown" aria-labelledby="mission-countdown-heading">
      {/* Top Header Bar */}
      <div className="countdown-widget-header">
        <div className="countdown-widget-title-group">
          <div className="countdown-badge-pill">
            <Compass size={13} className="text-accent" />
            <span id="mission-countdown-heading">MAKE TODAY COUNT</span>
          </div>
          <p className="countdown-subtitle">
            Every second is an opportunity to move closer to your goal.
          </p>
        </div>

        <div className="countdown-header-actions">
          {/* Urgency Indicator Pill */}
          <div
            className="urgency-state-badge"
            style={{
              color: urgency.color,
              backgroundColor: `${urgency.color}16`,
              borderColor: `${urgency.color}35`,
            }}
            title={urgency.description}
          >
            {urgency.state === "Mission Complete" && <Trophy size={14} />}
            {urgency.state === "Fresh Start" && <Sparkles size={14} />}
            {urgency.state === "Stay Focused" && <Flame size={14} />}
            {urgency.state === "Final Stretch" && <Clock size={14} />}
            <span>{urgency.label}</span>
          </div>

          {/* Optional Day-End Selector */}
          {onSelectDayEndTime && (
            <div className="day-end-selector-wrap">
              <button
                type="button"
                className="day-end-toggle-btn"
                onClick={() => setShowDayEndMenu(!showDayEndMenu)}
                title="Configure countdown target time"
              >
                <span>Ends: {dayEndTime === "24:00" ? "Midnight" : dayEndTime}</span>
              </button>
              {showDayEndMenu && (
                <div className="day-end-dropdown-menu">
                  <div className="day-end-menu-label">Countdown ends at:</div>
                  {[
                    { label: "12:00 AM (Midnight)", val: "24:00" },
                    { label: "11:00 PM", val: "23:00" },
                    { label: "10:00 PM", val: "22:00" },
                    { label: "09:00 PM", val: "21:00" },
                  ].map(opt => (
                    <button
                      key={opt.val}
                      type="button"
                      className={`day-end-menu-item ${dayEndTime === opt.val ? "active" : ""}`}
                      onClick={() => {
                        onSelectDayEndTime(opt.val);
                        setShowDayEndMenu(false);
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main Two-Column Interactive Layout */}
      <div className="countdown-body-grid">
        {/* Left Column: Live Clock & Today's Mission Progress */}
        <div className="countdown-left-col">
          <div className="time-remaining-block">
            <div className="time-remaining-label">
              <Clock size={15} />
              <span>TIME LEFT TODAY</span>
              <small className="muted timezone-tag">({timeZone.replace("_", " ")})</small>
            </div>

            <div className="countdown-clock-display" role="timer" aria-live="off">
              {!mounted ? (
                <div className="countdown-segment-group">
                  <div className="countdown-digit-box">
                    <strong>--</strong>
                    <span>Hours</span>
                  </div>
                  <span className="countdown-separator">:</span>
                  <div className="countdown-digit-box">
                    <strong>--</strong>
                    <span>Minutes</span>
                  </div>
                  <span className="countdown-separator">:</span>
                  <div className="countdown-digit-box">
                    <strong>--</strong>
                    <span>Seconds</span>
                  </div>
                </div>
              ) : (
                <div className="countdown-segment-group">
                  <div className="countdown-digit-box">
                    <strong>{countdown.formattedHours}</strong>
                    <span>Hours</span>
                  </div>
                  <span className="countdown-separator">:</span>
                  <div className="countdown-digit-box">
                    <strong>{countdown.formattedMinutes}</strong>
                    <span>Minutes</span>
                  </div>
                  <span className="countdown-separator">:</span>
                  <div className="countdown-digit-box">
                    <strong>{countdown.formattedSeconds}</strong>
                    <span>Seconds</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Today's Missions Progress Metrics */}
          <div className="missions-progress-card">
            <div className="missions-progress-header">
              <div className="missions-metric-title">
                <Target size={15} />
                <span>TODAY&apos;S MISSIONS</span>
              </div>
              <div className="missions-ratio-badge">
                <strong>{missionStats.percentage}%</strong>
              </div>
            </div>

            <div className="missions-stats-bar">
              <span className="stat-pill">
                <strong>{missionStats.total}</strong> Total Tasks
              </span>
              <span className="stat-separator">·</span>
              <span className="stat-pill text-emerald">
                <strong>{missionStats.completed}</strong> Completed
              </span>
              <span className="stat-separator">·</span>
              <span className="stat-pill text-amber">
                <strong>{missionStats.pending}</strong> Pending
              </span>
            </div>

            {/* Visual Progress Bar */}
            <div className="countdown-progress-track">
              <div
                className="countdown-progress-fill"
                style={{
                  width: `${missionStats.percentage}%`,
                  background:
                    missionStats.percentage === 100
                      ? "#10b981"
                      : missionStats.percentage >= 50
                      ? "linear-gradient(90deg, #635bf5, #8b5cf6)"
                      : "linear-gradient(90deg, #f59e0b, #635bf5)",
                }}
              />
            </div>

            {/* Breakdown between GATE Planner & Daily Habits */}
            <div className="missions-breakdown-footnote">
              <small className="muted">
                {missionStats.plannerTotal} GATE study blocks ({missionStats.plannerCompleted} done)
                {" · "}
                {missionStats.routineTotal} daily habits ({missionStats.routineCompleted} done)
              </small>
            </div>
          </div>
        </div>

        {/* Right Column: Motivation & Next Missions Preview */}
        <div className="countdown-right-col">
          {/* Dynamic Contextual Motivational Banner */}
          <div className="contextual-motivation-banner">
            <div className="quote-mark">“</div>
            <p className="motivational-phrase">{motivationalMessage}</p>
          </div>

          {/* Next Missions Preview List (Up to 3 Pending Tasks) */}
          <div className="next-missions-container">
            <div className="next-missions-label">
              <ListChecks size={14} />
              <span>NEXT MISSIONS</span>
              {missionStats.pending > 3 && (
                <small className="muted ml-auto">+{missionStats.pending - 3} more</small>
              )}
            </div>

            {missionStats.nextMissions.length > 0 ? (
              <div className="next-missions-list">
                {missionStats.nextMissions.map(mission => (
                  <div key={mission.id} className="next-mission-item">
                    <button
                      type="button"
                      className={`check mission-check-btn ${mission.isCompleted ? "checked" : ""}`}
                      aria-label={`Mark "${mission.title}" complete`}
                      onClick={() => handleToggleMission(mission)}
                    >
                      {mission.isCompleted && <Check size={12} />}
                    </button>

                    <div className="mission-content-cell min-w-0">
                      <div className="mission-title-text text-truncate">{mission.title}</div>
                      <div className="mission-meta-text">
                        <span>{mission.subtitle}</span>
                        {mission.time && (
                          <>
                            <span>·</span>
                            <span>{mission.time}</span>
                          </>
                        )}
                        <span>·</span>
                        <span>{mission.durationMinutes} min</span>
                      </div>
                    </div>

                    <div className="mission-badges-cell shrink-0">
                      <span className={`mission-priority-pill priority-${mission.priority.toLowerCase()}`}>
                        {mission.priority}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : missionStats.total > 0 ? (
              <div className="missions-complete-notice">
                <CheckCircle2 size={20} className="text-emerald" />
                <div>
                  <strong>All missions complete for today!</strong>
                  <p className="muted">Outstanding consistency. You’ve accomplished today’s targets.</p>
                </div>
              </div>
            ) : (
              <div className="missions-empty-notice">
                <Target size={20} className="text-muted" />
                <div>
                  <strong>No missions scheduled today</strong>
                  <p className="muted">Add a study block or habit to start making today count.</p>
                </div>
              </div>
            )}
          </div>

          {/* Quick Action Buttons */}
          <div className="countdown-actions-row">
            <button
              type="button"
              className="button primary countdown-action-btn"
              onClick={onStartStudying}
              title="Open the Study Timer"
            >
              <Timer size={16} />
              <span>Start Studying</span>
            </button>

            <button
              type="button"
              className="button outline countdown-action-btn"
              onClick={onViewTasks}
              title="View all scheduled tasks"
            >
              <ListChecks size={16} />
              <span>View Tasks</span>
            </button>

            <button
              type="button"
              className="button outline countdown-action-btn"
              onClick={onAddTask}
              title="Add a new study block or mission"
            >
              <Plus size={16} />
              <span>Add Task</span>
            </button>

            <button
              type="button"
              className="button outline countdown-action-btn"
              onClick={onPlanTomorrow}
              title="Prepare tomorrow's study schedule"
            >
              <CalendarDays size={16} />
              <span>Plan Tomorrow</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
