import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Response } from 'express';
import { map, Observable } from 'rxjs';
import { ResponseDto } from 'src/dtos/response.dto';
import { ApiResponseStatus } from 'src/enums/apiResponseStatus';

@Injectable()
export class ApiResponseInterceptor<T>
  implements NestInterceptor<T, ResponseDto<T>>
{
  constructor(private reflector: Reflector) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ResponseDto<T>> {
    const httpContext = context.switchToHttp();
    const response: Response = httpContext.getResponse();
    const responseMessage = this.reflector.get<string>(
      'ResponseMessage',
      context.getHandler(),
    );

    return next.handle().pipe(
      map((data: any) => ({
        data,
        message: responseMessage || 'success',
        status:
          response.statusCode === 201
            ? ApiResponseStatus.CREATED
            : ApiResponseStatus.SUCCESS,
      })),
    );
  }
}
