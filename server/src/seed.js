// Resets the public demo account: `npm run seed`
const mongoose = require('mongoose');
const { seedDemo, DEMO } = require('./demo');

(async () => {
  await mongoose.connect(process.env.MONGO_URL || 'mongodb://localhost:27017/humble-bank');
  await seedDemo({ reset: true });
  console.log(`Seeded ${DEMO.email} / ${DEMO.password}`);
  await mongoose.disconnect();
})();
