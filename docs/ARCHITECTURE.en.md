# Humble Bank — Architecture & Technical Guide

[한국어](./ARCHITECTURE.md) | **English**

## 1. System Architecture

```mermaid
flowchart LR
  subgraph Client["Client (Expo SDK 58 · iOS / Android / Web)"]
    UI["Expo Router Screens"]
    RQ["TanStack Query v5<br/>+ AsyncStorage Persist"]
    JT["Jotai Store<br/>(token, search)"]
    AX["Axios Client"]
  end

  subgraph Server["API Server (Node 20+ · Express 5)"]
    AUTH["Auth Middleware<br/>(JWT)"]
    ROUTES["Routes<br/>auth / me / transactions / ai / gmail / capture"]
    SVC["Services<br/>receiptSync / capture"]
    GMN["Gemini Client<br/>(Structured JSON)"]
  end

  subgraph External["Database & External Services"]
    DB[("MongoDB Atlas<br/>(Mongoose 9)")]
    GEMINI["Google Gemini API"]
    GMAIL["Gmail API / OAuth 2.0"]
    SHORTCUT["iOS Shortcuts<br/>(Apple Pay)"]
  end

  UI --> RQ
  UI --> JT
  RQ --> AX
  AX --> AUTH --> ROUTES
  ROUTES --> DB
  ROUTES --> SVC
  SVC --> GMN --> GEMINI
  ROUTES --> GMN
  SVC --> GMAIL
  SHORTCUT -->|"POST /capture"| ROUTES
```

---

## 2. Tech Stack

| Layer | Technology |
| --- | --- |
| **App / Web Framework** | Expo SDK 58 (React Native 0.88, React 19), Expo Router, TypeScript |
| **Server State / Offline** | TanStack Query v5, `@tanstack/query-async-storage-persister`, NetInfo, axios |
| **Client State** | Jotai (auth token, search query) |
| **Styling / Motion** | `twrnc` (Tailwind tokens), Reanimated 4, `expo-linear-gradient`, `expo-haptics`, `react-native-svg` |
| **API Server** | Node.js >= 20, Express 5.3, Mongoose 9.13, `bcryptjs`, `jsonwebtoken`, `cors` |
| **Database** | MongoDB / MongoDB Atlas |
| **AI & Integrations** | Google Gemini API (`gemini-3.8-flash` default, `responseSchema`), Gmail API + Google OAuth 2.0 |
| **Security** | JWT Bearer auth, bcrypt password hashing, `AES-256-GCM` encryption for OAuth tokens |
| **Testing** | Jest + React Native Testing Library (Client), `node:test` + Supertest + `mongodb-memory-server` (Server) |
| **CI/CD & Hosting** | GitHub Actions, Render (API), MongoDB Atlas (DB), Vercel (Web), EAS Update (Mobile) |

---

## 3. Directory Structure

```text
humble-bank/
├── .github/workflows/
│   ├── ci.yml                  # Server & client CI checks
│   └── vercel-discord.yml      # Vercel deploy notifications to Discord
├── docs/
│   ├── APP_OVERVIEW.md         # App overview (Korean)
│   ├── APP_OVERVIEW.en.md      # App overview (English)
│   ├── ARCHITECTURE.md         # Architecture guide (Korean)
│   ├── ARCHITECTURE.en.md      # Architecture guide (English)
│   ├── AI_FEATURES.md          # Gemini AI feature specs
│   └── screenshots/            # App & AI feature screenshots
├── client/
│   ├── tailwind.config.js      # Design tokens (Deep Plum & Champagne)
│   ├── src/
│   │   ├── app/                # Expo Router screens
│   │   │   ├── _layout.tsx     # Fonts, Query Persist, Jotai, Stack/Modal config
│   │   │   ├── index.tsx       # Entry / redirect
│   │   │   ├── login.tsx       # Login / sign-up / demo
│   │   │   ├── setup.tsx       # Initial budget setup
│   │   │   ├── home.tsx        # Home (BalanceCard, ButlerCard, actions, recent list)
│   │   │   ├── add-spend.tsx   # Add spending modal
│   │   │   ├── add-money.tsx   # Add income modal
│   │   │   ├── should-buy.tsx  # AI "Should I buy this?" modal
│   │   │   ├── details.tsx     # Full transaction search
│   │   │   ├── stats.tsx       # Donut/bar charts, Persona, Wrapped
│   │   │   ├── settings.tsx    # Budget, currency, Gmail, auto-capture, logout
│   │   │   └── transaction/[id].tsx  # Edit / delete transaction modal
│   │   ├── components/         # Reusable UI, charts, AI cards
│   │   ├── hooks/              # queries, useAuth, useCountUp, useGmail
│   │   └── lib/                # api, atoms, categories, queryClient, summary, tw, types
│   └── __tests__/              # Unit & component tests
└── server/
    ├── src/
    │   ├── index.js            # DB connect, demo seed, server startup
    │   ├── app.js              # Express app, middleware, routes, error handler
    │   ├── auth.js             # JWT verification middleware
    │   ├── demo.js             # Demo account seeding
    │   ├── models/             # User, Transaction Mongoose models
    │   ├── routes/             # auth, me, transactions, ai, gmail, capture
    │   ├── services/           # receiptSync, capture business logic
    │   └── lib/                # gemini, gmail, crypto, categories
    └── test/                   # API integration tests & Gmail unit tests
```

