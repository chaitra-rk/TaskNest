# TaskNest — Student Task Manager

TaskNest is a full-stack student task manager and study timer. It helps you stay focused with a Pomodoro timer, a "Why I'm here" goal reminder, daily streaks, and a calm night-study workspace.

*Built as a student learning project with help from an AI coding assistant.*

---

## Features

- **Accounts & Session Login:** Sign up, log in, and log out using Flask session cookies and hashed passwords (Werkzeug).
- **Private Tasks:** Add, view, edit, mark done, and delete your own tasks. Each user can only see and change their own tasks.
- **"Why I'm Here" Goal Card:** Write your personal study goal at sign-up and edit it anytime on the dashboard.
- **Pomodoro Timer & Focus Mode:** 25-minute focus, 5-minute short break, and 15-minute long break after 4 rounds (all durations editable). Pressing **Start** opens Focus mode, and **Exit focus** returns to the dashboard without stopping or resetting the timer.
- **Break GIFs & Moving Wallpapers:** Displays a random break GIF during breaks, a full-screen wallpaper behind frosted glass cards, and a Wallpaper picker where you can also upload your own wallpapers (saved locally in your browser via IndexedDB).
- **Streaks & Daily Motivation:** Tracks your daily streak (`Asia/Kolkata` dates), shows a progress bar, gives kind welcome-back messages if you miss a day, and displays an original daily reminder plus a sourced "Did you know?" tech fact.
- **Accessible & Responsive:** Works on both phones and laptops, and respects the system "Reduce motion" setting.

---

## Tech Stack

- **Frontend:** React (Vite), React Router, plain CSS
- **Backend:** Python, Flask, Flask-SQLAlchemy, Flask-CORS, Werkzeug
- **Database:** PostgreSQL (`psycopg[binary]`)

---

## Folder Structure

```text
task-manager/
├── .gitignore
├── README.md
├── backend/
│   ├── .env                 # Your local DB URL and secret key (not committed)
│   ├── .env.example         # Example environment file with placeholders
│   ├── requirements.txt     # Python packages
│   ├── app.py               # Flask app setup and CORS/session config
│   ├── models.py            # User and Task database tables
│   └── routes.py            # Auth, goal, streak, and task API routes
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js       # Proxies /api to Flask (port 5000)
    ├── public/
    │   └── favicon.svg      # Tab icon
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── api.js           # Fetch helpers for /api
        ├── styles.css         # White frosted glass theme & animations
        ├── components/      # BackgroundLayer, PomodoroTimer, WallpaperPicker, WhyImHereCard
        ├── data/            # Local motivation captions and sourced tech facts
        ├── pages/           # Login, Signup, Dashboard
        └── utils/           # Confetti and IndexedDB wallpaper helpers
```

---

## Setup & Run Steps (Windows)

### 1. Create the PostgreSQL Database

Open **SQL Shell (psql)** (or pgAdmin) and run:

```sql
CREATE DATABASE tasknest;
```

### 2. Configure Backend Environment Variables

In `task-manager/backend/`, create a `.env` file (or copy `.env.example`) and replace the placeholders with your own values:

```env
DATABASE_URL=postgresql+psycopg://postgres:YOUR_POSTGRES_PASSWORD@localhost:5432/tasknest
SECRET_KEY=YOUR_RANDOM_SECRET_KEY
```

### 3. Install & Run the Backend

Open PowerShell in `task-manager/backend`:

```powershell
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
.\venv\Scripts\python.exe app.py
```

The Flask server will start on `http://127.0.0.1:5000` and create the `users` and `tasks` tables automatically.

### 4. Install & Run the Frontend

Open a second PowerShell window in `task-manager/frontend`:

```powershell
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser. Vite proxies `/api` requests to Flask so session cookies work in development.

---

## Adding Your Own Wallpapers & Break GIFs

Wallpapers and break GIFs are **not** included in Git (`frontend/public/media/` is ignored in `.gitignore`). The app still works cleanly without them.

To add your own local media:
1. Put wallpapers (`.mp4`, `.gif`, `.jpg`, `.png`) in `frontend/public/media/bgd/`.
2. Put break GIFs in `frontend/public/media/pomo/`.
3. List them in `frontend/public/media/manifest.json` (or upload wallpapers directly inside the app using the **Wallpaper** button).
