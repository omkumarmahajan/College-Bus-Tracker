# 🚌 College Bus Tracker
### A MERN Stack Based College Bus Management & Real-Time Tracking System

> **Zero-Cost Transit Management Solution** built with **MongoDB**, **Express.js**, **React.js**, **Node.js**, and **Socket.IO**. Designed for college transportation logistics with live sequenced stop updates, ETA calculation, and role-based portals for Students, Drivers, and Administrators.

---

## 📌 Project Highlights

- **₹0 Cost – Completely Free to Run**: No Google Maps API, No Mapbox API, and No GPS API costs. Uses custom SVG route visualizers and predefined sequenced college stops.
- **Real-Time Live Updates**: Built with **Socket.IO** so students receive live bus location changes, stop arrivals, and delay notices without ever refreshing their browser.
- **Role-Based Access Control (RBAC)**: Secure JWT authentication with customized dashboards for **Student**, **Driver**, and **Administrator**.
- **1-Click Viva Demo**: Built-in quick login buttons on the sign-in screen to instantly demonstrate Student, Driver, and Admin perspectives to examiners.
- **Zero-Config Resilient Datastore**: Connects automatically to local/cloud MongoDB via Mongoose, with an intelligent built-in fallback store with seed data so it runs immediately on any evaluation machine with zero setup barriers.

---

## 🛠️ Technology Stack

| Layer | Technology | Details |
|---|---|---|
| **Frontend** | React.js (Vite) | Responsive Single-Page Application |
| **Styling** | Modern Vanilla CSS | Glassmorphism, animations, transit color tokens |
| **Real-Time** | Socket.IO Client | Bidirectional event listener |
| **Icons** | Lucide React | Modern transit & dashboard iconography |
| **Backend** | Node.js & Express.js | REST APIs & WebSocket Server |
| **Database** | MongoDB / Mongoose | Flexible NoSQL Document Storage |
| **Security** | JWT + bcryptjs | Encrypted passwords & stateless bearer tokens |

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js** (v18 or higher recommended)
- **npm** (comes with Node.js)

### 2. Run the Complete Project
To launch both the backend server (Port 5000) and frontend client (Port 5173) together:

```bash
# In the project root directory
npm start
```
*(Or run `node run-all.js`)*

