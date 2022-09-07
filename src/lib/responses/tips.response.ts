import { ApiProperty, PickType } from '@nestjs/swagger';
import { Status } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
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

class Payment {
  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ description: 'Transaction payment amount' })
  public amount: number;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ description: 'Transaction payment currency code' })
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

  @IsEnum(Status)
  @IsNotEmpty()
  @ApiProperty({ description: 'Tip link status enum' })
  public status: Status;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ description: 'Tip link total tip count' })
  public totalTips: number;
}

export class TipLink extends PickType(TipLinkDetailsResponse, [
  'id',
  'name',
  'totalTips',
  'income',
  'status',
] as const) {
  @IsDate()
  @IsNotEmpty()
  @ApiProperty({ description: 'Tip link creation date' })
  public createdAt: Date;
}

export class TipLinkTransaction extends PickType(TipLink, [
  'id',
  'createdAt',
] as const) {
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => Payment)
  @ApiProperty({ description: 'Transaction payment details' })
  public payment: Payment;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Transaction customer name' })
  public tipperName: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Transaction Reference' })
  public transactionReference: string;
}

export class TipLinkPreview extends PickType(CreateTipLinkDto, [
  'description',
  'name',
] as const) {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'User name' })
  public userName: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'User name' })
  public currency: string;
}

export class VerifiyTipLinkResponse extends PickType(TipLinkPreview, [
  'description',
  'name',
  'userName',
] as const) {
  @IsUUID()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Tip link ID' })
  public id: string;

  @IsUUID()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Supported currency for tip lin' })
  public currencyId: string;
}
