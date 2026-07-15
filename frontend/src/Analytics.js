import { useEffect, useState } from "react";
import axios from "axios";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  Filler
} from "chart.js";
import { Bar, Doughnut, Scatter, PolarArea } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  Filler
);

/* -------- Color palettes -------- */
const COLORS = {
  gradient: ["#6366f1", "#8b5cf6", "#a78bfa", "#c4b5fd", "#ddd6fe", "#ede9fe"],
  vivid: ["#10b981", "#f59e0b", "#ef4444", "#3b82f6", "#8b5cf6", "#ec4899"],
  donut1: ["#10b981", "#f59e0b"],
  donut2: ["#3b82f6", "#f59e0b", "#ef4444"],
  pie: ["#6366f1", "#10b981", "#f59e0b", "#ef4444"],
  polar: ["rgba(99,102,241,0.7)", "rgba(16,185,129,0.7)", "rgba(245,158,11,0.7)", "rgba(239,68,68,0.7)", "rgba(59,130,246,0.7)", "rgba(236,72,153,0.7)", "rgba(139,92,246,0.7)", "rgba(20,184,166,0.7)"],
  scatter: "rgba(99,102,241,0.5)",
  bars: ["#6366f1", "#818cf8", "#a78bfa", "#c4b5fd", "#ddd6fe", "#ede9fe"],
};

/* -------- Styles -------- */
const pageStyle = {
  background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
  minHeight: "100vh",
  padding: "30px 20px",
  color: "#1e293b",
  fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
};

const headerStyle = {
  textAlign: "center",
  marginBottom: "10px",
  fontSize: "28px",
  fontWeight: "700",
  background: "linear-gradient(90deg, #6366f1, #10b981)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
};

const statsBar = {
  display: "flex",
  justifyContent: "center",
  gap: "30px",
  flexWrap: "wrap",
  marginBottom: "30px",
};

const statCard = {
  background: "#ffffff",
  boxShadow: "0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06)",
  border: "1px solid #e2e8f0",
  borderRadius: "12px",
  padding: "18px 28px",
  textAlign: "center",
  minWidth: "160px",
};

const statValue = { fontSize: "28px", fontWeight: "700", color: "#6366f1" };
const statLabel = { fontSize: "13px", color: "#64748b", marginTop: "4px" };

const gridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))",
  gap: "24px",
  maxWidth: "1400px",
  margin: "0 auto",
};

const cardStyle = {
  background: "#ffffff",
  boxShadow: "0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06)",
  border: "1px solid #e2e8f0",
  borderRadius: "16px",
  padding: "24px",
  transition: "transform 0.2s, box-shadow 0.2s",
};

const cardTitle = {
  fontSize: "16px",
  fontWeight: "600",
  marginBottom: "16px",
  color: "#1e293b",
  display: "flex",
  alignItems: "center",
  gap: "8px",
};

/* -------- Chart default options -------- */
const lightTheme = {
  color: "#475569",
  grid: { color: "rgba(0,0,0,0.06)" },
};

const defaultBarOpts = {
  responsive: true,
  maintainAspectRatio: true,
  plugins: {
    legend: { display: false },
    tooltip: { backgroundColor: "#ffffff", titleColor: "#1e293b", bodyColor: "#475569", borderColor: "#e2e8f0", borderWidth: 1 },
  },
  scales: {
    x: { ticks: lightTheme, grid: lightTheme.grid },
    y: { ticks: lightTheme, grid: lightTheme.grid },
  },
};

const doughnutOpts = {
  responsive: true,
  maintainAspectRatio: true,
  cutout: "65%",
  plugins: {
    legend: { position: "bottom", labels: { color: "#475569", padding: 15, font: { size: 12 } } },
    tooltip: { backgroundColor: "#ffffff", titleColor: "#1e293b", bodyColor: "#475569", borderColor: "#e2e8f0", borderWidth: 1 },
  },
};

const polarOpts = {
  responsive: true,
  maintainAspectRatio: true,
  plugins: {
    legend: { position: "bottom", labels: { color: "#475569", padding: 12, font: { size: 11 } } },
    tooltip: { backgroundColor: "#ffffff", titleColor: "#1e293b", bodyColor: "#475569", borderColor: "#e2e8f0", borderWidth: 1 },
  },
  scales: {
    r: { ticks: { color: "#475569", backdropColor: "transparent" }, grid: { color: "rgba(0,0,0,0.08)" }, angleLines: { color: "rgba(0,0,0,0.08)" } },
  },
};

