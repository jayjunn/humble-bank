const { Schema, model } = require('mongoose');

// Positive amount = money in, negative = spending.
const transactionSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  amount: { type: Number, required: true },
  description: { type: String, required: true, trim: true },
  category: { type: String, default: 'other' },
  created: { type: Date, default: Date.now },
});

module.exports = model('Transaction', transactionSchema);
