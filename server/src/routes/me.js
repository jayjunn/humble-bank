const router = require('express').Router();
const User = require('../models/User');

const toProfile = (user) => ({ email: user.email, budget: user.budget });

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

module.exports = router;
