# 🚀 Production Deployment Guide: Render (Backend) + Vercel (Frontend)

This guide walks you through deploying the **CampusPulse — College Complaint Management System** step-by-step.

---

## 📑 Table of Contents
1. [Phase 1: Push Code to GitHub](#phase-1-push-code-to-github)
2. [Phase 2: Deploy Backend to Render](#phase-2-deploy-backend-to-render)
3. [Phase 3: Deploy Frontend to Vercel](#phase-3-deploy-frontend-to-vercel)
4. [Phase 4: Connect Frontend & Backend](#phase-4-connect-frontend--backend)
5. [Phase 5: Verification & Testing Checklist](#phase-5-verification--testing-checklist)
6. [Troubleshooting & FAQs](#troubleshooting--faqs)

---

## Phase 1: Push Code to GitHub

### Step 1.1: Initialize Git and Stage Files
Open your terminal in the project root (`/Users/amitanandjadhav/Documents/Self Project`) and run:

```bash
# 1. Initialize git repository
git init

# 2. Check that .env files are properly ignored (they should NOT appear in green)
git status

# 3. Add all files to staging
git add .

# 4. Commit changes
git commit -m "Initial commit - College Complaint Management System"
```

### Step 1.2: Create a New GitHub Repository
1. Go to [GitHub](https://github.com/new) and create a new repository (e.g., `college-complaint-system`).
2. Keep it **Public** or **Private** (do not check "Initialize with README", as we already have one).

### Step 1.3: Push to GitHub
Run the following commands in your terminal (replace `<your-username>` with your actual GitHub username):

```bash
git branch -M main
git remote add origin https://github.com/<your-username>/college-complaint-system.git
git push -u origin main
```

---

## Phase 2: Deploy Backend to Render

### Step 2.1: Create a Web Service on Render
1. Log in or sign up at [Render.com](https://render.com).
2. On your Dashboard, click **New +** ➔ Select **Web Service**.
3. Choose **Build and deploy from a Git repository** ➔ Click **Next**.
4. Connect your GitHub account and select your `college-complaint-system` repository.

### Step 2.2: Configure Web Service Settings
Fill in the following deployment parameters:

| Setting | Value |
|---|---|
| **Name** | `college-complaint-api` *(or any preferred name)* |
| **Region** | Choose the closest region (e.g., *Singapore / Frankfurt / Oregon*) |
| **Branch** | `main` |
| **Root Directory** | `server` ⚠️ *(Important: do not leave blank)* |
| **Runtime** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` |
| **Instance Type** | `Free` |

---

### Step 2.3: Add Environment Variables on Render
Scroll down to the **Environment Variables** section and click **Add Environment Variable** for each of the following:

| Key | Value | Notes |
|---|---|---|
| `NODE_ENV` | `production` | Enables production mode |
| `MONGO_URI` | `mongodb+srv://amitjadhav1121_db_user:EyytFE4cMCY4aMfb@cluster0.ke2bbsu.mongodb.net/college_complaint_system?retryWrites=true&w=majority&appName=Cluster0` | Your MongoDB Atlas connection string |
| `JWT_SECRET` | `college_complaint_jwt_super_secret_key_2026` | Secure random secret for JWT authentication |
| `JWT_EXPIRES_IN` | `7d` | Token validity period |
| `CLIENT_URL` | `http://localhost:5173` | *(Temporary: You will update this with your Vercel URL in Phase 4)* |
| `MAX_FILE_SIZE` | `5242880` | 5 MB upload limit |
| `UPLOAD_PATH` | `uploads/` | Uploads directory |

### Step 2.4: Deploy Backend
1. Click **Deploy Web Service**.
2. Wait 1–2 minutes for Render to install dependencies and boot the Express + Socket.IO server.
3. Once the status shows **Live**, copy your public backend URL from the top left corner (e.g., `https://college-complaint-api.onrender.com`).
4. Test the health check endpoint in your browser:  
   `https://college-complaint-api.onrender.com/api/health`  
   *(Expected response: `{"status":"ok", ...}`)*

---

## Phase 3: Deploy Frontend to Vercel

### Step 3.1: Import Project in Vercel
1. Log in or sign up at [Vercel.com](https://vercel.com).
2. On your Dashboard, click **Add New...** ➔ Select **Project**.
3. Connect your GitHub account and import your `college-complaint-system` repository.

### Step 3.2: Configure Project Settings
In the configuration screen:

1. **Framework Preset:** `Vite` (auto-detected).
2. **Root Directory:** Click **Edit** ➔ Select **`client`** ➔ Click **Continue**. ⚠️ *(Crucial)*

### Step 3.3: Add Environment Variables in Vercel
Expand the **Environment Variables** section and add:

| Key | Value | Example |
|---|---|---|
| `VITE_API_URL` | `<YOUR_RENDER_BACKEND_URL>/api` | `https://college-complaint-api.onrender.com/api` |
| `VITE_SOCKET_URL` | `<YOUR_RENDER_BACKEND_URL>` | `https://college-complaint-api.onrender.com` |

*(Make sure there is **no trailing slash** at the end of the URL).*

### Step 3.4: Deploy Frontend
1. Click **Deploy**.
2. Vercel will install packages, run `vite build`, and publish your Single Page App.
3. Once complete, click **Continue to Dashboard** or visit your live domain (e.g., `https://college-complaint-system.vercel.app`).

---

## Phase 4: Connect Frontend & Backend

Now that your frontend has a live Vercel domain:

1. Copy your live Vercel URL (e.g., `https://college-complaint-system.vercel.app`).
2. Go back to your [Render Dashboard](https://dashboard.render.com).
3. Open your `college-complaint-api` Web Service ➔ Click **Environment** on the left sidebar.
4. Edit the `CLIENT_URL` variable:
   - **Key:** `CLIENT_URL`
   - **Value:** `https://college-complaint-system.vercel.app` *(or comma-separated if multiple: `https://college-complaint-system.vercel.app,http://localhost:5173`)*
5. Click **Save Changes**. Render will automatically redeploy with the updated CORS policy in under 30 seconds.

---

## Phase 5: Verification & Testing Checklist

Test the deployed application across all three user roles:

| Test Item | Action | Expected Result |
|---|---|---|
| **1. Health Check** | Visit `https://<render-url>/api/health` | Returns `{"status":"ok"}` |
| **2. Admin Login** | Log in with `admin@college.edu` / `Admin@123` | Lands on Admin Dashboard with live stats & department list |
| **3. Student Login** | Log in with `student@college.edu` / `Student@123` | Lands on Student Dashboard |
| **4. Ticket Submission** | Submit a new complaint with an image attachment | Ticket receives ID `CMP-2026-XXXX` and appears on student list |
| **5. Live Chat** | Post a remark in the ticket discussion thread | Message delivers and appears instantly |
| **6. Staff Resolution** | Log in as `staff.it@college.edu` / `Staff@123` and mark ticket **Resolved** | Status updates to Resolved with proof |
| **7. Student Feedback** | In student account, rate resolution 1–5 stars | Confetti celebration triggers and rating saves |

---

## Troubleshooting & FAQs

### 1. Refreshing a page on Vercel gives 404
- **Cause:** React Router SPA routes (e.g., `/complaints/CMP-2026-0001`) need URL rewrites.
- **Solution:** Already handled by [`client/vercel.json`](file:///Users/amitanandjadhav/Documents/Self%20Project/client/vercel.json) in your project.

### 2. CORS error in browser console (`blocked by CORS policy`)
- **Cause:** Render backend's `CLIENT_URL` does not match the exact Vercel frontend URL.
- **Solution:** Verify `CLIENT_URL` in the Render Environment Variables tab matches your Vercel domain (with `https://` and without trailing slash).

### 3. Render Free Tier Sleep / Cold Start
- **Note:** Render's free tier spins down the backend after 15 minutes of inactivity. The first API request may take ~30–50 seconds to wake up. Once awake, it responds instantly.
