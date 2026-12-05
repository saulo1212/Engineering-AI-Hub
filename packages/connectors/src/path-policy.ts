import { ConnectorError } from './errors.js';

/**
 * Repository paths that connectors never read (CLAUDE.md §14, docs/SECURITY.md):
 * secrets, keys, certificates, dependencies and build output. Matching is
 * case-insensitive on every path segment.
 */
const EXCLUDED_DIRECTORIES = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  'out',
  '.next',
  'coverage',
  'vendor',
  '.terraform',
]);

const EXCLUDED_FILE_PATTERNS: readonly RegExp[] = [
  /^\.env(\..*)?$/, // .env, .env.local… (".env.example" is template-only but excluded too)
  /\.(pem|key|p12|pfx|jks|keystore|crt|cer|der|kdbx|ovpn)$/,
  /^id_(rsa|dsa|ecdsa|ed25519)(\.pub)?$/,
  /^\.?(npmrc|pypirc|netrc|htpasswd)$/,
  /^credentials(\.[a-z]+)?$/,
  /^secrets?(\.[a-z]+)?$/,
  /\.tfstate(\.backup)?$/,
];

const MAX_PATH_LENGTH = 1024;

/**
 * Validates a repository-relative path: no traversal, no absolute or empty
 * segments, no control characters.
 */
export function assertSafeRelativePath(path: string): void {
  const invalid =
    path.length === 0 ||
    path.length > MAX_PATH_LENGTH ||
    path.startsWith('/') ||
    path.includes('\\') ||
    // biome-ignore lint/suspicious/noControlCharactersInRegex: rejecting control characters is the point
    /[\u0000-\u001f\u007f]/.test(path) ||
    path.split('/').some((segment) => segment === '' || segment === '.' || segment === '..');
  if (invalid) {
    throw new ConnectorError('invalid_request', 'Invalid repository path.');
  }
}

/** True when the path may be read by a connector. */
export function isPathAllowed(path: string): boolean {
  const segments = path.toLowerCase().split('/');
  const fileName = segments.at(-1) ?? '';
  if (segments.slice(0, -1).some((segment) => EXCLUDED_DIRECTORIES.has(segment))) {
    return false;
  }
  return !EXCLUDED_FILE_PATTERNS.some((pattern) => pattern.test(fileName));
}

export function assertPathAllowed(path: string): void {
  assertSafeRelativePath(path);
  if (!isPathAllowed(path)) {
    throw new ConnectorError('forbidden_path', 'Path excluded by the content policy.');
  }
}

const DOCUMENT_EXTENSIONS = /\.(md|mdx|markdown)$/i;

export function isDocumentPath(path: string): boolean {
  return DOCUMENT_EXTENSIONS.test(path) && isPathAllowed(path);
}
