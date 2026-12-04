import type { ApiErrorCode, ApiErrorResponse } from '@eah/contracts';
import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { ThrottlerException } from '@nestjs/throttler';
import type { Response } from 'express';
import { type AppRequest, getCorrelationId } from '../http/request-context.js';
import { AppError } from './app-error.js';

const STATUS_TO_CODE: Readonly<Record<number, ApiErrorCode>> = {
  [HttpStatus.BAD_REQUEST]: 'BAD_REQUEST',
  [HttpStatus.UNAUTHORIZED]: 'UNAUTHENTICATED',
  [HttpStatus.FORBIDDEN]: 'FORBIDDEN',
  [HttpStatus.NOT_FOUND]: 'NOT_FOUND',
  [HttpStatus.CONFLICT]: 'CONFLICT',
  [HttpStatus.TOO_MANY_REQUESTS]: 'RATE_LIMITED',
  [HttpStatus.SERVICE_UNAVAILABLE]: 'SERVICE_UNAVAILABLE',
};

const SAFE_MESSAGES: Readonly<Record<ApiErrorCode, string>> = {
  BAD_REQUEST: 'Requisição inválida.',
  VALIDATION_FAILED: 'Dados de entrada inválidos.',
  UNAUTHENTICATED: 'Autenticação necessária.',
  FORBIDDEN: 'Você não possui permissão para esta operação.',
  NOT_FOUND: 'Recurso não encontrado.',
  CONFLICT: 'Conflito de estado do recurso.',
  RATE_LIMITED: 'Muitas requisições. Tente novamente em instantes.',
  FEATURE_UNAVAILABLE: 'Funcionalidade indisponível.',
  SERVICE_UNAVAILABLE: 'Serviço temporariamente indisponível.',
  INTERNAL_ERROR: 'Erro interno. Informe o correlation ID ao suporte.',
};

interface NormalizedError {
  readonly status: number;
  readonly body: ApiErrorResponse;
}

/**
 * Central error handler. Produces the shared error envelope, never exposes stack
 * traces or internal messages, and logs unexpected failures with the correlation ID.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const request = context.getRequest<AppRequest>();
    const response = context.getResponse<Response>();
    const correlationId = getCorrelationId(request);
    const { status, body } = this.normalize(exception, correlationId);

    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        { err: exception, correlationId, method: request.method, path: request.path },
        'Unhandled exception',
      );
    }

    if (response.headersSent) {
      // Streaming responses (SSE) cannot change status once started.
      response.end();
      return;
    }
    response.status(status).json(body);
  }

  normalize(exception: unknown, correlationId: string): NormalizedError {
    if (exception instanceof AppError) {
      return {
        status: exception.status,
        body: {
          error: {
            code: exception.code,
            message: exception.message,
            correlationId,
            ...(exception.issues ? { issues: [...exception.issues] } : {}),
          },
        },
      };
    }
    if (exception instanceof ThrottlerException) {
      return this.fromCode(HttpStatus.TOO_MANY_REQUESTS, 'RATE_LIMITED', correlationId);
    }
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const code = STATUS_TO_CODE[status] ?? (status >= 500 ? 'INTERNAL_ERROR' : 'BAD_REQUEST');
      return this.fromCode(status, code, correlationId);
    }
    return this.fromCode(HttpStatus.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR', correlationId);
  }

  private fromCode(status: number, code: ApiErrorCode, correlationId: string): NormalizedError {
    return { status, body: { error: { code, message: SAFE_MESSAGES[code], correlationId } } };
  }
}
