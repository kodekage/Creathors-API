import { PaginationFilterDto } from './pagination.dto';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GetCustomersFilterDto extends PaginationFilterDto {
  @IsString()
  // @IsNotEmpty()
  @IsOptional()
  @ApiProperty({ description: 'Customer search name' })
  public readonly search?: string;
}

export class CustomerIdDTO {
  @ApiProperty({ description: 'Customer ID' })
  @IsString()
  @IsNotEmpty()
  public readonly customerId: string;
}

export class CustomerTransactionsFilterDto extends PaginationFilterDto {}
