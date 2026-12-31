import { useState } from "react";

const PHASE_LABELS = {
  focus: "Focus",
  short: "Short Break",
  long: "Long Break",
};

function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/**
 * Pomodoro Timer:
 * - In Focus mode: ~75% width & height on laptop, ~90% width on phone, no scrolling
 * - During breaks with a GIF: two columns on laptop (timer left, full uncropped GIF right)
 * - Without a GIF: centered larger timer
 */
export default function PomodoroTimer({
  durations,
  phase,
  round,
  secondsLeft,
  running,
  breakGif,
  focusMode,
  onStartPause,
  onReset,
  onSkip,
  onApplyDurations,
  onToggleFocusMode,
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(durations);

  function handleSaveDurations(e) {
    e.preventDefault();
    onApplyDurations(draft);
    setEditing(false);
  }

  const totalForPhase = durations[phase] * 60;
  const progress = totalForPhase > 0 ? (totalForPhase - secondsLeft) / totalForPhase : 0;
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * (1 - progress);
  const isBreak = phase !== "focus";
  const showTwoColBreak = focusMode && isBreak && Boolean(breakGif);

  return (
    <section
      className={`glass-card timer-card fade-in ${
        focusMode ? "timer-card-focused" : ""
      }`}
    >
      <div className="card-header">
        <div>
          <span className="eyebrow">Pomodoro</span>
          <h2>
            {PHASE_LABELS[phase]} · Round {round}/4
          </h2>
        </div>
        <div className="timer-top-actions">
          <button
            type="button"
            className="btn btn-ghost btn-xs"
            onClick={() => {
              setDraft(durations);
              setEditing((v) => !v);
            }}
          >
            {editing ? "Close" : "Edit"}
          </button>
          <button
            type="button"
            className={`btn btn-xs ${focusMode ? "btn-primary" : "btn-ghost"}`}
            onClick={onToggleFocusMode}
          >
            {focusMode ? "Exit focus" : "Focus mode"}
          </button>
        </div>
      </div>

      {editing && (
        <form onSubmit={handleSaveDurations} className="timer-settings">
          <label>
            Focus (m)
            <input
              type="number"
              min="1"
              max="120"
              value={draft.focus}
              onChange={(e) => setDraft({ ...draft, focus: e.target.value })}
            />
          </label>
          <label>
            Short (m)
            <input
              type="number"
              min="1"
              max="60"
              value={draft.short}
              onChange={(e) => setDraft({ ...draft, short: e.target.value })}
            />
          </label>
          <label>
            Long (m)
            <input
              type="number"
              min="1"
              max="90"
              value={draft.long}
              onChange={(e) => setDraft({ ...draft, long: e.target.value })}
            />
          </label>
          <button type="submit" className="btn btn-primary btn-xs">
            Apply
          </button>
        </form>
      )}

      <div className={`timer-stage ${showTwoColBreak ? "timer-stage-split" : ""}`}>
        <div className="timer-body">
          <div className={`timer-ring-wrap ${focusMode ? "timer-ring-large" : ""}`}>
            <svg className="timer-ring" viewBox="0 0 128 128" aria-hidden="true">
              <circle className="ring-track" cx="64" cy="64" r={radius} />
              <circle
                className={`ring-progress ${isBreak ? "ring-amber" : ""}`}
                cx="64"
                cy="64"
                r={radius}
                strokeDasharray={circumference}
                strokeDashoffset={strokeOffset}
              />
            </svg>
            <div className="timer-clock" aria-live="polite">
              {formatTime(secondsLeft)}
            </div>
          </div>

          <div className="timer-controls">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={onStartPause}
            >
              {running ? "Pause" : "Start"}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onReset}>
              Reset
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onSkip}>
              Next
            </button>
          </div>
        </div>

        {isBreak && (
          <div className={`break-box fade-in ${showTwoColBreak ? "break-box-split" : ""}`}>
            <p className="muted-xs" style={{ margin: "0 0 8px" }}>
              {phase === "long"
                ? "4 rounds complete — take a real 15-minute breather."
                : "Step away from the screen for a few minutes."}
            </p>
            {breakGif ? (
              <div className="break-gif-frame">
                <img src={breakGif.url} alt={breakGif.name} className="break-gif" />
              </div>
            ) : (
              <div className="break-empty">Breathe, stretch, hydrate.</div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
