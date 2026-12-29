import { useEffect, useState } from "react";
import { api } from "../api";
import CitySkyline from "../components/CitySkyline";
import WhyImHereCard from "../components/WhyImHereCard";
import {
  CAPTIONS,
  KIND_MISSED_DAY_MESSAGES,
  TECH_FACTS,
  getDailyItem,
} from "../data/motivation";

export default function Dashboard({ user, setUser, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [error, setError] = useState("");

  // Add task state
  const [newTitle, setNewTitle] = useState("");
  const [adding, setAdding] = useState(false);

  // Inline edit state
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");

  // Track the task ID that was just marked done for a subtle glow animation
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
      if (data.user) {
        setUser(data.user);
      }
      if (nextDone) {
        setJustDoneId(task.id);
        setTimeout(() => setJustDoneId(null), 900);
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

  return (
    <main className="page-shell stack-gap">
      {/* Top Bar */}
      <header className="topbar">
        <div className="brand">
          <span className="brand-dot" aria-hidden="true" />
          <div>
            <h1>TaskNest</h1>
            <p className="muted" style={{ margin: 0 }}>
              Night city, keep going — {user.name}
            </p>
          </div>
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onLogout}>
          Log out
        </button>
      </header>

      {/* 1. "Why I'm here" Card (Built first) */}
      <WhyImHereCard goal={user.goal} onSaveGoal={handleSaveGoal} />

      {/* 2. Night City Skyline + Streak & Progress */}
      <section className="glass-card fade-in">
        <div className="streak-row">
          <div>
            <span className="eyebrow">City Lights Progress</span>
            <h2>
              {completedCount} of {totalCount} tasks done ({progressPercent}%)
            </h2>
          </div>
          <div className="streak-badge" aria-label="Daily streak">
            <span>🔥</span>
            <span>
              {user.streak_count} {user.streak_count === 1 ? "day" : "days"} streak
            </span>
          </div>
        </div>

        <div className="progress-track" role="progressbar" aria-valuenow={progressPercent} aria-valuemin={0} aria-valuemax={100}>
          <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>

        <CitySkyline completedCount={completedCount} totalCount={totalCount} />

        {user.missed_day && (
          <p className="kind-banner" style={{ marginTop: "14px", marginBottom: 0 }}>
            {kindMessage}
          </p>
        )}
      </section>

      {/* 3. Caption of the Day & "Did you know?" Tech Fact */}
      <div className="stats-grid">
        <section className="glass-card fade-in">
          <span className="eyebrow">Tonight&apos;s Reminder</span>
          <p style={{ margin: "8px 0 0", fontSize: "1.05rem" }}>{dailyCaption}</p>
        </section>

        <section className="glass-card fade-in">
          <span className="eyebrow">Did You Know?</span>
          <p style={{ margin: "8px 0 0", fontSize: "0.95rem" }}>{dailyFact.fact}</p>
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

      {/* 4. Task List */}
      <section className="glass-card fade-in">
        <span className="eyebrow">Your Tasks</span>
        <h2>Tonight&apos;s Checklist</h2>

        {error && <p className="error-banner" role="alert">{error}</p>}

        <form onSubmit={handleAddTask} className="add-task-form">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Add a study or coding task..."
            aria-label="New task title"
            disabled={adding}
          />
          <button type="submit" className="btn btn-gold" disabled={adding}>
            {adding ? "Adding..." : "Add task"}
          </button>
        </form>

        {loadingTasks ? (
          <p className="muted" style={{ marginTop: "16px" }}>
            Loading your tasks...
          </p>
        ) : tasks.length === 0 ? (
          <p className="muted" style={{ marginTop: "16px" }}>
            No tasks yet. Add one small task above to light up your first city window.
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
                    <button type="submit" className="btn btn-blue btn-sm">
                      Save
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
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
                        className="btn btn-ghost btn-sm"
                        onClick={() => startEdit(task)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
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
    </main>
  );
}
