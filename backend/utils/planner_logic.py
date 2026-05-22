from datetime import datetime, date


def difficulty_score(value):
    scores = {
        "Easy": 1,
        "Medium": 2,
        "Hard": 3
    }
    return scores.get(value, 2)


def confidence_score(value):
    scores = {
        "High": 1,
        "Medium": 2,
        "Low": 3
    }
    return scores.get(value, 2)


def priority_score(value):
    scores = {
        "Low": 1,
        "Medium": 2,
        "High": 3
    }
    return scores.get(value, 2)


def exam_urgency_score(exam_date):
    today = date.today()

    if isinstance(exam_date, str):
        exam_date = datetime.strptime(exam_date, "%Y-%m-%d").date()

    days_left = (exam_date - today).days

    if days_left <= 3:
        return 5
    elif days_left <= 7:
        return 4
    elif days_left <= 15:
        return 3
    elif days_left <= 30:
        return 2
    else:
        return 1


def calculate_topic_score(topic):
    score = 0

    score += difficulty_score(topic["topic_difficulty"])
    score += confidence_score(topic["confidence_level"])
    score += priority_score(topic["priority"])
    score += exam_urgency_score(topic["exam_date"])

    return score