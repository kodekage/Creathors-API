import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, Matches, IsOptional } from 'class-validator';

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
