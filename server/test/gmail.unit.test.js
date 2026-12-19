const { it } = require('node:test');
const assert = require('node:assert/strict');
const { bodyText, htmlToText } = require('../src/lib/gmail');

const b64 = (s) => Buffer.from(s).toString('base64url');

it('prefers the plain-text part of a multipart email', () => {
  const payload = {
    mimeType: 'multipart/alternative',
    parts: [
      { mimeType: 'text/html', body: { data: b64('<p>HTML</p>') } },
      { mimeType: 'text/plain', body: { data: b64('스타벅스 5,600원 승인') } },
    ],
  };
  assert.equal(bodyText(payload), '스타벅스 5,600원 승인');
});

it('falls back to readable text from HTML', () => {
  const payload = { mimeType: 'text/html', body: { data: b64('<style>x{}</style><div>Total&nbsp;<b>£12.50</b></div><p>Thanks</p>') } };
  assert.equal(bodyText(payload), 'Total £12.50\nThanks');
});

it('turns entities and line breaks into text', () => {
  assert.equal(htmlToText('A&amp;B<br>&#8361;3000'), 'A&B\n₩3000');
});
