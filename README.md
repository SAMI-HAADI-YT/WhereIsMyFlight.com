# ✈️ WhereIsMyFlight – Live Flight Tracking & Analytics Platform

**WhereIsMyFlight** (formerly FlightMAP) is a real-time flight tracking and analytics web application built using the OpenSky Network API.  
It visualizes global air traffic on an interactive map and provides a premium analytics dashboard with 10 detailed Exploratory Data Analysis (EDA) insights.

---

## 🚀 Features

- 🌍 **Real-time global flight tracking**: See active flights across the world instantly.
- 🛩 **ICAO24 flight search**: Search for specific aircraft using their 24-bit transponder address.
- 🌎 **Route Filtering**: Filter flights flying between specific origin and destination countries.
- 📍 **Interactive Map**: Custom Leaflet map with clustering and a premium bordered UI.
- 📊 **10-Insight EDA Dashboard**: Powered by Chart.js, featuring data on altitude, speed, country distribution, flight phase (climbing/cruising/descending), delay estimation, and more.
- 🎨 **Premium UI**: Clean, light-themed aesthetic with modern floating navbars and pill-shaped inputs.
- 🔐 **Secure Authentication**: OAuth2 Client Credentials integration for the OpenSky API.
- ⚡ **Backend Caching**: 30-second data caching to prevent API rate limits.

---

## 🛠 Tech Stack

### Frontend
- **React.js**: UI Framework
- **Leaflet.js & React-Leaflet**: Interactive map rendering
- **React-Chartjs-2 & Chart.js**: Comprehensive analytics visualization
- **Axios**: HTTP Client

### Backend
- **Node.js & Express.js**: API Server
- **Axios**: HTTP requests to OpenSky
- **dotenv**: Environment variable management
- **OpenSky Network API**: Real-time flight data provider

---

## 📂 Project Structure

```text
WhereIsMyFlight/
│
├── backend/
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   │   └── flight.png         # Custom flight icon
│   │   ├── App.js                 # Premium Navbar & Routing
│   │   ├── Home.js                # Search & Interactive Map
│   │   ├── Analytics.js           # 10-Insight EDA Dashboard
│   │   ├── About.js               # About Page
│   │   └── index.js
│   └── package.json
│
└── README.md
```

---

## ⚙️ Setup & Installation

### 1️⃣ Configure Environment Variables
Create a `.env` file inside the `backend` folder and add your OpenSky credentials:
```env
OPEN_SKY_CLIENT_ID=your_client_id_here
OPEN_SKY_CLIENT_SECRET=your_client_secret_here
```

### 2️⃣ Start the Backend
```bash
cd backend
npm install
node server.js
```
*Expected output:* `Server running on http://localhost:5000`

### 3️⃣ Start the Frontend
Open a new terminal:
```bash
cd frontend
npm install
npm start
```
*Application runs at:* `http://localhost:3000`

---

## 📡 API Endpoints (Backend)

- **Get All Flights**: `GET http://localhost:5000/api/flights`
- **Search by ICAO24**: `GET http://localhost:5000/api/flights?icao24=abc123`
- **Filter by Country**: `GET http://localhost:5000/api/flights?from=India&to=Germany`
- **Get EDA Analytics**: `GET http://localhost:5000/api/analytics` (Returns 10 distinct datasets)

---

## ⚠️ Common Issues

1. **429 Too Many Requests**
   - *Solution*: The backend implements OAuth2 authentication and a 30-second cache to prevent this. Ensure your `.env` credentials are valid.
2. **403 Forbidden**
   - *Solution*: Verify your Client ID and Client Secret from OpenSky.
3. **Map Not Loading Properly**
   - *Solution*: Ensure you have internet access for the OpenStreetMap tiles to download.

---

## 📈 Future Enhancements

- Weather-based delay prediction
- Fuel consumption estimation
- Flight path route visualization (drawing lines between origin/destination)
- Real-time WebSocket updates
- Historical flight data analytics