/* ============================================================ */
function Analytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    axios.get("http://localhost:5000/api/analytics").then(res => setData(res.data));
  }, []);

  if (!data) {
    return (
      <div style={{ ...pageStyle, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "48px", marginBottom: "16px", animation: "spin 1s linear infinite" }}>✈️</div>
          <h2 style={{ color: "#6366f1" }}>Loading Analytics...</h2>
          <p style={{ color: "#94a3b8" }}>Fetching real-time flight data from OpenSky Network</p>
        </div>
      </div>
    );
  }

  /* ---- Insight 1: Flights per Country (Top 10) ---- */
  const sortedCountries = Object.entries(data.countryCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  const countryChart = {
    labels: sortedCountries.map(c => c[0]),
    datasets: [{
      label: "Flights",
      data: sortedCountries.map(c => c[1]),
      backgroundColor: sortedCountries.map((_, i) => `hsla(${240 + i * 12}, 70%, ${55 + i * 3}%, 0.8)`),
      borderRadius: 6,
      borderSkipped: false,
    }],
  };

  /* ---- Insight 2: On-Ground vs In-Air ---- */
  const groundAirChart = {
    labels: ["In Air ✈️", "On Ground 🛬"],
    datasets: [{
      data: [data.groundVsAir.inAir, data.groundVsAir.onGround],
      backgroundColor: COLORS.donut1,
      borderWidth: 0,
      hoverOffset: 8,
    }],
  };

  /* ---- Insight 3: Altitude Distribution ---- */
  const altitudeChart = {
    labels: Object.keys(data.altitudeBands),
    datasets: [{
      label: "Flights",
      data: Object.values(data.altitudeBands),
      backgroundColor: COLORS.gradient,
      borderRadius: 6,
      borderSkipped: false,
    }],
  };

  /* ---- Insight 4: Speed Distribution ---- */
  const speedChart = {
    labels: Object.keys(data.speedRanges),
    datasets: [{
      label: "Flights",
      data: Object.values(data.speedRanges),
      backgroundColor: COLORS.vivid.slice(0, 5),
      borderRadius: 6,
      borderSkipped: false,
    }],
  };

  /* ---- Insight 5: Altitude vs Speed Scatter ---- */
  const scatterChart = {
    datasets: [{
      label: "Altitude vs Speed",
      data: data.scatterData,
      backgroundColor: COLORS.scatter,
      pointRadius: 3,
      pointHoverRadius: 6,
    }],
  };

  const scatterOpts = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: { display: false },
      tooltip: { backgroundColor: "#ffffff", titleColor: "#1e293b", bodyColor: "#475569", borderColor: "#e2e8f0", borderWidth: 1 },
    },
    scales: {
      x: { title: { display: true, text: "Altitude (m)", color: "#475569" }, ticks: lightTheme, grid: lightTheme.grid },
      y: { title: { display: true, text: "Speed (m/s)", color: "#475569" }, ticks: lightTheme, grid: lightTheme.grid },
    },
  };

  /* ---- Insight 6: Climbing vs Cruising vs Descending ---- */
  const phaseChart = {
    labels: ["Climbing ⬆️", "Cruising ➡️", "Descending ⬇️"],
    datasets: [{
      data: [data.flightPhase.climbing, data.flightPhase.cruising, data.flightPhase.descending],
      backgroundColor: COLORS.donut2,
      borderWidth: 0,
      hoverOffset: 8,
    }],
  };

  /* ---- Insight 7: Heading Distribution (Polar) ---- */
  const headingChart = {
    labels: Object.keys(data.headingSectors),
    datasets: [{
      label: "Flights",
      data: Object.values(data.headingSectors),
      backgroundColor: COLORS.polar,
      borderWidth: 1,
      borderColor: "rgba(255,255,255,0.1)",
    }],
  };

  /* ---- Insight 8: Position Source ---- */
  const posSourceChart = {
    labels: Object.keys(data.positionSources),
    datasets: [{
      data: Object.values(data.positionSources),
      backgroundColor: COLORS.pie,
      borderWidth: 0,
      hoverOffset: 8,
    }],
  };

  /* ---- Insight 9: Latitude Band Traffic ---- */
  const latitudeChart = {
    labels: Object.keys(data.latitudeBands),
    datasets: [{
      label: "Flights",
      data: Object.values(data.latitudeBands),
      backgroundColor: COLORS.vivid,
      borderRadius: 6,
      borderSkipped: false,
    }],
  };

  const horizontalBarOpts = {
    ...defaultBarOpts,
    indexAxis: "y",
  };

  /* ---- Insight 10: Delay Distribution ---- */
  const delayChart = {
    labels: Object.keys(data.delayCategories),
    datasets: [{
      label: "Flights",
      data: Object.values(data.delayCategories),
      backgroundColor: ["#10b981", "#f59e0b", "#f97316", "#ef4444"],
      borderRadius: 6,
      borderSkipped: false,
    }],
  };

  return (
    <div style={pageStyle}>

      {/* Header */}
      <h1 style={headerStyle}>📊 WhereIsMyFlight — Live Analytics Dashboard</h1>
      <p style={{ textAlign: "center", color: "#64748b", marginBottom: "24px", fontSize: "14px" }}>
        Real-time exploratory data analysis from OpenSky Network
      </p>

      {/* Stats Bar */}
      <div style={statsBar}>
        <div style={statCard}>
          <div style={statValue}>{data.totalFlights.toLocaleString()}</div>
          <div style={statLabel}>Total Active Flights</div>
        </div>
        <div style={statCard}>
          <div style={{ ...statValue, color: "#10b981" }}>{data.avgAltitude.toLocaleString()} m</div>
          <div style={statLabel}>Average Altitude</div>
        </div>
        <div style={statCard}>
          <div style={{ ...statValue, color: "#f59e0b" }}>{data.avgSpeed} m/s</div>
          <div style={statLabel}>Average Speed</div>
        </div>
        <div style={statCard}>
          <div style={{ ...statValue, color: "#ec4899" }}>{Object.keys(data.countryCount).length}</div>
          <div style={statLabel}>Countries Active</div>
        </div>
      </div>

      {/* Charts Grid */}
      <div style={gridStyle}>

        {/* 1. Flights per Country */}
        <div style={cardStyle}>
          <div style={cardTitle}>🌍 Insight 1 — Flights Per Country (Top 10)</div>
          <Bar data={countryChart} options={defaultBarOpts} />
        </div>

        {/* 2. On-Ground vs In-Air */}
        <div style={cardStyle}>
          <div style={cardTitle}>🛫 Insight 2 — On-Ground vs In-Air</div>
          <div style={{ maxWidth: "320px", margin: "0 auto" }}>
            <Doughnut data={groundAirChart} options={doughnutOpts} />
          </div>
        </div>

        {/* 3. Altitude Distribution */}
        <div style={cardStyle}>
          <div style={cardTitle}>📊 Insight 3 — Altitude Distribution</div>
          <Bar data={altitudeChart} options={defaultBarOpts} />
        </div>

        {/* 4. Speed Distribution */}
        <div style={cardStyle}>
          <div style={cardTitle}>🚀 Insight 4 — Speed Distribution (m/s)</div>
          <Bar data={speedChart} options={defaultBarOpts} />
        </div>

        {/* 5. Altitude vs Speed Scatter */}
        <div style={cardStyle}>
          <div style={cardTitle}>📈 Insight 5 — Altitude vs Speed Correlation</div>
          <Scatter data={scatterChart} options={scatterOpts} />
        </div>

        {/* 6. Flight Phase */}
        <div style={cardStyle}>
          <div style={cardTitle}>⬆️ Insight 6 — Climbing vs Cruising vs Descending</div>
          <div style={{ maxWidth: "320px", margin: "0 auto" }}>
            <Doughnut data={phaseChart} options={doughnutOpts} />
          </div>
        </div>

        {/* 7. Heading Distribution */}
        <div style={cardStyle}>
          <div style={cardTitle}>🧭 Insight 7 — Flight Heading Distribution</div>
          <div style={{ maxWidth: "360px", margin: "0 auto" }}>
            <PolarArea data={headingChart} options={polarOpts} />
          </div>
        </div>

        {/* 8. Position Source */}
        <div style={cardStyle}>
          <div style={cardTitle}>📡 Insight 8 — Position Tracking Technology</div>
          <div style={{ maxWidth: "320px", margin: "0 auto" }}>
            <Doughnut data={posSourceChart} options={doughnutOpts} />
          </div>
        </div>

        {/* 9. Latitude Band Traffic */}
        <div style={cardStyle}>
          <div style={cardTitle}>🌐 Insight 9 — Traffic by Latitude Band</div>
          <Bar data={latitudeChart} options={horizontalBarOpts} />
        </div>

        {/* 10. Delay Distribution */}
        <div style={cardStyle}>
          <div style={cardTitle}>⏱️ Insight 10 — Estimated Delay Distribution</div>
          <Bar data={delayChart} options={defaultBarOpts} />
        </div>

      </div>

      <p style={{ textAlign: "center", color: "#94a3b8", marginTop: "40px", fontSize: "12px" }}>
        Data refreshes every 30 seconds · Powered by OpenSky Network API
      </p>
    </div>
  );
}

export default Analytics;
