// Run with `npm test` (node:test). Uses MONGO_URL when set (CI), otherwise an in-memory MongoDB.
const { describe, it, before, after, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');

let mongo;

before(async () => {
  let url = process.env.MONGO_URL;
  if (!url) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    mongo = await MongoMemoryServer.create();
    url = mongo.getUri();
  }
  await mongoose.connect(url, { dbName: `humble-bank-test-${process.pid}` });
});

afterEach(() => mongoose.connection.db.dropDatabase());

after(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});

const signup = async (email = 'jun@example.com') => {
  const res = await request(app).post('/auth/signup').send({ email, password: 'secret123' });
  return { Authorization: `Bearer ${res.body.token}` };
};

describe('auth', () => {
  it('signs up, logs in and rejects a wrong password', async () => {
    await signup();
    const ok = await request(app).post('/auth/login').send({ email: 'JUN@example.com', password: 'secret123' });
    assert.equal(ok.status, 200);
    assert.ok(ok.body.token);

    const bad = await request(app).post('/auth/login').send({ email: 'jun@example.com', password: 'nope1234' });
    assert.equal(bad.status, 401);
  });

  it('rejects duplicate emails and protected routes without a token', async () => {
    await signup();
    const dup = await request(app).post('/auth/signup').send({ email: 'jun@example.com', password: 'secret123' });
    assert.equal(dup.status, 409);
    assert.equal((await request(app).get('/transactions')).status, 401);
  });
});

describe('budget', () => {
  it('starts empty and can be set', async () => {
    const auth = await signup();
    assert.deepEqual((await request(app).get('/me').set(auth)).body, { email: 'jun@example.com', budget: null });
    assert.equal((await request(app).put('/me/budget').set(auth).send({ budget: 500 })).body.budget, 500);
    assert.equal((await request(app).put('/me/budget').set(auth).send({ budget: -1 })).status, 400);
  });
});

describe('transactions', () => {
  it('creates, lists newest first, updates and deletes', async () => {
    const auth = await signup();
    const older = await request(app).post('/transactions').set(auth)
      .send({ amount: -12, description: 'Lunch', category: 'food', created: '2026-12-01' });
    await request(app).post('/transactions').set(auth).send({ amount: 100, description: 'Refund', created: '2026-12-10' });

    const list = await request(app).get('/transactions').set(auth);
    assert.deepEqual(list.body.map((t) => t.description), ['Refund', 'Lunch']);

    const updated = await request(app).put(`/transactions/${older.body._id}`).set(auth).send({ amount: -15 });
    assert.equal(updated.body.amount, -15);

    assert.equal((await request(app).delete(`/transactions/${older.body._id}`).set(auth)).status, 204);
    assert.equal((await request(app).get('/transactions').set(auth)).body.length, 1);
  });

  it('validates input and keeps users apart', async () => {
    const jun = await signup();
    const other = await signup('other@example.com');
    assert.equal((await request(app).post('/transactions').set(jun).send({ amount: 'abc', description: 'x' })).status, 400);

    const mine = await request(app).post('/transactions').set(jun).send({ amount: -5, description: 'Coffee' });
    assert.deepEqual((await request(app).get('/transactions').set(other)).body, []);
    assert.equal((await request(app).delete(`/transactions/${mine.body._id}`).set(other)).status, 404);
  });
});
