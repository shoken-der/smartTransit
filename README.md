# SmartTransit – Real-Time Public Transport Tracking & Management System

> A full-stack, real-time public bus tracking and fleet management web application built with **React 18 + Vite**, **Java 21 + Spring Boot 3.3.5**, **Spring Security (JWT)**, **STOMP WebSocket (SockJS)**, **Leaflet + OpenStreetMap**, and **MySQL / H2**.

---

## Key Features

### 1. Public Portal & Route Explorer
- **Modern Dark Transit UI**: Responsive obsidian & cyan interface across all pages (`Landing`, `Routes`, `Passenger`, `Driver`, `Admin`, `Sign In`, `Register`).
- **Quick Route Search**: Search bus lines by route number, origin, destination, or stop name.
- **Interactive Route & Stop Explorer (`/routes`)**: Browse all active transit lines, view start/destination terminals, and inspect ordered stop sequences.

### 2. Passenger Live Bus Tracking (`/passenger`)
- **Real-Time Map**: Interactive Leaflet + OpenStreetMap view showing route polylines, numbered stop pins, and live moving bus markers rotated by heading.
- **Zero-Refresh WebSocket Updates**: Subscribes to STOMP topics (`/topic/bus/{busId}` and `/topic/bus/{busId}/status`) for instant position, speed, and trip status updates.
- **Live ETA & Stop Progression**: Calculates distance (Haversine formula) and estimated arrival minutes per stop (`/api/passenger/buses/{busId}/eta`), marking stops as `Passed` or upcoming `~X min`.

