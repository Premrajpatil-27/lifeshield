# LifeShield — Full Stack Setup Guide

## 📁 Project Structure

```
lifeshield-fullstack/
├── lifeshield/           ← Next.js Frontend
└── lifeshield-backend/   ← Node.js + Express Backend
```

---

## ✅ Prerequisites

| Tool        | Version   | Install                            |
|-------------|-----------|------------------------------------|
| Node.js     | v18+      | https://nodejs.org                 |
| MongoDB     | v6+       | https://www.mongodb.com/try/download/community |
| npm         | v9+       | Comes with Node.js                 |

---

## 🚀 Running Steps

### Step 1 — Start MongoDB

**macOS (Homebrew):**
```bash
brew services start mongodb-community
```

**Ubuntu/Debian:**
```bash
sudo systemctl start mongod
```

**Windows:**
- Open Services → Start "MongoDB"
- Or run: `"C:\Program Files\MongoDB\Server\6.0\bin\mongod.exe"`

**Verify MongoDB is running:**
```bash
mongosh
# Should open MongoDB shell
```

---

### Step 2 — Setup the Backend

```bash
# Navigate to backend folder
cd lifeshield-backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# (Optional) Edit .env if your MongoDB runs on a different port
# Default: mongodb://localhost:27017/lifeshield

# Seed the database with demo data
npm run seed

# Start the backend server
npm run dev
```

✅ Backend should now run on **http://localhost:5000**

Test it: http://localhost:5000/api/health-check

---

### Step 3 — Setup the Frontend

Open a **new terminal tab/window:**

```bash
# Navigate to frontend folder
cd lifeshield

# Install dependencies
npm install

# Create environment file (already included)
# .env.local contains: NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Start the frontend
npm run dev
```

✅ Frontend should now run on **http://localhost:3000**

---

## 🔐 Demo Login

After running `npm run seed` in the backend:

| Field    | Value          |
|----------|----------------|
| Phone    | `9876543210`   |
| Password | `password123`  |

Or register a new account directly in the app.

### NMC Admin Login (Nashik Mahanagar Palika panel)

| Field    | Value          |
|----------|----------------|
| Phone    | `9999999999`   |
| Password | `admin123`     |

This account has `isAdmin: true` and unlocks the **Admin** tab in the bottom navigation, where notices (water supply, road work, power outages, etc.) can be posted for all users to see.

---

## 📡 API Endpoints

| Method | Endpoint                          | Description                 |
|--------|-----------------------------------|-----------------------------|
| POST   | `/api/auth/register`              | Register new user           |
| POST   | `/api/auth/login`                 | Login                       |
| GET    | `/api/auth/me`                    | Get current user            |
| GET    | `/api/profile`                    | Get profile + readiness     |
| PUT    | `/api/profile`                    | Update profile              |
| GET    | `/api/family`                     | List family members         |
| POST   | `/api/family`                     | Add family member           |
| PUT    | `/api/family/:id`                 | Update family member        |
| DELETE | `/api/family/:id`                 | Remove family member        |
| GET    | `/api/documents`                  | List documents              |
| POST   | `/api/documents`                  | Upload document (multipart) |
| DELETE | `/api/documents/:id`              | Delete document             |
| GET    | `/api/emergency/hospitals`        | List nearby hospitals       |
| GET    | `/api/emergency/sos-numbers`      | Get SOS numbers             |
| POST   | `/api/emergency/share-location`   | Share emergency location    |
| POST   | `/api/emergency/notify-family`    | Notify family members       |
| GET    | `/api/health/reports`             | List health reports         |
| POST   | `/api/health/reports`             | Upload report               |
| POST   | `/api/health/reports/:id/analyze` | Analyze report with AI      |
| GET    | `/api/community/donors`           | List blood donors           |
| POST   | `/api/community/donors`           | Register as blood donor     |
| GET    | `/api/community/events`           | List community events       |
| POST   | `/api/community/events/:id/attend`| Toggle event attendance     |
| POST   | `/api/community/requests`         | Post blood emergency        |
| GET    | `/api/emergency/doctors`          | List doctors (by hospital/specialty) |
| GET    | `/api/emergency/medical-colleges` | List nearby medical colleges |
| GET    | `/api/notices`                    | List active municipal notices (public) |
| POST   | `/api/notices`                    | Post a notice (admin only)  |
| PUT    | `/api/notices/:id`                | Update a notice (admin only)|
| DELETE | `/api/notices/:id`                | Delete a notice (admin only)|
| PATCH  | `/api/notices/:id/deactivate`     | Deactivate a notice (admin only) |

---

## 🛠 Troubleshooting

**MongoDB not connecting?**
```bash
# Check if MongoDB is running
sudo systemctl status mongod       # Linux
brew services list | grep mongo    # macOS
```

**Port 5000 in use?**
```bash
# Change PORT in lifeshield-backend/.env
PORT=5001
# And update lifeshield/.env.local
NEXT_PUBLIC_API_URL=http://localhost:5001/api
```

**CORS error?**
- Make sure `FRONTEND_URL=http://localhost:3000` is in `lifeshield-backend/.env`

**npm install fails?**
```bash
# Clear npm cache
npm cache clean --force
npm install
```

---

## 🔑 Environment Variables

### Backend (`lifeshield-backend/.env`)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/lifeshield
JWT_SECRET=your_secret_key_here
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Frontend (`lifeshield/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

## 📦 Tech Stack

| Layer    | Technology              |
|----------|-------------------------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| Backend  | Node.js, Express.js     |
| Database | MongoDB + Mongoose      |
| Auth     | JWT (JSON Web Tokens)   |
| Files    | Multer (local storage)  |
