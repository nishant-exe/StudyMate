from flask import Flask
from flask_cors import CORS

from routes.auth import auth_bp
from routes.subjects import subjects_bp
from routes.topics import topics_bp
from routes.planner import planner_bp
from routes.dashboard import dashboard_bp
from routes.quiz import quiz_bp

app = Flask(__name__)
CORS(app)

app.register_blueprint(auth_bp, url_prefix="/api/auth")
app.register_blueprint(subjects_bp, url_prefix="/api/subjects")
app.register_blueprint(topics_bp, url_prefix="/api/topics")
app.register_blueprint(planner_bp, url_prefix="/api/planner")
app.register_blueprint(dashboard_bp, url_prefix="/api/dashboard")
app.register_blueprint(quiz_bp, url_prefix="/api/quiz")


@app.route("/")
def home():
    return {"message": "StudyMate AI Backend Running"}


@app.route("/test-db")
def test_db():
    try:
        from db import get_db_connection
        db = get_db_connection()
        db.close()
        return {"message": "Database connected successfully"}
    except Exception as e:
        return {"error": str(e)}


if __name__ == "__main__":
    app.run(debug=True)