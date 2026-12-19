const router = require('express').Router();
const gemini = require('../lib/gemini');

// Suggests a category for a description the user is typing.
router.post('/category', async (req, res) => {
  const description = String(req.body?.description ?? '').trim().slice(0, 200);
  if (!description) return res.status(400).send({ error: 'Description is required' });
  if (!gemini.isConfigured()) return res.status(503).send({ error: 'AI is not configured' });
  res.send({ category: await gemini.categorize(description) });
});

module.exports = router;
