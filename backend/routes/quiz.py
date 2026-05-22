from flask import Blueprint, request, jsonify
from db import get_db_connection
from utils.quiz_generator import generate_quiz_questions

quiz_bp = Blueprint("quiz", __name__)


@quiz_bp.route("/topics/<int:user_id>", methods=["GET"])
def get_user_topics(user_id):
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute(
        """
        SELECT 
            topics.id,
            topics.topic_name,
            subjects.subject_name
        FROM topics
        JOIN subjects ON topics.subject_id = subjects.id
        WHERE subjects.user_id = %s
        ORDER BY subjects.subject_name, topics.topic_name
        """,
        (user_id,)
    )

    topics = cursor.fetchall()

    cursor.close()
    db.close()

    return jsonify(topics), 200


@quiz_bp.route("/generate", methods=["POST"])
def generate_quiz():
    data = request.json

    user_id = data.get("user_id")
    topic_ids = data.get("topic_ids")

    if not user_id or not topic_ids:
        return jsonify({"error": "user_id and topic_ids are required"}), 400

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    placeholders = ",".join(["%s"] * len(topic_ids))

    cursor.execute(
        f"""
        SELECT topic_name 
        FROM topics 
        WHERE id IN ({placeholders})
        """,
        tuple(topic_ids)
    )

    topic_rows = cursor.fetchall()
    topic_names = [row["topic_name"] for row in topic_rows]

    if not topic_names:
        cursor.close()
        db.close()
        return jsonify({"error": "No valid topics found"}), 404

    selected_topics_text = ", ".join(topic_names)

    cursor.execute(
        """
        INSERT INTO quiz_attempts 
        (user_id, selected_topics, total_questions)
        VALUES (%s, %s, %s)
        """,
        (user_id, selected_topics_text, 10)
    )

    attempt_id = cursor.lastrowid

    questions = generate_quiz_questions(topic_names, 10)

    saved_questions = []

    for question in questions:
        options = question["options"]

        cursor.execute(
            """
            INSERT INTO quiz_questions
            (
                attempt_id,
                question_text,
                option_a,
                option_b,
                option_c,
                option_d,
                correct_option
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            """,
            (
                attempt_id,
                question["question_text"],
                options[0],
                options[1],
                options[2],
                options[3],
                question["correct_option"]
            )
        )

        question_id = cursor.lastrowid

        saved_questions.append({
            "id": question_id,
            "question_text": question["question_text"],
            "options": options
        })

    db.commit()

    cursor.close()
    db.close()

    return jsonify({
        "message": "Quiz generated successfully",
        "attempt_id": attempt_id,
        "time_limit": 600,
        "questions": saved_questions
    }), 201


@quiz_bp.route("/submit", methods=["POST"])
def submit_quiz():
    data = request.json

    attempt_id = data.get("attempt_id")
    answers = data.get("answers")
    time_taken = data.get("time_taken", 0)

    if not attempt_id or answers is None:
        return jsonify({"error": "attempt_id and answers are required"}), 400

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    score = 0

    for answer in answers:
        question_id = answer.get("question_id")
        selected_option = answer.get("selected_option")

        cursor.execute(
            """
            SELECT correct_option 
            FROM quiz_questions 
            WHERE id = %s AND attempt_id = %s
            """,
            (question_id, attempt_id)
        )

        question = cursor.fetchone()

        if question:
            is_correct = int(selected_option) == int(question["correct_option"])

            if is_correct:
                score += 1

            cursor.execute(
                """
                UPDATE quiz_questions
                SET selected_option=%s, is_correct=%s
                WHERE id=%s
                """,
                (selected_option, is_correct, question_id)
            )

    cursor.execute(
        """
        UPDATE quiz_attempts
        SET score=%s, time_taken=%s
        WHERE id=%s
        """,
        (score, time_taken, attempt_id)
    )

    db.commit()

    cursor.execute(
        """
        SELECT 
            id,
            selected_topics,
            score,
            total_questions,
            time_taken,
            attempted_at
        FROM quiz_attempts
        WHERE id=%s
        """,
        (attempt_id,)
    )

    result = cursor.fetchone()

    cursor.close()
    db.close()

    return jsonify({
        "message": "Quiz submitted successfully",
        "result": result
    }), 200


@quiz_bp.route("/results/<int:user_id>", methods=["GET"])
def get_quiz_results(user_id):
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute(
        """
        SELECT 
            id,
            selected_topics,
            score,
            total_questions,
            time_taken,
            attempted_at
        FROM quiz_attempts
        WHERE user_id=%s
        ORDER BY attempted_at DESC
        """,
        (user_id,)
    )

    results = cursor.fetchall()

    cursor.close()
    db.close()

    return jsonify(results), 200


@quiz_bp.route("/result-detail/<int:attempt_id>", methods=["GET"])
def get_result_detail(attempt_id):
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute(
        """
        SELECT 
            id,
            selected_topics,
            score,
            total_questions,
            time_taken,
            attempted_at
        FROM quiz_attempts
        WHERE id=%s
        """,
        (attempt_id,)
    )

    attempt = cursor.fetchone()

    cursor.execute(
        """
        SELECT 
            id,
            question_text,
            option_a,
            option_b,
            option_c,
            option_d,
            correct_option,
            selected_option,
            is_correct
        FROM quiz_questions
        WHERE attempt_id=%s
        """,
        (attempt_id,)
    )

    questions = cursor.fetchall()

    cursor.close()
    db.close()

    return jsonify({
        "attempt": attempt,
        "questions": questions
    }), 200