### 3. Open in Browser
Visit **[http://localhost:5173](http://localhost:5173)** in your browser!

---

## 🔑 Demo Login Accounts

You can either click the **1-Click Viva Demo** buttons on the login screen or enter these credentials manually:

| Role | Email | Password | Assigned Bus / Details |
|---|---|---|---|
| **Student** | `student@college.edu` | `student123` | Omkumar Mahajan (CS) — Assigned to **BUS-01** |
| **Student 2** | `student2@college.edu` | `student123` | Priya Sharma (IT) — Assigned to **BUS-02** |
| **Driver 1** | `driver1@college.edu` | `driver123` | Rahul Patil — Assigned to **BUS-01** |
| **Driver 2** | `driver2@college.edu` | `driver123` | Suresh Shinde — Assigned to **BUS-02** |
| **Administrator** | `admin@college.edu` | `admin123` | Campus Transport Authority (Full Fleet Control) |

---

## 📱 User Roles & Capabilities

### 👨‍🎓 1. Student Dashboard
- **My Bus Snapshot**: Current status (`Running`, `Delayed`, `Not Started`, `Completed`), current stop, next stop, and ETA in minutes.
- **Interactive Route Visualizer**: Dynamic linear SVG transit map highlighting completed stations, glowing current location, and upcoming countdowns.
- **Bus Timetable**: Morning and evening shift departure/arrival times.
- **Fleet Switcher**: View and track any other bus running across campus.
- **Live Notifications**: Instant Socket.IO popups for trip departures, delays, and campus announcements.

### 🚌 2. Driver Cockpit
- **Assigned Bus Console**: Overview of vehicle and route stations.
- **Touch-Friendly Trip Controls**:
  - `[▶ Start Bus Trip]`: Begins the morning/evening run.
  - `[⏭ Reached Next Stop]`: Automatically moves current location to the next station, updates the database, and emits real-time updates to all student screens.
  - `[⚠️ Report Delay]`: Modal with quick buttons (+5m, +10m, +15m) and reason selection (traffic, rain, diversions).
  - `[🏁 End Trip]`: Concludes the trip with completion telemetry.
- **Passenger Occupancy Counter**: Adjust boarded students with `[+]` and `[-]`.
- **Stop Checklist**: Sequenced list of route stops with checkmarks as each stop is reached.

### 🛡️ 3. Administrator Console
- **Fleet Monitor**: Live status of all buses, active trips, and delay alerts.
- **Bus Management**: Full CRUD to add, edit, or delete buses, assign drivers, and bind routes.
- **Route & Stop Management**: Define custom transit routes, sequence order, and inter-stop travel intervals.
- **Driver Roster**: Manage driver licenses, contact phone numbers, and vehicle assignments.
- **Timetable Schedules**: Set morning/evening departure times and active days.
- **Live Announcement Broadcaster**: Send urgent alerts that immediately display across all student dashboards.
- **1-Click Demo Reset**: Reset all changes back to fresh demonstration seed data at any time during presentation.

---

## 📂 Project Structure

```text
Project Based Learning/
│
├── client/                     # React + Vite Frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx          # Real-time sync badge, role quick-switch, alerts
│   │   │   ├── RouteVisualizer.jsx # Custom SVG linear transit map
│   │   │   ├── BusCard.jsx         # Vehicle occupancy and ETA preview card
│   │   │   └── LiveToast.jsx       # Floating Socket.IO notification cards
│   │   ├── context/
│   │   │   ├── AuthContext.jsx     # JWT state, auto-login, quick-switch
│   │   │   └── SocketContext.jsx   # Live WebSocket client & event dispatcher
│   │   ├── pages/
│   │   │   ├── Login.jsx           # Viva quick-login & credential authentication
│   │   │   ├── Register.jsx        # Student registration with route selection
│   │   │   ├── student/            # Student Dashboard
│   │   │   ├── driver/             # Driver Cockpit with touch controls
│   │   │   └── admin/              # Administrator Fleet Command
│   │   ├── services/
│   │   │   └── api.js              # REST API client
│   │   ├── App.jsx                 # App routing & providers
│   │   ├── index.css               # Vanilla CSS design system tokens
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
│
├── server/                     # Node.js + Express + Socket.IO Backend
│   ├── config/
│   │   └── db.js                   # Mongoose connection + zero-config fallback
│   ├── controllers/
│   │   ├── authController.js       # Register, Login, Profile, Users
│   │   ├── busController.js        # Bus CRUD, StartTrip, AdvanceStop, ReportDelay
│   │   ├── routeController.js      # Route creation & stop sequencing
│   │   ├── stopController.js       # Predefined stop registry
│   │   ├── scheduleController.js   # Morning/evening timetable
│   │   ├── announcementController.js# Real-time notices
│   │   └── statsController.js      # Fleet metrics & demo reset
│   ├── data/
│   │   └── store.js                # Seed data & resilient persistence store
│   ├── middleware/
│   │   └── authMiddleware.js       # JWT validation & role authorization
│   ├── models/
│   │   ├── User.js                 # User schema (Student, Driver, Admin)
│   │   ├── Bus.js                  # Bus schema & trip status
│   │   ├── Route.js                # Route schema with sequential stops
│   │   ├── Stop.js                 # Stop schema with travel intervals
│   │   ├── Schedule.js             # Timetable schema
│   │   ├── Announcement.js         # Notice schema
│   │   └── index.js                # Dynamic model resolution
│   ├── routes/                     # Express REST endpoints
│   ├── server.js                   # Express server & Socket.IO server
│   ├── .env                        # Configuration (PORT, MONGO_URI, JWT_SECRET)
│   └── package.json
│
├── run-all.js                  # Single script to launch server + client
├── package.json                # Root orchestration package
└── README.md                   # Complete project documentation
```

---

## 🎯 Viva Questions & Answers

### Q1: Why did you choose the MERN stack for this project?
**Answer:**
> "The MERN stack allows unified JavaScript development across frontend and backend. React provides an interactive and reactive Single-Page Application (SPA) UI, Node.js and Express handle lightweight, non-blocking asynchronous REST APIs and WebSockets, and MongoDB provides a flexible document model well-suited for transit routes with nested sequential stops."

### Q2: Why didn't you use the Google Maps API?
**Answer:**
> "A core objective was to build a zero-cost system without external paid API keys, credit card requirements, or rate limits. We developed our own custom SVG-based linear route visualizer in React and CSS. This makes the college transit system 100% independent and free forever."

### Q3: Is this real GPS tracking?
**Answer:**
> "The current version uses predefined sequential stops and driver-assisted status updates. When the driver departs or reaches each designated stop, they tap 'Reached Next Stop', which updates MongoDB and broadcasts the exact stop and recalculated ETA to students in real-time via Socket.IO. Hardware GPS or mobile geolocation can be integrated as a future expansion."

### Q4: How does Socket.IO work in this application?
**Answer:**
> "Socket.IO maintains a persistent WebSocket connection between the Express server and connected student clients. When a driver reports a delay or reaches a stop, the server emits an event (e.g. `bus_updated`, `stop_reached`). Connected student clients immediately update the route progress bar and ETA display without reloading the webpage."

### Q5: How is security handled?
**Answer:**
> "We implement industry-standard authentication with JSON Web Tokens (JWT) signed with a secret key and passwords hashed using bcrypt (10 salt rounds). Route access is guarded on the backend via Express middleware (`requireAuth`, `requireRole`) and on the frontend with protected role views."

---

## 📄 License
This project was developed for academic project-based learning and demonstration. Distributed under the MIT License.
