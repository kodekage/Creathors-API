import { PaginationFilterDto } from './pagination.dto';
import { IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GetCustomersFilterDto extends PaginationFilterDto {
  @IsString()
  // @IsNotEmpty()
  @IsOptional()
  @ApiProperty({ description: 'Customer search name' })
  public readonly search?: string;
}
