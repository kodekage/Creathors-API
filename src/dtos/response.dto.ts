import { HttpStatus } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import { ApiResponseStatus } from 'src/enums/apiResponseStatus';

class BaseResponseDto {
  @ApiProperty({ description: 'Response message' })
  public message: string;

  @ApiProperty({ description: 'Response status' })
  public status: ApiResponseStatus;
}

export class ResponseDto<T> extends BaseResponseDto {
  @ApiProperty({ description: 'Response data object' })
  public data: T;
}

export class ErrorResponseDto<T> extends BaseResponseDto {
  public statusCode: HttpStatus;
  public details?: T;
  public source: string;
  public title?: string;
}
