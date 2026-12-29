import os
from dotenv import load_dotenv
from flask import Flask
from flask_cors import CORS
from models import db
from routes import api

# Load variables from backend/.env into environment variables
load_dotenv()


def create_app():
    """Create and configure the Flask application."""
    app = Flask(__name__)

    # Read database URL and secret key from .env
    app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv("DATABASE_URL")
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    app.config["SECRET_KEY"] = os.getenv("SECRET_KEY", "fallback-dev-key")

    # Session cookie settings for local development
    app.config["SESSION_COOKIE_HTTPONLY"] = True
    app.config["SESSION_COOKIE_SAMESITE"] = "Lax"

    # Allow frontend requests with session cookies
    CORS(app, supports_credentials=True)

    # Connect SQLAlchemy to this Flask app
    db.init_app(app)

    # Register API routes (/api/signup, /api/login, /api/tasks, etc.)
    app.register_blueprint(api)

    # Create database tables if they do not exist yet
    with app.app_context():
        db.create_all()

    return app


if __name__ == "__main__":
    app = create_app()
    app.run(debug=True, port=5000)
