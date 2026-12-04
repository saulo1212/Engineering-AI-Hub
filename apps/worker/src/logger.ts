import type { WorkerEnv } from '@eah/config';
import { pino } from 'pino';

export function createLogger(env: Pick<WorkerEnv, 'LOG_LEVEL' | 'NODE_ENV'>) {
  return pino({
    name: 'worker',
    level: env.LOG_LEVEL,
    redact: { paths: ['data', 'payload', '*.password', '*.token'], censor: '[REDACTED]' },
    ...(env.NODE_ENV === 'development'
      ? {
          transport: {
            target: 'pino-pretty',
            options: { singleLine: true, translateTime: 'SYS:standard' },
          },
        }
      : {}),
  });
}

export type Logger = ReturnType<typeof createLogger>;
