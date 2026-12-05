import { z } from 'zod';
import {
  booleanFlag,
  hostListSchema,
  logLevelSchema,
  nodeEnvSchema,
  originListSchema,
  postgresUrlSchema,
  redisUrlSchema,
} from './common.js';

export const AUTH_MODES = ['dev', 'oidc'] as const;
export type AuthMode = (typeof AUTH_MODES)[number];

const ONE_HOUR_SECONDS = 3600;
const DEFAULT_SESSION_TTL_SECONDS = 8 * ONE_HOUR_SECONDS;
const MAX_SESSION_TTL_SECONDS = 24 * ONE_HOUR_SECONDS;

interface OidcSettings {
  readonly WEB_ORIGINS: readonly string[];
  readonly OIDC_ISSUER_URL?: string | undefined;
  readonly OIDC_CLIENT_ID?: string | undefined;
  readonly OIDC_CLIENT_SECRET?: string | undefined;
  readonly OIDC_REDIRECT_URI?: string | undefined;
  readonly OIDC_ALLOW_INSECURE_HTTP: boolean;
}

const REQUIRED_OIDC_SETTINGS = [
  'OIDC_ISSUER_URL',
  'OIDC_CLIENT_ID',
  'OIDC_CLIENT_SECRET',
  'OIDC_REDIRECT_URI',
] as const;

function validateOidcSettings(env: OidcSettings, ctx: z.RefinementCtx): void {
  for (const key of REQUIRED_OIDC_SETTINGS) {
    if (!env[key]) {
      ctx.addIssue({ code: 'custom', path: [key], message: 'required when AUTH_MODE=oidc' });
    }
  }
  if (env.OIDC_ISSUER_URL) {
    const issuer = new URL(env.OIDC_ISSUER_URL);
    if (issuer.protocol !== 'https:' && !env.OIDC_ALLOW_INSECURE_HTTP) {
      ctx.addIssue({
        code: 'custom',
        path: ['OIDC_ISSUER_URL'],
        message: 'must use https:// (set OIDC_ALLOW_INSECURE_HTTP=true only for a local provider)',
      });
    }
  }
  if (env.OIDC_REDIRECT_URI) {
    const redirect = new URL(env.OIDC_REDIRECT_URI);
    if (!env.WEB_ORIGINS.includes(redirect.origin)) {
      ctx.addIssue({
        code: 'custom',
        path: ['OIDC_REDIRECT_URI'],
        message: 'origin must be one of WEB_ORIGINS (the callback goes through the web proxy)',
      });
    }
    if (redirect.search || redirect.hash) {
      ctx.addIssue({
        code: 'custom',
        path: ['OIDC_REDIRECT_URI'],
        message: 'must not contain a query string or fragment',
      });
    }
  }
}

export const apiEnvSchema = z
  .object({
    NODE_ENV: nodeEnvSchema,
    LOG_LEVEL: logLevelSchema,
    API_HOST: z.string().min(1).default('127.0.0.1'),
    API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    WEB_ORIGINS: originListSchema,
    DATABASE_URL: postgresUrlSchema,
    REDIS_URL: redisUrlSchema,
    AUTH_MODE: z.enum(AUTH_MODES).default('dev'),
    SESSION_COOKIE_NAME: z
      .string()
      .regex(/^[A-Za-z0-9_-]{1,64}$/, 'must contain only letters, digits, "_" or "-"')
      .default('eah_session'),
    SESSION_TTL_SECONDS: z.coerce
      .number()
      .int()
      .min(300)
      .max(MAX_SESSION_TTL_SECONDS)
      .default(DEFAULT_SESSION_TTL_SECONDS),
    DEMO_MODE: booleanFlag(false),
    SWAGGER_ENABLED: booleanFlag(false),
    OIDC_ISSUER_URL: z.url().optional(),
    OIDC_CLIENT_ID: z.string().min(1).optional(),
    OIDC_CLIENT_SECRET: z.string().min(16).optional(),
    /** Callback served through the web origin (same-origin proxy, ADR-0019). */
    OIDC_REDIRECT_URI: z.url().optional(),
    OIDC_SCOPES: z
      .string()
      .regex(/^[\w:./-]+( [\w:./-]+)*$/, 'must be space-separated scopes')
      .refine((value) => value.split(' ').includes('openid'), { message: 'must include openid' })
      .default('openid profile email'),
    /** Plain-HTTP issuer, for a local identity provider only. Forbidden in production. */
    OIDC_ALLOW_INSECURE_HTTP: booleanFlag(false),
    /**
     * Hosts integrations may call (SSRF allowlist, ADR-0025). Add a GitHub Enterprise
     * host only after approval.
     */
    INTEGRATION_ALLOWED_HOSTS: hostListSchema.default(['api.github.com']),
  })
  .superRefine((env, ctx) => {
    if (env.AUTH_MODE === 'dev' && env.NODE_ENV === 'production') {
      ctx.addIssue({
        code: 'custom',
        path: ['AUTH_MODE'],
        message: 'development authentication is forbidden when NODE_ENV=production',
      });
    }
    if (env.AUTH_MODE === 'oidc') {
      validateOidcSettings(env, ctx);
    }
    if (env.OIDC_ALLOW_INSECURE_HTTP && env.NODE_ENV === 'production') {
      ctx.addIssue({
        code: 'custom',
        path: ['OIDC_ALLOW_INSECURE_HTTP'],
        message: 'plain-HTTP identity providers are forbidden when NODE_ENV=production',
      });
    }
    if (env.DEMO_MODE && env.NODE_ENV === 'production') {
      ctx.addIssue({
        code: 'custom',
        path: ['DEMO_MODE'],
        message: 'demonstration mode is forbidden when NODE_ENV=production',
      });
    }
  });

export type ApiEnv = z.output<typeof apiEnvSchema>;
