# MediBook – Smart Hospital Appointment & Management System

## 🚀 Quick Start

### Step 1 — Add your MongoDB URL

Open `server/.env` and replace the placeholder:
```
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/medibook
```

### Step 2 — Start the Backend
```bash
cd server
npm run dev
```
Server runs at **http://localhost:5000**  
✅ Mock data is seeded automatically on first run.

### Step 3 — Start the Frontend
```bash
cd client
npm run dev
```
App opens at **http://localhost:5173**

---

## 🔑 Demo Login Credentials

| Role    | Email                  | Password   |
|---------|------------------------|------------|
| Admin   | admin@medibook.com     | admin123   |
| Doctor  | doctor@medibook.com    | doctor123  |
| Patient | patient@medibook.com   | patient123 |

---

## 📁 Project Structure

```
ook/
├── server/          # Express + Node.js backend
│   ├── models/      # Mongoose schemas
│   ├── controllers/ # Business logic
│   ├── routes/      # API routes
│   ├── middleware/  # JWT auth, file upload
│   ├── utils/       # Seeder (mock data)
│   └── uploads/     # Uploaded files
└── client/          # React (Vite) frontend
    └── src/
        ├── pages/
        │   ├── auth/    # Login, Register, ForgotPassword
        │   ├── patient/ # Dashboard, FindDoctors, Appointments...
        │   ├── doctor/  # Dashboard, Appointments, Slots...
        │   └── admin/   # Dashboard, Doctors, Revenue...
        ├── components/  # Sidebar, ProtectedRoute
        ├── context/     # AuthContext
        └── services/    # Axios API client
```

## 🌟 Features

**Telemedicine** — Real-time Video Consultations via Jitsi Meet, auto-generated meeting links.  
**Patient** — Book/cancel/reschedule appointments, pay online, Video Consultations, download prescriptions (PDF), give feedback.  
**Doctor** — Manage slots, approve/reject appointments, Video Consultations, write professional digital prescriptions, view earnings and reviews.  
**Admin** — Approve doctors, block users, view comprehensive revenue and appointment charts.
