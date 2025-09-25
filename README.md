# 🚀 Interwise - Advanced Investment Portfolio Management Platform

A sophisticated, full-stack investment portfolio management application built with React, Node.js, and PostgreSQL. Features real-time stock data, advanced analytics, AI-powered insights, and a modern, responsive UI.

## Quick Start

1. Clone and install
```bash
git clone <repository-url>
cd interwise
npm install
cd client && npm install
```

2. Environment variables
- Copy `.env.example` to `.env` and set values. At minimum:
```env
REACT_APP_API_BASE_URL=http://localhost:5000
PORT=5000
JWT_SECRET=change_me_in_production
ALLOWED_ORIGINS=http://localhost:3000
```
- Do not commit `.env` files. They’re ignored by `.gitignore`.

3. Run locally
```bash
# From project root (backend)
npm run dev
# In another terminal (frontend)
cd client
npm start
```

- App: http://localhost:3000
- API: http://localhost:5000
- Health: http://localhost:5000/health

## Notable
- Client reads API base from `REACT_APP_API_BASE_URL` via `client/src/config.js`.
- Build artifacts, `node_modules`, and `.env*` are ignored via `.gitignore`.
- Mobile view supported with responsive layout and `MobileBottomNav`.

## Scripts
- Backend: `npm run dev`
- Client: `cd client && npm start`
- Client build: `cd client && npm run build`

## License
ISC


