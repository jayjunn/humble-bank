// Run with `npm test` (node:test). Uses MONGO_URL when set (CI), otherwise an in-memory MongoDB.
const { describe, it, before, after, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/User');
const Transaction = require('../src/models/Transaction');
const { encrypt } = require('../src/lib/crypto');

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

const realFetch = global.fetch;
afterEach(async () => {
  global.fetch = realFetch;
  await mongoose.connection.db.dropDatabase();
});

// Replaces fetch with canned Google / Gemini responses, matched by URL.
const mockFetch = (routes) => {
  global.fetch = async (url, init = {}) => {
    const route = routes.find(([match]) => String(url).includes(match));
    if (!route) throw new Error(`Unexpected fetch ${url}`);
    const body = await route[1](String(url), init);
    return { ok: true, status: 200, json: async () => body, text: async () => JSON.stringify(body) };
  };
};
const geminiReply = (obj) => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(obj) }] } }] });
const plainEmail = (text, subject = 'Receipt') => ({
  id: 'x',
  internalDate: String(Date.parse('2026-12-10')),
  payload: { mimeType: 'text/plain', headers: [{ name: 'Subject', value: subject }], body: { data: Buffer.from(text).toString('base64url') } },
});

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
    assert.deepEqual((await request(app).get('/me').set(auth)).body, { email: 'jun@example.com', budget: null, currency: 'GBP', gmail: { connected: false }, capture: { enabled: false } });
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

describe('currency', () => {
  it('defaults to GBP and accepts supported currencies only', async () => {
    const auth = await signup();
    assert.equal((await request(app).get('/me').set(auth)).body.currency, 'GBP');
    assert.equal((await request(app).put('/me/currency').set(auth).send({ currency: 'KRW' })).body.currency, 'KRW');
    assert.equal((await request(app).put('/me/currency').set(auth).send({ currency: 'BTC' })).status, 400);
  });
});

describe('ai category', () => {
  it('asks Gemini and only returns a known category', async () => {
    process.env.GEMINI_API_KEY = 'test';
    const auth = await signup();
    let prompt;
    mockFetch([['generativelanguage', (_, init) => ((prompt = JSON.parse(init.body)), geminiReply({ category: 'cafe' }))]]);
    const res = await request(app).post('/ai/category').set(auth).send({ description: '스타벅스 라떼' });
    assert.deepEqual(res.body, { category: 'cafe' });
    assert.match(prompt.contents[0].parts[0].text, /스타벅스 라떼/);
    assert.equal(prompt.generationConfig.responseMimeType, 'application/json');
  });
});

describe('gmail receipts', () => {
  const connect = async () => {
    const auth = await signup();
    const user = await User.findOne({ email: 'jun@example.com' });
    user.currency = 'KRW';
    user.gmail = { refreshToken: encrypt('refresh-token'), email: 'jun@gmail.com', connectedAt: new Date() };
    await user.save();
    return { auth, user };
  };

  const emails = {
    m1: plainEmail('[신한카드] 승인 5,600원 스타벅스 12/10', '카드 승인 안내'),
    m2: plainEmail('Your Amazon.com order total $25.00', 'Your order'),
    m3: plainEmail('Big winter sale, 50% off everything', 'Sale!'),
  };
  const extracted = {
    m1: { isPurchase: true, isRefund: false, merchant: '스타벅스', amount: 5600, currency: 'KRW', date: '2026-12-10', category: 'cafe' },
    m2: { isPurchase: true, isRefund: false, merchant: 'Amazon', amount: 25, currency: 'USD', date: '2026-12-09', category: 'shopping' },
    m3: { isPurchase: false, isRefund: false, merchant: '', amount: 0, currency: 'KRW', date: '2026-12-08', category: 'other' },
  };
  const gmailRoutes = () => {
    process.env.GEMINI_API_KEY = 'test';
    mockFetch([
      ['oauth2.googleapis.com/token', () => ({ access_token: 'access' })],
      ['/messages?', () => ({ messages: [{ id: 'm1' }, { id: 'm2' }, { id: 'm3' }] })],
      ['/messages/', (url) => ({ ...emails[url.match(/messages\/(m\d)/)[1]], id: url.match(/messages\/(m\d)/)[1] })],
      ['generativelanguage', (_, init) => {
        const text = JSON.parse(init.body).contents[0].parts[0].text;
        const id = Object.keys(emails).find((k) => text.includes(emails[k].payload.headers[0].value));
        return geminiReply(extracted[id]);
      }],
    ]);
  };

  it('imports purchases in the user currency once, and skips the rest', async () => {
    const { auth } = await connect();
    gmailRoutes();
    const first = await request(app).post('/gmail/sync').set(auth);
    assert.equal(first.status, 200);
    assert.deepEqual([first.body.scanned, first.body.added, first.body.skippedCurrency], [3, 1, 1]);

    const [t] = (await request(app).get('/transactions').set(auth)).body;
    assert.deepEqual([t.amount, t.description, t.category, t.source], [-5600, '스타벅스', 'cafe', 'gmail']);

    const again = await request(app).post('/gmail/sync').set(auth);
    assert.equal(again.body.added, 0);
    assert.equal(await Transaction.countDocuments(), 1);
    assert.ok((await request(app).get('/me').set(auth)).body.gmail.lastSyncAt);
  });

  it('connects through the OAuth callback and stores the token encrypted', async () => {
    process.env.GOOGLE_CLIENT_ID = 'id';
    process.env.GOOGLE_CLIENT_SECRET = 'secret';
    const auth = await signup();
    const { url } = (await request(app).get('/gmail/connect?redirect=humblebank://settings').set(auth)).body;
    const state = new URL(url).searchParams.get('state');

    mockFetch([
      ['oauth2.googleapis.com/token', () => ({ access_token: 'access', refresh_token: 'refresh-token' })],
      ['/profile', () => ({ emailAddress: 'jun@gmail.com' })],
    ]);
    const res = await request(app).get(`/gmail/callback?code=abc&state=${state}`);
    assert.equal(res.status, 302);
    assert.equal(res.headers.location, 'humblebank://settings?gmail=connected');

    const user = await User.findOne({ email: 'jun@example.com' });
    assert.equal(user.gmail.email, 'jun@gmail.com');
    assert.notEqual(user.gmail.refreshToken, 'refresh-token');
    assert.deepEqual((await request(app).get('/me').set(auth)).body.gmail, { connected: true, email: 'jun@gmail.com', lastSyncAt: null });
  });

  it('refuses redirects to other sites', async () => {
    process.env.GOOGLE_CLIENT_ID = 'id';
    process.env.GOOGLE_CLIENT_SECRET = 'secret';
    const auth = await signup();
    const { url } = (await request(app).get('/gmail/connect?redirect=https://evil.example').set(auth)).body;
    const { redirect } = require('jsonwebtoken').decode(new URL(url).searchParams.get('state'));
    assert.equal(redirect, 'https://humble-bank.vercel.app/settings');
  });
});

