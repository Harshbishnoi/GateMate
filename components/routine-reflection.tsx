"use client";

import { useState, useEffect } from "react";
import { BookOpen, Check, Sparkles } from "lucide-react";
import type { DailyReflection } from "@/lib/routine";

interface RoutineReflectionProps {
  currentDate: string;
  reflection?: DailyReflection;
  onSave: (reflection: DailyReflection) => void;
}

export function RoutineReflection({
  currentDate,
  reflection,
  onSave,
}: RoutineReflectionProps) {
  const [accomplished, setAccomplished] = useState(reflection?.accomplished ?? "");
  const [wentWell, setWentWell] = useState(reflection?.wentWell ?? "");
  const [improveTomorrow, setImproveTomorrow] = useState(reflection?.improveTomorrow ?? "");
  const [learnedToday, setLearnedToday] = useState(reflection?.learnedToday ?? "");
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setAccomplished(reflection?.accomplished ?? "");
    setWentWell(reflection?.wentWell ?? "");
    setImproveTomorrow(reflection?.improveTomorrow ?? "");
    setLearnedToday(reflection?.learnedToday ?? "");
    setSavedNotice(false);
  }, [currentDate, reflection]);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    onSave({
      date: currentDate,
      accomplished,
      wentWell,
      improveTomorrow,
      learnedToday,
      updatedAt: new Date().toISOString(),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  }

  return (
    <section className="panel section-panel routine-reflection-card">
      <div className="panel-heading">
        <div>
          <h2>Today’s Reflection</h2>
          <p>Pause, reflect on your accomplishments, and plan continuous improvement.</p>
        </div>
        <div className="reflection-heading-badge">
          <Sparkles size={16} />
          <span>Daily Journal</span>
        </div>
      </div>

      <form className="reflection-form" onSubmit={handleSave}>
        <div className="reflection-grid">
          <label className="reflection-field">
            <span className="reflection-q">What did I accomplish today?</span>
            <textarea
              value={accomplished}
              onChange={e => setAccomplished(e.target.value)}
              placeholder="e.g. Completed 3 GATE study blocks, exercised 30 mins, finished college lab..."
              rows={2}
              className="routine-textarea"
            />
          </label>

          <label className="reflection-field">
            <span className="reflection-q">What went well?</span>
            <textarea
              value={wentWell}
              onChange={e => setWentWell(e.target.value)}
              placeholder="e.g. Maintained deep focus during algorithms revision, stayed hydrated..."
              rows={2}
              className="routine-textarea"
            />
          </label>

          <label className="reflection-field">
            <span className="reflection-q">What should I improve tomorrow?</span>
            <textarea
              value={improveTomorrow}
              onChange={e => setImproveTomorrow(e.target.value)}
              placeholder="e.g. Start mathematics earlier, limit phone usage during breaks..."
              rows={2}
              className="routine-textarea"
            />
          </label>

          <label className="reflection-field">
            <span className="reflection-q">What did I learn today?</span>
            <textarea
              value={learnedToday}
              onChange={e => setLearnedToday(e.target.value)}
              placeholder="e.g. Mastered Dijkstra's algorithm priority queue optimization..."
              rows={2}
              className="routine-textarea"
            />
          </label>
        </div>

        <div className="reflection-footer">
          <button type="submit" className="button primary">
            Save Reflection
          </button>
          {savedNotice && (
            <span className="saved-indicator">
              <Check size={14} /> Reflection saved for this day.
            </span>
          )}
        </div>
      </form>
    </section>
  );
}
