# PrimeTrade — Backend API Assignment

A secure, scalable REST API with JWT Authentication, Role-Based Access Control, and full Task Management — built with **FastAPI + PostgreSQL + React**.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI, Python 3.12 |
| Database | PostgreSQL 16, SQLAlchemy 2 |
| Auth | JWT (access + refresh tokens), bcrypt |
| Frontend | React 18, Vite, React Router |
| Docs | Swagger UI (auto-generated) |
| Deploy | Docker + Docker Compose |

---

## Setup

### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your PostgreSQL credentials

# Run
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev   # http://localhost:3000
```

---

## API Reference

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/v1/auth/register` | Register new user | ❌ |
| POST | `/api/v1/auth/login` | Login, get tokens | ❌ |
| POST | `/api/v1/auth/refresh` | Refresh access token | ❌ |

### Tasks (CRUD)

| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| GET | `/api/v1/tasks/` | List my tasks (filtered, paginated) | User |
| POST | `/api/v1/tasks/` | Create a task | User |
| GET | `/api/v1/tasks/{id}` | Get task by ID | User |
| PUT | `/api/v1/tasks/{id}` | Update task | User |
| DELETE | `/api/v1/tasks/{id}` | Soft-delete task | User |
| GET | `/api/v1/tasks/admin/all` | List all users' tasks | Admin |

### Users

| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| GET | `/api/v1/users/me` | My profile | User |
| PUT | `/api/v1/users/me` | Update profile | User |
| GET | `/api/v1/users/` | List all users | Admin |
| PATCH | `/api/v1/users/{id}/role` | Change user role | Admin |
| PATCH | `/api/v1/users/{id}/deactivate` | Deactivate user | Admin |

---

## Security Practices

- **Passwords** hashed with bcrypt (cost factor 12)
- **JWT Access Tokens** expire in 30 minutes; short-lived by design
- **Refresh Tokens** valid for 7 days; used to silently re-authenticate
- **Input Validation** via Pydantic — strong password policy enforced server-side
- **Role Guards** via FastAPI `Depends()` — admin routes reject non-admins with 403
- **Soft Deletes** — tasks are never hard-deleted; `is_deleted` flag preserves data integrity
- **CORS** — configured for localhost dev; lock down in production

---

## Database Schema

```
users
  id          SERIAL PRIMARY KEY
  email       VARCHAR(255) UNIQUE NOT NULL
  username    VARCHAR(100) UNIQUE NOT NULL
  hashed_password VARCHAR(255) NOT NULL
  role        ENUM('user', 'admin') DEFAULT 'user'
  is_active   BOOLEAN DEFAULT TRUE
  created_at  TIMESTAMPTZ DEFAULT NOW()
  updated_at  TIMESTAMPTZ

tasks
  id          SERIAL PRIMARY KEY
  title       VARCHAR(200) NOT NULL
  description TEXT
  status      ENUM('todo', 'in_progress', 'done') DEFAULT 'todo'
  priority    ENUM('low', 'medium', 'high') DEFAULT 'medium'
  is_deleted  BOOLEAN DEFAULT FALSE
  owner_id    INTEGER REFERENCES users(id) ON DELETE CASCADE
  created_at  TIMESTAMPTZ DEFAULT NOW()
  updated_at  TIMESTAMPTZ
```

---

## Scalability Notes

This architecture is designed to scale horizontally:

**1. Stateless Auth**
JWT tokens are verified without database lookups (cryptographic signature check), enabling the API to run across multiple instances behind a load balancer with zero session-sharing overhead.

**2. API Versioning**
All routes are prefixed `/api/v1/`. Introducing `/api/v2/` with breaking changes requires no modifications to existing consumers.

**3. Caching (Redis — next step)**
High-frequency reads like `GET /tasks/` can be cached per-user in Redis with a short TTL (e.g., 30s). Cache invalidation triggers on any task mutation.

**4. Database Connection Pooling**
SQLAlchemy's built-in pool (`pool_pre_ping=True`) ensures connections are reused efficiently. In production, replace with PgBouncer for high-concurrency pooling.

**5. Microservices Readiness**
The codebase is modular: `auth`, `tasks`, `users` are independent routers that can each be extracted into separate FastAPI services behind an API Gateway (e.g., Kong, Traefik).

---

## Postman Collection

Import `PrimeTrade_API.postman_collection.json` into Postman. The Login request auto-saves tokens as collection variables — all other requests use them automatically.

---

## Project Structure

```
primetrade-api/
├── backend/
│   ├── app/
│   │   ├── api/v1/endpoints/   # auth.py, tasks.py, users.py
│   │   ├── core/               # config.py, security.py
│   │   ├── db/                 # session.py
│   │   ├── models/             # user.py, task.py
│   │   ├── schemas/            # user.py, task.py (Pydantic)
│   │   └── main.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/         # UI.jsx, TaskForm.jsx
│   │   ├── context/            # AuthContext.jsx
│   │   ├── pages/              # Login, Register, Dashboard
│   │   └── services/           # api.js (axios)
│   └── vite.config.js
└── PrimeTrade_API.postman_collection.json
```
