# Campus Lost and Found Portal

**Full Stack Development (FSD-3) – MT2 Practical Examination**

A full-stack university portal built with React, Vite, Express.js, Node.js, and MongoDB (Mongoose) for reporting, browsing, searching, filtering, and managing lost and found items on campus. It also includes a separate **Student Registration REST API** module backed by MongoDB.

## Live Deployment

| Resource | URL |
| --- | --- |
| **Live Frontend (Render Static Site)** | https://fsd3-mt2-qc4e.onrender.com |
| **Live Backend (Render Web Service)** | https://campus-lost-found-backend-e3c1.onrender.com |
| **Health Check API** | https://campus-lost-found-backend-e3c1.onrender.com/api/health |
| **Dashboard API** | https://campus-lost-found-backend-e3c1.onrender.com/api/dashboard |
| **GitHub Repository** | https://github.com/oAnsha/fsd3-mt2 |

**Student Name:** Ansh Ojha  
**Roll Number:** 250320100225

> *Note: Render's free backend instance may take ~20–40 seconds to wake up on the first request after inactivity.*

---

## Features

- **Live Dashboard** – Fetches real-time statistics directly from MongoDB (`GET /api/dashboard`): Total Item Reports, Total Lost Items, Total Found Items, Total Open Reports, and Total Returned Items, plus a Recent Reports table.
- **Report Lost or Found Item** – Validated submission form supporting all required item and student contact fields. New reports automatically receive `Open` status from the backend.
- **Browse, Search & Filter Items** – Displays all database records as responsive cards with live search by item name and filters for Report Type (`All`, `Lost`, `Found`) and Category (`All`, `Electronics`, `ID Card`, `Books`, `Bags`, `Accessories`, `Other`).
- **Item Details & Status Management** – Shows full report details, reporter contact information, timestamps, and status update controls (`Open`, `Claimed`, `Returned`) persisted via `PUT /api/items/:id`.
- **Safe Deletion** – Confirmation modal on both Browse Items and Item Details pages calling `DELETE /api/items/:id`.
- **Student Registration REST API** – Independent CRUD API module (`/api/students`) with validation and duplicate roll number / email prevention.
- **Consistent Footer** – Displays student name (`Ansh Ojha`) and roll number (`250320100225`) on every page.
- **Deployment Ready** – Configured for separate Render Web Service (backend) and Render Static Site (frontend) deployment with SPA rewrite rules (`frontend/public/_redirects` and `render.yaml`).

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React.js, Vite, JavaScript, React Hooks, React Router, Fetch API, CSS |
| Backend | Node.js, Express.js, CORS, dotenv |
| Database | MongoDB (`CampusLostFoundDB`), Mongoose ODM |
| Deployment | Render (Web Service + Static Site) & MongoDB Atlas |

---

## Project Folder Structure

```text
fsd3-mt2/
├── frontend/
│   ├── public/
│   │   └── _redirects
│   ├── src/
│   │   ├── components/
│   │   │   ├── ConfirmModal.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── ItemForm.jsx
│   │   │   ├── ItemList.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── pages/
│   │   │   ├── BrowseItems.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── ItemDetails.jsx
│   │   │   └── ReportItem.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── dashboard.service.js
│   │   │   └── item.service.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── dashboard.controller.js
│   │   ├── item.controller.js
│   │   └── student.controller.js
│   ├── models/
│   │   ├── Item.js
│   │   └── Student.js
│   ├── routes/
│   │   ├── dashboard.routes.js
│   │   ├── item.routes.js
│   │   └── student.routes.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
│
├── .gitignore
├── render.yaml
└── README.md
```

---

## MongoDB Setup

### Database & Collections

- **Database Name:** `CampusLostFoundDB`
- **Collections:**
  - `items` (Lost and Found item reports with `timestamps: true`)
  - `students` (Registered students with unique `rollNumber` and `email`)

`backend/config/db.js` explicitly passes `{ dbName: 'CampusLostFoundDB' }` to `mongoose.connect()` so MongoDB Atlas and local URIs always target the exact required database.

### Option A: MongoDB Atlas (Recommended for Deployment)

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and save the username and password.
3. Under **Network Access**, allow access from Render (or `0.0.0.0/0` for examination demos).
4. Copy the connection string:
   ```text
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/CampusLostFoundDB?retryWrites=true&w=majority
   ```
5. Paste it as `MONGODB_URI` in `backend/.env` (locally) and in Render environment variables (in production).

### Option B: Local MongoDB

Ensure MongoDB Community Server is running locally and use:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/CampusLostFoundDB
```

---

## Environment Variables

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/CampusLostFoundDB
CLIENT_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000
```

> Never commit `.env` files or real database credentials to GitHub.

---

## Installation & Running Locally

