import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";

export default function Signup({ onAuthSuccess }) {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [goal, setGoal] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!name.trim() || !email.trim() || password.length < 6) {
      setError("Please enter your name, a valid email, and a password (6+ chars).");
      return;
    }

    setLoading(true);
    try {
      const data = await api.signup({ name, email, password, goal });
      onAuthSuccess(data.user);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-shell view-enter">
      <section className="glass-card auth-card fade-in">
        <span className="eyebrow">TaskNest</span>
        <h1>Create your account</h1>
        <p className="muted">Write why you started and keep your study nights focused.</p>

        {error && <p className="error-banner" role="alert">{error}</p>}

        <form onSubmit={handleSubmit} className="form-stack">
          <label>
            Name
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Asha"
              disabled={loading}
              required
            />
          </label>

          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="asha@student.edu"
              disabled={loading}
              required
            />
          </label>

          <label>
            Password (6+ characters)
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              disabled={loading}
              required
            />
          </label>

          <label>
            Why I&apos;m here (your goal)
            <textarea
              rows={2}
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g., Build my portfolio and pass Data Structures"
              disabled={loading}
            />
          </label>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Creating account..." : "Sign up"}
          </button>
        </form>

        <p className="muted-xs" style={{ marginTop: "14px" }}>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </section>
    </main>
  );
}
