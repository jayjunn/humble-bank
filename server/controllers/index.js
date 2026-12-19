const Transaction = require('../model/model');

const getTransaction = async (req, res) => {
  try {
    const budget = await Transaction.find();
    res.status(200).send(budget);
  } catch (e) {
    console.log(e);
    res.status(500).send(e);
  }
};

const postTransaction = async (req, res) => {
  const {
    account_balance,
    category,
    amount,
    description,
    created,
    spending,
    addMoney,
  } = req.body;
  try {
    const transaction = await Transaction.create({
      account_balance,
      category,
      amount,
      description,
      created,
      spending,
      addMoney,
    });
    res.status(200).send(transaction);
  } catch (e) {
    console.log(e);
    res.status(500).send(e);
  }
};

const deleteTransaction = async (req, res) => {
  // id comes from the URL (/transaction/:id); body.id kept for older clients
  const id = req.params.id || req.body?.id;
  try {
    await Transaction.deleteOne({ _id: id });
    res.status(200).send('it has been deleted');
  } catch (err) {
    console.log(err);
    res.status(500).send(err);
  }
};

const putRequest = async (req, res) => {
  const id = req.params.id || req.body?.id;
  const { account_balance } = req.body;
  try {
    await Transaction.findByIdAndUpdate(id, { account_balance });
    res.status(200).send('it has been updated');
  } catch (err) {
    console.log(err);
    res.status(500).send();
  }
};

module.exports = {
  getTransaction,
  postTransaction,
  deleteTransaction,
  putRequest,
};
