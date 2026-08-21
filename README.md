# Microservices App — Phase 1 (Local Development)

This repository contains a local microservices scaffold (Phase 1) and an implemented Auth Service.

Quick start (from repository root):

1. Copy `.env.example` to `.env` and edit values if needed.

2. Start PostgreSQL:

```bash
docker compose up -d
```

3. Run DB migrations and seed (requires Node.js installed):

```bash
# from repository root
node infrastructure/database/seed.js
```

4. Start Auth Service (development):

```bash
cd backend/auth-service
npm install
npm run dev
```

5. Test registration and login (example using curl):

```bash
# Register
curl -X POST http://localhost:3001/api/v1/auth/register -H "Content-Type: application/json" -d '{"email":"alice@example.com","password":"Password123","role":"CUSTOMER"}'

# Login
curl -X POST http://localhost:3001/api/v1/auth/login -H "Content-Type: application/json" -d '{"email":"alice@example.com","password":"Password123"}'
```

Next steps: implement User, Product, Order, and Notification services and frontends.
