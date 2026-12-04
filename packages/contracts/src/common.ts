import { z } from 'zod';

export const uuidSchema = z.uuid();

/**
 * Identifies where a payload's data comes from.
 * - `live`: persisted or computed from real platform state.
 * - `demo`: scripted demonstration data. The UI must label it explicitly.
 */
export const dataModeSchema = z.enum(['live', 'demo']);
export type DataMode = z.infer<typeof dataModeSchema>;

export const isoDateTimeSchema = z.iso.datetime({ offset: true });
