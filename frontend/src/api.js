// Helper functions for talking to the Flask /api backend.
// Every request sends `credentials: "include"` so Flask session cookies work.

async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Something went wrong. Please try again.");
  }
  return data;
}

export const api = {
  signup: (payload) =>
    request("/signup", { method: "POST", body: JSON.stringify(payload) }),

  login: (payload) =>
    request("/login", { method: "POST", body: JSON.stringify(payload) }),

  logout: () => request("/logout", { method: "POST" }),

  getMe: () => request("/me"),

  updateGoal: (goal) =>
    request("/me/goal", { method: "PUT", body: JSON.stringify({ goal }) }),

  getTasks: () => request("/tasks"),

  createTask: (title) =>
    request("/tasks", { method: "POST", body: JSON.stringify({ title }) }),

  updateTask: (id, payload) =>
    request(`/tasks/${id}`, { method: "PUT", body: JSON.stringify(payload) }),

  deleteTask: (id) => request(`/tasks/${id}`, { method: "DELETE" }),
};
