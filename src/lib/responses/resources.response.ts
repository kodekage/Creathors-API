import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CurrencyResponse {
  @IsNotEmpty()
  @ApiProperty({ description: 'Currency ID' })
  public readonly id: any;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Currency code' })
  public readonly code: string;
}
