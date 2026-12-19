const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');

let mongo;

// The first run downloads a MongoDB binary, which takes far longer than Jest's 5s default.
const SETUP_TIMEOUT = 120_000;

// CI provides a real MongoDB through MONGO_URL; locally an in-memory server is started.
beforeAll(async () => {
  const url = process.env.MONGO_URL ?? (mongo = await MongoMemoryServer.create()).getUri();
  await mongoose.connect(url, { dbName: `humble-bank-test-${process.pid}` });
}, SETUP_TIMEOUT);

afterEach(() => mongoose.connection.db?.dropDatabase());

afterAll(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
}, SETUP_TIMEOUT);

const signup = async (email = 'jun@example.com') => {
  const res = await request(app).post('/auth/signup').send({ email, password: 'secret123' });
  return { Authorization: `Bearer ${res.body.token}` };
};

describe('auth', () => {
  it('signs up, logs in and rejects a wrong password', async () => {
    await signup();
    const ok = await request(app).post('/auth/login').send({ email: 'JUN@example.com', password: 'secret123' });
    expect(ok.status).toBe(200);
    expect(ok.body.token).toBeTruthy();

    const bad = await request(app).post('/auth/login').send({ email: 'jun@example.com', password: 'nope1234' });
    expect(bad.status).toBe(401);
  });

  it('rejects duplicate emails and protected routes without a token', async () => {
    await signup();
    expect((await request(app).post('/auth/signup').send({ email: 'jun@example.com', password: 'secret123' })).status).toBe(409);
    expect((await request(app).get('/transactions')).status).toBe(401);
  });
});

describe('budget', () => {
  it('starts empty and can be set', async () => {
    const auth = await signup();
    expect((await request(app).get('/me').set(auth)).body).toEqual({ email: 'jun@example.com', budget: null });
    const res = await request(app).put('/me/budget').set(auth).send({ budget: 500 });
    expect(res.body.budget).toBe(500);
    expect((await request(app).put('/me/budget').set(auth).send({ budget: -1 })).status).toBe(400);
  });
});

describe('transactions', () => {
  it('creates, lists newest first, updates and deletes', async () => {
    const auth = await signup();
    const older = await request(app).post('/transactions').set(auth)
      .send({ amount: -12, description: 'Lunch', category: 'food', created: '2026-12-01' });
    await request(app).post('/transactions').set(auth).send({ amount: 100, description: 'Refund', created: '2026-12-10' });

    const list = await request(app).get('/transactions').set(auth);
    expect(list.body.map((t) => t.description)).toEqual(['Refund', 'Lunch']);

    const updated = await request(app).put(`/transactions/${older.body._id}`).set(auth).send({ amount: -15 });
    expect(updated.body.amount).toBe(-15);

    expect((await request(app).delete(`/transactions/${older.body._id}`).set(auth)).status).toBe(204);
    expect((await request(app).get('/transactions').set(auth)).body).toHaveLength(1);
  });

  it('validates input and keeps users apart', async () => {
    const jun = await signup();
    const other = await signup('other@example.com');
    expect((await request(app).post('/transactions').set(jun).send({ amount: 'abc', description: 'x' })).status).toBe(400);

    const mine = await request(app).post('/transactions').set(jun).send({ amount: -5, description: 'Coffee' });
    expect((await request(app).get('/transactions').set(other)).body).toEqual([]);
    expect((await request(app).delete(`/transactions/${mine.body._id}`).set(other)).status).toBe(404);
  });
});
