/**
 * Query parameters that carry OAuth/OIDC credentials or anti-forgery values. They must
 * never reach the logs, even when single-use (e.g. the authorization code on the callback).
 */
const SENSITIVE_QUERY_PARAMETERS = new Set([
  'code',
  'state',
  'session_state',
  'nonce',
  'code_verifier',
  'id_token',
  'access_token',
  'refresh_token',
  'token',
]);
const CENSOR = '[REDACTED]';
const PLACEHOLDER_ORIGIN = 'http://log.invalid';

/** Returns the request URL (path + query) with sensitive query values replaced. */
export function redactUrl(url: string | undefined): string | undefined {
  if (!url?.includes('?')) {
    return url;
  }
  let parsed: URL;
  try {
    parsed = new URL(url, PLACEHOLDER_ORIGIN);
  } catch {
    return url.split('?')[0];
  }
  for (const key of [...parsed.searchParams.keys()]) {
    if (SENSITIVE_QUERY_PARAMETERS.has(key.toLowerCase())) {
      parsed.searchParams.set(key, CENSOR);
    }
  }
  return `${parsed.pathname}${parsed.search}`;
}

/** Same rule for an already-parsed query object (pino serializes `req.query` separately). */
export function redactQuery(query: unknown): unknown {
  if (typeof query !== 'object' || query === null) {
    return query;
  }
  return Object.fromEntries(
    Object.entries(query).map(([key, value]) => [
      key,
      SENSITIVE_QUERY_PARAMETERS.has(key.toLowerCase()) ? CENSOR : value,
    ]),
  );
}
