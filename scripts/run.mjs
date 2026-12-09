import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
process.chdir(root);
process.env.WRANGLER_SEND_METRICS ??= 'false';
process.env.CLOUDFLARE_CF_FETCH_ENABLED ??= 'false';
process.env.WRANGLER_LOG_PATH ??= path.join(root, '.wrangler/logs');
process.env.WRANGLER_REGISTRY_PATH ??= path.join(root, '.wrangler/dev-registry');
process.env.CLOUDFLARE_DEV_REGISTRY_PATH ??= path.join(root, '.wrangler/dev-registry');
process.env.MINIFLARE_REGISTRY_PATH ??= path.join(root, '.wrangler/dev-registry');
// Keep local development's tool preferences/cache inside this checkout.
// Direct `wrangler login` / deployment commands retain the user's usual config.
process.env.XDG_CONFIG_HOME ??= path.join(root, '.local/config');
process.env.XDG_CACHE_HOME ??= path.join(root, '.local/cache');
const [command, ...args] = process.argv.slice(2);
const config = process.env.KITCHEN_WRANGLER_CONFIG || 'wrangler.jsonc';
if (command === 'dev' || command === 'build') {
  if (args.some(x => x === '--host' || x.startsWith('--host='))) throw Error('Development is loopback-only. See docs/DEPLOYMENT.md for team access.');
  process.argv = [process.execPath, path.join(root, 'node_modules/vinext/dist/cli.js'), command,
    ...(command === 'dev' ? ['--host', '127.0.0.1', '--port', process.env.PORT || '5173'] : []), ...args];
  await import('../node_modules/vinext/dist/cli.js');
} else {
  const commands = {
    migrate: ['d1', 'migrations', 'apply', 'DB', '--local', '--config', config, '--persist-to', '.wrangler/state'],
    preview: ['dev', '--config', 'dist/server/wrangler.json', '--local', '--persist-to', '.wrangler/state', '--ip', '127.0.0.1', '--port', process.env.PORT || '8787', '--inspector-port', '0'],
  };
  if (!commands[command]) throw Error('Expected dev, build, migrate, or preview.');
  const child = spawnSync(process.execPath, [path.join(root, 'node_modules/wrangler/bin/wrangler.js'), ...commands[command], ...args], { stdio: 'inherit', env: process.env });
  if (child.error) throw child.error;
  process.exit(child.status ?? 1);
}
