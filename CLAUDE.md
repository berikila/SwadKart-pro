# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this SwadKart-pro repository.

## Project Overview

SwadKart is a full-stack MERN food delivery platform with a **multi-role ecosystem** (Admin, Restaurant Owner, Delivery Partner, User). Built at Jagannath University, Jaipur.

- **Frontend**: React 19 + Vite 7 + Tailwind CSS
- **Backend**: Express 5 + MongoDB (Mongoose) + Socket.io
- **Auth**: JWT + Firebase Admin SDK + WebAuthn biometric auth
- **Deployment**: Frontend on Vercel (`swadkart.vercel.app`), backend on Render

## Directory Structure

```
SwadKart-pro/
├── frontend/               # React 19 + Vite app
│   ├── src/
│   │   ├── pages/          # Route-level components (Home, Cart, OrderDetails, etc.)
│   │   ├── components/     # Feature-organized: admin/, restaurant/, delivery/, order/
│   │   ├── redux/          # Redux Toolkit store (userSlice, cartSlice)
│   │   ├── utils/          # firebaseConfig, biometricService, invoiceGenerator, config
│   │   └── main.jsx        # App entry point (wraps in <Provider store> + <BrowserRouter>)
│   ├── vite.config.js      # PWA, SSL, API proxy config
│   └── vercel.json         # Vercel deployment config
├── backend/                # Express 5 API server
│   ├── server.js           # Entry point, Socket.io setup, middleware, route mounts
│   ├── config/             # db.js (MongoDB), cloudinary.js, webauthnConfig.js
│   ├── controllers/        # One per domain: authController, orderController, etc.
│   ├── models/             # Mongoose schemas: User, Order, Product, Restaurant, Coupon
│   ├── routes/             # Express routers mounted under /api/v1/*
│   ├── middleware/         # authMiddleware.js, errorMiddleware.js
│   └── utils/              # email templates, token generation
```

## Commands

### Frontend (frontend/)
```bash
npm install          # Install dependencies
npm run dev          # Start Vite dev server (port 5173)
npm run build        # Production build
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

### Backend (backend/)
```bash
npm install          # Install dependencies
npm run dev          # Start with file watch: node --watch server.js
npm start            # Standard start: node server.js
# No tests are configured yet
```

### Environment Setup

**Backend** (`backend/.env`):
```
PORT=8000
MONGO_URI=mongodb+srv://...
JWT_SECRET=your_secret
JWT_EXPIRE=30d
NODE_ENV=development
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_MAIL=your_email@gmail.com
SMTP_PASSWORD=your_app_password
FRONTEND_URL=http://localhost:5173
RP_ID=localhost
RP_NAME=SwadKart
```

**Frontend** (`frontend/.env`):
```
VITE_API_URL=http://localhost:8000
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
```

## Architecture Notes

- **Routing**: React Router v7 with lazy-loaded pages + route guards (`PrivateRoute`, `AdminRoute`, `RestaurantRoute`, `DeliveryRoute`)
- **State**: Redux Toolkit with two slices — `user` (auth state) and `cart` (order items, total calculation)
- **Real-time**: Socket.io for order status updates, driver location tracking. Each user joins their own order room via `socket.emit("joinOrder", userId)`
- **Biometric auth**: WebAuthn/Passkeys via `@simplewebauthn/browser` and `@simplewebauthn/server`. Gate is enforced in `App.jsx` with an overlay UI
- **PWA**: VitePWA plugin with Workbox — API calls use NetworkOnly, external images cached stale-while-revalidate, navigateFallbackDenylist excludes `/api` and `/socket.io`
- **Backend security**: Rate limiting (100 req/15min), NoSQL injection sanitization (`express-mongo-sanitize` + custom `$` key removal), helmet, compression

## Key Patterns

- Backend controllers use `express-async-handler` — no manual `.catch()` needed
- API errors go through a centralized `errorMiddleware.js`
- All API routes live under `/api/v1/*` (e.g., `/api/v1/users`, `/api/v1/orders`)
- Images are uploaded to Cloudinary via multer + `multer-storage-cloudinary`
- Delivery verification uses a crypto-generated 4-digit OTP
- Order status flow: "Preparing" → "Out for Delivery" → "Delivered", communicated via Socket.io
