# BloodBridge — Emergency Donor Network & Broadcast System

A full-stack MERN application for blood donor management and emergency broadcasting.

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+
- **MongoDB** running locally on `mongodb://localhost:27017`

### Step 1 — Start the Backend
```bash
cd backend
npm start
```
Server runs on **http://localhost:5000**

### Step 2 — Start the Frontend
```bash
cd frontend
npm run dev
```
App runs on **http://localhost:5173**

---

## 🔐 Demo Login Credentials

| Role  | Email | Password |
|-------|-------|----------|
| Admin | admin@blooddonor.com | admin123 |
| Donor | donor1@example.com | donor123 |

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔍 Donor Finder | Search donors by blood type, location, availability |
| 🚨 Blood Requests | Create requests with auto geospatial donor matching |
| 📡 Emergency Broadcast | Send SMS/push alerts to donors within radius |
| 📊 Inventory Tracking | Real-time hospital blood bank levels |
| 🗺️ Live Map | Interactive Leaflet map with donor pins |
| 🏅 Blood Tokens | Donation verification certificates |
| 🔔 Real-time Alerts | Socket.io live notifications |
| ⏰ Auto Reminders | Eligible donors auto-notified every 90 days |

## 📦 Tech Stack

- **Frontend**: React + Vite, React Router, Leaflet Maps, Recharts, Socket.io-client
- **Backend**: Node.js, Express.js, Socket.io
- **Database**: MongoDB + Mongoose (with 2dsphere geospatial indexing)
- **Auth**: JWT + bcryptjs
- **Jobs**: node-cron for scheduled donation reminders
