const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  account_balance: Number,
  category: String,
  amount: Number,
  description: String,
  created: Date,
  spending: Boolean,
  addMoney: Boolean,
});

module.exports = mongoose.model('Budget', transactionSchema);
