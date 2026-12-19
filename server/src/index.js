const mongoose = require('mongoose');
const app = require('./app');
const { seedDemo } = require('./demo');

const PORT = process.env.PORT || 3001;
const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017/humble-bank';

(async () => {
  await mongoose.connect(MONGO_URL);
  // Make sure the "Try the demo" login always works on a fresh database.
  if (await seedDemo()) console.log('Created the demo account');
  app.listen(PORT, () => console.log(`server is listening on ${PORT}`));
})();
