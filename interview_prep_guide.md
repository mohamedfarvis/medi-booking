# MediBook: Interview Preparation & Project Guide 🏥🚀

Use this document to prepare for your interviews. It covers the "Whys", "Hows", and "Whats" of the MediBook project, along with code examples and potential interview questions.

---

## 🎙️ The Project Pitch (Elevator Pitch)
*"MediBook is a comprehensive, full-stack healthcare ecosystem developed to bridge the gap between patients, doctors, and pharmacists in Sri Lanka. It’s not just an appointment system; it’s a living platform that integrates **Telemedicine**, **AI-driven symptom analysis**, **Digital Pharmacy fulfillment (in LKR)**, and **Secure Medical Records**. I built it using the **MERN stack** to ensure scalability, security, and a real-time 'live' user experience."*

---

## 🌟 Core Features & Roles

### 1. Unified Authentication (Live UI)
- **4 Roles**: Patient, Doctor, Pharmacist, Admin.
- **Premium Design**: Split-screen, animated "live" UI with strictly Green/White branding.
- **Security**: JWT-based authentication with role-protected routing.

### 2. The Patient Journey
- **AI Symptom Analyzer**: Smart heuristic tool that maps symptoms to specialties.
- **Digital Booking**: Real-time slot selection and LKR payment flow.
- **Telemedicine**: Integrated video consultations via Jitsi Meet.
- **Medicine Shop**: E-commerce experience linked directly to prescriptions.
- **Health Vitals**: Real-time monitoring of BP, Heart Rate, and more.

### 3. The Professional Dashboard (Doctor/Pharmacist)
- **Doctors**: Manage slots, view patient history (PDF/Images), and conduct video calls.
- **Pharmacists**: Manage medicine inventory, track stock levels, and fulfill orders.

---

## 🤖 AI & Advanced Technical Implementation

### A. AI Symptom Analyzer (Heuristic AI)
The system uses a pattern-matching engine to map user-described symptoms to medical departments.

```javascript
// server/controllers/aiController.js
// Maps keywords to medical specialties
const mapping = {
    'Cardiologist': ['heart', 'chest pain', 'bp'],
    'Dermatologist': ['skin', 'rash', 'itch']
};

// Heuristic matching logic
const recommended = Object.keys(mapping).filter(s => 
    mapping[s].some(kw => input.includes(kw))
);
```

### B. Telemedicine & Live UI
- **Jitsi Integration**: Dynamic generation of secure meeting IDs for appointments.
- **Live Backgrounds**: CSS-animated floating shapes and pulsing glows to create a "Live" app feel.

---

## 📋 System Flow (Step-by-Step)

1. **Patient Discovery**: User searches for a doctor or uses the **AI Symptom Checker**.
2. **Booking**: User selects a specialized slot and pays a fee.
3. **Consultation**: Both parties join a **Video Call** directly from their dashboard.
4. **Fulfillment**: Doctor issues a prescription; Patient orders medicine from the **Medicine Shop**.
5. **Monitoring**: Patient logs vitals and uploads medical records for the doctor to review in the next visit.

---

## ⚙️ Technical Architecture (The "How It Works")

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **Frontend** | React (Vite) | Single Page Application (SPA) for speed. |
| **Backend** | Node.js + Express | REST API and business logic handling. |
| **Database** | MongoDB + Mongoose | Flexible storage for heterogeneous medical data. |
| **Security** | JWT + BcryptJS | Secure token-based access and password hashing. |
| **Assets** | Multer | Handling PDF prescriptions and medical report uploads. |

---

## ❓ Interview Questions & Answers

### 🗣️ HR / General Questions
**Q1: Why did you build this project?**
*A: I wanted to solve the fragmentation in healthcare. Patients usually have their records in one place, their doctor elsewhere, and their pharmacy in a third. MediBook unifies them into one ecosystem.*

**Q2: What was the biggest challenge?**
*A: Balancing the multi-role access control (RBAC). Ensuring a doctor can't see pharmacy inventory and a patient can't access other patients' records while keeping the UI responsive.*

### 🛠️ Technical Questions
**Q1: How do you handle file uploads for prescriptions?**
*A: I used **Multer** on the backend to store files securely in an `uploads` folder and saved the file path in the MongoDB `Appoinment` or `Record` document.*

**Q2: Explain how the AI Symptom Analyzer works.**
*A: It’s a heuristic engine. It tokenizes user input, matches it against a weighted dictionary of medical keywords, and recommends the highest-rated doctors in the matching specialty.*

---

## 🛠️ Key Page Handling (35+ Pages)
- **Role-Based Routing**: Wrapped in a `ProtectedRoute.jsx` component that checks the user's role before rendering.
- **Layout Consistency**: A shared `Sidebar.jsx` and `Layout.jsx` provide a seamless navigation experience without reloading the page.

---

## 🛰️ Major API Endpoints
- `POST /api/auth/login` (Authentication)
- `POST /api/ai/analyze` (AI Logic)
- `GET /api/doctors` (Doctor Search)
- `POST /api/appointments` (Booking)
- `GET /api/pharmacy/medicines` (E-commerce)
