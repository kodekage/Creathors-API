import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class VerifyBankAccountResponse {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Verified user bank account name' })
  public readonly accountName: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Verified user bank account number' })
  public readonly accountNumber: string;
}

export class SupportedBanksResponse {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Id for bank in API system' })
  public readonly id: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Bank code' })
  public readonly code: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Bank name' })
  public readonly name: string;
}

export class CreatePaymentLinkResponse {
  @ApiProperty({ description: 'Payment provider payment link' })
  @IsString()
  @IsNotEmpty()
  public readonly link: string;
}

export class CreatePaymentPlanResponse {
  @ApiProperty({ description: 'Payment plan Id' })
  @IsNumber()
  @IsNotEmpty()
  public readonly planId: number;

  @ApiProperty({ description: 'Payment plan token' })
  @IsString()
  @IsNotEmpty()
  public readonly planToken: string;
}

export class InitiateWithdrawalResponse {
  @ApiProperty({ description: 'Withdrawal status' })
  @IsString()
  @IsNotEmpty()
  public readonly status: string;

  @ApiProperty({ description: 'Withdrawal reference' })
  @IsString()
  @IsNotEmpty()
  public readonly reference: string;

  @ApiProperty({ description: 'Withdrawal ID' })
  @IsNumber()
  @IsNotEmpty()
  public readonly id: number;

  @ApiProperty({ description: 'Withdrawal amount' })
  @IsNumber()
  @IsNotEmpty()
  public readonly amount: number;
}
