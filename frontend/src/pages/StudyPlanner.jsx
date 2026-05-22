import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import API from "../api";

function StudyPlanner() {
  const user = JSON.parse(localStorage.getItem("user"));

  const [form, setForm] = useState({
    start_date: "",
    end_date: "",
    daily_hours: 2,
  });

  const [plan, setPlan] = useState([]);

  const fetchPlan = async () => {
    try {
      const res = await API.get(`/planner/user/${user.id}`);
      setPlan(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchPlan();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const generatePlan = async (e) => {
    e.preventDefault();

    try {
      const res = await API.post("/planner/generate", {
        ...form,
        user_id: user.id,
      });

      setPlan(res.data.plan || []);
      alert("Study plan generated successfully");
    } catch (error) {
      alert(error.response?.data?.error || "Failed to generate plan");
    }
  };

  const updateTaskStatus = async (planId, status) => {
    try {
      await API.put(`/planner/status/${planId}`, { status });
      fetchPlan();
    } catch (error) {
      alert("Failed to update task");
    }
  };

  return (
    <div style={styles.page}>
      <Navbar />

      <div style={styles.layout}>
        <Sidebar />

        <main style={styles.main}>
          <h1 style={styles.heading}>Study Planner</h1>
          <p style={styles.subheading}>
            Generate a smart study schedule based on your pending topics.
          </p>

          <form style={styles.form} onSubmit={generatePlan}>
            <input
              style={styles.input}
              type="date"
              name="start_date"
              value={form.start_date}
              onChange={handleChange}
            />

            <input
              style={styles.input}
              type="date"
              name="end_date"
              value={form.end_date}
              onChange={handleChange}
            />

            <input
              style={styles.input}
              type="number"
              name="daily_hours"
              min="1"
              value={form.daily_hours}
              onChange={handleChange}
            />

            <button style={styles.button}>Generate Plan</button>
          </form>

          <div style={styles.card}>
            <h2>Your Study Plan</h2>

            {plan.length === 0 && (
              <p style={styles.empty}>No study plan yet. Add subjects and topics first.</p>
            )}

            {plan.map((task) => (
              <div key={task.id} style={styles.task}>
                <div>
                  <h3 style={styles.taskTitle}>{task.topic_name}</h3>
                  <p style={styles.taskInfo}>
                    {task.study_date} • {task.planned_hours} hour(s) • {task.task_type}
                  </p>
                </div>

                <select
                  style={styles.select}
                  value={task.status}
                  onChange={(e) => updateTaskStatus(task.id, e.target.value)}
                >
                  <option>Pending</option>
                  <option>Completed</option>
                  <option>Skipped</option>
                </select>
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
    gridTemplateColumns: "repeat(4, 1fr)",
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
  card: {
    background: "#ffffff",
    padding: "25px",
    borderRadius: "16px",
    boxShadow: "0 8px 25px rgba(0,0,0,0.06)",
  },
  task: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "15px 0",
    borderBottom: "1px solid #e5e7eb",
  },
  taskTitle: {
    margin: 0,
    color: "#111827",
  },
  taskInfo: {
    color: "#6b7280",
    margin: "5px 0 0",
  },
  select: {
    padding: "9px",
    borderRadius: "8px",
    border: "1px solid #d1d5db",
  },
  empty: {
    color: "#6b7280",
  },
};

export default StudyPlanner;