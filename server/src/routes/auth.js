const router = require('express').Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { signToken } = require('../auth');

const credentials = (body) => {
  const { email, password } = body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string' || password.length < 6) return null;
  return { email: email.toLowerCase().trim(), password };
};

router.post('/signup', async (req, res) => {
  const creds = credentials(req.body);
  if (!creds) return res.status(400).send({ error: 'Email and a 6+ character password are required' });
  if (await User.exists({ email: creds.email })) return res.status(409).send({ error: 'Email already registered' });
  const user = await User.create({ email: creds.email, passwordHash: await bcrypt.hash(creds.password, 10) });
  res.status(201).send({ token: signToken(user.id) });
});

router.post('/login', async (req, res) => {
  const creds = credentials(req.body);
  const user = creds && (await User.findOne({ email: creds.email }));
  if (!user || !(await bcrypt.compare(creds.password, user.passwordHash))) {
    return res.status(401).send({ error: 'Wrong email or password' });
  }
  res.send({ token: signToken(user.id) });
});

module.exports = router;
