const { SPEND_CATEGORIES } = require('./categories');

const MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models';

const isConfigured = () => !!process.env.GEMINI_API_KEY;

// One structured-output call: the response is guaranteed to match `schema`.
async function generateJson(prompt, schema, temperature = 0) {
  const res = await fetch(`${ENDPOINT}/${MODEL}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', responseSchema: schema, temperature },
    }),
  });
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
  return JSON.parse(text);
}

async function categorize(description) {
  const { category } = await generateJson(
    `Pick the spending category for this purchase description from a budgeting app.\n` +
      `Descriptions may be in Korean or English.\nDescription: ${JSON.stringify(description)}`,
    {
      type: 'OBJECT',
      properties: { category: { type: 'STRING', enum: SPEND_CATEGORIES } },
      required: ['category'],
    }
  );
  return SPEND_CATEGORIES.includes(category) ? category : 'other';
}

const RECEIPT_SCHEMA = {
  type: 'OBJECT',
  properties: {
    isPurchase: { type: 'BOOLEAN', description: 'true only for a completed payment, card approval, receipt or refund' },
    isRefund: { type: 'BOOLEAN' },
    merchant: { type: 'STRING', description: 'Shop or service name, short' },
    amount: { type: 'NUMBER', description: 'Total charged (or refunded), positive number' },
    currency: { type: 'STRING', description: 'ISO 4217 code, e.g. KRW, GBP, USD' },
    date: { type: 'STRING', description: 'Purchase date as YYYY-MM-DD' },
    category: { type: 'STRING', enum: SPEND_CATEGORIES },
  },
  required: ['isPurchase', 'isRefund', 'merchant', 'amount', 'currency', 'date', 'category'],
};

// Reads one email and says whether it records money actually spent, and how much.
async function extractReceipt({ subject, from, date, body }) {
  return generateJson(
    [
      'You read emails for a personal budgeting app.',
      'Decide if this email confirms money actually spent or refunded: an order receipt, payment confirmation,',
      'card approval notice (e.g. Korean "승인" / "결제" alerts) or refund. Newsletters, ads, shipping updates',
      'without a charged amount, quotes and cancelled orders are NOT purchases.',
      'If it is a purchase, return the total charged, its currency, the purchase date and a short merchant name.',
      '',
      `From: ${from}`,
      `Date: ${date}`,
      `Subject: ${subject}`,
      '',
      body,
    ].join('\n'),
    RECEIPT_SCHEMA
  );
}

const langHint = (currency) => (currency === 'KRW' ? 'Respond in witty, polite Korean.' : 'Respond in witty, polite English.');

// 1. Spending Roast / Butler Commentary
async function butlerComment({ currency, budget, spent, remaining, remainingDays, recent }) {
  const mood = ['approve', 'tease', 'warn'];
  return generateJson(
    [
      'You are a refined, slightly dry-humored private banking butler inside a minimalist budgeting app called Humble Bank.',
      'Write ONE short, witty, charming sentence (max 90 chars) reacting to the user\'s spending this week.',
      'Keep it warm, mature, and playful—never mean or preachy.',
      langHint(currency),
      `Budget: ${budget} ${currency}, Spent: ${spent}, Remaining: ${remaining}, Days left: ${remainingDays}.`,
      `Recent spending: ${JSON.stringify(recent.slice(0, 12))}`,
    ].join('\n'),
    {
      type: 'OBJECT',
      properties: {
        message: { type: 'STRING' },
        mood: { type: 'STRING', enum: mood },
      },
      required: ['message', 'mood'],
    },
    0.8
  );
}

// 2. Natural-language Quick Log parser
async function parseTransaction({ text, today, currency }) {
  const result = await generateJson(
    [
      'Parse this single-line personal finance entry into structured JSON.',
      'Supports Korean and English (e.g., "어제 점심 김치찌개 11000원", "coffee 4.50", "월급 300만원").',
      `Today is ${today}. Default currency is ${currency}.`,
      `Text: ${JSON.stringify(text)}`,
    ].join('\n'),
    {
      type: 'OBJECT',
      properties: {
        amount: { type: 'NUMBER', description: 'Positive numeric amount' },
        isSpending: { type: 'BOOLEAN', description: 'true for spending, false for income/refund' },
        description: { type: 'STRING', description: 'Short clean item description' },
        category: { type: 'STRING', enum: [...SPEND_CATEGORIES, 'income'] },
        date: { type: 'STRING', description: 'YYYY-MM-DD' },
      },
      required: ['amount', 'isSpending', 'description', 'category', 'date'],
    },
    0
  );
  const allowed = [...SPEND_CATEGORIES, 'income'];
  return {
    ...result,
    category: allowed.includes(result.category) ? result.category : result.isSpending ? 'other' : 'income',
  };
}

// 3. "Should I buy this?" Simulator
async function shouldBuy({ item, price, currency, remaining, remainingDays, perDay }) {
  return generateJson(
    [
      'You are a refined, witty private-banking advisor inside Humble Bank.',
      'The user is deciding whether to buy something right now.',
      'Return verdict: "buy" (comfortable), "wait" (think 48h), or "pass" (hurts the month).',
      'Calculate coffeeDays / dailyBudgetDays roughly as price / max(perDay, 1) rounded to 1 decimal.',
      'Write a short, playful, mature reason (max 110 chars).',
      langHint(currency),
      `Item: ${JSON.stringify(item)}, Price: ${price} ${currency}.`,
      `Remaining budget: ${remaining} ${currency}, Days left: ${remainingDays}, Per-day allowance: ${perDay} ${currency}.`,
    ].join('\n'),
    {
      type: 'OBJECT',
      properties: {
        verdict: { type: 'STRING', enum: ['buy', 'wait', 'pass'] },
        headline: { type: 'STRING', description: 'Short 2-4 word verdict title' },
        reason: { type: 'STRING' },
        daysOfBudget: { type: 'NUMBER' },
      },
      required: ['verdict', 'headline', 'reason', 'daysOfBudget'],
    },
    0.75
  );
}

// 4. Spending Persona Card (MBTI / archetype)
async function spendingPersona({ currency, budget, spent, byCategory, txCount }) {
  return generateJson(
    [
      'You are a stylish editorial writer for Humble Bank.',
      'Based on the user\'s monthly spending mix, assign a fun, flattering-but-honest spending persona (like a personality card).',
      'Return a short 3-4 letter uppercase code (e.g., "QLM", "CFK"), a catchy title, a 1-sentence tagline, and exactly 3 concise highlights.',
      langHint(currency),
      `Budget: ${budget} ${currency}, Spent: ${spent} ${currency}, Transactions: ${txCount}.`,
      `By category: ${JSON.stringify(byCategory)}`,
    ].join('\n'),
    {
      type: 'OBJECT',
      properties: {
        code: { type: 'STRING' },
        title: { type: 'STRING' },
        tagline: { type: 'STRING' },
        highlights: { type: 'ARRAY', items: { type: 'STRING' } },
      },
      required: ['code', 'title', 'tagline', 'highlights'],
    },
    0.85
  );
}

// 5. Monthly "Wrapped" Mini-Story (3 slides)
async function monthlyWrapped({ currency, monthLabel, budget, spent, byCategory, biggest, noSpendDays }) {
  return generateJson(
    [
      'You are creating a sleek 3-slide monthly recap ("Wrapped") for Humble Bank.',
      'Slide 1: biggest splurge or top habit.',
      'Slide 2: calmest win / no-spend days / pacing.',
      'Slide 3: one playful, achievable challenge for next month.',
      'Keep each slide punchy: label (1-2 words), stat (short value), caption (max 70 chars).',
      langHint(currency),
      `Month: ${monthLabel}, Budget: ${budget} ${currency}, Spent: ${spent} ${currency}, No-spend days: ${noSpendDays}.`,
      `Top category breakdown: ${JSON.stringify(byCategory.slice(0, 5))}`,
      `Biggest single spend: ${JSON.stringify(biggest)}`,
    ].join('\n'),
    {
      type: 'OBJECT',
      properties: {
        slides: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              label: { type: 'STRING' },
              stat: { type: 'STRING' },
              caption: { type: 'STRING' },
            },
            required: ['label', 'stat', 'caption'],
          },
        },
      },
      required: ['slides'],
    },
    0.8
  );
}

module.exports = {
  isConfigured,
  categorize,
  extractReceipt,
  butlerComment,
  parseTransaction,
  shouldBuy,
  spendingPersona,
  monthlyWrapped,
  MODEL,
};
