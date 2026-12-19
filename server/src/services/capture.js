const crypto = require('crypto');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const gemini = require('../lib/gemini');
const { encrypt } = require('../lib/crypto');
const { SPEND_CATEGORIES } = require('../lib/categories');

const hash = (key) => crypto.createHash('sha256').update(key).digest('hex');

const newCaptureKey = () => {
  const key = `hb_${crypto.randomBytes(24).toString('base64url')}`;
  return { key, keyHash: hash(key), encrypted: encrypt(key) };
};

const userForKey = (key) => (key?.startsWith('hb_') ? User.findOne({ 'capture.keyHash': hash(key) }) : null);

const SYMBOLS = { '₩': 'KRW', '£': 'GBP', '$': 'USD', '€': 'EUR', '¥': 'JPY', 원: 'KRW' };

// Shortcuts pass Wallet amounts as text like "₩5,600", "£4.20" or "5,600원".
const parseAmount = (value) => {
  if (typeof value === 'number') return { amount: Math.abs(value) };
  const text = String(value ?? '');
  const symbol = Object.keys(SYMBOLS).find((s) => text.includes(s));
  const currency = symbol ? SYMBOLS[symbol] : (text.match(/\b(KRW|GBP|USD|EUR|JPY)\b/i)?.[1]?.toUpperCase() ?? null);
  const amount = Number(text.replace(/[^0-9.]/g, ''));
  return { amount: amount > 0 ? amount : null, currency };
};

const categoryFor = async (merchant) => {
  if (!gemini.isConfigured()) return 'other';
  try {
    return await gemini.categorize(merchant);
  } catch {
    return 'other';
  }
};

// Turns one payment (structured fields from a Wallet transaction, or the raw text of a card
// notification) into a transaction. Returns { transaction } or { skipped: reason }.
async function capture(user, body = {}) {
  let { merchant, amount, currency } = { merchant: String(body.merchant ?? '').trim(), ...parseAmount(body.amount) };
  let category;
  let refund = false;

  if ((!merchant || !amount) && body.text) {
    if (!gemini.isConfigured()) return { skipped: 'AI is not configured on the server' };
    const r = await gemini.extractReceipt({ subject: '', from: String(body.card ?? ''), date: new Date().toISOString(), body: String(body.text).slice(0, 2000) });
    if (!r.isPurchase || !(r.amount > 0)) return { skipped: 'Not a payment' };
    ({ merchant, amount, currency, category } = { merchant: r.merchant, amount: r.amount, currency: r.currency, category: r.category });
    refund = r.isRefund;
  }
  if (!merchant || !amount) return { skipped: 'Missing merchant or amount' };
  if (currency && currency !== user.currency) return { skipped: `Amount is in ${currency}, your app uses ${user.currency}` };

  // The same payment can arrive twice (Wallet + card notification, or a retried shortcut).
  const duplicate = await Transaction.findOne({
    user: user._id,
    description: merchant,
    amount: refund ? amount : -amount,
    created: { $gte: new Date(Date.now() - 3 * 60_000) },
  });
  if (duplicate) return { skipped: 'Already recorded', transaction: duplicate };

  category = refund ? 'income' : SPEND_CATEGORIES.includes(category) ? category : await categoryFor(merchant);
  const transaction = await Transaction.create({
    user: user._id,
    amount: refund ? amount : -amount,
    description: merchant,
    category,
    source: 'capture',
  });
  return { transaction };
}

module.exports = { newCaptureKey, userForKey, capture, parseAmount };
