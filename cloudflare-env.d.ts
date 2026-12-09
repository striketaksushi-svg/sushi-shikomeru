declare namespace Cloudflare {
  interface Env {
    DB: D1Database;
    AUTH_MODE?: string;
    CF_ACCESS_TEAM_DOMAIN?: string;
    CF_ACCESS_AUD?: string;
    APP_ORIGIN?: string;
  }
}
