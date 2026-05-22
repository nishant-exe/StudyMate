import { useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const logout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div style={styles.navbar}>
      <h2 style={styles.logo}>StudyMate AI</h2>

      <div style={styles.right}>
        <span style={styles.username}>Hi, {user?.name}</span>
        <button style={styles.logoutBtn} onClick={logout}>
          Logout
        </button>
      </div>
    </div>
  );
}

const styles = {
  navbar: {
    height: "65px",
    background: "#ffffff",
    borderBottom: "1px solid #e5e7eb",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 25px",
    position: "sticky",
    top: 0,
    zIndex: 10,
  },
  logo: {
    color: "#2563eb",
    margin: 0,
  },
  right: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
  },
  username: {
    color: "#374151",
    fontWeight: "500",
  },
  logoutBtn: {
    background: "#ef4444",
    color: "white",
    border: "none",
    padding: "9px 15px",
    borderRadius: "8px",
    cursor: "pointer",
  },
};

export default Navbar;