from flask import Blueprint, request, jsonify
from db import get_db_connection

subjects_bp = Blueprint("subjects", __name__)


@subjects_bp.route("/add", methods=["POST"])
def add_subject():
    data = request.json

    user_id = data.get("user_id")
    subject_name = data.get("subject_name")
    exam_date = data.get("exam_date")
    difficulty = data.get("difficulty", "Medium")
    priority = data.get("priority", "Medium")

    if not user_id or not subject_name or not exam_date:
        return jsonify({"error": "user_id, subject_name and exam_date are required"}), 400

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute(
        """
        INSERT INTO subjects (user_id, subject_name, exam_date, difficulty, priority)
        VALUES (%s, %s, %s, %s, %s)
        """,
        (user_id, subject_name, exam_date, difficulty, priority)
    )

    db.commit()
    cursor.close()
    db.close()

    return jsonify({"message": "Subject added successfully"}), 201


@subjects_bp.route("/user/<int:user_id>", methods=["GET"])
def get_subjects(user_id):
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute(
        """
        SELECT 
            id,
            user_id,
            subject_name,
            DATE_FORMAT(exam_date, '%Y-%m-%d') AS exam_date,
            difficulty,
            priority,
            created_at
        FROM subjects 
        WHERE user_id=%s 
        ORDER BY exam_date ASC
        """,
        (user_id,)
    )

    subjects = cursor.fetchall()

    cursor.close()
    db.close()

    return jsonify(subjects), 200


@subjects_bp.route("/update/<int:subject_id>", methods=["PUT"])
def update_subject(subject_id):
    data = request.json

    subject_name = data.get("subject_name")
    exam_date = data.get("exam_date")
    difficulty = data.get("difficulty")
    priority = data.get("priority")

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute(
        """
        UPDATE subjects 
        SET subject_name=%s, exam_date=%s, difficulty=%s, priority=%s
        WHERE id=%s
        """,
        (subject_name, exam_date, difficulty, priority, subject_id)
    )

    db.commit()
    cursor.close()
    db.close()

    return jsonify({"message": "Subject updated successfully"}), 200


@subjects_bp.route("/delete/<int:subject_id>", methods=["DELETE"])
def delete_subject(subject_id):
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute("DELETE FROM subjects WHERE id=%s", (subject_id,))
    db.commit()

    cursor.close()
    db.close()

    return jsonify({"message": "Subject deleted successfully"}), 200