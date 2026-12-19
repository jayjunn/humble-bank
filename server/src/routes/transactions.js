const router = require('express').Router();
const Transaction = require('../models/Transaction');

const FIELDS = ['amount', 'description', 'category', 'created']; // source/externalId are server-only
const pick = (body = {}) => Object.fromEntries(FIELDS.filter((k) => k in body).map((k) => [k, body[k]]));

router.get('/', async (req, res) => {
  res.send(await Transaction.find({ user: req.userId }).sort({ created: -1 }));
});

router.post('/', async (req, res) => {
  res.status(201).send(await Transaction.create({ ...pick(req.body), user: req.userId }));
});

router.put('/:id', async (req, res) => {
  const updated = await Transaction.findOneAndUpdate({ _id: req.params.id, user: req.userId }, pick(req.body), {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!updated) return res.status(404).send({ error: 'Not found' });
  res.send(updated);
});

router.delete('/:id', async (req, res) => {
  const { deletedCount } = await Transaction.deleteOne({ _id: req.params.id, user: req.userId });
  if (!deletedCount) return res.status(404).send({ error: 'Not found' });
  res.status(204).end();
});

module.exports = router;
