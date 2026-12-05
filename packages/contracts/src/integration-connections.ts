import { z } from 'zod';
import { isoDateTimeSchema, uuidSchema } from './common.js';

/**
 * Configured integration connections (Phase 02, ADR-0025). Connections are created
 * from a project, stored per organization and linked to the project read-only.
 * The API never accepts or returns secret values: only references to them.
 */

export const CONNECTION_PROVIDERS = ['GITHUB'] as const;
export const connectionProviderSchema = z.enum(CONNECTION_PROVIDERS);
export type ConnectionProvider = z.infer<typeof connectionProviderSchema>;

export const connectionStatusSchema = z.enum([
  'NOT_CONFIGURED',
  'CONNECTING',
  'CONNECTED',
  'DISCONNECTED',
  'DEGRADED',
  'ERROR',
  'DISABLED',
]);
export type ConnectionStatus = z.infer<typeof connectionStatusSchema>;

export const authenticationTypeSchema = z.enum([
  'OAUTH2',
  'GITHUB_APP',
  'SERVICE_ACCOUNT',
  'API_TOKEN',
  'API_KEY',
  'CLIENT_CREDENTIALS',
  'WORKLOAD_IDENTITY',
]);
export type AuthenticationType = z.infer<typeof authenticationTypeSchema>;

export const integrationAccessModeSchema = z.enum(['READ_ONLY', 'APPROVAL_REQUIRED']);

/** Secret providers accepted for credential references. Only `env` in development. */
export const SECRET_PROVIDERS = ['env'] as const;
export const secretProviderSchema = z.enum(SECRET_PROVIDERS);

/** Environment-variable references must use the dedicated prefix (ADR-0025). */
export const ENV_SECRET_REFERENCE_PATTERN = /^EAH_SECRET_[A-Z0-9_]{1,64}$/;

export const credentialReferenceInputSchema = z.object({
  secretProvider: secretProviderSchema,
  secretReference: z
    .string()
    .regex(ENV_SECRET_REFERENCE_PATTERN, 'Use uma variável com o prefixo EAH_SECRET_.'),
});
export type CredentialReferenceInput = z.infer<typeof credentialReferenceInputSchema>;

const httpsUrlSchema = z
  .url({ protocol: /^https$/, hostname: z.regexes.domain })
  .max(2048)
  .refine((value) => {
    const url = new URL(value);
    return !url.username && !url.password && !url.search && !url.hash;
  }, 'A URL não pode conter credenciais, query string ou fragmento.');

export const createConnectionRequestSchema = z.object({
  provider: connectionProviderSchema,
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(500).optional(),
  /** Omit for the provider's public API (e.g. https://api.github.com). */
  baseUrl: httpsUrlSchema.optional(),
  credential: credentialReferenceInputSchema,
});
export type CreateConnectionRequest = z.infer<typeof createConnectionRequestSchema>;

export const rotateCredentialRequestSchema = z.object({
  credential: credentialReferenceInputSchema,
});
export type RotateCredentialRequest = z.infer<typeof rotateCredentialRequestSchema>;

export const connectionCredentialSchema = z.object({
  secretProvider: z.string(),
  /** The name of the reference (e.g. an environment variable), never its value. */
  secretReference: z.string(),
  createdAt: isoDateTimeSchema,
  rotatedAt: isoDateTimeSchema.nullable(),
});

export const integrationConnectionSchema = z.object({
  id: uuidSchema,
  provider: connectionProviderSchema,
  name: z.string(),
  description: z.string().nullable(),
  baseUrl: z.string().nullable(),
  authenticationType: authenticationTypeSchema,
  status: connectionStatusSchema,
  accessMode: integrationAccessModeSchema,
  enabled: z.boolean(),
  lastHealthCheckAt: isoDateTimeSchema.nullable(),
  /** Connector error kind of the last failed check (e.g. `authentication`). */
  lastErrorCode: z.string().nullable(),
  /** Null when the credential was revoked and no replacement was configured. */
  credential: connectionCredentialSchema.nullable(),
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
});
export type IntegrationConnection = z.infer<typeof integrationConnectionSchema>;

export const integrationConnectionListResponseSchema = z.object({
  items: z.array(integrationConnectionSchema),
});
export type IntegrationConnectionListResponse = z.infer<
  typeof integrationConnectionListResponseSchema
>;

export const connectionTestResponseSchema = z.object({
  connection: integrationConnectionSchema,
  succeeded: z.boolean(),
  /** Provider account the credential authenticates as, when the test succeeds. */
  accountLogin: z.string().nullable(),
  checkedAt: isoDateTimeSchema,
});
export type ConnectionTestResponse = z.infer<typeof connectionTestResponseSchema>;
