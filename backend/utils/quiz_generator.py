import random
import re
import requests
from bs4 import BeautifulSoup


GFG_SEARCH_URL = "https://www.geeksforgeeks.org/"


HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/120.0.0.0 Safari/537.36"
    )
}


def clean_text(text):
    text = re.sub(r"\([^)]*\)", "", text)
    text = re.sub(r"\[[^\]]*\]", "", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def is_btech_relevant(text):
    keywords = [
        "database", "dbms", "sql", "normalization", "transaction",
        "operating system", "process", "thread", "deadlock", "scheduling",
        "data structure", "algorithm", "stack", "queue", "tree", "graph",
        "computer network", "tcp", "ip", "protocol", "software engineering",
        "dfd", "srs", "er diagram", "compiler", "memory", "paging",
        "machine learning", "artificial intelligence", "oops", "python",
        "java", "c programming","Introduction: Operating system and
functions
Classification of Operating systems-
Batch, Interactive, Time-sharing
Classification of Operating systems-
Time-sharing, Real-Time System
Classification of Operating systems-
Parallel Systems, Distributed Systems
Classification of Operating systems-
Multithreaded Systems
Operating System Structure- Layered
structure
System Components
Operating System services
Reentrant Kernels
Monolithic and Microkernel Systems"
    ]

    text = text.lower()

    return any(keyword in text for keyword in keywords)


def search_gfg_articles(topic):
    try:
        search_query = f"{topic} computer science btech"

        params = {
            "s": search_query
        }

        response = requests.get(
            GFG_SEARCH_URL,
            params=params,
            headers=HEADERS,
            timeout=10
        )

        if response.status_code != 200:
            return []

        soup = BeautifulSoup(response.text, "html.parser")

        links = []

        for tag in soup.find_all("a", href=True):
            href = tag["href"]

            if "geeksforgeeks.org" in href and href not in links:
                if any(skip in href.lower() for skip in [
                    "courses",
                    "videos",
                    "practice",
                    "jobs",
                    "premium",
                    "login",
                    "tag",
                    "category"
                ]):
                    continue

                links.append(href)

            if len(links) >= 5:
                break

        return links

    except Exception:
        return []


def fetch_gfg_article_text(url):
    try:
        response = requests.get(url, headers=HEADERS, timeout=10)

        if response.status_code != 200:
            return ""

        soup = BeautifulSoup(response.text, "html.parser")

        unwanted_tags = soup([
            "script",
            "style",
            "nav",
            "footer",
            "header",
            "aside",
            "form",
            "button"
        ])

        for tag in unwanted_tags:
            tag.decompose()

        content_parts = []

        for tag in soup.find_all(["p", "li", "h2", "h3"]):
            text = clean_text(tag.get_text(" "))

            if len(text.split()) >= 6:
                content_parts.append(text)

        article_text = " ".join(content_parts)
        article_text = clean_text(article_text)

        return article_text

    except Exception:
        return ""


def get_gfg_content_for_topic(topic):
    article_links = search_gfg_articles(topic)

    collected_text = ""

    for link in article_links:
        text = fetch_gfg_article_text(link)

        if text and is_btech_relevant(text):
            collected_text += " " + text

        if len(collected_text.split()) >= 500:
            break

    return clean_text(collected_text)


def extract_keywords(text):
    words = re.findall(r"\b[A-Za-z][A-Za-z0-9\-]{4,}\b", text)

    stopwords = {
        "which", "there", "their", "about", "would", "could", "should",
        "these", "those", "where", "being", "after", "before", "while",
        "because", "between", "through", "during", "include", "includes",
        "using", "known", "called", "often", "based", "example",
        "first", "second", "other", "more", "such", "means", "refers",
        "study", "system", "process", "method", "article", "read",
        "following", "given", "learn", "tutorial", "program",
        "programming", "computer", "science", "geeksforgeeks"
    }

    keywords = []

    for word in words:
        word = word.strip(".,;:!?")

        if word.lower() not in stopwords and word not in keywords:
            keywords.append(word)

    return keywords


def create_question_from_sentence(sentence, keyword_pool):
    sentence = clean_text(sentence)

    if len(sentence.split()) < 8:
        return None

    keywords = extract_keywords(sentence)

    if not keywords:
        return None

    answer = random.choice(keywords)

    if len(answer) < 5:
        return None

    question_text = sentence.replace(answer, "_____", 1)

    wrong_options = [
        word for word in keyword_pool
        if word.lower() != answer.lower()
    ]

    fallback_options = [
        "Deadlock",
        "Normalization",
        "Scheduling",
        "Indexing",
        "Encapsulation",
        "Polymorphism",
        "Transaction",
        "Compiler",
        "Protocol",
        "Semaphore",
        "Paging",
        "Inheritance"
    ]

    wrong_options = wrong_options + fallback_options
    wrong_options = list(dict.fromkeys(wrong_options))

    if len(wrong_options) < 3:
        return None

    options = random.sample(wrong_options, 3)
    options.append(answer)

    random.shuffle(options)

    correct_index = options.index(answer)

    return {
        "question_text": f"Fill in the blank: {question_text}",
        "options": options,
        "correct_option": correct_index
    }


def create_concept_question(topic_names):
    topic = random.choice(topic_names) if topic_names else "Computer Science"

    options = [
        topic,
        "Database Indexing",
        "CPU Scheduling",
        "Memory Paging"
    ]

    options = list(dict.fromkeys(options))

    while len(options) < 4:
        options.append(f"Option {len(options) + 1}")

    random.shuffle(options)

    return {
        "question_text": "Which of the following is one of the selected B.Tech study topics?",
        "options": options,
        "correct_option": options.index(topic)
    }


def generate_fallback_questions(topic_names, total_questions):
    questions = []

    btech_question_bank = [
        {
            "question_text": "In DBMS, which concept is used to reduce data redundancy?",
            "options": ["Normalization", "Deadlock", "Scheduling", "Paging"],
            "correct_option": 0
        },
        {
            "question_text": "Which algorithm is commonly used for shortest path in graphs?",
            "options": ["Dijkstra Algorithm", "Banker's Algorithm", "Round Robin", "FIFO"],
            "correct_option": 0
        },
        {
            "question_text": "In Operating System, deadlock occurs when processes wait for resources indefinitely.",
            "options": ["True", "False", "Only in DBMS", "Only in Networks"],
            "correct_option": 0
        },
        {
            "question_text": "Which data structure follows LIFO order?",
            "options": ["Stack", "Queue", "Graph", "Tree"],
            "correct_option": 0
        },
        {
            "question_text": "Which protocol is mainly used for reliable data transmission?",
            "options": ["TCP", "UDP", "HTTP", "ARP"],
            "correct_option": 0
        },
        {
            "question_text": "In Software Engineering, SRS stands for:",
            "options": [
                "Software Requirement Specification",
                "System Running Service",
                "Software Routing System",
                "Simple Requirement Source"
            ],
            "correct_option": 0
        },
        {
            "question_text": "Which scheduling algorithm uses fixed time quantum?",
            "options": ["Round Robin", "FCFS", "SJF", "Priority Scheduling"],
            "correct_option": 0
        },
        {
            "question_text": "Which SQL command is used to retrieve data from a table?",
            "options": ["SELECT", "DELETE", "UPDATE", "DROP"],
            "correct_option": 0
        },
        {
            "question_text": "Which OOP concept allows the same function name to behave differently?",
            "options": ["Polymorphism", "Encapsulation", "Abstraction", "Inheritance"],
            "correct_option": 0
        },
        {
            "question_text": "Which diagram is used to represent data flow in a system?",
            "options": ["DFD", "ER Diagram", "Class Diagram", "Flowchart"],
            "correct_option": 0
        }
    ]

    random.shuffle(btech_question_bank)

    for question in btech_question_bank:
        if len(questions) < total_questions:
            questions.append(question)

    while len(questions) < total_questions:
        questions.append(create_concept_question(topic_names))

    return questions[:total_questions]


def generate_quiz_questions(topic_names, total_questions=10):
    all_text = ""

    for topic in topic_names:
        topic_content = get_gfg_content_for_topic(topic)
        all_text += " " + topic_content

    all_text = clean_text(all_text)

    if not all_text or len(all_text.split()) < 80:
        return generate_fallback_questions(topic_names, total_questions)

    sentences = re.split(r"(?<=[.!?]) +", all_text)

    sentences = [
        sentence for sentence in sentences
        if len(sentence.split()) >= 8 and len(sentence.split()) <= 35
    ]

    keyword_pool = extract_keywords(all_text)

    questions = []

    random.shuffle(sentences)

    for sentence in sentences:
        if len(questions) >= total_questions:
            break

        question = create_question_from_sentence(sentence, keyword_pool)

        if question:
            questions.append(question)

    while len(questions) < total_questions:
        questions.append(create_concept_question(topic_names))

    return questions[:total_questions]