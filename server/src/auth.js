const crypto = require('crypto');
const jwt = require('jsonwebtoken');

let SECRET = process.env.JWT_SECRET;
if (!SECRET) {
  // Never fall back to a fixed secret. A random one keeps the server up but logs everyone out on restart.
  SECRET = crypto.randomBytes(32).toString('hex');
  console.warn('JWT_SECRET is not set: using a temporary secret. Set it in the environment.');
}

const signToken = (userId) => jwt.sign({ sub: userId }, SECRET, { expiresIn: '30d' });

const requireAuth = (req, res, next) => {
  const token = req.headers.authorization?.replace(/^Bearer /, '');
  try {
    req.userId = jwt.verify(token, SECRET).sub;
    next();
  } catch {
    res.status(401).send({ error: 'Unauthorized' });
  }
};

module.exports = { signToken, requireAuth, SECRET };
