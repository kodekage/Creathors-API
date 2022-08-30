import { ApiProperty, PickType } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';
import { CreateTipLinkDto } from 'src/dtos/tips.dto';

export class CreateTipLinkResponse extends PickType(CreateTipLinkDto, [
  'name',
  'description',
] as const) {
  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({ description: 'Tip link identifier' })
  public id: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Tip link slug' })
  public slug: string;
}
