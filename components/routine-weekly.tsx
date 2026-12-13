"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Calendar, BarChart2 } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  getWeeklyOverview,
  type RoutineTask,
  type RoutineTaskCompletion,
} from "@/lib/routine";
import { dateAt, shiftDay, todayKey } from "@/lib/study";

interface RoutineWeeklyProps {
  tasks: RoutineTask[];
  completions: Record<string, RoutineTaskCompletion>;
  currentDate: string;
  onSelectDate: (date: string) => void;
}

export function RoutineWeekly({
  tasks,
  completions,
  currentDate,
  onSelectDate,
}: RoutineWeeklyProps) {
  const today = todayKey();
  // Find Monday of the week containing currentDate
  const currentDayOfWeek = dateAt(currentDate).getUTCDay();
  const daysFromMonday = (currentDayOfWeek + 6) % 7;
  const initialMonday = shiftDay(currentDate, -daysFromMonday);

  const [startOfWeek, setStartOfWeek] = useState(initialMonday);

  const overview = getWeeklyOverview(tasks, completions, startOfWeek);

  const chartData = overview.days.map(d => ({
    name: d.dayName,
    date: d.date,
    formatted: d.formatted,
    percentage: d.percentage,
    completed: d.completed,
    total: d.total,
  }));

  const weekEnd = shiftDay(startOfWeek, 6);

  return (
    <div className="routine-weekly-container stack">
      {/* Header and Week Navigation */}
      <section className="panel section-panel">
        <div className="panel-heading">
          <div>
            <h2>Weekly Consistency</h2>
            <p>Track your daily routine completion from Monday to Sunday.</p>
          </div>
          <div className="date-controls" style={{ marginTop: 0 }}>
            <button
              type="button"
              className="icon-button"
              aria-label="Previous week"
              onClick={() => setStartOfWeek(prev => shiftDay(prev, -7))}
            >
              <ChevronLeft size={18} />
            </button>
            <span className="week-range-text">
              {overview.days[0].formatted} – {overview.days[6].formatted}
            </span>
            <button
              type="button"
              className="icon-button"
              aria-label="Next week"
              onClick={() => setStartOfWeek(prev => shiftDay(prev, 7))}
            >
              <ChevronRight size={18} />
            </button>
            <button
              type="button"
              className="text-button"
              onClick={() => {
                const todayDow = dateAt(today).getUTCDay();
                const todayMonday = shiftDay(today, -((todayDow + 6) % 7));
                setStartOfWeek(todayMonday);
              }}
            >
              This Week
            </button>
          </div>
        </div>

        {/* Weekly Stats Highlights */}
        <div className="period-stats" style={{ marginBottom: "16px" }}>
          <div>
            <strong>{overview.averageCompletion}%</strong>
            <small>Avg. Completion</small>
          </div>
          <div>
            <strong>{overview.totalCompleted}</strong>
            <small>Completed Tasks</small>
          </div>
          <div>
            <strong>{overview.totalTasks}</strong>
            <small>Total Scheduled</small>
          </div>
          <div>
            <strong>
              {overview.days.filter(d => d.total > 0 && d.completed === d.total).length} / 7
            </strong>
            <small>100% Streak Days</small>
          </div>
        </div>

        {/* Weekly Chart */}
        <div
          className="chart"
          style={{ height: "220px", marginTop: "12px" }}
          role="img"
          aria-label="Weekly routine completion rates"
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="var(--line)" vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="name"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "var(--muted)", fontSize: 12 }}
              />
              <YAxis
                domain={[0, 100]}
                ticks={[0, 25, 50, 75, 100]}
                tickFormatter={val => `${val}%`}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "var(--muted)", fontSize: 12 }}
              />
              <Tooltip
                formatter={value => [`${value}%`, "Completion Rate"]}
                labelFormatter={(label, payload) => {
                  const item = payload[0]?.payload;
                  return `${label} (${item?.formatted}): ${item?.completed}/${item?.total} tasks completed`;
                }}
                contentStyle={{
                  background: "var(--panel)",
                  border: "1px solid var(--line)",
                  borderRadius: 10,
                }}
              />
              <Bar dataKey="percentage" fill="#635bf5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* 7-Day Cards Grid */}
      <div className="weekly-days-grid">
        {overview.days.map(d => {
          const isSelected = d.date === currentDate;
          const isCurrentToday = d.date === today;

          return (
            <div
              key={d.date}
              className={`weekly-day-card panel ${isSelected ? "selected-day" : ""} ${
                isCurrentToday ? "is-today" : ""
              }`}
              onClick={() => onSelectDate(d.date)}
              role="button"
              tabIndex={0}
            >
              <div className="weekly-card-header">
                <strong>{d.dayName}</strong>
                <small className="muted">{d.formatted}</small>
              </div>

              <div className="weekly-card-stat">
                <span className="weekly-percentage">{d.percentage}%</span>
                <span className="weekly-ratio muted">
                  {d.completed}/{d.total} tasks
                </span>
              </div>

              <div className="progress" style={{ height: "6px", marginTop: "8px" }}>
                <span
                  style={{
                    width: `${d.percentage}%`,
                    background:
                      d.percentage === 100
                        ? "#10b981"
                        : d.percentage >= 50
                        ? "#635bf5"
                        : "#f59e0b",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
