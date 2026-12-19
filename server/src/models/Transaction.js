const { Schema, model } = require('mongoose');

// Positive amount = money in, negative = spending.
const transactionSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  amount: { type: Number, required: true },
  description: { type: String, required: true, trim: true },
  category: { type: String, default: 'other' },
  created: { type: Date, default: Date.now },
  source: { type: String, enum: ['manual', 'gmail', 'capture'], default: 'manual' },
  externalId: String, // Gmail message id for imported receipts
});

// Each email is imported at most once per user.
transactionSchema.index(
  { user: 1, externalId: 1 },
  { unique: true, partialFilterExpression: { externalId: { $type: 'string' } } }
);

module.exports = model('Transaction', transactionSchema);
