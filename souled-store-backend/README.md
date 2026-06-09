# The Souled Store — Full-Stack Setup

## Project Structure

```
souled-store-clone/
├── souled-store/          ← React frontend (your original, no design changes)
│   ├── src/
│   │   ├── services/api.js          ← API client + auto token refresh
│   │   ├── context/AuthContext.js   ← Auth state (login/register/logout)
│   │   ├── hooks/useProducts.js     ← Products from API with static fallback
│   │   ├── components/Auth/         ← Login/Register modal
│   │   └── pages/AccountPage.js     ← Profile, orders, addresses
│   └── .env
│
└── souled-store-backend/  ← Express + MongoDB + JWT backend
    ├── src/
    │   ├── index.js                 ← Express app entry
    │   ├── config/db.js             ← MongoDB connection
    │   ├── models/                  ← User, Product, Order
    │   ├── controllers/             ← Auth, Product, User, Order
    │   ├── routes/                  ← All API routes
    │   ├── middleware/              ← JWT auth, validation, error handler
    │   └── utils/                   ← JWT helpers, response helpers
    └── scripts/seed.js              ← Seed all 18 products into MongoDB
```

---

## Backend Setup

### 1. Install dependencies
```bash
cd souled-store-backend
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/souledstore

# Generate secrets:
# node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
JWT_SECRET=your_64_byte_hex_secret_here
JWT_REFRESH_SECRET=your_different_64_byte_hex_secret_here
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d

ALLOWED_ORIGINS=http://localhost:3000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
AUTH_RATE_LIMIT_MAX=10
```

### 3. Start MongoDB
```bash
# macOS (Homebrew)
brew services start mongodb-community

# Ubuntu/Linux
sudo systemctl start mongod

# Windows
net start MongoDB

# Or use MongoDB Atlas — paste the Atlas connection string into MONGO_URI
```

### 4. Seed the database
```bash
npm run seed
# → Seeds all 18 products matching the frontend exactly
```

### 5. Start the backend
```bash
npm run dev        # development (nodemon auto-reload)
npm start          # production
```

Backend runs on: `http://localhost:5000`

---

## Frontend Setup

```bash
cd souled-store
npm install
npm start
```

Frontend runs on: `http://localhost:3000`

The `.env` file already points to `http://localhost:5000/api`.

---

## API Reference

### Auth  `POST /api/auth/*`
| Method | Endpoint           | Body                              | Auth |
|--------|--------------------|-----------------------------------|------|
| POST   | `/auth/register`   | name, email, password, phone?     | —    |
| POST   | `/auth/login`      | email, password                   | —    |
| POST   | `/auth/refresh`    | (httpOnly cookie)                 | —    |
| POST   | `/auth/logout`     | —                                 | —    |
| GET    | `/auth/me`         | —                                 | ✅   |

### Products  `GET /api/products`
| Method | Endpoint             | Query Params                          | Auth |
|--------|----------------------|---------------------------------------|------|
| GET    | `/products`          | category, search, sort, page, limit   | —    |
| GET    | `/products/:id`      | —                                     | —    |

### User  `* /api/user/*`  (all require JWT)
| Method | Endpoint                     | Description           |
|--------|------------------------------|-----------------------|
| GET    | `/user/profile`              | Get profile           |
| PUT    | `/user/profile`              | Update name/phone     |
| PUT    | `/user/change-password`      | Change password       |
| GET    | `/user/addresses`            | List addresses        |
| POST   | `/user/addresses`            | Add address           |
| PUT    | `/user/addresses/:id`        | Update address        |
| DELETE | `/user/addresses/:id`        | Delete address        |
| GET    | `/user/wishlist`             | Get wishlist IDs      |
| POST   | `/user/wishlist/sync`        | Sync full wishlist    |
| POST   | `/user/wishlist/toggle`      | Toggle one item       |

### Orders  `* /api/orders/*`  (all require JWT)
| Method | Endpoint             | Description           |
|--------|----------------------|-----------------------|
| POST   | `/orders`            | Place order           |
| GET    | `/orders`            | My order history      |
| GET    | `/orders/:orderId`   | Single order detail   |

---

## Security Features

| Feature | Implementation |
|---------|---------------|
| Passwords | bcrypt, cost factor 12 |
| Access token | JWT HS256, 7-day expiry, in-memory only (never localStorage) |
| Refresh token | JWT HS256, 30-day expiry, httpOnly + secure + sameSite=strict cookie |
| Token rotation | New refresh token issued on every refresh call |
| Token reuse detection | Old token removed from DB; if reused → all tokens wiped |
| Password-change invalidation | All refresh tokens wiped on password change |
| Rate limiting | 100 req/15min globally; 10 req/15min on auth routes |
| Payload limit | `express.json({ limit: "10kb" })` — blocks large payloads |
| CORS | Strict allowlist via `ALLOWED_ORIGINS` env var |
| Security headers | `helmet` middleware |
| Input validation | `express-validator` on all inputs before DB touch |
| Error messages | Generic messages on auth failures (no email enumeration) |
| Server prices | Order totals recalculated server-side — client totals ignored |
| Stack traces | Never exposed in production responses |
| Mongoose | `select: false` on `password` and `refreshTokens` by default |

---

## Frontend Changes Made

**Zero design changes.** Only logic wiring:

1. `src/services/api.js` — central fetch client with auto token refresh
2. `src/context/AuthContext.js` — global auth state (added to `App.js` as `<AuthProvider>`)
3. `src/hooks/useProducts.js` — products from API with static fallback
4. `src/components/Auth/AuthModal.js/.css` — login/register modal (same TSS style)
5. `src/components/Navbar/Navbar.js` — account icon now opens AuthModal (guest) or dropdown (logged in)
6. `src/pages/AccountPage.js` — replaces the placeholder with real profile/orders/addresses
7. `src/pages/CheckoutPayment.js` — `handlePlaceOrder` calls API when logged in, simulates for guests
8. `src/pages/CheckoutAddress.js` — saves address to `sessionStorage` for payment step
9. `src/.env` — `REACT_APP_API_URL=http://localhost:5000/api`
