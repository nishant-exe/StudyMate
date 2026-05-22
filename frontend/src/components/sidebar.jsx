import { Link, useLocation } from "react-router-dom";

function Sidebar() {
  const location = useLocation();

  const links = [
    { path: "/dashboard", label: "Dashboard" },
    { path: "/subjects", label: "Subjects" },
    { path: "/planner", label: "Study Planner" },
    { path: "/quiz", label: "Quiz" },
    { path: "/quiz-results", label: "Quiz Results" },
  ];

  return (
    <div style={styles.sidebar}>
      <h3 style={styles.title}>Menu</h3>

      {links.map((link) => (
        <Link
          key={link.path}
          to={link.path}
          style={{
            ...styles.link,
            background:
              location.pathname === link.path ? "#2563eb" : "transparent",
            color: location.pathname === link.path ? "#ffffff" : "#d1d5db",
          }}
        >
          {link.label}
        </Link>
      ))}
    </div>
  );
}

const styles = {
  sidebar: {
    width: "230px",
    minHeight: "calc(100vh - 65px)",
    background: "#111827",
    padding: "25px 15px",
    boxSizing: "border-box",
  },
  title: {
    color: "#9ca3af",
    marginBottom: "20px",
    paddingLeft: "10px",
  },
  link: {
    display: "block",
    textDecoration: "none",
    padding: "12px 15px",
    marginBottom: "10px",
    borderRadius: "10px",
    fontWeight: "500",
  },
};

export default Sidebar;