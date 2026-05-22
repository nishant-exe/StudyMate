from flask import Blueprint, jsonify
from db import get_db_connection

dashboard_bp = Blueprint("dashboard", __name__)


@dashboard_bp.route("/<int:user_id>", methods=["GET"])
def get_dashboard(user_id):
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute(
        "SELECT COUNT(*) AS total_subjects FROM subjects WHERE user_id=%s",
        (user_id,)
    )
    total_subjects = cursor.fetchone()["total_subjects"]

    cursor.execute(
        """
        SELECT COUNT(*) AS total_topics
        FROM topics
        JOIN subjects ON topics.subject_id = subjects.id
        WHERE subjects.user_id=%s
        """,
        (user_id,)
    )
    total_topics = cursor.fetchone()["total_topics"]

    cursor.execute(
        """
        SELECT COUNT(*) AS completed_topics
        FROM topics
        JOIN subjects ON topics.subject_id = subjects.id
        WHERE subjects.user_id=%s AND topics.status='Completed'
        """,
        (user_id,)
    )
    completed_topics = cursor.fetchone()["completed_topics"]

    pending_topics = total_topics - completed_topics

    progress = 0
    if total_topics > 0:
        progress = round((completed_topics / total_topics) * 100, 2)

    cursor.execute(
        """
        SELECT 
            study_plan.id,
            DATE_FORMAT(study_plan.study_date, '%Y-%m-%d') AS study_date,
            study_plan.planned_hours,
            study_plan.status,
            topics.topic_name
        FROM study_plan
        JOIN topics ON study_plan.topic_id = topics.id
        WHERE study_plan.user_id=%s
        ORDER BY study_plan.study_date ASC
        LIMIT 5
        """,
        (user_id,)
    )
    upcoming_tasks = cursor.fetchall()

    cursor.close()
    db.close()

    return jsonify({
        "total_subjects": total_subjects,
        "total_topics": total_topics,
        "completed_topics": completed_topics,
        "pending_topics": pending_topics,
        "progress": progress,
        "upcoming_tasks": upcoming_tasks
    }), 200