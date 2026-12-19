const router = require('express').Router();
const c = require('./controllers');

router.get('/transaction', c.getTransactions);
router.post('/transaction', c.createTransaction);
router.delete('/transaction/:id', c.deleteTransaction);
router.put('/transaction/:id', c.updateBalance);

module.exports = router;
