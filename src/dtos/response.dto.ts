import { HttpStatus } from '@nestjs/common';
import { ApiResponseStatus } from 'src/enums/apiResponseStatus';

class BaseResponseDto {
  public readonly message: string;
  public readonly status: ApiResponseStatus;
}

export class ResponseDto<T> extends BaseResponseDto {
  public readonly data: T;
}

export class ErrorResponseDto<T> extends BaseResponseDto {
  public readonly statusCode: HttpStatus;
  public readonly details?: T;
  public readonly source: string;
  public readonly title?: string;
}
