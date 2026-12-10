# DevConnect
<<<<<<< HEAD

> **Show your code. Share your journey. Build your network.**

DevConnect is an editorial, full-stack social networking platform built exclusively for developers—combining GitHub proof-of-work, Discord real-time chat, and LinkedIn discovery with an editorial Warm Ivory / Deep Charcoal + Electric Lime visual system.

## Tech Stack
- **Frontend:** React 19, Vite, Tailwind CSS, Framer Motion, React Router, Lucide Icons, Socket.IO Client
- **Backend:** Node.js, Express.js, MongoDB + Mongoose (with automatic `mongodb-memory-server` fallback if `MONGODB_URI` is unset), Socket.IO, JWT + bcryptjs, Multer / Cloudinary (with local `/uploads` fallback), GitHub REST API integration

## Quick Start

1. **Install dependencies**
   ```bash
   npm install
   npm --prefix server install
   npm --prefix client install
   ```
2. **Run both API + Frontend**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend + Socket.IO: `http://localhost:5000`
   - Demo login on `/login`: **One-Click Demo Login** (`elena@devconnect.dev` / `devconnect123`)

## Environment Variables (`server/.env`)
Copy `server/.env.example` to `server/.env` to optionally configure:
- `MONGODB_URI` (optional; uses embedded MongoDB Memory Server automatically if omitted)
- `JWT_SECRET`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (optional; falls back to local `server/uploads`)
- `GITHUB_TOKEN` (optional; increases GitHub API rate limit)
=======
A full-stack social networking platform for developers.
>>>>>>> b9e1c57306840441ff6d9e845875f6a4788fe6b5
