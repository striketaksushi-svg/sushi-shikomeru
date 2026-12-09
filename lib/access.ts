import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose';

export type AccessConfig = {
  AUTH_MODE?: string;
  CF_ACCESS_TEAM_DOMAIN?: string;
  CF_ACCESS_AUD?: string;
  APP_ORIGIN?: string;
};
const resolvers = new Map<string, JWTVerifyGetKey>();

export function accessMode(config: AccessConfig): 'public' | 'restricted' {
  return (config.AUTH_MODE ?? 'none') === 'none' ? 'public' : 'restricted';
}

export async function authorize(
  request: Request,
  config: AccessConfig,
  keyResolver?: JWTVerifyGetKey,
): Promise<boolean> {
  // Authentication is optional. Unset/none intentionally permits all visitors.
  // Unknown modes and incomplete protected-mode configuration fail closed.
  if (accessMode(config) === 'public') return true;
  if (config.AUTH_MODE !== 'cloudflare-access') return false;
  const url = new URL(request.url);
  const team = config.CF_ACCESS_TEAM_DOMAIN;
  const audience = config.CF_ACCESS_AUD;
  if (!team || !/^[a-z0-9][a-z0-9-]*\.cloudflareaccess\.com$/.test(team)) return false;
  if (!audience || !config.APP_ORIGIN) return false;
  let origin: URL;
  try { origin = new URL(config.APP_ORIGIN); } catch { return false; }
  if (origin.protocol !== 'https:' || origin.origin !== config.APP_ORIGIN || url.origin !== origin.origin) return false;
  const jwt = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!jwt) return false;
  const issuer = `https://${team}`;
  try {
    let keys = keyResolver || resolvers.get(issuer);
    if (!keys) {
      keys = createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`), { timeoutDuration: 5000 });
      resolvers.set(issuer, keys);
    }
    const { payload } = await jwtVerify(jwt, keys, {
      algorithms: ['RS256'], issuer, audience,
      requiredClaims: ['exp', 'iat', 'sub', 'iss', 'aud'],
    });
    return typeof payload.sub === 'string' && payload.sub.length > 0;
  } catch { return false; }
}

export function sameOriginMutation(request: Request): boolean {
  const origin = request.headers.get('origin');
  return origin === new URL(request.url).origin
    && request.headers.get('sec-fetch-site') !== 'cross-site'
    && request.headers.get('content-type')?.split(';')[0].trim() === 'application/json';
}
