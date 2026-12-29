from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
from flask import Blueprint, jsonify, request, session
from werkzeug.security import check_password_hash, generate_password_hash
from models import Task, User, db

# Group all API routes under a Blueprint so app.py stays clean
api = Blueprint("api", __name__, url_prefix="/api")


def get_ist_today():
    """Return today's date in the Asia/Kolkata timezone."""
    try:
        return datetime.now(ZoneInfo("Asia/Kolkata")).date()
    except ZoneInfoNotFoundError:
        # Fallback if system tzdata is unavailable (IST is always UTC+05:30)
        ist = timezone(timedelta(hours=5, minutes=30))
        return datetime.now(ist).date()


def get_streak_status(user):
    """
    Calculate the user's current streak and whether they missed a day.
    Rules:
    - If last_active_date is today or yesterday, streak is active.
    - If last_active_date is older than yesterday, streak is broken (show 0)
      and missed_day is True.
    - If the user has never completed a task (last_active_date is None),
      streak is 0 and missed_day is False.
    """
    if user.last_active_date is None:
        return 0, False

    today = get_ist_today()
    yesterday = today - timedelta(days=1)

    if user.last_active_date in (today, yesterday):
        return user.streak_count, False

    # Streak is broken because at least one full day was missed
    return 0, True


def record_task_completion(user):
    """
    Update the user's streak when a task is marked done.
    Rules:
    - At most +1 per day (if already active today, do nothing).
    - If active yesterday, increment streak by 1.
    - Otherwise (first task ever, or after a missed day), reset streak to 1.
    """
    today = get_ist_today()
    yesterday = today - timedelta(days=1)

    if user.last_active_date == today:
        return

    if user.last_active_date == yesterday:
        user.streak_count += 1
    else:
        user.streak_count = 1

    user.last_active_date = today


def serialize_user(user):
    """Convert a User model into a safe dictionary (never include password_hash)."""
    display_streak, missed_day = get_streak_status(user)
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "goal": user.goal or "",
        "streak_count": display_streak,
        "missed_day": missed_day,
    }


def serialize_task(task):
    """Convert a Task model into a dictionary for JSON responses."""
    return {
        "id": task.id,
        "user_id": task.user_id,
        "title": task.title,
        "done": task.done,
    }


def get_logged_in_user():
    """Return the currently logged-in User from the session cookie, or None."""
    user_id = session.get("user_id")
    if not user_id:
        return None
    return db.session.get(User, user_id)


# --------------------
# Authentication Routes
# --------------------


@api.post("/signup")
def signup():
    """Create a new student account and log them in."""
    data = request.get_json(silent=True) or {}

    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    goal = (data.get("goal") or "").strip()

    if not name:
        return jsonify({"error": "Name is required."}), 400
    if not email or "@" not in email or "." not in email:
        return jsonify({"error": "Please enter a valid email address."}), 400
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters long."}), 400

    # Check if an account with this email already exists
    existing_user = User.query.filter_by(email=email).first()
    if existing_user:
        return jsonify({"error": "An account with this email already exists."}), 409

    user = User(
        name=name,
        email=email,
        password_hash=generate_password_hash(password),
        goal=goal,
    )
    db.session.add(user)
    db.session.commit()

    # Save user ID in the Flask session cookie
    session["user_id"] = user.id
    return jsonify({"user": serialize_user(user)}), 201


@api.post("/login")
def login():
    """Verify email and password, then set the session cookie."""
    data = request.get_json(silent=True) or {}

    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return jsonify({"error": "Email and password are required."}), 400

    user = User.query.filter_by(email=email).first()
    if not user or not check_password_hash(user.password_hash, password):
        return jsonify({"error": "Invalid email or password."}), 401

    session["user_id"] = user.id
    return jsonify({"user": serialize_user(user)}), 200


@api.post("/logout")
def logout():
    """Clear the session cookie to log the user out."""
    session.pop("user_id", None)
    return jsonify({"message": "Logged out successfully."}), 200


@api.get("/me")
def get_me():
    """Return the currently logged-in user's profile and streak status."""
    user = get_logged_in_user()
    if not user:
        return jsonify({"error": "Authentication required."}), 401
    return jsonify({"user": serialize_user(user)}), 200


@api.put("/me/goal")
def update_goal():
    """Update the logged-in user's 'Why I'm here' goal."""
    user = get_logged_in_user()
    if not user:
        return jsonify({"error": "Authentication required."}), 401

    data = request.get_json(silent=True) or {}
    if "goal" not in data or not isinstance(data.get("goal"), str):
        return jsonify({"error": "Goal text is required."}), 400

    user.goal = data["goal"].strip()
    db.session.commit()
    return jsonify({"user": serialize_user(user)}), 200


# -----------
# Task Routes
# -----------


@api.get("/tasks")
def get_tasks():
    """Return all tasks belonging to the logged-in user."""
    user = get_logged_in_user()
    if not user:
        return jsonify({"error": "Authentication required."}), 401

    tasks = Task.query.filter_by(user_id=user.id).order_by(Task.id.desc()).all()
    return jsonify({"tasks": [serialize_task(t) for t in tasks]}), 200


@api.post("/tasks")
def create_task():
    """Create a new task for the logged-in user."""
    user = get_logged_in_user()
    if not user:
        return jsonify({"error": "Authentication required."}), 401

    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip() if isinstance(data.get("title"), str) else ""

    if not title:
        return jsonify({"error": "Task title cannot be empty."}), 400

    task = Task(user_id=user.id, title=title, done=False)
    db.session.add(task)
    db.session.commit()

    return jsonify({"task": serialize_task(task)}), 201


@api.put("/tasks/<int:task_id>")
def update_task(task_id):
    """Update a task's title or done status (only if owned by the logged-in user)."""
    user = get_logged_in_user()
    if not user:
        return jsonify({"error": "Authentication required."}), 401

    # Filter by both task_id and user.id so users can never touch another user's tasks
    task = Task.query.filter_by(id=task_id, user_id=user.id).first()
    if not task:
        return jsonify({"error": "Task not found."}), 404

    data = request.get_json(silent=True) or {}

    if "title" in data:
        if not isinstance(data["title"], str) or not data["title"].strip():
            return jsonify({"error": "Task title cannot be empty."}), 400
        task.title = data["title"].strip()

    if "done" in data:
        if not isinstance(data["done"], bool):
            return jsonify({"error": "'done' must be true or false."}), 400

        was_done = task.done
        task.done = data["done"]

        # Only count toward the daily streak when transitioning from not-done to done
        if task.done and not was_done:
            record_task_completion(user)

    db.session.commit()
    return jsonify({"task": serialize_task(task), "user": serialize_user(user)}), 200


@api.delete("/tasks/<int:task_id>")
def delete_task(task_id):
    """Delete a task (only if owned by the logged-in user)."""
    user = get_logged_in_user()
    if not user:
        return jsonify({"error": "Authentication required."}), 401

    task = Task.query.filter_by(id=task_id, user_id=user.id).first()
    if not task:
        return jsonify({"error": "Task not found."}), 404

    db.session.delete(task)
    db.session.commit()
    return jsonify({"message": "Task deleted."}), 200