### 1. Start the Backend

```bash
cd backend
npm install
npm run dev
```

For production start:

```bash
npm start
```

The backend runs on `http://localhost:5000` (health check: `http://localhost:5000/api/health`).

### 2. Start the Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`.

### 3. Build Frontend for Production

```bash
cd frontend
npm run build
```

---

## API Endpoints

### Health Check

| Method | Endpoint | Description | Status Codes |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Check server & MongoDB status | `200` |

### Dashboard API

| Method | Endpoint | Description | Status Codes |
| --- | --- | --- | --- |
| `GET` | `/api/dashboard` | Returns `totalReports`, `totalLost`, `totalFound`, `totalOpen`, `totalReturned`, `totalClaimed`, and `recentReports` | `200`, `500` |

### Item Reports API

| Method | Endpoint | Description | Status Codes |
| --- | --- | --- | --- |
| `POST` | `/api/items` | Create a new report (status forced to `Open`) | `201`, `400`, `500` |
| `GET` | `/api/items` | Get all reports (optional query params: `search`, `reportType`, `category`, `status`) | `200`, `400`, `500` |
| `GET` | `/api/items/:id` | Get full details of a single item | `200`, `400`, `404`, `500` |
| `PUT` | `/api/items/:id` | Update item details or status (`Open`, `Claimed`, `Returned`) | `200`, `400`, `404`, `500` |
| `DELETE` | `/api/items/:id` | Delete an item report | `200`, `400`, `404`, `500` |

### Student Registration API

| Method | Endpoint | Description | Status Codes |
| --- | --- | --- | --- |
| `POST` | `/api/students` | Register a student (prevents duplicate `rollNumber` and `email`) | `201`, `400`, `500` |
| `GET` | `/api/students` | Get all registered students | `200`, `500` |
| `GET` | `/api/students/:id` | Get a single student by ID | `200`, `400`, `404`, `500` |
| `PUT` | `/api/students/:id` | Update student information | `200`, `400`, `404`, `500` |
| `DELETE` | `/api/students/:id` | Delete a student record | `200`, `400`, `404`, `500` |

### Sample Payloads

**Create Item (`POST /api/items`):**

```json
{
  "itemName": "Black Dell Laptop Charger",
  "description": "65W Type-C Dell charger left near the reading desk on the 2nd floor.",
  "reportType": "Lost",
  "category": "Electronics",
  "location": "Central Library, 2nd Floor",
  "reportDate": "2026-03-10",
  "studentName": "Ansh Ojha",
  "rollNumber": "250320100225",
  "contactEmail": "ansh.ojha@university.edu"
}
```

**Register Student (`POST /api/students`):**

```json
{
  "studentName": "Ansh Ojha",
  "rollNumber": "250320100225",
  "email": "ansh.ojha@university.edu",
  "department": "Computer Science",
  "year": "3rd Year"
}
```

---

## Render Deployment Instructions

### Step 1: Deploy Backend (Render Web Service)

1. Go to [Render Dashboard](https://dashboard.render.com) and click **New + → Web Service**.
2. Connect your GitHub repository (`fsd3-mt2`).
3. Configure the service:
   - **Root Directory:** `backend`
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Add Environment Variables:
   - `MONGODB_URI` = your MongoDB Atlas connection string
   - `CLIENT_URL` = your deployed frontend URL (update after Step 2)
   - `PORT` = `5000` (Render also injects `PORT` automatically)
5. Deploy and verify `https://<your-backend-service>.onrender.com/api/health`.

### Step 2: Deploy Frontend (Render Static Site)

1. Click **New + → Static Site** and select the same `fsd3-mt2` repository.
2. Configure the service:
   - **Root Directory:** `frontend`
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
3. Add Environment Variable:
   - `VITE_API_URL` = `https://<your-backend-service>.onrender.com`
4. Under **Redirects/Rewrites**, add a Rewrite rule (also preconfigured via `frontend/public/_redirects`):
   - **Source:** `/*`
   - **Destination:** `/index.html`
   - **Action:** `Rewrite`
5. Deploy the site and then go back to the backend Web Service to set `CLIENT_URL` to your deployed frontend URL (`https://<your-frontend-site>.onrender.com`).

> Alternatively, use the included `render.yaml` Blueprint to create both services at once.

---

## GitHub Submission Instructions

1. Initialize Git inside `fsd3-mt2/` and verify `.gitignore` excludes `node_modules/` and `.env`:

```bash
git init
git add .
git status
git commit -m "Initial commit: Campus Lost and Found Portal (FSD3 MT2)"
```

2. Create a GitHub repository named `fsd3-mt2` and push:

```bash
git branch -M main
git remote add origin https://github.com/<your-username>/fsd3-mt2.git
git push -u origin main
```
