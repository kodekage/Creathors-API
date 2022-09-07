import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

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
  @IsString()
  @IsNotEmpty()
  public readonly planId: string;

  @ApiProperty({ description: 'Payment plan token' })
  @IsString()
  @IsNotEmpty()
  public readonly planToken: string;
}
