import { type ApiEnv, apiEnvSchema, parseEnv } from '@eah/config';

/** Validated, immutable API configuration. Injected via the `AppConfig` token. */
export abstract class AppConfig {
  abstract readonly env: Readonly<ApiEnv>;
}

export function loadAppConfig(source: Record<string, string | undefined> = process.env): AppConfig {
  const env = Object.freeze(parseEnv(apiEnvSchema, source));
  return { env };
}
