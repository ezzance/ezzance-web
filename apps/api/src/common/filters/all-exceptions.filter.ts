import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

const STATUS_CODES: Record<number, string> = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  422: 'VALIDATION_ERROR',
  429: 'RATE_LIMIT_EXCEEDED',
  502: 'EXTERNAL_SERVICE_ERROR',
  503: 'SERVICE_UNAVAILABLE',
};

/**
 * Converts every exception into the standard error envelope.
 * Internal errors are logged server-side and never leaked to clients.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = 'INTERNAL_SERVER_ERROR';
    let message = 'Something went wrong. Please try again later.';
    let details: unknown;

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      code = STATUS_CODES[statusCode] ?? `HTTP_${statusCode}`;
      const body = exception.getResponse();
      if (typeof body === 'string') {
        message = body;
      } else if (body && typeof body === 'object') {
        const payload = body as { message?: string | string[]; code?: string; details?: unknown };
        if (payload.code) code = payload.code;
        if (Array.isArray(payload.message)) {
          message = 'Invalid request';
          details = payload.message;
        } else if (payload.message) {
          message = payload.message;
        }
        details = payload.details ?? details;
      }
    }

    if (statusCode >= 500) {
      this.logger.error(
        `${request.method} ${request.url} -> ${statusCode}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
      message = statusCode === 500 ? message : message || 'Service error';
      details = undefined;
    }

    response.status(statusCode).json({
      success: false,
      statusCode,
      error: { code, message, details: details ?? {} },
      timestamp: new Date().toISOString(),
      path: request.originalUrl,
    });
  }
}
