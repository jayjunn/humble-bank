const router = require('express').Router();
const gemini = require('../lib/gemini');
const Transaction = require('../models/Transaction');
const User = require('../models/User');

const requireAi = (req, res, next) => {
  if (!gemini.isConfigured()) return res.status(503).send({ error: 'AI is not configured' });
  next();
};

const monthBounds = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const remainingDays = Math.max(daysInMonth - now.getDate() + 1, 1);
  return { now, start, remainingDays, monthLabel: now.toLocaleString('en-US', { month: 'long', year: 'numeric' }) };
};

const summarizeMonth = (txs, budget = 0) => {
  const spends = txs.filter((t) => t.amount < 0);
  const spent = -spends.reduce((s, t) => s + t.amount, 0);
  const net = txs.reduce((s, t) => s + t.amount, 0);
  const remaining = budget + net;
  const byCatMap = {};
  for (const t of spends) {
    byCatMap[t.category] = (byCatMap[t.category] || 0) + Math.abs(t.amount);
  }
  const byCategory = Object.entries(byCatMap)
    .map(([category, total]) => ({ category, total: Math.round(total * 100) / 100 }))
    .sort((a, b) => b.total - a.total);
  const biggest = spends.reduce((best, t) => (!best || Math.abs(t.amount) > Math.abs(best.amount) ? t : best), null);
  const spendDays = new Set(spends.map((t) => new Date(t.created).toISOString().slice(0, 10)));
  const dayOfMonth = new Date().getDate();
  const noSpendDays = Math.max(dayOfMonth - spendDays.size, 0);
  return {
    spent: Math.round(spent * 100) / 100,
    remaining: Math.round(remaining * 100) / 100,
    byCategory,
    txCount: txs.length,
    biggest: biggest ? { description: biggest.description, amount: Math.abs(biggest.amount), category: biggest.category } : null,
    noSpendDays,
  };
};

// Suggests a category for a description the user is typing.
router.post('/category', requireAi, async (req, res) => {
  const description = String(req.body?.description ?? '').trim().slice(0, 200);
  if (!description) return res.status(400).send({ error: 'Description is required' });
  res.send({ category: await gemini.categorize(description) });
});

// 1. Butler / Spending Roast one-liner
router.post('/butler', requireAi, async (req, res) => {
  const user = await User.findById(req.userId).lean();
  const { start, remainingDays } = monthBounds();
  const txs = await Transaction.find({ userId: req.userId, created: { $gte: start } }).sort({ created: -1 }).lean();
  const summary = summarizeMonth(txs, user?.budget ?? 0);
  const recent = txs
    .filter((t) => t.amount < 0)
    .slice(0, 12)
    .map((t) => ({ description: t.description, amount: Math.abs(t.amount), category: t.category }));
  res.send(
    await gemini.butlerComment({
      currency: user?.currency ?? 'GBP',
      budget: user?.budget ?? 0,
      spent: summary.spent,
      remaining: summary.remaining,
      remainingDays,
      recent,
    })
  );
});

// 2. Natural-language quick log parser
router.post('/parse', requireAi, async (req, res) => {
  const text = String(req.body?.text ?? '').trim().slice(0, 300);
  if (!text) return res.status(400).send({ error: 'Text is required' });
  const user = await User.findById(req.userId).lean();
  const today = new Date().toISOString().slice(0, 10);
  res.send(await gemini.parseTransaction({ text, today, currency: user?.currency ?? 'GBP' }));
});

// 3. "Should I buy this?" simulator
router.post('/should-buy', requireAi, async (req, res) => {
  const item = String(req.body?.item ?? '').trim().slice(0, 120);
  const price = Number(req.body?.price);
  if (!item || !(price > 0)) return res.status(400).send({ error: 'Item and positive price are required' });
  const user = await User.findById(req.userId).lean();
  const { start, remainingDays } = monthBounds();
  const txs = await Transaction.find({ userId: req.userId, created: { $gte: start } }).lean();
  const summary = summarizeMonth(txs, user?.budget ?? 0);
  const perDay = Math.max(Math.round(summary.remaining / remainingDays), 0);
  res.send(
    await gemini.shouldBuy({
      item,
      price,
      currency: user?.currency ?? 'GBP',
      remaining: summary.remaining,
      remainingDays,
      perDay,
    })
  );
});

// 4. Spending persona card
router.post('/persona', requireAi, async (req, res) => {
  const user = await User.findById(req.userId).lean();
  const { start } = monthBounds();
  const txs = await Transaction.find({ userId: req.userId, created: { $gte: start } }).lean();
  const summary = summarizeMonth(txs, user?.budget ?? 0);
  res.send(
    await gemini.spendingPersona({
      currency: user?.currency ?? 'GBP',
      budget: user?.budget ?? 0,
      spent: summary.spent,
      byCategory: summary.byCategory,
      txCount: summary.txCount,
    })
  );
});

// 5. Monthly "Wrapped" 3-slide mini-story
router.post('/wrapped', requireAi, async (req, res) => {
  const user = await User.findById(req.userId).lean();
  const { start, monthLabel } = monthBounds();
  const txs = await Transaction.find({ userId: req.userId, created: { $gte: start } }).lean();
  const summary = summarizeMonth(txs, user?.budget ?? 0);
  res.send(
    await gemini.monthlyWrapped({
      currency: user?.currency ?? 'GBP',
      monthLabel,
      budget: user?.budget ?? 0,
      spent: summary.spent,
      byCategory: summary.byCategory,
      biggest: summary.biggest,
      noSpendDays: summary.noSpendDays,
    })
  );
});

module.exports = router;
