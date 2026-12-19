const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const router = require('./router');

const PORT = process.env.PORT || 3001;
const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/budget';

const app = express();

app //
  .use(cors())
  .use(express.json())
  .use(router);

async function start() {
  await mongoose.connect(MONGODB_URI);
  app.listen(PORT, () => {
    console.log(`server is listening on ${PORT}`);
  });
}

if (require.main === module) {
  start().catch((err) => {
    console.error('Failed to start server', err);
    process.exit(1);
  });
}

module.exports = { app, start };
