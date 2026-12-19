const router = require('express').Router();
const User = require('../models/User');
const { CURRENCIES } = require('../lib/categories');

const toProfile = (user) => ({
  email: user.email,
  budget: user.budget,
  currency: user.currency,
  gmail: user.gmail?.refreshToken
    ? { connected: true, email: user.gmail.email, lastSyncAt: user.gmail.lastSyncAt ?? null }
    : { connected: false },
});

router.get('/', async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(401).send({ error: 'Unauthorized' });
  res.send(toProfile(user));
});

router.put('/budget', async (req, res) => {
  const budget = Number(req.body?.budget);
  if (!(budget > 0)) return res.status(400).send({ error: 'Budget must be a positive number' });
  const user = await User.findByIdAndUpdate(req.userId, { budget }, { returnDocument: 'after' });
  res.send(toProfile(user));
});

router.put('/currency', async (req, res) => {
  const currency = req.body?.currency;
  if (!CURRENCIES.includes(currency)) return res.status(400).send({ error: `Currency must be one of ${CURRENCIES.join(', ')}` });
  const user = await User.findByIdAndUpdate(req.userId, { currency }, { returnDocument: 'after' });
  res.send(toProfile(user));
});

module.exports = router;
module.exports.toProfile = toProfile;
