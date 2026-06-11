import 'dotenv/config';

/**
 * Centralised, validated configuration. Dev-friendly defaults are provided so the
 * pure-logic test suite runs without a .env; production requires real secrets.
 */
const isProd = process.env.NODE_ENV === 'production';

function required(name: string, fallback?: string): string {
  const v = process.env[name] ?? fallback;
  if (v === undefined) {
    if (isProd) throw new Error(`Missing required env var: ${name}`);
    return '';
  }
  return v;
}

function int(name: string, fallback: number): number {
  const v = process.env[name];
  if (v === undefined || v === '') return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function bool(name: string, fallback: boolean): boolean {
  const v = process.env[name];
  if (v === undefined) return fallback;
  return v === 'true' || v === '1';
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  isProd,
  port: int('PORT', 3001),
  appBaseUrl: process.env.APP_BASE_URL ?? 'http://localhost:3001',
  webBaseUrl: process.env.WEB_BASE_URL ?? 'http://localhost:3000',

  databaseUrl: required('DATABASE_URL', 'postgresql://tripder:tripder@localhost:5432/tripder'),

  jwt: {
    accessSecret: required('JWT_ACCESS_SECRET', 'dev-access-secret'),
    refreshSecret: required('JWT_REFRESH_SECRET', 'dev-refresh-secret'),
    accessTtl: process.env.ACCESS_TOKEN_TTL ?? '4h',
    refreshTtl: process.env.REFRESH_TOKEN_TTL ?? '14d',
  },

  fieldEncryptionKey: required('FIELD_ENCRYPTION_KEY', 'ZGV2LW9ubHktMzItYnl0ZS1rZXktZG8tbm90LXVzZSE='),

  signedUrl: {
    secret: required('SIGNED_URL_SECRET', 'dev-signed-url-secret'),
    ttlSeconds: int('SIGNED_URL_TTL_SECONDS', 300),
  },

  storage: {
    root: process.env.FILE_STORAGE_ROOT ?? './data/uploads',
    maxUploadBytes: int('MAX_UPLOAD_BYTES', 10 * 1024 * 1024),
  },

  social: {
    googleClientId: process.env.GOOGLE_CLIENT_ID ?? '',
    facebookAppId: process.env.FACEBOOK_APP_ID ?? '',
    facebookAppSecret: process.env.FACEBOOK_APP_SECRET ?? '',
  },

  mail: {
    host: process.env.SMTP_HOST ?? 'smtp.taximail.com',
    port: int('SMTP_PORT', 587),
    user: process.env.SMTP_USER ?? '',
    pass: process.env.SMTP_PASS ?? '',
    from: process.env.MAIL_FROM ?? 'no-reply@tripder.com',
    enabled: bool('EMAIL_ENABLED', false),
  },

  schedulerEnabled: bool('SCHEDULER_ENABLED', false),
  rateLimitPerSecond: int('RATE_LIMIT_PER_SECOND', 3),
} as const;
