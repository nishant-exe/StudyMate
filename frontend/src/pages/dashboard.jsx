import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import StatCard from "../components/StatCard";
import API from "../api";

function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user"));
  const [data, setData] = useState(null);

  const fetchDashboard = async () => {
    try {
      const res = await API.get(`/dashboard/${user.id}`);
      setData(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  return (
    <div style={styles.page}>
      <Navbar />

      <div style={styles.layout}>
        <Sidebar />

        <main style={styles.main}>
          <h1 style={styles.heading}>Dashboard</h1>
          <p style={styles.subheading}>Track your study progress and upcoming tasks.</p>

          <div style={styles.grid}>
            <StatCard title="Total Subjects" value={data?.total_subjects || 0} />
            <StatCard title="Total Topics" value={data?.total_topics || 0} />
            <StatCard title="Completed Topics" value={data?.completed_topics || 0} />
            <StatCard title="Progress" value={`${data?.progress || 0}%`} />
          </div>

          <div style={styles.card}>
            <h2>Upcoming Tasks</h2>

            {data?.upcoming_tasks?.length === 0 && (
              <p style={styles.empty}>No study plan generated yet.</p>
            )}

            {data?.upcoming_tasks?.map((task) => (
              <div key={task.id} style={styles.task}>
                <div>
                  <h3 style={styles.taskTitle}>{task.topic_name}</h3>
                  <p style={styles.taskDate}>
                    {task.study_date} • {task.planned_hours} hour(s)
                  </p>
                </div>
                <span style={styles.badge}>{task.status}</span>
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
    color: "#111827",
  },
  subheading: {
    color: "#6b7280",
    marginBottom: "25px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "20px",
    marginBottom: "30px",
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
    borderBottom: "1px solid #e5e7eb",
    padding: "15px 0",
  },
  taskTitle: {
    margin: 0,
    color: "#111827",
  },
  taskDate: {
    margin: "5px 0 0",
    color: "#6b7280",
  },
  badge: {
    background: "#dbeafe",
    color: "#2563eb",
    padding: "6px 12px",
    borderRadius: "20px",
    fontSize: "14px",
  },
  empty: {
    color: "#6b7280",
  },
};

export default Dashboard;