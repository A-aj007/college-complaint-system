# **College Complaint Management System**

## **1. Project Overview & Tech Stack**

### **Project Overview**
Build a full-stack **College Complaint Management System** that allows students to submit complaints related to college facilities such as classrooms, laboratories, Wi-Fi, hostel, infrastructure, cleanliness, transport, etc.

Students can track their complaints, while admins can review, assign, update, and resolve complaints.

**Workflow:**

**Student → Submit Complaint → Admin Review → Assign Staff/Department → In Progress → Resolved → Closed**

### **Tech Stack**

- **Frontend:** React.js, Vite, Tailwind CSS, React Router, Axios, Zustand
- **Backend:** Node.js, Express.js, MongoDB, Mongoose
- **Authentication:** JWT, bcryptjs
- **File Upload:** Multer
- **Validation/Security:** express-validator, helmet, cors, express-rate-limit
- **Optional:** Socket.IO for real-time notifications

---

# **2. Authentication & Roles**

### Authentication

- Student registration and login
- Admin login
- JWT-based authentication
- Protected routes
- `/api/auth/me`
- Password hashing using bcrypt
- Logout

### Roles

**Student**
- Submit complaints
- View own complaints
- Track status
- View resolution
- Give feedback

**Admin**
- View all complaints
- Assign department/staff
- Change priority/status
- Add comments
- Resolve complaints
- View statistics

**Staff**
- View assigned complaints
- Update progress
- Add comments
- Mark complaints as resolved

---

# **3. Complaint Management**

Students can submit:

- Complaint title
- Category
- Description
- Location
- Priority
- Image/file attachment

### Categories

```text
Classroom
Laboratory
Wi-Fi / Internet
Hostel
Library
Infrastructure
Electrical
Cleanliness
Transport
Security
Canteen
Other
```

### Priority

```text
Low
Medium
High
Critical
```

### Status

```text
Submitted
Under Review
Assigned
In Progress
Resolved
Closed
```

---

# **4. Database Collections**

### Users

```text
name
email
password
role
studentId
phone
lastLogin
```

### Complaints

```text
complaintId
title
description
category
location
priority
status
student
department
assignedStaff
attachments
resolutionDetails
createdAt
updatedAt
```

### Departments

```text
name
description
head
staff
isActive
```

### ComplaintHistory

```text
complaintId
action
previousStatus
newStatus
performedBy
comment
createdAt
```

### Notifications

```text
user
complaint
title
message
isRead
createdAt
```

### Feedback

```text
complaintId
studentId
rating
comment
createdAt
```

---

# **5. API Endpoints**

### Authentication

```http
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
POST /api/auth/logout
```

### Complaints

```http
GET    /api/complaints
POST   /api/complaints
GET    /api/complaints/:id
PUT    /api/complaints/:id
DELETE /api/complaints/:id

PUT /api/complaints/:id/assign
PUT /api/complaints/:id/status
PUT /api/complaints/:id/priority
POST /api/complaints/:id/comments
PUT /api/complaints/:id/resolve
PUT /api/complaints/:id/close
```

### Dashboard

```http
GET /api/dashboard/student
GET /api/dashboard/admin
```

### Notifications

```http
GET /api/notifications
PUT /api/notifications/:id/read
```

---

# **6. Frontend Pages**

```text
/
├── /login
├── /register
├── /dashboard
├── /complaints
├── /complaints/create
├── /complaints/:id
├── /notifications
├── /profile
│
└── /admin
    ├── /dashboard
    ├── /complaints
    ├── /departments
    └── /staff
```

### Dashboard

**Student:**
- Total complaints
- Pending
- In Progress
- Resolved
- Recent complaints

**Admin:**
- Total complaints
- Pending complaints
- Critical complaints
- Resolved complaints
- Department/category statistics

---

# **7. Folder Structure**

### Frontend

```text
client/src/
├── components/
├── pages/
├── store/
├── services/
├── hooks/
├── utils/
├── App.jsx
└── main.jsx
```

### Backend

```text
server/src/
├── config/
├── routes/
├── controllers/
├── services/
├── middleware/
├── models/
├── utils/
├── app.js
└── server.js
```

---

# **8. Development Phases**

### **Phase 1 — Setup & Authentication**
React, Express, MongoDB, JWT, bcrypt, login/register, protected routes.

### **Phase 2 — Complaint Management**
Complaint submission, categories, priority, file upload, complaint listing/details.

### **Phase 3 — Admin Management**
Admin dashboard, assignment, status/priority updates, departments and staff.

### **Phase 4 — Tracking & Resolution**
Complaint timeline, comments, resolution details, complaint history.

### **Phase 5 — Dashboard & Notifications**
Statistics, charts, notifications, optional Socket.IO.

### **Phase 6 — Testing & Deployment**
API testing, security, responsive UI, MongoDB Atlas and deployment.

---

# **9. Security Requirements**

- Hash passwords using **bcryptjs**
- JWT authentication using `JWT_SECRET`
- Use `helmet`
- Configure CORS using `CLIENT_URL`
- Rate-limit login/register
- Validate requests using `express-validator`
- Validate uploaded files
- Never expose passwords or sensitive data
- Use `.env` for all secrets

---

# **10. Final Expected Outcome**

The final application should allow:

**Student:**  
Register → Login → Submit Complaint → Track Status → View Resolution → Give Feedback

**Admin:**  
Login → View Complaints → Review → Assign Staff → Update Status → Resolve → Monitor Statistics

**Staff:**  
Login → View Assigned Complaints → Work on Issue → Update Progress → Resolve

This will give you a **complete, practical full-stack college project** with authentication, CRUD, REST APIs, MongoDB, role-based access, file upload, complaint tracking, and an admin dashboard.