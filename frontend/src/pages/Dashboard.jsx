import { useEffect, useRef, useState } from "react";
import { api } from "../api";
import PomodoroTimer from "../components/PomodoroTimer";
import WhyImHereCard from "../components/WhyImHereCard";
import {
  CAPTIONS,
  KIND_MISSED_DAY_MESSAGES,
  TECH_FACTS,
  getDailyItem,
} from "../data/motivation";

export default function Dashboard({
  user,
  setUser,
  onLogout,
  pomoGifs,
  onOpenPicker,
}) {
  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [error, setError] = useState("");
  const [focusMode, setFocusMode] = useState(false);

  // Pomodoro state kept here so Exit Focus never stops or resets the timer
  const [durations, setDurations] = useState({ focus: 25, short: 5, long: 15 });
  const [phase, setPhase] = useState("focus");
  const [round, setRound] = useState(1);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [breakGif, setBreakGif] = useState(null);
  const lastGifUrlRef = useRef("");

  // Add task state
  const [newTitle, setNewTitle] = useState("");
  const [adding, setAdding] = useState(false);

  // Inline edit state
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");

  // Brief pulse when a task is completed
  const [justDoneId, setJustDoneId] = useState(null);

  const dailyCaption = getDailyItem(CAPTIONS);
  const dailyFact = getDailyItem(TECH_FACTS);
  const kindMessage = getDailyItem(KIND_MISSED_DAY_MESSAGES);

  useEffect(() => {
    let active = true;
    async function loadTasks() {
      setLoadingTasks(true);
      setError("");
      try {
        const data = await api.getTasks();
        if (active) setTasks(data.tasks);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoadingTasks(false);
      }
    }
    loadTasks();
    return () => {
      active = false;
    };
  }, []);

  function pickRandomGif() {
    if (!pomoGifs || pomoGifs.length === 0) {
      setBreakGif(null);
      return;
    }
    const pool =
      pomoGifs.length > 1
        ? pomoGifs.filter((g) => g.url !== lastGifUrlRef.current)
        : pomoGifs;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    lastGifUrlRef.current = chosen.url;
    setBreakGif(chosen);
  }

  function transitionPhase(currentPhase, currentRound, currentDurations) {
    if (currentPhase === "focus") {
      const nextPhase = currentRound >= 4 ? "long" : "short";
      pickRandomGif();
      setPhase(nextPhase);
      setSecondsLeft(currentDurations[nextPhase] * 60);
    } else {
      const nextRound = currentPhase === "long" ? 1 : currentRound + 1;
      setRound(nextRound);
      setPhase("focus");
      setSecondsLeft(currentDurations.focus * 60);
    }
  }

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          transitionPhase(phase, round, durations);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, phase, round, durations, pomoGifs]);

  function handleStartPause() {
    setRunning((prev) => {
      const next = !prev;
      // Entering Start switches automatically to Focus mode
      if (next) setFocusMode(true);
      return next;
    });
  }

  function handleResetTimer() {
    setRunning(false);
    setSecondsLeft(durations[phase] * 60);
  }

  function handleSkipPhase() {
    setRunning(false);
    transitionPhase(phase, round, durations);
  }

  function handleApplyDurations(draft) {
    const next = {
      focus: Math.max(1, Math.min(120, Number(draft.focus) || 25)),
      short: Math.max(1, Math.min(60, Number(draft.short) || 5)),
      long: Math.max(1, Math.min(90, Number(draft.long) || 15)),
    };
    setDurations(next);
    setRunning(false);
    setSecondsLeft(next[phase] * 60);
  }

  async function handleSaveGoal(goalText) {
    const data = await api.updateGoal(goalText);
    setUser(data.user);
  }

  async function handleAddTask(e) {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) {
      setError("Please enter a task title.");
      return;
    }

    setAdding(true);
    setError("");
    try {
      const data = await api.createTask(trimmed);
      setTasks((prev) => [data.task, ...prev]);
      setNewTitle("");
    } catch (err) {
      setError(err.message);
    } finally {
      setAdding(false);
    }
  }

  async function handleToggleDone(task) {
    setError("");
    const nextDone = !task.done;
    try {
      const data = await api.updateTask(task.id, { done: nextDone });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? data.task : t)));
      if (data.user) setUser(data.user);
      if (nextDone) {
        setJustDoneId(task.id);
        setTimeout(() => setJustDoneId(null), 700);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  function startEdit(task) {
    setEditingId(task.id);
    setEditingTitle(task.title);
    setError("");
  }

  async function handleSaveEdit(e, taskId) {
    e.preventDefault();
    const trimmed = editingTitle.trim();
    if (!trimmed) {
      setError("Task title cannot be empty.");
      return;
    }

    setError("");
    try {
      const data = await api.updateTask(taskId, { title: trimmed });
      setTasks((prev) => prev.map((t) => (t.id === taskId ? data.task : t)));
      setEditingId(null);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(taskId) {
    setError("");
    try {
      await api.deleteTask(taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    } catch (err) {
      setError(err.message);
    }
  }

  const completedCount = tasks.filter((t) => t.done).length;
  const totalCount = tasks.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const timerProps = {
    durations,
    phase,
    round,
    secondsLeft,
    running,
    breakGif,
    focusMode,
    onStartPause: handleStartPause,
    onReset: handleResetTimer,
    onSkip: handleSkipPhase,
    onApplyDurations: handleApplyDurations,
    onToggleFocusMode: () => setFocusMode((f) => !f),
  };

  // Focus Mode: large centered timer over wallpaper, everything else hidden
  if (focusMode) {
    return (
      <main className="focus-shell">
        <PomodoroTimer {...timerProps} />
      </main>
    );
  }

  return (
    <main className="page-shell">
      {/* Compact Top Bar */}
      <header className="topbar fade-in">
        <div className="brand">
          <span className="brand-dot" aria-hidden="true" />
          <div>
            <h1>TaskNest</h1>
            <p className="muted-xs" style={{ margin: 0 }}>
              {user.name} · {user.streak_count}d streak
            </p>
          </div>
        </div>
        <div className="topbar-actions">
          <button type="button" className="btn btn-ghost btn-xs" onClick={onOpenPicker}>
            Wallpaper
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-xs"
            onClick={() => setFocusMode(true)}
          >
            Focus mode
          </button>
          <button type="button" className="btn btn-ghost btn-xs" onClick={onLogout}>
            Log out
          </button>
        </div>
      </header>

      <div className="dashboard-grid">
        {/* Left Column: Pomodoro Timer, Why I'm Here, Daily Motivation */}
        <div className="col-stack">
          <PomodoroTimer {...timerProps} />

          <WhyImHereCard goal={user.goal} onSaveGoal={handleSaveGoal} />

          <section className="glass-card fade-in">
            <span className="eyebrow">Tonight</span>
            <p style={{ margin: "6px 0 0", fontSize: "0.95rem" }}>{dailyCaption}</p>
            <div className="divider" />
            <span className="eyebrow">Did You Know?</span>
            <p className="muted" style={{ margin: "6px 0 0", fontSize: "0.88rem" }}>
              {dailyFact.fact}
            </p>
            <a
              href={dailyFact.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="fact-source"
            >
              Source: {dailyFact.sourceLabel} ↗
            </a>
          </section>
        </div>

        {/* Right Column: Progress + Tasks */}
        <div className="col-stack">
          <section className="glass-card fade-in">
            <div className="streak-row">
              <div>
                <span className="eyebrow">Progress</span>
                <h2>
                  {completedCount}/{totalCount} done ({progressPercent}%)
                </h2>
              </div>
              <div className="streak-badge" aria-label="Daily streak">
                <span className="amber-dot" aria-hidden="true" />
                <span>
                  {user.streak_count} {user.streak_count === 1 ? "day" : "days"}
                </span>
              </div>
            </div>

            <div
              className="progress-track"
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
            </div>

            {user.missed_day && (
              <p className="kind-banner" style={{ marginTop: "12px", marginBottom: 0 }}>
                {kindMessage}
              </p>
            )}
          </section>

          <section className="glass-card fade-in">
            <span className="eyebrow">Tasks</span>
            <h2>Checklist</h2>

            {error && <p className="error-banner" role="alert">{error}</p>}

            <form onSubmit={handleAddTask} className="add-task-form">
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Add a task..."
                aria-label="New task title"
                disabled={adding}
              />
              <button type="submit" className="btn btn-primary btn-sm" disabled={adding}>
                {adding ? "Adding..." : "Add"}
              </button>
            </form>

            {loadingTasks ? (
              <p className="muted-xs" style={{ marginTop: "14px" }}>
                Loading tasks...
              </p>
            ) : tasks.length === 0 ? (
              <p className="muted-xs" style={{ marginTop: "14px" }}>
                No tasks yet. Add one small step above.
              </p>
            ) : (
              <ul className="task-list">
                {tasks.map((task) => (
                  <li
                    key={task.id}
                    className={`task-item ${task.done ? "task-done" : ""} ${
                      justDoneId === task.id ? "task-just-done" : ""
                    }`}
                  >
                    {editingId === task.id ? (
                      <form
                        onSubmit={(e) => handleSaveEdit(e, task.id)}
                        className="task-edit-form"
                      >
                        <input
                          type="text"
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          aria-label="Edit task title"
                          autoFocus
                        />
                        <button type="submit" className="btn btn-primary btn-xs">
                          Save
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-xs"
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </button>
                      </form>
                    ) : (
                      <>
                        <div className="task-left">
                          <input
                            type="checkbox"
                            className="task-checkbox"
                            checked={task.done}
                            onChange={() => handleToggleDone(task)}
                            aria-label={`Mark "${task.title}" as ${task.done ? "not done" : "done"}`}
                          />
                          <span className="task-title">{task.title}</span>
                        </div>
                        <div className="task-actions">
                          <button
                            type="button"
                            className="btn btn-ghost btn-xs"
                            onClick={() => startEdit(task)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-xs"
                            onClick={() => handleDelete(task.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
