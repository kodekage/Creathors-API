import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class CurrencyResponse {
  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({ description: 'Currency ID' })
  public readonly id: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Currency code' })
  public readonly code: string;
}
