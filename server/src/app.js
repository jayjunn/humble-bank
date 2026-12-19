const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { requireAuth } = require('./auth');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => res.send({ ok: true }));
app.use('/auth', require('./routes/auth'));
app.use('/me', requireAuth, require('./routes/me'));
app.use('/transactions', requireAuth, require('./routes/transactions'));
app.use('/ai', requireAuth, require('./routes/ai'));
app.use('/gmail', require('./routes/gmail'));
app.use('/capture', require('./routes/capture'));

// Express 5 forwards rejected async handlers here.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof mongoose.Error.ValidationError || err instanceof mongoose.Error.CastError) {
    return res.status(400).send({ error: err.message });
  }
  console.error(err);
  res.status(500).send({ error: 'Something went wrong' });
});

module.exports = app;
