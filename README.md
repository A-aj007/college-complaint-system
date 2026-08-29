# 🏛️ CampusPulse — College Complaint Management System

> A modern, full-stack college facility complaint management and resolution platform with real-time tracking, role-based workflows, interactive messenger communication, and feedback rating.

---

### 🌐 Live Deployment & Links

| Service | Platform | Live URL |
|---|:---:|---|
| **Frontend Web App** | ⚡ **Vercel** | [https://college-complaint-system-seven.vercel.app](https://college-complaint-system-seven.vercel.app) |
| **Backend REST API** | 🚀 **Render** | [https://college-complaint-api-fbm4.onrender.com](https://college-complaint-api-fbm4.onrender.com) |
| **API Health Check** | 🩺 **Live** | [https://college-complaint-api-fbm4.onrender.com/api/health](https://college-complaint-api-fbm4.onrender.com/api/health) |
| **Database** | 🍃 **MongoDB Atlas** | Cloud Cluster (`cluster0.ke2bbsu.mongodb.net`) |
| **Source Code** | 🐙 **GitHub** | [https://github.com/A-aj007/college-complaint-system](https://github.com/A-aj007/college-complaint-system) |

---

### 🛠️ Technology Stack at a Glance

| Layer | Technologies & Frameworks |
|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS, React Router v6, Zustand, Lucide React, Axios, Canvas Confetti |
| **Backend** | Node.js (ES Modules), Express.js, Socket.IO, Multer, Helmet, CORS, express-validator |
| **Database** | MongoDB Atlas Cloud Database, Mongoose ODM |
| **Authentication** | JSON Web Tokens (JWT), bcryptjs password hashing |
| **Deployment** | Vercel (Frontend SPA), Render (Backend API), MongoDB Atlas (Cloud Database) |

---

# 1. Project Name

# 🏛️ CampusPulse — College Complaint Management System

---

# 2. Problem Statement

In educational institutions, managing facility maintenance (classrooms, Wi-Fi, laboratories, electrical systems, hostel amenities, cleanliness, etc.) is frequently plagued by:
- **Lack of Transparency:** Students submit complaints through informal channels (emails, paper registers, verbal reports) with no visibility into status or assigned personnel.
- **Delayed Resolutions:** Administration lacks unified real-time dashboards to prioritize emergencies, distribute workload across departments, and track staff accountability.
- **Poor Communication:** No direct two-way feedback loop exists between students and field engineers regarding progress updates, resolution proof, or service satisfaction ratings.

**CampusPulse solves this problem** by providing an end-to-end digital lifecycle: from instant student complaint lodging with photo proof, automated admin assignment and prioritization, to staff resolution and student star-rating reviews—backed by real-time Socket.IO synchronization.

---

# 3. Features

### ⭐ Core Must-Have Features
- **User Authentication & Authorization:**
  - Secure student, staff, and admin registration and login using JWT and `bcryptjs` password hashing.
  - Role-based route guards and protected API endpoints.
  - 1-click test credential auto-fill for quick evaluation.
- **Student Dashboard:**
  - Personalized metrics (Total Submitted, Pending, In Progress, Resolved).
  - Recent ticket timeline tracking with visual progress indicators.
- **Complaint Submission & Categorization:**
  - 12 comprehensive college categories: *Classroom, Laboratory, Wi-Fi / Internet, Hostel, Library, Infrastructure, Electrical, Cleanliness, Transport, Security, Canteen, Other*.
  - Detailed multi-line issue descriptions with character limit validation.
  - Exact location tracking (Block, Floor, Room number).
  - Multi-file image and document attachments via Multer (up to 5MB).
- **6-Stage Lifecycle Status Tracking:**
  - `Submitted` ➔ `Under Review` ➔ `Assigned` ➔ `In Progress` ➔ `Resolved` ➔ `Closed`.
  - Visual, animated progress stepper with timestamps and action logs.
- **Admin Control Center & Dashboard:**
  - Real-time campus KPI counters and emergency alert cards.
  - Category-wise distribution charts and department workload analytics.
  - Master complaint registry with multi-parameter filtering and search.
  - Modal workflows for department assignment, staff delegation, and priority escalation (`Low`, `Medium`, `High`, `Critical`).
- **Staff Maintenance Workspace:**
  - Dedicated queue for assigned tasks, department queues, and all-campus visibility toggle.
  - Status updates, work-in-progress notes, and resolution submission with verification proof attachments.
- **Search & Multi-Filter Engine:**
  - Full-text keyword search across titles, ticket IDs (`CMP-YYYY-XXXX`), locations, and descriptions.
  - Instant dropdown filters for Status, Category, Priority, and Department.
- **CRUD & Complete RESTful API:**
  - Comprehensive endpoints for Authentication, Complaints, Departments, Staff Roster, Analytics, and Notifications.
- **Database Persistence:**
  - Scalable MongoDB cloud database with Mongoose schemas, audit logs, and automated sequential ID generation.

### 🎁 Bonus & Value-Added Features
- **💬 Real-Time Messenger Discussion:** Two-way live chat between students, staff, and admins with avatar tags, role badges, and internal staff-only notes.
- **⭐ 1–5 Star Rating & Review System:** Students evaluate completed maintenance with celebration confetti upon resolution.
- **🔔 Live In-App Notification Center:** Real-time push alerts via Socket.IO for new tickets, assignments, status changes, and incoming remarks.
- **🌓 Dark Mode / Light Mode:** Modern glassmorphic theme toggle with system memory persistence.
- **🌱 Automated Database Seeder:** Pre-populates realistic college data, staff engineers, departments, and tickets with full historical audit trails.

---

# 4. Technology Stack

| Layer | Technologies / Tools | Description |
|---|---|---|
| **Frontend** | React 18, Vite | High-performance Single Page Application (SPA) |
| **Styling & UI** | Tailwind CSS, Lucide React, Glassmorphism | Custom design tokens, dark/light theme, modern iconography |
| **State Management** | Zustand | Lightweight, reactive client stores for Auth, Complaints, and Notifications |
| **HTTP Client** | Axios | Configured with JWT request and response interceptors |
| **Backend** | Node.js (ES Modules), Express.js | Modular MVC REST API server architecture |
| **Database** | MongoDB Atlas & Mongoose ODM | Cloud-hosted document database |
| **Real-Time Engine** | Socket.IO | Bi-directional WebSocket channels for instant updates |
| **File Handling** | Multer | Secure server-side disk storage and file type validation |
| **Security** | Helmet, CORS, express-validator, express-rate-limit, bcryptjs | Industry-standard API hardening and password hashing |
| **Visual Effects** | Canvas Confetti | Celebration confetti animations upon rating resolutions |

---

# 5. Screenshots

| Screen | Description |
|---|---|
| **Landing & Auth Page** | Glassmorphic welcome portal with 1-click test credential auto-fill for Admin, Staff, and Student accounts. |
| **Student Dashboard** | KPI overview cards, active tickets stepper, quick complaint lodging CTA, and unread notification bell. |
| **Complaint Lodging Form** | Interactive 12-category grid, priority selector, location input, and drag-and-drop image uploader. |
| **Ticket Details & Chat** | 6-stage status timeline, resolution proof card, and real-time interactive messenger discussion thread. |
| **Admin Control Center** | High-level campus metrics, department workload cards, category breakdown, and staff delegation modals. |
| **Staff Maintenance Workspace** | Assigned task queue, progress status updater, and proof upload modal upon resolving tickets. |

---

# 6. Live Demo

- 🌐 **Frontend Application (Vercel):** [https://college-complaint-system-seven.vercel.app](https://college-complaint-system-seven.vercel.app)

---

# 7. Backend

- 📡 **Backend API (Render):** [https://college-complaint-api-fbm4.onrender.com](https://college-complaint-api-fbm4.onrender.com)
- 🩺 **Health Check Endpoint:** [https://college-complaint-api-fbm4.onrender.com/api/health](https://college-complaint-api-fbm4.onrender.com/api/health)

---

# 8. Setup Instructions

Follow these steps to run the application locally on your computer:

### 1. Prerequisites
- **Node.js** (v18.0.0 or higher) - [Download Node.js](https://nodejs.org/)
- **npm** (v9.0.0 or higher)
- **MongoDB Atlas** account or a local MongoDB instance running on port `27017`.

---

### 2. Clone and Install Dependencies

```bash
# Clone the repository
git clone https://github.com/A-aj007/college-complaint-system.git
cd "college-complaint-system"

# Install all dependencies across root, server, and client
npm run install:all
```

---

### 3. Configure Environment Variables

Create `.env` files in both `server/` and `client/` directories:

```bash
# Backend configuration
cp server/.env.example server/.env

# Frontend configuration
cp client/.env.example client/.env
```

---

### 4. Seed Initial Database Data

Populate the database with sample college departments, admin users, maintenance staff, students, and active complaint tickets:

```bash
npm run seed
```

#### Pre-configured Test Accounts:
- 👑 **Admin:** `admin@college.edu` / `Admin@123`
- 🛠️ **Staff (IT):** `staff.it@college.edu` / `Staff@123`
- 🛠️ **Staff (Electrical):** `staff.electrical@college.edu` / `Staff@123`
- 🛠️ **Staff (Hostel):** `staff.hostel@college.edu` / `Staff@123`
- 🎓 **Student:** `student@college.edu` / `Student@123`

---

### 5. Run the Application Locally

Start both the backend server and frontend client concurrently:

```bash
npm run dev
```

- 🌐 **Frontend Client:** [http://localhost:5173](http://localhost:5173)
- 📡 **Backend API Server:** [http://localhost:5001](http://localhost:5001)

---

# 9. Environment Variables

### Backend Environment Variables (`server/.env`)

| Variable Name | Required | Description | Example / Default |
|---|:---:|---|---|
| `PORT` | Yes | Port on which the Express server listens | `5001` |
| `NODE_ENV` | Yes | Runtime environment mode | `development` / `production` |
| `MONGO_URI` | Yes | MongoDB Atlas or local MongoDB connection string | `mongodb+srv://<user>:<password>@cluster0.xxx.mongodb.net/college_complaint_system` |
| `JWT_SECRET` | Yes | Secret key used for signing and verifying JWT tokens | `your_super_secret_jwt_key` |
| `JWT_EXPIRES_IN` | Yes | Token validity duration | `7d` |
| `CLIENT_URL` | Yes | Allowed frontend origin URL(s) for CORS and Socket.IO | `https://college-complaint-system-seven.vercel.app,http://localhost:5173` |
| `MAX_FILE_SIZE` | Yes | Maximum file upload size in bytes | `5242880` (5MB) |
| `UPLOAD_PATH` | Yes | Relative folder for storing uploaded attachments | `uploads/` |

---

### Frontend Environment Variables (`client/.env`)

| Variable Name | Required | Description | Example / Default |
|---|:---:|---|---|
| `VITE_API_URL` | Yes | Backend REST API base URL | `https://college-complaint-api-fbm4.onrender.com/api` |
| `VITE_SOCKET_URL` | Yes | Socket.IO server base URL for real-time connection | `https://college-complaint-api-fbm4.onrender.com` |

---

## 📄 License
This project is licensed under the MIT License.
