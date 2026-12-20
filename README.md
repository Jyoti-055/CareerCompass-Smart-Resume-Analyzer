# CareerCompass — Smart AI Resume Analyzer

**CareerCompass** is a full-stack AI-powered resume analyzer that compares a candidate's PDF resume against a target job description using **Google Gemini**, providing an ATS score, job match percentage, missing skills, improvement suggestions, and tailored interview questions.

---

## Features

- **PDF Resume Parsing:** Extracts text from uploaded PDF resumes (up to 5 MB) in the backend using `pdf-parse`.
- **AI Resume Evaluation:** Generates:
  - ATS Score (`0–100%`)
  - Job Match Score (`0–100%`)
  - 2-line Profile Summary
  - Missing Skills from the Job Description
  - Actionable Resume Improvement Suggestions
  - Role-specific Interview Questions
- **User Accounts & Dashboard:** Register/Login with `bcryptjs` password hashing, view past analyses with average/latest ATS metrics, inspect full reports in a modal, and delete saved analyses.
- **Deployment-Ready Config:** Includes SPA routing rewrites (`vercel.json` and `public/_redirects`), configurable CORS (`CORS_ORIGIN`), health check (`/api/health`), and environment templates (`.env.example`).

---

## Tech Stack

- **Frontend:** React, React Router DOM, Tailwind CSS
- **Backend:** Node.js, Express, Express FileUpload, Mongoose
- **Database:** MongoDB / MongoDB Atlas
- **AI & PDF:** Google Generative AI (`@google/generative-ai`), `pdf-parse`

---

## Project Structure

```text
resume-analyzer-frontend/
├── AIResumeBackend/           # Express + MongoDB + Gemini API server
│   ├── models/
│   │   └── User.js            # User schema with embedded analysis history
│   ├── routes/
│   │   └── auth.js            # Register, login, user history & delete routes
│   ├── .env.example           # Backend environment template
│   ├── package.json
│   └── server.js              # Express app, /api/analyze, /api/health
├── public/
│   ├── _redirects             # SPA fallback for Netlify / Render Static Sites
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Footer.js
│   │   └── Navbar.js
│   ├── config/
│   │   └── api.js             # Central API base URL helper
│   ├── pages/
│   │   ├── Analyzer.js        # Resume upload & AI analysis results
│   │   ├── Dashboard.js       # Past analyses & score summary
│   │   ├── Home.js            # Landing page
│   │   └── Login.js           # Login / Register form
│   ├── App.js                 # Routes & localStorage user persistence
│   └── index.js
├── .env.example               # Frontend environment template
├── .gitignore
├── package.json
└── vercel.json                # SPA fallback for Vercel
```

---

## Local Setup

### 1. Backend Setup (`AIResumeBackend`)

```powershell
cd AIResumeBackend
npm install
Copy-Item .env.example .env
```

Edit `AIResumeBackend/.env` with your credentials:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/resume_analyzer?retryWrites=true&w=majority
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.0-flash
CORS_ORIGIN=*
```

Start the backend server:

```powershell
npm start
```

### 2. Frontend Setup (Root Directory)

Open a new terminal in the root folder (`resume-analyzer-frontend`):

```powershell
npm install
Copy-Item .env.example .env
```

Edit `.env` if your backend runs on a different URL:

```env
REACT_APP_API_BASE_URL=http://localhost:5000
```

Start the frontend app:

```powershell
npm start
```

Open `http://localhost:3000` in your browser.

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check (`{ status, dbReady }`) |
| `POST` | `/api/register` | Create a new user account |
| `POST` | `/api/login` | Authenticate user and return user info |
| `POST` | `/api/analyze` | Upload PDF resume + role + JD for Gemini analysis |
| `GET` | `/api/user/:id` | Fetch saved analysis history for a user |
| `DELETE` | `/api/user/:id/analysis/:analysisId` | Delete a specific analysis entry |

---

## Deployment Guide

### 1. Backend on Render (Web Service)
- **Root Directory:** `AIResumeBackend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:** `MONGO_URI`, `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-2.0-flash`, `CORS_ORIGIN=https://<your-vercel-domain>`

### 2. Frontend on Vercel
- **Root Directory:** `.`
- **Build Command:** `npm run build`
- **Output Directory:** `build`
- **Environment Variable:** `REACT_APP_API_BASE_URL=https://<your-render-backend-url>`
