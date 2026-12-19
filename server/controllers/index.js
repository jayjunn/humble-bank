const Transaction = require('../model/model');

const FIELDS = ['account_balance', 'category', 'amount', 'description', 'created', 'spending', 'addMoney'];

const pick = (body) => Object.fromEntries(FIELDS.filter((k) => k in body).map((k) => [k, body[k]]));

const handle = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (e) {
    console.error(e);
    res.status(500).send(e.message);
  }
};

const getTransactions = handle(async (req, res) => {
  res.send(await Transaction.find());
});

const createTransaction = handle(async (req, res) => {
  res.send(await Transaction.create(pick(req.body)));
});

const deleteTransaction = handle(async (req, res) => {
  await Transaction.deleteOne({ _id: req.params.id });
  res.send('deleted');
});

const updateBalance = handle(async (req, res) => {
  await Transaction.findByIdAndUpdate(req.params.id, { account_balance: req.body.account_balance });
  res.send('updated');
});

module.exports = { getTransactions, createTransaction, deleteTransaction, updateBalance };
