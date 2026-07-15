import React, { useEffect, useState } from "react";
import axios from "axios";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import planeImg from "./assets/flight.png";

const planeIcon = new L.Icon({
  iconUrl: planeImg,
  iconSize: [35, 35],
  iconAnchor: [17, 17],
});

function Home() {
  const [flights, setFlights] = useState([]);
  const [filteredFlights, setFilteredFlights] = useState([]);

  const [icaoInput, setIcaoInput] = useState("");
  const [fromCountry, setFromCountry] = useState("");
  const [toCountry, setToCountry] = useState("");

  const [countries, setCountries] = useState([]);

  useEffect(() => {
    fetchFlights();
  }, []);

  const fetchFlights = async () => {
    const response = await axios.get("http://localhost:5000/api/flights");
    setFlights(response.data);
    setFilteredFlights(response.data);

    const uniqueCountries = [
      ...new Set(response.data.map(f => f.country))
    ];
    setCountries(uniqueCountries.sort());
  };

  // ICAO SEARCH
  const handleIcaoSearch = () => {
    if (!icaoInput) return;

    const result = flights.filter(f =>
      f.icao24?.toLowerCase() === icaoInput.toLowerCase()
    );

    setFilteredFlights(result);
  };

  // FROM - TO SEARCH
  const handleRouteSearch = () => {
    if (!fromCountry || !toCountry) return;

    const result = flights.filter(f =>
      f.country === fromCountry && f.country !== toCountry
    );

    setFilteredFlights(result);
  };

  // SWAP COUNTRIES
  const handleSwapCountries = () => {
    setFromCountry(toCountry);
    setToCountry(fromCountry);
  };

  return (
    <div>

      {/* SEARCH SECTION */}
      <div style={searchContainer}>

        {/* ICAO SEARCH */}
        <div style={searchGroup}>
          <span style={{color: "#3b82f6", paddingLeft: "8px"}}>🔍</span>
          <input
            type="text"
            placeholder="Enter ICAO24 (e.g. A1B2C3)"
            value={icaoInput}
            onChange={(e) => setIcaoInput(e.target.value)}
            style={inputStyle}
          />
          <button style={blueButton} onClick={handleIcaoSearch}>
            Search ICAO
          </button>
        </div>

        <div style={{color: "#cbd5e1", fontSize: "20px"}}>|</div>

        {/* FROM TO SEARCH */}
        <div style={searchGroup}>
          <span style={{color: "#3b82f6", paddingLeft: "8px"}}>📍</span>
          <select
            value={fromCountry}
            onChange={(e) => setFromCountry(e.target.value)}
            style={inputStyle}
          >
            <option value="">From Country</option>
            {countries.map((country, index) => (
              <option key={index} value={country}>{country}</option>
            ))}
          </select>
        </div>

        <span 
          style={{color: "#3b82f6", cursor: "pointer", fontSize: "18px", padding: "0 8px", transition: "transform 0.2s"}}
          onClick={handleSwapCountries}
          title="Swap countries"
          onMouseOver={(e) => e.target.style.transform = "scale(1.2)"}
          onMouseOut={(e) => e.target.style.transform = "scale(1)"}
        >
          ⇆
        </span>

        <div style={searchGroup}>
          <span style={{color: "#10b981", paddingLeft: "8px"}}>📍</span>
          <select
            value={toCountry}
            onChange={(e) => setToCountry(e.target.value)}
            style={inputStyle}
          >
            <option value="">To Country</option>
            {countries.map((country, index) => (
              <option key={index} value={country}>{country}</option>
            ))}
          </select>
          <button
            style={{
              ...greenButton,
              opacity: fromCountry && toCountry ? 1 : 0.5,
              cursor: fromCountry && toCountry ? "pointer" : "not-allowed"
            }}
            onClick={handleRouteSearch}
            disabled={!fromCountry || !toCountry}
          >
            ✈️ Search Route
          </button>
        </div>

      </div>

      {/* MAP */}
      <div style={mapWrapper}>
        <MapContainer center={[20, 0]} zoom={2} style={{ height: "100%", width: "100%" }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

          <MarkerClusterGroup>
            {filteredFlights.map((flight, index) => (
              <Marker
                key={index}
                position={[flight.latitude, flight.longitude]}
                icon={planeIcon}
              >
                <Popup>
                  <strong>ICAO:</strong> {flight.icao24} <br />
                  <strong>Callsign:</strong> {flight.callsign} <br />
                  <strong>Country:</strong> {flight.country} <br />
                  <strong>Altitude:</strong> {flight.altitude} m <br />
                  <strong>Speed:</strong> {flight.velocity} m/s <br />
                  <strong>Delay:</strong> {flight.delay} min
                </Popup>
              </Marker>
            ))}
          </MarkerClusterGroup>
        </MapContainer>
      </div>

    </div>
  );
}

const mapWrapper = {
  height: "75vh",
  margin: "0 24px 24px 24px",
  borderRadius: "16px",
  overflow: "hidden",
  border: "4px solid #ffffff",
  boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05)"
};

const searchContainer = {
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  gap: "12px",
  margin: "16px auto",
  padding: "16px",
  backgroundColor: "#ffffff",
  border: "1px solid #e2e8f0",
  borderRadius: "16px",
  boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -1px rgba(0,0,0,0.03)",
  maxWidth: "1100px",
  flexWrap: "nowrap", // Forces it to stay on one line
  overflowX: "auto" // Allows scrolling if screen is too small
};

const searchGroup = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  padding: "4px",
  backgroundColor: "#ffffff",
  borderRadius: "10px",
  border: "1px solid #e2e8f0",
  boxShadow: "inset 0 1px 2px rgba(0,0,0,0.02)",
};

const inputStyle = {
  padding: "10px",
  width: "140px", // slightly narrower to fit one line
  border: "none",
  backgroundColor: "transparent",
  outline: "none",
  fontSize: "14px",
  color: "#334155",
};

const blueButton = {
  padding: "10px 18px",
  backgroundColor: "#3b82f6",
  color: "white",
  border: "none",
  cursor: "pointer",
  borderRadius: "8px",
  fontWeight: "600",
  fontSize: "14px",
  transition: "background-color 0.2s",
};

const greenButton = {
  padding: "10px 18px",
  backgroundColor: "#10b981",
  color: "white",
  border: "none",
  cursor: "pointer",
  borderRadius: "8px",
  fontWeight: "600",
  fontSize: "14px",
  transition: "background-color 0.2s",
};

export default Home;
