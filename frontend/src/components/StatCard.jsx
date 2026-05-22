function StatCard({ title, value }) {
  return (
    <div style={styles.card}>
      <p style={styles.title}>{title}</p>
      <h2 style={styles.value}>{value}</h2>
    </div>
  );
}

const styles = {
  card: {
    background: "#ffffff",
    padding: "22px",
    borderRadius: "16px",
    boxShadow: "0 8px 25px rgba(0,0,0,0.06)",
    border: "1px solid #e5e7eb",
  },
  title: {
    margin: 0,
    color: "#6b7280",
    fontSize: "15px",
  },
  value: {
    margin: "10px 0 0",
    color: "#111827",
    fontSize: "32px",
  },
};

export default StatCard;