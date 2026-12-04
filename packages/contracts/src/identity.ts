import { z } from 'zod';
import { permissionCodeSchema, roleCodeSchema } from './authorization.js';
import { uuidSchema } from './common.js';

export const organizationSummarySchema = z.object({
  id: uuidSchema,
  name: z.string(),
  slug: z.string(),
});
export type OrganizationSummary = z.infer<typeof organizationSummarySchema>;

export const organizationMembershipSchema = organizationSummarySchema.extend({
  roles: z.array(roleCodeSchema),
  permissions: z.array(permissionCodeSchema),
});
export type OrganizationMembership = z.infer<typeof organizationMembershipSchema>;

export const currentUserResponseSchema = z.object({
  id: uuidSchema,
  name: z.string(),
  email: z.email(),
  avatarUrl: z.string().nullable(),
  organizations: z.array(organizationMembershipSchema),
});
export type CurrentUserResponse = z.infer<typeof currentUserResponseSchema>;

export const organizationListResponseSchema = z.object({
  items: z.array(organizationSummarySchema),
});
export type OrganizationListResponse = z.infer<typeof organizationListResponseSchema>;

export const projectStatusSchema = z.enum(['ACTIVE', 'INACTIVE', 'ARCHIVED']);

export const projectSchema = z.object({
  id: uuidSchema,
  organizationId: uuidSchema,
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable(),
  status: projectStatusSchema,
  defaultBranch: z.string().nullable(),
  /** Effective permissions of the current user on this project, computed by the backend. */
  permissions: z.array(permissionCodeSchema),
});
export type Project = z.infer<typeof projectSchema>;

export const projectListResponseSchema = z.object({
  items: z.array(projectSchema),
});
export type ProjectListResponse = z.infer<typeof projectListResponseSchema>;
