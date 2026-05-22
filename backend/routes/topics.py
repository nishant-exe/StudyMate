from flask import Blueprint, request, jsonify
from db import get_db_connection

topics_bp = Blueprint("topics", __name__)


@topics_bp.route("/add", methods=["POST"])
def add_topic():
    data = request.json

    subject_id = data.get("subject_id")
    topic_name = data.get("topic_name")
    estimated_hours = data.get("estimated_hours", 1)
    difficulty = data.get("difficulty", "Medium")
    confidence_level = data.get("confidence_level", "Medium")

    if not subject_id or not topic_name:
        return jsonify({"error": "subject_id and topic_name are required"}), 400

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute(
        """
        INSERT INTO topics 
        (subject_id, topic_name, estimated_hours, difficulty, confidence_level)
        VALUES (%s, %s, %s, %s, %s)
        """,
        (subject_id, topic_name, estimated_hours, difficulty, confidence_level)
    )

    db.commit()
    cursor.close()
    db.close()

    return jsonify({"message": "Topic added successfully"}), 201


@topics_bp.route("/subject/<int:subject_id>", methods=["GET"])
def get_topics(subject_id):
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute(
        """
        SELECT * FROM topics 
        WHERE subject_id=%s 
        ORDER BY created_at DESC
        """,
        (subject_id,)
    )

    topics = cursor.fetchall()

    cursor.close()
    db.close()

    return jsonify(topics), 200


@topics_bp.route("/status/<int:topic_id>", methods=["PUT"])
def update_topic_status(topic_id):
    data = request.json
    status = data.get("status")

    if status not in ["Not Started", "In Progress", "Completed"]:
        return jsonify({"error": "Invalid status"}), 400

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute(
        "UPDATE topics SET status=%s WHERE id=%s",
        (status, topic_id)
    )

    db.commit()
    cursor.close()
    db.close()

    return jsonify({"message": "Topic status updated successfully"}), 200


@topics_bp.route("/delete/<int:topic_id>", methods=["DELETE"])
def delete_topic(topic_id):
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute("DELETE FROM topics WHERE id=%s", (topic_id,))
    db.commit()

    cursor.close()
    db.close()

    return jsonify({"message": "Topic deleted successfully"}), 200