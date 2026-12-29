from flask_sqlalchemy import SQLAlchemy

# Create the SQLAlchemy database object.
# We connect it to our Flask app inside app.py.
db = SQLAlchemy()


class User(db.Model):
    """Represents a registered student user in the 'users' table."""

    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)

    # Motivation & streak fields
    goal = db.Column(db.Text, nullable=False, default="")
    streak_count = db.Column(db.Integer, nullable=False, default=0)
    last_active_date = db.Column(db.Date, nullable=True)

    # One user can have many tasks.
    # cascade="all, delete-orphan" deletes a user's tasks if the user is deleted.
    tasks = db.relationship("Task", backref="owner", lazy=True, cascade="all, delete-orphan")


class Task(db.Model):
    """Represents a student's task in the 'tasks' table."""

    __tablename__ = "tasks"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    done = db.Column(db.Boolean, default=False, nullable=False)
