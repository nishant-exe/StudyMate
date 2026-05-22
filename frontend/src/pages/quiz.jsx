import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import API from "../api";

function Quiz() {
  const user = JSON.parse(localStorage.getItem("user"));

  const [topics, setTopics] = useState([]);
  const [selectedTopics, setSelectedTopics] = useState([]);

  const [attemptId, setAttemptId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});

  const [timeLeft, setTimeLeft] = useState(600);
  const [quizStarted, setQuizStarted] = useState(false);
  const [message, setMessage] = useState("");

  const fetchTopics = async () => {
    try {
      const res = await API.get(`/quiz/topics/${user.id}`);
      setTopics(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchTopics();
  }, []);

  useEffect(() => {
    if (!quizStarted) return;

    if (timeLeft <= 0) {
      submitQuiz();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [quizStarted, timeLeft]);

  const toggleTopic = (topicId) => {
    if (selectedTopics.includes(topicId)) {
      setSelectedTopics(selectedTopics.filter((id) => id !== topicId));
    } else {
      setSelectedTopics([...selectedTopics, topicId]);
    }
  };

  const generateQuiz = async () => {
    if (selectedTopics.length === 0) {
      alert("Please select at least one topic");
      return;
    }

    setMessage("Generating quiz from internet content. Please wait...");

    try {
      const res = await API.post("/quiz/generate", {
        user_id: user.id,
        topic_ids: selectedTopics,
      });

      setAttemptId(res.data.attempt_id);
      setQuestions(res.data.questions);
      setTimeLeft(600);
      setQuizStarted(true);
      setMessage("");
    } catch (error) {
      setMessage(error.response?.data?.error || "Failed to generate quiz");
    }
  };

  const selectAnswer = (questionId, optionIndex) => {
    setAnswers({
      ...answers,
      [questionId]: optionIndex,
    });
  };

  const submitQuiz = async () => {
    if (!attemptId) return;

    const formattedAnswers = questions.map((question) => ({
      question_id: question.id,
      selected_option:
        answers[question.id] !== undefined ? answers[question.id] : -1,
    }));

    const timeTaken = 600 - timeLeft;

    try {
      const res = await API.post("/quiz/submit", {
        attempt_id: attemptId,
        answers: formattedAnswers,
        time_taken: timeTaken,
      });

      setQuizStarted(false);

      alert(
        `Quiz submitted! Score: ${res.data.result.score}/${res.data.result.total_questions}`
      );

      window.location.href = "/quiz-results";
    } catch (error) {
      alert("Failed to submit quiz");
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  return (
    <div style={styles.page}>
      <Navbar />

      <div style={styles.layout}>
        <Sidebar />

        <main style={styles.main}>
          <h1 style={styles.heading}>Quiz Section</h1>
          <p style={styles.subheading}>
            Select topics and generate a 10-question quiz with a 10-minute timer.
          </p>

          {!quizStarted && questions.length === 0 && (
            <div style={styles.card}>
              <h2>Select Topics</h2>

              {topics.length === 0 && (
                <p style={styles.empty}>
                  No topics found. Add subjects and topics first.
                </p>
              )}

              <div style={styles.topicGrid}>
                {topics.map((topic) => (
                  <label key={topic.id} style={styles.topicBox}>
                    <input
                      type="checkbox"
                      checked={selectedTopics.includes(topic.id)}
                      onChange={() => toggleTopic(topic.id)}
                    />

                    <span>
                      <strong>{topic.topic_name}</strong>
                      <br />
                      <small>{topic.subject_name}</small>
                    </span>
                  </label>
                ))}
              </div>

              {message && <p style={styles.message}>{message}</p>}

              <button style={styles.button} onClick={generateQuiz}>
                Generate Quiz
              </button>
            </div>
          )}

          {quizStarted && (
            <div style={styles.card}>
              <div style={styles.quizHeader}>
                <h2>Quiz Started</h2>
                <h2 style={styles.timer}>Time Left: {formatTime(timeLeft)}</h2>
              </div>

              {questions.map((question, index) => (
                <div key={question.id} style={styles.questionBox}>
                  <h3>
                    Q{index + 1}. {question.question_text}
                  </h3>

                  {question.options.map((option, optionIndex) => (
                    <label key={optionIndex} style={styles.option}>
                      <input
                        type="radio"
                        name={`question-${question.id}`}
                        checked={answers[question.id] === optionIndex}
                        onChange={() =>
                          selectAnswer(question.id, optionIndex)
                        }
                      />

                      <span>{option}</span>
                    </label>
                  ))}
                </div>
              ))}

              <button style={styles.submitBtn} onClick={submitQuiz}>
                Submit Quiz
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

const styles = {
  page: {
    fontFamily: "Arial",
    background: "#f8fafc",
    minHeight: "100vh",
  },
  layout: {
    display: "flex",
  },
  main: {
    flex: 1,
    padding: "30px",
  },
  heading: {
    margin: 0,
  },
  subheading: {
    color: "#6b7280",
  },
  card: {
    background: "#ffffff",
    padding: "25px",
    borderRadius: "16px",
    boxShadow: "0 8px 25px rgba(0,0,0,0.06)",
  },
  topicGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "15px",
    marginTop: "20px",
    marginBottom: "20px",
  },
  topicBox: {
    border: "1px solid #d1d5db",
    borderRadius: "12px",
    padding: "15px",
    display: "flex",
    gap: "10px",
    cursor: "pointer",
    background: "#f9fafb",
  },
  button: {
    background: "#2563eb",
    color: "white",
    border: "none",
    padding: "12px 20px",
    borderRadius: "10px",
    fontWeight: "bold",
    cursor: "pointer",
  },
  submitBtn: {
    background: "#16a34a",
    color: "white",
    border: "none",
    padding: "12px 20px",
    borderRadius: "10px",
    fontWeight: "bold",
    cursor: "pointer",
    marginTop: "20px",
  },
  message: {
    background: "#dbeafe",
    color: "#1d4ed8",
    padding: "12px",
    borderRadius: "10px",
  },
  quizHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  timer: {
    color: "#dc2626",
  },
  questionBox: {
    borderBottom: "1px solid #e5e7eb",
    padding: "20px 0",
  },
  option: {
    display: "flex",
    gap: "10px",
    alignItems: "center",
    marginBottom: "10px",
    padding: "10px",
    background: "#f9fafb",
    borderRadius: "8px",
    cursor: "pointer",
  },
  empty: {
    color: "#6b7280",
  },
};

export default Quiz;