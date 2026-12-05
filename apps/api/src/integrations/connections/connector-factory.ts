import {
  type ConnectionInfo,
  type ConnectorCallOptions,
  ConnectorRegistry,
  type ConnectorTarget,
  EnvCredentialResolver,
} from '@eah/connectors';
import { Injectable } from '@nestjs/common';
import { AppConfig } from '../../config/app-config.js';

/** The part of a connector the management API uses. */
export interface ConnectionProbe {
  validateConnection(options?: ConnectorCallOptions): Promise<ConnectionInfo>;
}

/** Port over `@eah/connectors`, so tests can replace the outbound calls. */
export abstract class ConnectorFactory {
  /** Throws `ConnectorError('configuration')` when the host is not approved. */
  abstract assertAllowedBaseUrl(target: Pick<ConnectorTarget, 'provider' | 'baseUrl'>): void;
  abstract create(target: ConnectorTarget): Promise<ConnectionProbe>;
}

/**
 * Builds real connectors. Credentials are resolved per call from references
 * (`env:EAH_SECRET_*` in development, ADR-0025); hosts are limited to
 * `INTEGRATION_ALLOWED_HOSTS`.
 */
@Injectable()
export class RegistryConnectorFactory extends ConnectorFactory {
  private readonly registry: ConnectorRegistry;

  constructor(config: AppConfig) {
    super();
    this.registry = new ConnectorRegistry({
      resolvers: [new EnvCredentialResolver(process.env)],
      allowedHosts: config.env.INTEGRATION_ALLOWED_HOSTS,
    });
  }

  assertAllowedBaseUrl(target: Pick<ConnectorTarget, 'provider' | 'baseUrl'>): void {
    this.registry.assertAllowedBaseUrl(target.provider, target.baseUrl);
  }

  create(target: ConnectorTarget): Promise<ConnectionProbe> {
    return this.registry.create(target);
  }
}
