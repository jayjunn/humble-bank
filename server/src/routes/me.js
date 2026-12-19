const router = require('express').Router();
const User = require('../models/User');
const { CURRENCIES } = require('../lib/categories');
const { newCaptureKey } = require('../services/capture');
const { decrypt } = require('../lib/crypto');

const toProfile = (user) => ({
  email: user.email,
  budget: user.budget,
  currency: user.currency,
  gmail: user.gmail?.refreshToken
    ? { connected: true, email: user.gmail.email, lastSyncAt: user.gmail.lastSyncAt ?? null }
    : { connected: false },
  capture: { enabled: !!user.capture?.keyHash },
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

// Creates (or rotates) the key the iOS Shortcut sends to POST /capture.
router.post('/capture-key', async (req, res) => {
  const { key, keyHash, encrypted } = newCaptureKey();
  await User.findByIdAndUpdate(req.userId, { capture: { keyHash, key: encrypted } });
  res.send({ key });
});

router.get('/capture-key', async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user?.capture?.key) return res.status(404).send({ error: 'No capture key yet' });
  res.send({ key: decrypt(user.capture.key) });
});

module.exports = router;
module.exports.toProfile = toProfile;
