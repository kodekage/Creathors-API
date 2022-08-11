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
  @ApiProperty({ description: 'Error response status' })
  public statusCode: HttpStatus;

  @ApiProperty({ description: 'Error response details' })
  public details?: T;

  @ApiProperty({ description: 'Error response source endpoint' })
  public source: string;

  @ApiProperty({ description: 'Error response title' })
  public title?: string;
}
