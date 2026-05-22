import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import API from "../api";

function QuizResults() {
  const user = JSON.parse(localStorage.getItem("user"));
  const [results, setResults] = useState([]);

  const fetchResults = async () => {
    try {
      const res = await API.get(`/quiz/results/${user.id}`);
      setResults(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchResults();
  }, []);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return `${mins}m ${secs}s`;
  };

  return (
    <div style={styles.page}>
      <Navbar />

      <div style={styles.layout}>
        <Sidebar />

        <main style={styles.main}>
          <h1 style={styles.heading}>Quiz Results</h1>
          <p style={styles.subheading}>
            View all your previous quiz attempts and scores.
          </p>

          <div style={styles.card}>
            {results.length === 0 && (
              <p style={styles.empty}>No quiz results found.</p>
            )}

            {results.map((result) => (
              <div key={result.id} style={styles.resultBox}>
                <div>
                  <h2 style={styles.score}>
                    Score: {result.score}/{result.total_questions}
                  </h2>

                  <p>
                    <strong>Topics:</strong> {result.selected_topics}
                  </p>

                  <p>
                    <strong>Time Taken:</strong>{" "}
                    {formatTime(result.time_taken || 0)}
                  </p>

                  <p>
                    <strong>Attempted At:</strong> {result.attempted_at}
                  </p>
                </div>

                <div style={styles.percentage}>
                  {Math.round((result.score / result.total_questions) * 100)}%
                </div>
              </div>
            ))}
          </div>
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
  resultBox: {
    border: "1px solid #e5e7eb",
    padding: "20px",
    borderRadius: "14px",
    marginBottom: "15px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background: "#f9fafb",
  },
  score: {
    color: "#2563eb",
    marginTop: 0,
  },
  percentage: {
    width: "80px",
    height: "80px",
    borderRadius: "50%",
    background: "#dbeafe",
    color: "#2563eb",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "22px",
    fontWeight: "bold",
  },
  empty: {
    color: "#6b7280",
  },
};

export default QuizResults;