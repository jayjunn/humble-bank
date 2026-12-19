const router = require('express').Router();
const { userForKey, capture } = require('../services/capture');

const fmt = (n, currency) => new Intl.NumberFormat(currency === 'KRW' ? 'ko-KR' : 'en-GB', { style: 'currency', currency }).format(n);

// Called by the iOS Shortcuts automation. Authenticated with the personal capture key, not the login token,
// and answers with a short line the shortcut can show as a notification.
router.post('/', async (req, res) => {
  const key = req.headers.authorization?.replace(/^Bearer /, '') || req.query.key;
  const user = await userForKey(key);
  if (!user) return res.status(401).send({ ok: false, message: 'Invalid capture key' });

  const result = await capture(user, req.body);
  if (!result.transaction || result.skipped) {
    return res.status(result.transaction ? 200 : 422).send({ ok: !!result.transaction, message: result.skipped });
  }
  const t = result.transaction;
  res.status(201).send({ ok: true, message: `Humble Bank: ${t.description} ${fmt(Math.abs(t.amount), user.currency)} · ${t.category}`, transaction: t });
});

module.exports = router;
