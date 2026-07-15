require("dotenv").config();
const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(cors());

const PORT = 5000;

/* ------------------ GLOBAL CACHE ------------------ */
let accessToken = null;
let tokenExpiry = 0;
let cachedFlights = [];
let lastFetchTime = 0;

/* ------------------ Delay estimation ------------------ */
function estimateDelay(velocity, altitude) {
  if (!velocity || !altitude) return 0;
  if (velocity < 200) return 20;
  if (altitude < 3000) return 15;
  return 5;
}

/* ------------------ GET ACCESS TOKEN ------------------ */
async function getAccessToken() {
  if (accessToken && Date.now() < tokenExpiry) {
    return accessToken;
  }

  try {
    const response = await axios.post(
      "https://auth.opensky-network.org/auth/realms/opensky-network/protocol/openid-connect/token",
      new URLSearchParams({
        grant_type: "client_credentials",
        client_id: process.env.OPEN_SKY_CLIENT_ID,
        client_secret: process.env.OPEN_SKY_CLIENT_SECRET
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded"
        }
      }
    );

    accessToken = response.data.access_token;
    tokenExpiry = Date.now() + response.data.expires_in * 1000;

    console.log("New OpenSky token generated");

    return accessToken;

  } catch (error) {
    console.error("Token Error:", error.response?.data || error.message);
    return null;
  }
}

/* ------------------ FETCH FLIGHTS FROM OPENSKY ------------------ */
async function fetchFlightsFromOpenSky() {
  try {
    const token = await getAccessToken();
    if (!token) return [];

    const response = await axios.get(
      "https://opensky-network.org/api/states/all",
      {
        headers: {
          Authorization: `Bearer ${token}`
        },
        timeout: 10000
      }
    );

    if (!response.data || !response.data.states) return [];

    const flights = response.data.states;

    return flights
      .filter(f => f[5] !== null && f[6] !== null)
      .map(f => ({
        icao24: f[0] || "",
        callsign: f[1]?.trim() || "",
        country: f[2] || "Unknown",
        timePosition: f[3] || null,
        lastContact: f[4] || null,
        longitude: f[5],
        latitude: f[6],
        altitude: f[7] || 0,
        onGround: f[8] || false,
        velocity: f[9] || 0,
        trueTrack: f[10] !== null ? f[10] : null,
        verticalRate: f[11] !== null ? f[11] : 0,
        geoAltitude: f[13] || 0,
        squawk: f[14] || null,
        spi: f[15] || false,
        positionSource: f[16] !== undefined ? f[16] : 0,
        delay: estimateDelay(f[9], f[7])
      }));

  } catch (error) {
    console.error("OpenSky Flights Error:", error.response?.data || error.message);
    return [];
  }
}

/* ------------------ FLIGHTS API ------------------ */
/* Supports:
   ?icao24=abc123
   ?from=India&to=Germany
*/
app.get("/api/flights", async (req, res) => {
  try {

    const { icao24, from, to } = req.query;

    // 30 sec caching
    if (Date.now() - lastFetchTime > 30000 || cachedFlights.length === 0) {
      cachedFlights = await fetchFlightsFromOpenSky();
      lastFetchTime = Date.now();
    }

    let result = cachedFlights;

    // ICAO SEARCH
    if (icao24) {
      result = result.filter(f =>
        f.icao24.toLowerCase() === icao24.toLowerCase()
      );
    }

    // FROM & TO COUNTRY FILTER
    if (from && to) {
      result = result.filter(f =>
        f.country.toLowerCase().includes(from.toLowerCase()) ||
        f.country.toLowerCase().includes(to.toLowerCase())
      );
    }

    res.json(result);

  } catch (error) {
    console.error("Flights API Error:", error.message);
    res.json([]);
  }
});

