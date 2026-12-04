import type { IntegrationProvider } from '@eah/contracts';

/**
 * DEMONSTRATION FIXTURES — synthetic values shown only when DEMO_MODE=true and always
 * labelled as demonstration in API responses (`mode: "demo"`) and in the UI.
 * They do not describe any real system.
 */
export const DEMO_SIMULATED_PROVIDERS: ReadonlySet<IntegrationProvider> = new Set([
  'GITHUB',
  'AZURE_DEVOPS',
  'JIRA',
  'CONFLUENCE',
  'KUBERNETES',
  'JENKINS',
]);

const DEMO_SYNC_AGE_MINUTES = 18;

export function demoLastSyncAt(now: Date = new Date()): string {
  return new Date(now.getTime() - DEMO_SYNC_AGE_MINUTES * 60_000).toISOString();
}

export const DEMO_KNOWLEDGE_SUMMARY = {
  repositories: 12,
  documents: 3_400,
  chunks: 1_200_000,
} as const;
