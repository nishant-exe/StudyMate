import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import API from "../api";

function Topics() {
  const { subjectId } = useParams();

  const [topics, setTopics] = useState([]);

  const [form, setForm] = useState({
    topic_name: "",
    estimated_hours: 1,
    difficulty: "Medium",
    confidence_level: "Medium",
  });

  const fetchTopics = async () => {
    try {
      const res = await API.get(`/topics/subject/${subjectId}`);
      setTopics(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchTopics();
  }, [subjectId]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const addTopic = async (e) => {
    e.preventDefault();

    try {
      await API.post("/topics/add", {
        ...form,
        subject_id: subjectId,
      });

      setForm({
        topic_name: "",
        estimated_hours: 1,
        difficulty: "Medium",
        confidence_level: "Medium",
      });

      fetchTopics();
    } catch (error) {
      alert(error.response?.data?.error || "Failed to add topic");
    }
  };

  const updateStatus = async (topicId, status) => {
    try {
      await API.put(`/topics/status/${topicId}`, { status });
      fetchTopics();
    } catch (error) {
      alert("Failed to update status");
    }
  };

  const deleteTopic = async (topicId) => {
    const confirmDelete = window.confirm("Delete this topic?");
    if (!confirmDelete) return;

    try {
      await API.delete(`/topics/delete/${topicId}`);
      fetchTopics();
    } catch (error) {
      alert("Failed to delete topic");
    }
  };

  return (
    <div style={styles.page}>
      <Navbar />

      <div style={styles.layout}>
        <Sidebar />

        <main style={styles.main}>
          <h1 style={styles.heading}>Topics</h1>
          <p style={styles.subheading}>Add and manage topics for this subject.</p>

          <form style={styles.form} onSubmit={addTopic}>
            <input
              style={styles.input}
              type="text"
              name="topic_name"
              placeholder="Topic name"
              value={form.topic_name}
              onChange={handleChange}
            />

            <input
              style={styles.input}
              type="number"
              name="estimated_hours"
              min="1"
              placeholder="Estimated hours"
              value={form.estimated_hours}
              onChange={handleChange}
            />

            <select
              style={styles.input}
              name="difficulty"
              value={form.difficulty}
              onChange={handleChange}
            >
              <option>Easy</option>
              <option>Medium</option>
              <option>Hard</option>
            </select>

            <select
              style={styles.input}
              name="confidence_level"
              value={form.confidence_level}
              onChange={handleChange}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>

            <button style={styles.button}>Add Topic</button>
          </form>

          <div style={styles.table}>
            <div style={styles.tableHeader}>
              <span>Topic</span>
              <span>Hours</span>
              <span>Difficulty</span>
              <span>Confidence</span>
              <span>Status</span>
              <span>Action</span>
            </div>

            {topics.map((topic) => (
              <div key={topic.id} style={styles.row}>
                <span>{topic.topic_name}</span>
                <span>{topic.estimated_hours}</span>
                <span>{topic.difficulty}</span>
                <span>{topic.confidence_level}</span>

                <select
                  style={styles.select}
                  value={topic.status}
                  onChange={(e) => updateStatus(topic.id, e.target.value)}
                >
                  <option>Not Started</option>
                  <option>In Progress</option>
                  <option>Completed</option>
                </select>

                <button
                  style={styles.deleteBtn}
                  onClick={() => deleteTopic(topic.id)}
                >
                  Delete
                </button>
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
  form: {
    background: "#ffffff",
    padding: "20px",
    borderRadius: "16px",
    boxShadow: "0 8px 25px rgba(0,0,0,0.06)",
    display: "grid",
    gridTemplateColumns: "repeat(5, 1fr)",
    gap: "15px",
    marginBottom: "30px",
  },
  input: {
    padding: "12px",
    borderRadius: "10px",
    border: "1px solid #d1d5db",
  },
  button: {
    background: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  table: {
    background: "#ffffff",
    borderRadius: "16px",
    boxShadow: "0 8px 25px rgba(0,0,0,0.06)",
    overflow: "hidden",
  },
  tableHeader: {
    display: "grid",
    gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr",
    background: "#2563eb",
    color: "white",
    padding: "15px",
    fontWeight: "bold",
  },
  row: {
    display: "grid",
    gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr",
    padding: "15px",
    borderBottom: "1px solid #e5e7eb",
    alignItems: "center",
  },
  select: {
    padding: "8px",
    borderRadius: "8px",
    border: "1px solid #d1d5db",
  },
  deleteBtn: {
    background: "#ef4444",
    color: "white",
    border: "none",
    padding: "8px 12px",
    borderRadius: "8px",
    cursor: "pointer",
  },
};

export default Topics;