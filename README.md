## Restaurant MERN (Production-Ready Scaffold)

This repository is scaffolded as a full-stack **MERN** restaurant web app:

- **Backend:** Node.js + Express + MongoDB (Mongoose)
- **Auth:** JWT + Google OAuth (Passport)
- **Frontend:** React (Vite) + TailwindCSS + Redux Toolkit + Framer Motion
- **Dev/Prod:** Docker-ready via `docker-compose`

### Prerequisites

- Docker Desktop (recommended)
- Otherwise: Node.js 20+ + MongoDB

### Environment Setup

1. Copy env templates:
   - `cp backend/.env.example backend/.env`
   - `cp frontend/.env.example frontend/.env`
2. Fill in values where needed (notably `JWT_SECRET`).
   - To get `admin` role automatically, set `FIRST_ADMIN_EMAIL` to the email you will register/login with.

### Run with Docker

```bash
docker compose up --build
```

Frontend will be served at: `http://localhost:5173`
Backend will be available at: `http://localhost:5000`

### Run locally (no Docker)

In two terminals:

**Backend**
```bash
cd backend
npm install
npm run dev
```

**Frontend**
```bash
cd frontend
npm install
npm run dev
```

### API Docs

- `http://localhost:5000/api/v1/docs`

### Notes

- Google OAuth and JWT require proper env configuration.
- Stripe integration is scaffolded as `STRIPE_ENABLED=false` by default (mock payment).

