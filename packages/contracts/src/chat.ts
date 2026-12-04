import { z } from 'zod';
import { agentIdSchema } from './agents.js';
import { uuidSchema } from './common.js';

export const CHAT_MESSAGE_MAX_LENGTH = 4000;

export const demoChatRequestSchema = z.object({
  projectId: uuidSchema,
  agentId: agentIdSchema,
  message: z.string().trim().min(1).max(CHAT_MESSAGE_MAX_LENGTH),
});
export type DemoChatRequest = z.infer<typeof demoChatRequestSchema>;

export const citationSchema = z.object({
  title: z.string(),
  path: z.string(),
  startLine: z.number().int().positive().nullable(),
  endLine: z.number().int().positive().nullable(),
});
export type Citation = z.infer<typeof citationSchema>;

/**
 * Server-Sent Events emitted while an assistant response is produced.
 * The event name in the SSE frame equals the `type` field.
 */
export const chatStreamEventSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('message.started'),
    messageId: z.string(),
    mode: z.enum(['live', 'demo']),
  }),
  z.object({
    type: z.literal('tool.status'),
    label: z.string(),
    status: z.enum(['running', 'completed']),
  }),
  z.object({ type: z.literal('message.delta'), delta: z.string() }),
  z.object({ type: z.literal('citation'), citation: citationSchema }),
  z.object({ type: z.literal('message.completed'), messageId: z.string() }),
  z.object({ type: z.literal('error'), code: z.string(), message: z.string() }),
]);
export type ChatStreamEvent = z.infer<typeof chatStreamEventSchema>;
