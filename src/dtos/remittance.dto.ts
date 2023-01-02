import { ApiProperty, PickType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  ValidateNested,
} from 'class-validator';

class CreathorDTO {
  @ApiProperty({ description: 'Creathor username' })
  @IsString()
  @IsNotEmpty()
  public readonly username: string;
}

class CustomerDTO {
  @ApiProperty({ description: 'Name of customer' })
  @IsString()
  @IsNotEmpty()
  public readonly name: string;

  @ApiProperty({ description: 'Email of customer' })
  @IsEmail()
  @IsNotEmpty()
  public readonly email: string;

  @ApiProperty({ description: 'Phone number of customer' })
  @IsString()
  @IsOptional()
  @IsNotEmpty()
  public readonly phone?: string;

  @ApiProperty({ description: 'Message from the customer to the creathor' })
  @IsString()
  @IsOptional()
  public readonly message?: string;
}

export class InitiatePaymentDTO {
  @ApiProperty({ description: 'Custom payment transaction reference' })
  @IsString()
  @IsNotEmpty()
  public readonly transactionReference: string;

  @ApiProperty({ description: 'Payment amount' })
  @IsNumber()
  @IsNotEmpty()
  public readonly amount: number;

  @ApiProperty({ description: 'Payment Currency' })
  @IsString()
  @IsNotEmpty()
  public readonly currency: string;

  @ApiProperty({ description: 'Payment redirect URL' })
  @IsUrl()
  @IsString()
  @IsNotEmpty()
  public readonly redirectUrl: string;

  @ApiProperty({ description: 'Creathor' })
  @IsObject()
  public readonly creathor: CreathorDTO;

  @ApiProperty({ description: 'Customer information' })
  @IsObject()
  @ValidateNested()
  @Type(() => CustomerDTO)
  public readonly customer: CustomerDTO;

  @ApiProperty({ description: 'Payment plan ID' })
  @IsNumber()
  @IsOptional()
  @IsNotEmpty()
  public planId?: number;

  @ApiProperty({ description: 'Optional payment plan token code' })
  @IsString()
  @IsOptional()
  @IsNotEmpty()
  public planToken?: string;
}

class TipLinkDetails {
  @ApiProperty({ description: 'TipLink Id' })
  @IsUUID()
  @IsString()
  @IsNotEmpty()
  public readonly tipLinkId: string;

  @ApiProperty({ description: 'TipLink slug' })
  @IsString()
  @IsNotEmpty()
  public readonly tipLinkSlug: string;
}
export class CreateTipRemittanceLinkDto extends PickType(InitiatePaymentDTO, [
  'creathor',
  'customer',
  'amount',
] as const) {
  @ApiProperty({ description: 'Tip link details' })
  @IsObject()
  @ValidateNested()
  @Type(() => TipLinkDetails)
  public readonly linkDetails: TipLinkDetails;

  @ApiProperty({ description: 'Supported currency for tip link' })
  @IsUUID()
  @IsString()
  @IsNotEmpty()
  public readonly currencyId: string;

  @ApiProperty({ description: 'Payment interval' })
  @IsString()
  @IsNotEmpty()
  public readonly interval: string;

  @ApiProperty({ description: 'Tipper message' })
  @IsString()
  @IsOptional()
  @IsNotEmpty()
  public readonly message?: string;
}

export class InitiateWithdrawalDto {
  @ApiProperty({ description: 'User wallet ID' })
  @IsUUID()
  @IsString()
  @IsNotEmpty()
  public readonly walletId: string;

  @ApiProperty({ description: 'User withdrawal account ID' })
  @IsUUID()
  @IsString()
  @IsNotEmpty()
  public readonly withdrawalAccountId: string;

  @ApiProperty({ description: 'Payout amount' })
  @IsNumber()
  @IsNotEmpty()
  public readonly amount: number;

  @ApiProperty({ description: 'User password' })
  @IsString()
  @IsNotEmpty()
  public readonly password: string;
}