---

## 4. Client Architecture

### Offline-First & Optimistic Updates
- `client/src/lib/queryClient.ts` registers all mutation functions and optimistic handlers globally via `queryClient.setMutationDefaults` (`create`, `update`, `delete`, `budget`, `currency`).
- `onMutate` updates the cached transaction list immediately with a temporary `temp-*` ID shown as `Syncing…`.
- `onError` rolls back to the previous snapshot; `onSettled` refetches fresh server state.
- Offline mutations are persisted in AsyncStorage and replayed automatically on startup with `resumePausedMutations()`.
- `onlineManager` connects to NetInfo, and `OfflineBanner` displays pending sync counts.

### Authentication & HTTP Client
- Axios request interceptor in `client/src/lib/api.ts` reads the JWT from Jotai `tokenAtom` and attaches `Authorization: Bearer <token>`.
- Response interceptor clears stored tokens and logs out on `401` responses.

---

## 5. Backend API & Data Models

### Route Overview

| Prefix | Auth | Endpoints |
| --- | :---: | --- |
| `/health` | Public | `GET /health` |
| `/auth` | Public | `POST /auth/signup`, `POST /auth/login` |
| `/me` | JWT | `GET /me`, `PUT /me/budget`, `PUT /me/currency`, `GET/POST /me/capture-key` |
| `/transactions` | JWT | `GET /transactions`, `POST /transactions`, `PUT /transactions/:id`, `DELETE /transactions/:id` |
| `/ai` | JWT | `POST /ai/category`, `/ai/butler`, `/ai/parse`, `/ai/should-buy`, `/ai/persona`, `/ai/wrapped` |
| `/gmail` | Mixed | `GET /gmail/connect`, `GET /gmail/callback`, `POST /gmail/sync`, `DELETE /gmail` |
| `/capture` | Capture Key | `POST /capture` (iOS Shortcuts payment auto-capture) |

### Data Models
- **User (`server/src/models/User.js`):** email, bcrypt password hash, monthly `budget`, `currency`, Gmail OAuth state (`AES-256-GCM` encrypted tokens), personal capture key
- **Transaction (`server/src/models/Transaction.js`):** `userId`, `amount` (negative = spend, positive = income), `description`, `category`, `created`, `source` (`manual` | `gmail` | `capture`)

### Error Handling
- Express 5 automatically forwards rejected async handlers to the central error middleware in `server/src/app.js`.
- Mongoose `ValidationError` and `CastError` map to `400`; unconfigured AI routes return `503`.

---

## 6. Environment Variables

### Server (`server/`)
| Variable | Required | Description |
| --- | :---: | --- |
| `MONGO_URL` | Recommended | MongoDB connection string (defaults to `mongodb://localhost:27017/humble-bank`) |
| `JWT_SECRET` | Yes | Secret for signing JWT tokens |
| `GEMINI_API_KEY` | For AI | Google Gemini API key |
| `GEMINI_MODEL` | Optional | Defaults to `gemini-3.8-flash` |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | For Gmail | Google OAuth 2.0 credentials |
| `GOOGLE_REDIRECT_URI` / `APP_URL` | Optional | OAuth callback and web redirect URLs |

### Client (`client/`)
| Variable | Description |
| --- | --- |
| `EXPO_PUBLIC_API_URL` | Backend API base URL (defaults to `https://humble-bank-api.onrender.com`) |

---

## 7. Testing & Deployment

```bash
# Server integration & unit tests (mongodb-memory-server)
cd server && npm test

# Client lint, typecheck & tests
cd client && npm run lint && npm run typecheck && npm test
```

| Component | Host | Notes |
| --- | --- | --- |
| API Server | Render | `cd server && npm start` |
| Database | MongoDB Atlas | Demo account auto-seeded on fresh DB |
| Web Client | Vercel | `client/vercel.json` |
| Mobile App | EAS Update | `preview` channel |
