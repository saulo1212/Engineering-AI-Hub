import { z } from 'zod';

export const systemInfoResponseSchema = z.object({
  name: z.literal('Engineering AI Hub'),
  version: z.string(),
  environment: z.enum(['development', 'test', 'production']),
  demoMode: z.boolean(),
  authMode: z.enum(['dev', 'oidc']),
});
export type SystemInfoResponse = z.infer<typeof systemInfoResponseSchema>;

export const healthStatusSchema = z.enum(['ok', 'error']);

export const livenessResponseSchema = z.object({
  status: z.literal('ok'),
});

export const readinessResponseSchema = z.object({
  status: healthStatusSchema,
  checks: z.record(
    z.string(),
    z.object({
      status: healthStatusSchema,
      latencyMs: z.number().nonnegative().optional(),
    }),
  ),
});
export type ReadinessResponse = z.infer<typeof readinessResponseSchema>;
