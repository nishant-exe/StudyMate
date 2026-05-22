from flask import Blueprint, request, jsonify
from db import get_db_connection
from utils.planner_logic import calculate_topic_score
from datetime import datetime, timedelta

planner_bp = Blueprint("planner", __name__)


@planner_bp.route("/generate", methods=["POST"])
def generate_plan():
    data = request.json

    user_id = data.get("user_id")
    start_date = data.get("start_date")
    end_date = data.get("end_date")
    daily_hours = data.get("daily_hours")

    if not user_id or not start_date or not end_date or not daily_hours:
        return jsonify({"error": "user_id, start_date, end_date and daily_hours are required"}), 400

    start_date = datetime.strptime(start_date, "%Y-%m-%d").date()
    end_date = datetime.strptime(end_date, "%Y-%m-%d").date()
    daily_hours = int(daily_hours)

    if daily_hours <= 0:
        return jsonify({"error": "Daily hours must be greater than 0"}), 400

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute(
        """
        SELECT 
            topics.id AS topic_id,
            topics.topic_name,
            topics.estimated_hours,
            topics.difficulty AS topic_difficulty,
            topics.confidence_level,
            subjects.priority,
            subjects.exam_date
        FROM topics
        JOIN subjects ON topics.subject_id = subjects.id
        WHERE subjects.user_id = %s
        AND topics.status != 'Completed'
        """,
        (user_id,)
    )

    topics = cursor.fetchall()

    if not topics:
        cursor.close()
        db.close()
        return jsonify({"message": "No pending topics found", "plan": []}), 200

    for topic in topics:
        topic["score"] = calculate_topic_score(topic)

    topics.sort(key=lambda x: x["score"], reverse=True)

    cursor.execute("DELETE FROM study_plan WHERE user_id=%s", (user_id,))

    current_date = start_date
    topic_index = 0

    while current_date <= end_date and topic_index < len(topics):
        remaining_hours = daily_hours

        while remaining_hours > 0 and topic_index < len(topics):
            topic = topics[topic_index]
            planned_hours = min(remaining_hours, int(topic["estimated_hours"]))

            cursor.execute(
                """
                INSERT INTO study_plan
                (user_id, topic_id, study_date, planned_hours, task_type, status)
                VALUES (%s, %s, %s, %s, %s, %s)
                """,
                (
                    user_id,
                    topic["topic_id"],
                    current_date,
                    planned_hours,
                    "Study",
                    "Pending"
                )
            )

            remaining_hours -= planned_hours
            topic_index += 1

        current_date += timedelta(days=1)

    db.commit()

    cursor.execute(
        """
        SELECT 
            study_plan.id,
            DATE_FORMAT(study_plan.study_date, '%Y-%m-%d') AS study_date,
            study_plan.planned_hours,
            study_plan.task_type,
            study_plan.status,
            topics.topic_name
        FROM study_plan
        JOIN topics ON study_plan.topic_id = topics.id
        WHERE study_plan.user_id=%s
        ORDER BY study_plan.study_date ASC
        """,
        (user_id,)
    )

    plan = cursor.fetchall()

    cursor.close()
    db.close()

    return jsonify({"message": "Study plan generated successfully", "plan": plan}), 201


@planner_bp.route("/user/<int:user_id>", methods=["GET"])
def get_plan(user_id):
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute(
        """
        SELECT 
            study_plan.id,
            DATE_FORMAT(study_plan.study_date, '%Y-%m-%d') AS study_date,
            study_plan.planned_hours,
            study_plan.task_type,
            study_plan.status,
            topics.topic_name
        FROM study_plan
        JOIN topics ON study_plan.topic_id = topics.id
        WHERE study_plan.user_id=%s
        ORDER BY study_plan.study_date ASC
        """,
        (user_id,)
    )

    plan = cursor.fetchall()

    cursor.close()
    db.close()

    return jsonify(plan), 200


@planner_bp.route("/status/<int:plan_id>", methods=["PUT"])
def update_plan_status(plan_id):
    data = request.json
    status = data.get("status")

    if status not in ["Pending", "Completed", "Skipped"]:
        return jsonify({"error": "Invalid status"}), 400

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute(
        "UPDATE study_plan SET status=%s WHERE id=%s",
        (status, plan_id)
    )

    db.commit()
    cursor.close()
    db.close()

    return jsonify({"message": "Task status updated successfully"}), 200