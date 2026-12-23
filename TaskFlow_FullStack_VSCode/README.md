# TaskFlow — Full-Stack Task Manager

A React + Vite frontend and Express + MongoDB REST API with JWT authentication.

## Project structure
- `frontend/` — React dashboard, login/signup, task CRUD
- `backend/` — Express API, JWT authentication, MongoDB models and routes

## Requirements
- Node.js 20+
- MongoDB running locally or a MongoDB Atlas connection string

## Environment setup
1. Copy `backend/.env.example` to `backend/.env`.
2. Set `MONGODB_URI` and a long, random `JWT_SECRET`.
3. Install and start the backend:
   ```bash
   cd backend
   npm install
   npm run dev
   ```
4. In another terminal, install and start the frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
5. Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

## API
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/tasks`
- `POST /api/tasks`
- `PATCH /api/tasks/:id`
- `DELETE /api/tasks/:id`
- `GET /api/health`

All task endpoints require `Authorization: Bearer <token>`.

## Important
This is a coursework starter implementation, not a security-audited production deployment. Use HTTPS in deployment, keep secrets out of Git, add rate limiting and stronger operational monitoring before real-world use.