/* ------------------ ANALYTICS API (10 EDA Insights) ------------------ */
app.get("/api/analytics", async (req, res) => {
  try {

    if (Date.now() - lastFetchTime > 30000 || cachedFlights.length === 0) {
      cachedFlights = await fetchFlightsFromOpenSky();
      lastFetchTime = Date.now();
    }

    /* ---- Insight 1: Flights per Country (Top 10) ---- */
    const countryCount = {};
    let totalAltitude = 0;
    let totalSpeed = 0;
    let count = 0;

    /* ---- Insight 2: On-Ground vs In-Air ---- */
    let onGroundCount = 0;
    let inAirCount = 0;

    /* ---- Insight 3: Altitude Distribution (bands) ---- */
    const altitudeBands = { "0-1km": 0, "1-3km": 0, "3-6km": 0, "6-9km": 0, "9-12km": 0, "12km+": 0 };

    /* ---- Insight 4: Speed Distribution (ranges) ---- */
    const speedRanges = { "0-100": 0, "100-200": 0, "200-300": 0, "300-400": 0, "400+": 0 };

    /* ---- Insight 5: Altitude vs Speed scatter data ---- */
    const scatterData = [];

    /* ---- Insight 6: Climbing vs Cruising vs Descending ---- */
    let climbing = 0, cruising = 0, descending = 0;

    /* ---- Insight 7: Heading distribution (8 compass sectors) ---- */
    const headingSectors = { N: 0, NE: 0, E: 0, SE: 0, S: 0, SW: 0, W: 0, NW: 0 };

    /* ---- Insight 8: Position Source breakdown ---- */
    const positionSources = { "ADS-B": 0, "ASTERIX": 0, "MLAT": 0, "FLARM": 0 };
    const posSourceMap = { 0: "ADS-B", 1: "ASTERIX", 2: "MLAT", 3: "FLARM" };

    /* ---- Insight 9: Latitude band traffic ---- */
    const latitudeBands = {
      "Arctic (60-90°)": 0,
      "Northern (30-60°)": 0,
      "Tropical N (0-30°)": 0,
      "Tropical S (-30-0°)": 0,
      "Southern (-60 to -30°)": 0,
      "Antarctic (-90 to -60°)": 0
    };

    /* ---- Insight 10: Delay distribution ---- */
    const delayCategories = { "Minimal (0-5 min)": 0, "Moderate (5-15 min)": 0, "Significant (15-20 min)": 0, "Heavy (20+ min)": 0 };

    /* ---- Process all flights ---- */
    cachedFlights.forEach(f => {
      // Insight 1
      countryCount[f.country] = (countryCount[f.country] || 0) + 1;
      if (f.altitude && f.velocity) {
        totalAltitude += f.altitude;
        totalSpeed += f.velocity;
        count++;
      }

      // Insight 2
      if (f.onGround) onGroundCount++;
      else inAirCount++;

      // Insight 3
      const altKm = f.altitude / 1000;
      if (altKm < 1) altitudeBands["0-1km"]++;
      else if (altKm < 3) altitudeBands["1-3km"]++;
      else if (altKm < 6) altitudeBands["3-6km"]++;
      else if (altKm < 9) altitudeBands["6-9km"]++;
      else if (altKm < 12) altitudeBands["9-12km"]++;
      else altitudeBands["12km+"]++;

      // Insight 4
      const vel = f.velocity;
      if (vel < 100) speedRanges["0-100"]++;
      else if (vel < 200) speedRanges["100-200"]++;
      else if (vel < 300) speedRanges["200-300"]++;
      else if (vel < 400) speedRanges["300-400"]++;
      else speedRanges["400+"]++;

      // Insight 5 (sample max 500 points for performance)
      if (scatterData.length < 500 && f.altitude > 0 && f.velocity > 0) {
        scatterData.push({ x: f.altitude, y: f.velocity });
      }

      // Insight 6
      const vr = f.verticalRate;
      if (vr > 1) climbing++;
      else if (vr < -1) descending++;
      else cruising++;

      // Insight 7
      if (f.trueTrack !== null) {
        const h = f.trueTrack;
        if (h >= 337.5 || h < 22.5) headingSectors.N++;
        else if (h < 67.5) headingSectors.NE++;
        else if (h < 112.5) headingSectors.E++;
        else if (h < 157.5) headingSectors.SE++;
        else if (h < 202.5) headingSectors.S++;
        else if (h < 247.5) headingSectors.SW++;
        else if (h < 292.5) headingSectors.W++;
        else headingSectors.NW++;
      }

      // Insight 8
      const srcName = posSourceMap[f.positionSource] || "ADS-B";
      positionSources[srcName]++;

      // Insight 9
      const lat = f.latitude;
      if (lat >= 60) latitudeBands["Arctic (60-90°)"]++;
      else if (lat >= 30) latitudeBands["Northern (30-60°)"]++;
      else if (lat >= 0) latitudeBands["Tropical N (0-30°)"]++;
      else if (lat >= -30) latitudeBands["Tropical S (-30-0°)"]++;
      else if (lat >= -60) latitudeBands["Southern (-60 to -30°)"]++;
      else latitudeBands["Antarctic (-90 to -60°)"]++;

      // Insight 10
      const d = f.delay;
      if (d <= 5) delayCategories["Minimal (0-5 min)"]++;
      else if (d <= 15) delayCategories["Moderate (5-15 min)"]++;
      else if (d <= 20) delayCategories["Significant (15-20 min)"]++;
      else delayCategories["Heavy (20+ min)"]++;
    });

    res.json({
      totalFlights: cachedFlights.length,
      avgAltitude: count ? Math.round(totalAltitude / count) : 0,
      avgSpeed: count ? Math.round(totalSpeed / count) : 0,
      // 10 Insight datasets
      countryCount,
      groundVsAir: { onGround: onGroundCount, inAir: inAirCount },
      altitudeBands,
      speedRanges,
      scatterData,
      flightPhase: { climbing, cruising, descending },
      headingSectors,
      positionSources,
      latitudeBands,
      delayCategories
    });

  } catch (error) {
    console.error("Analytics Error:", error.message);
    res.json({
      totalFlights: 0, avgAltitude: 0, avgSpeed: 0,
      countryCount: {}, groundVsAir: { onGround: 0, inAir: 0 },
      altitudeBands: {}, speedRanges: {}, scatterData: [],
      flightPhase: { climbing: 0, cruising: 0, descending: 0 },
      headingSectors: {}, positionSources: {}, latitudeBands: {},
      delayCategories: {}
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