describe('auto-capture (iOS Shortcuts)', () => {
  const setup = async () => {
    process.env.GEMINI_API_KEY = 'test';
    const auth = await signup();
    await request(app).put('/me/currency').set(auth).send({ currency: 'KRW' });
    const { key } = (await request(app).post('/me/capture-key').set(auth)).body;
    return { auth, key };
  };

  it('records an Apple Pay transaction from merchant + amount text', async () => {
    const { auth, key } = await setup();
    mockFetch([['generativelanguage', () => geminiReply({ category: 'cafe' })]]);
    const res = await request(app).post('/capture').set('Authorization', `Bearer ${key}`).send({ merchant: '스타벅스 강남점', amount: '₩5,600', card: '현대카드' });
    assert.equal(res.status, 201);
    assert.match(res.body.message, /스타벅스 강남점/);
    const [t] = (await request(app).get('/transactions').set(auth)).body;
    assert.deepEqual([t.amount, t.category, t.source], [-5600, 'cafe', 'capture']);

    // The same payment arriving again within minutes is ignored.
    const again = await request(app).post('/capture').set('Authorization', `Bearer ${key}`).send({ merchant: '스타벅스 강남점', amount: '₩5,600' });
    assert.equal(again.body.message, 'Already recorded');
    assert.equal(await Transaction.countDocuments(), 1);
  });

  it('reads a card notification with Gemini', async () => {
    const { key } = await setup();
    mockFetch([['generativelanguage', () => geminiReply({ isPurchase: true, isRefund: false, merchant: 'GS25', amount: 3200, currency: 'KRW', date: '2026-12-19', category: 'food' })]]);
    const res = await request(app).post('/capture').set('Authorization', `Bearer ${key}`).send({ text: '[현대카드] 승인 3,200원 GS25 12/19 14:02' });
    assert.equal(res.status, 201);
    assert.equal(res.body.transaction.amount, -3200);
  });

  it('rejects bad keys, other currencies, and rotates keys', async () => {
    const { auth, key } = await setup();
    assert.equal((await request(app).post('/capture').set('Authorization', 'Bearer hb_nope').send({ merchant: 'x', amount: 1 })).status, 401);
    const usd = await request(app).post('/capture').set('Authorization', `Bearer ${key}`).send({ merchant: 'Apple', amount: '$4.99' });
    assert.equal(usd.status, 422);

    const { key: rotated } = (await request(app).post('/me/capture-key').set(auth)).body;
    assert.notEqual(rotated, key);
    assert.equal((await request(app).post('/capture').set('Authorization', `Bearer ${key}`).send({ merchant: 'x', amount: 1 })).status, 401);
    assert.equal((await request(app).get('/me/capture-key').set(auth)).body.key, rotated);
  });
});
