import type { GitRepositoryConnector, IntegrationProviderId } from './connector.js';
import type { CredentialReference, CredentialResolver, SecretValue } from './credentials.js';
import { ConnectorError } from './errors.js';
import { GitHubConnector } from './github/github-connector.js';
import type { HttpClientOptions } from './http/http-client.js';

/** What the registry needs to build a connector for one configured integration. */
export interface ConnectorTarget {
  readonly provider: IntegrationProviderId;
  /** Null means the provider's public API URL. */
  readonly baseUrl: string | null;
  readonly credential: CredentialReference;
}

export interface ConnectorRegistryOptions {
  /** One resolver per secret provider (`env`, later `azure-key-vault`…). */
  readonly resolvers: readonly CredentialResolver[];
  /**
   * Hosts integrations may target, e.g. `api.github.com` or an approved GitHub
   * Enterprise host. Anything else is refused (SSRF protection).
   */
  readonly allowedHosts: readonly string[];
  readonly http?: Omit<HttpClientOptions, 'baseUrl' | 'defaultHeaders'>;
}

type Factory = (target: ConnectorTarget, token: SecretValue) => GitRepositoryConnector;

/**
 * Builds connectors from stored integration settings: checks the target host
 * against the allowlist, resolves the credential reference and instantiates the
 * provider adapter. New providers register a factory here.
 */
export class ConnectorRegistry {
  private readonly factories: ReadonlyMap<IntegrationProviderId, Factory>;
  private readonly allowedHosts: ReadonlySet<string>;

  constructor(private readonly options: ConnectorRegistryOptions) {
    this.allowedHosts = new Set(options.allowedHosts.map((host) => host.toLowerCase()));
    this.factories = new Map<IntegrationProviderId, Factory>([
      [
        'GITHUB',
        (target, token) =>
          new GitHubConnector({
            token,
            ...(target.baseUrl ? { baseUrl: target.baseUrl } : {}),
            ...(options.http ? { http: options.http } : {}),
          }),
      ],
    ]);
  }

  get supportedProviders(): readonly IntegrationProviderId[] {
    return [...this.factories.keys()];
  }

  /** Validates a base URL against the allowlist without building a connector. */
  assertAllowedBaseUrl(provider: IntegrationProviderId, baseUrl: string | null): void {
    const url = baseUrl ?? defaultBaseUrl(provider);
    let host: string;
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'https:') throw new Error('not https');
      host = parsed.hostname.toLowerCase();
    } catch {
      throw new ConnectorError('configuration', 'Integration base URL must be a valid HTTPS URL.');
    }
    if (!this.allowedHosts.has(host)) {
      throw new ConnectorError('configuration', 'Integration host is not in the approved list.');
    }
  }

  async create(target: ConnectorTarget): Promise<GitRepositoryConnector> {
    const factory = this.factories.get(target.provider);
    if (!factory) {
      throw new ConnectorError('configuration', 'Unsupported integration provider.');
    }
    this.assertAllowedBaseUrl(target.provider, target.baseUrl);
    const resolver = this.options.resolvers.find((candidate) =>
      candidate.providers.includes(target.credential.secretProvider),
    );
    if (!resolver) {
      throw new ConnectorError('configuration', 'No resolver for the secret provider.');
    }
    return factory(target, await resolver.resolve(target.credential));
  }
}

function defaultBaseUrl(provider: IntegrationProviderId): string {
  switch (provider) {
    case 'GITHUB':
      return 'https://api.github.com';
  }
}
