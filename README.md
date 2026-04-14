# 🗳️ VoteHub — College Election Portal

A transparent, tamper-proof student election system built with **MongoDB + Express + Node.js + Bootstrap 5**.

---

## 🚀 Features

- ✅ Student registration & JWT login
- ✅ One-vote-per-student (enforced at DB level)
- ✅ Cryptographic vote hash (SHA-256 receipt)
- ✅ Real-time live results with progress bars
- ✅ Admin panel — manage candidates, start/stop election
- ✅ Full audit log of every action
- ✅ Bootstrap 5 responsive UI

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML + Bootstrap 5 + Vanilla JS |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) |
| Security | bcryptjs, SHA-256 vote hashing |

---

## ⚙️ Setup Instructions

### 1. Clone & install
```bash
cd college-election-portal
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env with your MongoDB URI and secrets
```

### 3. Start MongoDB
Make sure MongoDB is running locally:
```bash
mongod
```
Or use MongoDB Atlas (free cloud) — paste your connection string in `.env`

### 4. Run the server
```bash
npm run dev    # development (with nodemon)
npm start      # production
```

### 5. Create the first Admin
```bash
curl -X POST http://localhost:5000/api/setup-admin \
  -H "Content-Type: application/json" \
  -d '{
    "adminSecret": "admin_setup_key_2024",
    "name": "Admin User",
    "email": "admin@college.com",
    "rollNumber": "ADMIN001",
    "department": "CSE",
    "year": 4,
    "password": "admin123"
  }'
```
> ⚠️ Run this ONLY ONCE. Change `adminSecret` in `.env` before deploying.

### 6. Open the app
Go to: **http://localhost:5000**

---

## 📁 Project Structure

```
college-election-portal/
├── server.js              ← Express app entry point
├── .env.example           ← Environment variables template
├── package.json
├── models/
│   ├── User.js            ← Student/Admin schema
│   ├── Candidate.js       ← Candidate schema
│   └── Vote.js            ← Vote, AuditLog, ElectionSettings schemas
├── routes/
│   ├── auth.js            ← Register, Login, Me
│   ├── candidates.js      ← Get, Add, Remove candidates
│   └── votes.js           ← Cast vote, Results, Audit, Settings
├── middleware/
│   └── auth.js            ← JWT protect + adminOnly middleware
└── public/
    └── index.html         ← Complete Bootstrap 5 frontend (SPA)
```

---

## 🔌 API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | None | Register student |
| POST | /api/auth/login | None | Login |
| GET | /api/auth/me | JWT | Get current user |
| GET | /api/candidates | None | List all candidates |
| POST | /api/candidates | Admin | Add candidate |
| DELETE | /api/candidates/:id | Admin | Remove candidate |
| POST | /api/votes/cast | JWT | Cast a vote |
| GET | /api/votes/results | None | Live results |
| GET | /api/votes/audit | Admin | Audit log |
| POST | /api/votes/settings | Admin | Start/Stop election |

---

## 🌐 Deploy to Render (Free)

1. Push code to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repo
4. Set environment variables in Render dashboard
5. Use MongoDB Atlas connection string for `MONGO_URI`
6. Done! Your site is live.

---

## 📄 Resume Bullet

> Built a tamper-proof college election portal with JWT auth, SHA-256 vote hashing, one-vote enforcement via MongoDB unique index, real-time results dashboard, and a full audit trail — deployed with Node.js + Express + Bootstrap 5.

---

## 💼 LinkedIn Post Hook

> I built a transparent student election system from scratch — JWT auth, cryptographic vote receipts, real-time results, and a complete audit log. If any college wants to use it, DM me.
