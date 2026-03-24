# JobBoard MVP — Full Stack App

A minimal full-stack job application platform built with React + Redux Toolkit, Node/Express, and MongoDB.

---

## Project Structure

```
job-app/
├── backend/
│   ├── models/          User, Job, Application
│   ├── routes/          auth, jobs, applications
│   ├── controllers/     authController, jobController, applicationController
│   ├── middleware/       auth.js (protect + adminOnly)
│   ├── server.js
│   └── .env.example
└── frontend/
    └── src/
        ├── store/slices/ authSlice, jobSlice, applicationSlice
        ├── pages/        Login, Signup, Jobs, AdminDashboard, MyApplications
        ├── components/   Navbar, ProtectedRoute
        ├── App.jsx
        └── main.jsx
```

---

## Prerequisites

- Node.js >= 18
- MongoDB running locally (or a MongoDB Atlas URI)

---

## Step-by-Step Setup

### 1. Start MongoDB

```bash
# macOS (Homebrew)
brew services start mongodb-community

# Ubuntu/Debian
sudo systemctl start mongod

# Or use MongoDB Atlas — replace MONGO_URI in .env with your connection string
```

### 2. Setup & Run Backend

```bash
cd job-app/backend

# Copy env file and edit values
cp .env.example .env
# Open .env and set MONGO_URI and JWT_SECRET

# Install dependencies
npm install

# Start dev server (auto-reloads)
npm run dev

# Server runs at: http://localhost:5000
```

### 3. Setup & Run Frontend

```bash
cd job-app/frontend

# Install dependencies
npm install

# Start Vite dev server
npm run dev

# App runs at: http://localhost:5173
```

---

## API Reference

| Method | Endpoint                 | Auth        | Description               |
|--------|--------------------------|-------------|---------------------------|
| POST   | /api/auth/signup         | Public      | Create account            |
| POST   | /api/auth/login          | Public      | Login, receive JWT        |
| GET    | /api/jobs                | Public      | List all jobs             |
| POST   | /api/jobs                | Admin only  | Create a job              |
| PUT    | /api/jobs/:id            | Admin only  | Update a job              |
| DELETE | /api/jobs/:id            | Admin only  | Delete a job              |
| POST   | /api/jobs/:id/apply      | User (JWT)  | Apply for a job           |
| GET    | /api/applications        | JWT         | My apps / all apps(admin) |

---

## How to Test the App

1. Open `http://localhost:5173`
2. **Sign up as Admin** — select "Admin (Employer)" in the role dropdown
3. **Sign up as User** — in a different browser/incognito, select "User"
4. As **Admin**: go to Admin Dashboard → post a few jobs
5. As **User**: go to Jobs → apply to jobs
6. As **Admin**: switch to Applications tab to see who applied

---

## Key Design Decisions

- JWT stored in `localStorage` — simple, no refresh token complexity
- Duplicate applications blocked via MongoDB unique compound index
- Admin role lets you pick role at signup — fine for an MVP
- Vite proxy forwards `/api/*` to Express so no CORS issues in dev
