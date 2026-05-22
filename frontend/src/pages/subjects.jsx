import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import API from "../api";

function Subjects() {
  const user = JSON.parse(localStorage.getItem("user"));
  const navigate = useNavigate();

  const [subjects, setSubjects] = useState([]);

  const [form, setForm] = useState({
    subject_name: "",
    exam_date: "",
    difficulty: "Medium",
    priority: "Medium",
  });

  const fetchSubjects = async () => {
    try {
      const res = await API.get(`/subjects/user/${user.id}`);
      setSubjects(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const addSubject = async (e) => {
    e.preventDefault();

    try {
      await API.post("/subjects/add", {
        ...form,
        user_id: user.id,
      });

      setForm({
        subject_name: "",
        exam_date: "",
        difficulty: "Medium",
        priority: "Medium",
      });

      fetchSubjects();
    } catch (error) {
      alert(error.response?.data?.error || "Failed to add subject");
    }
  };

  const deleteSubject = async (id) => {
    const confirmDelete = window.confirm("Delete this subject?");
    if (!confirmDelete) return;

    try {
      await API.delete(`/subjects/delete/${id}`);
      fetchSubjects();
    } catch (error) {
      alert("Failed to delete subject");
    }
  };

  return (
    <div style={styles.page}>
      <Navbar />

      <div style={styles.layout}>
        <Sidebar />

        <main style={styles.main}>
          <h1 style={styles.heading}>Subjects</h1>
          <p style={styles.subheading}>Add your subjects and exam details.</p>

          <form style={styles.form} onSubmit={addSubject}>
            <input
              style={styles.input}
              type="text"
              name="subject_name"
              placeholder="Subject name"
              value={form.subject_name}
              onChange={handleChange}
            />

            <input
              style={styles.input}
              type="date"
              name="exam_date"
              value={form.exam_date}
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
              name="priority"
              value={form.priority}
              onChange={handleChange}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>

            <button style={styles.button}>Add Subject</button>
          </form>

          <div style={styles.subjectGrid}>
            {subjects.map((subject) => (
              <div key={subject.id} style={styles.card}>
                <h2 style={styles.cardTitle}>{subject.subject_name}</h2>

                <p>Exam Date: {subject.exam_date}</p>
                <p>Difficulty: {subject.difficulty}</p>
                <p>Priority: {subject.priority}</p>

                <div style={styles.actions}>
                  <button
                    style={styles.viewBtn}
                    onClick={() => navigate(`/topics/${subject.id}`)}
                  >
                    View Topics
                  </button>

                  <button
                    style={styles.deleteBtn}
                    onClick={() => deleteSubject(subject.id)}
                  >
                    Delete
                  </button>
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
  subjectGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "20px",
  },
  card: {
    background: "#ffffff",
    padding: "22px",
    borderRadius: "16px",
    boxShadow: "0 8px 25px rgba(0,0,0,0.06)",
  },
  cardTitle: {
    color: "#2563eb",
    marginTop: 0,
  },
  actions: {
    display: "flex",
    gap: "10px",
    marginTop: "15px",
  },
  viewBtn: {
    background: "#2563eb",
    color: "white",
    border: "none",
    padding: "10px 14px",
    borderRadius: "8px",
    cursor: "pointer",
  },
  deleteBtn: {
    background: "#ef4444",
    color: "white",
    border: "none",
    padding: "10px 14px",
    borderRadius: "8px",
    cursor: "pointer",
  },
};

export default Subjects;