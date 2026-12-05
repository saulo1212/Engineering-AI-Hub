import { z } from 'zod';

/**
 * Subsets of GitHub REST responses (API version 2022-11-28) that the connector
 * relies on. Unknown fields are stripped; missing required fields fail validation.
 */

export const githubUserSchema = z.object({
  login: z.string(),
  type: z.string(),
});

export const githubRepositorySchema = z.object({
  id: z.number().int(),
  name: z.string(),
  full_name: z.string(),
  owner: z.object({ login: z.string() }),
  description: z.string().nullable().optional(),
  html_url: z.string(),
  default_branch: z.string(),
  private: z.boolean(),
  visibility: z.string().optional(),
  language: z.string().nullable().optional(),
  archived: z.boolean().optional(),
});

export const githubBranchSchema = z.object({
  name: z.string(),
  commit: z.object({ sha: z.string() }),
  protected: z.boolean(),
});

export const githubCommitSchema = z.object({
  sha: z.string(),
  html_url: z.string(),
  commit: z.object({
    message: z.string(),
    author: z.object({ name: z.string().optional(), date: z.string().optional() }).nullable(),
    tree: z.object({ sha: z.string() }),
  }),
});

export const githubTreeSchema = z.object({
  sha: z.string(),
  truncated: z.boolean(),
  tree: z.array(
    z.object({
      path: z.string(),
      type: z.string(),
      sha: z.string(),
      size: z.number().int().nonnegative().optional(),
    }),
  ),
});

export const githubContentSchema = z.object({
  type: z.string(),
  path: z.string(),
  sha: z.string(),
  size: z.number().int().nonnegative(),
  encoding: z.string().optional(),
  content: z.string().optional(),
  html_url: z.string().nullable().optional(),
});
