import handler from 'vinext/server/fetch-handler';
import { authorize } from '../lib/access';

export default {
  async fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext) {
    if (!await authorize(request, env)) {
      return new Response('この店舗へのアクセス権を確認してください。', {
        status: 401, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
      });
    }
    const response = await handler.fetch(request, env, ctx);
    const secured = new Response(response.body, response);
    secured.headers.set('X-Content-Type-Options', 'nosniff');
    secured.headers.set('Referrer-Policy', 'same-origin');
    secured.headers.set('X-Frame-Options', 'DENY');
    return secured;
  },
};
