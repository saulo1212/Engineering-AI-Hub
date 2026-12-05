import { z } from 'zod';

/**
 * The web Content Security Policy forbids eval (next.config.ts). Zod 4 otherwise
 * probes `new Function` to JIT-compile object parsers, which the browser reports as a
 * CSP violation. Jitless mode uses the interpreted parser: same results, no eval.
 */
z.config({ jitless: true });
