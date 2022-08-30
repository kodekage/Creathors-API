import { ApiProperty, PickType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsNotEmptyObject,
  IsNumber,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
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

class Income {
  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ description: 'Tip link income amount' })
  public amount: number;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ description: 'Tip link income currency code' })
  public currency: string;
}

export class TipLinkDetailsResponse extends PickType(CreateTipLinkResponse, [
  'name',
  'slug',
  'description',
  'id',
] as const) {
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => Income)
  @ApiProperty({ description: 'Tip link income' })
  public income: Income;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ description: 'Tip link total tip count' })
  public totalTips: number;
}
