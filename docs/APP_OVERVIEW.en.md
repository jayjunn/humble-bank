# Humble Bank — App Overview

[한국어](./APP_OVERVIEW.md) | **English**

**Humble Bank** is a calm, focused personal budgeting app that tells you *how much you can still spend this month, and where your money went*.

- **Web demo:** [humble-bank.vercel.app](https://humble-bank.vercel.app) (tap **"Try the demo account"** on the login screen)
- **Mobile:** Open the `preview` channel of [@jayjunn/humble-bank](https://expo.dev/@jayjunn/humble-bank) in Expo Go
- **Platforms:** iOS · Android · Web (single codebase)
- **Currencies:** `KRW` · `GBP` · `USD` · `EUR` · `JPY`

---

## Screenshots

### Home & AI Features (Deep Plum & Champagne Redesign)
| Home + Butler Note | Natural-language Quick Log | Should I buy this? | Persona & Wrapped |
| :---: | :---: | :---: | :---: |
| ![Home with Butler Note](./screenshots/home-ai.png) | ![Quick Log](./screenshots/quick-log.png) | ![Should I buy this?](./screenshots/should-buy.png) | ![Spending Persona and Monthly Wrapped](./screenshots/stats-ai.png) |

---

## Design Tone & Manner

The redesign preserves the app's minimalist, light, purple-accented identity while elevating it into a **mature, quiet-luxury private-banking aesthetic**.

| Token | Hex | Usage |
| --- | --- | --- |
| `primary` | `#2B1945` | Hero card, primary CTA buttons, selected states |
| `accent` | `#C5A46D` | Hairline accents, progress bar, highlights |
| `canvas` | `#F7F6F3` | Warm alabaster background |
| `surface` | `#FFFFFF` | Cards, inputs, list surfaces |
| `ink` | `#1A1722` | Primary copy and numeric figures |
| `positive` | `#3D6355` | Income / buy verdicts |
| `danger` | `#8C5258` | Spending / pass verdicts |

- Tighter, compact component proportions and refined typography scale
- Muted editorial category tones instead of bright candy pastels

---

## Core Features

### 1. Monthly Budget & Daily Allowance
- Shows remaining balance, amount spent, monthly goal, days remaining, and ideal daily spend (`PER DAY`)
- Smooth count-up balance animation and animated spending progress bar

### 2. Transactions & Management
- Add, edit, and delete spending or income with categories (swipe-to-delete on mobile / long-press on web)
- Full transaction search (`Details`)
- Offline-first caching and background sync once connectivity returns

### 3. Statistics & Visualization (`Statistics`)
- **Category Donut Chart:** Interactive slice selection highlighting category totals
- **Last 6 Months Bar Chart:** Compares monthly spending against your budget threshold

### 4. Accounts & Multi-Currency
- Email/password sign-up and JWT-based authentication with strict per-user data isolation
- Switch currency (`KRW`, `GBP`, `USD`, `EUR`, `JPY`) and monthly budget goal from Settings

### 5. Receipt & Payment Auto-Capture
- **Gmail Receipts:** Connect Gmail (read-only OAuth) to automatically turn receipts, payment confirmations, and card approval alerts into transactions
- **iOS Shortcuts Auto-Capture:** Send Apple Pay payments or card notification text to `POST /capture` using a personal capture key (duplicate entries are ignored)

### 6. Gemini AI Features
See [AI_FEATURES.md](./AI_FEATURES.md) for full request/response schemas.

- **Auto-category suggestion:** Predicts category as you type a description
- **Butler Note:** A witty, dry-humored one-liner reacting to your current month's spending
- **Natural-language Quick Log:** Parse one line like `"어제 점심 김치찌개 11000원"` or `"coffee 4.50"` into amount, description, category, and date
- **Should I buy this?:** Compares a potential purchase against your remaining budget and days left (`GO AHEAD / WAIT 48H / SKIP IT`)
- **Spending Persona:** Generates a shareable monthly archetype card with code, title, and 3 highlights
- **Monthly Wrapped:** Interactive 3-slide recap (biggest splurge, calmest win, next month's challenge)

> When currency is set to `KRW`, AI responses are generated in Korean; otherwise they are generated in English.

---

## Running Locally

Requirements: Node 20+, MongoDB (local or `MONGO_URL`)

```bash
# 1. API server (http://localhost:3001)
cd server
npm install
JWT_SECRET=dev npm run dev
npm run seed          # optional: reset demo account (demo@humblebank.app / demo1234)

# 2. Client app
cd client
npm install
cp .env.example .env.local
npx expo start        # w: web, QR: Expo Go
```

---

## Related Docs

- [Architecture & Technical Guide](./ARCHITECTURE.en.md)
- [Gemini AI Features](./AI_FEATURES.md)
