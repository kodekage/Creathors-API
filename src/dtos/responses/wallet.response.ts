import { ApiProperty, PickType } from '@nestjs/swagger';
import { WithdrawalStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsNotEmptyObject,
  ValidateNested,
  IsUUID,
  IsDate,
  IsEnum,
} from 'class-validator';
import { Income, Payment, TipLinkTransaction } from './tips.response';

export class GetWalletResponse {
  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({ description: 'Wallet ID' })
  public readonly id: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Wallet type' })
  public readonly walletType: string;

  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => Income)
  @ApiProperty({ description: 'Available wallet total earning' })
  public available: Income;

  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => Income)
  @ApiProperty({ description: 'Pending wallet total earning' })
  public pending: Income;
}

export class WalletTransaction extends PickType(TipLinkTransaction, [
  'transactionReference',
] as const) {
  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({ description: 'Transaction ID' })
  public readonly id: string;

  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => Payment)
  @ApiProperty({ description: 'Transaction payment details' })
  public payment: Payment;

  @IsEnum(WithdrawalStatus)
  @IsNotEmpty()
  @ApiProperty({ description: 'Withdrawal status' })
  public status: WithdrawalStatus;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Wallet debited for transaction' })
  public readonly wallet: string;

  @IsDate()
  @IsNotEmpty()
  @ApiProperty({ description: 'Transaction creation date' })
  public createdAt: Date;
}
