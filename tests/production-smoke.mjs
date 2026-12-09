import assert from 'node:assert/strict';
const origin = process.env.TEST_ORIGIN || 'http://127.0.0.1:8789';
const restricted = process.env.EXPECTED_ACCESS === 'restricted';
assert.ok(['localhost', '127.0.0.1'].includes(new URL(origin).hostname));
for (const path of ['/', '/api/state', '/disclaimer']) {
  const response = await fetch(origin + path, { redirect: 'manual' });
  assert.equal(response.status, restricted ? 401 : 200, path);
  assert.equal(response.headers.get('location'), null, 'No sign-in redirect in the application');
  if (restricted || path === '/api/state') assert.equal(response.headers.get('cache-control'), 'no-store');
  if (!restricted && path === '/api/state') assert.equal((await response.json()).accessMode, 'public');
  if (!restricted && path === '/disclaimer') assert.match(await response.text(), /利用上の注意・免責事項/);
}
if (restricted) {
  for (const method of ['GET', 'PUT']) {
    const response = await fetch(origin + '/api/state', { method, headers: { 'Cf-Access-Jwt-Assertion': 'invalid', 'oai-authenticated-user-id': 'forged', Origin: origin, 'Content-Type': 'application/json' }, ...(method === 'PUT' ? { body: '{}' } : {}) });
    assert.equal(response.status, 401, 'Both read and write remain protected when configured');
  }
}
console.log(`PASS: built Worker ${restricted ? 'rejects unconfigured protected access and forged tokens' : 'permits anonymous pages/API and serves the disclaimer'}`);
