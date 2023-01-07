import { ApiProperty } from '@nestjs/swagger';

export class PaginationResponse<T> {
  @ApiProperty({ description: 'Response data object' })
  public data: T;

  @ApiProperty({ description: 'Response list count' })
  public count: number;
}
