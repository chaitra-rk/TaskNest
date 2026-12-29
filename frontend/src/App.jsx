import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { api } from "./api";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Signup from "./pages/Signup";

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Check if the user already has a valid Flask session cookie on page load
  useEffect(() => {
    let active = true;
    async function checkSession() {
      try {
        const data = await api.getMe();
        if (active) setUser(data.user);
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setCheckingAuth(false);
      }
    }
    checkSession();
    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    try {
      await api.logout();
    } finally {
      setUser(null);
    }
  }

  if (checkingAuth) {
    return (
      <main className="auth-shell">
        <div className="glass-card">
          <p className="muted" style={{ margin: 0 }}>Loading TaskNest...</p>
        </div>
      </main>
    );
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          user ? (
            <Dashboard user={user} setUser={setUser} onLogout={handleLogout} />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      <Route
        path="/login"
        element={user ? <Navigate to="/" replace /> : <Login onAuthSuccess={setUser} />}
      />
      <Route
        path="/signup"
        element={user ? <Navigate to="/" replace /> : <Signup onAuthSuccess={setUser} />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
