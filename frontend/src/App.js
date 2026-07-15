import React from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import Home from "./Home";
import Analytics from "./Analytics";
import About from "./About";
import planeImg from "./assets/flight.png";

function App() {
  const location = useLocation();

  const getLinkStyle = (path) => ({
    ...linkStyle,
    backgroundColor: location.pathname === path ? "#eff6ff" : "transparent",
    color: location.pathname === path ? "#2563eb" : "#475569",
  });

  return (
    <div>
      {/* NAVBAR */}
      <nav style={navStyle}>
        <div style={brandContainer}>
          <div style={logoBox}>
            <img src={planeImg} alt="logo" style={logoImg} />
          </div>
          <div>
            <h2 style={brandTitle}>WhereIsMyFlight</h2>
            <p style={brandSubtitle}>Live Flight Tracking</p>
          </div>
        </div>
        <div style={navLinks}>
          <Link to="/" style={getLinkStyle("/")}>🏠 Home</Link>
          <Link to="/analytics" style={getLinkStyle("/analytics")}>📊 Analytics</Link>
          <Link to="/about" style={getLinkStyle("/about")}>ℹ️ About</Link>
        </div>
      </nav>

      {/* ROUTES */}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </div>
  );
}

const navStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "12px 32px",
  backgroundColor: "#ffffff",
  borderBottom: "1px solid #e2e8f0",
  boxShadow: "0 2px 4px rgba(0,0,0,0.02)",
};

const brandContainer = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
};

const logoBox = {
  backgroundColor: "#3b82f6",
  borderRadius: "12px",
  width: "40px",
  height: "40px",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
};

const logoImg = {
  width: "24px",
  height: "24px",
  filter: "brightness(0) invert(1)", // Makes the green plane white
};

const brandTitle = {
  margin: 0,
  color: "#1e3a8a",
  fontSize: "20px",
  fontWeight: "bold",
  letterSpacing: "-0.5px",
};

const brandSubtitle = {
  margin: 0,
  color: "#64748b",
  fontSize: "12px",
};

const navLinks = {
  display: "flex",
  gap: "8px",
};

const linkStyle = {
  textDecoration: "none",
  fontSize: "14px",
  fontWeight: "600",
  padding: "8px 16px",
  borderRadius: "8px",
  transition: "all 0.2s ease",
  display: "flex",
  alignItems: "center",
  gap: "6px",
};

export default App;
