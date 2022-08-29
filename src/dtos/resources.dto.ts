import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class SupportedBanksCountry {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Provider bank list' })
  public readonly country: string;
}
