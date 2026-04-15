@echo off
REM ── Step 1: gitignore files ────────────────────────────────────────────────
git add .gitignore server\.gitignore client\.gitignore 2>nul
git add .gitignore server\.gitignore
git commit -m "chore: add gitignore files"

REM ── Step 2: docs ───────────────────────────────────────────────────────────
git add README.md SCALABILITY.md postman_collection.json docker-compose.yml
git commit -m "docs: add README, SCALABILITY guide, Postman collection, docker-compose"

REM ── Step 3: backend config & utils ────────────────────────────────────────
git add server\.env.example server\package.json server\Dockerfile
git add server\config server\utils
git commit -m "feat(server): add config, utils (logger, tokens, AppError, asyncHandler)"

REM ── Step 4: models ─────────────────────────────────────────────────────────
git add server\models
git commit -m "feat(server): add User and Task Mongoose schemas with soft delete"

REM ── Step 5: middleware ─────────────────────────────────────────────────────
git add server\middleware
git commit -m "feat(server): add auth, role, error handler, and validator middleware"

REM ── Step 6: controllers ────────────────────────────────────────────────────
git add server\controllers
git commit -m "feat(server): add auth, task, and admin controllers"

REM ── Step 7: routes ─────────────────────────────────────────────────────────
git add server\routes
git commit -m "feat(server): add v1 routes (auth, tasks, admin) with rate limiting"

REM ── Step 8: entry point ────────────────────────────────────────────────────
git add server\server.js
git commit -m "feat(server): add Express entry point with helmet, cors, swagger, morgan"

REM ── Step 9: frontend ───────────────────────────────────────────────────────
git add client\index.html client\vite.config.js client\package.json client\package-lock.json
git commit -m "chore(client): initialise Vite + React project"

git add client\src
git commit -m "feat(client): add full React frontend (auth, dashboard, admin, design system)"

echo.
echo === All commits done! ===
git log --oneline
