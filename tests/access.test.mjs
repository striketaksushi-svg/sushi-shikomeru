import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPair, SignJWT, exportJWK, createLocalJWKSet } from 'jose';
import { authorize, accessMode, sameOriginMutation } from '../lib/access.ts';
const pair = await generateKeyPair('RS256');
const jwk = await exportJWK(pair.publicKey);
const keys = createLocalJWKSet({ keys: [{ ...jwk, kid: 'test-key', alg: 'RS256', use: 'sig' }] });
const config = { AUTH_MODE: 'cloudflare-access', CF_ACCESS_TEAM_DOMAIN: 'unit-test.cloudflareaccess.com', CF_ACCESS_AUD: 'test-audience', APP_ORIGIN: 'https://kitchen.example' };
const issuer = 'https://unit-test.cloudflareaccess.com';
async function token(overrides = {}) {
  return new SignJWT({ sub: 'test-user', iss: issuer, aud: 'test-audience', iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 600, ...overrides }).setProtectedHeader({ alg: 'RS256', kid: 'test-key' }).sign(pair.privateKey);
}
const request = (jwt, url = config.APP_ORIGIN) => new Request(url, { headers: jwt ? { 'Cf-Access-Jwt-Assertion': jwt } : {} });
test('default and explicit none allow anonymous access on a public HTTPS origin', async () => {
  for (const settings of [{}, { AUTH_MODE: 'none' }]) {
    assert.equal(await authorize(request(), settings), true);
    assert.equal(accessMode(settings), 'public');
  }
});
test('authentication modes cannot be selected through request headers', async () => {
  assert.equal(await authorize(new Request(config.APP_ORIGIN, { headers: { AUTH_MODE: 'none' } }), config, keys), false);
});
test('unknown modes and incomplete protected configuration fail closed', async () => {
  for (const settings of [{ AUTH_MODE: 'cloudflare-access' }, { AUTH_MODE: 'typo' }, { AUTH_MODE: '' }]) {
    assert.equal(await authorize(request(), settings), false);
    assert.equal(accessMode(settings), 'restricted');
  }
});
test('a valid signed Access token is accepted when optional protection is enabled', async () => assert.equal(await authorize(request(await token()), config, keys), true));
test('protected mode rejects absent tokens and forged identity headers', async () => {
  assert.equal(await authorize(request(), config, keys), false);
  assert.equal(await authorize(new Request(config.APP_ORIGIN, { headers: { 'oai-authenticated-user-id': 'forged', 'oai-authenticated-user-email': 'demo@example.com', 'Cf-Access-Authenticated-User-Email': 'demo@example.com' } }), config, keys), false);
});
test('wrong issuer, audience, expiry, subject and missing expiry are rejected', async () => {
  for (const claims of [{ iss: 'https://other.cloudflareaccess.com' }, { aud: 'wrong' }, { exp: 1 }, { sub: '' }, { exp: undefined }]) assert.equal(await authorize(request(await token(claims)), config, keys), false);
});
test('tampered signature is rejected', async () => {
  const jwt = await token(); const parts = jwt.split('.'); parts[2] = (parts[2][0] === 'a' ? 'b' : 'a') + parts[2].slice(1);
  assert.equal(await authorize(request(parts.join('.')), config, keys), false);
});
test('protected mode has no development or loopback bypass', async () => {
  assert.equal(await authorize(request(null, 'http://localhost:8787'), { AUTH_MODE: 'cloudflare-access' }, keys), false);
  assert.equal(await authorize(new Request('https://evil.example', { headers: { 'x-forwarded-host': 'localhost' } }), config, keys), false);
});
test('tokens cannot be replayed at another origin', async () => assert.equal(await authorize(request(await token(), 'https://different.example'), config, keys), false));
test('invalid configured issuer/origin fails closed', async () => {
  for (const patch of [{ CF_ACCESS_TEAM_DOMAIN: 'attacker.example' }, { CF_ACCESS_TEAM_DOMAIN: 'unit-test.cloudflareaccess.com.evil.example' }, { APP_ORIGIN: 'http://kitchen.example' }, { APP_ORIGIN: 'https://kitchen.example/path' }]) assert.equal(await authorize(request(await token()), { ...config, ...patch }, keys), false);
});
test('anonymous writes still require same origin and JSON', () => {
  const make = headers => new Request(config.APP_ORIGIN + '/api/state', { method: 'PUT', headers });
  assert.equal(sameOriginMutation(make({ origin: config.APP_ORIGIN, 'content-type': 'application/json' })), true);
  for (const headers of [{}, { origin: 'https://evil.example', 'content-type': 'application/json' }, { origin: config.APP_ORIGIN, 'content-type': 'text/plain' }, { origin: config.APP_ORIGIN, 'content-type': 'application/json', 'sec-fetch-site': 'cross-site' }]) assert.equal(sameOriginMutation(make(headers)), false);
});
