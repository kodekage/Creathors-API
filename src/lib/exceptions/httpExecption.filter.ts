import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { PinoLogger } from 'nestjs-pino';
import { ErrorResponseDto } from 'src/dtos/response.dto';
import { ApiResponseStatus } from 'src/enums/apiResponseStatus';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logContext: (functionName: string) => string;

  constructor(private logger: PinoLogger) {
    this.logContext = (functionName: string): string => {
      return `HttpExceptionFilter.${functionName}`;
    };
  }

  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();

    const error: ErrorResponseDto<object | string> = {
      status: ApiResponseStatus.ERROR,
      statusCode: status,
      message: exception.message,
      details: (exception.getResponse() as any).message,
      source: request.url,
    };

    this.logger.error({
      method: this.logContext('catch'),
      error,
      body: request.body,
    });

    response.status(status).json(error);
  }
}
