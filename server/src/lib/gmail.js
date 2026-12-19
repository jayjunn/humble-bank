// Minimal Gmail + Google OAuth client over fetch (no SDK).
const AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const API = 'https://gmail.googleapis.com/gmail/v1/users/me';
const SCOPE = 'https://www.googleapis.com/auth/gmail.readonly';

const config = () => ({
  clientId: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  redirectUri: process.env.GOOGLE_REDIRECT_URI || 'https://humble-bank-api.onrender.com/gmail/callback',
});

const isConfigured = () => !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

const authUrl = (state) => {
  const { clientId, redirectUri } = config();
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: SCOPE,
    access_type: 'offline', // we need a refresh token to sync later
    prompt: 'consent',
    include_granted_scopes: 'true',
    state,
  });
  return `${AUTH_URL}?${params}`;
};

const tokenRequest = async (params) => {
  const { clientId, clientSecret } = config();
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, ...params }),
  });
  const data = await res.json();
  if (!res.ok) throw Object.assign(new Error(data.error_description || data.error || 'Google token error'), { code: data.error });
  return data;
};

const exchangeCode = (code) =>
  tokenRequest({ code, grant_type: 'authorization_code', redirect_uri: config().redirectUri });

const refreshAccessToken = (refreshToken) =>
  tokenRequest({ refresh_token: refreshToken, grant_type: 'refresh_token' }).then((d) => d.access_token);

const revoke = (token) =>
  fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(token)}`, { method: 'POST' }).catch(() => {});

const get = async (accessToken, path) => {
  const res = await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${accessToken}` } });
  if (!res.ok) throw new Error(`Gmail ${res.status}: ${await res.text()}`);
  return res.json();
};

const profile = (accessToken) => get(accessToken, '/profile');

// Receipts, payment confirmations and Korean card approval alerts.
const RECEIPT_QUERY =
  '(receipt OR "order confirmation" OR invoice OR payment OR 영수증 OR 결제 OR 승인 OR 주문 OR 구매) -category:promotions -category:social';

const listMessageIds = async (accessToken, { after, max = 25 }) => {
  const q = `${RECEIPT_QUERY} ${after ? `after:${Math.floor(after / 1000)}` : 'newer_than:30d'}`;
  const data = await get(accessToken, `/messages?${new URLSearchParams({ q, maxResults: String(max) })}`);
  return (data.messages ?? []).map((m) => m.id);
};

const decode = (data) => Buffer.from(data.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');

const htmlToText = (html) =>
  html
    .replace(/<(style|script)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<br\s*\/?>|<\/(p|div|tr|li|h\d)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n\s*\n+/g, '\n')
    .trim();

// Walks the MIME tree, preferring text/plain and falling back to text/html.
const bodyText = (payload) => {
  const parts = [];
  const walk = (p) => {
    if (p.body?.data && /^text\/(plain|html)/.test(p.mimeType)) parts.push(p);
    (p.parts ?? []).forEach(walk);
  };
  walk(payload);
  const plain = parts.find((p) => p.mimeType.startsWith('text/plain'));
  if (plain) return decode(plain.body.data).trim();
  const html = parts.find((p) => p.mimeType.startsWith('text/html'));
  return html ? htmlToText(decode(html.body.data)) : '';
};

const header = (payload, name) => payload.headers?.find((h) => h.name.toLowerCase() === name)?.value ?? '';

const getMessage = async (accessToken, id) => {
  const m = await get(accessToken, `/messages/${id}?format=full`);
  return {
    id: m.id,
    subject: header(m.payload, 'subject'),
    from: header(m.payload, 'from'),
    date: header(m.payload, 'date'),
    body: bodyText(m.payload).slice(0, 6000),
    internalDate: Number(m.internalDate),
  };
};

module.exports = { isConfigured, authUrl, exchangeCode, refreshAccessToken, revoke, profile, listMessageIds, getMessage, bodyText, htmlToText };
