import { ApiProperty } from '@nestjs/swagger';
import { Status } from '@prisma/client';
import { IsString, IsNotEmpty, Matches, IsOptional } from 'class-validator';
import { PaginationFilterDto } from './pagination.dto';

export class CreateStoreDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Store name' })
  @Matches(/^[A-Za-z0-9 ]+$/, { message: 'Special characters not allowed' })
  public name: string;

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  @ApiProperty({ description: 'Store description' })
  public description?: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Store supported currency' })
  public currencyId: string;
}

export class StoresFilterDto extends PaginationFilterDto {
  @IsString()
  @IsOptional()
  @ApiProperty({ description: 'Store visibility status' })
  public readonly status?: Status;

  @IsString()
  // @IsNotEmpty()
  @IsOptional()
  @ApiProperty({ description: 'Store search name' })
  public readonly search?: string;
}
