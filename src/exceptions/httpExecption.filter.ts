import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ErrorResponseDto } from 'src/dtos/response.dto';
import { ApiResponseStatus } from 'src/enums/apiResponseStatus';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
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

    response.status(status).json(error);
  }
}
