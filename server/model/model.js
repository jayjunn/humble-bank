const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  account_balance: { type: Number },
  category: { type: String },
  amount: { type: Number },
  description: { type: String },
  created: { type: Date },
  spending: { type: Boolean },
  addMoney: { type: Boolean },
});

const Transaction = mongoose.model('Budget', transactionSchema);

module.exports = Transaction;
