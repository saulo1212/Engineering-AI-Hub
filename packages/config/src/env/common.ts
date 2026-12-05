import { z } from 'zod';

export const nodeEnvSchema = z.enum(['development', 'test', 'production']).default('development');

export const logLevelSchema = z
  .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
  .default('info');

export const booleanFlag = (defaultValue: boolean) => z.stringbool().default(defaultValue);

export const redisUrlSchema = z
  .url()
  .refine((value) => value.startsWith('redis://') || value.startsWith('rediss://'), {
    message: 'must use the redis:// or rediss:// scheme',
  });

export const postgresUrlSchema = z
  .url()
  .refine((value) => value.startsWith('postgresql://') || value.startsWith('postgres://'), {
    message: 'must use the postgresql:// scheme',
  });

/** Comma-separated list of absolute HTTP(S) origins, e.g. "http://localhost:3000". */
export const originListSchema = z
  .string()
  .min(1)
  .transform((value) =>
    value
      .split(',')
      .map((origin) => origin.trim())
      .filter((origin) => origin.length > 0),
  )
  .pipe(
    z.array(
      z.url().refine((origin) => new URL(origin).origin === origin, {
        message: 'each entry must be a bare origin (scheme://host[:port]) without path',
      }),
    ),
  );

const HOSTNAME_PATTERN =
  /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/;

/**
 * Comma-separated list of DNS host names (no scheme, port or path), lower-cased.
 * IP literals and single-label names such as `localhost` are rejected.
 */
export const hostListSchema = z
  .string()
  .transform((value) =>
    value
      .split(',')
      .map((host) => host.trim().toLowerCase())
      .filter((host) => host.length > 0),
  )
  .pipe(
    z.array(
      z
        .string()
        .regex(HOSTNAME_PATTERN, { message: 'each entry must be a DNS host name' })
        .refine((host) => !/^[0-9.]+$/.test(host), { message: 'IP addresses are not allowed' }),
    ),
  );
