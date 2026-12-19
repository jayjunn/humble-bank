const { SPEND_CATEGORIES } = require('./categories');

const MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models';

const isConfigured = () => !!process.env.GEMINI_API_KEY;

// One structured-output call: the response is guaranteed to match `schema`.
async function generateJson(prompt, schema) {
  const res = await fetch(`${ENDPOINT}/${MODEL}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', responseSchema: schema, temperature: 0 },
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

module.exports = { isConfigured, categorize, extractReceipt, MODEL };
