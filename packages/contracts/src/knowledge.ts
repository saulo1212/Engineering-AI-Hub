import { z } from 'zod';
import { dataModeSchema, isoDateTimeSchema, uuidSchema } from './common.js';

export const knowledgeSummaryResponseSchema = z.object({
  mode: dataModeSchema,
  projectId: uuidSchema,
  repositories: z.number().int().nonnegative(),
  documents: z.number().int().nonnegative(),
  chunks: z.number().int().nonnegative(),
  lastIndexedAt: isoDateTimeSchema.nullable(),
});
export type KnowledgeSummaryResponse = z.infer<typeof knowledgeSummaryResponseSchema>;
