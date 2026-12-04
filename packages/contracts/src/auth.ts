import { z } from 'zod';
import { uuidSchema } from './common.js';

export const devLoginRequestSchema = z.object({
  email: z.email().max(320),
});
export type DevLoginRequest = z.infer<typeof devLoginRequestSchema>;

export const devUserSchema = z.object({
  id: uuidSchema,
  name: z.string(),
  email: z.email(),
});
export type DevUser = z.infer<typeof devUserSchema>;

export const devUserListResponseSchema = z.object({
  items: z.array(devUserSchema),
});
export type DevUserListResponse = z.infer<typeof devUserListResponseSchema>;

export const DEFAULT_POST_LOGIN_PATH = '/dashboard';
const MAX_REDIRECT_PATH_LENGTH = 256;
/** Same-origin absolute paths only: no scheme, no host, no "//" and no backslashes. */
const SAFE_REDIRECT_PATH = /^\/(?!\/)[\w\-/]*$/;

/** Returns `value` when it is a safe post-login path, otherwise the default (no open redirect). */
export function safeRedirectPath(value: unknown): string {
  return typeof value === 'string' &&
    value.length <= MAX_REDIRECT_PATH_LENGTH &&
    SAFE_REDIRECT_PATH.test(value)
    ? value
    : DEFAULT_POST_LOGIN_PATH;
}

/** Reasons the OIDC callback sends back to `/login?error=` (never internal details). */
export const OIDC_LOGIN_ERRORS = ['oidc_failed', 'oidc_expired', 'oidc_not_linked'] as const;
export type OidcLoginError = (typeof OIDC_LOGIN_ERRORS)[number];
