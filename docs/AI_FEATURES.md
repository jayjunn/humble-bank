# Humble Bank — AI Features (Gemini)

Humble Bank uses Google's Gemini API (`gemini-3.8-flash` by default, configurable via `GEMINI_MODEL`) with structured JSON output (`responseSchema`) so every AI response matches a strict schema.

All `/ai/*` endpoints require authentication (`Authorization: Bearer <token>`) and return `503 { "error": "AI is not configured" }` when `GEMINI_API_KEY` is not set.

When the user's currency is set to `KRW`, responses are generated in Korean; otherwise they are generated in English.

---

## Overview

| Feature | Endpoint | UI Location | File(s) |
| --- | --- | --- | --- |
| Auto-category suggestion | `POST /ai/category` | Add / Edit transaction | `client/src/components/TransactionForm.tsx` |
| Gmail receipt import | `POST /gmail/sync` | Home / Settings | `server/src/lib/gemini.js`, `server/src/services/receiptSync.js` |
| Butler Note (집사 한마디) | `POST /ai/butler` | Home (below Balance card) | `client/src/components/ButlerCard.tsx` |
| Natural-language Quick Log (자연어 빠른 입력) | `POST /ai/parse` | Add Spend / Add Money | `client/src/components/TransactionForm.tsx` |
| Should I buy this? (살까 말까 판정기) | `POST /ai/should-buy` | Home → modal sheet | `client/src/app/should-buy.tsx` |
| Spending Persona (소비 MBTI) | `POST /ai/persona` | Statistics | `client/src/components/AiInsightsCards.tsx` |
| Monthly Wrapped (월간 리캡) | `POST /ai/wrapped` | Statistics | `client/src/components/AiInsightsCards.tsx` |

---

## Feature Details

### 1. Butler Note (집사 한마디 / 소비 품평)
- **What it does:** Displays a single witty, mature one-liner from a dry-humored private-banking butler reacting to the user's spending so far this month. Includes a refresh button to regenerate.
- **Endpoint:** `POST /ai/butler` (no body required; reads the authenticated user's budget, currency, and current-month transactions from MongoDB).
- **Response:**
  ```json
  {
    "message": "이번 주 커피가 조금 잦으시네요. 원두 농장 지분이라도 알아보실까요?",
    "mood": "tease"
  }
  ```
- **Mood indicator:** `approve` (deep sage `#3D6355`), `tease` (champagne `#C5A46D`), `warn` (muted rose `#8C5258`).
- **Fallback:** Silently hides the card if the AI endpoint is unavailable or unconfigured.

### 2. Natural-language Quick Log (자연어 빠른 입력)
- **What it does:** Lets users type a single line in Korean or English (e.g., `"어제 점심 김치찌개 11000원"` or `"coffee 4.50"`) and auto-fills amount, description, category, and date inside the transaction form.
- **Endpoint:** `POST /ai/parse`
- **Request:**
  ```json
  { "text": "어제 점심 김치찌개 11000원" }
  ```
- **Response:**
  ```json
  {
    "amount": 11000,
    "isSpending": true,
    "description": "김치찌개 점심",
    "category": "food",
    "date": "2026-12-18"
  }
  ```
- **Fallback:** Shows a notice asking the user to enter fields manually.

### 3. Should I buy this? (살까 말까 판정기)
- **What it does:** Modal sheet opened from Home. The user enters an item name and price; Gemini compares it against the remaining monthly budget, days left, and daily allowance to give a verdict.
- **Endpoint:** `POST /ai/should-buy`
- **Request:**
  ```json
  { "item": "Leather cardholder", "price": 85 }
  ```
- **Response:**
  ```json
  {
    "verdict": "wait",
    "headline": "Sleep on it",
    "reason": "Worth 1.7 days of your remaining budget—check back in 48 hours.",
    "daysOfBudget": 1.7
  }
  ```
- **Verdicts:** `buy` (`GO AHEAD`, sage), `wait` (`WAIT 48H`, champagne), `pass` (`SKIP IT`, muted rose).

### 4. Spending Persona (소비 MBTI / 이번 달 캐릭터)
- **What it does:** Generates a shareable personality-style card based on the user's current-month category breakdown and transaction count.
- **Endpoint:** `POST /ai/persona` (no body required).
- **Response:**
  ```json
  {
    "code": "QLM",
    "title": "Quiet Luxury Minimalist",
    "tagline": "Few purchases, deliberate taste, steady pace.",
    "highlights": [
      "Top spend: Bills (31%)",
      "Only 2 impulse cafe visits this week",
      "Comfortably pacing below target"
    ]
  }
  ```

### 5. Monthly Wrapped (월간 리캡 미니 스토리)
- **What it does:** Creates a 3-slide interactive recap on the Statistics screen covering:
  1. Biggest splurge or top habit
  2. Calmest win / no-spend days / pacing
  3. Playful challenge for next month
- **Endpoint:** `POST /ai/wrapped` (no body required).
- **Response:**
  ```json
  {
    "slides": [
      { "label": "Biggest Splurge", "stat": "£120.00", "caption": "Electricity led the month." },
      { "label": "Calmest Win", "stat": "9 days", "caption": "Nine zero-spend days so far." },
      { "label": "Next Challenge", "stat": "12 days", "caption": "Aim for 12 no-spend days next month." }
    ]
  }
  ```

### 6. Auto-category Suggestion (기존 기능)
- **Endpoint:** `POST /ai/category`
- **Request:** `{ "description": "스타벅스 아메리카노" }`
- **Response:** `{ "category": "cafe" }`
- Runs automatically with a 600 ms debounce while typing in `TransactionForm` until the user manually picks a category.

### 7. Gmail Receipt Import (기존 기능)
- Reads receipt/payment/card-approval emails (`승인`, `결제` 등 포함) via read-only Gmail access and calls `extractReceipt()` in `server/src/lib/gemini.js` to extract merchant, amount, currency, date, and category.

---

## Screenshots

| Home + Butler Note | Quick Log (자연어 입력) | Should I buy this? | Persona & Wrapped |
| :---: | :---: | :---: | :---: |
| ![Home with Butler Note](./screenshots/home-ai.png) | ![Quick Log](./screenshots/quick-log.png) | ![Should I buy this?](./screenshots/should-buy.png) | ![Spending Persona and Monthly Wrapped](./screenshots/stats-ai.png) |

---

## Configuration

Set these environment variables on the server (`server/`):

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.8-flash   # optional
```
