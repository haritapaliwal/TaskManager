# Task Manager – Full-Stack Task Management API

A production-ready **MERN Stack** application with JWT authentication, role-based access control (RBAC), task management, and complete Swagger documentation.

---

## 🗂 Project Structure

```
task-manager-backend/
├── server/
│   ├── config/          # DB connection, Swagger config
│   ├── controllers/     # Business logic (auth, tasks, admin)
│   ├── middleware/      # Auth, RBAC, error handler, validator
│   ├── models/          # Mongoose schemas (User, Task)
│   ├── routes/
│   │   └── v1/          # Versioned API routes
│   ├── utils/           # Logger, AppError, asyncHandler, tokens
│   ├── Dockerfile
│   └── server.js
├── client/              # React + Vite frontend
├── docker-compose.yml
├── SCALABILITY.md
└── README.md
```

---

## ⚡ Quick Start (Local)

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- npm

### 1. Clone & install backend

```bash
cd server
cp .env.example .env      # Edit values (especially MONGO_URI and JWT secrets)
npm install
npm run dev               # Starts on http://localhost:5000
```

### 2. Install & run frontend

```bash
cd client
npm install
npm run dev               # Starts on http://localhost:5173
```

### Default Admin Credentials
To test the admin panel and RBAC features, use the following default credentials:
- **Email:** `admin@taskmanager.dev`
- **Password:** `adminpassword123`

---

## 🐳 Docker Compose (Recommended)

```bash
# From project root
cp server/.env.example server/.env   # Edit JWT secrets

docker-compose up --build
```

- **API** → `http://localhost:5000`
- **MongoDB** → `localhost:27017`

---

## 🔐 Environment Variables

| Variable | Description | Default |
|---|---|---|
| `NODE_ENV` | Environment | `development` |
| `PORT` | API port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/taskmanager` |
| `JWT_ACCESS_SECRET` | Access token signing key | *(required)* |
| `JWT_REFRESH_SECRET` | Refresh token signing key | *(required)* |
| `JWT_ACCESS_EXPIRES_IN` | Access token TTL | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token TTL | `7d` |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window | `900000` (15 min) |
| `RATE_LIMIT_MAX` | Max requests per window | `20` |
| `CLIENT_URL` | Frontend URL (CORS) | `http://localhost:5173` |

---

## 📡 API Reference

### Base URL
```
http://localhost:5000/api/v1
```

### Auth Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register new user |
| POST | `/auth/login` | Public | Login, receive tokens |
| GET | `/auth/me` | Authenticated | Get current user profile |
| POST | `/auth/refresh` | Public | Refresh access token |
| POST | `/auth/logout` | Authenticated | Invalidate refresh token |

### Task Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/tasks` | Authenticated | Get tasks (own/all for admin). Supports `?page=1&limit=10&status=todo&priority=high` |
| POST | `/tasks` | Authenticated | Create a task |
| GET | `/tasks/:id` | Authenticated | Get single task |
| PUT | `/tasks/:id` | Owner or Admin | Update task |
| DELETE | `/tasks/:id` | Owner or Admin | Soft-delete task |

### Admin Endpoints (Admin role required)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/admin/stats` | Platform statistics |
| GET | `/admin/users` | All users (paginated) |
| GET | `/admin/users/:id` | Single user |
| PATCH | `/admin/users/:id/role` | Change user role |
| DELETE | `/admin/users/:id` | Soft-delete user |

---

## 📚 Swagger UI

Interactive API documentation available at:

```
http://localhost:5000/api-docs
```

Click **Authorize** → paste your `accessToken` to test protected endpoints.

---

## 🌟 Features

| Feature | Implementation |
|---|---|
| ✅ JWT Auth | Access token (15m) + refresh token (7d) stored in DB |
| ✅ RBAC | `user` and `admin` roles, `checkRole()` middleware |
| ✅ Rate Limiting | `express-rate-limit` on all `/auth/*` routes |
| ✅ Helmet | Secure HTTP headers |
| ✅ Input Validation | `express-validator` chains |
| ✅ NoSQL Sanitization | `express-mongo-sanitize` |
| ✅ Soft Delete | Tasks and users are never hard-deleted |
| ✅ Pagination | `?page=1&limit=10` on all list endpoints |
| ✅ Logging | Winston → `logs/combined.log` + `logs/error.log` |
| ✅ Docker | Full `docker-compose.yml` with MongoDB |
| ✅ Swagger | Auto-generated from JSDoc comments |

---

## 🧪 Testing with Postman

Import the collection:
1. Open Postman → **Import**
2. Import from URL or paste the raw JSON from `postman_collection.json`
3. Set the `base_url` variable to `http://localhost:5000/api/v1`

---

## 🚀 Deployment

### Backend (Render / Railway)
1. Push to GitHub
2. Connect the repo in Render/Railway
3. Set root directory to `server/`
4. Add all environment variables
5. Start command: `node server.js`

### Frontend (Vercel)
1. Push to GitHub
2. Import project in Vercel
3. Set root directory to `client/`
4. Add env: `VITE_API_URL=https://your-backend.render.com/api/v1`
5. Deploy

---

## 📄 License

MIT
