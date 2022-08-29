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
