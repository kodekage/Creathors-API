import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Response } from 'express';
import { map, Observable } from 'rxjs';
import { PaginationResponseDto } from 'src/dtos/response.dto';
import { ApiResponseStatus } from 'src/enums/apiResponseStatus';

type PaginationData<T> = {
  data: T;
  count: number;
};

@Injectable()
export class PaginationApiResponseInterceptor<T>
  implements NestInterceptor<PaginationData<T>, PaginationResponseDto>
{
  constructor(private reflector: Reflector) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler<PaginationData<T>>,
  ): Observable<PaginationResponseDto> {
    const httpContext = context.switchToHttp();
    const response: Response = httpContext.getResponse();
    const request: Request = httpContext.getRequest();
    const responseMessage = this.reflector.get<string>(
      'ResponseMessage',
      context.getHandler(),
    );

    const queryParams = new URLSearchParams(request.url.split('?')[1]);

    return next.handle().pipe(
      map((data: PaginationData<T>) => ({
        totalPages: Math.ceil(data.count / Number(queryParams.get('pageSize'))),
        pageSize: Number(queryParams.get('pageSize')),
        pageNumber: Number(queryParams.get('pageNumber')),
        data: data.data,
        message: responseMessage || 'success',
        status:
          response.statusCode === 201
            ? ApiResponseStatus.CREATED
            : ApiResponseStatus.SUCCESS,
      })),
    );
  }
}
