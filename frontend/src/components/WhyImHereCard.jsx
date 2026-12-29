import { useState } from "react";

/**
 * "Why I'm here" card — reminds the student of the personal goal they set
 * at sign-up and lets them edit it anytime on the dashboard.
 */
export default function WhyImHereCard({ goal, onSaveGoal }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(goal || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function startEditing() {
    setDraft(goal || "");
    setError("");
    setEditing(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      await onSaveGoal(draft.trim());
      setEditing(false);
    } catch (err) {
      setError(err.message || "Could not save your goal.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="glass-card goal-card fade-in" aria-label="Why I'm here">
      <div className="card-header">
        <div>
          <span className="eyebrow">Why I&apos;m Here</span>
          <h2>Your North Star</h2>
        </div>
        {!editing && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={startEditing}>
            Edit goal
          </button>
        )}
      </div>

      {error && <p className="error-banner" role="alert">{error}</p>}

      {editing ? (
        <form onSubmit={handleSave} className="goal-form">
          <textarea
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write the reason you started (e.g., Land my first internship, pass algorithms)..."
            disabled={saving}
          />
          <div className="goal-actions">
            <button type="submit" className="btn btn-gold btn-sm" disabled={saving}>
              {saving ? "Saving..." : "Save goal"}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setEditing(false)}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <p className="goal-text">
          {goal ? `"${goal}"` : "No goal written yet. Click 'Edit goal' to add why you're here."}
        </p>
      )}
    </section>
  );
}
