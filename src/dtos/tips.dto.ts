import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateTipLinkDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Tip link name' })
  public name: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Tip link description' })
  public description: string;
}
