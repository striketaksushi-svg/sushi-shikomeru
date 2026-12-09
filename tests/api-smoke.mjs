import assert from 'node:assert/strict';
const origin = process.env.TEST_ORIGIN || 'http://127.0.0.1:5175';
const url = new URL(origin);
assert.ok(['localhost', '127.0.0.1'].includes(url.hostname), 'Run only against an isolated local database.');
const endpoint = origin + '/api/state';
const headers = { Origin: origin, 'Content-Type': 'application/json' };
const put = body => fetch(endpoint, { method: 'PUT', headers, body: JSON.stringify(body) });
const response = await fetch(endpoint);
assert.equal(response.status, 200);
const before = await response.json();
assert.ok(before.data && before.version >= 1);
assert.equal(before.accessMode, 'public');
assert.equal(response.headers.get('set-cookie'), null);
assert.equal((await fetch(endpoint, {method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(before)})).status, 403);
const invalid = structuredClone(before);
invalid.data.settings.end = '01:00';
assert.equal((await put(invalid)).status, 400);
assert.equal((await fetch(endpoint, { method: 'PUT', headers: { ...headers, Origin: 'https://other.example' }, body: JSON.stringify(before) })).status, 403);
assert.equal((await fetch(endpoint, { method: 'PUT', headers, body: '{' })).status, 400);
assert.equal((await fetch(endpoint, { method: 'PUT', headers, body: ' '.repeat(2_000_001) })).status, 413);
let saved = false;
try {
  const changed = structuredClone(before);
  changed.data.settings.shop = 'サンプル保存テスト';
  assert.equal((await put(changed)).status, 200);
  saved = true;
  assert.equal((await put(changed)).status, 409);
  const after = await (await fetch(endpoint)).json();
  assert.equal(after.data.settings.shop, 'サンプル保存テスト');
  assert.equal(after.version, before.version + 1);
} finally {
  if (saved) {
    const current = await (await fetch(endpoint)).json();
    assert.equal((await put({ data: before.data, version: current.version })).status, 200);
  }
}
console.log('PASS: local D1 load/save, validation, origin, body limit, conflict, restoration');
