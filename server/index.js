const express = require('express');
const cors = require('cors');
const connectDB = require('./db');
const router = require('./router');

const PORT = process.env.PORT || 3001;

const app = express().use(cors()).use(express.json()).use(router);

connectDB().then(() => {
  app.listen(PORT, () => console.log(`server is listening on ${PORT}`));
});