### 3. Driver Trip & GPS Dashboard (`/driver`)
- **Trip Lifecycle Control**: View assigned bus and route, **Start Trip**, and **End Trip** cleanly.
- **Live GPS Streaming**: Broadcasts coordinates (`latitude`, `longitude`, `speed`, `heading`, `accuracy`) via authenticated `POST /api/tracking/location` using either:
  - **Device GPS** (`navigator.geolocation.watchPosition`)
  - **Demo GPS Mode** (smoothly interpolates along the assigned route's actual stops for indoor testing)
- **Trip History**: Tracks completed and ongoing duty logs with start/end timestamps.

### 4. Admin Management Dashboard (`/admin`)
- **Overview Metrics**: Live counts of total buses, active/assigned buses, registered drivers, routes, stops, and active trips.
- **Bus & Driver Management**: Add/remove buses, register/remove driver accounts, and assign drivers or routes to buses.
- **Route & Stop Management**: Create/delete routes and add/remove ordered stops with latitude/longitude coordinates.
- **Trips & History**: Schedule new trips, filter by `ALL` / `ACTIVE` / `PLANNED` / `COMPLETED`, and start/end trips directly.
- **Live Fleet Map**: Real-time map tracking all buses via `/topic/buses/live`.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite 6, React Router v6, Axios, Leaflet & React-Leaflet, `@stomp/stompjs`, `sockjs-client`, Lucide Icons |
| **Backend** | Java 21, Spring Boot 3.3.5, Spring Web MVC, Spring Data JPA (Hibernate), Spring Security (JWT + BCrypt), Spring WebSocket (STOMP + SockJS), Jakarta Validation |
| **Database** | MySQL 8.0 (production / Docker) & H2 in MySQL emulation mode (`dev` profile) |
| **DevOps** | Docker, Docker Compose, Nginx |

---

## Project Structure

```text
capSmart/
├── backend/
│   ├── src/main/java/com/smarttransit/
│   │   ├── config/          # SecurityConfig, WebSocketConfig, CorsConfig, DataInitializer
│   │   ├── controller/      # Auth, Admin, Bus, Driver, Route, Stop, Trip, Tracking, Passenger, Health
│   │   ├── dto/             # Request & Response DTOs
│   │   ├── entity/          # User, Bus, Route, Stop, Trip, BusLocation
│   │   ├── enums/           # UserRole, BusStatus, TripStatus
│   │   ├── exception/       # GlobalExceptionHandler, BadRequestException, ResourceNotFoundException
│   │   ├── repository/      # Spring Data JPA Repositories
│   │   ├── security/        # JwtService, JwtAuthenticationFilter, CustomUserDetailsService
│   │   ├── service/         # Service interfaces & implementations (ETA, Tracking, Trips, etc.)
│   │   └── util/            # GeoUtils (Haversine distance & ETA calculation)
│   └── src/main/resources/
│       ├── application.properties
│       └── application-dev.properties
├── frontend/
│   ├── public/              # Static assets (hero-bus.jpg)
│   └── src/
│       ├── components/      # Navbar, Footer, HeroSection, TransitLogo, ProtectedRoute
│       ├── context/         # AuthContext (JWT auth + role routing)
│       ├── pages/           # LandingPage, RoutesPage, PassengerDashboard, DriverDashboard, AdminDashboard, Login, Register
│       ├── services/        # api.js (Axios + JWT interceptor), websocket.js (STOMP/SockJS client)
│       ├── App.jsx
│       └── index.css
└── docker-compose.yml
```

---

## Default Demo Accounts

Seeded automatically on startup via `DataInitializer`:

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@smarttransit.com` | `Admin@123` |
| **Driver** | `driver1@smarttransit.com` | `Driver@123` |
| **Passenger** | `passenger@smarttransit.com` | `Pass@123` |

Seeded sample fleet data:
- **Route:** `R-335E` (`Majestic Central` → `ITPB Whitefield`, 4 stops)
- **Bus:** `KA-01-F-2026` (assigned to `driver1@smarttransit.com` and `R-335E`)

---

## Getting Started

### Option 1: Local Development

#### Prerequisites
- **Java 21+** (JDK)
- **Node.js 18+** and **npm**
- *(Optional)* **MySQL 8.0** if running with `spring.profiles.active=mysql` (default `dev` profile runs zero-config in-memory H2 in MySQL mode)

#### 1. Start the Backend (`http://localhost:8080`)
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```
Verify backend health: `http://localhost:8080/api/health`

#### 2. Start the Frontend (`http://localhost:5173`)
```powershell
cd frontend
npm install
npm run dev
```
Open **`http://localhost:5173/`** in your browser.

---

### Option 2: Docker Compose (Full Stack + MySQL)

```powershell
docker compose up --build
```
- **Frontend:** `http://localhost`
- **Backend API:** `http://localhost:8080`
- **MySQL:** `localhost:3306`

---

## REST API & WebSocket Overview

### Core REST Endpoints
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- **Admin:** `GET /api/admin/stats`, `GET/POST/PUT/DELETE /api/admin/drivers`
- **Buses:** `GET/POST/PUT/DELETE /api/buses`, `POST /api/buses/{id}/assign-driver/{driverId}`, `POST /api/buses/{id}/assign-route/{routeId}`
- **Routes & Stops:** `GET/POST/PUT/DELETE /api/routes`, `GET/POST/PUT/DELETE /api/stops`
- **Trips & Driver:** `GET/POST /api/trips`, `POST /api/trips/{id}/start`, `POST /api/trips/{id}/end`, `GET /api/driver/assigned-bus`, `GET /api/driver/active-trip`, `GET /api/driver/trips`
- **Tracking & Passenger:** `POST /api/tracking/location`, `GET /api/passenger/routes/search`, `GET /api/passenger/routes/{routeId}/buses`, `GET /api/passenger/buses/{busId}/eta`

### WebSocket STOMP Topics
- **Endpoint:** `/ws` (SockJS) and `/ws-raw`
- **Broadcasts:** `/topic/bus/{busId}`, `/topic/bus/{busId}/status`, `/topic/trip/{tripId}`, `/topic/buses/live`, `/topic/trips`

---

## End-to-End Quick Test Flow

1. Open **`http://localhost:5173/login`** and sign in with **Driver** (`driver1@smarttransit.com` / `Driver@123`).
2. Click **Start Trip** on the Driver Dashboard (keep **Demo GPS Mode** enabled for simulated movement along `R-335E`).
3. Open a second browser tab at **`http://localhost:5173/passenger`** and select route `R-335E`.
4. Watch the bus move live on the map with real-time speed and stop ETA updates without refreshing the page.
