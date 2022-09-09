import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class WebhookQueryDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Payment provider sending webhook request' })
  public readonly provider: string;
}
