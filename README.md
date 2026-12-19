# Humble Bank 💰

A budget app that tells you how much you can still spend this month, and where your money went.

**Live demo:** [humble-bank.vercel.app](https://humble-bank.vercel.app) · tap **"Try the demo account"** on the login screen.
On a phone, open the `preview` channel of [@jayjunn/humble-bank](https://expo.dev/@jayjunn/humble-bank) in Expo Go.

<p>
  <img src="docs/screenshots/login.png" width="200" />
  <img src="docs/screenshots/home.png" width="200" />
  <img src="docs/screenshots/add.png" width="200" />
  <img src="docs/screenshots/stats.png" width="200" />
</p>

## Features

- **Monthly budget**: balance left this month, days to go and an ideal daily budget
- **Spending and income** with categories, editing, swipe-to-delete and search
- **Statistics**: spending by category (donut) and the last six months against your budget (bars)
- **Accounts**: sign up / log in with JWT; every user only sees their own data
- **Gemini auto-categories**: while you type a description, Gemini picks the category (structured output, fixed enum)
- **Gmail receipts**: connect Gmail (read-only OAuth) and receipts, payment confirmations and card approval emails
  become transactions automatically; Gemini extracts merchant, amount, currency, date and category
- **Auto-capture**: an iPhone Shortcuts automation (Wallet/Transaction trigger) posts each Apple Pay payment to
  `POST /capture` with a personal key; card-app notification text works too, parsed by Gemini. Duplicates are ignored
- **Currencies**: KRW, GBP, USD, EUR, JPY
- **Works offline**: the cache is persisted, and changes made offline are queued and sent when the connection is back, even after the app was closed
- **Optimistic UI**: adding, editing and deleting update the screen instantly and roll back if the server rejects the change
- **Motion**: spring press feedback, staggered list entrances and layout transitions, count-up balance, animated budget bar, charts that draw in, haptics on save and delete
- iOS, Android and web from one codebase

## Tech stack

| | |
|---|---|
| App | Expo SDK 58 (React Native 0.88, React 19), Expo Router, TypeScript |
| Server state | TanStack Query v5 + persist client (AsyncStorage), axios |
| Client state | Jotai |
| Styling | Tailwind via [twrnc](https://github.com/jaredh159/tailwind-react-native-classnames) |
| Charts | Hand-built with react-native-svg, animated with Reanimated 4 |
| UI | Inter, expo-linear-gradient, expo-haptics |
| API | Node, Express 5, Mongoose 9, MongoDB, JWT, bcrypt |
| AI / integrations | Gemini API (structured output), Gmail API + Google OAuth (tokens encrypted with AES-256-GCM) |
| Tests | Jest, React Native Testing Library, Supertest, mongodb-memory-server |
| CI / hosting | GitHub Actions, Render (API), MongoDB Atlas, Vercel (web), EAS Update (app) |

### How offline + optimistic updates work

All mutations are registered with `queryClient.setMutationDefaults` in
[`client/src/lib/queryClient.ts`](client/src/lib/queryClient.ts). Each one updates the cached list
in `onMutate`, rolls back in `onError` and refetches in `onSettled`. Because the mutation function
lives in the defaults rather than in a component, mutations that were paused offline can be
persisted with the cache and resumed (`resumePausedMutations`) the next time the app starts.
`onlineManager` is wired to NetInfo, and a banner shows how many changes are waiting to sync.

## Project structure

```
client/                Expo app
  src/app/             screens (Expo Router)
  src/components/      UI, charts
  src/hooks/           React Query hooks, auth
  src/lib/             api client, query client, summary maths, categories
  __tests__/           unit + component tests
server/                Express API
  src/routes/          auth, me (budget), transactions
  test/                API integration tests (in-memory MongoDB)
```

## Running locally

Requirements: Node 20+, and MongoDB running locally (or a `MONGO_URL`).

```bash
# API on http://localhost:3001
cd server
npm install
JWT_SECRET=dev npm run dev
npm run seed            # optional: reset the demo account (demo@humblebank.app / demo1234)

# App
cd client
npm install
cp .env.example .env.local   # points the app at your local API
npx expo start               # press w for web, or scan the QR code with Expo Go
```

Without `EXPO_PUBLIC_API_URL` the app talks to the deployed API at `https://humble-bank-api.onrender.com`.

### Checks

```bash
cd server && npm test
cd client && npm run lint && npm run typecheck && npm test
```

## Deployment

| Part | Where | Notes |
|---|---|---|
| API | Render | build `cd server && npm install`, start `cd server && npm start`; env `MONGO_URL`, `JWT_SECRET`, `GEMINI_API_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (optional `GEMINI_MODEL`, `GOOGLE_REDIRECT_URI`, `APP_URL`) |
| Database | MongoDB Atlas | the demo account is created on first start if it doesn't exist |
| Web | Vercel | root `client`, settings in `client/vercel.json` |
| App | EAS Update | `npx eas-cli@latest init`, `npx eas-cli@latest update:configure`, then `npx eas-cli@latest update --channel preview` |
