const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Transaction = require('./models/Transaction');

const DEMO = { email: 'demo@humblebank.app', password: 'demo1234', budget: 900 };

const sample = () => {
  const now = new Date();
  const at = (monthsAgo, day) =>
    new Date(now.getFullYear(), now.getMonth() - monthsAgo, monthsAgo ? day : Math.min(day, now.getDate()), 12);
  const thisMonth = [
    [1, 150, 'Refund from Apple', 'income'],
    [2, -42.5, 'Tesco weekly shop', 'food'],
    [3, -4.2, 'Flat white', 'cafe'],
    [5, -64, 'Oyster top-up', 'transport'],
    [8, -120, 'Electricity', 'bills'],
    [9, -35, 'Cinema', 'fun'],
    [11, -89.99, 'New trainers', 'shopping'],
    [12, -3.8, 'Latte', 'cafe'],
    [14, -28.3, 'Groceries', 'food'],
  ].map(([day, amount, description, category]) => ({ amount, description, category, created: at(0, day) }));

  const categories = ['food', 'cafe', 'transport', 'shopping', 'bills', 'fun'];
  const past = [610, 780, 540, 930, 700].flatMap((total, i) =>
    categories.map((category, j) => ({
      amount: -Math.round((total / categories.length) * (0.6 + j * 0.16)),
      description: `${category[0].toUpperCase()}${category.slice(1)}`,
      category,
      created: at(5 - i, 3 + j * 4),
    }))
  );
  return [...thisMonth, ...past];
};

// Creates the public demo account with sample data. With reset, wipes and refills it.
const seedDemo = async ({ reset = false } = {}) => {
  const existing = await User.findOne({ email: DEMO.email });
  if (existing && !reset) return false;
  const user = await User.findOneAndUpdate(
    { email: DEMO.email },
    { passwordHash: await bcrypt.hash(DEMO.password, 10), budget: DEMO.budget },
    { upsert: true, returnDocument: 'after' }
  );
  await Transaction.deleteMany({ user: user._id });
  await Transaction.insertMany(sample().map((t) => ({ ...t, user: user._id })));
  return true;
};

module.exports = { seedDemo, DEMO };
