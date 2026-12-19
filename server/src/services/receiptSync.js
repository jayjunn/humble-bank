const Transaction = require('../models/Transaction');
const gmail = require('../lib/gmail');
const gemini = require('../lib/gemini');
const { decrypt } = require('../lib/crypto');

// Imports new receipt emails as transactions. Returns what happened, for the UI.
async function syncReceipts(user, { max = 25 } = {}) {
  const startedAt = new Date();
  const accessToken = await gmail.refreshAccessToken(decrypt(user.gmail.refreshToken));
  const ids = await gmail.listMessageIds(accessToken, { after: user.gmail.lastSyncAt?.getTime(), max });

  const known = new Set(
    (await Transaction.find({ user: user._id, externalId: { $in: ids } }, { externalId: 1 })).map((t) => t.externalId)
  );

  const added = [];
  let skippedCurrency = 0;
  for (const id of ids.filter((i) => !known.has(i))) {
    const message = await gmail.getMessage(accessToken, id);
    let receipt;
    try {
      receipt = await gemini.extractReceipt(message);
    } catch (e) {
      if (/Gemini 429/.test(e.message)) break; // rate limited: pick up the rest next time
      console.warn(`Skipping email ${id}: ${e.message}`);
      continue;
    }
    if (!receipt.isPurchase || !(receipt.amount > 0)) continue;
    if (receipt.currency?.toUpperCase() !== user.currency) {
      skippedCurrency += 1; // no exchange rates: only import receipts in the user's currency
      continue;
    }
    const created = /^\d{4}-\d{2}-\d{2}$/.test(receipt.date) ? new Date(`${receipt.date}T12:00:00`) : new Date(message.internalDate);
    const t = await Transaction.create({
      user: user._id,
      amount: receipt.isRefund ? receipt.amount : -receipt.amount,
      description: receipt.merchant || message.subject || 'Receipt',
      category: receipt.isRefund ? 'income' : receipt.category,
      created,
      source: 'gmail',
      externalId: id,
    }).catch((e) => (e.code === 11000 ? null : Promise.reject(e))); // imported concurrently
    if (t) added.push(t);
  }

  user.gmail.lastSyncAt = startedAt;
  await user.save();
  return { scanned: ids.length, added: added.length, skippedCurrency, transactions: added };
}

module.exports = { syncReceipts };
