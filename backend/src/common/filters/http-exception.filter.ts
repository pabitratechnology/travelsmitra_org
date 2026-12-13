import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse =
      exception instanceof HttpException ? exception.getResponse() : null;

    let message: string | string[] =
      typeof exceptionResponse === 'object' && exceptionResponse && 'message' in exceptionResponse
        ? (exceptionResponse as { message: string | string[] }).message
        : exception instanceof HttpException
          ? exception.message
          : 'An unexpected error occurred. Please try again.';

    // Surface clear 503 messages for Prisma database connection / schema errors
    const errName = exception instanceof Error ? exception.name : '';
    const errCode =
      typeof exception === 'object' && exception && 'code' in exception
        ? String((exception as { code?: unknown }).code)
        : '';

    if (errName === 'PrismaClientInitializationError' || errCode === 'P1001' || errCode === 'P1000') {
      status = HttpStatus.SERVICE_UNAVAILABLE;
      message =
        'Database connection failed. Please configure a valid DATABASE_URL in backend/.env, ensure PostgreSQL is running, and run `npx prisma db push`.';
    } else if (errCode === 'P2021') {
      status = HttpStatus.SERVICE_UNAVAILABLE;
      message =
        'Database tables are missing. Please run `npx prisma db push` (and optionally `npm run prisma:seed`) in /backend.';
    }

    if (status >= 500) {
      this.logger.error(
        `${request.method} ${request.url} -> ${status}`,
        exception instanceof Error ? exception.stack : undefined,
      );
    }

    response.status(status).json({
      success: false,
      statusCode: status,
      message,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
