import { inspect } from 'node:util';
import { ConnectorError } from './errors.js';

/**
 * Pointer to a secret held by an approved secret manager. PostgreSQL stores only
 * this reference, never the value (docs/INTEGRATIONS.md §15, docs/DATA_MODEL.md §11.2).
 */
export interface CredentialReference {
  readonly secretProvider: string;
  readonly secretReference: string;
}

const REDACTED = '[REDACTED]';

/**
 * Secret value wrapper: string conversion, JSON serialization and `util.inspect`
 * (used by loggers) all yield `[REDACTED]`, so an accidental log line cannot leak it.
 * The raw value is only available through `reveal()`, at the point of use.
 */
export class SecretValue {
  readonly #value: string;

  constructor(value: string) {
    this.#value = value;
  }

  reveal(): string {
    return this.#value;
  }

  toString(): string {
    return REDACTED;
  }

  toJSON(): string {
    return REDACTED;
  }

  [inspect.custom](): string {
    return REDACTED;
  }
}

/** Port: resolves a credential reference to its secret value. */
export interface CredentialResolver {
  /** Secret providers this resolver understands (e.g. `env`). */
  readonly providers: readonly string[];
  resolve(reference: CredentialReference): Promise<SecretValue>;
}

export const ENV_SECRET_PROVIDER = 'env';
/**
 * Only variables with this prefix can be referenced. Without the restriction an
 * integration could point at DATABASE_URL, OIDC_CLIENT_SECRET or any other secret.
 */
export const ENV_SECRET_PREFIX = 'EAH_SECRET_';
const ENV_SECRET_NAME = /^EAH_SECRET_[A-Z0-9_]{1,64}$/;

export function isValidEnvSecretName(name: string): boolean {
  return ENV_SECRET_NAME.test(name);
}

/**
 * Local-development resolver (decided 2026-12-05, ADR-0025): the secret lives in an
 * environment variable named `EAH_SECRET_*`. Production adapters (Azure Key Vault,
 * HashiCorp Vault…) implement the same port.
 */
export class EnvCredentialResolver implements CredentialResolver {
  readonly providers = [ENV_SECRET_PROVIDER] as const;

  constructor(private readonly environment: Readonly<Record<string, string | undefined>>) {}

  async resolve(reference: CredentialReference): Promise<SecretValue> {
    if (reference.secretProvider !== ENV_SECRET_PROVIDER) {
      throw new ConnectorError('configuration', 'Unsupported secret provider.');
    }
    if (!isValidEnvSecretName(reference.secretReference)) {
      throw new ConnectorError(
        'configuration',
        `Secret references must be environment variables named ${ENV_SECRET_PREFIX}*.`,
      );
    }
    const value = this.environment[reference.secretReference];
    if (value === undefined || value.trim() === '') {
      throw new ConnectorError('configuration', 'Referenced secret is not defined.');
    }
    return new SecretValue(value.trim());
  }
}
