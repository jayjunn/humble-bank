const router = require('express').Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const gmail = require('../lib/gmail');
const gemini = require('../lib/gemini');
const { SECRET, requireAuth } = require('../auth');
const { encrypt, decrypt } = require('../lib/crypto');
const { syncReceipts } = require('../services/receiptSync');

const APP_URL = process.env.APP_URL || 'https://humble-bank.vercel.app';
// Where Google may send the user back to: the web app, the native app scheme, Expo Go and local dev.
const allowedRedirect = (url) =>
  typeof url === 'string' &&
  [APP_URL, 'humblebank://', 'exp://', 'http://localhost:', 'http://127.0.0.1:'].some((prefix) => url.startsWith(prefix));

const backTo = (redirect, params) => `${redirect}${redirect.includes('?') ? '&' : '?'}${new URLSearchParams(params)}`;

router.get('/connect', requireAuth, (req, res) => {
  if (!gmail.isConfigured()) return res.status(503).send({ error: 'Gmail is not configured on the server' });
  const redirect = allowedRedirect(req.query.redirect) ? req.query.redirect : `${APP_URL}/settings`;
  const state = jwt.sign({ sub: req.userId, redirect }, SECRET, { expiresIn: '10m' });
  res.send({ url: gmail.authUrl(state) });
});

// Google redirects here after consent. Not behind requireAuth: the signed state carries the user.
router.get('/callback', async (req, res) => {
  let state;
  try {
    state = jwt.verify(String(req.query.state), SECRET);
  } catch {
    return res.status(400).send('Invalid or expired link. Please try connecting Gmail again.');
  }
  if (req.query.error || !req.query.code) return res.redirect(backTo(state.redirect, { gmail: 'cancelled' }));

  try {
    const tokens = await gmail.exchangeCode(String(req.query.code));
    if (!tokens.refresh_token) throw new Error('Google did not return a refresh token');
    const { emailAddress } = await gmail.profile(tokens.access_token);
    await User.findByIdAndUpdate(state.sub, {
      gmail: { refreshToken: encrypt(tokens.refresh_token), email: emailAddress, connectedAt: new Date(), lastSyncAt: null },
    });
    res.redirect(backTo(state.redirect, { gmail: 'connected' }));
  } catch (e) {
    console.error('Gmail connect failed:', e.message);
    res.redirect(backTo(state.redirect, { gmail: 'error' }));
  }
});

router.post('/sync', requireAuth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user?.gmail?.refreshToken) return res.status(400).send({ error: 'Gmail is not connected' });
  if (!gemini.isConfigured()) return res.status(503).send({ error: 'AI is not configured on the server' });
  try {
    res.send(await syncReceipts(user));
  } catch (e) {
    if (e.code === 'invalid_grant') {
      // The user revoked access in their Google account.
      user.gmail = undefined;
      await user.save();
      return res.status(409).send({ error: 'Gmail access was revoked. Please connect again.' });
    }
    throw e;
  }
});

router.delete('/', requireAuth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (user?.gmail?.refreshToken) await gmail.revoke(decrypt(user.gmail.refreshToken));
  if (user) {
    user.gmail = undefined;
    await user.save();
  }
  res.status(204).end();
});

module.exports = router;
